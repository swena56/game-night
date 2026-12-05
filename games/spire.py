"""Spire Siege: real-time falling-block battle on a cylindrical tower.

Each player's browser runs its own tower; the server routes attacks, shows everyone's
boards and decides who's still standing. Bots run their towers here, server-side.

Rules: pieces (2-, 3- and 5-block shapes, or an all-4-block set) fall onto a 12-column ring that wraps around.
Filling a whole ring clears it. Clearing 2+ rings at once (or chaining clears) sends junk
rings to a random rival. Power cells trigger when their ring clears: ⚡ surge (rivals fall
faster), 🛡️ shield (blocks the next junk), 💣 blast (removes your bottom two rings).
A block locking above the top of the tower knocks you out. Last spire standing wins."""
import time

from .base import Game, GameError

W, H, BUFFER = 12, 18, 5
SHAPES = {
    "a": [(0, 0), (1, 0)],                          # domino
    "b": [(0, 0), (1, 0), (2, 0)],                  # straight three
    "c": [(0, 0), (1, 0), (0, 1)],                  # corner three
    "d": [(0, 0), (1, 0), (0, 1), (1, 1), (0, 2)],  # P five
    "e": [(0, 0), (2, 0), (0, 1), (1, 1), (2, 1)],  # U five
    "f": [(0, 0), (1, 0), (2, 0), (1, 1), (1, 2)],  # T five
    "g": [(0, 0), (1, 0), (1, 1), (1, 2), (2, 2)],  # S five
    # the 4-block set ("j" is taken by junk)
    "h": [(0, 0), (1, 0), (2, 0), (3, 0)],          # straight four
    "i": [(0, 0), (1, 0), (0, 1), (1, 1)],          # square
    "k": [(0, 0), (1, 0), (2, 0), (1, 1)],          # T four
    "l": [(0, 0), (1, 0), (1, 1), (2, 1)],          # S four
    "m": [(1, 0), (2, 0), (0, 1), (1, 1)],          # Z four
    "n": [(0, 0), (1, 0), (2, 0), (0, 1)],          # J four
    "o": [(0, 0), (1, 0), (2, 0), (2, 1)],          # L four
    "w": [(0, 0)],                                  # #2163.3 the wildcard: one block, anywhere
}
PIECE_SETS = {"mixed": "abcdefg", "four": "hiklmno"}
POWERS = {"1": "surge", "2": "shield", "3": "blast"}
ROW_CHARS = set(".jq") | set(SHAPES) | set(POWERS)   # q: the rotating obstacle ring (#2163.13)
MARATHON_GOALS = (10, 20, 30, 45, 60)
SOLO_MILESTONES = (10, 25, 50, 75, 100)
MARATHON_SECS = 300
PUZZLES = [   # #2163.8 preset towers: clear `goal` rings with at most `pieces` pieces (rows from the bottom)
    {"name": "First steps", "goal": 2, "pieces": 4, "rows": ["jjjjj..jjjjj", "jjjjjj..jjjj"]},
    {"name": "Seam stitch", "goal": 2, "pieces": 4, "rows": [".jjjjjjjjjj.", "..jjjjjjjj.."]},
    {"name": "Staircase", "goal": 3, "pieces": 6, "rows": ["jjjjjjjjj...", "jjjjjjjjjj..", "jjjjjjjjjjj."]},
    {"name": "Twin wells", "goal": 3, "pieces": 6, "rows": ["jj.jjjjjj.jj", "jj.jjjjjj.jj", "jj.jjjjjj.jj"]},
    {"name": "The comb", "goal": 2, "pieces": 6, "rows": ["j.j.j.j.j.j.", "jjjjjjjjjjj."]},
]
SPEEDS = {"chill": 1.0, "normal": 0.75, "fast": 0.5}
SURGE_SECS = 8
# the speed-up (#65): seconds per level (0: none), drop-time factor per level, quickest drop (s), bots' pace factor
RAMPS = {
    "gentle": {"every": 45, "factor": 0.88, "floor": 0.2, "bot": 0.93},
    "steady": {"every": 30, "factor": 0.85, "floor": 0.06, "bot": 0.9},
    "off": {"every": 0, "factor": 1, "floor": 0.06, "bot": 1},
}
POWER_CHANCE = 1 / 8
FOCUS_SECS = 20.0


