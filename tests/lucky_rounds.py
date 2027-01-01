"""Lucky Letters, the Game Show's rounds: the running order, the Toss-Up and its buzzer, tickets, trips, the pot, the
Mystery and Speed Rounds, prizes, the Bonus Round, skipping, and what the events and the view may say.

    python3 tests/lucky_rounds.py
"""
import base64
import json
import os
import pickle
import random
import re
import sys
import time

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, ROOT)
import server  # noqa: E402
from games import lucky as L  # noqa: E402
from games import lucky_rounds as R  # noqa: E402
from games.base import GameError  # noqa: E402

fails = []


def check(name, ok, detail=""):
    print(f"{'ok  ' if ok else 'FAIL'} {name}{f'  ({detail})' if detail != '' else ''}")
    if not ok:
        fails.append(name)


def game(n=3, seed=1, **settings):
    r = server.Room(f"RND{seed}")
    ps = [r.add_player(nm) for nm in ("Ann", "Bo", "Cy", "Di", "Ed", "Flo")[:n]]
    r.switch_game("lucky")
    r.settings.update(settings)
    r.start()
    r.lucky_seen = set()
    L.RECENT.clear()
    r.game.start(ps, random.Random(seed))
    return r, r.game, ps


def err(g, p, **a):
    try:
        g.act(p, a)
    except GameError as e:
        return str(e)
    return None


def on(g):
    return g.room.players[g.room.turn]


def land(g, wedge):
    """The player on turn spins, and the wheel stops there."""
    p = on(g)
    g.act(p, {"type": "spin"})
    g.spin["wedge"] = g.wedges.index(wedge)
    g.on_timeout()
    return p


def one_round(kind, n=3, seed=1, **settings):
    """A show standing at the start of a round of this kind (stakes ×1), with every puzzle bonus out of the way."""
    r, g, ps = game(n, seed, lineup="mix", rounds=3, **settings)
    g.opener, g.round = None, 0
    g.kinds = [kind] * 3
    g.prizes = ["guitar" if kind == "prize" else None] * 3
    g.new_round()
    return r, g, ps


def right(g):
    return next(c for c in g.answer if c in L.CONSONANTS and c not in g.called)


def wrong(g):
    return next(c for c in reversed(L.FREQ) if c not in g.answer and c not in g.called)


def kinds_of(g):
    return [e["k"] for e in g.events]


# -- the running order
for rounds in (1, 2, 3, 5, 7):
    for seed in range(6):
        r, g, ps = game(seed=seed, rounds=rounds)
        ks = g.kinds
        ok = (len(ks) == len(g.queue) == rounds and g.opener and g.stage == "speed" and g.kind == "tossup"
              and (rounds == 1 or ks[-1] == "stakes") and (rounds < 3 or ks[0] == "classic") and all(a != b for a, b in zip(ks, ks[1:]))
              and g.rundown()["parts"] == ["tossup", *ks, "grand", "bonus"] and g.rundown()["at"] == 0
              and len({ph for _, ph in [g.opener, *g.queue]}) == rounds + 1
              and all((k == "prize") == bool(p) for k, p in zip(ks, g.prizes)))
        if not ok:
            fails.append(f"order {rounds}/{seed}")
print("ok   running orders of 1, 2, 3, 5 and 7 puzzles" if not fails else fails)
for night in R.NIGHTS:
    r, g, ps = game(lineup=night, rounds=3)
    check(f"a {night} night plays one kind, without a Toss-Up", g.kinds == [night] * 3 and not g.opener and g.stage == "spin")
r, g, ps = game(lineup="mix", rounds=7)
check("surprise me: no kind twice running", all(a != b for a, b in zip(g.kinds, g.kinds[1:])) and "tossup" not in g.kinds, g.kinds)
for kind, wheel in R.WHEELS.items():
    special = [isinstance(w, str) for w in wheel]
    beside = [i for i in range(len(wheel)) if special[i] and special[i - 1]]
    if len(wheel) != (16 if kind in ("speed", "bonus") else 24) or "vowel" in wheel or "peek" in wheel or beside or any(w not in L.WEDGE_LABEL for w in wheel if isinstance(w, str)):
        fails.append(f"wheel {kind} {beside}")
