"""Regression checks for Snowball Scramble player feedback."""
import os
import sys
import time
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
import server
from games import snowball as W

room = server.Room('FEED')
a, b = [room.add_player(name) for name in ('Ann', 'Bo')]
room.switch_game('snowball')
room.settings.update(map='meadow', extras=True)
room.start()
g = room.game
g.stage = 'play'
k = g.kids[0]
now = time.time()
for ammo, frozen, knocked in ((0, 0, 0), (3, now + 10, 0), (3, 0, now + 10)):
    k.ammo, k.frozen_until, k.knock_until, k.pack_at = ammo, frozen, knocked, 0
    g.on_input(a, {'throw': 'down'})
    assert not k.pack_at
k.ammo, k.frozen_until, k.knock_until, k.cool_until = 3, 0, 0, 0
before = len(g.balls)
g.on_input(a, {'throw': 'up'})
assert len(g.balls) == before  # a release after a cancelled pack is harmless

g.crown_open = True
g.crown_at = now - 10
g.crown_seen = now
g.crown_bank = {1: .5}
g.hill_xy = (0, 0)
for kid in g.kids:
    kid.x, kid.y = 9, 6
g.tick_crown(1, now)
assert abs(g.crown_bank[1] - (.5 - W.BANK_FADE)) < 1e-8
print('snowball feedback: invalid packs, stale release and empty-hill bank decay passed')

# A bot's large snowball takes the same hold time as a human's and retains
# the packing movement penalty instead of materializing instantly.
from unittest.mock import patch
b.bot = 'normal'
g.bot_next[1] = 0
g.kids[1].ammo = W.AMMO
g.kids[1].pack_at = 0
g.kids[1].frozen_until = 0
g.kids[1].knock_until = 0
g.kids[1].cool_until = 0
g.kids[0].x, g.kids[0].y = -3, 6
g.kids[1].x, g.kids[1].y = 3, 6
now = time.time() + 1
with patch('games.snowball.random.random', return_value=0), patch('games.snowball.random.gauss', return_value=0):
    g.bot_think(1, 'normal', now)
    assert g.kids[1].pack_at == now and not g.balls
    g.bot_next[1] = 0
    g.bot_think(1, 'normal', now + W.BIG_HOLD / 2)
    assert g.kids[1].pack_at == now and not g.balls
    g.bot_next[1] = 0
    g.bot_think(1, 'normal', now + W.BIG_HOLD + 0.01)
    assert not g.kids[1].pack_at and g.balls and g.balls[-1][6] is True
print('snowball feedback: bots pack before big throws')

# A hard bot is fooled by a new decoy until it sees a snowball hit it.
b.bot = 'hard'
g.kids[1].x, g.kids[1].y = 0, 5
g.kids[1].fx, g.kids[1].fy = 1, 0
g.kids[0].x, g.kids[0].y = 6, 5
g.decoys = [[42, 2, 5, 0, W.DECOY_HP, now + 30]]
g.balls = []
g.kids[1].ammo, g.kids[1].cool_until = 3, 0
assert g.aim_point(1, smart=True) == (2, 5)
assert g.throw(1, now + 3, False, at=(2, 5))
g.land(now + 5)
assert 42 in g.kids[1].seen_decoys
assert g.aim_point(1, smart=True) == (6, 5)
print('snowball feedback: hard bots learn visible decoys')

# A shot aimed through a nearby fort must hit the fort even if it starts
# inside the small projectile collision padding around the wall.
g.fort_xy = [(0, 0, 0)]
g.forts, g.fort_down = [W.FORT_HP], [0]
g.balls = []
g.kids[0].x, g.kids[0].y = -W.FORT_THICK / 2 - 0.05, 0
g.kids[1].x, g.kids[1].y = W.FORT_THICK / 2 + W.BODY, 0
g.kids[0].ammo, g.kids[0].cool_until = 3, 0
assert g.throw(0, now + 10, False, at=(g.kids[1].x, 0))
assert g.balls[-1][8] == 0
print('snowball feedback: point-blank fort intercept')

