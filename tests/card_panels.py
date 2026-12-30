"""The folding side panels of the card games (CardGame.panels / set_review): what they say, and who gets to read it.

Privacy: bots play each game while everything a viewer can't see (the other hands and the face-down cards) is shuffled
about under them; no line of their panels may change. Then each game's panel is checked against the rules it explains.

    python3 tests/card_panels.py
"""
import os
import random
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, ROOT)
sys.path.insert(0, os.path.join(ROOT, "tests"))
import server  # noqa: E402
import testkit  # noqa: E402
testkit.seasoned_players()

fails = []


def check(name, ok, got=""):
    print("ok  " if ok else "FAIL", name, "" if ok else f"-> {got}")
    if not ok:
        fails.append(name)


def table(game, n, seed=1, bots=True, **settings):
    random.seed(seed)
    room = server.Room("TEST")
    ps = [room.add_player(f"P{k}") for k in range(n)]
    room.switch_game(game)
    room.settings.update(settings)
    room.settings.setdefault("assist", "on")
    room.settings["assist"] = settings.get("assist", "on")      # advice panels are off by default with several people
    room.start()
    ps = [room.players[x] for x in room.game.seats]             # in seat order, and named by seat
    for k, p in enumerate(ps):
        p.name = f"P{k}"
    if bots:
        for p in ps:
            p.bot = "normal"
    return room, room.game, ps


def step(room):
    room.bot_at = 0
    with room.cond:
        if room.game.bot_ready():
            room.game.bot_tick()
        elif room.deadline:
            room.game.on_timeout()
        else:
            return False
    return room.phase == "playing"


def panels(g, i):
    """Seat i's panels, as {title: lines}, straight from the view that is sent to them."""
    p = g.room.players[g.seats[i]]
    v = next(v for v in g.view(p).values() if isinstance(v, dict) and "seats" in v)
    return {x["title"]: x["lines"] for x in v.get("panels", [])}


def panel(g, i, word):
    return next((x for t, x in panels(g, i).items() if word in t), [])


# ---------- 1. nobody's panel depends on a card they can't see
GAMES = {"whist": (4, {}), "germanwhist": (2, {}), "kowhist": (4, {}), "fantan": (4, {}), "palace": (3, {}), "ratscrew": (3, {}),
         "president": (4, {}), "cheat": (4, {}), "sixtysix": (2, {}), "pitch": (4, {}), "fivehundred": (4, {}),
         "canasta": (4, {}), "mao": (3, {}), "pinochle": (4, {}), "euchre": (4, {}), "bezique": (2, {}),
         "bridge": (4, {}), "truc": (2, {}), "skat": (3, {})}


def hidden(game, g, i):
    """The places (list, index) that hold a card seat i can't see."""
    piles = []
    piles = list(g.piles) if game == "ratscrew" else [h for k, h in enumerate(g.hands) if k != i]
    for name in ("stock", "kitty", "skat"):
        if name != "stock" and i in (getattr(g, "declarer", None), getattr(g, "bidder", None)):
            continue           # whoever picked it up has seen it
        if isinstance(getattr(g, name, None), list):
            piles.append(getattr(g, name))
    if game == "palace":
        piles += g.down
    return [(x, k) for x in piles for k in range(len(x)) if isinstance(x[k], str)]


for game, (n, opts) in GAMES.items():
    leaks, looks, seen = [], 0, set()
    for seed in range(1, 9):        # a match can end with its first hand, before there is anything to look at: then play another
        if seed > 2 and seen:
            break
        room, g, ps = table(game, n, seed, **opts)
        for turn in range(500):
            if room.phase != "playing" or room.game is not g:
                break
            if turn % 6 == 0:
                for i in range(n):
                    before = panels(g, i)
                    seen |= set(before)
                    spots = hidden(game, g, i)
                    was = [x[k] for x, k in spots]
                    mixed = was[:]
                    random.shuffle(mixed)
                    for (x, k), c in zip(spots, mixed):
                        x[k] = c
                    after = panels(g, i)
                    for (x, k), c in zip(spots, was):
                        x[k] = c
                    looks += 1
                    if after != before:
                        leaks.append(next((t, before.get(t), after.get(t)) for t in {**before, **after} if before.get(t) != after.get(t)))
            if not step(room):
                break
    check(f"{game}: panels rest only on what the seat can see ({looks} looks, {len(seen)} panels)", not leaks and seen, leaks[:1] or "no panel ever shown")

