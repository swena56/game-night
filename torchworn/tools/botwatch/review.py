#!/usr/bin/env python3
"""Bot watch review: a small dev server for flagging captured Torchworn frames.

    python3 tools/botwatch/review.py [--port 5180] [--dir tools/botwatch/captures] [--host 127.0.0.1]

Opens http://localhost:5180. Flags and notes are saved next to the frames, in <session>/flags.json.

API (all JSON unless noted):
  GET  /api/sessions                      sessions, newest first, with frame and flag counts
  GET  /api/session/<id>                  session.json + flags
  POST /api/session/<id>/flag             {"frame": "frame_00012.jpg", "flagged": true, "note": "...", "tags": [...]}
  GET  /api/session/<id>/download?which=flagged|all|frame_00012.jpg,frame_00013.jpg     -> zip
  GET  /captures/<id>/<file>              the image
  GET  /api/capture                       the bot run started from this page: running?, session, log tail
  POST /api/capture/start                 {"size": "960x600", "interval": 3, "minutes": 10, "roster": [...], ...}
  POST /api/capture/stop                  ask it to finish (it closes the browser and keeps its frames)
  POST /api/sessions/clear                delete every session's frames, flags and notes (a run still capturing is kept)
"""
import argparse
import io
import json
import os
import re
import shutil
import signal
import subprocess
import sys
import threading
import time
import zipfile
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from urllib.parse import parse_qs, unquote, urlparse

HERE = os.path.dirname(os.path.abspath(__file__))
SAFE = re.compile(r'^[\w.-]+$')
LOCK = threading.Lock()


CLASSES = {'warrior', 'mage', 'rogue', 'huntress', 'duelist', 'cleric'}
MODES = {'', 'crucible', 'race', 'hunt', 'relic', 'flame'}


class Runner:
    """One capture.mjs at a time (the host has one core), started and stopped from the page."""

    def __init__(self, store):
        self.store = store
        self.proc = None
        self.sid = None
        self.log_path = None
        self.started = None
        self.args = None

    def running(self):
        return self.proc is not None and self.proc.poll() is None

    def status(self):
        tail = ''
        if self.log_path and os.path.isfile(self.log_path):
            with open(self.log_path, 'rb') as f:
                f.seek(max(0, os.path.getsize(self.log_path) - 4000))
                raw = f.read().decode('utf-8', 'replace')
            # the script redraws its progress line with \r: keep the last state of each line
            tail = '\n'.join(l.split('\r')[-1] for l in raw.split('\n') if l.split('\r')[-1].strip())
        return {
            'running': self.running(),
            'session': self.sid,
            'started': self.started,
            'exitCode': None if self.proc is None or self.running() else self.proc.returncode,
            'args': self.args,
            'log': '\n'.join(tail.splitlines()[-14:]),
        }

    def start(self, body):
        if self.running():
            raise ValueError('a bot run is already going: stop it first')
        size = str(body.get('size') or '960x600')
        m = re.fullmatch(r'(\d{3,4})x(\d{3,4})', size)
        if not m or not (240 <= int(m.group(1)) <= 3840 and 240 <= int(m.group(2)) <= 2160):
            raise ValueError('size must be WxH between 240 and 3840x2160')
        roster = [c for c in body.get('roster') or ['warrior', 'cleric'] if c in CLASSES][:4]
        if not roster:
            raise ValueError('pick at least one bot hero')
        mode = str(body.get('mode') or '')
        if mode not in MODES:
            raise ValueError('unknown mode')

        def num(key, lo, hi, default):
            try:
                return min(hi, max(lo, float(body.get(key, default))))
            except (TypeError, ValueError):
                return default

        label = re.sub(r'[^\w-]', '_', str(body.get('name') or 'web'))[:30] or 'web'
        self.sid = time.strftime('%Y-%m-%d_%H%M%S') + '_' + label
        args = ['--id', self.sid, '--size', size, '--roster', ','.join(roster),
                '--interval', f"{num('interval', 0.5, 600, 3):g}", '--minutes', f"{num('minutes', 0.5, 600, 10):g}",
                '--runs', str(int(num('runs', 1, 50, 1))), '--format', 'png' if body.get('format') == 'png' else 'jpg',
                '--out', self.store.root]
        if body.get('frames'):
            args += ['--frames', str(int(num('frames', 1, 100000, 100)))]
        seed = re.sub(r'[^\w-]', '', str(body.get('seed') or ''))[:24]
        if seed:
            args += ['--seed', seed]
        if mode:
            args += ['--mode', mode]
        if body.get('events'):
            args.append('--events')
        if body.get('hideHud'):
            args.append('--hide-hud')
        url = str(body.get('url') or '')
        if url:
            if not re.fullmatch(r'https?://(localhost|127\.0\.0\.1)(:\d+)?/?', url):
                raise ValueError('url must be a localhost dev page')
            args += ['--url', url]
        self.log_path = os.path.join(self.store.root, f'.{self.sid}.log')
        log = open(self.log_path, 'wb')
        self.args = args
        self.started = time.strftime('%Y-%m-%dT%H:%M:%S')
        # nice: keep the user's live games ahead of SwiftShader on this one-core host
        self.proc = subprocess.Popen(['nice', '-n', '10', 'node', os.path.join(HERE, 'capture.mjs'), *args],
                                     cwd=os.path.dirname(os.path.dirname(HERE)), stdout=log, stderr=subprocess.STDOUT,
                                     stdin=subprocess.DEVNULL, start_new_session=True)
        log.close()
        return self.status()

    def stop(self):
        if self.running():
            os.killpg(self.proc.pid, signal.SIGINT)  # the script finishes its frame and saves session.json

            def hard_stop(p=self.proc):
                try:
                    p.wait(timeout=60)
                except subprocess.TimeoutExpired:
                    os.killpg(p.pid, signal.SIGKILL)
            threading.Thread(target=hard_stop, daemon=True).start()
        return self.status()


