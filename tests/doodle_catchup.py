"""Board race catch-up color awards and compatibility."""
import os
import sys
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
import server

room = server.Room('CATCHUP')
a, b = room.add_player('Ann'), room.add_player('Bo')
room.add_bot('normal')
bot = next(p for p in room.players.values() if p.bot)
room.switch_game('doodle')
room.settings.update(progression='board', board_levels=3, mode='all')
room.start()
g = room.game
g.board_layouts = [[0, 1, 2, 3] * 4 for _ in range(3)]
a.g.board_level = 2
assert g.view(b)['doodle']['board_race']['catch_up'] is True

# From Start, and from an already-collected color, the first missing color is granted.
b.g.board_pos, b.g.board_colors = 0, 0b0101
g.board_move(b, .5)
assert b.g.board_colors == 0b0111 and b.g.board_got == 1 and b.g.board_catch_up
view = next(p for p in g.view(b)['doodle']['board_race']['players'] if p['id'] == b.id)
assert view['got'] == 1 and view['catch_up']
b.g.board_pos, b.g.board_colors = 1, 0b0001
g.board_move(b, .5)
assert b.g.board_colors == 0b0011 and b.g.board_catch_up

# A normal collection is never supplemented; full sets and tied leaders get no help.
b.g.board_pos, b.g.board_colors = 2, 0b0001
g.board_move(b, .5)
assert b.g.board_colors == 0b0011 and not b.g.board_catch_up
b.g.board_pos, b.g.board_colors = 1, 15
g.board_move(b, .5)
assert b.g.board_colors == 15 and not b.g.board_catch_up
b.g.board_level, b.g.board_pos, b.g.board_colors = 2, 0, 0
g.board_move(b, .5)
assert b.g.board_colors == 0 and not b.g.board_catch_up

# Off and missing settings retain the old behavior, including for bots.
for enabled in (False, None):
    if enabled is None: g.s.pop('catch_up', None)
    else: g.s['catch_up'] = enabled
    bot.g.board_level, bot.g.board_pos, bot.g.board_colors = 1, 0, 0
    g.board_move(bot, .5)
    assert bot.g.board_colors == 0 and not bot.g.board_catch_up
    assert not g.view(bot)['doodle']['board_race']['catch_up']
g.s['catch_up'] = True
bot.g.board_level, bot.g.board_pos, bot.g.board_colors = 1, 0, 0
g.board_move(bot, .5)
assert bot.g.board_colors == 1 and bot.g.board_catch_up

# Catch-up can complete a set and open the gate on the same move.
b.g.board_level, b.g.board_pos, b.g.board_colors = 1, 16, 0b1110
g.board_move(b, .1)
assert b.g.board_got == 0 and b.g.board_catch_up and b.g.board_level == 2 and b.g.board_colors == 0
print('ok: catch-up awards, normal collection, bots, gates and old rooms')
