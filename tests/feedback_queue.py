#!/usr/bin/env python3
"""Large queue display and change processing without touching live queue state."""
import contextlib
import fcntl
import importlib.util
import io
import json
import os
import sys
import subprocess
import tempfile
import threading
import unittest
from unittest import mock

PATH = os.path.join(os.path.dirname(os.path.dirname(__file__)), '.claude', 'skills', 'feedback-queue', 'queue.py')
spec = importlib.util.spec_from_file_location('feedback_queue_test', PATH)
queue = importlib.util.module_from_spec(spec)
spec.loader.exec_module(queue)


def report(i, priority=''):
    return {'kind': 'bug', 'text': f'report {i}', 'note': '', 'priority': priority,
            'verify': False, 'images': 0, 'image_names': [], 'touched': None,
            'game': None, 'status': 'open'}


class QueueTest(unittest.TestCase):
    def setUp(self):
        temporary = tempfile.TemporaryDirectory()
        self.addCleanup(temporary.cleanup)
        patcher = mock.patch.object(queue, 'STATE_DIR', temporary.name)
        patcher.start()
        self.addCleanup(patcher.stop)

    def test_queue_lock_serializes_contending_transactions(self):
        entered = threading.Event()
        done = threading.Event()
        def contender():
            with queue.queue_lock():
                entered.set()
            done.set()
        with queue.queue_lock():
            thread = threading.Thread(target=contender)
            thread.start()
            self.assertFalse(entered.wait(0.05))
        self.assertTrue(done.wait(2))
        thread.join()

    def test_queue_lock_prevents_lost_updates_between_processes(self):
        state_path = os.path.join(queue.STATE_DIR, 'state.json')
        with open(state_path, 'w', encoding='utf-8') as f:
            json.dump({'seq': 0}, f)
        script = """
import importlib.util, os, sys
spec = importlib.util.spec_from_file_location('queue_worker', sys.argv[1])
module = importlib.util.module_from_spec(spec)
spec.loader.exec_module(module)
module.STATE_DIR = sys.argv[2]
module.STATE = os.path.join(module.STATE_DIR, 'state.json')
for _ in range(50):
    with module.queue_lock():
        state = module.load_state()
        state['seq'] += 1
        module.save_state(state)
"""
        workers = [subprocess.Popen([sys.executable, '-c', script, PATH, queue.STATE_DIR],
                                    stdout=subprocess.PIPE, stderr=subprocess.PIPE) for _ in range(2)]
        for worker in workers:
            stdout, stderr = worker.communicate(timeout=10)
            self.assertEqual(worker.returncode, 0, (stdout, stderr))
        with open(state_path, encoding='utf-8') as f:
            self.assertEqual(json.load(f)['seq'], 100)

    def test_watcher_releases_lock_while_waiting(self):
        class Finished(Exception):
            pass
        current = {'1': report(1)}
        state = queue.fresh_state(current)
        def check_wait(_seconds):
            with open(os.path.join(queue.STATE_DIR, '.lock'), 'a') as lock:
                fcntl.flock(lock, fcntl.LOCK_EX | fcntl.LOCK_NB)
                fcntl.flock(lock, fcntl.LOCK_UN)
            raise Finished()
        with mock.patch.object(queue, 'reports', return_value=current), mock.patch.object(queue, 'save_state'), mock.patch.object(queue, 'load_state', return_value=state), mock.patch.object(queue.time, 'sleep', side_effect=check_wait), mock.patch.object(sys, 'argv', ['queue.py', 'watch']):
            with self.assertRaises(Finished):
                queue.main()

    def test_invalid_utf8_status_stops_queue_without_changing_state(self):
        status_path = os.path.join(queue.STATE_DIR, 'status.json')
        with open(status_path, 'wb') as f:
            f.write(b'\xff')
        with mock.patch.object(queue, 'STATUS', status_path), mock.patch.object(queue, 'save_state') as save:
            with self.assertRaisesRegex(ValueError, 'status file is invalid'):
                queue.poll(queue.fresh_state({}), quiet=True)
        save.assert_not_called()

    def test_reader_retries_partial_append_without_hiding_corruption(self):
        path = os.path.join(queue.STATE_DIR, 'feedback.jsonl')
        complete = json.dumps({'id': 1, 'kind': 'bug', 'text': 'hello \u2028 world'}, ensure_ascii=False).encode('utf-8') + b'\n'
        split = complete.index(b'\xe2') + 1
        with open(path, 'wb') as f:
            f.write(complete[:split])
        def finish_append(_seconds):
            with open(path, 'ab') as f:
                f.write(complete[split:])
        with mock.patch.object(queue, 'FEEDBACK', path), mock.patch.object(queue, 'STATUS', path + '-status'), mock.patch.object(queue.time, 'sleep', side_effect=finish_append):
            self.assertEqual(queue.reports()['1']['text'], 'hello \u2028 world')
        with open(path, 'wb') as f:
            f.write(b'{broken')
        with mock.patch.object(queue, 'FEEDBACK', path), mock.patch.object(queue, 'STATUS', path + '-status'), mock.patch.object(queue.time, 'sleep'):
            with self.assertRaisesRegex(ValueError, 'inbox line 1 is invalid'):
                queue.reports()

    def test_large_catchup_preserves_work_and_bounded_list(self):
        before = {'1': report(1)}
        state = queue.fresh_state(before)
        state['queue']['1'] = {'seq': 1, 'events': ['new'], 'queued': 'earlier'}
        state['seq'] = 1
        state['ledger']['9000'] = {'accepted': 'earlier', 'rounds': []}
        current = {str(i): report(i, 'high' if i == 100 else '') for i in range(1, 1502)}
        with mock.patch.object(queue, 'reports', return_value=current), mock.patch.object(queue, 'save_state'):
            state, events = queue.poll(state, quiet=True)
            self.assertEqual(len(events), 1500)
            self.assertEqual(len(state['queue']), 1501)
            self.assertEqual(state['queue']['1']['seq'], 1)
            output = io.StringIO()
            with mock.patch.object(queue, 'load_state', return_value=state), mock.patch.object(sys, 'argv', ['queue.py', 'list', '--limit', '3']), contextlib.redirect_stdout(output):
                queue.main()
        text = output.getvalue()
        self.assertEqual(sum(line.startswith('queue ') for line in text.splitlines()), 3)
        self.assertTrue(text.startswith('queue  #100 [high]'))
        self.assertIn('1498 more queued', text)
        self.assertIn('accepted #9000', text)
        self.assertEqual(len(state['queue']), 1501)

    def test_watch_catchup_limits_output_without_losing_events(self):
        state = queue.fresh_state({})
        current = {str(i): report(i) for i in range(1, 1501)}
        state['ledger']['9000'] = {'accepted': 'earlier', 'rounds': []}
        output = io.StringIO()
        with mock.patch.object(queue, 'reports', return_value=current), mock.patch.object(queue, 'save_state'), mock.patch.object(queue, 'load_state', return_value=state), mock.patch.object(sys, 'argv', ['queue.py', 'watch']), contextlib.redirect_stdout(output):
            queue.main()
        lines = output.getvalue().splitlines()
        self.assertEqual(sum(line.startswith('queued #') for line in lines), 20)
        self.assertIn('1480 more queued', output.getvalue())
        self.assertIn('accepted #9000', output.getvalue())
        self.assertEqual(len(state['queue']), 1500)

    def test_limit_also_bounds_ignored_reports(self):
        current = {str(i): report(i, 'none') for i in range(1, 101)}
        state = queue.fresh_state({})
        output = io.StringIO()
        with mock.patch.object(queue, 'reports', return_value=current), mock.patch.object(queue, 'save_state'), mock.patch.object(queue, 'load_state', return_value=state), mock.patch.object(sys, 'argv', ['queue.py', 'list', '--limit', '3']), contextlib.redirect_stdout(output):
            queue.main()
        self.assertEqual(sum(line.startswith('ignored #') for line in output.getvalue().splitlines()), 3)
        self.assertIn('97 more ignored', output.getvalue())
        self.assertEqual(len(state['queue']), 100)

    def test_preview_is_bounded_and_does_not_modify_state(self):
        state = queue.fresh_state({'1': report(1)})
        current = {str(i): report(i) for i in range(1, 102)}
        before = repr(state)
        output = io.StringIO()
        with mock.patch.object(queue, 'reports', return_value=current), mock.patch.object(queue, 'save_state') as save, mock.patch.object(queue, 'load_state', return_value=state), mock.patch.object(sys, 'argv', ['queue.py', 'preview', '--limit', '3']), contextlib.redirect_stdout(output):
            queue.main()
        self.assertEqual(repr(state), before)
        save.assert_not_called()
        self.assertIn('100 pending change(s): new 100', output.getvalue())
        self.assertIn('97 more changes', output.getvalue())
        self.assertIn('Preview only', output.getvalue())

    def test_preview_without_snapshot_does_not_create_one(self):
        output = io.StringIO()
        with mock.patch.object(queue, 'load_state', return_value=None), mock.patch.object(queue, 'save_state') as save, mock.patch.object(sys, 'argv', ['queue.py', 'preview']), contextlib.redirect_stdout(output):
            queue.main()
        save.assert_not_called()
        self.assertIn('first poll will establish a baseline', output.getvalue())

    def test_bad_limit_is_explained(self):
        current = {'1': report(1)}
        state = queue.fresh_state(current)
        with mock.patch.object(queue, 'reports', return_value=current), mock.patch.object(queue, 'save_state') as save, mock.patch.object(queue, 'load_state', return_value=state), mock.patch.object(sys, 'argv', ['queue.py', 'list', '--limit', '0']):
            with self.assertRaisesRegex(SystemExit, 'positive integer'):
                queue.main()
        save.assert_not_called()
        self.assertFalse(os.path.exists(os.path.join(queue.STATE_DIR, '.lock')))

    def test_ignored_report_cannot_be_dropped_unless_already_in_progress(self):
        current = {'1': report(1, 'none')}
        state = queue.fresh_state(current)
        state['queue']['1'] = {'seq': 1, 'events': ['new']}
        with mock.patch.object(queue, 'reports', return_value=current), mock.patch.object(queue, 'save_state'), mock.patch.object(queue, 'load_state', return_value=state), mock.patch.object(sys, 'argv', ['queue.py', 'drop', '1']):
            with self.assertRaisesRegex(SystemExit, 'priority none'):
                queue.main()
        self.assertIn('1', state['queue'])
        state['ledger']['1'] = {'rounds': [], 'working': {'head': 'original'}}
        with mock.patch.object(queue, 'reports', return_value=current), mock.patch.object(queue, 'save_state'), mock.patch.object(queue, 'load_state', return_value=state), mock.patch.object(sys, 'argv', ['queue.py', 'drop', '1']), contextlib.redirect_stdout(io.StringIO()):
            queue.main()
        self.assertNotIn('1', state['queue'])
        self.assertNotIn('working', state['ledger']['1'])

    def test_dropping_started_item_clears_tracking_without_deleting_snapshot(self):
        current = {'1': report(1)}
        state = queue.fresh_state(current)
        state['queue']['1'] = {'seq': 1, 'events': ['new'], 'queued': 'earlier'}
        state['ledger']['1'] = {'rounds': [], 'working': {'head': 'original'}}
        base = os.path.join(queue.STATE_DIR, 'base', '1')
        os.makedirs(base)
        marker = os.path.join(base, 'original.txt')
        with open(marker, 'w', encoding='utf-8') as f:
            f.write('original baseline')
        output = io.StringIO()
        with mock.patch.object(queue, 'reports', return_value=current), mock.patch.object(queue, 'save_state'), mock.patch.object(queue, 'load_state', return_value=state), mock.patch.object(sys, 'argv', ['queue.py', 'drop', '1', 'duplicate']), contextlib.redirect_stdout(output):
            queue.main()
        self.assertNotIn('1', state['queue'])
        self.assertNotIn('working', state['ledger']['1'])
        self.assertIn('working-tree edits remain', output.getvalue())
        with open(marker, encoding='utf-8') as f:
            self.assertEqual(f.read(), 'original baseline')

    def test_missing_report_does_not_block_next_and_remains_visible(self):
        current = {'2': report(2)}
        state = queue.fresh_state(current)
        state['queue'] = {'1': {'seq': 1, 'events': ['new']}, '2': {'seq': 2, 'events': ['new']}}
        self.assertEqual([i for i, _ in queue.order(state, current)], ['2'])
        output = io.StringIO()
        with mock.patch.object(queue, 'reports', return_value=current), mock.patch.object(queue, 'save_state'), mock.patch.object(queue, 'load_state', return_value=state), mock.patch.object(sys, 'argv', ['queue.py', 'list']), contextlib.redirect_stdout(output):
            queue.main()
        self.assertIn('unavailable #1', output.getvalue())
        self.assertIn('1', state['queue'])

    def test_start_respects_priority_and_ignored_reports(self):
        current = {'1': report(1), '2': report(2, 'high'), '3': report(3, 'none')}
        state = queue.fresh_state(current)
        state['queue'] = {str(i): {'seq': i, 'events': ['new'], 'queued': 'earlier'} for i in range(1, 4)}
        with mock.patch.object(queue, 'poll', return_value=(state, [])), mock.patch.object(queue.subprocess, 'run') as run:
            with self.assertRaisesRegex(SystemExit, 'priority order.*#2'):
                queue.start(state, '1')
            with self.assertRaisesRegex(SystemExit, 'priority none'):
                queue.start(state, '3')
            with self.assertRaisesRegex(SystemExit, 'not an available queued report'):
                queue.start(state, '4')
        run.assert_not_called()
        self.assertFalse(os.path.exists(os.path.join(queue.STATE_DIR, 'base')))

    def test_failed_check_flag_is_remembered_until_seen_in_inbox(self):
        current = {'1': report(1)}
        state = queue.fresh_state(current)
        state['queue']['1'] = {'seq': 1, 'events': ['new']}
        state['ledger']['1'] = {'rounds': [], 'working': {'head': 'original', 'started': 'earlier', 'dirty': {}}}
        with mock.patch.object(queue, 'reports', return_value=current), mock.patch.object(queue, 'dirty_files', return_value=[]), mock.patch.object(queue, 'flag', return_value=False), mock.patch.object(queue, 'save_state'), mock.patch.object(queue.subprocess, 'run'), contextlib.redirect_stdout(io.StringIO()):
            queue.finish(state, '1')
        self.assertTrue(state['ledger']['1']['needs_check_flag'])
        self.assertNotIn('working', state['ledger']['1'])
        output = io.StringIO()
        with mock.patch.object(queue, 'reports', return_value=current), mock.patch.object(queue, 'save_state'), mock.patch.object(queue, 'load_state', return_value=state), mock.patch.object(sys, 'argv', ['queue.py', 'watch']), contextlib.redirect_stdout(output):
            queue.main()
        self.assertIn('needs check flag #1', output.getvalue())
        checked = {'1': {**current['1'], 'verify': True}}
        with mock.patch.object(queue, 'reports', return_value=checked), mock.patch.object(queue, 'save_state'):
            queue.poll(state, quiet=True)
        self.assertNotIn('needs_check_flag', state['ledger']['1'])

    def test_wontfix_drops_queued_item_without_accepting_it(self):
        state = queue.fresh_state({'1': report(1)})
        state['queue'] = {'1': {'seq': 1, 'events': ['new']}}
        state['ledger']['1'] = {'rounds': [{'files': [], 'clean_at_start': []}]}
        declined = {'1': {**report(1), 'status': 'wontfix'}}
        with mock.patch.object(queue, 'reports', return_value=declined), mock.patch.object(queue, 'save_state'):
            _, events = queue.poll(state, quiet=True)
        self.assertEqual(events, [('1', 'declined')])
        self.assertNotIn('1', state['queue'])
        self.assertEqual(queue.accepted(state), [])
        self.assertEqual(queue.diff(declined, {'1': report(1)}), [('1', 'reopened')])

    def test_resolved_report_cannot_finish_or_stage_while_work_is_in_progress(self):
        done = {**report(1), 'status': 'done'}
        state = queue.fresh_state({'1': done})
        state['ledger']['1'] = {'rounds': [{'files': [], 'clean_at_start': []}],
                                'working': {'head': 'original'}, 'accepted': 'earlier'}
        with mock.patch.object(queue, 'reports', return_value={'1': done}), mock.patch.object(queue, 'dirty_files') as dirty, mock.patch.object(queue, 'git') as git:
            with self.assertRaisesRegex(SystemExit, 'reopen it before finishing'):
                queue.finish(state, '1')
            with self.assertRaisesRegex(SystemExit, 'still in progress'):
                queue.stage(state, '1')
            dirty.assert_not_called()
            git.assert_not_called()
        self.assertEqual(queue.accepted(state), [])
        with mock.patch.object(queue, 'load_state', return_value=state), mock.patch.object(queue, 'save_state') as save, mock.patch.object(sys, 'argv', ['queue.py', 'committed', '1', 'abc1234']):
            with self.assertRaisesRegex(SystemExit, 'still in progress'):
                queue.main()
        save.assert_not_called()
        self.assertNotIn('commit', state['ledger']['1'])
        self.assertIn('working', state['ledger']['1'])

    def test_next_and_watch_report_in_progress_work_before_new_items(self):
        current = {'1': report(1), '2': report(2, 'high')}
        state = queue.fresh_state(current)
        state['queue'] = {str(i): {'seq': i, 'events': ['new']} for i in (1, 2)}
        state['ledger']['1'] = {'rounds': [], 'working': {'head': 'original'}}
        with mock.patch.object(queue, 'reports', return_value=current), mock.patch.object(queue, 'save_state'), mock.patch.object(queue, 'load_state', return_value=state):
            output = io.StringIO()
            with mock.patch.object(sys, 'argv', ['queue.py', 'next']), contextlib.redirect_stdout(output):
                queue.main()
            selected = json.loads(output.getvalue())
            self.assertEqual((selected['id'], selected['working']), (1, True))
            output = io.StringIO()
            with mock.patch.object(sys, 'argv', ['queue.py', 'watch']), contextlib.redirect_stdout(output):
                queue.main()
            self.assertIn('working #1: finish or drop', output.getvalue())
            self.assertNotIn('queued #2', output.getvalue())

    def test_starting_another_item_cannot_overlap_in_progress_work(self):
        state = queue.fresh_state({'1': report(1), '2': report(2)})
        state['ledger']['1'] = {'rounds': [], 'working': {'head': 'original'}}
        with mock.patch.object(queue, 'poll') as poll, mock.patch.object(queue.subprocess, 'run') as run:
            with self.assertRaisesRegex(SystemExit, '#1 is already in progress'):
                queue.start(state, '2')
        poll.assert_not_called()
        run.assert_not_called()
        self.assertEqual(state['ledger']['1']['working']['head'], 'original')
        self.assertNotIn('2', state['ledger'])

    def test_starting_twice_preserves_existing_snapshot(self):
        state = queue.fresh_state({'1': report(1)})
        state['ledger']['1'] = {'rounds': [], 'working': {'head': 'original'}}
        base = os.path.join(queue.STATE_DIR, 'base', '1')
        os.makedirs(base)
        marker = os.path.join(base, 'original.txt')
        with open(marker, 'w', encoding='utf-8') as f:
            f.write('original baseline')
        with mock.patch.object(queue, 'poll') as poll, mock.patch.object(queue.subprocess, 'run') as run:
            with self.assertRaisesRegex(SystemExit, 'already started'):
                queue.start(state, '1')
        poll.assert_not_called()
        run.assert_not_called()
        with open(marker, encoding='utf-8') as f:
            self.assertEqual(f.read(), 'original baseline')
        self.assertEqual(state['ledger']['1']['working']['head'], 'original')

    def test_invalid_report_ids_are_rejected_before_touching_state_or_files(self):
        for command in ('start', 'finish', 'drop', 'stage', 'committed'):
            for report_id in ('../outside', '/tmp/outside', '0', '-1', '01', 'x'):
                args = [command, report_id] + (['abc1234'] if command == 'committed' else [])
                with self.subTest(args=args), mock.patch.object(queue, 'load_state') as load, mock.patch.object(queue.subprocess, 'run') as run, mock.patch.object(sys, 'argv', ['queue.py', *args]):
                    with self.assertRaisesRegex(SystemExit, 'positive decimal integer'):
                        queue.main()
                    load.assert_not_called()
                    run.assert_not_called()
        self.assertFalse(os.path.exists(os.path.join(queue.STATE_DIR, '.lock')))

    def test_missing_arguments_are_explained_before_state_changes(self):
        for args in (['start'], ['finish'], ['drop'], ['stage'], ['committed', '1']):
            with self.subTest(args=args), mock.patch.object(queue, 'load_state') as load, mock.patch.object(sys, 'argv', ['queue.py', *args]):
                with self.assertRaisesRegex(SystemExit, 'Usage:'):
                    queue.main()
                load.assert_not_called()

    def test_invalid_watch_intervals_do_not_read_or_change_state(self):
        for args in (['0'], ['-1'], ['nan'], ['inf'], ['oops'], ['1', '2']):
            with self.subTest(args=args), mock.patch.object(queue, 'load_state') as load, mock.patch.object(sys, 'argv', ['queue.py', 'watch', *args]):
                with self.assertRaisesRegex(SystemExit, 'positive finite'):
                    queue.main()
                load.assert_not_called()
        self.assertFalse(os.path.exists(os.path.join(queue.STATE_DIR, '.lock')))


if __name__ == '__main__':
    unittest.main()