def safe_name(name):
    return bool(name) and SAFE.match(name) and name not in ('.', '..')


class Store:
    def __init__(self, root):
        self.root = os.path.abspath(root)
        os.makedirs(self.root, exist_ok=True)

    def session_dir(self, sid):
        if not safe_name(sid):
            return None
        d = os.path.join(self.root, sid)
        return d if os.path.isfile(os.path.join(d, 'session.json')) else None

    @staticmethod
    def read_json(path, default):
        try:
            with open(path, encoding='utf-8') as f:
                return json.load(f)
        except (OSError, ValueError):
            return default

    def flags(self, d):
        return self.read_json(os.path.join(d, 'flags.json'), {})

    def sessions(self):
        out = []
        for sid in sorted(os.listdir(self.root), reverse=True):
            d = self.session_dir(sid)
            if not d:
                continue
            s = self.read_json(os.path.join(d, 'session.json'), {})
            flags = self.flags(d)
            runs = s.get('runs', [])
            out.append({
                'id': sid,
                'startedAt': s.get('startedAt'),
                'endedAt': s.get('endedAt'),
                'frames': len(s.get('frames', [])),
                'flagged': sum(1 for v in flags.values() if v.get('flagged')),
                'runs': [{k: r.get(k) for k in ('n', 'seed', 'result', 'depth', 'cause')} for r in runs],
                'live': not s.get('endedAt') and time.time() - os.path.getmtime(os.path.join(d, 'session.json')) < 30,
            })
        return out

    def clear_all(self, keep=()):
        """Delete every capture session folder except those in keep (runs still capturing)."""
        removed, kept = [], []
        with LOCK:
            for s in self.sessions():
                if s['id'] in keep or s['live']:
                    kept.append(s['id'])
                    continue
                d = self.session_dir(s['id'])
                if d and os.path.dirname(d) == self.root:
                    shutil.rmtree(d, ignore_errors=True)
                    removed.append(s['id'])
        return {'removed': removed, 'kept': kept}

    def set_flag(self, d, frame, body):
        with LOCK:
            flags = self.flags(d)
            cur = flags.get(frame, {})
            if 'flagged' in body:
                cur['flagged'] = bool(body['flagged'])
            if 'note' in body:
                cur['note'] = str(body['note'])[:2000]
            if 'tags' in body and isinstance(body['tags'], list):
                cur['tags'] = [str(t)[:40] for t in body['tags']][:12]
            cur['updatedAt'] = time.strftime('%Y-%m-%dT%H:%M:%S')
            if not cur.get('flagged') and not cur.get('note') and not cur.get('tags'):
                flags.pop(frame, None)
            else:
                flags[frame] = cur
            tmp = os.path.join(d, 'flags.json.tmp')
            with open(tmp, 'w', encoding='utf-8') as f:
                json.dump(flags, f, indent=1)
            os.replace(tmp, os.path.join(d, 'flags.json'))
            return flags


