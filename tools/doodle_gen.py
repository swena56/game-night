"""Doodle Dash drawing generator. Turns a word list (like doodle_8000_words.json: {"Nature": [...], "Food": [...],
"Places & Travel": [...], "Things": [...]}) into drawings in the exact form the game already plays:

    (answer, category, aliases, [svg path, ...])   on a 100×100 canvas, absolute M/L/C/Q/Z only

The server splits every path at each "M" into separate pen strokes, samples them with stroke_points(), times them
by stroke_length() (at least 0.7 s each) and reveals them point by point with partial_stroke(). Everything written
here is checked with those same functions, so a file that passes `check` plays without code changes.

  python3 tools/doodle_gen.py scenes WORDS.json      phrases like "cat in the rain" → an existing drawing, moved
                                                      into place, plus prop strokes  → games/doodle_scenes.json
  python3 tools/doodle_gen.py todo WORDS.json [OUT]  base nouns with no drawing yet, by group (the authoring queue)
  python3 tools/doodle_gen.py add NEW.json|NEW.py    validate new drawings (list of [answer, category, aliases,
                                                      strokes], or a .py batch using the doodle_art helpers)
                                                      and append them                → games/doodle_extra.json
  python3 tools/doodle_gen.py check                  validate both generated files (the tests run this too)
  python3 tools/doodle_gen.py sheet OUT.png [WHAT]   contact sheet for review: WHAT = scenes (one per scene type,
                                                      default), extra, a batch file, or text to match

games/doodle_extra.json is append-only: saved games remember pictures by their place in DRAWINGS.
"""
import json
import math
import os
import re
import sys

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..")
sys.path.insert(0, ROOT)
from games.doodle_art import DRAWINGS, BASE_COUNT, RETIRED, arc, circle, ellipse, poly, rect  # noqa: E402
from games.doodle import norm, stroke_length, stroke_points  # noqa: E402
from games.doodle_scenes import SCENE_TEMPLATES as SCENES, bbox, fit, pen_strokes, scene_allowed, transform  # noqa: E402

SCENES_FILE = os.path.join(ROOT, "games", "doodle_scenes.json")
EXTRA_FILE = os.path.join(ROOT, "games", "doodle_extra.json")
GROUP_CATEGORY = {"Nature": "Nature", "Food": "Food", "Places & Travel": "Place", "Things": "Thing"}
MAX_STROKES = 16       # pen strokes after splitting at M; each takes at least 0.7 s of the drawing clock
MIN_STROKE_LEN = 0.5   # shorter marks don't show
CANVAS = (-4, 104)     # the paper's viewBox


def problems(entry):
    """Why a drawing can't be played, or [] when it can."""
    answer, category, aliases, paths = entry
    errs = []
    if not isinstance(answer, str) or not answer.strip():
        errs.append("no answer")
    if not isinstance(category, str) or not category:
        errs.append("no category")
    if not isinstance(aliases, list) or not all(isinstance(a, str) for a in aliases):
        errs.append("aliases must be a list of strings")
    if not paths:
        return errs + ["no strokes"]
    for path in paths:
        bad = set(re.findall(r"[A-Za-z]", path)) - set("MLCQZ")
        if bad:
            errs.append(f"only absolute M L C Q Z allowed, found {''.join(sorted(bad))}")
    if errs:
        return errs
    strokes = pen_strokes(paths)
    if len(strokes) > MAX_STROKES:
        errs.append(f"{len(strokes)} pen strokes (max {MAX_STROKES})")
    for s in strokes:
        try:
            pts = stroke_points(s)
        except Exception as e:  # noqa: BLE001 - malformed numbers
            errs.append(f"unreadable stroke {s[:30]}: {e}"); continue
        if len(pts) < 2 or stroke_length(s) < MIN_STROKE_LEN:
            errs.append(f"stroke too short: {s[:30]}")
        if any(not (CANVAS[0] <= c <= CANVAS[1]) for p in pts for c in p):
            errs.append(f"off the canvas: {s[:30]}")
    return errs


# -- scene helpers (templates live in games/doodle_scenes.py so runtime composes them dynamically) --------


