"""Lucky Letters: spin a prize wheel, call letters, solve the hidden phrase.

Cash wedges pay more in later puzzles (📈). While you wait you may lock in the answer (🔒) for a bonus.

Wedges (24 slots, Wheel of Fortune style): cash values up to Top Dollar (2,500 → 3,500 → 5,000),
2× 💀 Bankrupt (lose your round bank, prizes and turn), ⛔ Lose a Turn, 🎟️ Free Spin (call a
consonant right to claim a Free Spin token — cash it in later to save your turn on a miss, Lose a
Turn, or Bankrupt!), 🏝️ Vacation (claim a dream getaway prize worth 1,550–2,500 if you solve),
🎁 Wild, 🦊 Steal, ⚡ Jackpot, ❓ Mystery (take 500 or flip; 2 wedges in Round 2 Mystery Round),
and 🔔 Buzz. Round 3 is the Prize Puzzle round (solving wins a bonus Vacation getaway!). Vowels
are bought for 250 from your round bank. Most points after the last round wins."""
import random
import re
import time
from collections import defaultdict

from .base import Game, GameError
from . import wordsmith

VOWELS = "AEIOU"
CONSONANTS = "BCDFGHJKLMNPQRSTVWXYZ"
FREQ = "TNSRHLDCMFPGWYBVKXJQZ"  # common English consonants first
# 24-slot Wheel of Fortune layout (clean round cash values; Top Dollar sits right next to Bankrupt)
WEDGES = [
    500, 600, "bankrupt", 2500, 700, "vacation",
    800, 500, "wild", 900, 600, "skip",
    900, 700, "freespin", 800, "mystery", 500,
    "bankrupt", 800, "steal", 600, "jackpot", "buzz",
]
WEDGE_LABEL = {"bankrupt": "BANKRUPT", "bust": "BANKRUPT", "skip": "⛔ LOSE TURN", "wild": "🎁 WILD", "steal": "🦊 STEAL",
               "jackpot": "⚡ JACKPOT", "vacation": "🏝️ VACATION", "freespin": "🎟️ FREE SPIN", "freeplay": "🎟️ FREE SPIN", "vowel": "✨ VOWEL"}
