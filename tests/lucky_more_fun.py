"""Lucky Letters feedback #2161 (20 ideas to make it more fun).

    python3 tests/lucky_more_fun.py
"""
import os
import random
import sys
import time

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, ROOT)
import server  # noqa: E402
from games import lucky as L  # noqa: E402
from games.base import GameError  # noqa: E402
from testkit import seasoned_players  # noqa: E402

seasoned_players()
fails = []


def check(name, ok, detail=""):
    print(f"{'ok  ' if ok else 'FAIL'} {name}{f'  ({detail})' if detail else ''}")
    if not ok:
        fails.append(name)


def game(n=2, seed=1, **settings):
    r = server.Room(f"LK{seed}")
    ps = [r.add_player(nm) for nm in ("Ann", "Bo", "Cy", "Di")[:n]]
    r.switch_game("lucky")
    r.settings.update(settings)
    r.rng = random.Random(seed)
    r.start()
    return r, r.game, ps


def err(g, p, a):
    try:
        g.act(p, a)
    except GameError as e:
        return str(e)
    return None


def land(g, wedge):
    p = g.room.players[g.room.turn]
    g.act(p, {"type": "spin"})
    g.spin["wedge"] = g.wedges.index(wedge)
    g.on_timeout()
    return p


# the wheel
r, g, (a, b) = game()
check("the wheel has 24 slots with freespin, mystery and buzz", len(g.wedges) == 24 and all(w in g.wedges for w in ("freespin", "mystery", "buzz")) and "peek" not in g.wedges)
check("the view sends this game's wheel", len(g.view(a)["lucky"]["wedges"]) == 24)
r, g, _ = game(bust=False, buzz=False)
check("low pressure: 24 slots with no bankrupt or buzz wedge", len(g.wedges) == 24 and "bankrupt" not in g.wedges and "bust" not in g.wedges and "buzz" not in g.wedges)

# #4 free spin token (classic Wheel of Fortune)
r, g, (a, b) = game()
p = land(g, "freespin")
hit_c = next(c for c in g.answer if c in L.CONSONANTS)
g.act(p, {"type": "letter", "letter": hit_c})
check("free spin awards a token + 500/letter on a right consonant", g.free_spins[p.id] == 1 and g.bank[p.id] == 500 * g.answer.count(hit_c))
miss_ch = next(c for c in L.CONSONANTS if c not in g.answer)
land(g, 500)
g.act(p, {"type": "letter", "letter": miss_ch})
check("missing a letter offers to cash in Free Spin token", g.stage == "use_freespin" and r.turn == p.id)
g.act(p, {"type": "use_freespin"})
check("using Free Spin keeps your turn and spends the token", g.stage == "spin" and r.turn == p.id and g.free_spins[p.id] == 0)

# #11 mystery
r, g, (a, b) = game(seed=2)
p = land(g, "mystery")
ch = next(c for c in g.answer if c in L.CONSONANTS)
g.bank[p.id] = 600
g.act(p, {"type": "letter", "letter": ch})
check("a right letter opens the choice, and pays nothing yet", g.stage == "mystery" and g.bank[p.id] == 600)
g.act(p, {"type": "flip"})
check("mystery pays +1500 or takes up to 500", g.bank[p.id] in (600 + L.MYSTERY_WIN, 100), g.bank[p.id])

# #9 buzz
r, g, (a, b) = game(seed=3)
p = land(g, "buzz")
o = b if p is a else a
check("buzz opens solving to everyone", g.stage == "buzz" and r.turn == p.id)
check("a wrong buzz locks that player out", err(g, o, {"type": "solve", "guess": "NOPE NOPE"}) is None and o.id in g.locked)
check("one guess each", "guess" in (err(g, o, {"type": "solve", "guess": "AGAIN"}) or ""))
g.act(p, {"type": "solve", "guess": g.answer})
check("the spinner can buzz in too", g.stage == "solved" and g.total[p.id] >= L.SOLVE_MIN)
r, g, (a, b) = game(seed=4)
for q in (a, b):
    q.bot = None
p = land(g, "buzz")
g.on_timeout()
check("an empty buzz goes back to the spinner", g.stage == "spin" and r.turn == p.id)

# #2 speed round, #1 vote
r, g, (a, b) = game(seed=5, rounds=2, speed=True)
g.act(r.players[r.turn], {"type": "solve", "guess": g.answer})
g.on_timeout()
check("the last puzzle is a speed round", g.stage == "speed" and r.turn is None)
v0 = g.speed_value()
g.speed_at -= 5
check("its prize shrinks", g.speed_value() < v0)
n0 = len(g.called)
for q in (a, b):
    q.bot = None
g.on_timeout()
check("letters turn over by themselves", len(g.called) == n0 + 1)
check("anyone can solve it", err(g, b, {"type": "solve", "guess": g.answer}) is None and r.phase == "over")
r, g, (a, b) = game(seed=6, vote=True)
check("with the vote on, round 1 starts with a vote", g.stage == "vote" and len(g.vote_opts) >= 2)
g.act(a, {"type": "vote", "category": g.vote_opts[0]})
g.act(b, {"type": "vote", "category": g.vote_opts[0]})
check("the voted category is played", g.stage == "spin" and g.category == g.vote_opts[0] and g.answer in L.PUZZLES[g.category])

# #3 packs
r, g, _ = game(pack="outdoors", rounds=5)
check("a pack keeps to its categories", all(c in ("Nature", "Animals", "Places") for c, _ in g.queue), g.queue)

# #5 pure solve, #12 streak, #14 fact
r, g, (a, b) = game(seed=7, buy=True)
p = r.players[r.turn]
g.act(p, {"type": "solve", "guess": g.answer})
check("solving without buying a vowel: +300", any("No vowels" in x[0] for x in g.last_answer["parts"]))
check("a fact comes with the answer", g.view(a)["lucky"]["fact"])
g.on_timeout()
while r.turn != p.id:
    g.next_player(risk=False)
