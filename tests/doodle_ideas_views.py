"""Views for tests/doodle_ideas_dom.js (Doodle Dash ideas #838–#857)."""
import json
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
import server  # noqa: E402

out = {}
room = server.Room("DDV")
ps = [room.add_player(n) for n in ("Me", "Bo", "Cy", "Di")]
room.switch_game("doodle")
room.settings.update({"progression": "board", "mode": "chime", "team_race": True, "color_bonus": True, "lucky_spaces": True,
                      "safe_spaces": True, "mystery_spaces": True, "attempts": 1})
room.start()
g = room.game
clock = [g.t0 + 2]
g.now = lambda: clock[0]
me = ps[0]
st = lambda p: {"phase": "playing", "paused": False, "me": {"id": p.id, "spectator": False}, "log": [], "winner": None, **g.view(p)}
out["players"] = [{"id": p.id, "name": p.name, "color": p.color} for p in ps]
out["me"] = me.id
out["draw"] = st(me)
g.act(me, {"type": "chime"})
out["chimed"] = st(me)
clock[0] += 0.3
g.act(me, {"type": "unchime"})
out["cool"] = st(me)
# a teammate solves; I see "team moved"
mate = next(q for q in ps if q is not me and q.g.board_team == me.g.board_team)
clock[0] += 3.5
g.act(mate, {"type": "chime"})
g.act(mate, {"type": "guess", "text": g.pic[0]})
out["reveal"] = st(me)
# everyone-scores mode: a teammate solves (my team has moved), I miss my only try (the feed)
room2 = server.Room("DDW")
qs = [room2.add_player(n) for n in ("Me", "Bo", "Cy", "Di")]
room2.switch_game("doodle")
room2.settings.update({"progression": "board", "mode": "all", "team_race": True, "attempts": 1})
room2.start()
g2 = room2.game
c2 = [g2.t0 + 2]
g2.now = lambda: c2[0]
m2 = qs[0]
mate2 = next(q for q in qs if q is not m2 and q.g.board_team == m2.g.board_team)
g2.act(mate2, {"type": "guess", "text": g2.pic[0]})
out["team"] = {"phase": "playing", "paused": False, "me": {"id": m2.id, "spectator": False}, "log": [], "winner": None, **g2.view(m2)}
rival = next(q for q in qs if q.g.board_team != m2.g.board_team)
g2.act(rival, {"type": "guess", "text": "zebra crossing"})
g2.act(m2, {"type": "guess", "text": "teapot lid"})
out["feed"] = {"phase": "playing", "paused": False, "me": {"id": m2.id, "spectator": False}, "log": [], "winner": None, **g2.view(m2)}
out["players2"] = [{"id": p.id, "name": p.name, "color": p.color} for p in qs]
print(json.dumps(out))
