"""Sheepdog Scramble rules: player-report fixes (#2446-#2462) and the bot ladder.

    python3 tests/sheepdog_rules.py
"""
import os
import random
import statistics
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, ROOT)
import server  # noqa: E402
from games import sheepdog as sd  # noqa: E402

fails = []


def check(name, ok, detail=""):
    print(f"{'ok  ' if ok else 'FAIL'} {name}{f'  ({detail})' if detail else ''}")
    if not ok:
        fails.append(name)


def table(bots, human=True, seed=1, **settings):
    r = server.Room("TEST")
    names = ["Ann", "Bo", "Cy", "Di", "Ed", "Flo"]
    ps = [r.add_player(names[k]) for k in range(len(bots) + (1 if human else 0))]
    for p, b in zip(ps[1:] if human else ps, bots):
        p.bot = b
    r.switch_game("sheepdog")
    r.settings.update({"cup": False, **settings})   # (the cup is the default; most checks play one game)
    r.start(check_unlock=False)
    r.push_fast = lambda d: None
    r.game.rng = random.Random(seed)
    return r, r.game, ps


def run_to_end(r, g, t=1000.0):
    g.frame(t)
    while r.phase == "playing":
        t += 1 / 60
        g.frame(t)
    return t


# #2450: a golden sheep penned doesn't leave a replacement behind (the flock keeps its size)
r, g, ps = table(["easy"])
g.frame(1000.0)
t = 1000.0 + sd.COUNTDOWN + 1
g.frame(t)
gold = g.spawn(True)
n0 = len(g.sheep)
g.pen_sheep(gold, 0, t)
g.sheep.remove(gold)
check("golden sheep: no replacement queued", not g.pending, f"pending={g.pending}")
plain = g.sheep[0]
g.pen_sheep(plain, 0, t)
check("plain sheep: one replacement queued", len(g.pending) == 1)

# #2451: the first view already carries the countdown and the woof cooldowns
r, g, ps = table(["easy"])
v = g.view(ps[0])["sheepdog"]
check("view has cd and bk", "cd" in v and "bk" in v and v["cd"] > 0, f"cd={v.get('cd')} bk={v.get('bk')}")

# #2448: a dog whose player left doesn't shove anyone
r, g, ps = table(["easy"])
g.frame(1000.0)
ps[1].eliminated = True
g.dogs[0] = [0.5, 0.6]
g.dogs[1] = [0.5 + sd.DOG_R, 0.6]
g.targets = [list(d) for d in g.dogs]
g.move_dogs(1 / 60)
check("departed dog doesn't shove", abs(g.dogs[0][0] - 0.5) < 1e-9, f"dog0={g.dogs[0]}")

# #2449: a player who went home can't win
r, g, ps = table(["easy", "easy"])
g.frame(1000.0)
leaver = g.seats.index(ps[1].id)
g.score = [5] * len(g.seats)
g.score[leaver] = 50
ps[1].eliminated = True
g.end()
check("departed player can't win", r.phase == "over" and "?" not in (r.log[-1]["text"] if r.log else ""), str(r.log[-1] if r.log else ""))
winner = getattr(r, "winner", None)
check("winner is someone still here", winner != ps[1].id, f"winner={winner}")

# #2461: a sheep right on top of a dog is pushed out, and pinched sheep never leave the meadow
r, g, ps = table(["easy"])
g.frame(1000.0)
t = 1000.0 + sd.COUNTDOWN + 0.5
g.frame(t)
s = g.sheep[0]
s.x, s.y, s.vx, s.vy = g.dogs[0][0], g.dogs[0][1], 0.0, 0.0
g.move_sheep(1 / 60, t)
check("sheep on a dog is pushed out", s not in g.sheep or sd.math.hypot(s.x - g.dogs[0][0], s.y - g.dogs[0][1]) >= sd.DOG_R + sd.SHEEP_R - 1e-6)
out = 0
for k in range(400):
    s = g.sheep[k % len(g.sheep)]
    s.x, s.y = 0.002, 0.4
    g.dogs[0] = [0.03, 0.4]
    g.move_sheep(1 / 60, t)
    out += any(not (0 <= q.x <= sd.W and 0 <= q.y <= sd.H) for q in g.sheep)