VACATIONS = [
    {"icon": "🌴", "name": "Maui Beach Resort", "value": 1600, "note": "Oceanfront suite & sunset luau"},
    {"icon": "🗼", "name": "Paris Getaway", "value": 1800, "note": "Boutique stay by the Seine"},
    {"icon": "🌸", "name": "Kyoto Spring Escape", "value": 2000, "note": "Ryokan retreat & lantern gardens"},
    {"icon": "⛵", "name": "Greek Islands Cruise", "value": 1750, "note": "Santorini sails & cliffside villas"},
    {"icon": "🏔️", "name": "Swiss Alps Chalet", "value": 1700, "note": "Alpine gondola & fireside spa"},
    {"icon": "🦁", "name": "Serengeti Safari", "value": 2200, "note": "Luxury tented camp under the stars"},
    {"icon": "🌅", "name": "Bali Villa Retreat", "value": 1650, "note": "Infinity pool over emerald terraces"},
    {"icon": "🌌", "name": "Iceland Aurora Trip", "value": 1900, "note": "Hot springs & Northern Lights"},
    {"icon": "🚤", "name": "Amalfi Coast Tour", "value": 1850, "note": "Cliffside lemon groves & private boat"},
    {"icon": "🏖️", "name": "Bora Bora Bungalow", "value": 2500, "note": "Overwater villa in a turquoise lagoon"},
    {"icon": "🦘", "name": "Sydney Harbor Escape", "value": 1950, "note": "Harbor sails & coastal beach walk"},
    {"icon": "🚂", "name": "Rocky Mountain Rail", "value": 1550, "note": "Glass-dome sleeper through the peaks"},
]
SPIN_SECS = 4.0        # a medium spin; how hard the wheel is flicked makes it 3.2 to 4.8 s
SPIN_MIN, SPIN_VARY = 3.2, 1.6
STEAL = 500
SOLVE_MIN = 1000
MIND_READER = 500  # 🔮 solving with at least half of the letters still hidden
VOWEL_COST = 250   # with the Buy-a-vowel setting, paid from your round bank
REVEAL_SECS = 4.5  # a solved puzzle stays up (and is celebrated) before the next round
# #2161 more fun
WEDGE_LABEL.update({"mystery": "❓ MYSTERY", "buzz": "🔔 BUZZ"})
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
FINAL_GIVEN = "RSTLNE"
PACKS = {"all": ("🎲 Everything", None),
         "food": ("🍔 Food & home", ["Food & Drink", "Around the House", "Things"]),
         "outdoors": ("🌲 Nature & animals", ["Nature", "Animals", "Places"]),
         "fun": ("🎉 Fun & events", ["Fun & Games", "Event", "On the Job"]),
         "sayings": ("💬 Sayings & space", ["Phrase", "Space"])}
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
    "PEANUT BUTTER AND JELLY": "The first published PB&J recipe appeared in a 1901 cooking magazine.",
    "HOT CHOCOLATE WITH MARSHMALLOWS": "Early Aztec chocolate drinks were spiced with chili instead of sugar.",
    "SPAGHETTI AND MEATBALLS": "Italian immigrants in the US popularized big meatballs with spaghetti.",
    "BUTTERED POPCORN": "Popcorn kernels burst when steam inside reaches about 180 °C.",
    "CHOCOLATE CHIP COOKIES": "Ruth Wakefield invented them by accident at the Toll House Inn in 1938.",
    "FRENCH TOAST": "A Roman cookbook from the 400s already had a recipe for milk-soaked fried bread.",
    "APPLE PIE A LA MODE": "In French, 'à la mode' simply means 'in fashion'.",
    "BANANA SPLIT": "A 23-year-old apprentice pharmacist in Pennsylvania invented it in 1904.",
    "CINNAMON ROLLS": "Sweden celebrates Cinnamon Bun Day every October 4.",
    "MAPLE SYRUP": "It takes about 40 liters of sugar maple sap to make one liter of syrup.",
    "GRANDFATHER CLOCK": "The name came from an 1876 hit song called 'My Grandfather's Clock'.",
    "VACUUM CLEANER": "One of the first motorized vacuums in 1901 was so huge it had to be pulled by horses.",
    "SMOKE DETECTOR": "The first battery-powered home smoke alarm went on sale in 1965.",
    "ROCKING CHAIR": "Despite the legend, rocking chairs existed decades before Benjamin Franklin.",
    "TIME FLIES WHEN YOU ARE HAVING FUN": "Derived from the Latin 'tempus fugit' — time flees.",
    "PRACTICE MAKES PERFECT": "A version of this proverb appeared in Latin as early as the 1500s.",
    "NO PLACE LIKE HOME": "Made famous by an 1823 opera song long before The Wizard of Oz.",
    "THE BALL IS IN YOUR COURT": "Borrowed from tennis, where the player on the receiving side must make the next shot.",
    "KEEP YOUR CHIN UP": "First recorded in US newspapers in the late 1800s as encouragement.",
    "BARKING UP THE WRONG TREE": "Comes from hunting dogs fooled by prey that jumped to another tree.",
    "COSTS AN ARM AND A LEG": "An exaggeration from post-WWII America for something outrageously pricey.",
    "CURIOSITY KILLED THE CAT": "Originally 'care killed the cat' in 1598, meaning worry rather than curiosity.",
    "RAINBOW AFTER THE STORM": "Every rainbow is actually a full circle — the ground just hides the bottom half.",
    "THUNDER AND LIGHTNING": "Counting 3 seconds between flash and rumble means the bolt was about 1 km away.",
    "CORAL REEF": "Reefs cover under 1% of the ocean floor but shelter roughly a quarter of marine life.",
    "FIELD OF SUNFLOWERS": "Young sunflowers track the sun from east to west each day before facing east for good.",
    "DESERT SAND DUNES": "Some large dunes produce a low humming 'singing sand' sound when wind shifts them.",
    "TIDE POOLS": "Creatures in tide pools survive wild swings in temperature, salt, and crashing waves.",
    "VOLCANIC ISLAND": "Hawaii's Mauna Kea is taller than Mount Everest when measured from the ocean floor.",
    "HIDE AND SEEK": "A version of the game was described by the Greek writer Julius Pollux in the 2nd century.",
    "CROSSWORD PUZZLE": "The first modern newspaper crossword ran in the New York World in December 1913.",
    "BOARD GAME NIGHT": "The oldest known board game, Senet, was played in Egypt over 5,000 years ago.",
    "KITE FLYING": "Kites were invented in China more than 2,500 years ago using bamboo and silk.",
    "FRISBEE GOLF": "Early players used trees, lamp posts, and fire hydrants before baskets were invented.",
    "ESCAPE ROOM": "The first live escape room game opened in Kyoto, Japan in 2007.",
    "ROCKET LAUNCH": "A rocket must reach about 28,000 km/h to stay in low Earth orbit.",
    "SOLAR SYSTEM": "The Sun makes up 99.86% of the entire mass of our solar system.",
    "SPACE STATION": "The ISS orbits Earth roughly 16 times every single day.",
    "LUNAR ECLIPSE": "Earth's atmosphere bends red sunlight onto the Moon, turning it copper-red.",
    "METEOR SHOWER": "Most annual meteor showers happen when Earth crosses a comet's dusty trail.",
    "FULL MOON": "The Moon drifts away from Earth by about 3.8 centimeters every year.",
    "COMET TAIL": "A comet's tail always points away from the Sun, pushed by solar wind.",
    "ALARM CLOCK": "Levi Hutchins built a mechanical alarm clock in 1787 that only rang at 4 a.m.",
    "SUNGLASSES": "12th-century Chinese judges wore smoky quartz lenses to hide their expressions.",
    "TELESCOPE": "Galileo improved the Dutch spyglass in 1609 and spotted Jupiter's four largest moons.",
    "ROLLER SKATES": "Belgian inventor John Joseph Merlin debuted roller skates at a 1760 London party — and crashed into a mirror.",
    "MAGNIFYING GLASS": "Roger Bacon described using convex lenses to enlarge text in 1268.",
    "COMPASS NEEDLE": "The first compasses in Han Dynasty China were carved from magnetic lodestone.",
    "FIREFIGHTER": "The first organized fire brigade in ancient Rome was formed under Emperor Augustus.",
    "LIGHTHOUSE KEEPER": "Before automation, keepers trimmed wicks and wound clockwork weights all night.",
    "AIRLINE PILOT": "Modern airliners cruise where the air is thin to save fuel and fly above most storms.",
    "MARINE BIOLOGIST": "More than 80% of Earth's oceans remain unmapped and unexplored in detail.",
    "VETERINARIAN": "The world's first veterinary school opened in Lyon, France in 1761.",
    "BOTTLENOSE DOLPHIN": "Dolphins give themselves unique signature whistles that work like names.",
    "SNOWY OWL": "Unlike most owls, snowy owls hunt in broad daylight across the Arctic tundra.",
    "BUMBLEBEE": "Bumblebees vibrate flowers at high speed to shake loose pollen — called buzz pollination.",
    "PORCUPINE": "Porcupines cannot shoot their quills, though loose quills detach easily on contact.",
    "KOALA BEAR": "Koalas aren't bears at all — they're marsupials with fingerprints almost identical to humans'.",
    "OCTOPUS": "An octopus has three hearts, blue blood, and nine brains.",
    "EMPEROR PENGUIN": "Fathers balance the single egg on top of their feet through two months of Antarctic winter.",
    "CHAMELEON": "Chameleons change color mainly to communicate mood and regulate temperature, not just to hide.",
    "AMUSEMENT PARK": "Bakken in Denmark, opened in 1583, is the oldest operating amusement park in the world.",
    "PUBLIC LIBRARY": "The Library of Alexandria aimed to collect a copy of every scroll in the ancient world.",
    "BOWLING ALLEY": "Stone balls and pins were found in an Egyptian child's tomb from around 3200 BCE.",
    "BOTANICAL GARDEN": "The oldest university botanical garden still in its original spot opened in Padua in 1545.",
    "LIGHTHOUSE POINT": "The Fresnel lens, invented in 1822, let lighthouse beams be seen over 30 km out to sea.",
    "FIREWORKS DISPLAY": "Different metal salts make the colors: strontium for red, copper for blue, barium for green.",
    "SCIENCE FAIR": "National student science fairs began in the US in the 1940s to encourage young inventors.",
    "SUMMER CAMP": "The first organized summer camp for kids in the US opened in Connecticut in 1861.",
    "SURPRISE BIRTHDAY PARTY": "The 'Happy Birthday' melody started in 1893 as a classroom song called 'Good Morning to All'.",
    "TREASURE HUNT": "No pirate is proven to have actually buried treasure with a map — except Captain Kidd once.",
    "FRESHLY SQUEEZED ORANGE JUICE": "It takes roughly 3 to 4 medium oranges to squeeze a single glass of juice.",
    "GRILLED CHEESE SANDWICH": "Grilled cheese took off in the 1920s after sliced bread and processed cheese hit US stores.",
    "BLUEBERRY PANCAKES": "Wild blueberries are native to North America and were called 'star berries' for their five-pointed crown.",
    "STRAWBERRY SHORTCAKE": "Strawberries are the only fruit with their seeds on the outside — around 200 per berry.",
    "VEGETABLE SOUP": "Archaeologists found evidence of boiled soup dating back over 20,000 years.",
    "TACO TUESDAY": "A Wyoming restaurant chain actually trademarked the phrase 'Taco Tuesday' in 1989.",
    "LEMONADE STAND": "One of the earliest recorded kids' lemonade stands ran in New York City in 1879.",
    "FRUIT SALAD": "Botanically, tomatoes, cucumbers, and avocados are all fruits.",
    "GARLIC BREAD": "It evolved from Italian bruschetta when garlic-infused butter met crusty loaves in the US.",
    "ICED CARAMEL LATTE": "Espresso is brewed under about 9 bars of pressure — nine times normal air pressure.",
    "WARM PRETZEL BITES": "Legend says 7th-century monks folded pretzel dough to look like arms crossed in prayer.",
    "CHICKEN NOODLE SOUP": "Warm broth genuinely helps clear sinuses faster than plain hot water.",
    "KITCHEN TABLE": "Before separate dining rooms existed, medieval halls used trestle tables taken down after meals.",
    "FLUFFY BATH TOWELS": "Terrycloth loops were invented in 19th-century England specifically to trap more water.",
    "WASHING MACHINE": "The first electric drum washing machine, the Thor, was patented in 1908.",
    "COFFEE MAKER": "Melitta Bentz invented the paper coffee filter in 1908 using her son's school blotting paper.",
    "SPARE BEDROOM": "In Victorian homes, the guest room was often the warmest room to impress visitors.",
    "BOOKSHELF FULL OF NOVELS": "The word 'novel' comes from the Italian 'novella', meaning 'new'.",
    "WELCOME MAT": "Traditional coir doormats are woven from the tough outer husk of coconuts.",
    "LAUNDRY BASKET": "Wicker baskets have been woven from willow and rattan for over 5,000 years.",
    "FRONT PORCH SWING": "Porch swings became a staple of American homes in the late 1800s before air conditioning.",
    "SQUEAKY FLOORBOARDS": "Floors squeak when wooden boards rub against loose nails as humidity changes.",
    "JUNK DRAWER": "Surveys suggest the most common item in a household junk drawer is a stray battery or rubber band.",
    "COAT RACK": "Freestanding bentwood coat racks became iconic in 1860s Viennese cafés.",
    "FIREPLACE MANTEL": "The word 'mantel' comes from the Old French word for a cloak or hood that caught smoke.",
    "WINDOW BLINDS": "Despite the name, Venetian blinds originally came from Persia via Venice's trade routes.",
    "CEILING FAN": "The first ceiling fans in the 1860s were powered by running water and leather belts, not electricity.",
    "SHOE BENCH": "Taking shoes off at the door is a centuries-old tradition across East Asia and Northern Europe.",
    "DINING ROOM CHANDELIER": "Early chandeliers held dozens of candles and had to be lowered by pulley to be lit.",
    "EASY AS PIE": "American slang from the late 1800s — eating a slice of pie takes almost no effort.",
    "THE EARLY BIRD CATCHES THE WORM": "First printed in a 1605 collection of English proverbs by William Camden.",
    "A PENNY FOR YOUR THOUGHTS": "Writer John Heywood recorded this phrase in 1546 when a penny bought a loaf of bread.",
    "BETTER SAFE THAN SORRY": "An Irish proverb popularized in English in the 1830s.",
    "FALLING AUTUMN LEAVES": "Yellow and orange pigments are inside leaves all summer, hidden by green chlorophyll.",
    "SNOWCAPPED MOUNTAINS": "High peaks stay snowy in summer because air cools about 6.5 °C for every kilometer up.",
    "BUBBLING BROOK": "The sound of a brook comes mostly from tiny air bubbles oscillating as water tumbles over stones.",
    "WILDFLOWER MEADOW": "A single acre of native wildflowers can feed tens of thousands of bees each day.",
    "MORNING DEW": "Dew forms when grass radiates heat into a clear night sky and cools below the air's dew point.",
    "FOREST TRAIL": "Trees in a forest share nutrients underground through vast networks of fungal threads.",
    "MOSSY BOULDER": "Moss has no roots; it absorbs water and minerals straight through its tiny leaves.",
    "WATERFALL MIST": "Fine waterfall mist creates miniature rainbows whenever sunlight hits it from behind.",
    "CRYSTAL CLEAR LAKE": "Crater Lake in Oregon is so clear that sunlight penetrates more than 100 meters deep.",
    "REDWOOD FOREST": "Coast redwoods can live over 2,000 years and grow taller than a 35-story building.",
    "SNOWY PINE TREES": "Conifers have sloped branches and waxy needles so heavy winter snow slides off safely.",
    "SUNSET OVER THE BAY": "Sunsets look red because sunlight travels through more atmosphere, scattering blue light away.",
    "JUMP ROPE": "Dutch settlers brought 'Double Dutch' jump-rope games to New Amsterdam in the 1600s.",
    "MUSICAL CHAIRS": "In Germany the game is called 'Journey to Jerusalem', and in France 'Les Chaises Musicales'.",
    "WATER BALLOON FIGHT": "Rubber toy balloons were invented in 1824 by scientist Michael Faraday for gas experiments.",
    "PILLOW FORT": "Architects have studied kids' blanket forts as an instinctive lesson in tension structures.",
    "CARD TRICKS": "A standard 52-card deck can be shuffled in more ways than there are atoms on Earth.",
    "SCAVENGER HUNT": "Gossip columnist Elsa Maxwell popularized modern scavenger hunts at 1930s Hollywood parties.",
    "SACK RACE": "Potato sack races became a staple of British and American country fairs in the 1800s.",
    "PINBALL MACHINE": "Pinball was actually banned in New York City from 1942 until 1976 when Roger Sharpe proved it's a game of skill.",
    "MINIATURE GOLF": "The first rooftop mini-golf courses popped up in 1920s New York using dyed cottonseed hulls for turf.",
    "DOMINO EFFECT": "A domino can knock over another domino 1.5 times its own height — a chain of 29 could topple a skyscraper.",
    "PAPER FORTUNE TELLER": "Origami fortune tellers (cootie catchers) appeared in English craft books as early as the 1920s.",
    "ASTRONAUT TRAINING": "Astronauts practice spacewalks underwater in giant pools to simulate weightlessness.",
    "MISSION CONTROL": "Apollo 11's guidance computer had less memory than a modern musical greeting card.",
    "ALIEN SPACESHIP": "The term 'flying saucer' was coined in 1947 after a pilot described objects skipping like saucers on water.",
    "ZERO GRAVITY": "Astronauts on the ISS still feel 90% of Earth's gravity — they float because they are in continuous free fall.",
    "DISTANT GALAXY": "Light from the Andromeda Galaxy takes 2.5 million years to reach our eyes.",
    "MARS ROVER": "Radio signals between Earth and Mars take anywhere from 4 to 24 minutes one way.",
    "CONSTELLATION MAP": "Astronomers officially divide the entire night sky into 88 constellations.",
    "BICYCLE HELMET": "Modern foam bike helmets spread impact forces over milliseconds to protect the brain.",
    "BIRTHDAY CANDLES": "Ancient Greeks put lit candles on round moon-shaped honey cakes to honor Artemis.",
    "UMBRELLA STAND": "The word 'umbrella' comes from the Latin 'umbra', meaning shade — they were first for sun, not rain.",
    "POCKET KNIFE": "The Swiss Army Knife was designed in 1891 so soldiers could open cans and service gear.",
    "FLASHLIGHT": "Early flashlights were called that because weak 1899 batteries only worked in brief flashes.",
    "WIND CHIMES": "Ancient Roman 'tintinnabula' were bronze wind chimes hung in courtyards for good luck.",
    "TOOTHBRUSH": "Nylon-bristle toothbrushes debuted in 1938; before that, bristles were mostly boar hair.",
    "WATERING CAN": "The sprinkled spout of a watering can is traditionally called a 'rose'.",
    "POCKET WATCH": "The tiny fifth pocket on jeans was originally designed in 1873 to hold a pocket watch.",
    "MUSIC BOX": "Swiss watchmakers invented the pinned-cylinder music box in the late 1700s.",
    "FOUNTAIN PEN": "Lewis Waterman patented a reliable capillary-feed fountain pen in 1884 after a leaky pen ruined a deal.",
    "CAMPING LANTERN": "The word 'lantern' comes from the Greek 'lampein', meaning 'to shine'.",
    "PASTRY CHEF": "Croissants get their flaky layers by folding butter into dough repeatedly — up to 27 layers.",
    "SCHOOL TEACHER": "The chalkboard was introduced to US classrooms around 1801 so everyone could see one lesson at once.",
    "TAXI DRIVER": "London cabbies must memorize 25,000 streets and landmarks — a test called 'The Knowledge'.",
    "PARK RANGER": "Yellowstone became the world's first national park in 1872.",
    "ZOOKEEPER": "The Vienna Zoo (Tiergarten Schönbrunn), opened in 1752, is the oldest zoo still operating.",
    "TOUR GUIDE": "The 17th-century 'Grand Tour' of Europe gave us the modern words 'tour' and 'tourist'.",
    "MAIL CARRIER": "The famous postal motto ('Neither snow nor rain...') comes from the Greek historian Herodotus.",
    "PIZZA DELIVERY DRIVER": "The first documented pizza delivery was in 1889 for Queen Margherita in Naples.",
    "WEDDING PHOTOGRAPHER": "Queen Victoria's 1840 wedding popularized the white wedding dress across the Western world.",
    "BOOKSTORE OWNER": "Bertrand Bookstore in Lisbon has been selling books since 1732 — the oldest still open.",
    "ORCHESTRA CONDUCTOR": "Before batons became standard in the 1800s, conductors kept time with a violin bow or a heavy staff.",
    "MOVIE DIRECTOR": "The Lumière brothers held the first paid public movie screening in Paris in December 1895.",
    "BICYCLE MECHANIC": "The Wright brothers ran a bicycle shop in Dayton, Ohio, and used bike parts to build their first plane.",
    "BAKER AT DAWN": "Traditional bakers start before sunrise so bread dough has hours to rise and bake fresh.",
    "MUSEUM CURATOR": "The word 'curator' comes from the Latin 'curare', meaning 'to take care of'.",
    "WEATHER FORECASTER": "Vice-Admiral Robert FitzRoy coined the term 'weather forecast' in 1861.",
    "FARMERS MARKET": "Open-air produce markets have been the social heart of towns since ancient Mesopotamia.",
    "TRAIN STATION": "Railways led to standardized time zones in the 1880s because every town used to keep its own noon.",
    "HAUNTED HOUSE": "The first commercial haunted house attraction opened in England in 1915.",
    "COUNTY FAIR": "The Ferris wheel was invented by George Ferris for the 1893 Chicago World's Fair.",
    "ICE SKATING RINK": "The earliest ice skates were made from polished animal bones in Scandinavia 3,000 years ago.",
    "SANDY BEACH": "Much of the white sand on tropical beaches is actually coral ground up by parrotfish.",
    "AQUARIUM GIFT SHOP": "The first public aquarium opened at the London Zoo in 1853, dubbed the 'Fish House'.",
    "CORNER BAKERY": "The smell of baking bread comes from the Maillard reaction between sugars and proteins in the crust.",
    "MOUNTAIN CABIN": "Log cabins were brought to North America by Swedish and Finnish settlers in the 1630s.",
    "WATERFRONT PIER": "Southend Pier in England is the longest pleasure pier in the world at over 2.1 kilometers.",
    "SCIENCE MUSEUM": "Hands-on science museums began in Munich in 1903 with the Deutsches Museum.",
    "ROOFTOP TERRACE": "Green rooftops can cool a building in summer and cut rainwater runoff by more than half.",
    "GOLDEN RETRIEVER": "Golden retrievers were bred in Scotland in the 1860s for their gentle 'soft mouth' grip.",
    "RED FOX": "Red foxes can sense Earth's magnetic field and use it to aim their pounces through deep snow.",
    "ARCTIC HARE": "Arctic hares swap their brown summer coat for pure white fur each winter and can sprint at 60 km/h.",
    "MONARCH BUTTERFLY": "Monarch butterflies migrate up to 4,800 kilometers across North America to overwinter in Mexico.",
    "RIVER OTTER": "Otters sometimes hold hands while floating on their backs so they don't drift apart in their sleep.",
    "SCHOOL TALENT SHOW": "Variety talent nights grew out of 19th-century vaudeville 'amateur nights'.",
    "FAMILY REUNION": "The world's largest recorded family reunion gathered more than 4,500 relatives in France in 2012.",
    "BAKE SALE": "Community bake sales became a fundraising staple in the US during the late 1800s.",
    "MOVIE MARATHON": "The first multi-film marathon screenings began in 1970s revival cinemas.",
    "GARAGE SALE": "The phrase 'garage sale' first appeared in American newspapers in the 1960s.",
    "COUNTY PARADE": "The word 'parade' originally meant a formal display or gathering in 17th-century French.",
    "LANTERN FESTIVAL": "China's Lantern Festival has marked the end of Lunar New Year celebrations for over 2,000 years.",
    "CHARITY FUN RUN": "The first charity fun runs took off during the 1970s jogging boom.",
    "OUTDOOR CONCERT": "Ancient Greek amphitheaters like Epidaurus have acoustics so crisp you can hear a whisper in the back row.",
    "HARVEST MARKET": "Autumn harvest festivals are among the oldest human celebrations on every continent.",
    "STARGAZING NIGHT": "Under truly dark skies, the naked eye can spot about 2,500 stars at once.",
    "PANCAKE BREAKFAST": "Pancake Day (Shrove Tuesday) has been celebrated with pancake races in England since 1445.",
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
    "Food & Drink": ["FRENCH TOAST", "TACO TUESDAY", "APPLE PIE A LA MODE", "LEMONADE STAND", "FRUIT SALAD", "BANANA SPLIT",
                     "CINNAMON ROLLS", "MAPLE SYRUP", "GARLIC BREAD", "ICED CARAMEL LATTE", "WARM PRETZEL BITES", "CHICKEN NOODLE SOUP"],
    "Around the House": ["LAUNDRY BASKET", "FRONT PORCH SWING", "SQUEAKY FLOORBOARDS", "JUNK DRAWER", "SMOKE DETECTOR",
                         "COAT RACK", "FIREPLACE MANTEL", "WINDOW BLINDS", "CEILING FAN", "SHOE BENCH", "DINING ROOM CHANDELIER"],
    "Phrase": ["TIME FLIES WHEN YOU ARE HAVING FUN", "PRACTICE MAKES PERFECT", "NO PLACE LIKE HOME", "EASY AS PIE",
               "SPILL THE BEANS", "UNDER THE WEATHER", "BARKING UP THE WRONG TREE", "COSTS AN ARM AND A LEG",
               "CURIOSITY KILLED THE CAT", "THE EARLY BIRD CATCHES THE WORM", "A PENNY FOR YOUR THOUGHTS", "BETTER SAFE THAN SORRY"],
    "Nature": ["NORTHERN LIGHTS", "DESERT SAND DUNES", "TIDE POOLS", "MOSSY BOULDER", "WATERFALL MIST",
               "VOLCANIC ISLAND", "CRYSTAL CLEAR LAKE", "REDWOOD FOREST", "SNOWY PINE TREES", "SUNSET OVER THE BAY"],
    "Fun & Games": ["TIC TAC TOE", "JIGSAW PUZZLE", "SCAVENGER HUNT", "SACK RACE", "FRISBEE GOLF",
                    "ESCAPE ROOM", "PINBALL MACHINE", "MINIATURE GOLF", "DOMINO EFFECT", "PAPER FORTUNE TELLER"],
    "Space": ["BLACK HOLE", "LUNAR ECLIPSE", "METEOR SHOWER", "MISSION CONTROL", "ALIEN SPACESHIP",
              "COMET TAIL", "ZERO GRAVITY", "DISTANT GALAXY", "MARS ROVER", "CONSTELLATION MAP"],
    "Things": ["FLASHLIGHT", "WIND CHIMES", "TOOTHBRUSH", "WATERING CAN", "MAGNIFYING GLASS",
               "COMPASS NEEDLE", "POCKET WATCH", "MUSIC BOX", "FOUNTAIN PEN", "CAMPING LANTERN"],
    "On the Job": ["BOOKSTORE OWNER", "ORCHESTRA CONDUCTOR", "MOVIE DIRECTOR", "BICYCLE MECHANIC",
                   "BAKER AT DAWN", "MUSEUM CURATOR", "WEATHER FORECASTER"],
    "Places": ["BOTANICAL GARDEN", "LIGHTHOUSE POINT", "CORNER BAKERY", "MOUNTAIN CABIN",
               "WATERFRONT PIER", "SCIENCE MUSEUM", "ROOFTOP TERRACE"],
    "Animals": ["EMPEROR PENGUIN", "OCTOPUS", "CHAMELEON", "RED FOX", "ARCTIC HARE",
                "MONARCH BUTTERFLY", "RIVER OTTER"],
    "Event": ["COUNTY PARADE", "LANTERN FESTIVAL", "CHARITY FUN RUN", "OUTDOOR CONCERT",
              "HARVEST MARKET", "STARGAZING NIGHT", "PANCAKE BREAKFAST"],
}
for _cat, _more in _EXTRA.items():
    PUZZLES[_cat] = PUZZLES[_cat] + _more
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
        "Spin the 24-slot Wheel of Fortune-style wheel, then call a consonant to earn the wedge's value per match.",
        "Rounds mimic Wheel of Fortune: Round 1 Classic (2,500 Top Dollar), Round 2 Mystery Round (3,500 Top Dollar + TWO Mystery wedges), Round 3 Prize Puzzle (3,500 Top Dollar + bonus Vacation getaway for the solver), Round 4+ Championship (5,000 Top Dollar).",
        "Vowels are bought for 💰 250 from your round bank. Once all consonants in the puzzle are revealed, spinning locks — buy a vowel or solve!",
        "💀 BANKRUPT wipes your round bank and any unclaimed Vacation prizes, and ends your turn.",
        "🎟️ FREE SPIN: call a consonant right to earn a Free Spin token (+500/letter). Cash it in later to keep your turn after a miss, Lose a Turn, or Bankrupt!",
        "🏝️ VACATION: call a consonant right to claim a dream getaway prize (+1,550 to +2,500) — solve the puzzle to keep it!",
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
    record_defaults = {"pack": "all", "vote": False, "speed": False, "final": False, "teams": False, "bust": True, "buzz": True, "stakes": False}   # #2161
    settings_schema = {
        "rounds": ("Rounds", [(2, "2 puzzles"), (3, "3 puzzles"), (5, "5 puzzles")], 3),
        "clock": ("Time to call a letter", [(0, "No limit"), (10, "10 s"), (15, "15 s"), (20, "20 s")], 15),
        "buy": ("Buy a vowel", [(True, f"💰 On ({VOWEL_COST} from your round)"), (False, "Off")], True),
        "stakes": ("📈 Rising stakes", [(True, "On: cash wedges pay up to double by the last puzzle"), (False, "Off: the same every puzzle")], True),
        "level": ("Puzzles", [("mixed", "🎲 Mixed"), ("easy", "🙂 Easier"), ("hard", "🧠 Harder")], "mixed"),   # #937
        "pack": ("📦 Puzzle pack", [(k, v[0]) for k, v in PACKS.items()], "all"),
        "vote": ("🗳 Category vote", [(False, "Off"), (True, "On: vote on each puzzle's category")], False),
        "speed": ("⚡ Speed round", [(False, "Off"), (True, "On: the last puzzle fills itself in, anyone can solve")], False),
        "final": ("🏁 Final wager", [(False, "Off"), (True, "On: wager up to your winnings on one last puzzle")], False),
        "teams": ("👥 Teams", [(False, "Off"), (True, "On: partners across the table (4 or 6 players)")], False),
        "bust": ("💀 Bankrupt wedge", [(True, "On"), (False, "Off: a low-pressure wheel")], True),
        "buzz": ("🔔 Buzz wedge", [(True, "On: everyone may solve for 6 s"), (False, "Off")], True),
    }

    def letter_clock(self):
        """After a spin lands on a letter wedge: this game's own clock, else the room's turn timer (#63)."""
        r = self.room
        t = self.s.get("clock") or r.settings["timer"]
        r.deadline = time.time() + t if t else None

    def start(self, seated, rng):
        self.rng = rng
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
        self.wedges = self.build_wheel(1)
        self.stakes = list(STAKES.get(self.s["rounds"], [1])) if self.s.get("stakes") else [1]
        self.locks = {}
        self.streak = {"by": None, "n": 0}
        self.spin_log = []
        self.deciding = None
        self.call_seq = 0
        self.last_call = None
        self.pstats = {p.id: {"calls": 0, "hits": 0, "busts": 0, "locks_won": 0, "vacations": []} for p in seated}
        self.boldest_solve = None
        self.highlights = []
        self.prizes = {p.id: [] for p in seated}
        self.free_spins = {p.id: 0 for p in seated}
        self.round_prize = None
        self.vacation_deck = list(VACATIONS)
        rng.shuffle(self.vacation_deck)
        self.vacation_spot = self.vacation_deck[0]
        n = len(seated)
        self.teams = n // 2 if self.s.get("teams") and n in (4, 6) else 0
        self.final_stage = None
        self.wagers, self.final_guess, self.final_picks = {}, {}, {}
        # custom room puzzles take the place of the last queued rounds (#2161.15)
        custom = [c for c in getattr(self.room, "lucky_custom", []) if not c.get("used")]
        for k, c in enumerate(custom[: max(0, len(self.queue) - 1)]):
            self.queue[len(self.queue) - 1 - k] = ("📝 Room puzzle", c["phrase"])
            c["used"] = True
        self.new_round()

    def __setstate__(self, st):   # rooms saved before #2161
        st.setdefault("wedges", list(WEDGES))
        st.setdefault("streak", {"by": None, "n": 0})
        st.setdefault("spin_log", [])
        st.setdefault("deciding", None)
        st.setdefault("teams", 0)
        st.setdefault("final_stage", None)
        st.setdefault("wagers", {})
        st.setdefault("final_guess", {})
        st.setdefault("final_picks", {})
        st.setdefault("bought", set())
        st.setdefault("risked", set())
        st.setdefault("locked", set())
        st.setdefault("stakes", [1])   # a game saved before 📈 / 🔒 plays on without rising stakes
        st.setdefault("locks", {})
        st.setdefault("call_seq", 0)
        st.setdefault("last_call", None)
        st.setdefault("pstats", {i: {"calls": 0, "hits": 0, "busts": 0, "locks_won": 0, "vacations": []} for i in st.get("seats", [])})
        for s in st["pstats"].values():
            s.setdefault("vacations", [])
        st.setdefault("boldest_solve", None)
        st.setdefault("highlights", [])
        st.setdefault("prizes", {i: [] for i in st.get("seats", [])})
        st.setdefault("free_spins", {i: 0 for i in st.get("seats", [])})
        st.setdefault("round_prize", None)
        st.setdefault("vacation_deck", list(VACATIONS))
        st.setdefault("vacation_spot", VACATIONS[0])
        self.__dict__.update(st)

    def round_theme(self, rnd=None):
        """Authentic Wheel of Fortune round structure: Classic -> Mystery -> Prize Puzzle -> Championship."""
        r = max(1, rnd if rnd is not None else getattr(self, "round", 1))
        if r == 1:
            return {"kind": "classic", "name": "🎡 Round 1 · Classic", "top": 2500, "desc": "Top Dollar is 2,500!"}
        if r == 2:
            return {"kind": "mystery", "name": "❓ Mystery Round", "top": 3500, "desc": "Top Dollar is 3,500 — TWO Mystery wedges on the wheel!"}
        if r == 3:
            return {"kind": "prize", "name": "🏝️ Prize Puzzle", "top": 3500, "desc": "Solve to also win the featured Vacation getaway!"}
        return {"kind": "champ", "name": f"🏆 Round {r} · Championship", "top": 5000, "desc": "Top Dollar jumps to 5,000!"}

    def build_wheel(self, rnd=None):
        """Always 24 slots, adapting Top Dollar and Round 2's dual Mystery wedges like Wheel of Fortune."""
        theme = self.round_theme(rnd)
        w = []
        for slot in WEDGES:
            if slot == "bankrupt" and not self.s.get("bust", True):
                w.append(500)
            elif slot == "buzz" and not self.s.get("buzz", True):
                w.append(700)
            else:
                w.append(slot)
        w[3] = 2000 if self.s.get("stakes") else theme["top"]
        if theme["kind"] == "mystery":
            w[15] = "mystery"   # Round 2 Mystery Round: second Mystery wedge on the 24-slot wheel
        return w

    def pool(self, cats=None):
        names = PACKS.get(self.s.get("pack", "all"), PACKS["all"])[1]
        return [(cat, phrase) for cat, phrases in PUZZLES.items() for phrase in phrases
                if (names is None or cat in names) and (cats is None or cat in cats)]

    def stake(self):
        """📈 This puzzle's multiplier for the cash wedges."""
        return self.stakes[min(max(self.round, 1), len(self.stakes)) - 1]

    def worth(self, w):
        """A wedge as it counts in this puzzle: cash is multiplied, the special ones stay as they are."""
        return int(w * self.stake()) if isinstance(w, int) else w

    def team_of(self, pid):
        return self.seats.index(pid) % self.teams if self.teams and pid in self.seats else None

    def next_vacation(self):
        deck = getattr(self, "vacation_deck", None) or list(VACATIONS)
        if not deck:
            deck = list(VACATIONS)
            self.rng.shuffle(deck)
        spot = deck.pop(0)
        deck.append(spot)
        self.vacation_deck = deck
        self.vacation_spot = spot
        return spot

    def late_join(self, p):
        """Join with 0 points; turns come round in seat order."""
        self.seats.append(p.id)
        self.total[p.id] = 0
        self.bank[p.id] = 0
        self.prizes[p.id] = []
        self.free_spins[p.id] = 0
        self.pstats[p.id] = {"calls": 0, "hits": 0, "busts": 0, "locks_won": 0, "vacations": []}

    def record_call(self, p, ch, n, gain=0, kind="letter"):
        self.call_seq = getattr(self, "call_seq", 0) + 1
        self.last_call = {"seq": self.call_seq, "by": p.id, "name": p.name, "ch": ch, "n": n, "gain": gain, "kind": kind}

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
        self.prizes = {i: [] for i in self.seats}
        self.next_vacation()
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
        self.called = set()
        self.wrong = set()          # #933 wrong solves already tried this round
        self.wild_letter = None     # #927
        self.vowels_only = False    # #936
        self.bank = {i: 0 for i in self.seats}
        self.prizes = {i: [] for i in self.seats}
        self.wedges = self.build_wheel(self.round)
        self.next_vacation()
        theme = self.round_theme()
        self.round_prize = dict(self.next_vacation()) if theme["kind"] == "prize" else None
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
        extra = f" Solve to win {self.round_prize['icon']} {self.round_prize['name']} (+{self.round_prize['value']:,})!" if self.round_prize else f" {theme['desc']}"
        r.add_log(f"{theme['name']} ({self.round}/{self.s['rounds']}) — {self.category}.{extra} {first.name} spins first.", "big")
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
            if q and q.bot and not q.eliminated and i not in self.locked and random.random() < {"easy": 0.35, "normal": 0.55, "hard": 0.8}.get(q.bot, 0.5):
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

    # -- 🏁 the final wager (#2161.16)

    def start_wager(self):
        r = self.room
        pool = [q for q in self.pool() if q[1] not in getattr(r, "lucky_seen", set())] or self.pool()
        # Prefer final puzzles that still leave at least 4 hidden letters after RSTLNE
        good = [q for q in pool if sum(1 for c in q[1] if c.isalpha() and c not in FINAL_GIVEN) >= 4]
        self.final_cat, self.final_answer = self.rng.choice(good or pool)
        self.final_stage = "wager"
        self.stage = "wager"
        r.turn = None
        self.wagers, self.final_guess, self.final_picks = {}, {}, {}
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

    def final_mask(self, pid=None):
        picks = getattr(self, "final_picks", {}).get(pid, {}) if pid else {}
        shown = set(FINAL_GIVEN) | set(picks.get("c", ())) | set(picks.get("v", ()))
        return "".join(ch if not ch.isalpha() or ch in shown else "_" for ch in self.final_answer)

    def final_pick(self, p, ch):
        if self.stage != "final":
            raise GameError("No final puzzle right now.")
        if p.id in self.final_guess:
            raise GameError("You already submitted your final guess.")
        ch = str(ch or "").upper()
        if len(ch) != 1 or ch not in (CONSONANTS + VOWELS):
            raise GameError("Pick a letter A–Z.")
        if ch in FINAL_GIVEN:
            raise GameError(f"{ch} is already given (RSTLNE).")
        picks = self.final_picks.setdefault(p.id, {"c": [], "v": []})
        if ch in picks["c"] or ch in picks["v"]:
            raise GameError(f"You already picked {ch}.")
        if ch in VOWELS:
            if len(picks["v"]) >= 1:
                raise GameError("You already picked your bonus vowel.")
            picks["v"].append(ch)
        else:
            if len(picks["c"]) >= 3:
                raise GameError("You already picked 3 bonus consonants.")
            picks["c"].append(ch)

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

    def begin(self, p):
        self.stage = "spin"
        self.room.begin_turn(p.id)

    def next_player(self, risk=True, allow_freespin=True):
        """The turn passes on. Classic Wheel of Fortune: a player holding a 🎟️ Free Spin token may cash it in
        to keep their turn (even after Bankrupt, though Bankrupt still clears their round bank)."""
        r = self.room
        p = r.players.get(r.turn)
        if allow_freespin and p and not p.eliminated and getattr(self, "free_spins", {}).get(p.id, 0) > 0 and self.hidden():
            if p.bot:
                if p.bot != "easy" or random.random() < 0.7:
                    return self.use_freespin(p)
            else:
                self.stage = "use_freespin"
                r.deadline = time.time() + RISK_SECS
                r.add_log(f"🎟️ {p.name} has a Free Spin token — use it to keep your turn?", "power")
                return
        if risk and p and not p.eliminated and self.offer_risk(p):
            return
        self.stage = "spin"
        r.advance()

    def use_freespin(self, p):
        if getattr(self, "free_spins", {}).get(p.id, 0) <= 0:
            raise GameError("You don't have a Free Spin token.")
        self.free_spins[p.id] -= 1
        self.stage = "spin"
        t = self.room.settings["timer"]
        self.room.deadline = time.time() + t if t else None
        self.room.add_log(f"🎟️ {p.name} uses a Free Spin token and keeps their turn!", "power")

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
        return [ch for ch in set(self.answer) if ch.isalpha() and ch not in self.called]

    def consonants_left(self):
        """True only while at least one consonant in the puzzle is still unrevealed (Wheel of Fortune rule)."""
        return any(c in CONSONANTS for c in self.hidden())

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
        if t == "vote":
            if self.stage != "vote" or a.get("category") not in getattr(self, "vote_opts", []):
                raise GameError("No vote on that.")
            self.votes[p.id] = a.get("category")
            return self.check_vote()
        if t == "wager":
            return self.wager(p, a.get("amount"))
        if t == "final_pick":
            return self.final_pick(p, a.get("letter"))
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
        if self.stage == "use_freespin":
            if t == "use_freespin":
                return self.use_freespin(p)
            if t == "pass_freespin":
                return self.next_player(risk=True, allow_freespin=False)
            raise GameError("Use your Free Spin token or pass.")
        if self.stage == "risk":
            if t == "risk":
                return self.take_risk(p)
            if t == "pass":
                return self.next_player(risk=False, allow_freespin=False)
            raise GameError("Risk it or pass.")
        if self.stage == "wheel":
            raise GameError("The wheel is still spinning!")
        if self.stage == "solved":
            raise GameError("The next puzzle is on its way!")
        if t == "spin":
            if self.stage != "spin":
                raise GameError("Call a letter first.")
            if not self.hidden():
                raise GameError("Every letter is revealed: solve the puzzle!")
            if not self.consonants_left():   # #671: no more consonants left in the puzzle
                raise GameError("No more consonants in the puzzle: buy a vowel or solve!")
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
        secs = round(SPIN_MIN + SPIN_VARY * power, 2)
        self.spin = {"id": self.spin_seq, "wedge": idx, "turns": 2 + round(3 * power) + self.rng.randint(0, 1),
                     "secs": secs, "end": time.time() + secs, "by": p.id}
        self.stage = "wheel"
        if self.wedges[idx] != "jackpot":
            self.jackpot += 100
        r.deadline = self.spin["end"]  # on_timeout resolves the spin when the wheel stops
        r.bot_at = self.spin["end"] + 1.0

    def on_restore(self, shift):
        """#1662: the room was paused (or the server was down) for `shift` s: a spin still turning keeps its time left."""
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
        elif w in ("bankrupt", "bust"):
            lost = self.bank[p.id]
            lost_prizes = self.prizes.get(p.id, [])
            self.bank[p.id] = 0
            self.prizes[p.id] = []
            st = self.pstats.setdefault(p.id, {"calls": 0, "hits": 0, "busts": 0, "locks_won": 0, "vacations": []})
            st["busts"] += 1
            extra = f" and {', '.join(pr['icon'] + ' ' + pr['name'] for pr in lost_prizes)}" if lost_prizes else ""
            r.add_log(f"💀 BANKRUPT! {p.name} loses {lost:,}{extra} and their turn.", "power")
            self.next_player()
        elif w == "skip":
            r.add_log(f"⛔ {p.name} lands on LOSE A TURN.", "power")
            self.next_player()
        elif w == "wild":
            hidden = [c for c in self.hidden() if c in CONSONANTS] or self.hidden()
            if hidden:
                ch = self.rng.choice(hidden)
                n = self.answer.count(ch)
                self.called.add(ch)
                self.wild_letter = ch
                self.bank[p.id] += 250 * n
                self.record_call(p, ch, n, 250 * n, "wild")
                r.add_log(f"🎁 WILD! The {ch}{'s' if n > 1 else ''} light up for {p.name} (+{250 * n:,}). Spin again or solve!", "power")
                self.bots_lock()
            self.stage = "spin"
        elif w in ("freespin", "freeplay", "peek"):
            self.value, self.stage = self.worth(500), "letter"
            self.letter_clock()
            r.add_log(f"🎟️ FREE SPIN! Call a consonant right to earn a Free Spin token plus {self.value:,} per letter!", "power")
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
        elif w == "vacation":
            spot = getattr(self, "vacation_spot", None) or self.next_vacation()
            self.value, self.stage = self.worth(500), "letter"
            self.letter_clock()
            r.add_log(f"🏝️ VACATION! Call a consonant right to claim {spot['icon']} {spot['name']} (+{spot['value']:,} if you solve) plus {self.value:,} per letter!", "power")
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
        if self.stage not in ("letter", "vowel", "freeplay"):
            raise GameError("Spin first.")
        is_free = self.stage == "freeplay"
        allowed = (CONSONANTS + VOWELS) if is_free else (VOWELS if self.stage == "vowel" else CONSONANTS)
        if len(ch) != 1 or ch not in allowed:
            raise GameError("Pick any letter." if is_free else ("Pick a vowel." if self.stage == "vowel" else "Pick a consonant."))
        if ch in self.called:
            if is_free:
                raise GameError(f"{ch} was already called — pick another letter!")
            r.add_log(f"🔁 {ch} was already called — {p.name}'s turn ends.")
            return self.next_player()
        self.called.add(ch)
        n = self.answer.count(ch)
        pst = self.pstats.setdefault(p.id, {"calls": 0, "hits": 0, "busts": 0, "locks_won": 0})
        pst["calls"] += 1
        if n:
            pst["hits"] += 1
        if n and self.hidden() and not any(c in CONSONANTS for c in self.hidden()) and not getattr(self, "vowels_only", False):
            self.vowels_only = True
            r.add_log("🔤 No more consonants left in the puzzle — buy a vowel or solve!", "power")   # #936
        if not n:
            if is_free:
                self.record_call(p, ch, 0, 0, "freeplay_miss")
                r.add_log(f"🎟️ No {ch} — Free Play keeps {p.name}'s turn!", "power")
                self.stage = "spin"
                t = r.settings["timer"]
                r.deadline = time.time() + t if t else None
                return
            self.record_call(p, ch, 0, 0, "miss")
            r.add_log(f"❌ No {ch}. {p.name}'s turn ends.")
            return self.next_player()
        self.bots_lock()
        if is_free and ch in VOWELS:
            self.record_call(p, ch, n, 0, "freeplay")
            r.add_log(f"🎟️ FREE PLAY! {n} × {ch} (free vowel) for {p.name}.", "question")
            self.stage = "spin"
            t = r.settings["timer"]
            r.deadline = time.time() + t if t else None
            return
        gain = self.value * n
        if self.wedge == "mystery":
            self.record_call(p, ch, n, 0, "mystery")
            r.add_log(f"✅ {n} × {ch} — {p.name}: take {MYSTERY_SAFE:,}, or flip for +{MYSTERY_WIN:,} / −{MYSTERY_LOSE:,}?", "question")
            if self.spin_log and self.spin_log[-1]["by"] == p.id:
                self.spin_log[-1].update(letter=ch, n=n)
            self.stage = "mystery"
            return self.letter_clock()
        if self.wedge == "bought":
            self.record_call(p, ch, n, 0, "vowel")
            r.add_log(f"✅ {n} × {ch} for {p.name}.", "question")
            self.stage = "spin"
            t = r.settings["timer"]
            r.deadline = time.time() + t if t else None
            return
        extra = ""
        if self.wedge in ("freespin", "freeplay"):
            self.free_spins[p.id] = getattr(self, "free_spins", {}).get(p.id, 0) + 1
            extra = " and earned a 🎟️ Free Spin token!"
        if self.wedge == "vacation":
            spot = dict(getattr(self, "vacation_spot", None) or VACATIONS[0])
            self.prizes.setdefault(p.id, []).append(spot)
            extra = f" and claimed {spot['icon']} {spot['name']} (+{spot['value']:,} if solved)!"
            self.next_vacation()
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
        self.record_call(p, ch, n, gain, self.wedge if isinstance(self.wedge, str) else "letter")
        if self.wedge == "vacation":
            self.last_call["prize"] = self.prizes[p.id][-1]
        if self.spin_log and self.spin_log[-1]["by"] == p.id:
            self.spin_log[-1].update(gain=gain, letter=ch, n=n)
        r.add_log(f"✅ {n} × {ch} — {p.name} earns {gain:,}{extra}", "question")
        self.stage = "spin"
        t = r.settings["timer"]
        r.deadline = time.time() + t if t else None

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
                and self.room.phase == "playing" and self.stage in ("spin", "wheel", "letter", "vowel", "freeplay", "mystery", "risk", "use_freespin") and not self.wrote_it(p))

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
            self.pstats.setdefault(i, {"calls": 0, "hits": 0, "busts": 0, "locks_won": 0})["locks_won"] += 1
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
            if g:
                getattr(self, "wrong", set()).add(g)
            r.add_log(f"🙅 {p.name} guessed “{str(guess)[:60]}” — not quite.", "power")
            if open_stage:
                self.locked.add(p.id)
                return
            return self.next_player()
        if self.stage == "speed":
            won = self.speed_value()
            self.bank[p.id] = 0
        else:
            won = max(self.bank[p.id], SOLVE_MIN)
        letters = [ch for ch in self.answer if ch.isalpha()]
        hidden = sum(1 for ch in letters if ch not in self.called)
        pct_hidden = round(100 * hidden / len(letters)) if letters else 0
        if letters and (not self.boldest_solve or pct_hidden > self.boldest_solve["pct"]):
            self.boldest_solve = {"name": p.name, "pct": pct_hidden, "answer": self.answer}
        mind = letters and hidden * 2 >= len(letters)
        if mind:  # 🔮 half the phrase or more was still blank
            won += MIND_READER
            self.award(p, "mind_reader")
        bank = self.bank[p.id]
        parts = ([["⚡ Speed prize", won]] if self.stage == "speed" else
                 [["Round bank", bank]] + ([["Solve minimum top-up", SOLVE_MIN - bank]] if bank < SOLVE_MIN else []))
        parts += [["🔮 Mind reader", MIND_READER]] if mind else []
        won_prizes = list(getattr(self, "prizes", {}).get(p.id, []))
        rp = getattr(self, "round_prize", None)
        if rp:
            won_prizes.append({"icon": rp["icon"], "name": f"Prize Puzzle: {rp['name']}", "value": rp["value"], "note": rp.get("note", "")})
        for pr in won_prizes:
            won += pr["value"]
            parts.append([f"{pr['icon']} {pr['name']}", pr["value"]])
        if won_prizes:
            pst = self.pstats.setdefault(p.id, {"calls": 0, "hits": 0, "busts": 0, "locks_won": 0, "vacations": []})
            pst.setdefault("vacations", []).extend(won_prizes)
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
        if self.round >= self.s["rounds"]:
            if self.s.get("final") and self.final_stage is None:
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
        return [e for e in getattr(self.room, "lucky_archive", []) if e.get("answer") not in ahead]

    def build_highlights(self, live):
        out = []
        pstats = getattr(self, "pstats", {})
        by_id = {q.id: q.name for q in live}
        # 🎯 Sharpshooter: best letter accuracy (min 2 calls)
        shooters = [(pid, s["hits"] / s["calls"], s["hits"], s["calls"]) for pid, s in pstats.items() if pid in by_id and s.get("calls", 0) >= 2]
        if shooters:
            pid, acc, h, c = max(shooters, key=lambda x: (x[1], x[2]))
            out.append({"icon": "🎯", "title": "Sharpshooter", "who": by_id[pid], "detail": f"{h}/{c} letters ({round(acc * 100)}%)"})
        # 🍀 Biggest spin across all players
        spins = [x for x in self.spin_log if x.get("gain", 0) > 0 and x["by"] in by_id]
        if spins:
            b = max(spins, key=lambda x: x["gain"])
            det = f"+{b['gain']:,} on {b.get('label', '')}" + (f" ({b['n']}×{b['letter']})" if b.get("letter") else "")
            out.append({"icon": "🍀", "title": "Biggest Spin", "who": by_id[b["by"]], "detail": det})
        # 🔮 Boldest solve
        bs = getattr(self, "boldest_solve", None)
        if bs and bs["pct"] >= 35:
            out.append({"icon": "🔮", "title": "Boldest Solve", "who": bs["name"], "detail": f"{bs['pct']}% hidden"})
        # 🔒 Master predictor
        lockers = [(pid, s["locks_won"]) for pid, s in pstats.items() if pid in by_id and s.get("locks_won", 0) > 0]
        if lockers:
            pid, n = max(lockers, key=lambda x: x[1])
            out.append({"icon": "🔒", "title": "Master Predictor", "who": by_id[pid], "detail": f"{n} locked-in bonus{'es' if n > 1 else ''}"})
        # ✈️ Jet Setter: won vacation prizes
        travelers = [(pid, sum(pr["value"] for pr in s.get("vacations", [])), s.get("vacations", [])) for pid, s in pstats.items() if pid in by_id and s.get("vacations")]
        if travelers:
            pid, val, vs = max(travelers, key=lambda x: x[1])
            names = ", ".join(f"{pr['icon']} {pr['name']}" for pr in vs[:2])
            out.append({"icon": "✈️", "title": "Jet Setter", "who": by_id[pid], "detail": f"{names} (+{val:,})"})
        # 💀 Most unlucky
        busters = [(pid, s["busts"]) for pid, s in pstats.items() if pid in by_id and s.get("busts", 0) > 0]
        if busters:
            pid, n = max(busters, key=lambda x: x[1])
            out.append({"icon": "💀", "title": "Bankrupt Magnet", "who": by_id[pid], "detail": f"{n} bankrupt{'s' if n > 1 else ''}"})
        return out

    def finish(self):
        r = self.room
        live = [r.players[i] for i in self.seats if i in r.players]
        if live:
            top_p = max(live, key=lambda q: self.total[q.id])
            best = [x for x in self.spin_log if x["by"] == top_p.id and x.get("gain", 0) > 0]
            if best:
                b = max(best, key=lambda x: x["gain"])
                self.deciding = dict(b, name=top_p.name)
            self.highlights = self.build_highlights(live)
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
                if q and q.bot and not q.eliminated and i not in self.locked and random.random() < 0.5:
                    g = self.try_solve(q)
                    if g:
                        return self.solve(q, g)
            self.stage = "spin"
            r.add_log("🔔 Nobody buzzed in: back to the wheel.", "info")
            t = r.settings["timer"]
            r.deadline = time.time() + t if t else None
            return
        if self.stage == "use_freespin":
            return self.next_player(risk=True, allow_freespin=False)
        if self.stage == "risk":
            return self.next_player(risk=False, allow_freespin=False)
        if self.stage == "mystery":
            return self.mystery(self.room.players[self.room.turn], False)
        if self.stage == "solved":
            if getattr(self, "final_stage", None) == "next":
                return self.start_wager()
            return self.new_round()
        r = self.room
        p = r.players.get(r.turn)
        if p and self.stage == "vowel" and self.wedge == "bought":
            self.bank[p.id] += VOWEL_COST            # #929: a bought vowel that was never called is refunded
            r.add_log(f"⏰ {p.name} ran out of time: the {VOWEL_COST} for the vowel goes back to their round bank.", "power")
        else:
            r.add_log(f"⏰ {p.name if p else 'The player'} ran out of time.", "power")
        self.next_player(risk=False, allow_freespin=False)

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
        now = time.time()
        spin = None
        if self.spin:
            spin = {k: self.spin[k] for k in ("id", "wedge", "turns", "by")}
            spin["left"] = max(0.0, self.spin["end"] - now)
            spin["secs"] = self.spin.get("secs", SPIN_SECS)
        over = self.room.phase == "over"
        wedges = getattr(self, "wedges", WEDGES)
        return {"lucky": {
            "wedges": [{"value": w, "label": WEDGE_LABEL.get(w, str(w))} for w in map(self.worth, wedges)],
            "stake": self.stake(), "stakes": self.stakes if len(self.stakes) > 1 else None,
            # 🔒 who has locked in; the guess itself only ever goes to its owner
            "locks": {"in": sorted(self.locks), "mine": self.locks.get(p.id), "can": self.can_lock(p), "bonus": self.lock_bonus() if self.can_lock(p) else 0},
            "vote": {"opts": self.vote_opts, "votes": dict(self.votes)} if self.stage == "vote" else None,
            "speed": {"value": self.speed_value(), "drop": SPEED_DROP, "min": SPEED_MIN, "locked": sorted(self.locked)} if self.stage == "speed" else None,
            "buzzLocked": sorted(getattr(self, "locked", set())) if self.stage == "buzz" else [],
            "risk": RISK if self.stage == "risk" else None,
            "final": ({"stage": self.stage, "category": self.final_cat, "mask": self.final_mask(p.id) if self.stage == "final" else None,
                       "picks": getattr(self, "final_picks", {}).get(p.id, {"c": [], "v": []}) if self.stage == "final" else None,
                       "wagered": sorted(self.wagers), "guessed": sorted(self.final_guess), "mine": self.wagers.get(p.id)}
                      if self.stage in ("wager", "final") else None),
            "teams": ({i: self.team_of(i) for i in self.seats} if getattr(self, "teams", 0) else None),
            "streak": getattr(self, "streak", None),
            "fact": (self.last_answer or {}).get("fact") if self.stage == "solved" or over else None,
            "deciding": self.deciding if over else None,
            "highlights": getattr(self, "highlights", []) if over else [],
            "lastCall": getattr(self, "last_call", None),
            "daily": self.daily_view(p),
            "custom": sum(1 for c in getattr(self.room, "lucky_custom", []) if not c.get("used")),
            "author": self.wrote_it(p),
            "mystery": [MYSTERY_WIN, MYSTERY_LOSE, MYSTERY_SAFE], "pure": PURE_BONUS if self.s.get("buy") else None,
            "board": self.answer if over else self.masked(), "category": self.category,
            "called": sorted(self.called), "stage": self.stage, "value": self.value, "wedge": self.wedge,
            "spin": spin, "round": self.round, "rounds": self.s["rounds"], "jackpot": self.jackpot,
            "bank": self.bank, "total": self.total, "seats": self.seats, "last": self.last_answer,
            "prizes": getattr(self, "prizes", {}), "vacationSpot": getattr(self, "vacation_spot", VACATIONS[0]),
            "freeSpins": getattr(self, "free_spins", {}), "roundTheme": self.round_theme(), "roundPrize": getattr(self, "round_prize", None),
            "standings": self.standings() if self.stage == "solved" else None,
            "buy": VOWEL_COST if self.s.get("buy") else None, "clock": self.s.get("clock") or self.room.settings["timer"] or None,
            "archive": self.archive(), "gameNo": getattr(self.room, "game_no", 0),
            "consLeft": self.consonants_left(),
            "allShown": not self.hidden(),
            "wild": getattr(self, "wild_letter", None) if self.wedge == "wild" else None,           # #927
            "vowelsOnly": bool(self.hidden()) and not any(c in CONSONANTS for c in self.hidden()),   # #936
            "jackpotBase": 1000, "jackpotStep": 100,                                                   # #932
            "level": difficulty(self.answer),
        }}

    # -- bots

    def bot_ready(self):
        return self.stage not in ("wheel", "solved", "vote", "speed", "wager", "final", "buzz") and super().bot_ready()

    def bot_turn(self, p):
        if self.stage == "letter":
            self.call_letter(p, self.pick_consonant(p))
        elif self.stage == "freeplay":
            if self.consonants_left():
                self.call_letter(p, self.pick_consonant(p))
            else:
                left = [v for v in "EAOIU" if v not in self.called]
                self.call_letter(p, left[0] if left else "E")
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
            if not self.hidden() or not self.consonants_left():   # #671: no spinning with nothing to call: solve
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
        known = [ph for ph in PUZZLES.get(self.category, ()) if self.fits(ph)]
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