check("every show wheel: 24 wedges (16 where it is all cash), no vowel to spin for, no two special ones side by side", not [f for f in fails if f.startswith("wheel")])
check("two Bankrupts on every wheel that has them, and no Steal or Buzz anywhere", all(w.count("bust") == (0 if k in ("speed", "bonus") else 2) and not {"steal", "buzz"} & set(w) for k, w in {**R.WHEELS, "old": L.WEDGES}.items()))
r, g, ps = game(bust=False, lineup="stakes")
check("house rules reach the show's wheels", "bust" not in g.wedges and len(g.wedges) == 24, g.wedges)

# -- 🔔 the Toss-Up
r, g, ps = game(seed=3)
a, b, c = ps
hidden = g.answer
check("a Toss-Up opens the show: nobody's turn, a clock, an empty board", r.turn is None and r.deadline and "_" in g.masked() and not g.called)
g.on_timeout()
check("a letter turns over by itself", len(g.called) == 1 and kinds_of(g)[-1] == "reveal")
g.act(b, {"type": "buzz"})
check("the first buzzer has the floor", g.buzzer == b.id and "buzzed in first" in (err(g, a, type="buzz") or "") and "buzzed in first" in (err(g, a, type="solve", guess=hidden) or ""))
n = len(g.called)
check("…with 30 s to fill it in", 29 <= r.deadline - time.time() <= 30.1)
g.act(b, {"type": "solve", "guess": "NOPE"})
check("a wrong answer frees the buzzer and locks that player out", g.buzzer is None and b.id in g.locked and "had your guess" in err(g, b, type="buzz") and len(g.called) == n)
g.act(c, {"type": "buzz"})
g.on_timeout()
check("buzzing in and freezing costs your guess", c.id in g.locked and g.buzzer is None and g.stage == "speed")
g.act(a, {"type": "buzz"})
g.act(a, {"type": "solve", "guess": hidden.lower()})
check("a right one wins 1,000", g.stage == "solved" and g.total[a.id] == R.TOSS_PRIZE and g.last_answer["parts"] == [["🔔 Toss-Up", 1000]])
g.on_timeout()
check("…and the first spin of the next round", g.round == 1 and r.turn == a.id and g.stage == "spin" and g.streak["n"] == 0)
r, g, ps = game(seed=4)
for q in ps:
    g.act(q, {"type": "buzz"})
    g.act(q, {"type": "solve", "guess": f"NOT {q.name}"})
g.on_timeout()
check("everyone wrong: it ends there, and the show goes on", g.stage == "solved" and g.last_answer["by"] == "nobody" and not any(g.total.values()))
r, g, ps = game(seed=5)
for _ in range(40):
    if g.stage != "speed":
        break
    g.on_timeout()
check("nobody buzzes: one letter stays hidden to the end, then it's shown", g.stage == "solved" and g.last_answer["answer"] and g.answer == g.masked())
g.on_timeout()
check("…then round 1", g.round == 1 and g.stage == "spin")
r, g, ps = game(seed=6)
g.act(ps[0], {"type": "buzz"})
g.on_leave(ps[0])
check("the buzzer leaves: the board plays on", g.buzzer is None and g.stage == "speed" and ps[1] in g.guessers())

# -- 🎟️ tickets
r, g, ps = one_round("classic")
p = land(g, "free")
check("a Free Spin wedge gives a ticket, and a letter to call first", g.tickets == {p.id: 1} and g.stage == "letter" and r.turn == p.id and g.bank[p.id] == 0 and err(g, p, type="spin"))
ch = right(g)
g.act(p, {"type": "letter", "letter": ch})
paid = R.FREE_EACH * g.answer.count(ch)
check("a right letter pays, and then you spin again with the ticket in hand", g.tickets == {p.id: 1} and g.stage == "spin" and r.turn == p.id and g.bank[p.id] == paid)
land(g, "free")
check("a second ticket pays 500", g.tickets == {p.id: 1} and g.stage == "letter" and g.bank[p.id] == paid + R.FREE_AGAIN)
g.total = {q.id: 0 for q in ps}
g.act(p, {"type": "letter", "letter": wrong(g)})
check("a wrong letter on Free Spin uses the ticket, and you still spin again", not g.tickets and g.stage == "spin" and r.turn == p.id)
g.tickets = {p.id: 1}
land(g, "bust")
check("the ticket saves the turn, not the bank", r.turn == p.id and g.stage == "spin" and g.bank[p.id] == 0 and not g.tickets and kinds_of(g)[-1] == "saved")
g.total = {q.id: 0 for q in ps}
land(g, "bust")
check("…once", r.turn != p.id)
for why in ("miss", "skip", "wrong"):
    r, g, ps = one_round("classic")
    p = on(g)
    g.tickets = {p.id: 1}
    if why == "miss":
        land(g, 500)
        g.act(p, {"type": "letter", "letter": wrong(g)})
    elif why == "skip":
        land(g, "skip")
    else:
        g.act(p, {"type": "solve", "guess": "NOPE"})
    check(f"a ticket saves a {why}", r.turn == p.id and g.stage == "spin" and not g.tickets)
