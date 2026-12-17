"""Billiards practice table and drills (#2188): everything that isn't a two-player match.

Modes (the "mode" setting): a free practice table, a spin lesson, a clear-the-table challenge, a bank-shot
challenge, a position drill with target rings, snooker escapes, co-op trick-shot puzzles for one or two
players and a daily seeded layout. Bots don't take part: a bot seated by 🤖 Play solo just watches.

Each drill keeps its state in game.drill (a plain dict, so rooms pickle) and is driven from Billiards.shoot()
through after_shot(). Layouts that must be makeable (the side-spin ring, the position rings, the escapes) are
checked in the real engine when they're made."""
import datetime
import math
import random

from . import billiards as B

SOLO_MODES = {"lesson", "clear", "bank", "position", "escape", "daily"}
TITLES = {
    "practice": "🧪 Practice table", "lesson": "🎓 Spin lesson", "clear": "🧹 Clear the table",
    "bank": "↩️ Bank challenge", "position": "📍 Position drill", "escape": "🧱 Snooker escapes",
    "trick": "🤝 Trick-shot puzzles", "daily": "📅 Daily layout",
}
LESSON = [
    ("follow", "⤒ Follow: strike the cue ball high (the ⤒ Follow button). Pot the ball and let the cue ball roll on past where they met."),
    ("stun", "● Stun: a centre hit, firm. Pot the ball and stop the cue ball dead, right where they met."),
    ("draw", "⤓ Draw: strike low (⤓ Draw), firm. Pot the ball and screw the cue ball back toward you."),
    ("side", "↔️ Side spin: strike the cue ball {side} of centre (drag the cue-ball pad {side}). Pot the ball and send the cue ball off the cushion into the ring."),
]
RACKS = {"bank": 5, "position": 5, "escape": 5, "trick": 3}
TRY_LIMIT = {"bank": 2, "escape": 2, "position": 1}
CLEAR_CAP, TRICK_SHOTS = 60, 6
RING = 7.0


def humans(g):
    """The seated humans still in the room (the drill's players), in seat order."""
    return [i for i in g.seats if i in g.room.players]


def spot_ok(pos, x, y, gap=0.3):
    if not (B.R + 1 <= x <= B.TW - B.R - 1 and B.R + 1 <= y <= B.TH - B.R - 1):
        return False
    if any(math.hypot(x - px, y - py) < cap + 6 for px, py, cap in B.POCKETS):
        return False
    return all(math.hypot(x - bx, y - by) >= 2 * B.R + gap for bx, by in pos.values())


def scatter(rng, nums, pos=None, margin=12):
    pos = dict(pos or {})
    for n in nums:
        for _ in range(400):
            x, y = rng.uniform(margin, B.TW - margin), rng.uniform(margin, B.TH - margin)
            if spot_ok(pos, x, y, 1.0):
                pos[n] = (x, y)
                break
    return pos


def sim(g, pos, angle, power, spin=0.0, side=0.0, before_contact=None, after_contact=None):
    fric, top = g.table
    final, sunk, first, _ = B.simulate(pos, angle, B.MIN_SPEED + (top - B.MIN_SPEED) * power, record=False,
                                       spin=spin, side=side, friction=fric, before_contact=before_contact, after_contact=after_contact)
    return final, sunk, first


# ---------- setup

def setup(g):
    """start() for every mode but a match."""
    mode = g.s.get("mode")
    r = g.room
    g.seats = [i for i in g.seats if not getattr(r.players.get(i), "bot", None)] or g.seats
    g.groups, g.breaking, g.in_hand, g.shot, g.busy_until, g.last = {}, False, None, None, 0.0, ""
    g.ending, g.push_ok, g.push_choice, g.fouls, g.between, g.rack_winner, g.lucky = None, False, None, {}, False, None, None
    g.racks, g.rack_no = {i: 0 for i in g.seats}, 1
    d = g.drill = {"mode": mode, "shots": 0, "score": 0, "rack": 0, "tries": 0, "zones": [], "marks": [],
                   "result": None, "undo": None, "pots": 0}
    rng = g.rng
    if mode == "daily":
        d["date"] = datetime.datetime.utcfromtimestamp(getattr(r, "started_at", None) or B.time.time()).strftime("%Y-%m-%d")
        rng = random.Random(f"billiards-daily-{d['date']}")
    d["seed"] = rng.random()
    if any(getattr(p, "bot", None) for p in r.players.values() if not getattr(p, "spectator", False)):
        r.add_log("🤖 The bots sit this one out and watch.")
    new_layout(g)
    r.add_log(f"{TITLES.get(mode, 'Billiards')}! {goal_text(g)}", "big")
    r.begin_turn(g.seats[0])
    g.arm_clock()


