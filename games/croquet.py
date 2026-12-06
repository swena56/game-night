"""Croquet: realistic 3D outdoor lawn croquet with server-authoritative physics.

Supports Backyard 9-Wicket Croquet (default), Golf Croquet (6-Wicket), Quick Play
(5-Wicket), and Practice Mode, plus Singles/Teams, Local Pass-and-Play, Online
Multiplayer (1-6 players), and 3 AI difficulty levels (Easy, Medium, Hard).

Coordinate system (meters, right-handed, matching Three.js ground plane):
  x: West (-) to East (+)
  z: North (-) to South (+)
Physics runs at a fixed 240 Hz timestep with dynamic sub-stepping to guarantee
zero collision tunneling through balls, wicket posts, or stakes.
"""
import math
import random
import time

from .base import Game, GameError

# ---------- Physical constants (meters, seconds) ----------
BALL_R = 0.046          # 9.2 cm standard croquet ball diameter
POST_R = 0.006          # 1.2 cm authentic steel wicket upright diameter
WICKET_HALF = 0.075     # 15.0 cm inner opening (clearance ~2.9 cm each side)
STAKE_R = 0.020         # 4.0 cm wooden stake diameter
DT = 1.0 / 240.0        # fixed simulation timestep
MAX_SUB_DISP = 0.010    # max displacement per substep (< BALL_R/4, prevents tunneling)
MAX_STEPS = 240 * 14    # 14 seconds max simulation per shot
FRAME_STRIDE = 8        # 30 fps trajectory keyframes sent to clients
STOP_SPEED = 0.016      # natural quiet resting threshold (m/s)
BOUNDARY_INSET = 0.85   # USCA 1-yard (~0.85 m) line-in placement for out-of-bounds
APRON_MARGIN = 1.15     # outer rough grass apron beyond boundary line
MAX_SPEED = 9.2         # max ball launch speed at 100% power (m/s)

# Surface rolling resistance decelerations (m/s^2)
SURFACES = {
    "club": {"label": "Club Lawn (Fast)", "roll": 0.92, "rough": 2.4, "slide": 2.6},
    "backyard": {"label": "Backyard Grass (Standard)", "roll": 1.28, "rough": 3.0, "slide": 3.2},
    "lush": {"label": "Lush Lawn (Slow)", "roll": 1.68, "rough": 3.6, "slide": 3.8},
}

BALL_RESTITUTION = 0.86
POST_RESTITUTION = 0.72
STAKE_RESTITUTION = 0.65

# Standard 6-ball croquet color order (first-colors / second-colors)
BALL_PALETTE = [
    {"key": "blue",   "name": "Blue",   "hex": "#2255a4"},
    {"key": "red",    "name": "Red",    "hex": "#c4302b"},
    {"key": "black",  "name": "Black",  "hex": "#232629"},
    {"key": "yellow", "name": "Yellow", "hex": "#d9a726"},
    {"key": "green",  "name": "Green",  "hex": "#2d7a47"},
    {"key": "orange", "name": "Orange", "hex": "#d46a24"},
]


# ---------- Data-driven CourseManager ----------

def _make_backyard_course():
    """Traditional 9-wicket double-diamond backyard croquet court with 2 stakes."""
    wickets = [
        {"id": "W1", "x": 0.0,  "z":  9.2, "nx": 0.0, "nz": -1.0, "label": "Wicket 1"},
        {"id": "W2", "x": 0.0,  "z":  6.6, "nx": 0.0, "nz": -1.0, "label": "Wicket 2"},
        {"id": "W3", "x": 3.6,  "z":  3.6, "nx": 0.0, "nz": -1.0, "label": "East-South Wing"},
        {"id": "W4", "x": 0.0,  "z":  0.0, "nx": 0.0, "nz": -1.0, "label": "Center Wicket"},
        {"id": "W5", "x": -3.6, "z": -3.6, "nx": 0.0, "nz": -1.0, "label": "West-North Wing"},
        {"id": "W6", "x": 0.0,  "z": -6.6, "nx": 0.0, "nz": -1.0, "label": "North Inner"},
        {"id": "W7", "x": 0.0,  "z": -9.2, "nx": 0.0, "nz": -1.0, "label": "North Outer"},
        {"id": "W8", "x": 3.6,  "z": -3.6, "nx": 0.0, "nz":  1.0, "label": "East-North Wing"},
        {"id": "W9", "x": -3.6, "z":  3.6, "nx": 0.0, "nz":  1.0, "label": "West-South Wing"},
    ]
    stakes = [
        {"id": "stake_s", "x": 0.0, "z":  11.2, "label": "Finishing Stake"},
        {"id": "stake_n", "x": 0.0, "z": -11.2, "label": "Turning Stake"},
    ]
    sequence = [
        {"kind": "wicket", "id": "W1", "dir": [0.0, -1.0], "name": "Wicket 1 (North)"},
        {"kind": "wicket", "id": "W2", "dir": [0.0, -1.0], "name": "Wicket 2 (North)"},
        {"kind": "wicket", "id": "W3", "dir": [0.0, -1.0], "name": "Wicket 3 (SE Wing)"},
        {"kind": "wicket", "id": "W4", "dir": [0.0, -1.0], "name": "Wicket 4 (Center N)"},
        {"kind": "wicket", "id": "W5", "dir": [0.0, -1.0], "name": "Wicket 5 (NW Wing)"},
        {"kind": "wicket", "id": "W6", "dir": [0.0, -1.0], "name": "Wicket 6 (North Inner)"},
        {"kind": "wicket", "id": "W7", "dir": [0.0, -1.0], "name": "Wicket 7 (North Outer)"},
        {"kind": "stake",  "id": "stake_n", "dir": [0.0, -1.0], "name": "Turning Stake"},
        {"kind": "wicket", "id": "W7", "dir": [0.0,  1.0], "name": "Wicket 8 (North Outer S)"},
        {"kind": "wicket", "id": "W6", "dir": [0.0,  1.0], "name": "Wicket 9 (North Inner S)"},
        {"kind": "wicket", "id": "W8", "dir": [0.0,  1.0], "name": "Wicket 10 (NE Wing)"},
        {"kind": "wicket", "id": "W4", "dir": [0.0,  1.0], "name": "Wicket 11 (Center S)"},
        {"kind": "wicket", "id": "W9", "dir": [0.0,  1.0], "name": "Wicket 12 (SW Wing)"},
        {"kind": "wicket", "id": "W2", "dir": [0.0,  1.0], "name": "Wicket 13 (South Inner S)"},
        {"kind": "wicket", "id": "W1", "dir": [0.0,  1.0], "name": "Wicket 14 (South Outer S)"},
        {"kind": "stake",  "id": "stake_s", "dir": [0.0,  1.0], "name": "Finishing Stake"},
    ]
    return {
        "id": "backyard",
        "name": "Backyard 9-Wicket",
        "width": 14.0,
        "length": 26.0,
        "wickets": wickets,
        "stakes": stakes,
        "sequence": sequence,
        "tee": [0.0, 10.35],
        "tee_aim": -math.pi / 2,  # facing North (-z)
    }


def _make_golf_course():
    """Traditional 6-wicket Golf Croquet lawn layout with center peg."""
    wickets = [
        {"id": "H1", "x": -3.8, "z":  4.8, "nx": 0.0, "nz": -1.0, "label": "Hoop 1 (SW)"},
        {"id": "H2", "x": -3.8, "z": -4.8, "nx": 0.0, "nz":  1.0, "label": "Hoop 2 (NW)"},
        {"id": "H3", "x":  3.8, "z": -4.8, "nx": 0.0, "nz": -1.0, "label": "Hoop 3 (NE)"},
        {"id": "H4", "x":  3.8, "z":  4.8, "nx": 0.0, "nz":  1.0, "label": "Hoop 4 (SE)"},
        {"id": "H5", "x":  0.0, "z":  4.8, "nx": 0.0, "nz": -1.0, "label": "Hoop 5 (South Center)"},
        {"id": "H6", "x":  0.0, "z": -4.8, "nx": 0.0, "nz":  1.0, "label": "Hoop 6 (North Center)"},
    ]
    stakes = [
        {"id": "stake_c", "x": 0.0, "z": 0.0, "label": "Center Peg"},
    ]
    sequence = [
        {"kind": "wicket", "id": "H1", "dir": [0.0, -1.0], "name": "Hoop 1 (North)"},
        {"kind": "wicket", "id": "H2", "dir": [0.0, -1.0], "name": "Hoop 2 (North)"},
        {"kind": "wicket", "id": "H3", "dir": [0.0,  1.0], "name": "Hoop 3 (South)"},
        {"kind": "wicket", "id": "H4", "dir": [0.0,  1.0], "name": "Hoop 4 (South)"},
        {"kind": "wicket", "id": "H5", "dir": [0.0, -1.0], "name": "Hoop 5 (North)"},
        {"kind": "wicket", "id": "H6", "dir": [0.0,  1.0], "name": "Hoop 6 (South)"},
        {"kind": "wicket", "id": "H1", "dir": [0.0,  1.0], "name": "Hoop 7 (H1 South)"},
        {"kind": "wicket", "id": "H2", "dir": [0.0,  1.0], "name": "Hoop 8 (H2 South)"},
        {"kind": "wicket", "id": "H3", "dir": [0.0, -1.0], "name": "Hoop 9 (H3 North)"},
        {"kind": "wicket", "id": "H4", "dir": [0.0, -1.0], "name": "Hoop 10 (H4 North)"},
        {"kind": "wicket", "id": "H5", "dir": [0.0,  1.0], "name": "Hoop 11 (H5 South)"},
        {"kind": "wicket", "id": "H6", "dir": [0.0, -1.0], "name": "Hoop 12 (H6 North)"},
        {"kind": "wicket", "id": "H3", "dir": [0.0,  1.0], "name": "Hoop 13 (Decider)"},
    ]
    return {
        "id": "golf",
        "name": "Golf Croquet 6-Wicket",
        "width": 14.0,
        "length": 20.0,
        "wickets": wickets,
        "stakes": stakes,
        "sequence": sequence,
        "tee": [5.4, 8.2],
        "tee_aim": math.atan2(4.8 - 8.2, -3.8 - 5.4),
        "win_hoops": 7,
    }


