"""Dice Brawl: an original last-one-standing combat dice game.

Five combat dice, up to three rolls a turn (tap dice to hold them). Faces: 💀 skull, ⚔️ sword ×2,
💥 smash, 🛡️ shield, ❤️ heart. Skulls lock where they land, and a third skull backfires: you lose 2
health and your turn. Stop when you like: swords hit 1 and smashes 2 on the rival you pick (three or
more 💥 hit everyone), shields guard you until your next turn, hearts heal. Last brawler standing wins.

With Fighters on, everyone first picks a fighter with a twist of their own, and sets of swords, shields and
hearts do something special. hand() holds all of those rules; static/games/brawl.js mirrors it."""
import time
from collections import Counter
from functools import lru_cache
from itertools import combinations_with_replacement, product
from math import factorial

from .base import Game, GameError

SKULL, SWORD, SWORD2, SMASH, SHIELD, HEART = 1, 2, 3, 4, 5, 6
FACES = {SKULL: "💀", SWORD: "⚔️", SWORD2: "⚔️", SMASH: "💥", SHIELD: "🛡️", HEART: "❤️"}
DICE, ROLLS = 5, 3
BACKFIRE = 2
GUARD_BREAK = 2
LAST_STAND = 3   # 🩸 at this health or less you get a fourth roll: a comeback chance
PARRY = 1        # 🛡️ a shield that soaks a whole hit bites back: the attacker loses this much health
PICK_SECS = 20   # to choose a fighter; then one is chosen for you
FLURRY, FORTRESS, WIND = 4, 3, 3   # swords, shields and hearts it takes for each special
WIND_OVER = 3    # ❤️ Second Wind heals this far past the starting health
FORT_PARRY = 2   # 🏯 what a parry costs the attacker while a Fortress stands
KEEP_GUARD = 2   # 🏰 the Guardian's unspent guard that lasts into their next turn
ALL = 99         # a pierce no guard survives
FIGHTERS = {
    "berserker": ("🪓", "Berserker", "Each locked 💀 adds 1 damage when you attack"),
    "guardian": ("🏰", "Guardian", f"Keep up to {KEEP_GUARD} unspent 🛡️ when your turn comes round"),
    "duelist": ("🗡️", "Duelist", "Hits on a single rival ignore 1 🛡️"),
    "druid": ("🌿", "Druid", "Hearts you don't need become 🛡️"),
    "gambler": ("🎰", "Gambler", "Once a game, reroll one locked 💀"),
}
SPECIALS = {"quake": "🌋 Quake", "flurry": "⚔️ Flurry", "fortress": "🏯 Fortress", "wind": "💗 Second Wind"}


KINDS = (SKULL, SWORD, SMASH, SHIELD, HEART)
KIND_P = (1 / 6, 2 / 6, 1 / 6, 1 / 6, 1 / 6)


def counts(dice):
    return tuple(sum(1 for d in dice if (SWORD if d == SWORD2 else d) == k) for k in KINDS)


@lru_cache(maxsize=None)
def outcomes(k):
    """[(counts, probability)] for k fresh dice."""
    out = []
    for combo in combinations_with_replacement(range(len(KINDS)), k):
        c = Counter(combo)
        ways = factorial(k)
        pr = 1.0
        for i, n in c.items():
            ways //= factorial(n)
            pr *= KIND_P[i] ** n
        out.append((tuple(c.get(i, 0) for i in range(len(KINDS))), ways * pr))
    return out


def holds(c):
    """Every way to keep some of a hand (skulls always stay), leaving at least one die to reroll."""
    out = []
    for h in product(*(range(n + 1) for n in c[1:])):
        if sum(h) < sum(c[1:]):
            out.append((c[0],) + h)
    return out


def tally(dice):
    dmg = sum(1 for d in dice if d in (SWORD, SWORD2)) + 2 * sum(1 for d in dice if d == SMASH)
    return {
        "dmg": dmg, "smash": sum(d == SMASH for d in dice), "shield": sum(d == SHIELD for d in dice),
        "heal": sum(d == HEART for d in dice), "skulls": sum(d == SKULL for d in dice),
    }