def new_layout(g):
    """Lay out the balls for the drill's current step (or the practice table's rack)."""
    d, mode = g.drill, g.drill["mode"]
    rng = random.Random(d["seed"] * 1000 + d["rack"])
    d["zones"], d["marks"], d["tries"], d["undo"] = [], [], 0, None
    g.in_hand = None
    if mode == "practice":
        g.pos = B.rack(rng)
        g.pos[0] = (B.HEAD_X, B.TH / 2)
        g.in_hand = "anywhere"
    elif mode == "lesson":
        lesson_layout(g)
    elif mode in ("clear", "daily"):
        nums = list(range(1, 8)) if mode == "clear" else list(range(1, 10))
        g.pos = scatter(rng, nums)
        g.in_hand = "anywhere"
        d["marks"] = sorted(n for n in g.pos)
    elif mode == "bank":
        g.pos = scatter(rng, [rng.choice([1, 2, 3, 4, 5, 6, 7])], margin=28)
        g.in_hand = "anywhere"
        d["marks"] = sorted(g.pos)
    elif mode == "position":
        position_layout(g, rng)
    elif mode == "escape":
        escape_layout(g, rng)
    elif mode == "trick":
        trick_layout(g, rng)
    d["start"] = {n: tuple(xy) for n, xy in g.pos.items()}


def lesson_layout(g):
    d = g.drill
    kind = LESSON[d["rack"]][0]
    # a straight shot into the corner pocket at (W, H), the object ball 28 units out
    ux = uy = math.sqrt(0.5)
    obj = (B.TW - 20.0, B.TH - 20.0)
    if kind != "side":
        # On fast cloth a centre hit from 42 units away always starts rolling before contact,
        # even at maximum power. Bring the cue ball closer for the stun step on either cloth.
        distance = 18 if kind == "stun" else 42
        g.pos = {1: obj, 0: (obj[0] - ux * distance, obj[1] - uy * distance)}
        return
    # side spin: a cut shot; the ring goes where english sends the cue ball off the cushion. The aim is corrected
    # for squirt (english pushes the cue ball off the stick's line), checked in the engine, and the ring must be well
    # away from where a plain hit leaves the cue ball
    for cue in ((B.TW - 66.0, B.TH - 40.0), (B.TW - 58.0, B.TH - 30.0), (B.TW - 80.0, B.TH - 48.0), (B.TW - 70.0, B.TH - 56.0)):
        pos = {1: obj, 0: cue}
        g.pos = pos
        shots = [s for s in g.candidates(*cue, [1]) if s[3] == 5]
        if not shots:
            continue
        _, ang, power, _ = shots[0]
        plain, _, _ = sim(g, pos, ang, power)
        for side in (0.8, -0.8):
            for k in (1.3, 1.0, 1.6):
                for i in range(25):
                    off = (i - 12) * 0.004
                    after_contact = set()
                    final, sunk, _ = sim(g, pos, ang + off, min(1.0, power * k), side=side, after_contact=after_contact)
                    if (1 in sunk and 0 not in sunk and 0 in after_contact and 0 in final and 0 in plain and spot_ok({}, *final[0])
                            and math.hypot(final[0][0] - plain[0][0], final[0][1] - plain[0][1]) > RING * 1.6):
                        d["zones"] = [[round(final[0][0], 1), round(final[0][1], 1), RING]]
                        d["side"] = "right" if side > 0 else "left"
                        return
    g.pos = {1: obj, 0: (B.TW - 66.0, B.TH - 40.0)}
    d["zones"] = [[B.TW - 40.0, 20.0, RING * 1.4]]
    d["side"] = "right"


