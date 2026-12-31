"""How the computer contestants of Lucky Letters think.

A bot is handed a Seen: the category, the board as it shows, the letters called, the wrong guesses and the money on the
table. That is what a person can see, and the answer isn't in it, so a bot can't peek. The rest is its own: a share of
the well-known phrases (it has simply never heard of the others), a dictionary, and its character. So bots miss, guess
wrong, get stuck on an odd puzzle and argue themselves into risks, by the same rules as everyone else."""
import re
import zlib
from dataclasses import dataclass
from functools import lru_cache
from itertools import islice

from . import wordsmith
from .keyclash_words import THEMES
from .ladder_words import COMMON
from .oddone_words import WORDS as CLUES

VOWELS = "AEIOU"
CONSONANTS = "BCDFGHJKLMNPQRSTVWXYZ"
FREQ = "TNSRHLDCMFPGWYBVKXJQZ"   # common English consonants first
CONTRACTIONS = ("DON'T CAN'T WON'T ISN'T AIN'T DIDN'T DOESN'T COULDN'T WOULDN'T SHOULDN'T AREN'T WASN'T IT'S THAT'S WHAT'S LET'S "
                "I'M I'LL I'VE I'D YOU'RE YOU'VE YOU'LL WE'RE WE'LL WE'VE THEY'RE THERE'S WHO'S HERE'S HE'S SHE'S WHERE'S O'CLOCK "
                "ROCK'N'ROLL").split()


@dataclass(frozen=True)
class Seen:
    """The table as anyone sees it. `mask` is the board: "_" for a hidden letter; spaces and punctuation show."""
    category: str
    mask: str
    called: frozenset
    wrong: frozenset = frozenset()    # guesses already turned down, letters and spaces only
    phrases: tuple = ()               # the well-known phrases of this category
    bank: int = 0                     # this bot's round bank
    total: int = 0                    # …and its winnings
    best: int = 0                     # the best rival's winnings
    extra: int = 0                    # what solving pays on top of the bank: a pot, a prize, a trip card
    solve_min: int = 1000
    vowel_cost: int = 0               # 0: not for sale
    wheel: tuple = ()                 # the wedges, as they count in this puzzle
    last: bool = False                # the last puzzle


@dataclass(frozen=True)
class Level:
    know: float     # share of the well-known phrases it has heard
    need: float     # share of the letters it needs to see to recognise one
    notice: float   # …and how often it then does
    words: float    # share it needs to work a phrase out word by word
    slip: float     # how often a word of it comes out wrong ("light at the end of the funnel")


LEVELS = {"easy": Level(.55, .59, .5, .74, .3), "normal": Level(.68, .55, .62, .64, .16), "hard": Level(.88, .47, .8, .54, .07)}

# name -> title, nerve (0…1: risks), eager (-1…1: answers early), vowels (0…1: buys them), quick (thinking time), loves
CHARACTERS = {
    "Robo": ("The Calculator", .3, -.3, .6, 1.0, ("Space", "Things", "On the Job", "Science & Nature")),
    "Beep": ("The Daredevil", .95, .4, .25, .85, ("Fun & Games", "Entertainment", "Event")),
    "Sprocket": ("The Tinkerer", .5, -.1, .75, 1.15, ("Around the House", "Hobbies", "Things")),
    "Nova": ("The Show-Off", .7, .9, .4, .9, ("Entertainment", "Celebrations", "Movie Night")),
    "Bolt": ("The Speedster", .6, .3, .3, .6, ("Travel", "Sports", "Places")),
    "Pixel": ("The Bookworm", .15, -.1, .5, 1.25, ("Phrase", "Everyday Sayings", "Storybook")),
}


class Mind:
    """One contestant: a name's character and a level's knowledge."""

    def __init__(self, name, level):
        self.name = re.sub(r"^\W+", "", str(name))
        self.level = level if level in LEVELS else "normal"
        c = CHARACTERS.get(self.name)
        if not c:   # another name (or a stand-in for a person who stepped away): a mild character of its own
            h = zlib.crc32(self.name.encode())
            c = ("The Contestant", .3 + (h % 40) / 100, 0, .4 + (h >> 8) % 20 / 100, 1.0, ())
        self.title, self.nerve, self.eager, self.vowels, self.quick, self.loves = c

    def knows(self, category, phrase):
        share = LEVELS[self.level].know + (.12 if category in self.loves else 0)
        return zlib.crc32(f"{self.name}:{phrase}".encode()) / 2 ** 32 < share


# -- words

FAMILIAR = {"A", "I", "O"} | {w for s in COMMON.values() for w in s} | set(re.findall(r"[A-Z]{3,}", f"{THEMES} {CLUES}".upper()))


