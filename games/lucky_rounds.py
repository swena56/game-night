"""Lucky Letters: what a show is made of. The kinds of round, the wheel each one is played on, the running order of a
match and the prizes. Only facts live here; the rules that use them are in lucky.py."""

# -- numbers shared by the rules, the wheel guide and the round cards
TOSS_PRIZE = 1000                      # a Toss-Up, and the first spin after it
POT_START, POT_STEP, POT_BOOST = 1000, 150, 750   # the Jackpot Round's pot: it opens with, each spin adds, a Boost adds
ROUND_SAFE, ROUND_WIN = 750, 2500      # the Mystery Round: take this, or open it for that (or lose the round bank)
TRIP_VALUE, TRIP_EACH = 2000, 500      # a trip card, and what a letter pays on its wedge
FREE_AGAIN = 500                       # a second ticket pays cash: you hold one at a time
GRAND = (10000, 1000, 2000)            # the finale of a big show: the prize, what each letter costs, the least it pays
BONUS_PICKS = (2, 1)                   # the Bonus Round: consonants and vowels the winner adds to R S T L N E
STAKES_MIN = 2000                      # what a solve pays at least in a High Stakes Round (1,000 elsewhere)

# key -> (name, one line of rules). The line is on the round's title card and in the wheel guide.
KINDS = {
    "tossup": ("Toss-Up", f"Letters turn over by themselves. Buzz in and solve it for {TOSS_PRIZE:,} and the first spin."),
    "classic": ("Classic Round", "Spin, call a consonant, and solve the puzzle to keep what you've won."),
    "jackpot": ("Jackpot Round", f"The pot grows with every spin, and by {POT_BOOST:,} on a Boost wedge. Whoever solves takes it all."),
    "mystery": ("Mystery Round", f"Call right on a Mystery wedge, then take {ROUND_SAFE} or open it: {ROUND_WIN:,}, or your round bank is gone."),
    "speed": ("Speed Round", "One spin sets the value for everyone. One letter a turn, vowels are free, and the clock is short."),
    "prize": ("Prize Puzzle", "There's a prize on the table. Solve the puzzle and it's yours, on top of the cash."),
    "stakes": ("High Stakes Round", f"The biggest money on any wheel, at least {STAKES_MIN:,} for a solve, and three Busts."),
    "race": ("Race Round", "The board fills itself in and the prize shrinks every second. One guess each."),
    "grand": ("Grand Finale", "One private answer each. Every letter that turns over cuts the prize."),
    "wager": ("Final Wager", "Bet up to your winnings on one last puzzle, then one guess each."),
    "bonus": ("Bonus Round", "The winner spins for a prize, adds three letters, and has 30 seconds to solve it."),
}

# The show's wheels have 16 wedges (the Classic format keeps its own 19): wider wedges are easier to read, and each
# special one comes round often enough to matter. Cash is before the rising stakes. No two specials sit side by side,
# so a near miss is always a miss by something.
WHEELS = {
    "classic": [500, "free", 300, 700, "bust", 400, 600, "wild", 250, 800, "skip", 350, "jackpot", 900, "steal", 450],
    "jackpot": [500, "boost", 300, 700, "bust", 400, "boost", 600, 350, "skip", 800, 450, "boost", 250, "free", 900],
    "mystery": [500, "mystery", 300, 700, "bust", 400, "mystery", 600, "free", 350, "mystery", 800, "skip", 450, "mystery", 900],
    "prize": [500, "trip", 300, 700, "bust", 400, 600, "peek", 350, 800, "trip", 450, "skip", 900, "vowel", 250],
    "stakes": [1500, "bust", 900, 1200, "steal", 800, 2000, "bust", 1000, 1400, "buzz", 900, 2500, "bust", 1200, "jackpot"],
    "speed": [400, 700, 500, 900, 600, 800, 400, 1000, 500, 700, 600, 900, 400, 800, 500, 1000],
    "bonus": [3000, 4000, 2500, 5000, 3500, 7500, 2500, 4500, 3000, 6000, 2500, 4000, 3500, 10000, 3000, 5000],
}
NIGHTS = ("classic", "stakes", "jackpot", "mystery", "speed")   # a whole match of one kind

# id -> (picture, name, value): one is on the table in each Prize Puzzle, and what you win stays on your shelf
PRIZES = {
    "balloon": ("🎈", "a hot-air balloon ride", 2000),
    "telescope": ("🔭", "a telescope as tall as you are", 2000),
    "guitar": ("🎸", "a rock star's guitar", 1500),
    "scooter": ("🛵", "a cherry-red scooter", 2500),
    "treehouse": ("🌳", "a treehouse with a balcony", 3000),
    "pizza": ("🍕", "pizza every Friday for a year", 1500),
    "robot": ("🤖", "a robot that does the dishes", 2500),
    "canoe": ("🛶", "a hand-built canoe", 2000),
    "cinema": ("🍿", "your own home cinema", 3000),
    "drums": ("🥁", "a drum kit (sorry, neighbours)", 1500),
    "icecream": ("🍦", "an ice cream van, fully stocked", 3000),
    "bike": ("🚲", "a bicycle built for two", 1500),
    "aquarium": ("🐠", "a wall-sized aquarium", 2500),
    "arcade": ("🕹️", "an arcade machine for the living room", 2000),
    "piano": ("🎹", "a grand piano", 3000),
    "puppy": ("🐶", "a year of dog treats", 1500),
    "garden": ("🌻", "a greenhouse full of sunflowers", 2000),
    "watch": ("⌚", "a gold watch", 2500),
    "camper": ("🚐", "a camper van", 3000),
    "chess": ("♟️", "a giant garden chess set", 1500),
    "crown": ("👑", "a crown (for special occasions)", 2500),
    "rocket": ("🚀", "a model rocket that really flies", 2000),
    "kite": ("🪁", "the world's fanciest kite", 1500),
    "sofa": ("🛋️", "the comfiest sofa ever made", 2000),
}
# id -> name: a trip card names one of these
TRIPS = {
    "aurora": "a week under the Northern Lights",
    "islands": "two weeks of island hopping",
    "rail": "a sleeper train across the mountains",
    "safari": "a photo safari",
    "fjords": "a cruise through the fjords",
    "cabin": "a cabin by a quiet lake",
    "reef": "a diving trip to a coral reef",
    "castle": "a weekend in a castle",
    "desert": "stargazing in the desert",
    "ski": "a ski week in the Alps",
}


def running_order(style, rounds, rng):
    """The kinds of the match's puzzles, in order. "show": an easy start, a different kind each time, High Stakes to
    end. "mix": anything goes. A night plays one kind throughout."""
    if style in NIGHTS:
        return [style] * rounds
    if style == "mix":
        out = []
        while len(out) < rounds:
            bag = ["classic", "jackpot", "mystery", "prize", "speed", "stakes"]
            rng.shuffle(bag)
            if out and bag[0] == out[-1]:
                bag.append(bag.pop(0))
            out += bag
        return out[:rounds]
    middle = ["mystery", "jackpot", "prize", "speed"]
    rng.shuffle(middle)
    if rounds <= 2:
        return ([middle[0], "stakes"] if rounds == 2 else [middle[0]])
    body = (middle + ["classic"] + middle)[:rounds - 2]
    return ["classic", *body, "stakes"]