def hand(dice, fighter=None, specials=False):
    """tally() plus what the fighter and the specials make of it: dmg, guard and pierce (guard a single-target
    hit ignores), over (how far past full health hearts may go) and the names of the specials it makes."""
    t = tally(dice)
    swords = t["dmg"] - 2 * t["smash"]
    quake = t["smash"] >= 3
    t.update(guard=t["shield"], pierce=0, over=0, specials=["quake"] if quake else [])
    if fighter == "berserker" and t["dmg"]:
        t["dmg"] += t["skulls"]
    if fighter == "duelist" and not quake:
        t["pierce"] = 1
    if specials:
        if swords >= FLURRY:
            t["pierce"] = ALL
            t["specials"].append("flurry")
        if t["shield"] >= FORTRESS:
            t["guard"] += 1
            t["specials"].append("fortress")
        if t["heal"] >= WIND:
            t["over"] = WIND_OVER
            t["specials"].append("wind")
    return t


def healing(t, missing, fighter=None):
    """(health healed, spare hearts the Druid turns into guard)."""
    heal = min(t["heal"], max(0, missing + t["over"]))
    return heal, t["heal"] - heal if fighter == "druid" else 0


def outcome(dice, guards, target, missing, fighter=None, specials=False):
    """What fighting on these dice does: damage that sticks (on the target, or on every rival in a quake),
    guard raised and health healed; a third skull is a backfire instead."""
    t = hand(dice, fighter, specials)
    if t["skulls"] >= 3:
        return {"backfire": 1, "quake": 0, "dmg": 0, "guard": 0, "heal": 0}
    quake = t["smash"] >= 3
    hit = list(guards) if quake else [target] if t["dmg"] and target in guards else []
    heal, spare = healing(t, missing, fighter)
    return {"backfire": 0, "quake": int(quake), "dmg": sum(max(0, t["dmg"] - max(0, guards[q] - t["pierce"])) for q in hit),
            "guard": t["guard"] + spare, "heal": heal}


def preview(dice, hold, guards, target, missing, fighter=None, specials=False):
    """⚔️ Combat preview for the player on turn: `now` is fighting on these dice; `reroll` averages every
    way the unheld dice can land (skulls always stay), with the chance of a backfire and of a quake.
    `guards` is each live rival's shield, `missing` the health a heart could still restore. The browser
    mirrors this (static/games/brawl.js) so it can follow the dice you tap and the rival you pick."""
    now = outcome(dice, guards, target, missing, fighter, specials)
    free = [i for i, d in enumerate(dice) if d != SKULL and i not in hold]
    if not free:
        return {"now": now, "reroll": None}
    tot = dict.fromkeys(now, 0.0)
    rolls = list(product(range(1, 7), repeat=len(free)))
    for faces in rolls:
        d = list(dice)
        for i, f in zip(free, faces):
            d[i] = f
        for k, v in outcome(d, guards, target, missing, fighter, specials).items():
            tot[k] += v
    return {"now": now, "reroll": {k: v / len(rolls) for k, v in tot.items()}}


