"""The guard preview uses the same shortest path as the committed patrol (#562)."""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
import server

room = server.Room("TEST")
a, b = room.add_player("A"), room.add_player("B")
a.unlocked_games = ["nightwatch"]
room.switch_game("nightwatch")
room.start()
g = room.game
guard = room.players[g.guards[0]]
room.turn = guard.id
view = g.view(guard)["nightwatch"]
assert view["routes"] and not g.view(room.players[g.thief])["nightwatch"]["routes"]
destination, path = next((key, path) for key, path in view["routes"].items() if len(path) > 1)
g.patrol(guard, list(map(int, destination.split(","))), "n")
assert g.trails[guard.id] == path

# #642: thief route is hidden from guards mid-heist and revealed when over
thief = room.players[g.thief]
assert g.view(guard)["nightwatch"]["thiefRoute"] is None
assert len(g.view(thief)["nightwatch"]["thiefRoute"]) == 1
room.turn = thief.id
t_tree = g.bfs(g.tpos, 3, blocked=g.guard_cells())
run_cell = next(c for c, (d, _) in t_tree.items() if d == 3)
g.sneak(thief, list(run_cell))
assert len(g.thief_route) == 2 and g.thief_route[-1]["loud"] is True and g.thief_route[-1]["round"] == 1
assert g.view(guard)["nightwatch"]["thiefRoute"] is None

# #643: smoke step lets thief run 3 silently once per heist
noise_before = len(g.noise)
assert g.view(thief)["nightwatch"]["smoke"] is True
room.turn = thief.id
t_tree2 = g.bfs(g.tpos, 3, blocked=g.guard_cells())
run_cell2 = next(c for c, (d, _) in t_tree2.items() if d == 3)
g.sneak(thief, list(run_cell2), smoke=True)
assert len(g.noise) == noise_before and g.smoke is False and g.thief_route[-1]["loud"] is False
assert g.view(thief)["nightwatch"]["smoke"] is False
try:
    room.turn = thief.id
    g.sneak(thief, g.tpos, smoke=True)
    assert False, "second smoke should fail"
except server.GameError:
    pass

# #644: guard can drop a street pin visible to guards (not thief) until their next turn
g.act(guard, {"type": "pin", "to": [0, 4]})
assert g.view(guard)["nightwatch"]["pins"].get(guard.id) == [0, 4]
assert g.view(thief)["nightwatch"]["pins"] == {}
g.step = 0
g.next_turn()  # advances to guard's turn and clears guard's pin
assert guard.id not in g.pins

g.done = "dawn"
assert len(g.view(guard)["nightwatch"]["thiefRoute"]) == 3
print("Night Watch patrol-preview checks passed")
