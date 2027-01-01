"""Regression checks for Putt Party course codes, practice, previews and scoring."""
import math
from pathlib import Path
import sys
from unittest.mock import patch

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from games import putt
from games.base import GameError
import server


def lobby():
    room = server.Room("TEST")
    host = room.add_player("Player")
    room.switch_game("putt")
    return room, host


def round_from(code=None):
    room, host = lobby()
    if code:
        room.change_settings(host, {"course_code": code})
    room.start()
    game = room.game
    holes = [game.hole]
    for _ in range(1, game.s["holes"]):
        game.new_hole()
        holes.append(game.hole)
    assert all(putt.valid_route(hole) for hole in holes)
    return game.course_code, holes


code, holes = round_from()
assert round_from(code) == (code, holes)
code, holes = round_from("p1-mixed-9-12345678")
assert code == "P1-mixed-9-12345678" and len(holes) == 9
assert round_from(code) == (code, holes)

room, host = lobby()
room.change_settings(host, {"course_code": code})
room.change_settings(host, {"holes": 3})
assert "course_code" not in room.settings
try:
    room.change_settings(host, {"course_code": "P2-water-9-12345678"})
except GameError:
    pass
else:
    raise AssertionError("Accepted an unknown course-code version")

room.start()
action = {"type": "preview", "angle": math.pi / 2, "power": 0.5}
try:
    room.game.act(host, action)
except GameError:
    pass
else:
    raise AssertionError("Preview bypassed the multiplayer setting")

room, host = lobby()
room.change_settings(host, {"course": "practice"})
room.start()
game = room.game
assert game.s["holes"] == 1 and room.settings["holes"] != 1
assert game.hole == putt.practice_hole() and putt.valid_route(game.hole)
game.act(host, action)
preview = game.view(host)["putt"]["preview"]
assert preview["point"] and preview["angle"] == action["angle"]
assert game.strokes == [0] and game.shot is None

with patch.object(putt, "simulate", return_value=(game.hole["tee"], "water", [game.hole["tee"]])):
    game.putt(0, math.pi / 2, 0.5)
assert game.shot["outcome"] and game.strokes == [2]
assert game.view(host)["putt"]["preview"] is None

with patch.object(putt, "simulate", return_value=(game.hole["cup"], "cup", [game.hole["cup"]])):
    game.putt(0, math.pi / 2, 0.5)
detail = game.view(host)["putt"]["scoreHistory"][0][0]
assert detail == {"status": "holed", "played": 2, "water": 1, "late": 0, "discount": 1, "score": 2, "adjustment": 0}
room, host = lobby()
room.change_settings(host, {"course_code": "P1-mixed-3-00000003"})
room.change_settings(host, {"strokes": 6})
room.start()
game = room.game
assert game.hole["par"] == 7
with patch.object(putt, "simulate", return_value=(game.hole["tee"], "stop", [game.hole["tee"]])):
    for _ in range(6):
        game.putt(0, math.pi / 2, 0.5)
assert game.cards[0] == [8], (game.cards, game.strokes, game.cap, game.shot)
assert game.score_history[0][0]["status"] == "capped"
assert game.score_history[0][0]["adjustment"] == 2
assert game.shot["outcome"] == ["Stroke cap · scores 8"]

room, host = lobby()
room.change_settings(host, {"preview": 1})
room.start()
game = room.game
game.hole = {"cells": [(0, 0), (0, 1)], "kinds": {}, "slope": None, "bumpers": [],
             "cup": (0.5, 1.5), "path": [(0, 0), (0, 1)], "tee": (0.5, 0.35)}
game.course = None
for start, angle, contact in [
    ((0.061, 0.5), math.pi, [0.06, 0.5]),
    ((0.5, 0.061), -math.pi / 2, [0.5, 0.06]),
]:
    for power in (0.02, 0.5):
        game.balls[0] = list(start)
        game.previews.clear()
        game.act(host, {"type": "preview", "angle": angle, "power": power})
        prediction = game.view(host)["putt"]["preview"]
        hits = []
        _, _, frames = putt.simulate(game.get_course(), start, angle, power, hits=hits)
        assert prediction["kind"] == "wall" and prediction["point"] == frames[1] == contact
        assert any(hit[3] == "wall" for hit in hits) == (power > 0.02)

drill_shots = {
    "soft": (90, 0.25), "bank": (110, 0.45), "sand": (90, 0.55),
    "windmill": (90, 0.35), "ramp": (90, 0.7),
}
for preset, (angle, power) in drill_shots.items():
    room, host = lobby()
    room.change_settings(host, {"course": "practice", "drill": preset, "timer": 30})
    room.start()
    game = room.game
    assert room.deadline is None and game.balls[0] == list(putt.PRACTICE_DRILLS[preset][2])
    with patch.object(putt.time, "time", return_value=0):
        game.act(host, {"type": "putt", "angle": math.radians(angle), "power": power})
    drill = game.view(host)["putt"]["drill"]
    assert drill["done"] and drill["results"][-1]["success"], (preset, drill)
    assert room.phase == "playing" and not room.history
    try:
        game.act(host, {"type": "putt", "angle": 0, "power": 0.5})
    except GameError:
        pass
    else:
        raise AssertionError("A second drill shot was accepted before retry")
    game.act(host, {"type": "retry_drill"})
    assert not game.shot and not game.holed[0] and game.balls[0] == list(game.hole["tee"])
    game.act(host, {"type": "putt", "angle": -math.pi / 2, "power": 0.05})
    drill = game.view(host)["putt"]["drill"]
    assert drill["attempt"] == 2 and not drill["results"][-1]["success"] and len(drill["results"]) == 2

