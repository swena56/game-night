"""Fixed-step pinball physics and rules for one ball on one table.

Subclass Table and set `layout` (and optionally `rules`) to define a machine:

    class MyTable(Table):
        layout = Layout(rails=..., flippers=..., launch=...)
"""
from dataclasses import dataclass, field
import math
import random
from typing import ClassVar
from uuid import uuid4

from .layout import STEP, Layout, closest
from .rules import Rules

SHOT_OF = dict(orbit="orbit", lane="lane", skill="lane", target="target", spinner="spinner", ramp="ramp", ramp_base="ramp", jackpot="ramp", super="ramp", hurry="spinner", boost="boost", bash="bash", bash_burst="bash")
SPEED_CAP = 42
# Per-ball state: the table swaps these between the main ball and each extra multiball ball.
BALL_STATE = ("x", "y", "vx", "vy", "height", "ramp_ticks", "rollovers", "skill", "smooth_launch",
              "still", "still_origin", "jackpot_shot", "lit_ramp_shot", "saucer_ticks", "subway_ticks", "english", "orbit_ticks", "hole_ticks", "hole_at", "portal_cool")


@dataclass
class Table:
    layout: ClassVar[Layout]
    rules: ClassVar[Rules] = Rules()

    score: int = 0
    balls: int = None
    bank: int = 0
    event: str = ""
    event_id: int = 0
    departed: bool = False
    epoch: str = field(default_factory=lambda: uuid4().hex)
    held: int = 0
    last_input: float = -math.inf
    buffer: list = field(default_factory=lambda: [0, 0])
    angles: list = None
    nudges: int = 0
    pending: list = field(default_factory=list)
    tilt: bool = False
    staged: bool = True
    charge: int = 0
    smooth_launch: bool = False
    skill: bool = False
    x: float = None
    y: float = None
    vx: float = 0
    vy: float = 0
    height: float = 0
    ramp_ticks: int = 0
    saucer_ticks: int = 0
    hole_ticks: int = 0          # >0 while the ball sits in an extra kicker hole
    hole_at: int = 0
    idle_ticks: int = 0          # ticks the ball has gone without scoring or reaching the flippers (ball search watchdog)
    idle_score: int = 0
    rescues: int = 0             # ball searches on this ball so far
    mover_bank: int = 0          # bit per moving target hit (just for the renderer's flash)
    subway_ticks: int = 0
    orbit_ticks: int = 0
    portal_cool: int = 0         # ticks before a teleported ball can enter a portal again
    orbit_cool: int = 0         # ticks the orbit diverter stays shut
    flip_contact: bool = False   # a flipper touched the ball this tick
    bumper_heat: float = 0.0     # rapid bumper hits weaken the coil a little
    bumper_streak: int = 0
    streak_ticks: int = 0
    post_glow: int = 0
    wear: int = 0                # rubber hits so far; worn rubber is slightly deader
    ticks: int = 0
    nudge_times: list = field(default_factory=list)
    spin_front: bool = True
    english: float = 0.0        # ball spin: curves the path after a glancing hit on rubber
    magnet_ticks: int = 0       # >0 while the magnet is energised
    magnet_cool: int = 0
    sling_cool: dict = field(default_factory=dict)   # sling index -> ticks until it can fire again
    sling_run: int = 0           # sling kicks in a row with nothing else in between
    sling_rest: int = 0          # ticks the slings stay soft after juggling the ball
    boost_cool: dict = field(default_factory=dict)   # boost pad index -> cooldown ticks
    bash_charge: list = field(default_factory=list)  # hits accumulated on each bash core (resets on overload)
    clack_pos: tuple = None                          # (x, y) of a hard multiball ball-to-ball collision this tick
    clack_ticks: int = 0                             # keeps clack_pos visible across 30 Hz snapshots briefly
    spin: float = 0
    spin_left: float = 0
    still: int = 0
    still_origin: tuple = None
    rollovers: int = 0
    save_ticks: int = 0
    save_used: bool = False
    jackpot_ticks: int = 0
    jackpot_shot: bool = False
    lit_ramp_shot: bool = True
    lane_bits: int = 0
    mult: int = 1
    bumper_hits: int = 0
    ramps: int = 0
    bonus: int = 0
    kickback: bool = True
    right_kickback: bool = True
    special_used: bool = False
    combo: int = 0
    combo_ticks: int = 0
    last_shot: str = ""
    lit: int = None
    extras: int = 0
    others: list = field(default_factory=list)   # state dicts of the other balls in play
    locked: int = 0
    lit_hits: int = 0
    jackpots: int = 0
    jackpot_pool: int = 0
    multiballs: int = 0
    hurry_wins: int = 0
    mysteries: int = 0
    wizards: int = 0
    mission: int = -1            # index into rules.missions, -1 when none is running
    mission_progress: int = 0
    mission_ticks: int = 0
    missions_done: int = 0
    mission_next: int = 0
    skill_lane: int = 0
    mission_reward: int = 0
    mission_complete: bool = False
    best_combo: int = 0
    spins: int = 0
    hold: bool = False
    last_points: int = 0
    mystery_due: bool = False
    hurry_ticks: int = 0
    bank_ticks: int = 0          # a cleared target bank on a ramp-less table resets when this runs out
    mb_save_ticks: int = 0
    post_used: bool = False
    mode: str = "classic"      # classic | zen (no tilt) | practice (endless balls) | timeattack (a clock ends the run)
    clock: int = 0              # time attack: ticks of play left
    rng: random.Random = field(default_factory=random.Random, repr=False)
    gone: bool = False
    layout_override: Layout = field(default=None, repr=False)   # a custom table brings its own layout
    rules_override: Rules = field(default=None, repr=False)     # ...and its own point values

    def __post_init__(self):
        if self.layout_override is not None:
            self.layout = self.layout_override
        if self.rules_override is not None:
            self.rules = self.rules_override
        lay, rules = self.layout, self.rules
        self.balls = rules.balls if self.balls is None else self.balls
        self.angles = lay.resting_angles() if self.angles is None else self.angles
        self.x = lay.launch[0] if self.x is None else self.x
        self.y = lay.launch[1] if self.y is None else self.y
        self.still_origin = lay.launch if self.still_origin is None else self.still_origin
        self.lit = self.next_shot(rules.first_lit) if self.lit is None else self.lit
        self.skill_lane = len(lay.lanes) // 2     # the lit skill-shot lane starts in the middle and rotates each ball
        if not self.bash_charge and lay.bashes:
            self.bash_charge = [0] * len(lay.bashes)

    # -- scoring ---------------------------------------------------------------------------------

    def signal(self, event, points=0, scaled=True):
        if not event.startswith("sling"):
            self.sling_run = 0
        before = self.score
        if event == "multiball":
            self.multiballs += 1
        elif event == "hurry":
            self.hurry_wins += 1
        self.score += points * (self.mult if scaled else 1)
        kind = SHOT_OF.get(event.rstrip("0123456789"))
        if kind and points and not self.tilt:
            self.chain(kind, points)
        if self.mission >= 0 and not self.tilt and points:
            self.mission_hit(event.rstrip("0123456789"))
        self.last_points = self.score - before
        self.event = event
        self.event_id += 1
        if self.mystery_due:
            self.mystery_due = False
            self.mystery()
        if self.mission_complete:
            self.mission_complete = False
            self.last_points += self.mission_reward
            self.event = "mission"
            self.event_id += 1
        scores = self.rules.extra_ball_scores
        if self.extras < len(scores) and self.score >= scores[self.extras] and not self.tilt \
                and event not in ("bonus", "drain", "done", "tilt"):
            self.extras += 1
            self.balls += 1
            self.event = "extra"
            self.event_id += 1

    def start_mission(self):
        rules = self.rules
        self.mission = self.mission_next % len(rules.missions)
        self.mission_next += 1
        self.mission_progress = 0
        self.mission_ticks = rules.mission_ticks

    def mission_hit(self, kind):
        title, shot, goal, reward = self.rules.missions[self.mission]
        if kind != shot:
            return
        self.mission_progress += 1
        if self.mission_progress >= goal:
            self.mission = -1
            self.missions_done += 1
            self.score += reward
            self.mission_reward = reward
            self.mission_complete = True

    def next_shot(self, index):
        """Where the lit 2x shot goes from `index` on: the next shot this table can actually make, or -1 for none. It must never wait
        on a missing part (a table without a ramp would show "2x ramp" for ever and never pay a lit shot or a mystery prize), and it
        has to have somewhere to move to: on a table with only one kind of shot it would just double that shot all game."""
        lay, shots = self.layout, self.rules.shots
        has = {"lane": bool(lay.lanes), "target": bool(lay.targets), "spinner": bool(lay.spinner), "ramp": bool(lay.ramp)}
        if sum(has.get(shot, True) for shot in shots) < 2:
            return -1
        return next((index + step) % len(shots) for step in range(len(shots)) if has.get(shots[(index + step) % len(shots)], True))

    def chain(self, kind, points):
        """Pay combos for different shots in quick succession and double the lit shot."""
        rules = self.rules
        if not self.combo_ticks:
            self.combo = 1
        elif kind != self.last_shot:
            self.combo += 1
        self.combo_ticks, self.last_shot = rules.combo_ticks, kind
        self.best_combo = max(self.best_combo, self.combo)
        extra = rules.combo_step * (self.combo - 1)
        if self.lit >= 0 and rules.shots[self.lit] == kind:
            extra += points
            self.lit = self.next_shot(self.lit + 1)
            self.lit_hits += 1
            self.mystery_due = bool(rules.mystery_every) and self.lit_hits % rules.mystery_every == 0
        self.score += extra * self.mult

    def mystery(self):
        """A random prize for every few lit-shot doubles."""
        self.mysteries += 1
        rules = self.rules
        prizes = ["points", "save"]
        if self.mult < rules.max_mult:
            prizes.append("mult")
        if not self.hold:
            prizes.append("hold")
        prize = self.rng.choice(prizes)
        if prize == "points":
            self.score += rules.mystery_points
            self.last_points += rules.mystery_points
        elif prize == "save":
            self.save_ticks = max(self.save_ticks, rules.mystery_save_ticks)
        elif prize == "mult":
            self.mult += 1
        else:
            self.hold = True
        self.event = f"mystery_{prize}"
        self.event_id += 1

    # -- controls --------------------------------------------------------------------------------

    def reset_controls(self):
        self.held = self.charge = 0
        self.buffer[:] = [0, 0]
        self.pending.clear()

    def invalidate_controls(self):
        self.reset_controls()
        self.epoch = uuid4().hex

    def input(self, held, nudge, now):
        self.expire(now)
        self.last_input = now
        for i in range(2):
            if held & (1 << i) and not self.held & (1 << i):
                self.buffer[i] = 12
                if not self.staged and not self.tilt:
                    self.lane_change(1 if i else -1)
        if self.held & 4 and not held & 4 and self.staged and self.charge:
            strength = self.charge / 240
            self.staged = False
            self.smooth_launch = True
            low, high = self.layout.skill_charge
            self.skill = low <= self.charge <= high and not self.locked   # a lock re-serve pays no skill shot
            self.vy = -(13 + 19 * strength)
            self.charge = 0
        self.held = held
        if nudge and not self.staged and not self.tilt and len(self.pending) < 4:
            self.pending.append(nudge)

    def lane_change(self, direction):
        """A flipper press rotates the lit rollover lanes toward that side, as on a real machine."""
        count = len(self.layout.lanes)
        if count < 2 or not self.lane_bits:
            return
        bits = self.lane_bits
        if direction > 0:
            bits = ((bits << 1) | (bits >> (count - 1))) & ((1 << count) - 1)
        else:
            bits = ((bits >> 1) | ((bits & 1) << (count - 1))) & ((1 << count) - 1)
        self.lane_bits = bits

    def expire(self, now):
        if now - self.last_input >= 0.25:
            self.reset_controls()

    def nudge(self, direction):
        if self.tilt or self.staged:
            return
        if self.nudges >= self.rules.max_nudges and self.mode == "zen":
            self.nudges = 0                # zen: the table never tilts; the nudge counter just refills
        if self.nudges == self.rules.max_nudges:
            self.tilt = True
            self.skill = False
            self.save_ticks = self.jackpot_ticks = 0
            self.signal("tilt")
            return
        self.nudge_times = [t for t in self.nudge_times if self.ticks - t < self.rules.slam_ticks] + [self.ticks]
        if len(self.nudge_times) > self.rules.max_nudges and self.mode != "zen":
            self.nudges = self.rules.max_nudges        # a slam: too many nudges too fast tilts at once
            self.nudge(0)
            return
        self.nudges += 1
        for ball in self.others:
            ball["vx"] += 4.8 * direction
            ball["vy"] -= 3.4 if not direction else 1.8
        self.vx += 4.8 * direction
        self.vy -= 3.4 if not direction else 1.8
        self.signal("danger" if self.nudges == self.rules.max_nudges else "nudge")

    def time_up(self):
        """Time attack: the clock ends the run on the spot; the ball in play still banks its bonus."""
        self.bonus = self.live_bonus()
        self.score += self.bonus
        self.balls = 0
        self.others.clear()
        self.reset_controls()
        self.signal("done", scaled=False)

    def drain(self):
        rules = self.rules
        self.balls -= 1
        self.bonus = self.live_bonus()
        self.score += self.bonus
        if not self.balls and not self.tilt and self.mode != "practice":
            final = (self.jackpots + self.multiballs + self.wizards) * rules.final_bonus
            self.bonus += final
            self.score += final
        self.lane_bits = self.locked = 0
        self.others.clear()
        self.hurry_ticks = 0
        self.boost_cool.clear()
        self.clack_pos = None
        self.clack_ticks = 0
        if self.bash_charge:
            self.bash_charge[:] = [0] * len(self.bash_charge)
        if self.hold and not self.tilt:
            self.hold = False                  # the bonus and its multiplier carry to the next ball
        else:
            self.bumper_hits = self.ramps = 0
            self.mult = 1
            self.hold = False
        self.kickback = True
        self.right_kickback = True
        self.special_used = False
        self.mission = -1
        self.skill_lane = (self.skill_lane + 1) % max(1, len(self.layout.lanes))
        self.combo = self.combo_ticks = 0
        self.save_used = self.jackpot_shot = False
        self.jackpot_pool = 0
        self.save_ticks = self.jackpot_ticks = 0
        self.reset_controls()
        self.staged = bool(self.balls)
        self.x, self.y = self.layout.launch
        self.vx = self.vy = self.height = self.spin = self.spin_left = self.english = 0
        self.nudges = self.still = self.ramp_ticks = self.rollovers = 0
        self.idle_ticks = self.rescues = 0
        self.idle_score = self.score
        self.still_origin = self.layout.launch
        self.tilt = self.skill = self.smooth_launch = False
        self.angles[:] = self.layout.resting_angles()
        self.signal("bonus" if self.bonus and self.balls else "drain" if self.balls else "done", scaled=False)

    # -- collisions ------------------------------------------------------------------------------

    def contact(self, cx, cy, radius, bounce, kick=0, sx=0, sy=0):
        dx, dy = self.x - cx, self.y - cy
        distance = math.hypot(dx, dy)
        if distance >= radius:
            return False
        if distance > 1e-8:
            nx, ny = dx / distance, dy / distance
        else:
            nx, ny = 0, -1
        self.x, self.y = cx + nx * (radius + 1e-5), cy + ny * (radius + 1e-5)
        approach = (self.vx - sx) * nx + (self.vy - sy) * ny
        if approach >= 0:
            return False
        # a glancing hit on a grippy surface spins the ball; the spin then bends its path (english)
        slide = (self.vx - sx) * -ny + (self.vy - sy) * nx
        if not self.smooth_launch:
            self.english = max(-2.0, min(2.0, self.english * 0.5 - slide * 0.03))
        impulse = max(kick, -(1 + bounce) * approach)
        self.vx += impulse * nx
        self.vy += impulse * ny
        return True

    def segment(self, rail, radius=None, bounce=0.77, kick=0):
        if radius is None:
            radius = self.layout.ball
        # most rails are nowhere near the ball: skip them on their bounding box before measuring (most of a tick was spent here)
        ax, ay, bx, by = rail
        x, y = self.x, self.y
        if (x - ax >= radius and x - bx >= radius) or (ax - x >= radius and bx - x >= radius) \
                or (y - ay >= radius and y - by >= radius) or (ay - y >= radius and by - y >= radius):
            return False
        cx, cy = closest(x, y, ax, ay, bx, by)
        return self.contact(cx, cy, radius, bounce, kick)

    def move_flippers(self):
        previous = self.angles[:]
        for i, (_, _, rest, up) in enumerate(self.layout.flippers):
            side = i if i < 2 else (1 if rest > math.pi / 2 else 0)  # extra flippers follow the left / right button of their side
            active = not self.tilt and (self.held & (1 << side) or self.buffer[side])
            target = up if active else rest
            speed = (31 * self.rules.flipper_power[side] if active else 20) * STEP
            self.angles[i] += max(-speed, min(speed, target - self.angles[i]))
            self.buffer[side] = max(0, self.buffer[side] - 1) if i < 2 else self.buffer[side]
        return previous

    def flipper_contact(self, i, start, elapsed):
        lay = self.layout
        ax, ay, rest, up = lay.flippers[i]
        travel = self.angles[i] - start
        angle = start + travel * elapsed
        bx, by = ax + lay.flipper_length * math.cos(angle), ay + lay.flipper_length * math.sin(angle)
        cx, cy = closest(self.x, self.y, ax, ay, bx, by)
        speed = travel / STEP
        # a held raised bat gives a soft live catch / cradle; a resting bat gives a lively dead-flipper bounce
        moving = abs(speed) > 1
        raised = abs(self.angles[i] - up) < 1e-6
        if not moving:
            bounce = 0.16 if raised else 0.36
        else:
            # a slow ball rolled along a swinging bat is dribbled off softly instead of being thrown
            bounce = 0.35 if math.hypot(self.vx, self.vy) < 3 else 0.50
        rx, ry = cx - ax, cy - ay
        touched = self.contact(cx, cy, lay.ball + lay.flipper_radius, bounce, 0, -ry * speed, rx * speed)
        if touched and moving:
            if (up - rest) * travel > 0:
                # rubber grip along the swinging bat fans shots smoothly from base backhands to tip cross-shots
                tx, ty = math.cos(angle), math.sin(angle)
                along = math.hypot(rx, ry) / max(lay.flipper_length, 0.1)
                sweep = (along - 0.45) * 4.8
                self.vx += tx * sweep
                self.vy += ty * sweep
            spd = math.hypot(self.vx, self.vy)
            if spd > 46.0:
                scale = 46.0 / spd
                self.vx *= scale
                self.vy *= scale
        self.flip_contact = self.flip_contact or touched
        if touched and raised and not moving \
                and math.hypot(self.vx, self.vy) < 5.5:   # (#269) only a raised bat catches: on a resting one the ball rolls free
            self.vx *= 0.90        # a slow ball cradles cleanly on the raised bat
            self.vy *= 0.90

    def mechanisms(self, old_y):
        lay, rules = self.layout, self.rules
        ball = lay.ball
        for i, rail in enumerate(lay.rails):
            self.segment(rail, bounce=0.85 if i >= lay.guides_from else 0.77)
        if lay.gate and not self.smooth_launch:
            self.segment(lay.gate, bounce=0.5)
        for ax, ay, bx, by in lay.flaps:
            # a one-way flap is a wall only for a ball on its left side (travelling a -> b); from the right it swings open
            if (bx - ax) * (self.y - ay) - (by - ay) * (self.x - ax) > 0:
                self.segment((ax, ay, bx, by), bounce=0.5)
        for ax, ay, bx, by in lay.outlane_guards:
            # cabinet outlane deflectors steer falling wall-hugging balls inward, while opening freely for upward kickback / orbit shots
            if (bx - ax) * (self.y - ay) - (by - ay) * (self.x - ax) > 0:
                self.segment((ax, ay, bx, by), bounce=0.55)
        for i in list(self.sling_cool):
            self.sling_cool[i] -= 1
            if self.sling_cool[i] <= 0:
                del self.sling_cool[i]
        self.sling_rest = max(0, self.sling_rest - 1)
        if self.flip_contact:
            self.sling_run = 0
        for i, rail in enumerate(lay.slings):
            # A real slingshot only fires when the blade switch is struck hard; a gentle roll just
            # bounces off dead rubber.
            cx, cy = closest(self.x, self.y, *rail)
            dx, dy = self.x - cx, self.y - cy
            gap = math.hypot(dx, dy)
            length = math.hypot(rail[2] - rail[0], rail[3] - rail[1])
            along = math.hypot(cx - rail[0], cy - rail[1]) / length
            # the kicker arm sits in the middle of the rubber: hits near the ends are just rubber
            hard = not self.sling_rest and i not in self.sling_cool and gap > 1e-8 and 0.12 < along < 0.88 \
                and -(self.vx * dx + self.vy * dy) / gap >= rules.sling_threshold
            worn = 1 - min(0.12, self.wear / 20000)
            if self.segment(rail, ball + 0.09, bounce=(0.77 if hard else 0.4) * worn,
                            kick=13 if hard and not self.tilt else 0):
                self.wear += 1
                if hard and not self.tilt:
                    self.sling_cool[i] = rules.sling_cooldown
                    if self.flip_contact:          # flipper and sling in the same instant: the hit is partly absorbed
                        self.vx *= 0.88
                        self.vy *= 0.88
                    self.signal(f"sling{i}", self.pts("sling", i, rules.sling))
                    self.sling_run += 1
                    if self.sling_run >= rules.sling_run_max:
                        self.sling_run, self.sling_rest = 0, rules.sling_rest_ticks
        for x, y, radius in lay.posts:
            worn = 1 - min(0.12, self.wear / 20000)
            if self.contact(x, y, ball + radius, (0.62 + (self.rng.random() - 0.5) * 0.08) * worn):
                self.wear += 1
                self.post_glow = 18
        for i, (x, y, radius) in enumerate(lay.bumps):
            if self.contact(x, y, ball + radius, 0.86, 0 if self.tilt else 16 * max(0.7, 1 - self.bumper_heat)) and not self.tilt:
                # ~3 deg kick jitter so a ball cannot lock into a perfect loop between two bumpers
                jitter = self.rng.uniform(-0.052, 0.052)
                cj, sj = math.cos(jitter), math.sin(jitter)
                self.vx, self.vy = self.vx * cj - self.vy * sj, self.vx * sj + self.vy * cj
                self.bumper_heat = min(0.5, self.bumper_heat + 0.07)
                self.bumper_streak = self.bumper_streak + 1 if self.streak_ticks else 1
                self.streak_ticks = 240
                self.bumper_hits += 1
                level = 1 + min(2, self.bumper_hits // rules.bumper_step)
                if self.jackpot_ticks or self.others:
                    self.jackpot_pool += rules.jackpot_growth
                hot = bool(self.jackpot_ticks or self.others)
                own = lay.part_pts.get("bump", {}).get(i)
                base = own * (2 if hot else 1) if own is not None else (rules.bumper_jackpot if hot else rules.bumper)
                self.signal(f"bumper{i}", base * level)
                if rules.frenzy_at and self.bumper_streak % rules.frenzy_at == 0:
                    self.signal("frenzy", rules.frenzy_points * min(3, self.bumper_streak // rules.frenzy_at))
        for i, rail in enumerate(lay.targets):
            if self.bank & (1 << i):
                continue       # a dropped target is flush with the playfield until the bank resets
            cx, cy = closest(self.x, self.y, *rail)
            gap = math.hypot(self.x - cx, self.y - cy)
            firm = gap > 1e-8 and -(self.vx * (self.x - cx) + self.vy * (self.y - cy)) / gap >= rules.target_threshold
            if self.segment(rail, ball + 0.08) and firm and not self.tilt:
                self.bank |= 1 << i
                spot = self.lane_bits | (1 << (i % max(1, len(lay.lanes))))
                if lay.lanes and spot != (1 << len(lay.lanes)) - 1:
                    self.lane_bits = spot          # a target spots its rollover lane
                self.signal(f"target{i}", self.pts("target", i, rules.target))
                if not lay.ramp and not self.bank_ticks and self.bank == (1 << len(lay.targets)) - 1:
                    self.bank_ticks = rules.bank_ticks         # nothing on this table resets the bank, so clearing it pays and then resets it
                    self.signal("bank", rules.bank_points)
        special_fired = False
        if lay.special and self.special_lit() and not self.special_used and self.vy > 0 \
                and lay.special[0] < self.x < lay.lane_x and self.y > lay.special[1]:
            self.special_used = True
            self.save_ticks = max(self.save_ticks, rules.special_save_ticks)
            self.signal("special", rules.special_points)
            special_fired = True
        if lay.special and self.right_kickback and not self.tilt and self.vy > 0 \
                and lay.special[0] < self.x < lay.lane_x and self.y > lay.special[1]:
            self.right_kickback = False
            self.vx, self.vy = -1.5, -34
            if not special_fired:
                self.signal("kickback")
        if lay.outlane and self.kickback and not self.tilt and self.vy > 0 \
                and self.x < lay.outlane[0] and self.y > lay.outlane[1]:
            self.kickback = False
            self.vx, self.vy = 1.5, -34
            self.signal("kickback")
        if self.tilt:
            return
        current = sum(1 << i for i, (x, y) in enumerate(lay.lanes) if math.hypot(self.x - x, self.y - y) < 0.3)
        for i in range(len(lay.lanes)):
            if current & ~self.rollovers & (1 << i):
                self.signal("skill" if self.skill else f"lane{i}",
                            (rules.skill if i == self.skill_lane else rules.skill_miss) if self.skill else self.pts("lane", i, rules.lane))
                self.skill = False
                self.lane_bits |= 1 << i
                if self.lane_bits == (1 << len(lay.lanes)) - 1:
                    self.lane_bits = 0
                    self.mult = min(rules.max_mult, self.mult + 1)
                    self.kickback = True       # a full set of lanes re-arms both outlane kickbacks
                    self.right_kickback = True
                    self.signal("mult")
                    if lay.spinner and rules.hurry_ticks:
                        self.hurry_ticks = rules.hurry_ticks
        self.rollovers = current
        if self.x < lay.lane_x and self.y > lay.lane_exit_y:
            self.skill = False
        if lay.spinner:
            sx, sy = lay.spinner
            if abs(self.x - sx) < 0.55 and (old_y < sy <= self.y or self.y <= sy < old_y):
                self.spin_left += max(1, min(5, int(abs(self.vy) / 5)))
                self.spin_front = self.vy < 0
        for rail in lay.rubbers:
            if self.segment(rail, ball + 0.05, bounce=0.62 * (1 - min(0.12, self.wear / 20000))):
                self.wear += 1
                self.post_glow = 18
        for i, (x1, y1, x2, y2, speed) in enumerate(lay.movers):
            cx, cy = self.mover_at(i)
            nx, ny = y2 - y1, x1 - x2
            norm = math.hypot(nx, ny) or 1
            ax, ay, bx, by = cx - nx / norm * 0.3, cy - ny / norm * 0.3, cx + nx / norm * 0.3, cy + ny / norm * 0.3
            gx, gy = closest(self.x, self.y, ax, ay, bx, by)
            gap = math.hypot(self.x - gx, self.y - gy)
            firm = gap > 1e-8 and -(self.vx * (self.x - gx) + self.vy * (self.y - gy)) / gap >= rules.target_threshold
            if self.segment((ax, ay, bx, by), ball + 0.08) and firm and not self.tilt:
                self.mover_bank = i + 1
                self.signal(f"mover{i}", self.pts("mover", i, rules.mover))
        for i, (hx, hy, hr, _) in enumerate(lay.holes):
            if not self.hole_ticks and not self.saucer_ticks and math.hypot(self.x - hx, self.y - hy) < hr * 0.7 \
                    and math.hypot(self.vx, self.vy) < 22:
                self.hole_ticks, self.hole_at = rules.saucer_ticks, i
                self.x, self.y, self.vx, self.vy, self.english = hx, hy, 0, 0, 0
                if not self.tilt:
                    self.signal("hole", rules.saucer)
                break
        if lay.portals and not self.height:
            x1, y1, x2, y2, pr = lay.portals
            if self.portal_cool > 0:
                self.portal_cool -= 1
            else:
                for (ax, ay), (bx, by) in (((x1, y1), (x2, y2)), ((x2, y2), (x1, y1))):
                    if math.hypot(self.x - ax, self.y - ay) < pr * 0.8:
                        self.x, self.y = bx, by
                        self.portal_cool = 120
                        if not self.tilt:
                            self.signal("portal", rules.portal)
                        break
        for i, (ax, ay, bx, by) in enumerate(lay.boosts):
            if i in self.boost_cool or self.height:
                continue
            cx, cy = closest(self.x, self.y, ax, ay, bx, by)
            if math.hypot(self.x - cx, self.y - cy) < ball + 0.24:
                dx, dy = bx - ax, by - ay
                length = math.hypot(dx, dy) or 1.0
                ux, uy = dx / length, dy / length
                along = self.vx * ux + self.vy * uy
                if along >= -2.5:
                    perp = self.vx * -uy + self.vy * ux
                    launch = min(32.0, max(along + 8.5, rules.boost_speed))
                    self.vx = ux * launch - uy * perp * 0.55
                    self.vy = uy * launch + ux * perp * 0.55
                    self.english *= 0.4
                    self.boost_cool[i] = rules.boost_cooldown
                    if not self.tilt:
                        self.signal(f"boost{i}", self.pts("boost", i, rules.boost))
        for i, (x, y, radius) in enumerate(lay.bashes):
            if self.contact(x, y, ball + radius, 0.82, 0 if self.tilt else 10.5):
                if not self.tilt:
                    while len(self.bash_charge) <= i:
                        self.bash_charge.append(0)
                    self.bash_charge[i] += 1
                    if self.bash_charge[i] >= rules.bash_hits:
                        self.bash_charge[i] = 0
                        for t_idx in range(len(lay.targets)):
                            if not (self.bank & (1 << t_idx)):
                                self.bank |= 1 << t_idx
                                break
                        self.jackpot_pool += rules.jackpot_growth * 5
                        self.signal("bash_burst", rules.bash_burst)
                    else:
                        self.signal(f"bash{i}", self.pts("bash", i, rules.bash))
        if lay.saucer and not self.saucer_ticks:
            cx, cy, radius = lay.saucer
            if math.hypot(self.x - cx, self.y - cy) < radius * 0.7 and math.hypot(self.vx, self.vy) < 22:
                self.saucer_ticks = rules.saucer_ticks
                self.x, self.y, self.vx, self.vy, self.english = cx, cy, 0, 0, 0
                if not self.tilt:
                    self.signal("saucer", rules.saucer)
        if lay.orbit and not self.orbit_ticks and not self.orbit_cool and self.vy < -3 and not self.height:
            ox, oy, radius = lay.orbit
            if math.hypot(self.x - ox, self.y - oy) < radius:
                self.orbit_ticks = 1        # the diverter swings open and the ball rides the wire lane
        if lay.subway and lay.subway_exit and not self.subway_ticks:
            cx, cy, radius = lay.subway
            if math.hypot(self.x - cx, self.y - cy) < radius * 0.7 and self.height >= 0:
                # the ball drops through the mouth and rolls unseen to the exit (height -1 hides it)
                self.subway_ticks = rules.subway_ticks
                self.x, self.y, self.vx, self.vy, self.height = *lay.subway_exit[:2], 0, 0, -1
                if not self.tilt:
                    self.signal("subway", rules.subway)
        if lay.ramp:
            rx, ry = lay.ramp
            jackpot = bool(self.jackpot_ticks or self.others)
            lit = jackpot or self.bank == (1 << len(lay.targets)) - 1
            if self.y <= ry < old_y and abs(self.x - rx) < 0.74:
                fast = self.vy < -5.8 or (self.vy < -4.5 and math.hypot(self.vx, self.vy) >= 7.2)
                if fast:
                    self.ramp_ticks = 1
                    self.jackpot_shot = jackpot
                    self.lit_ramp_shot = lit
                elif self.vy < -2:
                    self.vy = abs(self.vy) * 0.6        # an under-powered shot rolls back down the ramp mouth
                    self.signal("rampfall")

    # -- simulation ------------------------------------------------------------------------------

    def step(self):
        if not self.balls or self.departed:
            return
        lay, rules = self.layout, self.rules
        while self.pending:
            direction = self.pending.pop(0)
            self.nudge(0 if direction == 2 else direction)
        previous = self.move_flippers()
        if self.staged:
            if self.held & 4:
                self.charge = min(240, self.charge + 1)
            return
        self.ticks += 1
        self.post_glow = max(0, self.post_glow - 1)
        if self.clack_ticks:
            self.clack_ticks -= 1
            if not self.clack_ticks:
                self.clack_pos = None
        for i in list(self.boost_cool):
            self.boost_cool[i] -= 1
            if self.boost_cool[i] <= 0:
                del self.boost_cool[i]
        self.streak_ticks = max(0, self.streak_ticks - 1)
        self.bumper_heat *= 0.998
        self.save_ticks = max(0, self.save_ticks - 1)
        self.jackpot_ticks = max(0, self.jackpot_ticks - 1)
        self.combo_ticks = max(0, self.combo_ticks - 1)
        self.hurry_ticks = max(0, self.hurry_ticks - 1)
        if self.bank_ticks:
            self.bank_ticks -= 1
            if not self.bank_ticks:
                self.bank = 0
        self.mb_save_ticks = max(0, self.mb_save_ticks - 1)
        if self.magnet_ticks:
            self.magnet_ticks -= 1
            if not self.magnet_ticks:
                self.magnet_cool = rules.magnet_cooldown
        self.magnet_cool = max(0, self.magnet_cool - 1)
        self.orbit_cool = max(0, self.orbit_cool - 1)
        if self.mission >= 0:
            self.mission_ticks -= 1
            if self.mission_ticks <= 0:
                self.mission = -1
        if self.clock:
            self.clock -= 1
            if not self.clock:
                self.time_up()
                return
        if self.spin_left:
            turn = min(self.spin_left, min(8 * STEP, max(3 * STEP, self.spin_left * 8 * STEP)))   # slows as it runs down
            old_spin = self.spin
            self.spin += turn
            self.spin_left -= turn
            if int(self.spin + 1e-8) > int(old_spin + 1e-8) and not self.tilt:
                self.spins += 1
                if self.hurry_ticks:       # collect the decaying hurry-up on this spin
                    value = rules.hurry_min + (rules.hurry_max - rules.hurry_min) * self.hurry_ticks // rules.hurry_ticks
                    self.hurry_ticks = 0
                    self.signal("hurry", value)
                else:
                    value = rules.spinner * (1 + min(4, self.spins // rules.spinner_step))
                    self.signal("spinner", value if self.spin_front else value // 2)   # the back of the paddle pays half
        self.run_ball(previous)
        if self.gone:      # the main ball drained while others are in play: another takes over
            self.gone = False
            self.load(self.others.pop(0))
        k = 0
        while k < len(self.others):
            self.swap(k)
            self.run_ball(previous)
            if self.gone:  # this extra drained; the main ball (parked in others[k]) comes back
                self.gone = False
                self.load(self.others.pop(k))
            else:
                self.swap(k)
                k += 1
        if self.others:
            self.collide_balls()

    def collide_balls(self):
        """Elastic steel-on-steel collisions between ground balls during multiball."""
        min_d = 2 * self.layout.ball
        def free_main():
            return (not self.staged and not self.height and not self.ramp_ticks and not self.orbit_ticks
                    and not self.subway_ticks and not self.saucer_ticks and not self.hole_ticks)
        def free_other(b):
            return (not b["height"] and not b["ramp_ticks"] and not b["orbit_ticks"]
                    and not b["subway_ticks"] and not b["saucer_ticks"] and not b["hole_ticks"])
        active = []
        if free_main():
            active.append(None)
        for idx, b in enumerate(self.others):
            if free_other(b):
                active.append(idx)
        for a_i in range(len(active)):
            ia = active[a_i]
            ax, ay, avx, avy = (self.x, self.y, self.vx, self.vy) if ia is None else (
                self.others[ia]["x"], self.others[ia]["y"], self.others[ia]["vx"], self.others[ia]["vy"])
            for b_i in range(a_i + 1, len(active)):
                ib = active[b_i]
                ob = self.others[ib]
                dx, dy = ob["x"] - ax, ob["y"] - ay
                d = math.hypot(dx, dy)
                if 1e-6 < d < min_d:
                    nx, ny = dx / d, dy / d
                    push = (min_d - d) * 0.5 + 1e-4
                    ax -= nx * push
                    ay -= ny * push
                    ob["x"] += nx * push
                    ob["y"] += ny * push
                    vn = (ob["vx"] - avx) * nx + (ob["vy"] - avy) * ny
                    if vn < 0:
                        j = -1.9 * vn * 0.5
                        avx -= j * nx
                        avy -= j * ny
                        ob["vx"] += j * nx
                        ob["vy"] += j * ny
                        if -vn > 4.5:
                            self.clack_pos = ((ax + ob["x"]) * 0.5, (ay + ob["y"]) * 0.5)
                            self.clack_ticks = 12
            if ia is None:
                self.x, self.y, self.vx, self.vy = ax, ay, avx, avy
            else:
                oa = self.others[ia]
                oa["x"], oa["y"], oa["vx"], oa["vy"] = ax, ay, avx, avy

    # -- multiball: extra balls are kept as state dicts and swapped in to reuse the one-ball physics ----

    def state(self):
        return {name: getattr(self, name) for name in BALL_STATE}

    def load(self, state):
        for name, value in state.items():
            setattr(self, name, value)

    def swap(self, k):
        mine = self.state()
        self.load(self.others[k])
        self.others[k] = mine

    def free_ball(self, x, y, vx, vy):
        return dict(x=x, y=y, vx=vx, vy=vy, height=0, ramp_ticks=0, rollovers=0, skill=False,
                    smooth_launch=False, still=0, still_origin=(x, y), jackpot_shot=False, lit_ramp_shot=True, saucer_ticks=0, subway_ticks=0, english=0.0, orbit_ticks=0, hole_ticks=0, hole_at=0, portal_cool=0)

    def run_ball(self, previous):
        lay = self.layout
        if self.ramp_ticks:
            self.ride_ramp()
            return
        if self.orbit_ticks:
            self.ride_orbit()
            return
        if self.subway_ticks:
            self.subway_ticks -= 1
            if not self.subway_ticks:
                ex, ey, evx, evy = self.layout.subway_exit
                self.height, self.vx, self.vy = 0, evx, evy
                self.still = 0
                self.still_origin = (ex, ey)
            return
        if self.saucer_ticks:
            self.hold_in_saucer()
            return
        if self.hole_ticks:
            self.hold_in_hole()
            return
        old_y = self.y
        self.flip_contact = False
        self.pull_magnet()
        # rolling resistance grows with speed (a faster ball loses a little more per tick)
        drag = 0.9994 - 0.00001 * min(40.0, math.hypot(self.vx, self.vy))
        self.vx *= drag
        self.vy = self.vy * drag + self.rules.gravity * STEP
        if self.english:
            bend = self.english * 0.3 * STEP
            self.vx, self.vy = (self.vx * math.cos(bend) - self.vy * math.sin(bend),
                                self.vx * math.sin(bend) + self.vy * math.cos(bend))
            self.english *= 0.997
        speed = math.hypot(self.vx, self.vy)
        if speed > SPEED_CAP:
            self.vx *= SPEED_CAP / speed
            self.vy *= SPEED_CAP / speed
        near_flippers = (lay.flipper_zone[0] < self.y < lay.flipper_zone[1]
                         or any(abs(self.y - f[1]) < 1.8 and abs(self.x - f[0]) < 2.6 for f in lay.flippers[2:])) and self.x < lay.lane_x
        # Sweep moving capsules through intermediate angles and ball positions. At the speed cap
        # each sample advances the relative surfaces by less than a ball radius.
        samples = 3 if near_flippers else 1
        for sample in range(1, samples + 1):
            self.x += self.vx * STEP / samples
            self.y += self.vy * STEP / samples
            if near_flippers:
                for i in range(len(lay.flippers)):
                    self.flipper_contact(i, previous[i], sample / samples)
        self.mechanisms(old_y)
        self.lane_and_drain()
        self.watchdog()

    def pts(self, kind, i, default):
        """A part's own score if the table gave it one, else the rules' value."""
        return self.layout.part_pts.get(kind, {}).get(i, default)

    def mover_at(self, i):
        x1, y1, x2, y2, speed = self.layout.movers[i]
        t = 0.5 - 0.5 * math.cos(2 * math.pi * self.ticks * speed / (240 * 6))      # a full there-and-back every 6 s at speed 1
        return x1 + (x2 - x1) * t, y1 + (y2 - y1) * t

    def special_lit(self):
        return bool(self.layout.special) and not self.tilt and (self.mult >= 2 or self.rules.always_on)

    def magnet_armed(self):
        return bool(self.layout.magnet) and not self.tilt and bool(self.jackpot_ticks or self.others or self.rules.always_on)

    def pull_magnet(self):
        """Under the playfield: while energised it drags any ball in range toward its centre and damps it."""
        lay = self.layout
        if not lay.magnet or self.height:
            return
        cx, cy, reach = lay.magnet
        dx, dy = cx - self.x, cy - self.y
        distance = math.hypot(dx, dy)
        if distance >= reach:
            return
        if not self.magnet_ticks:
            if self.magnet_cool or not self.magnet_armed():
                return
            self.magnet_ticks = self.rules.magnet_ticks
            self.signal("magnet", self.rules.magnet)
        pull = 60 * (1 - distance / reach) * STEP
        self.vx = self.vx * 0.97 + dx / max(distance, 0.05) * pull
        self.vy = self.vy * 0.97 + dy / max(distance, 0.05) * pull

    def ride_orbit(self):
        """The ball follows the orbit's waypoints at a steady pace, a little above the playfield."""
        lay, rules = self.layout, self.rules
        path = lay.orbit_path
        t = self.orbit_ticks / rules.orbit_ticks * (len(path) - 1)
        i = min(int(t), len(path) - 2)
        f = t - i
        self.x = path[i][0] + (path[i + 1][0] - path[i][0]) * f
        self.y = path[i][1] + (path[i + 1][1] - path[i][1]) * f
        self.height = 0.45
        self.english = 0
        self.orbit_ticks += 1
        if self.orbit_ticks > rules.orbit_ticks:
            self.orbit_ticks = 0
            self.height = 0
            self.vx, self.vy = lay.orbit_exit[0] + (self.rng.random() - .5) * 4, lay.orbit_exit[1]   # the exit flap spreads shots
            self.orbit_cool = rules.orbit_cooldown
            self.still = 0
            self.still_origin = (self.x, self.y)
            if not self.tilt:
                self.signal("orbit", rules.orbit)

    def watchdog(self):
        """A ball that rattles around a closed pocket never counts as 'still', so it is rescued by time instead: after 30 s with no
        score and no visit to the flippers it is dropped back into play; a second rescue on the same ball serves a fresh one at the plunger."""
        lay = self.layout
        if (self.staged or self.others or self.height or not self.balls or self.saucer_ticks or self.hole_ticks or self.subway_ticks
                or self.orbit_ticks or self.ramp_ticks or self.magnet_ticks or self.departed):
            self.idle_ticks, self.idle_score = 0, self.score
            return
        if self.score != self.idle_score or self.y >= lay.flipper_zone[0]:
            self.idle_ticks, self.idle_score = 0, self.score
            return
        self.idle_ticks += 1
        if self.idle_ticks < 30 * 240:
            return
        self.idle_ticks = 0
        self.rescues += 1
        self.still = 0
        if self.rescues >= 2:
            self.rescues = 0
            self.x, self.y = lay.launch
            self.vx = self.vy = 0
            self.staged = True
            self.smooth_launch = self.skill = False
            self.still_origin = lay.launch
            self.reset_controls()
        else:
            self.x, self.y, self.vx, self.vy = *lay.center, 0, 4
            self.still_origin = (self.x, self.y)
            self.skill = False
        self.signal("recovery")

    def hold_in_hole(self):
        """An extra kicker hole: the ball rests, then is fired out along the hole's own angle."""
        cx, cy, radius, angle = self.layout.holes[self.hole_at]
        self.hole_ticks -= 1
        if not self.hole_ticks:
            speed = 7 if self.tilt else 10 + 2 * self.rng.random()
            eject = math.radians(angle + self.rng.uniform(-2.0, 2.0))
            dx, dy = math.cos(eject), math.sin(eject)
            self.x, self.y = cx + dx * (radius + self.layout.ball + 0.05), cy + dy * (radius + self.layout.ball + 0.05)
            self.vx, self.vy = dx * speed, dy * speed
            self.still = 0
            self.still_origin = (self.x, self.y)

    def hold_in_saucer(self):
        """The ball rests in the dish, then the kicker fires it back into play."""
        cx, cy, radius = self.layout.saucer
        self.saucer_ticks -= 1
        if not self.saucer_ticks:
            speed = 7 if self.tilt else 9 + 3 * self.rng.random()
            angle = math.radians(35 + 20 * self.rng.random())     # down and toward the table centre
            side = 1 if cx < self.layout.center[0] else -1
            dx, dy = side * math.cos(angle), math.sin(angle)
            self.x, self.y = cx + dx * (radius + self.layout.ball + 0.05), cy + dy * (radius + self.layout.ball + 0.05)
            self.vx, self.vy = dx * speed, dy * speed
            self.still = 0
            self.still_origin = (self.x, self.y)

    def ride_ramp(self):
        lay, rules = self.layout, self.rules
        t = self.ramp_ticks / 115
        self.x = lay.ramp[0] + (lay.ramp_exit[0] - lay.ramp[0]) * t
        self.y = lay.ramp[1] + (lay.ramp_exit[1] - lay.ramp[1]) * t - 4.8 * math.sin(math.pi * t)
        self.height = 1.6 * math.sin(math.pi * t)
        self.ramp_ticks += 1
        if self.ramp_ticks > 115:
            self.ramp_ticks = 0
            self.vx, self.vy = -4 if lay.ramp_exit[0] > lay.width * 0.44 else 4, 8.2      # roll off toward the middle
            if not self.tilt:
                self.ramps += 1
                if self.jackpot_shot:
                    self.jackpots += 1
                    if rules.super_every and self.jackpots % rules.super_every == 0:
                        self.signal("super", rules.super_jackpot + self.jackpot_pool)
                    else:
                        self.signal("jackpot", rules.jackpot + self.jackpot_pool)
                    self.jackpot_pool = 0
                    if rules.wizard_at and self.jackpots == rules.wizard_at and not self.wizards:
                        self.wizard()
                elif self.lit_ramp_shot:
                    self.bank = 0
                    self.jackpot_ticks = rules.jackpot_ticks
                    self.signal("ramp", rules.ramp)
                    if rules.missions and self.mission < 0 and not self.others:
                        self.start_mission()
                    if rules.lock_balls and not self.others:
                        self.lock_ball()
                else:
                    # an unlit ramp still rides physically, pays base ramp points and spots one standing target toward lighting 3x Ramp
                    for i in range(len(lay.targets)):
                        if not (self.bank & (1 << i)):
                            self.bank |= 1 << i
                            break
                    self.signal("ramp_base", max(500, rules.ramp // 3))

    def wizard(self):
        """The reward for a run of jackpots: three extra balls, a full jackpot window and a big bonus."""
        lay, rules = self.layout, self.rules
        self.wizards += 1
        ex, ey = lay.ramp_exit
        for i in range(3):
            side = -1 if i % 2 else 1
            self.others.append(self.free_ball(ex + 0.45 * side * (i // 2 + 1), ey, -4 + 2.6 * side * (i // 2 + 1), 8))
        self.jackpot_ticks = max(self.jackpot_ticks, rules.multiball_ticks)
        self.mb_save_ticks = rules.multiball_save_ticks
        self.signal("wizard", rules.wizard_points)

    def lock_ball(self):
        """A ramp shot locks the ball; the last lock releases every locked ball at once."""
        lay, rules = self.layout, self.rules
        self.locked += 1
        if self.locked < rules.lock_balls:
            # the ball is held in the lock and a fresh one waits in the shooter lane
            self.x, self.y = lay.launch
            self.vx = self.vy = self.height = 0
            self.staged = True
            self.smooth_launch = self.skill = False
            self.still = 0
            self.still_origin = lay.launch
            self.reset_controls()
            self.signal("lock")
            return
        ex, ey = lay.ramp_exit
        for i in range(rules.lock_balls):
            side = -1 if i % 2 else 1
            self.others.append(self.free_ball(ex + 0.45 * side * (i // 2 + 1), ey, -4 + 2.6 * side * (i // 2 + 1), 8))
        self.jackpot_ticks = max(self.jackpot_ticks, rules.multiball_ticks)
        self.mb_save_ticks = rules.multiball_save_ticks
        self.locked = 0
        self.signal("multiball", rules.multiball_start)

    def lane_and_drain(self):
        lay = self.layout
        if self.smooth_launch and self.x < lay.lane_x and self.y < lay.lane_exit_y:
            self.smooth_launch = False
            if not self.save_used and not self.tilt:
                self.save_ticks = self.rules.save_ticks + (self.rules.last_ball_save if self.balls == 1 else 0)
                self.save_used = True
        if self.smooth_launch and self.x > lay.lane_x + 0.2 and self.y > lay.launch[1] - 0.1 and self.vy > 0:
            self.x, self.y = lay.launch
            self.vx = self.vy = 0
            self.staged = True
            self.smooth_launch = self.skill = False
        elif self.y > lay.height + lay.ball:
            if self.others and self.mb_save_ticks and not self.tilt:
                # early in multiball a drained ball is fed straight back from the ramp exit
                self.x, self.y = self.layout.ramp_exit
                self.vx, self.vy = -3, 8
                self.still = 0
                self.still_origin = (self.x, self.y)
                self.signal("save")
            elif self.others:
                self.gone = True
            elif not self.save_ticks and self.rules.center_post and not self.post_used and not self.tilt:
                # a one-time centre post pops up and bounces the ball back into play
                self.post_used = True
                self.x, self.y = self.layout.center
                self.vx, self.vy = 0, -9
                self.still = 0
                self.still_origin = (self.x, self.y)
                self.signal("post")
            elif self.save_ticks:
                self.save_ticks = 0
                self.x, self.y = lay.launch
                self.vx, self.vy = 0, -30
                self.smooth_launch = True
                self.still = 0
                self.still_origin = lay.launch
                self.skill = False
                self.signal("save")
            else:
                self.drain()
        elif math.hypot(self.x - self.still_origin[0], self.y - self.still_origin[1]) < lay.ball:
            self.still += 1
            if self.still == 150 and lay.flipper_zone[0] < self.y < lay.flipper_zone[1]:
                self.vx += 1.2 * (1 if self.x < lay.center[0] else -1)     # a ball left on a lowered bat creeps toward the drain
            if self.still == self.rules.search_ticks and self.y < lay.flipper_zone[0]:
                # ball search: every coil fires at once, which jolts the ball loose
                self.vx += 2.5 * (1 if self.x < lay.center[0] else -1)
                self.vy -= 2
                self.signal("search")
            if self.still >= 720:
                self.x, self.y, self.vx, self.vy = *lay.center, 0, 4
                self.still = 0
                self.still_origin = (self.x, self.y)
                self.skill = False
                self.signal("recovery")
        else:
            self.still = 0
            self.still_origin = (self.x, self.y)

    def live_bonus(self):
        """The end-of-ball bonus as it stands now (the packed BONUS slot while a ball is in play)."""
        if self.tilt:
            return 0
        return (self.bumper_hits * self.rules.bumper_bonus + self.ramps * self.rules.ramp_bonus) * self.mult

    def holding(self):
        """The ball resting in a saucer or kicker hole as [x, y, radius, share of the wait left], or 0: the screen counts it down."""
        ticks = self.saucer_ticks or self.hole_ticks
        if not ticks:
            return 0
        x, y, radius = self.layout.saucer if self.saucer_ticks else self.layout.holes[self.hole_at][:3]
        return [x, y, radius, round(ticks / self.rules.saucer_ticks, 2)]

    def public(self):
        """Packed renderer state shared by full views and 30 Hz snapshots."""
        return [*[round(v, 3) for v in (self.x, self.y, self.vx, self.vy, self.height, *self.angles[:2])],
                self.score, self.balls, self.bank, self.nudges, int(self.tilt), int(self.staged),
                self.charge, self.event_id, self.event, round(self.spin % 1, 3),
                math.ceil(self.save_ticks / 240), math.ceil(self.jackpot_ticks / 240),
                self.mult, self.bonus if self.staged else self.live_bonus(), self.lane_bits, int(self.kickback),
                self.combo if self.combo_ticks else 0, self.lit, self.locked,
                [[round(o["x"], 3), round(o["y"], 3), round(o["vx"], 2), round(o["vy"], 2), round(o["height"], 2)]
                 for o in self.others], self.last_points, int(self.hold), math.ceil(self.hurry_ticks / 240),
                {"jackpot": self.jackpots, "multiball": self.multiballs, "hurry": self.hurry_wins,
                 "mystery": self.mysteries, "extra": self.extras, "combo": self.best_combo,
                 "wizard": self.wizards, "targets": len(self.layout.targets), "ramp": int(bool(self.layout.ramp)), "kicker": int(bool(self.layout.outlane)), "skill_lane": self.skill_lane, "missions": self.missions_done,
                 "orbit": int(bool(self.layout.orbit) and not self.orbit_cool and not self.tilt),
                 "special": int(self.special_lit() and not self.special_used), "special_used": int(self.special_used),
                 "right_kickback": int(self.right_kickback),
                 "post": self.post_glow, "streak": self.bumper_streak if self.streak_ticks else 0, "hold": int(self.saucer_ticks > 0 or self.hole_ticks > 0), "held": self.holding(),
                 "movers": [[round(v, 2) for v in self.mover_at(i)] for i in range(len(self.layout.movers))],
                 "flips2": [round(a, 3) for a in self.angles[2:]],
                 "bash": self.bash_charge[:] if self.layout.bashes else [],
                 "clack": [round(self.clack_pos[0], 2), round(self.clack_pos[1], 2)] if self.clack_pos else 0,
                 "under": round(max(0.01, 1 - self.subway_ticks / self.rules.subway_ticks), 2) if self.subway_ticks and self.rules.subway_ticks else 0,
                 "orbit_t": round(self.orbit_ticks / self.rules.orbit_ticks, 2) if self.orbit_ticks and self.rules.orbit_ticks else 0,
                 "magnet": 2 if self.magnet_ticks else 1 if self.magnet_armed() and not self.magnet_cool else 0,
                 "mission": ([self.rules.missions[self.mission][0], self.mission_progress, self.rules.missions[self.mission][2],
                              math.ceil(self.mission_ticks / 240), self.rules.missions[self.mission][1]] if self.mission >= 0 else None), "mode": self.mode, "clock": math.ceil(self.clock / 240)}]
