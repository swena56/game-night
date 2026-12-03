"""Views of a real Switchyard room for tests/switchyard_dom.js: prints them as JSON."""
import json
import sys
from pathlib import Path
from unittest.mock import patch

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
import server  # noqa: E402

clock = patch("time.time", return_value=1_000_000)
now = clock.start()
room = server.Room("DOMY")
me = room.add_player("Dispatcher")
mate = room.add_player("Engineer")
room.switch_game("switchyard")
room.settings["rules"] = "party"
room.start()
g = room.game
g.mirror = 0


def act(t, p=me, **k):
    room.no_bump = False
    room.act(p, {"type": t, "gameNo": room.game_no, **k})


act("place_tile", p=mate, x=4, y=3, kind="track", dir="S")
out = {"build": room.view(me)}
act("test_run")
out["test"] = room.view(me)
act("dispatch")
for _ in range(3):
    now.return_value = g.next_beat
    g.frame(now.return_value)
out["running"] = room.view(me)
while not g.events:
    now.return_value = g.next_beat
    g.frame(now.return_value)
out["events"] = room.view(me)
keep = ("gameNo", "phase", "paused", "me", "switchyard")
print(json.dumps({k: {f: v.get(f) for f in keep} for k, v in out.items()}))
