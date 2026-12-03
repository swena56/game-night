#!/usr/bin/env python3
"""Exercise merge batching and recovery without network access."""
import io
import json
import os
import sys
import unittest
from unittest import mock
from urllib.error import HTTPError, URLError

sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
import fetch_feedback


class MergeTest(unittest.TestCase):
    def test_batches_large_inbox_and_collects_ids(self):
        batches = []
        def respond(request, timeout):
            batch = json.loads(request.data)['items']
            batches.append(batch)
            return io.BytesIO(json.dumps({'added': [i['id'] for i in batch]}).encode())
        items = [{'id': i} for i in range(2501)]
        with mock.patch.object(fetch_feedback, 'urlopen', side_effect=respond):
            self.assertEqual(fetch_feedback.merge_local(items, 'remote', 'http://localhost'), list(range(2501)))
        self.assertEqual([len(batch) for batch in batches], [1000, 1000, 501])

    def test_interruption_reports_confirmed_progress_and_retry(self):
        replies = [io.BytesIO(b'{"added":[1]}'), URLError('offline')]
        with mock.patch.object(fetch_feedback, 'urlopen', side_effect=replies):
            with self.assertRaisesRegex(RuntimeError, '1 confirmed additions.*retry --merge'):
                fetch_feedback.merge_local([{'id': i} for i in range(1001)], 'remote', 'http://localhost')

    def test_local_server_error_explains_rejected_report(self):
        error = HTTPError('http://localhost', 400, 'Bad Request', {},
                          io.BytesIO(b'{"error":"Invalid report #42"}'))
        with mock.patch.object(fetch_feedback, 'urlopen', side_effect=error):
            with self.assertRaisesRegex(RuntimeError, 'Invalid report #42'):
                fetch_feedback.merge_local([{'id': 42}], 'remote', 'http://localhost')

    def test_batch_size_accounts_for_encoded_text(self):
        batches = []
        def respond(request, timeout):
            batches.append(json.loads(request.data)['items'])
            return io.BytesIO(b'{"added":[]}')
        with mock.patch.object(fetch_feedback, 'urlopen', side_effect=respond):
            fetch_feedback.merge_local([{'text': 'x' * 600000}, {'text': 'x' * 600000}], 'remote', 'http://localhost')
        self.assertEqual([len(batch) for batch in batches], [1, 1])


if __name__ == '__main__':
    unittest.main()
