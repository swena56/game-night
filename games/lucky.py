"""Lucky Letters: a TV-style word show. Spin the prize wheel, call letters, solve the hidden phrase.

A match follows a running order (lucky_rounds.py): a Toss-Up, then puzzles of different kinds, each on its own wheel, a
finale for everyone and a Bonus Round for the winner. The Classic format is the original game: one wheel, no extras.

The rules decide everything here and at once; the screens play it back in their own time. Each step leaves public
events (ev) that say what happened, for the lights, the sounds and the host: neither they nor the view ever hold anything
hidden. The computer players (lucky_bots.py) get the same public picture and nothing more.

Wedges: cash, 💀 Bankrupt ("bust" in the code: lose your round bank, vacation card and turn), ⛔ Skip, 🎁 Wild (a free letter, and one
more in the Bonus Round), ⚡ Jackpot (call right and win the growing pot),
❓ Mystery (take the sure money or open it), 🎟️ Free Spin (call a letter, then spin again: a ticket saves your turn once),
🏝️ Vacation ("trip": a card that pays if you solve), 💰 Boost (the Jackpot Round's pot). Vowels are bought, never spun. Once every
consonant in the phrase is up the wheel is locked: buy a vowel or solve. Solve on your turn to bank your round
winnings (at least 1000). Most points after the last round wins."""
import base64
import random
import re
import time

from . import lucky_bots as bots
from .base import Game, GameError
from .lucky_bots import CONSONANTS, FREQ, VOWELS, norm
from .lucky_puzzles import FACTS, HINTS, PACKS, PUZZLES
from .lucky_rounds import (BONUS_PICKS, FREE_AGAIN, FREE_EACH, GRAND, KINDS, NIGHTS, POT_BOOST, POT_START, POT_STEP, PRIZES, ROUND_SAFE, ROUND_WIN,
                           STAKES_MIN, TOSS_PRIZE, TRIP_EACH, TRIP_FROM, TRIP_TO, TRIPS, WHEELS, running_order)

bots.learn(ph for phs in PUZZLES.values() for ph in phs)

# the Classic format's wheel (the show's own are in lucky_rounds.py)
WEDGES = [500, 600, "bust", 2500, 700, "trip", 800, 500, "wild", 900, 600, "skip",
          900, 700, "free", 800, "mystery", 500, "bust", 800, 700, 600, "jackpot", 600]
TOP_AT, TOP_DOLLARS, TOP_RISING = 3, (2500, 3500, 3500, 5000), 2000   # its Top Dollar puzzle by puzzle; one figure when the stakes rise
WEDGE_LABEL = {"bust": "BANKRUPT", "skip": "⛔ SKIP", "wild": "🎁 WILD", "jackpot": "⚡ JACKPOT", "vowel": "✨ VOWEL",
               "peek": "🔍 PEEK", "mystery": "❓ MYSTERY", "free": "🎟️ FREE SPIN", "trip": "🏝️ VACATION", "boost": "💰 BOOST"}
SPIN_SECS = 4.0        # a medium spin; how hard the wheel is flicked makes it 3.2 to 4.8 s
SPIN_MIN, SPIN_VARY = 3.2, 1.6
SOLVE_MIN = 1000
MIND_READER = 500  # 🔮 solving with at least half of the letters still hidden
VOWEL_COST = 250   # with the Buy-a-vowel setting, paid from your round bank
REVEAL_SECS = 4.5  # a solved puzzle stays up (and is celebrated) before the next round
# #2161 more fun
VOTE_SECS = 10.0       # the category vote
SPEED_START, SPEED_DROP, SPEED_MIN, SPEED_TICK = 2500, 80, 300, 2.2   # ⚡ race round: the prize shrinks every second
TOSS_TICK, TOSS_LEAD = 1.6, 5   # 🔔 toss-up: a letter every so often, once the title and the round's card have gone
RISK, RISK_SECS = 200, 6.0   # 🎲 the trailing player may pay for one more spin
MYSTERY_WIN, MYSTERY_LOSE = 1500, 500
MYSTERY_SAFE = 500     # …or take this and don't flip
LOCK_BASE, LOCK_EARLY = 250, 500   # 🔒 a right answer locked in while waiting: 250, plus up to 500 for an early one
STAKES = {2: [1, 2], 3: [1, 1.5, 2], 5: [1, 1, 1.5, 1.5, 2], 7: [1, 1, 1.5, 1.5, 1.5, 2, 2]}   # 📈 cash wedges, puzzle by puzzle
PURE_BONUS = 300       # 🧘 solved without buying a vowel
STREAK_STEP = 250      # 🔥 consecutive solves
WAGER_SECS, FINAL_SECS = 15.0, 30.0
PICK_POINTS, PICK_CAP, HOT_BONUS = 150, 450, 250
GRAND_TICK, GRAND_START, GRAND_DROP, GRAND_MIN = 3, 3000, 250, 750
FINAL_GIVEN = "RSTLNE"
GUESS_SECS = 30.0      # the time to guess: a letter (see the "clock" setting), an answer after a buzz, a solve in a Speed Round
BONUS_SPIN, BONUS_PICK, BONUS_SECS = 20.0, 30.0, 30.0
RUN_THINK, RUN_SPIN = .65, .8   # a computer player's later moves in one turn: quicker to think, a shorter spin
# ⏱ how a show is paced: (spins, the pause on a solved puzzle, the bots' thinking, a toss-up's letters)
PACE = {"quick": (.75, 2.6, .55, 1.2), "show": (1, REVEAL_SECS, 1, TOSS_TICK), "cinema": (1.3, 6.5, 1.25, 1.9)}
LENGTHS = {"tossup": (9, 22), "race": (12, 26), "speed": (15, 34), "grand": (10, 26), "bonus": (7, 16)}   # letters that suit a round
STYLES = {"podium": ("classic", "chrome", "neon", "candy", "royal"), "ring": ("none", "bulbs", "stars", "laurel", "crown")}
PACK_CODE = "LL1-"     # what a wrapped-up pack of puzzles starts with
RECENT = {}            # name -> phrases that person met lately in any room here (until the server restarts)
_RARE = set("JKQXZVWY")


def difficulty(phrase):
    """#937: a rough tier for a phrase: short phrases with common letters are easy, long ones full of different
    and rare letters are hard. 1 easy, 2 medium, 3 hard."""
    letters = [c for c in phrase if c.isalpha()]
    score = len(set(letters)) + 2 * len(set(letters) & _RARE) + len(phrase.split()) - 0.15 * len(letters)
    return 1 if score < 9 else 2 if score < 13 else 3


def tidy(text):
    """A phrase as the board shows it: capitals, single spaces, and only the punctuation there are panels for."""
    text = re.sub(r"[\u2018\u2019`]", "'", re.sub(r"[\u2013\u2014]", "-", str(text).upper()))
    return " ".join(re.sub(r"[^A-Z '&!?,.-]", "", text).split())


def read_pack(text, p=None):
    """📝 A room's own puzzles: one phrase a line. A line that starts with # (or ends with a colon) names the category of
    the lines under it. Or a pack code from a friend: the same list, wrapped up so that whoever pastes it doesn't read the
    answers. Whoever typed the list in knows them, and can't solve (Lucky.wrote_it)."""
    text = str(text or "").strip()
    wrapped = text.startswith(PACK_CODE)
    if wrapped:
        try:
            text = base64.urlsafe_b64decode(text[len(PACK_CODE):][:12000] + "==").decode()[::-1]
        except (ValueError, UnicodeDecodeError):
            raise GameError("That pack code is damaged. Copy the whole code.") from None
    if len(text) > 6000:
        raise GameError("That's too long: up to 80 puzzles in a pack.")
    out, cat = [], "Our pack"
    for n, line in enumerate(text.splitlines(), 1):
        line = line.strip()
        if line.startswith("#") or line.endswith(":"):
            cat = " ".join(line.strip("#: ").replace("📝", "").split())[:28] or "Our pack"
            continue
        ph = tidy(line)
        words = norm(ph).split()
        if not line:
            continue
        if not 4 <= sum(map(len, words)) or len(ph) > 40:
            raise GameError(f"Line {n}: a puzzle needs 4 to 40 letters.")
        if max(map(len, words)) > 14:
            raise GameError(f"Line {n}: the board has room for words of up to 14 letters.")
        if norm(ph) not in {norm(q) for _, q in out}:
            out.append((cat, ph))
    if len(out) < 5:
        raise GameError("A pack needs at least 5 puzzles, one on each line.")
    if len(out) > 80:
        raise GameError("That's too long: up to 80 puzzles in a pack.")
    return {"puzzles": out, "by": None if wrapped or not p else p.id, "who": p.name if p else ""}