r, g, ps = one_round("classic")
p = on(g)
g.tickets = {p.id: 1}
r.settings["timer"] = 30
g.on_timeout()
check("…but not falling asleep", r.turn != p.id and g.tickets == {p.id: 1})

# -- 🏝️ trips, 🎁 prizes
r, g, ps = one_round("prize", buy=False)
p = land(g, "trip")
g.act(p, {"type": "letter", "letter": (ch := right(g))})
n = g.answer.count(ch)
check("a right letter on Trip: 500 each and the card", g.bank[p.id] == R.TRIP_EACH * n and g.trips[p.id] in R.TRIPS)
v = g.view(ps[0])["lucky"]
check("the view names the prize and the trip", v["prize"][:2] == ["guitar", "🎸"] and v["trips"][p.id][1] == R.TRIPS[g.trips[p.id]][1])
g.called = g.letters() - {right(g)}
bank = g.bank[p.id]
g.act(p, {"type": "solve", "guess": g.answer})
check("a solve pays the bank, the prize and the trip", g.last_answer["won"] == max(bank, 1000) + R.PRIZES["guitar"][2] + R.TRIPS[g.trips[p.id]][2] == sum(x[1] for x in g.last_answer["parts"]), g.last_answer["parts"])
check("…and both go on the shelf", g.stats[p.id]["prizes"][0] == "guitar" and g.stats[p.id]["prizes"][1].startswith("trip:"))
check("…with the badge", "lucky:holiday" in p.badges)
r, g, ps = one_round("prize")
p = land(g, "trip")
g.act(p, {"type": "letter", "letter": right(g)})
land(g, "bust")
check("a Bust loses the card", not g.trips and g.events[-1]["k"] in ("bust", "saved") and any(e.get("trip") for e in g.events))

# -- a wrong letter ends the turn, in last place too
r, g, ps = one_round("classic", buy=False)
p = on(g)
g.total = {q.id: 0 if q is p else 3000 for q in ps}
land(g, 700)
g.act(p, {"type": "letter", "letter": wrong(g)})
check("no second chance for the player in last place", g.events[-1]["k"] == "miss" and g.room.turn != p.id)

# -- what the host says has to be true: the numbers in his lines and in the wheel guide are the rules' own
host = open(os.path.join(ROOT, "static/games/luckyhost.js"), encoding="utf-8").read()
more = open(os.path.join(ROOT, "static/games/luckymore.js"), encoding="utf-8").read()
words = ["no", "one", "two", "three", "four"]
busts = {k: w.count("bust") for k, w in R.WHEELS.items()}
check("the host counts the Bankrupts on the High Stakes wheel", f"and {words[busts['stakes']]} Bankrupts" in host and "three Bankrupts" not in host, busts)
check("…and the letters of the Bonus Round", f"{words[R.BONUS_PICKS[0]].capitalize()} consonants and a vowel, please." in host and "Two consonants" not in host)
check("…and has no lines for what is gone", not re.search(r"^\s*(second|steal):", host, re.M))
check("the guide says what a Boost pays", f"Call right for 300 a letter, and {R.POT_BOOST} more" in more)

# -- 💰 the Jackpot Round
r, g, ps = one_round("jackpot", buy=False)
check("the pot opens", g.pot == R.POT_START)
p = land(g, "boost")
check("every spin feeds it", g.pot == R.POT_START + R.POT_STEP)
g.act(p, {"type": "letter", "letter": right(g)})
check("a Boost called right feeds it more", g.pot == R.POT_START + R.POT_STEP + R.POT_BOOST)
bank = g.bank[p.id]
g.called = g.letters() - {right(g)}
g.act(p, {"type": "solve", "guess": g.answer})
check("whoever solves takes the pot", g.total[p.id] == max(1000, bank) + R.POT_START + R.POT_STEP + R.POT_BOOST and "lucky:jackpot" not in p.badges, g.last_answer["parts"])

