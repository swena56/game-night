"""Lucky Letters: what a show is made of. The kinds of round, the wheel each one is played on, the running order of a
match and the prizes. Only facts live here; the rules that use them are in lucky.py."""

# -- numbers shared by the rules, the wheel guide and the round cards
TOSS_PRIZE = 1000                      # a Toss-Up, and the first spin after it
POT_START, POT_STEP, POT_BOOST = 1000, 150, 750   # the Jackpot Round's pot: it opens with, each spin adds, a Boost adds
ROUND_SAFE, ROUND_WIN = 750, 2500      # the Mystery Round: take this, or open it for that (or lose the round bank)
TRIP_EACH = 500                        # what a letter pays on the Vacation wedge, on top of the card
FREE_EACH = 500                        # what a letter pays on the Free Spin wedge, before the next spin
FREE_AGAIN = 500                       # a second ticket pays cash: you hold one at a time
GRAND = (10000, 1000, 2000)            # the finale of a big show: the prize, what each letter costs, the least it pays
BONUS_PICKS = (3, 1)                   # the Bonus Round: consonants and vowels the winner adds to R S T L N E (and one more letter after a Wild)
STAKES_MIN = 2000                      # what a solve pays at least in a High Stakes Round (1,000 elsewhere)

# key -> (name, one line of rules). The line is on the round's title card and in the wheel guide.
KINDS = {
    "tossup": ("Toss-Up", f"Letters turn over by themselves. Buzz in and solve it for {TOSS_PRIZE:,} and the first spin."),
    "classic": ("Classic Round", "Spin, call a consonant, and solve the puzzle to keep what you've won."),
    "jackpot": ("Jackpot Round", f"The pot grows with every spin, and by {POT_BOOST:,} on a Boost wedge. Whoever solves takes it all."),
    "mystery": ("Mystery Round", f"Call right on a Mystery wedge, then take {ROUND_SAFE} or open it: {ROUND_WIN:,}, or your round bank is gone."),
    "speed": ("Speed Round", "One spin sets the value for everyone. One letter a turn, and vowels are free."),
    "prize": ("Prize Puzzle", "There's a prize on the table. Solve the puzzle and it's yours, on top of the cash."),
    "stakes": ("High Stakes Round", f"Bigger cash all around the wheel, and at least {STAKES_MIN:,} for a solve."),
    "race": ("Race Round", "The board fills itself in and the prize shrinks every second. One guess each."),
    "grand": ("Grand Finale", "One private answer each. Every letter that turns over cuts the prize."),
    "wager": ("Final Wager", "Bet up to your winnings on one last puzzle, then one guess each."),
    "bonus": ("Bonus Round", "R, S, T, L, N and E are given. The winner adds 3 consonants and a vowel, plus any one letter if they landed on Wild, and has 30 seconds to solve it."),
}

# The show's wheels have 24 wedges, one Top Dollar among them, and two Bankrupts. The Speed and
# Bonus Rounds have 16, all cash. Cash is before the rising stakes. No two specials sit side by side, so a near miss is
# always a miss by something.
WHEELS = {
    "classic": [500, "free", 300, 700, "bust", 2500, 400, "wild", 600, 250, "skip", 800,
                "jackpot", 350, "trip", 900, 700, "bust", 450, 650, 600, "mystery", 800, 400],
    "jackpot": [500, "boost", 300, 700, "bust", 2000, "boost", 600, 350, "skip", 800, 450,
                "boost", 250, "free", 900, 400, "bust", 700, "boost", 600, "trip", 500, 800],
    "mystery": [500, "mystery", 300, 700, "bust", 2000, "mystery", 600, "free", 350, "mystery", 800,
                "skip", 450, "mystery", 900, 400, "bust", 700, "mystery", 600, "trip", 500, 800],
    "prize": [500, "trip", 300, 700, "bust", 2000, 400, "trip", 600, 350, "wild", 800,
              "skip", 450, "trip", 900, 250, "bust", 700, "free", 600, 650, 500, 800],
    "stakes": [1500, 1000, 3500, 900, 1200, 1100, 800, 2000, "bust", 1000, 1400, 1100,
               900, 1200, "skip", 2500, "trip", 1000, "bust", 1500, "jackpot", 900, 2000, "free"],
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
# id -> (picture, name, value, a line about it): a vacation card is one of these, and pays its value with a solve
TRIPS = {
    "maui": ("🌴", "Maui Beach Resort", 1600, "Oceanfront suite and a sunset luau"),
    "paris": ("🗼", "Paris Getaway", 1800, "A boutique stay by the Seine"),
    "kyoto": ("🌸", "Kyoto Spring Escape", 2000, "A ryokan and its lantern gardens"),
    "islands": ("⛵", "Greek Islands Cruise", 1750, "Santorini sails and cliffside villas"),
    "ski": ("🏔️", "Swiss Alps Chalet", 1700, "An alpine gondola and a fireside spa"),
    "safari": ("🦁", "Serengeti Safari", 2200, "A tented camp under the stars"),
    "bali": ("🌅", "Bali Villa Retreat", 1650, "An infinity pool over emerald terraces"),
    "aurora": ("🌌", "Iceland Aurora Trip", 1900, "Hot springs and Northern Lights"),
    "amalfi": ("🚤", "Amalfi Coast Tour", 1850, "Lemon groves and a private boat"),
    "borabora": ("🏖️", "Bora Bora Bungalow", 2500, "An overwater villa in a turquoise lagoon"),
    "sydney": ("🦘", "Sydney Harbor Escape", 1950, "Harbor sails and a coastal beach walk"),
    "rail": ("🚂", "Rocky Mountain Rail", 1550, "A glass-dome sleeper through the peaks"),
    "fjords": ("🛳️", "Norwegian Fjord Cruise", 1900, "Waterfalls on both sides of the ship"),
    "cabin": ("🛶", "Quiet Lake Cabin", 1550, "A jetty, a canoe and no phone signal"),
    "reef": ("🤿", "Coral Reef Dive", 2100, "A week under water, mostly"),
    "castle": ("🏰", "Weekend in a Castle", 1700, "Four towers and a very long table"),
    "desert": ("🏜️", "Desert Stargazing", 1600, "A dune, a blanket and the Milky Way"),
}
TRIP_FROM, TRIP_TO = min(t[2] for t in TRIPS.values()), max(t[2] for t in TRIPS.values())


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
