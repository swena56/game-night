#!/usr/bin/env python3
"""Run a feedback queue work cycle in an isolated temporary Git repository."""
import contextlib
import importlib.util
import io
import json
import os
from pathlib import Path
import subprocess
import sys
import tempfile
import unittest
from unittest import mock

ROOT = Path(__file__).resolve().parent.parent
spec = importlib.util.spec_from_file_location('feedback_queue_workflow', ROOT / '.claude/skills/feedback-queue/queue.py')
queue = importlib.util.module_from_spec(spec)
spec.loader.exec_module(queue)


class QueueWorkflowTest(unittest.TestCase):
    def test_worktree_content_reads_symlink_target_without_following_it(self):
        with tempfile.TemporaryDirectory() as folder:
            repo = Path(folder)
            (repo / 'target').write_text('target contents', encoding='utf-8')
            (repo / 'link').symlink_to('target')
            with mock.patch.object(queue, 'ROOT', str(repo)):
                self.assertEqual(queue.worktree_content('link'), b'target')
                self.assertEqual(queue.worktree_content('target'), b'target contents')
                self.assertIsNone(queue.worktree_content('missing'))

    def test_conflicting_multi_round_stage_leaves_index_unchanged(self):
        with tempfile.TemporaryDirectory() as folder:
            repo = Path(folder)
            def git(*args):
                return subprocess.run(['git', *args], cwd=repo, check=True, capture_output=True, text=True).stdout
            git('init', '-q', '-b', 'main')
            git('config', 'user.name', 'Feedback Test')
            git('config', 'user.email', 'feedback-test@example.invalid')
            game = repo / 'game.py'
            game.write_text('a\nb\nc\n', encoding='utf-8')
            git('add', 'game.py'); git('commit', '-qm', 'baseline')
            game.write_text('a\nB\nc\n', encoding='utf-8')
            patch1 = repo / 'one.patch'; patch1.write_text(git('diff', '--binary'), encoding='utf-8')
            git('add', 'game.py')
            game.write_text('a\nB\nC\n', encoding='utf-8')
            patch2 = repo / 'two.patch'; patch2.write_text(git('diff', '--binary').replace('-c\n', '-MISSING\n'), encoding='utf-8')
            git('reset', '-q', '--hard', 'HEAD')
            state = {'ledger': {'1': {'rounds': [
                {'files': ['game.py'], 'clean_at_start': [], 'patch': str(patch1)},
                {'files': ['game.py'], 'clean_at_start': [], 'patch': str(patch2)}]}}}
            before = git('ls-files', '--stage')
            with mock.patch.object(queue, 'ROOT', str(repo)), mock.patch.object(queue, 'STATE_DIR', str(repo / 'state')), contextlib.redirect_stdout(io.StringIO()) as output:
                queue.stage(state, '1')
            self.assertIn('"mixed": [', output.getvalue())
            self.assertEqual(git('ls-files', '--stage'), before)
            self.assertEqual(git('diff', '--cached'), '')
            self.assertEqual(git('ls-files', '-u'), '')

    def test_multi_round_stage_succeeds_atomically_and_preserves_conflicts(self):
        for conflicting_index in (False, True):
            with self.subTest(conflicting_index=conflicting_index), tempfile.TemporaryDirectory() as folder:
                repo = Path(folder)
                def git(*args):
                    return subprocess.run(['git', *args], cwd=repo, check=True, capture_output=True, text=True).stdout
                git('init', '-q', '-b', 'main')
                git('config', 'user.name', 'Feedback Test')
                git('config', 'user.email', 'feedback-test@example.invalid')
                game = repo / 'game.py'
                game.write_text('a\nb\nc\n', encoding='utf-8')
                (repo / 'other.py').write_text('other = 1\n', encoding='utf-8')
                git('add', 'game.py', 'other.py'); git('commit', '-qm', 'baseline')
                game.write_text('a\nB\nc\n', encoding='utf-8')
                patch1 = repo / 'one.patch'; patch1.write_text(git('diff', '--binary'), encoding='utf-8')
                git('add', 'game.py')
                game.write_text('a\nB\nC\n', encoding='utf-8')
                patch2 = repo / 'two.patch'; patch2.write_text(git('diff', '--binary'), encoding='utf-8')
                git('reset', '-q', '--hard', 'HEAD')
                if conflicting_index:
                    game.write_text('a\nDIFFERENT\nc\n', encoding='utf-8')
                    git('add', 'game.py')
                (repo / 'other.py').write_text('other = 2\n', encoding='utf-8')
                git('add', 'other.py')
                index = repo / '.git' / 'index'
                index.chmod(0o600)
                before = git('ls-files', '--stage')
                before_diff = git('diff', '--cached')
                state = {'ledger': {'1': {'rounds': [
                    {'files': ['game.py'], 'clean_at_start': [], 'patch': str(patch1)},
                    {'files': ['game.py'], 'clean_at_start': [], 'patch': str(patch2)}]}}}
                with mock.patch.object(queue, 'ROOT', str(repo)), mock.patch.object(queue, 'STATE_DIR', str(repo / 'state')), contextlib.redirect_stdout(io.StringIO()) as output:
                    queue.stage(state, '1')
                if conflicting_index:
                    self.assertIn('mixed', output.getvalue())
                    self.assertEqual(git('ls-files', '--stage'), before)
                    self.assertEqual(git('diff', '--cached'), before_diff)
                else:
                    result = json.loads(output.getvalue())
                    self.assertEqual(result['staged_hunks'], ['game.py'])
                    self.assertEqual(result['mixed'], [])
                    self.assertIn('+B', git('diff', '--cached'))
                    self.assertIn('+C', git('diff', '--cached'))
                self.assertIn('+other = 2', git('diff', '--cached'))
                self.assertEqual(git('ls-files', '-u'), '')
                self.assertEqual(index.stat().st_mode & 0o777, 0o600)
                self.assertFalse((repo / '.git' / 'index.lock').exists())

    def test_literal_wildcard_filenames_do_not_stage_other_files(self):
        with tempfile.TemporaryDirectory() as folder:
            repo = Path(folder)
            def git(*args):
                return subprocess.run(['git', *args], cwd=repo, check=True, capture_output=True, text=True).stdout
            git('init', '-q', '-b', 'main')
            git('config', 'user.name', 'Feedback Test')
            git('config', 'user.email', 'feedback-test@example.invalid')
            names = ['[a].py', 'a.py', '*star?.py']
            for name in names:
                (repo / name).write_text('before\n', encoding='utf-8')
            git('add', '--', *names); git('commit', '-qm', 'baseline')
            for name in names:
                (repo / name).write_text('after\n', encoding='utf-8')
            patch = repo / 'all.patch'; patch.write_text(git('diff', '--binary'), encoding='utf-8')
            with mock.patch.object(queue, 'ROOT', str(repo)):
                for name in names:
                    git('reset', '-q', 'HEAD')
                    self.assertTrue(queue.stage_hunks_atomically(name, [str(patch)]), name)
                    self.assertEqual(git('diff', '--cached', '--name-only', '-z').split('\0')[:-1], [name])
                git('reset', '-q', 'HEAD')
                self.assertIsNone(queue.stage_hunks_atomically('missing.py', [str(patch)]))
                self.assertEqual(git('diff', '--cached'), '')

    def test_atomic_stage_works_with_split_index(self):
        with tempfile.TemporaryDirectory() as folder:
            repo = Path(folder)
            def git(*args):
                return subprocess.run(['git', *args], cwd=repo, check=True, capture_output=True, text=True).stdout
            git('init', '-q', '-b', 'main')
            git('config', 'user.name', 'Feedback Test')
            git('config', 'user.email', 'feedback-test@example.invalid')
            git('config', 'core.splitIndex', 'true')
            game = repo / 'game.py'
            game.write_text('before\n', encoding='utf-8')
            git('add', 'game.py'); git('commit', '-qm', 'baseline')
            game.write_text('after\n', encoding='utf-8')
            patch = repo / 'change.patch'; patch.write_text(git('diff', '--binary'), encoding='utf-8')
            git('reset', '-q', '--hard', 'HEAD')
            with mock.patch.object(queue, 'ROOT', str(repo)):
                self.assertTrue(queue.stage_hunks_atomically('game.py', [str(patch)]))
            self.assertIn('+after', git('diff', '--cached'))
            self.assertEqual(git('ls-files', '-u'), '')

    def test_existing_git_lock_is_not_removed_or_overwritten(self):
        with tempfile.TemporaryDirectory() as folder:
            repo = Path(folder)
            subprocess.run(['git', 'init', '-q', '-b', 'main'], cwd=repo, check=True)
            lock = repo / '.git' / 'index.lock'
            lock.write_text('another operation', encoding='utf-8')
            with mock.patch.object(queue, 'ROOT', str(repo)):
                with self.assertRaisesRegex(SystemExit, 'Git index is locked'):
                    queue.stage_hunks_atomically('game.py', [])
            self.assertEqual(lock.read_text(encoding='utf-8'), 'another operation')

    def test_existing_staged_edit_is_not_overwritten_by_whole_file_staging(self):
        with tempfile.TemporaryDirectory() as folder:
            repo = Path(folder)
            def git(*args):
                return subprocess.run(['git', *args], cwd=repo, check=True, capture_output=True, text=True).stdout
            git('init', '-q', '-b', 'main')
            git('config', 'user.name', 'Feedback Test')
            git('config', 'user.email', 'feedback-test@example.invalid')
            initial = ''.join(f'line {i}\n' for i in range(30))
            game = repo / 'game.py'; game.write_text(initial, encoding='utf-8')
            git('add', 'game.py'); git('commit', '-qm', 'baseline')
            finished = initial.replace('line 25\n', 'feedback fix\n')
            game.write_text(finished, encoding='utf-8')
            patch = repo / 'feedback.patch'; patch.write_text(git('diff', '--binary'), encoding='utf-8')
            with mock.patch.object(queue, 'ROOT', str(repo)):
                signature = queue.worktree_signature('game.py')
                game.write_text(initial.replace('line 2\n', 'prior staged edit\n'), encoding='utf-8')
                git('add', 'game.py')
                game.write_text(finished, encoding='utf-8')
                state = {'ledger': {'1': {'rounds': [{'files': ['game.py'], 'clean_at_start': ['game.py'],
                                                       'finished_state': {'game.py': signature}, 'patch': str(patch)}]}}}
                with contextlib.redirect_stdout(io.StringIO()) as output:
                    queue.stage(state, '1')
            result = json.loads(output.getvalue())
            self.assertEqual(result['staged_whole'], [])
            self.assertEqual(result['staged_hunks'], ['game.py'])
            self.assertIn('+prior staged edit', git('diff', '--cached'))
            self.assertIn('+feedback fix', git('diff', '--cached'))

    def test_start_finish_accept_and_stage(self):
        self.run_workflow(preexisting=False)

    def test_prior_uncommitted_edit_is_not_staged(self):
        self.run_workflow(preexisting=True)

    def test_edit_after_finish_is_not_staged(self):
        self.run_workflow(preexisting=False, late_edit=True)

    def test_late_edit_does_not_hide_recorded_mode_change(self):
        self.run_workflow(preexisting=False, late_edit=True, mode_change=True)

    def test_mode_change_to_preexisting_dirty_file_is_detected(self):
        self.run_workflow(preexisting=True, mode_change=True)

    def test_edit_racing_with_finish_is_not_marked_as_finished_work(self):
        self.run_workflow(preexisting=False, finish_race=True)

    def run_workflow(self, preexisting, late_edit=False, mode_change=False, finish_race=False):
        with tempfile.TemporaryDirectory() as folder:
            repo = Path(folder)
            def git(*args):
                return subprocess.run(['git', *args], cwd=repo, check=True, capture_output=True, text=True).stdout
            git('init', '-q', '-b', 'main')
            git('config', 'user.name', 'Feedback Test')
            git('config', 'user.email', 'feedback-test@example.invalid')
            (repo / '.gitignore').write_text('data/\n.claude/\n', encoding='utf-8')
            initial = ''.join(f'line {i}\n' for i in range(30))
            (repo / 'game.py').write_text(initial, encoding='utf-8')
            git('add', '.gitignore', 'game.py')
            git('commit', '-qm', 'baseline')
            if preexisting:
                (repo / 'game.py').write_text(initial.replace('line 2\n', 'prior edit\n'), encoding='utf-8')
            data = repo / 'data'
            data.mkdir()
            inbox = data / 'feedback.jsonl'
            status = data / 'feedback-status.json'
            item = {'id': 1, 'kind': 'bug', 'text': 'fix value', 'context': {}, 'at': 1}
            inbox.write_text(json.dumps(item) + '\n', encoding='utf-8')
            state_dir = repo / '.claude' / 'feedback-queue'
            patches = [mock.patch.object(queue, 'ROOT', str(repo)),
                       mock.patch.object(queue, 'FEEDBACK', str(inbox)), mock.patch.object(queue, 'STATUS', str(status)),
                       mock.patch.object(queue, 'STATE_DIR', str(state_dir)), mock.patch.object(queue, 'STATE', str(state_dir / 'state.json'))]
            with contextlib.ExitStack() as stack:
                for patcher in patches:
                    stack.enter_context(patcher)
                state = queue.fresh_state(queue.reports())
                state['queue']['1'] = {'seq': 1, 'events': ['new'], 'queued': 'earlier'}
                state['seq'] = 1
                queue.save_state(state)
                def command(*args):
                    with mock.patch.object(sys, 'argv', ['queue.py', *args]), contextlib.redirect_stdout(io.StringIO()) as output:
                        queue.main()
                    return output.getvalue()
                self.assertIn('#1: started', command('start', '1'))
                game = repo / 'game.py'
                game.write_text(game.read_text(encoding='utf-8').replace('line 25\n', 'feedback fix\n'), encoding='utf-8')
                if mode_change:
                    game.chmod(0o755)
                def set_check(_id, _value):
                    inbox.write_text(json.dumps({**item, 'verify': True}) + '\n', encoding='utf-8')
                    return True
                with mock.patch.object(queue, 'flag', side_effect=set_check):
                    if finish_race:
                        original_snapshot = queue.worktree_snapshot
                        changed_during_finish = False
                        def snapshot_then_edit(path):
                            nonlocal changed_during_finish
                            snapshot = original_snapshot(path)
                            if path == 'game.py' and not changed_during_finish:
                                changed_during_finish = True
                                game.write_text(game.read_text(encoding='utf-8').replace('feedback fix\n', 'feedback fix\nlate edit\n'), encoding='utf-8')
                            return snapshot
                        with mock.patch.object(queue, 'worktree_snapshot', side_effect=snapshot_then_edit):
                            self.assertIn('#1: finished', command('finish', '1'))
                        self.assertTrue(changed_during_finish)
                    else:
                        self.assertIn('#1: finished', command('finish', '1'))
                saved = queue.load_state()
                self.assertNotIn('1', saved['queue'])
                self.assertEqual(saved['ledger']['1']['rounds'][0]['files'], ['game.py'])
                self.assertIn('waiting #1', command('list'))
                if late_edit:
                    game.write_text(game.read_text(encoding='utf-8').replace('line 2\n', 'late edit\n'), encoding='utf-8')
                status.write_text(json.dumps({'1': 'done'}), encoding='utf-8')
                self.assertIn('accepted #1', command('list'))
                stage_output = command('stage', '1')
                staged, _ = json.JSONDecoder().raw_decode(stage_output)
                if finish_race:
                    self.assertEqual(staged['staged_whole'], [])
                    self.assertEqual(staged['staged_hunks'], ['game.py'])
                    self.assertEqual(staged['mixed'], [])
                    self.assertIn('+feedback fix', git('diff', '--cached'))
                    self.assertNotIn('+late edit', git('diff', '--cached'))
                    self.assertIn('+late edit', git('diff'))
                    return
                if mode_change:
                    self.assertEqual(staged['mixed'], ['game.py'])
                    self.assertEqual(git('diff', '--cached'), '')
                    self.assertIn('new mode 100755', git('diff'))
                    self.assertIn('+feedback fix', git('diff'))
                    self.assertEqual('+late edit' in git('diff'), late_edit)
                    return
                self.assertEqual(staged['mixed'], [])
                self.assertIn('game.py', staged['staged_hunks'] if preexisting or late_edit else staged['staged_whole'])
                self.assertIn('+feedback fix', git('diff', '--cached'))
                self.assertNotIn('+prior edit', git('diff', '--cached'))
                self.assertNotIn('+late edit', git('diff', '--cached'))
                git('commit', '-qm', 'implement feedback')
                sha = git('rev-parse', '--short', 'HEAD').strip()
                self.assertIn('recorded as', command('committed', '1', sha))
                self.assertEqual(queue.load_state()['ledger']['1']['commit'], sha)
                self.assertEqual(git('status', '--porcelain').strip(), 'M game.py' if preexisting or late_edit else '')
                if preexisting:
                    self.assertIn('+prior edit', git('diff'))
                if late_edit:
                    self.assertIn('+late edit', git('diff'))


if __name__ == '__main__':
    unittest.main()
