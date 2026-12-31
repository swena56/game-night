"""Star Guard's Arcade style: formations, wardens, splitters, snipers, rescue pods, upgrades, the three bosses and old saves.

    python3 tests/starguard_arcade.py
"""
import math
import os
import pickle
import random
import sys
import time

sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
import server  # noqa: E402
from games import starguard as sg  # noqa: E402
from games.base import GameError, shift_times  # noqa: E402

fails = []
DT = 1 / 60


def check(name, ok, detail=""):
    print("ok  " if ok else "FAIL", name, detail)
    if not ok:
        fails.append(name)


def table(n=2, waves=15, wave=None, seed=1, lives=5):
    room = server.Room("TEST")
    ps = [room.add_player(f"P{k}") for k in range(n)]
    room.switch_game("starguard")
    room.settings.update({"waves": waves, "lives": lives})
    room.start()
    g = room.game
    g.rng = random.Random(seed)
    now = time.time()
    if wave:
        g.wave = wave - 1
        g.next_wave(now)
    return room, ps, g, now


def quiet(g, now):
    """A fight with an empty sky that doesn't end by itself."""
    g.stage, g.squads_left, g.squad_size = "fight", 0, 0
    g.aliens = [g.make("grunt", 0.0, -0.6)]     # far above everything
    g.fx, g.fy, g.total = 0.5, 0.3, 1
    g.ebul, g.pbul, g.pups, g.beams, g.pods = [], [], [], [], []
    g.alien_fire = g.dive_at = g.beam_at = g.ufo_at = now + 1e4
    for s in g.ships:
        s.fire_at, s.invuln, s.shield = now + 1e4, 0.0, False


def run(g, now, seconds, each=None):
    for _ in range(round(seconds / DT)):
        now += DT
        g.fight(DT, now)
        if each:
            each(now)
        if g.over:
            break
    return now


# -- the setting
room, ps, g, now = table()
check("Arcade is the default", g.arcade and g.view(ps[0])["starguard"]["style"] == "arcade")
check("records from before belong to Classic", sg.StarGuard.record_defaults == {"style": "classic"})

# -- formations
for name in sg.FORMATIONS:
    worst, count = 0, None
    for size in range(10, 27, 2):
        spots = sg.formation(name, size)
        count = count is not False and len(spots) == size
        for gx, gy, ring in spots:
            worst = max(worst, abs(gx) + (ring[0] if ring else 0))
            if gy < 0 or gy + (ring[0] if ring else 0) > 0.6:
                count = False
    check(f"{name}: every alien has a place that fits the sky", count and worst < 0.5 - 0.06, round(worst, 3))
with room.cond:
    for wave in (1, 2, 4, 9, 14):
        for seed in range(6):
            _, _, g, now = table(4, wave=wave, seed=seed)
            g.stage = "fight"
            for s in g.ships:
                s.fire_at = now + 1e4
                s.invuln = 1e4
            g.beam_at = now + 1e4
            bad = []

            def inside(t):
                bad.extend(a.kind for a in g.aliens if not a.dive and not a.fly and not 0.0 < g.apos(a)[0] < sg.W)
            now = run(g, now, 12, inside)
            if bad or any(a.fly for a in g.aliens):
                check(f"wave {wave} seed {seed} stays in the sky and forms up", False, bad[:3])
check("squads stay in the sky while they march", not [f for f in fails if "stays in the sky" in f])
_, _, g, now = table(3, wave=2)
check("wave 2 introduces the warden", g.news == "warden" and any(a.kind == "warden" for a in g.aliens))
check("wave 3 the splitter, wave 4 the sniper", [table(3, wave=w)[2].news for w in (3, 4)] == ["splitter", "sniper"]
      and any(a.kind == "sniper" for a in table(3, wave=4)[2].aliens))
g.stage = "fight"
left = g.squads_left
g.aliens = g.aliens[:1]
g.fight(DT, now)
check("the next squad comes when few are left", g.squads_left == left - 1 and len(g.aliens) > 10)
check("every alien has its own number", len({a.uid for a in g.aliens}) == len(g.aliens))