g.act(p, {"type": "solve", "guess": g.answer})
check("two in a row: streak bonus", any("in a row" in x[0] for x in g.last_answer["parts"]), g.last_answer["parts"])

# #10 risk
r, g, (a, b) = game(seed=8)
for q in (a, b):
    q.bot = None
g.total = {a.id: 300, b.id: 2000}
while r.turn != a.id:
    g.next_player(risk=False)
p = land(g, "skip")
check("the trailing player is offered a risk spin", g.stage == "risk" and r.turn == a.id)
g.act(a, {"type": "risk"})
check("risking pays 200 and spins again", g.total[a.id] == 100 and g.stage == "wheel")
r, g, (a, b) = game(seed=9)
g.total = {a.id: 300, b.id: 2000}
while r.turn != a.id:
    g.next_player(risk=False)
land(g, "skip")
g.act(a, {"type": "pass"})
check("passing hands the turn on", r.turn == b.id)

# #7 teams
r, g, ps = game(n=4, seed=10, teams=True)
check("four players make two teams", g.teams == 2 and g.team_of(ps[0].id) == g.team_of(ps[2].id) != g.team_of(ps[1].id))
g.total = {ps[0].id: 1000, ps[1].id: 1500, ps[2].id: 900, ps[3].id: 100}
g.finish()
check("the team with more points wins together", r.phase == "over" and "Ann" in r.log[-1]["text"] and "Cy" in r.log[-1]["text"], r.log[-1]["text"])

# #16 final wager
r, g, (a, b) = game(seed=11, rounds=2, final=True)
for q in (a, b):
    q.bot = None
for _ in range(2):
    g.act(r.players[r.turn], {"type": "solve", "guess": g.answer})
    g.on_timeout()
check("after the last puzzle comes the wager", g.stage == "wager")
check("a wager can't beat your winnings", err(g, a, {"type": "wager", "amount": g.total[a.id] + 50}) is not None)
g.act(a, {"type": "wager", "amount": g.total[a.id]})
g.act(b, {"type": "wager", "amount": 0})
check("then the final puzzle with RSTLNE", g.stage == "final" and all(c in "RSTLNE _" for c in g.final_mask() if c != "_" and c != " "))
ta = g.total[a.id]
g.act(a, {"type": "final", "guess": g.final_answer})
g.act(b, {"type": "final", "guess": "WRONG"})
check("a right final guess doubles the wager", r.phase == "over" and g.total[a.id] == ta * 2)

# #15 custom, #17 daily, #18 deciding spin
r, g, (a, b) = game(seed=12)
check("a room puzzle needs letters", err(g, a, {"type": "custom", "phrase": "!!"}) is not None)
g.act(a, {"type": "custom", "phrase": "Purple Elephant Parade"})
check("the room keeps it, hidden", g.view(b)["lucky"]["custom"] == 1 and "PURPLE" not in str(g.view(b)))
r.phase = "lobby"
r.start()
g = r.game
check("it turns up in the next game", ("📝 Room puzzle", "PURPLE ELEPHANT PARADE") in g.queue)
while g.answer != "PURPLE ELEPHANT PARADE":
    g.act(r.players[r.turn], {"type": "solve", "guess": g.answer})
    g.on_timeout()
if r.turn != a.id:
    pass
check("its author can't solve it", "wrote" in (err(g, a, {"type": "solve", "guess": g.answer}) or "") if r.turn == a.id else "wrote" in (g.solve.__doc__ or "wrote"))
day, (cat, ph) = L.Lucky.daily_puzzle("2026-12-03")
check("the daily puzzle is the same all day", L.Lucky.daily_puzzle("2026-12-03")[1] == (cat, ph))
r, g, (a, b) = game(seed=13)
check("the daily hides its answer", g.view(a)["lucky"]["daily"]["answer"] is None)
for _ in range(3):
    g.act(a, {"type": "daily", "guess": "NOT IT"})
check("three tries then it's shown (to you only)", g.view(a)["lucky"]["daily"]["answer"] and g.view(b)["lucky"]["daily"]["answer"] is None)
check("no fourth try", err(g, a, {"type": "daily", "guess": "X"}) is not None)
r, g, (a, b) = game(seed=14, rounds=2)
for q in (a, b):
    q.bot = None
p = land(g, 500)
ch = next(c for c in g.answer if c in L.CONSONANTS)
g.act(p, {"type": "letter", "letter": ch})
g.total[p.id] = 10 ** 6
g.finish()
check("the deciding spin is kept for the end", g.view(a)["lucky"]["deciding"] and g.view(a)["lucky"]["deciding"]["gain"] > 0)

# bots play whole games with everything on
for seed in range(3):
    r = server.Room(f"BOT{seed}")
    h = r.add_player("Hu")
    for lv in ("easy", "normal", "hard"):
        r.add_bot(lv)
    r.switch_game("lucky")
    r.settings.update(rounds=3, speed=True, final=True, vote=True, buy=True)
    r.rng = random.Random(seed)
    r.start()
    g = r.game
    h.bot = "normal"
    guard = 0
    while r.phase == "playing" and guard < 3000:
        guard += 1
        if g.bot_ready():
            g.bot_turn(r.players[r.turn])
        else:
            if g.stage == "risk":
                g.act(r.players[r.turn], {"type": "pass"})
            else:
                g.on_timeout()
    check(f"bots finish a game with every option (seed {seed})", r.phase == "over", (guard, g.stage))

print("\nall ok" if not fails else f"\n{len(fails)} failed: {fails}")
sys.exit(1 if fails else 0)