def position_layout(g, rng):
    d = g.drill
    for _ in range(25):
        pos = scatter(rng, [rng.randint(1, 7)], margin=22)
        pos = scatter(rng, [0], pos, margin=20)
        g.pos = pos
        t = next(n for n in pos if n)
        shots = g.candidates(*pos[0], [t])
        if not shots or shots[0][0] < 40:
            continue
        _, ang, power, _ = shots[0]
        tries = [(0.6, 0.0, 1.0), (-0.6, 0.0, 1.25), (0.0, 0.5, 1.15), (0.0, -0.5, 1.15), (0.3, 0.0, 1.4)]
        rng.shuffle(tries)
        for spin, side, k in tries:
            final, sunk, _ = sim(g, pos, ang, min(1.0, power * k), spin, side)
            if t in sunk and 0 not in sunk and 0 in final and spot_ok({}, *final[0]):
                d["zones"] = [[round(final[0][0], 1), round(final[0][1], 1), RING]]
                d["marks"] = [t]
                return
    # A deterministic draw shot works on both cloths. Place the ring at the real
    # finishing position instead of leaving an unchecked target on the last random layout.
    g.pos = {0: (120.0, 20.0), 1: (180.0, 80.0)}
    final, _, _ = sim(g, g.pos, math.pi / 4, 0.45, spin=-0.9)
    d["marks"] = [1]
    d["zones"] = [[round(final[0][0], 1), round(final[0][1], 1), RING]]


def escape_layout(g, rng):
    """A snooker: the target ball hidden behind blockers, with at least one one-rail kick that reaches it."""
    d = g.drill
    for _ in range(14):
        pos = scatter(rng, [1], margin=20)
        pos = scatter(rng, [0], pos, margin=20)
        (cx, cy), (tx, ty) = pos[0], pos[1]
        dist = math.hypot(tx - cx, ty - cy)
        if dist < 40:
            continue
        # a blocker or two right across the line, a little nearer the cue ball
        for k, n in ((0.45, 9), (0.62, 10)):
            bx, by = cx + (tx - cx) * k, cy + (ty - cy) * k
            if spot_ok(pos, bx, by, 0.6):
                pos[n] = (bx, by)
        if B.seg_clear(cx, cy, tx, ty, pos, {0, 1}):
            continue
        g.pos = pos
        if any_escape(g, pos):
            d["marks"] = [1]
            return
    g.pos = {0: (40.0, 50.0), 9: (70.0, 50.0), 1: (110.0, 50.0)}
    d["marks"] = [1]


def any_escape(g, pos):
    (cx, cy), (tx, ty) = pos[0], pos[1]
    lo, hx, hy = B.R, B.TW - B.R, B.TH - B.R
    for mx, my in ((2 * lo - tx, ty), (2 * hx - tx, ty), (tx, 2 * lo - ty), (tx, 2 * hy - ty)):
        base = math.atan2(my - cy, mx - cx)
        for off in (0.0, 0.015, -0.015):
            for power in (0.45, 0.7):
                before_contact = set()
                _, sunk, first = sim(g, pos, base + off, power, before_contact=before_contact)
                if first == 1 and 0 not in sunk and 0 in before_contact:
                    return True
    return False


def trick_layout(g, rng):
    """Three marked balls, each near a different pocket, a couple of loose blockers; six shots between you."""
    d = g.drill
    pos = {0: (B.HEAD_X, B.TH / 2)}
    pockets = rng.sample(range(len(B.POCKETS)), 3)
    for n, k in zip((1, 2, 3), pockets):
        px, py, _ = B.POCKETS[k]
        for _ in range(200):
            a, dist = rng.uniform(0, math.tau), rng.uniform(12, 30)
            x, y = px + math.cos(a) * dist, py + math.sin(a) * dist
            if spot_ok(pos, x, y, 1.0):
                pos[n] = (x, y)
                break
    pos = scatter(rng, [11, 14], pos, margin=25)
    g.pos = pos
    d["marks"] = [n for n in (1, 2, 3) if n in pos]
    d["left"] = TRICK_SHOTS


