"""Sea Battle: the classic pencil-and-paper fleet hunt. Both players hide a fleet,
then take turns firing at grid squares. Variants: hit = fire again, or Salvo (one
shot per ship still afloat). Ship powers (on by default): every ship has one power,
once a game, lost if the ship is sunk first. With powers off, the older options are
there instead: one sonar scan each, a torpedo, and a scan for every ship sunk.

Every shot, scan and flight is a numbered volley (self.volleys): the browser plays
each one once, in order, on the sea it belongs to."""
import itertools
import random
import time

from .base import Game, GameError

N = 10
FLEET = [("Carrier", 5), ("Battleship", 4), ("Cruiser", 3), ("Submarine", 3), ("Destroyer", 2)]
ROWS = "ABCDEFGHIJKL"
FLEET_BIG = FLEET + [("Frigate", 3)]  # the 12×12 board gets a sixth ship
POWERS = {"Carrier": "scout", "Battleship": "broadside", "Cruiser": "rapid", "Submarine": "torpedo",
          "Destroyer": "sonar", "Frigate": "sonar"}
RAPID_SHOTS = 2
# Seconds each volley takes to play out on screen (static/games/seabattle.js has the same numbers): log lines and
# callouts wait for the landing, and so does the next bot shot.
PLAY = {"shot": 0.8, "broadside": 1.1, "torpedo": 1.2, "sonar": 1.0, "scout": 1.5, "rapid": 0.5}
LAUNCH = 0.8                       # the launch, shown before the first missile of a turn comes in
MISSILES = ("shot", "broadside")
VOLLEYS_SENT = 8


def cell_name(r, c):
    return f"{ROWS[r]}{c + 1}"


def ship_cells(r, c, length, horizontal):
    return [(r, c + i) if horizontal else (r + i, c) for i in range(length)]


def random_fleet(rng, n=N, fleet_spec=FLEET):
    while True:
        taken, fleet = set(), []
        for name, length in fleet_spec:
            for _ in range(200):
                h = rng.random() < 0.5
                r = rng.randrange(n if h else n - length + 1)
                c = rng.randrange(n - length + 1 if h else n)
                cells = ship_cells(r, c, length, h)
                if not taken & set(cells):
                    taken |= set(cells)
                    fleet.append([r, c, length, h])
                    break
            else:
                break
        if len(fleet) == len(fleet_spec):
            return fleet


