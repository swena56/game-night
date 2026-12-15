"""Hidden Banner (feedback #544, an original hidden-rank battle game): two armies set up face-down, march one step
at a time and fight when they meet. Both pieces in a fight are shown to everyone; the higher rank wins and equal ranks
fall together. Capture the rival's 🚩 banner, or leave them with nothing that can move.

Its own roster and board: a dragon (8) down to an assassin (1) who slays the dragon when she strikes first, scouts
that run in a straight line, sappers that clear 🪤 snares, and a ruined keep in the middle of the field that splits it
into two lanes. A 🔭 spyglass (an option) lets each side look at one hidden enemy once.

Board: W columns × H rows, row 0 at the north (seat 1's back row), seat 0 at the south. Each army fills DEPTH rows."""
import random
import time

from .base import Game, GameError

W = 8
KINDS = {  # kind: (rank, name, emoji, mobile)
    "B": (0, "Banner", "🚩", False),
    "S": (0, "Snare", "🪤", False),
    "A": (1, "Assassin", "🗡️", True),
    "C": (2, "Scout", "🏹", True),
    "M": (3, "Sapper", "⛏️", True),
    "G": (4, "Guard", "🛡️", True),
    "P": (5, "Captain", "🎖️", True),
    "K": (6, "Knight", "🐴", True),
    "T": (7, "Giant", "🗿", True),
    "D": (8, "Dragon", "🐉", True),
}
ARMIES = {  # size: (rows per army, the roster)
    "full": (3, {"B": 1, "S": 4, "D": 1, "T": 1, "K": 2, "P": 3, "G": 4, "M": 3, "C": 4, "A": 1}),
    "quick": (2, {"B": 1, "S": 2, "D": 1, "T": 1, "K": 1, "P": 2, "G": 2, "M": 2, "C": 3, "A": 1}),
}
# 3–4 players: a free-for-all on an 11×11 field with the corners cut off, one army of 14 along each edge
FFA = (2, {"B": 1, "S": 2, "D": 1, "T": 1, "K": 1, "P": 2, "G": 1, "M": 2, "C": 2, "A": 1})
SIDES = {2: "SN", 3: "SWE", 4: "SWNE"}   # clockwise from the bottom
FWD = {"S": (-1, 0), "N": (1, 0), "W": (0, 1), "E": (0, -1)}
VALUE = {"B": 1000, "S": 2.5, "A": 5, "C": 1.6, "M": 3.6, "G": 3, "P": 4, "K": 5, "T": 7, "D": 9.5}
STEPS = ((1, 0), (-1, 0), (0, 1), (0, -1))
PLY_CAP = 400                   # moves in all; then the stronger army left on the field wins


def rank(k):
    return KINDS[k][0]


def mobile(k):
    return KINDS[k][3]


def label(k):
    return f"{KINDS[k][2]} {KINDS[k][1]}"


def fight(att, dfn):
    """'win' | 'lose' | 'tie' for the attacker's kind against the defender's kind."""
    if dfn == "B":
        return "win"
    if dfn == "S":
        return "win" if att == "M" else "lose"
    if att == "A" and dfn == "D":
        return "win"
    a, d = rank(att), rank(dfn)
    return "win" if a > d else "lose" if a < d else "tie"


