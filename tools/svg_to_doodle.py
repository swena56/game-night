"""Bulk importer for Doodle Dash: converts standard SVG files or Google Quick, Draw! NDJSON
sketches into Doodle Dash's 100x100 absolute M/L/C/Q/Z stroke format.

Usage:
  python3 tools/svg_to_doodle.py svg INPUT_DIR_OR_FILE OUT.json [--category Thing] [--max-strokes 14] [--eps 0.9]
  python3 tools/svg_to_doodle.py quickdraw INPUT_DIR_OR_NDJSON OUT.json [--category Thing] [--per-file 1]
  python3 tools/svg_to_doodle.py selftest

Every generated entry is validated with tools/doodle_gen.py's problems() before being written,
so the output JSON can be inspected with `tools/doodle_gen.py sheet` and `tools/doodle_qa.py`,
then appended with `tools/doodle_gen.py add OUT.json`.
"""
import argparse
import json
import math
import os
import re
import sys
import xml.etree.ElementTree as ET

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..")
sys.path.insert(0, ROOT)
from tools.doodle_gen import MAX_STROKES, problems  # noqa: E402

PATH_TOKEN = re.compile(r"[MmLlHhVvCcSsQqTtAaZz]|[-+]?(?:\d+\.?\d*|\.\d+)(?:[eE][-+]?\d+)?")
TRANSFORM_RE = re.compile(r"([a-zA-Z]+)\s*\(([^)]*)\)")


# -- 2D affine transforms ---------------------------------------------------------------------------------

def _mat_mul(m1, m2):
    a1, b1, c1, d1, e1, f1 = m1
    a2, b2, c2, d2, e2, f2 = m2
    return (
        a1 * a2 + c1 * b2,
        b1 * a2 + d1 * b2,
        a1 * c2 + c1 * d2,
        b1 * c2 + d1 * d2,
        a1 * e2 + c1 * f2 + e1,
        b1 * e2 + d1 * f2 + f1,
    )


def _apply_mat(m, pt):
    a, b, c, d, e, f = m
    return (a * pt[0] + c * pt[1] + e, b * pt[0] + d * pt[1] + f)


def parse_transform(text):
    m = (1.0, 0.0, 0.0, 1.0, 0.0, 0.0)
    if not text:
        return m
    for kind, raw_args in TRANSFORM_RE.findall(text):
        nums = [float(x) for x in re.findall(r"[-+]?(?:\d+\.?\d*|\.\d+)(?:[eE][-+]?\d+)?", raw_args)]
        if kind == "translate" and nums:
            tx, ty = nums[0], nums[1] if len(nums) > 1 else 0.0
            t = (1.0, 0.0, 0.0, 1.0, tx, ty)
        elif kind == "scale" and nums:
            sx, sy = nums[0], nums[1] if len(nums) > 1 else nums[0]
            t = (sx, 0.0, 0.0, sy, 0.0, 0.0)
        elif kind == "rotate" and nums:
            ang = math.radians(nums[0])
            ca, sa = math.cos(ang), math.sin(ang)
            t = (ca, sa, -sa, ca, 0.0, 0.0)
            if len(nums) >= 3:
                cx, cy = nums[1], nums[2]
                t = _mat_mul((1.0, 0.0, 0.0, 1.0, cx, cy), _mat_mul(t, (1.0, 0.0, 0.0, 1.0, -cx, -cy)))
        elif kind == "matrix" and len(nums) >= 6:
            t = tuple(nums[:6])
        else:
            continue
        m = _mat_mul(m, t)
    return m


# -- SVG path & shape sampling ----------------------------------------------------------------------------