def attack_for(rings, combo):
    if not rings:
        return 0
    base = {1: 0, 2: 1, 3: 2}.get(rings, 4)
    return base + (1 if combo >= 2 else 0)


def rotations(cells):
    out, cur = [], cells
    for _ in range(4):
        min_x = min(x for x, _ in cur)
        min_y = min(y for _, y in cur)
        norm = sorted((x - min_x, y - min_y) for x, y in cur)
        if norm not in out:
            out.append(norm)
        cur = [(y, -x) for x, y in cur]
    return out


ROTATIONS = {k: rotations(v) for k, v in SHAPES.items()}


class Tower:
    """Server-side tower for bots (and stand-ins for players who dropped out)."""

    def __init__(self, rng, rows=None, flat=False):
        self.rng = rng
        self.flat = flat  # a flat well has side walls instead of wrapping around
        self.grid = [[None] * W for _ in range(H + BUFFER)]
        if rows:
            for y in range(H):
                for x in range(W):
                    ch = rows[y * W + x]
                    self.grid[y][x] = None if ch == "." else ch
        self.combo = 0
        self.shield = 0
        self.dead = False

    def fits(self, cells, px, py, grid=None):
        g = grid or self.grid
        for dx, dy in cells:
            y = py + dy
            if self.flat and not 0 <= px + dx < W:
                return False
            if y < 0 or y >= H + BUFFER or g[y][(px + dx) % W]:
                return False
        return True

    def drop_y(self, cells, px, grid=None):
        y = H
        if not self.fits(cells, px, y, grid):
            return None
        while self.fits(cells, px, y - 1, grid):
            y -= 1
        return y

    @staticmethod
    def clear(grid):
        full = [y for y in range(len(grid)) if all(grid[y])]
        powers = [POWERS[c] for y in full for c in grid[y] if c in POWERS]
        for y in reversed(full):
            del grid[y]
            grid.append([None] * W)
        return len(full), powers

    def add_junk(self, n):
        gap = self.rng.randrange(W)
        for _ in range(n):
            self.grid.insert(0, [None if x == gap else "j" for x in range(W)])
            self.grid.pop()
        if self.overflow():   # #2033: the same top line a locked piece is judged by
            self.dead = True

    def blast(self):
        """Remove the bottom two rings; power cells in them go off (#2037)."""
        powers = [POWERS[c] for y in range(2) for c in self.grid[y] if c in POWERS]
        for _ in range(2):
            del self.grid[0]
            self.grid.append([None] * W)
        return powers

    def overflow(self):
        return any(any(row) for row in self.grid[H:])

    def rows(self):
        return "".join(c or "." for y in range(H) for c in self.grid[y])

    def evaluate(self, grid, lines):
        heights = []
        holes = 0
        for x in range(W):
            h = 0
            for y in range(H + BUFFER - 1, -1, -1):
                if grid[y][x]:
                    h = y + 1
                    break
            heights.append(h)
            holes += sum(1 for y in range(h) if not grid[y][x])
        bump = sum(abs(heights[x] - heights[(x + 1) % W]) for x in range(W - 1 if self.flat else W))
        top = max(heights)
        line_bonus = 0.9 * lines + (0.6 * (lines - 1) ** 2 if lines >= 2 else 0.0)
        return -0.51 * sum(heights) + line_bonus - 0.5 * holes - 0.18 * bump - (8 if top >= H - 2 else 0)

    def best_move(self, kind, level):
        return self.scored_move(kind, level)[0]

    def scored_move(self, kind, level):
        """(cells, x, y) of the best place for this piece, and how good it is."""
        noise = {"easy": 2.5, "normal": 0.6, "hard": 0.0}[level]
        best, best_score = None, -1e9
        for cells in ROTATIONS[kind]:
            for px in range(W):
                py = self.drop_y(cells, px)
                if py is None:
                    continue
                g = [row[:] for row in self.grid]
                for dx, dy in cells:
                    g[py + dy][(px + dx) % W] = kind
                lines, powers = self.clear(g)
                score = self.evaluate(g, lines) + self.rng.uniform(0, noise)
                if level == "hard":   # (#1313) trigger power cells and avoid burying uncleared ones
                    score += 1.6 * len(powers)
                    cols = {(px + dx) % W for dx, _ in cells}
                    buried = sum(1 for cx in cols for ry in range(min(py, H)) if g[ry][cx] in POWERS and any(g[above][cx] for above in range(ry + 1, H)))
                    score -= 0.45 * buried
                if score > best_score:
                    best, best_score = (cells, px, py), score
        return best, best_score