class Brawl(Game):
    id = "brawl"
    solo_bots = 2
    max_rolls = ROLLS   # a turn's rolls (a last stand adds one); a class default so older saves still load
    fighters = False    # the Fighters setting as this match started; matches saved before it had none
    stage = "play"      # "pick" while everyone chooses a fighter
    category = "dice"
    howto = [
        "Roll five combat dice up to three times; tap dice to hold them between rolls.",
        "💀 Skulls lock where they land. A third skull backfires: you lose 2 ❤️ and your turn.",
        "Stop whenever you like: ⚔️ hits 1 and 💥 hits 2 on the rival you pick. Three or more 💥 hit everyone!",
        "🛡️ guards 1 damage each until your next turn; ❤️ heals 1 each (up to your starting health).",
        "Before you bank a roll, the ⚔️ preview shows what fighting now does to your target, and what rerolling the dice you haven't held is likely to do — with the chance of a 💀 backfire and of a 🌋 quake.",
        "🩸 Down to 3 ❤️ or less? You get a fourth roll: a comeback chance. 🛡️ A shield that soaks a whole hit parries it: the attacker loses 1 ❤️.",
        "In Guard Break mode, spend two rolled shields to bypass up to two guard on a single-target hit.",
        "🥊 With Fighters on, everyone first picks one: " + "; ".join(f"{e} {n} ({d[0].lower() + d[1:]})" for e, n, d in FIGHTERS.values()) + ".",
        f"✨ Fighters also turns on specials. {FLURRY} ⚔️ is a Flurry that ignores 🛡️. {FORTRESS} 🛡️ is a Fortress: 1 more guard, and a parry costs the attacker {FORT_PARRY}. {WIND} ❤️ is a Second Wind: heal up to {WIND_OVER} past your starting health.",
        "Last brawler standing wins.",
    ]
    name = "Dice Brawl"
    icon = "⚔️"
    blurb = "Roll, hold and smash: swords, shields and hearts on five dice, and a third skull blows up in your face."
    min_players = 2
    max_players = 6
    badges = {**Game.badges, "quake": ("🌋", "Quake", "Hit everyone with three or more 💥")}
    settings_schema = {
        "mode": ("Mode", [("classic", "Classic"), ("guard_break", "Guard Break")], "classic"),
        "fighters": ("Fighters & specials", [(True, "🥊 On: pick a fighter"), (False, "Off: classic dice")], True),
        "hp": ("Health", [(12, "12 ❤️"), (8, "8 ❤️ (quick)"), (18, "18 ❤️ (long)")], 12),
    }

    def start(self, seated, rng):
        self.rng = rng
        self.seats = [p.id for p in seated]
        for p in seated:
            p.g.hp = self.s["hp"]
            p.g.guard = 0
            p.g.dealt = 0
            p.g.fighter = None
            p.g.fort = False
            p.g.gamble = 0
        self.fighters = bool(self.s.get("fighters"))
        self.last = None
        self.n = 0
        self.room.add_log(f"⚔️ Dice Brawl: {self.s['hp']} ❤️ each. Last one standing wins!", "big")
        if not self.fighters:
            return self.begin(rng.choice(seated).id)
        self.stage = "pick"
        self.dice, self.held, self.rolls = [], [False] * DICE, 0
        self.room.turn = None
        self.room.deadline = time.time() + PICK_SECS
        self.room.bot_at = time.time() + 1.0
        self.room.add_log("🥊 Pick your fighter!", "question")

    # -- picking a fighter: everyone at once

    def fighter(self, p):
        return getattr(p.g, "fighter", None) if self.fighters else None

    def hand(self, p, dice):
        return hand(dice, self.fighter(p), self.fighters)

    def unpicked(self):
        return [p for p in self.alive() if not self.fighter(p)]

    def pick(self, p, name):
        if not isinstance(name, str) or name not in FIGHTERS:
            raise GameError("Pick one of the fighters.")
        p.g.fighter = name
        self.check_picks()

    def check_picks(self):
        r = self.room
        if self.stage != "pick" or r.phase != "playing" or self.unpicked():
            return
        self.stage = "play"
        for p in self.alive():
            p.g.gamble = int(p.g.fighter == "gambler")
            r.add_log(f"{FIGHTERS[p.g.fighter][0]} {p.name} fights as the {FIGHTERS[p.g.fighter][1]}.")
        self.begin(self.rng.choice(self.alive()).id)

    def begin(self, pid):
        self.dice = []
        self.held = [False] * DICE
        self.rolls = 0
        self.max_rolls = ROLLS
        p = self.room.players.get(pid)
        if p:
            # your shields last until your own next turn (the Guardian keeps some)
            p.g.guard = min(p.g.guard, KEEP_GUARD) if self.fighter(p) == "guardian" else 0
            p.g.fort = False
            if 0 < p.g.hp <= LAST_STAND and len(self.alive()) > 1:
                self.max_rolls = ROLLS + 1
                self.moment(f"🩸 {p.name}: last stand! A fourth roll.", "gold", "good")
        self.room.begin_turn(pid)

    def alive(self):
        return [self.room.players[i] for i in self.seats if i in self.room.players and not self.room.players[i].eliminated]

    def skip_turn(self, p):
        return p.id not in self.seats

    # -- actions

    def act(self, p, a):
        if p.id not in self.seats:
            raise GameError("You're not playing.")
        t = a.get("type")
        if self.stage == "pick":
            if t != "pick":
                raise GameError("Pick your fighter first.")
            if p.eliminated:
                raise GameError("You're not playing.")
            return self.pick(p, a.get("fighter"))
        self.require_turn(p)
        if t == "gamble":
            return self.do_gamble(p)
        if t == "roll":
            hold = a.get("hold", [])
            if not (isinstance(hold, list) and all(isinstance(i, int) and not isinstance(i, bool) and 0 <= i < DICE for i in hold)):
                raise GameError("Bad dice.")
            return self.do_roll(p, hold)
        if t == "fight":
            target = a.get("target")
            return self.do_fight(p, target, a.get("guardBreak") is True)
        raise GameError("Unknown action.")

    def do_roll(self, p, hold=()):
        if self.rolls >= self.max_rolls:
            raise GameError("No rolls left — fight!")
        if self.dice:
            self.held = [i in hold or self.dice[i] == SKULL for i in range(DICE)]
            if all(self.held):
                raise GameError("Every die is held — fight!")
        self.dice = [d if self.dice and self.held[i] else self.rng.randint(1, 6) for i, d in enumerate(self.dice or [0] * DICE)]
        self.held = [self.held[i] or self.dice[i] == SKULL for i in range(DICE)] if self.rolls else [d == SKULL for d in self.dice]
        self.rolls += 1
        self.n += 1
        self.room.add_log(f"🎲 {p.name} rolls {' '.join(FACES[d] for d in self.dice)}")
        if tally(self.dice)["skulls"] >= 3:
            return self.backfire(p)

    def do_gamble(self, p):
        """🎰 The Gambler's one reroll of a skull that locked. It costs no roll."""
        if not getattr(p.g, "gamble", 0):
            raise GameError("You have no gamble left.")
        locked = [i for i, d in enumerate(self.dice) if d == SKULL]
        if not locked:
            raise GameError("You have no locked skull to reroll.")
        p.g.gamble -= 1
        i = locked[0]
        self.dice[i] = self.rng.randint(1, 6)
        self.held[i] = self.dice[i] == SKULL
        self.n += 1
        self.moment(f"🎰 {p.name} gambles: 💀 → {FACES[self.dice[i]]}", "cool", "whoosh")

    def backfire(self, p):
        r = self.room
        p.g.hp = max(0, p.g.hp - BACKFIRE)
        self.moment(f"💀 Three skulls! {p.name}'s dice backfire: −{BACKFIRE} ❤️", "bad", "bad")
        self.last = {"by": p.id, "dice": list(self.dice), "backfire": True, "hits": {}, "n": self.n}
        self.log_combat(f"{p.name}: 💀💀💀 three skulls backfire: −{BACKFIRE} ❤️ to themselves, turn over ({p.g.hp} ❤️ left).")
        self.n += 1
        if p.g.hp <= 0:
            self.knock_out(p, None)
        self.next_turn()

    def guard_break_available(self, t, rival):
        return (self.s.get("mode") == "guard_break" and rival and rival.g.guard > 0
                and 0 < t["dmg"] and t["smash"] < 3 and t["shield"] >= GUARD_BREAK
                and rival.g.guard > t.get("pierce", 0) and rival.g.guard < t["dmg"] + GUARD_BREAK + t.get("pierce", 0))

    def do_fight(self, p, target, guard_break=False):
        r = self.room
        if not self.dice:
            raise GameError("Roll first.")
        t = self.hand(p, self.dice)
        rivals = [q for q in self.alive() if q.id != p.id]
        quake = t["smash"] >= 3
        if t["dmg"] and not quake:
            q = r.players.get(target) if isinstance(target, str) else None
            if not q or q not in rivals:
                raise GameError("Pick a rival to hit.")
            hit = [q]
        else:
            hit = rivals if quake else []
        if guard_break and not self.guard_break_available(t, hit[0] if hit else None):
            raise GameError("Guard Break needs two rolled shields and a single target whose guard you can pierce.")
        spent = GUARD_BREAK if guard_break else 0
        pierce = spent + t["pierce"]
        hits, parried = {}, []
        for q in hit:
            blocked = min(max(0, q.g.guard - pierce), t["dmg"])
            q.g.guard -= blocked
            dmg = t["dmg"] - blocked
            q.g.hp = max(0, q.g.hp - dmg)
            p.g.dealt += dmg
            hits[q.id] = [dmg, blocked]
            if blocked and not dmg:   # 🛡️ parry: the whole hit was soaked, and it stings
                bite = FORT_PARRY if getattr(q.g, "fort", False) else PARRY
                p.g.hp = max(0, p.g.hp - bite)
                parried.append((q, bite))
                self.moment(f"🛡️ {q.name} parries {p.name}! −{bite} ❤️", "good", "tag")
        healed, spare = healing(t, self.s["hp"] - p.g.hp, self.fighter(p))
        p.g.hp += healed
        kept = p.g.guard if self.fighter(p) == "guardian" else 0   # 🏰 what they kept adds to the new shields
        p.g.guard = kept + t["guard"] + spare - spent
        p.g.fort = "fortress" in t["specials"]
        parts = []
        if guard_break:
            parts.append("breaks guard")
        if hits:
            parts.append(", ".join(f"hits {r.players[i].name} for {d}" + (f" ({b} blocked)" if b else "") for i, (d, b) in hits.items()))
        if healed:
            parts.append(f"heals {healed}")
        if p.g.guard:
            parts.append(f"raises 🛡️{p.g.guard}")
        r.add_log(f"👊 {p.name} {' and '.join(parts) if parts else 'does nothing much'}.", "question")
        # #2376 the banked roll, itemised: area or single target, each target's damage and guard soak, parries, Guard Break, healing
        bits = []
        if quake:
            bits.append(f"🌋 area attack ({t['smash']} 💥) on everyone: {t['dmg']} each before guards")
        elif hit:
            bits.append(f"single target {hit[0].name}: {t['dmg']} damage before guard")
        if guard_break:
            bits.append(f"Guard Break: spent {GUARD_BREAK} 🛡️ to ignore {GUARD_BREAK} guard")
        for i, (d, b) in hits.items():
            bits.append(f"{r.players[i].name} −{d} ❤️" + (f" ({b} absorbed by guard)" if b else "") + f" → {r.players[i].g.hp}")
        for q, bite in parried:
            bits.append(f"🛡️ {q.name} parried the whole hit: {p.name} −{bite} ❤️")
        if hits and t["skulls"] and self.fighter(p) == "berserker":
            bits.append(f"🪓 rage: +{t['skulls']} damage from 💀")
        if spare:
            bits.append(f"🌿 {spare} spare ❤️ became 🛡️")
        for name in t["specials"]:
            if name != "quake":
                bits.append(SPECIALS[name])
        if healed:
            bits.append(f"❤️ healed {healed}")
        if p.g.guard:
            bits.append(f"🛡️ guard {p.g.guard} until their next turn")
        self.log_combat(f"{p.name}: " + ("; ".join(bits) if bits else "no damage, no healing") + ".")
        if quake:
            self.award(p, "quake")
            self.moment(f"🌋 {p.name} QUAKES the whole table for {t['dmg']}!", "gold", "boom")
        for name, text in (("flurry", "ignores every shield"), ("fortress", f"parries cost {FORT_PARRY}"), ("wind", f"up to {self.s['hp'] + WIND_OVER} ❤️")):
            if name in t["specials"]:
                self.moment(f"{SPECIALS[name]}! {p.name}: {text}", "gold", "rise")
        self.last = {"by": p.id, "dice": list(self.dice), "backfire": False, "hits": hits, "heal": healed,
                     "shield": p.g.guard, "quake": quake, "guardBreak": guard_break, "n": self.n,
                     "specials": t["specials"], "parried": {q.id: bite for q, bite in parried},
                     "ko": [q.id for q in {x.id: x for x in [*hit, p]}.values() if q.g.hp <= 0]}
        self.n += 1
        for q in hit:
            if q.g.hp <= 0:
                self.knock_out(q, p)
        if p.g.hp <= 0 and not p.eliminated:   # a parry can finish the attacker
            self.knock_out(p, None)
        if r.phase == "playing":
            self.next_turn()

    def log_combat(self, line):
        self.combat = [*getattr(self, "combat", []), line][-8:]

    def knock_out(self, q, by):
        r = self.room
        q.eliminated = True
        r.add_log(f"☠️ {q.name} is knocked out{f' by {by.name}' if by else ''}!", "power")
        self.moment(f"☠️ {q.name} is out!" + (f" ({by.name} lands the blow)" if by else ""), "bad", "boom")
        live = self.alive()
        if len(live) == 1:
            r.finish(live[0], f"🏆 {live[0].name} is the last brawler standing!")
        elif not live:
            r.finish(None, "Everyone's down!")

    def next_turn(self):
        r = self.room
        if r.phase != "playing":
            return
        r.advance()
        self.begin(r.turn)

    def on_timeout(self):
        if self.stage == "pick":
            for p in self.unpicked():
                p.g.fighter = self.rng.choice(list(FIGHTERS))
                self.room.add_log(f"⏰ {p.name} gets the {FIGHTERS[p.g.fighter][1]}.", "power")
            return self.check_picks()
        p = self.room.players.get(self.room.turn)
        if not p:
            return
        self.room.add_log(f"⏰ {p.name} ran out of time.", "power")
        if not self.dice:
            self.do_roll(p)
            if self.room.turn != p.id or self.room.phase != "playing":
                return
        self.bank_bot_roll(p, "normal")

    def on_leave(self, p):
        r = self.room
        if p.id in self.seats and r.phase == "playing":
            was_turn = r.turn == p.id
            p.eliminated = True
            r.add_log(f"{p.name} left the brawl.")
            live = self.alive()
            if len(live) == 1:
                return r.finish(live[0], f"🏳️ {p.name} left — {live[0].name} wins!")
            if self.stage == "pick":
                return self.check_picks()
            if was_turn:
                self.next_turn()
            return
        super().on_leave(p)

    # -- bots

    def worth(self, p, dice, level):
        """How good stopping on these dice would be for p."""
        t = self.hand(p, dice)
        if t["skulls"] >= 3:
            return -BACKFIRE - (1.5 if p.g.hp <= BACKFIRE else 0)
        rivals = [q for q in self.alive() if q.id != p.id]
        lands = [(t["dmg"] - max(0, q.g.guard - t["pierce"]), q.g.hp) for q in rivals] if t["dmg"] else []
        if t["smash"] >= 3:
            dmg = sum(min(hp, max(0, d)) for d, hp in lands)
            kills = sum(1 for d, hp in lands if d >= hp)
        else:
            best = max(((min(hp, max(0, d)), d >= hp) for d, hp in lands), default=(0, False))
            dmg, kills = best[0], int(best[1])
        healed, spare = healing(t, self.s["hp"] - p.g.hp, self.fighter(p))
        heal = healed * (1.2 if p.g.hp <= 4 else 1.0)
        fort = "fortress" in t["specials"]
        # the next attack rarely tops 3; a Fortress makes a bad one hurt, and a Guardian carries some over
        guard = min(t["guard"] + spare, 4 if fort or self.fighter(p) == "guardian" else 3) * (0.7 + 0.1 * min(3, len(rivals))) + 0.4 * fort
        return dmg + 3 * kills + heal + guard

    def pick_target(self, p, level):
        rivals = [q for q in self.alive() if q.id != p.id]
        if not rivals:
            return None
        if level == "easy":
            return self.rng.choice(rivals).id
        t = self.hand(p, self.dice)
        dmg, guard = t["dmg"], lambda q: max(0, q.g.guard - t["pierce"])
        killable = [q for q in rivals if dmg - guard(q) >= q.g.hp]
        if killable:
            return max(killable, key=lambda q: q.g.hp).id
        if level == "hard":
            # the most damage that sticks, and then the weakest
            return max(rivals, key=lambda q: (min(q.g.hp, max(0, dmg - guard(q))), -q.g.hp)).id
        return min(rivals, key=lambda q: q.g.hp).id

    def bot_ready(self):
        if self.stage == "pick":
            return any(p.bot for p in self.unpicked())
        return super().bot_ready()

    def bot_tick(self):
        if self.stage != "pick":
            return super().bot_tick()
        for p in self.unpicked():
            if p.bot:
                p.g.fighter = self.rng.choice(list(FIGHTERS))   # any of them: a table of bots shouldn't all look alike
        self.check_picks()

    def bot_turn(self, p):
        r = self.room
        level = p.bot or "normal"
        if not self.dice:
            self.do_roll(p)
            r.bot_at = time.time() + 1.0
            return
        # 🎰 two locked skulls are one from a backfire: that's when a gamble pays (easy bots throw it away early)
        if getattr(p.g, "gamble", 0) and tally(self.dice)["skulls"] >= (1 if level == "easy" else 2):
            self.do_gamble(p)
            r.bot_at = time.time() + 1.2
            return
        free = [i for i in range(DICE) if self.dice[i] != SKULL]
        hold = None
        if self.rolls < self.max_rolls and free:
            if level == "easy":
                hold = [i for i in free if self.dice[i] in (SWORD, SWORD2, SMASH) or self.rng.random() < 0.3]
                if len(hold) == len(free):
                    hold = None
            elif level == "normal":
                want = {SMASH, SWORD, SWORD2} | ({HEART} if p.g.hp <= self.s["hp"] // 2 else set()) | {SHIELD}
                hold = [i for i in free if self.dice[i] in want and (self.dice[i] != SHIELD or self.rng.random() < 0.5)]
                skulls = tally(self.dice)["skulls"]
                if len(hold) == len(free) or (skulls >= 2 and self.rolls >= 2) or self.worth(p, self.dice, level) >= 8:
                    hold = None
            else:
                hold = self.best_hold(p, free)
        if hold is not None:
            self.do_roll(p, hold)
            if r.turn == p.id and r.phase == "playing":
                r.bot_at = time.time() + 1.0
            return
        self.bank_bot_roll(p, level)

    def bank_bot_roll(self, p, level):
        target = self.pick_target(p, level)
        rival = self.room.players.get(target)
        t = self.hand(p, self.dice)
        use_break = False
        if self.guard_break_available(t, rival):
            normal = max(0, t["dmg"] - max(0, rival.g.guard - t["pierce"]))
            piercing = max(0, t["dmg"] - max(0, rival.g.guard - GUARD_BREAK - t["pierce"]))
            use_break = normal < rival.g.hp <= piercing or normal == 0 < piercing
        self.do_fight(p, target, use_break)

    def best_hold(self, p, free):
        """Hard: an exact search over every hold and reroll left this turn (the two sword faces count as one
        kind, so a hand is just how many of each kind); None means stop here."""
        worth = {}

        def stop(c):
            if c not in worth:
                worth[c] = self.worth(p, [k for k, n in zip(KINDS, c) for _ in range(n)], "hard")
            return worth[c]

        memo = {}

        def value(c, left):
            if c[0] >= 3 or not left:
                return stop(c)
            key = (c, left)
            if key not in memo:
                memo[key] = max([stop(c)] + [ev(h, left) for h in holds(c)])
            return memo[key]

        def ev(h, left):
            k = DICE - sum(h)
            return sum(pr * value(tuple(a + b for a, b in zip(h, o)), left - 1) for o, pr in outcomes(k))

        c = counts(self.dice)
        left = self.max_rolls - self.rolls
        best, pick = stop(c) + 0.05, None
        for h in holds(c):
            v = ev(h, left)
            if v > best:
                best, pick = v, h
        if pick is None:
            return None
        want = list(pick)
        hold = []
        for i, d in enumerate(self.dice):
            k = KINDS.index(SWORD if d == SWORD2 else d)
            if want[k] and d != SKULL:
                want[k] -= 1
                hold.append(i)
        return hold

    # -- view

    def meta(self, p):
        hp = getattr(p.g, "hp", None)
        if hp is None:
            return ""
        who = FIGHTERS[self.fighter(p)][0] + " " if self.stage == "play" and self.fighter(p) else ""
        return "☠️ out" if hp <= 0 else f"{who}❤️{hp}" + (f" 🛡️{p.g.guard}" if p.g.guard else "")

    def final_scores(self):
        return {i: self.room.players[i].g.dealt for i in self.seats if i in self.room.players}

    def view(self, p):
        r = self.room
        return {"brawl": {
            "seats": self.seats, "dice": self.dice, "held": self.held, "rolls": self.rolls, "maxRolls": getattr(self, "max_rolls", ROLLS),
            "tally": self.hand(self.room.players[r.turn], self.dice) if self.dice and r.turn in r.players else None, "maxHp": self.s["hp"], "last": self.last, "n": self.n, "combat": getattr(self, "combat", []),
            "guardBreakCost": GUARD_BREAK if self.s.get("mode") == "guard_break" else 0,
            "hp": {i: r.players[i].g.hp for i in self.seats if i in r.players},
            "guard": {i: r.players[i].g.guard for i in self.seats if i in r.players},
            "stage": self.stage, "fighters": self.fighters,
            # who fights as what stays hidden until everyone has picked
            "fighter": {i: self.fighter(r.players[i]) for i in self.seats if i in r.players and (self.stage != "pick" or i == p.id)},
            "picked": [i for i in self.seats if i in r.players and self.fighter(r.players[i])],
            "fort": [i for i in self.seats if i in r.players and getattr(r.players[i].g, "fort", False)],
            "gamble": getattr(p.g, "gamble", 0),
            "roster": [{"id": k, "icon": e, "name": n, "text": d} for k, (e, n, d) in FIGHTERS.items()] if self.stage == "pick" else None,
            "icons": {k: v[0] for k, v in FIGHTERS.items()} if self.fighters else {},
        }}
