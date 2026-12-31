"""Lucky Letters' phrases: spelling, punctuation, length, repeats, and enough of each kind for every sort of round.

    python3 tests/lucky_puzzles.py
"""
import os
import re
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, ROOT)
from games import lucky as L  # noqa: E402
from games import wordsmith  # noqa: E402
from games.lucky_puzzles import FACTS, HINTS, PACKS, PUZZLES  # noqa: E402

fails = []


def check(name, ok, detail=""):
    print(f"{'ok  ' if ok else 'FAIL'} {name}{f'  ({detail})' if detail != '' else ''}")
    if not ok:
        fails.append(name)


ALL = [(c, ph) for c, phs in PUZZLES.items() for ph in phs]
WORDS = set(wordsmith.words()) | {"A", "I"}
# words the dictionary doesn't have: names, places, new words. A new one here is a decision; a typo isn't.
NAMES = set("""ABRAHAM ALBERT ALICE AMADEUS AMELIA APRIL ARMSTRONG AUSTEN BEETHOVEN BLACKBERRIES BONAPARTE BOTTLENOSE BUCKINGHAM CARROLL
    CHARLES CHRISTMAS CLEOPATRA CONSTELLATION DA DARWIN DOKEY DUMPTY EARHART EDISON EENY EGYPT EIFFEL EMAIL EVEREST FI FRIDA FRIDAY FRISBEE FU GALILEI GALILEO
    GEORGE GIZA GOGH GOODNIGHT GRETEL HAWAIIAN HIEROGLYPHICS HOLMES HOUDINI HOUSEWARMING HUMPTY INDEPENDENCE ISAAC ITSY JOAN JULIUS KAHLO
    KINDERGARTEN KUNG LEONARDO LINCOLN LOOSEY LUDWIG MACHU MAHAL MARIE MARSHMALLOWS MEENY MIC MINY MOE MOZART NEIGHBORHOOD NEIL NIAGARA NILLY
    OKEY OLYMPIC OLYMPICS ONLINE OZ PEASY PHOTOGRAPHER PICCHU PISA POCUS RAINFOREST ROME ROSA RUSHMORE SAHARA SANDCASTLE SANTA SCREENSHOT SATURN
    SELFIE SHAKESPEARE SIMON STONEHENGE SUNDAY SYDNEY TAC THANKSGIVING THOMAS TROJAN TUESDAY VENICE VETERINARIAN VINCENT VINCI WALKIE
    WASHINGTON WEBSITE WI WILLIAM WOLFGANG""".split())
KNOWN = WORDS | NAMES | {"O", *L.bots.CONTRACTIONS}
unknown = set()
for cat, ph in ALL:
    for w in re.findall(r"[A-Z']+", ph):
        w = w.strip("'")
        if w not in KNOWN and not (w.endswith("'S") and w[:-2] in KNOWN):
            unknown.add(w)
check("every word is in the dictionary or on the list of names", not unknown, sorted(unknown))
bad = [ph for _, ph in ALL if ph != L.tidy(ph) or not ph[0].isalpha() or not 5 <= len(ph) <= 40]
check("capitals, single spaces, only punctuation the board has", not bad, bad)
long = [ph for _, ph in ALL if max(map(len, L.norm(ph).split())) > 13]
check("no word longer than 13 letters", not long, long)
norms = {}
for cat, ph in ALL:
    norms.setdefault(L.norm(ph), []).append((cat, ph))
check("no phrase twice", not [v for v in norms.values() if len(v) > 1], [v for v in norms.values() if len(v) > 1])
check("a big library", len(ALL) >= 1000 and len(PUZZLES) >= 30, (len(ALL), len(PUZZLES)))
check("every category has a choice of phrases", all(len(v) >= 15 for v in PUZZLES.values()), min((len(v), k) for k, v in PUZZLES.items()))
giveaway = [ph for cat, ph in ALL if set(L.norm(cat).split()) & set(L.norm(ph).split()) - set("AND THE TO IN ON A OF AN".split())]
check("a category doesn't give a word of its phrases away", giveaway == ["SPACE STATION"], giveaway)
check("packs, hints and facts name things that exist", all(set(cats or ()) <= set(PUZZLES) for _, cats in PACKS.values())
      and set(HINTS) <= set(PUZZLES) and set(FACTS) <= {ph for _, ph in ALL}, sorted(set(FACTS) - {ph for _, ph in ALL}))
check("the lobby offers every pack", [o[0] for o in L.Lucky.settings_schema["pack"][1]] == [*PACKS, "custom"])


def rows(ph, width=14):
    """How many rows of the board a phrase takes (whole words only)."""
    n, left = 1, width
    for w in ph.split():
        if left < width and len(w) + 1 > left:
            n, left = n + 1, width
        left -= len(w) + (left < width)
    return n


check("every phrase fits four rows of fourteen", max(rows(ph) for _, ph in ALL) <= 4, max((rows(ph), ph) for _, ph in ALL))
tiers = {k: sum(L.difficulty(ph) == k for _, ph in ALL) for k in (1, 2, 3)}
check("easy, middling and hard ones", min(tiers.values()) >= 150, tiers)
for key, (_, cats) in PACKS.items():
    pool = [q for q in ALL if cats is None or q[0] in cats]
    easy, hard = sum(L.difficulty(ph) <= 2 for _, ph in pool), sum(L.difficulty(ph) >= 2 for _, ph in pool)
    if len(pool) < 55 or easy < 30 or hard < 30:
        fails.append(f"pack {key}: {len(pool)} phrases, {easy} easier, {hard} harder")
check("every pack lasts an evening, easier or harder", not [f for f in fails if f.startswith("pack")], [f for f in fails if f.startswith("pack")])
for kind, (lo, hi) in L.LENGTHS.items():
    n = sum(lo <= sum(map(str.isalpha, ph)) <= hi for _, ph in ALL)
    if n < 300:
        fails.append(f"round {kind}: only {n} phrases of {lo} to {hi} letters")
check("plenty of the right length for each kind of round", not [f for f in fails if f.startswith("round")], [f for f in fails if f.startswith("round")])
tricky = [ph for _, ph in ALL if 7 <= sum(map(str.isalpha, ph)) <= 16 and sum(c in L.FINAL_GIVEN for c in ph) / sum(map(str.isalpha, ph)) <= .36]
check("enough for the Bonus Round that R S T L N E don't give away", len(tricky) >= 60, (len(tricky), tricky[:12]))

print("\nall ok" if not fails else f"\n{len(fails)} failed: {fails}")
sys.exit(1 if fails else 0)
