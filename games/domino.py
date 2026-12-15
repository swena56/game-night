"""Domino Run: an original domino-toppling building game for 2–6 players, taking turns.

Everyone builds on one shared table. Each player has a starter domino on the table's edge, pointing in. On your turn
you stand up 3 dominoes, each on a grid cell at one of four angles (straight across, or turned 45°). When everyone
has built a few turns, the starters are pushed and every chain topples at once.

A falling domino knocks over the domino in the next cell it falls toward if that domino is no more than 45° off
square to it (it then falls along its own line, so a 45° domino turns the run). Side-on, it just bumps it.
Your run scores what it reaches first: 🔔 bells 10 and ⛩ gates 20 (a gate only when the run falls through along it;
both let the run carry on past), 🏯 the cup tower 50 (the run ends there), and 1 point a domino it topples. Runs can merge: whoever's push gets
to a domino first owns everything after it, so you can hijack a rival's run.

#175 "make it fun": tables have a theme with their own features: ⤴ ramps (5; along it the run leaps the next
square, across it stops) and 🎆 poppers (10; burst and knock dominoes in every direction but back). 🔥 Combo: each
target a run reaches after its first is worth +5 more than the last (the k-th gets +5·(k-1)). Each table you get one
✂ split domino (forks the run 45° both ways) and one 🏴 pirate domino: whoever's run knocks it over, the run scores
for you too from there on. The topple has a short lead-in and slow motion round the tower and poppers (the same
`slow` windows on the server, for the deadline and callouts, and in the browser, for playback).

Ideas #818–#837: ↶ undo a domino you stood this turn (before the third), ⏭ everyone can skip the rest of a topple
and the wait between tables (the "next" action: all players still in say so), tables spread their targets across
the four quarters, and bots aim at a gate's or ramp's mouth (along its axis) and value a split by whether it
really forks toward two targets.
"""
import math
import random
import time

from .base import Game, GameError

DIRS = [(1, 0), (1, 1), (0, 1), (-1, 1), (-1, 0), (-1, -1), (0, -1), (1, -1)]    # 0 = east, counter-clockwise
STEP = 0.16           # seconds for one domino to knock the next
PER_TURN = 3
TARGETS = {"bell": 10, "gate": 20, "tower": 50, "ramp": 5, "pop": 10, "switch": 5, "bridge": 0, "gift": 30}
# #2160: ⤵ a switch turns the FIRST run to reach it 90° (later runs go straight on); 🌉 a bridge lets runs cross
# without merging (no points); 🎁 a hidden gift appears halfway through building; 🐌 a slow domino takes two steps
# to knock the next, so a rival's run can win the race past it.
AIR_BONUS = 10        # #2160.12 a target reached straight off a ramp's leap
SEQ_BONUS = 15        # #2160.7 the table's ①②③ targets reached in that order by one run
FORK_BONUS = 10       # #2160.17 a split whose two branches reach two different targets
LEAN_BONUS = 2        # #2160.20 each domino left unused (lean builds)
NO_RING = ("bridge",)
KITS = {"standard": {"split": 1, "pirate": 1, "slow": 1}, "puzzle": {"split": 2, "pirate": 1, "slow": 2}}
COMBO = 5             # each target after a run's first is worth this much more than the one before
TOPPLE_PAD = 3.5
BETWEEN = 6.0
LEAD = 1.2            # "ready… push!" before the first domino goes
SLOW = 0.3            # playback rate in slow motion
BIG = ("tower", "pop")
# table themes: name, counts of (gate, bell, ramp, pop); n = players
THEMES = {
    "classic": ("🔔 Bell garden", lambda n: (2 + (n > 3), 4 + n, 1, 0)),
    "fireworks": ("🎆 Fireworks night", lambda n: (1, 2 + n, 0, 3)),
    "skate": ("🛹 Skate park", lambda n: (1 + (n > 3), 2 + n, 4, 1)),
    "temple": ("⛩ Temple steps", lambda n: (4, 1 + n, 1, 1)),
}


def axis_dirs(axis):
    """The two directions a domino on this axis (0–3) can fall."""
    return axis, axis + 4


def fall_dir(axis, push):
    """The way a domino on `axis` falls when pushed toward `push`, or None if the push is side-on."""
    best = None
    for d in axis_dirs(axis):
        diff = min((d - push) % 8, (push - d) % 8)
        if diff <= 1:
            best = d if best is None or diff < min((best - push) % 8, (push - best) % 8) else best
    return best


def topple(size, pieces, targets, starters, airs=None):
    """Run every chain (`airs`, if given, collects {(x, y): owners} of targets reached straight off a ramp). pieces {(x, y): {"axis", "kind", "by"}}, targets {(x, y): {"kind", "axis"}},
    starters [(x, y, dir, seat)]. Returns falls {(x, y): (t, dir, owners)}, rings {(x, y): (t, owners)} and
    ends [(x, y, dir, owners)]: empty squares a falling domino pushes into (where a run could carry on)."""
    falls, rings, ends = {}, {}, []
    frontier = {}
    for x, y, d, s in starters:
        frontier.setdefault((x, y), [d, set()])[1].add(s)
    pops = {}                       # poppers that went off this step: (x, y) -> [came-in dir, owners]
    later = {}                      # 🐌 slow dominoes knock the next one a step late: (x, y) -> [dir, owners]
    switched = {}                   # ⤵ switch -> the time the first run reached it
    t = 0.0

    def ring(c, at, owners):
        prev = rings.get(c)
        if prev is None or prev[0] > at + 1e-6:
            rings[c] = (round(at, 3), set(owners))
            return True
        if abs(prev[0] - at) < 1e-6:
            prev[1].update(owners)
        return False

    def walk(x, y, p, owners, nxt, next_pops):
        cx, cy = x, y
        dx, dy = DIRS[p]
        air = False
        for _ in range(size * 2):
            cx, cy = cx + dx, cy + dy
            if not (0 <= cx < size and 0 <= cy < size):
                return
            tg = targets.get((cx, cy))
            if tg:
                k = tg["kind"]
                if k in ("gate", "ramp") and p % 4 != tg["axis"]:
                    return                     # hits a gate's or ramp's side: stops
                if k == "bridge":
                    air = False
                    continue                   # 🌉 over the bridge: runs cross here without meeting
                first = ring((cx, cy), t + STEP, owners)
                if air and airs is not None and k != "ramp":
                    airs.setdefault((cx, cy), set()).update(owners)
                air = False
                if k == "switch":
                    at = switched.setdefault((cx, cy), t + STEP)
                    if abs(at - (t + STEP)) < 1e-6:          # the first run (or runs) to get here turn 90°
                        p = (p + (2 if tg["axis"] % 2 == 0 else 6)) % 8
                        dx, dy = DIRS[p]
                    continue
                if k == "tower":
                    return
                if k == "pop":
                    if first:
                        next_pops[(cx, cy)] = [p, set(owners)]
                    elif (cx, cy) in next_pops:
                        next_pops[(cx, cy)][1].update(owners)
                    return
                if k == "ramp":
                    cx, cy = cx + dx, cy + dy  # the run leaps the square after the ramp
                    air = True
                continue                       # a bell rings and a gate swings: the push carries on past
            q = pieces.get((cx, cy))
            if q is None:
                ends.append((cx, cy, p, frozenset(owners)))
                return
            if q["kind"] == "block" or (cx, cy) in falls:
                return
            nd = fall_dir(q["axis"], p)
            if nd is None:
                return
            slot = nxt.get((cx, cy))
            if slot is None:
                nxt[(cx, cy)] = [nd, set(owners)]
            else:
                slot[1].update(owners)
            return

    while frontier or pops or later:
        nxt, next_pops = {}, {}
        for (x, y), (d, owners) in later.items():
            walk(x, y, d, owners, nxt, next_pops)
        later = {}
        for (x, y), (d, owners) in frontier.items():
            if (x, y) in falls:
                continue
            piece = pieces.get((x, y))
            if piece and piece["kind"] == "pirate" and piece.get("by") is not None:
                owners = set(owners) | {piece["by"]}
            falls[(x, y)] = (round(t, 3), d, frozenset(owners))
            if piece and piece["kind"] == "slow":
                later[(x, y)] = [d, owners]
                continue
            pushes = [(d + 7) % 8, (d + 1) % 8] if piece and piece["kind"] == "split" else [d]
            for p in pushes:
                walk(x, y, p, owners, nxt, next_pops)
        for (x, y), (came, owners) in pops.items():
            for p in range(8):
                if p != (came + 4) % 8:
                    walk(x, y, p, owners, nxt, next_pops)
        frontier, pops = nxt, next_pops
        t += STEP
    rings = {k: (v[0], frozenset(v[1])) for k, v in rings.items()}
    return falls, rings, ends