# -- ❓ the Mystery Round
seen = set()
for seed in range(12):
    r, g, ps = one_round("mystery", seed=seed)
    p = land(g, "mystery")
    g.bank[p.id] = 1300
    g.act(p, {"type": "letter", "letter": right(g)})
    assert g.view(p)["lucky"]["mystery"] == [2500, None, 750]
    g.act(p, {"type": "flip"})
    seen.add(g.bank[p.id])
    assert r.turn == p.id and g.stage == "spin"
check("opening it wins 2,500 or empties the round bank, and it's still your turn", seen == {3800, 0}, seen)
r, g, ps = one_round("mystery")
p = land(g, "mystery")
g.act(p, {"type": "letter", "letter": right(g)})
g.act(p, {"type": "take"})
check("the sure thing pays 750", g.bank[p.id] == 750)

# -- ⚡ the Speed Round
r, g, ps = one_round("speed")
p = land(g, 400)
check("one spin sets the rate for everyone, and the spinner goes first", g.rate == 400 and g.stage == "rapid" and r.turn == p.id and r.deadline)
check("no more spinning, nothing to buy", "No spinning" in err(g, p, type="spin") and "free" in err(g, p, type="buy"))
ch = right(g)
g.act(p, {"type": "letter", "letter": ch})
check("a right letter pays the rate, then it's solve or pass", g.bank[p.id] == 400 * g.answer.count(ch) and g.chance and "pass" in err(g, p, type="letter", letter=right(g)))
g.act(p, {"type": "pass"})
q = on(g)
check("passing hands over the turn", q.id != p.id and g.stage == "rapid" and not g.chance)
vowel = next(c for c in g.answer if c in L.VOWELS)
g.act(q, {"type": "letter", "letter": vowel})
check("a vowel is free and pays nothing", g.bank[q.id] == 0 and vowel in g.called and g.chance)
g.on_timeout()
check("the moment to solve runs out: next player, no fuss", on(g).id not in (p.id, q.id) and "ran out" not in r.log[-1]["text"])
g.act(on(g), {"type": "letter", "letter": wrong(g)})
check("a wrong letter moves the turn on at once", r.turn == p.id and g.stage == "rapid")
bank = g.bank[p.id]
g.act(p, {"type": "attempt", "on": True})
check("opening the answer panel gives time to type", g.attempt == p.id and r.deadline - time.time() > 9)
g.act(p, {"type": "solve", "guess": g.answer})
check("solving banks it (with no “no vowels bought” bonus: they're free)", g.stage == "solved" and not any("vowels" in x[0] for x in g.last_answer["parts"]) and g.total[p.id] >= max(1000, bank))

# -- 🔥 High Stakes
r, g, ps = game(rounds=3, seed=2)
g.opener = None
g.round = 2
g.new_round()
check("High Stakes: two Bankrupts, the money's in the wheel (not multiplied again)", g.kind == "stakes" and g.wedges.count("bust") == 2 and g.stake() == 1 and max(w for w in g.wedges if isinstance(w, int)) == 3500)
g.round = 1
g.new_round()
check("rising stakes reach the round before it", g.stake() == 1.5)

# -- 💡 attempts and clocks
r, g, ps = one_round("classic")
p = on(g)
r.settings["timer"] = 15
g.turn_clock()
left = r.deadline
g.act(p, {"type": "attempt"})
first = r.deadline
g.act(p, {"type": "attempt", "on": False})
g.act(p, {"type": "attempt"})
check("a running clock is stretched once a turn", first > left and r.deadline == first and kinds_of(g).count("attempt") == 1)
g.act(ps[(ps.index(p) + 1) % 3], {"type": "attempt"})
check("only the player on turn can attempt", g.attempt == p.id)
check("an empty answer is no answer", "Fill in" in err(g, p, type="solve", guess=" !? ") and r.turn == p.id)
g.act(p, {"type": "solve", "guess": "WRONG THING"})
check("a wrong answer ends the attempt", g.attempt is None and r.turn != p.id)

# -- ⏭ skipping and ⏩ hurrying
r, g, ps = one_round("classic")
ps[2].bot = "normal"
g.act(on(g), {"type": "solve", "guess": g.answer})
g.act(ps[0], {"type": "next"})
check("one tap doesn't skip for everyone", g.stage == "solved")
g.act(ps[1], {"type": "next"})
check("…every person's does (computer players don't count)", g.round == 2 and g.stage in ("spin", "wheel"))
check("nothing to skip in play", "nothing to skip" in err(g, ps[0], type="next"))
g.act(ps[0], {"type": "fast", "on": True})
check("hurry needs everyone too", not g.hurry())
g.act(ps[1], {"type": "fast", "on": True})
check("…and stays on for the next game in this room", g.hurry() and r.lucky_fast == {ps[0].id, ps[1].id})
g.act(ps[1], {"type": "fast", "on": False})
check("…until somebody turns it off", not g.hurry())