check("sheep stay inside the fence", out == 0, f"{out} frames with a sheep outside")

# #2462 / #2469: a sheep chased into a corner bolts out along a wall instead of staying pinned
r, g, ps = table(["easy"])
g.frame(1000.0)
t = 1000.0 + sd.COUNTDOWN + 0.5
g.frame(t)
g.sheep = g.sheep[:1]
s = g.sheep[0]
s.x, s.y, s.vx, s.vy = 0.97, 0.03, 0.0, 0.0
g.pens = [(0.5, sd.H, 0, -1), (0.5, 0.0, 0, 1)]
for k in range(90):
    g.dogs[0] = [0.88, 0.12]
    g.dogs[1] = [0.1, 1.2]
    g.move_sheep(1 / 60, t + k / 60)
    if s not in g.sheep:
        break
escaped = s not in g.sheep or min(s.x, sd.W - s.x) > 0.07 or min(s.y, sd.H - s.y) > 0.07
check("cornered sheep bolts out", escaped, f"at ({s.x:.3f}, {s.y:.3f})")

# #2463: 💨 dash runs faster for a moment, then cools down; off in the settings means off
r, g, ps = table(["easy"])
g.frame(1000.0)
t = 1000.0 + sd.COUNTDOWN + 0.5
g.frame(t)
g.dogs[0] = [0.5, 0.3]
g.targets[0] = [0.5, 1.2]
x0 = g.dogs[0][1]
g.move_dogs(0.05)
plain = g.dogs[0][1] - x0
check("dash starts", g.dash(0, t) and not g.dash(0, t + 0.1))
g.last_frame = t + 0.1
y0 = g.dogs[0][1]
g.move_dogs(0.05)
check("dash is faster", g.dogs[0][1] - y0 > plain * 1.5, f"{g.dogs[0][1] - y0:.4f} vs {plain:.4f}")
r, g, ps = table(["easy"], dash=False)
g.frame(1000.0)
g.frame(1000.0 + sd.COUNTDOWN + 0.5)
check("dash off", not g.dash(0, 1000.0 + sd.COUNTDOWN + 0.5))

# #2464: meadow layouts — nobody ends up inside a bale or the pond, and sheep never spawn there
for meadow in ("bales", "pond"):
    r, g, ps = table(["hard", "normal"], human=False, meadow=meadow, secs=60)
    check(f"{meadow}: obstacles placed", len(g.obs) >= 1 and g.view(ps[0])["sheepdog"]["obs"])
    inside = 0
    t = 1000.0
    g.frame(t)
    while r.phase == "playing":
        t += 1 / 60
        g.frame(t)
        for ox, oy, orad, _ in g.obs:
            inside += sum(sd.math.hypot(s.x - ox, s.y - oy) < orad for s in g.sheep)
            inside += sum(sd.math.hypot(x - ox, y - oy) < orad for x, y in g.dogs)
    check(f"{meadow}: nothing inside an obstacle", inside == 0, f"{inside}")
    check(f"{meadow}: bots still pen sheep", sum(g.score) > 5, f"{g.score}")  # (a 60 s game can be as low as ~16 on open grass too)

# #2466: the stubborn ram is worth 2 and comes back; the bellwether is in the flock too
r, g, ps = table(["easy"], special="ram")
g.frame(1000.0)
t = 1000.0 + sd.COUNTDOWN + 0.5
g.frame(t)
ram = next(s for s in g.sheep if s.kind == "ram")
g.pen_sheep(ram, 0, t)
g.sheep.remove(ram)
check("ram worth 2", g.score[0] == 2, f"{g.score}")
for k in range(int(sd.RESPAWN * 3 * 60) + 10):
    g.frame(t + (k + 1) / 60)
check("ram comes back", sum(s.kind == "ram" for s in g.sheep) == 1)
check("fast channel carries the kind", g.view(ps[0])["sheepdog"]["sh"][0][7] in (0, 1, 2))
r, g, ps = table(["easy"], special="bell")
check("bellwether in the flock", sum(s.kind == "bell" for s in g.sheep) == 1)