def combos(rings):
    """{(x, y): {seat: k}}: the k-th target (1 = first) each owner's run reached, in time order."""
    out, count = {}, {}
    for c, (t, owners) in sorted(rings.items(), key=lambda kv: (kv[1][0], kv[0])):
        for s in sorted(owners):
            count[s] = count.get(s, 0) + 1
            out.setdefault(c, {})[s] = count[s]
    return out


def seq_hit(rings, seq):
    """#2160.7: the seats whose run reached the table's sequence targets in order (others may come between)."""
    if not seq:
        return set()
    order = {}
    for c, (t, owners) in sorted(rings.items(), key=lambda kv: (kv[1][0], kv[0])):
        for s in owners:
            order.setdefault(s, []).append(c)
    out = set()
    for s, cs in order.items():
        k = 0
        for c in cs:
            if k < len(seq) and c == tuple(seq[k]):
                k += 1
        if k == len(seq):
            out.add(s)
    return out


def score_of(falls, rings, targets, starters_cells, airs=None, seq=None):
    pts = {}
    for c, (_, _, owners) in falls.items():
        if c in starters_cells:
            continue
        for s in owners:
            pts[s] = pts.get(s, 0) + 1
    for c, by in combos(rings).items():
        for s, k in by.items():
            pts[s] = pts.get(s, 0) + TARGETS[targets[c]["kind"]] + COMBO * (k - 1)
    for c, owners in (airs or {}).items():
        for s in owners:
            pts[s] = pts.get(s, 0) + AIR_BONUS
    for s in seq_hit(rings, seq):
        pts[s] = pts.get(s, 0) + SEQ_BONUS
    return pts


def team_score(falls, rings, targets, starters_cells, airs=None, seq=None):
    """#2160.2 co-op: one shared score for the whole table (each domino and target counted once)."""
    n = sum(1 for c in falls if c not in starters_cells)
    k = 0
    for c, (t, _) in sorted(rings.items(), key=lambda kv: (kv[1][0], kv[0])):
        k += 1
        n += TARGETS[targets[c]["kind"]] + COMBO * (k - 1)
    n += AIR_BONUS * len(airs or {})
    n += SEQ_BONUS if seq_hit(rings, seq) else 0
    return n


def slow_windows(rings, targets):
    """Merged [a, b] stretches of topple time that play in slow motion: round the tower and poppers."""
    w = sorted((max(0.0, t - 0.12), t + 0.3) for c, (t, _) in rings.items() if targets[c]["kind"] in BIG)
    out = []
    for a, b in w:
        if out and a <= out[-1][1]:
            out[-1][1] = max(out[-1][1], b)
        else:
            out.append([a, b])
    return [[round(a, 3), round(b, 3)] for a, b in out]


def to_real(t, wins):
    """Seconds of playback (after the lead-in) for topple time t (the browser's toSim is the inverse)."""
    r = t
    for a, b in wins:
        if t > a:
            r += (min(t, b) - a) * (1 / SLOW - 1)
    return r