def build_zip(d, sid, files, session, flags):
    """Images, session diagnostics and review notes, so a review can be handed on."""
    by_file = {fr['file']: fr for fr in session.get('frames', [])}
    buf = io.BytesIO()
    with zipfile.ZipFile(buf, 'w', zipfile.ZIP_STORED) as z:  # jpg/png are already compressed
        for diagnostic in ('session.json', 'events.jsonl'):
            p = os.path.join(d, diagnostic)
            if os.path.isfile(p):
                z.write(p, f'{sid}/{diagnostic}')
        lines = [f'# Torchworn bot watch: {sid}', '']
        meta = {}
        for name in files:
            p = os.path.join(d, name)
            if not os.path.isfile(p):
                continue
            z.write(p, f'{sid}/{name}')
            fr = by_file.get(name, {})
            fl = flags.get(name, {})
            meta[name] = {'flag': fl, 'frame': fr}
            st = fr.get('state') or {}
            lines.append(f'## {name}' + ('  🚩' if fl.get('flagged') else ''))
            lines.append(f"- run {fr.get('run')} · {fr.get('reason')} · {fr.get('at')}")
            if st:
                heroes = ', '.join(f"{h.get('id')} {h.get('hp')}/{h.get('maxHp')}" for h in st.get('heroes', []))
                lines.append(f"- floor {st.get('depth')} · turn {st.get('turn')} · {st.get('turnMode')} · {heroes}")
            if fl.get('tags'):
                lines.append(f"- tags: {', '.join(fl['tags'])}")
            if fl.get('note'):
                lines.append(f"- note: {fl['note']}")
            for e in fr.get('errors') or []:
                lines.append(f'- error: {e}')
            lines.append('')
        z.writestr(f'{sid}/flags.json', json.dumps(meta, indent=1))
        z.writestr(f'{sid}/notes.md', '\n'.join(lines))
    return buf.getvalue()


