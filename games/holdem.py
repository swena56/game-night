"""Texas Hold'em: no-limit poker, the traditional public-domain game.

Everyone starts with the same stack. Each hand: blinds, two private cards, then betting
preflop, on the flop (3 shared cards), the turn and the river. The best five-card hand from
your two cards and the five shared ones wins the pot; all-ins make side pots. Blinds rise
every few hands, and a player with no chips left is out. Last player with chips wins."""
import random
import time
from collections import Counter
from itertools import combinations

from .base import Game, GameError

RANKS = "23456789TJQKA"
SUITS = "SHDC"
VALUE = {r: i + 2 for i, r in enumerate(RANKS)}
BLINDS = [(10, 20), (15, 30), (25, 50), (50, 100), (75, 150), (100, 200), (150, 300), (200, 400),
          (300, 600), (500, 1000), (750, 1500), (1000, 2000), (1500, 3000), (2500, 5000)]
HAND_NAMES = ["High card", "Pair", "Two pair", "Three of a kind", "Straight", "Flush", "Full house",
              "Four of a kind", "Straight flush"]
STREETS = ["preflop", "flop", "turn", "river"]
RUNOUT_STEP = 1.1  # seconds between the cards of an all-in run-out on the page
# seconds between hands by the "Between hands" setting: (everyone folded, cards shown at a showdown)
PAUSES = {1: (2.5, 5.0), 2: (5.0, 9.0), 3: (9.0, 15.0)}
REBUY_WAIT = 12.0                    # how long the table waits when a buy-back would keep the game going
HISTORY = 8                          # past hands kept for the hand-history panel
TIME_BANK, BANK_STEP = 60, 20        # with a turn timer: extra seconds each player has for the game, used 20 s at a time


def pretty(card):
    return ("10" if card[0] == "T" else card[0]) + {"S": "♠", "H": "♥", "D": "♦", "C": "♣"}[card[1]]


def straight_high(values):
    s = set(values)
    if 14 in s:
        s.add(1)
    for h in range(14, 4, -1):
        if all(h - i in s for i in range(5)):
            return h
    return 0


def evaluate(cards):
    """Best five-card hand out of 5–7 cards, as a comparable tuple (category, tie-breakers…)."""
    vals = sorted((VALUE[c[0]] for c in cards), reverse=True)
    suits = Counter(c[1] for c in cards)
    flush_suit = next((s for s, n in suits.items() if n >= 5), None)
    if flush_suit:
        fv = sorted((VALUE[c[0]] for c in cards if c[1] == flush_suit), reverse=True)
        sf = straight_high(fv)
        if sf:
            return (8, sf)
    counts = Counter(vals)
    groups = sorted(counts.items(), key=lambda kv: (kv[1], kv[0]), reverse=True)
    if groups[0][1] == 4:
        q = groups[0][0]
        return (7, q, max(v for v in vals if v != q))
    trips = [v for v, n in groups if n == 3]
    pairs = [v for v, n in groups if n == 2]
    if trips and (len(trips) > 1 or pairs):
        t = trips[0]
        p = max([v for v in trips[1:]] + pairs)
        return (6, t, p)
    if flush_suit:
        return (5, *fv[:5])
    st = straight_high(vals)
    if st:
        return (4, st)
    if trips:
        t = trips[0]
        return (3, t, *[v for v in vals if v != t][:2])
    if len(pairs) >= 2:
        a, b = pairs[0], pairs[1]
        return (2, a, b, max(v for v in vals if v not in (a, b)))
    if pairs:
        p = pairs[0]
        return (1, p, *[v for v in vals if v != p][:3])
    return (0, *vals[:5])


RANK_NAME = {2: "2", 3: "3", 4: "4", 5: "5", 6: "6", 7: "7", 8: "8", 9: "9", 10: "10", 11: "jack", 12: "queen",
             13: "king", 14: "ace"}


def plural(v):
    return "sixes" if v == 6 else RANK_NAME[v] + "s"


def in_words(name):
    """A hand's name inside a sentence: "Pair of 7s" -> "a pair of 7s", "Kings full of 3s" -> "kings full of 3s"."""
    low = name[0].lower() + name[1:]
    return ("a " + low) if name.split()[0].rstrip(",") in ("Pair", "Flush", "Straight", "Royal") else low


def describe(cards):
    """A friendly name for the best hand in these cards: "Pair of 7s", "Flush, ace high", "Kings full of 3s"."""
    e = evaluate(cards)
    cat, a = e[0], e[1] if len(e) > 1 else 0
    if cat == 8:
        return "Royal flush" if a == 14 else f"Straight flush, {RANK_NAME[a]} high"
    if cat == 7:
        return f"Four {plural(a)}"
    if cat == 6:
        return f"{plural(a).capitalize()} full of {plural(e[2])}"
    if cat == 5:
        return f"Flush, {RANK_NAME[a]} high"
    if cat == 4:
        return f"Straight, {RANK_NAME[a]} high"
    if cat == 3:
        return f"Three {plural(a)}"
    if cat == 2:
        return f"Two pair, {plural(a)} and {plural(e[2])}"
    if cat == 1:
        return f"Pair of {plural(a)}"
    return f"{RANK_NAME[a].capitalize()} high"