class Lucky(Game):
    id = "lucky"
    solo_bots = 2
    category = "words"
    howto = [
        "Spin the wheel, then call a consonant. Each time it appears, you earn the wedge's value.",
        "Right? Keep going: spin again, buy a vowel or solve. Wrong or already called? The next player is up.",
        "Solve on your turn to bank your round winnings (at least 1,000). Only the solver keeps them. Most money at the end wins.",
        f"Vowels cost {VOWEL_COST} from your round bank. They are never on the wheel: when no consonants are left, buy one or solve. 💀 BANKRUPT wipes the bank and ends your turn; ⛔ SKIP just ends it.",
        "🎬 The Game Show runs a different kind of round each time, on its own wheel: the round's card says what's special.",
        "🔔 Toss-Up: letters turn over by themselves. Buzz in, then fill in the answer: one try each.",
        f"🎟️ FREE SPIN: call a letter for {FREE_EACH} each, then spin again. Even a wrong letter keeps your turn; after a right one the ticket saves it later, once. 🏝️ VACATION: call right to pick up the card, then solve to win it.",
        "🎁 WILD turns over a free letter, and adds one more letter in the Bonus Round if you win the show. ⚡ JACKPOT wins the pot.",
        f"❓ MYSTERY: call right, then take {MYSTERY_SAFE} or open it for +{MYSTERY_WIN:,} or −{MYSTERY_LOSE} (more in a Mystery Round).",
        f"While you wait: predict the next right letter for {PICK_POINTS}, or 🔒 lock in the answer once a puzzle for {LOCK_BASE} to {LOCK_BASE + LOCK_EARLY}.",
        f"Extras: three right letters in a turn +{HOT_BONUS}, solving with half the letters hidden +{MIND_READER}, no vowels bought +{PURE_BONUS}.",
        "Grand Finale: everyone gets one private guess in 30 seconds, and every letter that turns over cuts the prize. "
        "Then the winner plays the Bonus Round: R, S, T, L, N and E are given, and they add three consonants and a vowel.",
    ]
    name = "Lucky Letters"
    icon = "🔡"
    blurb = "A game show for your living room: spin the wheel, call letters and solve the hidden phrase before your rivals do."
    badges = {**Game.badges,
              "mind_reader": ("🔮", "Mind reader", "Solve a puzzle with half its letters or more still hidden"),
              "buzzer": ("🔔", "Quick on the buzzer", "Win a Toss-Up"),
              "jackpot": ("💰", "Jackpot!", "Win a pot of 2,000 or more"),
              "nerves": ("❓", "Nerves of steel", "Open a mystery with 1,000 or more in your round bank, and win it"),
              "holiday": ("🏝️", "Bon voyage", "Win a vacation"),
              "multi": ("✨", "Four at once", "Turn over four or more letters with one call"),
              "bounce": ("💪", "Bounce back", "Go bankrupt, then solve that very puzzle"),
              "big_round": ("💎", "Big money", "Bank 5,000 or more from one puzzle"),
              "on_a_roll": ("🔥", "On a roll", "Solve three puzzles in a row in one show"),
              "sweep": ("🧹", "Clean sweep", "Solve every puzzle of a show of three or more"),
              "sharp": ("🎯", "Not a letter wrong", "Win a show with five or more calls and no wrong letter"),
              "comeback": ("🚀", "Comeback", "Win after going into the last puzzle in last place"),
              "bonus": ("🌟", "Grand prize", "Win the Bonus Round"),
              "along": ("🛋️", "Would've won it", "Solve the Bonus Round puzzle while someone else plays it")}
    min_players = 2
    max_players = 6
    record_defaults = {"mode": "classic", "pack": "all", "vote": False, "speed": False, "final": False, "teams": False, "bust": True,
                       "stakes": False, "lineup": "classic", "bonus": False, "pace": "show", "daily": False}   # #2161
    setting_notes = {"mode": {"show": "A running order of different rounds, predictions, hot streaks, a finale for everyone and a Bonus Round.",
                              "classic": "The original game: one wheel, paid retries, and the last puzzle ends it."}}
    settings_when = {k: {"mode": ["show"]} for k in ("lineup", "bonus", "daily")}

    @classmethod
    def info(cls):
        """What never changes goes to each screen once: the kinds of round, the prizes and the trips."""
        return {**super().info(), "kinds": {k: list(v) for k, v in KINDS.items()}, "prizes": {k: list(v) for k, v in PRIZES.items()}, "trips": {k: list(v) for k, v in TRIPS.items()}}
    settings_schema = {
        "mode": ("Format", [("show", "🎬 Game Show"), ("classic", "🎡 Classic")], "show"),
        "rounds": ("Length", [(1, "1 puzzle: a quick one"), (2, "2 puzzles"), (3, "3 puzzles"), (5, "5 puzzles"), (7, "7 puzzles: the long show")], 3),
        "lineup": ("🎬 Rounds", [("show", "The full show: a different kind each time"), ("mix", "🎲 Surprise me"), ("classic", "🎡 Classic rounds only"),
                                ("stakes", "🔥 High Stakes night"), ("jackpot", "💰 Jackpot night"), ("mystery", "❓ Mystery night"), ("speed", "⚡ Speed night")], "show"),
        "level": ("Puzzles", [("mixed", "🎲 Mixed"), ("easy", "🙂 Easier"), ("hard", "🧠 Harder")], "mixed"),   # #937
        "pack": ("📦 Puzzle pack", [(k, v[0]) for k, v in PACKS.items()] + [("custom", "📝 Our own pack")], "all"),
        "pace": ("⏱ Pace", [("quick", "⚡ Quick: short spins, short pauses"), ("show", "🎬 Show"), ("cinema", "🎥 Cinematic: long spins, big reveals")], "show"),
        "daily": ("📅 Show", [(False, "🎲 A new show"), (True, "📅 Today's show (UTC, the same puzzles and wheel for everyone)")], False),
        "clock": ("Time to call a letter", [(0, "No limit"), (10, "10 s"), (15, "15 s"), (20, "20 s"), (30, "30 s")], 30),
        "buy": ("Buy a vowel", [(True, f"💰 On ({VOWEL_COST} from your round)"), (False, "Off: consonants only, then solve")], True),
        "stakes": ("📈 Rising stakes", [(True, "On: cash wedges pay up to double by the last puzzle"), (False, "Off: the same every puzzle")], True),
        "final": ("🏆 Finale", [(False, "Grand Finale: one private guess each (Game Show)"), (True, "🏁 Final Wager: bet your winnings on one last puzzle"),
                               ("none", "None: the last puzzle ends it")], False),
        "bonus": ("🌟 Bonus Round", [(True, "On: the winner plays one last puzzle for a prize"), (False, "Off")], True),
        "vote": ("🗳 Category vote", [(False, "Off"), (True, "On: vote on each puzzle's category")], False),
        "speed": ("🏎️ Race ending", [(False, "Off"), (True, "On: the last puzzle fills itself in, anyone can solve")], False),
        "teams": ("👥 Teams", [(False, "Off"), (True, "On: partners across the table (4 or 6 players)")], False),
        "bust": ("💀 Bankrupt wedges", [(True, "On"), (False, "Off: a low-pressure wheel")], True),
    }

    # what a show that was saved before these existed plays on with
    kind = "classic"
    big = daily = bonus_on = chance = comeback = False
    opener = finale = bonus = attempt = thought = buzzer = prize = lead = None
    run = 0   # right letters a computer player has called in this turn
    pot = rate = idle = ev_seq = buzz_at = 0
    tick, today = SPEED_TICK, ""

    def __setstate__(self, st):   # rooms saved before #2161 and before the game show
        old = "events" not in st
        for k, v in {"show": False, "grand_results": None, "pick_total": {}, "hot_total": {}, "picks": {}, "pick_won": {}, "hits": 0,
                     "wedges": list(WEDGES), "streak": {"by": None, "n": 0}, "spin_log": [], "deciding": None, "teams": 0, "final_stage": None,
                     "wagers": {}, "final_guess": {}, "bought": set(), "risked": set(), "locked": set(), "wrong": set(), "bust_in": set(), "wilds": set(),
                     "stakes": [1], "locks": {},   # a game saved before 📈 / 🔒 plays on without rising stakes
                     "events": [], "tickets": {}, "trips": {}, "stats": {}, "ideas": {}, "skips": set(), "fast": set(), "trailing": set(), "played": []}.items():
            st.setdefault(k, v)
        self.__dict__.update(st)
        # Steal and Buzz have left the wheel: a game saved with them plays on with cash in their place
        self.wedges = [500 if w in ("steal", "buzz") else w for w in self.wedges]
        if self.stage == "buzz":
            self.stage, self.buzzer = "spin", None
        if old:
            self.kinds = ["classic"] * self.s["rounds"]
            if self.s.get("speed") and self.s["rounds"] > 1:
                self.kinds[-1] = "race"
            self.kind = {"grand": "grand", "results": "grand", "wager": "wager", "final": "wager"}.get(self.stage, self.kinds[max(0, self.round - 1)])
            self.prng = self.wrng = self.rng
            self.finale = "wager" if self.s.get("final") is True else "grand" if self.show else None

    # -- the show

    def start(self, seated, rng):
        self.rng = rng
        s, r = self.s, self.room
        self.show = s.get("mode") == "show"
        style = s.get("lineup", "classic") if self.show else "classic"
        self.big = style != "classic"                 # the show's own wheels
        self.today = time.strftime("%Y-%m-%d", time.gmtime())
        self.daily = bool(self.show and s.get("daily") and s.get("pack") != "custom")
        seed = f"lucky {self.today} {style} {s['rounds']} {s.get('level')} {s.get('pack')}"
        self.prng = random.Random(seed) if self.daily else rng             # the puzzles, their order and the prizes
        self.wrng = random.Random(seed + " wheel") if self.daily else rng   # where the wheel stops
        self.seats = [p.id for p in seated]
        self.total = {p.id: 0 for p in seated}
        self.bank = {p.id: 0 for p in seated}
        self.events, self.ev_seq = [], 0
        self.grand_results = self.bonus = self.last_answer = self.deciding = self.final_stage = self.spin = self.prize = None
        self.pick_total, self.pick_won, self.hot_total, self.tickets, self.stats, self.ideas = {}, {}, {}, {}, {}, {}
        self.wagers, self.final_guess, self.locks, self.trips = {}, {}, {}, {}
        self.skips, self.fast, self.trailing, self.wilds = set(), set(getattr(r, "lucky_fast", ())), set(), set()
        self.played, self.lead, self.winner_ids = [], None, []
        self.team_results = self.finale_standings = None
        self.spin_log, self.spin_seq, self.idle, self.jackpot = [], 0, 0, 1000
        self.streak = {"by": None, "n": 0}
        self.attempt = self.buzzer = None
        self.reset_turn()
        self.starter = rng.randrange(len(seated))
        self.rot_n = len(seated)   # #1669: the round-starter rotation is fixed at the match's own seat count
        self.stakes = list(STAKES.get(s["rounds"], [1])) if s.get("stakes") else [1]
        self.teams = len(seated) // 2 if s.get("teams") and len(seated) in (4, 6) else 0
        self.finale = "wager" if s.get("final") is True else "grand" if self.show and not s.get("final") else None
        self.bonus_on = bool(self.show and s.get("bonus"))
        # the running order, and a puzzle for each part of it
        self.kinds = running_order(style, s["rounds"], self.prng)
        if s.get("speed") and s["rounds"] > 1:
            self.kinds[-1] = "race"
        opens = self.show and style in ("show", "mix")
        self.recent = set() if self.daily else {ph for p in seated if not p.bot for ph in RECENT.get(p.name.casefold(), ())}
        stock, used = self.stock(s["rounds"] + opens), []
        if opens:
            used.append(self.draw(stock, used, "tossup", 0))
        for k, kind in enumerate(self.kinds):
            used.append(self.draw(stock, used, kind, k / max(1, s["rounds"] - 1)))
        self.opener, self.queue = (used[0], used[1:]) if opens else (None, used)
        self.met(used)
        prizes = self.prng.sample(sorted(PRIZES), len(PRIZES))
        self.prizes = [prizes[k % len(prizes)] if kind == "prize" else None for k, kind in enumerate(self.kinds)]
        # custom room puzzles take the place of the last queued rounds (#2161.15)
        custom = [c for c in getattr(r, "lucky_custom", []) if not c.get("used") and not self.daily]
        for k, c in enumerate(custom[: max(0, len(self.queue) - 1)]):
            self.queue[len(self.queue) - 1 - k] = ("📝 Room puzzle", c["phrase"])
            c["used"] = True
        self.round = 0
        self.kind = self.kinds[0]
        self.wedges = self.wheel(self.kind)
        self.ev("show")
        if self.daily:
            r.add_log(f"📅 Today's show ({self.today} UTC): the same puzzles and the same wheel for everyone who plays it.", "info")
        if self.opener:
            self.start_toss()
        else:
            self.new_round()

    def ev(self, k, **data):
        """Something the whole table saw happen, for the screens to play: lights, sounds, the host's line."""
        self.ev_seq += 1
        self.events = self.events[-11:] + [{"id": self.ev_seq, "k": k, **data}]

    def count(self, pid, key, n=1):
        """A line of the post-show report."""
        row = self.stats.setdefault(pid, {})
        row[key] = row.get(key, 0) + n

    def most(self, pid, key, n):
        row = self.stats.setdefault(pid, {})
        row[key] = max(row.get(key, 0), n)

    def pace(self, k):
        return PACE.get(self.s.get("pace"), PACE["show"])[k]

    def hurry(self):
        """⏩ everyone at the table asked the computer players to get on with it."""
        live = [p for p in self.room.contenders() if not p.bot]
        return bool(live) and all(p.id in self.fast for p in live)

    def reveal_secs(self):
        return min(2.4, self.pace(1)) if self.hurry() else self.pace(1)

    def mind(self, p):
        return bots.Mind(p.name, p.bot or "normal")

    def all_in(self):
        """🔒 every person still in this puzzle has locked in an answer (or wrote it): nobody is left to wait for."""
        live = [p for p in self.room.contenders() if not p.bot]
        return self.stage not in ("solved", "results") and any(p.id in self.locks for p in live) and all(p.id in self.locks or self.wrote_it(p) for p in live)

    def bot_wait(self, lo, hi=None, drama=False):
        """When the bot on turn moves next: its own quickness, the room's pace, and in no time if everyone's in a hurry.
        After its first right letter it gets on with it, but for the moments that want a pause (drama)."""
        p = self.room.players.get(self.room.turn)
        wait = random.uniform(lo, hi or lo) * self.pace(2) * (self.mind(p).quick if p and p.bot else 1)
        if self.hurry() or self.all_in():
            wait *= .3
        elif self.run and not drama:
            wait = max(wait * RUN_THINK, min(wait, .7))   # (the letters need a moment to turn over)
        self.room.bot_at = time.time() + wait

    def turn_clock(self):
        t = self.room.settings["timer"]
        self.room.deadline = time.time() + t if t else None
        self.thought = None

    def letter_clock(self):
        """After a spin lands on a letter wedge: this game's own clock, else the room's turn timer (#63)."""
        t = self.s.get("clock") or self.room.settings["timer"]
        self.room.deadline = time.time() + t if t else None

    # -- the puzzles

    def pool(self, cats=None):
        key = self.s.get("pack", "all")
        if key == "custom":
            own = getattr(self.room, "lucky_pack", None)
            if own and len(own["puzzles"]) >= 2:
                return [(c, ph) for c, ph in own["puzzles"] if cats is None or c in cats]
            key = "all"
        names = PACKS.get(key, PACKS["all"])[1]
        choices = [(cat, phrase) for cat, phrases in PUZZLES.items() for phrase in phrases
                   if (names is None or cat in names) and (cats is None or cat in cats)]
        # The daily answer can already be known to anyone in the room.
        if len(choices) > 6:
            daily = self.daily_puzzle()[1][1]
            choices = [q for q in choices if q[1] != daily]
        return choices

    def stock(self, n, gone=(), given=""):
        """What to draw a match's puzzles from (gone: already played in it). Puzzles played in this room tonight are kept
        back on a rematch (so the 📚 archive never holds a puzzle that's on the board), until the pool runs low."""
        def usable(ph):
            return ph not in gone and (not given or any(c.isalpha() and c not in given for c in ph))

        pool, lv = [q for q in self.pool() if usable(q[1])], self.s.get("level", "mixed")
        if lv in ("easy", "hard"):
            tiered = [q for q in pool if (difficulty(q[1]) <= 2 if lv == "easy" else difficulty(q[1]) >= 2)]
            pool = tiered if len(tiered) >= n else pool
        if len(pool) < n:   # a short pack of your own: the rest of the show comes from the library
            have = {q[1] for q in pool} | {self.daily_puzzle()[1][1]}
            pool += [(c, ph) for c, phs in PUZZLES.items() for ph in phs if ph not in have and usable(ph)]
        if self.daily:
            return pool
        fresh = [q for q in pool if q[1] not in getattr(self.room, "lucky_seen", set())]
        if len(fresh) < n:
            archived = {e.get("answer") for e in getattr(self.room, "lucky_archive", [])}
            self.room.lucky_seen = set()
            fresh = [q for q in pool if q[1] not in archived]
            if len(fresh) < n:
                fresh = pool
        return fresh

    def draw(self, stock, used, kind="classic", at=.5):
        """One puzzle: a category the match hasn't had, nothing these people met lately, a length that suits the round,
        and easier early in the show than late (at: 0…1)."""
        cats, gone = {c for c, _ in used}, {ph for _, ph in used}
        (lo, hi), want, recent = LENGTHS.get(kind, (10, 30)), 1.2 + 1.6 * at, getattr(self, "recent", set())

        def cost(q):
            n = sum(map(str.isalpha, q[1]))
            given = sum(c in FINAL_GIVEN for c in q[1]) / n if kind in ("bonus", "wager") else 0   # R S T L N E mustn't give it away
            return (12 * max(0, given - .34) + 3 * (q[0] in cats) + 4 * (q[1] in recent) + abs(difficulty(q[1]) - want)
                    + max(0, lo - n, n - hi) / 4 + 2 * self.prng.random())
        return min([q for q in stock if q[1] not in gone] or stock, key=cost)

    def met(self, puzzles):
        """These have been played: not again in this room tonight, and not soon for these people."""
        r, phrases = self.room, [ph for _, ph in puzzles]
        r.lucky_seen = getattr(r, "lucky_seen", set()) | set(phrases)
        for i in self.seats:
            p = r.players.get(i)
            if p and not p.bot:
                if len(RECENT) > 500:
                    RECENT.pop(next(iter(RECENT)), None)
                RECENT[p.name.casefold()] = (RECENT.get(p.name.casefold(), ()) + tuple(phrases))[-240:]

    # -- money and wheels

    def stake(self):
        """📈 This puzzle's multiplier for the cash wedges."""
        if self.kind in ("tossup", "race", "grand", "wager", "bonus") or self.big and self.kind == "stakes":
            return 1   # no wheel, or one with the raise built in
        return self.stakes[min(max(self.round, 1), len(self.stakes)) - 1]

    def worth(self, w):
        """A wedge as it counts in this puzzle: cash is multiplied, the special ones stay as they are."""
        return int(w * self.stake()) if isinstance(w, int) else w

    def wheel(self, kind):
        """The wheel for a kind of round, with the house rules on it (#2161: no 💀 in a low-pressure game)."""
        if self.big or kind == "bonus":
            wheel, plain = list(WHEELS.get(kind, WHEELS["classic"])), 1000 if kind == "stakes" else 500
        else:
            wheel, plain, n = list(WEDGES), 500, max(1, self.round)
            wheel[TOP_AT] = TOP_RISING if self.s.get("stakes") else TOP_DOLLARS[min(n, len(TOP_DOLLARS)) - 1]
            if n == 2:
                wheel[15] = "mystery"   # the second puzzle has two of them
        return wheel if self.s.get("bust", True) else [plain if w == "bust" else w for w in wheel]   # (the wheel keeps its size)

    def mystery_terms(self, p):
        """(what opening it wins, what it can lose, the sure thing)"""
        if self.kind == "mystery" and self.big:
            return ROUND_WIN, self.bank.get(p.id, 0) if p else 0, ROUND_SAFE
        return MYSTERY_WIN, min(MYSTERY_LOSE, self.bank.get(p.id, 0)) if p else MYSTERY_LOSE, MYSTERY_SAFE

    def solve_min(self):
        return STAKES_MIN if self.big and self.kind == "stakes" else SOLVE_MIN

    def extras(self, pid):
        """What solving this puzzle pays on top of the round bank."""
        out = []
        if self.kind == "jackpot" and self.pot:
            out.append(["💰 The pot", self.pot])
        if self.prize:
            icon, name, value = PRIZES[self.prize]
            out.append([f"{icon} {name[0].upper() + name[1:]}", value])
        if pid in self.trips:
            icon, name, value, _ = TRIPS[self.trips[pid]]
            out.append([f"{icon} {name}", value])
        return out

    def team_of(self, pid):
        return self.seats.index(pid) % self.teams if self.teams and pid in self.seats else None

    def late_join(self, p):
        """Join with 0 points; turns come round in seat order."""
        self.seats.append(p.id)
        self.total[p.id] = 0
        self.bank[p.id] = 0

    # -- rounds & turns

    def new_round(self):
        self.mark_round()
        self.category, self.answer = self.queue[self.round]
        self.kind = self.kinds[self.round]
        self.prize = getattr(self, "prizes", [None] * 9)[self.round]
        self.round += 1
        live = {q.id: self.total[q.id] for q in self.room.contenders() if q.id in self.total}
        if self.round == self.s["rounds"] and live:   # who has a comeback to make
            self.trailing = {i for i, v in live.items() if v == min(live.values()) < max(live.values())}
        if self.s.get("vote") and not self.category.startswith("📝") and self.kind != "race" and not self.daily:
            return self.open_vote()
        self.start_puzzle()

    def open_vote(self):
        """#2161.1: three categories (from the pack) to vote on; the most votes picks the puzzle."""
        r = self.room
        cats = sorted({c for c, _ in self.pool()})
        self.vote_opts = self.rng.sample(cats, min(3, len(cats)))
        self.votes = {}
        self.clear_board()
        self.answer = ""
        for i in self.seats:
            q = r.players.get(i)
            if q and q.bot and not q.eliminated:
                loves = self.mind(q).loves
                self.votes[i] = next((c for c in self.vote_opts if c in loves), None) or self.rng.choice(self.vote_opts)
        self.stage = "vote"
        r.turn = None
        r.deadline = time.time() + VOTE_SECS
        self.ev("vote")
        r.add_log(f"🗳 Round {self.round}: vote for the category: {', '.join(self.vote_opts)}.", "big")
        self.check_vote()

    def check_vote(self, force=False):
        r = self.room
        humans = [i for i in self.seats if i in r.players and not r.players[i].bot and not r.players[i].eliminated]
        if not force and not all(i in self.votes for i in humans):
            return
        tally = {c: sum(1 for v in self.votes.values() if v == c) for c in self.vote_opts}
        top = max(tally.values()) if tally else 0
        pick = self.rng.choice([c for c in self.vote_opts if tally.get(c, 0) == top])
        seen = getattr(r, "lucky_seen", set())
        fresh = [q for q in self.pool([pick]) if q[1] not in seen] or self.pool([pick])
        self.category, self.answer = self.draw(fresh, [], self.kind, self.round / self.s["rounds"])
        self.met([(self.category, self.answer)])
        r.add_log(f"🗳 {pick} wins the vote ({top} vote{'s' if top != 1 else ''}).", "info")
        self.start_puzzle()

    def clear_board(self):
        """A clean board and empty banks: every puzzle starts from here."""
        self.reset_turn()
        self.pick_won = {}
        self.called = set()
        self.wrong = set()          # #933 wrong solves already tried this round
        self.wild_letter = None     # #927
        self.vowels_only = False    # #936
        self.bank = {i: 0 for i in self.seats}
        self.value = self.rate = self.pot = self.idle = 0
        self.wedge = self.attempt = self.thought = self.buzzer = self.fact = None
        self.chance = False
        self.bought = set()          # #2161.5 who bought a vowel this round
        self.risked = set()          # #2161.10 one risk spin each a round
        self.locked = set()          # wrong guesses on an open board
        self.run = 0
        self.locks = {}              # 🔒 answers locked in while waiting: pid -> {"guess", "bonus"}
        self.trips, self.ideas, self.bust_in, self.skips = {}, {}, set(), set()

    def start_puzzle(self):
        r = self.room
        self.clear_board()
        self.wedges = self.wheel(self.kind)
        first = r.players.get(self.lead or self.seats[(self.starter + self.round - 1) % getattr(self, "rot_n", len(self.seats))])
        self.lead = None   # (whoever won the Toss-Up spins first, once)
        if not first or first.eliminated:
            first = r.contenders()[0]
        if self.kind == "race":
            return self.start_speed()
        if self.kind == "jackpot":
            self.pot = POT_START
        self.ev("round", kind=self.kind, n=self.round, first=first.id)
        name, rule = KINDS[self.kind]
        head = f"🎡 Round {self.round}/{self.s['rounds']}" + (f" · {name}" if self.big else "")
        r.add_log(f"{head} — category: {self.category}. {first.name} spins first." + (f" {rule}" if self.big else ""), "big")
        if self.prize:
            r.add_log(f"🎁 On the table: {PRIZES[self.prize][1]}, worth {PRIZES[self.prize][2]:,}.", "info")
        self.begin(first)
        if first.bot and self.big:
            r.bot_at += .5 if self.hurry() else 2.4 * self.pace(2)   # time to read the round's card

    # -- 🔔 open boards (#2161.2 / .9): the letters turn over by themselves; anyone may buzz in and solve

    def start_toss(self):
        self.mark_round()
        self.category, self.answer = self.opener
        self.kind = "tossup"
        self.clear_board()
        self.tick = self.pace(3)
        self.open_board(2.6 if self.hurry() else TOSS_LEAD * (.75 if self.s.get("pace") == "quick" else 1))
        self.room.add_log(f"🔔 TOSS-UP — {self.category}! Buzz in and solve it for {TOSS_PRIZE:,} and the first spin. One try each.", "big")

    def start_speed(self):
        self.tick = SPEED_TICK
        self.open_board(SPEED_TICK)
        self.room.add_log(f"⚡ SPEED ROUND — {self.category}! Letters turn over by themselves; the prize shrinks every second. Anyone can solve, one guess each.", "big")

    def open_board(self, lead):
        self.stage = "speed"
        self.room.turn = None
        self.speed_at = time.time() + (lead - self.tick)
        self.room.deadline = time.time() + lead
        self.ev("round", kind=self.kind, n=self.round)

    def speed_value(self):
        if self.kind == "tossup":
            return TOSS_PRIZE
        now = self.buzz_at if self.buzzer else getattr(self.room, "paused", 0) or time.time()   # the prize waits while someone answers
        return max(SPEED_MIN, min(SPEED_START, int(SPEED_START - SPEED_DROP * (now - getattr(self, "speed_at", now)))) // 10 * 10)

    def guessers(self):
        """Who still has a guess on an open board."""
        return [q for q in self.room.contenders() if q.id in self.total and q.id not in self.locked and not self.wrote_it(q)]

    def speed_tick(self):
        r = self.room
        if self.buzzer:
            return self.buzz_timeout()
        if self.open_bots():   # a bot that knows it now buzzes in before the next letter
            return
        hidden = self.hidden()
        if len(hidden) <= 1 or not self.guessers():
            return self.nobody()
        ch = self.quiet_letter(hidden)
        self.called.add(ch)
        self.ev("reveal", ch=ch, n=self.answer.count(ch))
        r.deadline = time.time() + self.tick

    def quiet_letter(self, hidden):
        """The next letter to turn over by itself: consonants first, and the ones that give the least away first."""
        pool = [c for c in hidden if c in CONSONANTS] or hidden
        if self.kind != "tossup":
            return self.rng.choice(pool)
        few = min(self.answer.count(c) for c in pool)
        return self.prng.choice([c for c in pool if self.answer.count(c) <= few + 1])

    def nobody(self):
        r = self.room
        r.add_log(f"{'🔔' if self.kind == 'tossup' else '⚡'} Nobody got it: it was “{self.answer}”.", "big")
        self.called |= self.letters()
        self.last_answer = {"category": self.category, "answer": self.answer, "by": "nobody", "pid": None, "won": 0, "parts": [],
                            "locks": [], "prizes": [], "kind": self.kind, "fact": self.fact_of()}
        self.played.append({"n": self.round, "kind": self.kind, "category": self.category, "answer": self.answer, "by": [], "won": 0})
        self.ev("nobody")
        return self.after_solve()

    def buzz_in(self, p):
        """First come, first served: the board waits while they fill in the answer."""
        if self.stage != "speed":
            raise GameError("There's nothing to buzz in on right now.")
        if self.buzzer == p.id:
            return
        if self.buzzer:
            raise GameError(f"{self.name_of(self.buzzer)} buzzed in first!")
        if p.id in self.locked:
            raise GameError("You've had your guess.")
        if self.wrote_it(p):
            raise GameError("You wrote this one: let the others solve it!")
        now = time.time()
        self.buzzer, self.buzz_at = p.id, now
        self.room.deadline = now + ((.7 if self.hurry() else 1.5) if p.bot else GUESS_SECS)
        self.ev("buzz", p=p.id)

    def open_bots(self):
        """The computer players on an open board: whoever thinks it knows it buzzes in. → True if one did."""
        left = [q for q in self.guessers() if q.bot]
        random.shuffle(left)
        for q in left:
            who = self.mind(q)
            if random.random() < {"easy": .35, "normal": .55, "hard": .8}[who.level] / who.quick:
                guess = bots.idea(self.seen(q), who, random, .1 if self.kind == "tossup" else 0)
                if guess:
                    self.ideas[q.id] = guess
                    self.buzz_in(q)
                    return True
        return False

    def buzz_timeout(self):
        """The buzzer's time is up: a bot answers, a person has frozen."""
        q = self.room.players.get(self.buzzer)
        guess = self.ideas.pop(self.buzzer, None) if q and q.bot else None
        if guess and norm(guess) not in self.wrong:
            return self.solve(q, guess)
        if q:
            self.room.add_log(f"⏰ {q.name} buzzed in, but the answer never came.", "power")
            self.ev("late", p=q.id)
        self.buzz_over()

    def buzz_over(self):
        """That guess is spent, and the buzzer is free again: the board goes on from where it stopped."""
        r, now = self.room, time.time()
        self.locked.add(self.buzzer)
        self.buzzer = None
        self.speed_at += now - self.buzz_at
        r.deadline = now + min(1.0, self.tick)
        if not self.guessers():
            r.deadline = now + .6

    def name_of(self, pid):
        p = self.room.players.get(pid)
        return p.name if p else "Someone"

    # -- the end of the show: a finale for everyone

    def finale_puzzle(self, kind="grand"):
        used = [*self.queue, *([self.opener] if self.opener else []), (self.category, self.answer)]
        gone = {ph for _, ph in used} | {row["answer"] for row in self.played}
        # Everyone must be able to answer, including the player who typed a pack.
        pack = getattr(self.room, "lucky_pack", None)
        if self.s.get("pack") == "custom" and pack and pack["by"] in self.seats:
            gone.update(ph for _, ph in pack["puzzles"])
        stock = self.stock(1, gone, FINAL_GIVEN if kind in ("wager", "bonus") else "")
        q = self.draw(stock, used, kind, 1)
        self.met([q])
        return q

    def start_grand(self):
        self.mark_round()
        self.category, self.answer = self.finale_puzzle()
        self.kind, self.prize = "grand", None
        self.clear_board()
        self.final_stage = self.stage = "grand"
        self.final_guess, self.tickets = {}, {}
        self.spin = self.last_answer = None
        self.grand_end = time.time() + FINAL_SECS
        self.room.turn = None
        self.room.deadline = self.grand_end - FINAL_SECS + GRAND_TICK
        self.ev("round", kind="grand", n=self.round)
        self.room.add_log(f"Grand Finale! One private answer each. Every reveal drops the prize by {self.grand_terms()[1]}.", "big")

    def grand_terms(self):
        """(the prize, what each letter that turns over takes off it, the least it pays): bigger after bigger rounds"""
        return GRAND if self.big else (GRAND_START, GRAND_DROP, GRAND_MIN)

    def grand_value(self):
        start, drop, least = self.grand_terms()
        return max(least, start - drop * len(self.called))

    def grand_guess(self, p, guess):
        if self.stage != "grand" or p.eliminated or time.time() >= self.grand_end:
            raise GameError("The finale is closed.")
        if p.id in self.final_guess:
            raise GameError("Your answer is already in.")
        g = self.lay(guess)
        if not g or not self.fits(g):
            raise GameError("Check the revealed letters.")
        self.final_guess[p.id] = (g, self.grand_value())
        self.ev("lock", p=p.id)
        self.check_grand()

    def grand_tick(self):
        r = self.room
        if r.deadline >= self.grand_end or time.time() >= self.grand_end:
            return self.check_grand(force=True)
        hidden = self.hidden()
        if len(hidden) > 1:
            ch = self.prng.choice(hidden)
            self.called.add(ch)
            self.ev("reveal", ch=ch, n=self.answer.count(ch))
        r.deadline = min(self.grand_end, r.deadline + GRAND_TICK)
        for q in r.contenders():
            if q.bot and q.id in self.total and q.id not in self.final_guess:
                guess = bots.idea(self.seen(q), self.mind(q), random, -.04)
                if guess:
                    self.final_guess[q.id] = (guess, self.grand_value())
                    self.ev("lock", p=q.id)
        self.check_grand()

    def check_grand(self, force=False):
        live = self.room.contenders()
        if not force and any(q.id not in self.final_guess for q in live):
            return
        self.grand_results = []
        for q in live:
            guess, prize = self.final_guess.get(q.id, ("", 0))
            won = prize if guess == self.answer else 0
            self.total[q.id] += won
            self.grand_results.append({"id": q.id, "name": q.name, "guess": guess, "won": won, "correct": bool(won)})
        self.room.add_log(f"Grand Finale — {self.answer}! " + ", ".join(
            f"{row['name']} +{row['won']:,}" for row in self.grand_results), "big")
        self.reveal_finale()

    def start_wager(self):
        r = self.room
        self.mark_round()
        self.final_cat, self.final_answer = self.finale_puzzle("wager")
        self.kind, self.prize = "wager", None
        self.clear_board()
        self.category, self.answer = self.final_cat, ""
        self.spin = self.last_answer = None
        self.final_stage = self.stage = "wager"
        r.turn = None
        self.wagers, self.final_guess, self.tickets = {}, {}, {}
        for i in self.seats:
            q = r.players.get(i)
            if q and q.bot and not q.eliminated:
                self.wagers[i] = bots.wager(self.seen(q), self.mind(q), random)
        r.deadline = time.time() + WAGER_SECS
        self.ev("round", kind="wager", n=self.round)
        r.add_log(f"🏁 FINAL WAGER: one last puzzle ({self.final_cat}). Bet up to your winnings, then one guess each.", "big")
        self.check_wagers()

    def check_wagers(self, force=False):
        r = self.room
        live = [i for i in self.seats if i in r.players and not r.players[i].eliminated]
        if not force and not all(i in self.wagers for i in live):
            return
        for i in live:
            self.wagers.setdefault(i, 0)
        self.clear_board()
        self.category, self.answer, self.called = self.final_cat, self.final_answer, set(FINAL_GIVEN)
        self.last_answer = None
        self.stage = self.final_stage = "final"
        for i in live:
            q = r.players[i]
            if q.bot:   # half a minute to look at it: a few chances to see it, then the best guess there is
                who, seen = self.mind(q), self.seen(q)
                looks = (bots.idea(seen, who, random, -.06 * k) for k in range(1, 4))
                self.final_guess[i] = next(filter(None, looks), None) or bots.last_resort(seen, who, random) or "NOT SURE"
        r.deadline = time.time() + FINAL_SECS
        self.ev("final")
        self.check_final()

    def final_mask(self):
        return "".join(ch if not ch.isalpha() or ch in FINAL_GIVEN else "_" for ch in self.final_answer)

    def check_final(self, force=False):
        r = self.room
        live = [i for i in self.seats if i in r.players and not r.players[i].eliminated]
        if not force and not all(i in self.final_guess for i in live):
            return
        res, self.grand_results = [], []
        for i in live:
            ok = norm(self.final_guess.get(i, "")) == norm(self.final_answer)
            w = self.wagers.get(i, 0)
            self.total[i] += w if ok else -w
            res.append(f"{r.players[i].name} {'✅ +' if ok else '❌ −'}{w:,}")
            self.grand_results.append({"id": i, "name": r.players[i].name, "guess": self.final_guess.get(i, ""), "won": w if ok else -w, "correct": ok})
        r.add_log(f"🏁 The final puzzle was “{self.final_answer}”: " + ", ".join(res) + ".", "big")
        self.reveal_finale()

    def reveal_finale(self):
        """Publish the private answers together. A correct zero wager is still a solve."""
        self.finale_standings = self.standings(eligible={row["id"] for row in self.grand_results})
        winners = [row for row in self.grand_results if row["correct"]]
        paid = sum(row["won"] for row in winners)
        if winners:
            self.archive_add({self.kind: True, "by": ", ".join(row["name"] for row in winners), "won": paid, "mind": False})
        self.played.append({"n": self.round, "kind": self.kind, "category": self.category, "answer": self.answer,
                            "by": [row["id"] for row in winners], "won": paid})
        self.final_stage = self.stage = "results"
        self.called |= self.letters()
        self.ev("grand", rows=[[row["id"], row["won"]] for row in self.grand_results])
        self.end_show()

    def wager(self, p, amount):
        if self.stage != "wager":
            raise GameError("No wager right now.")
        if p.id in self.wagers:
            raise GameError("Your wager is already locked in.")
        if not isinstance(amount, int) or isinstance(amount, bool) or not 0 <= amount <= max(0, self.total[p.id]):
            raise GameError(f"Wager 0 to {max(0, self.total[p.id]):,}.")
        self.wagers[p.id] = amount
        self.check_wagers()

    def final_solve(self, p, guess):
        if self.stage != "final":
            raise GameError("No final puzzle right now.")
        if p.id in self.final_guess:
            raise GameError("One guess each.")
        self.final_guess[p.id] = str(guess or "")[:80]
        self.ev("lock", p=p.id)
        self.check_final()

    # -- 🌟 the Bonus Round: the winner of the show, alone with one last puzzle. It can't change who won.

    def champion(self):
        """Who won the show: one player, or the best of the winning team. None when it's a tie."""
        live = [q for q in self.room.contenders() if q.id in self.total]
        if self.teams:
            score = {}
            for q in live:
                score[self.team_of(q.id)] = score.get(self.team_of(q.id), 0) + self.total[q.id]
            best = [t for t, v in score.items() if v == max(score.values())]
            live = [q for q in live if self.team_of(q.id) == best[0]] if len(best) == 1 else []
            return max(live, key=lambda q: self.total[q.id], default=None)
        best = [q for q in live if self.total[q.id] == max(self.total[x.id] for x in live)]
        return best[0] if len(best) == 1 else None

    def end_show(self):
        """The winner is known: with the Bonus Round on they play for a prize, and then the curtain falls."""
        champ = self.champion() if self.bonus_on and not self.bonus else None
        if not champ:
            return self.finish()
        self.reset_turn()
        self.bonus = {"p": champ.id, "prize": 0, "picks": [], "won": None, "tries": 0, "looks": 0, "along": {}, "right": [],
                      "wild": champ.id in self.wilds}
        self.skips, self.prize = set(), None
        self.stage = "results"
        self.room.turn = None
        self.room.deadline = time.time() + self.reveal_secs() + .8
        if self.teams:
            team = [q for q in self.room.contenders() if self.team_of(q.id) == self.team_of(champ.id)]
            self.bonus["team"] = [q.id for q in team]
            names, score = " & ".join(q.name for q in team), sum(self.total[q.id] for q in team)
            self.room.add_log(f"🏆 Team {names} wins with {score:,}! {champ.name} plays the Bonus Round.", "big")
        else:
            self.room.add_log(f"🏆 {champ.name} wins the show with {self.total[champ.id]:,}, and plays the Bonus Round!", "big")
        self.ev("results", p=champ.id)

    def open_bonus(self):
        r = self.room
        p = r.players.get(self.bonus["p"])
        if not p or p.eliminated:
            return self.finish()
        self.category, self.answer = self.finale_puzzle("bonus")
        self.kind = "bonus"
        self.clear_board()
        self.wedges, self.spin, self.last_answer = self.wheel("bonus"), None, None
        self.stage = "bonus_spin"
        r.begin_turn(p.id)
        r.deadline = time.time() + BONUS_SPIN
        self.ev("round", kind="bonus", n=self.round)
        r.add_log(f"🌟 BONUS ROUND — category: {self.category}. {p.name} spins for the prize.", "big")
        if p.bot:
            self.bot_wait(2.2, 3)

    def choose(self, p, letters):
        """The winner's own letters: three consonants and a vowel on top of R S T L N E, and any one more after a 🎁 Wild."""
        if self.stage != "bonus_pick" or p.id != self.bonus["p"]:
            raise GameError("There are no letters to choose right now.")
        ls, (nc, nv, more) = str(letters or "").upper(), self.bonus_need()
        if (len(ls) != nc + nv + more or len(set(ls)) != len(ls) or not nv <= sum(c in VOWELS for c in ls) <= nv + more
                or not all(c in VOWELS + CONSONANTS and c not in self.called for c in ls)):
            raise GameError(f"Choose {self.need_words()} that aren't up yet.")
        self.bonus["picks"] = list(ls)
        self.called |= set(ls)
        self.stage = "bonus"
        self.room.deadline = time.time() + BONUS_SECS + 2   # (the letters take a moment to turn over)
        self.room.add_log(f"🌟 {p.name} adds {', '.join(ls)}: {sum(map(self.answer.count, ls))} more up. 30 seconds!", "power")
        self.ev("bonus", p=p.id, step="letters", ch=ls, n=sum(map(self.answer.count, ls)))
        if p.bot:
            self.bot_wait(3, 4.5)
        if not self.hidden():
            self.bonus_end(True)

    def draft(self, p, letters):
        """The letters tapped so far: kept for a reload, and played if the clock runs out before Reveal."""
        if self.stage != "bonus_pick" or p.id != self.bonus["p"]:
            raise GameError("There are no letters to choose right now.")
        ls, (nc, nv, more) = str(letters or "").upper(), self.bonus_need()
        vowels = sum(c in VOWELS for c in ls)
        if (len(set(ls)) != len(ls) or not all(c in VOWELS + CONSONANTS and c not in self.called for c in ls)
                or max(0, len(ls) - vowels - nc) + max(0, vowels - nv) > more):
            raise GameError(f"Choose {self.need_words()} that aren't up yet.")
        self.bonus["draft"] = ls

    def filled_draft(self):
        """Out of time: what the winner had chosen, and the letters that turn up most often for the rest."""
        (nc, nv, more), mine = self.bonus_need(), self.bonus.get("draft", "")
        cons, vowels = [c for c in mine if c in CONSONANTS], [c for c in mine if c in VOWELS]
        spare = [c for c in FREQ if c not in self.called and c not in mine]
        cons += [spare.pop(0) for _ in range(nc - len(cons))]
        vowels += [c for c in "AOIU" if c not in self.called and c not in mine][:max(0, nv - len(vowels))]
        return "".join(cons + spare[:nc + nv + more - len(cons) - len(vowels)] + vowels)

    def bonus_need(self):
        """(consonants, vowels, letters of either kind) the winner adds: the last is what a 🎁 Wild in the show was worth."""
        return (*BONUS_PICKS, int(bool(self.bonus.get("wild"))))

    def need_words(self):
        nc, _, more = self.bonus_need()
        return f"{nc} consonants, a vowel and one more letter" if more else f"{nc} consonants and a vowel"

    def bonus_guess(self, p, guess):
        """As many tries as fit in the time."""
        b, g = self.bonus, norm(guess)
        if p.id != b["p"]:
            raise GameError("Only the winner can answer, but you can play along.")
        if g == norm(self.answer):
            return self.bonus_end(True)
        if not g or g in self.wrong:
            raise GameError("You've tried that one." if g else "Fill in the answer first.")
        if b["tries"] >= 40:
            raise GameError("That's plenty of guesses!")
        self.wrong.add(g)
        b["tries"] += 1
        self.ev("wrong", p=p.id, guess=str(guess)[:60])

    def play_along(self, p, guess):
        """🛋️ The others may put down one answer of their own: for the badge, and the right to say so."""
        b = self.bonus
        if self.stage != "bonus" or not b or p.id == b["p"]:
            raise GameError("There's nothing to play along with right now.")
        if p.id in b["along"]:
            raise GameError("Your answer is in.")
        g = self.lay(guess)
        if not g:
            raise GameError("That doesn't fit the board.")
        b["along"][p.id] = g

    def bonus_end(self, won):
        r, b = self.room, self.bonus
        p = r.players[b["p"]]
        b["won"] = bool(won)
        b["right"] = [i for i, g in b["along"].items() if norm(g) == norm(self.answer)]
        self.called |= self.letters()
        self.attempt = None
        if won:
            self.total[p.id] += b["prize"]
            self.award(p, "bonus")
            self.archive_add({"by": p.name, "won": b["prize"], "mind": False, "bonus": True})
            r.add_log(f"🌟 {p.name} solves the Bonus Round: “{self.answer}”, and wins {b['prize']:,}!", "big")
        else:
            r.add_log(f"🌟 Time's up! It was “{self.answer}”. {p.name} still wins the show.", "big")
        for i in b["right"]:
            self.award(i, "along")
        self.played.append({"n": self.round, "kind": "bonus", "category": self.category, "answer": self.answer,
                            "by": [p.id] if won else [], "won": b["prize"] if won else 0})
        self.ev("bonus", p=p.id, step="won" if won else "lost", n=b["prize"], right=b["right"])
        self.finish()

    # -- ⏭ nobody has to sit through what everyone has seen

    def can_skip(self):
        if self.stage in ("solved", "results"):
            return True
        p = self.room.players.get(self.room.turn)
        return self.kind == "bonus" and bool(p and p.bot)

    def skip_ahead(self, p):
        """Every person at the table tapped it: the pause (or a computer player's Bonus Round) is over."""
        if not self.can_skip():
            raise GameError("There's nothing to skip right now.")
        self.skips.add(p.id)
        if not {q.id for q in self.room.contenders() if not q.bot} <= self.skips:
            return
        self.skips = set()
        if self.stage in ("solved", "results"):
            return self.on_timeout()
        for _ in range(60):
            if self.room.phase != "playing":
                break
            self.resolve_spin() if self.stage == "wheel" else self.bot_turn(self.room.players[self.bonus["p"]])

    def set_fast(self, p, on):
        self.room.lucky_fast = self.fast = (self.fast | {p.id}) if on else (self.fast - {p.id})

    def set_style(self, p, a):
        """🎨 How a contestant's podium looks: for show only, so the server just checks that it exists."""
        mine = {k: a.get(k) if a.get(k) in opts else opts[0] for k, opts in STYLES.items()}
        self.room.lucky_style = {**getattr(self.room, "lucky_style", {}), p.id: mine}

    # -- turns

    # Game Show: the server keeps each pick private until the letter is called.
    def reset_turn(self):
        self.picks = {}
        self.hits = 0
        self.attempt = self.thought = None

    def can_pick(self, p):
        turn = self.room.turn
        return (self.show and self.room.phase == "playing" and turn in self.seats and p.id in self.seats
                and p.id != turn and not p.eliminated and not self.wrote_it(p)
                and (not self.teams or self.team_of(turn) != self.team_of(p.id))
                and self.stage in ("spin", "wheel", "letter") and self.kind not in ("speed", "bonus") and self.consonants_left()
                and self.pick_won.get(p.id, 0) < PICK_CAP)

    def predict(self, p, a):
        ch = str(a.get("letter", "")).upper()
        if (not self.can_pick(p) or a.get("turn") != self.room.turn or a.get("round") != self.round
                or a.get("calls") != len(self.called)):
            raise GameError("The board changed. Pick again.")
        if len(ch) != 1 or ch not in CONSONANTS or ch in self.called:
            raise GameError("Pick an unused consonant.")
        self.picks[p.id] = ch

    def settle_picks(self, ch, found):
        for i, pick in self.picks.items():
            q = self.room.players.get(i)
            if found and pick == ch and q and self.can_pick(q):
                self.total[i] += PICK_POINTS
                self.pick_won[i] = self.pick_won.get(i, 0) + PICK_POINTS
                self.pick_total[i] = self.pick_total.get(i, 0) + PICK_POINTS
                self.count(i, "picks")
                self.ev("pick", p=i, n=PICK_POINTS)
                self.room.add_log(f"★ Lucky Pick! {q.name} called it +{PICK_POINTS}.", "power")
        self.picks.clear()

    def complete_board(self, p):
        if self.stage in ("spin", "rapid") and not self.hidden():
            if self.wrote_it(p):
                return self.next_player(risk=False)  # checks the full board for the next player
            self.solve(p, self.answer)

    def begin(self, p):
        self.run = 0
        self.room.begin_turn(p.id)
        self.open_turn()

    def open_turn(self):
        """The turn has just come to somebody: what can they do first?"""
        r = self.room
        self.stage, self.chance, self.thought = "spin", False, None
        if self.kind == "speed" and self.rate:
            self.stage = "rapid"
            r.deadline = time.time() + GUESS_SECS
        if r.players[r.turn].bot:
            self.bot_wait(1.0, 2.2)

    def next_player(self, risk=True):
        """The turn passes on. #2161.10: a trailing player may first pay to spin once more."""
        r = self.room
        p = r.players.get(r.turn)
        self.reset_turn()
        if risk and not self.show and p and not p.eliminated and self.offer_risk(p):
            return
        if not self.consonants_left():
            self.unstick()
        r.advance()
        self.open_turn()
        self.complete_board(r.players[r.turn])

    def unstick(self):
        """Every consonant is up and the turns go round without an answer: the host turns over a letter."""
        self.idle += 1
        hidden = self.hidden()
        if self.idle < len(self.room.contenders()) or not hidden:
            return
        ch = self.rng.choice(hidden)
        self.light(ch)
        self.ev("host", ch=ch, n=self.answer.count(ch))
        self.room.add_log(f"🎙️ The host helps out: the {ch}{'s turn' if self.answer.count(ch) > 1 else ' turns'} over.", "info")

    def light(self, ch):
        """A letter goes up on the board."""
        self.called.add(ch)
        self.idle = 0

    def lose_turn(self, p, why):
        """A miss, a Skip, a Bust or a wrong answer ends the turn, unless a 🎟️ ticket saves it."""
        if p.id in self.tickets and self.kind != "speed" and not p.eliminated:
            del self.tickets[p.id]
            self.reset_turn()
            self.ev("saved", p=p.id, why=why)
            self.room.add_log(f"🎟️ {p.name}'s Free Spin ticket saves the turn!", "power")
            return self.begin(p)
        self.next_player()

    def offer_risk(self, p):
        live = [i for i in self.seats if i in self.room.players and not self.room.players[i].eliminated]
        if len(live) < 2 or p.id in getattr(self, "risked", set()) or self.total[p.id] < RISK or not self.consonants_left():
            return False
        if self.total[p.id] > min(self.total[i] for i in live if i != p.id) or self.total[p.id] >= max(self.total[i] for i in live):
            return False                      # only the player at the bottom
        self.risked.add(p.id)
        if p.bot:
            if p.bot != "easy" and random.random() < .2 + .6 * self.mind(p).nerve:
                self.take_risk(p)
                return True
            return False
        self.stage = "risk"
        self.room.deadline = time.time() + RISK_SECS
        self.ev("risk", p=p.id, n=RISK)
        self.room.add_log(f"🎲 {p.name} is behind: pay {RISK} for one more spin?", "power")
        return True

    def take_risk(self, p):
        self.total[p.id] -= RISK
        self.room.add_log(f"🎲 {p.name} risks {RISK} for another spin!", "power")
        self.stage = "spin"
        self.do_spin(p)

    # -- the board

    def letters(self):
        return {c for c in self.answer if c.isalpha()}

    def hidden(self):
        return sorted(self.letters() - self.called)

    def consonants_left(self):
        """Is a consonant of this phrase still down? Without one the wheel is locked. (Everybody can know: see only_vowels.)"""
        return any(c in CONSONANTS for c in self.hidden())

    def only_vowels(self):
        """Everyone is told when nothing but vowels is still down (#936)."""
        hidden = self.hidden()
        return bool(hidden) and not any(c in CONSONANTS for c in hidden)

    def masked(self):
        return "".join(ch if not ch.isalpha() or ch in self.called else "_" for ch in self.answer)

    def fits(self, phrase):
        """Could this phrase be under the board, as far as anyone can see?"""
        mask = self.masked()
        return len(phrase) == len(mask) and all(
            (m == "_" and c.isalpha() and c not in self.called) or c == m for c, m in zip(phrase, mask))

    def lay(self, guess):
        """A guess written onto the board's panels, punctuation and all. None if the words have other lengths."""
        g, mask = norm(guess), self.masked()
        if not g or len(g.replace(" ", "")) != sum(c == "_" or c.isalpha() for c in mask):
            return None
        left = iter(g.replace(" ", ""))
        out = "".join(next(left) if c == "_" or c.isalpha() else c for c in mask)
        return out if norm(out) == g else None

    # -- actions

    def act(self, p, a):
        t = a.get("type")
        # #2161.17 / .15: the daily puzzle and room puzzles work for anyone, any time
        if t == "daily":
            return self.daily_guess(p, a.get("guess"))
        if t == "custom":
            return self.add_custom(p, a.get("phrase"))
        if p.id not in self.seats:
            raise GameError("You're not playing.")
        if t == "style":
            return self.set_style(p, a)
        if t == "fast":
            return self.set_fast(p, bool(a.get("on")))
        if p.eliminated:
            raise GameError("You've left the show.")
        if t == "next":
            return self.skip_ahead(p)
        if t == "attempt":
            return self.think(p, bool(a.get("on", True)))
        if t == "pick":
            return self.predict(p, a)
        if t == "grand":
            return self.grand_guess(p, a.get("guess"))
        if t == "vote":
            if self.stage != "vote" or a.get("category") not in getattr(self, "vote_opts", []):
                raise GameError("No vote on that.")
            self.votes[p.id] = a.get("category")
            return self.check_vote()
        if t == "wager":
            return self.wager(p, a.get("amount"))
        if t == "final":
            return self.final_solve(p, a.get("guess"))
        if t == "buzz":
            return self.buzz_in(p)
        if t == "along":
            return self.play_along(p, a.get("guess"))
        if t == "choose":
            return self.choose(p, a.get("letters"))
        if t == "draft":
            return self.draft(p, a.get("letters"))
        if t == "solve" and self.stage == "speed":
            if p.id in self.locked:
                raise GameError("You've had your guess.")
            if self.buzzer and self.buzzer != p.id:
                raise GameError(f"{self.name_of(self.buzzer)} buzzed in first!")
            return self.solve(p, a.get("guess"))
        if t == "solve" and self.stage == "bonus":
            return self.bonus_guess(p, a.get("guess"))
        if t == "lock":
            return self.lock_in(p, a.get("guess"))
        self.require_turn(p)
        if self.stage == "mystery":
            if t not in ("take", "flip"):
                raise GameError(f"Take {self.mystery_terms(p)[2]} or open it.")
            return self.mystery(p, t == "flip")
        if self.stage == "risk":
            if t == "risk":
                return self.take_risk(p)
            if t == "pass":
                return self.next_player(risk=False)
            raise GameError("Risk it or pass.")
        if self.stage == "wheel":
            raise GameError("The wheel is still spinning!")
        if self.stage == "solved":
            raise GameError("The next puzzle is on its way!")
        if t == "spin":
            if self.stage == "rapid":
                raise GameError("No spinning in a Speed Round: call a letter.")
            if self.stage not in ("spin", "bonus_spin"):
                raise GameError("Call a letter first." if self.stage == "letter" else "Not now.")
            if self.stage == "spin" and not self.consonants_left():   # #671: nothing left to call after a spin
                raise GameError("No more consonants in this puzzle: buy a vowel or solve it.")
            return self.do_spin(p, self.power_of(a.get("power")))
        if t == "letter":
            return self.call_letter(p, str(a.get("letter") or "").upper())
        if t == "buy":
            return self.buy_vowel(p)
        if t == "pass":
            if self.stage == "rapid" and self.chance or self.stage == "spin" and not self.consonants_left():
                return self.next_player(risk=False)
            raise GameError("It's your move: you can't pass here.")
        if t == "solve":
            if self.stage not in ("spin", "rapid"):
                raise GameError("You can solve at the start of your turn or after a correct letter.")
            return self.solve(p, a.get("guess"))
        raise GameError("Unknown action.")

    def think(self, p, on):
        """💡 The answer panel opened or closed. The whole studio sees somebody is solving, and a clock that's running
        gives them time to fill it in (once a turn)."""
        r = self.room
        if r.turn != p.id or self.stage not in ("spin", "rapid"):
            return
        self.attempt = p.id if on else None
        if on and self.thought != p.id:
            self.thought = p.id
            self.ev("attempt", p=p.id)
            if r.deadline:
                r.deadline = max(r.deadline, time.time() + GUESS_SECS)

    @staticmethod
    def power_of(v):
        if v is None:
            return 0.5
        if isinstance(v, bool) or not isinstance(v, (int, float)) or not 0 <= v <= 1:   # (NaN fails the range too)
            raise GameError("Spin power goes from 0 to 1.")
        return float(v)

    def do_spin(self, p, power=0.5):
        """The wedge is drawn first and never looks at `power`: a harder flick only turns longer."""
        r = self.room
        self.spin_seq += 1
        # #1659: with every vowel already called, a ✨ Vowel wedge would leave nothing to pick: the wheel skips it
        no_vowels = set(VOWELS) <= self.called
        pick = [i for i, w in enumerate(self.wedges) if not (no_vowels and w == "vowel")]
        idx = pick[self.wrng.randrange(len(pick))]
        secs = 2.2 + 1.3 * power if self.show else SPIN_MIN + SPIN_VARY * power
        quick = 1 if not p.bot else .6 if self.hurry() or self.all_in() else RUN_SPIN if self.run else 1
        secs = round(secs * self.pace(0) * quick, 2)
        self.spin = {"id": self.spin_seq, "wedge": idx, "turns": 2 + round(3 * power) + self.rng.randint(0, 1),
                     "secs": secs, "end": time.time() + secs, "by": p.id}
        self.stage, self.attempt = "wheel", None
        if self.wedges[idx] != "jackpot" and self.kind != "bonus":
            self.jackpot += 100
        if self.kind == "jackpot":
            self.pot += POT_STEP
        self.count(p.id, "spins")
        self.ev("spin", p=p.id)
        r.deadline = self.spin["end"]  # on_timeout resolves the spin when the wheel stops
        r.bot_at = self.spin["end"] + 1.0

    def on_restore(self, shift):
        """#1662: the room was paused (or the server was down) for `shift` s: a spin still turning keeps its time left."""
        for name in ("grand_end", "speed_at", "buzz_at"):
            if getattr(self, name, 0):
                setattr(self, name, getattr(self, name) + shift)
        if self.spin:
            self.spin["end"] += shift
        for name in ("bot_at", "deadline"):
            if getattr(self.room, name, None):
                setattr(self.room, name, getattr(self.room, name) + shift)

    def resolve_spin(self):
        """The wheel has stopped."""
        r = self.room
        p = r.players[r.turn]
        w = self.worth(self.wedges[self.spin["wedge"]])
        self.wedge = w
        self.spin_log.append({"id": self.spin["id"], "by": p.id, "wedge": self.spin["wedge"], "turns": self.spin["turns"], "gain": 0, "round": self.round,
                              "label": WEDGE_LABEL.get(w, str(w))})   # as it read then: the stakes change
        self.turn_clock()
        self.ev("land", p=p.id, w=w)
        if p.bot:
            self.bot_wait(.9, 1.3)
        if self.kind == "bonus":
            self.bonus["prize"] = w
            self.called = set(FINAL_GIVEN)
            self.stage = "bonus_pick"
            r.deadline = time.time() + BONUS_PICK
            r.add_log(f"🌟 {p.name} plays for {w:,}. R, S, T, L, N and E are up: now {self.need_words()}"
                      + (", thanks to that 🎁 Wild." if self.bonus.get("wild") else "."), "power")
            self.ev("bonus", p=p.id, step="prize", n=w)
            if p.bot:
                self.bot_wait(2.6, 3.4)
            return
        if self.kind == "speed":
            self.rate = w
            r.add_log(f"⚡ {p.name} spun {w:,}: every consonant is worth that. One letter a turn, vowels are free!", "power")
            return self.open_turn()
        if isinstance(w, int):
            self.value, self.stage = w, "letter"
            self.letter_clock()
            r.add_log(f"🎡 {p.name} spun {w:,}.")
        elif w == "bust":
            lost, trip = self.bank[p.id], self.trips.pop(p.id, None)
            self.bank[p.id] = 0
            self.bust_in.add(p.id)
            self.count(p.id, "busts")
            self.ev("bust", p=p.id, n=lost, trip=bool(trip))
            r.add_log(f"💀 BANKRUPT! {p.name} loses {lost:,}{' and the vacation card' if trip else ''}, and their turn.", "power")
            self.lose_turn(p, "bust")
        elif w == "skip":
            self.ev("skip", p=p.id)
            r.add_log(f"⛔ {p.name} lands on SKIP.", "power")
            self.lose_turn(p, "skip")
        elif w == "free":
            again = p.id in self.tickets
            if again:
                self.bank[p.id] += FREE_AGAIN
                r.add_log(f"🎟️ {p.name} already holds a ticket: {FREE_AGAIN} for the bank. Call a letter, then spin again.", "power")
            else:
                self.tickets[p.id] = 1
                r.add_log(f"🎟️ FREE SPIN! {p.name} calls a letter, then spins again. The ticket saves a lost turn, once.", "power")
            self.value, self.stage = FREE_EACH, "letter"   # a wrong letter uses the ticket (lose_turn), so the next spin comes either way
            self.letter_clock()
            self.ev("ticket", p=p.id, n=FREE_AGAIN if again else 0)
        elif w == "wild":
            if self.bonus_on and p.id not in self.wilds:
                r.add_log(f"🎁 {p.name} may add one more letter in the Bonus Round, if they win the show.", "info")
            self.wilds.add(p.id)
            hidden = [c for c in self.hidden() if c in CONSONANTS] or self.hidden()
            if hidden:
                ch = self.rng.choice(hidden)
                n = self.answer.count(ch)
                self.light(ch)
                self.wild_letter = ch
                self.bank[p.id] += 250 * n
                r.add_log(f"🎁 WILD! The {ch}{'s' if n > 1 else ''} light up for {p.name} (+{250 * n:,}). Spin again or solve!", "power")
                self.ev("letter", p=p.id, ch=ch, n=n, each=250, gain=250 * n, how="wild")
                self.bots_lock()
            self.stage = "spin"
        elif w == "peek":
            hidden = self.hidden()
            if hidden:
                ch = self.rng.choice(hidden)
                self.light(ch)
                r.add_log(f"🔍 PEEK: the {ch}{'s' if self.answer.count(ch) > 1 else ''} turn over (no cash). {p.name} spins again or solves.", "power")
                self.ev("letter", p=p.id, ch=ch, n=self.answer.count(ch), each=0, gain=0, how="peek")
                self.bots_lock()
            self.stage = "spin"
        elif w == "mystery":
            self.value, self.stage = 0, "letter"
            self.letter_clock()
            win, _, safe = self.mystery_terms(p)
            r.add_log(f"❓ MYSTERY: call a letter right, then take {safe:,} or open it for +{win:,} / −{self.mystery_loss()}!", "power")
        elif w == "vowel":
            self.value, self.stage = 100, "vowel"
            self.letter_clock()
            r.add_log(f"✨ {p.name} may call a vowel.", "power")
        elif w == "jackpot":
            self.value, self.stage = 500, "letter"
            self.letter_clock()
            r.add_log(f"⚡ JACKPOT wedge! {p.name} wins 💰{self.jackpot:,} with a correct letter.", "power")
        elif w == "trip":
            self.value, self.stage = TRIP_EACH, "letter"
            self.letter_clock()
            r.add_log(f"🏝️ VACATION! Call a letter right and {p.name} picks up a card worth {TRIP_FROM:,} to {TRIP_TO:,} with a solve.", "power")
        elif w == "boost":
            self.value, self.stage = 300, "letter"
            self.letter_clock()
            r.add_log(f"💰 BOOST! A right letter puts {POT_BOOST:,} more in the pot.", "power")
        if self.show and self.stage == "letter":
            left = [c for c in FREQ if c not in self.called]
            for q in r.contenders():
                if q.bot and self.can_pick(q):
                    self.picks[q.id] = random.choice(left[:{"easy": 10, "normal": 6, "hard": 4}[self.mind(q).level]])
        if w in ("peek", "wild"):
            if self.picks:
                self.picks = {i: c for i, c in self.picks.items() if c not in self.called}
            self.complete_board(p)

    def mystery_loss(self):
        return "your round bank" if self.kind == "mystery" and self.big else f"{MYSTERY_LOSE:,}"

    def buy_vowel(self, p):
        r = self.room
        if self.stage == "rapid":
            raise GameError("Vowels are free in a Speed Round: just call one.")
        if not self.s.get("buy"):
            raise GameError("Buying vowels is switched off in this game.")
        if self.stage != "spin":
            raise GameError("Buy a vowel at the start of your turn or after a right letter.")
        if all(v in self.called for v in VOWELS):
            raise GameError("Every vowel has been called.")
        if self.bank[p.id] < VOWEL_COST:
            raise GameError(f"A vowel costs {VOWEL_COST} from this round's winnings.")
        self.bank[p.id] -= VOWEL_COST
        self.bought.add(p.id)
        self.value, self.stage, self.wedge, self.attempt = 0, "vowel", "bought", None
        self.count(p.id, "vowels")
        self.letter_clock()
        self.ev("vowel", p=p.id, n=VOWEL_COST)
        r.add_log(f"💰 {p.name} buys a vowel.")

    def call_letter(self, p, ch):
        r = self.room
        rapid = self.stage == "rapid"
        if rapid and self.chance:
            raise GameError("Solve it, or pass.")
        if self.stage not in ("letter", "vowel", "rapid"):
            raise GameError("Spin first.")
        allowed = VOWELS + CONSONANTS if rapid else VOWELS if self.stage == "vowel" else CONSONANTS
        if len(ch) != 1 or ch not in allowed:
            raise GameError("Pick a letter." if rapid else "Pick a vowel." if self.stage == "vowel" else "Pick a consonant.")
        self.attempt = None
        if ch in self.called:
            self.ev("miss", p=p.id, ch=ch, again=True)
            r.add_log(f"🔁 {ch} was already called — {p.name}'s turn ends.")
            return self.lose_turn(p, "again")
        n = self.answer.count(ch)
        if self.show and self.stage == "letter":
            self.settle_picks(ch, n)
        self.light(ch)
        self.count(p.id, "calls")
        if n and self.only_vowels() and not self.vowels_only:
            self.vowels_only = True
            r.add_log("🔤 Only vowels are hidden now" + (": call one!" if rapid else ": buy one, or solve!" if self.s.get("buy") else ": solve it!"), "power")   # #936
        if not n:
            self.count(p.id, "misses")
            self.ev("miss", p=p.id, ch=ch)
            r.add_log(f"❌ No {ch} for {p.name}.")
            return self.lose_turn(p, "miss")
        self.count(p.id, "right")
        if n >= 4:
            self.award(p, "multi")
        if rapid:
            return self.rapid_letter(p, ch, n)
        if self.show and not self.wrote_it(p):
            self.hits += 1
            if self.hits == 3:
                self.total[p.id] += HOT_BONUS
                self.hot_total[p.id] = self.hot_total.get(p.id, 0) + HOT_BONUS
                self.ev("hot", p=p.id, n=HOT_BONUS)
                r.add_log(f"🔥 Three in a row! {p.name} +{HOT_BONUS}", "power")
        self.bots_lock()
        mine = self.spin_log[-1] if self.spin_log and self.spin_log[-1]["by"] == p.id else None
        if self.wedge == "mystery":
            win, _, safe = self.mystery_terms(p)
            r.add_log(f"✅ {n} × {ch} — {p.name}: take {safe:,}, or open it for +{win:,} / −{self.mystery_loss()}?", "question")
            if mine:
                mine.update(letter=ch, n=n)
            self.stage = "mystery"
            self.ev("letter", p=p.id, ch=ch, n=n, each=0, gain=0, how="mystery")
            return self.letter_clock()
        if self.wedge == "bought":
            r.add_log(f"✅ {n} × {ch} for {p.name}.", "question")
            self.ev("letter", p=p.id, ch=ch, n=n, each=0, gain=0, how="vowel")
            self.stage = "spin"
            self.turn_clock()
            return self.complete_board(p)
        gain, extra, more = self.value * n, "", {}
        if self.wedge == "jackpot":
            gain += self.jackpot
            extra = f" plus the ⚡ jackpot of {self.jackpot:,}!"
            more = {"jackpot": self.jackpot}
            if self.jackpot >= 2000:
                self.award(p, "jackpot")
            self.jackpot = 1000
        elif self.wedge == "trip" and p.id not in self.trips:
            free = [t for t in sorted(TRIPS) if t not in self.trips.values()]
            self.trips[p.id] = self.rng.choice(free)
            icon, name, value, _ = TRIPS[self.trips[p.id]]
            extra = f" and picks up a vacation card: {icon} {name}, worth {value:,} with a solve!"
            more = {"trip": self.trips[p.id]}
        elif self.wedge == "boost":
            self.pot += POT_BOOST
            extra = f" and the pot grows to {self.pot:,}! 💰"
            more = {"pot": POT_BOOST}
        self.bank[p.id] += gain
        self.most(p.id, "best_call", gain)
        if mine:
            mine.update(gain=gain, letter=ch, n=n)
        r.add_log(f"✅ {n} × {ch} — {p.name} earns {gain:,}{extra}", "question")
        self.ev("letter", p=p.id, ch=ch, n=n, each=self.value, gain=gain, how="vowel" if ch in VOWELS else "cash", **more)
        self.stage = "spin"
        self.turn_clock()
        self.complete_board(p)

    def rapid_letter(self, p, ch, n):
        """⚡ Speed Round: a right letter pays the round's rate, then there's a moment to solve before the turn moves on."""
        gain = 0 if ch in VOWELS else self.rate * n
        self.bank[p.id] += gain
        self.most(p.id, "best_call", gain)
        self.room.add_log(f"✅ {n} × {ch} — {p.name}" + (f" earns {gain:,}." if gain else ": now solve it, or pass."), "question")
        self.ev("letter", p=p.id, ch=ch, n=n, each=0 if ch in VOWELS else self.rate, gain=gain, how="vowel" if ch in VOWELS else "cash")
        self.chance, self.thought = True, None
        self.room.deadline = time.time() + GUESS_SECS
        self.bots_lock()
        self.complete_board(p)

    def mystery(self, p, flip):
        """❓ The letter was right: the sure thing, or open it."""
        r = self.room
        win, lose, safe = self.mystery_terms(p)
        bank = self.bank[p.id]
        if flip:
            won = self.rng.random() < 0.5
            gain = win if won else -lose
            self.ev("mystery", p=p.id, step="win" if won else "lose", n=abs(gain))
            r.add_log(f"❓ {p.name} opens it … " + (f"the mystery pays {gain:,}! 🎉" if won else f"the mystery bites: {-gain:,} gone. 😬"), "power")
            if won and bank >= 1000:
                self.award(p, "nerves")
        else:
            gain = safe
            self.ev("mystery", p=p.id, step="take", n=gain)
            r.add_log(f"❓ {p.name} takes the safe {gain:,}.", "power")
        self.bank[p.id] += gain
        self.most(p.id, "best_call", gain)
        if self.spin_log and self.spin_log[-1]["by"] == p.id:
            self.spin_log[-1]["gain"] = gain
        self.stage = "spin"
        self.turn_clock()
        self.complete_board(p)

    # -- 🔒 locking in an answer while someone else has the wheel

    def wrote_it(self, p):
        """Whoever wrote a puzzle (or typed in the pack it comes from) can't solve it."""
        pack = getattr(self.room, "lucky_pack", None) or {}
        return (self.category.startswith("📝") and any(
            c.get("by") == p.id and c["phrase"] == self.answer for c in getattr(self.room, "lucky_custom", []))
            or self.s.get("pack") == "custom" and pack.get("by") == p.id and any(ph == self.answer for _, ph in pack.get("puzzles", ())))

    def lock_bonus(self):
        """What a right answer locked in now would pay: more the more letters are still hidden."""
        letters = [c for c in self.answer if c.isalpha()]
        if not letters:
            return 0
        hidden = sum(1 for c in letters if c not in self.called) / len(letters)
        return LOCK_BASE + int(LOCK_EARLY * hidden) // 10 * 10

    def can_lock(self, p):
        return (p.id in self.seats and not p.eliminated and p.id != self.room.turn and p.id not in self.locks
                and self.room.phase == "playing" and self.kind != "bonus"
                and self.stage in ("spin", "wheel", "letter", "vowel", "mystery", "risk", "rapid") and not self.wrote_it(p))

    def lock_in(self, p, guess):
        """Nothing here may say whether the answer is right: not the reply, not the log, not the view."""
        if p.id in self.locks:
            raise GameError("Your answer is locked in for this puzzle.")
        if p.id == self.room.turn:
            raise GameError("It's your turn: solve it!")
        if self.wrote_it(p):
            raise GameError("You wrote this one: let the others solve it!")
        if not self.can_lock(p):
            raise GameError("You can't lock in an answer right now.")
        g = self.lay(guess)
        if not g:
            raise GameError("That doesn't fit the board.")
        if norm(g) in self.wrong:
            raise GameError("That's already been tried this round: try something else.")
        self.lock(p, g)
        r, now = self.room, time.time()
        q = r.players.get(r.turn)
        if self.all_in() and q and q.bot and self.stage != "wheel" and r.bot_at > now:
            r.bot_at = now + (r.bot_at - now) * .3   # the last one in: no need to sit out this wait either

    def lock(self, p, guess):
        self.locks[p.id] = {"guess": guess, "bonus": self.lock_bonus()}
        self.ev("lock", p=p.id)
        self.room.add_log(f"🔒 {p.name} locks in an answer.", "info")

    def bots_lock(self):
        """After letters turn over, a waiting computer player may lock in what it would solve."""
        for q in self.room.contenders():
            if q.bot and self.hidden() and self.can_lock(q):
                who = self.mind(q)
                if random.random() < {"easy": .15, "normal": .3, "hard": .4}[who.level] + .1 * who.eager:
                    guess = self.idea_of(q, who)
                    if guess:
                        self.lock(q, guess)

    def pay_locks(self, solver):
        out = []
        for i, k in self.locks.items():
            q = self.room.players.get(i)
            if i == solver.id or not q or q.eliminated or norm(k["guess"]) != norm(self.answer):
                continue
            self.total[i] += k["bonus"]
            self.count(i, "locks")
            out.append({"id": i, "name": q.name, "won": k["bonus"]})
        if out:
            self.room.add_log("🔒 Locked in right: " + ", ".join(f"{o['name']} +{o['won']:,}" for o in out) + ".", "power")
        return out

    # -- 💡 solving

    def win_parts(self, pid):
        """#931: how a win right now adds up for `pid` → (lines, 🔮 with half of it hidden, letters hidden, 🔥 solves in a row)."""
        up = [c for c in self.answer if c.isalpha()]
        hidden = sum(c not in self.called for c in up)
        mind, bank, least = hidden * 2 >= len(up), self.bank.get(pid, 0), self.solve_min()
        if self.kind == "tossup":
            return [["🔔 Toss-Up", TOSS_PRIZE]], mind, hidden, 0
        if self.stage == "speed":
            parts = [["⚡ Speed prize", self.speed_value()]]
        else:
            parts = [["Round bank", bank]] + ([["Solve minimum top-up", least - bank]] if bank < least else []) + self.extras(pid)
        if mind:
            parts.append(["🔮 Mind reader", MIND_READER])
        if self.s.get("buy") and self.kind != "speed" and pid not in self.bought:
            parts.append(["🧘 No vowels bought", PURE_BONUS])
        run = self.streak["n"] + 1 if self.streak["by"] == pid else 1
        if run >= 2:
            parts.append([f"🔥 {run} in a row", STREAK_STEP * (run - 1)])
        return parts, mind, hidden, run

    def solve(self, p, guess):
        r = self.room
        if self.wrote_it(p):
            raise GameError("You wrote this one: let the others solve it!")
        open_stage, g = self.stage == "speed", norm(guess)
        if g != norm(self.answer):
            if not g:
                raise GameError("Fill in the answer first.")
            if g in self.wrong:
                raise GameError("That's already been tried this round: try something else.")   # #933 (no turn lost)
            self.wrong.add(g)
            self.attempt = None
            self.count(p.id, "wrong")
            self.ev("wrong", p=p.id, guess=str(guess)[:60])
            r.add_log(f"🙅 {p.name} guessed “{str(guess)[:60]}” — not quite.", "power")
            if not open_stage:
                return self.lose_turn(p, "wrong")
            if self.buzzer == p.id:
                return self.buzz_over()
            self.locked.add(p.id)
            if not self.guessers():
                r.deadline = min(r.deadline or 1e12, time.time() + .6)
            return
        toss = self.kind == "tossup"
        parts, mind, hidden, run = self.win_parts(p.id)
        if self.stage == "speed" and not toss:
            self.bank[p.id] = 0
        if mind:   # 🔮 half the phrase or more was still blank
            self.award(p, "mind_reader")
        if not toss:
            self.streak = {"by": p.id, "n": run}
        won = sum(x[1] for x in parts)
        self.total[p.id] += won
        prizes = [] if toss or self.stage == "speed" else ([self.prize] if self.prize else []) + ([f"trip:{self.trips[p.id]}"] if p.id in self.trips else [])
        self.last_answer = {"category": self.category, "answer": self.answer, "by": p.name, "pid": p.id, "won": won, "parts": parts,
                            "fact": self.fact_of(), "kind": self.kind, "prizes": prizes}
        self.solved_by(p, won, mind, run, prizes)
        self.file_puzzle(p, won, bool(mind))
        self.called |= self.letters()
        r.add_log(f"🎉 {p.name} solved it: “{self.answer}” and banks {won:,}!" + (f" 🔮 Mind reader: {hidden} letters were still hidden"
                  + ("." if toss else f", +{MIND_READER}.") if mind else ""), "big")
        self.last_answer["locks"] = self.pay_locks(p)
        if toss:
            self.lead = p.id
            self.starter = self.seats.index(p.id) % self.rot_n
        self.ev("solve", p=p.id, n=won, mind=bool(mind), hidden=hidden, run=run, kind=self.kind, prizes=prizes,
                back=p.id in self.bust_in, locks=[o["id"] for o in self.last_answer["locks"]])
        return self.after_solve()

    def solved_by(self, p, won, mind, run, prizes):
        """The report's lines and the badges a solve can earn."""
        toss = self.kind == "tossup"
        self.count(p.id, "toss" if toss else "solves")
        self.most(p.id, "best_round", won)
        if mind:
            self.count(p.id, "minds")
        if prizes:
            self.stats[p.id].setdefault("prizes", []).extend(prizes)
        pot = self.pot if self.kind == "jackpot" else 0
        for key, earned in (("buzzer", toss), ("on_a_roll", run >= 3), ("big_round", won >= 5000), ("bounce", p.id in self.bust_in),
                            ("holiday", p.id in self.trips), ("jackpot", pot >= 2000)):
            if earned:
                self.award(p, key)

    def after_solve(self):
        r = self.room
        self.reset_turn()
        self.skips = set()
        last = self.round >= self.s["rounds"]
        if last and not self.bonus_on and (not self.finale or self.final_stage):
            return self.finish()
        self.stage = "solved"  # on_timeout goes on once everyone has seen the answer
        if last:
            self.final_stage = "next"
            r.turn = None
        r.deadline = time.time() + self.reveal_secs()

    def fact_of(self):
        """#2161.14: a short fact about the phrase (or about its letters)."""
        if self.answer in FACTS:
            return FACTS[self.answer]
        letters = [c for c in self.answer if c.isalpha()]
        common = max(set(letters), key=letters.count)
        rare = sorted(set(letters) & _RARE)
        words = len(norm(self.answer).split())
        return (f"{len(letters)} letters in {words} word{'s' if words > 1 else ''}; "
                f"{common} shows up most ({letters.count(common)}×)" + (f"; rare letters: {', '.join(rare)}" if rare else "") + ".")

    # -- #2161.15 room puzzles, #2161.17 the daily puzzle

    def add_custom(self, p, phrase):
        ph = tidy(phrase)
        words = norm(ph).split()
        if not 5 <= len(ph) <= 40 or sum(map(len, words)) < 4:
            raise GameError("A room puzzle needs 4 to 40 letters.")
        if max(map(len, words)) > 14:
            raise GameError("The board has room for words of up to 14 letters.")
        lst = getattr(self.room, "lucky_custom", [])
        if any(norm(c["phrase"]) == norm(ph) for c in lst):
            raise GameError("That one's already in.")
        if sum(1 for c in lst if not c.get("used")) >= 6:
            raise GameError("Six room puzzles are waiting already.")
        self.room.lucky_custom = lst + [{"phrase": ph, "by": p.id, "name": p.name}]
        self.room.add_log(f"📝 {p.name} added a room puzzle (it shows up in the next game).", "info")

    @staticmethod
    def daily_puzzle(day=None):
        day = day or time.strftime("%Y-%m-%d")
        pool = sorted((cat, ph) for cat, phs in PUZZLES.items() for ph in phs)
        k = int.from_bytes(day.encode(), "little") * 2654435761 % len(pool)
        return day, pool[k]

    def daily_guess(self, p, guess):
        day, (cat, ph) = self.daily_puzzle()
        book = getattr(self.room, "lucky_daily", {})
        mine = book.setdefault(day, {}).setdefault(p.id, {"tries": 0, "ok": False})
        if mine["ok"] or mine["tries"] >= 3:
            raise GameError("You've done today's puzzle: come back tomorrow!")
        mine["tries"] += 1
        mine["ok"] = norm(guess) == norm(ph)
        self.room.lucky_daily = {day: book[day]}          # only today is kept

    def daily_view(self, p):
        day, (cat, ph) = self.daily_puzzle()
        mine = getattr(self.room, "lucky_daily", {}).get(day, {}).get(p.id, {"tries": 0, "ok": False})
        done = mine["ok"] or mine["tries"] >= 3
        return {"day": day, "category": cat, "mask": "".join(c if not c.isalpha() or c in FINAL_GIVEN else "_" for c in ph),
                "tries": mine["tries"], "ok": mine["ok"], "answer": ph if done else None}

    def file_puzzle(self, p, won, mind):
        """📚 A solved puzzle goes into the room's archive (it lasts across rematches; the newest 30 are kept)."""
        self.archive_add({"by": p.name, "color": p.color, "won": won, "mind": mind, "kind": self.kind})
        self.played.append({"n": self.round, "kind": self.kind, "category": self.category, "answer": self.answer, "by": [p.id], "won": won})

    def archive_add(self, entry):
        r = self.room
        entry = {"game": getattr(r, "game_no", 0), "round": self.round, "rounds": self.s["rounds"],
                 "category": self.category, "answer": self.answer, **entry}
        r.lucky_archive = (getattr(r, "lucky_archive", []) + [entry])[-30:]

    def archive(self):
        """Completed puzzles only. The puzzle on the board (and any still to come this game) never shows, even if
        an older game had it."""
        ahead = set()
        if self.room.phase == "playing":
            ahead = {ph for _, ph in self.queue[self.round:]}
            if self.stage not in ("solved", "results"):
                ahead.add(self.answer)
            if self.stage in ("wager", "final"):
                ahead.add(self.final_answer)
        return [e for e in getattr(self.room, "lucky_archive", []) if e.get("answer") not in ahead]

    # -- the end

    def finish(self):
        r = self.room
        live = [r.players[i] for i in self.seats if i in r.players and not r.players[i].eliminated]
        if live:
            top_p = max(live, key=lambda q: self.total[q.id])
            best = [x for x in self.spin_log if x["by"] == top_p.id and x.get("gain", 0) > 0]
            if best:
                b = max(best, key=lambda x: x["gain"])
                self.deciding = dict(b, name=top_p.name)
        if self.teams:
            tot = {}
            for q in live:
                tot.setdefault(self.team_of(q.id), []).append(q)
            score = {t: sum(self.total[q.id] for q in qs) for t, qs in tot.items()}
            self.team_results = [{"team": t, "ids": [q.id for q in tot[t]], "score": score[t]}
                                 for t in sorted(score, key=score.get, reverse=True)]
            top = max(score.values())
            win = [t for t, v in score.items() if v == top]
            if len(win) == 1:
                qs = tot[win[0]]
                self.winners([q.id for q in qs])
                return r.finish(None, f"🏆 Team {' & '.join(q.name for q in qs)} wins Lucky Letters with {top:,} points!",
                                team_winner_ids=[q.id for q in qs])
            self.winners([])
            return r.finish(None, f"🤝 Teams tie at {top:,}.", draw=True)
        top = max(self.total[p.id] for p in live)
        best = [p for p in live if self.total[p.id] == top]
        self.winners([p.id for p in best] if len(best) == 1 else [])
        if len(best) == 1:
            r.finish(best[0], f"🏆 {best[0].name} wins Lucky Letters with {top:,} points!")
        else:
            r.finish(None, f"🤝 Tie at {top:,} between {' & '.join(p.name for p in best)}.", draw=True)

    def winners(self, ids):
        """The last word: who won, and the badges that need the whole show."""
        back = bool(ids) and all(i in self.trailing for i in ids)
        self.comeback = back
        self.winner_ids = ids
        self.ev("over", p=ids, back=back)
        for i in ids:
            row = self.stats.get(i, {})
            if back:
                self.award(i, "comeback")
            if row.get("calls", 0) >= 5 and not row.get("misses") and not row.get("wrong"):
                self.award(i, "sharp")
            if self.s["rounds"] >= 3 and row.get("solves", 0) >= self.s["rounds"]:
                self.award(i, "sweep")

    def on_timeout(self):
        stage = self.stage
        if stage == "wheel":
            return self.resolve_spin()
        if stage == "vote":
            return self.check_vote(force=True)
        if stage == "grand":
            return self.grand_tick()
        if stage == "speed":
            return self.speed_tick()
        if stage == "wager":
            return self.check_wagers(force=True)
        if stage == "final":
            return self.check_final(force=True)
        if stage == "risk":
            return self.next_player(risk=False)
        if stage == "mystery":
            return self.mystery(self.room.players[self.room.turn], False)
        if stage == "solved":
            if self.final_stage != "next":
                return self.new_round()
            return self.start_wager() if self.finale == "wager" else self.start_grand() if self.finale else self.end_show()
        if stage == "results":
            return self.open_bonus() if self.bonus and self.bonus["won"] is None else self.finish()
        r = self.room
        p = r.players.get(r.turn)
        if stage == "bonus_spin":
            return self.do_spin(p)
        if stage == "bonus_pick":
            return self.choose(p, self.filled_draft())
        if stage == "bonus":
            return self.bonus_end(False)
        if stage == "rapid" and self.chance:
            return self.next_player(risk=False)
        if p and stage == "vowel" and self.wedge == "bought":
            self.bank[p.id] += VOWEL_COST            # #929: a bought vowel that was never called is refunded
            r.add_log(f"⏰ {p.name} ran out of time: the {VOWEL_COST} for the vowel goes back to their round bank.", "power")
        else:
            r.add_log(f"⏰ {p.name if p else 'The player'} ran out of time.", "power")
        self.ev("time", p=r.turn)
        self.next_player(risk=False)

    def on_leave(self, p):
        """#930: a player leaving mid-turn: whatever their wheel or letter was doing ends, and the next player
        spins; the last one left wins."""
        r = self.room
        was_turn = r.turn == p.id
        p.eliminated = True
        r.add_log(f"{p.name} left the game." + (f" (Their bought vowel's {VOWEL_COST} is lost.)" if was_turn and self.stage == "vowel" and self.wedge == "bought" else ""))
        left = r.contenders()
        if r.phase != "playing":
            return
        if self.bonus and left and p.id != self.bonus["p"]:   # the show is decided: the Bonus Round plays on
            return
        if len(left) == 1:
            return r.finish(left[0], f"🏳️ {p.name} left — {left[0].name} wins!")
        if not left:
            return r.finish(None, "Everyone left.")
        if self.bonus:
            return self.finish()
        self.picks.pop(p.id, None)
        self.tickets.pop(p.id, None)
        if self.stage == "grand":
            self.final_guess.pop(p.id, None)
            return self.check_grand()
        if self.stage == "vote":
            self.votes.pop(p.id, None)
            return self.check_vote()
        if self.stage == "wager":
            return self.check_wagers()
        if self.stage == "final":
            return self.check_final()
        if self.buzzer == p.id:
            self.buzz_over()
        if was_turn and self.stage != "solved":
            if self.stage == "wheel":
                self.spin = None
            self.next_player(risk=False)

    # -- view

    def meta(self, p):
        if p.id not in self.total:
            return ""
        bank = self.bank.get(p.id, 0)
        return f"💰{self.total[p.id]:,}" + (f" (+{bank:,})" if bank else "")

    def final_scores(self):
        return dict(self.total)

    def rundown(self):
        """The show's running order, and how far along it is."""
        parts = (["tossup"] if self.opener else []) + list(self.kinds) + ([self.finale] if self.finale else []) + (["bonus"] if self.bonus_on else [])
        at = {"tossup": 0, "grand": len(parts) - 1 - self.bonus_on, "wager": len(parts) - 1 - self.bonus_on, "bonus": len(parts) - 1}.get(
            self.kind, max(0, self.round - 1) + bool(self.opener))
        return {"parts": parts, "at": len(parts) - 1 if self.bonus and self.stage != "results" else at}

    def view(self, p):
        now = getattr(self.room, "paused", 0) or time.time()
        r, stage = self.room, self.stage
        spin = None
        if self.spin:
            spin = {k: self.spin[k] for k in ("id", "wedge", "turns", "by")}
            spin["left"] = max(0.0, self.spin["end"] - now)
            spin["secs"] = self.spin.get("secs", SPIN_SECS)
        over = r.phase == "over"
        b, shown = self.bonus, over or stage == "results"
        name, rule = KINDS[self.kind]
        seats = [r.players[i] for i in self.seats if i in r.players]
        turn = r.players.get(r.turn)
        terms = self.mystery_terms(turn if turn and turn.id in self.bank else None)
        return {"lucky": {
            "mode": "show" if self.show else "classic", "big": self.big, "daily_show": self.today if self.daily else None,
            "events": self.events, "kind": self.kind, "part": {"name": name, "rule": rule}, "rundown": self.rundown(),
            "pick": ({"can": self.can_pick(p), "mine": self.picks.get(p.id), "points": PICK_POINTS,
                      "won": self.pick_won.get(p.id, 0), "cap": PICK_CAP} if self.show else None),
            "hits": self.hits,
            "grand": ({"left": max(0, self.grand_end - now), "value": self.grand_value(),
                       "in": sorted(self.final_guess), "mine": self.final_guess.get(p.id)}
                      if stage == "grand" and not over else None),
            "results": self.grand_results if shown else None,
            "highlights": {"picks": self.pick_total, "hot": self.hot_total} if over and self.show else None,
            "wedges": [{"value": w, "label": WEDGE_LABEL.get(w, str(w))} for w in map(self.worth, self.wedges)],
            "stake": self.stake(), "stakes": self.stakes if len(self.stakes) > 1 else None,
            # 🔒 who has locked in; the guess itself only ever goes to its owner
            "locks": {"in": sorted(self.locks), "mine": self.locks.get(p.id), "can": self.can_lock(p), "bonus": self.lock_bonus() if self.can_lock(p) else 0, "rush": self.all_in()},
            "vote": {"opts": self.vote_opts, "votes": dict(self.votes)} if stage == "vote" else None,
            "speed": {"value": self.speed_value(), "drop": 0 if self.kind == "tossup" or self.buzzer else SPEED_DROP, "min": SPEED_MIN,
                      "locked": sorted(self.locked)} if stage == "speed" else None,
            "buzzer": self.buzzer, "attempt": self.attempt,
            "risk": RISK if stage == "risk" else None,
            "final": ({"stage": stage, "category": self.final_cat, "mask": self.final_mask() if stage == "final" else None,
                       "wagered": sorted(self.wagers), "guessed": sorted(self.final_guess), "mine": self.wagers.get(p.id)}
                      if stage in ("wager", "final") else None),
            "teams": ({i: self.team_of(i) for i in self.seats} if self.teams else None),
            "streak": self.streak,
            "fact": (self.last_answer or {}).get("fact") if stage == "solved" or over else None,
            "deciding": self.deciding if over else None,
            "daily": self.daily_view(p),
            "custom": sum(1 for c in getattr(r, "lucky_custom", []) if not c.get("used")),
            "author": self.wrote_it(p),
            "mystery": [terms[0], None if self.kind == "mystery" and self.big else MYSTERY_LOSE, terms[2]],
            "pure": PURE_BONUS if self.s.get("buy") else None,
            "board": self.answer if over else self.masked(), "category": self.category,
            "called": sorted(self.called), "stage": stage, "value": self.value, "wedge": self.wedge,
            "spin": spin, "round": self.round, "rounds": self.s["rounds"], "jackpot": self.jackpot,
            "pot": self.pot, "rate": self.rate, "chance": self.chance,
            "prize": [self.prize, *PRIZES[self.prize]] if self.prize else None,
            "tickets": sorted(self.tickets), "wilds": sorted(self.wilds) if self.bonus_on else [], "trips": {i: [t, TRIPS[t][1], TRIPS[t][0], *TRIPS[t][2:]] for i, t in self.trips.items() if t in TRIPS},
            "bank": self.bank, "total": self.total, "seats": self.seats, "last": self.last_answer,
            "standings": (getattr(self, "finale_standings", None) or self.standings(eligible={row["id"] for row in self.grand_results})
                          if self.grand_results else self.standings() if stage == "solved" else None),
            "bonus": ({"p": b["p"], "team": b.get("team"), "prize": b["prize"], "picks": b["picks"], "won": b["won"], "tries": b["tries"], "need": self.bonus_need(),
                       "draft": b.get("draft", "") if p.id == b["p"] else "",
                       "along": sorted(b["along"]), "mine": b["along"].get(p.id), "right": b["right"] if over else []} if b else None),
            "skip": {"can": self.can_skip(), "in": sorted(self.skips)} if not over else None,
            "fast": sorted(self.fast), "pace": self.s.get("pace", "show"),
            "cast": {q.id: [self.mind(q).title, self.mind(q).level] for q in seats if q.bot and not getattr(q, "standin", False)},
            "styles": {i: s for i, s in getattr(r, "lucky_style", {}).items() if i in self.seats},
            "buy": VOWEL_COST if self.s.get("buy") else None, "clock": self.s.get("clock") or r.settings["timer"] or None,
            "archive": self.archive(), "gameNo": getattr(r, "game_no", 0),
            "consLeft": self.consonants_left(),
            "wild": self.wild_letter if self.wedge == "wild" else None,           # #927
            "vowelsOnly": self.only_vowels(),   # #936
            "jackpotBase": 1000, "jackpotStep": 100,                                                   # #932
            "level": difficulty(self.answer),
            "hint": HINTS.get(self.category), "solveMin": self.solve_min(),
            "worth": (sum(n for _, n in self.win_parts(r.turn)[0]) if not over and r.turn in self.bank and self.kind != "bonus"
                      and stage in ("spin", "rapid", "letter", "vowel", "mystery") else None),   # what solving would pay whoever's turn it is
            "nums": {"mind": MIND_READER, "hot": HOT_BONUS, "pure": PURE_BONUS, "each": 250, "streak": STREAK_STEP},
            "report": {"stats": self.stats, "played": self.played, "back": self.comeback, "winners": getattr(self, "winner_ids", []),
                       "teams": getattr(self, "team_results", None)} if over else None,
        }}

    # -- the computer players (what they think is in lucky_bots.py; this only hands them what everyone can see)

    def seen(self, p):
        rivals = [self.total[q.id] for q in self.room.contenders() if q.id != p.id and q.id in self.total]
        return bots.Seen(category=self.category, mask=self.masked(), called=frozenset(self.called), wrong=frozenset(self.wrong),
                         phrases=tuple(PUZZLES.get(self.category, ())), bank=self.bank.get(p.id, 0), total=self.total.get(p.id, 0),
                         best=max(rivals, default=0), extra=sum(n for _, n in self.extras(p.id)), solve_min=self.solve_min(),
                         vowel_cost=VOWEL_COST if self.s.get("buy") else 0, wheel=tuple(map(self.worth, self.wedges)),
                         last=self.round >= self.s["rounds"])

    def idea_of(self, p, who, bar=0.0):
        """What this computer player thinks the answer is: it keeps a thought as long as the board allows it."""
        seen, guess = self.seen(p), self.ideas.get(p.id)
        if not (guess and bots.fits(seen, guess) and norm(guess) not in self.wrong):
            guess = bots.idea(seen, who, random, bar)
        self.ideas[p.id] = guess
        return guess

    def bot_ready(self):
        return self.stage in ("spin", "letter", "vowel", "mystery", "risk", "rapid", "bonus_spin", "bonus_pick", "bonus") and super().bot_ready()

    def bot_turn(self, p):
        who, seen, stage = self.mind(p), self.seen(p), self.stage
        if stage == "risk":
            return self.next_player(risk=False)
        if stage in ("bonus_spin", "bonus_pick", "bonus"):
            return self.bonus_bot(p, who, seen)
        if stage in ("spin", "rapid") and self.wrote_it(p):
            return self.next_player(risk=False)
        guess = self.idea_of(p, who)
        if stage == "letter":
            self.call_letter(p, bots.consonant(seen, who, random, guess) or "Z")
        elif stage == "vowel":
            self.call_letter(p, bots.vowel(seen, who, random, guess) or "E")
        elif stage == "mystery":
            win, lose, safe = self.mystery_terms(p)
            self.mystery(p, bots.opens_mystery(seen, who, random, safe, win, lose))
        elif stage == "rapid":
            self.rapid_bot(p, who, seen, guess)
        elif self.attempt == p.id:
            return self.solve(p, guess) if guess else self.next_player(risk=False)
        else:
            left = self.consonants_left()
            if not guess and not left and not bots.wants_vowel(seen, who, random, True):
                guess = self.ideas[p.id] = bots.last_resort(seen, who, random)   # nothing else to do: have a go
                if not guess:
                    self.room.add_log(f"🤷 {p.name} passes.", "info")
                    return self.next_player(risk=False)
            if guess and not (left and bots.spins_on(seen, who, random, guess)):
                return self.say_answer(p)
            if bots.wants_vowel(seen, who, random, not left or self.only_vowels()):
                self.buy_vowel(p)
                return self.bot_wait(.8, 1.2)
            return self.do_spin(p, random.uniform(.15, .95))
        if self.room.turn == p.id and self.stage in ("spin", "mystery", "rapid"):
            self.run += self.stage == "spin"
            self.bot_wait(1.1, 1.6)  # let people read the reveal before the next move

    def say_answer(self, p):
        """“I'd like to solve!”: the lights go down, and the answer comes a moment later."""
        self.think(p, True)
        self.bot_wait(1.3, 1.9, drama=True)

    def rapid_bot(self, p, who, seen, guess):
        """⚡ One letter, then the answer if it has one. Knowing the answer it calls its best letter first."""
        if self.attempt == p.id or self.chance:
            if guess:
                return self.solve(p, guess) if self.attempt == p.id else self.say_answer(p)
            return self.next_player(risk=False)
        cons, vowels = self.consonants_left() and not self.only_vowels(), any(v not in self.called for v in VOWELS)
        if guess and (who.level == "easy" or not any(c in CONSONANTS and c not in self.called for c in guess)):
            return self.say_answer(p)
        if vowels and (not cons or not guess and random.random() < .2 + .3 * who.vowels):
            return self.call_letter(p, bots.vowel(seen, who, random, guess))
        self.call_letter(p, bots.consonant(seen, who, random, guess) or bots.vowel(seen, who, random, guess) or "E")

    def bonus_bot(self, p, who, seen):
        b = self.bonus
        if self.stage == "bonus_spin":
            return self.do_spin(p, random.uniform(.5, 1))
        if self.stage == "bonus_pick":
            nc, nv, more = self.bonus_need()
            return self.choose(p, "".join(bots.bonus_letters(seen, who, random, nc + more, nv)))
        b["looks"] += 1   # the longer it looks, the bolder it gets
        guess = bots.idea(seen, who, random, .15 - .03 * b["looks"]) or (bots.last_resort(seen, who, random) if b["looks"] == 6 else None)
        if guess:
            self.bonus_guess(p, guess)
        if self.stage == "bonus" and self.room.phase == "playing":
            if b["looks"] >= 6:
                return self.bonus_end(False)
            self.bot_wait(3.4, 5)