# ---------- the shot

def targets(g):
    d = g.drill
    up = [n for n in g.pos if n]
    if d["mode"] == "practice":
        return up
    return [n for n in d["marks"] if n in g.pos] or up


def goal_text(g):
    d, mode = g.drill, g.drill["mode"]
    if mode == "practice":
        return "Drag any ball where you like, then shoot. ↩️ puts the last shot back; 🔄 re-racks."
    if mode == "lesson":
        return LESSON[min(d["rack"], len(LESSON) - 1)][1].replace("{side}", d.get("side") or "right")
    if mode == "clear":
        return "Pot all seven in as few shots as you can. A scratch costs a shot (ball in hand)."
    if mode == "daily":
        return f"Today's layout ({d.get('date')}): pot all nine in as few shots as you can. Everyone gets the same table."
    if mode == "bank":
        return f"Layout {d['rack'] + 1} of {RACKS['bank']}: pot the ball off at least one cushion. Ball in hand. Two tries."
    if mode == "position":
        return f"Layout {d['rack'] + 1} of {RACKS['position']}: pot the ball (1 point) and stop the cue ball in the ring (+2)."
    if mode == "escape":
        return f"Layout {d['rack'] + 1} of {RACKS['escape']}: you're snookered. Hit the 1 first (off a cushion). Two tries."
    if mode == "trick":
        return f"Puzzle {d['rack'] + 1} of {RACKS['trick']}: pot the ringed balls in {d.get('left', TRICK_SHOTS)} shots or fewer, taking turns."
    return ""


def after_shot(g, p, start, final, sunk, first, frames, order, before_hand=None, cushions=None, before_contact=None, after_contact=None):
    """A drill's shot has been simulated (g.pos is already the result): score it and set up what's next."""
    d, mode, r = g.drill, g.drill["mode"], g.room
    d["shots"] += 1
    objects = [n for n in sunk if n]
    d["pots"] += len(objects)
    scratch = 0 in sunk
    if scratch:
        g.pos.pop(0, None)
    msg = ""
    if mode == "practice":
        d["undo"] = {"pos": start, "in_hand": before_hand}
        if scratch:
            g.in_hand = "anywhere"
        msg = f"Shot {d['shots']}: {'sank ' + ', '.join(map(str, objects)) if objects else 'nothing down'}{' (scratch: ball in hand)' if scratch else ''}."
    elif mode == "lesson":
        kind = LESSON[d["rack"]][0]
        ok, why = lesson_check(g, kind, start, final, sunk, after_contact)
        d["tries"] += 1
        if ok:
            d["score"] += d["tries"]
            tries = d["tries"]
            g.moment(f"🎓 {kind.title()}: done {'first try!' if tries == 1 else f'in {tries} tries.'}", "good", "good")
            d["rack"] += 1
            if d["rack"] >= len(LESSON):
                return finish(g, p, f"🎓 {p.name} finished the spin lesson in {d['score']} shots!")
            new_layout(g)
            msg = "✅ " + goal_text(g)
        else:
            g.pos = dict(d["start"])
            msg = f"Not quite: {why} Try again."
    elif mode in ("clear", "daily"):
        if scratch:
            d["shots"] += 1
            g.in_hand = "anywhere"
        left = [n for n in d["marks"] if n in g.pos]
        if not left:
            return finish(g, p, f"🧹 {p.name} cleared the table in {d['shots']} shots!")
        if d["shots"] >= CLEAR_CAP:
            return finish(g, p, f"⏱️ Out of shots: {len(left)} left after {d['shots']}.")
        msg = f"{'⚠️ Scratch: +1 shot. ' if scratch else ''}{len(left)} to go · {d['shots']} shots so far."
    elif mode == "bank":
        t = d["marks"][0]
        made = t in sunk and not scratch and cushions is not None and t in cushions
        d["tries"] += 1
        if made:
            d["score"] += 1
            g.moment(f"↩️ Bank! {d['score']} made.", "good", "good")
        if made or d["tries"] >= TRY_LIMIT["bank"]:
            msg = "↩️ Banked it!" if made else ("Straight in doesn't count: it has to come off a cushion." if t in sunk else "Missed.")
            return next_rack(g, p, msg)
        g.pos = dict(d["start"])
        g.in_hand = "anywhere"
        msg = ("Straight in doesn't count: off a cushion, please. " if t in sunk else "Missed. ") + "One more try."
    elif mode == "position":
        t = d["marks"][0]
        potted = t in sunk and not scratch
        inside = potted and 0 in g.pos and any(math.hypot(g.pos[0][0] - x, g.pos[0][1] - y) <= rr for x, y, rr in d["zones"])
        d["score"] += (1 if potted else 0) + (2 if inside else 0)
        if inside:
            g.moment("📍 Bang on position: +3!", "good", "good")
        msg = "📍 Potted and in the ring!" if inside else "Potted, but outside the ring." if potted else "Missed the pot."
        return next_rack(g, p, msg)
    elif mode == "escape":
        made = first == 1 and not scratch and before_contact is not None and 0 in before_contact
        d["tries"] += 1
        if made:
            d["score"] += 2 if d["tries"] == 1 else 1
            g.moment("🧱 Escaped!", "good", "good")
        if made or d["tries"] >= TRY_LIMIT["escape"]:
            return next_rack(g, p, "🧱 Out of the snooker." if made else "Still snookered.")
        g.pos = dict(d["start"])
        reason = ("The cue ball went in. " if scratch else "The cue ball must hit a cushion first. " if first == 1
                  else f"{'You hit the ' + str(first) + ' first. ' if first else 'You hit nothing. '}")
        msg = reason + "One more try."
    elif mode == "trick":
        d["left"] -= 1
        if scratch:
            g.in_hand = "anywhere"
        left = [n for n in d["marks"] if n in g.pos]
        if not left:
            d["score"] += 1
            g.moment(f"🤝 Puzzle solved with {d['left']} shot{'s' if d['left'] != 1 else ''} to spare!", "gold", "good")
            d["spare"] = d.get("spare", 0) + d["left"]
            return next_rack(g, p, "🤝 Solved!")
        if d["left"] <= 0:
            return next_rack(g, p, f"Out of shots with {len(left)} left.")
        msg = f"{len(left)} ringed ball{'s' if len(left) != 1 else ''} left, {d['left']} shot{'s' if d['left'] != 1 else ''} to go."
    g.last = msg
    if msg:
        r.add_log(f"🎱 {p.name}: {msg}")
    pass_turn(g, p)


