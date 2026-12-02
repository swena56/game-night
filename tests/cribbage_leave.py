"""#580/#581 Cribbage: someone leaving a three-player game. Leaving on your pegging turn hands the turn on
(no ValueError); leaving during the discard keeps the dealer (or passes the deal to the next seat) and deals
again under two-player rules; the go/last card never goes to someone who left; the game runs to the end.

    python3 tests/cribbage_leave.py
"""
import os
import random
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, ROOT)
import server  # noqa: E402

fails = []


def check(name, ok, detail=""):
    print(f"{'ok  ' if ok else 'FAIL'} {name}{f'  ({detail})' if detail else ''}")
    if not ok:
        fails.append(name)


def three(seed=5):
    random.seed(seed)
    r = server.Room("TEST")
    ps = [r.add_player(n) for n in ("Ann", "Bo", "Cy")]
    r.switch_game("cribbage")
    r.start()
    return r, r.game, ps


def leave(r, p):
    r.leave(p)


def discard_all(g, skip=()):
    for o in g.players():
        if not o.g.discarded and o.id not in skip:
            g.discard(o, o.g.hand[:g.need()])


# 580: the player on turn leaves during pegging
r, g, ps = three()
discard_all(g)
check("pegging started", g.stage == "peg")
cur = r.turn
try:
    leave(r, r.players[cur])
    ok = True
except Exception as e:  # noqa: BLE001
    ok = False
    print("   ", type(e).__name__, e)
check("leaving on your pegging turn doesn't crash", ok)
check("turn passes on to someone who can play", r.turn in g.seats and r.phase == "playing", f"turn {r.turn}")
check("two seats left", len(g.seats) == 2)

# 580 extra: the last player to lay a card leaves, then a go is scored
r, g, ps = three(7)
discard_all(g)
cur = r.turn
g.play(r.players[cur], r.players[cur].g.peg_hand[0])
lp = g.last_player
try:
    leave(r, r.players[lp])
    for _ in range(40):  # play the deal out by timeouts
        if g.stage != "peg" or r.phase != "playing":
            break
        g.on_timeout()
    ok = True
except Exception as e:  # noqa: BLE001
    ok = False
    print("   ", type(e).__name__, e)
check("last player leaving mid-play: the play finishes", ok and g.stage != "peg")

# 581: a non-dealer leaves during the discard: same dealer, two-player deal
r, g, ps = three()
dealer = g.seats[g.dealer]
other = next(i for i in g.seats if i != dealer)
g.discard(r.players[dealer], r.players[dealer].g.hand[:1])
deal_no = g.deal_no
leave(r, r.players[other])
check("dealer is unchanged", g.seats[g.dealer] == dealer)
check("dealt again for two: six cards, two to throw", g.need() == 2 and all(len(o.g.hand) == 6 for o in g.players())
      and g.crib == [] and not any(o.g.discarded for o in g.players()))
check("deal number kept", g.deal_no == deal_no)

# 581: the dealer leaves during the discard: the next seat deals
r, g, ps = three()
i = g.dealer
dealer, after = g.seats[i], g.seats[(i + 1) % 3]
leave(r, r.players[dealer])
check("next seat takes the deal", g.seats[g.dealer] == after)
check("dealt again for two", all(len(o.g.hand) == 6 for o in g.players()))

# whole games with a leaver at random moments finish
done = 0
for seed in range(12):
    r, g, ps = three(seed)
    rng = random.Random(seed)
    when = rng.randrange(1, 30)
    try:
        for step in range(3000):
            if r.phase != "playing":
                break
            if step == when:
                leave(r, rng.choice([r.players[i] for i in g.seats]))
                continue
            if g.stage == "discard":
                discard_all(g)
            elif g.stage == "count":
                g.reveal_show()
            else:
                g.on_timeout()
        done += r.phase != "playing"
    except Exception as e:  # noqa: BLE001
        print("    seed", seed, type(e).__name__, e)
check("12 three-player games with a leaver all finish", done == 12, f"{done}/12")

print("\nall ok" if not fails else f"\n{len(fails)} failed: {fails}")
sys.exit(1 if fails else 0)
