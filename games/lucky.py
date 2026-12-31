"""Lucky Letters: spin a prize wheel, call letters, solve the hidden phrase.

Cash wedges pay more in later puzzles (📈). While you wait you may lock in the answer (🔒) for a bonus.

Wedges: points, 💀 Bust (lose your round bank and turn), ⛔ Skip, 🎁 Wild (a random letter is
revealed for you), 🦊 Steal (call right and take 500 from the leader), ⚡ Jackpot (call right
and win the growing pot), ✨ Vowel (a vowel without paying for one), 🔍 Peek,
❓ Mystery (take 500 or flip), 🔔 Buzz. Solve on your turn to bank
your round winnings (minimum 1000). Most points after the last round wins."""
import random
import re
import time
from collections import defaultdict

from .base import Game, GameError
from . import wordsmith
from .lucky_puzzles import DECKS

VOWELS = "AEIOU"
CONSONANTS = "BCDFGHJKLMNPQRSTVWXYZ"
FREQ = "TNSRHLDCMFPGWYBVKXJQZ"  # common English consonants first
WEDGES = [500, 250, 700, "bust", 300, 600, "vowel", 400, 800, "skip", 350, 450, "wild", 900, "steal", "jackpot"]
WEDGE_LABEL = {"bust": "💀 BUST", "skip": "⛔ SKIP", "wild": "🎁 WILD", "steal": "🦊 STEAL",
               "jackpot": "⚡ JACKPOT", "vowel": "✨ VOWEL"}
SPIN_SECS = 4.0        # a medium spin; how hard the wheel is flicked makes it 3.2 to 4.8 s
SPIN_MIN, SPIN_VARY = 3.2, 1.6
STEAL = 500
SOLVE_MIN = 1000
MIND_READER = 500  # 🔮 solving with at least half of the letters still hidden
VOWEL_COST = 250   # with the Buy-a-vowel setting, paid from your round bank
REVEAL_SECS = 4.5  # a solved puzzle stays up (and is celebrated) before the next round
# #2161 more fun
WEDGE_LABEL.update({"peek": "🔍 PEEK", "mystery": "❓ MYSTERY", "buzz": "🔔 BUZZ"})
VOTE_SECS = 10.0       # the category vote
SPEED_START, SPEED_DROP, SPEED_MIN, SPEED_TICK = 2500, 80, 300, 2.2   # ⚡ speed round: the prize shrinks every second
BUZZ_SECS = 6.0        # 🔔 everyone may solve
RISK, RISK_SECS = 200, 6.0   # 🎲 the trailing player may pay for one more spin
MYSTERY_WIN, MYSTERY_LOSE = 1500, 500
MYSTERY_SAFE = 500     # …or take this and don't flip
LOCK_BASE, LOCK_EARLY = 250, 500   # 🔒 a right answer locked in while waiting: 250, plus up to 500 for an early one
STAKES = {2: [1, 2], 3: [1, 1.5, 2], 5: [1, 1, 1.5, 1.5, 2]}   # 📈 what the cash wedges are multiplied by, puzzle by puzzle
PURE_BONUS = 300       # 🧘 solved without buying a vowel
STREAK_STEP = 250      # 🔥 consecutive solves
WAGER_SECS, FINAL_SECS = 15.0, 30.0
PICK_POINTS, PICK_CAP, HOT_BONUS = 150, 450, 250
GRAND_TICK, GRAND_START, GRAND_DROP, GRAND_MIN = 3, 3000, 250, 750
FINAL_GIVEN = "RSTLNE"
PACKS = {"all": ("🎲 Everything", None),
         "food": ("🍔 Food & home", ["Food & Drink", "Around the House", "Things"]),
         "travel": ("✈️ Travel", ["Travel", "Places"]),
         "outdoors": ("🌲 Nature & animals", ["Nature", "Animals", "Places"]),
         "fun": ("🎉 Fun & events", ["Fun & Games", "Event", "On the Job", "Entertainment", "Hobbies", "Celebrations"]),
         "sayings": ("💬 Sayings & space", ["Phrase", "Space", "Everyday Sayings"])}
FACTS = {
    "BETTER LATE THAN NEVER": "Written down in English by Chaucer in the 1300s.",
    "PIECE OF CAKE": "Prizes of cake were given at 1800s US 'cakewalk' contests, hence 'easy'.",
    "BREAK A LEG": "Theatre folk say it because wishing 'good luck' backstage is thought to jinx a show.",
    "ACTIONS SPEAK LOUDER THAN WORDS": "A version shows up in a 1736 Pennsylvania newspaper.",
    "EVERY CLOUD HAS A SILVER LINING": "From a line in John Milton's poem Comus (1634).",
    "ONCE IN A BLUE MOON": "A 'blue moon' is a second full moon in one calendar month: about every 2.7 years.",
    "HIT THE NAIL ON THE HEAD": "Used for 'being exactly right' since the 1500s.",
    "BACK TO SQUARE ONE": "Possibly from board games or early football radio commentary grids.",
    "WHEN PIGS FLY": "Scottish versions say 'pigs may fly' as far back as the 1600s.",
    "SLOW AND STEADY WINS THE RACE": "The moral of Aesop's fable of the tortoise and the hare.",
    "SPILL THE BEANS": "Possibly from ancient votes cast with beans in a jar.",
    "UNDER THE WEATHER": "Sailors fell ill below deck, 'under the weather bow'.",
    "SHOOTING STAR": "Most are dust grains smaller than a pea, burning up 80 km up.",
    "THE MILKY WAY": "Our galaxy holds a few hundred billion stars.",
    "RINGS OF SATURN": "They are mostly ice and barely 10 m thick in places.",
    "BLACK HOLE": "The first picture of one (M87*) came out in 2019.",
    "NORTHERN LIGHTS": "Solar wind particles make oxygen glow green and red high in the sky.",
    "GIANT PANDA": "A panda spends 10 to 16 hours a day eating bamboo.",
    "HUMMINGBIRD": "Some hummingbirds beat their wings over 50 times a second.",
    "FLAMINGO": "Flamingos are pink from the shrimp and algae they eat.",
    "SEA TURTLE": "Sea turtles return to the beach where they hatched to lay eggs.",
    "SPELLING BEE": "The first US national spelling bee was held in 1925.",
    "TIC TAC TOE": "A perfectly played game always ends in a draw.",
    "JIGSAW PUZZLE": "The first ones (1760s) were maps cut up to teach geography.",
    "SNOW GLOBE": "Snow globes appeared at the 1878 Paris world's fair.",
    "PAPER AIRPLANE": "The distance record for a paper plane is over 88 m.",
}