# #2465: teams — two teams with 4 players, the team with more points wins (both of them), off with 3 players
r, g, ps = table(["easy", "easy", "easy"], teams=True)
check("teams: 4 players make 2 teams", g.team == [0, 1, 0, 1])
g.frame(1000.0)
g.score = [10, 20, 15, 1]
g.end()
win = r.log[-1]["text"]
check("teams: team total decides", "Team A" in win and "25 to 21" in win, win)
r, g, ps = table(["easy", "easy"], teams=True)
check("teams: off with 3 players", g.team is None)

# ---- the twists round (#2486–#2525)
def live_game(bots=("easy",), **settings):
    r, g, ps = table(list(bots), **settings)
    g.frame(1000.0)
    t = 1000.0 + sd.COUNTDOWN + 0.5
    g.frame(t)
    return r, g, ps, t

# #2486: a napping sheep ignores a dog nearby, wakes when bumped or woofed
r, g, ps, t = live_game()
s = g.sheep[0]
s.nap = 5.0
s.x, s.y = 0.5, 0.6
g.dogs = [[0.5, 0.75], [0.9, 1.2]][:len(g.dogs)]
g.move_sheep(1 / 60, t)
check("napper stays put with a dog near", abs(s.x - 0.5) < 1e-6 and s.nap > 0)
g.dogs[0] = [0.5, 0.6 + sd.DOG_R + sd.SHEEP_R + 0.01]
g.move_sheep(1 / 60, t)
check("napper wakes when bumped", s.nap == 0 and s.scare > 0)

# #2487: a ewe penned with her lamb close by brings it in too (2 for 1)
r, g, ps, t = live_game(special="lambs")
lamb = next(x for x in g.sheep if x.kind == "lamb")
mum = next(x for x in g.sheep if x.id == lamb.mum)
lamb.x, lamb.y = mum.x + 0.03, mum.y
g.sheep.remove(mum)
g.pen_sheep(mum, 0, t)
check("lamb follows its mum in", lamb not in g.sheep and g.penned[0] == 2 and g.score[0] == 2, f"pn={g.penned} sc={g.score}")

# #2489: the goat scores nothing and butts sheep out
r, g, ps, t = live_game(special="goat")
g.penned[0], g.score[0] = 3, 3
goat = next(x for x in g.sheep if x.kind == "goat")
g.sheep.remove(goat)
n0 = len(g.sheep)
g.pen_sheep(goat, 0, t)
check("goat butts sheep out", g.penned[0] < 3 and len(g.sheep) > n0 and g.score[0] < 3, f"pn={g.penned} sc={g.score}")

# #2488: the mega-sheep comes halfway and is worth 5
r, g, ps, t = live_game(secs=60)
for k in range(int(31 * 60)):
    g.frame(t + k / 60)
mega = next((x for x in g.sheep if x.kind == "mega"), None)
check("mega-sheep appears halfway", mega is not None and g.mega_done)
if mega:
    sc0 = g.score[0]
    g.sheep.remove(mega)
    g.pen_sheep(mega, 0, g.last_frame)
    check("mega-sheep worth 5", g.score[0] - sc0 == 5, f"+{g.score[0] - sc0}")

# #2491: five sheep running together start a stampede
r, g, ps, t = live_game()
pack = g.sheep[:6]
for k, x in enumerate(pack):
    x.x, x.y, x.vx, x.vy = 0.4 + k * 0.015, 0.6, 0.45, 0.0
g.stampede(t)
check("stampede starts", all(x.stamp > 0 for x in pack) and any(e[1] == "stampede" for e in g.events))

# #2492 / #2494: a meadow surprise comes along; the spotlight pen counts double
r, g, ps, t = live_game(events="surprise", secs=90)
for k in range(int(30 * 60)):
    g.frame(t + k / 60)