def _make_quick_course():
    """Compact 5-wicket diamond course for shorter multiplayer sessions."""
    wickets = [
        {"id": "Q1", "x":  0.0, "z":  5.6, "nx": 0.0, "nz": -1.0, "label": "Wicket 1"},
        {"id": "Q2", "x":  2.9, "z":  1.2, "nx": 0.0, "nz": -1.0, "label": "East Wing"},
        {"id": "Q3", "x":  0.0, "z": -2.4, "nx": 0.0, "nz": -1.0, "label": "Center Wicket"},
        {"id": "Q4", "x":  0.0, "z": -5.6, "nx": 0.0, "nz": -1.0, "label": "North Wicket"},
        {"id": "Q5", "x": -2.9, "z":  1.2, "nx": 0.0, "nz":  1.0, "label": "West Wing"},
    ]
    stakes = [
        {"id": "stake_s", "x": 0.0, "z":  7.6, "label": "Finishing Stake"},
        {"id": "stake_n", "x": 0.0, "z": -7.6, "label": "Turning Stake"},
    ]
    sequence = [
        {"kind": "wicket", "id": "Q1", "dir": [0.0, -1.0], "name": "Wicket 1 (North)"},
        {"kind": "wicket", "id": "Q2", "dir": [0.0, -1.0], "name": "East Wing (North)"},
        {"kind": "wicket", "id": "Q3", "dir": [0.0, -1.0], "name": "Center (North)"},
        {"kind": "wicket", "id": "Q4", "dir": [0.0, -1.0], "name": "North Wicket"},
        {"kind": "stake",  "id": "stake_n", "dir": [0.0, -1.0], "name": "Turning Stake"},
        {"kind": "wicket", "id": "Q5", "dir": [0.0,  1.0], "name": "West Wing (South)"},
        {"kind": "wicket", "id": "Q1", "dir": [0.0,  1.0], "name": "Final Wicket (South)"},
        {"kind": "stake",  "id": "stake_s", "dir": [0.0,  1.0], "name": "Finishing Stake"},
    ]
    return {
        "id": "quick",
        "name": "Quick Play 5-Wicket",
        "width": 12.0,
        "length": 18.0,
        "wickets": wickets,
        "stakes": stakes,
        "sequence": sequence,
        "tee": [0.0, 6.75],
        "tee_aim": -math.pi / 2,
    }


COURSES = {
    "backyard": _make_backyard_course(),
    "golf": _make_golf_course(),
    "quick": _make_quick_course(),
    "practice": {**_make_backyard_course(), "id": "practice", "name": "Practice Lawn"},
}


def wicket_posts(w):
    """Return the two steel upright (x, z) positions for a wicket."""
    # Tangent perpendicular to wicket normal (nx, nz)
    tx, tz = -w["nz"], w["nx"]
    span = WICKET_HALF + POST_R
    return (
        (w["x"] - tx * span, w["z"] - tz * span),
        (w["x"] + tx * span, w["z"] + tz * span),
    )


# ---------- PhysicsManager & WicketDetector ----------

def _resolve_circle_post(b, px, pz, pr, restitution, kind, obj_id, t, events):
    """Resolve collision between moving ball `b` and static circular post/stake."""
    dx = b["x"] - px
    dz = b["z"] - pz
    min_d = BALL_R + pr
    d2 = dx * dx + dz * dz
    if d2 >= min_d * min_d:
        return False
    d = math.sqrt(d2) if d2 > 1e-12 else 1e-6
    nx, nz = dx / d, dz / d
    # Separate overlap
    pen = min_d - d
    b["x"] += nx * pen
    b["z"] += nz * pen
    vn = b["vx"] * nx + b["vz"] * nz
    if vn < 0:
        imp = -(1.0 + restitution) * vn
        b["vx"] += nx * imp
        b["vz"] += nz * imp
        # Slight spin damping on post/stake bounce
        b["wx"] *= 0.85
        b["wz"] *= 0.85
        speed = abs(vn)
        if speed > 0.08:
            events.append({
                "t": round(t, 4),
                "kind": kind,
                "ball": b["id"],
                "target": obj_id,
                "speed": round(speed, 3),
                "x": round(b["x"], 4),
                "z": round(b["z"], 4),
            })
        return True
    return False


def _resolve_ball_ball(a, b, t, events, ball_hits=None):
    """Resolve elastic ball-to-ball collision conserving linear momentum."""
    dx = b["x"] - a["x"]
    dz = b["z"] - a["z"]
    min_d = 2.0 * BALL_R
    d2 = dx * dx + dz * dz
    if d2 >= min_d * min_d:
        return False
    d = math.sqrt(d2) if d2 > 1e-12 else 1e-6
    nx, nz = dx / d, dz / d
    # Pre-collision velocity components toward each other (for Poison striker determination)
    va_into = a["vx"] * nx + a["vz"] * nz
    vb_into = -(b["vx"] * nx + b["vz"] * nz)
    # Equal mass positional separation
    pen = (min_d - d) * 0.5 + 1e-5
    a["x"] -= nx * pen
    a["z"] -= nz * pen
    b["x"] += nx * pen
    b["z"] += nz * pen
    rvx = b["vx"] - a["vx"]
    rvz = b["vz"] - a["vz"]
    vn = rvx * nx + rvz * nz
    if vn < 0:
        # Equal masses: j = -(1 + e) * vn / 2
        j = -(1.0 + BALL_RESTITUTION) * vn * 0.5
        a["vx"] -= j * nx
        a["vz"] -= j * nz
        b["vx"] += j * nx
        b["vz"] += j * nz
        # Small tangential friction spin transfer
        tx, tz = -nz, nx
        vt = rvx * tx + rvz * tz
        jt = -vt * 0.04
        a["vx"] -= jt * tx
        a["vz"] -= jt * tz
        b["vx"] += jt * tx
        b["vz"] += jt * tz
        speed = abs(vn)
        mx = round((a["x"] + b["x"]) * 0.5, 4)
        mz = round((a["z"] + b["z"]) * 0.5, 4)
        if ball_hits is not None and speed > 0.01:
            ball_hits.append({
                "t": round(t, 4),
                "a": a["id"],
                "b": b["id"],
                "va": round(va_into, 4),
                "vb": round(vb_into, 4),
                "speed": round(speed, 3),
                "x": mx,
                "z": mz,
            })
        if speed > 0.04:
            events.append({
                "t": round(t, 4),
                "kind": "ball",
                "a": a["id"],
                "b": b["id"],
                "speed": round(speed, 3),
                "x": mx,
                "z": mz,
            })
        return True
    return False