PUZZLES = {
    "Food & Drink": ["PEANUT BUTTER AND JELLY", "HOT CHOCOLATE WITH MARSHMALLOWS", "FRESHLY SQUEEZED ORANGE JUICE",
                     "SPAGHETTI AND MEATBALLS", "GRILLED CHEESE SANDWICH", "BLUEBERRY PANCAKES",
                     "STRAWBERRY SHORTCAKE", "BUTTERED POPCORN", "CHOCOLATE CHIP COOKIES", "VEGETABLE SOUP"],
    "Around the House": ["KITCHEN TABLE", "FLUFFY BATH TOWELS", "WASHING MACHINE", "ROCKING CHAIR",
                         "COFFEE MAKER", "VACUUM CLEANER", "SPARE BEDROOM", "BOOKSHELF FULL OF NOVELS",
                         "WELCOME MAT", "GRANDFATHER CLOCK"],
    "Phrase": ["BETTER LATE THAN NEVER", "PIECE OF CAKE", "BREAK A LEG", "ACTIONS SPEAK LOUDER THAN WORDS",
               "EVERY CLOUD HAS A SILVER LINING", "ONCE IN A BLUE MOON", "HIT THE NAIL ON THE HEAD",
               "BACK TO SQUARE ONE", "THE BALL IS IN YOUR COURT", "WHEN PIGS FLY", "KEEP YOUR CHIN UP",
               "SLOW AND STEADY WINS THE RACE"],
    "Nature": ["RAINBOW AFTER THE STORM", "FALLING AUTUMN LEAVES", "SNOWCAPPED MOUNTAINS", "BUBBLING BROOK",
               "THUNDER AND LIGHTNING", "FIELD OF SUNFLOWERS", "CORAL REEF", "WILDFLOWER MEADOW",
               "MORNING DEW", "FOREST TRAIL"],
    "Fun & Games": ["HIDE AND SEEK", "JUMP ROPE", "BOARD GAME NIGHT", "MUSICAL CHAIRS", "TREASURE HUNT",
                    "WATER BALLOON FIGHT", "CROSSWORD PUZZLE", "PILLOW FORT", "KITE FLYING", "CARD TRICKS"],
    "Space": ["SHOOTING STAR", "ROCKET LAUNCH", "THE MILKY WAY", "FULL MOON", "SOLAR SYSTEM",
              "ASTRONAUT TRAINING", "SPACE STATION", "RINGS OF SATURN"],
    "Things": ["PAPER AIRPLANE", "BICYCLE HELMET", "ALARM CLOCK", "SUNGLASSES", "BIRTHDAY CANDLES",
               "UMBRELLA STAND", "POCKET KNIFE", "TELESCOPE", "SNOW GLOBE", "ROLLER SKATES"],
    "On the Job": ["FIREFIGHTER", "PASTRY CHEF", "SCHOOL TEACHER", "AIRLINE PILOT", "LIGHTHOUSE KEEPER",
                   "VETERINARIAN", "MARINE BIOLOGIST", "TAXI DRIVER",
                   "PARK RANGER", "ZOOKEEPER", "TOUR GUIDE", "MAIL CARRIER", "PIZZA DELIVERY DRIVER", "WEDDING PHOTOGRAPHER"],
    # #937: more phrases everywhere, and three new categories
    "Places": ["AMUSEMENT PARK", "PUBLIC LIBRARY", "FARMERS MARKET", "TRAIN STATION", "HAUNTED HOUSE",
               "COUNTY FAIR", "ICE SKATING RINK", "BOWLING ALLEY", "SANDY BEACH", "AQUARIUM GIFT SHOP"],
    "Animals": ["GIANT PANDA", "BOTTLENOSE DOLPHIN", "SNOWY OWL", "BUMBLEBEE", "GOLDEN RETRIEVER",
                "SEA TURTLE", "FLAMINGO", "PORCUPINE", "HUMMINGBIRD", "KOALA BEAR"],
    "Event": ["SURPRISE BIRTHDAY PARTY", "SCHOOL TALENT SHOW", "FAMILY REUNION", "SUMMER CAMP",
              "FIREWORKS DISPLAY", "BAKE SALE", "SCIENCE FAIR", "MOVIE MARATHON", "GARAGE SALE", "SPELLING BEE"],
}
_EXTRA = {
    "Food & Drink": ["FRENCH TOAST", "TACO TUESDAY", "APPLE PIE A LA MODE", "LEMONADE STAND", "FRUIT SALAD", "BANANA SPLIT"],
    "Around the House": ["LAUNDRY BASKET", "FRONT PORCH SWING", "SQUEAKY FLOORBOARDS", "JUNK DRAWER", "SMOKE DETECTOR"],
    "Phrase": ["TIME FLIES WHEN YOU ARE HAVING FUN", "PRACTICE MAKES PERFECT", "NO PLACE LIKE HOME", "EASY AS PIE",
               "SPILL THE BEANS", "UNDER THE WEATHER"],
    "Nature": ["NORTHERN LIGHTS", "DESERT SAND DUNES", "TIDE POOLS", "MOSSY BOULDER", "WATERFALL MIST"],
    "Fun & Games": ["TIC TAC TOE", "JIGSAW PUZZLE", "SCAVENGER HUNT", "SACK RACE", "FRISBEE GOLF"],
    "Space": ["BLACK HOLE", "LUNAR ECLIPSE", "METEOR SHOWER", "MISSION CONTROL", "ALIEN SPACESHIP"],
    "Things": ["FLASHLIGHT", "WIND CHIMES", "TOOTHBRUSH", "WATERING CAN", "MAGNIFYING GLASS"],
}
for _cat, _more in _EXTRA.items():
    PUZZLES[_cat] = PUZZLES[_cat] + _more
PUZZLES.update(DECKS)
_RARE = set("JKQXZVWY")


def difficulty(phrase):
    """#937: a rough tier for a phrase: short phrases with common letters are easy, long ones full of different
    and rare letters are hard. 1 easy, 2 medium, 3 hard."""
    letters = [c for c in phrase if c.isalpha()]
    score = len(set(letters)) + 2 * len(set(letters) & _RARE) + len(phrase.split()) - 0.15 * len(letters)
    return 1 if score < 9 else 2 if score < 13 else 3


def norm(text):
    # #1675: a hyphen is a word break, so "WELL-KNOWN" and "WELL KNOWN" are the same guess
    return re.sub(r"\s+", " ", re.sub(r"[^A-Z ]", "", re.sub(r"[-\u2013]", " ", str(text).upper()))).strip()


_by_len = None


def words_by_len():
    global _by_len
    if _by_len is None:
        _by_len = defaultdict(list)
        for w in wordsmith.words():
            _by_len[len(w)].append(w)
    return _by_len