check("a meadow event happened", any(e[1] == "evt" for e in g.events) or g.evt is not None)
r, g, ps, t = live_game(events="spotlight")
g.frame(t + 0.1)
check("spotlight pen set", g.spot is not None)
k = g.spot
sc0 = g.score[k]
g.pen_sheep(g.sheep.pop(), k, t + 0.1)
check("spotlight pen ×2", g.score[k] - sc0 == 2, f"+{g.score[k] - sc0}")

# #2495: mud slows a dog, clover speeds it up
r, g, ps, t = live_game(meadow="mud")
mud = next(p for p in g.patches if p[3] == "mud")
g.dogs[0] = [mud[0], mud[1]]
g.targets[0] = [mud[0] + 0.3, mud[1]]
g.move_dogs(0.05)
check("mud slows the dog", g.dogs[0][0] - mud[0] < g.caps[0] * 0.05 * 0.7)
clover = next(p for p in g.patches if p[3] == "clover")
g.dogs[0] = [clover[0], clover[1]]
g.move_dogs(0.01)
check("clover eaten gives a burst", g.power[0][0] == "clover" and clover[4] == 0)

# #2497: tied at the buzzer → golden overtime; the tied player who pens the gold wins
r, g, ps, t = live_game(("easy",))
g.score = [5, 5]
g.sheep = []
t_end = g.t0 + sd.COUNTDOWN + g.secs() + 0.01
g.last_frame = t_end - 1 / 60
g.frame(t_end)
check("overtime starts on a tie", r.phase == "playing" and g.ot == [0, 1] and any(x.gold for x in g.sheep), f"ot={g.ot}")
gold = next(x for x in g.sheep if x.gold)
g.sheep.remove(gold)
g.pen_sheep(gold, 1, t_end + 1)
g.frame(t_end + 1.1)
win = r.log[-1]["text"]
check("overtime gold decides it", r.phase == "over" and g.seats[1] in [p.id for p in ps if p.name in win] , win)

# #2498 / #2503: a coat and an emote go through
r, g, ps, t = live_game()
me = g.seat(ps[0])
g.on_input(ps[0], {"breed": "corgi"})
g.on_input(ps[0], {"emote": "bow"})
check("coat and emote", g.breed[me] == "corgi" and any(e[1] == "emote" for e in g.events))

# #2499: a mega woof reaches further and rests longer
r, g, ps, t = live_game()
me = g.seat(ps[0])
g.dogs[me] = [0.5, 0.6]
g.sheep = g.sheep[:1]
g.sheep[0].x, g.sheep[0].y = 0.5 + sd.BARK_R * 1.3, 0.6
g.bark(me, t)
check("plain woof misses at 1.3 R", g.sheep[0].scare == 0)
cd_plain = g.bark_ready[me] - t
g.bark_ready[me] = 0
g.bark(me, t, mega=True)
check("mega woof hits at 1.3 R, longer rest", g.sheep[0].scare > 0 and g.bark_ready[me] - t > cd_plain)

# #2500: the whistle lures calm sheep
r, g, ps, t = live_game(whistle=True)
me = g.seat(ps[0])
g.dogs[me] = [0.5, 0.6]
s = g.sheep[0]; s.x, s.y, s.scare = 0.5, 0.9, 0.0
check("whistle lures", g.whistle(me, t) and s.lure is not None and not g.whistle(me, t + 0.1))

# #2501: a dog on the bone gets a power
r, g, ps, t = live_game(treats=True)
g.bone = [0.5, 0.6]
g.dogs[0] = [0.5, 0.6]
g.twists(t)
check("bone gives a power", g.bone is None and g.power[0][0] in ("turbo", "boom", "tight"))

# #2506: a woof at a rival's gate scares sheep out of their pen
r, g, ps, t = live_game(thief=True)
me = g.seat(ps[0]); them = 1 - me
px, py, nx, ny = g.pens[them]
g.penned[them], g.score[them] = 4, 4
g.dogs[me] = [px + nx * 0.1, py + ny * 0.1]
g.bark(me, t)
check("raid pops a sheep out", g.penned[them] == 3 and g.score[them] == 3, f"pn={g.penned}")