def _clamp_in_bounds(x, z, course, balls, ignore_id=None):
    """Replace an out-of-bounds ball onto the boundary inset line without overlapping others."""
    hw = course["width"] * 0.5
    hl = course["length"] * 0.5
    ix = hw - BOUNDARY_INSET
    iz = hl - BOUNDARY_INSET
    nx = max(-ix, min(ix, x))
    nz = max(-iz, min(iz, z))
    # Avoid overlapping any existing ball on the court
    for step in range(24):
        clear = True
        for ob in balls:
            if ob["id"] == ignore_id or ob.get("staked") or ob.get("eliminated") or not ob.get("in_play", True):
                continue
            if math.hypot(ob["x"] - nx, ob["z"] - nz) < 2.25 * BALL_R:
                clear = False
                break
        if clear:
            break
        ang = step * 0.65
        dist = 0.12 + 0.06 * (step // 6)
        nx = max(-ix, min(ix, nx + math.cos(ang) * dist))
        nz = max(-iz, min(iz, nz + math.sin(ang) * dist))
    return nx, nz


def simulate_shot(course, balls_in, striker_id, angle, power, *,
                  spin_y=0.0, spin_x=0.0, surface="backyard", record_frames=True):
    """Deterministic fixed-timestep physics simulation for a single croquet stroke.

    Args:
        course: Course dict from COURSES.
        balls_in: list of ball dicts {id, x, z, in_play, staked}.
        striker_id: id of the ball being struck.
        angle: shot direction in radians (0 = +x East, -pi/2 = -z North, +pi/2 = +z South).
        power: normalized strike strength [0.05 .. 1.0].
        spin_y: vertical mallet contact [-1 .. 1] (+ follow/topspin, - stop/backspin).
        spin_x: horizontal cut [-1 .. 1] (subtle swerve/cut).
        surface: key in SURFACES.
        record_frames: if True, captures 30 fps trajectory keyframes for client playback.

    Returns:
        dict with final ball states, keyframes, collision events, wicket passages,
        stake hits, roquets, and out-of-bounds list.
    """
    surf = SURFACES.get(surface, SURFACES["backyard"])
    roll_dec = surf["roll"]
    rough_dec = surf["rough"]
    slide_dec = surf["slide"]

    power = max(0.05, min(1.0, float(power)))
    spin_y = max(-1.0, min(1.0, float(spin_y)))
    spin_x = max(-1.0, min(1.0, float(spin_x)))

    # Clone active balls for simulation
    sim = []
    striker = None
    for b in balls_in:
        sb = {
            "id": b["id"],
            "x": float(b["x"]),
            "z": float(b["z"]),
            "vx": 0.0,
            "vz": 0.0,
            "wx": 0.0,  # angular velocity around x (drives z motion)
            "wz": 0.0,  # angular velocity around z (drives x motion)
            "in_play": bool(b.get("in_play", True)),
            "staked": bool(b.get("staked", False)),
            "eliminated": bool(b.get("eliminated", False)),
            "oob": False,
        }
        sim.append(sb)
        if sb["id"] == striker_id:
            striker = sb

    if striker is None:
        raise GameError("Striker ball not found.")

    # Apply mallet strike impulse
    # Slightly nonlinear power curve gives fine control on delicate approach shots
    v0 = MAX_SPEED * (0.10 + 0.90 * (power ** 1.18))
    ux, uz = math.cos(angle), math.sin(angle)
    striker["vx"] = ux * v0
    striker["vz"] = uz * v0
    # Spin: natural rolling angular speed is v0 / BALL_R.
    # spin_y > 0 adds overspin (follow), spin_y < 0 adds backspin (stop shot).
    roll_ratio = 0.65 + 0.70 * spin_y
    striker["wx"] = (uz * v0 / BALL_R) * roll_ratio
    striker["wz"] = -(ux * v0 / BALL_R) * roll_ratio
    # Subtle side cut velocity offset
    side_v = spin_x * v0 * 0.035
    striker["vx"] += -uz * side_v
    striker["vz"] += ux * side_v

    # Precompute wicket geometry and posts
    wickets_meta = []
    posts = []
    for w in course["wickets"]:
        p1, p2 = wicket_posts(w)
        posts.append((p1[0], p1[1], w["id"]))
        posts.append((p2[0], p2[1], w["id"]))
        tx, tz = -w["nz"], w["nx"]
        wickets_meta.append({
            "id": w["id"],
            "x": w["x"], "z": w["z"],
            "nx": w["nx"], "nz": w["nz"],
            "tx": tx, "tz": tz,
        })

    stakes = [(s["x"], s["z"], s["id"]) for s in course["stakes"]]
    hw = course["width"] * 0.5
    hl = course["length"] * 0.5
    outer_w = hw + APRON_MARGIN
    outer_l = hl + APRON_MARGIN

    # Track continuous wicket gate state per (ball_id, wicket_id):
    # entry_side: -1 if ball entered opening from -n side, +1 if from +n side, 0 if not inside opening
    gate_entry = {}
    passages = []       # [{"t", "ball", "wicket", "dir": [dx, dz]}]
    stake_hits = []     # [{"t", "ball", "stake"}]
    ball_hits = []      # [{"t", "a", "b", "va", "vb", "speed", "x", "z"}]
    events = []         # collision events for audio & rules
    roquets = []        # ordered unique ball ids struck by striker
    frames = []

    def snap_frame(t):
        frames.append({
            "t": round(t, 4),
            "b": [[b["id"], round(b["x"], 4), round(b["z"], 4),
                   round(b["vx"], 3), round(b["vz"], 3)] for b in sim if b["in_play"] and not b["staked"] and not b["eliminated"]],
        })

    if record_frames:
        snap_frame(0.0)

    active = [b for b in sim if b["in_play"] and not b["staked"] and not b["eliminated"]]
    t = 0.0

    for step in range(1, MAX_STEPS + 1):
        # Determine substeps to guarantee zero tunneling at any speed
        max_spd = 0.0
        for b in active:
            spd = math.hypot(b["vx"], b["vz"])
            if spd > max_spd:
                max_spd = spd
        n_sub = max(1, int(math.ceil((max_spd * DT) / MAX_SUB_DISP)))
        sdt = DT / n_sub

        for _ in range(n_sub):
            t += sdt
            # 1. Integrate positions and rolling/sliding ground friction
            for b in active:
                spd = math.hypot(b["vx"], b["vz"])
                in_rough = abs(b["x"]) > hw or abs(b["z"]) > hl
                # Sliding velocity at bottom contact point: v_contact = v - (w x r_down)
                # For a sphere rolling on y=0: v_roll_x = -wz * R, v_roll_z = wx * R
                v_slip_x = b["vx"] - (-b["wz"] * BALL_R)
                v_slip_z = b["vz"] - (b["wx"] * BALL_R)
                slip_spd = math.hypot(v_slip_x, v_slip_z)

                if slip_spd > 0.04:
                    # Sliding friction pulls linear velocity & spin toward pure rolling
                    s_dec = slide_dec * (1.25 if in_rough else 1.0)
                    dv = min(slip_spd, s_dec * sdt)
                    sx, sz = v_slip_x / slip_spd, v_slip_z / slip_spd
                    # Linear slows/accelerates by 0.28 of slip delta, spin catches up by 0.72
                    b["vx"] -= sx * dv * 0.28
                    b["vz"] -= sz * dv * 0.28
                    b["wz"] -= (sx * dv * 0.72) / BALL_R
                    b["wx"] += (sz * dv * 0.72) / BALL_R

                # Rolling resistance
                spd = math.hypot(b["vx"], b["vz"])
                if spd > 1e-6:
                    dec = (rough_dec if in_rough else roll_dec) * sdt
                    if spd <= dec:
                        b["vx"] = 0.0
                        b["vz"] = 0.0
                        b["wx"] = 0.0
                        b["wz"] = 0.0
                    else:
                        scale = (spd - dec) / spd
                        b["vx"] *= scale
                        b["vz"] *= scale
                        # Keep pure rolling synced gently
                        if slip_spd <= 0.04:
                            b["wx"] = b["vz"] / BALL_R
                            b["wz"] = -b["vx"] / BALL_R
                else:
                    b["wx"] *= 0.9
                    b["wz"] *= 0.9

                b["x"] += b["vx"] * sdt
                b["z"] += b["vz"] * sdt

                # Soft outer garden border containment (beyond apron)
                if b["x"] < -outer_w:
                    b["x"] = -outer_w
                    b["vx"] = abs(b["vx"]) * 0.25
                elif b["x"] > outer_w:
                    b["x"] = outer_w
                    b["vx"] = -abs(b["vx"]) * 0.25
                if b["z"] < -outer_l:
                    b["z"] = -outer_l
                    b["vz"] = abs(b["vz"]) * 0.25
                elif b["z"] > outer_l:
                    b["z"] = outer_l
                    b["vz"] = -abs(b["vz"]) * 0.25

                if abs(b["x"]) > hw + BALL_R * 0.5 or abs(b["z"]) > hl + BALL_R * 0.5:
                    b["oob"] = True

            # 2. Iterative collision resolution (2 passes for tight multi-ball/post contacts)
            for _pass in range(2):
                # Ball-to-ball
                n_act = len(active)
                for i in range(n_act):
                    for j in range(i + 1, n_act):
                        if _resolve_ball_ball(active[i], active[j], t, events, ball_hits):
                            if active[i]["id"] == striker_id and active[j]["id"] not in roquets:
                                roquets.append(active[j]["id"])
                            elif active[j]["id"] == striker_id and active[i]["id"] not in roquets:
                                roquets.append(active[i]["id"])

                # Ball-to-wicket posts
                for b in active:
                    for px, pz, wid in posts:
                        _resolve_circle_post(b, px, pz, POST_R, POST_RESTITUTION, "wicket", wid, t, events)

                # Ball-to-stakes
                for b in active:
                    for sx, sz, sid in stakes:
                        if _resolve_circle_post(b, sx, sz, STAKE_R, STAKE_RESTITUTION, "stake", sid, t, events):
                            stake_hits.append({"t": round(t, 4), "ball": b["id"], "stake": sid})

            # 3. Directional Wicket Passage Detection
            # A ball scores a wicket ONLY when it enters the gate opening from one side
            # and completely clears the far side (signed_dist >= BALL_R * 0.48) in that direction.
            clear_thresh = BALL_R * 0.48
            approach_band = BALL_R * 2.2
            for b in active:
                for wm in wickets_meta:
                    dx = b["x"] - wm["x"]
                    dz = b["z"] - wm["z"]
                    lat = abs(dx * wm["tx"] + dz * wm["tz"])
                    along = dx * wm["nx"] + dz * wm["nz"]
                    key = (b["id"], wm["id"])

                    if lat <= (WICKET_HALF - BALL_R * 0.15) and abs(along) <= approach_band:
                        prev_side = gate_entry.get(key)
                        if prev_side is None:
                            if along <= -BALL_R * 0.15:
                                gate_entry[key] = -1
                            elif along >= BALL_R * 0.15:
                                gate_entry[key] = 1
                        else:
                            # Check complete clearance out the opposite side
                            if prev_side == -1 and along >= clear_thresh:
                                passages.append({
                                    "t": round(t, 4),
                                    "ball": b["id"],
                                    "wicket": wm["id"],
                                    "dir": [wm["nx"], wm["nz"]],
                                })
                                gate_entry[key] = 1
                            elif prev_side == 1 and along <= -clear_thresh:
                                passages.append({
                                    "t": round(t, 4),
                                    "ball": b["id"],
                                    "wicket": wm["id"],
                                    "dir": [-wm["nx"], -wm["nz"]],
                                })
                                gate_entry[key] = -1
                    elif abs(along) > approach_band * 1.25 or lat > WICKET_HALF + BALL_R:
                        gate_entry.pop(key, None)

        if record_frames and (step % FRAME_STRIDE == 0):
            snap_frame(t)

        # Check if all balls have come to a natural rest
        moving = False
        for b in active:
            if math.hypot(b["vx"], b["vz"]) > STOP_SPEED or math.hypot(b["wx"], b["wz"]) * BALL_R > STOP_SPEED * 1.5:
                moving = True
                break
        if not moving:
            for b in active:
                b["vx"] = b["vz"] = b["wx"] = b["wz"] = 0.0
            break

    # Handle out-of-bounds replacement onto boundary line
    oob_balls = []
    for b in active:
        if abs(b["x"]) > hw or abs(b["z"]) > hl:
            b["oob"] = True
            nx, nz = _clamp_in_bounds(b["x"], b["z"], course, active, ignore_id=b["id"])
            b["x"], b["z"] = nx, nz
            oob_balls.append(b["id"])

    if record_frames:
        snap_frame(t)

    # Deduplicate consecutive identical collision audio events within 30ms
    dedup_events = []
    for ev in events:
        if dedup_events:
            prev = dedup_events[-1]
            if prev["kind"] == ev["kind"] and abs(ev["t"] - prev["t"]) < 0.03:
                if ev["speed"] > prev["speed"]:
                    dedup_events[-1] = ev
                continue
        dedup_events.append(ev)

    # Deduplicate consecutive identical ball-pair contacts within 40ms (preserves simultaneous distinct pairs)
    dedup_ball_hits = []
    last_pair_t = {}
    for bh in ball_hits:
        pair = (min(bh["a"], bh["b"]), max(bh["a"], bh["b"]))
        prev_t = last_pair_t.get(pair)
        if prev_t is not None and (bh["t"] - prev_t) < 0.04:
            continue
        last_pair_t[pair] = bh["t"]
        dedup_ball_hits.append(bh)

    return {
        "duration": round(t, 4),
        "balls": {b["id"]: {"x": round(b["x"], 4), "z": round(b["z"], 4), "oob": b["oob"]} for b in sim},
        "frames": frames,
        "events": dedup_events[:120],
        "ball_hits": dedup_ball_hits,
        "passages": passages,
        "stake_hits": stake_hits,
        "roquets": roquets,
        "oob": oob_balls,
    }


# ---------- Main Game Class (RulesEngine, TurnManager, AIController) ----------

class Croquet(Game):
    id = "croquet"
    name = "Lawn Croquet 3D"
    icon = "🏑"
    blurb = "Realistic 3D outdoor croquet — Backyard 9-Wicket, Golf Croquet, Quick Play & Practice."
    category = "action"
    min_players = 1
    max_players = 6
    solo_bots = 1
    howto = [
        "Aim with mouse drag, arrow keys, or touch — hold Strike (or Space) to draw back the mallet and release to swing.",
        "Backyard Croquet: pass through wickets in order and direction (+1 bonus stroke per wicket). Hit another ball to earn a Roquet & Croquet Shot!",
        "Poison Endgame: strike the Home Stake after completing the course to become Poison — eliminate opponents by hitting them, avoid all wickets & stakes, and be the last ball standing!",
        "Switch cameras anytime (1–5 or C): Shot, Overview, Tactical top-down, Follow, and Free orbit.",
    ]
    settings_schema = {
        "mode": ("Mode", [
            ("backyard", "Backyard 9-Wicket"),
            ("golf", "Golf Croquet (6-Wicket)"),
            ("quick", "Quick Play (5-Wicket)"),
            ("practice", "Practice Lawn"),
        ], "backyard"),
        "poison": ("Poison Endgame", [
            ("on", "Poison Endgame (On)"),
            ("off", "Classic Stake-Out (Off)"),
        ], "on"),
        "play": ("Match Type", [
            ("multi", "Standard / Online"),
            ("pass2", "Pass & Play (2 Balls)"),
            ("pass4", "Pass & Play (4 Balls)"),
        ], "multi"),
        "teams": ("Sides", [
            ("singles", "Singles"),
            ("teams", "Teams (2v2 / 3v3)"),
        ], "singles"),
        "surface": ("Lawn Speed", [
            ("club", "Club Lawn (Fast)"),
            ("backyard", "Backyard (Standard)"),
            ("lush", "Lush (Slow)"),
        ], "backyard"),
        "rules": ("Bonus Rules", [
            ("classic", "Classic (Croquet Shot)"),
            ("casual", "Casual (+1 Stroke)"),
        ], "classic"),
    }
    setting_notes = {
        "mode": {
            "backyard": "Traditional 9-wicket double-diamond with 2 stakes, roquets, and croquet shots.",
            "golf": "Competitive 6-wicket Golf Croquet — alternating turns contesting each hoop.",
            "quick": "Compact 5-wicket diamond course for fast multiplayer sessions.",
            "practice": "Unlimited shots and free ball placement to sharpen your mallet precision.",
        },
        "poison": {
            "on": "Striking the finishing stake turns your ball Poison — eliminate opponents to be the last player standing!",
            "off": "Classic croquet: first player or team to strike the finishing stake wins immediately.",
        },
        "play": {
            "multi": "Play online with friends or solo against AI opponents.",
            "pass2": "Local hotseat: take turns on one screen with 2 color-coded balls.",
            "pass4": "Local hotseat: take turns on one screen with 4 color-coded balls.",
        },
    }
    badges = {
        **Game.badges,
        "roquet_master": ("🎯", "Precision Striker", "Score a wicket directly after a croquet shot"),
        "rover_king": ("👑", "Lawn Sovereign", "Win a full 9-wicket Backyard Croquet match"),
        "poison_victor": ("☠️", "Venomous Sovereign", "Win a match as the last survivor in Poison Endgame"),
    }

    def start(self, seated, rng):
        self.rng = rng
        self.mode = self.s.get("mode", "backyard")
        if self.mode not in COURSES:
            self.mode = "backyard"
        self.course = COURSES[self.mode]
        self.play_type = self.s.get("play", "multi")
        self.teams_enabled = self.s.get("teams", "singles") == "teams"
        self.surface = self.s.get("surface", "backyard")
        self.rules_style = self.s.get("rules", "classic")
        self.poison_enabled = (self.s.get("poison", "on") == "on") and self.mode in ("backyard", "quick")

        self.seated = list(seated)
        self.balls = []
        self.active_hoop = 0  # used in Golf Croquet
        self.golf_scores = {} # side_id -> hoops won
        self.turn_idx = 0
        self.phase = "aiming"  # aiming | croquet_place | finished
        self.strokes_left = 1
        self.roqueted_id = None  # ball id currently being croqueted
        self.croquet_shot_pending = False
        self.shot_seq = 0
        self.last_shot = None
        self.last_notice = ""
        self.last_notice_tone = "info"
        self.winner_side = None
        self.is_draw = False
        self.elim_counter = 0
        self.recent_shots = []
        self.turn_history_croquet_bonus = False
        self.watch_until = 0.0

        # Build ball roster
        if self.mode == "practice":
            # Give the solo player 2 balls (Blue & Red) so they can practice roquets & croquet shots too
            owner = seated[0]
            for i in range(2):
                pal = BALL_PALETTE[i]
                self.balls.append(self._make_ball(i, owner.id, f"{pal['name']} Ball", pal, side=i))
        elif self.play_type in ("pass2", "pass4") and len(seated) == 1:
            n_balls = 2 if self.play_type == "pass2" else 4
            owner = seated[0]
            for i in range(n_balls):
                pal = BALL_PALETTE[i]
                side = (i % 2) if self.teams_enabled else i
                self.balls.append(self._make_ball(i, owner.id, f"Player {i + 1} ({pal['name']})", pal, side=side))
        else:
            # Standard multiplayer or solo-vs-bots
            if len(seated) == 1:
                # 1 human without bots (e.g. practice-like single player)
                pal = BALL_PALETTE[0]
                self.balls.append(self._make_ball(0, seated[0].id, seated[0].name, pal, side=0))
            else:
                for i, p in enumerate(seated):
                    pal = BALL_PALETTE[i % len(BALL_PALETTE)]
                    side = (i % 2) if (self.teams_enabled and len(seated) >= 4) else i
                    self.balls.append(self._make_ball(i, p.id, p.name, pal, side=side))

        # Place initial balls slightly fanned behind the tee so they never overlap
        tx, tz = self.course["tee"]
        for i, b in enumerate(self.balls):
            if i == 0:
                b["x"], b["z"] = tx, tz
            else:
                # Stagger neatly off to the side of the tee until entered
                offset_x = (1 if i % 2 == 1 else -1) * (0.28 + 0.16 * ((i - 1) // 2))
                offset_z = 0.24 + 0.14 * ((i - 1) // 2)
                b["x"] = max(-self.course["width"] * 0.45, min(self.course["width"] * 0.45, tx + offset_x))
                b["z"] = max(-self.course["length"] * 0.45, min(self.course["length"] * 0.45, tz + offset_z))

        for b in self.balls:
            self.golf_scores.setdefault(b["side"], 0)

        self.turn_idx = 0
        self.strokes_left = 999 if self.mode == "practice" else 1
        self._sync_room_turn()
        self.room.add_log(f"🏑 {self.course['name']} begins! {self.current_ball()['label']} to strike first.", "big")

    def _make_ball(self, idx, owner_id, label, pal, side):
        return {
            "id": idx,
            "owner": owner_id,
            "label": label,
            "color": pal["key"],
            "hex": pal["hex"],
            "side": side,
            "x": 0.0,
            "z": 0.0,
            "progress": 0,      # index into course['sequence'] (for backyard/quick/practice)
            "hoops": 0,         # individual hoops scored
            "dead": [],         # ball ids already roqueted since last wicket/turn start
            "rover": False,
            "poison": False,
            "poison_activated": False,
            "eliminated": False,
            "elim_reason": "",
            "elim_order": 0,
            "staked": False,
            "in_play": True,
            "strokes_taken": 0,
            "roquets_made": 0,
            "eliminations": 0,
        }

    def current_ball(self):
        return self.balls[self.turn_idx]

    def _sync_room_turn(self):
        if self.phase == "finished":
            return
        b = self.current_ball()
        self.room.turn = b["owner"]

    def _next_target_for(self, ball):
        if ball.get("poison") or ball.get("eliminated") or ball.get("staked"):
            return None
        seq = self.course["sequence"]
        if self.mode == "golf":
            idx = min(self.active_hoop, len(seq) - 1)
            return seq[idx]
        idx = min(ball["progress"], len(seq) - 1)
        return seq[idx]

    def _target_pos(self, target):
        if target["kind"] == "wicket":
            for w in self.course["wickets"]:
                if w["id"] == target["id"]:
                    return w["x"], w["z"]
        else:
            for s in self.course["stakes"]:
                if s["id"] == target["id"]:
                    return s["x"], s["z"]
        return 0.0, 0.0

    def _advance_turn(self):
        if self.mode == "practice":
            self.phase = "aiming"
            self.strokes_left = 999
            self.roqueted_id = None
            self.croquet_shot_pending = False
            self.current_ball()["dead"] = []
            return

        # Find next active (non-staked, non-eliminated) ball
        n = len(self.balls)
        for step in range(1, n + 1):
            nxt = (self.turn_idx + step) % n
            if not self.balls[nxt]["staked"] and not self.balls[nxt]["eliminated"]:
                self.turn_idx = nxt
                break
        cur = self.current_ball()
        cur["dead"] = []
        self.phase = "aiming"
        self.strokes_left = 1
        self.roqueted_id = None
        self.croquet_shot_pending = False
        self.turn_history_croquet_bonus = False
        self._sync_room_turn()

    def _is_poison_active(self):
        return bool(self.poison_enabled and self.mode in ("backyard", "quick") and len(self.balls) >= 2)

    def _check_victory(self):
        if self.mode == "practice":
            return False

        if self.mode == "golf":
            win_hoops = self.course.get("win_hoops", 7)
            for side, sc in self.golf_scores.items():
                if sc >= win_hoops:
                    self._finish_match(side)
                    return True
            if self.active_hoop >= len(self.course["sequence"]):
                best_side = max(self.golf_scores, key=lambda s: self.golf_scores[s])
                self._finish_match(best_side)
                return True
            return False

        if self._is_poison_active():
            survivors = [b for b in self.balls if not b["eliminated"] and not b["staked"]]
            surviving_sides = list({b["side"] for b in survivors})
            if len(surviving_sides) == 0:
                self._finish_draw()
                return True
            if len(surviving_sides) == 1:
                self._finish_match(surviving_sides[0])
                return True
            return False

        # Classic Backyard / Quick Play: a side wins when all balls on that side have staked out
        sides = {}
        for b in self.balls:
            sides.setdefault(b["side"], []).append(b)
        for side, sballs in sides.items():
            if all(b["staked"] for b in sballs):
                self._finish_match(side)
                return True
        return False

    def _finish_draw(self):
        self.phase = "finished"
        self.winner_side = None
        self.is_draw = True
        self.last_notice = "🤝 Simultaneous elimination — Match ends in a Draw!"
        self.last_notice_tone = "danger"
        self.moment("🤝 Simultaneous elimination — Draw!", tone="gold", sound="chime")
        self.room.finish(None, f"🤝 {self.course['name']} ends in a Draw!", draw=True)

    def _finish_match(self, winning_side):
        self.phase = "finished"
        self.winner_side = winning_side
        self.is_draw = False
        winners = [b for b in self.balls if b["side"] == winning_side]
        winner_ids = list({b["owner"] for b in winners})
        names = ", ".join(b["label"] for b in winners)
        if self._is_poison_active() and any(b["eliminated"] for b in self.balls):
            self.last_notice = f"🏆 {names} is the last survivor and wins!"
            self.last_notice_tone = "gold"
            self.moment(f"🏆 {names} survives Poison Endgame!", tone="gold", sound="fanfare")
            for wid in winner_ids:
                self.award(wid, "poison_victor")
        else:
            self.last_notice = f"🏆 {names} wins the match!"
            self.last_notice_tone = "gold"
            self.moment(f"🏆 {names} wins {self.course['name']}!", tone="gold", sound="fanfare")
        if self.mode == "backyard":
            for wid in winner_ids:
                self.award(wid, "rover_king")
        primary_player = self.room.players.get(winner_ids[0]) if winner_ids else None
        if len(winner_ids) > 1:
            self.room.finish(primary_player, f"{names} win {self.course['name']}!", team_winner_ids=winner_ids)
        else:
            self.room.finish(primary_player, f"{names} wins {self.course['name']}!")

    # ---------- Player Actions ----------

    def act(self, p, a):
        if self.phase == "finished":
            raise GameError("Match is already finished.")
        cur = self.current_ball()
        if cur["owner"] != p.id:
            raise GameError("It's not your turn.")

        kind = a.get("type") or a.get("kind")

        if kind == "shoot":
            return self._handle_shoot(p, a)
        if kind == "croquet_place":
            return self._handle_croquet_place(p, a)
        if kind == "croquet_skip":
            return self._handle_croquet_skip(p)
        if kind == "practice_place":
            return self._handle_practice_place(p, a)
        if kind == "practice_select":
            return self._handle_practice_select(p, a)
        if kind == "practice_reset":
            return self._handle_practice_reset(p)

        raise GameError("Unknown croquet action.")

    def _handle_croquet_place(self, p, a):
        if self.phase != "croquet_place" or self.roqueted_id is None:
            raise GameError("No croquet placement is active.")
        cur = self.current_ball()
        target = self.balls[self.roqueted_id]
        ang = float(a.get("angle", 0.0))
        if not math.isfinite(ang):
            raise GameError("Invalid placement angle.")
        # Place striker touching the roqueted ball at angle `ang`
        dist = 2.0 * BALL_R + 0.001
        nx = target["x"] + math.cos(ang) * dist
        nz = target["z"] + math.sin(ang) * dist
        hw = self.course["width"] * 0.5 - BALL_R
        hl = self.course["length"] * 0.5 - BALL_R
        cur["x"] = round(max(-hw, min(hw, nx)), 4)
        cur["z"] = round(max(-hl, min(hl, nz)), 4)
        self.phase = "aiming"
        self.croquet_shot_pending = True
        self.last_notice = f"Croquet shot set against {target['label']} — strike both balls, then take your continuation stroke."
        return True

    def _handle_croquet_skip(self, p):
        """Play from current position instead of moving into contact (take 1 bonus stroke)."""
        if self.phase != "croquet_place":
            raise GameError("No croquet placement is active.")
        self.phase = "aiming"
        self.roqueted_id = None
        self.croquet_shot_pending = False
        self.strokes_left = max(1, self.strokes_left)
        self.last_notice = "Playing directly from current spot (+1 bonus stroke)."
        return True

    def _handle_practice_place(self, p, a):
        if self.mode != "practice":
            raise GameError("Ball placement is only available in Practice Mode.")
        bid = int(a.get("ball", self.turn_idx))
        if not (0 <= bid < len(self.balls)):
            raise GameError("Invalid ball.")
        x = float(a.get("x", 0.0))
        z = float(a.get("z", 0.0))
        if not (math.isfinite(x) and math.isfinite(z)):
            raise GameError("Invalid coordinates.")
        hw = self.course["width"] * 0.5 - BALL_R
        hl = self.course["length"] * 0.5 - BALL_R
        self.balls[bid]["x"] = round(max(-hw, min(hw, x)), 4)
        self.balls[bid]["z"] = round(max(-hl, min(hl, z)), 4)
        self.balls[bid]["staked"] = False
        self.last_notice = f"Positioned {self.balls[bid]['label']} on the lawn."
        return True

    def _handle_practice_select(self, p, a):
        if self.mode != "practice":
            raise GameError("Switching balls is only available in Practice Mode.")
        bid = int(a.get("ball", 0))
        if not (0 <= bid < len(self.balls)):
            raise GameError("Invalid ball.")
        self.turn_idx = bid
        self.phase = "aiming"
        self.roqueted_id = None
        self.croquet_shot_pending = False
        self.last_notice = f"Selected {self.balls[bid]['label']}."
        return True

    def _handle_practice_reset(self, p):
        if self.mode != "practice":
            raise GameError("Reset is only available in Practice Mode.")
        tx, tz = self.course["tee"]
        for i, b in enumerate(self.balls):
            b["x"] = tx + (0.0 if i == 0 else 0.35 * i)
            b["z"] = tz + (0.0 if i == 0 else 0.25)
            b["progress"] = 0
            b["hoops"] = 0
            b["dead"] = []
            b["rover"] = False
            b["staked"] = False
        self.turn_idx = 0
        self.phase = "aiming"
        self.roqueted_id = None
        self.croquet_shot_pending = False
        self.last_notice = "Practice lawn reset to starting tee."
        return True

    def _handle_shoot(self, p, a):
        if self.phase != "aiming":
            raise GameError("Position your croquet ball before striking.")
        angle = float(a.get("angle", 0.0))
        power = float(a.get("power", 0.5))
        spin_y = float(a.get("spinY", 0.0))
        spin_x = float(a.get("spinX", 0.0))
        if not all(math.isfinite(v) for v in (angle, power, spin_y, spin_x)):
            raise GameError("Invalid shot parameters.")
        power = max(0.05, min(1.0, power))
        spin_y = max(-1.0, min(1.0, spin_y))
        spin_x = max(-1.0, min(1.0, spin_x))

        cur = self.current_ball()
        was_croquet_shot = self.croquet_shot_pending
        roquet_partner = self.roqueted_id
        self.croquet_shot_pending = False
        self.roqueted_id = None

        res = simulate_shot(
            self.course, self.balls, cur["id"], angle, power,
            spin_y=spin_y, spin_x=spin_x, surface=self.surface, record_frames=True,
        )

        # Commit authoritative final positions
        for b in self.balls:
            if b["id"] in res["balls"]:
                b["x"] = res["balls"][b["id"]]["x"]
                b["z"] = res["balls"][b["id"]]["z"]

        cur["strokes_taken"] += 1
        self.strokes_left = max(0, self.strokes_left - 1) if self.mode != "practice" else 999
        notices = []
        poison_events = []

        # Evaluate rules
        if self.mode == "golf":
            notices.extend(self._evaluate_golf_shot(cur, res))
            self.last_notice_tone = "gold" if notices else "info"
        else:
            ev_notices, poison_events, tone = self._evaluate_backyard_shot(cur, res, was_croquet_shot, roquet_partner)
            notices.extend(ev_notices)
            self.last_notice_tone = tone

        self.shot_seq += 1
        self.watch_until = time.monotonic() + res["duration"] + 0.50
        summary = " • ".join(notices) if notices else ""
        self.last_notice = summary
        shot_record = {
            "seq": self.shot_seq,
            "striker": cur["id"],
            "strikerLabel": cur["label"],
            "strikerHex": cur["hex"],
            "angle": round(angle, 4),
            "power": round(power, 3),
            "spinY": round(spin_y, 2),
            "spinX": round(spin_x, 2),
            "duration": res["duration"],
            "frames": res["frames"],
            "events": res["events"],
            "poisonEvents": poison_events,
            "notices": notices,
            "noticeTone": self.last_notice_tone,
        }
        self.last_shot = shot_record
        self.recent_shots.append(shot_record)
        if len(self.recent_shots) > 4:
            self.recent_shots.pop(0)

        if summary:
            self.room.add_log(f"🏑 {cur['label']}: {summary}")

        if self._check_victory():
            return True

        # Turn transition logic
        if self.mode == "practice":
            self.strokes_left = 999
            if self.phase != "croquet_place":
                self.phase = "aiming"
        elif self.phase == "croquet_place":
            pass  # stay on current player to position croquet shot
        elif self.strokes_left <= 0 or cur["staked"] or cur["eliminated"]:
            self._advance_turn()

        return True

    def _evaluate_golf_shot(self, cur, res):
        """Golf Croquet: first ball to completely pass through the active hoop in order scores it."""
        notices = []
        seq = self.course["sequence"]
        if self.active_hoop >= len(seq):
            return notices
        target = seq[self.active_hoop]

        # Check passages in chronological order — any ball pushed through scores for its own side!
        for ps in res["passages"]:
            if ps["wicket"] == target["id"]:
                dot = ps["dir"][0] * target["dir"][0] + ps["dir"][1] * target["dir"][1]
                if dot > 0.7:
                    scorer = self.balls[ps["ball"]]
                    scorer["hoops"] += 1
                    self.golf_scores[scorer["side"]] = self.golf_scores.get(scorer["side"], 0) + 1
                    self.active_hoop += 1
                    notices.append(f"⛳ {scorer['label']} scored {target['name']}!")
                    self.moment(f"⛳ {scorer['label']} wins {target['name']}!", tone="good", sound="chime")
                    break

        if res["oob"]:
            oob_names = ", ".join(self.balls[i]["label"] for i in res["oob"])
            notices.append(f"Out of bounds replaced: {oob_names}")
        # Golf Croquet has no bonus strokes; turn always alternates
        self.strokes_left = 0
        return notices

    def _evaluate_backyard_shot(self, cur, res, was_croquet_shot, roquet_partner):
        """Backyard & Quick Play rules: sequential wickets, turning stake, roquets, croquet shots,
        and Poison Endgame eliminations evaluated in strict chronological order."""
        notices = []
        poison_events = []
        seq = self.course["sequence"]
        poison_mode = self._is_poison_active()
        wickets_scored_this_shot = 0
        scored_step_indices = set()
        wicket_by_id = {w["id"]: w for w in self.course["wickets"]}
        stake_by_id = {s["id"]: s for s in self.course["stakes"]}

        SIMUL_EPS = 0.015  # simultaneous collision/elimination tolerance (seconds)
        elim_time = {}     # ball_id -> elimination timestamp in this shot
        poison_act_info = {}  # ball_id -> (activation_t, stake_id)
        had_elimination = False
        had_poison_activate = False
        had_positive = False

        def is_alive_at(bid, t_now):
            b = self.balls[bid]
            if not b["eliminated"]:
                return True
            et = elim_time.get(bid)
            return et is not None and (t_now - et) <= SIMUL_EPS

        def eliminate_ball(victim, t_now, reason, ex, ez, by_ball=None):
            nonlocal had_elimination
            if victim["eliminated"]:
                return
            victim["eliminated"] = True
            victim["in_play"] = False
            victim["elim_reason"] = reason
            self.elim_counter += 1
            victim["elim_order"] = self.elim_counter
            elim_time[victim["id"]] = t_now
            if by_ball is not None and by_ball["id"] != victim["id"]:
                by_ball["eliminations"] += 1
            had_elimination = True
            poison_events.append({
                "t": round(t_now, 4),
                "kind": "eliminate",
                "ball": victim["id"],
                "by": by_ball["id"] if by_ball else None,
                "reason": reason,
                "x": round(ex, 4),
                "z": round(ez, 4),
            })
            notices.append(f"☠️ {victim['label']} eliminated — {reason}")

        # 1. Build unified chronological timeline of all wicket passages, stake hits, and ball collisions
        timeline = []
        for ps in res["passages"]:
            timeline.append((ps["t"], 0, "wicket", ps))
        for sh in res["stake_hits"]:
            timeline.append((sh["t"], 1, "stake", sh))
        for bh in res.get("ball_hits", []):
            timeline.append((bh["t"], 2, "ball", bh))
        timeline.sort(key=lambda item: (item[0], item[1]))

        for ev_t, _ord, ev_kind, ev in timeline:
            if ev_kind == "wicket":
                b = self.balls[ev["ball"]]
                if not is_alive_at(b["id"], ev_t) or b["staked"]:
                    continue
                wm = wicket_by_id.get(ev["wicket"])
                w_label = wm["label"] if wm else ev["wicket"]
                wx, wz = (wm["x"], wm["z"]) if wm else (b["x"], b["z"])
                if b["poison"]:
                    # A Poison ball is eliminated if it passes completely through any wicket in either direction
                    eliminate_ball(b, ev_t, f"Passed through {w_label}", wx, wz)
                elif b["id"] == cur["id"] and cur["progress"] < len(seq) and cur["progress"] not in scored_step_indices:
                    req = seq[cur["progress"]]
                    if req["kind"] == "wicket" and ev["wicket"] == req["id"]:
                        dot = ev["dir"][0] * req["dir"][0] + ev["dir"][1] * req["dir"][1]
                        if dot > 0.7:
                            scored_step_indices.add(cur["progress"])
                            cur["progress"] += 1
                            cur["hoops"] += 1
                            cur["dead"] = []  # scoring a wicket clears deadness on all balls!
                            wickets_scored_this_shot += 1
                            had_positive = True
                            notices.append(f"✨ Cleared {req['name']} (+1 bonus stroke)")
                            if cur["progress"] == len(seq) - 1:
                                cur["rover"] = True
                                if poison_mode:
                                    notices.append(f"👑 {cur['label']} is now a Rover! Strike the Home Stake to become Poison.")
                                else:
                                    notices.append(f"👑 {cur['label']} is now a Rover! Strike the Finishing Stake to win.")
                            if self.turn_history_croquet_bonus:
                                self.award(cur["owner"], "roquet_master")
                                self.turn_history_croquet_bonus = False

            elif ev_kind == "stake":
                b = self.balls[ev["ball"]]
                if not is_alive_at(b["id"], ev_t) or b["staked"]:
                    continue
                st = stake_by_id.get(ev["stake"])
                st_label = st["label"] if st else ev["stake"]
                sx, sz = (st["x"], st["z"]) if st else (b["x"], b["z"])
                if b["poison"]:
                    # Ignore the initial home stake contact that activated Poison
                    act = poison_act_info.get(b["id"])
                    if act is not None and act[1] == ev["stake"] and (ev_t - act[0]) <= 0.12:
                        continue
                    # A Poison ball is eliminated if it strikes either stake after activation
                    eliminate_ball(b, ev_t, f"Struck {st_label}", sx, sz)
                elif b["id"] == cur["id"] and cur["progress"] < len(seq) and cur["progress"] not in scored_step_indices:
                    req = seq[cur["progress"]]
                    if req["kind"] == "stake" and ev["stake"] == req["id"]:
                        scored_step_indices.add(cur["progress"])
                        cur["progress"] += 1
                        cur["dead"] = []
                        if cur["progress"] >= len(seq):
                            if poison_mode:
                                # Become Poison instead of finishing the game!
                                cur["poison"] = True
                                cur["poison_activated"] = True
                                cur["rover"] = False
                                poison_act_info[cur["id"]] = (ev_t, ev["stake"])
                                had_poison_activate = True
                                poison_events.append({
                                    "t": round(ev_t, 4),
                                    "kind": "poison_activate",
                                    "ball": cur["id"],
                                    "x": round(sx, 4),
                                    "z": round(sz, 4),
                                })
                                notices.append(f"☠️ {cur['label']} is now POISON! Hunt opponents — avoid wickets & stakes.")
                                self.moment(f"☠️ {cur['label']} turned POISON!", tone="good", sound="chime")
                            else:
                                cur["staked"] = True
                                cur["in_play"] = False
                                had_positive = True
                                notices.append(f"🏁 {cur['label']} staked out!")
                                self.moment(f"🏁 {cur['label']} staked out!", tone="gold", sound="chime")
                        else:
                            wickets_scored_this_shot += 1
                            had_positive = True
                            notices.append(f"🪵 Hit {req['name']} (+1 bonus stroke)")

            elif ev_kind == "ball":
                ba = self.balls[ev["a"]]
                bb = self.balls[ev["b"]]
                if not (is_alive_at(ba["id"], ev_t) and is_alive_at(bb["id"], ev_t)):
                    continue
                if ba["poison"] and not bb["poison"]:
                    eliminate_ball(bb, ev_t, f"Hit by {ba['label']} (Poison)", ev["x"], ev["z"], by_ball=ba)
                elif bb["poison"] and not ba["poison"]:
                    eliminate_ball(ba, ev_t, f"Hit by {bb['label']} (Poison)", ev["x"], ev["z"], by_ball=bb)
                elif ba["poison"] and bb["poison"]:
                    # Poison vs Poison: the struck ball is eliminated
                    va, vb = ev["va"], ev["vb"]
                    if va > vb + 0.05:
                        eliminate_ball(bb, ev_t, f"Struck by {ba['label']} (Poison)", ev["x"], ev["z"], by_ball=ba)
                    elif vb > va + 0.05:
                        eliminate_ball(ba, ev_t, f"Struck by {bb['label']} (Poison)", ev["x"], ev["z"], by_ball=bb)
                    elif ba["id"] == cur["id"]:
                        eliminate_ball(bb, ev_t, f"Struck by {ba['label']} (Poison)", ev["x"], ev["z"], by_ball=ba)
                    elif bb["id"] == cur["id"]:
                        eliminate_ball(ba, ev_t, f"Struck by {bb['label']} (Poison)", ev["x"], ev["z"], by_ball=bb)
                    else:
                        # True simultaneous head-on Poison-vs-Poison impact
                        eliminate_ball(ba, ev_t, f"Simultaneous collision with {bb['label']}", ev["x"], ev["z"], by_ball=bb)
                        eliminate_ball(bb, ev_t, f"Simultaneous collision with {ba['label']}", ev["x"], ev["z"], by_ball=ba)

        # Poison players receive 1 stroke per turn and CANNOT earn bonus strokes or roquets
        if cur["poison"] or cur["eliminated"] or cur["staked"]:
            self.strokes_left = 0
        else:
            # Award bonus strokes for wickets/turning stake (cap at 2 strokes)
            if wickets_scored_this_shot > 0:
                self.strokes_left = min(2, self.strokes_left + wickets_scored_this_shot)

            # 2. If this was a croquet shot, award the 1 continuation stroke!
            if was_croquet_shot:
                self.strokes_left = max(1, self.strokes_left + 1)
                self.turn_history_croquet_bonus = True
                had_positive = True
                notices.append("Croquet shot complete — +1 continuation stroke!")
                if roquet_partner is not None and roquet_partner not in cur["dead"]:
                    cur["dead"].append(roquet_partner)

            # 3. Check for new Roquet (only against live non-poison, non-eliminated balls)
            if not was_croquet_shot:
                for hit_id in res["roquets"]:
                    other = self.balls[hit_id]
                    if other["eliminated"] or other["poison"] or other["staked"]:
                        continue
                    if hit_id not in cur["dead"]:
                        cur["dead"].append(hit_id)
                        cur["roquets_made"] += 1
                        had_positive = True
                        if self.rules_style == "classic" and self.mode != "practice":
                            self.phase = "croquet_place"
                            self.roqueted_id = hit_id
                            self.strokes_left = 1
                            notices.append(f"🎯 Roquet on {other['label']}! Position your ball for a Croquet Shot.")
                        elif self.rules_style == "classic" and self.mode == "practice":
                            self.phase = "croquet_place"
                            self.roqueted_id = hit_id
                            notices.append(f"🎯 Roquet on {other['label']}! Set your Croquet Shot angle.")
                        else:
                            self.strokes_left = min(2, self.strokes_left + 1)
                            notices.append(f"🎯 Roquet on {other['label']} (+1 bonus stroke)")
                        break

        oob_alive = [i for i in res["oob"] if not self.balls[i]["eliminated"] and not self.balls[i]["staked"]]
        if oob_alive:
            oob_names = ", ".join(self.balls[i]["label"] for i in oob_alive)
            notices.append(f"Out of bounds replaced on boundary line: {oob_names}")

        tone = "danger" if had_elimination else ("poison" if had_poison_activate else ("gold" if had_positive else "info"))
        return notices, poison_events, tone

    def bot_ready(self):
        return super().bot_ready() and time.monotonic() >= self.watch_until

    # ---------- AIController (Easy / Medium / Hard) ----------

    def bot_turn(self, p):
        if self.phase == "finished":
            return
        cur = self.current_ball()
        if cur["owner"] != p.id:
            return
        diff = (p.bot if isinstance(p.bot, str) else getattr(p, "bot_level", "normal")) or "normal"
        if diff == "normal":
            diff = "medium"

        # Handle croquet placement phase
        if self.phase == "croquet_place" and self.roqueted_id is not None:
            target_ball = self.balls[self.roqueted_id]
            req = self._next_target_for(cur)
            tx, tz = self._target_pos(req)
            # Approach point slightly in front of own next wicket
            ax = tx - req["dir"][0] * 0.9
            az = tz - req["dir"][1] * 0.9

            if diff == "hard":
                # Place striker on the side opposite to where we want to send the opponent (away from their wicket!)
                opp_req = self._next_target_for(target_ball)
                ox, oz = self._target_pos(opp_req)
                # Send opponent away from their wicket (or toward sidelines)
                away_ang = math.atan2(target_ball["z"] - oz, target_ball["x"] - ox)
                place_ang = away_ang + math.pi
            else:
                # Place behind target ball facing generally toward our next wicket
                to_w = math.atan2(az - target_ball["z"], ax - target_ball["x"])
                place_ang = to_w + math.pi

            self.act(p, {"kind": "croquet_place", "angle": place_ang})
            return

        # Aiming phase: select best shot based on difficulty
        def speed_for_dist(d):
            roll = SURFACES.get(self.surface, SURFACES["backyard"])["roll"]
            v_need = math.sqrt(max(0.1, 2.0 * roll * d))
            p_raw = (v_need / MAX_SPEED - 0.10) / 0.90
            return max(0.12, min(0.96, max(0.01, p_raw) ** (1.0 / 1.18)))

        candidates = []
        req = self._next_target_for(cur)
        front_x, front_z = 0.0, 0.0

        if cur["poison"]:
            # Poison AI: hunt nearest surviving opponent while avoiding wickets & stakes
            opponents = [
                ob for ob in self.balls
                if ob["id"] != cur["id"] and ob["side"] != cur["side"]
                and not ob["eliminated"] and not ob["staked"]
            ]
            if not opponents:
                opponents = [
                    ob for ob in self.balls
                    if ob["id"] != cur["id"] and not ob["eliminated"] and not ob["staked"]
                ]
            opponents.sort(key=lambda ob: math.hypot(ob["x"] - cur["x"], ob["z"] - cur["z"]))
            for ob in opponents[:3]:
                d_o = math.hypot(ob["x"] - cur["x"], ob["z"] - cur["z"])
                ang_o = math.atan2(ob["z"] - cur["z"], ob["x"] - cur["x"])
                # Offer both controlled stop-strike and firm strike so Hard AI avoids following through into hazards
                candidates.append((ang_o, speed_for_dist(d_o + 0.6), -0.35))
                candidates.append((ang_o, speed_for_dist(d_o + 1.4), 0.0))
            if not candidates:
                candidates.append((0.0, 0.25, 0.0))
            front_x, front_z = (opponents[0]["x"], opponents[0]["z"]) if opponents else (0.0, 0.0)
        else:
            tx, tz = self._target_pos(req)
            dnx, dnz = req["dir"]

            # Ideal point 0.65 m behind the wicket along required direction (so ball clears completely)
            through_x = tx + dnx * 0.65
            through_z = tz + dnz * 0.65
            # Approach point 0.95 m in front of the wicket
            front_x = tx - dnx * 0.95
            front_z = tz - dnz * 0.95

            dx_w = tx - cur["x"]
            dz_w = tz - cur["z"]
            dist_w = math.hypot(dx_w, dz_w)
            # Check if ball is on the valid approach side of the wicket
            side_dot = (-dx_w) * dnx + (-dz_w) * dnz
            align = side_dot / max(0.01, dist_w)

            if self.croquet_shot_pending and self.roqueted_id is not None:
                # Aim straight through the roqueted ball with medium-firm power
                tb = self.balls[self.roqueted_id]
                ang = math.atan2(tb["z"] - cur["z"], tb["x"] - cur["x"])
                candidates.append((ang, 0.58 if diff == "hard" else 0.48, 0.0))
            else:
                # Candidate 1: Direct wicket/stake run (if well aligned or target is a stake)
                if req["kind"] == "stake" or align > 0.35:
                    ang = math.atan2(through_z - cur["z"], through_x - cur["x"])
                    d_run = math.hypot(through_x - cur["x"], through_z - cur["z"]) + 0.55
                    candidates.append((ang, speed_for_dist(d_run), 0.15))

                # Candidate 2: Controlled approach to front of wicket
                ang_f = math.atan2(front_z - cur["z"], front_x - cur["x"])
                d_f = math.hypot(front_x - cur["x"], front_z - cur["z"])
                candidates.append((ang_f, speed_for_dist(d_f), -0.15))

                # Candidate 3 (Medium/Hard): Strategic Roquet on live non-poison ball
                if diff in ("medium", "hard"):
                    for ob in self.balls:
                        if ob["id"] == cur["id"] or ob["staked"] or ob["eliminated"] or ob["poison"] or ob["id"] in cur["dead"]:
                            continue
                        d_o = math.hypot(ob["x"] - cur["x"], ob["z"] - cur["z"])
                        if 0.6 < d_o < 7.5:
                            ang_o = math.atan2(ob["z"] - cur["z"], ob["x"] - cur["x"])
                            candidates.append((ang_o, speed_for_dist(d_o + 1.8), 0.1))

        # Evaluate candidates using forward physics simulation for Medium & Hard!
        best_shot = candidates[0]
        if (diff == "hard" or (cur["poison"] and diff == "medium")) and len(candidates) > 1:
            best_score = -1e9
            for ang, pwr, spy in candidates:
                sim_r = simulate_shot(
                    self.course, self.balls, cur["id"], ang, pwr,
                    spin_y=spy, surface=self.surface, record_frames=False,
                )
                score = self._score_ai_outcome(cur, req, front_x, front_z, sim_r)
                if score > best_score:
                    best_score = score
                    best_shot = (ang, pwr, spy)
        elif diff == "medium" and len(candidates) > 1:
            best_shot = candidates[0]

        ang, pwr, spy = best_shot
        # Apply realistic human-like aiming dispersion per difficulty (obeying exact physics)
        if diff == "easy":
            ang += self.rng.gauss(0.0, 0.085)
            pwr = max(0.10, min(0.98, pwr + self.rng.gauss(0.0, 0.12)))
        elif diff == "medium":
            ang += self.rng.gauss(0.0, 0.028)
            pwr = max(0.10, min(0.98, pwr + self.rng.gauss(0.0, 0.045)))
        else:
            ang += self.rng.gauss(0.0, 0.008)
            pwr = max(0.10, min(0.98, pwr + self.rng.gauss(0.0, 0.015)))

        self.act(p, {"kind": "shoot", "angle": ang, "power": pwr, "spinY": spy, "spinX": 0.0})

    def _score_ai_outcome(self, cur, req, front_x, front_z, sim_r):
        score = 0.0
        if cur["poison"]:
            # Reward eliminating opponent balls
            for rid in sim_r["roquets"]:
                ob = self.balls[rid]
                if ob["side"] != cur["side"]:
                    score += 130.0
                else:
                    score -= 60.0
            # Strongly penalize self-elimination via wickets or stakes
            for ps in sim_r["passages"]:
                if ps["ball"] == cur["id"]:
                    score -= 220.0
            for sh in sim_r["stake_hits"]:
                if sh["ball"] == cur["id"]:
                    score -= 220.0
            end = sim_r["balls"][cur["id"]]
            score -= math.hypot(end["x"] - front_x, end["z"] - front_z) * 4.0
            return score

        # Normal ball: avoid colliding with any Poison ball!
        for rid in sim_r["roquets"]:
            if self.balls[rid]["poison"]:
                score -= 180.0
        # Huge reward for clearing the required wicket or hitting the required stake
        if req:
            for ps in sim_r["passages"]:
                if ps["ball"] == cur["id"] and req["kind"] == "wicket" and ps["wicket"] == req["id"]:
                    if ps["dir"][0] * req["dir"][0] + ps["dir"][1] * req["dir"][1] > 0.7:
                        score += 100.0
            for sh in sim_r["stake_hits"]:
                if sh["ball"] == cur["id"] and req["kind"] == "stake" and sh["stake"] == req["id"]:
                    score += 100.0
        # Reward roquet on a live non-poison ball in backyard mode
        if self.mode != "golf":
            for rid in sim_r["roquets"]:
                if rid not in cur["dead"] and not self.balls[rid]["poison"]:
                    score += 38.0
        # Reward ending close to ideal front approach position
        end = sim_r["balls"][cur["id"]]
        d_front = math.hypot(end["x"] - front_x, end["z"] - front_z)
        score -= d_front * 6.0
        if end["oob"]:
            score -= 12.0
        return score

    # ---------- View, Meta & Scores ----------

    def view(self, p):
        cur = self.current_ball()
        req = self._next_target_for(cur)
        return {"croquet": {
            "mode": self.mode,
            "surface": self.surface,
            "rules": self.rules_style,
            "poisonEnabled": self._is_poison_active(),
            "playType": self.play_type,
            "teams": self.teams_enabled,
            "course": self.course,
            "balls": [
                {
                    "id": b["id"],
                    "owner": b["owner"],
                    "label": b["label"],
                    "color": b["color"],
                    "hex": b["hex"],
                    "side": b["side"],
                    "x": b["x"],
                    "z": b["z"],
                    "progress": b["progress"],
                    "total": len(self.course["sequence"]),
                    "hoops": b["hoops"],
                    "dead": list(b["dead"]),
                    "rover": b["rover"],
                    "poison": b["poison"],
                    "poisonActivated": b["poison_activated"],
                    "eliminated": b["eliminated"],
                    "elimReason": b["elim_reason"],
                    "elimOrder": b["elim_order"],
                    "staked": b["staked"],
                    "inPlay": b["in_play"],
                    "strokes": b["strokes_taken"],
                    "roquets": b["roquets_made"],
                    "eliminations": b["eliminations"],
                }
                for b in self.balls
            ],
            "turnBall": self.turn_idx,
            "phase": self.phase,
            "strokesLeft": self.strokes_left,
            "activeHoop": self.active_hoop,
            "golfScores": self.golf_scores,
            "nextTarget": req,
            "roquetedId": self.roqueted_id,
            "croquetPending": self.croquet_shot_pending,
            "shotSeq": self.shot_seq,
            "lastShot": self.last_shot,
            "recentShots": self.recent_shots,
            "notice": self.last_notice,
            "noticeTone": self.last_notice_tone,
            "winnerSide": self.winner_side,
            "isDraw": self.is_draw,
            "canAct": (self.phase != "finished" and cur["owner"] == p.id),
        }}

    def meta(self, p):
        mine = [b for b in self.balls if b["owner"] == p.id]
        if not mine:
            return ""
        b = mine[0]
        if self.mode == "golf":
            return f"⛳ {self.golf_scores.get(b['side'], 0)}/{self.course.get('win_hoops', 7)}"
        if b["eliminated"]:
            return "☠️ Out"
        if b["poison"]:
            return "☠️ Poison"
        if b["staked"]:
            return "🏁 Staked"
        if b["rover"]:
            return "👑 Rover"
        return f"W{b['progress']}/{len(self.course['sequence'])}"

    def final_scores(self):
        out = {}
        for b in self.balls:
            if self.mode == "golf":
                sc = self.golf_scores.get(b["side"], 0)
            elif self._is_poison_active():
                # Surviving balls rank highest, plus wickets & eliminations
                sc = (100 if not b["eliminated"] else b["elim_order"] * 2) + b["hoops"] + b["eliminations"] * 10
            else:
                sc = b["progress"]
            out[b["owner"]] = max(out.get(b["owner"], 0), sc)
        return out
