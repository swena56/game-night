"""Star Guard rules: shared lives, shields, bombs, power-ups, wave clear and the win/lose endings.

    python3 tests/starguard_rules.py
"""
import os
import sys
import time
import math
from unittest.mock import patch

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, ROOT)
import server  # noqa: E402
from games.starguard import Alien, BOTTOM_LINE, ENEMY_BULLET, SHIP_R, SHIP_SPEED, SHIP_Y  # noqa: E402

fails = []


def check(name, ok, detail=""):
    print("ok  " if ok else "FAIL", name, detail)
    if not ok:
        fails.append(name)


def table(n=2, waves=5, lives=3):
    room = server.Room("TEST")
    ps = [room.add_player(f"P{k}") for k in range(n)]
    room.switch_game("starguard")
    room.settings.update({"waves": waves, "lives": lives, "style": "classic"})
    room.start()
    g = room.game
    g.stage = "fight"
    return room, ps, g


room, ps, g = table()
now = time.time()
with room.cond:
    ids = [a[4] for a in g.snapshot()["al"]]
    check("formation snapshot has unique stable alien IDs", len(set(ids)) == len(ids) and None not in ids)
    check("view exposes the actual breach line", g.view(ps[0])["starguard"]["bottomY"] == BOTTOM_LINE)
    g.aliens = [Alien(0.0, 0.0, 1, "grunt")]
    g.fx, g.fy = 0.5, 0.3
    s = g.ships[0]
    s.shield = True
    check("shield absorbs a hit", g.ship_hit(0, now) is False and g.lives == 3 and not s.shield)
    check("hit costs a shared life", g.ship_hit(0, now) is False and g.lives == 2 and not s.alive)
    g.ship_hit(1, now)
    g.ships[1].alive = True
    g.ship_hit(1, now)
    check("no lives left ends the game", g.over and room.phase == "over" and room.winner is None, f"lives={g.lives}")

room, ps, g = table()
with room.cond:
    g.aliens = [Alien(0.0, 0.0, 2, "tough"), Alien(0.1, 0.0, 1, "grunt")]
    g.ebul = [[0.5, 1.0, 0.0, 0.5]]
    g.bomb(0, time.time())
    check("bomb clears shots and hurts aliens", not g.ebul and len(g.aliens) == 0 and g.ships[0].score == 30, g.ships[0].score)
    check("one bomb each", g.ships[0].bombs == 0 and (g.bomb(0, time.time()) is None) and g.ships[0].bombs == 0)

room, ps, g = table(waves=5)
with room.cond:
    g.aliens = []
    g.pups = []
    g.take(0, "life")
    check("extra life", g.lives == 4)
    g.take(1, "rapid")
    check("rapid power-up", g.ships[1].rapid > 0)
    g.pbul = [[0.5, 0.8, 1, 0.22, 1]]
    g.ebul = [[0.4, 0.7, -0.16, 0.36]]
    snap = g.snapshot()
    check("snapshot exposes power duration and shot velocity", snap["sh"][1][9] == g.ships[1].rapid and snap["pb"][0][3] == 0.22 and snap["eb"][0][2:] == [-0.16, 0.36])
    g.wave = 1
    g.wave_clear(time.time())
    check("wave clear moves on", g.wave == 2 and g.stage == "intro" and g.ships[0].score >= 25)
    g.wave = 5
    g.boss = None
    g.aliens = []
    g.wave_clear(time.time())
    check("last wave clear wins", g.over and room.winner is not None)

room, ps, g = table()
with room.cond:
    g.next_wave(time.time())
    g.wave = 4
    g.next_wave(time.time())
    check("boss on wave 5", g.boss is not None and g.wave == 5 and not g.aliens)
    g.stage = "fight"
    g.boss["hp"] = 1
    g.pbul = [[g.boss["x"], g.boss["y"], 1, 0.0, 1]]
    g.fight(0.01, time.time())
    check("boss dies, shooter scores and gets a bomb", g.boss is None and g.ships[1].score >= 200 and g.ships[1].bombs == 2)
    g.ships[1].bombs = 3
    g.kill_boss(1, time.time())
    check("boss reward respects bomb limit", g.ships[1].bombs == 3)

room, ps, g = table()
with room.cond:
    g.fx, g.fy, g.fspeed = 0.5, 0.3, 0
    upper = Alien(0, 0, 1, "grunt")
    lower = Alien(0, 0.05, 1, "grunt")
    g.aliens = [upper, lower]
    g.total = 2
    g.alien_fire = g.dive_at = now + 100
    # The shot crosses the lower target entirely in this 50 ms frame; the
    # upper target is also on its path but must not be hit first.
    g.pbul = [[0.5, 0.43, 0, 0, 1]]
    g.fight(0.05, now)
    check("fast shot hits the first alien crossed", g.aliens == [upper] and not g.pbul)
    g.pbul = [[0.57, 0.36, 0, 0, 1]]
    g.fight(0.05, now)
    check("a shot outside the hitbox misses", g.aliens == [upper])
    g.aliens = [upper, Alien(0.2, 0, 1, "grunt")]
    g.total = 2
    g.pbul = [[0.45, 0.36, 0, 0.22, 1]]
    g.fight(0.05, now)
    check("diagonal spread shot hits along its path", upper not in g.aliens and len(g.aliens) == 1)

room, ps, g = table(n=3)
with room.cond:
    g.ships[0].score, g.ships[1].score, g.ships[2].score = 1000, 100, 10
    room.leave(ps[0])
    g.ships[2].alive = False
    g.ships[2].respawn = now + 1
    g.wave = 1
    before = g.ships[2].score
    g.wave_clear(now)
    check("respawning crew receives wave reward and supply", g.ships[2].score > before and max(g.ships[2].rapid, g.ships[2].spread) >= 5)
    g.wave = 5
    g.win()
    check("departed high scorer cannot become MVP", room.winner == ps[1].id)
    check("all remaining humans share the co-op victory", ps[1].wins == ps[2].wins == 1 and all(row["won"] for row in room.history[-1]["players"]))

