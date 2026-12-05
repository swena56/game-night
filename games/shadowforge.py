"""Shadow Forge: an original 3D silhouette-sculpting race for 1–6 players.

Everyone gets the same N×N×N crystal cage and three target silhouettes (Front, Side, Top).
Place and carve glowing 3D voxels so that all three orthogonal spotlights cast the exact
target shadows on the Back, Left, and Floor walls simultaneously — with zero spill shadows.

Built on the shared puzzle race (games/puzzlerace.py).
"""
from .base import Game, GameError
from .puzzlerace import PuzzleRace


def coords(idx, n):
    """Flat voxel index -> (x, y, z) in [0, n)^3."""
    x = idx % n
    z = (idx // n) % n
    y = idx // (n * n)
    return x, y, z


def vidx(x, y, z, n):
    """(x, y, z) in [0, n)^3 -> flat voxel index."""
    return y * n * n + z * n + x


def project(voxels, n):
    """Compute the three orthogonal N×N shadow projections of a voxel set."""
    front = [[0] * n for _ in range(n)]  # [y][x], lit from +Z onto back wall
    side = [[0] * n for _ in range(n)]   # [y][z], lit from +X onto left wall
    top = [[0] * n for _ in range(n)]    # [z][x], lit from +Y onto floor
    for i in voxels:
        x, y, z = coords(i, n)
        front[y][x] = 1
        side[y][z] = 1
        top[z][x] = 1
    return {"front": front, "side": side, "top": top}


def is_spill_voxel(idx, targets, n):
    """True if placing a voxel at idx casts a shadow outside any target wall."""
    x, y, z = coords(idx, n)
    return not (targets["front"][y][x] and targets["side"][y][z] and targets["top"][z][x])


def evaluate(voxels, targets, n):
    """Return (matched_target_cells, total_target_cells, spill_cells) across all 3 walls."""
    cur = project(voxels, n)
    matched = total = spills = 0
    for wall in ("front", "side", "top"):
        tw, cw = targets[wall], cur[wall]
        for r in range(n):
            tr, cr = tw[r], cw[r]
            for c in range(n):
                if tr[c]:
                    total += 1
                    if cr[c]:
                        matched += 1
                elif cr[c]:
                    spills += 1
    return matched, total, spills


def max_hull(targets, n):
    """Every voxel (x, y, z) whose 3 projections all lie inside the target shadows."""
    return [
        vidx(x, y, z, n)
        for y in range(n)
        for z in range(n)
        for x in range(n)
        if targets["front"][y][x] and targets["side"][y][z] and targets["top"][z][x]
    ]


def prune_irredundant(rng, voxels, n):
    """Remove any voxel whose removal leaves all three shadow projections unchanged."""
    sol = list(dict.fromkeys(voxels))
    base = project(sol, n)
    order = list(sol)
    rng.shuffle(order)
    for v in order:
        if len(sol) <= 1:
            break
        trial = [u for u in sol if u != v]
        if project(trial, n) == base:
            sol = trial
    return sorted(sol)


def make_puzzle(rng, n):
    """Generate a visually interesting, irredundant 3D sculpture in [0, n)^3.

    Returns (sorted_solution_indices, targets_dict).
    """
    k_lo, k_hi = {3: (4, 6), 4: (6, 9), 5: (9, 13)}.get(n, (6, 9))
    min_layers = max(2, n - 1)
    best = None

    for _ in range(48):
        target_k = rng.randint(k_lo, k_hi)
        # Seed with one random voxel and grow a connected/bridged 3D sculpture.
        vox = {(rng.randrange(n), rng.randrange(n), rng.randrange(n))}
        attempts = 0
        while len(vox) < target_k and attempts < 80:
            attempts += 1
            if rng.random() < 0.72:
                bx, by, bz = rng.choice(sorted(vox))
                dx, dy, dz = rng.choice(((1, 0, 0), (-1, 0, 0), (0, 1, 0), (0, -1, 0), (0, 0, 1), (0, 0, -1)))
                nx, ny, nz = bx + dx, by + dy, bz + dz
                if 0 <= nx < n and 0 <= ny < n and 0 <= nz < n:
                    vox.add((nx, ny, nz))
            else:
                vox.add((rng.randrange(n), rng.randrange(n), rng.randrange(n)))

        raw = [vidx(x, y, z, n) for x, y, z in vox]
        sol = prune_irredundant(rng, raw, n)
        if len(sol) < max(3, n):
            continue

        targets = project(sol, n)
        xs = {coords(i, n)[0] for i in sol}
        ys = {coords(i, n)[1] for i in sol}
        zs = {coords(i, n)[2] for i in sol}
        wall_counts = [sum(sum(row) for row in targets[w]) for w in ("front", "side", "top")]
        hull_n = len(max_hull(targets, n))

        # Score candidate quality: spans 3D axes, balanced wall density, non-trivial hull.
        good_span = len(xs) >= min_layers and len(ys) >= min_layers and len(zs) >= min_layers
        good_density = all(n <= c <= int(n * n * 0.75) for c in wall_counts)
        if good_span and good_density and hull_n > len(sol):
            return sol, targets

        score = (int(good_span) * 4) + (int(good_density) * 2) + (1 if hull_n > len(sol) else 0) + len(ys)
        if best is None or score > best[0]:
            best = (score, sol, targets)

    if best is not None:
        return best[1], best[2]
    # Deterministic fallback: 3D staircase along the diagonal.
    sol = [vidx(i, i, (i + 1) % n, n) for i in range(n)]
    return sorted(sol), project(sol, n)


class ShadowForge(PuzzleRace):
    id = "shadowforge"
    name = "Shadow Forge"
    icon = "🔦"
    category = "words"
    blurb = "Sculpt glowing 3D blocks so Front, Side, and Top spotlights cast exact target shadows."
    solo_bots = 2
    noun = "sculpture"
    BOT = {"easy": 4.2, "normal": 2.6, "hard": 1.5}
    badges = {
        **Game.badges,
        "minimal": ("💎", "Master sculptor", "Solve a sculpture at or under par with no hints"),
        "speed": ("⚡", "Flash forge", "Solve a sculpture in under 20 seconds"),
        "clean": ("✨", "Zero spills", "Solve a sculpture without ever casting a spill shadow"),
    }
    howto = [
        "Place glowing crystal blocks inside the 3D cage so the Front, Side, and Top spotlights cast the exact target shadows on all three walls.",
        "Pick a height layer (L1–LN or W/S) and tap any glowing grid cell to place a block. Tap any existing block to carve it away.",
        "Hover a cell to preview all three shadow hits before placing. Gold outlines need shadow; emerald means matched; crimson means a spill shadow where light should pass.",
        "Drag to orbit the 3D forge, or tap 3D / Front / Side / Top camera buttons to inspect any wall straight on.",
        "Match all three walls with zero spills to finish! Solve at or under the Par block count with no hints for a +4 ✨ Master Sculptor bonus.",
    ]
    settings_schema = {
        "size": ("Cage size", [(3, "3×3×3 Quick"), (4, "4×4×4 Standard"), (5, "5×5×5 Master")], 4),
        "rounds": ("Sculptures", [(1, "1"), (3, "3"), (5, "5")], 3),
        "secs": ("Time per sculpture", [(60, "1 min"), (90, "1.5 min"), (120, "2 min"), (0, "Untimed")], 90),
        "strict": ("Block limit", [(False, "Par bonus (+4)"), (True, "Strict par cap")], False),
        "daily": ("Sculptures", [(False, "🎲 Random"), (True, "📅 Today's sculptures (UTC)")], False),
    }

    # -- PuzzleRace hooks

    def new_puzzle(self, rng):
        self.n = self.s["size"]
        self.solution, self.targets = make_puzzle(rng, self.n)
        self.par = len(self.solution)
        self.hull = max_hull(self.targets, self.n)
        self.total_cells = sum(sum(row) for w in self.targets.values() for row in w)
        return f"{self.n}×{self.n}×{self.n} cage · par {self.par} blocks"

    def fresh(self):
        return {"voxels": [], "hints": 0, "spills_ever": 0}

    def move(self, p, st, a):
        kind = a.get("type")
        if kind == "toggle":
            idx = a.get("idx")
            if type(idx) is not int or not (0 <= idx < self.n ** 3):
                raise GameError("Invalid voxel position.")
            if idx in st["voxels"]:
                st["voxels"].remove(idx)
            else:
                if self.s.get("strict") and len(st["voxels"]) >= self.par:
                    raise GameError(f"Strict par: at most {self.par} blocks allowed.")
                st["voxels"].append(idx)
                st["voxels"].sort()
                if is_spill_voxel(idx, self.targets, self.n):
                    st["spills_ever"] += 1
            return
        if kind == "clear":
            st["voxels"] = []
            return
        if kind == "hint":
            self.require_hints()
            # First fix any spill voxel so hints always move toward a valid sculpture.
            spills = [v for v in st["voxels"] if is_spill_voxel(v, self.targets, self.n)]
            if spills:
                st["voxels"].remove(spills[0])
                st["hints"] += 1
                return
            missing = [v for v in self.solution if v not in st["voxels"]]
            if not missing:
                raise GameError("Your sculpture is already complete!")
            if self.s.get("strict") and len(st["voxels"]) >= self.par:
                extras = [v for v in st["voxels"] if v not in self.solution]
                if extras:
                    st["voxels"].remove(extras[0])
            st["voxels"].append(missing[0])
            st["voxels"].sort()
            st["hints"] += 1
            return
        raise GameError("Unknown action.")

    def bot_move(self, p, st):
        level = p.bot or "normal"
        # Always clean up any spill first.
        spills = [v for v in st["voxels"] if is_spill_voxel(v, self.targets, self.n)]
        if spills:
            st["voxels"].remove(spills[0])
            return True

        missing = [v for v in self.solution if v not in st["voxels"]]
        if not missing:
            return False

        # Easy bots occasionally try a near-miss voxel (matches 2 walls, spills 1) for natural pacing.
        if level == "easy" and not self.s.get("strict") and len(st["voxels"]) < self.par and self.rng.random() < 0.22:
            near = []
            for i in range(self.n ** 3):
                if i in st["voxels"]:
                    continue
                x, y, z = coords(i, self.n)
                hits = self.targets["front"][y][x] + self.targets["side"][y][z] + self.targets["top"][z][x]
                if hits == 2:
                    near.append(i)
            if near:
                st["voxels"].append(self.rng.choice(near))
                st["voxels"].sort()
                st["spills_ever"] += 1
                return True

        # Normal bots occasionally place a valid redundant voxel from the hull.
        if level == "normal" and not self.s.get("strict") and self.rng.random() < 0.08:
            redundant = [v for v in self.hull if v not in self.solution and v not in st["voxels"]]
            if redundant:
                st["voxels"].append(self.rng.choice(redundant))
                st["voxels"].sort()
                return True

        # Enforce strict cap if a bot somehow holds an extra non-solution block.
        if self.s.get("strict") and len(st["voxels"]) >= self.par:
            extras = [v for v in st["voxels"] if v not in self.solution]
            if extras:
                st["voxels"].remove(extras[0])
                return True
            return False

        pick = self.rng.choice(missing)
        st["voxels"].append(pick)
        st["voxels"].sort()
        return True

    def finished(self, pid):
        st = self.st.get(pid)
        if not st:
            return False
        matched, total, spills = evaluate(st["voxels"], self.targets, self.n)
        return matched == total and spills == 0

    def on_finish(self, p, secs):
        st = self.st.get(p.id)
        if not st:
            return
        if len(st["voxels"]) <= self.par and st["hints"] == 0:
            self.award(p, "minimal")
            self.moment(f"💎 {p.name} hit par ({len(st['voxels'])} blocks)!", "gold", "fanfare")
        if secs < 20.0:
            self.award(p, "speed")
        if st["spills_ever"] == 0:
            self.award(p, "clean")

    def progress(self, pid):
        st = self.st.get(pid)
        if not st:
            return [0, max(1, self.total_cells)]
        matched, total, spills = evaluate(st["voxels"], self.targets, self.n)
        return [max(0, matched - spills), max(1, total)]

    def points(self, p):
        st = self.st.get(p.id)
        if not st:
            return 0
        matched, total, spills = evaluate(st["voxels"], self.targets, self.n)
        base = round(10 * max(0, matched - spills) / max(1, total))
        par_bonus = 4 if (p.id in self.done and len(st["voxels"]) <= self.par and st["hints"] == 0) else 0
        return max(0, base + par_bonus - 2 * st["hints"])

    def public(self, p):
        st = self.st.get(p.id)
        return {
            "n": self.n,
            "par": self.par,
            "strict": bool(self.s.get("strict")),
            "targets": self.targets,
            "voxels": list(st["voxels"]) if st else [],
            "hints": st["hints"] if st else 0,
            "hintsOk": self.room.hints_ok(),
            "solution": list(self.solution) if self.stage == "reveal" else None,
            "standings": self.standings() if self.stage == "reveal" else None,
        }