# ---------- 2. each panel says what its rules say
room, g, ps = table("whist", 4)
while g.stage == "play" and room.phase == "playing" and len(g.trick_log) < 13:
    step(room)
lines = " ".join(next((x for i in [0] for t, x in panels(g, i).items()), []))
check("whist: a review of the hand follows its last trick", "13" in lines and len(g.trick_log) == 13, lines)

room, g, ps = table("germanwhist", 2, bots=False)
for _ in range(6):
    i = g.seats.index(room.turn)
    g.play(i, g.legal(i)[0])
    j = g.seats.index(room.turn)
    g.play(j, g.legal(j)[0])
    while room.turn is None:
        g.on_timeout()
from games.cardbase import pretty  # noqa: E402
rows = [panel(g, k, "Stock picks") for k in (0, 1)]
check("germanwhist: every trick for the stock is in both histories", len(g.picks) == 6 and all(len(r) >= 6 for r in rows), rows)
check("germanwhist: the two histories differ only by the hidden card its drawer saw", rows[0] != rows[1], rows)

found = wrong = 0
for seed in range(60):          # careless play, so that somebody goes out who needn't have
    room, g, ps = table("kowhist", 4, seed, bots=False)
    while room.phase == "playing" and not any(g.knocked):
        if room.turn:
            i = g.seats.index(room.turn)
            if g.stage == "play":
                g.play(i, random.choice(g.legal(i)))
            else:
                ps[i].bot = "normal"
                step(room)
                ps[i].bot = None
        else:
            g.on_timeout()
    log = g.trick_log
    for k in [k for k in range(4) if g.knocked[k]]:
        text = next(x for x in g.review["lines"] if x.startswith(f"P{k}:"))
        mine = [next(c for s, c in h["cards"] if s == k) for h in log]
        if "instead of" in text:     # play the claim out: that card in that trick, the others the same
            t = int(text.split("on trick ")[1].split(",")[0]) - 1
            c = next(c for c in mine[t:] if pretty(c) == text.split(", ")[1].split(" instead")[0])
            cards = log[t]["cards"]
            led = g.suit_of(cards[0][1])
            legal = g.suit_of(c) == led or not any(g.suit_of(x) == led for x in mine[t:])
            found += 1
            wrong += not (legal and g.best_of([(s, c if s == k else x) for s, x in cards])[0] == k)
check(f"kowhist: the card it names could have been played and would have won ({found} named)", found >= 5 and not wrong, (found, wrong))

room, g, ps = table("fantan", 3, bots=False)
from games import fantan  # noqa: E402
g.lo, g.hi = {"S": fantan.IDX["7"]}, {"S": fantan.IDX["7"]}
g.hands[0] = ["8S", "TS", "6S"]
r = {x["way"]: x for x in g.roads(0) if x["suit"] == "S"}
check("fantan: the road up needs the 9 from someone else", r["up to"]["mine"] == 2 and r["up to"]["need"] == 1, r)
check("fantan: the road down has nothing in the way", r["down to"]["need"] == 0, r)
check("fantan: it says it is a guess", "guess" in " ".join(panel(g, 0, "roads")).lower())
g.hi["S"] = fantan.IDX["9"]
g.hands[0] = ["TS", "6S"]
check("fantan: it moves on after each play", next(x for x in g.roads(0) if x["way"] == "up to")["need"] == 0)
room.settings["assist"] = "off"
check("fantan: a table without hints has no estimate", not panel(g, 0, "roads"), panels(g, 0))

