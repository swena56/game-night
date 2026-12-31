"""Lucky Letters' computer players: they play from what everyone can see. With another answer under the same board they
do exactly the same, move by move. They have characters and levels, they miss and guess wrong, and they never stall.

    python3 tests/lucky_bots.py
"""
import os
import random
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, ROOT)
import server  # noqa: E402
from games import lucky as L  # noqa: E402
from games import lucky_bots as B  # noqa: E402

fails = []


def check(name, ok, detail=""):
    print(f"{'ok  ' if ok else 'FAIL'} {name}{f'  ({detail})' if detail != '' else ''}")
    if not ok:
        fails.append(name)


def room(names, seed, **settings):
    random.seed(seed)
    r = server.Room(f"LB{seed}")
    ps = [r.add_player(n) for n, _ in names]
    r.switch_game("lucky")
    r.settings.update(settings)
    r.start()
    for q, (_, lv) in zip(ps, names):
        q.bot = lv
    L.RECENT.clear()
    r.lucky_seen = set()
    r.game.start(ps, random.Random(seed))
    return r, r.game, ps


# -- the same board, another answer: the same moves
MOVES = ("do_spin", "call_letter", "buy_vowel", "solve", "mystery", "next_player", "think", "choose", "bonus_guess", "bonus_end", "buzz_in", "lock")


def watched(g):
    """Record what the game is asked to do, without doing it."""
    log = []
    for name in MOVES:
        setattr(g, name, lambda *a, _n=name, **kw: log.append((_n, *[getattr(x, "id", x) for x in a])))
    return log


def another(answer, called, rng):
    """A different answer with the same board: every hidden letter swapped for another one nobody has called."""
    hidden = sorted({c for c in answer if c.isalpha()} - called)
    spare = [c for c in L.VOWELS + L.CONSONANTS if c not in called]
    if len(spare) < 2:
        return None
    swap = {c: rng.choice([s for s in spare if s != c]) for c in hidden}
    return "".join(swap.get(c, c) for c in answer)