# -- a warden shields its neighbours
_, _, g, now = table(1)
quiet(g, now)
warden, near, far = g.make("warden", 0.0, 0.0), g.make("grunt", 0.1, 0.0), g.make("grunt", 0.35, 0.0)
g.aliens = [warden, near, far]
g.arcade_step(DT, now)
check("only the neighbours are shielded", near.warded and not far.warded and not warden.warded)
g.hurt(near, 9, 0)
check("a shielded alien takes no harm from shots", near in g.aliens and near.hp == near.max)
check("the snapshot says who is shielded", [a[5] & 1 for a in g.snapshot(now)["al"]] == [0, 1, 0])
g.hurt(near, 9, 0, True)
check("a bomb goes through the shield", near not in g.aliens)
near = g.make("grunt", 0.1, 0.0)
g.aliens.append(near)
g.hurt(warden, 9, 0)
g.arcade_step(DT, now)
check("the shield falls with the warden", not near.warded)

# -- a splitter breaks in two
quiet(g, now)
split = g.make("splitter", 0.1, 0.1)
g.aliens = [split]
g.hurt(split, 9, 0)
check("a splitter leaves two small ones, either side", [a.kind for a in g.aliens] == ["mini"] * 2
      and g.aliens[0].gx < 0.1 < g.aliens[1].gx)
g.hurt(g.aliens[0], 1, 0)
check("the small ones don't split again", len(g.aliens) == 1)

# -- a sniper warns first
room, ps, g, now = table(1)
quiet(g, now)
sniper = g.make("sniper", 0.0, 0.0)
g.aliens = [sniper]
g.beam_at = now
s = g.ships[0]
s.x = s.tx = 0.3
start, hit_at = now, None
for _ in range(120):
    now += DT
    g.fight(DT, now)
    if not s.alive:
        hit_at = now - start
        break
check("a ship that stays in the lane is hit, after the warning", hit_at is not None and hit_at >= sg.AIM - 0.02, hit_at)
for dodge in (True, False):
    quiet(g, now)
    s.alive, s.x, s.tx, g.beam_at = True, 0.3, 0.3, now
    g.aliens = [sniper]
    g.fight(DT, now)
    check("the lane is in the snapshot", g.snapshot(now)["la"][0][2:4] == [0.3, 0]) if dodge else None
    if dodge:
        s.x = s.tx = 0.45
    else:
        g.hurt(sniper, 99, 0)
        g.aliens = [g.make("grunt", 0.0, -0.6)]
    g.beam_at = now + 1e4
    now = run(g, now, 2)
    check("leaving the lane is safe" if dodge else "shooting the sniper cancels its shot", s.alive and not g.beams)

# -- rescue pods
room, ps, g, now = table(2, lives=5)
quiet(g, now)
a, b = g.ships
a.x = a.tx = 0.5
b.x = b.tx = 0.9
g.ship_hit(0, now)
check("a hit ship drops a pod and no life is lost yet", len(g.pods) == 1 and g.lives == 5 and not a.alive and not a.respawn)
landing = {}


def follow(t):
    if g.pods:
        b.tx = b.x = g.pods[0][0]
        landing["t"] = t
start = now
now = run(g, now, 3, follow)
check("a teammate catches it: life saved, back in the fight", g.lives == 5 and a.alive and b.rescues == 1 and a.deaths == 0, landing)
check("the pod stays up long enough to reach it", 1.4 < landing["t"] - start < 2.6, round(landing["t"] - start, 2))
check("the catch is an event every screen gets", any(e[2] == "pod" and e[1] == 1 for e in g.pickup_events))
a.invuln = 0
g.ship_hit(0, now)
check("one pod a wave: the second hit costs the life", not g.pods and g.lives == 4 and a.respawn > now)
room, ps, g, now = table(2, lives=2)
quiet(g, now)
g.ship_hit(0, now)
g.ships[1].x = g.ships[1].tx = 0.04 if g.pods[0][0] > 0.4 else 0.96
g.pods[0][0], g.pods[0][2] = 0.5, 0.0
now = run(g, now, 3)
check("a missed pod costs the life", g.lives == 1 and not g.pods and g.ships[0].deaths == 1 and g.ships[0].alive)
g.ships[0].invuln = g.ships[1].invuln = 0
g.wave += 1
g.ship_hit(0, now)
g.ship_hit(1, now)
check("with nobody left to catch it the life goes at once, and the last one ends the game", g.over and g.lives == 0 and not g.won)
room, ps, g, now = table(1)
quiet(g, now)
g.ship_hit(0, now)
check("alone there is no pod", not g.pods and g.lives == 4)
room, ps, g, now = table(3)
quiet(g, now)
g.ship_hit(0, now)
with room.cond:
    g.on_leave(ps[0])
