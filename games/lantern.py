"""Lantern Market: a sealed-bid auction for 2–6. Each round one lot comes up at the night market and everyone
secretly plays one of their bid tiles. The highest bid that nobody else matched wins the lot, and matching bids
cancel each other out. If no bid is unique the lot stays on the table and the next one joins it. Once a game you
can light your 🏮 lantern on a bid: if it wins, the lots count double."""
import math
import random
import time

from .base import Game, GameError

# the goods on sale, by value
GOODS = {1: ("🥚", "Eggs"), 2: ("🍋", "Lemons"), 3: ("🧄", "Garlic"), 4: ("🍯", "Honey"), 5: ("🧶", "Yarn"),
         6: ("🫖", "Teapot"), 7: ("🪁", "Kite"), 8: ("🏺", "Vase"), 9: ("🪔", "Oil lamp"), 10: ("🧭", "Compass"),
         11: ("🪞", "Mirror"), 12: ("💍", "Ring"), 13: ("👑", "Crown")}


def lot_name(v):
    e, n = GOODS[v]
    return f"{e} {n} ({v})"


def winner_of(bids):
    """The pid with the highest bid nobody matched, or None."""
    count = {}
    for b in bids.values():
        count[b] = count.get(b, 0) + 1
    unique = [b for b, n in count.items() if n == 1]
    if not unique:
        return None
    top = max(unique)
    return next(pid for pid, b in bids.items() if b == top)