from games import ratscrew  # noqa: E402
room, g, ps = table("ratscrew", 3, bots=False)
g.stage = "window"
g.last_flip = 0
g.pile = ["5S", "5H"]
kind = g.slappable()
check("ratscrew: a pair is named with its cards", kind and "5♠" in g.why(kind) and "5♥" in g.why(kind), g.why(kind))
g.pile = ["5S", "9H"]
check("ratscrew: a bad slap says what was missing", "no pair" in g.why(None), g.why(None))
g.pile = ["9H"]
check("ratscrew: an early slap says so", "two cards" in g.why(None), g.why(None))
g.pile = ["5S", "9H"]
g.slap(1)
check("ratscrew: the review lists it, burn and all", "P1" in panel(g, 0, "Slap review")[0] and "Burns" in panel(g, 0, "Slap review")[0], panels(g, 0))

room, g, ps = table("ranter", 3, bots=False)
g.card, g.dealt, g.moves = ["5S", "KD", "9C"], ["5S", "KD", "9C"], []
g.moves = [(0, 1, "5S", None)]
check("ranter: a king's block is told", "king stopped P0" in g.story(0), g.story(0))
g.card, g.moves = ["9C", "5S", "KD"], [(0, 1, "5S", "9C")]
check("ranter: a swap is told in seat order", "P0 passed it to P1" in g.story(1), g.story(1))
check("ranter: nothing about it before the showdown", not any("Lowest" in " ".join(x) for x in panels(g, 2).values()))

room, g, ps = table("president", 4, 3)
while room.phase == "playing" and g.stage != "swap":
    step(room)
if g.stage == "swap":
    top, low, k = g.swaps[0]
    given = g.got.get(top, [])
    text = {i: " ".join(panel(g, i, "exchange")) for i in range(4)}
    for a, b, _ in g.swaps:
        cards = [pretty(c) for c in g.got.get(a, [])]
        check(f"president: the {len(cards)} given to P{a} are named to that pair", cards and all(c in text[a] and c in text[b] for c in cards), text)
        others = [m for m in range(4) if m not in (a, b)]
        check("president: and to neither of the others", not any(c in text[m] for c in cards for m in others), text)
else:
    check("president: reached an exchange", False)

room, g, ps = table("palace", 3, bots=False)
check("palace: the planner has all thirteen ranks to go on", all(r in g.unseen(0) for r in "23456789TJQKA"), g.unseen(0))
n0 = sum(g.unseen(0).values())
c = g.hands[1][0]
g.pile.append(g.hands[1].pop(0))
check("palace: a card played face up is no longer unseen", sum(g.unseen(0).values()) == n0 - 1, (n0, g.unseen(0)))

room, g, ps = table("cheat", 4, 2)
for _ in range(400):
    if room.phase != "playing" or panel(g, 0, "Calls"):
        break
    step(room)
check("cheat: a challenge is written up from the claim and what was turned over", bool(panel(g, 0, "Calls")), panels(g, 0))

room, g, ps = table("sixtysix", 2, bots=False)
g.points = [40, 10]
i = g.seats.index(room.turn)
text = " ".join(panel(g, i, "Close"))
check("sixtysix: the tracker counts to 66 from the public points", "66" in text, text)

room, g, ps = table("fivehundred", 4, bots=False)
i = g.seats.index(room.turn)
check("fivehundred: a bidder sees what their cheapest bid would make or lose", any("Your cheapest" in x and "miss it" in x for x in panel(g, i, "stake")), panels(g, i))
g.bidder, g.contract, g.stage, g.trump = 0, "7S", "play", "S"
g.score[g.side(0)] = 100
g.tricks = [5, 0, 1, 0]
text = " ".join(panel(g, 1, "stake"))
check("fivehundred: a contract's tricks, swing and what is left to win", "7 of 10 tricks" in text and "100 → 240" in text and "100 → -40" in text and "1 more needed" in text, text)

