"""Daily content matches across processes, timezones and hash seeds."""
import hashlib
import json
import os
from pathlib import Path
import subprocess
import sys
import time
from unittest.mock import patch

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT))


def probe():
    import server
    original = time.gmtime
    with patch('time.gmtime', side_effect=lambda s=None: original(1767227400 if s is None else s)):
        for gid in ('gridhunt', 'freecell', 'klondike', 'sudoku', 'wordsearch', 'minesweeper', 'garden', 'rally', 'safecracker', 'ladder'):
            room = server.Room('TEST')
            player = room.add_player('A')
            room.add_player('B')
            player.unlocked_games = [gid]
            room.switch_game(gid)
            room.settings['track' if gid == 'rally' else 'daily'] = 'daily' if gid == 'rally' else True
            room.start()
            g = room.game
            value = {
                'gridhunt': lambda: (g.tiles, g.star),
                'freecell': lambda: g.deal, 'klondike': lambda: g.deal,
                'sudoku': lambda: (g.puzzle, g.sol), 'wordsearch': lambda: (g.grid, g.where),
                'minesweeper': lambda: (sorted(g.mine), g.start),
                'garden': lambda: (g.base, g.answers, g.slots), 'rally': lambda: (g.today, g.pts, g.pads),
                'safecracker': lambda: (g.daily_date, g.code), 'ladder': lambda: (g.start_word, g.target, g.par),
            }[gid]()
            print(gid, hashlib.sha256(json.dumps(value, sort_keys=True).encode()).hexdigest())


if os.environ.get('DAILY_PROBE') == '1':
    probe()
else:
    snapshots = []
    for seed, zone in (('1', 'Pacific/Honolulu'), ('2', 'Pacific/Kiritimati')):
        env = dict(os.environ, DAILY_PROBE='1', PYTHONHASHSEED=seed, TZ=zone)
        out = subprocess.run([sys.executable, __file__], cwd=ROOT, env=env, capture_output=True, text=True, check=True).stdout
        snapshots.append([x for x in out.splitlines() if not x.startswith('[slow]')])   # the server's own timing notes
    assert len(snapshots[0]) == 10 and snapshots[0] == snapshots[1], snapshots
    print('Daily content matches across timezones and independent hash seeds')