class Lantern(Game):
    id = "lantern"
    solo_bots = 3
    category = "cards"
    howto = [
        "Each round a lot goes up for sale. Everyone secretly plays one of their bid tiles, then all bids are shown together.",
        "The highest bid that nobody else matched wins. Matching bids cancel each other out.",
        "If every bid is matched, nobody buys: the lot stays on the table and the next lot joins it.",
        "Every tile is used once, win or lose. Most points after the last lot wins.",
        "🏮 Once a game, light your lantern on a bid: if it wins, the lots count double. It burns out either way, "
        "and an unused lantern lights itself on the last lot.",
        "🐭 Sneak: winning a lot with a bid of 1 or 2 pays a +3 bonus on top.",
        "With market events on, some lots come with a twist: 🎁 a mystery lot keeps its value hidden until someone buys it, "
        "and 🌧 rain washes the whole table away if nobody buys that round.",
        "📊 After the reveal, How each bid did says which bids cancelled each other and how close the rest came.",
    ]
    name = "Lantern Market"
    icon = "🏮"
    blurb = ("A night-market auction: everyone bids a tile in secret, and the highest bid nobody matched "
             "takes the lot. Tied bids cancel out, so unsold lots pile up.")
    min_players = 2
    max_players = 6
    badges = {**Game.badges, "bargain": ("🪙", "Bargain hunter", "Win lots worth 10 or more with a bid of 3 or less"),
              "bonfire": ("🔥", "Bonfire", "Win 20 or more points in one go with your lantern lit")}
    settings_schema = {
        "lots": ("Lots", [(10, "10 lots (tiles 1–10)"), (13, "13 lots (tiles 1–13)")], 10),
        "peek": ("Next lot", [(True, "👀 Shown"), (False, "Hidden")], True),
        "lamp": ("Lanterns", [(True, "🏮 One each"), (False, "Off")], True),
        "sneak": ("🐭 Sneak (win with 1–2)", [(True, "+3"), (False, "Off")], True),
        "events": ("Market events", [(False, "Off"), (True, "🎁🌧 Mystery lots & rain")], False),
    }
    EVENT_ODDS = 0.3  # with events on, the share of lots (all but the last) that come with one

    # rooms saved before market events existed load without these
    events, hidden, event, reveals, reads = {}, frozenset(), None, [], {}

    def start(self, seated, rng):
        self.rng = rng
        n = self.s["lots"]
        self.deck = list(range(1, n + 1))
        rng.shuffle(self.deck)  # the last item is the next lot up
        self.events = {}  # lot value -> "mystery" or "rain" (values are unique, so a lot is known by its value)
        if self.s.get("events"):
            for v in self.deck[1:]:  # never the last lot, which plays itself
                if rng.random() < self.EVENT_ODDS:
                    self.events[v] = rng.choice(("mystery", "rain"))
        self.hidden = set()  # mystery lots on the table, still unsold
        self.event = None  # this round's lot's event
        self.table = []
        self.hands = {p.id: list(range(1, n + 1)) for p in seated}
        self.score = {p.id: 0 for p in seated}
        self.bought = {p.id: 0 for p in seated}
        self.lamps = {p.id: 1 if self.s.get("lamp", True) else 0 for p in seated}
        self.choices = {}  # pid -> [bid, lit]
        self.rounds = []   # every revealed round: {"table": [...], "bids": {pid: [bid, lit, gain]}, "winner": pid}
        self.reveals = []  # the last two reveals: the auto-played last lot follows the one before in one update
        self.reads = {}
        self.round = 0
        self.room.add_log(f"🏮 The night market opens: {n} lots, and everyone holds bid tiles 1–{n}.", "big")
        self.new_round()

    # -- flow

    def new_round(self):
        r = self.room
        if not self.deck:
            return self.finish()
        self.round += 1
        lot = self.deck.pop()
        self.table.append(lot)
        self.event = self.events.get(lot)
        if self.event == "mystery":
            self.hidden = self.hidden | {lot}
        self.choices = {}
        r.turn = None
        extra = f" — with {len(self.table) - 1} unsold, the table is worth {self.worth_text()}" if len(self.table) > 1 else ""
        r.add_log(f"🏮 Lot {self.round}: {'🎁 a mystery lot' if lot in self.hidden else lot_name(lot)}{extra}.")
        if self.event == "rain":
            r.add_log("🌧 Rain clouds over the market: if nobody buys this round, the whole table washes away.", "power")
        live = self.room.contenders()
        if live and all(len(self.hands[p.id]) == 1 for p in live):  # the last lot: everyone's last tile goes in
            for p in live:
                self.choices[p.id] = [self.hands[p.id][0], bool(self.lamps.get(p.id))]
            r.add_log("Last lot: everyone's last tile goes in" + (", and any unused lantern lights itself." if any(self.lamps.values()) else "."))
            return self.resolve()
        r.deadline = time.time() + r.settings["timer"] if r.settings.get("timer") else None
        r.bot_at = time.time() + random.uniform(1.2, 2.8)

    def act(self, p, a):
        if a.get("type") != "bid":
            raise GameError("Unknown action.")
        if p.id not in self.hands or p.eliminated:
            raise GameError("You're not bidding in this market.")
        bid, lit = a.get("bid"), a.get("lit", False)
        if type(bid) is not int or bid not in self.hands[p.id]:
            raise GameError("Play one of your own bid tiles.")
        if type(lit) is not bool:
            raise GameError("Bad lantern.")
        if lit and not self.lamps.get(p.id):
            raise GameError("Your lantern has already burned out.")
        self.choices[p.id] = [bid, lit]
        self.maybe_resolve()

    def waiting_on(self):
        return [p for p in self.room.contenders() if p.id not in self.choices]

    def maybe_resolve(self):
        if not self.waiting_on():
            self.resolve()

    def resolve(self):
        r = self.room
        bids = {pid: c[0] for pid, c in self.choices.items()}
        win = winner_of(bids)
        pot = sum(self.table)
        auto = all(not self.hands[pid][1:] for pid in self.choices)
        rec = {"round": self.round, "table": list(self.table), "bids": {}, "winner": win, "pot": pot,
               "event": self.event, "auto": auto}
        reads, seen = self.reads, self.bot_pot()
        rest = self.public_deck() + [seen]
        q = sum(v < seen for v in rest) / max(1, len(rest) - 1)
        for pid, (bid, lit) in self.choices.items():
            h = self.hands[pid]
            if len(h) > 1:  # how far from a plain bid this was: public, and what the hard bot reads its rivals by
                reads.setdefault(pid, []).append(abs(h.index(bid) / (len(h) - 1) - q))
            self.hands[pid].remove(bid)
            if lit:
                self.lamps[pid] = 0
            rec["bids"][pid] = [bid, lit, 0]
        reveal = ", ".join(f"{r.players[pid].name} {b}{'🏮' if lit else ''}" for pid, (b, lit) in self.choices.items())
        r.add_log(f"Lot {self.round} bids: {reveal}", "question")
        clashed = sorted({b for b in bids.values() if list(bids.values()).count(b) > 1})
        clash = f" ({' and '.join(map(str, clashed))} clashed)" if clashed else ""
        rec["report"] = self.report(bids, win)
        if win:
            bid, lit = self.choices[win]
            gain = pot * 2 if lit else pot
            sneak = self.s.get("sneak", True) and bid <= 2
            if sneak:
                gain += 3
            self.score[win] += gain
            self.bought[win] += len(self.table)
            rec["bids"][win][2] = gain
            # #2338 the win itemised: each lot's value, the lantern doubling, the Sneak bonus
            rec["items"] = ([" + ".join(f"{GOODS[v][0]} {v}" for v in self.table) + f" = {pot}"]
                            + ([f"🏮 lantern ×2 = {pot * 2}"] if lit else []) + (["🐭 Sneak +3"] if sneak else []) + [f"total +{gain}"])
            goods = " + ".join(GOODS[v][0] for v in self.table)
            opened = [v for v in self.table if v in self.hidden]
            text = (f"🏮 {r.players[win].name} buys {goods} with a {bid}{clash}: "
                    + (f"lantern lit, {pot} doubled to {gain - 3 * sneak}!" if lit else f"+{gain - 3 * sneak}.")
                    + (" 🐭 Sneak bonus +3." if sneak else "")
                    + "".join(f" 🎁 The mystery was {lot_name(v)}." for v in opened))
            self.hidden -= set(opened)
            if pot >= 10 and bid <= 3:
                self.award(win, "bargain")
            if lit and gain - 3 * sneak >= 20:
                self.award(win, "bonfire")
            if sneak:
                self.moment(f"🐭 {r.players[win].name}: sneaky {bid} wins, +3 bonus!", "cool", "good")
            elif lit:
                self.moment(f"🏮 {r.players[win].name}: lantern lit, {pot} → {gain}!", "gold", "fanfare")
            elif pot >= 10 and bid <= 3:
                self.moment(f"🤑 {r.players[win].name}: a {bid} buys {pot}!", "gold", "tag")
            self.table = []
        elif self.event == "rain" and self.deck:
            text = f"🤝 Every bid was matched{clash} — nobody buys, and 🌧 the rain washes the table away."
            rec["washed"] = True
            self.moment(f"🌧 Washed out: {pot} down the drain", "bad", "splash")
            self.hidden -= set(self.table)
            self.table = []
        else:
            text = f"🤝 Every bid was matched{clash} — nobody buys, and the lot stays on the table."
        r.add_log(text, "power")
        rec["text"] = text
        self.rounds.append(rec)
        self.reveals = self.rounds[-2:]
        self.choices = {}
        if not self.deck:
            self.hidden = set()
            if self.table:
                r.add_log(f"🌅 The market closes; nobody takes {' + '.join(lot_name(v) for v in self.table)}.")
            return self.finish()
        self.new_round()

    def report(self, bids, win):
        """Each bid against the winning and the clashing ones, highest first. Built at the reveal, never before."""
        r, out = self.room, []
        nm = lambda pid: r.players[pid].name if pid in r.players else "?"
        single = sorted(b for b in bids.values() if list(bids.values()).count(b) == 1)
        for pid, b in sorted(bids.items(), key=lambda x: -x[1]):
            same = [nm(o) for o, v in bids.items() if v == b and o != pid]
            if pid == win:
                text = (f"won, {b - single[-2]} above the next unmatched bid ({single[-2]})" if len(single) > 1
                        else "won as the only bid nobody matched")
            elif same:
                text = f"cancelled by {' & '.join(same)}; " + (
                    f"it was {'above' if b > bids[win] else 'below'} the winning {bids[win]}" if win
                    else "it was the highest bid" if b == max(bids.values()) else f"{max(bids.values())} was bid higher")
            else:
                text = f"{bids[win] - b} short of the winning {bids[win]}"
            if pid != win and self.choices[pid][1]:
                text += "; the lantern burned out"
            out.append([pid, b, text])
        return out

    def finish(self):
        r = self.room
        if r.phase != "playing":
            return
        live = r.contenders()
        if not live:
            return r.finish(None, "Everyone left.")
        key = lambda p: (self.score[p.id], self.bought[p.id])
        top = max(key(p) for p in live)
        best = [p for p in live if key(p) == top]
        if len(best) == 1:
            r.finish(best[0], f"🏆 {best[0].name} takes the market with {top[0]} points!")
        else:
            r.finish(None, f"🤝 Tie at {top[0]} points between {' & '.join(p.name for p in best)}.", draw=True)

    def on_timeout(self):
        for p in self.waiting_on():
            self.choices[p.id] = [min(self.hands[p.id]), False]
            self.room.add_log(f"⏰ {p.name} ran out of time and plays their lowest tile.", "power")
        self.resolve()

    def on_leave(self, p):
        super().on_leave(p)
        self.choices.pop(p.id, None)
        if self.room.phase == "playing":
            self.maybe_resolve()

    # -- views

    def meta(self, p):
        if p.id not in getattr(self, "score", {}):
            return ""
        locked = " · ✅" if p.id in self.choices and self.room.phase == "playing" else ""
        lamp = " · 🏮" if self.lamps.get(p.id) else ""
        return f"⭐{self.score[p.id]}{lamp}{locked}"

    def final_scores(self):
        return dict(getattr(self, "score", {}))

    def worth_text(self):
        known = sum(v for v in self.table if v not in self.hidden)
        return f"{known} + 🎁" if any(v in self.hidden for v in self.table) else str(known)

    def masked(self, rec):
        """A round as everyone may see it: an unsold mystery lot shows as 0, and the pot only counts what's known."""
        if not any(v in self.hidden for v in rec["table"]):
            return rec
        return {**rec, "table": [0 if v in self.hidden else v for v in rec["table"]],
                "pot": sum(v for v in rec["table"] if v not in self.hidden)}

    def view(self, p):
        peek = self.deck and self.s.get("peek", True)
        nxt = self.deck[-1] if peek else None
        return {"lantern": {
            "round": self.round, "lots": self.s["lots"], "table": [0 if v in self.hidden else v for v in self.table],
            "event": self.event if self.room.phase == "playing" else None,
            "next": (0 if self.events.get(nxt) == "mystery" else nxt) if nxt else None,
            "nextEvent": self.events.get(nxt) if nxt else None, "left": len(self.deck),
            "hands": self.hands, "score": self.score, "bought": self.bought, "lamps": self.lamps,
            "mine": self.choices.get(p.id), "waiting": [o.id for o in self.waiting_on()],
            "reveals": [self.masked(x) for x in self.reveals], "rounds": [self.masked(x) for x in self.rounds[-13:]],
        }}

    # -- bots: everyone bids at once, so all undecided bots choose together. Hard-bot tuning (from simulate.py runs):
    KAPPA, KAPPA2, LAMP = 1.4, 0.6, 0.5  # how dear a tile is kept (3+ players, head to head), and a lantern
    DEV = 0.1  # 3+ players: how much better (a share of the pot) a move must be to leave the plain bid
    SPAN = 1  # 3+ players: how many tiles either side of the plain bid it considers
    TEMP, TEMP2 = 0.15, 0.03  # how loosely it picks among good moves, as a share of the pot
    MIX, NOISE = 0.3, 1.6  # its first picture of a rival: this share bids at random, the rest plainly with this much noise

    def bot_ready(self):
        return any(p.bot for p in self.waiting_on())

    def bot_tick(self):
        for p in [p for p in self.waiting_on() if p.bot]:
            self.choices[p.id] = self.bot_choice(p)
        self.maybe_resolve()

    def public_deck(self, rng=None):
        """Remaining lots from public knowledge only: when mystery lots are unsold, sample a possible future deck."""
        if not self.hidden:
            return list(self.deck)
        unseen = sorted(self.deck + list(self.hidden))
        future = max(0, len(unseen) - len(self.hidden))
        if rng is not None and hasattr(rng, "sample"):
            return rng.sample(unseen, future)
        return unseen

    def guess(self, hand, pot, rng, noise=1.2, deck=None):
        """A plain bidder: the richer the pot compared with the lots still to come, the higher up their own tiles."""
        rest = (self.public_deck(rng) if deck is None else deck) + [pot]
        q = sum(v < pot for v in rest) / max(1, len(rest) - 1)
        i = round(q * (len(hand) - 1) + rng.gauss(0, noise))
        return hand[max(0, min(len(hand) - 1, i))]

    def wildness(self, pid):
        """The share of a rival's bids the hard bot treats as random, read from how far their past bids strayed
        from a plain bid (a plain bidder strays ~0.1 of their hand, a random one ~0.35)."""
        seen = getattr(self, "reads", {}).get(pid, [])
        if len(seen) < 2:
            return self.MIX
        stray = sum(seen) / len(seen)
        return max(0.05, min(0.95, (stray - 0.08) / 0.25))

    def rival_bid(self, hand, pot, rng, deck, wild=None):
        """How the hard bot expects a rival to bid: like a plain bidder, or at random as often as they have so far."""
        return rng.choice(hand) if rng.random() < (self.MIX if wild is None else wild) else self.guess(hand, pot, rng, self.NOISE, deck)

    def bot_pot(self):
        """The table's worth as anyone can see it: an unsold mystery lot counts as the average lot nobody has seen."""
        unseen = self.deck + sorted(self.hidden)
        guess = sum(unseen) / len(unseen) if unseen else 0
        return sum(guess if v in self.hidden else v for v in self.table)

    def plain_lamp(self, hand, bid, pot, deck):
        return pot >= 0.75 * max(deck + [pot]) and bid >= hand[-min(2, len(hand))]

    def bot_choice(self, p):
        hand, pot, lamp = self.hands[p.id], self.bot_pot(), self.lamps.get(p.id)
        rng = random.Random()
        if p.bot == "easy":
            return [rng.choice(hand), bool(lamp and rng.random() < 0.12)]
        if p.bot == "normal":
            pub = self.public_deck(rng)
            bid = self.guess(hand, pot, rng, 1.0, pub)
            return [bid, bool(lamp and self.plain_lamp(hand, bid, pot, pub))]
        return self.lookahead_choice(p, rng)

    def lookahead_choice(self, p, rng):
        """Hard: for every tile, the chance it wins this lot against rivals bidding the way they have so far
        (sampled), weighed against what the tile is worth later: its share of the market still to come."""
        me, hand, lamp, pot = p.id, self.hands[p.id], self.lamps.get(p.id), self.bot_pot()
        rivals = [o.id for o in self.room.contenders() if o.id != me]
        wild = {o: self.wildness(o) for o in rivals}
        tries, wins = 400, {b: 0 for b in hand}
        for _ in range(tries):
            deck = self.public_deck(rng)
            others = {o: self.rival_bid(self.hands[o], pot, rng, deck, wild[o]) for o in rivals}
            for b in hand:
                wins[b] += winner_of({**others, me: b}) == me
        pub = self.public_deck(rng)
        style = 0.8 + 0.4 * random.Random(me).random()  # each hard bot prices its tiles a little differently
        worth = style * (self.KAPPA if rivals[1:] else self.KAPPA2) * (sum(pub) + pot) / max(1, sum(hand))  # points a tile-pip buys, on average
        lamp_worth = self.LAMP * max(pub, default=0)
        moves = []
        pick = hand
        if rivals[1:]:  # 3+ players: stay near the plain bid (bidding to the lot holds up well in a crowd), or dump the lowest tile
            rest = pub + [pot]
            i0 = round(sum(v < pot for v in rest) / max(1, len(rest) - 1) * (len(hand) - 1))
            pick = sorted({hand[0], *hand[max(0, i0 - self.SPAN):i0 + self.SPAN + 1]})
        for b in pick:
            pw = wins[b] / tries
            moves.append((pw * pot - worth * b, b, False))
            if lamp:
                moves.append((pw * pot * 2 - worth * b - lamp_worth, b, True))
        if rivals[1:]:  # in a crowd, bid plainly unless the lookahead finds something clearly better
            b0 = self.guess(hand, pot, rng, 0.8, pub)
            l0 = bool(lamp and self.plain_lamp(hand, b0, pot, pub))
            base = next((m[0] for m in moves if m[1:] == (b0, l0)), None)
            if base is None:
                pw = wins[b0] / tries
                base = pw * pot * (2 if l0 else 1) - worth * b0 - (lamp_worth if l0 else 0)
            if len(rivals) >= 4 or max(m[0] for m in moves) - base < self.DEV * max(2, pot):  # 5–6 is a lottery: stay plain
                return [b0, l0]
        # a mixed strategy (softmax): a predictable bidder gets matched, and two hard bots would clash every time
        temp = (self.TEMP if rivals[1:] else self.TEMP2) * max(2, pot)  # head to head it pays to be sharper
        top = max(m[0] for m in moves)
        weights = [math.exp((m[0] - top) / temp) for m in moves]
        _, b, lit = rng.choices(moves, weights)[0]
        return [b, lit]
