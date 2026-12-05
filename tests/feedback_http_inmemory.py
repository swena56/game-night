#!/usr/bin/env python3
"""Exercise feedback HTTP handlers with in-memory streams and isolated files."""
import contextlib
import io
import json
import os
import sys
import tempfile
import unittest
from unittest import mock
from urllib.error import URLError

sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
import server
import fetch_feedback


class FeedbackHTTPTest(unittest.TestCase):
    def setUp(self):
        server.REQUEST_HITS.clear()
        self.tmp = tempfile.TemporaryDirectory()
        self.addCleanup(self.tmp.cleanup)
        path = os.path.join(self.tmp.name, 'feedback.jsonl')
        for name, value in [('FEEDBACK_FILE', path), ('FEEDBACK_STATUS', path + '-status'), ('PORT', 8000)]:
            patch = mock.patch.object(server, name, value)
            patch.start()
            self.addCleanup(patch.stop)

    def request(self, method, path, body=None, peer='127.0.0.1', forwarded=False):
        handler = server.Handler.__new__(server.Handler)
        payload = b'' if body is None else json.dumps(body).encode()
        handler.path, handler.command, handler.request_version = path, method, 'HTTP/1.1'
        handler.requestline = f'{method} {path} HTTP/1.1'
        handler.client_address = (peer, 1234)
        handler.connection = object()
        handler.close_connection = False
        handler.headers = {'Host': 'localhost:8000', 'Content-Length': str(len(payload))}
        if forwarded:
            handler.headers['X-Forwarded-For'] = '198.51.100.1'
        handler.rfile, handler.wfile = io.BytesIO(payload), io.BytesIO()
        getattr(handler, 'do_' + method)()
        header, _, raw = handler.wfile.getvalue().partition(b'\r\n\r\n')
        return int(header.split(b' ', 2)[1]), json.loads(raw)

    def test_import_list_status_and_reopen(self):
        report = {'id': 21, 'kind': 'bug', 'text': 'example report', 'at': 1234, 'status': 'done'}
        code, result = self.request('POST', '/api/feedback/import', {'source': 'public', 'items': [report]})
        self.assertEqual((code, result['added']), (200, [1]))
        self.assertEqual(self.request('GET', '/api/admin/feedback')[1]['items'][0]['status'], 'done')
        self.assertEqual(self.request('POST', '/api/admin/feedback/update', {'ids': [1], 'verify': True})[0], 200)
        self.assertEqual(self.request('POST', '/api/feedback/status', {'id': 1, 'status': 'open'})[0], 200)
        reopened = self.request('GET', '/api/feedback')[1]['items'][0]
        self.assertEqual((reopened['status'], reopened['verify']), ('open', False))
        self.assertEqual(self.request('POST', '/api/feedback/status', {'id': 99, 'status': 'done'})[0], 400)

    def test_issue_labels_survive_edits_and_import(self):
        code, added = self.request('POST', '/api/admin/feedback/add',
                                   {'kind': 'bug', 'text': 'The game freezes', 'game': 'marble', 'issue': '  Freeze on start  '})
        self.assertEqual(code, 200)
        report_id = added['id']
        item = self.request('GET', '/api/admin/feedback')[1]['items'][0]
        self.assertEqual(item['issue'], 'Freeze on start')
        self.assertEqual(self.request('POST', '/api/admin/feedback/update', {'ids': [report_id], 'issue': 'x' * 81})[0], 400)
        self.assertEqual(self.request('POST', '/api/admin/feedback/update', {'ids': [report_id], 'issue': 'Race freeze'})[0], 200)
        self.assertEqual(self.request('GET', '/api/admin/feedback')[1]['items'][0]['issue'], 'Race freeze')
        report = {'id': 42, 'kind': 'bug', 'text': 'Another freeze', 'at': 1234, 'issue': 'Race freeze'}
        self.assertEqual(self.request('POST', '/api/feedback/import', {'source': 'public', 'items': [report]})[0], 200)
        self.assertEqual(self.request('GET', '/api/admin/feedback')[1]['items'][1]['issue'], 'Race freeze')

    def test_remote_cli_resolves_in_one_batch_and_validates_all_ids(self):
        for i in range(1, 101):
            server.append_feedback('bug', f'example report {i}', None, {})
        requests = []
        def local_urlopen(request, timeout):
            if isinstance(request, str):
                code, body = self.request('GET', '/api/feedback')
            else:
                requests.append(json.loads(request.data))
                code, body = self.request('POST', '/api/admin/feedback/update', requests[-1])
            self.assertEqual(code, 200)
            return io.BytesIO(json.dumps(body).encode())
        with mock.patch('urllib.request.urlopen', side_effect=local_urlopen), mock.patch.object(sys, 'argv', ['remote', 'done', *map(str, range(1, 101))]), contextlib.redirect_stdout(io.StringIO()):
            exec(fetch_feedback.INBOX_SCRIPT, {})
        self.assertEqual(len(requests), 1)
        self.assertEqual(len(requests[0]['ids']), 100)
        self.assertTrue(all(r['status'] == 'done' for r in server.list_feedback()['items']))
        requests.clear()
        with mock.patch('urllib.request.urlopen', side_effect=local_urlopen), mock.patch.object(sys, 'argv', ['remote', 'open', '1', '999']), contextlib.redirect_stdout(io.StringIO()):
            with self.assertRaisesRegex(SystemExit, 'Unknown report IDs: 999'):
                exec(fetch_feedback.INBOX_SCRIPT, {})
        self.assertEqual(requests, [])
        self.assertTrue(all(r['status'] == 'done' for r in server.list_feedback()['items']))
        self.assertEqual(self.request('POST', '/api/admin/feedback/update', {'ids': list(range(1, 101)), 'verify': True})[0], 200)
        self.assertEqual(self.request('POST', '/api/admin/feedback/update', {'ids': list(range(1, 26)), 'status': 'open'})[0], 200)
        with mock.patch('urllib.request.urlopen', side_effect=local_urlopen), mock.patch.object(sys, 'argv', ['remote', 'open', *map(str, range(1, 101))]), contextlib.redirect_stdout(io.StringIO()):
            exec(fetch_feedback.INBOX_SCRIPT, {})
        self.assertEqual(len(requests), 1)
        self.assertEqual(requests[0]['ids'], list(range(26, 101)))
        self.assertTrue(all(r['status'] == 'open' and not r.get('verify') for r in server.list_feedback()['items']))
        requests.clear()
        with mock.patch('urllib.request.urlopen', side_effect=local_urlopen), mock.patch.object(sys, 'argv', ['remote', 'open', *map(str, range(1, 101))]), contextlib.redirect_stdout(io.StringIO()):
            exec(fetch_feedback.INBOX_SCRIPT, {})
        self.assertEqual(requests, [])

    def test_cli_retry_after_lost_response_does_not_duplicate_saved_batches(self):
        reports = [{'id': i, 'kind': 'bug', 'text': f'report {i}', 'at': i,
                    'status': 'done' if i % 2 else 'open'} for i in range(1, 2101)]
        calls = 0
        lose_second_response = True

        def local_urlopen(request, timeout):
            nonlocal calls
            calls += 1
            code, body = self.request('POST', '/api/feedback/import', json.loads(request.data))
            self.assertEqual(code, 200)
            if lose_second_response and calls == 2:
                raise URLError('connection lost after write')
            return io.BytesIO(json.dumps(body).encode())

        with mock.patch.object(fetch_feedback, 'urlopen', side_effect=local_urlopen):
            with self.assertRaisesRegex(RuntimeError, '1000 confirmed additions'):
                fetch_feedback.merge_local(reports, 'public', 'http://localhost:8000')
            self.assertEqual(len(server.list_feedback()['items']), 2000)
            lose_second_response = False
            added = fetch_feedback.merge_local(reports, 'public', 'http://localhost:8000')
        self.assertEqual(len(added), 100)
        items = server.list_feedback()['items']
        self.assertEqual(len(items), 2100)
        self.assertEqual(len({item['origin']['id'] for item in items}), 2100)
        self.assertTrue(all(item['status'] == ('done' if item['origin']['id'] % 2 else 'open') for item in items))

    def test_damaged_status_returns_503_for_both_readers_and_update(self):
        server.append_feedback('bug', 'example report', None, {})
        with open(server.FEEDBACK_STATUS, 'w', encoding='utf-8') as f:
            f.write('{broken')
        for path in ('/api/feedback', '/api/admin/feedback'):
            code, body = self.request('GET', path)
            self.assertEqual(code, 503)
            self.assertIn('status file is invalid', body['error'])
        code, body = self.request('POST', '/api/admin/feedback/update', {'ids': [1], 'status': 'done'})
        self.assertEqual(code, 503)
        self.assertIn('status file is invalid', body['error'])

    def test_invalid_utf8_produces_clear_errors_without_mutation(self):
        server.append_feedback('bug', 'existing report', None, {})
        with open(server.FEEDBACK_FILE, 'ab') as f:
            f.write(b'\xff\n')
        with open(server.FEEDBACK_FILE, 'rb') as f:
            original = f.read()
        code, body = self.request('GET', '/api/admin/feedback')
        self.assertEqual(code, 503)
        self.assertIn('invalid UTF-8', body['error'])
        code, body = self.request('POST', '/api/feedback', {'kind': 'bug', 'text': 'another report'})
        self.assertEqual(code, 503)
        self.assertIn('temporarily unavailable', body['error'])
        code, body = self.request('POST', '/api/admin/feedback/update', {'ids': [1], 'status': 'done'})
        self.assertEqual(code, 503)
        with open(server.FEEDBACK_FILE, 'rb') as f:
            self.assertEqual(f.read(), original)
        self.assertFalse(os.path.exists(server.FEEDBACK_STATUS))

    def test_invalid_utf8_status_produces_clear_error(self):
        server.append_feedback('bug', 'existing report', None, {})
        with open(server.FEEDBACK_STATUS, 'wb') as f:
            f.write(b'\xff')
        for path in ('/api/feedback', '/api/admin/feedback'):
            code, body = self.request('GET', path)
            self.assertEqual(code, 503)
            self.assertIn('status file is invalid', body['error'])
        with open(server.FEEDBACK_STATUS, 'rb') as f:
            self.assertEqual(f.read(), b'\xff')

    def test_player_retry_after_lost_response_uses_original_report_id(self):
        report = {'kind': 'bug', 'text': 'the board is cut off', 'request_id': 'cd' * 16}
        with mock.patch('builtins.print'):
            code, first = self.request('POST', '/api/feedback', report)
            self.assertEqual(code, 200)
            code, retried = self.request('POST', '/api/feedback', report)
            self.assertEqual((code, retried['id']), (200, first['id']))
            self.assertEqual(self.request('POST', '/api/feedback', {**report, 'text': 'changed report'})[0], 400)
            self.assertEqual(self.request('POST', '/api/feedback', {'kind': 'bug', 'text': 'older client'})[0], 200)
        self.assertEqual(len(server.list_feedback()['items']), 2)

    def test_player_gets_actionable_message_if_inbox_needs_repair(self):
        with open(server.FEEDBACK_FILE, 'w', encoding='utf-8') as f:
            f.write('{broken')
        code, body = self.request('POST', '/api/feedback', {'kind': 'bug', 'text': 'A report from a player'})
        self.assertEqual(code, 503)
        self.assertEqual(body['error'], 'Feedback is temporarily unavailable. Please try again later.')
        code, body = self.request('GET', '/api/admin/feedback')
        self.assertEqual(code, 503)
        self.assertIn('inbox line 1', body['error'])

    def test_forwarded_import_and_remote_inbox_are_rejected(self):
        self.assertEqual(self.request('POST', '/api/feedback/import', {'source': 'x', 'items': []}, forwarded=True)[0], 404)
        self.assertEqual(self.request('GET', '/api/feedback', peer='198.51.100.1')[0], 403)


if __name__ == '__main__':
    unittest.main()
