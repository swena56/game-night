"""Rubik's Cube: a 3D twisty puzzle (3×3 Classic or 2×2 Pocket), solo or raced on the same scramble.

State representation uses exact 3D integer coordinates:
  - For size N=3, cubie coordinates are in {-1, 0, 1}^3 (excluding (0, 0, 0) internal core -> 26 cubies).
  - For size N=2, cubie coordinates are in {-1, 1}^3 (8 corner cubies).
  - Each cubie stores its current position [x, y, z] and its stickers as {face_key: color_index},
    where face_key is one of 'U','D','F','B','R','L' corresponding to normals +Y,-Y,+Z,-Z,+X,-X.
  - A move is [axis, layer, dir] where axis in ('x','y','z'), layer in coords, dir in (1, -1)
    using the right-hand rule (+1 = +90 deg around +axis, -1 = -90 deg around +axis).
  - Solved check is orientation-independent: every face must have all stickers of one uniform color.
"""
from .base import GameError
from .puzzlerace import CLEAR, PuzzleRace

# Face normal vectors <-> face keys, and WCA standard color indices:
# 0=White(U), 1=Yellow(D), 2=Green(F), 3=Blue(B), 4=Red(R), 5=Orange(L)
FACES = (
    ("U", (0, 1, 0), 0),
    ("D", (0, -1, 0), 1),
    ("F", (0, 0, 1), 2),
    ("B", (0, 0, -1), 3),
    ("R", (1, 0, 0), 4),
    ("L", (-1, 0, 0), 5),
)
NORMAL_TO_FACE = {n: k for k, n, _ in FACES}
FACE_TO_NORMAL = {k: n for k, n, _ in FACES}

SCRAMBLE_LEN = {
    "easy": {2: 4, 3: 6},
    "medium": {2: 8, 3: 14},
    "full": {2: 11, 3: 20},
}
HINT_COST = 2
AXES = ("x", "y", "z")
AXIS_IDX = {"x": 0, "y": 1, "z": 2}


def coords_for(n):
    return (-1, 1) if n == 2 else (-1, 0, 1)


def rot_vec(v, axis, d):
    """Rotate 3D integer vector v by d * 90 deg around +axis (right-hand rule)."""
    x, y, z = v
    if axis == "x":
        return (x, -z, y) if d == 1 else (x, z, -y)
    if axis == "y":
        return (z, y, -x) if d == 1 else (-z, y, x)
    return (-y, x, z) if d == 1 else (y, -x, z)


def solved_cubies(n):
    """Create a solved cube of size n (2 or 3) as a list of cubie dicts."""
    cs = coords_for(n)
    out = []
    for x in cs:
        for y in cs:
            for z in cs:
                if x == 0 and y == 0 and z == 0:
                    continue
                stickers = {}
                if y == 1:
                    stickers["U"] = 0
                if y == -1:
                    stickers["D"] = 1
                if z == 1:
                    stickers["F"] = 2
                if z == -1:
                    stickers["B"] = 3
                if x == 1:
                    stickers["R"] = 4
                if x == -1:
                    stickers["L"] = 5
                out.append({"p": [x, y, z], "s": stickers})
    return out


def clone_cubies(cubies):
    return [{"p": list(c["p"]), "s": dict(c["s"])} for c in cubies]


def apply_move(cubies, axis, layer, d):
    """Apply slice move (axis, layer, d) in-place to cubies."""
    idx = AXIS_IDX[axis]
    for c in cubies:
        if c["p"][idx] != layer:
            continue
        c["p"] = list(rot_vec(c["p"], axis, d))
        ns = {}
        for fk, col in c["s"].items():
            nn = rot_vec(FACE_TO_NORMAL[fk], axis, d)
            ns[NORMAL_TO_FACE[nn]] = col
        c["s"] = ns


def is_solved(cubies):
    """True iff every face has all stickers of a single uniform color (orientation-independent)."""
    by_face = {}
    for c in cubies:
        for fk, col in c["s"].items():
            prev = by_face.get(fk)
            if prev is None:
                by_face[fk] = col
            elif prev != col:
                return False
    return len(by_face) == 6


def face_progress(cubies, n):
    """Return [matching_stickers, total_stickers] based on each face's majority color.
    A solved cube returns [total, total]."""
    counts = {fk: {} for fk, _, _ in FACES}
    for c in cubies:
        for fk, col in c["s"].items():
            d = counts[fk]
            d[col] = d.get(col, 0) + 1
    total = 6 * n * n
    matched = sum(max(d.values()) for d in counts.values() if d)
    # Subtract the minimum possible (one sticker per face = 6) so scrambled doesn't look artificially full,
    # while still keeping a clean integer progress bar up to total - 6.
    return [max(0, matched - 6), total - 6]


