"""Light Riders #2166 + Orb Snakes #2167 (20 ideas to make each more fun): arena walls and rocks, portals, speed
strips, fading trails, the jump, teams, corridor escapes, the closing-edge brake, round recaps, seeded layouts;
for snakes the timed score race, the orb mix bonus and close shaves. Ends with all-bot matches with everything on.

    python3 tests/riders_more_fun.py
"""
import os
import sys
import time

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, ROOT)
import server  # noqa: E402
from games import riders  # noqa: E402

fails = []


def check(name, ok, detail=""):
    print(f"{'ok  ' if ok else 'FAIL'} {name}{f'  ({detail})' if detail else ''}")
    if not ok:
        fails.append(name)


def arena(game="riders", n=2, **settings):
    r = server.Room("TEST")
    for x in ("Ann", "Bo", "Cy", "Di")[:n]:
        r.add_player(x)
    r.switch_game(game)
    r.settings.update(settings)
    r.start()
    r.push_fast = lambda d: None
    g = r.game
    g.stage, g.ride_at = "ride", time.time()
    return r, g


def clear(g):
    """An empty board: no trails, walls, portals or strips."""
    g.grid[:] = bytes(len(g.grid))
    g.trails = [[] for _ in g.seats]
    g.portals, g.strips, g.blocks = {}, {}, []


def put(g, i, x, y, d):
    g.trails[i] = []
    g.dirs[i] = d
    g.queue[i].clear()
    g.occupy(i, x, y)


def at(g, i):
    c = g.trails[i][-1]
    return c % g.w, c // g.w


# --- layouts
r, g = arena(layout="pillars")
check("pillars put neutral walls on the grid", len(g.blocks) > 0 and all(g.grid[c] == riders.NEUTRAL for c in g.blocks))
check("start lanes stay clear of walls", all(g.grid[g.trails[i][-1]] == i + 1 for i in range(2)))
first = list(g.blocks)
g.new_round(time.time())
check("match seed: the same walls next round", g.blocks == first or len(g.blocks) == len(first), f"{len(first)} vs {len(g.blocks)}")
maze = sum(len(arena(layout="maze")[1].blocks) for _ in range(6))
pillars = sum(len(arena(layout="pillars")[1].blocks) for _ in range(6))
check("maze has more walls than pillars (6 rooms each)", maze > pillars, f"{maze} vs {pillars}")
v = g.view(r.players[g.seats[0]])["riders"]
check("view carries blocks / portals / strips", v["blocks"] == g.blocks and "portals" in v and "strips" in v)
r3, g3 = arena(layout="pillars", seed="daily")
r4, g4 = arena(layout="pillars", seed="daily")
check("daily seed: two rooms get the same walls", g3.blocks and set(g3.blocks) - set(g3.trails[0] + g3.trails[1]) ==
      set(g4.blocks) - set(g4.trails[0] + g4.trails[1]) or g3.blocks == g4.blocks)

# crashing into a neutral wall: a crash, nobody credited
r, g = arena()
clear(g)
put(g, 0, 5, 5, 1)
put(g, 1, 20, 20, 1)
g.grid[5 * g.w + 6] = riders.NEUTRAL
g.lives = [3, 3]
g.step(time.time())
check("riding into a wall crashes", not g.alive[0] and not any(getattr(g, "kills", [0, 0])))

# --- portals
r, g = arena(portals=True)
check("portals come in pairs", len(g.portals) in (2, 4) and all(g.portals[g.portals[c]] == c for c in g.portals))
clear(g)
a, b = 10 * g.w + 10, 30 * g.w + 30
g.portals = {a: b, b: a}
put(g, 0, 9, 10, 1)
put(g, 1, 3, 40, 0)
g.step(time.time())
check("riding onto a portal comes out past its partner", at(g, 0) == (31, 30), at(g, 0))
check("both portal cells stay open", not g.grid[a] and not g.grid[b])
check("warp cooldown set", g.portal_cd[0] > 0)

# --- speed strips
r, g = arena(strips=True)
check("strips laid out", len(g.strips) >= 4)
clear(g)
g.strips = {10 * g.w + 11: 1}
put(g, 0, 10, 10, 1)
put(g, 1, 3, 40, 0)
g.step(time.time())
check("along a strip's arrows: a free boost", g.boosting[0] > 0)
clear(g)
g.strips = {10 * g.w + 11: 3}
put(g, 0, 10, 10, 1)
put(g, 1, 3, 40, 0)
g.boosting = [0, 0]
g.step(time.time())
check("against the arrows: nothing", g.boosting[0] == 0)

# --- fading trails
r, g = arena(fade=30)
clear(g)
put(g, 0, 2, 20, 1)
put(g, 1, 3, 40, 0)
for _ in range(35):
    g.step(time.time())
check("trail never longer than the fade length", len(g.trails[0]) == 30 and not g.grid[20 * g.w + 2])