from games.canasta import wildc  # noqa: E402
room, g, ps = table("canasta", 4, bots=False)
s = g.side(0)
g.melds[s] = {"K": ["KS", "KH", "KD", "KC", "KS", "KH", "KD"], "9": ["9S", "9H", "9D", "9C", "9S", "9H", "2D"], "5": ["5S", "5H", "2C"]}
text = panel(g, 0, "Canastas")[0]
check("canasta: natural, mixed and building are told apart", "1 natural" in text and "+500" in text and "1 mixed" in text and "+300" in text and "3 of 7" in text, text)

room, g, ps = table("mao", 3, bots=False)
check("mao: no penalty, no panel", not panel(g, 0, "penalties"))
for _ in range(300):
    if room.phase != "playing" or any(panel(g, i, "penalties") for i in range(3)):
        break
    for p in ps:
        p.bot = "easy"
    step(room)
got = [i for i in range(3) if panel(g, i, "penalties")]
check("mao: a penalty shows to the one who got it", bool(got), g.pens)
if got:
    others = [i for i in range(3) if i not in got]
    check("mao: and to nobody else", all(not panel(g, i, "penalties") for i in others) and others, got)

room, g, ps = table("pinochle", 4, bots=False)
i = g.seats.index(room.turn)
check("pinochle: the helper totals each trump suit before the bid", len(panel(g, i, "Meld")) >= 4, panels(g, i))

room, g, ps = table("spoons", 3, mode="practice")
for _ in range(4000):
    if not step(room):
        break
check("spoons: practice ends by itself with no letters and nobody out", room.phase == "over" and not any(g.letters) and not any(p.eliminated for p in ps), (room.phase, g.letters))
check("spoons: practice names no winner", room.winner is None, room.winner)

# euchre: the bowers, going alone, the current trick
room, g, ps = table("euchre", 4, bots=False)
g.up = "9S"
check("euchre: the turned card's bowers are named before it is ordered up", "right bower J♠" in panel(g, 0, "Trump")[0] and "left bower J♣" in panel(g, 0, "Trump")[0], panels(g, 0))
g.trump, g.maker, g.dealer, g.alone, g.stage = "S", 0, 3, 0, "play"
g.trick, g.last = [(0, "AC"), (1, "JC")], None
text = " ".join(panel(g, 0, "Trump"))
check("euchre: the left bower wins as a trump", "P1's J♣ (the left bower)" in text and "only trump" in text and "clubs led" in text, text)
check("euchre: alone, the partner is named as sitting out", "alone: P2 sits out" in text, text)
g.trick = [(0, "JC"), (1, "JS")]
text = " ".join(panel(g, 0, "Trump"))
check("euchre: a left bower led is a spade lead", "spades led" in text and "right bower): the highest card of all" in text, text)

# bezique: played, back in hand, double
room, g, ps = table("bezique", 2, bots=False)
i = g.seats.index(room.turn)
g.meld_log = [{"seat": 0, "kind": "double", "pts": 500, "trick": 3, "held": 2, "cards": [{"card": "QS"}, {"card": "JD", "gone": 5}, {"card": "QS", "back": True}, {"card": "JD"}]}]
text = panel(g, 1, "Melds")[0]
check("bezique: a double bezique's cards are followed one by one", "double bezique" in text and "+500" in text and "trick 5" in text and "back in hand" in text and "2 already on the table" in text, text)
room, g, ps = table("bezique", 2, 4)
for _ in range(400):
    if not step(room):
        break
    for m in g.meld_log:
        for e in m["cards"]:
            on = any(e is x for x in g.laid[m["seat"]])
            if on != (not e.get("gone") and not e.get("back")):
                fails.append("bezique ledger")
check("bezique: the history matches the table after every play", "bezique ledger" not in fails)

