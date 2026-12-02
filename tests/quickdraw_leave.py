#!/usr/bin/env python3
"""#594: a player who leaves Quick Draw mid-game drops out of its roster, and the round still resolves."""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
import server

for gone_at in ("wait", "go"):
    r = server.Room("TEST")
    a, b, c = (r.add_player(n) for n in ("A", "B", "C"))
    r.settings = server.default_settings("quickdraw")
    r.settings["lives"] = 1
    r.settings["fakeouts"] = "off"
    r.start()
    g = r.game
    if gone_at == "go":
        g.on_timeout()  # DRAW!
        g.go_at -= 1  # a second ago, so the browser times count
        r.act(a, {"type": "draw", "ms": 250})
    r.leave(b)
    assert b.id not in g.order and b.id not in g.alive() and b.id not in g.lives
    if gone_at == "wait":
        g.on_timeout()
        g.go_at -= 1
        r.act(a, {"type": "draw", "ms": 250})
    r.act(c, {"type": "draw", "ms": 400})  # both remaining players drew: the round resolves without B
    if r.phase == "playing" and g.stage == "go":
        g.on_timeout()
    assert c.id in g.losers and b.id not in g.losers, g.losers
    g.on_timeout()  # reveal → the match ends with A the last sheriff
    assert r.phase == "over", r.phase
    r.view(a)
print("quickdraw leave OK")