# Compact fields keep map features, spawn positions and server bounds in sync.
import random
for map_name in W.MAPS:
    room = server.Room('SIZE')
    players = [room.add_player(name) for name in ('Ann', 'Bo')]
    room.switch_game('snowball')
    room.settings.update(map=map_name, size='compact')
    room.start()
    game = room.game
    assert (game.aw, game.ah) == (W.AW * .8, W.AH * .8)
    view = game.view(players[0])['snowball']
    assert (view['aw'], view['ah']) == (game.aw, game.ah)
    assert all(abs(x) < game.aw and abs(y) < game.ah for x, y, _ in game.fort_xy)
    assert all(abs(kid.x) < game.aw and abs(kid.y) < game.ah for kid in game.kids)
    game.stage = 'play'
    kid = game.kids[0]
    kid.x, kid.y, kid.sx, kid.sy = game.aw - W.BODY, 0, 1, 0
    game.move(.05, time.time() + 10)
    assert kid.x <= game.aw - W.BODY
    for _ in range(20):
        x, y = game.hill_spot()
        assert abs(x) <= game.aw - W.HILL_R - .8 and abs(y) <= game.ah - W.HILL_R - .8
        assert (x, y) != game.hill_xy
        game.hill_xy = x, y
print('snowball feedback: compact maps, bounds and crown locations')

# Team bots ignore friendly landing shadows and react to an imminent enemy one.
r = server.Room('DODG')
ps = [r.add_player(n) for n in ('Ally', 'Enemy', 'Bot', 'Rival')]
ps[2].bot = 'normal'
r.switch_game('snowball'); r.settings.update(teams=True, extras=False, giants=False, map='meadow'); r.start()
g = r.game; g.stage = 'play'; now = time.time() + 10
for kid, xy in zip(g.kids, [(-8, 5), (6, 5), (0, 5), (8, -5)]):
    kid.x, kid.y = xy
bot = g.kids[2]; bot.fx, bot.fy = 1, 0
with patch('games.snowball.random.random', return_value=1), patch('games.snowball.random.uniform', return_value=1):
    g.bot_next[2] = 0; g.balls = []; g.bot_think(2, 'normal', now); baseline = (bot.sx, bot.sy)
    g.bot_next[2] = 0; g.balls = [[-1,5,0,5,now,now+.2,False,0,-1,1,0]]
    g.bot_think(2, 'normal', now); assert (bot.sx, bot.sy) == baseline
    g.bot_next[2] = 0; g.balls[0][7] = 1
    g.bot_think(2, 'normal', now); assert (bot.sx, bot.sy) != baseline
    # A rival carrying a giant and facing the bot triggers a sidestep.
    g.bot_next[2] = 0; g.balls = []
    foe = g.kids[1]; foe.x, foe.y, foe.fx, foe.fy, foe.giant = 2, 5, -1, 0, .8
    g.bot_think(2, 'normal', now)
    assert abs(bot.sy) > .9
print('snowball feedback: bots ignore friendly throws and dodge enemy throws and giants')

# A giant knockdown cancels a held pack on the authoritative server as well
# as in the client; it must not later auto-fire after the victim thaws.
r = server.Room('PACK'); p = [r.add_player(n) for n in ('Ann','Bo')]
r.switch_game('snowball'); r.settings.update(map='meadow',extras=False); r.start()
g = r.game; g.stage = 'play'; now = time.time() + 10
A, B = g.kids
A.x,A.y,A.fx,A.fy,A.giant = -1,6,1,0,1
B.x,B.y,B.pack_at = .1,6,now-.2
g.move(.01, now)
assert B.knock_until > now and B.pack_at == 0
before = len(g.balls)
g.move(.01, now + W.KNOCK_SECS + 4)
assert len(g.balls) == before
print('snowball feedback: giant knockdown cancels held packs')
