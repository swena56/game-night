"""Legitimate decoys are not mistaken for the truth (#607)."""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from games.fib_facts import FACTS
from games.fibfinder import truth_key
from games.base import GameError
import server

for prompt, answer, aliases, decoys in FACTS:
    truth = {truth_key(x) for x in [answer, *aliases]}
    assert all(truth_key(d) not in truth for d in decoys), (prompt, answer, decoys)
    assert truth_key(answer.upper() + "!") == truth_key(answer)

assert truth_key("matches") != truth_key("watches")
assert truth_key("10 minutes") != truth_key("1.5 minutes")
assert truth_key("15 minutes") != truth_key("1.5 minutes")
room = server.Room("TEST")
player = room.add_player("A")
room.add_player("B")
player.unlocked_games = ["fibfinder"]
room.switch_game("fibfinder")
room.start()
g = room.game
g.fact = ("Pocket?", "a watch", ["watches"], ["matches"])
g.act(player, {"type": "fib", "text": "matches"})
assert g.fibs[player.id] == "matches"
try:
    g.act(player, {"type": "fib", "text": "WATCHES!"})
    raise AssertionError("A truth alias was accepted as a fib")
except GameError:
    pass
print(f"All {len(FACTS)} facts' decoys pass truth matching")