def simplify_moves(moves):
    """Simplify a sequence of [axis, layer, dir] moves by cancelling inverses and collapsing triples.
    Also commutes adjacent parallel-axis moves on different layers to expose more cancellations."""
    out = [list(m) for m in moves]
    changed = True
    while changed:
        changed = False
        i = 0
        while i < len(out):
            # Normalize parallel runs (same axis): group by layer, sum turns mod 4
            j = i
            ax = out[i][0]
            while j < len(out) and out[j][0] == ax:
                j += 1
            if j - i > 1:
                by_layer = {}
                for _, lay, d in out[i:j]:
                    by_layer[lay] = (by_layer.get(lay, 0) + d) % 4
                rebuilt = []
                for lay in sorted(by_layer):
                    t = by_layer[lay]
                    if t == 1:
                        rebuilt.append([ax, lay, 1])
                    elif t == 3:
                        rebuilt.append([ax, lay, -1])
                    elif t == 2:
                        rebuilt.append([ax, lay, 1])
                        rebuilt.append([ax, lay, 1])
                if rebuilt != out[i:j]:
                    out[i:j] = rebuilt
                    changed = True
                    break
            i = j
    return out


def make_scramble(n, count, rng):
    """Generate a non-trivial scramble of `count` outer-face moves with no redundant consecutive turns."""
    # Outer layers only for standard competition-style scrambles
    layers = (-1, 1)
    moves = []
    prev_axis = None
    prev_layer = None
    # On 2x2, turning layer -1 is equivalent to turning layer +1 up to whole-cube rotation,
    # so standard WCA 2x2 scrambles use only R (+x), U (+y), F (+z).
    if n == 2:
        while len(moves) < count:
            ax = rng.choice(AXES)
            if ax == prev_axis:
                continue
            d = rng.choice((-1, 1))
            moves.append([ax, 1, d])
            prev_axis = ax
        return moves

    while len(moves) < count:
        ax = rng.choice(AXES)
        lay = rng.choice(layers)
        if ax == prev_axis and lay == prev_layer:
            continue
        if ax == prev_axis and len(moves) >= 2 and moves[-2][0] == ax:
            continue
        d = rng.choice((-1, 1))
        moves.append([ax, lay, d])
        prev_axis, prev_layer = ax, lay
    return moves


def move_label(axis, layer, d, n):
    """Human-readable Singmaster notation for a move (for logs / hints)."""
    if axis == "x":
        base = "R" if layer == 1 else "L" if layer == -1 else "M"
        # R clockwise from +X is -1 around +X; L clockwise from -X is +1 around +X; M follows L (+1)
        cw = (d == -1) if layer == 1 else (d == 1)
    elif axis == "y":
        base = "U" if layer == 1 else "D" if layer == -1 else "E"
        cw = (d == -1) if layer == 1 else (d == 1)
    else:
        base = "F" if layer == 1 else "B" if layer == -1 else "S"
        cw = (d == -1) if layer == 1 else (d == 1) if layer == -1 else (d == -1)
    return base if cw else f"{base}'"