room, host = lobby()
room.add_player("Second player")
room.change_settings(host, {"course": "practice", "drill": "soft"})
try:
    room.start()
except GameError as error:
    assert "for one player" in str(error)
else:
    raise AssertionError("A solo drill accepted two players")
room.change_settings(host, {"drill": "full"})
room.start()
assert room.game.view(host)["putt"]["drill"] is None

created = server.create_room({"name": "Player", "game": "putt", "course_code": "p1-water-9-12345678"})
linked_room = server.get_room(created["code"])
assert linked_room.settings["game"] == "putt"
assert linked_room.settings["course"] == "water"
assert linked_room.settings["holes"] == 9
assert linked_room.settings["course_code"] == "P1-water-9-12345678"
linked_room.start()
rules_view = linked_room.game.view(linked_room.players[created["pid"]])["putt"]["rules"]
assert rules_view == {
    "course": "water",
    "holes": 9,
    "strokes": 8,
    "scoring": "stroke",
    "suddenDeath": False,
    "timeoutMode": "autoputt",
    "preview": False,
    "contact": False,
    "longshot": True,
}, rules_view

from games.putt import CURATED_COURSES, valid_route

for course_name, holes in CURATED_COURSES.items():
    assert len(holes) == 3, course_name
    for idx, hole in enumerate(holes):
        assert valid_route(hole), f"{course_name} hole {idx + 1} failed valid_route"

for course_name, expected_diff in (("open_meadow", "Easy"), ("dogleg_links", "Medium"), ("gauntlet_peaks", "Hard")):
    r, h = lobby()
    r.change_settings(h, {"course": course_name, "holes": 3})
    lobby_view = r.view(h)
    ci = lobby_view.get("puttCourseInfo")
    assert ci and ci["difficulty"] == expected_diff and ci["estStrokes"] and ci["par"] > 0, (course_name, ci)
    r.add_bot("hard")
    bot = next(p for p in r.players.values() if p.bot)
    r.start()
    g = r.game
    guard = 0
    while r.phase == "playing" and guard < 120:
        guard += 1
        if getattr(g, "between", False):
            g.after_hole()
            continue
        turn_pid = r.turn
        if turn_pid == bot.id:
            g.bot_turn(bot)
        else:
            seat = g.seat(h)
            angle, power = g.plan_shot(seat, "hard")
            g.act(h, {"type": "putt", "angle": angle, "power": power})
    assert r.phase == "over", f"{course_name} did not finish ({r.phase})"
    assert len(g.cards[0]) == 3 and len(g.cards[1]) == 3
    total_par = sum(g.pars)
    assert sum(g.cards[0]) <= total_par + 6 and sum(g.cards[1]) <= total_par + 6, (course_name, g.cards, total_par)

mr, mh = lobby()
mr.change_settings(mh, {"scoring": "match", "holes": 3, "sudden_death": 1})
try:
    mr.start()
except GameError as error:
    assert "at least 2 players" in str(error)
else:
    raise AssertionError("Match play started with 1 player")

mp2 = mr.add_player("Rival")
mr.start()
mg = mr.game
assert mg.view(mh)["putt"]["scoring"] == "match"
# Hole 1: host wins despite rival blow-up; Hole 2: rival wins; Hole 3: halved -> tied 1-1 -> sudden death
for s0, s1 in ((2, 8), (4, 3), (3, 3)):
    mg.strokes = [s0, s1]
    mg.holed = [True, True]
    mg.end_hole()
    mg.after_hole()
assert mg.match_points == [1, 1] and mg.hole_winners == [0, 1, None]
assert mr.phase == "playing" and mg.sudden_death_active and mg.hole_no == 4
assert mg.view(mh)["putt"]["holes"] == 4 and mg.view(mh)["putt"]["suddenDeathActive"]
mg.strokes = [2, 3]
mg.holed = [True, True]
mg.end_hole()
mg.after_hole()
assert mr.phase == "over" and mr.winner == mh.id

for tmode, expected_label in (("autoputt", "Conservative auto-putt"), ("penalty", "+1 penalty stroke"), ("pass", "Pass turn")):
    tr, th = lobby()
    tp2 = tr.add_player("Second")
    tr.change_settings(th, {"course": "open_meadow", "holes": 3, "timeout_mode": tmode})
    assert tr.view(th)["puttCourseInfo"]["timeoutLabel"] == expected_label
    tr.start()
    tg = tr.game
    assert tg.view(th)["putt"]["timeoutMode"] == tmode
    start_ball = list(tg.balls[0])
    tg.on_timeout()
    if tmode == "autoputt":
        assert tg.strokes[0] == 1 and tg.balls[0] != start_ball
    elif tmode == "penalty":
        assert tg.strokes[0] == 1 and tg.balls[0] == start_ball and tg.late_penalties[0] == 1 and tg.water_penalties[0] == 0
    else:
        assert tg.strokes[0] == 0 and tg.balls[0] == start_ball
    assert tr.turn == tp2.id

print("Putt Party feedback checks passed")
