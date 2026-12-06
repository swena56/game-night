"""#285 Paint Blast death match: paint doesn't score, each catch is a point, your own blast takes one back."""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
import server
from games import paintblast as pb

room = server.Room("TEST")
host = room.add_player("Ann")
room.add_player("Bo")
room.switch_game("paintblast")
room.change_settings(host, {"mode": "frags", "gold": True})
room.start()
g = room.game
g.frame(g.next_at)
assert g.death_match and g.gold == [], "no gold tiles in a death match"
g.shield = [0, 0]
g.paint[:] = bytes([1]) * len(g.paint)
assert g.round_points(0) == 0, "paint is worth nothing"
with room.cond:
    g.caught(1, 0)
assert g.tags[0] == 1 and g.round_points(0) == 1
with room.cond:
    g.caught(0, 0)
assert g.tags[0] == 0, "own blast takes one back"
with room.cond:
    g.caught(0, 0)
assert g.tags[0] == 0, "never below zero"
v = g.view(room.players[g.seats[0]])["paintblast"]
assert v["deathMatch"] and not v["lastStanding"]
assert g.meta(room.players[g.seats[0]]).startswith("💥")
# a whole match with bots plays through
for k in range(int(g.s["rounds"]) * 3 + 2):
    with room.cond:
        g.frame(max(x for x in (g.ends_at, g.next_at, g.last_frame) if x is not None) + 0.01)
    if room.phase == "over":
        break
assert room.phase == "over", room.phase
print("all ok")
