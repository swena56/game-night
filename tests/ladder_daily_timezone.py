"""Daily ladders use one UTC date regardless of the host timezone (#2422)."""
import os
from pathlib import Path
import sys
import time
from unittest.mock import patch

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
import server
from games import ladder

if not hasattr(time, 'tzset'):
    print('Timezone switching unavailable; skipped')
    raise SystemExit(0)

old_tz = os.environ.get('TZ')
real_gmtime = time.gmtime
instant = 1767227400  # 2026-01-01 00:30 UTC; previous date in Honolulu

def utc_clock(secs=None):
    return real_gmtime(instant if secs is None else secs)


def puzzle(zone):
    os.environ['TZ'] = zone
    time.tzset()
    room = server.Room('TEST')
    player = room.add_player('Player')
    player.unlocked_games = ['ladder']
    room.switch_game('ladder')
    room.settings['daily'] = True
    with patch.object(ladder.time, 'gmtime', side_effect=utc_clock):
        room.start()
    game = room.game
    return (game.start_word, game.target, game.par, game.prng.getstate(),
            next(line['text'] for line in room.log if 'ladders for' in line['text']))

try:
    west = puzzle('Pacific/Honolulu')
    east = puzzle('Pacific/Kiritimati')
    assert west == east
    assert '2026-01-01 UTC' in west[-1]
finally:
    if old_tz is None:
        os.environ.pop('TZ', None)
    else:
        os.environ['TZ'] = old_tz
    time.tzset()
print('Daily Word Ladder matches across server timezones')