def drawn_names():
    """norm(name) → the active drawing it names (answers and aliases)."""
    names = {}
    for d in DRAWINGS:
        if d[0] in RETIRED:
            continue
        for n in (d[0], *d[2]):
            names.setdefault(norm(n), d)
    return names


def load_words(path):
    with open(path) as f:
        data = json.load(f)
    if not isinstance(data, dict) or not all(isinstance(v, list) for v in data.values()):
        raise SystemExit("word list must be {group: [words]}")
    return {g: [w.strip().lower() for w in ws if isinstance(w, str) and w.strip()] for g, ws in data.items()}


def make_scenes(words):
    names = drawn_names()
    out, skipped = {}, {}
    suffixes = sorted(SCENES, key=len, reverse=True)
    for group, ws in words.items():
        for w in ws:
            scene = next((s for s in suffixes if w.endswith(" " + s)), None)
            if not scene:
                continue
            base = names.get(norm(w[:-len(scene) - 1]))
            if not base:
                skipped[scene] = skipped.get(scene, 0) + 1
                continue
            if not scene_allowed(base[0], base[1], base[2], scene, w):
                continue
            box, align, props = SCENES[scene]
            strokes = fit(base[3], box, align) + list(props)
            entry = [base[0], base[1], [w], strokes]
            errs = problems(entry)
            if errs:
                print(f"  skip {w!r}: {errs[0]}"); continue
            variants = out.setdefault(base[0], [])
            same = next((v for v in variants if v["scene"] == scene), None)  # one look per scene (aliases repeat it)
            if not same:
                variants.append({"phrase": w, "scene": scene, "strokes": strokes})
            elif norm(w) == norm(f"{base[0]} {scene}"):
                same["phrase"] = w  # name it after the answer itself, not an alias
    return out, skipped


def bases(words):
    """Base nouns: single words, and phrases that start or end three or more other entries (\"polar bear\")."""
    out = {}
    for group, ws in words.items():
        seen, uses = set(ws), {}
        for w in ws:
            parts = w.split()
            for k in range(1, len(parts)):
                for cand in {" ".join(parts[:k]), " ".join(parts[-k:])}:
                    if cand in seen:
                        uses[cand] = uses.get(cand, 0) + 1
        found = {w for w in ws if " " not in w} | {w for w, n in uses.items() if n >= 3}
        # the list's templates ("X at night", "sleeping X"): word endings/beginnings shared by 10+ bases
        tails, heads = {}, {}
        for w in ws:
            for b in found:
                if w.startswith(b + " "):
                    tails[w[len(b) + 1:]] = tails.get(w[len(b) + 1:], 0) + 1
                if w.endswith(" " + b):
                    heads[w[:-len(b) - 1]] = heads.get(w[:-len(b) - 1], 0) + 1
        tails = {t for t, n in tails.items() if n >= 10}
        heads = {h for h, n in heads.items() if n >= 10}
        templated = {w for w in found for t in tails if w.endswith(" " + t) and w[:-len(t) - 1] in found}
        templated |= {w for w in found for h in heads if w.startswith(h + " ") and w[len(h) + 1:] in found}
        out[group] = sorted(found - templated)
    return out


# -- commands ---------------------------------------------------------------------------------------------

def cmd_scenes(path):
    out, skipped = make_scenes(load_words(path))
    compact = {ans: [v["scene"] if v["phrase"] == f"{ans} {v['scene']}" else [v["scene"], v["phrase"]] for v in vs]
               for ans, vs in out.items()}
    with open(SCENES_FILE, "w") as f:
        json.dump(compact, f, separators=(",", ":"), sort_keys=True)
        f.write("\n")
    n = sum(len(v) for v in compact.values())
    print(f"wrote {n} scenes for {len(compact)} drawings → {os.path.relpath(SCENES_FILE, ROOT)}")
    if skipped:
        print("phrases whose subject has no drawing yet (add it, then rerun):",
              ", ".join(f"{k} ×{v}" for k, v in sorted(skipped.items(), key=lambda kv: -kv[1])[:8]))