def make_handler(store, runner):
    class H(BaseHTTPRequestHandler):
        server_version = 'BotWatchReview/1'

        def log_message(self, fmt, *args):
            if os.environ.get('BOTWATCH_VERBOSE'):
                super().log_message(fmt, *args)

        def send(self, code, body, ctype='application/json', extra=None):
            if isinstance(body, (dict, list)):
                body = json.dumps(body).encode()
            elif isinstance(body, str):
                body = body.encode()
            self.send_response(code)
            self.send_header('Content-Type', ctype)
            self.send_header('Content-Length', str(len(body)))
            # frames never change once written: let the strip re-render without refetching them
            self.send_header('Cache-Control', 'max-age=86400, immutable' if ctype.startswith('image/') else 'no-store')
            for k, v in (extra or {}).items():
                self.send_header(k, v)
            self.end_headers()
            self.wfile.write(body)

        def do_GET(self):
            u = urlparse(self.path)
            parts = [unquote(p) for p in u.path.split('/') if p]
            if not parts:
                with open(os.path.join(HERE, 'review.html'), 'rb') as f:
                    return self.send(200, f.read(), 'text/html; charset=utf-8')
            if parts == ['api', 'sessions']:
                out = store.sessions()
                for s in out:
                    if s['id'] == runner.sid and runner.running():
                        s['live'] = True
                return self.send(200, out)
            if parts == ['api', 'capture']:
                return self.send(200, runner.status())
            if len(parts) >= 3 and parts[:2] == ['api', 'session']:
                d = store.session_dir(parts[2])
                if not d:
                    return self.send(404, {'error': 'no such session'})
                session = store.read_json(os.path.join(d, 'session.json'), {})
                flags = store.flags(d)
                if len(parts) == 3:
                    return self.send(200, {'session': session, 'flags': flags})
                if parts[3] == 'download':
                    which = parse_qs(u.query).get('which', ['flagged'])[0]
                    all_files = [fr['file'] for fr in session.get('frames', [])]
                    if which == 'all':
                        files, label = all_files, 'all'
                    elif which == 'flagged':
                        files, label = [f for f in all_files if flags.get(f, {}).get('flagged')], 'flagged'
                    else:
                        wanted = {w for w in which.split(',') if safe_name(w)}
                        files, label = [f for f in all_files if f in wanted], 'selected'
                    if not files:
                        return self.send(404, {'error': 'nothing to download'})
                    data = build_zip(d, parts[2], files, session, flags)
                    fname = f'torchworn-{parts[2]}-{label}.zip'
                    return self.send(200, data, 'application/zip', {'Content-Disposition': f'attachment; filename="{fname}"'})
            if len(parts) == 3 and parts[0] == 'captures' and safe_name(parts[2]):
                d = store.session_dir(parts[1])
                p = d and os.path.join(d, parts[2])
                if p and os.path.isfile(p) and parts[2].rsplit('.', 1)[-1] in ('jpg', 'png'):
                    ctype = 'image/png' if p.endswith('.png') else 'image/jpeg'
                    with open(p, 'rb') as f:
                        extra = {'Content-Disposition': f'attachment; filename="{parts[1]}_{parts[2]}"'} if 'dl' in u.query else {}
                        return self.send(200, f.read(), ctype, extra)
            return self.send(404, {'error': 'not found'})

        def do_POST(self):
            parts = [unquote(p) for p in urlparse(self.path).path.split('/') if p]
            if parts[:2] == ['api', 'capture'] and len(parts) == 3:
                try:
                    n = min(int(self.headers.get('Content-Length') or 0), 65536)
                    body = json.loads(self.rfile.read(n) or b'{}')
                    if parts[2] == 'start':
                        return self.send(200, runner.start(body))
                    if parts[2] == 'stop':
                        return self.send(200, runner.stop())
                except ValueError as e:
                    return self.send(400, {'error': str(e)})
            if parts == ['api', 'sessions', 'clear']:
                keep = {runner.sid} if runner.running() and runner.sid else set()
                return self.send(200, store.clear_all(keep))
            if len(parts) == 4 and parts[:2] == ['api', 'session'] and parts[3] == 'flag':
                d = store.session_dir(parts[2])
                if not d:
                    return self.send(404, {'error': 'no such session'})
                try:
                    n = min(int(self.headers.get('Content-Length') or 0), 65536)
                    body = json.loads(self.rfile.read(n) or b'{}')
                except ValueError:
                    return self.send(400, {'error': 'bad json'})
                frame = body.get('frame')
                if not safe_name(frame) or not os.path.isfile(os.path.join(d, frame)):
                    return self.send(400, {'error': 'bad frame'})
                return self.send(200, {'flags': store.set_flag(d, frame, body)})
            return self.send(404, {'error': 'not found'})

    return H


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument('--port', type=int, default=5180)
    ap.add_argument('--host', default='127.0.0.1', help='0.0.0.0 to reach it from a phone on the LAN')
    ap.add_argument('--dir', default=os.path.join(HERE, 'captures'))
    a = ap.parse_args()
    store = Store(a.dir)
    runner = Runner(store)
    srv = ThreadingHTTPServer((a.host, a.port), make_handler(store, runner))
    print(f'bot watch review on http://localhost:{a.port}  (captures: {store.root})', file=sys.stderr)
    try:
        srv.serve_forever()
    except KeyboardInterrupt:
        pass
    finally:
        runner.stop()


if __name__ == '__main__':
    main()