# -- ⏱ a computer player's run of letters goes quicker, and so does a puzzle everybody has locked in
def wait(g, *a, **k):
    random.seed(5)
    g.bot_wait(*a, **k)
    return g.room.bot_at - time.time()


def spin_secs(g, p):
    g.rng = random.Random(3)
    g.stage = "spin"
    g.do_spin(p, .5)
    secs, g.stage = g.spin["secs"], "spin"
    return secs


r, g, ps = one_round("classic")
bot = ps[2]
bot.bot = "normal"
g.begin(bot)
slow, turning = wait(g, 1.1, 1.6), spin_secs(g, bot)
g.stage, g.value = "letter", 500
g.ideas, g.called = {}, set()
while g.stage == "letter" and r.turn == bot.id and not g.run:   # its first right letter
    hit = next(c for c in g.answer if c in L.CONSONANTS and c not in g.called)
    was, L.bots.consonant = L.bots.consonant, lambda *a: hit
    g.bot_turn(bot)
    L.bots.consonant = was
check("after a right letter a computer player gets on with it", g.run == 1 and .6 * slow < wait(g, 1.1, 1.6) < .75 * slow, f"{slow:.2f} s, then {wait(g, 1.1, 1.6):.2f} s")
check("…and spins a shorter spin", abs(spin_secs(g, bot) - .8 * turning) < .02)
check("…but still takes its moment before it solves", abs(wait(g, 1.1, 1.6, drama=True) - slow) < .05)
check("…and never so fast that the letters can't turn over", wait(g, .8) >= .69)
g.begin(bot)
check("the next turn starts at the normal pace", g.run == 0 and abs(wait(g, 1.1, 1.6) - slow) < .05)
guess = g.answer
g.act(ps[0], {"type": "lock", "guess": guess})
check("one locked answer doesn't hurry the table", not g.all_in() and abs(wait(g, 1.1, 1.6) - slow) < .05)
r.bot_at = time.time() + 2
g.act(ps[1], {"type": "lock", "guess": guess})
left = r.bot_at - time.time()
check("once everybody's answer is in, the computer players hurry", g.all_in() and wait(g, 1.1, 1.6) < .35 * slow and g.view(ps[0])["lucky"]["locks"]["rush"])
check("…from that very moment", .4 < left < .7, f"{left:.2f} s left of 2")
g.begin(ps[0])
mine = spin_secs(g, ps[0])
check("a person's own spin is never cut short", abs(mine - turning) < .02)
g.stage = "spin"
g.act(ps[0], {"type": "solve", "guess": guess})
check("…and a solved puzzle is celebrated in full", g.stage == "solved" and not g.all_in() and g.reveal_secs() == L.REVEAL_SECS)


# -- 🌟 the Bonus Round
def to_bonus(seed=1, n=3, **settings):
    r, g, ps = game(n, seed, lineup="classic", rounds=2, final="none", **settings)
    for k in range(2):
        g.total[r.turn] += 400 * k   # (or the two solvers would tie)
        g.act(on(g), {"type": "solve", "guess": g.answer})
        g.on_timeout()
    return r, g, ps


r, g, ps = to_bonus()
top = max(ps, key=lambda q: g.total[q.id])
champ = r.players[g.bonus["p"]]
check("the winner goes on to the Bonus Round", champ is top and g.stage == "results" and r.phase == "playing" and g.view(ps[0])["lucky"]["bonus"]["p"] == champ.id)
before = dict(g.total)
g.on_timeout()
check("the bonus wheel: big cash only", g.stage == "bonus_spin" and r.turn == champ.id and min(g.wedges) >= 2500 and g.kind == "bonus")
other = next(q for q in ps if q is not champ)
check("nobody else can spin", err(g, other, type="spin") is not None)
g.act(champ, {"type": "spin", "power": 1})
g.on_timeout()
prize = g.bonus["prize"]
check("the prize is what it lands on; R S T L N E go up", prize == g.wedges[g.spin["wedge"]] and g.called == set("RSTLNE") and g.stage == "bonus_pick")
for bad in ("", "BC", "BCA", "BCDF", "BCAE", "BBCA", "RCDA", "BC!A", "BCDFA", "BCAO", None, 7):
    if err(g, champ, type="choose", letters=bad) is None:
        fails.append(f"choose {bad!r}")
