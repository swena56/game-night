"""Grid Hunt: an original timed word hunt. Everyone searches the same freshly shaken letter grid
at once, tracing words through touching tiles (diagonals count, no tile twice). When time runs out
the lists are compared: a word somebody else also found scores nothing, so the rare finds win.
A ⭐ star tile doubles every word that uses it. Words come from the Wordsmith dictionary."""
import random
import time
from bisect import bisect_left
from collections import Counter

from .base import Game, GameError
from .wordsmith import words

REVEAL_SECS = 10   # pause on the results between rounds
MAX_LEN = 11       # the dictionary's longest words
LONGEST_BONUS = 3  # 🧵 for the round's longest word that nobody else found (5+ letters, no tie)
# English-ish letter weights; Q always comes as QU
WEIGHTS = {"E": 12, "A": 9, "I": 8, "O": 8, "T": 8, "N": 7, "R": 7, "S": 7, "L": 5, "U": 4, "D": 4, "C": 4,
           "H": 3, "M": 3, "P": 3, "G": 3, "B": 2, "Y": 2, "F": 2, "W": 2, "K": 1, "V": 1,
           "X": .5, "Z": .5, "J": .4, "Q": .4}
VOWELS = set("AEIOU")

_sorted = None


def sorted_words():
    global _sorted
    if _sorted is None:
        _sorted = sorted(words())
    return _sorted


def has_prefix(prefix):
    lst = sorted_words()
    i = bisect_left(lst, prefix)
    return i < len(lst) and lst[i].startswith(prefix)


def neighbours(i, n):
    r, c = divmod(i, n)
    return [rr * n + cc for rr in range(r - 1, r + 2) for cc in range(c - 1, c + 2)
            if (rr, cc) != (r, c) and 0 <= rr < n and 0 <= cc < n]


def solve(tiles, n, min_len, star=-1):
    """Every dictionary word that can be traced on the grid: {word: whether some tracing uses the star}."""
    dic, found = words(), {}
    adj = [neighbours(i, n) for i in range(n * n)]

    def walk(i, word, path):
        if len(word) > MAX_LEN or not has_prefix(word):
            return
        if len(word) >= min_len and word in dic:
            found[word] = found.get(word, False) or star in path
        for j in adj[i]:
            if j not in path:
                path.append(j)
                walk(j, word + tiles[j], path)
                path.pop()

    for i in range(n * n):
        walk(i, tiles[i], [i])
    return found


def value(word):
    return max(1, len(word) - 2)


def trace(tiles, n, word, star=-1):
    """One tracing of word on the grid (tile indexes), preferring one through the star tile; None if none."""
    best = None

    def walk(i, at, path):
        nonlocal best
        t = tiles[i]
        if i in path or not word.startswith(t, at):
            return False
        path = path + [i]
        if at + len(t) == len(word):
            if best is None or (star in path and star not in best):
                best = path
            return star in path
        return any(walk(j, at + len(t), path) for j in neighbours(i, n))

    for i in range(n * n):
        if walk(i, 0, []):
            break
    return best


MY_MISSES = 6  # the best-scoring words each hunter missed, shown on their own results


FRENZY_SECS = 15  # ⚡ the end of each round, when words count double (an option)