def lesson_check(g, kind, start, final, sunk, after_contact=None):
    if 1 not in sunk:
        return False, "the ball has to go in."
    if 0 in sunk or 0 not in final:
        return False, "the cue ball went in too."
    obj, cue = start[1], start[0]
    ux, uy = obj[0] - cue[0], obj[1] - cue[1]
    m = math.hypot(ux, uy)
    ux, uy = ux / m, uy / m
    gx, gy = obj[0] - ux * 2 * B.R, obj[1] - uy * 2 * B.R   # where the balls met (a straight shot)
    cx, cy = final[0]
    along = (cx - gx) * ux + (cy - gy) * uy
    if kind == "follow":
        return along >= 5, "the cue ball should roll on past the contact point."
    if kind == "stun":
        return math.hypot(cx - gx, cy - gy) <= 4.5, f"the cue ball should stop dead (it ended {math.hypot(cx - gx, cy - gy):.0f} away)."
    if kind == "draw":
        return along <= -8, "the cue ball should come back toward you."
    if after_contact is None or 0 not in after_contact:
        return False, "the cue ball should come off a cushion after hitting the ball."
    zones = g.drill["zones"]
    return any(math.hypot(cx - x, cy - y) <= rr for x, y, rr in zones), "the cue ball should finish in the ring."