check("three new consonants and a vowel, nothing else", g.stage == "bonus_pick" and not [f for f in fails if f.startswith("choose")])
g.act(champ, {"type": "choose", "letters": "zqxa"})
check("then thirty seconds", g.stage == "bonus" and set("ZQXA") <= g.called and 30 <= r.deadline - time.time() <= 32.1)
g.act(champ, {"type": "solve", "guess": "NOT THIS"})
check("a wrong try costs nothing", g.stage == "bonus" and g.bonus["tries"] == 1 and "tried that" in err(g, champ, type="solve", guess="not this"))
check("the others play along in private", err(g, other, type="along", guess=g.answer) is None and "is in" in err(g, other, type="along", guess=g.answer)
      and "doesn't fit" in err(g, next(q for q in ps if q not in (champ, other)), type="along", guess="A"))
for who in (champ, server.REPLAY_VIEWER):
    v = json.dumps(g.view(who)["lucky"], default=str)
    assert g.answer not in v and '"mine": null' in v
assert "Only the winner" in err(g, other, type="solve", guess=g.answer)
g.act(champ, {"type": "solve", "guess": g.answer})
check("solved: the prize on top, and the same winner", r.phase == "over" and r.winner == champ.id and g.total[champ.id] == before[champ.id] + prize and "lucky:bonus" in champ.badges)
check("playing along earns a badge and no points", g.total[other.id] == before[other.id] and "lucky:along" in other.badges and g.bonus["right"] == [other.id])
rep = g.view(ps[0])["lucky"]["report"]
check("the report has the whole show", [x["kind"] for x in rep["played"]] == ["classic", "classic", "bonus"] and rep["stats"][champ.id]["solves"] >= 1, rep["stats"])
r, g, ps = to_bonus(seed=2)
g.on_timeout()
g.on_timeout()
g.on_timeout()
g.on_timeout()
check("a sleepy winner's wheel spins and letters are chosen", g.stage == "bonus" and len(g.bonus["picks"]) == sum(R.BONUS_PICKS), g.bonus["picks"])
before = dict(g.total)
g.on_timeout()
check("out of time: no prize, still the winner", r.phase == "over" and r.winner == g.bonus["p"] and g.total == before)
r, g, ps = to_bonus(seed=2)
g.on_timeout()
other = next(q for q in ps if q.id != g.bonus["p"])
g.on_leave(other)
check("somebody else leaving doesn't stop it", r.phase == "playing" and g.stage == "bonus_spin")
g.on_leave(r.players[g.bonus["p"]])
check("the winner leaving does", r.phase == "over")
r, g, ps = to_bonus(seed=2)
r.players[g.bonus["p"]].bot = "hard"
for q in ps:
    if not q.bot:
        g.act(q, {"type": "next"})
check("a results pause can be skipped", g.stage == "bonus_spin")
for q in ps:
    if not q.bot:
        g.act(q, {"type": "next"})
check("…and so can a computer player's whole Bonus Round", r.phase == "over" and g.bonus["won"] is not None)
r, g, ps = game(2, rounds=2, lineup="classic", final="none")
g.total = {ps[0].id: 500, ps[1].id: 500}
g.round = 2
g.final_stage, g.stage = "next", "solved"
g.on_timeout()
check("a tie has no Bonus Round", r.phase == "over" and not r.winner)
r, g, ps = game(4, teams=True, lineup="classic", final="none")
g.total = dict(zip((q.id for q in ps), (900, 2000, 1500, 100)))
check("teams: the best of the winning team plays it", g.champion() is ps[2])

# -- 🎁 a Wild in the show is one more letter in the Bonus Round
for hit in (True, False):
    r, g, ps = game(3, lineup="classic", final="none", rounds=1)
    p = on(g)
    if hit:
        land(g, "wild")
    g.total = {q.id: 9000 if q is p else 0 for q in ps}
    g.end_show()
    g.open_bonus()
    g.do_spin(p)
    g.resolve_spin()
    need = g.view(p)["lucky"]["bonus"]["need"]
    check(f"Wild {'seen' if hit else 'not seen'}: {'one more letter' if hit else 'the usual four'}", tuple(need) == (3, 1, int(hit)) and (err(g, p, type="choose", letters="ZQXA") is None) is not hit)
    if hit:
        check("…of either kind, but never five consonants or three vowels", all(err(g, p, type="choose", letters=bad) for bad in ("ZQXJK", "ZQAOU", "ZQXAA")) and err(g, p, type="choose", letters="ZQXAO") is None and g.stage == "bonus")