def cmd_todo(path, out_path=None):
    names = drawn_names()
    todo = {g: [{"answer": w, "category": GROUP_CATEGORY.get(g, "Thing")} for w in ws if norm(w) not in names]
            for g, ws in bases(load_words(path)).items()}
    out_path = out_path or os.path.join(ROOT, "data", "doodle_todo.json")
    with open(out_path, "w") as f:
        json.dump(todo, f, indent=1)
    print(f"{sum(map(len, todo.values()))} nouns to draw → {out_path}: " + ", ".join(f"{g} {len(v)}" for g, v in todo.items()))


def read_extra():
    if not os.path.exists(EXTRA_FILE):
        return []
    with open(EXTRA_FILE) as f:
        return json.load(f)


def read_batch(path):
    """A batch is JSON, or a .py file that sets NEW = [(answer, category, aliases, [paths]), ...] using the same
    helpers as doodle_art.py (poly, circle, ellipse, arc, rect, multi, rays), which is far easier to draw with."""
    if not path.endswith(".py"):
        with open(path) as f:
            return json.load(f)
    import games.doodle_art as art
    scope = {k: getattr(art, k) for k in ("poly", "circle", "ellipse", "arc", "rect", "multi", "rays")}
    scope["math"] = math
    with open(path) as f:
        exec(compile(f.read(), path, "exec"), scope)  # our own batch files under tools/doodle_batches/
    return [list(e) for e in scope["NEW"]]


def cmd_add(path):
    new = read_batch(path)
    extra, names = read_extra(), drawn_names()
    added = 0
    for entry in new:
        if isinstance(entry, dict):
            entry = [entry.get("answer"), entry.get("category"), entry.get("aliases", []), entry.get("strokes", [])]
        entry = [entry[0].strip().lower() if isinstance(entry[0], str) else entry[0], *entry[1:]]
        errs = problems(entry)
        clash = [n for n in (entry[0], *entry[2]) if isinstance(n, str) and norm(n) in names]
        if clash:
            errs.append(f"already a picture's name: {', '.join(clash)}")
        if errs:
            print(f"  reject {entry[0]!r}: {'; '.join(errs)}"); continue
        entry[3] = [transform(p, lambda q: q) for p in entry[3]]  # tidy numbers, same shape
        extra.append(entry)
        for n in (entry[0], *entry[2]):
            names[norm(n)] = entry
        added += 1
    with open(EXTRA_FILE, "w") as f:
        json.dump(extra, f, indent=0, separators=(",", ":"))
        f.write("\n")
    print(f"added {added} of {len(new)} → {os.path.relpath(EXTRA_FILE, ROOT)} ({len(extra)} in all)")


def cmd_prune_scenes():
    """Remove redundant, self-referential, or nonsensical scene pairings from games/doodle_scenes.json."""
    with open(SCENES_FILE) as f:
        raw = json.load(f)
    by_answer = {d[0]: d for d in DRAWINGS}
    kept, removed = {}, 0
    for ans, specs in sorted(raw.items()):
        d = by_answer.get(ans)
        if not d:
            removed += len(specs)
            continue
        good = []
        for sp in specs:
            sc = sp[0] if isinstance(sp, list) else sp["scene"] if isinstance(sp, dict) else sp
            ph = sp[1] if isinstance(sp, list) else sp.get("phrase", f"{ans} {sc}") if isinstance(sp, dict) else f"{ans} {sc}"
            if scene_allowed(d[0], d[1], d[2], sc, ph):
                good.append(sp)
            else:
                removed += 1
        if good:
            kept[ans] = good
    with open(SCENES_FILE, "w") as f:
        json.dump(kept, f, separators=(",", ":"), sort_keys=True)
        f.write("\n")
    total = sum(len(v) for v in kept.values())
    print(f"pruned {removed} scenes → {total} scenes across {len(kept)} drawings in {os.path.relpath(SCENES_FILE, ROOT)}")