def _arc_points(x1, y1, rx, ry, phi_deg, large_arc, sweep, x2, y2, steps=16):
    """W3C SVG F.6.5 elliptical arc conversion to sampled points."""
    rx, ry = abs(rx), abs(ry)
    if rx < 1e-6 or ry < 1e-6 or (abs(x1 - x2) < 1e-6 and abs(y1 - y2) < 1e-6):
        return [(x2, y2)]
    phi = math.radians(phi_deg)
    cp, sp = math.cos(phi), math.sin(phi)
    dx2, dy2 = (x1 - x2) / 2.0, (y1 - y2) / 2.0
    x1p = cp * dx2 + sp * dy2
    y1p = -sp * dx2 + cp * dy2
    lam = (x1p * x1p) / (rx * rx) + (y1p * y1p) / (ry * ry)
    if lam > 1.0:
        s = math.sqrt(lam)
        rx *= s; ry *= s
    num = max(0.0, rx * rx * ry * ry - rx * rx * y1p * y1p - ry * ry * x1p * x1p)
    den = max(1e-9, rx * rx * y1p * y1p + ry * ry * x1p * x1p)
    coef = math.sqrt(num / den) * (-1.0 if bool(large_arc) == bool(sweep) else 1.0)
    cxp = coef * (rx * y1p / ry)
    cyp = coef * (-ry * x1p / rx)
    cx = cp * cxp - sp * cyp + (x1 + x2) / 2.0
    cy = sp * cxp + cp * cyp + (y1 + y2) / 2.0

    def vec_angle(ux, uy, vx, vy):
        dot = ux * vx + uy * vy
        mag = max(1e-9, math.hypot(ux, uy) * math.hypot(vx, vy))
        ang = math.acos(max(-1.0, min(1.0, dot / mag)))
        return -ang if (ux * vy - uy * vx) < 0 else ang

    ux, uy = (x1p - cxp) / rx, (y1p - cyp) / ry
    vx, vy = (-x1p - cxp) / rx, (-y1p - cyp) / ry
    theta1 = vec_angle(1.0, 0.0, ux, uy)
    dtheta = vec_angle(ux, uy, vx, vy)
    if not sweep and dtheta > 0:
        dtheta -= 2 * math.pi
    elif sweep and dtheta < 0:
        dtheta += 2 * math.pi

    n = max(4, int(math.ceil(abs(dtheta) / (math.pi / 8))))
    pts = []
    for i in range(1, n + 1):
        th = theta1 + dtheta * i / n
        ct, st = math.cos(th), math.sin(th)
        pts.append((cp * rx * ct - sp * ry * st + cx, sp * rx * ct + cp * ry * st + cy))
    return pts


def parse_path_subpaths(d):
    """Parse any SVG path string into a list of (points, closed) polylines."""
    tokens = PATH_TOKEN.findall(d or "")
    subpaths = []
    cur_pts = []
    cx = cy = sx = sy = 0.0
    last_ctrl = None
    last_cmd = ""
    i = 0

    def next_f():
        nonlocal i
        v = float(tokens[i]); i += 1
        return v

    def is_cmd(idx):
        return idx < len(tokens) and tokens[idx].isalpha()

    cmd = None
    while i < len(tokens):
        if is_cmd(i):
            cmd = tokens[i]; i += 1
        elif cmd is None:
            break
        rel = cmd.islower()
        uc = cmd.upper()
        if uc == "Z":
            if cur_pts:
                if math.dist(cur_pts[-1], (sx, sy)) > 1e-4:
                    cur_pts.append((sx, sy))
                subpaths.append((cur_pts, True))
                cur_pts = []
            cx, cy = sx, sy
            last_ctrl = None
            last_cmd = uc
            continue
        if uc == "M":
            if cur_pts:
                subpaths.append((cur_pts, False))
            nx, ny = next_f(), next_f()
            if rel:
                nx += cx; ny += cy
            cx, cy = sx, sy = nx, ny
            cur_pts = [(cx, cy)]
            cmd = "l" if rel else "L"
            last_ctrl = None
        elif uc == "L":
            nx, ny = next_f(), next_f()
            if rel:
                nx += cx; ny += cy
            cx, cy = nx, ny
            cur_pts.append((cx, cy))
            last_ctrl = None
        elif uc == "H":
            nx = next_f() + (cx if rel else 0.0)
            cx = nx
            cur_pts.append((cx, cy))
            last_ctrl = None
        elif uc == "V":
            ny = next_f() + (cy if rel else 0.0)
            cy = ny
            cur_pts.append((cx, cy))
            last_ctrl = None
        elif uc in ("C", "S"):
            if uc == "C":
                x1, y1, x2, y2, x, y = next_f(), next_f(), next_f(), next_f(), next_f(), next_f()
                if rel:
                    x1 += cx; y1 += cy; x2 += cx; y2 += cy; x += cx; y += cy
            else:
                x2, y2, x, y = next_f(), next_f(), next_f(), next_f()
                if rel:
                    x2 += cx; y2 += cy; x += cx; y += cy
                if last_cmd in ("C", "S") and last_ctrl:
                    x1, y1 = 2 * cx - last_ctrl[0], 2 * cy - last_ctrl[1]
                else:
                    x1, y1 = cx, cy
            for k in range(1, 13):
                t = k / 12.0; u = 1.0 - t
                px = u**3 * cx + 3*u*u*t * x1 + 3*u*t*t * x2 + t**3 * x
                py = u**3 * cy + 3*u*u*t * y1 + 3*u*t*t * y2 + t**3 * y
                cur_pts.append((px, py))
            cx, cy = x, y
            last_ctrl = (x2, y2)
        elif uc in ("Q", "T"):
            if uc == "Q":
                x1, y1, x, y = next_f(), next_f(), next_f(), next_f()
                if rel:
                    x1 += cx; y1 += cy; x += cx; y += cy
            else:
                x, y = next_f(), next_f()
                if rel:
                    x += cx; y += cy
                if last_cmd in ("Q", "T") and last_ctrl:
                    x1, y1 = 2 * cx - last_ctrl[0], 2 * cy - last_ctrl[1]
                else:
                    x1, y1 = cx, cy
            for k in range(1, 13):
                t = k / 12.0; u = 1.0 - t
                px = u*u * cx + 2*u*t * x1 + t*t * x
                py = u*u * cy + 2*u*t * y1 + t*t * y
                cur_pts.append((px, py))
            cx, cy = x, y
            last_ctrl = (x1, y1)
        elif uc == "A":
            rx, ry, rot, large, sweep, x, y = next_f(), next_f(), next_f(), next_f(), next_f(), next_f(), next_f()
            if rel:
                x += cx; y += cy
            cur_pts.extend(_arc_points(cx, cy, rx, ry, rot, large, sweep, x, y))
            cx, cy = x, y
            last_ctrl = None
        else:
            break
        last_cmd = uc
    if cur_pts:
        subpaths.append((cur_pts, False))
    return subpaths


