"""Views for tests/domino_dom.js: a real Domino Run table part-built by bots, placements with the server's own
score change for my seat (to check the browser's copy of the topple), and topple / between views."""
import json
import os
import random
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, ROOT)
import server  # noqa: E402

random.seed(7)
out = {"cases": []}
for seed in range(4):
    r = server.Room(f"DV{seed}")
    me = r.add_player("Me")
    for k in range(2 + seed % 3):
        b = r.add_player(f"Bot{k}"); b.bot = "normal"
    r.switch_game("domino")
    r.settings.update(tables=2, turns=5)
    r.rng = random.Random(seed)
    r.start()
    g = r.game
    # everyone builds two rounds (me too, as a bot would)
    for _ in range(len(g.order) * 2 * 3):
        i = g.seats.index(r.turn)
        x, y, a, k = g.plan(i, "normal")
        g.place(i, x, y, a, k)
    while r.turn != me.id:
        i = g.seats.index(r.turn)
        x, y, a, k = g.plan(i, "normal")
        g.place(i, x, y, a, k)
    mi = g.seat(me)
    base = g.preview().get(mi, 0)
    free = [(x, y) for x in range(g.size) for y in range(g.size) if g.cell_free((x, y))]
    near = [(x, y) for x, y, d, o in g.ends() if g.cell_free((x, y))]
    picks = near + random.sample(free, 25)
    cases = []
    for (x, y) in picks:
        for a in range(4):
            for kind in ("domino", "split", "pirate"):
                trial = dict(g.pieces); trial[(x, y)] = {"axis": a, "kind": kind, "by": mi}
                cases.append([x, y, a, kind, g.preview(trial).get(mi, 0) - base])
    view = {"phase": "playing", "timeLeft": 4.0, "paused": False, **g.view(me)}
    view["domino"]["timer"] = 30
    out["cases"].append({"view": view, "cases": cases})
    if seed == 0:
        out["build"] = view
        g.act(me, {"type": "place", "x": near[0][0] if near else free[0][0], "y": near[0][1] if near else free[0][1], "axis": 0})
        out["undo"] = {"phase": "playing", "timeLeft": 20, "paused": False, **g.view(me)}
        while g.stage == "build":
            i = g.seats.index(r.turn)
            x, y, a, k = g.plan(i, "normal")
            g.place(i, x, y, a, k)
        out["topple"] = {"phase": "playing", "timeLeft": 5, "paused": False, **g.view(me)}
        g.act(me, {"type": "next"})          # the only human: that's everyone
        out["between"] = {"phase": "playing", "timeLeft": 5, "paused": False, **g.view(me)}
        out["players"] = [{"id": p.id, "name": p.name, "color": p.color} for p in r.players.values()]
print(json.dumps(out))