class Lucky(Game):
    id = "lucky"
    solo_bots = 2
    category = "words"
    howto = [
        "Spin the wheel, then call a consonant. Each time it appears, you earn the wedge's value.",
        "Game Show: predict an opponent’s next successful consonant for 150 (up to 450 a puzzle). Three correct calls in a turn earn 250 once. Last place gets a free retry after a miss once a puzzle.",
        "Grand Finale: everyone gets one private guess in 30 seconds. Each reveal cuts the 3,000 prize by 250. Final Wager replaces this finale.",
        "Right? Keep going: spin again or solve. Wrong or already called? Next player.",
        "Vowels: 💰 buy one for 250 from your round bank (the host can switch this off), or land on ✨ VOWEL. 💀 BUST wipes your round bank.",
        "🎁 WILD reveals a free letter, 🦊 STEAL takes 500 from the leader, ⚡ JACKPOT wins the pot.",
        f"❓ MYSTERY: call a letter right, then take {MYSTERY_SAFE} or flip for +{MYSTERY_WIN:,} / −{MYSTERY_LOSE}.",
        f"🔒 Know it while you wait? Lock in the answer, once a puzzle. If you're right when someone else solves it, you earn {LOCK_BASE} to {LOCK_BASE + LOCK_EARLY}: the earlier, the more.",
        "📈 The cash wedges pay more in later puzzles, up to double in the last one.",
        f"🔮 Solve while half the letters or more are still hidden for +{MIND_READER}.",
        "Solve on your turn to bank your round (at least 1000). Most points after the last round wins.",
        "📚 The puzzle archive lists every solved phrase with its category and who solved it. A rematch brings new puzzles.",
    ]
    name = "Lucky Letters"
    icon = "🔡"
    blurb = "Spin the 3D prize wheel, call letters and solve the hidden phrase before your rivals do."
    badges = {**Game.badges, "mind_reader": ("🔮", "Mind reader", "Solve a puzzle with half its letters or more still hidden")}
    min_players = 2
    max_players = 6
    record_defaults = {"mode": "classic", "pack": "all", "vote": False, "speed": False, "final": False, "teams": False, "bust": True, "buzz": True, "stakes": False}   # #2161
    setting_notes = {"mode": {"show": "Faster spins, Lucky Picks, hot streaks and a shared finale.",
                              "classic": "Original spin timing and paid retries, with no extra finale."}}
    settings_schema = {
        "mode": ("Format", [("show", "Game Show"), ("classic", "Classic")], "show"),
        "rounds": ("Rounds", [(2, "2 puzzles"), (3, "3 puzzles"), (5, "5 puzzles")], 3),
        "clock": ("Time to call a letter", [(0, "No limit"), (10, "10 s"), (15, "15 s"), (20, "20 s")], 15),
        "buy": ("Buy a vowel", [(False, "Off: ✨ wedge only"), (True, f"💰 On ({VOWEL_COST} from your round)")], True),
        "stakes": ("📈 Rising stakes", [(True, "On: cash wedges pay up to double by the last puzzle"), (False, "Off: the same every puzzle")], True),
        "level": ("Puzzles", [("mixed", "🎲 Mixed"), ("easy", "🙂 Easier"), ("hard", "🧠 Harder")], "mixed"),   # #937
        "pack": ("📦 Puzzle pack", [(k, v[0]) for k, v in PACKS.items()], "all"),
        "vote": ("🗳 Category vote", [(False, "Off"), (True, "On: vote on each puzzle's category")], False),
        "speed": ("⚡ Speed round", [(False, "Off"), (True, "On: the last puzzle fills itself in, anyone can solve")], False),
        "final": ("🏁 Final wager", [(False, "Off"), (True, "On: wager up to your winnings on one last puzzle")], False),
        "teams": ("👥 Teams", [(False, "Off"), (True, "On: partners across the table (4 or 6 players)")], False),
        "bust": ("💀 Bust wedge", [(True, "On"), (False, "Off: a low-pressure wheel")], True),
        "buzz": ("🔔 Buzz wedge", [(True, "On: everyone may solve for 6 s"), (False, "Off")], True),
    }

    def letter_clock(self):
        """After a spin lands on a letter wedge: this game's own clock, else the room's turn timer (#63)."""
        r = self.room
        t = self.s.get("clock") or r.settings["timer"]
        r.deadline = time.time() + t if t else None

    def start(self, seated, rng):
        self.rng = rng
        self.show = self.s.get("mode") == "show"
        self.grand_results = None
        self.pick_total = {}
        self.pick_won = {}
        self.hot_total = {}
        self.reset_turn()
        self.seats = [p.id for p in seated]
        self.total = {p.id: 0 for p in seated}
        self.bank = {p.id: 0 for p in seated}
        pool = self.pool()
        lv = self.s.get("level", "mixed")
        if lv in ("easy", "hard"):
            tiered = [q for q in pool if (difficulty(q[1]) <= 2 if lv == "easy" else difficulty(q[1]) >= 2)]
            pool = tiered if len(tiered) >= self.s["rounds"] else pool
        # puzzles played in this room tonight are kept back on a rematch (so the 📚 archive never holds a
        # puzzle that's on the board), until the pool runs low
        seen = getattr(self.room, "lucky_seen", set())
        fresh = [q for q in pool if q[1] not in seen]
        if len(fresh) < self.s["rounds"]:
            archived = {e.get("answer") for e in getattr(self.room, "lucky_archive", [])}
            seen, fresh = set(), [q for q in pool if q[1] not in archived]
            if len(fresh) < self.s["rounds"]:
                fresh = pool
        self.queue = rng.sample(fresh, self.s["rounds"])
        self.room.lucky_seen = seen | {q[1] for q in self.queue}
        self.round = 0
        self.jackpot = 1000
        self.spin = None
        self.spin_seq = 0
        self.last_answer = None
        self.starter = rng.randrange(len(seated))
        self.rot_n = len(seated)   # #1669: the round-starter rotation is fixed at the match's own seat count
        # #2161: the wheel for this game (a 🔍 peek, a ❓ mystery and a 🔔 buzz wedge; no 💀 in a low-pressure game)
        self.wedges = [w if (w != "bust" or self.s.get("bust", True)) else 250 for w in WEDGES] + ["peek", "mystery"]
        if self.s.get("buzz", True):
            self.wedges.append("buzz")
        self.stakes = list(STAKES.get(self.s["rounds"], [1])) if self.s.get("stakes") else [1]
        self.locks = {}
        self.streak = {"by": None, "n": 0}
        self.spin_log = []
        self.deciding = None
        n = len(seated)
        self.teams = n // 2 if self.s.get("teams") and n in (4, 6) else 0
        self.final_stage = None
        self.wagers, self.final_guess = {}, {}
        # custom room puzzles take the place of the last queued rounds (#2161.15)
        custom = [c for c in getattr(self.room, "lucky_custom", []) if not c.get("used")]
        for k, c in enumerate(custom[: max(0, len(self.queue) - 1)]):
            self.queue[len(self.queue) - 1 - k] = ("📝 Room puzzle", c["phrase"])
            c["used"] = True
        self.new_round()

    def __setstate__(self, st):   # rooms saved before #2161
        st.setdefault("show", False)
        st.setdefault("grand_results", None)
        st.setdefault("pick_total", {})
        st.setdefault("hot_total", {})
        st.setdefault("picks", {})
        st.setdefault("pick_won", {})
        st.setdefault("hits", 0)
        st.setdefault("wedges", list(WEDGES))
        st.setdefault("streak", {"by": None, "n": 0})
        st.setdefault("spin_log", [])
        st.setdefault("deciding", None)
        st.setdefault("teams", 0)
        st.setdefault("final_stage", None)
        st.setdefault("wagers", {})
        st.setdefault("final_guess", {})
        st.setdefault("bought", set())
        st.setdefault("risked", set())
        st.setdefault("locked", set())
        st.setdefault("stakes", [1])   # a game saved before 📈 / 🔒 plays on without rising stakes
        st.setdefault("locks", {})
        self.__dict__.update(st)

    def pool(self, cats=None):
        names = PACKS.get(self.s.get("pack", "all"), PACKS["all"])[1]
        choices = [(cat, phrase) for cat, phrases in PUZZLES.items() for phrase in phrases
                   if (names is None or cat in names) and (cats is None or cat in cats)]
        # The daily answer can already be known to anyone in the room.
        if len(choices) > 6:
            daily = self.daily_puzzle()[1][1]
            choices = [q for q in choices if q[1] != daily]
        return choices

    def stake(self):
        """📈 This puzzle's multiplier for the cash wedges."""
        return self.stakes[min(max(self.round, 1), len(self.stakes)) - 1]

    def worth(self, w):
        """A wedge as it counts in this puzzle: cash is multiplied, the special ones stay as they are."""
        return int(w * self.stake()) if isinstance(w, int) else w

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
        r = self.room
        self.category, self.answer = self.queue[self.round]
        self.round += 1
        if self.s.get("vote") and not self.category.startswith("📝") and not (self.s.get("speed") and self.round == self.s["rounds"] and self.round > 1):
            return self.open_vote()
        self.start_puzzle()

    def open_vote(self):
        """#2161.1: three categories (from the pack) to vote on; the most votes picks the puzzle."""
        r = self.room
        cats = sorted({c for c, _ in self.pool()})
        self.vote_opts = self.rng.sample(cats, min(3, len(cats)))
        self.votes = {}
        self.answer, self.called, self.wrong, self.locked = "", set(), set(), set()
        self.bank = {i: 0 for i in self.seats}
        self.wedge, self.value, self.wild_letter, self.vowels_only = None, 0, None, False
        for i in self.seats:
            q = r.players.get(i)
            if q and q.bot and not q.eliminated:
                self.votes[i] = self.rng.choice(self.vote_opts)
        self.stage = "vote"
        r.turn = None
        r.deadline = time.time() + VOTE_SECS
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
        fresh = [ph for c, ph in self.pool([pick]) if ph not in seen] or [ph for c, ph in self.pool([pick])]
        self.category, self.answer = pick, self.rng.choice(fresh)
        r.lucky_seen = seen | {self.answer}
        r.add_log(f"🗳 {pick} wins the vote ({top} vote{'s' if top != 1 else ''}).", "info")
        self.start_puzzle()

    def start_puzzle(self):
        r = self.room
        self.reset_turn()
        self.pick_won = {}
        self.called = set()
        self.wrong = set()          # #933 wrong solves already tried this round
        self.wild_letter = None     # #927
        self.vowels_only = False    # #936
        self.bank = {i: 0 for i in self.seats}
        self.stage = "spin"
        self.value = 0
        self.wedge = None
        self.bought = set()          # #2161.5 who bought a vowel this round
        self.risked = set()          # #2161.10 one risk spin each a round
        self.locked = set()          # wrong guesses in a buzz / the speed round
        self.locks = {}              # 🔒 answers locked in while waiting: pid -> {"guess", "bonus"}
        self.fact = None
        first = self.room.players.get(self.seats[(self.starter + self.round - 1) % getattr(self, 'rot_n', len(self.seats))])
        if not first or first.eliminated:
            first = r.contenders()[0]
        if self.s.get("speed") and self.round == self.s["rounds"] and self.round > 1:
            return self.start_speed()
        r.add_log(f"🎡 Round {self.round}/{self.s['rounds']} — category: {self.category}. {first.name} spins first.", "big")
        self.begin(first)

    # -- ⚡ the speed round (#2161.2 / .9): the letters turn over by themselves; anyone may buzz in and solve

    def start_speed(self):
        r = self.room
        self.stage = "speed"
        r.turn = None
        self.speed_at = time.time()
        r.deadline = time.time() + SPEED_TICK
        r.add_log(f"⚡ SPEED ROUND — {self.category}! Letters turn over by themselves; the prize shrinks every second. Anyone can solve, one guess each.", "big")
        self.moment("⚡ SPEED ROUND: anyone can solve!", "gold", "fanfare")

    def speed_value(self):
        return max(SPEED_MIN, int(SPEED_START - SPEED_DROP * (time.time() - getattr(self, "speed_at", time.time()))) // 10 * 10)

    def speed_tick(self):
        r = self.room
        # bots try first (a bot that knows it now buzzes in)
        for i in self.seats:
            q = r.players.get(i)
            if q and q.bot and not q.eliminated and not self.wrote_it(q) and i not in self.locked and random.random() < {"easy": 0.35, "normal": 0.55, "hard": 0.8}.get(q.bot, 0.5):
                g = self.try_solve(q)
                if g:
                    return self.solve(q, g)
        hidden = self.hidden()
        if not hidden or len(hidden) <= 1:
            r.add_log(f"⚡ Nobody got it: it was “{self.answer}”.", "big")
            self.called |= set(self.answer)
            self.last_answer = {"category": self.category, "answer": self.answer, "by": "nobody", "won": 0, "parts": [], "fact": self.fact_of()}
            return self.after_solve()
        ch = self.rng.choice([c for c in hidden if c in CONSONANTS] or hidden)
        self.called.add(ch)
        r.deadline = time.time() + SPEED_TICK

    # -- Final puzzles

    def finale_puzzle(self):
        r = self.room
        played = {ph for _, ph in self.queue} | {self.answer}
        pool = [q for q in self.pool() if q[1] not in played] or self.pool()
        r.lucky_seen = getattr(r, "lucky_seen", set())
        fresh = [q for q in pool if q[1] not in r.lucky_seen]
        cat, phrase = self.rng.choice(fresh or pool)
        r.lucky_seen.add(phrase)
        return cat, phrase

    def start_grand(self):
        self.mark_round()
        self.category, self.answer = self.finale_puzzle()
        self.final_stage = self.stage = "grand"
        self.called, self.locks, self.final_guess = set(), {}, {}
        self.bank = dict.fromkeys(self.seats, 0)
        self.spin = self.wedge = self.last_answer = None
        self.value = 0
        self.grand_end = time.time() + FINAL_SECS
        self.room.deadline = self.grand_end - FINAL_SECS + GRAND_TICK
        self.room.add_log("Grand Finale! One private answer each. Every reveal drops the prize by 250.", "big")

    def grand_value(self):
        return max(GRAND_MIN, GRAND_START - GRAND_DROP * len(self.called))

    def grand_guess(self, p, guess):
        if self.stage != "grand" or p.eliminated or time.time() >= self.grand_end:
            raise GameError("The finale is closed.")
        if p.id in self.final_guess:
            raise GameError("Your answer is already in.")
        g = norm(guess)
        if not self.fits(g):
            raise GameError("Check the revealed letters.")
        self.final_guess[p.id] = (g, self.grand_value())
        self.check_grand()

    def grand_tick(self):
        r = self.room
        if r.deadline >= self.grand_end or time.time() >= self.grand_end:
            return self.check_grand(force=True)
        hidden = self.hidden()
        if len(hidden) > 1:
            self.called.add(self.rng.choice(hidden))
        r.deadline = min(self.grand_end, r.deadline + GRAND_TICK)
        # Use only the public category, board and known phrase list. No access to the solution.
        mask = self.masked()
        shown = sum(c.isalpha() for c in mask) / len(mask.replace(" ", ""))
        candidates = [ph for ph in PUZZLES[self.category] if self.fits(ph)]
        for q in r.contenders():
            if not q.bot or q.id in self.final_guess or not candidates:
                continue
            threshold, chance = {"easy": (.6, .4), "normal": (.45, .6), "hard": (.35, .8)}[q.bot]
            if shown >= threshold and self.rng.random() < chance:
                self.final_guess[q.id] = (self.rng.choice(candidates), self.grand_value())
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
            self.grand_results.append({"id": q.id, "name": q.name, "guess": guess, "won": won})
        winners = [row for row in self.grand_results if row["won"]]
        if winners:
            entry = {"game": self.room.game_no, "round": self.round, "rounds": self.s["rounds"],
                     "grand": True, "category": self.category, "answer": self.answer,
                     "by": ", ".join(row["name"] for row in winners), "won": sum(row["won"] for row in winners),
                     "mind": False}
            self.room.lucky_archive = (getattr(self.room, "lucky_archive", []) + [entry])[-30:]
        self.final_stage = self.stage = "results"
        self.called.update(self.answer.replace(" ", ""))
        self.room.add_log(f"Grand Finale — {self.answer}! " + ", ".join(
            f"{row['name']} +{row['won']:,}" for row in self.grand_results), "big")
        self.finish()

    def start_wager(self):
        r = self.room
        self.final_cat, self.final_answer = self.finale_puzzle()
        self.final_stage = "wager"
        self.stage = "wager"
        r.turn = None
        self.wagers, self.final_guess = {}, {}
        for i in self.seats:
            q = r.players.get(i)
            if q and q.bot and not q.eliminated:
                self.wagers[i] = int(self.total[i] * {"easy": 0.2, "normal": 0.4, "hard": 0.6}.get(q.bot, 0.4)) // 50 * 50
        r.deadline = time.time() + WAGER_SECS
        r.add_log(f"🏁 FINAL WAGER: one last puzzle ({self.final_cat}). Bet up to your winnings, then one guess each.", "big")
        self.check_wagers()

    def check_wagers(self, force=False):
        r = self.room
        live = [i for i in self.seats if i in r.players and not r.players[i].eliminated]
        if not force and not all(i in self.wagers for i in live):
            return
        for i in live:
            self.wagers.setdefault(i, 0)
        self.stage = "final"
        self.final_stage = "final"
        for i in live:
            q = r.players[i]
            if q.bot:
                ok = random.random() < {"easy": 0.3, "normal": 0.5, "hard": 0.7}.get(q.bot, 0.5)
                self.final_guess[i] = self.final_answer if ok else "NOT SURE"
        r.deadline = time.time() + FINAL_SECS
        self.check_final()

    def final_mask(self):
        return "".join(ch if not ch.isalpha() or ch in FINAL_GIVEN else "_" for ch in self.final_answer)

    def check_final(self, force=False):
        r = self.room
        live = [i for i in self.seats if i in r.players and not r.players[i].eliminated]
        if not force and not all(i in self.final_guess for i in live):
            return
        res = []
        for i in live:
            ok = norm(self.final_guess.get(i, "")) == norm(self.final_answer)
            w = self.wagers.get(i, 0)
            self.total[i] += w if ok else -w
            res.append(f"{r.players[i].name} {'✅ +' if ok else '❌ −'}{w:,}")
        r.add_log(f"🏁 The final puzzle was “{self.final_answer}”: " + ", ".join(res) + ".", "big")
        self.final_stage = "done"
        self.finish()

    def wager(self, p, amount):
        if self.stage != "wager":
            raise GameError("No wager right now.")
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
        self.check_final()

    # Game Show: the server keeps each pick private until the letter is called.
    def reset_turn(self):
        self.picks = {}
        self.hits = 0

    def can_pick(self, p):
        turn = self.room.turn
        return (self.show and self.room.phase == "playing" and turn in self.seats and p.id in self.seats
                and p.id != turn and not p.eliminated and not self.wrote_it(p)
                and (not self.teams or self.team_of(turn) != self.team_of(p.id))
                and self.stage in ("spin", "wheel", "letter") and self.consonants_left()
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
                self.room.add_log(f"★ Lucky Pick! {q.name} called it +{PICK_POINTS}.", "power")
        self.picks.clear()

    def complete_board(self, p):
        if self.stage == "spin" and not self.hidden():
            if self.wrote_it(p):
                self.next_player(risk=False)
                p = self.room.players[self.room.turn]
            self.solve(p, self.answer)

    def begin(self, p):
        self.stage = "spin"
        self.room.begin_turn(p.id)

    def next_player(self, risk=True):
        """The turn passes on. #2161.10: a trailing player may first pay to spin once more."""
        r = self.room
        p = r.players.get(r.turn)
        self.reset_turn()
        if risk and not self.show and p and not p.eliminated and self.offer_risk(p):
            return
        self.stage = "spin"
        r.advance()

    def missed_letter(self, p):
        live = self.room.contenders()
        if (self.show and p.id not in self.risked and self.consonants_left()
                and self.total[p.id] == min(self.total[q.id] for q in live)
                and self.total[p.id] < max(self.total[q.id] for q in live)):
            self.reset_turn()
            self.risked.add(p.id)
            self.moment(f"Second chance! {p.name} spins again for free.", "cool", "power")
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
            if p.bot != "easy" and random.random() < 0.5:
                self.take_risk(p)
                return True
            return False
        self.stage = "risk"
        self.room.deadline = time.time() + RISK_SECS
        self.room.add_log(f"🎲 {p.name} is behind: pay {RISK} for one more spin?", "power")
        return True

    def take_risk(self, p):
        self.total[p.id] -= RISK
        self.room.add_log(f"🎲 {p.name} risks {RISK} for another spin!", "power")
        self.stage = "spin"
        self.do_spin(p)

    def hidden(self):
        return sorted(ch for ch in set(self.answer) if ch.isalpha() and ch not in self.called)

    def consonants_left(self):
        return any(c not in self.called for c in CONSONANTS)

    def masked(self):
        return "".join(ch if not ch.isalpha() or ch in self.called else "_" for ch in self.answer)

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
        if t == "solve" and self.stage in ("speed", "buzz"):
            if p.id in self.locked:
                raise GameError("You've had your guess.")
            return self.solve(p, a.get("guess"))
        if t == "lock":
            return self.lock_in(p, a.get("guess"))
        self.require_turn(p)
        if self.stage == "mystery":
            if t not in ("take", "flip"):
                raise GameError(f"Take {MYSTERY_SAFE} or flip.")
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
            if self.stage != "spin":
                raise GameError("Call a letter first.")
            if not self.consonants_left():   # #671: nothing left to call after a spin
                raise GameError("Every consonant has been called: buy a vowel or solve the puzzle.")
            return self.do_spin(p, self.power_of(a.get("power")))
        if t == "letter":
            return self.call_letter(p, str(a.get("letter") or "").upper())
        if t == "buy":
            return self.buy_vowel(p)
        if t == "solve":
            if self.stage != "spin":
                raise GameError("You can solve at the start of your turn or after a correct letter.")
            return self.solve(p, a.get("guess"))
        raise GameError("Unknown action.")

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
        idx = pick[self.rng.randrange(len(pick))]
        secs = round(2.2 + 1.3 * power if self.show else SPIN_MIN + SPIN_VARY * power, 2)
        self.spin = {"id": self.spin_seq, "wedge": idx, "turns": 2 + round(3 * power) + self.rng.randint(0, 1),
                     "secs": secs, "end": time.time() + secs, "by": p.id}
        self.stage = "wheel"
        if self.wedges[idx] != "jackpot":
            self.jackpot += 100
        r.deadline = self.spin["end"]  # on_timeout resolves the spin when the wheel stops
        r.bot_at = self.spin["end"] + 1.0

    def on_restore(self, shift):
        """#1662: the room was paused (or the server was down) for `shift` s: a spin still turning keeps its time left."""
        if self.stage == "grand":
            self.grand_end += shift
        if self.spin:
            self.spin["end"] += shift
        for name in ("bot_at", "deadline"):
            if getattr(self.room, name, None):
                setattr(self.room, name, getattr(self.room, name) + shift)

    def resolve_spin(self):
        r = self.room
        p = r.players[r.turn]
        w = self.worth(self.wedges[self.spin["wedge"]])
        self.wedge = w
        self.spin_log.append({"id": self.spin["id"], "by": p.id, "wedge": self.spin["wedge"], "turns": self.spin["turns"], "gain": 0, "round": self.round,
                              "label": WEDGE_LABEL.get(w, str(w))})   # as it read then: the stakes change
        t = r.settings["timer"]
        r.deadline = time.time() + t if t else None
        if isinstance(w, int):
            self.value, self.stage = w, "letter"
            self.letter_clock()
            r.add_log(f"🎡 {p.name} spun {w:,}.")
        elif w == "bust":
            lost = self.bank[p.id]
            self.bank[p.id] = 0
            r.add_log(f"💀 BUST! {p.name} loses {lost:,} and their turn.", "power")
            self.next_player()
        elif w == "skip":
            r.add_log(f"⛔ {p.name} lands on SKIP.", "power")
            self.next_player()
        elif w == "wild":
            hidden = [c for c in self.hidden() if c in CONSONANTS] or self.hidden()
            if hidden:
                ch = self.rng.choice(hidden)
                n = self.answer.count(ch)
                self.called.add(ch)
                self.wild_letter = ch
                self.bank[p.id] += 250 * n
                r.add_log(f"🎁 WILD! The {ch}{'s' if n > 1 else ''} light up for {p.name} (+{250 * n:,}). Spin again or solve!", "power")
                self.bots_lock()
            self.stage = "spin"
        elif w == "peek":
            hidden = self.hidden()
            if hidden:
                ch = self.rng.choice(hidden)
                self.called.add(ch)
                r.add_log(f"🔍 PEEK: the {ch}{'s' if self.answer.count(ch) > 1 else ''} turn over (no cash). {p.name} spins again or solves.", "power")
                self.bots_lock()
            self.stage = "spin"
        elif w == "mystery":
            self.value, self.stage = 0, "letter"
            self.letter_clock()
            r.add_log(f"❓ MYSTERY: call a letter right, then take {MYSTERY_SAFE:,} or flip for +{MYSTERY_WIN:,} / −{MYSTERY_LOSE:,}!", "power")
        elif w == "buzz":
            self.stage = "buzz"
            self.locked = set()
            r.deadline = time.time() + BUZZ_SECS
            r.add_log(f"🔔 BUZZ! Everyone may solve for {int(BUZZ_SECS)} s (one guess each).", "power")
            self.moment("🔔 BUZZ: anyone can solve!", "cool", "power")
        elif w == "vowel":
            self.value, self.stage = 100, "vowel"
            self.letter_clock()
            r.add_log(f"✨ {p.name} may call a vowel.", "power")
        elif w == "steal":
            self.value, self.stage = 300, "letter"
            self.letter_clock()
            r.add_log(f"🦊 {p.name} spun STEAL — call a letter right to take {STEAL:,} from the leader!", "power")
        elif w == "jackpot":
            self.value, self.stage = 500, "letter"
            self.letter_clock()
            r.add_log(f"⚡ JACKPOT wedge! {p.name} wins 💰{self.jackpot:,} with a correct letter.", "power")

        if self.show and self.stage == "letter":
            left = [c for c in FREQ if c not in self.called]
            for q in r.contenders():
                if q.bot and self.can_pick(q):
                    self.picks[q.id] = self.rng.choice(left[:{"easy": 10, "normal": 6, "hard": 4}[q.bot]])
        if w in ("peek", "wild"):
            if self.picks:
                self.picks = {i: c for i, c in self.picks.items() if c not in self.called}
            self.complete_board(p)

    def buy_vowel(self, p):
        r = self.room
        if not self.s.get("buy"):
            raise GameError("Vowels come from the ✨ wedge in this game.")
        if self.stage != "spin":
            raise GameError("Buy a vowel at the start of your turn or after a right letter.")
        if all(v in self.called for v in VOWELS):
            raise GameError("Every vowel has been called.")
        if self.bank[p.id] < VOWEL_COST:
            raise GameError(f"A vowel costs {VOWEL_COST} from this round's winnings.")
        self.bank[p.id] -= VOWEL_COST
        self.bought.add(p.id)
        self.value, self.stage, self.wedge = 0, "vowel", "bought"
        self.letter_clock()
        r.add_log(f"💰 {p.name} buys a vowel.")

    def call_letter(self, p, ch):
        r = self.room
        if self.stage not in ("letter", "vowel"):
            raise GameError("Spin first.")
        allowed = VOWELS if self.stage == "vowel" else CONSONANTS
        if len(ch) != 1 or ch not in allowed:
            raise GameError("Pick a vowel." if self.stage == "vowel" else "Pick a consonant.")
        if ch in self.called:
            r.add_log(f"🔁 {ch} was already called — {p.name}'s turn ends.")
            return self.next_player()
        n = self.answer.count(ch)
        if self.show and self.stage == "letter":
            self.settle_picks(ch, n)
        self.called.add(ch)
        if n and self.hidden() and not any(c in CONSONANTS for c in self.hidden()) and not getattr(self, "vowels_only", False):
            self.vowels_only = True
            r.add_log("🔤 Only vowels are hidden now: buy one, land on ✨, or solve!", "power")   # #936
        if not n:
            r.add_log(f"❌ No {ch} for {p.name}.")
            return self.missed_letter(p)
        if self.show and not self.wrote_it(p):
            self.hits += 1
            if self.hits == 3:
                self.total[p.id] += HOT_BONUS
                self.hot_total[p.id] = self.hot_total.get(p.id, 0) + HOT_BONUS
                self.moment(f"🔥 Three in a row! {p.name} +{HOT_BONUS}", "gold", "rise")
        self.bots_lock()
        gain = self.value * n
        if self.wedge == "mystery":
            r.add_log(f"✅ {n} × {ch} — {p.name}: take {MYSTERY_SAFE:,}, or flip for +{MYSTERY_WIN:,} / −{MYSTERY_LOSE:,}?", "question")
            if self.spin_log and self.spin_log[-1]["by"] == p.id:
                self.spin_log[-1].update(letter=ch, n=n)
            self.stage = "mystery"
            return self.letter_clock()
        if self.wedge == "bought":
            r.add_log(f"✅ {n} × {ch} for {p.name}.", "question")
            self.stage = "spin"
            t = r.settings["timer"]
            r.deadline = time.time() + t if t else None
            return self.complete_board(p)
        extra = ""
        if self.wedge == "jackpot":
            gain += self.jackpot
            extra = f" plus the ⚡ jackpot of {self.jackpot:,}!"
            self.jackpot = 1000
        if self.wedge == "steal":
            others = [i for i in self.seats if i != p.id and i in r.players and not r.players[i].eliminated]   # #928
            if others:
                leader = max(others, key=lambda i: self.total[i])
                taken = min(STEAL, self.total[leader])
                self.total[leader] -= taken
                self.bank[p.id] += taken
                if taken:
                    extra = f" and stole {taken:,} from {r.players[leader].name}! 🦊"
        self.bank[p.id] += gain
        if self.spin_log and self.spin_log[-1]["by"] == p.id:
            self.spin_log[-1].update(gain=gain, letter=ch, n=n)
        r.add_log(f"✅ {n} × {ch} — {p.name} earns {gain:,}{extra}", "question")
        self.stage = "spin"
        t = r.settings["timer"]
        r.deadline = time.time() + t if t else None
        self.complete_board(p)

    def mystery(self, p, flip):
        """❓ The letter was right: the safe 500, or a coin flip."""
        r = self.room
        if flip:
            win = self.rng.random() < 0.5
            gain = MYSTERY_WIN if win else -min(MYSTERY_LOSE, self.bank[p.id])
            self.moment(f"❓ {p.name}: {'+' if gain > 0 else '−'}{abs(gain):,}", "gold" if win else "bad", "good" if win else "bad")
            r.add_log(f"❓ {p.name} flips … " + (f"the mystery pays {gain:,}! 🎉" if win else f"the mystery bites: {-gain:,} gone. 😬"), "power")
        else:
            gain = MYSTERY_SAFE
            r.add_log(f"❓ {p.name} takes the safe {gain:,}.", "power")
        self.bank[p.id] += gain
        if self.spin_log and self.spin_log[-1]["by"] == p.id:
            self.spin_log[-1]["gain"] = gain
        self.stage = "spin"
        t = r.settings["timer"]
        r.deadline = time.time() + t if t else None
        self.complete_board(p)

    # -- 🔒 locking in an answer while someone else has the wheel

    def wrote_it(self, p):
        return self.category.startswith("📝") and any(
            c.get("by") == p.id and c["phrase"] == self.answer for c in getattr(self.room, "lucky_custom", []))

    def lock_bonus(self):
        """What a right answer locked in now would pay: more the more letters are still hidden."""
        letters = [c for c in self.answer if c.isalpha()]
        if not letters:
            return 0
        hidden = sum(1 for c in letters if c not in self.called) / len(letters)
        return LOCK_BASE + int(LOCK_EARLY * hidden) // 10 * 10

    def can_lock(self, p):
        return (p.id in self.seats and not p.eliminated and p.id != self.room.turn and p.id not in self.locks
                and self.room.phase == "playing" and self.stage in ("spin", "wheel", "letter", "vowel", "mystery", "risk") and not self.wrote_it(p))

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
        g = norm(guess)
        if [len(w) for w in g.split()] != [len(w) for w in norm(self.answer).split()]:
            raise GameError("That doesn't fit the board.")
        if g in self.wrong:
            raise GameError("That's already been tried this round: try something else.")
        self.locks[p.id] = {"guess": g, "bonus": self.lock_bonus()}
        self.room.add_log(f"🔒 {p.name} locks in an answer.", "info")

    def bots_lock(self):
        """After letters turn over, a waiting bot may lock in what it would solve."""
        for i in self.seats:
            q = self.room.players.get(i)
            if (q and q.bot and self.hidden() and i != self.room.turn and i not in self.locks and not q.eliminated and not self.wrote_it(q)
                    and random.random() < {"easy": 0.15, "normal": 0.3, "hard": 0.4}.get(q.bot, 0.3)):
                g = self.try_solve(q)
                if g and norm(g) not in self.wrong:
                    self.locks[i] = {"guess": norm(g), "bonus": self.lock_bonus()}
                    self.room.add_log(f"🔒 {q.name} locks in an answer.", "info")

    def pay_locks(self, solver):
        out = []
        for i, k in self.locks.items():
            q = self.room.players.get(i)
            if i == solver.id or not q or q.eliminated or k["guess"] != norm(self.answer):
                continue
            self.total[i] += k["bonus"]
            out.append({"id": i, "name": q.name, "won": k["bonus"]})
        if out:
            self.room.add_log("🔒 Locked in right: " + ", ".join(f"{o['name']} +{o['won']:,}" for o in out) + ".", "power")
        return out

    def solve(self, p, guess):
        r = self.room
        if self.wrote_it(p):
            raise GameError("You wrote this one: let the others solve it!")
        open_stage = self.stage in ("speed", "buzz")
        if norm(guess) != norm(self.answer):
            g = norm(guess)
            if g and g in getattr(self, "wrong", set()):
                raise GameError("That's already been tried this round: try something else.")   # #933 (no turn lost)
            getattr(self, "wrong", set()).add(g)
            r.add_log(f"🙅 {p.name} guessed “{str(guess)[:60]}” — not quite.", "power")
            if open_stage:
                self.locked.add(p.id)
                return
            return self.next_player()
        if self.stage == "speed":
            won = speed_prize = self.speed_value()
            self.bank[p.id] = 0
        else:
            won = max(self.bank[p.id], SOLVE_MIN)
        letters = [ch for ch in self.answer if ch.isalpha()]
        hidden = sum(1 for ch in letters if ch not in self.called)
        mind = letters and hidden * 2 >= len(letters)
        if mind:  # 🔮 half the phrase or more was still blank
            won += MIND_READER
            self.award(p, "mind_reader")
        bank = self.bank[p.id]
        parts = ([["⚡ Speed prize", speed_prize]] if self.stage == "speed" else
                 [["Round bank", bank]] + ([["Solve minimum top-up", SOLVE_MIN - bank]] if bank < SOLVE_MIN else []))
        parts += [["🔮 Mind reader", MIND_READER]] if mind else []
        if p.id not in getattr(self, "bought", set()) and self.s.get("buy"):
            won += PURE_BONUS
            parts.append(["🧘 No vowels bought", PURE_BONUS])
        st = getattr(self, "streak", {"by": None, "n": 0})
        st["n"] = st["n"] + 1 if st["by"] == p.id else 1
        st["by"] = p.id
        self.streak = st
        if st["n"] >= 2:
            b = STREAK_STEP * (st["n"] - 1)
            won += b
            parts.append([f"🔥 {st['n']} in a row", b])
        self.total[p.id] += won
        self.last_answer = {"category": self.category, "answer": self.answer, "by": p.name, "won": won,
                            # #931: how the win adds up
                            "parts": parts, "fact": self.fact_of()}
        self.file_puzzle(p, won, bool(mind))
        self.called |= set(self.answer)
        r.add_log(f"🎉 {p.name} solved it: “{self.answer}” and banks {won:,}!" + (f" 🔮 Mind reader: {hidden} letters were still hidden, +{MIND_READER}." if mind else ""), "big")
        self.last_answer["locks"] = self.pay_locks(p)
        if mind:
            self.moment(f"🔮 MIND READER +{MIND_READER}", "gold", "fanfare")
        return self.after_solve()

    def after_solve(self):
        r = self.room
        self.reset_turn()
        if self.round >= self.s["rounds"]:
            if (self.show or self.s.get("final")) and self.final_stage is None:
                self.stage = "solved"
                self.final_stage = "next"
                r.turn = None
                r.deadline = time.time() + REVEAL_SECS
                return
            return self.finish()
        self.stage = "solved"  # on_timeout starts the next round once everyone has seen the answer
        r.deadline = time.time() + REVEAL_SECS

    def fact_of(self):
        """#2161.14: a short fact about the phrase (or about its letters)."""
        if self.answer in FACTS:
            return FACTS[self.answer]
        letters = [c for c in self.answer if c.isalpha()]
        common = max(set(letters), key=letters.count)
        rare = sorted(set(letters) & _RARE)
        return (f"{len(letters)} letters in {len(self.answer.split())} word{'s' if len(self.answer.split()) > 1 else ''}; "
                f"{common} shows up most ({letters.count(common)}×)" + (f"; rare letters: {', '.join(rare)}" if rare else "") + ".")

    # -- #2161.15 room puzzles, #2161.17 the daily puzzle

    def add_custom(self, p, phrase):
        ph = norm(phrase)
        if not 5 <= len(ph) <= 40 or len(ph.replace(" ", "")) < 4:
            raise GameError("A room puzzle needs 4 to 40 letters.")
        lst = getattr(self.room, "lucky_custom", [])
        if any(c["phrase"] == ph for c in lst):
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
        r = self.room
        entry = {"game": getattr(r, "game_no", 0), "round": self.round, "rounds": self.s["rounds"],
                 "category": self.category, "answer": self.answer, "by": p.name, "color": p.color, "won": won, "mind": mind}
        r.lucky_archive = (getattr(r, "lucky_archive", []) + [entry])[-30:]

    def archive(self):
        """Completed puzzles only. The puzzle on the board (and any still to come this game) never shows, even if
        an older game had it."""
        ahead = set()
        if self.room.phase == "playing":
            ahead = {ph for _, ph in self.queue[self.round:]}
            if self.stage != "solved":
                ahead.add(self.answer)
            if self.stage in ("wager", "final"):
                ahead.add(self.final_answer)
        return [e for e in getattr(self.room, "lucky_archive", []) if e.get("answer") not in ahead]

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
            top = max(score.values())
            win = [t for t, v in score.items() if v == top]
            if len(win) == 1:
                qs = tot[win[0]]
                return r.finish(None, f"🏆 Team {' & '.join(q.name for q in qs)} wins Lucky Letters with {top:,} points!",
                                team_winner_ids=[q.id for q in qs])
            return r.finish(None, f"🤝 Teams tie at {top:,}.", draw=True)
        top = max(self.total[p.id] for p in live)
        best = [p for p in live if self.total[p.id] == top]
        if len(best) == 1:
            r.finish(best[0], f"🏆 {best[0].name} wins Lucky Letters with {top:,} points!")
        else:
            r.finish(None, f"🤝 Tie at {top:,} between {' & '.join(p.name for p in best)}.", draw=True)

    def on_timeout(self):
        if self.stage == "wheel":
            return self.resolve_spin()
        if self.stage == "vote":
            return self.check_vote(force=True)
        if self.stage == "grand":
            return self.grand_tick()
        if self.stage == "speed":
            return self.speed_tick()
        if self.stage == "wager":
            return self.check_wagers(force=True)
        if self.stage == "final":
            return self.check_final(force=True)
        if self.stage == "buzz":
            r = self.room
            for i in self.seats:          # bots get their chance to buzz in
                q = r.players.get(i)
                if q and q.bot and not q.eliminated and not self.wrote_it(q) and i not in self.locked and random.random() < 0.5:
                    g = self.try_solve(q)
                    if g:
                        return self.solve(q, g)
            self.stage = "spin"
            r.add_log("🔔 Nobody buzzed in: back to the wheel.", "info")
            t = r.settings["timer"]
            r.deadline = time.time() + t if t else None
            return
        if self.stage == "risk":
            return self.next_player(risk=False)
        if self.stage == "mystery":
            return self.mystery(self.room.players[self.room.turn], False)
        if self.stage == "solved":
            if getattr(self, "final_stage", None) == "next":
                return self.start_wager() if self.s.get("final") else self.start_grand()
            return self.new_round()
        r = self.room
        p = r.players.get(r.turn)
        if p and self.stage == "vowel" and self.wedge == "bought":
            self.bank[p.id] += VOWEL_COST            # #929: a bought vowel that was never called is refunded
            r.add_log(f"⏰ {p.name} ran out of time: the {VOWEL_COST} for the vowel goes back to their round bank.", "power")
        else:
            r.add_log(f"⏰ {p.name if p else 'The player'} ran out of time.", "power")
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
        if len(left) == 1:
            return r.finish(left[0], f"🏳️ {p.name} left — {left[0].name} wins!")
        if not left:
            return r.finish(None, "Everyone left.")
        self.picks.pop(p.id, None)
        if self.stage == "grand":
            self.final_guess.pop(p.id, None)
            return self.check_grand()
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

    def view(self, p):
        now = getattr(self.room, "paused", 0) or time.time()
        spin = None
        if self.spin:
            spin = {k: self.spin[k] for k in ("id", "wedge", "turns", "by")}
            spin["left"] = max(0.0, self.spin["end"] - now)
            spin["secs"] = self.spin.get("secs", SPIN_SECS)
        over = self.room.phase == "over"
        wedges = getattr(self, "wedges", WEDGES)
        return {"lucky": {
            "mode": "show" if self.show else "classic",
            "pick": ({"can": self.can_pick(p), "mine": self.picks.get(p.id), "points": PICK_POINTS,
                      "won": self.pick_won.get(p.id, 0), "cap": PICK_CAP} if self.show else None),
            "hits": self.hits,
            "grand": ({"left": max(0, self.grand_end - now), "value": self.grand_value(),
                       "in": sorted(self.final_guess), "mine": self.final_guess.get(p.id)}
                      if self.stage == "grand" and not over else None),
            "results": self.grand_results if over else None,
            "highlights": {"picks": self.pick_total, "hot": self.hot_total} if over and self.show else None,
            "wedges": [{"value": w, "label": WEDGE_LABEL.get(w, str(w))} for w in map(self.worth, wedges)],
            "stake": self.stake(), "stakes": self.stakes if len(self.stakes) > 1 else None,
            # 🔒 who has locked in; the guess itself only ever goes to its owner
            "locks": {"in": sorted(self.locks), "mine": self.locks.get(p.id), "can": self.can_lock(p), "bonus": self.lock_bonus() if self.can_lock(p) else 0},
            "vote": {"opts": self.vote_opts, "votes": dict(self.votes)} if self.stage == "vote" else None,
            "speed": {"value": self.speed_value(), "drop": SPEED_DROP, "min": SPEED_MIN, "locked": sorted(self.locked)} if self.stage == "speed" else None,
            "buzzLocked": sorted(getattr(self, "locked", set())) if self.stage == "buzz" else [],
            "risk": RISK if self.stage == "risk" else None,
            "final": ({"stage": self.stage, "category": self.final_cat, "mask": self.final_mask() if self.stage == "final" else None,
                       "wagered": sorted(self.wagers), "guessed": sorted(self.final_guess), "mine": self.wagers.get(p.id)}
                      if self.stage in ("wager", "final") else None),
            "teams": ({i: self.team_of(i) for i in self.seats} if getattr(self, "teams", 0) else None),
            "streak": getattr(self, "streak", None),
            "fact": (self.last_answer or {}).get("fact") if self.stage == "solved" or over else None,
            "deciding": self.deciding if over else None,
            "daily": self.daily_view(p),
            "custom": sum(1 for c in getattr(self.room, "lucky_custom", []) if not c.get("used")),
            "author": self.wrote_it(p),
            "mystery": [MYSTERY_WIN, MYSTERY_LOSE, MYSTERY_SAFE], "pure": PURE_BONUS if self.s.get("buy") else None,
            "board": self.answer if over else self.masked(), "category": self.category,
            "called": sorted(self.called), "stage": self.stage, "value": self.value, "wedge": self.wedge,
            "spin": spin, "round": self.round, "rounds": self.s["rounds"], "jackpot": self.jackpot,
            "bank": self.bank, "total": self.total, "seats": self.seats, "last": self.last_answer,
            "standings": (self.standings(eligible={row["id"] for row in self.grand_results})
                          if self.grand_results else self.standings() if self.stage == "solved" else None),
            "buy": VOWEL_COST if self.s.get("buy") else None, "clock": self.s.get("clock") or self.room.settings["timer"] or None,
            "archive": self.archive(), "gameNo": getattr(self.room, "game_no", 0),
            "consLeft": self.consonants_left(),
            "wild": getattr(self, "wild_letter", None) if self.wedge == "wild" else None,           # #927
            "vowelsOnly": bool(self.hidden()) and not any(c in CONSONANTS for c in self.hidden()),   # #936
            "jackpotBase": 1000, "jackpotStep": 100,                                                   # #932
            "level": difficulty(self.answer),
        }}

    # -- bots

    def bot_ready(self):
        return self.stage not in ("wheel", "solved", "vote", "grand", "speed", "wager", "final", "buzz") and super().bot_ready()

    def bot_turn(self, p):
        if self.stage == "spin" and self.wrote_it(p):
            return self.next_player(risk=False)
        if self.stage == "letter":
            self.call_letter(p, self.pick_consonant(p))
        elif self.stage == "mystery":
            # behind: go for it; ahead: mostly take the sure thing
            behind = self.total[p.id] + self.bank[p.id] < max(self.total.values())
            self.mystery(p, random.random() < (0.8 if behind else 0.25))
        elif self.stage == "vowel":
            left = [v for v in "EAOIU" if v not in self.called]
            pick = left[0] if left else "E"
            if p.bot == "hard" and left:
                # #934: the vowel the fitting words share most
                score = defaultdict(float)
                for mask, fits in self.candidates():
                    if not fits or len(fits) > 4000:
                        continue
                    for w in fits:
                        for c in set(w[i] for i, m in enumerate(mask) if m == "_"):
                            if c in VOWELS:
                                score[c] += 1 / len(fits)
                best = [c for c in sorted(score, key=score.get, reverse=True) if c in left]
                if best:
                    pick = best[0]
            self.call_letter(p, pick)
        else:
            guess = self.try_solve(p)
            if guess:
                return self.solve(p, guess)
            vowels_left = [v for v in VOWELS if v not in self.called]  # what anyone at the table knows
            if (self.s.get("buy") and vowels_left and self.bank[p.id] >= VOWEL_COST + 250
                    and random.random() < {"easy": 0.15, "normal": 0.3, "hard": 0.45}.get(p.bot, 0.3)):
                self.buy_vowel(p)
                self.room.bot_at = time.time() + 1.0
                return
            if not self.consonants_left():   # #671: no spinning with nothing to call: solve
                return self.solve(p, self.answer)
            return self.do_spin(p)
        if self.room.turn == p.id and self.stage == "spin":
            self.room.bot_at = time.time() + 1.3  # let humans read the reveal before the next spin

    def fits(self, phrase):
        mask = self.masked()
        return len(phrase) == len(mask) and all(
            (m == "_" and c.isalpha() and c not in self.called) or c == m for c, m in zip(phrase, mask))

    def try_solve(self, p):
        letters = [c for c in self.answer if c.isalpha()]
        shown = sum(1 for c in letters if c in self.called) / len(letters)
        # Like people, bots know lots of familiar phrases and spot one once enough shows.
        known = [ph for ph in PUZZLES.get(self.category, []) if self.fits(ph)]
        # #1668: a hard bot used to recognise a memorised phrase at 35% shown, every time; now it needs half the letters
        need, notice = {"easy": (0.6, 0.5), "normal": (0.45, 0.8), "hard": (0.5, 0.9)}[p.bot]
        if len(known) == 1 and shown >= need and random.random() < notice:
            return known[0]
        if p.bot == "hard":
            guess = self.deduce()
            if guess:
                return guess
        threshold = {"easy": 0.8, "normal": 0.7, "hard": 0.65}[p.bot]
        if shown >= threshold or not [c for c in self.hidden() if c in CONSONANTS]:
            return self.answer  # recognising a nearly-complete phrase
        return None

    def candidates(self):
        """Dictionary words that fit each partially hidden word of the puzzle. #935: worked out once per board
        (the same mask and called letters give the same answer), and a scan stops past 4000 fits."""
        key = (self.answer, self.masked(), "".join(sorted(self.called)))
        cache = getattr(self, "_cand", None)
        if cache and cache[0] == key:
            return cache[1]
        out = self._candidates()
        self._cand = (key, out)
        return out

    def _candidates(self):
        out = []
        for word, mask in zip(self.answer.split(), self.masked().split()):
            if "_" not in mask:
                continue
            fits = []
            for w in words_by_len().get(len(word), []):
                if all((m == "_" and c not in self.called) or c == m for c, m in zip(w, mask)):
                    fits.append(w)
                    if len(fits) > 4000:
                        break
            out.append((mask, fits))
        return out

    def deduce(self):
        parts = self.candidates()
        if not parts or any(len(fits) != 1 for _, fits in parts):
            return None
        solved = iter(fits[0] for _, fits in parts)
        return " ".join(m if "_" not in m else next(solved) for m in self.masked().split())

    def pick_consonant(self, p):
        open_letters = [c for c in FREQ if c not in self.called]
        if not open_letters:
            return "Z"
        if p.bot == "easy":
            return random.choice(open_letters[:12] or open_letters)
        if p.bot == "hard":
            score = defaultdict(float)
            for mask, fits in self.candidates():
                if not fits or len(fits) > 4000:
                    continue
                for w in fits:
                    for c in set(w[i] for i, m in enumerate(mask) if m == "_"):
                        score[c] += 1 / len(fits)
            best = [c for c in sorted(score, key=score.get, reverse=True) if c in open_letters]
            if best:
                return best[0]
        return open_letters[0]