def _tag_name(el):
    return el.tag.split("}")[-1].lower()


def extract_svg_subpaths(svg_path):
    """Extract all visible vector strokes from an SVG file as transformed (points, closed) polylines."""
    tree = ET.parse(svg_path)
    root = tree.getroot()
    out = []

    def walk(el, mat):
        tag = _tag_name(el)
        if tag in ("defs", "clippath", "mask", "style", "title", "desc", "metadata"):
            return
        if el.attrib.get("display") == "none" or el.attrib.get("visibility") == "hidden":
            return
        local = _mat_mul(mat, parse_transform(el.attrib.get("transform", "")))
        if tag == "path":
            for pts, closed in parse_path_subpaths(el.attrib.get("d", "")):
                if len(pts) >= 2:
                    out.append(([_apply_mat(local, p) for p in pts], closed))
        elif tag in ("circle", "ellipse"):
            cx = float(el.attrib.get("cx", 0))
            cy = float(el.attrib.get("cy", 0))
            rx = float(el.attrib.get("r", el.attrib.get("rx", 0)))
            ry = float(el.attrib.get("r", el.attrib.get("ry", 0)))
            if rx > 0 and ry > 0:
                pts = [(cx + rx * math.cos(2 * math.pi * k / 24), cy + ry * math.sin(2 * math.pi * k / 24)) for k in range(25)]
                out.append(([_apply_mat(local, p) for p in pts], True))
        elif tag == "rect":
            x, y = float(el.attrib.get("x", 0)), float(el.attrib.get("y", 0))
            w, h = float(el.attrib.get("width", 0)), float(el.attrib.get("height", 0))
            if w > 0 and h > 0:
                pts = [(x, y), (x + w, y), (x + w, y + h), (x, y + h), (x, y)]
                out.append(([_apply_mat(local, p) for p in pts], True))
        elif tag == "line":
            pts = [(float(el.attrib.get("x1", 0)), float(el.attrib.get("y1", 0))),
                   (float(el.attrib.get("x2", 0)), float(el.attrib.get("y2", 0)))]
            out.append(([_apply_mat(local, p) for p in pts], False))
        elif tag in ("polyline", "polygon"):
            nums = [float(v) for v in re.findall(r"[-+]?(?:\d+\.?\d*|\.\d+)(?:[eE][-+]?\d+)?", el.attrib.get("points", ""))]
            pts = [(nums[k], nums[k + 1]) for k in range(0, len(nums) - 1, 2)]
            if len(pts) >= 2:
                closed = tag == "polygon"
                if closed and math.dist(pts[0], pts[-1]) > 1e-4:
                    pts.append(pts[0])
                out.append(([_apply_mat(local, p) for p in pts], closed))
        for child in el:
            walk(child, local)

    walk(root, (1.0, 0.0, 0.0, 1.0, 0.0, 0.0))
    return out


# -- Simplification, normalization & outline-first ordering -----------------------------------------------