room, ps, g = table()
with room.cond:
    g.on_input(ps[0], {"x": 0.05})
    g.on_input(ps[1], {"x": 0.95})
    g.move_ships(0.2, now)
    g.move_ships(0.2, now + 0.2)
    views = [g.view(p)["starguard"] for p in ps]
    check("two pilots steer independently", math.isclose(g.ships[0].x, 0.05) and math.isclose(g.ships[1].x, 0.95))
    check("snapshot counts actual volleys per pilot", all(row[11] == ship.shots_fired > 0 for row, ship in zip(views[0]["sh"], g.ships)))
    check("both pilots see the same shared sky with their own seat", views[0]["sh"] == views[1]["sh"] and [v["me"] for v in views] == [0, 1])
    g.bomb(0, now + 0.2)
    check("a bomb consumes only the invoking pilot's stock", [s.bombs for s in g.ships] == [0, 1])
    room.leave(ps[1])
    check("the other pilot continues after a departure", room.phase == "playing" and g.ships[0].alive and not g.ships[1].alive)

room, ps, g = table()
with room.cond:
    g.ships[0].x = 0.45
    g.ships[1].x = 0.51
    g.pups = [[0.5, SHIP_Y, "shield"]]
    g.alien_fire = now + 10
    g.fight(0, now)
    check("overlapping pickup goes to the closest ship", not g.ships[0].shield and g.ships[1].shield and not g.pups)
    check("pickup snapshot identifies the actual collector", g.snapshot(now)["ev"] == [[1, 1, "shield", 0.51]])
    check("old pickup events expire from snapshots", g.snapshot(now + 3)["ev"] == [])

room, ps, g = table()
with room.cond:
    g.ships[0].x, g.ships[1].x = 0.47, 0.51
    for ship in g.ships:
        ship.invuln = 0
    g.ebul = [[0.5, SHIP_Y, 0, 0]]
    g.alien_fire = now + 10
    g.fight(0, now)
    check("overlapping enemy shot hits the closest ship", g.ships[0].alive and not g.ships[1].alive and g.lives == 2)

room, ps, g = table(n=1)
with room.cond:
    ship = g.ships[0]
    ship.x, ship.invuln, ship.shield = 0.5, 0, True
    g.ebul = [[0.5, SHIP_Y, 0, 0], [0.5, SHIP_Y, 0, 0]]
    g.alien_fire = now + 10
    g.fight(0, now)
    check("shield prevents a second simultaneous hit", ship.alive and not ship.shield and g.lives == 3)

room, ps, g = table()
with room.cond:
    g.ships[0].x, g.ships[1].x = 0.46, 0.51
    for ship in g.ships:
        ship.invuln = 0
    diver = Alien(0, 0, 1, "diver")
    diver.dive = [0.5, SHIP_Y, 0]
    g.aliens = [diver, Alien(0.2, 0, 1, "grunt")]
    g.total = 2
    g.alien_fire = now + 10
    g.fight(0, now)
    check("overlapping diver hits the closest ship", g.ships[0].alive and not g.ships[1].alive and diver not in g.aliens)

room, ps, g = table()
with room.cond:
    ps[1].bot, ps[1].standin = "normal", True
    room.leave(ps[0])
    check("an offline pilot on autopilot keeps the match alive", room.phase == "playing" and g.ships[1].alive)
    room.seen(ps[1])
    check("the returning pilot retakes their ship", ps[1].bot is None and not ps[1].standin and not ps[1].eliminated)
    room.leave(ps[1])
    check("the match ends when the last human actually leaves", room.phase == "over" and g.over)

room, ps, g = table(n=1)
with room.cond:
    g.stage = "intro"
    g.stage_until = now + 2
    g.last_frame = now
    g.ships[0].alive = False
    g.ships[0].respawn = now + 4
    with patch("server.time.time", return_value=now):
        room.pause(ps[0])
    with patch("server.time.time", return_value=now + 30):
        room.resume(ps[0])
    check("pause preserves intro and respawn countdowns", math.isclose(g.stage_until, now + 32) and math.isclose(g.ships[0].respawn, now + 34))
    g.frame(now + 30.05)
    check("resuming does not skip the introduction or respawn", g.stage == "intro" and not g.ships[0].alive)

room, ps, g = table(n=1)
with room.cond:
    ship = g.ships[0]
    ship.x = ship.tx = 0.5
    g.fx, g.fy, g.fspeed = 0.64, 0.2, 0
    g.aliens = [Alien(0, 0, 1, "grunt")]
    g.rng.gauss = lambda *_: 0
    # The closest shot reaches x=.572 in 44 ms. Steering toward the apparent
    # safe target on the right puts the ship in its path before it arrives.
    shots = [(0.266, 0.224), (0.196, 0.42), (0.572, 0.044)]
    g.ebul = [[x, SHIP_Y - t * ENEMY_BULLET, 0, ENEMY_BULLET] for x, t in shots]
    g.bot_think(0, "normal", now)
    def predicted_x(t):
        direction = 1 if ship.tx > ship.x else -1
        return ship.x + direction * min(abs(ship.tx - ship.x), SHIP_SPEED * t)
    check("bot avoids a shot crossing its route", all(abs(predicted_x(t) - x) >= SHIP_R for x, t in shots), ship.tx)

sys.exit(1 if fails else 0)