def next_rack(g, p, msg):
    d, r = g.drill, g.room
    d["rack"] += 1
    if d["rack"] >= RACKS[d["mode"]]:
        best = {"bank": RACKS["bank"], "position": 3 * RACKS["position"], "escape": 2 * RACKS["escape"], "trick": RACKS["trick"]}[d["mode"]]
        extra = f" (+{d.get('spare', 0)} shots spare)" if d["mode"] == "trick" else ""
        return finish(g, p, f"{TITLES[d['mode']]}: {msg} Final score {d['score']} of {best}{extra}.")
    r.add_log(f"🎱 {p.name}: {msg} Score {d['score']}.")
    new_layout(g)
    g.last = msg
    r.add_log(goal_text(g), "question")
    pass_turn(g, p)


def pass_turn(g, p):
    """Two players (practice, the co-op puzzles) take turns; on your own you just go again."""
    hs = humans(g)
    nxt = p.id
    if g.drill["mode"] in ("practice", "trick") and len(hs) > 1 and p.id in hs:
        nxt = hs[(hs.index(p.id) + 1) % len(hs)]
    elif hs and p.id not in hs:
        nxt = hs[0]
    g.room.begin_turn(nxt)
    g.room.bot_at = max(g.room.bot_at, g.busy_until + 0.7)
    g.arm_clock()


def finish(g, p, text):
    d = g.drill
    d["result"] = text
    g.last = text
    winner = p
    if d["mode"] == "practice":
        winner = None
    elif d["mode"] == "trick" and humans(g):
        winner = g.room.players.get(humans(g)[0])
    return g.finish(winner, text)


# ---------- practice-table actions

def act(g, p, a):
    """Practice table only: place a ball, put the last shot back, re-rack, or finish."""
    kind, d = a.get("type"), g.drill
    if d["mode"] != "practice":
        raise B.GameError("That's only on the practice table.")
    g.require_turn(p)
    if B.time.time() < g.busy_until:
        raise B.GameError("Wait for the balls to stop.")
    if kind == "place":
        n, x, y = a.get("n"), a.get("x"), a.get("y")
        if not (isinstance(n, int) and not isinstance(n, bool) and 0 <= n <= 15) or not all(isinstance(v, (int, float)) and math.isfinite(v) for v in (x, y)):
            raise B.GameError("Bad ball spot.")
        others = {k: v for k, v in g.pos.items() if k != n}
        if not (B.R <= x <= B.TW - B.R and B.R <= y <= B.TH - B.R) or not all(math.hypot(x - bx, y - by) >= 2 * B.R + 0.05 for bx, by in others.values()):
            raise B.GameError("That ball can't go there.")
        g.pos[n] = (float(x), float(y))
        if n == 0:
            g.in_hand = None
    elif kind == "undo":
        if not d.get("undo"):
            raise B.GameError("Nothing to put back yet.")
        saved = d["undo"]
        if "pos" in saved:
            g.pos = {n: tuple(xy) for n, xy in saved["pos"].items()}
            g.in_hand = saved["in_hand"]
        else:  # practice rooms saved before the undo included ball-in-hand state
            g.pos = {n: tuple(xy) for n, xy in saved.items()}
            g.in_hand = None if 0 in g.pos else "anywhere"
        d["undo"] = None
        g.last = "↩️ Put the last shot back."
    elif kind == "rerack":
        style = a.get("style")
        if style == "nine":
            g.pos = B.rack9(g.rng)
        elif style == "empty":
            g.pos = {1: B.FOOT}
        else:
            g.pos = B.rack(g.rng)
        g.pos[0] = (B.HEAD_X, B.TH / 2)
        g.in_hand = None
        g.shot = None
        d["undo"] = None
        g.last = "🔄 Fresh rack."
    elif kind == "end":
        return finish(g, p, f"🧪 Practice over: {d['shots']} shots, {d['pots']} balls potted.")
    else:
        raise B.GameError("Unknown action.")


def view(g, p):
    d = g.drill
    out = {k: d.get(k) for k in ("mode", "shots", "score", "rack", "tries", "zones", "marks", "result", "date", "left", "pots", "spare")}
    out["title"] = TITLES.get(d["mode"], "")
    out["goal"] = goal_text(g)
    out["racks"] = RACKS.get(d["mode"]) or (len(LESSON) if d["mode"] == "lesson" else None)
    out["canUndo"] = bool(d.get("undo"))
    out["coop"] = len(humans(g)) > 1
    return out