check("a pilot who leaves takes the pod along", not g.pods and g.lives == 5)
g.ship_hit(1, now)
g.wave_clear(now)
check("clearing the wave brings every pilot home", not g.pods and g.lives == 5)

# -- upgrades between waves
room, ps, g, now = table(3)
ps[2].bot = "normal"
g.stage, g.aliens, g.squads_left = "fight", [], 0
g.fight(DT, now)
check("a cleared wave opens the picker, not the next wave", g.stage == "draft" and g.wave == 1)
check("three different upgrades each", all(len(set(o)) == 3 for o in g.offers))
check("nobody's guns fire meanwhile", not g.pbul)
g.draft_step(now + DT)
check("bots pick at once", g.picks[2] is not None and g.picks[:2] == [None, None])
for bad in ("0", None, True, 3, -1, 1.0):
    try:
        g.act(ps[0], {"type": "pick", "k": bad})
        check(f"a pick of {bad!r} is refused", False)
    except GameError:
        pass
want = g.offers[0][1]
g.act(ps[0], {"type": "pick", "k": 1})
g.act(ps[0], {"type": "pick", "k": 2})
check("one pick each, the first one counts", g.ships[0].ups == (want,) and g.picks[0] == want)
check("it waits for the last pilot", not g.draft_step(now + 1) and g.stage == "draft")
shift_times(g, 100, now)
check("a pause holds the picker's clock", not g.draft_step(now + 100 + sg.DRAFT_SECS - 0.1))
check("then picks for them and moves on", g.draft_step(now + 100 + sg.DRAFT_SECS + 0.1) and g.wave == 2 and g.stage == "intro"
      and all(len(s.ups) == 1 for s in g.ships))
g.start_draft(now)
g.act(ps[0], {"type": "pick", "k": 0})
with room.cond:
    g.on_leave(ps[1])
g.draft_step(now + DT)
check("a pilot who leaves doesn't hold up the picker", g.wave == 3)
for s in g.ships:
    s.ups = tuple(k for k, u in sg.UPGRADES.items() for _ in range(u[3]))
g.start_draft(now)
check("with everything taken the game goes on", g.draft_step(now + DT) and g.wave == 4)

room, ps, g, now = table(1)
quiet(g, now)
s = g.ships[0]


def volley(ups, shots=6):
    s.ups, s.shots_fired, s.x, s.tx = ups, 0, 0.5, 0.5
    g.pbul, t, fired = [], now, []
    s.fire_at = now
    while s.shots_fired < shots:
        t += DT
        before = len(g.pbul)
        g.move_ships(DT, t)
        fired += g.pbul[before:]
    return t - now, fired


base, plain = volley(())
check("faster guns", volley(("guns",))[0] < base * 0.92)
check("heavy shots: one in three hits for two", [b[4] for b in volley(("heavy",))[1]].count(2) == 2 and all(b[4] == 1 for b in plain))
check("side guns: every third volley fans out", len(volley(("side",))[1]) == 6 + 2 * 2)
s.ups, s.x, s.tx = ("engine",), 0.1, 0.9
g.move_ships(0.1, now)
check("thrusters slide faster, and the screen is told", math.isclose(s.x, 0.1 + sg.SHIP_SPEED * 0.125) and g.ship_data()[0][12] == 1.25)
quiet(g, now)
upper, lower = g.make("grunt", 0.0, 0.0), g.make("grunt", 0.0, 0.15)
upper.hp = lower.hp = 1
g.aliens = [upper, lower, g.make("grunt", 0.3, -0.6)]
g.pbul = [[0.5, 0.6, 0, 0.0, 1, 1, None]]
now = run(g, now, 0.4)
check("piercing shots go through one alien", upper not in g.aliens and lower not in g.aliens)
s.ups, s.shield, s.bombs = ("shield", "bay"), False, 0
g.next_wave(now)
check("shield maker: a shield every wave", s.shield)
g.wave_clear(now)
check("bomb bay: a bomb every wave", s.bombs == 1)

# -- the bosses
kinds = [table(2, wave=w)[2].boss["kind"] for w in (5, 10, 15)]
check("three different bosses", kinds == ["mothership", "hive", "twins"], kinds)
room, ps, g, now = table(2, wave=10)
g.stage = "fight"
for s in g.ships:
    s.fire_at, s.invuln = now + 1e4, 1e4