class GridHunt(Game):
    id = "gridhunt"
    solo_bots = 2
    category = "words"
    howto = [
        "Everyone hunts in the same letter grid at the same time.",
        "Trace a word through touching tiles (diagonals too, no tile twice): drag across them, or tap them one by one and tap the last tile again to send. On a keyboard, just type.",
        "Words need 3+ letters on the 4×4 grid, 4+ on the 5×5. Points: length − 2. A word through the ⭐ star tile scores double.",
        "A traced word uses the tiles you chose. For a typed word, the game picks a path through the star if one exists.",
        f"🧵 The round's longest word that nobody else found (5+ letters) earns +{LONGEST_BONUS}.",
        "When time is up, a word anyone else also found scores nothing. Find the words nobody else sees!",
        "Alone, every word counts: reach the target score to win.",
        "With ⚡ Frenzy on, words found in the last 15 seconds of a round score double.",
        "⟳ turns the grid a quarter turn on your screen only, to see it fresh.",
        "🔥 When time is up, your own hunt map lights the tiles your words used, and lists your best-scoring misses (tap one to trace it).",
    ]
    name = "Grid Hunt"
    icon = "🔎"
    blurb = "Race the clock to find words in a shaken letter grid. Words a rival also found don't count."
    badges = {**Game.badges, "long_word": ("🧵", "Long word", "Find a word of 7+ letters that nobody else found")}
    min_players = 1
    max_players = 6
    settings_schema = {
        "size": ("Grid", [(4, "4×4"), (5, "5×5"), (6, "6×6 (big tables)")], 4),
        "secs": ("Time per round", [(60, "1 min"), (90, "1½ min"), (120, "2 min"), (180, "3 min")], 90),
        "rounds": ("Rounds", [(1, "1"), (2, "2"), (3, "3")], 2),
        "daily": ("Grids", [(False, "🎲 Random"), (True, "📅 Today's grids (UTC; the same everywhere)")], False),
        "frenzy": ("⚡ Frenzy", [(False, "Off"), (True, "On: words found in the last 15 s score double")], False),
    }

    # -- setup and clock

    def start(self, seated, rng):
        self.rng = rng
        # 📅 daily: the grids come from the date alone, so every room hunts the same ones today
        self.today = time.strftime("%Y-%m-%d", time.gmtime())
        self.grng = random.Random(f"gridhunt {self.today} {self.s['size']}") if self.s.get("daily") else rng
        self.skew = 0.0  # the bot simulator fast-forwards this virtual clock
        self.n = self.s["size"]
        self.min_len = 3 if self.n == 4 else 4
        self.round = 0
        for p in seated:
            self.late_join(p)
        self.room.turn = None
        self.room.bot_at = 0
        self.room.add_log(f"🔎 Grid Hunt! {self.s['rounds']} round{'s' if self.s['rounds'] > 1 else ''} on a "
                          f"{self.n}×{self.n} grid" + (f" (📅 the grids for {self.today} UTC)" if self.s.get("daily") else "")
                          + ". Words a rival also finds score nothing.", "big")
        self.new_round()

    def now(self):
        return time.time() + self.skew

    def on_restore(self, shift):
        self.skew -= shift  # the round resumes where it was when the server stopped

    def late_join(self, p):
        """Start hunting straight away, at 0 points."""
        p.g.score = 0
        p.g.words = []
        p.g.word_paths = {}
        p.g.round_pts = 0

    def grid_rng(self):
        return getattr(self, "grng", None) or self.rng  # games saved before daily grids

    def shake(self):
        letters, weights = list(WEIGHTS), list(WEIGHTS.values())
        cells = self.n * self.n
        while True:
            tiles = self.grid_rng().choices(letters, weights, k=cells)
            v = sum(t in VOWELS for t in tiles)
            if cells * 0.25 <= v <= cells * 0.45:
                return ["QU" if t == "Q" else t for t in tiles]

    def new_round(self):
        self.mark_round()
        self.round += 1
        best = None
        for _ in range(25):  # keep shaking until the grid is rich enough
            tiles, star = self.shake(), self.grid_rng().randrange(self.n * self.n)
            found = solve(tiles, self.n, self.min_len, star)
            if best is None or len(found) > len(best[1]):
                best = (tiles, found, star)
            if len(found) >= {4: 45, 5: 70}.get(self.n, 110):
                break
        self.tiles, self.all, self.star = best
        self.stage = "hunt"
        self.t0 = self.now()
        self.end = self.t0 + self.s["secs"]
        self.room.deadline = self.end - self.skew
        self.results = None
        for p in self.room.contenders():
            p.g.words = []
            p.g.word_paths = {}
            p.g.late = set()
            p.g.round_pts = 0
        self.plan_bots()
        self.room.add_log(f"🔀 Round {self.round}/{self.s['rounds']}: a new grid with {len(self.all)} words in it. Go!")

    def plan_bots(self):
        """Each bot spots a share of the grid's words (more when harder, fewer long ones) at random moments."""
        self.plans = []
        span = self.s["secs"] / 90
        for p in self.room.contenders():
            if not p.bot:
                continue
            share = {"easy": 0.05, "normal": 0.09, "hard": 0.15}[p.bot] * min(1.6, span)
            for w in self.all:
                fall = 1.0 if len(w) <= 4 else 0.7 if len(w) == 5 else 0.45 if len(w) == 6 else 0.25
                if random.random() < share * fall:
                    self.plans.append((self.t0 + random.uniform(3, self.s["secs"] - 1), p.id, w))
        self.plans.sort()

    def next_event(self):
        return min([self.end] + [t for t, _, _ in self.plans[:1]])

    # -- clock hooks: the room polls bot_ready/bot_tick; on_timeout fast-forwards (and ends rounds)

    def bot_ready(self):
        return self.room.phase == "playing" and self.now() >= self.next_event()

    def bot_tick(self):
        self.process()

    def on_timeout(self):
        gap = self.next_event() - self.now()
        if gap > 0:
            self.skew += gap
        self.process()

    def process(self):
        now = self.now()
        if self.stage == "reveal":
            if now >= self.end:
                if self.round >= self.s["rounds"]:
                    return self.finish_game()
                self.new_round()
            return
        while self.plans and self.plans[0][0] <= now:
            _, pid, w = self.plans.pop(0)
            p = self.room.players.get(pid)
            if p and not p.eliminated and w not in p.g.words:
                self.add_word(p, w)
        if now >= self.end:
            self.reveal()

    # -- words

    def act(self, p, a):
        if a.get("type") != "word":
            raise GameError("Unknown action.")
        if p.spectator or p.eliminated or not hasattr(p.g, "words"):
            raise GameError("You're watching this game.")
        if self.stage != "hunt" or self.now() >= self.end:
            raise GameError("Wait for the next grid.")
        w = a.get("word")
        if not isinstance(w, str) or not w.isascii() or not w.isalpha() or len(w) > 25:
            raise GameError("Letters only.")
        w = w.upper()
        if len(w) < self.min_len:
            raise GameError(f"Words need at least {self.min_len} letters here.")
        if w in p.g.words:
            raise GameError(f"You already have {w}.")
        if w not in self.all:
            raise GameError(f"{w} isn't in the dictionary." if w not in words() else f"{w} can't be traced on this grid.")
        path = a.get("path")
        if path is not None:
            if (not isinstance(path, list) or not path or
                any(not isinstance(i, int) or isinstance(i, bool) or not 0 <= i < self.n * self.n for i in path) or
                len(set(path)) != len(path) or
                any(b not in neighbours(a, self.n) for a, b in zip(path, path[1:])) or
                "".join(self.tiles[i] for i in path) != w):
                raise GameError("That path doesn't trace the word.")
        self.add_word(p, w, path)

    def frenzy(self):
        """⚡ The last FRENZY_SECS of a round, when the option is on."""
        return bool(self.s.get("frenzy")) and self.stage == "hunt" and self.end - self.now() <= FRENZY_SECS

    def add_word(self, p, w, path=None):
        p.g.words.append(w)
        paths = getattr(p.g, "word_paths", {})
        paths[w] = list(path) if path is not None else trace(self.tiles, self.n, w, self.star)
        p.g.word_paths = paths
        if self.frenzy():
            p.g.late = getattr(p.g, "late", set()) | {w}

    def worth(self, p, w):
        """A word's points for p: doubled if p found it during the frenzy."""
        path = getattr(p.g, "word_paths", {}).get(w)
        star = self.all[w] if path is None else self.star in path
        return value(w) * (2 if star else 1) * (2 if w in getattr(p.g, "late", ()) else 1)

    def doubles(self, p, w):
        """(⭐ star tile in the route, ⚡ found in the frenzy) for one of p's words."""
        path = getattr(p.g, "word_paths", {}).get(w)
        return [bool(self.all[w] if path is None else self.star in path), w in getattr(p.g, "late", ())]

    def points(self, w):
        return value(w) * (2 if self.all[w] else 1)

    def reveal(self):
        live = self.room.contenders()
        counts = Counter(w for p in live for w in set(p.g.words))
        for p in live:
            p.g.round_pts = sum(self.worth(p, w) for w in p.g.words if counts[w] == 1)
            if any(len(w) >= 7 and counts[w] == 1 for w in p.g.words):
                self.award(p, "long_word")
        # 🧵 the longest unique word of the round earns a bonus (one holder only, and 5+ letters)
        uniq = sorted(((len(w), w, p) for p in live for w in set(p.g.words) if counts[w] == 1), key=lambda x: (-x[0], x[1]))
        self.longest = None
        if uniq and uniq[0][0] >= 5 and (len(uniq) == 1 or uniq[1][0] < uniq[0][0]):
            n, w, p = uniq[0]
            p.g.round_pts += LONGEST_BONUS
            self.longest = [p.id, w]
            self.moment(f"🧵 {p.name}: {w.upper()} · longest word +{LONGEST_BONUS}", "gold", "tag")
        for p in live:
            p.g.score += p.g.round_pts
            self.hunt_map(p)
        missed = sorted((w for w in self.all if not counts[w]), key=lambda w: (-len(w), w))[:8]
        self.results = {
            # #2259 [word, points, shared, ⭐ doubled, ⚡ frenzy doubled, the route it was traced on]
            "lists": {p.id: [[w, self.worth(p, w), counts[w] > 1, *self.doubles(p, w), getattr(p.g, "word_paths", {}).get(w)]
                             for w in sorted(p.g.words, key=lambda w: (-len(w), w))]
                      for p in live},
            "pts": {p.id: p.g.round_pts for p in live},
            "missed": [[w, self.points(w)] for w in missed],
            "longest": self.longest,
        }
        ranked = sorted(live, key=lambda q: -q.g.round_pts)
        self.room.add_log(f"⏱️ Time! Round {self.round}: " + " · ".join(f"{q.name} +{q.g.round_pts}" for q in ranked)
                          + (f". Longest missed: {missed[0]}." if missed else ""), "big")
        self.stage = "reveal"
        self.plans = []
        self.end = self.now() + REVEAL_SECS
        self.room.deadline = self.end - self.skew

    def hunt_map(self, p):
        """🔥 p's private review of the round: how many of p's words ran through each tile, and the
        best-scoring words p missed (only built once time is up)."""
        heat = [0] * (self.n * self.n)
        for w in p.g.words:
            path = getattr(p.g, "word_paths", {}).get(w)
            for i in (path if path is not None else trace(self.tiles, self.n, w, self.star)) or ():
                heat[i] += 1
        have = set(p.g.words)
        miss = sorted((w for w in self.all if w not in have), key=lambda w: (-self.points(w), -len(w), w))[:MY_MISSES]
        p.g.review = {"round": self.round, "heat": heat, "missed": [[w, self.points(w)] for w in miss]}

    def target(self):
        """The solo goal: about what a quick human finds (20 a round on 4×4, 30 on 5×5, for 90 s)."""
        return round({4: 20, 5: 30}.get(self.n, 40) * self.s["rounds"] * self.s["secs"] / 90)

    def finish_game(self):
        r = self.room
        if len(r.seated()) == 1:
            p = r.seated()[0]
            goal = self.target()
            if p.g.score >= goal:
                return r.finish(p, f"🏆 {p.name} scores {p.g.score} — past the {goal}-point target!")
            return r.finish(None, f"🔎 {p.name} scores {p.g.score}; the target was {goal}.")
        ranked = sorted(r.contenders(), key=lambda q: -q.g.score)
        text = " · ".join(f"{q.name} {q.g.score}" for q in ranked)
        if len(ranked) > 1 and ranked[0].g.score == ranked[1].g.score:
            return r.finish(None, f"🤝 It's a tie! {text}", draw=True)
        r.finish(ranked[0], f"🏆 {ranked[0].name} wins Grid Hunt! {text}")

    def final_scores(self):
        return {q.id: q.g.score for q in self.room.contenders() if hasattr(q.g, "score")}

    # -- view

    def meta(self, p):
        if not hasattr(p.g, "score"):
            return ""
        return f"{p.g.score} pts · {len(p.g.words)} words" if self.stage == "hunt" else f"{p.g.score} pts"

    def lengths(self, mine):
        """[[word length (7 means 7+), how many such words you haven't found yet], ...], shortest first."""
        left = {}
        have = set(mine)
        for w in self.all:
            if w not in have:
                k = min(len(w), 7)
                left[k] = left.get(k, 0) + 1
        return sorted(left.items())

    def view(self, p):
        mine = getattr(p.g, "words", [])
        open_ = self.stage == "reveal" or self.room.phase == "over"
        rv = getattr(p.g, "review", None)
        return {"gridhunt": {
            "stage": self.stage, "round": self.round, "rounds": self.s["rounds"], "n": self.n,
            "tiles": self.tiles, "star": self.star, "minLen": self.min_len, "total": len(self.all),
            "left": max(0.0, self.end - self.now()), "secs": self.s["secs"],
            "mine": [[w, self.worth(p, w)] for w in mine],
            "frenzy": FRENZY_SECS if self.s.get("frenzy") else 0,
            "lengths": self.lengths(mine),
            "counts": {q.id: len(q.g.words) for q in self.room.contenders() if hasattr(q.g, "words")},
            "results": self.results if open_ else None,
            # 🔥 your own hunt map and best misses: private, and only once this round's time is up
            "review": rv if open_ and rv and rv.get("round") == self.round else None,
            "standings": self.standings() if self.stage == "reveal" else None,
            "target": self.target() if len(self.room.seated()) == 1 else None,
        }}