def equity(mine, board, opponents, trials, rng):
    """Monte Carlo share of the pot against `opponents` random hands (what a player could know)."""
    deck = [r + s for r in RANKS for s in SUITS if r + s not in mine and r + s not in board]
    need = 5 - len(board)
    won = 0.0
    for _ in range(trials):
        draw = rng.sample(deck, need + 2 * opponents)
        full = board + draw[:need]
        me = evaluate(mine + full)
        best, ties = True, 1
        for i in range(opponents):
            other = evaluate(draw[need + 2 * i: need + 2 * i + 2] + full)
            if other > me:
                best = False
                break
            if other == me:
                ties += 1
        if best:
            won += 1 / ties
    return won / trials


# -- 🎓 the practice hand: a made-up spot against a range of hands. It is worked out from its seed alone, so it
#    neither reads nor changes the live table.
RANGES = [(1.0, "any two cards"), (0.35, "roughly the best third of hands"), (0.12, "only strong hands (the best eighth)")]
CLOSE = 0.04           # within this of a boundary, either choice is fine
VALUE_RAISE = 0.6      # this far ahead of the range, more chips in the pot is good
_ranked = []


def chen(cards):
    """Chen's quick strength score for two hole cards."""
    hi, lo = sorted((VALUE[c[0]] for c in cards), reverse=True)
    score = {14: 10, 13: 8, 12: 7, 11: 6}.get(hi, hi / 2)
    if hi == lo:
        return max(5, score * 2)
    gap = hi - lo - 1
    score += (2 if cards[0][1] == cards[1][1] else 0) - {0: 0, 1: 1, 2: 2, 3: 4}.get(gap, 5)
    return score + (1 if gap <= 1 and hi < 12 else 0)


def range_hands(share, gone):
    if not _ranked:
        _ranked.extend(sorted(combinations([r + s for r in RANKS for s in SUITS], 2), key=lambda h: (-chen(h), h)))
    return [h for h in _ranked[:int(len(_ranked) * share)] if not gone & set(h)]


def range_equity(mine, board, hands, trials, rng):
    """Share of the pot against one opponent holding one of `hands`: exact on the river, sampled before it."""
    need, won = 5 - len(board), 0.0
    if not need:
        me = evaluate(mine + board)
        for h in hands:
            other = evaluate(list(h) + board)
            won += 1 if me > other else 0.5 if me == other else 0
        return won / len(hands)
    deck = [r + s for r in RANKS for s in SUITS if r + s not in mine and r + s not in board]
    for _ in range(trials):
        h = rng.choice(hands)
        full = board + rng.sample([c for c in deck if c not in h], need)
        me, other = evaluate(mine + full), evaluate(list(h) + full)
        won += 1 if me > other else 0.5 if me == other else 0
    return won / trials


def practice(seed, choice=None):
    rng = random.Random(f"holdem practice {seed}")
    deck = [r + s for r in RANKS for s in SUITS]
    rng.shuffle(deck)
    stage = rng.choice(STREETS)
    mine, board = deck[:2], deck[2:2 + {"preflop": 0, "flop": 3, "turn": 4, "river": 5}[stage]]
    share, label = rng.choice(RANGES)
    pot = rng.choice([60, 100, 150, 240, 400])
    call = max(10, round(pot * rng.choice([0.25, 0.5, 0.75, 1.0]) / 10) * 10)
    pot += call                      # their bet is in the pot already
    out = {"seed": seed, "stage": stage, "cards": mine, "board": board, "pot": pot, "call": call, "range": label}
    if choice is None:
        return out
    eq = range_equity(mine, board, range_hands(share, set(mine + board)), 700, rng)
    price = call / (pot + call)
    best = "raise" if eq >= VALUE_RAISE else "call" if eq >= price else "fold"
    fine = {best}
    if abs(eq - price) <= CLOSE:
        fine |= {"fold", "call"}
    if abs(eq - VALUE_RAISE) <= CLOSE:
        fine |= {"call", "raise"}
    pc = lambda x: f"{round(100 * x)}%"
    held = describe(mine + board).lower() if board else ' '.join(pretty(c) for c in mine)
    why = [f"You hold {'a ' if held.startswith(('pair', 'straight', 'flush', 'full')) else ''}{held}. Against {label}, you win about {pc(eq)} of the time.",
           f"Calling {call:,} for a pot of {pot + call:,} needs {pc(price)}.",
           {"raise": f"You are well ahead ({pc(VALUE_RAISE)} or more), so raise to get more chips in.",
            "call": "You win often enough to pay the price, but not often enough to raise for value.",
            "fold": "You don't win often enough to pay the price. Raising here would be a bluff."}[best]]
    if len(fine) > 1:
        why.append(f"It is close: {' or '.join(x for x in ('fold', 'call', 'raise') if x in fine)} is fine.")
    return {**out, "choice": choice, "best": best, "right": choice in fine, "equity": round(100 * eq), "price": round(100 * price), "why": why}