def _dp_simplify(pts, eps):
    """Ramer-Douglas-Peucker polyline simplification."""
    if len(pts) <= 2:
        return pts
    a, b = pts[0], pts[-1]
    dx, dy = b[0] - a[0], b[1] - a[1]
    d2 = dx * dx + dy * dy
    max_d, idx = -1.0, 0
    for i in range(1, len(pts) - 1):
        p = pts[i]
        if d2 < 1e-9:
            dist = math.dist(p, a)
        else:
            t = max(0.0, min(1.0, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / d2))
            dist = math.dist(p, (a[0] + dx * t, a[1] + dy * t))
        if dist > max_d:
            max_d, idx = dist, i
    if max_d > eps:
        left = _dp_simplify(pts[:idx + 1], eps)
        right = _dp_simplify(pts[idx:], eps)
        return left[:-1] + right
    return [a, b]


def _poly_len(pts):
    return sum(math.dist(a, b) for a, b in zip(pts, pts[1:]))


def _poly_score(pts):
    xs, ys = [p[0] for p in pts], [p[1] for p in pts]
    w, h = max(xs) - min(xs), max(ys) - min(ys)
    return (w * h) ** 0.5 * 2.0 + _poly_len(pts)


def polylines_to_doodle(subpaths, max_strokes=14, eps=0.9, pad=8.0, preserve_order=False):
    """Normalize polylines onto 100x100 canvas, simplify, cap stroke count, and format M/L/Z paths."""
    all_pts = [p for pts, _ in subpaths for p in pts]
    if len(all_pts) < 2:
        return []
    xs, ys = [p[0] for p in all_pts], [p[1] for p in all_pts]
    x0, x1, y0, y1 = min(xs), max(xs), min(ys), max(ys)
    span = max(1e-6, x1 - x0, y1 - y0)
    scale = (100.0 - 2 * pad) / span
    ox = (100.0 - (x1 - x0) * scale) / 2.0
    oy = (100.0 - (y1 - y0) * scale) / 2.0

    cleaned = []
    for idx, (pts, closed) in enumerate(subpaths):
        normed = [(ox + (p[0] - x0) * scale, oy + (p[1] - y0) * scale) for p in pts]
        if _poly_len(normed) < 1.5:
            continue
        if closed and len(normed) >= 4:
            # Simplify open loop without collapsing start==end into a single segment
            mid = len(normed) // 2
            simp = _dp_simplify(normed[:mid + 1], eps)[:-1] + _dp_simplify(normed[mid:], eps)
        else:
            simp = _dp_simplify(normed, eps)
        if len(simp) >= 2 and _poly_len(simp) >= 1.5:
            cleaned.append((idx, simp, closed))

    if not cleaned:
        return []

    cap = min(MAX_STROKES, max_strokes)
    if len(cleaned) > cap:
        # Keep the visually most significant strokes (largest outlines & longest lines)
        keep_ids = {idx for idx, _, _ in sorted(cleaned, key=lambda item: -_poly_score(item[1]))[:cap]}
        cleaned = [item for item in cleaned if item[0] in keep_ids]

    if not preserve_order:
        # Outline-first ordering: biggest contours first, small details last
        cleaned.sort(key=lambda item: -_poly_score(item[1]))

    paths = []
    for _, pts, closed in cleaned:
        coords = [(round(p[0], 1), round(p[1], 1)) for p in pts]
        if closed and len(coords) >= 3 and coords[0] == coords[-1]:
            coords = coords[:-1]
            d = "M" + " L".join(f"{x:g} {y:g}" for x, y in coords) + " Z"
        else:
            d = "M" + " L".join(f"{x:g} {y:g}" for x, y in coords)
        paths.append(d)
    return paths


def svg_file_to_entry(path, answer=None, category="Thing", aliases=None, max_strokes=14, eps=0.9):
    subpaths = extract_svg_subpaths(path)
    strokes = polylines_to_doodle(subpaths, max_strokes=max_strokes, eps=eps, preserve_order=False)
    name = (answer or re.sub(r"[-_]+", " ", os.path.splitext(os.path.basename(path))[0])).strip().lower()
    return [name, category, list(aliases or []), strokes]


