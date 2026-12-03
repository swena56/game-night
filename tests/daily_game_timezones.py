"""Daily game content uses a common UTC date and remains fixed for the match."""
import os
from pathlib import Path
import sys
import time
from unittest.mock import patch

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
import server

if not hasattr(time, 'tzset'):
    print('Timezone switching unavailable; skipped')
    raise SystemExit(0)

old_tz = os.environ.get('TZ')
real_gmtime = time.gmtime
instant = 1767227400  # 2026-01-01 00:30 UTC

def utc_clock(secs=None):
    return real_gmtime(instant if secs is None else secs)


def start(gid, zone):
    os.environ['TZ'] = zone
    time.tzset()
    room = server.Room('TEST')
    players = [room.add_player('A'), room.add_player('B')]
    players[0].unlocked_games = [gid]
    room.switch_game(gid)
    if gid == 'rally':
        room.settings['track'] = 'daily'
    else:
        room.settings['daily'] = True
    with patch('time.gmtime', side_effect=utc_clock):
        room.start()
    return room.game


def snapshot(gid, g):
    if gid == 'gridhunt': return (g.tiles, g.star)
    if gid in ('freecell', 'klondike'): return g.deal
    if gid == 'sudoku': return (g.puzzle, g.sol)
    if gid == 'wordsearch': return (g.grid, g.where)
    if gid == 'minesweeper': return (g.mine, g.start)
    if gid == 'garden': return (g.base, g.answers)
    if gid == 'rally': return (g.today, g.pts, g.pads)
    if gid == 'safecracker': return (g.daily_date, g.code)
    raise AssertionError(gid)

try:
    for gid in ('gridhunt', 'freecell', 'klondike', 'sudoku', 'wordsearch',
                'minesweeper', 'garden', 'rally', 'safecracker'):
        a = start(gid, 'Pacific/Honolulu')
        b = start(gid, 'Pacific/Kiritimati')
        assert snapshot(gid, a) == snapshot(gid, b), gid
        if gid == 'safecracker':
            # The second safe is still from the starting date even after the clock advances a day.
            with patch('time.gmtime', side_effect=lambda secs=None: real_gmtime(instant + 86400 if secs is None else secs)):
                a.new_safe()
            with patch('time.gmtime', side_effect=utc_clock):
                b.new_safe()
            assert (a.daily_date, a.code) == (b.daily_date, b.code)
        print('ok', gid)
finally:
    if old_tz is None:
        os.environ.pop('TZ', None)
    else:
        os.environ['TZ'] = old_tz
    time.tzset()
print('Daily game timezone checks passed')