def cmd_check():
    errs = []
    for i, d in enumerate(DRAWINGS[BASE_COUNT:]):
        errs += [f"extra #{i} {d[0]}: {e}" for e in problems(list(d))]
    seen = {}
    for idx, d in enumerate(DRAWINGS):
        if d[0] in RETIRED:
            continue
        for n in {norm(x) for x in (d[0], *d[2])}:
            if n in seen and seen[n] is not d and (idx >= BASE_COUNT or DRAWINGS.index(seen[n]) >= BASE_COUNT):
                errs.append(f"name {n!r} used by {seen[n][0]} and {d[0]}")
            seen.setdefault(n, d)
    from games.doodle_art import SCENES as LOADED
    by_answer = {d[0]: d for d in DRAWINGS}
    for answer, variants in LOADED.items():
        if answer not in by_answer:
            errs.append(f"scene for unknown drawing {answer!r}")
            continue
        d = by_answer[answer]
        for v in variants:
            if not scene_allowed(d[0], d[1], d[2], v["scene"], v["phrase"]):
                errs.append(f"scene {v['phrase']!r}: disallowed pairing ({v['scene']!r} on {answer!r})")
            errs += [f"scene {v['phrase']!r}: {e}" for e in problems([answer, "x", [v["phrase"]], v["strokes"]])]
    for e in errs:
        print(" ", e)
    active = sum(1 for d in DRAWINGS if d[0] not in RETIRED)
    print(f"{'FAIL' if errs else 'ok'}: {active} active ({len(RETIRED)} retired), {len(DRAWINGS) - BASE_COUNT} extra drawings, "
          f"{sum(len(v) for v in LOADED.values())} scenes")
    from games.doodle_art import TIERS  # board-race difficulty split (games/doodle_art.py _tiers / TIER_OVERRIDES)
    active_tiers = [TIERS[i] for i, d in enumerate(DRAWINGS) if d[0] not in RETIRED]
    print("   active tiers: " + ", ".join(f"{t} {active_tiers.count(t)}" for t in (1, 2, 3)) + "  (1 easy … 3 hard)")
    return not errs


def cmd_sheet(out, what="scenes"):
    """Up to 48 labelled drawings on one PNG, the way the paper shows them (needs Pillow)."""
    from PIL import Image, ImageDraw
    from games.doodle_art import SCENES as LOADED
    items = []
    if what == "scenes":
        by_scene = {}
        for answer, looks in sorted(LOADED.items()):
            for v in looks:
                by_scene.setdefault(v["scene"], (v["phrase"], v["strokes"]))
        items = list(by_scene.values())
    elif what.endswith((".py", ".json")):
        items = [(e[0], e[3]) for e in read_batch(what)]
    elif what == "extra":
        items = [(d[0], d[3]) for d in DRAWINGS[BASE_COUNT:]]
    else:
        items = [(v["phrase"], v["strokes"]) for looks in LOADED.values() for v in looks if what in v["phrase"]]
        items += [(d[0], d[3]) for d in DRAWINGS if what in d[0]]
    items = items[:48]
    cell, cols = 190, 8
    rows = max(1, (len(items) + cols - 1) // cols)
    img = Image.new("RGB", (cols * cell, rows * cell), "#fffdf6")
    g = ImageDraw.Draw(img)
    for n, (label, paths) in enumerate(items):
        ox, oy, sc = (n % cols) * cell, (n // cols) * cell, (cell - 30) / 108
        g.rectangle([ox, oy, ox + cell - 1, oy + cell - 1], outline="#d8cdb4")
        for k, stroke in enumerate(pen_strokes(paths)):
            pts = [(ox + 10 + (x + 4) * sc, oy + 4 + (y + 4) * sc) for x, y in stroke_points(stroke)]
            g.line(pts, fill="#1d4ed8", width=3, joint="curve")
        g.text((ox + 6, oy + cell - 16), label[:30], fill="#3c2a46")
    img.save(out)
    print(f"{len(items)} drawings → {out}")


if __name__ == "__main__":
    args = sys.argv[1:]
    if not args or args[0] not in {"scenes", "prune-scenes", "todo", "add", "check", "sheet"}:
        raise SystemExit(__doc__)
    if args[0] == "check":
        sys.exit(0 if cmd_check() else 1)
    if args[0] == "prune-scenes":
        cmd_prune_scenes()
        sys.exit(0)
    if len(args) < 2:
        raise SystemExit(__doc__)
    {"scenes": cmd_scenes, "todo": cmd_todo, "add": cmd_add, "sheet": cmd_sheet}[args[0]](*args[1:])
