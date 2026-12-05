"""Time-Loop Couriers: build a shared bridge and replay construction in later loops."""
import math
import time

from .base import Game, GameError

STEP = 1 / 30
LOOP_TICKS = 30 * 30
BRIDGE_SIZE = 3
DASH_TICKS = 18
DASH_COOLDOWN = 120


class Couriers(Game):
    id = "couriers"
    name = "Time-Loop Couriers"
    icon = "📦"
    category = "action"
    family = None
    blurb = "Build a bridge, race deliveries, and get help from your past selves."
    min_players, max_players, solo_bots = 2, 6, 3
    replayable = False
    howto = [
        "Pick up a yellow block at your colored station. Bring it to the edge and press Build (or Space) to add it to the shared bridge for 1 point.",
        "Three blocks complete the bridge. Pick up a parcel at your station and deliver it to the gold postbox for 1 point.",
        "The course resets each loop. Your echoes replay your earlier movements and block placements, rebuilding the bridge for everyone.",
        "Deliveries made over a bridge containing a block placed by your own echo earn 2 points. Most points after three loops wins.",
        "Drag to move, or use WASD / arrow keys. Press Dash (or Shift) while moving for a short speed boost; it recharges in 4 seconds.",
    ]

    def start(self, seated, rng):
        self.seats = [p.id for p in seated]
        self.players = []
        for i in range(len(seated)):
            y = (i - (len(seated) - 1) / 2) * 1.1
            self.players.append(dict(x=-6.1, y=y, home=y, sx=0., sy=0., input_at=0., carrying=False, score=0, dash_until=0, dash_ready=0))
        self.loop = 1
        self.tick = 0
        self.paths = []
        self.placements = []
        self.recording = [[] for _ in seated]
        self.builds = []
        self.bridge = []
        self.last = time.time()
        self.acc = 0.
        self.frames = 0
        self.done = False
        self.room.turn = self.room.deadline = None
        self.room.add_log("📦 Build the bridge, deliver parcels, and race your echoes!", "big")
        self.mark_round()

    def seat(self, p):
        return self.seats.index(p.id) if p.id in self.seats else None

    def active(self, i):
        p = self.room.players.get(self.seats[i])
        return bool(p and not p.eliminated)

    def on_input(self, p, a):
        i = self.seat(p)
        if i is None or not self.active(i):
            raise GameError("You're watching this game.")
        if a.get('dash') is True:
            self.dash(i)
            return
        if a.get('build') is True:
            self.build(i)
            return
        x, y = a.get("sx"), a.get("sy")
        if not all(isinstance(v, (float, int)) and not isinstance(v, bool) and math.isfinite(v) for v in (x, y)):
            raise GameError("Bad stick.")
        m = max(1., math.hypot(x, y))
        self.players[i].update(sx=x / m, sy=y / m, input_at=time.time())

    def build(self, i):
        p = self.players[i]
        if p['carrying'] and len(self.bridge) < BRIDGE_SIZE and -2.9 < p['x'] < -1.45 and abs(p['y']) < 1.0:
            self.bridge.append((i, False))
            self.builds.append((self.tick, i))
            p['carrying'] = False
            p['score'] += 1
            return True
        return False

    def dash(self, i, direction=None):
        p = self.players[i]
        if direction is None and time.time() - p['input_at'] > .6:
            return False
        sx, sy = direction if direction is not None else (p['sx'], p['sy'])
        if self.tick >= p.get('dash_ready', 0) and math.hypot(sx, sy) > .1:
            p['dash_until'] = self.tick + DASH_TICKS
            p['dash_ready'] = self.tick + DASH_COOLDOWN
            return True
        return False

    def echo_positions(self):
        return [(i, *path[min(self.tick, len(path) - 1)])
                for loop in self.paths for i, path in enumerate(loop) if path]

    def bot_input(self, p):
        complete = len(self.bridge) >= BRIDGE_SIZE
        if p['carrying']:
            tx, ty = (6.1, 0.) if complete else (-2.05, 0.)
        else:
            tx, ty = -6.1, p['home']
        if complete and ((p['x'] < -1.5 and tx > 0) or (p['x'] > 1.5 and tx < 0)):
            if abs(p['y']) > .45:
                tx, ty = (-2.1 if p['x'] < 0 else 2.1), 0.
            else:
                ty = 0.
        dx, dy = tx - p['x'], ty - p['y']
        m = max(.01, math.hypot(dx, dy))
        return dx / m, dy / m

    def step(self):
        # Each echo replays its placement once, at the same tick as the earlier loop.
        for loop in self.placements:
            for tick, owner in loop:
                if tick == self.tick and len(self.bridge) < BRIDGE_SIZE:
                    self.bridge.append((owner, True))
        for i, p in enumerate(self.players):
            if not self.active(i):
                self.recording[i].append((p['x'], p['y']))
                continue
            player = self.room.players[self.seats[i]]
            sx, sy = self.bot_input(p) if player.bot else (p['sx'], p['sy'])
            if not player.bot and time.time() - p['input_at'] > .6:
                sx = sy = 0.
            if player.bot and abs(p['x']) > 2.6:
                self.dash(i, (sx, sy))
            speed = 6.8 if self.tick < p.get('dash_until', 0) else 3.8
            x = max(-7.5, min(7.5, p['x'] + sx * speed * STEP))
            y = max(-4.5, min(4.5, p['y'] + sy * speed * STEP))
            # The gap can only be crossed along a completed bridge.
            if len(self.bridge) < BRIDGE_SIZE or abs(y) > .85:
                if p['x'] <= -1.8 and x > -1.8:
                    x = -1.8
                elif p['x'] >= 1.8 and x < 1.8:
                    x = 1.8
                elif -1.8 < p['x'] < 1.8:
                    y = max(-.85, min(.85, y))
            p['x'], p['y'] = x, y
            if not p['carrying'] and math.hypot(x + 6.1, y - p['home']) < .8:
                p['carrying'] = True
            elif p['carrying'] and len(self.bridge) >= BRIDGE_SIZE and math.hypot(x - 6.1, y) < .9:
                p['carrying'] = False
                p['score'] += 2 if any(owner == i and echo for owner, echo in self.bridge) else 1
            if player.bot:
                self.build(i)
            self.recording[i].append((round(p['x'], 3), round(p['y'], 3)))
        self.tick += 1

    def frame(self, now):
        if self.done or self.room.phase != 'playing':
            return False
        self.acc += max(0., min(.1, now - self.last))
        self.last = now
        changed = False
        while self.acc >= STEP:
            self.acc -= STEP
            self.step()
            if self.tick >= LOOP_TICKS:
                self.paths.append(self.recording)
                self.placements.append(self.builds)
                if self.loop == 3:
                    self.end()
                    return True
                self.loop += 1
                self.tick = 0
                self.recording = [[] for _ in self.seats]
                self.builds = []
                self.bridge = []
                for p in self.players:
                    p.update(x=-6.1, y=p['home'], sx=0., sy=0., carrying=False, input_at=0., dash_until=0, dash_ready=0)
                self.mark_round()
                self.room.add_log(f"⏱️ Loop {self.loop}: echoes rebuild their earlier blocks!", "info")
                changed = True
        self.frames += 1
        if self.frames % 2 == 0:
            self.room.push_fast(self.state())
        return changed

    def end(self):
        self.done = True
        eligible = [i for i in range(len(self.seats)) if self.active(i)]
        if not eligible:
            return self.room.finish(None, "Everyone left.")
        best = max(self.players[i]['score'] for i in eligible)
        winners = [i for i in eligible if self.players[i]['score'] == best]
        if len(winners) > 1:
            return self.room.finish(None, f"🤝 A tie with {best} points!", draw=True)
        p = self.room.players[self.seats[winners[0]]]
        return self.room.finish(p, f"📦 {p.name} wins with {best} points!")

    def state(self):
        return dict(loop=self.loop, left=round((LOOP_TICKS - self.tick) * STEP, 1),
                    players=[[round(p['x'], 2), round(p['y'], 2), p['carrying'], p['score'], p['home'], self.active(i), any(owner == i and echo for owner, echo in self.bridge), round(max(0, p.get('dash_ready', 0) - self.tick) * STEP, 1), self.tick < p.get('dash_until', 0)] for i, p in enumerate(self.players)],
                    echoes=[[i, round(x, 2), round(y, 2)] for i, x, y in self.echo_positions()],
                    bridge=[[owner, echo] for owner, echo in self.bridge])

    def view(self, p):
        return {'couriers': {**self.state(), 'seats': self.seats, 'me': self.seat(p)}}

    def final_scores(self):
        return {pid: self.players[i]['score'] for i, pid in enumerate(self.seats)} if hasattr(self, 'players') else {}

    def meta(self, p):
        i = self.seat(p)
        return f"📦 {self.players[i]['score']}" if i is not None else ''

    def on_restore(self, shift):
        self.last += shift
        for p in self.players:
            p['sx'] = p['sy'] = p['input_at'] = 0.

    def bot_ready(self):
        return False

    def on_leave(self, p):
        p.eliminated = True
        left = self.room.contenders()
        if len(left) == 1 and self.room.phase == 'playing':
            self.room.finish(left[0], f"🏳️ Everyone else left — {left[0].name} wins!")
        elif not left and self.room.phase == 'playing':
            self.room.finish(None, "Everyone left.")