# #2508: an underdog at dusk recharges faster
r, g, ps, t = live_game(("easy", "easy"), underdog=True)
g.score = [10, 0, 0]
t_dusk = g.t0 + sd.COUNTDOWN + g.secs() - 10
check("underdog at dusk", g.underdog(1, t_dusk) and not g.underdog(0, t_dusk) and not g.underdog(1, t))

# #2507: the cup plays 3 rounds, moves the pens, adds up the rounds
r, g, ps = table(["normal", "easy"], human=False, cup=True)
pens1 = list(g.pens)
t = run_to_end(r, g)
check("cup: 3 rounds", g.round == 3 and r.phase == "over", f"round={g.round}")
check("cup: totals over rounds", sum(g.cup_score) > 0 and g.totals() == [g.cup_score[i] + g.score[i] for i in range(2)])
r2, g2, _ = table(["normal", "easy"], human=False, cup=True)
g2.frame(1000.0)
g2.dvel = [[0.4, -0.2], [0.1, 0.3]]
packets = []
r2.push_fast = packets.append
g2.end()
check("cup: dogs stop during the break", packets[-1]["between"] is not None and packets[-1]["dv"] == [[0.0, 0.0], [0.0, 0.0]])
p1 = list(g2.pens); g2.round = 2; g2.begin_round()
check("cup: pens move round each round", g2.pens != p1 and g2.meadow == "bales", f"{p1} → {g2.pens}")

# #2505: clear the meadow — no new sheep, ends when they're all in; solo keeps a time
r, g, ps = table([], human=True, goal="clear")
check("clear: 20 sheep", len(g.sheep) == 20)
g.frame(1000.0)
t = 1000.0 + sd.COUNTDOWN + 5
for s in list(g.sheep):
    g.sheep.remove(s)
    g.pen_sheep(s, 0, t)
t += sd.RESPAWN + 1
g.last_frame = t - 1 / 60
g.frame(t)
check("clear: ends with a time", r.phase == "over" and g.record_value(ps[0].id) and abs(g.record_value(ps[0].id) - (5 + sd.RESPAWN + 1) * 1000) < 100,
      f"{g.record_value(ps[0].id)} {r.log[-1]['text']}")

# #2509: chaos party — huge flock, quick woofs, two golds
r, g, ps, t = live_game(chaos=True)
check("chaos: huge flock, quick woof", len(g.sheep) >= 24 + 2 * 2 and g.bark_cd() < sd.BARK_CD)

# #2522: in the countdown a dog can run, but only round its own gate
r, g, ps = table(["easy"])
g.frame(1000.0)
me = g.seat(ps[0])
g.on_input(ps[0], {"x": 0.5, "y": 0.6})
for k in range(60):
    g.frame(1000.0 + (k + 1) / 60)
hx, hy = g.home[me]
check("warm-up stays by the gate", 0.02 < sd.math.hypot(g.dogs[me][0] - hx, g.dogs[me][1] - hy) <= 0.1 + 1e-6)

# #2524: bots get a personality
r, g, ps = table(["hard", "normal"])
check("bots have personas", all(g.persona[g.seats.index(p.id)] in sd.PERSONAS for p in ps if p.bot))

# bot ladder: in a mixed game easy < normal < hard on average, and easy rarely wins
scores = {"easy": [], "normal": [], "hard": []}
wins = 0
N = int(os.environ.get("N", 12))
for seed in range(N):
    r, g, ps = table(["easy", "normal", "hard"], human=False, seed=seed)
    run_to_end(r, g)
    by = {p.bot: g.score[g.seats.index(p.id)] for p in ps}
    for k, v in by.items():
        scores[k].append(v)
    wins += by["easy"] > max(by["normal"], by["hard"])
m = {k: round(statistics.mean(v), 1) for k, v in scores.items()}
check("bot ladder easy < normal < hard", m["easy"] < m["normal"] < m["hard"], str(m))
check("easy bot rarely wins a mixed game", wins <= N // 4, f"{wins}/{N}")

print("\nSheepdog rules:", "FAILED " + ", ".join(fails) if fails else "all passed")
sys.exit(1 if fails else 0)