# bridge: nothing before the last card, then the missed game
room, g, ps = table("bridge", 4, 5)
early = False
while room.phase == "playing" and not getattr(g, "review", None):
    early |= any("Auction review" in t for i in range(4) for t in panels(g, i))
    if not step(room):
        break
lines = (getattr(g, "review", None) or {"lines": []})["lines"]
check("bridge: no review while cards are still held, one after the deal", not early and any("declarer" in x and "dummy" in x for x in lines), lines)
from games.bridge import contract_score  # noqa: E402
g.declarer, g.dummy, g.contract, g.dbl, g.calls = 0, 2, "2S", 0, [(0, "2S")]
text = " ".join(g.auction_review(10))
check("bridge: ten tricks in two spades missed the game", "4♠ would have scored " + str(contract_score(4, "S", 0, g.vul(0), 10)) in text, text)
g.contract = "4S"
check("bridge: ten tricks in four spades missed nothing", "Nothing missed" in " ".join(g.auction_review(10)), g.auction_review(10))
check("bridge: one down says what bid would have made", "3♠ would have scored" in " ".join(g.auction_review(9)), g.auction_review(9))

# truc: raise, answer, fold
room, g, ps = table("truc", 2, bots=False)
g.calls = [{"by": 0, "trick": 1, "from": 1, "to": 2, "taken": True}, {"by": 1, "trick": 2, "from": 2, "to": 3, "taken": False}]
t = g.timeline()
check("truc: the timeline has the raise, the answer and the fold", "1 → 2" in t[1] and "accepts" in t[1] and "folds, so it stays at 2" in t[2], t)
bad = 0
for rules in ("truc", "put"):
    for seed in range(4):
        room, g, ps = table("truc", 2, seed, rules=rules)
        while step(room):
            for c in g.calls:
                if c["taken"] is True and g.stage == "play" and g.calls[-1] is c and g.stake != c["to"] and not g.put():
                    bad += 1
check("truc: an accepted raise is the stake the hand is played for", bad == 0, bad)

# skat: the calculator is the game's own value
room, g, ps = table("skat", 3, bots=False)
from games import skat  # noqa: E402
i = 0
text = panel(g, i, "Game values")
ok = all(any(x.startswith(skat.GAME_NAME[s]) and f"= {g.value(s, g.hands[i], False)}" in x and f"{g.value(s, g.hands[i], True)} as a hand" in x for x in text) for s in "CSHDG")
check("skat: every game's value is the one it is scored by, hand game too", ok, text)
g.stage, g.declarer, g.put_away, g.bid = "name", 0, g.hands[0][:2], 40
g.hands[0] = g.hands[0][2:]
check("skat: only the declarer sees it once the skat is up", panel(g, 0, "Game values") and not panel(g, 1, "Game values") and not panel(g, 2, "Game values"))
check("skat: a game under the bid is marked", any("under the bid of 40" in x for x in panel(g, 0, "Game values")) or all(g.value(s, g.hands[0] + g.put_away, False) >= 40 for s in "CSHDG"))

room, g, ps = table("pitch", 4, bots=False)
i = g.seats.index(room.turn)
text = " ".join(panel(g, i, "suit"))
check("pitch: High, Low, Jack and Game are each weighed", all(w in text for w in ("High", "Low", "Jack", "Game")), text)

room, g, ps = table("nertz", 3, 2)
for _ in range(3000):
    if g.last:
        break
    for p in ps:
        p.g.next_at = 0
    step(room)
views = [g.view(p) for p in ps]
moves = [next(v for v in x.values() if isinstance(v, dict) and "seats" in v).get("lastMove") for x in views]
check("nertz: everyone sees the same newest foundation move, and yours says You", all(moves) and len({(m['seat'], m['card'], m['n']) for m in moves}) == 1 and [m['text'].startswith('You') for m in moves].count(True) == 1, moves)

print(f"\n{len(fails)} failed: {fails}" if fails else "\nall passed")
sys.exit(1 if fails else 0)