hive = g.boss
hp = hive["hp"]
g.hit_boss(hive, 10, 0, now)
shut = hp - hive["hp"]
warned = []
while not hive["open"]:
    now += DT
    warned.append(g.boss_warning(now))
    g.fight(DT, now)
check("the Hive counts down before it opens", warned[-1] < 0.05 and warned[0] > 2)
check("divers pour out", len([a for a in g.aliens if a.stray and a.dive]) >= 3 and len(g.ebul) >= 4)
hp = hive["hp"]
g.hit_boss(hive, 10, 0, now)
check("it takes more harm while open", hp - hive["hp"] == 10 and shut == 4)
g.boss["shut"] = 1e4
now = run(g, now, 4)
g.boss["shut"] = 1e4
check("its divers leave the sky", not g.aliens)
g.hit_boss(hive, 1e5, 0, now)
check("and it can be beaten", g.boss is None and g.boss_kills == 1)

room, ps, g, now = table(2, wave=15)
g.stage = "fight"
for s in g.ships:
    s.fire_at, s.invuln = now + 1e4, 1e4
one, two = g.boss["parts"]
check("the twins start apart", abs(one["x"] - two["x"]) > 0.3)
g.hit_boss(one, 1e5, 0, now)
check("one down is not the end", g.boss is not None and one["hp"] == 0 and g.boss["hp"] == two["hp"])
check("the fallen one can't be hit", g.boss_parts() == [two])
now = run(g, now, sg.TWIN_WINDOW - 0.3)
check("it stays down for the whole window", one["hp"] == 0)
now = run(g, now, 0.6)
check("then it gets back up, weaker", 0 < one["hp"] < one["max"] / 2 and g.boss["hp"] == one["hp"] + two["hp"])
g.hit_boss(one, 1e5, 0, now)
g.hit_boss(two, 1e5, 1, now)
check("both down together ends it", g.boss is None)
g.pups, g.ebul = [], []
g.fight(DT, now)
summary = g.view(ps[0])["starguard"]["summary"]
check("the last boss wins the run, and the results say so", g.won and g.over and summary["won"] and "rescues" in summary["ships"][0])

# -- a game saved before Arcade carries on as Classic
room = server.Room("TEST")
ps = [room.add_player(f"P{k}") for k in range(2)]
room.switch_game("starguard")
room.settings["style"] = "classic"
room.start()
g = room.game
new = ("arcade", "squads_left", "squad_size", "formation", "news", "spin", "next_uid", "beams", "beam_at", "pods", "draft_until", "offers", "picks", "won")
for key in new:
    g.__dict__.pop(key, None)
for a in g.aliens:
    for key in ("max", "fly", "side", "ring", "warded", "stray"):
        a.__dict__.pop(key, None)
for s in g.ships:
    for key in ("ups", "rescues", "ejected"):
        s.__dict__.pop(key, None)
g.pbul = [[0.5, 0.9, 0, 0.0, 1]]     # shots had five numbers
g.s = {k: v for k, v in g.s.items() if k != "style"}
state = {k: v for k, v in g.__dict__.items() if k != "room"}
g.__dict__.update(pickle.loads(pickle.dumps(state)))
now = time.time()
with room.cond:
    for _ in range(60 * 60):
        now += DT
        g.frame(now)
        if g.wave > 1 or g.over:
            break
    view = g.view(ps[0])["starguard"]
check("an old save plays on under the rules it began with", not g.arcade and view["style"] == "classic" and view["dr"] is None and g.stage != "draft")
# aliens used to be saved as slots: Python hands those back as (None, {...})
old = sg.Alien.__new__(sg.Alien)
old.__setstate__((None, {"gx": 0, "gy": 0, "hp": 1, "kind": "grunt", "dive": None, "uid": 3})) if hasattr(old, "__setstate__") else \
    [setattr(old, k, v) for k, v in {"gx": 0, "gy": 0, "hp": 1, "kind": "grunt", "dive": None, "uid": 3}.items()]
check("aliens from an old save have the new fields", (old.fly, old.ring, old.stray) == (0.0, None, False))

print("all ok" if not fails else f"{len(fails)} FAILED: {fails}")
sys.exit(1 if fails else 0)
