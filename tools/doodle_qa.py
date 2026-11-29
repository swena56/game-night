"""Quality & Silhouette Similarity Auditor for Doodle Dash.

Catches visually ambiguous / duplicate monochrome silhouettes before bulk batches are added,
audits canvas coverage and balance, and exports unlabelled numbered grids for blind-guess QA.

Usage:
  python3 tools/doodle_qa.py catalog [--threshold 0.88] [--top 20]
  python3 tools/doodle_qa.py check BATCH.py|BATCH.json [--threshold 0.85]
  python3 tools/doodle_qa.py blind-sheet OUT.png BATCH.py|BATCH.json [--key KEY.json]
"""
import argparse
import json
import math
import operator
import os
import sys

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..")
sys.path.insert(0, ROOT)
from games.doodle import BOARD_GROUPS, BOARD_NAMES, stroke_points  # noqa: E402
from games.doodle_art import DRAWINGS, RETIRED, SCENES, TIERS  # noqa: E402
from games.doodle_scenes import bbox, pen_strokes  # noqa: E402
from tools.doodle_gen import problems, read_batch  # noqa: E402


def _raster_vec(paths, size=16):
    """Render strokes into a blurred 16x16 grayscale L2-normalized vector for fast silhouette comparison."""
    from PIL import Image, ImageDraw, ImageFilter
    img = Image.new("L", (size, size), 0)
    g = ImageDraw.Draw(img)
    sc = (size - 2) / 108.0
    for stroke in pen_strokes(paths):
        pts = [(1 + (x + 4) * sc, 1 + (y + 4) * sc) for x, y in stroke_points(stroke)]
        if len(pts) >= 2:
            g.line(pts, fill=255, width=1)
    img = img.filter(ImageFilter.GaussianBlur(radius=0.8))
    raw = img.tobytes()
    norm = math.sqrt(sum(v * v for v in raw)) or 1.0
    return tuple(v / norm for v in raw)


def _cosine(a, b):
    return sum(map(operator.mul, a, b))


def _coverage(paths):
    x0, y0, x1, y1 = bbox(paths)
    return round(x1 - x0, 1), round(y1 - y0, 1)


def cmd_catalog(threshold=0.88, top=20):
    active = [(i, d) for i, d in enumerate(DRAWINGS) if d[0] not in RETIRED]
    print(f"Catalog: {len(active)} active drawings ({len(RETIRED)} retired, {len(DRAWINGS)} total), "
          f"{sum(len(v) for v in SCENES.values())} scenes across {len(SCENES)} drawings")
    for name, grp in zip(BOARD_NAMES, BOARD_GROUPS):
        cnt = sum(1 for _, d in active if d[1] in grp)
        ts = [sum(1 for i, d in active if d[1] in grp and TIERS[i] == t) for t in (1, 2, 3)]
        print(f"  {name:18s}: {cnt:3d} total  (T1:{ts[0]:3d}, T2:{ts[1]:3d}, T3:{ts[2]:3d})")

    vecs = [_raster_vec(d[3]) for _, d in active]
    pairs = []
    n = len(active)
    for i in range(n):
        vi = vecs[i]
        di = active[i][1]
        for j in range(i + 1, n):
            sim = _cosine(vi, vecs[j])
            if sim >= threshold:
                dj = active[j][1]
                pairs.append((sim, di[0], dj[0], di[1] == dj[1]))
    pairs.sort(reverse=True)
    print(f"\nSilhouette pairs >= {threshold:.2f} similarity: {len(pairs)} found")
    for sim, a, b, same_cat in pairs[:top]:
        tag = " [same category!]" if same_cat else ""
        print(f"  {sim:.3f}  {a}  <->  {b}{tag}")


def cmd_check(batch_path, threshold=0.85):
    entries = read_batch(batch_path)
    base_vecs = [(d[0], d[1], _raster_vec(d[3])) for d in DRAWINGS]
    ok = 0
    warns = 0
    for e in entries:
        errs = problems(e)
        if errs:
            print(f"  FAIL {e[0]}: {'; '.join(errs)}")
            continue
        ok += 1
        w, h = _coverage(e[3])
        if max(w, h) < 40:
            print(f"  WARN {e[0]}: small bounding box ({w}x{h})")
            warns += 1
        v = _raster_vec(e[3])
        best = max((( _cosine(v, bv), name, cat) for name, cat, bv in base_vecs if name != e[0]), default=(0.0, "", ""))
        if best[0] >= threshold:
            print(f"  WARN {e[0]}: silhouette {best[0]:.3f} similar to existing '{best[1]}' ({best[2]})")
            warns += 1
    print(f"QA summary: {ok}/{len(entries)} valid, {warns} silhouette/size warnings")


def cmd_blind_sheet(out_png, batch_path, key_json=None):
    """Render up to 48 unlabelled drawings numbered #1..#N for blind-guess human or vision-model QA."""
    from PIL import Image, ImageDraw
    entries = read_batch(batch_path)[:48]
    cell, cols = 190, 8
    rows = max(1, (len(entries) + cols - 1) // cols)
    img = Image.new("RGB", (cols * cell, rows * cell), "#fffdf6")
    g = ImageDraw.Draw(img)
    key = {}
    for n, e in enumerate(entries):
        ox, oy, sc = (n % cols) * cell, (n // cols) * cell, (cell - 30) / 108
        g.rectangle([ox, oy, ox + cell - 1, oy + cell - 1], outline="#d8cdb4")
        for stroke in pen_strokes(e[3]):
            pts = [(ox + 10 + (x + 4) * sc, oy + 4 + (y + 4) * sc) for x, y in stroke_points(stroke)]
            g.line(pts, fill="#1d4ed8", width=3, joint="curve")
        g.text((ox + 6, oy + cell - 16), f"#{n + 1} ({e[1]})", fill="#3c2a46")
        key[str(n + 1)] = {"answer": e[0], "category": e[1], "aliases": e[2]}
    img.save(out_png)
    if key_json:
        with open(key_json, "w") as f:
            json.dump(key, f, indent=2)
    print(f"blind sheet ({len(entries)} drawings) → {out_png}" + (f" (key → {key_json})" if key_json else ""))


def main():
    p = argparse.ArgumentParser(description="Doodle Dash silhouette QA & similarity auditor.")
    sub = p.add_subparsers(dest="cmd", required=True)
    pc = sub.add_parser("catalog")
    pc.add_argument("--threshold", type=float, default=0.88)
    pc.add_argument("--top", type=int, default=20)
    pk = sub.add_parser("check")
    pk.add_argument("batch")
    pk.add_argument("--threshold", type=float, default=0.85)
    pb = sub.add_parser("blind-sheet")
    pb.add_argument("out")
    pb.add_argument("batch")
    pb.add_argument("--key", default=None)
    args = p.parse_args()
    if args.cmd == "catalog":
        cmd_catalog(args.threshold, args.top)
    elif args.cmd == "check":
        cmd_check(args.batch, args.threshold)
    else:
        cmd_blind_sheet(args.out, args.batch, args.key)


if __name__ == "__main__":
    main()
