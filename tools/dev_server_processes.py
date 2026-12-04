"""Find this checkout's development server and its watchmedo supervisor on Linux/Termux."""
import os
import signal
import sys
import time
from pathlib import Path

ROOT = os.path.realpath(os.path.join(os.path.dirname(__file__), '..'))
PORT = os.environ.get('PORT', '8000')


def processes():
    found = {}
    for entry in Path('/proc').iterdir():
        if not entry.name.isdigit():
            continue
        try:
            pid = int(entry.name)
            if os.path.realpath(os.readlink(entry / 'cwd')) != ROOT:
                continue
            args = (entry / 'cmdline').read_bytes().split(b'\0')
            args = [os.fsdecode(a) for a in args if a]
            env = (entry / 'environ').read_bytes().split(b'\0')
            port = next((os.fsdecode(e[5:]) for e in env if e.startswith(b'PORT=')), '8000')
            if port != PORT:
                continue
            server = (
                any(os.path.basename(a) == 'server.py' for a in args)
                or any(args[i:i + 2] == ['-m', 'server'] for i in range(len(args) - 1))
            )
            watcher = any(os.path.basename(a) == 'watchmedo' for a in args) and 'auto-restart' in args
            if server:
                found[pid] = watcher
        except (OSError, ValueError):
            continue
    return found


def listening(pid):
    """Confirm the new process owns a listening socket on the requested port."""
    inodes = set()
    for table in ('/proc/net/tcp', '/proc/net/tcp6'):
        try:
            with open(table) as f:
                for line in list(f)[1:]:
                    fields = line.split()
                    if fields[3] == '0A' and int(fields[1].split(':')[1], 16) == int(PORT):
                        inodes.add(fields[9])
        except OSError:
            continue
    try:
        for fd in Path(f'/proc/{pid}/fd').iterdir():
            try:
                target = os.readlink(fd)
                if target.startswith('socket:[') and target[8:-1] in inodes:
                    return True
            except OSError:
                continue
    except OSError:
        pass
    return False


def main():
    if len(sys.argv) < 2:
        sys.exit('Usage: dev_server_processes.py <list|stop|ready PID>')
    if not os.path.isdir('/proc'):
        sys.exit('Cannot identify the development server: /proc is unavailable.')
    if sys.argv[1] == 'ready':
        if len(sys.argv) < 3:
            sys.exit('Usage: dev_server_processes.py ready PID')
        sys.exit(0 if listening(int(sys.argv[2])) else 1)
    found = processes()
    if sys.argv[1] == 'list':
        print(' '.join(map(str, sorted(found))))
        return
    if not found:
        return
    # Stop the supervisor first so it cannot launch another server after its child exits.
    for pid in sorted(found, key=lambda p: not found[p]):
        try:
            os.kill(pid, signal.SIGTERM)
        except ProcessLookupError:
            pass
        except PermissionError:
            sys.exit(f'Cannot stop process {pid}: permission denied.')
    deadline = time.monotonic() + 10
    while time.monotonic() < deadline:
        remaining = set(processes()) & set(found)
        if not remaining:
            return
        time.sleep(0.1)
    sys.exit('Server did not stop; processes still running: ' + ', '.join(map(str, sorted(remaining))))


if __name__ == '__main__':
    main()