NAMES = [("🤖 Robo", "hard"), ("🤖 Beep", "easy"), ("🤖 Pixel", "normal")]
same = tried = spoke = 0
rng = random.Random(5)
for seed in range(260):
    stage = ("spin", "letter", "vowel", "mystery", "rapid", "bonus", "bonus_pick", "speed", "grand", "attempt")[seed % 10]
    r, g, ps = room(NAMES, seed, lineup="mix", rounds=2)
    cat, answer = rng.choice([(c, ph) for c, phs in L.PUZZLES.items() for ph in phs])
    called = set(rng.sample(L.FREQ, rng.randrange(0, 15))) | set(rng.sample(L.VOWELS, rng.randrange(0, 5)))
    other = another(answer, called, rng)
    if not other or not {c for c in answer if c.isalpha()} - called:
        continue
    p = ps[seed // 10 % 3]
    out, told = [], []
    for text in (answer, other):
        g.category, g.answer, g.called = cat, text, set(called)
        told.append(g.only_vowels())
        g.kind = {"rapid": "speed", "speed": "tossup", "grand": "grand"}.get(stage, "bonus" if stage.startswith("bonus") else "classic")
        g.rate, g.wrong, g.ideas, g.buzzer, g.locked, g.final_guess = 500, set(), {}, None, set(), {}
        g.bonus = {"p": p.id, "prize": 5000, "picks": [], "won": None, "tries": 0, "looks": seed % 8, "along": {}, "right": []}
        g.bank = {q.id: 700 for q in ps}
        g.stage, g.wedge, g.value = "spin" if stage == "attempt" else stage, 500, 500
        g.attempt, r.turn = p.id if stage == "attempt" else None, p.id
        L.random = random.Random(seed)   # (its own dice: other parts of the server throw the shared ones)
        log = watched(g)
        if stage == "speed":
            g.open_bots()
        elif stage == "grand":
            for q in ps:
                log.append(B.idea(g.seen(q), g.mind(q), L.random, -.04))
        else:
            g.bot_turn(p)
        out.append((log, dict(g.ideas)))
        for name in MOVES:
            delattr(g, name)
    L.random = random
    if told[0] != told[1]:   # (the table is told when only vowels are left: boards that differ in that may be played differently)
        continue
    tried += 1
    same += out[0] == out[1]
    spoke += any(m[0] in ("think", "solve", "bonus_guess", "buzz_in") for m in out[0][0] if isinstance(m, tuple))
check("another answer under the same board changes nothing they do", same == tried > 200, f"{same} of {tried}, {spoke} of them answers")
check("what they are handed has no answer in it", set(B.Seen.__dataclass_fields__) == {"category", "mask", "called", "wrong", "phrases", "bank", "total", "best",
      "extra", "solve_min", "vowel_cost", "wheel", "last"})

# -- reading a board
who = B.Mind("Robo", "hard")
seen = B.Seen("Travel", "T__ F_R ___ S_ ____", frozenset("TFRS"))
check("words from a dictionary fit the board and the letters called", all(len(w) == 3 and w[0] == "T" and not set(w[1:]) & set("TFRS") for w in B.candidates("T__", "FRST")))
check("familiar words come first", B.candidates("T__", "FRST")[0] in B.FAMILIAR)
check("an apostrophe on the board: contractions and possessives", "DON'T" in B.candidates("___'_", "") and "IT'S" in B.candidates("I_'_", "") and "BAKER'S" in B.candidates("BAKE_'S", "ABEKST"))
check("a hyphen parts words", B.idea(B.Seen("X", "MERRY-GO-RO_ND", frozenset("MERYGOND")), who, random.Random(1)) == "MERRY-GO-ROUND")
check("one word fits: it's sure", B.idea(B.Seen("X", "ELEPHAN_", frozenset("ELPHAN")), who, random.Random(1)) == "ELEPHANT")
check("not a guess that was turned down", B.idea(B.Seen("X", "ELEPHAN_", frozenset("ELPHAN"), frozenset(["ELEPHANT"])), who, random.Random(1)) is None)
check("nothing on the board: no idea", all(B.idea(B.Seen(c, "_" * 6 + " " + "_" * 5, frozenset(), phrases=tuple(L.PUZZLES[c])), who, random.Random(k)) is None for k in range(20) for c in ("Travel", "Hobbies")))
known = [sum(B.Mind(n, lv).knows(c, ph) for c, phs in L.PUZZLES.items() for ph in phs) for n in ("Nova",) for lv in ("easy", "normal", "hard")]
total = sum(map(len, L.PUZZLES.values()))
check("a level is how much they know, never everything", known[0] < known[1] < known[2] < total, [round(k / total, 2) for k in known])
check("each has a character of its own", len({B.Mind(n, "normal").title for n in server.BOT_NAMES}) == len(server.BOT_NAMES) >= 6, [B.Mind(n, "normal").title for n in server.BOT_NAMES])
check("a stand-in has one too", B.Mind("Grandma", "normal").title and 0 < B.Mind("Grandma", "normal").nerve < 1)
bold, shy = B.Mind("Beep", "normal"), B.Mind("Pixel", "normal")
s = B.Seen("X", "A", frozenset(), bank=500, total=2000, best=1000)
check("the daredevil opens a mystery, the bookworm takes the money", B.opens_mystery(s, bold, random, 500, 1500, 500) and not B.opens_mystery(s, shy, random, 500, 1500, 500))
check("nobody opens a Mystery Round's with a full bank for nothing", not B.opens_mystery(s, shy, random, 750, 2500, 2400))
check("a bet is never more than they have", all(0 <= B.wager(B.Seen("X", "A", frozenset(), total=t, best=9000), w, random) <= t for t in (0, 40, 1000, 7777) for w in (bold, shy)))

# -- they play like people: right, wrong, and to the end
stats = {"wrong": 0, "misses": 0, "solves": 0, "calls": 0, "right": 0}
wins = {"easy": 0, "normal": 0, "hard": 0}
steps = []
for seed in range(60):
    r, g, ps = room([("Aa", "easy"), ("Bb", "normal"), ("Cc", "hard")], seed, rounds=3)
    n = 0
    while r.phase == "playing" and n < 1500:
        n += 1
        g.bot_tick() if g.bot_ready() else g.on_timeout()
    steps.append(n)
    if r.phase != "over":
        fails.append(f"show {seed} stalls at {g.stage}")
        continue
    for row in g.stats.values():
        for k in stats:
            stats[k] += row.get(k, 0)
    if r.winner:
        wins[r.players[r.winner].bot] += 1
check("60 shows, all finished", not [f for f in fails if f.startswith("show")], f"up to {max(steps)} steps")
check("they get answers wrong now and then", stats["wrong"] > 10, stats)
check("they miss letters like anyone", .5 < stats["right"] / stats["calls"] < .95, round(stats["right"] / stats["calls"], 2))
check("a better level wins more", wins["easy"] < wins["normal"] < wins["hard"], wins)

print("\nall ok" if not fails else f"\n{len(fails)} failed: {fails}")
sys.exit(1 if fails else 0)