def learn(phrases):
    """Words that turn up in well-known phrases are words a bot thinks of first."""
    for ph in phrases:
        FAMILIAR.update(re.findall(r"[A-Z]+", ph))
    _by_length.cache_clear()
    candidates.cache_clear()


@lru_cache(maxsize=None)
def _by_length():
    out = {}
    for w in set(wordsmith.words()) | FAMILIAR:
        out.setdefault(len(w), []).append(w)
    return {n: "\n".join(sorted(ws)) for n, ws in out.items()}


@lru_cache(maxsize=4096)
def candidates(mask, called):
    """Every word that fits one word of the board (up to a few thousand), familiar ones first. `called` is a sorted
    string: a blank can't be a letter that has been called."""
    gap = f"[^{called}'\n]" if called else "[^'\n]"
    pat = "".join(gap if c == "_" else re.escape(c) for c in mask)
    if "'" in mask:
        found = [w for w in CONTRACTIONS if re.fullmatch(pat, w)]
        stem, tail = mask.rsplit("'", 1)
        if tail in ("S", "_") and "'" not in stem and (tail == "S" or "S" not in called):   # MOTHER'S
            found += [w + "'S" for w in candidates(stem, called) if w in FAMILIAR]
        return tuple(dict.fromkeys(found))
    text = _by_length().get(len(mask), "")
    found = [m.group() for m in islice(re.finditer(f"^{pat}$", text, re.M), 4000)]
    return tuple(sorted(found, key=lambda w: w not in FAMILIAR))


def norm(text):
    return " ".join(re.sub(r"[^A-Z ]", "", re.sub(r"[-\u2013&/]", " ", str(text).upper())).split())


def shown(seen):
    letters = [c for c in seen.mask if c == "_" or c.isalpha()]
    return sum(c != "_" for c in letters) / max(1, len(letters))


def fits(seen, phrase):
    """Could this phrase be under the board?"""
    return len(phrase) == len(seen.mask) and all(
        (m == "_" and c.isalpha() and c not in seen.called) or c == m for c, m in zip(phrase, seen.mask))


def _called(seen):
    return "".join(sorted(seen.called))


# -- the answer

def idea(seen, who, rng, bar=0.0):
    """What this bot would say the answer is, or None. `bar` raises how much of it must show first."""
    if "_" not in seen.mask:
        return seen.mask
    lv, part = LEVELS[who.level], shown(seen)
    need = lv.need - .04 * who.eager + bar
    heard = [ph for ph in seen.phrases if who.knows(seen.category, ph) and fits(seen, ph) and norm(ph) not in seen.wrong]
    if len(heard) == 1 and part >= need and rng.random() < lv.notice:
        return _slip(seen, heard[0], rng) if rng.random() < lv.slip else heard[0]
    if 2 <= len(heard) <= 3 and part >= need + .15 and rng.random() < .15 + .4 * who.nerve:
        return rng.choice(heard)   # it's one of these…
    return _work_out(seen, who, rng, lv.words - .06 * who.eager - .06 * who.nerve + bar)


def _work_out(seen, who, rng, bar):
    """Word by word, with a dictionary: sure when only one word fits a gap, a hunch when only one familiar word does."""
    part, called, hunch, words = shown(seen), _called(seen), False, []
    for mask in re.findall(r"[A-Z_']+", seen.mask):
        if "_" not in mask:
            words.append(mask)
            continue
        found = candidates(mask, called)
        near = [w for w in found if w in FAMILIAR or "'" in w]
        if len(found) == 1:
            words.append(found[0])
        elif len(near) == 1 or (near and part >= bar + .08):
            words.append(near[0] if len(near) == 1 else rng.choice(near[:3]))
            hunch = True
        else:
            return None
    guess = _fill(seen, words)
    if norm(guess) in seen.wrong or part < (bar if hunch else bar - .1):
        return None
    return guess


def _slip(seen, phrase, rng):
    """Nearly right: one word that isn't all up yet swapped for another everyday word that fits just as well."""
    called, words = _called(seen), re.findall(r"[A-Z_']+", seen.mask)
    said = re.findall(r"[A-Z']+", phrase)
    gaps = [i for i, m in enumerate(words) if "_" in m and len(m) > 2]
    rng.shuffle(gaps)
    for i in gaps:
        near = [w for w in candidates(words[i], called) if w in FAMILIAR and w != said[i]]
        if near:
            guess = _fill(seen, said[:i] + [rng.choice(near[:6])] + said[i + 1:])
            return phrase if norm(guess) in seen.wrong else guess
    return phrase