def quickdraw_ndjson_to_entries(path, category="Thing", per_file=1, max_strokes=14, eps=1.1):
    """Pick the cleanest recognized sketch(es) near median stroke count from a Quick, Draw! simplified NDJSON."""
    candidates = []
    with open(path) as f:
        for line in f:
            line = line.strip()
            if not line:
                continue
            row = json.loads(line)
            if row.get("recognized") is False:
                continue
            drawing = row.get("drawing") or []
            if 2 <= len(drawing) <= max_strokes:
                candidates.append((row.get("word", "").strip().lower(), drawing))
            if len(candidates) >= 200:
                break
    if not candidates:
        return []
    counts = sorted(len(d) for _, d in candidates)
    median = counts[len(counts) // 2]
    candidates.sort(key=lambda item: abs(len(item[1]) - median))
    out = []
    for word, drawing in candidates[:per_file]:
        subpaths = [(list(zip(xs, ys)), False) for xs, ys in drawing if len(xs) >= 2]
        strokes = polylines_to_doodle(subpaths, max_strokes=max_strokes, eps=eps, preserve_order=True)
        entry = [word, category, [], strokes]
        if not problems(entry):
            out.append(entry)
    return out


# -- CLI & selftest ---------------------------------------------------------------------------------------

def cmd_selftest():
    import tempfile
    sample_svg = """<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">
      <g transform="translate(2, 2)">
        <circle cx="30" cy="30" r="24"/>
        <path d="M18 24 a4 4 0 1 0 8 0 a4 4 0 1 0 -8 0"/>
        <path d="M36 24 c0 -3 6 -3 6 0"/>
        <path d="M20 38 q10 10 20 0"/>
      </g>
    </svg>"""
    with tempfile.TemporaryDirectory() as td:
        svg_file = os.path.join(td, "smiley_face.svg")
        with open(svg_file, "w") as f:
            f.write(sample_svg)
        entry = svg_file_to_entry(svg_file, category="Thing")
        errs = problems(entry)
        assert not errs, f"SVG conversion failed validation: {errs}"
        assert entry[0] == "smiley face" and len(entry[3]) >= 3
        ndjson_file = os.path.join(td, "star.ndjson")
        with open(ndjson_file, "w") as f:
            f.write(json.dumps({"word": "star", "recognized": True, "drawing": [
                [[50, 60, 88, 65, 74, 50, 26, 35, 12, 40, 50], [12, 38, 38, 55, 84, 66, 84, 55, 38, 38, 12]],
                [[80, 88], [15, 15]],
            ]}) + "\n")
        qd = quickdraw_ndjson_to_entries(ndjson_file, category="Nature")
        assert len(qd) == 1 and not problems(qd[0]), qd
    print("ok: svg_to_doodle selftest passed (SVG primitives + arcs + transforms + QuickDraw NDJSON)")


def main():
    p = argparse.ArgumentParser(description="Convert SVGs or Quick, Draw! NDJSON into Doodle Dash JSON batches.")
    sub = p.add_subparsers(dest="cmd", required=True)
    sub.add_parser("selftest")

    ps = sub.add_parser("svg")
    ps.add_argument("input", help="SVG file or directory of SVGs")
    ps.add_argument("output", help="Output JSON batch file")
    ps.add_argument("--category", default="Thing")
    ps.add_argument("--max-strokes", type=int, default=14)
    ps.add_argument("--eps", type=float, default=0.9)

    pq = sub.add_parser("quickdraw")
    pq.add_argument("input", help="NDJSON file or directory of NDJSON files")
    pq.add_argument("output", help="Output JSON batch file")
    pq.add_argument("--category", default="Thing")
    pq.add_argument("--per-file", type=int, default=1)
    pq.add_argument("--max-strokes", type=int, default=14)
    pq.add_argument("--eps", type=float, default=1.1)

    args = p.parse_args()
    if args.cmd == "selftest":
        return cmd_selftest()

    files = [args.input] if os.path.isfile(args.input) else sorted(
        os.path.join(args.input, fn) for fn in os.listdir(args.input)
        if fn.lower().endswith(".svg" if args.cmd == "svg" else ".ndjson")
    )
    entries, rejected = [], 0
    for fp in files:
        if args.cmd == "svg":
            e = svg_file_to_entry(fp, category=args.category, max_strokes=args.max_strokes, eps=args.eps)
            errs = problems(e)
            if errs:
                rejected += 1
            else:
                entries.append(e)
        else:
            entries.extend(quickdraw_ndjson_to_entries(fp, category=args.category, per_file=args.per_file,
                                                       max_strokes=args.max_strokes, eps=args.eps))
    with open(args.output, "w") as f:
        json.dump(entries, f, indent=0, separators=(",", ":"))
        f.write("\n")
    print(f"wrote {len(entries)} validated drawings ({rejected} rejected) → {args.output}")


if __name__ == "__main__":
    main()