# the letters tapped so far are kept: for a reload, and for when the clock runs out before Reveal
for wild, tapped, played in ((False, "", "DHCA"), (False, "ZU", "ZDHU"), (False, "ZQXO", "ZQXO"), (True, "ZUO", "ZDHUO"), (True, "ZQXJ", "ZQXJA"),
                             (True, "H", "HDCMA"), (True, "AIZ", "ZDHAI")):
    r, g, ps = game(3, lineup="classic", final="none", rounds=1)
    p = on(g)
    other = next(q for q in ps if q is not p)
    g.total = {q.id: 9000 if q is p else 0 for q in ps}
    if wild:
        g.wilds.add(p.id)
    g.end_show()
    g.open_bonus()
    g.do_spin(p)
    g.resolve_spin()
    bad = [x for x in ("ZZ", "RZ", "Z!", "ZQXJK", "AIO", "ZQXJA" if not wild else "ZQXJAO") if err(g, p, type="draft", letters=x) is None]
    check(f"draft {tapped or 'nothing'}: only letters that fit", not bad and err(g, other, type="draft", letters="Z") is not None, bad)
    check("…kept for its owner alone", err(g, p, type="draft", letters=tapped.lower()) is None and g.stage == "bonus_pick"
          and g.view(p)["lucky"]["bonus"]["draft"] == tapped and all(g.view(q)["lucky"]["bonus"]["draft"] == "" for q in (other, server.REPLAY_VIEWER)))
    g.on_timeout()
    check("…and played when time is up", sorted(g.bonus["picks"]) == sorted(played) and g.stage in ("bonus", "over") or r.phase == "over", (g.bonus["picks"], played))
    check("…then it's closed", err(g, p, type="draft", letters="Z") is not None)
r, g, ps = game(3, lineup="classic")
check("nobody starts with a Wild", g.view(ps[0])["lucky"]["wilds"] == [])
for who in ("easy", None):   # a computer player, and somebody who fell asleep
    r, g, ps = game(3, lineup="classic", final="none", rounds=1)
    p = on(g)
    land(g, "wild")
    p.bot = who
    g.total = {q.id: 9000 if q is p else 0 for q in ps}
    g.end_show()
    g.open_bonus()
    g.do_spin(p)
    g.resolve_spin()
    g.bot_turn(p) if who else g.on_timeout()
    check(f"{who or 'the clock'} picks five letters after a Wild", len(g.bonus["picks"]) == 5, g.bonus["picks"])

# -- a room saved while Steal and Buzz were on the wheel
r, g, ps = game(3, lineup="classic")
g.wedges[3], g.wedges[5], g.stage = "steal", "buzz", "buzz"
r.settings.update(buzz=True, clock=15)
back = pickle.loads(pickle.dumps(r))
check("an old room plays on without them, with 30 s to guess", back.game.stage == "spin" and not {"steal", "buzz"} & set(back.game.wedges) and back.settings["clock"] == 30 and "buzz" not in back.settings)
check("…and a chosen clock stays", pickle.loads(pickle.dumps(back)).settings["clock"] == 30)

# -- what the events and the view may say: the answer never leaks, in any stage, to anyone
random.seed(8)
leaks, kinds, stages, last = [], set(), set(), {}
for seed in range(24):
    r = server.Room(f"EV{seed}")
    ps = [r.add_player(n) for n in ("Ann", "Bo", "Cy")]
    r.switch_game("lucky")
    r.settings.update(rounds=(1, 3, 5)[seed % 3], lineup=("show", "mix")[seed % 2], final=(False, True, "none")[seed % 3], vote=seed % 4 == 3)
    r.start()
    g = r.game
    for q, lv in zip(ps, (None if seed % 4 == 3 or seed % 6 == 1 else "easy", "normal", "hard")):   # (None: a person who does nothing)
        q.bot = lv
    ids = 0
    for step in range(1500):
        if r.phase != "playing":
            break
        g.bot_tick() if g.bot_ready() else g.on_timeout()
        new = [e for e in g.events if e["id"] > ids]
        kinds |= {e["k"] for e in new}
        stages.add(g.stage)
        if len(new) > 12 or [e["id"] for e in g.events] != sorted(e["id"] for e in g.events):
            leaks.append(("ids", seed, step))
        ids = g.ev_seq
        if r.phase == "playing" and g.answer and g.stage not in ("solved", "results", "wager"):
            for who in (*ps, server.REPLAY_VIEWER):
                v = r.view(who)["lucky"]
                mine = [v["locks"]["mine"], (v["grand"] or {}).get("mine"), (v["bonus"] or {}).get("mine")]
                text = json.dumps({**v, "locks": None, "grand": None, "bonus": None}, default=str, ensure_ascii=False)
                if g.answer in text and "_" in g.masked():
                    leaks.append((g.stage, seed, step))
    if r.phase != "over":
        fails.append(f"show {seed} never ended at {g.stage}")
    pickle.loads(pickle.dumps(r))
