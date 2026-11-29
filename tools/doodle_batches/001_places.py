# Doodle Dash batch 001: places and vehicles (the blue board color had the fewest pictures).
# Each entry: (answer, category, aliases, [strokes]) on a 100×100 canvas, vague outline first, giveaway last.
# Added with: python3 tools/doodle_gen.py add tools/doodle_batches/001_places.py
WAVES = "M2 86 Q14 80 26 86 Q38 92 50 86 Q62 80 74 86 Q86 92 98 86"

NEW = [
    ("blimp", "Vehicle", ["airship", "zeppelin"], [
        ellipse(50, 40, 36, 16), poly((16, 34), (6, 24), (8, 40), (6, 56), (16, 46)),
        "M20 40 Q50 34 84 40", rect(42, 58, 18, 8), poly((46, 56), (46, 58))]),
    ("cable car", "Vehicle", ["gondola", "aerial tram"], [
        poly((2, 14), (98, 30)), poly((30, 44), (70, 44), (70, 80), (30, 80), close=True), poly((50, 22), (50, 44)),
        circle(50, 22, 3), rect(35, 50, 12, 12), rect(53, 50, 12, 12)]),
    ("circus tent", "Place", ["big top", "circus"], [
        poly((10, 86), (14, 48), (50, 18), (86, 48), (90, 86), close=True),
        "M14 48 Q23 58 32 48 Q41 58 50 48 Q59 58 68 48 Q77 58 86 48", poly((50, 18), (32, 86)), poly((50, 18), (68, 86)),
        "M42 86 L42 72 Q50 62 58 72 L58 86", poly((50, 18), (50, 6), (62, 9), (50, 12))]),
    ("clock tower", "Place", ["big ben"], [
        poly((36, 94), (36, 30), (64, 30), (64, 94)), poly((32, 30), (50, 6), (68, 30), close=True), circle(50, 44, 9),
        poly((50, 38), (50, 44), (55, 47)), rect(45, 60, 10, 12), "M44 94 L44 82 Q50 76 56 82 L56 94"]),
    ("stonehenge", "Place", ["standing stones", "stone circle"], [
        poly((4, 88), (96, 88)), rect(30, 48, 12, 40), rect(58, 48, 12, 40), rect(26, 38, 48, 10),
        rect(8, 58, 10, 30), rect(82, 58, 10, 30), poly((60, 88), (66, 80), (92, 80), (96, 88))]),
    ("cruise ship", "Vehicle", ["ocean liner", "liner"], [
        poly((6, 56), (94, 56), (84, 78), (14, 78), close=True), rect(18, 44, 64, 12), rect(28, 34, 44, 10),
        poly((56, 34), (58, 20), (68, 20), (66, 34)), poly((24, 50), (76, 50)), WAVES]),
    ("dump truck", "Vehicle", ["tipper truck", "tipper"], [
        poly((6, 28), (58, 28), (54, 62), (10, 62), close=True), poly((60, 40), (80, 40), (92, 52), (92, 66), (60, 66), close=True),
        poly((6, 66), (92, 66)), circle(22, 72, 8), circle(46, 72, 8), circle(80, 72, 8),
        poly((66, 44), (78, 44), (86, 54), (66, 54), close=True), "M12 28 Q22 16 32 24 Q42 12 54 28"]),
    ("excavator", "Vehicle", ["digger"], [
        "M10 76 L70 76 Q78 76 78 84 Q78 92 70 92 L10 92 Q2 92 2 84 Q2 76 10 76 Z", rect(12, 54, 48, 22),
        poly((38, 54), (40, 34), (58, 34), (60, 54)), poly((58, 58), (78, 22), (94, 38)), "M94 38 L98 56 Q90 64 82 54 Z",
        circle(14, 84, 5), circle(66, 84, 5)]),
    ("forklift", "Vehicle", ["fork lift"], [
        poly((22, 48), (60, 48), (60, 74), (22, 74), close=True), poly((26, 48), (28, 20), (56, 20), (58, 48)),
        poly((66, 12), (66, 80)), poly((66, 80), (94, 80)), circle(32, 78, 8), circle(54, 78, 8), rect(70, 56, 22, 20)]),
    ("gazebo", "Place", ["bandstand"], [
        poly((14, 40), (50, 12), (86, 40), close=True), rect(12, 80, 76, 8), poly((20, 40), (20, 80)),
        poly((50, 40), (50, 80)), poly((80, 40), (80, 80)), poly((20, 66), (80, 66)), poly((50, 12), (50, 4))]),
    ("jeep", "Vehicle", ["off roader", "safari car"], [
        poly((6, 50), (94, 50), (94, 70), (6, 70), close=True), circle(26, 72, 10), circle(74, 72, 10),
        poly((50, 50), (58, 30)), poly((20, 50), (22, 32), (42, 32), (44, 50)), circle(89, 56, 3)]),
    ("bulldozer", "Vehicle", ["dozer"], [
        "M18 72 L66 72 Q74 72 74 80 Q74 88 66 88 L18 88 Q10 88 10 80 Q10 72 18 72 Z", rect(18, 48, 48, 24),
        rect(24, 26, 24, 22), "M80 44 Q92 62 82 90 L92 90 Q99 66 90 44 Z", poly((66, 64), (82, 64)), poly((58, 48), (58, 34))]),
    ("observatory", "Place", ["telescope dome"], [
        poly((18, 92), (18, 56), (82, 56), (82, 92)), arc(50, 56, 32, 180, 360), poly((50, 38), (72, 14), (77, 19), (55, 43), close=True),
        rect(44, 72, 12, 20), poly((14, 10), (16, 16), (22, 18), (16, 20), (14, 26), (12, 20), (6, 18), (12, 16), close=True)]),
    ("pirate ship", "Vehicle", ["galleon"], [
        "M8 60 L92 60 L82 80 L18 80 Z", poly((50, 60), (50, 8)), "M28 14 L72 14 Q80 30 72 46 L28 46 Q36 30 28 14 Z",
        circle(50, 27, 6), poly((40, 22), (60, 40)), poly((60, 22), (40, 40)), poly((50, 8), (64, 6), (64, 13), (50, 14)), WAVES]),
    ("race car", "Vehicle", ["racing car", "formula one"], [
        poly((6, 62), (20, 52), (56, 50), (70, 42), (76, 42), (80, 52), (94, 56), (94, 66), (6, 66), close=True),
        circle(24, 68, 9), circle(78, 68, 9), poly((10, 54), (10, 38), (4, 38), (22, 38)), circle(62, 46, 5), circle(42, 58, 4)]),
    ("raft", "Vehicle", ["log raft"], [
        rect(10, 54, 80, 8), rect(10, 62, 80, 8), rect(10, 70, 80, 8), poly((22, 52), (22, 80)), poly((78, 52), (78, 80)),
        poly((50, 54), (50, 14)), poly((50, 16), (76, 30), (50, 42)), WAVES]),
    ("speedboat", "Vehicle", ["motorboat", "powerboat"], [
        poly((6, 54), (70, 54), (94, 46), (84, 66), (14, 66), close=True), poly((52, 54), (60, 42), (66, 42), (64, 54)),
        rect(2, 48, 6, 22), "M14 74 Q32 82 52 74", "M84 68 Q92 72 98 64"]),
    ("tram", "Vehicle", ["streetcar", "trolley"], [
        "M14 26 L86 26 Q94 26 94 34 L94 72 L6 72 L6 34 Q6 26 14 26 Z", poly((2, 8), (98, 8)), poly((40, 26), (50, 8), (60, 26)),
        rect(14, 34, 16, 16), rect(36, 34, 16, 16), rect(58, 34, 16, 16), circle(24, 76, 5), circle(76, 76, 5), poly((2, 82), (98, 82))]),
    ("treehouse", "Place", ["tree house"], [
        "M14 40 Q6 20 26 16 Q34 2 52 8 Q70 0 78 16 Q96 18 88 38 Q90 52 70 50 L30 50 Q10 52 14 40 Z",
        poly((40, 96), (46, 62), (54, 62), (60, 96)), poly((22, 62), (78, 62)), rect(34, 40, 32, 22),
        poly((30, 40), (50, 28), (70, 40)), rect(46, 50, 8, 12)]),
    ("tricycle", "Vehicle", ["trike"], [
        circle(70, 68, 16), circle(26, 76, 8), circle(14, 78, 8), poly((26, 76), (56, 52), (70, 68)),
        poly((70, 68), (64, 32)), poly((56, 32), (72, 28)), poly((40, 50), (54, 50))]),
    ("tugboat", "Vehicle", ["tug"], [
        "M6 56 L94 56 Q90 76 70 78 L20 78 Q8 74 6 56 Z", rect(30, 38, 34, 18), rect(36, 26, 20, 12), rect(68, 30, 10, 26),
        circle(20, 66, 4), "M73 26 Q68 18 76 14 Q84 10 80 4", WAVES]),
    ("tunnel", "Place", ["railway tunnel"], [
        "M2 70 Q20 20 50 18 Q80 20 98 70", "M24 92 L24 66 Q24 38 50 38 Q76 38 76 66 L76 92",
        "M30 92 L30 66 Q30 44 50 44 Q70 44 70 66 L70 92", poly((2, 92), (98, 92)), poly((40, 92), (46, 70)), poly((60, 92), (54, 70))]),
    ("water tower", "Place", ["water tank"], [
        "M24 24 Q24 14 50 14 Q76 14 76 24 L76 50 Q76 56 50 56 Q24 56 24 50 Z", poly((22, 22), (50, 4), (78, 22)),
        poly((30, 55), (20, 96)), poly((70, 55), (80, 96)), poly((44, 56), (42, 96)), poly((56, 56), (58, 96)),
        poly((26, 76), (74, 76))]),
    ("swimming pool", "Place", ["pool"], [
        "M14 40 L86 40 L94 84 L6 84 Z", "M18 54 Q26 50 34 54 Q42 58 50 54 Q58 50 66 54 Q74 58 82 54",
        "M14 70 Q24 66 34 70 Q44 74 54 70 Q64 66 74 70 Q84 74 90 70", "M68 50 L68 26 Q68 18 76 18",
        "M80 50 L80 26 Q80 18 88 18", poly((68, 32), (80, 32)), poly((68, 42), (80, 42))]),
    ("suitcase", "Travel", ["luggage"], [
        "M12 34 Q12 28 18 28 L82 28 Q88 28 88 34 L88 82 Q88 88 82 88 L18 88 Q12 88 12 82 Z",
        "M38 28 L38 18 Q38 14 42 14 L58 14 Q62 14 62 18 L62 28", poly((30, 28), (30, 88)), poly((70, 28), (70, 88)),
        circle(22, 92, 3), circle(78, 92, 3), rect(42, 50, 16, 12)]),
]
