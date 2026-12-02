"""Grid Hunt scores and reviews the submitted path (#585)."""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
import server
from games.base import GameError

room = server.Room("TEST")
a, b = room.add_player("A"), room.add_player("B")
a.unlocked_games = ["gridhunt"]
room.switch_game("gridhunt")
room.start()
g = room.game
g.n, g.min_len = 4, 3
g.tiles = list("CATXCATXXXXXXXXX")
g.star = 0
g.all = {"CAT": True}
for path in ([4, 5, 0], [0, 0, 2], [4, 5, True], [4, 5, 100]):
    try:
        g.act(a, {"type": "word", "word": "CAT", "path": path})
        raise AssertionError(f"Invalid path accepted: {path}")
    except GameError:
        pass
g.act(a, {"type": "word", "word": "CAT", "path": [4, 5, 6]})
assert g.worth(a, "CAT") == 1
g.hunt_map(a)
assert [i for i, v in enumerate(a.g.review["heat"]) if v] == [4, 5, 6]
g.act(b, {"type": "word", "word": "CAT"})
assert g.worth(b, "CAT") == 2 and 0 in b.g.word_paths["CAT"]
print("Grid Hunt traced-path checks passed")