class Holdem(Game):
    id = "holdem"
    solo_bots = 3
    category = "cards"
    howto = [
        "You get two private cards. Five shared cards come out: the flop (3), the turn and the river.",
        "Each round you can fold, check, call, raise or go all-in. Best five-card hand at the end wins the pot.",
        "Hands, high to low: straight flush, four of a kind, full house, flush, straight, three of a kind, two pair, pair.",
        "Blinds rise every few hands. Run out of chips and you're out (unless you 💸 buy back in). Last player with chips wins.",
        "With a turn timer, everyone has a 60 s ⏳ time bank: run out of time and it adds 20 s before you're folded.",
        "With 🎯 Bounties on, whoever wins the pot that knocks a player out collects a bounty of 10% of the starting chips.",
        "🎓 Practice a hand (under Table details) deals a made-up spot: fold, call or raise, then see the odds. It never touches your chips.",
        "An option: 🔥 Hot streak pays a bonus of 5% of the starting chips for winning three hands in a row on your own.",
    ]
    name = "Texas Hold'em"
    streak_id, streak_n = None, 0  # 🔥 who has won the last hands on their own, and how many
    icon = "💰"
    blurb = "No-limit poker: two cards each, five shared, bluff and bet your way to every chip on the table."
    min_players = 2
    max_players = 6
    badges = {**Game.badges, "quads": ("💎", "Monster hand", "Win a showdown with four of a kind or a straight flush"),
              "badbeat": ("😵", "Bad beat", "Lose a showdown holding three of a kind or better")}
    settings_schema = {
        "chips": ("Starting chips", [(1000, "1,000"), (2000, "2,000"), (5000, "5,000")], 1000),
        "pace": ("Blinds rise", [(6, "⚡ Every 6 hands"), (10, "Every 10 hands"), (15, "🐢 Every 15 hands")], 10),
        "rebuys": ("Buy back in", [(0, "Off"), (1, "💸 Once each"), (3, "💸 Up to 3 times")], 1),
        "breather": ("Between hands", [(1, "⚡ Quick"), (2, "Normal"), (3, "🐢 Relaxed")], 2),
        "odds": ("Win chance", [(False, "Hidden"), (True, "📊 Show my odds")], False),
        "streak": ("🔥 Hot streak", [(False, "Off"), (True, "On: 3 hands won in a row pays 5% of the start")], False),
        "bounty": ("🎯 Bounties", [(False, "Off"), (True, "On: knock a player out, collect 10% of the starting chips")], False),
    }

    # -- setup

    def start(self, seated, rng):
        self.rng = rng
        self.seats = [p.id for p in seated]
        for p in seated:
            p.g.chips = self.s["chips"]
            p.g.cards, p.g.bet, p.g.put = [], 0, 0
            p.g.folded = p.g.allin = False
            p.g.rebuys = self.s.get("rebuys", 1)
            p.g.bank = TIME_BANK
        self.hand_no = 0
        self.streak_id, self.streak_n = None, 0
        self.dealer = rng.randrange(len(self.seats))
        self.board, self.shown, self.result, self.last_act = [], {}, "", {}
        self.best5, self.winners = [], []
        self.stage = "done"
        self.room.add_log(f"♠️ Texas Hold'em! Everyone starts with {self.s['chips']:,} chips.", "big")
        self.new_hand()

    # -- helpers

    def pl(self, pid):
        return self.room.players.get(pid)

    def alive(self):
        """Players still in the game (with chips), in seat order."""
        return [i for i in self.seats if self.pl(i) and not self.pl(i).eliminated]

    def live(self):
        """Players still in this hand (not folded)."""
        return [i for i in self.in_hand if self.pl(i) and not self.pl(i).g.folded]

    def can_act(self):
        return [i for i in self.live() if not self.pl(i).g.allin]

    def after(self, pid, pool):
        """The next player in seat order after `pid` who is in `pool`."""
        n = len(self.seats)
        start = self.seats.index(pid)
        for k in range(1, n + 1):
            cand = self.seats[(start + k) % n]
            if cand in pool:
                return cand
        return None

    def late_join(self, p):
        """Sit in with a full starting stack from the next hand."""
        p.g.chips = self.s["chips"]
        p.g.cards, p.g.bet, p.g.put = [], 0, 0
        p.g.folded = p.g.allin = False
        p.g.rebuys = self.s.get("rebuys", 1)
        p.g.bank = TIME_BANK
        self.seats.append(p.id)
        if self.stage == "done" and len(self.alive()) >= 2:  # a table waiting for a buy-back can deal now
            soon = time.time() + 1.5
            self.room.deadline = min(self.room.deadline, soon) if self.room.deadline else soon

    def can_rebuy(self, p):
        """Busted people (not bots) with buy-backs left. They join again from the next hand."""
        return bool(p and p.eliminated and p.human() and p.id in self.seats and getattr(p.g, "rebuys", 0) > 0)

    def waiting_rebuy(self):
        return [i for i in self.seats if self.can_rebuy(self.pl(i))]

    def blinds(self):
        return BLINDS[min(len(BLINDS) - 1, (self.hand_no - 1) // self.s["pace"])]

    def pot(self):
        return sum(self.pl(i).g.put for i in self.in_hand if self.pl(i)) + getattr(self, "dead", 0)

    def put_in(self, p, amount):
        amount = max(0, min(amount, p.g.chips))
        p.g.chips -= amount
        p.g.bet += amount
        p.g.put += amount
        if p.g.chips == 0:
            p.g.allin = True
        return amount

    # -- hand flow

    def new_hand(self):
        r = self.room
        alive = self.alive()
        if len(alive) < 2:
            return self.finish()
        previous_bb = getattr(self, "bb_id", None)
        previous_count = getattr(self, "dealt_count", len(getattr(self, "in_hand", ())))
        self.hand_no += 1
        # move the button to the next player still in the game
        self.dealer = (self.dealer + 1) % len(self.seats)
        while self.seats[self.dealer] not in alive:
            self.dealer = (self.dealer + 1) % len(self.seats)
        if len(alive) == 2 and previous_count > 2 and previous_bb in self.seats:
            next_bb = self.after(previous_bb, alive)
            self.dealer = self.seats.index(self.after(next_bb, alive))
        button = self.seats[self.dealer]
        deck = [rk + s for rk in RANKS for s in SUITS]
        self.rng.shuffle(deck)
        self.deck = deck
        self.in_hand = list(alive)
        self.dealt_count = len(alive)
        self.cue_at = time.time()
        self.dead_puts = {}
        self.dead = 0  # chips from players who left mid-hand stay in the pot
        self.board, self.shown, self.result, self.last_act = [], {}, "", {}
        self.best5, self.winners = [], []
        self.runout = None
        self.payouts, self.winning_cards = {}, {}
        for i in self.in_hand:
            p = self.pl(i)
            p.g.cards = [self.deck.pop(), self.deck.pop()]
            p.g.bet = p.g.put = 0
            p.g.folded = p.g.allin = False
        sb, bb = self.blinds()
        if self.hand_no > 1 and (self.hand_no - 1) % self.s["pace"] == 0:
            r.add_log(f"⏫ Blinds are now {sb:,}/{bb:,}.", "power")
        # heads-up the button posts the small blind; otherwise the next two players do
        sb_id = button if len(alive) == 2 else self.after(button, alive)
        bb_id = self.after(sb_id, alive)
        self.sb_id, self.bb_id = sb_id, bb_id
        self.put_in(self.pl(sb_id), sb)
        self.put_in(self.pl(bb_id), bb)
        self.stage = "preflop"
        self.min_raise, self.acted_at = bb, {}
        self.cur_bet = bb if len(self.can_act()) >= 2 else max(self.pl(i).g.bet for i in self.in_hand)
        r.add_log(f"🃏 Hand {self.hand_no}: {self.pl(button).name} has the button. Blinds {sb:,}/{bb:,}.")
        self.continue_round(bb_id)

    def token(self):
        return f"{self.room.game_no}:{self.hand_no}:{self.stage}:{getattr(self, 'action_no', 0)}"

    def can_raise(self, p):
        acted_at = getattr(self, "acted_at", {})
        # Saved games from before this field used a set of players who had acted.
        previous = acted_at.get(p.id) if hasattr(self, "acted_at") else (
            self.cur_bet if p.id in getattr(self, "acted", ()) else None
        )
        return (len(self.can_act()) > 1 and p.g.bet + p.g.chips > self.cur_bet
                and (previous is None or self.cur_bet - previous >= self.min_raise))

    def mark_acted(self, p):
        if not hasattr(self, "acted_at"):
            self.acted_at = dict.fromkeys(getattr(self, "acted", ()), self.cur_bet)
        self.acted_at[p.id] = self.cur_bet

    def after_action(self, p):
        self.action_no = getattr(self, "action_no", 0) + 1
        self.continue_round(p.id)

    def continue_round(self, after):
        live = self.live()
        if len(live) == 1:
            return self.payout()
        acting = self.can_act()
        if not acting:
            return self.run_out()
        if len(acting) == 1:
            player = self.pl(acting[0])
            self.cur_bet = max(self.pl(i).g.bet for i in live if i != player.id)
            if player.g.bet >= self.cur_bet:
                return self.run_out()
            return self.room.begin_turn(player.id)
        acted = getattr(self, "acted_at", getattr(self, "acted", ()))
        pending = [i for i in acting if i not in acted or self.pl(i).g.bet < self.cur_bet]
        if pending:
            return self.room.begin_turn(self.after(after, pending))
        return self.next_street()

    def next_street(self):
        for i in self.in_hand:
            self.pl(i).g.bet = 0
        self.cur_bet, self.acted_at = 0, {}
        self.min_raise = self.blinds()[1]
        if self.stage == "river":
            return self.payout()
        self.deal_street()
        self.continue_round(self.seats[self.dealer])

    def deal_street(self):
        self.cue_at = time.time()
        self.stage = STREETS[STREETS.index(self.stage) + 1]
        n = 3 if self.stage == "flop" else 1
        self.deck.pop()  # burn
        new = [self.deck.pop() for _ in range(n)]
        self.board += new
        self.room.add_log(f"{'🎴' if n == 3 else '➕'} {self.stage.title()}: {' '.join(pretty(c) for c in new)}")

    def run_out(self):
        # everyone left is all-in: the hands turn face up, then the rest of the board comes out (the page deals it
        # card by card from `runout`, so the turn and river land with a pause between them)
        self.runout = len(self.board)
        self.room.add_log("🔥 All in! The cards are turned over.", "power")
        for i in self.in_hand:
            self.pl(i).g.bet = 0
        while self.stage != "river":
            self.deal_street()
        self.payout()

    def payout(self):
        r = self.room
        live = self.live()
        total = self.pot()
        winnings = {i: 0 for i in self.in_hand}
        returned = {}
        puts = {i: self.pl(i).g.put for i in self.in_hand}
        puts.update(getattr(self, "dead_puts", {}))
        if len(live) == 1:
            winner = live[0]
            matched = max((v for i, v in puts.items() if i != winner), default=0)
            refund = max(0, puts[winner] - matched)
            winnings[winner] = total
            if refund:
                returned[winner] = refund
            self.result = f"{self.pl(winner).name} wins {total - refund:,} (everyone else folded)."
            if refund:
                self.result += f" {refund:,} returned."
        else:
            ranks = {i: evaluate(self.pl(i).g.cards + self.board) for i in live}
            self.shown = {i: {"cards": self.pl(i).g.cards, "hand": describe(self.pl(i).g.cards + self.board)} for i in live}
            prev = 0
            pot_lines = []
            legacy_dead = total - sum(puts.values())
            for lvl in sorted({v for v in puts.values() if v > 0}):
                contributors = [i for i, v in puts.items() if v >= lvl]
                layer = (lvl - prev) * len(contributors) + legacy_dead
                prev, legacy_dead = lvl, 0
                eligible = [i for i in live if puts[i] >= lvl]
                if len(contributors) == 1 and eligible == contributors:
                    winner = eligible[0]
                    winnings[winner] += layer
                    returned[winner] = returned.get(winner, 0) + layer
                    continue
                if not eligible:
                    eligible = [i for i in live if puts[i] == max(puts[j] for j in live)]
                best = max(ranks[i] for i in eligible)
                winners = [i for i in eligible if ranks[i] == best]
                share, odd = divmod(layer, len(winners))
                # odd chips go to the first winner after the button
                order = sorted(winners, key=lambda i: (self.seats.index(i) - self.dealer - 1) % len(self.seats))
                for k, i in enumerate(order):
                    winnings[i] += share + (1 if k < odd else 0)
                label = "Main pot" if not pot_lines else f"Side pot {len(pot_lines)}"
                nm = lambda i: self.pl(i).name
                pot_lines.append(f"{label} {layer:,} (in it: {', '.join(nm(i) for i in eligible)}) → "
                                 + (nm(winners[0]) if len(winners) == 1 else f"split {' & '.join(nm(i) for i in order)}, {share:,} each"
                                    + (f", odd chip{'s' if odd > 1 else ''} to {', '.join(nm(i) for i in order[:odd])}" if odd else "")))
            said = {i: in_words(self.shown[i]["hand"]) for i in live}
            parts = [f"{self.pl(i).name} wins {v - returned.get(i, 0):,} with {said[i]}"
                     for i, v in winnings.items() if v - returned.get(i, 0)]
            parts += [f"{self.pl(i).name} gets {v:,} back" for i, v in returned.items()]
            self.result = "; ".join(parts) + "."
            if len(pot_lines) > 1 or any("split" in x for x in pot_lines):
                self.result += " " + " · ".join(pot_lines) + "."
        self.payouts = {i: v - returned.get(i, 0) for i, v in winnings.items() if v > returned.get(i, 0)}
        self.winners = list(self.payouts)
        self.winning_cards = {
            i: list(max(combinations(self.pl(i).g.cards + self.board, 5), key=evaluate))
            for i in self.winners if len(live) > 1
        }
        self.best5 = []
        if len(live) > 1 and self.winners:
            top = self.winners[0]
            self.best5 = self.winning_cards[top]
            if ranks[top][0] >= 7:  # four of a kind or a straight flush
                self.award(top, "quads")
            # 😵 a bad beat: lost a showdown holding three of a kind or better
            beaten = [i for i in live if i not in self.winners and ranks[i][0] >= 3]
            for i in beaten:
                self.award(i, "badbeat")
            if beaten:
                self.moment(f"😵 {' & '.join(self.pl(i).name for i in beaten)}: bad beat with {said[beaten[0]]}", "bad", "groan")
            elif ranks[top][0] >= 5:  # a flush or better takes it
                self.moment(f"🃏 {self.pl(top).name}: {said[top]}!", "gold", "cheer")
        for i, v in winnings.items():
            self.pl(i).g.chips += v
        r.add_log(f"💰 {self.result}", "big")
        self.hot_streak()
        # the hand history keeps everyone's hole cards so each player can look back at their own;
        # `shown` is the same dict as self.shown, so a winner who shows later appears here too
        entry = {"n": self.hand_no, "board": list(self.board), "result": self.result, "shown": self.shown,
                 "cards": {i: list(self.pl(i).g.cards) for i in self.in_hand if self.pl(i)}}
        self.history = [*getattr(self, "history", []), entry][-HISTORY:]
        for i in self.in_hand:
            p = self.pl(i)
            p.g.bet = 0
            if p.g.chips == 0 and not p.eliminated:
                p.eliminated = True
                r.add_log(f"💥 {p.name} is out of chips!", "power")
                hunter = self.pl(self.winners[0]) if self.winners and self.winners[0] != i else None
                if self.s.get("bounty") and hunter and not hunter.eliminated:
                    prize = self.s["chips"] // 10
                    hunter.g.chips += prize
                    r.add_log(f"🎯 Bounty! {hunter.name} collects {prize:,} for knocking out {p.name}.", "big")
        self.stage = "done"
        self.cue_at = time.time()
        r.turn = None
        if len(self.alive()) < 2:
            if not self.waiting_rebuy():
                return self.finish()
            # someone can still buy back in: give them a moment before the last player standing wins
            names = ", ".join(self.pl(i).name for i in self.waiting_rebuy())
            r.add_log(f"💸 {names} can buy back in — {int(REBUY_WAIT)}s before the game ends.", "power")
            r.deadline = time.time() + REBUY_WAIT
            return
        self.ready = set()
        # an all-in run-out is dealt slowly on the page: wait for it before the next hand
        slow = (5 - self.runout) * RUNOUT_STEP if getattr(self, "runout", None) is not None else 0
        r.deadline = time.time() + PAUSES[self.s.get("breather", 2)][1 if self.shown else 0] + slow

    def hot_streak(self):
        """🔥 Win three hands in a row on your own (a split pot breaks the run) for 5% of the starting chips."""
        if not self.s.get("streak"):
            return
        sole = self.winners[0] if len(self.winners) == 1 else None
        if sole is None or sole != self.streak_id:
            self.streak_id, self.streak_n = sole, 1 if sole else 0
        else:
            self.streak_n += 1
        if sole and self.streak_n >= 3 and self.pl(sole):
            prize = max(1, self.s["chips"] // 20)
            w = self.pl(sole)
            w.g.chips += prize
            self.streak_id, self.streak_n = None, 0
            self.room.add_log(f"🔥 Hot streak! {w.name} wins a third hand in a row and pockets {prize:,} extra.", "big")
            self.moment(f"🔥 {w.name}: hot streak, +{prize:,}", "gold", "cheer")

    def finish(self):
        alive = self.alive()
        if alive:
            w = self.pl(alive[0])
            self.room.finish(w, f"🏆 {w.name} takes every chip and wins Texas Hold'em!")
        else:
            self.room.finish(None, "Nobody has any chips left.")

    # -- actions

    def act(self, p, a):
        t = a.get("type")
        if "pokerTurn" in a and a.get("pokerTurn") != self.token():
            raise GameError("The table has moved on. Try again.")
        if t == "next":
            return self.next_please(p)
        if t == "rebuy":
            return self.rebuy(p)
        if p.id not in self.seats or p.eliminated:
            raise GameError("You're out of this game.")
        if t == "show":
            return self.show(p)
        if self.stage == "done":
            raise GameError("The next hand is being dealt.")
        self.require_turn(p)
        to_call = self.cur_bet - p.g.bet
        if t == "fold":
            return self.fold(p)
        if t == "check":
            if to_call > 0:
                raise GameError(f"You need to call {to_call:,} or fold.")
            return self.check(p)
        if t == "call":
            if to_call <= 0:
                return self.check(p)
            return self.call(p)
        if t == "raise":
            to = a.get("to")
            if not isinstance(to, int) or isinstance(to, bool):
                raise GameError("Bad raise.")
            return self.raise_to(p, to)
        if t == "allin":
            return self.raise_to(p, p.g.bet + p.g.chips)
        raise GameError("Unknown action.")

    def show(self, p):
        """Everyone else folded: the winner may turn their cards over anyway."""
        if self.stage != "done" or self.shown or self.live() != [p.id]:
            raise GameError("Only a winner whose rivals all folded can show their cards.")
        self.shown[p.id] = {"cards": p.g.cards, "hand": "shown"}
        self.room.add_log(f"🙂 {p.name} shows {' '.join(map(pretty, p.g.cards))}.", "question")

    def rebuy(self, p):
        if not self.can_rebuy(p):
            raise GameError("You can't buy back in right now.")
        p.g.rebuys -= 1
        p.g.chips = self.s["chips"]
        p.g.cards, p.g.bet, p.g.put = [], 0, 0
        p.g.folded = p.g.allin = False
        p.eliminated = False
        self.room.add_log(f"💸 {p.name} buys back in for {self.s['chips']:,} chips!", "big")
        if self.stage == "done" and len(self.alive()) >= 2:  # the table was waiting: deal soon
            soon = time.time() + 1.5
            self.room.deadline = min(self.room.deadline, soon) if self.room.deadline else soon

    def note(self, p, text, kind="info"):
        self.last_act[p.id] = text
        self.room.add_log(f"{p.name} {text}.", kind)

    def fold(self, p):
        p.g.folded = True
        self.note(p, "folds")
        self.after_action(p)

    def check(self, p):
        self.mark_acted(p)
        self.note(p, "checks")
        self.after_action(p)

    def call(self, p):
        paid = self.put_in(p, self.cur_bet - p.g.bet)
        self.mark_acted(p)
        self.note(p, f"calls {paid:,}" + (" (all-in)" if p.g.allin else ""))
        self.after_action(p)

    def raise_to(self, p, to):
        most = p.g.bet + p.g.chips
        if to > most or to <= p.g.bet:
            raise GameError("Choose an amount within your stack.")
        if to <= self.cur_bet:
            if to == most:
                return self.call(p)
            raise GameError("A raise must increase the current bet.")
        if not self.can_raise(p):
            raise GameError("Betting has not reopened for you.")
        raise_by = to - self.cur_bet
        if raise_by < self.min_raise and to != most:
            raise GameError(f"Raise to at least {self.cur_bet + self.min_raise:,} (or go all-in).")
        self.put_in(p, to - p.g.bet)
        opening = self.cur_bet == 0
        if raise_by >= self.min_raise:
            self.min_raise = raise_by
        self.mark_acted(p)  # migrate legacy state before moving the price
        self.cur_bet = self.acted_at[p.id] = to
        word = "bets" if opening else "raises to"
        self.note(p, f"{word} {to:,}" + (" (all-in!)" if p.g.allin else ""), "question")
        self.after_action(p)

    def next_please(self, p):
        """▶ Next hand: once every person still in the game has asked, the next hand starts right away."""
        r = self.room
        if self.stage != "done" or r.phase != "playing" or len(self.alive()) < 2:
            raise GameError("The next hand is on its way.")
        if p.id not in self.alive():
            raise GameError("You're not in the next hand.")
        self.ready = getattr(self, "ready", set()) | {p.id}
        people = [i for i in self.alive() if not self.pl(i).bot]
        if all(i in self.ready for i in people):
            r.deadline = None
            self.new_hand()

    def on_timeout(self):
        if self.stage == "done":
            return self.new_hand()
        p = self.pl(self.room.turn)
        bank = getattr(p.g, "bank", 0)
        if bank > 0 and not p.bot:  # dip into the time bank before folding them
            use = min(BANK_STEP, bank)
            p.g.bank = bank - use
            self.room.deadline = time.time() + use
            return self.room.add_log(f"⏳ {p.name} is thinking: {use} s from the time bank ({p.g.bank} s left).", "power")
        self.room.add_log(f"⏰ {p.name} ran out of time.", "power")
        if self.cur_bet - p.g.bet > 0:
            self.fold(p)
        else:
            self.check(p)

    def on_leave(self, p):
        r = self.room
        r.add_log(f"{p.name} left the table.")
        was_turn = r.turn == p.id
        p.eliminated = True
        if self.streak_id == p.id:  # 🔥 a run doesn't outlive its player
            self.streak_id, self.streak_n = None, 0
        if self.stage != "done" and p.id in self.in_hand:
            p.g.folded = True
            if not hasattr(self, "dead_puts"):
                self.dead_puts = {}
            self.dead_puts[p.id] = p.g.put
            self.dead += p.g.put  # the room removes the player next; their chips stay in the pot
            self.in_hand.remove(p.id)
            if len(self.alive()) < 2:
                return self.payout() if len(self.live()) == 1 else self.finish()
            if len(self.live()) == 1:
                return self.payout()
            if was_turn:
                return self.after_action(p)
            if len(self.can_act()) <= 1:
                return self.after_action(p)
        elif len(self.alive()) < 2:
            self.finish()

    # -- what each player sees

    def meta(self, p):
        if not hasattr(p.g, "chips"):
            return ""
        tag = " · folded" if p.g.folded and self.stage != "done" else " · all-in" if p.g.allin and self.stage != "done" else ""
        return f"💰{p.g.chips:,}{tag}"

    def final_scores(self):
        return {i: self.pl(i).g.chips for i in self.seats if self.pl(i)}

    def view(self, p):
        seats = []
        for i in self.seats:
            o = self.pl(i)
            if not o:
                continue
            seats.append({
                "id": i, "chips": o.g.chips, "bet": o.g.bet, "put": o.g.put, "folded": o.g.folded, "allin": o.g.allin,
                "out": o.eliminated, "inHand": i in getattr(self, "in_hand", []), "last": self.last_act.get(i, ""),
                "button": i == self.seats[self.dealer], "sb": i == getattr(self, "sb_id", None), "bb": i == getattr(self, "bb_id", None),
            })
        mine = p.id in self.seats and not p.eliminated
        me = p.g if mine else None
        sb, bb = self.blinds() if self.hand_no else BLINDS[0]
        return {"holdem": {
            "cueAge": max(0, time.time() - getattr(self, "cue_at", 0)) if p.id in self.room.players else None,
            "stage": self.stage, "hand": self.hand_no, "board": self.board,
            "pot": sum(self.payouts.values()) if self.stage == "done" and getattr(self, "payouts", None)
                   else self.pot() if self.hand_no else 0,
            "seats": seats, "blinds": [sb, bb], "pace": self.s["pace"], "curBet": self.cur_bet if self.hand_no else 0,
            "shown": self.shown, "result": self.result, "actionKey": self.token(),
            "canRaise": bool(me and self.stage != "done" and self.room.turn == p.id and self.can_raise(p)),
            "payouts": getattr(self, "payouts", {}), "winningCards": getattr(self, "winning_cards", {}), "runout": getattr(self, "runout", None),
            "best5": getattr(self, "best5", []), "winners": getattr(self, "winners", []), "ready": sorted(getattr(self, "ready", ())) if self.stage == "done" else [],
            "canShow": self.stage == "done" and not self.shown and self.live() == [p.id] and self.room.phase == "playing",
            "history": [{"n": e["n"], "board": e["board"], "result": e["result"], "shown": e["shown"],
                         "mine": e["cards"].get(p.id, [])} for e in getattr(self, "history", [])],
            "myCards": p.g.cards if p.id in self.seats and hasattr(p.g, "cards") else [],
            "myHand": describe(p.g.cards + list(self.board)) if p.id in self.seats and getattr(p.g, "cards", None) else "",
            "myOdds": self.my_odds(p),
            "myCat": evaluate(p.g.cards + list(self.board))[0] if p.id in self.seats and getattr(p.g, "cards", None) else None,
            "toCall": max(0, self.cur_bet - me.bet) if me and self.stage != "done" else 0,
            "minRaise": min(self.cur_bet + self.min_raise, me.bet + me.chips) if me and self.stage != "done" else 0,
            "minFullRaise": self.cur_bet + self.min_raise if me and self.stage != "done" else 0,
            "maxRaise": me.bet + me.chips if me else 0, "myBet": me.bet if me else 0,
            "bank": getattr(p.g, "bank", 0) if mine and self.room.settings.get("timer") else None,
            "canRebuy": self.can_rebuy(p), "rebuysLeft": getattr(p.g, "rebuys", 0) if p.id in self.seats else 0,
            "rebuyWait": self.stage == "done" and len(self.alive()) < 2,
        }}

    def peek(self, p, a):
        """🎓 Practice: a made-up spot, then what it was worth. Nothing here touches the table or the room."""
        if a.get("what") != "practice":
            raise GameError("No hint right now.")
        seed, choice = a.get("seed"), a.get("choice")
        if seed is None:
            return practice(random.randrange(1_000_000_000))
        if type(seed) is not int or not 0 <= seed < 1_000_000_000 or choice not in ("fold", "call", "raise"):
            raise GameError("Pick fold, call or raise.")
        return practice(seed, choice)

    # -- bots: equity from their own cards and the board only, against pot odds

    def bot_ready(self):
        return self.stage != "done" and super().bot_ready()

    def my_odds(self, p):
        """With the 📊 option on: this player's rough share of the pot (0-100) from their own two cards and the
        board against the hands still in, as the bots judge it. Worked out once per street and table size."""
        if not self.s.get("odds") or self.stage == "done" or p.id not in self.seats:
            return None
        cards = getattr(p.g, "cards", None)
        if not cards or p.g.folded or p.id not in getattr(self, "in_hand", []):
            return None
        opponents = len(self.live()) - 1
        if opponents < 1:
            return None
        key = (self.hand_no, tuple(self.board), opponents)
        memo = getattr(p.g, "odds_memo", None)
        if not memo or memo[0] != key:
            # seeded by the situation, so a re-render can't show a different number for the same spot
            rng = random.Random(hash((tuple(cards), key)))
            memo = p.g.odds_memo = (key, round(100 * equity(list(cards), list(self.board), opponents, 300, rng)))
        return memo[1]

    def bot_turn(self, p):
        level = p.bot
        opponents = len(self.live()) - 1
        trials = {"easy": 60, "normal": 220, "hard": 450}[level]
        eq = equity(p.g.cards, self.board, max(1, opponents), trials, random)
        if level == "easy":
            eq += random.uniform(-0.15, 0.15)
        to_call = self.cur_bet - p.g.bet
        committed = min(p.g.chips, to_call)
        ceiling = p.g.put + committed
        pot = self.pot()
        contestable = sum(min(self.pl(i).g.put, ceiling) for i in self.in_hand) + getattr(self, "dead", 0)
        odds = committed / (contestable + committed) if committed else 0
        style = (self.seats.index(p.id) + self.room.game_no) % 3
        aggression = (0.88, 1.0, 1.12)[style]
        fair = 1 / (opponents + 1)  # an average hand's share
        strong = eq > max(0.5, fair * {"easy": 2.2, "normal": 1.8, "hard": 1.6}[level]) / aggression
        bluff = level != "easy" and to_call == 0 and random.random() < {"normal": 0.06, "hard": 0.12}[level] * aggression and opponents <= 2
        if (strong or bluff) and self.can_raise(p):
            frac = random.choice([0.5, 0.75, 1.0]) if level != "easy" else 1.0
            to = self.cur_bet + max(self.min_raise, int(pot * frac * aggression))
            if level == "hard" and eq > 0.85 and self.stage == "river":
                to = p.g.bet + p.g.chips  # shove the nuts on the river
            # don't keep re-raising forever: past three bets, just call strong hands
            if self.cur_bet >= 8 * self.blinds()[1] and eq < 0.8:
                return self.call(p) if to_call else self.check(p)
            return self.raise_to(p, min(to, p.g.bet + p.g.chips))
        margin = {"easy": -0.08, "normal": 0.0, "hard": 0.03}[level]
        if to_call == 0:
            return self.check(p)
        if eq >= odds + margin:
            return self.call(p)
        return self.fold(p)