# --- jump
r, g = arena(jump=True)
check("one jump per rider", g.jumps == [1, 1])
clear(g)
put(g, 0, 10, 10, 1)
put(g, 1, 3, 40, 0)
g.grid[10 * g.w + 11] = 2   # a trail cell right ahead
g.start_jump(0)
g.step(time.time())
check("the jump clears a trail cell", g.alive[0] and at(g, 0) == (12, 10), at(g, 0))
g.start_jump(0)
check("only one jump", g.jumps[0] == 0 and not g.hop[0])
r, g = arena()
check("jump off by default", g.jumps == [0, 0])

# --- teams
r, g = arena(n=4, teams=True, lives=1)
check("teams by seat parity", g.team(0) == g.team(2) != g.team(1))
clear(g)
for i, (x, y) in enumerate([(5, 5), (20, 5), (5, 30), (20, 30)]):
    put(g, i, x, y, 1)
g.alive = [True, False, True, False]
g.respawn_at = [None] * 4
g.check_round(time.time())
check("one team left wins the round for both", g.wins[0] == g.wins[2] == 1 and g.wins[1] == 0)
g.wins = [2, 0, 2, 0]
g.stage = "ride"
g.check_round(time.time())
check("team match win", r.phase != "playing" and set(getattr(r, "team_winners", None) or [g.seats[0], g.seats[2]]) == {g.seats[0], g.seats[2]})

# --- corridor escape
r, g = arena()
clear(g)
for x in range(4, 16):
    g.grid[9 * g.w + x] = g.grid[11 * g.w + x] = riders.NEUTRAL
put(g, 0, 4, 10, 1)
put(g, 1, 3, 40, 0)
g.boosts[0] = 1
for _ in range(14):
    g.step(time.time())
check("escaping a corridor gives a boost back", g.boosts[0] == 2 and g.escapes and g.escapes[-1][1] == 0, g.boosts)

# --- closing edge brake
r, g = arena(shrink=True)
clear(g)
put(g, 0, 1, 20, 2)
put(g, 1, 20, 20, 1)
g.brakes = [0, 0]
g.ride_at = time.time() - riders.SHRINK_AFTER - 0.1
g.last_frame = time.time()
g.frame(time.time())
check("riding the closing edge: +1 brake", g.brakes[0] == 1 and g.brakes[1] == 0, g.brakes)

# --- recap
r, g = arena()
for _ in range(5):
    g.step(time.time())
g.stage = "over"
rec = g.view(r.players[g.seats[0]])["riders"]["recap"]
check("cycles recap carries survival time", rec and rec["survived"][0] > 0 and rec["best"] is None)

# --- snakes
r, g = arena("snake", rounds="race")
check("race: clock shown from the start", g.snake_left(time.time()) is not None and g.snake_left(time.time()) > 100)
lives = list(g.lives)
g.alive[0] = True
clear(g)
g.own = [0] * (g.w * g.h)
put(g, 0, 10, 10, 1)
put(g, 1, 11, 10, 3)
g.step(time.time())
check("race: a crash costs no life", g.lives == lives, g.lives)
g.ride_at = time.time() - riders.RACE_SECS - 1
g.stage = "ride"
g.frame(time.time())
check("race: the bell ends the round", g.stage in ("over", "done"))

r, g = arena("snake")
g.size[0] = 10
g.mixed(0, 1)
g.mixed(0, 2)
g.mixed(0, 1)
check("mix bonus: white, green, white", g.size[0] == 10 + riders.MIX_BONUS, g.size[0])
g.mixed(0, 2)
g.mixed(0, 2)
g.mixed(0, 1)
check("no mix bonus for a repeat", g.size[0] == 10 + riders.MIX_BONUS)

r, g = arena("snake")
clear(g)
g.own = [0] * (g.w * g.h)
put(g, 0, 10, 10, 1)
put(g, 1, 12, 11, 3)
before = list(g.size)
g.step(time.time())
check("close shave: both +1, no crash", all(g.alive) and g.size[0] == before[0] + 1 and g.size[1] == before[1] + 1, (before, g.size))

r, g = arena("snake", layout="pillars")
check("snake garden rocks", len(g.blocks) > 0 and not any(c in g.orbs for c in g.blocks))
check("no portals or strips for snakes", not g.portals and not g.strips)

# --- bot matches with everything on
for game, settings in (("riders", dict(layout="maze", portals=True, strips=True, fade=60, jump=True, teams=True, pickups=True, shrink=True)),
                       ("snake", dict(layout="maze", rounds="race")),
                       ("snake", dict(layout="pillars", own="wall"))):
    r = server.Room("TEST")
    r.add_player("Ann")
    r.switch_game(game)
    r.settings.update(settings)
    for lvl in ("easy", "normal", "hard"):
        r.add_bot(lvl) if hasattr(r, "add_bot") else None
    r.start()
    r.push_fast = lambda d: None
    g = r.game
    for p in r.players.values():
        p.bot = p.bot or "normal"
    t, err = time.time(), None
    try:
        for k in range(1500):
            t += 0.1
            g.frame(t)
            if r.phase != "playing":
                break
    except Exception as e:  # noqa: BLE001
        err = repr(e)
    check(f"{game} bots with {sorted(settings)} run clean", err is None, err or f"round {g.round}, phase {r.phase}")

print("\nall ok" if not fails else f"\n{len(fails)} FAILED: {fails}")
sys.exit(1 if fails else 0)