check("24 shows by computer players end, and no view gives the answer away", not leaks, leaks[:4])
want = {"show", "round", "reveal", "buzz", "spin", "land", "letter", "miss", "vowel", "bust", "skip", "ticket", "saved", "wrong", "solve", "lock",
        "attempt", "mystery", "grand", "results", "bonus", "over", "hot", "pick", "final", "vote"}
check("every kind of event turned up", want <= kinds, sorted(want - kinds))
check("…and every stage", {"vote", "speed", "spin", "wheel", "letter", "vowel", "mystery", "rapid", "solved", "wager", "final", "grand", "results", "bonus_spin", "bonus_pick", "bonus"} <= stages, sorted(stages))

# -- 📝 a pack of your own
r, g, (a, b, c) = game(3, seed=60)
r.phase = "lobby"
text = "# Family\nGrandma's red car\nThe great camping disaster\nPets:\nMittens the cat\nWho let the dog out?\n\nHamster wheel\nhamster wheel"
r.change_settings(a, {"lucky_pack": text})
pack = r.lucky_pack
check("a list becomes a pack: categories, punctuation, no repeats", r.settings["pack"] == "custom" and pack["by"] == a.id and pack["puzzles"] == [
    ("Family", "GRANDMA'S RED CAR"), ("Family", "THE GREAT CAMPING DISASTER"), ("Pets", "MITTENS THE CAT"), ("Pets", "WHO LET THE DOG OUT?"), ("Pets", "HAMSTER WHEEL")], pack["puzzles"])
note = r.view(b)["luckyPack"]
check("the lobby hears about it, not what's in it", note == {"n": 5, "who": "Ann", "by": a.id, "cats": ["Family", "Pets"]} and "MITTENS" not in json.dumps(r.view(b), default=str))
r.start()
g = r.game
check("its puzzles are played first, and scores stay off the world board", {ph for _, ph in [g.opener, *g.queue]} <= {ph for _, ph in pack["puzzles"]} and r.round_record["kind"] == "wins")
g.on_timeout()
check("whoever typed it in can't solve", "wrote" in err(g, a, type="buzz") and err(g, b, type="buzz") is None)
r.phase = "lobby"
code = L.PACK_CODE + base64.urlsafe_b64encode(text[::-1].encode()).decode().rstrip("=")
r.change_settings(a, {"lucky_pack": code})
check("a pack code hides the answers, so whoever pastes it may play", r.lucky_pack["by"] is None and r.lucky_pack["puzzles"] == pack["puzzles"] and "MITTENS" not in code)
for bad in ("one", "LL1-@@@", "LL1-AAAA", "# x\nA\nB", "\n".join(["SUPERCALIFRAGILISTIC"] * 6), "x" * 9000, 5, ["a"]):
    try:
        r.change_settings(a, {"lucky_pack": bad})
        fails.append(f"pack {str(bad)[:12]!r} accepted")
    except GameError:
        pass
r.change_settings(a, {"lucky_pack": ""})
check("bad packs are refused; an empty one puts the library back", not [f for f in fails if f.startswith("pack")] and r.lucky_pack is None and r.settings["pack"] == "all")
r.start()
check("a show keeps best scores", r.round_record["kind"] == "points" and "Pace" not in r.round_record["label"])

# -- 📅 today's show: the same for everyone
orders = []
for k in range(2):
    r, g, ps = game(3, seed=k + 40, daily=True)
    first = [g.wrng.randrange(16) for _ in range(5)]
    orders.append(([g.opener, *g.queue], g.kinds, g.prizes, first))
check("today's show is the same in every room", orders[0] == orders[1], orders[0][1])
r, g, ps = game(3, seed=50)
check("…and another show isn't", [g.opener, *g.queue] != orders[0][0])

print("\nall ok" if not fails else f"\n{len(fails)} failed: {fails}")
sys.exit(1 if fails else 0)
