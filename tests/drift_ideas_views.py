"""Views for tests/drift_ideas_dom.js: a Sky Drift room before and after a turn with a pennant shared by two."""
import json
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
import server  # noqa: E402

r = server.Room("SKV")
a, b = r.add_player("Ann"), r.add_player("Bo")
r.switch_game("drift")
r.settings.update({"timer": 30})
r.start()
g = r.game
g.ready_at = 0
st = lambda p: {"phase": "playing", "paused": False, "timeLeft": 4.0, "me": {"id": p.id}, "players": [{"id": q.id, "name": q.name} for q in (a, b)], **g.view(p)}
g.winds = [(0, 1), (0, 1), (0, 2), (0, 3)]
g.pos[a.id] = [2, 4, 0]
g.pos[b.id] = [2, 4, 0]          # same cell + layer: drafting
g.pennants = [[4, 4]]
g.storm = {"x": 10, "y": 4, "d": 2}
out = {"before": st(a), "players": [{"id": q.id, "name": q.name, "color": q.color} for q in (a, b)]}
g.act(a, {"type": "fly", "choice": "hold", "burn": True})
g.act(b, {"type": "fly", "choice": "hold", "burn": False})
out["after"] = st(a)
print(json.dumps(out))
