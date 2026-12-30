"""The aids of the card games that have screens of their own: right, private, and changing nothing.

    python3 tests/card_aids.py
"""
import json
import os
import random
import subprocess
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, ROOT)
sys.path.insert(0, os.path.join(ROOT, "tests"))
import server  # noqa: E402
import testkit  # noqa: E402
testkit.seasoned_players()
from games.base import GameError  # noqa: E402

fails = []


def check(name, ok, got=""):
    print("ok  " if ok else "FAIL", name, "" if ok else f"-> {got}")
    if not ok:
        fails.append(name)


def table(game, n=2, **settings):
    room = server.Room("TEST")
    ps = [room.add_player(nm) for nm in ("Ann", "Bo", "Cy", "Di")[:n]]
    room.switch_game(game)
    room.settings.update({"assist": "on", **settings})
    room.start()
    return room, room.game, ps


def refused(f):
    try:
        f()
    except GameError as e:
        return str(e)
    return None


def node(path, body, data):
    r = subprocess.run(["node", "-e", f"const M = require({json.dumps(os.path.join(ROOT, path))}), D = JSON.parse(require('fs').readFileSync(0, 'utf8'));" + body],
                       input=json.dumps(data), capture_output=True, text=True)
    if r.returncode:
        print(r.stderr[-800:])
        return None
    return json.loads(r.stdout)


# ---------- Lantern Market
room, g, (ann, bo, cy) = table("lantern", 3)
bid = lambda *b: g.report({p.id: x for p, x in zip((ann, bo, cy), b)}, next((p.id for p, x in zip((ann, bo, cy), b) if x == max([y for y in b if b.count(y) == 1], default=None)), None))
g.choices = {p.id: (1, False) for p in (ann, bo, cy)}
say = {r[0]: r[2] for r in bid(9, 9, 4)}
check("lantern: matched bids name each other and the winner stands alone", "cancelled by Bo" in say[ann.id] and "above the winning 4" in say[ann.id] and "only bid nobody matched" in say[cy.id], say)
say = {r[0]: r[2] for r in bid(8, 5, 3)}
check("lantern: a win is measured to the next bid, a loss to the winner", "3 above" in say[ann.id] and "3 short of the winning 8" in say[bo.id] and "5 short" in say[cy.id], say)
say = {r[0]: r[2] for r in bid(6, 6, 6)}
check("lantern: everyone matched", all("cancelled" in x for x in say.values()), say)
room, g, (ann, bo, cy) = table("lantern", 3, timer=0)
g.act(ann, {"type": "bid", "bid": 7})
check("lantern: no report while bids are secret", "report" not in json.dumps(g.view(bo)))

# ---------- Hold'em
from games import holdem as H  # noqa: E402
room, g, (ann, bo) = table("holdem", 2)
state = random.getstate()
q = g.peek(ann, {"what": "practice"})
random.setstate(state)
hands = [list(p.g.hand) if hasattr(p.g, "hand") else None for p in (ann, bo)]
a = g.peek(ann, {"what": "practice", "seed": q["seed"], "choice": "call"})
check("holdem: the answer is about the hand that was asked", all(a[k] == q[k] for k in ("cards", "board", "pot", "call", "range")), (q, a))
check("holdem: the question doesn't give the answer away", not {"best", "equity", "right", "why"} & set(q), q)
check("holdem: practice leaves the live hands alone", hands == [list(p.g.hand) if hasattr(p.g, "hand") else None for p in (ann, bo)])
check("holdem: nonsense is refused", all(refused(lambda b=b: g.peek(ann, {"what": "practice", **b})) for b in ({"seed": 1, "choice": "jump"}, {"seed": True, "choice": "call"}, {"seed": -1, "choice": "call"})) and refused(lambda: g.peek(ann, {"what": "cards"})))
bad = []
for seed in range(60):
    c = H.practice(seed, "call")
    price = c["call"] / (c["pot"] + c["call"]) * 100
    if abs(price - c["price"]) > 1 or (c["best"] == "fold") != (c["equity"] < c["price"]) and abs(c["equity"] - c["price"]) > 1 or len(set(c["cards"] + c["board"])) != len(c["cards"] + c["board"]):
        bad.append(c)
check("holdem: fold, call and raise follow the price and the odds", not bad, bad[:1])
check("holdem: a full house on the river is well ahead, seven high is not",
      H.range_equity(["AS", "AH"], ["AD", "KC", "KD", "2S", "7H"], H.range_hands(1, {"AS", "AH", "AD", "KC", "KD", "2S", "7H"}), 1, random.Random(1)) > 0.95
      > 0.3 > H.range_equity(["7S", "2H"], ["AD", "KC", "QD", "9S", "4H"], H.range_hands(1, {"7S", "2H", "AD", "KC", "QD", "9S", "4H"}), 1, random.Random(1)))