class HiddenBanner(Game):
    id = "banner"
    category = "strategy"
    name = "Hidden Banner"
    icon = "🚩"
    blurb = "Hidden armies, one banner each. March, bluff and ambush until a banner falls. 2 players, or a 3–4 player free-for-all."
    howto = [
        "Arrange your army on your side (tap two pieces to swap them), then Deploy. The rival only sees the backs of your pieces.",
        "On your turn move one piece one square (no diagonals). 🏹 Scouts run any distance in a straight line. 🚩 Banners and 🪤 snares never move.",
        "Move onto an enemy to fight: both pieces are shown, the higher rank wins and equal ranks both fall.",
        "🗡️ The assassin (1) slays the 🐉 dragon (8) if she strikes first. A 🪤 snare beats every attacker except a ⛏️ sapper.",
        "Capture the enemy 🚩 banner, or leave them with nothing that can move, to win.",
        "3–4 players: a free-for-all on a cross-shaped field. Losing your banner (or every piece that moves) knocks your army out; the last army standing wins.",
    ]
    min_players, max_players = 2, 4
    badges = {**Game.badges,
              "slayer": ("🗡️", "Dragonslayer", "Strike down a dragon with your assassin"),
              "defuse": ("⛏️", "Sapper", "Clear two snares in one game")}
    settings_schema = {
        "army": ("Army (2 players)", [("full", "24 pieces (8×10 field)"), ("quick", "16 pieces (8×8, quick)")], "full"),
        "spyglass": ("🔭 Spyglass", [(1, "One look each"), (0, "Off")], 1),
        "flare": ("🎆 Scout flare", [(0, "Off"), (1, "One each: lights up a 3×3 patch for a turn")], 0),   # #2190.11
    }
    record_defaults = {"flare": 0}   # #2190

    # ----- set up
    def army(self):
        return ARMIES.get(self.s.get("army"), ARMIES["full"])

    def start(self, seated, rng):
        self.rng = rng
        rng.shuffle(seated)
        self.seats = [p.id for p in seated]
        n = len(seated)
        self.sides = SIDES[n]
        if n == 2:
            self.depth, self.roster = self.army()
            self.h, self.w, self.zw, self.x0 = 2 * self.depth + 4, W, W, 0
            mid = self.h // 2
            self.ruins = {(r, c) for r in (mid - 1, mid) for c in (3, 4)}
            self.voids = set()
        else:
            self.depth, self.roster = FFA
            self.h = self.w = 11
            self.zw, self.x0 = 7, 2
            self.ruins = {(5, 5), (4, 5), (6, 5), (5, 4), (5, 6)}
            self.voids = {(r, c) for r in (0, 1, 9, 10) for c in (0, 1, 9, 10)}
        self.board = {}            # (r, c) -> piece {id, seat, k, known, moved, far}
        self.stage = "setup"
        self.ply = 0
        self.last = None
        self.lost = [[] for _ in seated]     # kinds each seat has lost, in order
        self.recent = [[] for _ in seated]   # each seat's last few moves, for the back-and-forth rule
        self.next_id = 0
        for i, p in enumerate(seated):
            p.g.seat = i
            p.g.layout = None
            p.g.suggest = self.suggest(i, "normal")
            p.g.spy = int(self.s.get("spyglass", 1) or 0)
            p.g.peeked = []        # piece ids this player has looked at
            p.g.defused = 0
            p.g.flare = int(self.s.get("flare", 0) or 0)
            p.g.flared, p.g.flare_until = [], -1   # 🎆 ids lit up, and the move they go dark again
            p.g.scouted, p.g.banners = 0, 0       # #2190.19 for the recap
        t = self.s.get("timer") or 0
        self.room.deadline = time.time() + max(90, 3 * t) if t else None
        self.room.add_log("🚩 Arrange your army: your banner somewhere safe, then Deploy.", "big")

    def formation(self, seat, style):
        """#2190.1 a sample formation: 🏰 fortress (banner in a back corner, snares round it), ⚡ rush (the big pieces
        and scouts up front) or ⚖️ balanced (the usual suggestion)."""
        if style == "balanced":
            return self.suggest(seat, "normal")
        depth, roster, W = self.depth, self.roster, self.zw
        kinds = [k for k, n in roster.items() for _ in range(n)]
        grid = [None] * (depth * W)
        rng = self.rng
        if style == "fortress":
            bc = rng.choice((0, W - 1))
            grid[bc] = "B"
            kinds.remove("B")
            for i in [bc + (1 if bc == 0 else -1)] + ([W + bc] if depth > 1 else []):
                if "S" in kinds:
                    grid[i] = "S"
                    kinds.remove("S")
        else:   # rush
            bc = rng.randrange(W)
            grid[bc] = "B"
            kinds.remove("B")
        front = [i for i in range((depth - 1) * W, depth * W) if grid[i] is None]
        order = {"D": 0, "T": 1, "K": 2, "C": 3} if style == "rush" else {"G": 0, "P": 1, "C": 2, "M": 3}
        kinds.sort(key=lambda k: order.get(k, 9) + rng.random() * 0.5)
        for i in front:
            if kinds:
                grid[i] = kinds.pop(0)
        rng.shuffle(kinds)
        for i in range(depth * W):
            if grid[i] is None:
                grid[i] = kinds.pop()
        return grid

    def suggest(self, seat, level):
        """A sensible random layout (rows from the back): the banner in the back row, snares round it on harder
        levels, scouts and some fighters at the front."""
        rng = self.rng if hasattr(self, "rng") else random
        depth, roster, W = self.depth, self.roster, self.zw
        kinds = [k for k, n in roster.items() for _ in range(n)]
        grid = [None] * (depth * W)
        bc = rng.randrange(W)
        grid[bc] = "B"
        kinds.remove("B")
        if level != "easy":
            guards = [i for i in (bc - 1, bc + 1) if 0 <= i < W] + ([W + bc] if depth > 1 else [])
            rng.shuffle(guards)
            for i in guards:
                if "S" in kinds and rng.random() < (0.85 if level == "hard" else 0.6):
                    grid[i] = "S"
                    kinds.remove("S")
        front = list(range((depth - 1) * W, depth * W))
        rng.shuffle(kinds)
        if level != "easy":   # a few scouts and a middling fighter or two up front, the big pieces a row back
            kinds.sort(key=lambda k: {"C": 0, "G": 1, "P": 1, "M": 2, "S": 3}.get(k, 2) + rng.random() * 1.6)
            for i in front:
                if grid[i] is None and kinds:
                    grid[i] = kinds.pop(0)
            rng.shuffle(kinds)
        for i in range(depth * W):
            if grid[i] is None:
                grid[i] = kinds.pop()
        return grid

    def to_board(self, seat, i):
        """Layout index (row from the back, column from the owner's left) → board square."""
        j, c = divmod(i, self.zw)
        side, x0, zw = self.sides[seat], self.x0, self.zw
        if side == "S":
            return self.h - 1 - j, x0 + c
        if side == "N":
            return j, x0 + zw - 1 - c
        if side == "W":
            return x0 + c, j
        return x0 + zw - 1 - c, self.w - 1 - j

    def is_back(self, seat, sq):
        """Is this square on that seat's back edge?"""
        side = self.sides[seat]
        return sq[0] == self.h - 1 if side == "S" else sq[0] == 0 if side == "N" else sq[1] == 0 if side == "W" else sq[1] == self.w - 1

    def deploy(self, p, layout):
        depth, roster = self.depth, self.roster
        if not isinstance(layout, list) or len(layout) != depth * self.zw or not all(isinstance(k, str) for k in layout):
            raise GameError("Place your whole army.")
        count = {}
        for k in layout:
            count[k] = count.get(k, 0) + 1
        if count != roster:
            raise GameError("That isn't your army.")
        seat = p.g.seat
        for (r, c), piece in list(self.board.items()):
            if piece["seat"] == seat:
                del self.board[(r, c)]
        for i, k in enumerate(layout):
            self.board[self.to_board(seat, i)] = {"id": self.next_id, "seat": seat, "k": k, "known": False,
                                                  "moved": False, "far": False}
            self.next_id += 1
        p.g.layout = list(layout)

    def players_in(self):
        return [self.room.players[i] for i in self.seats if i in self.room.players]

    def maybe_begin(self):
        ps = self.players_in()
        if len(ps) == len(self.seats) and all(p.g.layout for p in ps if not p.eliminated):
            self.stage = "battle"
            first = next(p for p in ps if not p.eliminated)
            self.room.add_log(f"⚔️ {'Both' if len(ps) == 2 else 'All'} armies are in the field. {first.name} marches first!", "big")
            self.room.begin_turn(first.id)

    # ----- rules
    def player(self, seat):
        return self.room.players.get(self.seats[seat])

    def inside(self, r, c):
        return 0 <= r < self.h and 0 <= c < self.w and (r, c) not in self.ruins and (r, c) not in self.voids

    def alive(self):
        ps = self.room.players
        return [i for i, pid in enumerate(self.seats) if pid in ps and not ps[pid].eliminated]

    def eliminate(self, seat, why):
        """Knock an army out of a 3–4 player game: it leaves the field."""
        p = self.player(seat)
        if p:
            p.eliminated = True
        for sq in [sq for sq, pc in self.board.items() if pc["seat"] == seat]:
            del self.board[sq]
        self.room.add_log(f"☠️ {why}: {p.name if p else 'that army'} is out.", "big")

    def moves_for(self, seat, board=None):
        """[(src, dst)] every legal move for this side (the back-and-forth rule included)."""
        board = self.board if board is None else board
        out = []
        rec = self.recent[seat][-3:]
        for (r, c), pc in board.items():
            if pc["seat"] != seat or not mobile(pc["k"]):
                continue
            for dr, dc in STEPS:
                n = 1
                while True:
                    t = (r + dr * n, c + dc * n)
                    if not self.inside(*t):
                        break
                    other = board.get(t)
                    if other and other["seat"] == seat:
                        break
                    out.append(((r, c), t))
                    if other or pc["k"] != "C":
                        break
                    n += 1
        if len(rec) == 3:
            (a, b), (b2, a2), (a3, b3) = rec
            if a == a2 == a3 and b == b2 == b3:   # the same piece shuttling A→B→A→B: not a fourth time
                out = [m for m in out if m != (b, a)]
        return out

    def act(self, p, a):
        if p.id not in self.seats:
            raise GameError("You're not playing.")
        t = a.get("type")
        if t == "formation":   # #2190.1
            if self.stage != "setup" or p.g.layout:
                raise GameError("Only while arranging.")
            style = a.get("style")
            if style not in ("fortress", "rush", "balanced"):
                raise GameError("Pick a formation.")
            p.g.suggest = self.formation(p.g.seat, style)
            return
        if t == "deploy":
            if self.stage != "setup":
                raise GameError("The battle has already begun.")
            first = not p.g.layout
            self.deploy(p, a.get("layout"))
            if first:
                self.room.add_log(f"🚩 {p.name} has deployed.")
            return self.maybe_begin()
        if self.stage != "battle":
            raise GameError("Both armies must deploy first.")
        if t == "peek":
            sq = self.square(a)
            pc = self.board.get(sq)
            if not getattr(p.g, "spy", 0):
                raise GameError("Your spyglass is used up.")
            if not pc or pc["seat"] == p.g.seat or pc["known"] or pc["id"] in p.g.peeked:
                raise GameError("Look at a hidden enemy piece.")
            self.require_turn(p)
            p.g.spy -= 1
            p.g.peeked.append(pc["id"])
            self.room.add_log(f"🔭 {p.name} peers through the spyglass…")
            self.room.add_log(f"🔭 That piece is a {label(pc['k'])}.", "private", to=p.id)
            return
        if t == "flare":   # 🎆 #2190.11 light up a 3×3 patch until your next move
            if not getattr(p.g, "flare", 0):
                raise GameError("No flare left.")
            self.require_turn(p)
            r, c = self.square(a)
            lit = [pc["id"] for (rr, cc), pc in self.board.items()
                   if abs(rr - r) <= 1 and abs(cc - c) <= 1 and pc["seat"] != p.g.seat and not pc["known"]]
            p.g.flare -= 1
            p.g.flared, p.g.flare_until = lit, self.ply + len(self.alive())
            self.room.add_log(f"🎆 {p.name} fires a flare over {self.sq((r, c))}!")
            return
        if t != "move":
            raise GameError("Unknown action.")
        self.require_turn(p)
        src, dst = self.square(a, "fr", "fc"), self.square(a)
        if (src, dst) not in self.moves_for(p.g.seat):
            pc = self.board.get(src)
            if pc and pc["seat"] == p.g.seat and not mobile(pc["k"]):
                raise GameError(f"Your {KINDS[pc['k']][1].lower()} can't move.")
            rec = self.recent[p.g.seat][-3:]
            if len(rec) == 3 and rec[0] == rec[2] == (dst, src) and rec[1] == (src, dst):
                raise GameError("That piece can't shuttle between the same two squares a fourth time.")
            raise GameError("That piece can't move there.")
        self.play(p, src, dst)

    def square(self, a, rk="r", ck="c"):
        r, c = a.get(rk), a.get(ck)
        if not (isinstance(r, int) and isinstance(c, int)) or isinstance(r, bool) or isinstance(c, bool):
            raise GameError("Pick a square.")
        if not self.inside(r, c):
            raise GameError("Pick a square on the field.")
        return r, c

    def play(self, p, src, dst):
        room, seat = self.room, p.g.seat
        pc = self.board.pop(src)
        far = abs(src[0] - dst[0]) + abs(src[1] - dst[1]) > 1
        pc["moved"] = True
        if far:
            pc["far"] = True
            p.g.scouted = getattr(p.g, "scouted", 0) + 1
        self.recent[seat] = (self.recent[seat] + [(src, dst)])[-4:]
        self.ply += 1
        foe = self.board.get(dst)
        self.last = {"seat": seat, "from": list(src), "to": list(dst), "id": pc["id"], "dseat": None}
        if not foe:
            self.board[dst] = pc
            room.add_log(f"{p.name} {'sends a scout running' if far else 'moves'} {self.sq(src)} → {self.sq(dst)}", "question")
            return self.after(p)
        o = self.player(foe["seat"])
        res = fight(pc["k"], foe["k"])
        pc["known"] = foe["known"] = True
        self.last.update({"fight": res, "a": pc["k"], "d": foe["k"], "dseat": foe["seat"]})
        who = f"{p.name}'s {label(pc['k'])} attacks {o.name if o else 'the'}'s {label(foe['k'])}"
        if res == "win":
            self.board[dst] = pc
            self.lost[foe["seat"]].append(foe["k"])
            if foe["k"] == "B":
                p.g.banners = getattr(p.g, "banners", 0) + 1
                room.add_log(f"{who}!", "question")
                if len(self.alive()) <= 2:
                    return room.finish(p, f"🚩 {p.name} captured {o.name if o else 'the rival'}'s banner!")
                self.moment(f"🚩 {p.name} captures {o.name if o else 'a'}'s banner!", "gold", "fanfare")
                self.eliminate(foe["seat"], f"{o.name if o else 'An army'} lost their banner")
                return self.after(p)
            if foe["k"] == "S":
                p.g.defused = getattr(p.g, "defused", 0) + 1
                room.add_log(f"{who} and clears it. ⛏️", "question")
                if p.g.defused >= 2:
                    self.award(p, "defuse")
            else:
                room.add_log(f"{who} and wins.", "question")
            if pc["k"] == "A" and foe["k"] == "D":
                self.award(p, "slayer")
                self.moment(f"🗡️ {p.name}'s assassin slays the dragon!", "gold", "fanfare")
            elif rank(foe["k"]) >= 7:
                self.moment(f"💥 {p.name}'s {KINDS[pc['k']][1].lower()} topples a {KINDS[foe['k']][1].lower()}!", "good")
        elif res == "lose":
            self.lost[seat].append(pc["k"])
            if foe["k"] == "S":
                room.add_log(f"{who}: 🪤 it springs the trap!", "question")
                if rank(pc["k"]) >= 6:
                    self.moment(f"🪤 A {KINDS[pc['k']][1].lower()} walks into a snare!", "bad")
            else:
                room.add_log(f"{who} and falls.", "question")
                if pc["k"] == "D" or rank(pc["k"]) >= 7:
                    self.moment(f"💥 {o.name if o else 'The rival'}'s {KINDS[foe['k']][1].lower()} holds firm!", "cool")
        else:
            self.board.pop(dst)
            self.lost[seat].append(pc["k"])
            self.lost[foe["seat"]].append(foe["k"])
            room.add_log(f"{who}: equal ranks, both fall.", "question")
        return self.after(p)

    def sq(self, s):
        return f"{'ABCDEFGHIJK'[s[1]]}{self.h - s[0]}"

    def cap(self):
        """Moves in all before the stronger army wins (#733: shown in the HUD); half as many again for 3–4 players."""
        return int(PLY_CAP * (1 if len(self.seats) == 2 else 1.5))

    def strength(self, seat):
        return sum(VALUE[pc["k"]] for pc in self.board.values() if pc["seat"] == seat and pc["k"] != "B")

    def after(self, p):
        room, me = self.room, p.g.seat
        last_out = None
        for o in self.alive():
            if o != me and not self.moves_for(o):
                last_out = f"🚩 {self.player(o).name} has nothing left that can move"
                if len(self.alive()) <= 2:
                    return room.finish(p, f"{last_out}. {p.name} wins!")
                self.eliminate(o, last_out[2:])
        if not self.moves_for(me):
            left = [o for o in self.alive() if o != me]
            if len(left) == 1:
                w = self.player(left[0])
                return room.finish(w, f"🚩 {p.name} has nothing left that can move. {w.name} wins!")
            self.eliminate(me, f"{p.name} has nothing left that can move")
        alive = self.alive()
        if len(alive) == 1:
            w = self.player(alive[0])
            return room.finish(w, f"🏆 {w.name}'s army is the last one standing!")
        if self.ply >= self.cap():
            ranked = sorted(alive, key=self.strength, reverse=True)
            if self.strength(ranked[0]) - self.strength(ranked[1]) < 0.5:
                return room.finish(None, f"⏳ {self.ply} moves: the strongest armies are even. A draw.", draw=True)
            w = self.player(ranked[0])
            return room.finish(w, f"⏳ {self.ply} moves: {w.name if w else 'one side'} has the strongest army left.")
        if room.turn not in [self.seats[i] for i in alive] or room.turn == p.id:
            room.advance()

    # ----- the room's hooks
    def on_timeout(self):
        r = self.room
        if self.stage == "setup":
            for p in self.players_in():
                if not p.g.layout:
                    self.deploy(p, p.g.suggest)
                    r.add_log(f"⏰ {p.name}'s army deployed as it stood.", "power")
            return self.maybe_begin()
        p = r.players.get(r.turn)
        if p and p.id in self.seats:
            r.add_log(f"⏰ {p.name} ran out of time, so a cautious captain moves for them.", "power")
            return self.bot_move(p, "easy")
        r.advance()

    def on_leave(self, p):
        room = self.room
        if p.id not in self.seats or p.eliminated:
            return
        room.add_log(f"{p.name} left the game.")
        self.eliminate(p.g.seat, f"{p.name} left")
        alive = self.alive()
        if len(alive) == 1:
            w = self.player(alive[0])
            return room.finish(w, f"🏳️ {p.name} left — {w.name} wins!")
        if not alive:
            return room.finish(None, "Everyone left.")
        if self.stage == "setup":
            return self.maybe_begin()
        if room.turn == p.id:
            room.advance()

    def meta(self, p):
        if self.stage == "setup":
            return "🚩 deployed" if getattr(p.g, "layout", None) else ("arranging…" if p.id in self.seats else "")
        seat = getattr(p.g, "seat", None)
        if seat is None:
            return ""
        return f"⚔️ {sum(1 for pc in self.board.values() if pc['seat'] == seat and mobile(pc['k']))} left"

    def final_scores(self):
        return {pid: round(self.strength(i)) for i, pid in enumerate(self.seats)}

    def view(self, p):
        room = self.room
        seat = getattr(p.g, "seat", None) if p.id in self.seats else None
        see_all = room.phase == "over" or (seat is None and (p.spectator or p.eliminated))
        peeked = set(getattr(p.g, "peeked", ())) if seat is not None else set()
        if seat is not None and self.ply < getattr(p.g, "flare_until", -1):   # 🎆 still lit
            peeked |= set(getattr(p.g, "flared", ()))
        cells = []
        for (r, c), pc in sorted(self.board.items()):
            if self.stage == "setup" and pc["seat"] != seat and not see_all:
                continue
            show = see_all or pc["seat"] == seat or pc["known"] or pc["id"] in peeked
            cells.append({"r": r, "c": c, "s": pc["seat"], "id": pc["id"], "k": pc["k"] if show else None,
                          "known": pc["known"], "peek": pc["id"] in peeked and not pc["known"],
                          "moved": pc["moved"], "far": pc["far"]})
        moves = []
        if seat is not None and room.turn == p.id and room.phase == "playing" and self.stage == "battle":
            moves = [[a[0], a[1], b[0], b[1]] for a, b in self.moves_for(seat)]
        # #732: the square a piece may not go back to (the back-and-forth rule), so the board can say why
        shuttle = None
        rec = self.recent[seat][-3:] if seat is not None and room.turn == p.id and self.stage == "battle" else []
        if len(rec) == 3 and rec[0] == rec[2] and rec[1] == (rec[0][1], rec[0][0]):
            (a_, b_) = rec[0]
            shuttle = [b_[0], b_[1], a_[0], a_[1]]
        ready = {pid: bool(getattr(room.players[pid].g, "layout", None)) for pid in self.seats if pid in room.players}
        return {"banner": {
            "stage": self.stage, "h": self.h, "w": self.w, "zw": self.zw, "x0": self.x0, "sides": self.sides,
            "voids": sorted(map(list, self.voids)), "alive": self.alive(),
            "depth": self.depth, "ruins": sorted(map(list, self.ruins)),
            "seats": self.seats, "me": seat, "cells": cells, "moves": moves, "last": self.last, "shuttle": shuttle,
            "lost": self.lost, "roster": self.roster, "ready": ready, "ply": self.ply, "cap": self.cap(),
            "layout": (p.g.layout or p.g.suggest) if seat is not None else None,
            "spy": getattr(p.g, "spy", 0) if seat is not None else 0,
            "kinds": {k: [v[0], v[1], v[2]] for k, v in KINDS.items()},
            "flare": getattr(p.g, "flare", 0) if seat is not None else 0,
            "recap": [{"scouted": getattr(self.player(i).g, "scouted", 0) if self.player(i) else 0,
                       "defused": getattr(self.player(i).g, "defused", 0) if self.player(i) else 0,
                       "banners": getattr(self.player(i).g, "banners", 0) if self.player(i) else 0} for i in range(len(self.seats))]
            if room.phase == "over" else None,
        }}

    # ----- bots
    def unready_bots(self):
        return [p for p in self.room.contenders() if p.bot and p.id in self.seats and not p.g.layout]

    def bot_ready(self):
        if self.stage == "setup":
            return bool(self.unready_bots())
        return super().bot_ready()

    def bot_tick(self):
        if self.stage != "setup":
            return super().bot_tick()
        for p in self.unready_bots():
            self.deploy(p, self.suggest(p.g.seat, p.bot or "normal"))
            self.room.add_log(f"🚩 {p.name} has deployed.")
        self.maybe_begin()

    def bot_turn(self, p):
        if self.stage == "setup":
            return self.bot_tick()
        self.bot_move(p, p.bot or "normal")

    def belief(self, seat, pc, peeked, sharp=False):
        """What a hidden enemy piece could be, from what everyone has seen: {kind: probability}."""
        if pc["known"] or pc["id"] in peeked:
            return {pc["k"]: 1.0}
        if pc["far"]:
            return {"C": 1.0}
        foe = pc["seat"]
        left = dict(self.roster)
        for k in self.lost[foe]:
            left[k] -= 1
        for other in self.board.values():   # pieces already seen are spoken for
            if other["seat"] == foe and (other["known"] or other["id"] in peeked):
                left[other["k"]] -= 1
            elif other["seat"] == foe and other["far"]:
                left["C"] -= 1   # #1479 a far runner is a Scout too (belief() says so), so one fewer hidden Scout
        if pc["moved"]:
            left = {k: n for k, n in left.items() if mobile(k)}
        elif sharp and "B" in left and left["B"] > 0:
            # banners hide in the back row: a still piece there is more likely one, one further up less so
            at = next((sq for sq, o in self.board.items() if o is pc), None)
            left = dict(left)
            left["B"] *= 3.0 if at and self.is_back(foe, at) else 0.3
        total = sum(n for n in left.values() if n > 0)
        return {k: n / total for k, n in left.items() if n > 0} if total else {"G": 1.0}

    def bot_move(self, p, level):
        seat = p.g.seat
        legal = self.moves_for(seat)
        if not legal:
            return self.after(p)
        rnd = self.rng if hasattr(self, "rng") else random
        peeked = set(getattr(p.g, "peeked", ()))
        if level != "easy" and getattr(p.g, "spy", 0) and self.ply > 6 and self.try_peek(p, peeked, rnd):
            self.room.bot_at = time.time() + 0.9
            return
        noise = {"easy": 3.0, "normal": 0.9}.get(level, 0.25)
        scored = [(self.score(seat, src, dst, peeked, level) + rnd.uniform(0, noise), src, dst) for src, dst in legal]
        if level == "easy" and rnd.random() < 0.3:
            _, src, dst = rnd.choice(scored)
        else:
            _, src, dst = max(scored, key=lambda x: x[0])
        self.play(p, src, dst)

    def try_peek(self, p, peeked, rnd):
        """Look at the hidden enemy piece that most threatens one of this side's big pieces."""
        seat = p.g.seat
        best, best_v = None, 0
        for (r, c), pc in self.board.items():
            if pc["seat"] != seat or rank(pc["k"]) < 6:
                continue
            for dr, dc in STEPS:
                o = self.board.get((r + dr, c + dc))
                if o and o["seat"] != seat and not o["known"] and o["id"] not in peeked and o["moved"]:
                    v = VALUE[pc["k"]] + rnd.random()
                    if v > best_v:
                        best, best_v = o, v
        if not best and self.ply > 20 * (len(self.seats) - 1):
            # #735: nothing big under threat: look at a still piece on (or just ahead of) an enemy back row, where
            # the banner and its snares hide, so the sappers know where to go
            for sq, o in self.board.items():
                if o["seat"] == seat or o["known"] or o["id"] in peeked or o["moved"]:
                    continue
                fr, fc = FWD[self.sides[o["seat"]]]
                back = self.is_back(o["seat"], sq) or self.is_back(o["seat"], (sq[0] - fr, sq[1] - fc))
                if back:
                    v = 1 + rnd.random()
                    if v > best_v:
                        best, best_v = o, v
        if not best:
            return False
        p.g.spy -= 1
        p.g.peeked.append(best["id"])
        self.room.add_log(f"🔭 {p.name} peers through the spyglass…")
        return True

    def snares_left(self, seat):
        """How many snares the enemy armies still have on the field (#735)."""
        return sum(self.roster.get("S", 0) - self.lost[o].count("S") for o in self.alive() if o != seat)

    def sappers(self, seat):
        return [sq for sq, pc in self.board.items() if pc["seat"] == seat and pc["k"] == "M"]

    def outcome(self, seat, att, foe_pc, peeked, sharp=False):
        """Expected material swing for att attacking foe_pc, and the chance it takes the banner."""
        swing, flag = 0.0, 0.0
        for k, pr in self.belief(seat, foe_pc, peeked, sharp).items():
            res = fight(att, k)
            if k == "B":
                flag += pr
            if res == "win":
                swing += pr * VALUE[k]
            elif res == "lose":
                swing -= pr * VALUE[att]
            else:
                swing += pr * (VALUE[k] - VALUE[att])
        return swing, flag

    def threat(self, seat, at, kind, peeked, ignore=None):
        """Expected loss if an enemy next to `at` attacks a piece of `kind` there."""
        worst = 0.0
        r, c = at
        for dr, dc in STEPS:
            o = self.board.get((r + dr, c + dc))
            if not o or o["seat"] == seat or o is ignore:
                continue
            loss = 0.0
            for k, pr in self.belief(seat, o, peeked).items():
                if not mobile(k):
                    continue
                res = fight(k, kind)
                loss += pr * (VALUE[kind] if res == "win" else -VALUE[k] if res == "lose" else VALUE[kind] - VALUE[k])
            worst = max(worst, loss)
        return worst

    def score(self, seat, src, dst, peeked, level):
        pc = self.board[src]
        k = pc["k"]
        foe = self.board.get(dst)
        fr, fc = FWD[self.sides[seat]]
        fwd = (dst[0] - src[0]) * fr + (dst[1] - src[1]) * fc
        s = 0.0
        if foe:
            swing, flag = self.outcome(seat, k, foe, peeked, level == "hard")
            s += swing + flag * 200
            if level != "easy" and len(self.seats) > 2:
                # #1487 free-for-all: lean on the strongest army left, not the crippled one
                sizes = {}
                for q in self.board.values():
                    if q["seat"] != seat and q["k"] != "B":
                        sizes[q["seat"]] = sizes.get(q["seat"], 0) + VALUE[q["k"]]
                top = max(sizes.values(), default=0)
                if top:
                    s += 0.8 * sizes.get(foe["seat"], 0) / top
            if not foe["known"] and foe["id"] not in peeked and VALUE[k] <= 2:
                s += 0.9      # cheap pieces probe the unknown
            if level == "hard" and not foe["moved"] and not foe["known"] and k == "M":
                s += 0.6      # sappers go for pieces that never moved (snares, the banner)
            hidden_still = not foe["moved"] and not foe["known"] and foe["id"] not in peeked
            if level != "easy" and k == "M" and len(self.sappers(seat)) == 1 and self.snares_left(seat):
                # #735: the last sapper is the only answer to the snares left: it fights only what may be a snare
                if self.belief(seat, foe, peeked).get("S", 0) < 0.3:
                    s -= 2.0
            if level == "hard" and hidden_still and rank(k) >= 6 and self.snares_left(seat):
                # #736: a big piece doesn't charge a still, hidden piece (snare bait) when a sapper is near enough
                # to do it instead
                if any(abs(m[0] - dst[0]) + abs(m[1] - dst[1]) <= 3 for m in self.sappers(seat)):
                    s -= 3.0
        else:
            s += 0.18 * fwd * (1.4 if k in "CM" else 1.0 if rank(k) <= 5 else 0.6)
            if level != "easy":
                s -= 0.04 * (abs(dst[1] - (self.w - 1) / 2) if fr else abs(dst[0] - (self.h - 1) / 2)) * (k == "C")
        if level != "easy":
            # don't leave a piece where something stronger can take it, and step away from danger
            last_m = k == "M" and len(self.sappers(seat)) == 1 and self.snares_left(seat)
            s -= (1.4 if last_m else 0.8) * self.threat(seat, dst, k, peeked, ignore=foe)   # #735: keep it safe
            s += 0.6 * self.threat(seat, src, k, peeked)
            if pc["known"] or pc["id"] in peeked:
                s -= 0.1
        if level != "easy" and foe and foe["moved"]:
            # an enemy marching on our banner gets met
            home = next((sq for sq, mine in self.board.items() if mine["seat"] == seat and mine["k"] == "B"), None)
            if home and abs(dst[0] - home[0]) + abs(dst[1] - home[1]) <= 2:
                s += 2.5 if level == "hard" else 1.2
        if level == "hard" and not foe:
            # head for still pieces in the enemy back row once the field has opened up
            if self.ply > 40 * (len(self.seats) - 1) and rank(k) >= 3:
                targets = [sq for sq, o in self.board.items() if o["seat"] != seat and self.is_back(o["seat"], sq) and not o["moved"]]
                if targets:
                    d0 = min(abs(src[0] - t[0]) + abs(src[1] - t[1]) for t in targets)
                    d1 = min(abs(dst[0] - t[0]) + abs(dst[1] - t[1]) for t in targets)
                    s += 0.12 * (d0 - d1)
        if level == "hard":
            # keep someone home: punish moves that open the square in front of the banner
            for (r, c), mine in self.board.items():
                if mine["seat"] == seat and mine["k"] == "B":
                    if abs(src[0] - r) + abs(src[1] - c) == 1 and not foe:
                        s -= 0.5
                    break
            # chase known weak enemies with something that beats them
            for dr, dc in STEPS:
                o = self.board.get((dst[0] + dr, dst[1] + dc))
                if o and o["seat"] != seat and (o["known"] or o["id"] in peeked) and mobile(o["k"]):
                    if fight(k, o["k"]) == "win":
                        s += 0.3 * VALUE[o["k"]]
        return s