class Rubiks(PuzzleRace):
    id = "rubiks"
    category = "classic"
    name = "Rubik's Cube"
    icon = "🧩"
    blurb = "A realistic 3D Rubik's Cube with swipe-to-turn slices and free 360° rotation. Solve solo or race on the same scramble."
    howto = [
        "Swipe directly on any sticker to twist that slice smoothly in the direction you swipe.",
        "Drag outside the cube (or right-drag / two-finger drag) to tumble the whole cube freely in any 3D direction.",
        "Use keyboard shortcuts (U, D, F, B, R, L; Shift for counter-clockwise), ↩ Undo, or 💡 Hint if you get stuck.",
        "Solve every face to a single solid color to finish! Everyone races the exact same scramble.",
    ]
    solo_bots = 0
    noun = "cube"
    BOT = {"easy": 2.4, "normal": 1.4, "hard": 0.75}
    settings_schema = {
        "size": ("Cube", [(3, "3×3 Classic"), (2, "2×2 Pocket")], 3),
        "scramble": ("Scramble", [("easy", "Warm-up"), ("medium", "Standard"), ("full", "Competition")], "medium"),
        "rounds": ("Cubes", [(1, "1"), (3, "3")], 1),
        "secs": ("Time limit", [(0, "No limit"), (300, "5 min"), (180, "3 min"), (600, "10 min")], 0),
        "daily": ("Scrambles", [(False, "🎲 Random"), (True, "📅 Today's cube (UTC)")], False),
    }
    badges = {
        **PuzzleRace.badges,
        "speed": ("⚡", "Speedcuber", "Solve a 3×3 Rubik's Cube in under 60 seconds"),
        "clean": ("✨", "Pure solve", "Solve a Rubik's Cube without using a hint"),
    }

    def new_puzzle(self, rng):
        self.n = int(self.s.get("size", 3))
        diff = self.s.get("scramble", "medium")
        count = SCRAMBLE_LEN.get(diff, SCRAMBLE_LEN["medium"]).get(self.n, 14)
        # Ensure the scramble never accidentally leaves the cube solved
        for _ in range(10):
            scr = make_scramble(self.n, count, rng)
            cubies = solved_cubies(self.n)
            for ax, lay, d in scr:
                apply_move(cubies, ax, lay, d)
            if not is_solved(cubies):
                break
        self.scramble = scr
        self.start_cubies = cubies
        return f"{self.n}×{self.n} cube ({len(scr)}-move scramble)"

    def fresh(self):
        return {
            "cubies": clone_cubies(self.start_cubies),
            "history": [],
            "moves": 0,
            "hints": 0,
            "seq": 0,
            "last": None,
        }

    def _validate_move(self, a):
        axis = a.get("axis")
        layer = a.get("layer")
        d = a.get("dir")
        if axis not in AXIS_IDX:
            raise GameError("Invalid rotation axis.")
        if layer not in coords_for(self.n):
            raise GameError("Invalid slice layer.")
        if d not in (-1, 1):
            raise GameError("Invalid rotation direction.")
        return axis, int(layer), int(d)

    def _next_hint_move(self, st):
        path = simplify_moves(self.scramble + st["history"])
        if not path:
            return None
        ax, lay, d = path[-1]
        return [ax, lay, -d]

    def move(self, p, st, a):
        t = a.get("type")
        if t == "turn":
            axis, layer, d = self._validate_move(a)
            apply_move(st["cubies"], axis, layer, d)
            st["history"].append([axis, layer, d])
            st["moves"] += 1
            st["seq"] += 1
            st["last"] = {"axis": axis, "layer": layer, "dir": d, "kind": "turn"}
            return
        if t == "undo":
            if not st["history"]:
                raise GameError("Nothing to undo.")
            axis, layer, d = st["history"].pop()
            apply_move(st["cubies"], axis, layer, -d)
            st["moves"] = max(0, st["moves"] - 1)
            st["seq"] += 1
            st["last"] = {"axis": axis, "layer": layer, "dir": -d, "kind": "undo"}
            return
        if t == "reset":
            st["cubies"] = clone_cubies(self.start_cubies)
            st["history"] = []
            st["moves"] = 0
            st["seq"] += 1
            st["last"] = {"kind": "reset"}
            return
        if t == "hint":
            mv = self._next_hint_move(st)
            if mv is None:
                raise GameError("The cube is already solved.")
            axis, layer, d = mv
            apply_move(st["cubies"], axis, layer, d)
            st["history"].append([axis, layer, d])
            st["moves"] += 1
            st["hints"] += 1
            st["seq"] += 1
            st["last"] = {"axis": axis, "layer": layer, "dir": d, "kind": "hint",
                          "label": move_label(axis, layer, d, self.n)}
            return
        raise GameError("Unknown action.")

    def bot_move(self, p, st):
        if is_solved(st["cubies"]):
            return False
        mv = self._next_hint_move(st)
        if mv is None:
            return False
        # Easy/normal bots occasionally make a small fumble before correcting
        slip = {"easy": 0.22, "normal": 0.08, "hard": 0.0}.get(p.bot or "normal", 0.08)
        if slip and self.rng.random() < slip:
            ax = self.rng.choice(AXES)
            lay = self.rng.choice((-1, 1)) if self.n == 3 else 1
            d = self.rng.choice((-1, 1))
            mv = [ax, lay, d]
        axis, layer, d = mv
        apply_move(st["cubies"], axis, layer, d)
        st["history"].append([axis, layer, d])
        st["moves"] += 1
        st["seq"] += 1
        st["last"] = {"axis": axis, "layer": layer, "dir": d, "kind": "turn"}
        return True

    def finished(self, pid):
        st = self.st.get(pid)
        return bool(st and is_solved(st["cubies"]))

    def on_finish(self, p, secs):
        st = self.st.get(p.id)
        if not st:
            return
        if self.n == 3 and secs < 60:
            self.award(p, "speed")
        if st["hints"] == 0:
            self.award(p, "clean")

    def progress(self, pid):
        st = self.st.get(pid)
        if not st:
            return [0, 1]
        return face_progress(st["cubies"], self.n)

    def points(self, p):
        st = self.st.get(p.id)
        if not st:
            return 0
        done, total = face_progress(st["cubies"], self.n)
        # Up to 12 points for sticker progress, minus hint penalties (+CLEAR=10 & FIRST=5 added by PuzzleRace)
        prog_pts = round(12 * done / max(1, total))
        return max(0, prog_pts - st["hints"] * HINT_COST)

    def public(self, p):
        st = self.st.get(p.id)
        if st is None:
            # Spectator: watch the leading active player (or start state)
            lead = next((q for q in self.live() if q.id in self.st), None)
            st = self.st[lead.id] if lead else {
                "cubies": self.start_cubies, "history": [], "moves": 0, "hints": 0, "seq": 0, "last": None
            }
        return {
            "n": self.n,
            "cubies": st["cubies"],
            "moves": st["moves"],
            "canUndo": bool(st["history"]),
            "hints": st["hints"],
            "seq": st["seq"],
            "last": st["last"],
            "elapsed": round(max(0.0, self.now() - self.t0), 2),
            "scrambleLen": len(self.scramble),
            "clearBonus": CLEAR,
        }