# ---------- Rummy
from games import rummy as R  # noqa: E402
room, g, ps = table("rummy", 2)
i = 0
g.down = [False, False]
g.melds = [{"kind": "run", "cards": ["5H", "6H", "7H", "8H"], "by": 1, "owner": 1}, {"kind": "set", "cards": ["9S", "9D", "9C"], "by": 1, "owner": 1}]
g.hands[0] = ["TH", "9H", "2C", "KD"]
check("rummy: nothing to lay off before your contract is down", g.layoffs(0) == [])
g.down[0] = True
lay = g.layoffs(0)
run = next((x for x in lay if x["meld"] == 0), None)
check("rummy: the 9 then the 10 go on the run, in that order", run and [c for s in run["steps"] for c in s] == ["9H", "TH"], lay)
check("rummy: the 9 also fits the nines", any(x["meld"] == 1 and x["steps"] == [["9H"]] for x in lay), lay)
bad = 0
rng = random.Random(3)
full = [r + s for r in "23456789TJQKA" for s in "SHDC"]
for _ in range(300):
    g.hands[0] = rng.sample(full, 9)
    for x in g.layoffs(0):
        cards, m = list(g.melds[x["meld"]]["cards"]), g.melds[x["meld"]]
        for step in x["steps"]:
            if not R.valid(m["kind"], cards + step) or any(c not in g.hands[0] for c in step):
                bad += 1
            cards = R.run_order(cards + step) if m["kind"] == "run" else cards + step
check("rummy: every step it names is one the rules take", bad == 0, bad)
room.settings["assist"] = "off"
check("rummy: the planner is off with hints off", not next(iter(v for v in g.view(room.players[g.seats[0]]).values() if isinstance(v, dict) and "layoffs" in v))["layoffs"])

# ---------- FreeCell
from games.freecell import safe_home  # noqa: E402
room, g, ps = table("freecell", 1)
b = g.boards[ps[0].id]
b["f"] = {"S": 2, "H": 2, "D": 1, "C": 2}
b["c"], b["t"] = ["3H", None, None, None], [["KS", "3S"], ["9D"], [], [], [], [], [], []]
n = g.safe_note(b, ps[0].id)
check("freecell: a card whose lower opposites are home is safe", any(x["card"] == "3H" and "black 2s are home" in x["why"] for x in n["safe"]), n)
check("freecell: one that waits names what it waits for", n["wait"] == [{"card": "3S", "for": ["2D"]}], n)
check("freecell: the note agrees with the rule that moves cards home", all(safe_home(x["card"], b["f"]) for x in n["safe"]) and not any(safe_home(x["card"], b["f"]) for x in n["wait"]))
view = g.view(ps[0])["freecell"]
g.act(ps[0], {"type": "undo"}) if view.get("canUndo") else None
check("freecell: nothing is said to have flown after an undo", g.safe_note(b, ps[0].id)["flew"] == [])

# ---------- Last Card
room, g, ps = table("lastcard", 3, jumpin=True)
me = next(p for p in ps if p.id != room.turn)
g.penalty = 0
g.discard.append("5H")
g.suit = "H"
for hand, want in ((["5D", "2C"], "You can jump in"), (["5C", "2C"], "wrong colour"), (["9H", "2C"], "only counts on your turn"), (["2C", "3C"], "only 5♦ jumps in")):
    me.g.hand = hand
    note = g.jump_note(me)
    check(f"lastcard: {want!r}", want in note, note)
    said_ok = "You can" in note
    snap_hand, snap_pile, turn = list(me.g.hand), list(g.discard), room.turn
    took = refused(lambda: g.jump_in(me, hand[0])) is None
    check("lastcard: and the rules agree", took == said_ok, (hand, took))
    me.g.hand, g.discard, room.turn = snap_hand, snap_pile, turn
    if took:
        g.suit, g.penalty = "H", 0
cur = room.players[room.turn]
cur.g.hand = ["5D", "2C"]
check("lastcard: on your own turn there is nothing to jump into", "your turn" in g.jump_note(cur))
g.s["jumpin"] = room.settings["jumpin"] = False
check("lastcard: no line with the rule off", g.jump_note(me) is None)

# ---------- Speed: both sides' stocks from one view
room, g, (ann, bo) = table("speed", 2)
va, vb = g.view(ann)["speed"], g.view(bo)["speed"]
check("speed: both screens get the same stocks out of the same full stock", va["stock"] == vb["stock"] and va["stockFull"] == vb["stockFull"] >= max(va["stock"]), (va["stock"], vb["stock"]))

# ---------- the swap notes of President and Écarté
got = node("static/games/president.js", "console.log(JSON.stringify([M.note(['3S','4S'], ['3S','4S','5S','5H','KS']), M.note(['5S','4S'], ['3S','4S','5S','5H','2S'])]));", 0)
check("president: the note counts what is left, and warns of a broken pair", got and "Leaves you 3: 1 king; 1 set; 2 plays" in got[0]["text"] and "breaks your 5s" in got[1]["text"], got)
from games.president import President  # noqa: E402
rng = random.Random(9)
cases = [rng.sample(full, 13) for _ in range(40)]
got = node("static/games/president.js", "console.log(JSON.stringify(D.map((h) => M.shape(h).text)));", cases)
stub = object.__new__(President)
check("president: the page and the server describe a hand the same way", got == [stub.shape(h) for h in cases], next(((x, stub.shape(h)) for x, h in zip(got or [], cases) if x != stub.shape(h)), got))
got = node("static/games/ecarte.js", "console.log(JSON.stringify([M.note(['7S','8D'], ['7S','8D','KH','QH','9C'], 'H', 'JH'), M.note(['KH'], ['7S','8D','KH','QH','9C'], 'H', 'JH')]));", 0)
check("ecarte: kept trumps, unseen trumps, and a thrown trump", got and "Keeps 2 trumps (K♥ Q♥) and 9♣; 5 trumps you can't see" in got[0]["text"] and "throwing a trump" in got[1]["text"], got)

print(f"\n{len(fails)} failed: {fails}" if fails else "\nall passed")
sys.exit(1 if fails else 0)