class Domino(Game):
    id = "domino"
    solo_bots = 2
    category = "party"
    family = None
    howto = [
        "Everyone builds on one table. Your starter domino sits on the edge (the arrow in your colour). On your turn stand up 3 dominoes: tap a pulsing ring (where your run reaches next), tap again (or ⟳) to turn it 45°, then ✔ Place.",
        "A falling domino knocks the one in the next square it falls toward, if that one isn't side-on (45° turns the run). The build preview names your first target and likely points using the current table.",
        "After the last build turn every starter is pushed at once. Your run scores 🔔 bells 10 and ⛩ gates 20 (falling through along the gate), and carries on past them; 🏯 the tower 50 ends it. Plus 1 a domino.",
        "Runs can merge: whoever's push reaches a domino first owns everything after it, so hijack a rival's run, or cut it off.",
        "🔥 Combo: every target your run reaches after its first is worth 5 more than the last. ⤴ Ramps (along them) leap the next square; 🎆 poppers burst and knock dominoes every way.",
        "Each table: one ✂ split (forks the run both ways) and one 🏴 pirate domino: put it in a rival's path and their run scores for you too from there on. Most points after the last table wins; tied points go to whoever reached the tower more often. If tower hits are tied too, it's a draw.",
    ]
    name = "Domino Run"
    icon = "🁫"
    blurb = "Build domino runs on one shared table toward bells, gates and the tower, then topple them all at once. Hijacking welcome."
    min_players = 2
    max_players = 6
    badges = {**Game.badges,
              "tower": ("🏯", "Tower toppler", "Bring down the cup tower with your run"),
              "hijack": ("🏴‍☠️", "Hijacker", "Score with a run that took over someone else's dominoes"),
              "long": ("📏", "Long run", "Topple 30 dominoes in one run"),
              "combo": ("🔥", "Combo", "Reach 4 targets with one run"),
              "pirate": ("🏴‍☠️", "Stowaway", "Score 10+ with your pirate domino on a rival's run")}
    record_defaults = {"mode": "versus", "layout": "random", "clock": 0, "kit": "standard", "lean": False, "gift": True}   # #2160
    settings_schema = {
        "tables": ("Tables", [(2, "2"), (1, "1"), (3, "3")], 2),
        "turns": ("Build turns", [(4, "4 each"), (3, "3 each"), (5, "5 each")], 4),
        "mode": ("Play", [("versus", "Versus"), ("coop", "🤝 Co-op: one shared run score, beat the table's goal")], "versus"),
        "layout": ("Table", [("random", "Random"), ("mirror", "🪞 Mirror: the same table for everyone (2 or 4 players)")], "random"),
        "clock": ("⏱ Build clock", [(0, "Off"), (20, "20 s a turn"), (40, "40 s a turn")], 0),
        "kit": ("Specials", [("standard", "Standard: 1 ✂ split, 1 🏴‍☠️ pirate, 1 🐌 slow"), ("puzzle", "🧩 Puzzle kit: 2 ✂, 1 🏴‍☠️, 2 🐌")], "standard"),
        "lean": ("✋ Lean build", [(False, "Off"), (True, f"On: end a turn early, +{LEAN_BONUS} a domino left unused")], False),
        "gift": ("🎁 Hidden gift", [(True, "On: a 30-point target appears halfway through"), (False, "Off")], True),
    }

    # -- setup

    def start(self, seated, rng):
        self.rng = rng
        self.seats = [p.id for p in seated]
        n = len(self.seats)
        self.size = 12 if n <= 3 else 14
        if self.s.get("layout") == "mirror" and n in (2, 4):
            self.size = 13                       # an odd table, so the tower can sit dead centre
        self.points = [0] * n
        self.tower_hits = [0] * n
        kit = KITS.get(self.s.get("kit"), KITS["standard"])
        self.split = [kit["split"]] * n
        self.block = [False] * n
        self.pirate = [kit["pirate"]] * n
        self.slow = [kit["slow"]] * n
        self.unused = [0] * n            # #2160.20 dominoes left unused this table (lean builds)
        self.team = 0
        self.theme = None
        self.table_no = 0
        self.history = []
        self.tower_log = []          # per table: the seats whose run brought down the tower
        self.recent = []
        self.room.add_log(f"🁫 Domino Run: {self.total} table{'s' if self.total > 1 else ''}, {self.turns} build turns each.", "big")
        self.new_table()

    @property
    def total(self):
        v = self.s.get("tables", 2)
        return v if v in (1, 2, 3) else 2

    @property
    def turns(self):
        v = self.s.get("turns", 4)
        return v if v in (3, 4, 5) else 4

    def pl(self, i):
        return self.room.players.get(self.seats[i])

    def seat(self, p):
        return self.seats.index(p.id) if p.id in self.seats else None

    def name_of(self, i):
        p = self.pl(i)
        return p.name if p else "?"

    def present(self, i):
        p = self.pl(i)
        return bool(p and not p.eliminated)

    def new_table(self):
        self.mark_round()
        self.table_no += 1
        rng, n, N = self.rng, len(self.seats), self.size
        self.pieces = {}            # (x, y) -> {"axis", "kind", "by"}
        self.targets = {}
        self.stage = "build"
        self.topple_res = None
        self.recent = []
        self.this_turn = []              # (x, y) of the dominoes the player on turn stood so far: undo takes them back
        self.skip = set()
        kit = KITS.get(self.s.get("kit"), KITS["standard"])
        self.split = [kit["split"]] * n          # specials come back every table
        self.pirate = [kit["pirate"]] * n
        self.slow = [kit["slow"]] * n
        self.unused = [0] * n
        self.block = [False] * n
        self.gift_at, self.gift_shown, self.seq, self.spin_round = None, False, [], 1
        themes = [k for k in THEMES if k != self.theme] if self.table_no > 1 else list(THEMES)
        self.theme = rng.choice(themes)
        # starters spread round the edge, pointing in
        self.starters = []
        spots = []
        per_side = math.ceil(n / 4) + 1
        for side in range(4):
            for k in range(1, per_side):
                u = round(k * (N - 1) / per_side)
                spots.append([(u, 0, 2), (N - 1, u, 4), (u, N - 1, 6), (0, u, 0)][side])
        order = sorted(spots, key=lambda s: (spots.index(s) % (per_side - 1), spots.index(s)))
        off = rng.randrange(4)
        picks = [order[(k * len(order) // n + off) % len(order)] for k in range(n)]
        self.mirror = self.s.get("layout") == "mirror" and n in (2, 4)
        if self.mirror:
            u = round((N - 1) / 2 - 1)
            base = [(u, 0, 2), (N - 1, u, 4), (N - 1 - u, N - 1, 6), (0, N - 1 - u, 0)]     # one starter a side, turned 90° each
            picks = [base[0], base[2]] if n == 2 else base
        for i, (x, y, d) in enumerate(picks):
            self.starters.append((x, y, d, i))
        taken = {(x, y) for x, y, _, _ in self.starters}

        def free(c, gap=2):
            return all(max(abs(c[0] - a), abs(c[1] - b)) >= gap for a, b in taken)

        mid = (N - 1) / 2
        tc = (round(mid + rng.choice((-0.5, 0.5))), round(mid + rng.choice((-0.5, 0.5))))
        self.targets[tc] = {"kind": "tower", "axis": 0}
        taken.add(tc)
        gates, bells, ramps, pops = THEMES[self.theme][1](n)
        if self.mirror:
            return self.mirror_targets(tc, (gates, bells, ramps, pops), free, taken)
        # #836: spread the targets over the four quarters, so no starter faces an empty corner: each one goes in
        # the quarter with the least target value so far (ties broken at random)
        load = [0] * 4
        quarter = lambda c: (c[0] > mid) + 2 * (c[1] > mid)
        for kind, cnt in (("pop", pops), ("gate", gates), ("ramp", ramps), ("bell", bells)):
            for _ in range(cnt):
                cands = []
                for _ in range(200):
                    c = (rng.randrange(2, N - 2), rng.randrange(2, N - 2))
                    if c not in cands and free(c, 3 if kind in ("gate", "pop") else 2):
                        cands.append(c)
                        if len(cands) >= 12:
                            break
                if cands:
                    low = min(load[quarter(c)] for c in cands)
                    c = rng.choice([c for c in cands if load[quarter(c)] == low])
                    self.targets[c] = {"kind": kind, "axis": rng.randrange(4)}
                    taken.add(c)
                    load[quarter(c)] += TARGETS[kind]
        self.extras(free, taken)
        self.finish_setup()

    def extras(self, free, taken):
        """#2160: a ⤵ switch and a 🌉 bridge on every table, a spinning gate, the ①②③ sequence and the hidden 🎁."""
        rng, N = self.rng, self.size
        def mouth_clear(c):   # #1566 nothing beside a gate or ramp: its entry and exit squares stay open
            return all(self.targets.get((c[0] + dx, c[1] + dy), {}).get("kind") not in ("gate", "ramp") for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)))
        def spot():
            for gap in (2, 1):            # a crowded table: anywhere free will do
                for _ in range(200):
                    c = (rng.randrange(2, N - 2), rng.randrange(2, N - 2))
                    if free(c, gap) and mouth_clear(c):
                        return c
            return None
        for kind in ("switch", "bridge"):
            c = spot()
            if c:
                self.targets[c] = {"kind": kind, "axis": rng.randrange(4)}
                taken.add(c)
        gates = [c for c, v in self.targets.items() if v["kind"] == "gate"]
        if gates:
            self.targets[rng.choice(gates)]["spin"] = True
        if self.s.get("gift", True):
            c = spot()
            if c:
                self.gift_at = c
                taken.add(c)
        self.pick_seq()

    def pick_seq(self):
        pool = [c for c, v in self.targets.items() if v["kind"] in ("bell", "gate", "pop", "switch")]
        self.rng.shuffle(pool)
        self.seq = [list(c) for c in pool[:3]] if len(pool) >= 3 else []

    def mirror_targets(self, tc, counts, free, taken):
        """#2160.13: the same table for everyone: targets placed in one part and copied by the starters' symmetry."""
        rng, N, n = self.rng, self.size, len(self.seats)
        rot = (lambda c: (N - 1 - c[0], N - 1 - c[1])) if n == 2 else (lambda c: (N - 1 - c[1], c[0]))
        turns = 2 if n == 2 else 4
        # the tower dead centre isn't possible on an even grid: keep it, and mirror everything else
        gates, bells, ramps, pops = counts
        per = lambda k: max(1, round(k / turns)) if k else 0
        for kind, cnt in (("pop", per(pops)), ("gate", per(gates)), ("ramp", per(ramps)), ("bell", per(bells)), ("switch", 1), ("bridge", 1)):
            for _ in range(cnt):
                for _ in range(300):
                    c = (rng.randrange(2, N - 2), rng.randrange(2, N - 2))
                    orbit = [c]
                    for _ in range(turns - 1):
                        orbit.append(rot(orbit[-1]))
                    if len(set(orbit)) == turns and all(free(o, 3 if kind in ("gate", "pop") else 2) for o in orbit):
                        ax = rng.randrange(4)
                        for k, o in enumerate(orbit):
                            # a 180° turn keeps a line's axis; a 90° turn moves it two steps
                            self.targets[o] = {"kind": kind, "axis": ax if n == 2 else (ax + 2 * k) % 4}
                            taken.add(o)
                        break
        if self.s.get("gift", True):
            for _ in range(200):
                c = (rng.randrange(2, N - 2), rng.randrange(2, N - 2))
                if free(c, 2) and abs(c[0] - c[1]) <= 1 and abs(c[0] + c[1] - (N - 1)) <= 1:
                    self.gift_at = c
                    break
        self.pick_seq()
        self.finish_setup()

    def finish_setup(self):
        n = len(self.seats)
        self.order = [i for i in range(n) if self.present(i)]
        rot = (self.table_no - 1) % max(1, len(self.order))
        self.order = self.order[rot:] + self.order[:rot]
        self.turn_k = 0             # index into the build turns (order × turns)
        self.placed = 0
        self.room.add_log(f"🪵 Table {self.table_no} of {self.total}: {THEMES[self.theme][0]}, {len(self.targets)} targets, {self.turns} build turns each.", "info")
        if self.coop:
            self.room.add_log(f"🤝 Co-op: build one great topple together. Goal for this table: {self.coop_goal()}.", "info")
        self.begin()

    @property
    def coop(self):
        return self.s.get("mode") == "coop"

    def coop_goal(self):
        return 30 + 25 * len(self.seats)

    def begin(self):
        k = self.turn_k
        while k < len(self.order) * self.turns and not self.present(self.order[k % len(self.order)]):
            k += 1
        self.turn_k = k
        if k >= len(self.order) * self.turns:
            return self.push()
        self.placed = 0
        self.this_turn = []
        rnd = self.build_round
        if rnd != getattr(self, "spin_round", 1):
            self.spin_round = rnd
            for c, v in self.targets.items():          # #2160.8 a spinning gate turns 45° each build round
                if v.get("spin"):
                    v["axis"] = (v["axis"] + 1) % 4
                    self.room.add_log("🔄 The spinning gate turns 45°.", "info")
        half = (self.turns + 1) // 2 + 1
        if getattr(self, "gift_at", None) and not self.gift_shown and rnd >= half:
            self.reveal_gift()
        self.room.begin_turn(self.seats[self.order[k % len(self.order)]])
        clock = self.s.get("clock", 0)
        if clock in (20, 40) and not self.room.settings.get("timer"):
            self.room.deadline = time.time() + clock          # #2160.3 the build clock

    def reveal_gift(self):
        """#2160.10: the hidden gift appears; if a domino stands on its square it turns up on the nearest free one."""
        self.gift_shown = True
        c = self.gift_at
        if not self.cell_free(c):
            free = [(x, y) for x in range(1, self.size - 1) for y in range(1, self.size - 1) if self.cell_free((x, y))]
            if not free:
                return
            c = min(free, key=lambda q: (abs(q[0] - c[0]) + abs(q[1] - c[1]), q))
        self.targets[c] = {"kind": "gift", "axis": 0}
        self.gift_at = c
        self.moment(f"🎁 A hidden gift appears: {TARGETS['gift']} points for the first run to reach it!", "gold", "good")

    @property
    def build_round(self):
        return self.turn_k // max(1, len(self.order)) + 1

    # -- actions

    def cell_free(self, c):
        return (0 <= c[0] < self.size and 0 <= c[1] < self.size and c not in self.pieces and c not in self.targets
                and all((x, y) != c for x, y, _, _ in self.starters))

    def act(self, p, a):
        if a.get("type") == "next":
            return self.vote_next(p)
        if self.stage != "build":
            raise GameError("Watch them fall!")
        self.require_turn(p)
        if a.get("type") == "undo":
            return self.undo(self.seat(p))
        if a.get("type") == "done":
            return self.lean_done(self.seat(p))
        if a.get("type") != "place":
            raise GameError("Unknown action.")
        x, y, axis, kind = a.get("x"), a.get("y"), a.get("axis", 0), a.get("kind", "domino")
        if not all(isinstance(v, int) and not isinstance(v, bool) for v in (x, y, axis)):
            raise GameError("Bad square.")
        if kind not in ("domino", "split", "pirate", "slow") or not 0 <= axis < 4:
            raise GameError("Bad piece.")
        if not self.cell_free((x, y)):
            raise GameError("That square is taken.")
        i = self.seat(p)
        if kind == "split" and not self.split[i]:
            raise GameError("You've used your split domino.")
        if kind == "pirate" and not self.pirate[i]:
            raise GameError("You've used your pirate domino this table.")
        if kind == "pirate" and (x, y) in self.candidates(i, None)[0]:   # #1562 never in your own run's path
            raise GameError("A pirate goes in a rival's path, not your own.")
        if kind == "slow" and not getattr(self, "slow", [0] * len(self.seats))[i]:
            raise GameError("You've used your slow dominoes this table.")
        self.place(i, x, y, axis, kind)

    def lean_done(self, i):
        """#2160.20: in a lean build, end your turn early; each domino you didn't stand scores at the topple."""
        if not self.s.get("lean"):
            raise GameError("Lean builds are off.")
        left = PER_TURN - self.placed
        self.unused[i] += left
        self.room.add_log(f"✋ {self.name_of(i)} keeps {left} domino{'es' if left != 1 else ''} back (+{LEAN_BONUS * left} at the topple).", "info")
        self.turn_k += 1
        self.begin()

    def place(self, i, x, y, axis, kind):
        before, tower_before = self.preview(), self.tower_owners()
        self.pieces[(x, y)] = {"axis": axis, "kind": kind, "by": i}
        after = self.preview()
        for s in range(len(self.seats)):
            if s != i and before.get(s, 0) - after.get(s, 0) >= 10:
                self.moment(f"😈 {self.name_of(i)} beats {self.name_of(s)} to a target (−{before.get(s, 0) - after.get(s, 0)})!", "bad", None)
        if i in self.tower_owners() and i not in tower_before:
            self.moment(f"🏯 {self.name_of(i)}'s run now reaches the tower!", "gold", None)
        self.recent = (self.recent + [[x, y, i]])[-PER_TURN:]
        self.this_turn = getattr(self, "this_turn", []) + [(x, y)]
        if kind == "split":
            self.split[i] = max(0, int(self.split[i]) - 1)
            self.room.add_log(f"✂ {self.name_of(i)} stands a split domino.", "power")
        elif kind == "slow":
            self.slow[i] = max(0, self.slow[i] - 1)
            self.room.add_log(f"🐌 {self.name_of(i)} stands a slow domino.", "power")
        elif kind == "pirate":
            self.pirate[i] = max(0, int(self.pirate[i]) - 1)
            on = [s for s in self.run()[0].get((x, y), (0, 0, frozenset()))[2] if s != i]
            if on:
                self.moment(f"🏴‍☠️ {self.name_of(i)} slips a pirate domino into {' & '.join(self.name_of(s) for s in on)}'s run!", "cool", "power")
            else:
                self.room.add_log(f"🏴‍☠️ {self.name_of(i)} stands a pirate domino.", "power")
        self.placed += 1
        if self.placed >= PER_TURN:
            pv = self.preview().get(i, 0)
            self.room.add_log(f"🁫 {self.name_of(i)} builds (their run reaches {pv} now).", "info")
            self.turn_k += 1
            self.begin()

    def undo(self, i):
        """#825: take back the last domino you stood this turn (the third one ends the turn, so up to two)."""
        if not getattr(self, "this_turn", None):
            raise GameError("Nothing to take back this turn.")
        x, y = self.this_turn.pop()
        piece = self.pieces.pop((x, y))
        if piece["kind"] == "split":
            self.split[i] = int(self.split[i]) + 1
        elif piece["kind"] == "slow":
            self.slow[i] += 1
        elif piece["kind"] == "pirate":
            self.pirate[i] = int(self.pirate[i]) + 1
        if [x, y, i] in self.recent:
            self.recent.remove([x, y, i])
        self.placed = max(0, self.placed - 1)
        self.room.add_log(f"↶ {self.name_of(i)} takes a domino back.", "info")

    def vote_next(self, p):
        """#828: everyone still in can skip the rest of a topple and the pause between tables."""
        i = self.seat(p)
        if i is None or not self.present(i):
            raise GameError("Only players can skip.")
        if self.stage not in ("topple", "between"):
            raise GameError("Not right now.")
        self.skip = getattr(self, "skip", set()) ^ {i}
        need = [k for k in range(len(self.seats)) if self.present(k) and not self.pl(k).bot]
        if need and all(k in self.skip for k in need):
            self.skip = set()
            if self.stage == "topple":
                self.stage = "between"
                self.room.deadline = time.time() + BETWEEN
            else:
                self.after_topple()

    # -- the topple

    def run(self, pieces=None):
        return topple(self.size, self.pieces if pieces is None else pieces, self.targets, self.starters)[:2]

    def tower_owners(self):
        rings = self.run()[1]
        return set().union(*[o for c, (t, o) in rings.items() if self.targets[c]["kind"] == "tower"])

    def full(self, pieces=None):
        airs = {}
        falls, rings, ends = topple(self.size, self.pieces if pieces is None else pieces, self.targets, self.starters, airs)
        return falls, rings, ends, airs

    def preview(self, pieces=None):
        falls, rings, _, airs = self.full(pieces)
        return score_of(falls, rings, self.targets, {(x, y) for x, y, _, _ in self.starters}, airs, getattr(self, "seq", None))

    def fork_bonus(self, falls, rings):
        """#2160.17: each split that fell: rerun its two branches on their own; two different targets → the bonus."""
        out = {}
        st = {(x, y) for x, y, _, _ in self.starters}
        for c, piece in self.pieces.items():
            if piece["kind"] != "split" or c not in falls:
                continue
            by, d = piece["by"], falls[c][1]
            if by not in falls[c][2]:
                continue
            reach = []
            for b in ((d + 7) % 8, (d + 1) % 8):
                trial = dict(self.pieces)
                trial[c] = {"axis": b % 4, "kind": "domino", "by": by}
                _, r2, _, _ = self.full(trial)
                reach.append({t for t, (_, o) in r2.items() if by in o})
            if (reach[0] - reach[1]) and (reach[1] - reach[0]):
                out[by] = out.get(by, 0) + FORK_BONUS
        return out

    def push(self):
        r = self.room
        self.stage = "topple"
        r.turn = None
        falls, rings, _, airs = self.full()
        st_cells = {(x, y) for x, y, _, _ in self.starters}
        pts = score_of(falls, rings, self.targets, st_cells, airs, getattr(self, "seq", None))
        extra = {}
        for s_, v in self.fork_bonus(falls, rings).items():
            pts[s_] = pts.get(s_, 0) + v
            extra.setdefault(s_, []).append(f"✂ fork +{v}")
        if self.s.get("lean"):
            for i_, u in enumerate(self.unused):
                if u:
                    pts[i_] = pts.get(i_, 0) + LEAN_BONUS * u
                    extra.setdefault(i_, []).append(f"✋ {u} kept +{LEAN_BONUS * u}")
        seqd = seq_hit(rings, getattr(self, "seq", None))
        for s_ in seqd:
            extra.setdefault(s_, []).append(f"①②③ +{SEQ_BONUS}")
        for c, o in airs.items():
            for s_ in o:
                extra.setdefault(s_, []).append(f"⤴ air +{AIR_BONUS}")
        team = team_score(falls, rings, self.targets, st_cells, airs, getattr(self, "seq", None)) if self.coop else None
        cmb = combos(rings)
        end = max([t for t, _, _ in falls.values()] + [t for t, _ in rings.values()] + [0.0])
        slow = slow_windows(rings, self.targets)
        real_end = LEAD + to_real(end, slow)
        now = time.time()
        when = lambda t: now + LEAD + to_real(t, slow)      # wall clock of topple time t, as the phones play it
        self.topple_res = {
            "falls": [[x, y, t, d, sorted(o)] for (x, y), (t, d, o) in sorted(falls.items(), key=lambda kv: kv[1][0])],
            "rings": [[x, y, t, sorted(o), {str(s): k for s, k in cmb.get((x, y), {}).items()}]
                      for (x, y), (t, o) in sorted(rings.items(), key=lambda kv: kv[1][0])],
            "pts": {str(k): v for k, v in pts.items()}, "end": round(end, 3),
            "slow": slow, "rate": SLOW, "lead": LEAD, "realEnd": round(real_end, 3), "pad": TOPPLE_PAD, "combo": COMBO,
            "airs": [[x, y, sorted(o)] for (x, y), o in airs.items()], "seqBy": sorted(seqd),
            "extra": {str(k): v for k, v in extra.items()}, "team": team, "goal": self.coop_goal() if self.coop else None,
        }
        if team is not None:
            self.team += team
            self.room.add_log(f"🤝 Team topple: {team} (goal {self.coop_goal()}) {'✅' if team >= self.coop_goal() else '❌'}", "big")
            for i_ in range(len(self.seats)):
                pts[i_] = team
            self.topple_res["pts"] = {str(k): v for k, v in pts.items()}
        n = len(self.seats)
        at = now + real_end
        for i in range(n):
            self.points[i] += pts.get(i, 0)
        # moments: the tower, poppers, combos, pirates, a hijack, a long run
        best_k = {}
        for (x, y), (t, o) in rings.items():
            kind = self.targets[(x, y)]["kind"]
            for s, k in cmb.get((x, y), {}).items():
                best_k[s] = max(best_k.get(s, 0), k)
            if kind == "tower":
                for s in o:
                    self.tower_hits[s] += 1
                    if self.pl(s):
                        self.award(self.pl(s), "tower", at=when(t))
                self.moment(f"🏯 {' & '.join(self.name_of(s) for s in sorted(o))} bring{'s' if len(o) == 1 else ''} down the TOWER!", "gold", "fanfare", at=when(t))
        for s, k in best_k.items():
            if k >= 3:
                self.moment(f"🔥 {self.name_of(s)}'s run strings {k} targets together: COMBO ×{k}!", "good", None, at=at)
            if k >= 4 and self.pl(s):
                self.award(self.pl(s), "combo", at=at)
        for (x, y), v in self.pieces.items():
            if v["kind"] != "pirate" or (x, y) not in falls:
                continue
            by = v["by"]
            f_t, _, o = falls[(x, y)]
            got = sum(1 for c, (t2, _, o2) in falls.items() if by in o2 and len(o2) > 1 and t2 >= f_t)
            got += sum(TARGETS[self.targets[c]["kind"]] + COMBO * (cmb[c][by] - 1) for c, (t2, o2) in rings.items() if by in o2 and len(o2) > 1 and t2 >= f_t)
            if len(o) > 1 and got >= 5:
                self.moment(f"🏴‍☠️ {self.name_of(by)}'s pirate rides along for +{got}!", "cool", None, at=when(f_t))
                if got >= 10 and self.pl(by):
                    self.award(self.pl(by), "pirate", at=at)
        counts = {}
        for (x, y), (t, d, o) in falls.items():
            for s in o:
                counts[s] = counts.get(s, 0) + 1
            piece = self.pieces.get((x, y))
            if piece and len(o) == 1 and piece["by"] not in o and pts.get(next(iter(o)), 0) > 0:
                s = next(iter(o))
                if self.pl(s) and not getattr(self, "_hj", {}).get((self.table_no, s)):
                    self.__dict__.setdefault("_hj", {})[(self.table_no, s)] = True
                    self.award(self.pl(s), "hijack", at=at)
        for s, c in counts.items():
            if c >= 30 and self.pl(s):
                self.award(self.pl(s), "long", at=at)
        if counts:
            s, c = max(counts.items(), key=lambda kv: (kv[1], -kv[0]))
            if c >= 20:
                self.moment(f"📏 {self.name_of(s)}'s run topples {c} dominoes!", "good", None, at=at)
        here = [i for i in range(n) if self.present(i)]
        r.add_log(f"💥 Table {self.table_no} topples! " + ", ".join(f"{self.name_of(i)} +{pts.get(i, 0)}" for i in sorted(here, key=lambda k: -pts.get(k, 0))) + ".", "big")
        self.history.append([pts.get(i, 0) for i in range(n)])
        self.__dict__.setdefault("tower_log", []).append(sorted(set().union(*[o for c, (t, o) in rings.items() if self.targets[c]["kind"] == "tower"])))
        self.skip = set()
        r.deadline = now + real_end + TOPPLE_PAD
        self.ready_at = now + real_end + TOPPLE_PAD

    def after_topple(self):
        r = self.room
        if getattr(self, "leave_pending", False):   # #1567 someone left mid-topple: end it now that the playback is over
            self.leave_pending = False
            left = r.contenders()
            if len(left) == 1 and r.phase == "playing":
                return r.finish(left[0], f"🏳️ Everyone else left — {left[0].name} wins!")
            if not left:
                return r.finish(None, "Everyone left.")
        here = [i for i in range(len(self.seats)) if self.present(i)]
        if not here:
            return r.finish(None, "Everyone left.")
        if self.stage == "topple":
            self.stage = "between"
            self.skip = set()
            r.deadline = time.time() + BETWEEN
            return
        if (self.table_no >= self.total or len(here) <= 1) and self.coop:
            goal = self.coop_goal() * self.total
            if self.team >= goal:
                return r.finish(None, f"🤝 The table wins together: {self.team} points (goal {goal})!", draw=True)
            return r.finish(None, f"🤝 {self.team} points together: {goal - self.team} short of the goal ({goal}). Again?", draw=True)
        if self.table_no >= self.total or len(here) <= 1:
            best = max(self.points[i] for i in here)
            tied = [i for i in here if self.points[i] == best]
            points_tied = len(tied) > 1
            if len(tied) > 1:
                tb = max(self.tower_hits[i] for i in tied)
                tied = [i for i in tied if self.tower_hits[i] == tb]
            if len(tied) > 1:
                hits = self.tower_hits[tied[0]]
                return r.finish(None, f"🤝 A tie on {best} points and {hits} tower hit{'s' if hits != 1 else ''} between {' & '.join(self.name_of(i) for i in tied)}.", draw=True)
            hits = self.tower_hits[tied[0]]
            detail = f"; {hits} tower hit{'s' if hits != 1 else ''} breaks the points tie" if points_tied else ""
            return r.finish(self.pl(tied[0]), f"🏆 {self.name_of(tied[0])} wins Domino Run with {best} points{detail}!")
        self.new_table()

    def on_timeout(self):
        r = self.room
        if self.stage in ("topple", "between"):
            return self.after_topple()
        if r.turn not in self.seats:
            return
        i = self.seats.index(r.turn)
        r.add_log(f"⏰ {self.name_of(i)} ran out of time: the rest of their dominoes go up by themselves.", "power")
        while self.stage == "build" and r.turn == self.seats[i]:
            x, y, axis, kind = self.plan(i, "easy")
            if (x, y) == (-1, -1):
                self.turn_k += 1
                self.begin()
                break
            self.place(i, x, y, axis, kind)

    def on_leave(self, p):
        r = self.room
        p.eliminated = True
        r.add_log(f"{p.name} left the table.")
        left = r.contenders()
        if (len(left) == 1 and r.phase == "playing") or not left:
            if self.stage == "topple":   # #1567 the table is still falling: the win waits for the playback to end
                self.leave_pending = True
                return
        if len(left) == 1 and r.phase == "playing":
            return r.finish(left[0], f"🏳️ Everyone else left — {left[0].name} wins!")
        if not left:
            return r.finish(None, "Everyone left.")
        if self.stage == "build" and r.turn == p.id:
            self.turn_k += 1
            self.begin()

    # -- view

    def meta(self, p):
        i = self.seat(p)
        if i is None or not hasattr(self, "points"):
            return ""
        return f"{self.points[i]} pts"

    def final_scores(self):
        return {pid: self.points[i] for i, pid in enumerate(self.seats)}

    def __setstate__(self, st):  # rooms saved before #175 had a block instead of a pirate, and no theme
        st.setdefault("pirate", [True] * len(st.get("seats", [])))
        st.setdefault("theme", "classic")
        st.setdefault("recent", [])
        st.setdefault("this_turn", [])
        st.setdefault("skip", set())
        st.setdefault("tower_log", [])
        n = len(st.get("seats", []))
        st.setdefault("slow", [0] * n)
        st.setdefault("unused", [0] * n)
        st.setdefault("team", 0)
        st.setdefault("seq", [])
        st.setdefault("gift_at", None)
        st.setdefault("gift_shown", True)
        st.setdefault("spin_round", 1)
        st.setdefault("mirror", False)
        self.__dict__.update(st)

    def view(self, p):
        i = self.seat(p)
        falls, rings, ends, airs = self.full() if self.stage == "build" else ({}, {}, [], {})
        reach = {}
        first_target = {}
        if self.stage == "build":
            for (x, y), (t, d, o) in falls.items():
                for s in o:
                    reach.setdefault(str(s), {"cells": [], "targets": []})["cells"].append([x, y])
            for (x, y), (t, o) in rings.items():
                for s in o:
                    reach.setdefault(str(s), {"cells": [], "targets": []})["targets"].append([x, y])
            for (x, y), by in combos(rings).items():
                for s, k in by.items():
                    if k == 1:
                        first_target[str(s)] = {"x": x, "y": y, "kind": self.targets[(x, y)]["kind"]}
        cur = self.order[self.turn_k % len(self.order)] if self.stage == "build" and self.order else None
        return {"domino": {
            "seats": self.seats, "me": i, "size": self.size, "table": self.table_no, "tables": self.total,
            "stage": self.stage, "round": min(self.build_round, self.turns), "turns": self.turns, "perTurn": PER_TURN,
            "placed": self.placed, "cur": cur,
            "pieces": [[x, y, v["axis"], v["kind"], v["by"]] for (x, y), v in self.pieces.items()],
            "targets": [[x, y, v["kind"], v["axis"]] for (x, y), v in self.targets.items()],
            "starters": [list(s) for s in self.starters],
            "points": self.points, "split": self.split, "pirate": self.pirate, "history": self.history,
            "preview": score_of(falls, rings, self.targets, {(x, y) for x, y, _, _ in self.starters}, airs, getattr(self, "seq", None)) if self.stage == "build" else None,
            "slowKit": getattr(self, "slow", [0] * len(self.seats)), "seq": getattr(self, "seq", []),
            "seqBy": sorted(seq_hit(rings, getattr(self, "seq", None))) if self.stage == "build" else [],
            "airs": [[x, y, sorted(o)] for (x, y), o in airs.items()],
            "spin": [[x, y] for (x, y), v in self.targets.items() if v.get("spin")],
            "giftIn": (max(0, (self.turns + 1) // 2 + 1 - self.build_round) if getattr(self, "gift_at", None) and not getattr(self, "gift_shown", True) else None),
            "contested": [[x, y, sorted(o)] for (x, y), (t, d, o) in falls.items() if len(o) > 1],
            "rules": {"coop": self.coop, "goal": self.coop_goal() if self.coop else None, "team": getattr(self, "team", 0),
                      "lean": bool(self.s.get("lean")), "unused": getattr(self, "unused", []), "mirror": bool(getattr(self, "mirror", False)),
                      "air": AIR_BONUS, "seqBonus": SEQ_BONUS, "fork": FORK_BONUS, "leanBonus": LEAN_BONUS,
                      "clock": self.s.get("clock", 0) if not self.room.settings.get("timer") else 0,
                      "teamPv": team_score(falls, rings, self.targets, {(x, y) for x, y, _, _ in self.starters}, airs, getattr(self, "seq", None)) if self.coop and self.stage == "build" else None},
            "reach": reach, "firstTarget": first_target,
            "combo": {str(s): max(by.values()) for s, by in self._combo_by_seat(rings).items()},
            "ends": [[x, y, d, sorted(o)] for x, y, d, o in ends if self.cell_free((x, y))],
            "recent": self.recent, "theme": THEMES.get(self.theme, THEMES["classic"])[0], "themeKey": self.theme or "classic",
            "topple": self.topple_res, "values": TARGETS, "comboStep": COMBO, "step": STEP,
            "towerLog": getattr(self, "tower_log", []), "towerHits": self.tower_hits,
            "undo": len(getattr(self, "this_turn", [])) if self.stage == "build" else 0,
            "skip": sorted(getattr(self, "skip", set())),
            "skipNeed": [k for k in range(len(self.seats)) if self.present(k) and not self.pl(k).bot],
            "timer": self.room.settings.get("timer") or (self.s.get("clock", 0) if self.s.get("clock", 0) in (20, 40) else 0),
            "readyIn": max(0.0, round(getattr(self, "ready_at", 0) - time.time(), 2)),
            "standings": self.standings() if self.stage == "between" and len(self.seats) > 1 else None,
        }}

    @staticmethod
    def _combo_by_seat(rings):
        out = {}
        for c, by in combos(rings).items():
            for s, k in by.items():
                out.setdefault(s, {})[c] = k
        return out

    # -- bots: try every square next to where their run (or a rival's) pushes, at every angle, and keep the best

    def ends(self, pieces=None):
        return topple(self.size, self.pieces if pieces is None else pieces, self.targets, self.starters)[2]

    def candidates(self, i, level):
        """Empty squares my run pushes into (and, for a blocker, the ones rivals' runs push into)."""
        mine, theirs = set(), set()
        for x, y, d, o in self.ends():
            if self.cell_free((x, y)):
                (mine if i in o else theirs).add((x, y))
        return mine, theirs

    def dist_value(self, i, pieces):
        """How close my run's live ends are to targets nobody has reached (a pull toward them)."""
        falls, rings, fr = topple(self.size, pieces, self.targets, self.starters)
        ends = [(x, y, d) for x, y, d, o in fr if i in o]
        free_t = [c for c in self.targets if c not in rings]
        if not ends or not free_t:
            return 0.0
        best = 0.0
        for (tx, ty) in free_t:
            tg = self.targets[(tx, ty)]
            v = TARGETS[tg["kind"]]
            for x, y, d in ends:
                dist = self.reach_dist(x, y, d, tx, ty, tg)
                best = max(best, v / (1 + dist) ** 1.3)
        return best

    @staticmethod
    def reach_dist(x, y, d, tx, ty, tg):
        """#834: squares from a run's end (x, y, pushing d) to a target. A gate or ramp only counts along its axis,
        so it's measured to the nearer of its two mouths, plus a step for every 45° the run still has to turn."""
        if tg["kind"] not in ("gate", "ramp"):
            return max(abs(tx - x), abs(ty - y))
        best = None
        for e in axis_dirs(tg["axis"]):          # the run arrives heading e, from the square behind the mouth
            ex, ey = DIRS[e]
            mx, my = tx - ex, ty - ey
            turn = min((d - e) % 8, (e - d) % 8)
            dist = max(abs(mx - x), abs(my - y)) + 1 + turn
            if (x, y) == (tx, ty):
                dist = 99
            best = dist if best is None else min(best, dist)
        return best

    def fork_value(self, i, c, pieces):
        """#835: a split is worth it when its two branches head for two different free targets."""
        falls, rings, fr = topple(self.size, pieces, self.targets, self.starters)
        if c not in falls:
            return -4.0
        free_t = [t for t in self.targets if t not in rings]
        heads = [(x, y, d) for x, y, d, o in fr if i in o and max(abs(x - c[0]), abs(y - c[1])) <= 1]
        aims = set()
        for x, y, d in heads:
            near = min(free_t, key=lambda t: self.reach_dist(x, y, d, t[0], t[1], self.targets[t]), default=None)
            if near and self.reach_dist(x, y, d, near[0], near[1], self.targets[near]) <= 5:
                aims.add(near)
        return 3.0 if len(aims) >= 2 else -4.0

    def options(self, i, level, pieces):
        """[(value, (x, y, axis, kind), pieces after)] for every placement worth a look, on the table `pieces`."""
        rng = self.rng   # #1564 the room's rng, not the global one
        n = len(self.seats)
        ends = topple(self.size, pieces, self.targets, self.starters)[2]
        free = lambda c: self.cell_free(c) and c not in pieces
        mine = {(x, y) for x, y, d, o in ends if i in o and free((x, y))}
        theirs = {(x, y) for x, y, d, o in ends if i not in o and free((x, y))}
        base = self.preview(pieces)
        others = lambda pv: max([pv.get(s, 0) for s in range(n) if s != i] + [0])
        kinds = (["domino"] + (["split"] if self.split[i] and level != "easy" else []) + (["pirate"] if self.pirate[i] else [])
                 + (["slow"] if getattr(self, "slow", None) and self.slow[i] and level == "hard" else []))
        # with nowhere left to build (or, for a hard bot, always) look at rivals' paths: a side-on domino stops a run
        rival_cells = theirs if level != "easy" or not mine or (self.pirate[i] and rng.random() < 0.3) else set()
        out = []
        for c in list(mine) + list(rival_cells - mine):
            for kind in kinds:
                if kind in ("pirate", "slow") and c not in rival_cells:
                    continue
                if kind == "domino" and c not in mine and level == "normal" and mine:
                    continue
                for axis in range(4):
                    trial = dict(pieces)
                    trial[c] = {"axis": axis, "kind": kind, "by": i}
                    pv = self.preview(trial)
                    gain = pv.get(i, 0) - base.get(i, 0)
                    rivals = others(pv) - others(base)
                    v = gain * 3 + (self.dist_value(i, trial) if level != "easy" else 0) * 2
                    v -= rivals * {"hard": 0.8, "normal": 0.4}.get(level, 0)
                    if kind == "split":
                        v += self.fork_value(i, c, trial) if level != "easy" else -4    # save it for a real fork
                    if kind == "pirate":
                        # it pays what the rival's run still does after it (already in `gain`); hold a weak one
                        if gain < 5:
                            v -= 2 if self.build_round < self.turns else -1      # play it while it can still pay
                        v += 3      # a rival's tip that is now mine too: the run so far is theirs, the rest ours
                    v += rng.uniform(0, {"easy": 6, "normal": 4, "hard": 0.3}.get(level, 4))
                    out.append((v, (c[0], c[1], axis, kind), trial))
        return out

    def plan(self, i, level):
        """(x, y, axis, kind) for one domino, or (-1, -1, 0, '') if there's nowhere to put one."""
        opts = self.options(i, level, self.pieces)
        if not opts:
            free = [(x, y) for x in range(self.size) for y in range(self.size) if self.cell_free((x, y))]
            if not free:
                return -1, -1, 0, ""
            c = self.rng.choice(free)   # #1564 the room's rng, so a table replays the same
            return c[0], c[1], self.rng.randrange(4), "domino"
        if level == "hard" and self.placed < PER_TURN - 1:
            # look one domino further: the best pair beats the best single
            opts.sort(key=lambda o: -o[0])
            best, best_v = opts[0][1], -math.inf
            for v, move, trial in opts[:6]:
                nxt = self.options(i, "normal", trial)
                v2 = max((o[0] for o in nxt), default=0.0)
                if v + 0.7 * v2 > best_v:
                    best, best_v = move, v + 0.7 * v2
            return best
        return max(opts, key=lambda o: o[0])[1]

    def bot_ready(self):
        if self.stage != "build":
            return False
        p = self.room.players.get(self.room.turn)
        return bool(p and p.bot)

    def bot_turn(self, p):
        i = self.seat(p)
        x, y, axis, kind = self.plan(i, p.bot)
        if (x, y) == (-1, -1):
            self.turn_k += 1
            return self.begin()
        if self.s.get("lean") and p.bot != "easy" and self.build_round >= 2:
            trial = dict(self.pieces)
            trial[(x, y)] = {"axis": axis, "kind": kind, "by": i}
            if self.preview(trial).get(i, 0) <= self.preview().get(i, 0) and self.dist_value(i, trial) <= self.dist_value(i, self.pieces):
                return self.lean_done(i)
        self.place(i, x, y, axis, kind)
        if self.room.turn == p.id:
            self.room.bot_at = time.time() + 0.5
