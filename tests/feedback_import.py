#!/usr/bin/env python3
"""Import deduplication, concurrent merges, and capacity behavior."""
import base64
import concurrent.futures
import importlib.util
import json
import os
import sys
import tempfile
import unittest
from unittest import mock

sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
import server


class FeedbackImportTest(unittest.TestCase):
    def setUp(self):
        self.tmp = tempfile.TemporaryDirectory()
        self.file = os.path.join(self.tmp.name, 'feedback.jsonl')
        self.patches = [mock.patch.object(server, 'FEEDBACK_FILE', self.file),
                        mock.patch.object(server, 'FEEDBACK_STATUS', self.file + '-status'),
                        mock.patch.object(server, 'SHOT_DIR', os.path.join(self.tmp.name, 'shots'))]
        for patch in self.patches:
            patch.start()
        self.addCleanup(self.tmp.cleanup)
        for patch in self.patches:
            self.addCleanup(patch.stop)

    def test_concurrent_imports_are_idempotent_and_keep_status(self):
        items = [{'id': i, 'at': 1000 + i, 'kind': 'bug', 'text': f'report {i}',
                  'status': 'done' if i % 2 else 'open'} for i in range(1, 201)]
        with concurrent.futures.ThreadPoolExecutor(max_workers=4) as pool:
            results = list(pool.map(lambda _: server.import_feedback({'source': 'remote', 'items': items}), range(4)))
        self.assertEqual(sum(len(r['added']) for r in results), 200)
        saved = server.list_feedback()['items']
        self.assertEqual(len(saved), 200)
        self.assertEqual(len({r['id'] for r in saved}), 200)
        self.assertTrue(all(r['status'] == ('done' if r['origin']['id'] % 2 else 'open') for r in saved))
        server.admin_update_feedback({'ids': [1], 'status': 'open'})
        self.assertEqual(next(r for r in server.list_feedback()['items'] if r['id'] == 1)['status'], 'open')

    def test_distinct_reports_with_identical_content_are_not_lost(self):
        item = {'id': 1, 'at': 1234, 'kind': 'bug', 'text': 'same report'}
        server.import_feedback({'source': 'remote', 'items': [item]})
        result = server.import_feedback({'source': 'remote', 'items': [{**item, 'id': 2}]})
        self.assertEqual(len(result['added']), 1)
        self.assertEqual(len(server.list_feedback()['items']), 2)

    def test_queue_uses_imported_status_and_local_overrides(self):
        path = os.path.join(os.path.dirname(os.path.dirname(__file__)), '.claude', 'skills', 'feedback-queue', 'queue.py')
        spec = importlib.util.spec_from_file_location('feedback_queue', path)
        queue = importlib.util.module_from_spec(spec)
        spec.loader.exec_module(queue)
        item = {'id': 7, 'at': 1234, 'kind': 'bug', 'text': 'already resolved', 'status': 'done'}
        server.import_feedback({'source': 'remote', 'items': [item]})
        with mock.patch.object(queue, 'FEEDBACK', self.file), mock.patch.object(queue, 'STATUS', server.FEEDBACK_STATUS):
            initial = queue.reports()
            self.assertEqual(initial['1']['status'], 'done')
            self.assertEqual(queue.diff({}, initial), [])
            server.set_feedback_status({'id': 1, 'status': 'open'})
            reopened = queue.reports()
            self.assertEqual(reopened['1']['status'], 'open')
            self.assertEqual(queue.diff(initial, reopened), [('1', 'reopened')])

    def test_queue_detects_screenshot_replacements_and_supports_old_snapshots(self):
        path = os.path.join(os.path.dirname(os.path.dirname(__file__)), '.claude', 'skills', 'feedback-queue', 'queue.py')
        spec = importlib.util.spec_from_file_location('feedback_queue_images', path)
        queue = importlib.util.module_from_spec(spec)
        spec.loader.exec_module(queue)
        image = 'data:image/png;base64,' + base64.b64encode(b'\x89PNG\r\n\x1a\n' + b'x' * 40).decode()
        report_id = server.admin_add_feedback({'kind': 'bug', 'text': 'picture report', 'add_images': [image]})['id']
        with mock.patch.object(queue, 'FEEDBACK', self.file), mock.patch.object(queue, 'STATUS', server.FEEDBACK_STATUS):
            before = queue.reports()
            name = server.list_feedback()['items'][0]['images'][0]
            server.admin_update_feedback({'ids': [report_id], 'remove_images': [name], 'add_images': [image]})
            after = queue.reports()
            self.assertEqual(queue.diff(before, after), [(str(report_id), 'screenshot')])
            old_snapshot = {str(report_id): {k: v for k, v in before[str(report_id)].items() if k != 'image_names'}}
            self.assertEqual(queue.diff(old_snapshot, before), [])
            server.admin_update_feedback({'ids': [report_id], 'add_images': [image]})
            self.assertEqual(queue.diff(old_snapshot, queue.reports()), [(str(report_id), 'screenshot')])

    def test_corrupt_status_is_not_overwritten_or_treated_as_open(self):
        server.append_feedback('bug', 'existing report', None, {})
        path = os.path.join(os.path.dirname(os.path.dirname(__file__)), '.claude', 'skills', 'feedback-queue', 'queue.py')
        spec = importlib.util.spec_from_file_location('feedback_queue_corrupt', path)
        queue = importlib.util.module_from_spec(spec)
        spec.loader.exec_module(queue)
        for damaged in ('{broken', '[]', '{"1":"unknown"}', '{"abc":"done"}', '{"0":"open"}'):
            with open(server.FEEDBACK_STATUS, 'w', encoding='utf-8') as f:
                f.write(damaged)
            with self.assertRaises(server.FeedbackStorageError):
                server.list_feedback()
            with self.assertRaises(server.FeedbackStorageError):
                server.admin_update_feedback({'ids': [1], 'status': 'done', 'text': 'changed text'})
            with open(server.FEEDBACK_STATUS, encoding='utf-8') as f:
                self.assertEqual(f.read(), damaged)
            with open(self.file, encoding='utf-8') as f:
                self.assertIn('existing report', f.read())
            with mock.patch.object(queue, 'FEEDBACK', self.file), mock.patch.object(queue, 'STATUS', server.FEEDBACK_STATUS):
                with self.assertRaisesRegex(ValueError, 'status file is invalid'):
                    queue.reports()

    def test_submission_retries_are_idempotent_and_content_checked(self):
        request = {'kind': 'bug', 'text': 'the board is cut off', 'request_id': 'ab' * 16}
        with mock.patch('builtins.print'):
            with concurrent.futures.ThreadPoolExecutor(max_workers=4) as pool:
                results = list(pool.map(lambda _: server.submit_feedback(request), range(4)))
        self.assertEqual({result['id'] for result in results}, {1})
        self.assertEqual(len(server.list_feedback()['items']), 1)
        server.admin_update_feedback({'ids': [1], 'text': 'edited by maintainer'})
        with mock.patch('builtins.print'):
            self.assertEqual(server.submit_feedback(request)['id'], 1)
        with self.assertRaisesRegex(server.GameError, 'different feedback'):
            server.submit_feedback({**request, 'text': 'different report'})
        with self.assertRaisesRegex(server.GameError, 'different feedback'):
            server.submit_feedback({**request, 'context': {'game': 'changed'}})
        with self.assertRaisesRegex(server.GameError, 'different feedback'):
            server.submit_feedback({**request, 'name': 'Different player'})
        with self.assertRaisesRegex(server.GameError, 'request ID'):
            server.submit_feedback({**request, 'request_id': '../invalid'})
        with mock.patch('builtins.print'):
            self.assertEqual(server.submit_feedback({'kind': 'bug', 'text': 'older client'})['id'], 2)
        self.assertEqual(len(server.list_feedback()['items']), 2)

    def test_legacy_request_fingerprint_remains_retryable(self):
        request = {'kind': 'bug', 'text': 'legacy retry works', 'name': 'Player',
                   'context': {'game': 'test'}, 'request_id': 'cd' * 16}
        import hashlib
        legacy = hashlib.sha256(json.dumps(['bug', request['text'], None]).encode()).hexdigest()
        with open(self.file, 'w', encoding='utf-8') as f:
            f.write(json.dumps({'id': 1, 'at': 1, 'kind': 'bug', 'text': request['text'],
                                'name': 'Player', 'context': {'game': 'test'}, 'request_id': request['request_id'],
                                'request_fingerprint': legacy}) + '\n')
        self.assertEqual(server.submit_feedback(request)['id'], 1)

    def test_new_reports_do_not_inherit_orphaned_statuses(self):
        server.append_feedback('bug', 'existing report', None, {})
        with open(server.FEEDBACK_STATUS, 'w', encoding='utf-8') as f:
            json.dump({'2': 'done', '4': 'done'}, f)
        created = server.append_feedback('idea', 'new report', None, {})
        self.assertEqual(created['id'], 3)
        imported = server.import_feedback({'source': 'public', 'items': [
            {'id': 1, 'at': 1234, 'kind': 'bug', 'text': 'first remote'},
            {'id': 2, 'at': 1235, 'kind': 'bug', 'text': 'second remote'}]})
        self.assertEqual(imported['added'], [5, 6])
        entries = {item['id']: item for item in server.list_feedback()['items']}
        self.assertTrue(all(entries[i]['status'] == 'open' for i in (3, 5, 6)))

    def test_new_ids_do_not_collide_with_existing_ids_after_a_gap(self):
        existing = [{'id': 1, 'at': 1, 'kind': 'bug', 'text': 'first', 'context': {}},
                    {'id': 3, 'at': 2, 'kind': 'idea', 'text': 'third', 'context': {}}]
        with open(self.file, 'w', encoding='utf-8') as f:
            for item in existing:
                f.write(json.dumps(item) + '\n')
        appended = server.append_feedback('bug', 'new report', None, {})
        self.assertEqual(appended['id'], 4)
        result = server.import_feedback({'source': 'public', 'items': [
            {'id': 1, 'at': 3, 'kind': 'bug', 'text': 'remote report'}]})
        self.assertEqual(result['added'], [5])
        ids = [item['id'] for item in server.list_feedback()['items']]
        self.assertEqual(len(ids), len(set(ids)))

    def test_duplicate_ids_stop_reads_and_writes_without_changes(self):
        report = {'id': 1, 'at': 1, 'kind': 'bug', 'text': 'report', 'context': {}}
        with open(self.file, 'w', encoding='utf-8') as f:
            f.write(json.dumps(report) + '\n' + json.dumps(report) + '\n')
        with open(self.file, 'rb') as f:
            before = f.read()
        for operation in (lambda: server.list_feedback(),
                          lambda: server.append_feedback('bug', 'new report', None, {}),
                          lambda: server.admin_update_feedback({'ids': [1], 'status': 'done'}),
                          lambda: server.import_feedback({'source': 'public', 'items': []})):
            with self.assertRaisesRegex(server.FeedbackStorageError, 'line 2 has a duplicate ID'):
                operation()
        with open(self.file, 'rb') as f:
            self.assertEqual(f.read(), before)
        self.assertFalse(os.path.exists(server.FEEDBACK_STATUS))

    def test_damaged_inbox_is_not_hidden_or_modified(self):
        server.append_feedback('bug', 'valid report', None, {})
        path = os.path.join(os.path.dirname(os.path.dirname(__file__)), '.claude', 'skills', 'feedback-queue', 'queue.py')
        spec = importlib.util.spec_from_file_location('feedback_queue_damaged', path)
        queue = importlib.util.module_from_spec(spec)
        spec.loader.exec_module(queue)
        with open(self.file, 'a', encoding='utf-8') as f:
            f.write('{broken')
        with open(self.file, 'rb') as f:
            before = f.read()
        item = {'id': 5, 'at': 1234, 'kind': 'bug', 'text': 'remote report'}
        operations = [lambda: server.list_feedback(),
                      lambda: server.import_feedback({'source': 'remote', 'items': [item]}),
                      lambda: server.admin_update_feedback({'ids': [1], 'status': 'done'}),
                      lambda: server.append_feedback('idea', 'another report', None, {})]
        for operation in operations:
            with self.assertRaisesRegex(server.FeedbackStorageError, 'inbox line 2'):
                operation()
        with mock.patch.object(queue, 'FEEDBACK', self.file), mock.patch.object(queue, 'STATUS', server.FEEDBACK_STATUS):
            with self.assertRaisesRegex(ValueError, 'inbox line 2'):
                queue.reports()
        with open(self.file, 'rb') as f:
            self.assertEqual(f.read(), before)
        self.assertFalse(os.path.exists(server.FEEDBACK_STATUS))

    def test_invalid_batch_is_rejected_without_partial_import(self):
        good = {'id': 1, 'at': 1234, 'kind': 'bug', 'text': 'valid report'}
        bad = {'id': 2, 'at': float('nan'), 'kind': 'bug', 'text': 'broken report'}
        with self.assertRaisesRegex(server.GameError, 'report #2'):
            server.import_feedback({'source': 'remote', 'items': [good, bad]})
        self.assertFalse(os.path.exists(self.file))
        with self.assertRaisesRegex(server.GameError, 'position 1'):
            server.import_feedback({'source': 'remote', 'items': [{'id': True}]})

    def test_status_rejects_unknown_ids_without_affecting_future_reports(self):
        with self.assertRaises(server.GameError):
            server.set_feedback_status({'id': 1, 'status': 'done'})
        with self.assertRaises(server.GameError):
            server.set_feedback_status({'id': True, 'status': 'done'})
        entry = server.append_feedback('bug', 'a real report', None, {})
        self.assertEqual(entry['id'], 1)
        self.assertEqual(server.list_feedback()['items'][0]['status'], 'open')
        server.set_feedback_status({'id': 1, 'status': 'done'})
        self.assertEqual(server.list_feedback()['items'][0]['status'], 'done')

    def test_wontfix_status_round_trips_and_imports(self):
        server.append_feedback('idea', 'out of scope', None, {})
        server.set_feedback_status({'id': 1, 'status': 'wontfix'})
        self.assertEqual(server.list_feedback()['items'][0]['status'], 'wontfix')
        server.admin_update_feedback({'ids': [1], 'status': 'open'})
        self.assertEqual(server.list_feedback()['items'][0]['status'], 'open')
        with self.assertRaises(server.GameError):
            server.set_feedback_status({'id': 1, 'status': 'wont-fix'})
        server.import_feedback({'source': 'remote', 'items': [{'id': 9, 'at': 1234, 'kind': 'idea', 'text': 'declined there', 'status': 'wontfix'}]})
        self.assertEqual(next(r for r in server.list_feedback()['items'] if r['id'] == 2)['status'], 'wontfix')

    def test_adding_report_with_screenshot_is_atomic_on_capacity_errors(self):
        image = 'data:image/png;base64,' + base64.b64encode(b'\x89PNG\r\n\x1a\n' + b'x' * 40).decode()
        body = {'kind': 'bug', 'text': 'report with screenshot', 'add_images': [image]}
        with mock.patch.object(server, 'SHOT_TOTAL_BYTES', 1):
            with self.assertRaises(server.CapacityError):
                server.admin_add_feedback(body)
        self.assertFalse(os.path.exists(self.file))
        with mock.patch.object(server, 'FEEDBACK_MAX_BYTES', 1):
            with self.assertRaises(server.CapacityError):
                server.admin_add_feedback(body)
        self.assertFalse(os.path.exists(self.file))
        self.assertEqual(os.listdir(server.SHOT_DIR), [])
        result = server.admin_add_feedback(body)
        report = server.list_feedback()['items'][0]
        self.assertEqual(report['id'], result['id'])
        self.assertEqual(len(report['images']), 1)
        self.assertTrue(os.path.isfile(os.path.join(server.SHOT_DIR, report['images'][0])))

    def test_update_with_unknown_id_is_rejected_before_mutating_reports(self):
        server.append_feedback('bug', 'existing report', None, {})
        with open(self.file, 'rb') as f:
            before = f.read()
        with self.assertRaisesRegex(server.GameError, 'Unknown report IDs: 999'):
            server.admin_update_feedback({'ids': [1, 999], 'priority': 'high', 'status': 'done'})
        with open(self.file, 'rb') as f:
            self.assertEqual(f.read(), before)
        self.assertFalse(os.path.exists(server.FEEDBACK_STATUS))

    def test_append_enforces_limit_for_full_encoded_report(self):
        with mock.patch.object(server, 'FEEDBACK_MAX_BYTES', 20):
            with self.assertRaises(server.CapacityError):
                server.append_feedback('idea', 'hello', None, {})
        self.assertFalse(os.path.exists(self.file))

    def test_import_keeps_priority_triage_note_and_issue(self):  # #454
        item = {'id': 7, 'at': 1234, 'kind': 'bug', 'text': 'triaged elsewhere', 'priority': 'high',
                'note': '  private: repro on the big tablet  ', 'issue': 'room-identity', 'context': {'game': 'putt'}}
        server.import_feedback({'source': 'remote', 'items': [item]})
        report = server.list_feedback()['items'][0]
        self.assertEqual(report['priority'], 'high')
        self.assertEqual(report['note'], 'private: repro on the big tablet')
        self.assertEqual(report['issue'], 'room-identity')
        self.assertEqual(report['context'].get('game'), 'putt')

    def test_duplicate_content_and_capacity_preflight(self):
        item = {'id': 1, 'at': 1234, 'kind': 'idea', 'text': 'same report'}
        with mock.patch.object(server, 'FEEDBACK_MAX_BYTES', 1):
            with self.assertRaises(server.CapacityError):
                server.import_feedback({'source': 'remote', 'items': [item]})
        self.assertFalse(os.path.exists(self.file))
        result = server.import_feedback({'source': 'remote', 'items': [item, {**item, 'id': 2}]})
        self.assertEqual(len(result['added']), 2)
        self.assertEqual(server.import_feedback({'source': 'remote', 'items': [item]})['added'], [])


if __name__ == '__main__':
    unittest.main()