def last_resort(seen, who, rng):
    """No letter left to call and no money for a vowel: the best guess there is, or None when it has no clue."""
    called, words = _called(seen), []
    for mask in re.findall(r"[A-Z_']+", seen.mask):
        found = [mask] if "_" not in mask else candidates(mask, called)
        if not found:
            return None
        words.append(rng.choice(found[:2]))
    guess = _fill(seen, words)
    return None if norm(guess) in seen.wrong else guess


def _fill(seen, words):
    left = iter(words)
    return re.sub(r"[A-Z_']+", lambda m: next(left), seen.mask)


# -- letters

def _scores(seen):
    """How many of each letter a word-by-word reading of the board expects."""
    out, called = dict.fromkeys(VOWELS + CONSONANTS, 0.0), _called(seen)
    for mask in re.findall(r"[A-Z_']+", seen.mask):
        if "_" not in mask:
            continue
        found = candidates(mask, called)
        if not found or len(found) >= 4000:
            continue
        weights = [6 if w in FAMILIAR else 1 for w in found]
        total = sum(weights)
        for w, k in zip(found, weights):
            for c, m in zip(w, mask):
                if m == "_" and c in out:
                    out[c] += k / total
    return out


def consonant(seen, who, rng, guess=None):
    """The consonant to call: the one that pays most if it has an answer in mind, else by feel."""
    left = [c for c in FREQ if c not in seen.called]
    if not left:
        return None
    if guess:
        mine = [c for c in left if c in guess]
        if mine:
            return max(mine, key=guess.count)
    if who.level == "easy":
        return rng.choice(left[:10])
    if who.level == "normal" and rng.random() < .55:
        return rng.choice(left[:3])
    score = _scores(seen)
    top = max(left, key=lambda c: score[c])
    return top if score[top] > 0 else left[0]


def vowel(seen, who, rng, guess=None):
    left = [v for v in "EAOIU" if v not in seen.called]
    if not left:
        return None
    if guess:
        mine = [v for v in left if v in guess]
        if mine:
            return max(mine, key=guess.count)
    if who.level == "easy":
        return rng.choice(left[:3])
    score = _scores(seen)
    top = max(left, key=lambda v: score[v])
    return top if score[top] > 0 else left[0]


def bonus_letters(seen, who, rng, consonants, vowels):
    """The letters to add for the last puzzle."""
    out, seen_so_far = [], set(seen.called)
    for k in range(consonants + vowels):
        now = Seen(seen.category, seen.mask, frozenset(seen_so_far))
        ch = consonant(now, who, rng) if k < consonants else vowel(now, who, rng)
        out.append(ch)
        seen_so_far.add(ch)
    return out


# -- decisions

def wants_vowel(seen, who, rng, only_vowels):
    if not seen.vowel_cost or seen.bank < seen.vowel_cost or not any(v not in seen.called for v in VOWELS):
        return False
    if only_vowels:
        return True
    if seen.bank < seen.vowel_cost + 250:
        return False
    return rng.random() < {"easy": .12, "normal": .28, "hard": .4}[who.level] * (.5 + who.vowels)


def spins_on(seen, who, rng, guess):
    """It has an answer: take the money, or call one more letter first? Worth it only when a good letter is still
    down, the bank is above the minimum a solve pays anyway, and the wheel isn't too mean."""
    if who.level == "easy" or not seen.wheel:
        return False
    hidden = [c for c in set(guess) if c in CONSONANTS and c not in seen.called]
    cash = [w for w in seen.wheel if isinstance(w, int)]
    if not hidden or not cash:
        return False
    now = max(seen.bank, seen.solve_min) + seen.extra
    gain = max(seen.bank + sum(cash) / len(cash) * max(guess.count(c) for c in hidden), seen.solve_min) + seen.extra - now
    lose = sum(w in ("bust", "skip") for w in seen.wheel) / len(seen.wheel)
    return gain * len(cash) / len(seen.wheel) * (.5 + 1.2 * who.nerve) > now * lose * (1 + shown(seen))


def opens_mystery(seen, who, rng, safe, win, lose):
    """Take `safe`, or a coin flip for `win` against `lose`?"""
    if seen.total + seen.bank + safe < seen.best and rng.random() < .3 + .5 * who.nerve:
        return True   # behind: go for it
    return (win - lose) / 2 * (.45 + who.nerve) > safe


def wager(seen, who, rng):
    share = {"easy": .2, "normal": .4, "hard": .5}[who.level] + .3 * (who.nerve - .4)
    if seen.total < seen.best:
        share += .25
    return max(0, int(seen.total * max(.05, min(1, share)))) // 50 * 50