class Spire(Game):
    id = "spire"
    solo_bots = 2
    category = "action"
    howto = [
        'Pieces fall onto a tower that wraps all the way around.',
        '← → move around the tower, ↑ rotate, Space drops. On phones: swipe, tap, swipe down.',
        'Fill a whole ring to clear it and earn one upgrade choice per ring: 🛡️ Reinforce blocks one incoming junk attack; ⚡ Focus slows your falling pieces by 18% for 20 seconds. The choice pauses your next piece until you spend it.',
        '✨ Clear your whole tower in one go and every rival gets junk. Clear 2+ at once to send junk rings to a rival. Junk sent to you waits 3 s on the 🧱 meter: clear rings to block it.',
        '🎯 Send junk to a rival and if their spire topples within 25 seconds, you get the credit and a free upgrade.',
        'Glowing power cells: ⚡ speed rivals up, 🛡️ block junk, 💣 blast your bottom rings.',
        'Hold (C, Shift, ⇄ or swipe up) parks the falling piece for later, once per piece.',
        'The default board is a 🧱 flat well. Pick 🗼 Tower for the 3D ring that wraps around, ⚡ Power cells for surges, shields and blasts, or the 🧩 Mixed set (2, 3 and 5 blocks).',
    ]
    name = "Spire Siege"
    icon = "🗼"
    blurb = ("Real-time 3D block battle on a spinning tower. Fill a ring to clear it, clear several "
             "at once to bury your rivals in junk. Last spire standing wins.")
    min_players = 1
    max_players = 6
    replayable = False
    badges = {**Game.badges, "quad": ("🗼", "Four at once", "Clear four rings with one piece"),
              "perfect": ("✨", "Perfect clear", "Clear your whole tower with one piece")}
    record_defaults = {"mode": "battle", "obstacle": False}   # #2163
    settings_schema = {
        "speed": ("Start speed", [("chill", "🐢 Chill"), ("normal", "Normal"), ("fast", "🔥 Fast")], "normal"),
        # #2443: a flat well with no power cells is the default; the 3D tower and powers are opt-in
        "powers": ("Power cells", [(False, "Off"), (True, "On (⚡🛡️💣)")], False),
        "board": ("Board", [("flat", "🧱 Flat well (side walls)"), ("tower", "🗼 Tower (wraps around)")], "flat"),
        "pieces": ("Pieces", [("four", "🟦 4 blocks each"), ("mixed", "🧩 Mixed (2, 3 and 5 blocks)")], "four"),
        "ramp": ("Speed-up", [("gentle", "🌱 Gentle (every 45 s, with a top speed)"), ("steady", "📈 Steady (every 30 s, no limit)"),
                              ("off", "⏸️ Off (start speed all game)")], "gentle"),
        "aim": ("Junk goes to", [("random", "🎲 A random rival"), ("leader", "👑 The leader (comeback)"), ("choose", "🎯 Whoever you pick")], "random"),
        "mode": ("Play", [("battle", "⚔️ Battle"), ("coop", "🤝 Co-op: clear a shared number of rings"),
                          ("marathon", "🏃 Marathon: goals, no knock-outs (5 min)"), ("puzzle", "🧩 Puzzle: preset towers, few pieces"),
                          ("practice", "🧪 Practice: no speed-up, no junk, a fallen tower just resets")], "battle"),
        "obstacle": ("🔄 Obstacle ring", [(False, "Off"), (True, "On: a ring of stone that turns around the tower")], False),
    }

    def mode(self):
        v = self.s.get("mode", "battle")
        return v if v in ("battle", "coop", "marathon", "puzzle", "practice") else "battle"

    def coop_target(self):
        return 12 * len(self.seats)

    def start(self, seated, rng):
        self.rng = rng
        self.seed = rng.getrandbits(30)
        self.t0 = time.time() + 3.5  # countdown
        self.seats = [p.id for p in seated]
        self.eid = 0
        self.best_chain = None       # #2163.14 the biggest clear of the match, to replay at the end
        self.puzzle = None
        if self.mode() == "puzzle":
            self.puzzle = dict(rng.choice(PUZZLES))
        for p in seated:
            g = p.g
            g.rows, g.rings, g.sent, g.shield = "." * (W * H), 0, 0, 0
            g.goal_i, g.falls, g.target_id = 0, 0, None
            if self.puzzle:
                g.rows = "".join(self.puzzle["rows"]).ljust(W * H, ".")
            elif self.s.get("obstacle") and self.s.get("board") != "flat":
                g.rows = ("." * (W * 3) + "".join("q" if x % 3 else "." for x in range(W))).ljust(W * H, ".")
            g.events, g.applied, g.tower, g.surge_until = [], 0, None, 0
            g.upgrade_tokens, g.focus_until, g.upgrade_pick = 0, 0.0, 0
            g.next_at = self.t0 + rng.uniform(0.6, 1.2)
        r = self.room
        r.turn = r.deadline = None
        r.bot_at = 0
        r.add_log("🗼 Spire Siege! Fill a whole ring to clear it — clear several at once to send junk.", "big")
        m = self.mode()
        if m == "coop":
            r.add_log(f"🤝 Co-op: clear {self.coop_target()} rings between you.", "info")
        elif m == "marathon":
            r.add_log(f"🏃 Marathon: {MARATHON_SECS // 60} minutes, goals at {', '.join(map(str, MARATHON_GOALS))} rings. A fallen spire rebuilds (−3 rings).", "info")
            r.deadline = time.time() + 3.5 + MARATHON_SECS
        elif m == "puzzle":
            r.add_log(f"🧩 Puzzle “{self.puzzle['name']}”: clear {self.puzzle['goal']} rings with {self.puzzle['pieces']} pieces.", "info")

    def on_timeout(self):
        r = self.room
        if self.mode() != "marathon" or r.phase != "playing":
            return
        live = [self.room.players[i] for i in self.seats if i in self.room.players]
        best = max(live, key=lambda o: (o.g.goal_i, o.g.rings))
        ties = [o for o in live if (o.g.goal_i, o.g.rings) == (best.g.goal_i, best.g.rings)]
        if len(ties) > 1 or len(self.seats) == 1:
            return r.finish(None, f"🏃 Marathon over: {', '.join(f'{o.name} {o.g.rings}' for o in live)} rings.", draw=True)
        r.finish(best, f"🏃 {best.name} wins the marathon with {best.g.rings} rings!")

    def ramp(self):
        """How the drop speeds up (#65): a level every `every` seconds, each one `factor` times the last, never
        quicker than `floor` seconds a row. "steady" is the old curve; rooms saved before the setting get it."""
        if self.mode() in ("practice", "puzzle"):
            return RAMPS["off"]
        return RAMPS[self.s.get("ramp", "steady")]

    def level(self):
        every = self.ramp()["every"]
        return max(0, int((time.time() - self.t0) // every)) if every else 0

    # -- actions from players' browsers

    def act(self, p, a):
        t = a.get("type")
        if p.id not in self.seats or p.eliminated:
            raise GameError("You're out of this round.")
        if t == "board":
            rows = a.get("rows")
            if not isinstance(rows, str) or len(rows) != W * H or not set(rows) <= ROW_CHARS:
                raise GameError("Bad board.")
            p.g.rows = rows
            p.g.shield = max(0, min(9, int(a.get("shield") or 0)))
            return self.quiet_boards()
        if t == "clear":
            rings, combo = a.get("rings"), a.get("combo")
            powers = [x for x in a.get("powers") or [] if x in POWERS.values()][:12]
            if not (isinstance(rings, int) and 1 <= rings <= 5 and isinstance(combo, int) and 0 <= combo <= 50):
                raise GameError("Bad clear.")
            p.g.rings += rings
            p.g.upgrade_tokens = getattr(p.g, "upgrade_tokens", 0) + rings
            self.chain_record(p, rings, combo, a)
            self.goals(p)
            if self.room.phase != "playing":
                return
            # #2163.4 / .10 / .18: the golden floor doubles a clear's junk; a clear right after a hold, or one made
            # by a piece across the seam, sends one more
            bonus = (1 if a.get("held") is True else 0) + (1 if a.get("seam") is True else 0)
            if a.get("gold") is True:
                bonus += attack_for(rings, combo) or 1
            if a.get("perfect") is True and rings >= 1:
                return self.perfect_clear(p, rings, combo, powers)
            return self.on_clear(p, rings, combo, powers, bonus)
        if t == "target":
            if self.s.get("aim") != "choose":
                raise GameError("Junk goes where the settings say in this game.")
            tid = a.get("pid")
            if tid is not None and (tid not in self.seats or tid == p.id):
                raise GameError("Pick a rival.")
            p.g.target_id = tid
            return
        if t == "solved":
            if self.mode() != "puzzle" or p.g.rings < self.puzzle["goal"]:
                raise GameError("Not solved yet.")
            return self.room.finish(p, f"🧩 {p.name} solves “{self.puzzle['name']}”!")
        if t == "upgrade":
            choice = a.get("choice")
            if choice == "delay":                       # #2163.16 junk waits longer instead of being blocked
                if getattr(p.g, "upgrade_tokens", 0) < 1:
                    raise GameError("Clear a ring before choosing an upgrade.")
                p.g.upgrade_tokens -= 1
                self.room.add_log(f"⏳ {p.name} slows the junk coming their way.", "power")
                return
            if choice not in ("shield", "focus"):
                raise GameError("Choose a shield or focus upgrade.")
            if getattr(p.g, "upgrade_tokens", 0) < 1:
                raise GameError("Clear a ring before choosing an upgrade.")
            p.g.upgrade_tokens -= 1
            if choice == "shield":
                p.g.shield += 1
                self.room.add_log(f"🛡️ {p.name} reinforced their spire.", "power")
            else:
                p.g.focus_until = max(time.time(), getattr(p.g, "focus_until", 0.0)) + FOCUS_SECS
                self.room.add_log(f"⚡ {p.name} focused: their pieces fall more slowly for {FOCUS_SECS:.0f}s.", "power")
            return
        if t == "topout":
            return self.knock_out(p)
        raise GameError("Unknown action.")

    BOUNTY_SECS = 25.0   # 🎯 a spire that topples within this long of taking junk pays its attacker an upgrade token

    def send(self, o, event, by=None):
        if by is not None and event.get("kind") == "junk":
            o.g.last_hit = (by.id, time.time())
        self.eid += 1
        o.g.events = (o.g.events + [{**event, "id": self.eid}])[-30:]

    PERFECT_JUNK = 2  # ✨ a perfect clear lands this much junk on every rival, on top of the clear's own attack

    def perfect_clear(self, p, rings, combo, powers):
        """✨ The tower is empty after this piece: every rival gets junk and the table hears about it."""
        r = self.room
        self.award(p, "perfect")
        foes = [o for o in r.contenders() if o.id != p.id]
        for o in foes:
            self.send(o, {"kind": "junk", "n": self.PERFECT_JUNK, "from": p.name}, by=p)
            p.g.sent += self.PERFECT_JUNK
        self.moment(f"✨ {p.name}: PERFECT CLEAR", "gold", "fanfare")
        if foes:
            r.add_log(f"✨ {p.name} cleared the whole tower → {self.PERFECT_JUNK} junk at everyone!", "power")
        self.on_clear(p, rings, combo, powers)

    def chain_record(self, p, rings, combo, a):
        """#2163.14: keep the biggest clear (rings × combo) with the tower just before it, to replay at the end."""
        before = a.get("before")
        cells = a.get("cells")
        if not (isinstance(before, str) and len(before) == W * H and set(before) <= ROW_CHARS):
            return
        if not (isinstance(cells, list) and 1 <= len(cells) <= 5 and all(isinstance(c, list) and len(c) == 2 and all(isinstance(v, int) for v in c) for c in cells)):
            return
        size = rings * max(1, combo)
        if self.best_chain and size <= self.best_chain["size"]:
            return
        self.best_chain = {"pid": p.id, "name": p.name, "rings": rings, "combo": combo, "size": size, "before": before,
                           "cells": cells, "kind": a.get("kind") if a.get("kind") in SHAPES else "a"}

    def goals(self, p):
        r = self.room
        m = self.mode()
        if m == "marathon":
            while p.g.goal_i < len(MARATHON_GOALS) and p.g.rings >= MARATHON_GOALS[p.g.goal_i]:
                p.g.goal_i += 1
                self.moment(f"🏃 {p.name} reaches {MARATHON_GOALS[p.g.goal_i - 1]} rings!", "good", "good")
                if p.g.goal_i == len(MARATHON_GOALS):
                    return r.finish(p, f"🏃 {p.name} completes every marathon goal!")
        elif m == "coop":
            total = sum(r.players[i].g.rings for i in self.seats if i in r.players)
            if total >= self.coop_target():
                return r.finish(None, f"🤝 Together you cleared {total} rings: the siege is won!", team_winner_ids=list(self.seats))
        elif len(self.seats) == 1 and m != "puzzle":   # (#1312) solo milestone ring targets
            si = getattr(p.g, "solo_goal", 0)
            while si < len(SOLO_MILESTONES) and p.g.rings >= SOLO_MILESTONES[si]:
                si += 1
                p.g.solo_goal = si
                self.moment(f"🗼 Milestone: {SOLO_MILESTONES[si - 1]} rings!", "good", "good")

    def on_clear(self, p, rings, combo, powers, bonus=0):
        r = self.room
        if p.bot:
            # Bots spend each ring reward automatically, prioritizing shield when their stack is high (#1314).
            high = getattr(p.g, "tower", None) and any(any(row) for row in p.g.tower.grid[H * 2 // 3:H])
            for _ in range(rings):
                if not high and getattr(p.g, "upgrade_pick", 0) % 2:
                    p.g.focus_until = max(time.time(), getattr(p.g, "focus_until", 0.0)) + FOCUS_SECS  # saved games predate focus
                else:
                    p.g.shield += 1
                    if getattr(p.g, "tower", None):
                        p.g.tower.shield = p.g.shield
                p.g.upgrade_pick = getattr(p.g, "upgrade_pick", 0) + 1
        if rings >= 4:
            self.award(p, "quad")
        foes = [o for o in r.contenders() if o.id != p.id]
        if self.mode() in ("coop", "practice", "puzzle"):
            foes = []                               # nobody to attack
        attack = attack_for(rings, combo) + bonus
        if attack and foes:
            pick = r.players.get(getattr(p.g, "target_id", None))
            if self.s.get("aim") == "choose" and pick in foes:
                target = pick
            elif self.s.get("aim") == "leader":
                # 👑 comeback: junk lands on whoever has cleared the most rings (a tie is settled at random)
                top = max(o.g.rings for o in foes)
                target = self.rng.choice([o for o in foes if o.g.rings == top])
            else:
                target = self.rng.choice(foes)
            self.send(target, {"kind": "junk", "n": attack, "from": p.name}, by=p)
            p.g.sent += attack
            if attack >= 2:
                r.add_log(f"🗼 {p.name} cleared {rings} ring{'s' * (rings > 1)}"
                          f"{f' (combo ×{combo})' if combo >= 2 else ''} → {attack} junk at {target.name}!", "question")
        # #2022: several of one power in a clear all count (surges add up their time)
        surges, shields, blasts = powers.count("surge"), powers.count("shield"), powers.count("blast")
        if surges and foes:
            for o in foes:
                self.send(o, {"kind": "surge", "secs": SURGE_SECS * surges, "from": p.name})
            r.add_log(f"⚡ {p.name} triggered a{' ×' + str(surges) if surges > 1 else ''} surge — everyone else falls faster for {SURGE_SECS * surges}s!", "power")
        if shields:
            r.add_log(f"🛡️ {p.name} raised {'a shield' if shields == 1 else f'{shields} shields'}.", "power")
        if blasts:
            r.add_log(f"💣 {p.name} blasted away {2 * blasts} rings.", "power")

    def knock_out(self, p):
        r = self.room
        if p.eliminated:
            return
        if self.mode() in ("marathon", "practice") and r.phase == "playing":
            # 🏃 no knock-outs: the spire rebuilds from nothing (a marathon costs 3 rings)
            p.g.falls = getattr(p.g, "falls", 0) + 1
            if self.mode() == "marathon":
                p.g.rings = max(0, p.g.rings - 3)
            p.g.rows = "." * (W * H)
            self.send(p, {"kind": "reset"})
            r.add_log(f"🔁 {p.name}'s spire fell and rebuilds{' (−3 rings)' if self.mode() == 'marathon' else ''}.", "info")
            if p.bot and getattr(p.g, "tower", None):
                p.g.tower = None
            return
        if self.mode() == "puzzle" and r.phase == "playing":
            p.eliminated = True
            return r.finish(None, f"🧩 Out of pieces: “{self.puzzle['name']}” stays unsolved. Try again!")
        p.eliminated = True
        left = r.contenders()
        r.add_log(f"💥 {p.name}'s spire toppled with {p.g.rings} rings cleared!", "big")
        hit = getattr(p.g, "last_hit", None)
        killer = r.players.get(hit[0]) if hit and time.time() - hit[1] <= self.BOUNTY_SECS else None
        if killer and killer.id in self.seats and not killer.eliminated and killer.id != p.id:
            killer.g.upgrade_tokens = getattr(killer.g, "upgrade_tokens", 0) + 1
            if killer.bot:   # bots spend it straight away, as they do ring rewards
                killer.g.shield += 1
                killer.g.upgrade_tokens -= 1
                if getattr(killer.g, "tower", None):
                    killer.g.tower.shield = killer.g.shield
            self.moment(f"🎯 {killer.name} finishes {p.name}'s spire: +1 upgrade!", "gold", "fanfare")
        else:
            self.moment(f"💥 {p.name}'s spire toppled!", "bad", "boom")
        if len(self.seats) == 1:
            r.finish(None, f"🗼 Your spire fell after {p.g.rings} rings. Try to beat it!")
        elif len(left) == 1:
            r.finish(left[0], f"🏆 {left[0].name} has the last spire standing!")
        elif not left:
            r.finish(None, "Every spire fell.")
        elif len(left) == 2 and len(self.seats) >= 3:
            self.moment(f"⚔️ Duel: {left[0].name} vs {left[1].name}!", "gold", "alarm")

    def on_leave(self, p):
        self.knock_out(p)

    # -- bots: each places a piece on its own clock

    def bot_ready(self):
        now = time.time()
        return any(o.bot and now >= o.g.next_at for o in self.room.contenders())

    def bot_tick(self):
        now = time.time()
        r = self.room
        before = (r._eid, r.phase, sum(o.g.rings for o in r.contenders()))
        for o in r.contenders():
            if o.bot and now >= o.g.next_at and r.phase == "playing":
                self.bot_step(o, now)
        # a bot that only placed a piece changes nothing but its board: no full broadcast (#78)
        if r.phase == "playing" and before == (r._eid, r.phase, sum(o.g.rings for o in r.contenders())):
            self.quiet_boards()

    def boards(self):
        out = {}
        for i in self.seats:
            o = self.room.players.get(i)
            if o:
                out[i] = {"rows": o.g.rows, "rings": o.g.rings, "sent": o.g.sent,
                          "shield": o.g.shield, "alive": not o.eliminated}
        return out

    def quiet_boards(self):
        """Boards change several times a second late in a game. Re-sending every player's full view
        each time (and re-rendering every page) made long games lag (#78): send just the boards on
        the fast channel, and skip the full broadcast."""
        self.room.push_fast({"boards": self.boards()})
        self.room.no_bump = True

    def bot_step(self, o, now):
        g = o.g
        if g.tower is None:
            g.tower = Tower(self.rng, g.rows, self.s.get("board") == "flat")
            g.tower.shield = g.shield
            g.applied = max([e["id"] for e in g.events], default=0)  # a stand-in starts fresh
        t = g.tower
        for ev in g.events:
            if ev["id"] <= g.applied:
                continue
            g.applied = ev["id"]
            if ev["kind"] == "junk":
                if t.shield:
                    t.shield -= 1
                else:
                    t.add_junk(ev["n"])
            elif ev["kind"] == "surge":
                g.surge_until = now + ev["secs"]
        if t.dead:
            return self.knock_out(o)
        kind = self.rng.choice(PIECE_SETS[self.s.get("pieces", "mixed")])
        held = getattr(g, "held", None)
        if o.bot != "easy":
            # like a player with the ⇄ hold slot: park the first piece, then play whichever of the
            # new piece and the parked one fits better, keeping the other for later
            if held is None:
                g.held = kind
                g.next_at = now + 0.3
                return
            move, score = t.scored_move(kind, o.bot)
            other, other_score = t.scored_move(held, o.bot)
            if other and (not move or other_score > score):
                g.held, kind, move = kind, held, other   # #2032: reuse the move already worked out
        else:
            move = t.best_move(kind, o.bot)
        if not move:
            return self.knock_out(o)
        cells, px, py = move
        high = any(any(row) for row in t.grid[H * 2 // 3:H])  # the comeback rule, as for people
        power_at = self.rng.randrange(len(cells)) if self.s["powers"] and self.rng.random() < POWER_CHANCE * (2 if high else 1) else None
        for i, (dx, dy) in enumerate(cells):
            t.grid[py + dy][(px + dx) % W] = self.rng.choice(list(POWERS)) if i == power_at else kind
        lines, powers = t.clear(t.grid)
        t.combo = t.combo + 1 if lines else 0
        # #2022: every power cell counts (two shields → two shields); #2037: a blast sets off the cells it removes
        blasts = powers.count("blast")
        while blasts:
            blasts -= 1
            extra = t.blast()
            powers += extra
            blasts += extra.count("blast")
        t.shield += powers.count("shield")
        g.rows, g.shield = t.rows(), t.shield
        if lines:
            g.rings += lines
            self.on_clear(o, lines, t.combo, powers)
        if t.overflow():
            return self.knock_out(o)
        pace = {"easy": 1.6, "normal": 1.05, "hard": 0.62}[o.bot] * (self.ramp()["bot"] ** self.level())
        if now < getattr(g, "focus_until", 0.0):
            pace *= 1.18
        if now < g.surge_until:
            pace *= 0.6
        g.next_at = now + max(0.25, pace * self.rng.uniform(0.85, 1.2))

    # -- view

    def meta(self, p):
        if not hasattr(p.g, "rings"):
            return ""
        return f"🗼 {p.g.rings} rings" + (" · 🛡️" * min(1, p.g.shield))

    def final_scores(self):
        return {i: self.room.players[i].g.rings for i in self.seats if i in self.room.players}

    def view(self, p):
        now = time.time()
        boards = self.boards()
        mine = p.id in self.seats
        return {"spire": {
            "W": W, "H": H, "buffer": BUFFER, "seed": self.seed + (self.seats.index(p.id) if mine else 0),
            "startIn": max(0.0, self.t0 - now), "elapsed": max(0.0, now - self.t0),
            "speed": SPEEDS[self.s["speed"]], "ramp": self.ramp(), "powers": self.s["powers"], "surgeSecs": SURGE_SECS,
            "flat": self.s.get("board") == "flat", "pieces": PIECE_SETS[self.s.get("pieces", "mixed")], "boards": boards, "events": p.g.events if mine else [], "playing": mine and not p.eliminated,
            "upgrade": {"tokens": getattr(p.g, "upgrade_tokens", 0),
                        "focus": max(0.0, round(getattr(p.g, "focus_until", 0.0) - now, 1))} if mine else None,
            "focusSecs": FOCUS_SECS,
            "mode": self.mode(), "aim": self.s.get("aim", "random"), "target": getattr(p.g, "target_id", None) if mine else None,
            "obstacle": bool(self.s.get("obstacle")) and self.s.get("board") != "flat",
            "puzzle": self.puzzle, "goals": list(MARATHON_GOALS) if self.mode() == "marathon" else None,
            "goalI": getattr(p.g, "goal_i", 0) if mine else 0,
            "soloNext": SOLO_MILESTONES[getattr(p.g, "solo_goal", 0)] if len(self.seats) == 1 and self.mode() not in ("marathon", "coop", "puzzle") and getattr(p.g, "solo_goal", 0) < len(SOLO_MILESTONES) else None,
            "coop": {"rings": sum(o.g.rings for o in self.room.players.values() if o.id in self.seats), "target": self.coop_target()} if self.mode() == "coop" else None,
            "left": max(0.0, round(self.room.deadline - now, 1)) if self.mode() == "marathon" and self.room.deadline else None,
            "best": self.best_chain if self.room.phase != "playing" else None,
        }}