class SeaBattle(Game):
    id = "seabattle"
    category = "classic"
    howto = [
        'Your ships start in a random layout: drag one to move it, tap it twice to turn it, then tap Ready.',
        'Take turns firing at the enemy sea: a ring is a miss, a flame a hit, a cross a sunk ship.',
        'Depending on the rule, a hit fires again or you fire one shot per ship afloat.',
        'Every ship has one power, once a game: ✈️ Carrier counts a row or column, 💣 Battleship hits a 2×2, '
        '⚡ Cruiser fires two extra shots, 💥 Submarine hits a line of 3, 📡 Destroyer scans a 3×3.',
        'A sunk ship takes its unused power down with it. The opening turn is a short one: no powers, half a salvo.',
        'Sink every ship to win.',
    ]
    name = "Sea Battle"
    icon = "🚢"
    blurb = "Hide your fleet, then hunt theirs square by square. Sink every ship to win."
    badges = {**Game.badges, "admiral": ("⚓", "Admiral", "Win without losing a ship"),
              "eagle": ("🦅", "Eagle eye", "Sink the whole fleet with at most two shots per ship square")}
    settings_schema = {
        "shots": ("Firing rule", [("classic", "1 shot per turn"), ("chain", "Hit = fire again"),
                                  ("salvo", "Salvo: 1 shot per ship afloat")], "chain"),
        "powers": ("Ship powers", [(True, "⚓ On: one power per ship"), (False, "Off")], True),
        "sonar": ("Sonar", [(True, "📡 One scan each"), (False, "Off")], True),
        "size": ("Sea", [(10, "10×10, 5 ships"), (12, "12×12, 6 ships")], 10),
        "torpedo": ("Torpedo", [(False, "Off"), (True, "💥 One each: a line of 3")], False),
        "bounty": ("📡 Bounty", [(False, "Off"), (True, "On: sinking a ship earns a sonar scan")], False),
    }
    # the older extras belong to the game without powers
    settings_when = {k: {"powers": [False]} for k in ("sonar", "torpedo", "bounty")}
    n = N  # games saved before the 12×12 sea
    powers = False  # games saved before ship powers, the volley list and its clock
    volleys = ()
    volley_no = 0
    lands = 0.0
    opening = False   # the first turn of a game with ship powers is a short one: see begin()

    def fleet_spec(self):
        return FLEET_BIG if self.n == 12 else FLEET

    def start(self, seated, rng):
        self.rng = rng
        self.n = self.s.get("size", N)
        self.seats = [p.id for p in seated]
        self.stage = "placing"
        self.shots_left = 0
        self.powers = bool(self.s.get("powers"))
        self.volleys, self.volley_no, self.lands = [], 0, 0.0
        for p in seated:
            p.g.ships = None   # [{name, cells, hits}]
            p.g.shots = {}     # (r, c) -> "miss" | "hit" | "sunk"  (my shots at the enemy)
            p.g.sonar = 1 if self.s["sonar"] and not self.powers else 0
            p.g.torpedo = 1 if self.s.get("torpedo") and not self.powers else 0
            p.g.scans = []     # [r, c, count]
            p.g.scouts = []    # ["h" | "v", row or column, count]
            p.g.used = []      # ships whose power is spent
            p.g.best = 0       # longest run of hits
        t = self.s["timer"]
        self.room.deadline = time.time() + max(60, 2 * t) if t else None
        self.room.add_log("🚢 Set out your fleet, then tap Ready.", "big")

    def opponent(self, p):
        return self.room.players.get(self.seats[1 - self.seats.index(p.id)])

    def set_fleet(self, p, layout):
        if not isinstance(layout, list) or len(layout) != len(self.fleet_spec()):
            raise GameError("Place all your ships.")
        taken, ships = set(), []
        for (name, length), item in zip(self.fleet_spec(), layout):
            if not (isinstance(item, list) and len(item) == 4 and item[2] == length):
                raise GameError(f"Bad position for the {name}.")
            r, c, _, h = item
            if not (isinstance(r, int) and isinstance(c, int)):
                raise GameError(f"Bad position for the {name}.")
            cells = ship_cells(r, c, length, bool(h))
            if any(not (0 <= y < self.n and 0 <= x < self.n) for y, x in cells):
                raise GameError(f"The {name} doesn't fit there.")
            if taken & set(cells):
                raise GameError(f"The {name} overlaps another ship.")
            taken |= set(cells)
            ships.append({"name": name, "cells": cells, "hits": set()})
        p.g.ships = ships

    # -- ship powers

    @staticmethod
    def afloat(ship):
        return len(ship["hits"]) < len(ship["cells"])

    def power_state(self, p, ship):
        if ship["name"] in getattr(p.g, "used", []):
            return "used"
        return "ready" if self.afloat(ship) else "lost"

    def power_ships(self, p, key):
        """Ships of p's that can still use the power `key`, the most damaged first."""
        if not self.powers:
            return []
        ready = [s for s in p.g.ships or [] if POWERS.get(s["name"]) == key and self.power_state(p, s) == "ready"]
        return sorted(ready, key=lambda s: -len(s["hits"]) / len(s["cells"]))

    def spend(self, p, key):
        """Use up a power (or one of the older sonar and torpedo extras)."""
        if self.opening:
            raise GameError("No powers on the opening turn.")
        if not self.has(p, key):
            raise GameError(f"No {'rapid fire' if key == 'rapid' else key} left.")
        if self.powers:
            p.g.used.append(self.power_ships(p, key)[0]["name"])
        else:
            setattr(p.g, key, getattr(p.g, key) - 1)

    def has(self, p, key):
        if self.powers:
            return not self.opening and bool(self.power_ships(p, key))
        return bool(key in ("sonar", "torpedo") and getattr(p.g, key, 0))

    # -- volleys

    def volley(self, p, kind, **extra):
        """Note a volley for the browsers to play; it lands after the ones still playing."""
        now = time.time()
        turn = itertools.takewhile(lambda v: v["by"] == p.id, reversed(self.volleys))
        launch = kind in MISSILES and not any(v["kind"] in MISSILES for v in turn)
        secs = PLAY[kind] + LAUNCH * launch
        self.lands = max(now, self.lands) + secs
        self.volley_no += 1
        v = {"n": self.volley_no, "by": p.id, "kind": kind, "secs": secs, "launch": launch, "cells": [], **extra}
        self.volleys = [*self.volleys, v][-VOLLEYS_SENT:]
        return v

    # -- actions

    def act(self, p, a):
        t = a.get("type")
        if p.id not in self.seats:
            raise GameError("You're not playing.")
        if t == "place":
            if self.stage != "placing":
                raise GameError("The battle has already started.")
            self.set_fleet(p, a.get("ships"))
            self.room.add_log(f"⚓ {p.name} is ready.")
            return self.maybe_begin()
        if self.stage != "firing":
            raise GameError("Still placing fleets.")
        self.require_turn(p)
        if t == "rapid":
            return self.rapid(p)
        r, c = a.get("r"), a.get("c")
        if not (type(r) is int and type(c) is int and 0 <= r < self.n and 0 <= c < self.n):
            raise GameError("Pick a square.")
        if t == "fire":
            if (r, c) in p.g.shots:
                raise GameError("You already fired there.")
            return self.fire(p, r, c)
        if t == "sonar":
            return self.scan(p, r, c)
        if t == "scout":
            return self.scout(p, "v" if a.get("dir") == "v" else "h", r, c)
        if t in ("torpedo", "broadside"):
            block = self.block(r, c, a.get("dir")) if t == "torpedo" else self.square(r, c)
            fresh = [x for x in block if x not in p.g.shots]
            if not fresh and self.has(p, t):
                raise GameError(f"Aim the {t} at squares you haven't fired at.")
            return self.barrage(p, t, fresh)
        raise GameError("Unknown action.")

    def block(self, r, c, direction):
        """The torpedo's three squares, centred on (r, c)."""
        across = direction != "v"
        line = [(r + (0 if across else k), c + (k if across else 0)) for k in (-1, 0, 1)]
        return [(y, x) for y, x in line if 0 <= y < self.n and 0 <= x < self.n]

    def square(self, r, c):
        """The broadside's 2×2, with (r, c) its top-left square (moved in from the far edges)."""
        r, c = min(r, self.n - 2), min(c, self.n - 2)
        return [(r, c), (r, c + 1), (r + 1, c), (r + 1, c + 1)]

    def maybe_begin(self):
        players = [self.room.players[i] for i in self.seats if i in self.room.players]
        if all(p.g.ships for p in players):
            self.stage = "firing"
            first = self.rng.choice(players)
            self.room.add_log(f"🔥 All fleets are hidden. {first.name} fires first!", "big")
            self.opening = self.powers   # measured with bots: without it, powers widen the first turn's advantage
            self.begin(first)

    def begin(self, p):
        room = self.room
        room.begin_turn(p.id)
        self.shots_left = self.shot_count(p)
        if self.opening:
            self.shots_left = (self.shots_left + 1) // 2
        wait = self.lands - time.time()   # the last volley is still in the air
        if wait > 0:
            if room.deadline:
                room.deadline += wait
            if p.bot:
                room.bot_at = max(room.bot_at, self.lands + 0.5)

    def shot_count(self, p):
        if self.s["shots"] == "salvo":
            return sum(1 for s in p.g.ships if len(s["hits"]) < len(s["cells"]))
        return 1

    def fire(self, p, r, c):
        hit = self.strike(p, r, c, self.volley(p, "shot"))
        if hit is not None:
            self.after_shot(p, hit)

    def barrage(self, p, kind, cells):
        """💥 Torpedo or 💣 broadside: fire at several squares as one shot."""
        self.spend(p, kind)
        self.room.add_log(f"💥 {p.name} launches a torpedo!" if kind == "torpedo" else f"💣 {p.name} fires a broadside!", "power")
        v = self.volley(p, kind)
        hit = False
        for r, c in cells:
            got = self.strike(p, r, c, v)
            if got is None:  # that sank the last ship
                return
            hit = hit or got
        self.after_shot(p, hit)

    def rapid(self, p):
        """⚡ Rapid fire: two more shots this turn. It doesn't use one up itself."""
        self.spend(p, "rapid")
        self.volley(p, "rapid")
        self.shots_left += RAPID_SHOTS
        self.room.add_log(f"⚡ {p.name} opens rapid fire: {RAPID_SHOTS} extra shots!", "power")
        if p.bot:
            self.room.bot_at = self.lands + 0.3

    def strike(self, p, r, c, volley=None):
        """One shot of a volley at (r, c). True for a hit, False for a miss, None when it won the game."""
        volley = volley or self.volley(p, "shot")
        room, at = self.room, self.lands
        opp = self.opponent(p)
        ship = next((s for s in opp.g.ships if (r, c) in s["cells"]), None)
        if not ship:
            p.g.shots[(r, c)] = "miss"
            volley["cells"].append([r, c, "miss"])
            room.add_log(f"{p.name} fires at {cell_name(r, c)} — 💦 miss.", at=at)
            p.g.run = 0
            return False
        ship["hits"].add((r, c))
        p.g.run = getattr(p.g, "run", 0) + 1  # 🔥 hits in a row
        p.g.best = max(getattr(p.g, "best", 0), p.g.run)
        if p.g.run == 3:
            self.moment(f"🔥 {p.name}: three hits running!", "gold", "boom", at=at)
        if self.afloat(ship):
            p.g.shots[(r, c)] = "hit"
            volley["cells"].append([r, c, "hit"])
            room.add_log(f"{p.name} fires at {cell_name(r, c)} — 🔥 hit!", "question", at=at)
            return True
        for cell in ship["cells"]:
            p.g.shots[cell] = "sunk"
        volley["cells"].append([r, c, "sunk"])
        volley.setdefault("sunk", []).append(ship["name"])
        left = sum(1 for s in opp.g.ships if self.afloat(s))
        won = not left
        room.add_log(f"{p.name} fires at {cell_name(r, c)} — 💥 sank the {ship['name']}!", "big", at=None if won else at)
        if won:
            if all(self.afloat(s) for s in p.g.ships):
                self.award(p, "admiral")
            if len(p.g.shots) <= 2 * sum(len(s["cells"]) for s in opp.g.ships):
                self.award(p, "eagle")
            room.finish(p, f"🏆 {p.name} sank the whole fleet!")
            return None
        if self.powers and self.power_state(opp, ship) == "lost":
            room.add_log(f"⚓ {opp.name} loses the {ship['name']}'s power unused.", "power", at=at)
        if self.s.get("bounty") and not self.powers:
            p.g.sonar = getattr(p.g, "sonar", 0) + 1  # 📡 the bounty: a scan for the next hunt
            room.add_log(f"📡 {p.name} earns a sonar scan.", "power", at=at)
        if left == 1:
            self.moment(f"🚨 {opp.name} is down to one ship!", "bad", "alarm", at=at)
        return True

    def scan(self, p, r, c):
        self.spend(p, "sonar")
        self.volley(p, "sonar", r=r, c=c)
        count = self.ships_in(p, self.scan_area(r, c))
        p.g.scans.append([r, c, count])
        self.room.add_log(f"📡 {p.name} used sonar around {cell_name(r, c)}.", "power")
        self.room.add_log(f"📡 Sonar: {count} ship square{'s' * (count != 1)} in the 3×3 around {cell_name(r, c)}.",
                          "private", to=p.id, at=self.lands)
        self.after_shot(p, False)

    def scout(self, p, direction, r, c):
        """✈️ Scout plane: count the ship squares along a whole row or column."""
        self.spend(p, "scout")
        i = r if direction == "h" else c
        self.volley(p, "scout", dir=direction, i=i)
        count = self.ships_in(p, self.scout_area(direction, i))
        p.g.scouts.append([direction, i, count])
        where = f"row {ROWS[i]}" if direction == "h" else f"column {i + 1}"
        self.room.add_log(f"✈️ {p.name} sends a scout plane over {where}.", "power")
        self.room.add_log(f"✈️ Scout: {count} ship square{'s' * (count != 1)} in {where}.", "private", to=p.id, at=self.lands)
        self.after_shot(p, False)

    def scan_area(self, r, c):
        return {(y, x) for y in range(r - 1, r + 2) for x in range(c - 1, c + 2) if 0 <= y < self.n and 0 <= x < self.n}

    def scout_area(self, direction, i):
        return {(i, k) if direction == "h" else (k, i) for k in range(self.n)}

    def ships_in(self, p, area):
        """How many squares of the area hold a ship of p's rival, afloat or not."""
        return sum(1 for s in self.opponent(p).g.ships for cell in s["cells"] if cell in area)

    def after_shot(self, p, hit):
        if not (self.s["shots"] == "chain" and hit):   # with Hit = fire again, a hit costs no shot
            self.shots_left -= 1
        if self.shots_left > 0:
            if p.bot:
                self.room.bot_at = max(time.time(), self.lands) + 0.5
            return
        self.opening = False
        self.begin(self.opponent(p))

    def on_timeout(self):
        room = self.room
        if self.stage == "placing":
            for i in self.seats:
                p = room.players.get(i)
                if p and not p.g.ships:
                    self.set_fleet(p, random_fleet(self.rng, self.n, self.fleet_spec()))
                    room.add_log(f"⏰ {p.name}'s fleet was placed automatically.", "power")
            return self.maybe_begin()
        p = room.players[room.turn]
        room.add_log(f"⏰ {p.name} ran out of time.", "power")
        self.shots_left = 0
        self.opening = False
        self.begin(self.opponent(p))

    # -- view

    def meta(self, p):
        ships = getattr(p.g, "ships", None)
        if self.stage == "placing":
            return "⚓ ready" if ships else "placing…" if p.id in self.seats else ""
        if not ships:
            return ""
        return f"🚢 {sum(1 for s in ships if len(s['hits']) < len(s['cells']))} afloat"

    def view(self, p):
        room = self.room
        me = room.players.get(p.id if p.id in self.seats else self.seats[0])
        opp = self.opponent(me) if me else None
        see_all = p.spectator or p.eliminated or room.phase == "over"

        def fleet(owner, reveal):
            out = []
            for s in owner.g.ships or []:
                sunk = len(s["hits"]) == len(s["cells"])
                out.append({"name": s["name"], "size": len(s["cells"]), "sunk": sunk,
                            "cells": [list(x) for x in s["cells"]] if reveal or sunk else None})
            return out

        def powers(owner):  # both fleets' powers are in the open: each use is announced, and so is every sinking
            return [{"ship": s["name"], "key": POWERS[s["name"]], "state": self.power_state(owner, s)}
                    for s in (owner.g.ships or [] if owner and self.powers else []) if s["name"] in POWERS]

        shots = lambda owner: [[r, c, v] for (r, c), v in owner.g.shots.items()] if owner else []
        over = room.phase == "over"
        own = me and (me.id == p.id or see_all)
        seated = [room.players.get(i) for i in self.seats]
        return {"sea": {
            "stage": self.stage, "n": self.n, "fleetSpec": self.fleet_spec(), "seats": self.seats,
            "mine": fleet(me, True) if me else [], "enemy": fleet(opp, see_all) if opp else [],
            "myShots": shots(me), "theirShots": shots(opp), "ready": {i: bool(room.players[i].g.ships)
                                                                     for i in self.seats if i in room.players},
            "shotsLeft": self.shots_left if room.turn == p.id else 0,
            "powers": self.powers, "opening": self.opening, "minePowers": powers(me), "enemyPowers": powers(opp),
            "sonar": getattr(me.g, "sonar", 0) if me and me.id == p.id else 0,
            "torpedo": getattr(me.g, "torpedo", 0) if me and me.id == p.id else 0,
            "scans": me.g.scans if own else [],
            "scouts": getattr(me.g, "scouts", []) if own else [],
            "postScans": [o.g.scans if o else [] for o in seated] if over else None,
            "postScouts": [getattr(o.g, "scouts", []) if o else [] for o in seated] if over else None,
            "best": [getattr(o.g, "best", 0) if o else 0 for o in seated] if over else None,
            "volleys": list(self.volleys), "player": me.id if me else None,
        }}

    # -- bot

    def unplaced_bots(self):
        return [p for p in self.room.contenders() if p.bot and not p.g.ships]

    def bot_ready(self):
        if self.stage == "placing":  # bots and autopilot stand-ins hide their fleets too
            return bool(self.unplaced_bots())
        return super().bot_ready()

    def bot_tick(self):
        if self.stage != "placing":
            return super().bot_tick()
        for p in self.unplaced_bots():
            self.set_fleet(p, random_fleet(self.rng, self.n, self.fleet_spec()))
            self.room.add_log(f"⚓ {p.name} is ready.")
        self.maybe_begin()

    def findings(self, p):
        """What the bot's own sonar scans and scout flights say: (area, ship squares in it not yet hit, squares still
        open) for each."""
        areas = [(self.scan_area(r, c), n) for r, c, n in getattr(p.g, "scans", [])]
        areas += [(self.scout_area(d, i), n) for d, i, n in getattr(p.g, "scouts", [])]
        out = []
        for area, count in areas:
            known = sum(1 for x in area if p.g.shots.get(x) in ("hit", "sunk"))
            out.append((area, count - known, {x for x in area if x not in p.g.shots}))
        return out

    def scan_info(self, p):
        """Squares the findings cleared, and squares of an area that still hides a good share of ship (#660)."""
        clear, hot = set(), set()
        for area, left, fresh in self.findings(p):
            if left <= 0 and (self.powers or not any(p.g.shots.get(x) in ("hit", "sunk") for x in area)):
                clear |= fresh
            elif left > 0 and (len(area) <= 9 or left >= 0.35 * len(fresh)):   # a thin row is no better than anywhere
                hot |= fresh
        return clear, hot - clear

    def bot_use_power(self, p, hits, open_cells):
        """Ship powers. Hard and normal bots use them early, since a sunk ship takes its power along: rapid fire once
        a ship is found, a torpedo down a line of hits, and scans and wide shots while hunting. An easy bot
        uses one now and then. True when the bot has made its move."""
        lvl = p.bot
        if lvl == "easy" and random.random() < 0.75:
            return False
        if hits and self.has(p, "rapid"):
            self.rapid(p)
            return True
        if hits and self.has(p, "torpedo"):
            shot = self.torpedo_line(p, hits)
            if shot:
                self.barrage(p, "torpedo", shot)
                return True
        if hits:
            return False
        clear, hot = self.scan_info(p)
        if not hot and self.has(p, "scout"):
            d, i = max(((d, i) for d in "hv" for i in range(1, self.n - 1)),
                       key=lambda x: (len(self.scout_area(*x) & set(open_cells)), random.random()))
            self.scout(p, d, i, i)
            return True
        if not hot and self.has(p, "sonar"):
            spot = self.sonar_spot(p, clear)
            if spot:
                self.scan(p, *spot)
                return True
        for key, cells in (("broadside", lambda r, c: self.square(r, c)),
                           ("torpedo", lambda r, c: self.block(r, c, random.choice("hv")))):
            # a torpedo waits for a line of hits, unless its submarine may not live to see one
            hurt = key == "torpedo" and any(s["hits"] for s in self.power_ships(p, key))
            if not self.has(p, key) or (key == "torpedo" and not hurt):
                continue
            want = hot or set(open_cells)
            aim = max(((r, c) for r in range(self.n) for c in range(self.n)),
                      key=lambda x: (len(set(cells(*x)) & want - set(p.g.shots)), random.random()))
            fresh = [x for x in cells(*aim) if x not in p.g.shots]
            if len(fresh) >= 2:
                self.barrage(p, key, fresh)
                return True
        return False

    def torpedo_line(self, p, hits):
        """Two hits in a row: the open squares running on past either end of them, or None."""
        hs = set(hits)
        for r, c in hits:
            for dr, dc in ((0, 1), (1, 0)):
                if (r + dr, c + dc) not in hs:
                    continue
                for (y, x), u in (((r - dr, c - dc), -1), ((r + 2 * dr, c + 2 * dc), 1)):
                    line = [(y + k * u * dr, x + k * u * dc) for k in (0, 1, 2)]
                    fresh = [q for q in line if 0 <= q[0] < self.n and 0 <= q[1] < self.n and q not in p.g.shots]
                    if len(fresh) >= 2 and (y, x) in fresh:
                        return fresh
        return None

    def sonar_spot(self, p, clear):
        """The 3×3 with the most unexplored squares, away from what is already cleared; None if there's little left."""
        best, best_n = None, -1
        for r in range(1, self.n - 1):
            for c in range(1, self.n - 1):
                k = sum(1 for x in self.scan_area(r, c) if x not in p.g.shots and x not in clear)
                if k > best_n or (k == best_n and random.random() < 0.3):
                    best, best_n = (r, c), k
        return best if best_n >= 6 else None

    def bot_power(self, p, hits, open_cells):
        """Without ship powers: sonar while hunting with nothing to chase; a torpedo down a line of hits. Returns
        True when the turn's shot was used (#660)."""
        lvl = p.bot
        if hits and self.has(p, "torpedo") and (lvl != "easy" or random.random() < 0.4):
            line = self.torpedo_line(p, hits)
            if line:
                self.barrage(p, "torpedo", line)
                return True
        if not hits and self.has(p, "sonar") and (lvl != "easy" or random.random() < 0.3):
            clear, hot = self.scan_info(p)
            if not hot and len(open_cells) > 9:
                spot = self.sonar_spot(p, clear)
                if spot:
                    self.scan(p, *spot)
                    return True
        return False

    def bot_turn(self, p):
        opp = self.opponent(p)
        shots = p.g.shots
        clear, hot = self.scan_info(p)
        open_cells = [(r, c) for r in range(self.n) for c in range(self.n) if (r, c) not in shots and (r, c) not in clear] \
            or [(r, c) for r in range(self.n) for c in range(self.n) if (r, c) not in shots]
        hits = [cell for cell, v in shots.items() if v == "hit"]
        if (self.bot_use_power if self.powers else self.bot_power)(p, hits, open_cells):
            return
        if hot and not hits and p.bot != "easy":   # a scan found ships: search there first
            open_cells = sorted(hot)
        if p.bot == "easy":
            target = self.adjacent_target(hits, shots) if hits and random.random() < 0.5 else None
            r, c = target or random.choice(open_cells)
        elif p.bot == "normal":
            target = self.adjacent_target(hits, shots)
            if not target:
                parity = [x for x in open_cells if (x[0] + x[1]) % 2 == 0] or open_cells
                target = random.choice(parity)
            r, c = target
        else:
            remaining = [len(s["cells"]) for s in opp.g.ships if len(s["hits"]) < len(s["cells"])]
            found = self.findings(p) if self.powers else ()
            r, c = self.density_target(shots, hits, remaining, open_cells, clear, hot if not hits else None, found)
        self.fire(p, r, c)

    def adjacent_target(self, hits, shots):
        if not hits:
            return None
        hs = set(hits)
        lines = []
        for r, c in hits:  # extend a line of two or more hits first
            for dr, dc in ((0, 1), (1, 0)):
                if (r + dr, c + dc) in hs:
                    lines += [(r - dr, c - dc), (r + 2 * dr, c + 2 * dc)]
        near = [(r + dr, c + dc) for r, c in hits for dr, dc in ((0, 1), (1, 0), (0, -1), (-1, 0))]
        for options in (lines, near):
            ok = [x for x in options if 0 <= x[0] < self.n and 0 <= x[1] < self.n and x not in shots]
            if ok:
                return random.choice(ok)
        return None

    def density_target(self, shots, hits, remaining, open_cells, clear=(), only=None, found=()):
        hs = set(hits)
        blocked = {cell for cell, v in shots.items() if v in ("miss", "sunk")} | set(clear)
        score = {}
        for length in remaining:
            for r in range(self.n):
                for c in range(self.n):
                    for h in (True, False):
                        cells = ship_cells(r, c, length, h)
                        if any(not (0 <= y < self.n and 0 <= x < self.n) or (y, x) in blocked for y, x in cells):
                            continue
                        through = sum(1 for x in cells if x in hs)
                        if hs and not through:
                            weight = 1
                        else:
                            weight = 1 + 30 * through
                        for x in cells:
                            if x not in shots:
                                score[x] = score.get(x, 0) + weight
        for _, left, fresh in found:   # a row the scout counted full (or thin) is worth more (or less) of a look
            if fresh and left > 0:
                usual = sum(remaining) / max(1, len(open_cells))
                odds = min(4.0, max(0.25, left / len(fresh) / usual))
                score = {x: v * odds if x in fresh else v for x, v in score.items()}
        if only:
            score = {x: v for x, v in score.items() if x in only} or score
        if not score:
            return random.choice(open_cells)
        top = max(score.values())
        return random.choice([x for x, v in score.items() if v == top])
