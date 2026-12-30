"""Rules & physics integration tests for Lawn Croquet 3D (games/croquet.py)."""
import math
import os
import random
import sys

sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

import server
import tests.testkit as testkit
from games import GAMES
from games.base import GameError
from games.croquet import (
    BALL_R,
    COURSES,
    POST_R,
    WICKET_HALF,
    Croquet,
    simulate_shot,
    wicket_posts,
)

testkit.seasoned_players()


def make_room(settings=None, n_players=2, bots=0):
    room = server.Room("TEST")
    players = []
    for i in range(n_players):
        p = room.add_player(f"P{i+1}")
        players.append(p)
    room.switch_game("croquet")
    if settings:
        room.settings.update(settings)
    for j in range(bots):
        room.add_bot(("easy", "normal", "hard")[j % 3])
    room.start()
    return room, list(room.players.values())


def test_deterministic_physics():
    course = COURSES["backyard"]
    balls = [{"id": 0, "x": 0.0, "z": 10.35, "in_play": True, "staked": False}]
    r1 = simulate_shot(course, balls, 0, -math.pi / 2, 0.45, surface="backyard")
    r2 = simulate_shot(course, balls, 0, -math.pi / 2, 0.45, surface="backyard")
    assert r1["balls"] == r2["balls"], "Identical shots must yield identical final positions"
    assert r1["duration"] == r2["duration"]
    assert r1["passages"] == r2["passages"]
    print("✓ Deterministic physics verified")


def test_momentum_conservation():
    course = COURSES["backyard"]
    # Head-on collision between ball 0 and ball 1 in open lawn
    balls = [
        {"id": 0, "x": -1.0, "z": 2.0, "in_play": True, "staked": False},
        {"id": 1, "x": -0.2, "z": 2.0, "in_play": True, "staked": False},
    ]
    res = simulate_shot(course, balls, 0, 0.0, 0.55, surface="club")
    assert 1 in res["roquets"], "Striker should collide with ball 1"
    # Ball 1 must travel significantly further east than ball 0 (momentum transfer!)
    assert res["balls"][1]["x"] > res["balls"][0]["x"] + 0.8, "Momentum should transfer to target ball"
    assert any(ev["kind"] == "ball" for ev in res["events"]), "Collision event should be recorded"
    print("✓ Ball-to-ball momentum transfer verified")


def test_anti_tunneling_wicket_and_stake():
    course = COURSES["backyard"]
    # Aim at 100% power directly at a steel wicket post of W1
    w1 = course["wickets"][0]
    p1, _ = wicket_posts(w1)
    balls = [{"id": 0, "x": p1[0], "z": p1[1] + 0.8, "in_play": True, "staked": False}]
    res = simulate_shot(course, balls, 0, -math.pi / 2, 1.0, surface="club")
    assert any(ev["kind"] == "wicket" and ev["target"] == "W1" for ev in res["events"]), (
        "Max-power ball aimed at wicket upright must collide, never tunnel"
    )
    # Must bounce back south (z > p1[1])
    assert res["balls"][0]["z"] > p1[1], "Ball should rebound off post instead of tunneling through"

    # Aim at 100% power directly at Turning Stake
    st_n = course["stakes"][1]
    balls_s = [{"id": 0, "x": st_n["x"], "z": st_n["z"] + 1.0, "in_play": True, "staked": False}]
    res_s = simulate_shot(course, balls_s, 0, -math.pi / 2, 1.0, surface="club")
    assert any(sh["stake"] == "stake_n" for sh in res_s["stake_hits"]), "Max-power ball must hit stake"
    assert res_s["balls"][0]["z"] > st_n["z"], "Ball must not tunnel through stake"
    print("✓ High-speed anti-tunneling (wicket post & stake) verified")


def test_directional_and_partial_wicket_scoring():
    course = COURSES["backyard"]
    w1 = course["wickets"][0]  # (0, 9.2), required North (0, -1)

    # 1. Valid North passage through W1 -> scores!
    balls_ok = [{"id": 0, "x": w1["x"], "z": w1["z"] + 0.65, "in_play": True, "staked": False}]
    res_ok = simulate_shot(course, balls_ok, 0, -math.pi / 2, 0.35, surface="backyard")
    assert any(ps["wicket"] == "W1" and ps["dir"][1] < -0.5 for ps in res_ok["passages"]), (
        "Clean North passage through W1 must be detected"
    )

    # 2. Partial passage (gentle tap stopping inside the wicket) -> must NOT score
    balls_part = [{"id": 0, "x": w1["x"], "z": w1["z"] + 0.39, "in_play": True, "staked": False}]
    res_part = simulate_shot(course, balls_part, 0, -math.pi / 2, 0.05, surface="lush")
    assert abs(res_part["balls"][0]["z"] - w1["z"]) < 0.05, "Ball should stop inside the wicket opening"
    assert not any(ps["wicket"] == "W1" for ps in res_part["passages"]), "Partial wicket passage must not score"

    # 3. Wrong direction (South through W1 when North is required) -> must NOT advance progress
    room, players = make_room({"mode": "backyard"}, n_players=2)
    g = room.game
    g.balls[0]["x"], g.balls[0]["z"] = w1["x"], w1["z"] - 0.65
    g.act(players[0], {"kind": "shoot", "angle": math.pi / 2, "power": 0.35})
    assert g.balls[0]["progress"] == 0, "Passing through W1 in wrong direction must not advance progress"

    # 4. Wrong wicket order (passing through W2 while W1 is required) -> must NOT advance progress
    room2, players2 = make_room({"mode": "backyard"}, n_players=2)
    g2 = room2.game
    w2 = course["wickets"][1]
    g2.balls[0]["x"], g2.balls[0]["z"] = w2["x"], w2["z"] + 0.65
    g2.act(players2[0], {"kind": "shoot", "angle": -math.pi / 2, "power": 0.35})
    assert g2.balls[0]["progress"] == 0, "Passing through W2 before W1 must not advance progress"
    print("✓ Directional, partial, and order-enforced wicket scoring verified")


def test_bonus_strokes_roquet_and_croquet_shot():
    room, players = make_room({"mode": "backyard", "rules": "classic"}, n_players=2)
    g = room.game
    w1 = g.course["wickets"][0]

    # Clear W1 -> progress becomes 1 and player keeps turn with 1 bonus stroke
    g.balls[0]["x"], g.balls[0]["z"] = w1["x"], w1["z"] + 0.65
    g.act(players[0], {"kind": "shoot", "angle": -math.pi / 2, "power": 0.32})
    assert g.balls[0]["progress"] == 1
    assert g.turn_idx == 0 and g.strokes_left == 1, "Clearing W1 must grant +1 bonus stroke"

    # A ball that has not cleared wicket 1 yet is not alive: hitting it is no roquet
    g.balls[0]["x"], g.balls[0]["z"] = 1.5, 4.0
    g.balls[1]["x"], g.balls[1]["z"] = 1.5, 3.0
    g.act(players[0], {"kind": "shoot", "angle": -math.pi / 2, "power": 0.35})
    assert g.phase == "aiming" and g.turn_idx == 1, "Unentered ball must not be roqueted"
    g.turn_idx = 0
    g.strokes_left = 1
    g._sync_room_turn()

    # Now place Ball 1 (entered) directly ahead of Ball 0 to test Roquet -> Croquet Place -> Croquet Shot -> Continuation
    g.balls[1]["progress"] = 1
    g.balls[0]["x"], g.balls[0]["z"] = 1.5, 4.0
    g.balls[1]["x"], g.balls[1]["z"] = 1.5, 3.0
    g.act(players[0], {"kind": "shoot", "angle": -math.pi / 2, "power": 0.35})
    assert g.phase == "croquet_place", f"Roquet in classic mode must enter croquet_place, got {g.phase}"
    assert g.roqueted_id == 1
    assert 1 in g.balls[0]["dead"]

    # Position striker touching ball 1 on the South side (angle = +pi/2)
    g.act(players[0], {"kind": "croquet_place", "angle": math.pi / 2})
    assert g.phase == "aiming" and g.croquet_shot_pending is True

    # Execute croquet shot North -> grants 1 continuation stroke and stays on player 0
    g.act(players[0], {"kind": "shoot", "angle": -math.pi / 2, "power": 0.45})
    assert g.turn_idx == 0 and g.strokes_left == 1, "Croquet shot must award 1 continuation stroke"

    # Hitting ball 1 again while dead must NOT trigger another roquet
    g.balls[0]["x"], g.balls[0]["z"] = 1.5, 2.0
    g.balls[1]["x"], g.balls[1]["z"] = 1.5, 1.2
    g.act(players[0], {"kind": "shoot", "angle": -math.pi / 2, "power": 0.30})
    assert g.phase == "aiming" and g.turn_idx == 1, "Dead ball must not award another roquet; turn advances"
    print("✓ Bonus strokes, roquet, croquet shot, continuation & deadness verified")


def test_out_of_bounds_replacement():
    course = COURSES["backyard"]
    balls = [{"id": 0, "x": 6.2, "z": 0.0, "in_play": True, "staked": False}]
    res = simulate_shot(course, balls, 0, 0.0, 0.9, surface="club")
    assert 0 in res["oob"], "Ball hit past East boundary must be flagged out-of-bounds"
    assert abs(res["balls"][0]["x"]) <= course["width"] * 0.5, "OOB ball must be replaced inside court"
    print("✓ Out-of-bounds boundary-line replacement verified")


def test_golf_croquet_mode():
    room, players = make_room({"mode": "golf"}, n_players=2)
    g = room.game
    h1 = g.course["wickets"][0]  # Hoop 1, required North
    g.balls[0]["x"], g.balls[0]["z"] = h1["x"], h1["z"] + 0.65
    g.act(players[0], {"kind": "shoot", "angle": -math.pi / 2, "power": 0.35})
    assert g.golf_scores[g.balls[0]["side"]] == 1, "Player 0 should score Hoop 1"
    assert g.active_hoop == 1, "Active hoop should advance to Hoop 2"
    assert g.turn_idx == 1, "Golf Croquet has NO bonus strokes — turn must alternate to Player 1"
    print("✓ Golf Croquet alternating turns & shared active hoop verified")


def test_practice_and_ai_difficulties():
    # Practice mode: free placement, swap, reset
    room_p, players_p = make_room({"mode": "practice"}, n_players=1)
    gp = room_p.game
    gp.act(players_p[0], {"kind": "practice_place", "ball": 0, "x": 1.2, "z": -2.3})
    assert abs(gp.balls[0]["x"] - 1.2) < 1e-3 and abs(gp.balls[0]["z"] - (-2.3)) < 1e-3
    gp.act(players_p[0], {"kind": "practice_select", "ball": 1})
    assert gp.turn_idx == 1
    gp.act(players_p[0], {"kind": "practice_reset"})
    assert gp.turn_idx == 0 and gp.balls[0]["progress"] == 0

    # AI bots across Easy, Medium, Hard
    room_ai, players_ai = make_room({"mode": "quick"}, n_players=1, bots=3)
    ga = room_ai.game
    # Human misses W1 (aiming East) so turn passes to bot; verify bot_ready() waits until shot finishes rolling (#2539)
    ga.act(players_ai[0], {"kind": "shoot", "angle": 0.0, "power": 0.25})
    assert ga.turn_idx == 1, "Missing W1 should pass turn to bot"
    assert ga.bot_ready() is False, "Bot must wait until previous shot finishes rolling (#2539)"
    ga.watch_until = 0.0
    assert ga.bot_ready() is True, "Bot should become ready once shot has settled"
    for _ in range(10):
        if ga.phase == "finished":
            break
        cur_p = room_ai.players[room_ai.turn]
        if cur_p.bot:
            ga.watch_until = 0.0
            ga.bot_turn(cur_p)
        else:
            ga.act(cur_p, {"kind": "shoot", "angle": -math.pi / 2, "power": 0.25})
    assert ga.shot_seq >= 4, "AI bots must execute valid shots across all difficulties"
    print("✓ Practice mode and Easy/Medium/Hard AI controllers verified")


def test_refined_hoop_geometry_and_glancing_collisions():
    assert POST_R == 0.006, f"Expected refined POST_R=0.006, got {POST_R}"
    course = COURSES["backyard"]
    w1 = course["wickets"][0]
    p1, p2 = wicket_posts(w1)
    assert abs((p2[0] - p1[0]) - 2 * (WICKET_HALF + POST_R)) < 1e-6

    # Clean off-center passage within clearance (no post contact)
    off_x = WICKET_HALF - BALL_R - 0.008
    balls_clean = [{"id": 0, "x": w1["x"] + off_x, "z": w1["z"] + 0.6, "in_play": True, "staked": False}]
    res_clean = simulate_shot(course, balls_clean, 0, -math.pi / 2, 0.35, surface="backyard")
    assert any(ps["wicket"] == "W1" for ps in res_clean["passages"]), "Off-center ball within clearance must pass cleanly"
    assert not any(ev["kind"] == "wicket" for ev in res_clean["events"]), "Clean clearance must not hit upright"

    # Glancing collision off right upright -> deflects laterally without tunneling
    glance_x = p2[0] - (BALL_R + POST_R) * 0.55
    balls_glance = [{"id": 0, "x": glance_x, "z": w1["z"] + 0.6, "in_play": True, "staked": False}]
    res_glance = simulate_shot(course, balls_glance, 0, -math.pi / 2, 0.55, surface="backyard")
    assert any(ev["kind"] == "wicket" and ev["target"] == "W1" for ev in res_glance["events"]), "Glancing shot must collide with post"
    assert abs(res_glance["balls"][0]["x"] - glance_x) > 0.04, "Glancing post hit must deflect ball laterally"
    print("✓ Refined hoop geometry, clean passage & glancing collisions verified")


def test_poison_activation_and_classic_toggle():
    # 1. Poison ON: hitting Home Stake as Rover activates Poison instead of finishing
    room, players = make_room({"mode": "quick", "poison": "on"}, n_players=2)
    g = room.game
    seq_len = len(g.course["sequence"])
    home_stake = g.course["stakes"][0]  # stake_s
    g.balls[0]["progress"] = seq_len - 1
    g.balls[0]["rover"] = True
    g.balls[0]["x"], g.balls[0]["z"] = home_stake["x"], home_stake["z"] - 0.65
    g.balls[1]["x"], g.balls[1]["z"] = 3.0, 0.0  # safely out of the way

    g.act(players[0], {"kind": "shoot", "angle": math.pi / 2, "power": 0.40})
    assert g.balls[0]["poison"] is True, "Striking home stake must activate Poison"
    assert g.balls[0]["eliminated"] is False, "Initial home stake collision must NOT self-eliminate"
    assert g.balls[0]["staked"] is False
    assert g.phase == "aiming", "Game must continue into Poison endgame"
    assert g.turn_idx == 1, "Poison player gets no bonus strokes; turn must advance"
    assert any(ev["kind"] == "poison_activate" for ev in g.last_shot["poisonEvents"])
    assert g.last_shot["poisonBalls"] == []
    assert g.last_shot["target"]["kind"] == "stake"

    # 2. Poison OFF: hitting Home Stake as Rover immediately stakes out and wins
    room2, players2 = make_room({"mode": "quick", "poison": "off"}, n_players=2)
    g2 = room2.game
    g2.balls[0]["progress"] = len(g2.course["sequence"]) - 1
    g2.balls[0]["rover"] = True
    g2.balls[0]["x"], g2.balls[0]["z"] = home_stake["x"], home_stake["z"] - 0.65
    g2.balls[1]["x"], g2.balls[1]["z"] = 3.0, 0.0
    g2.act(players2[0], {"kind": "shoot", "angle": math.pi / 2, "power": 0.40})
    assert g2.phase == "finished" and g2.winner_side == g2.balls[0]["side"]
    assert room2.winner == players2[0].id
    print("✓ Poison activation, no initial self-elim & classic toggle verified")


def test_poison_collisions_and_turn_skipping():
    # 3-player match to test Poison-vs-Normal (both initiators), Poison-vs-Poison, turn skipping & victory
    room, players = make_room({"mode": "quick", "poison": "on"}, n_players=3)
    g = room.game

    # Make P1 Poison; P2 & P3 Normal
    g.balls[0]["poison"] = True
    g.balls[0]["progress"] = len(g.course["sequence"])
    g.balls[0]["x"], g.balls[0]["z"] = -2.0, 2.0
    g.balls[1]["x"], g.balls[1]["z"] = -1.2, 2.0
    g.balls[2]["x"], g.balls[2]["z"] = 2.5, -2.0

    # P1 (Poison) strikes P2 (Normal) -> P2 eliminated, no bonus stroke, turn skips P2 -> P3!
    g.act(players[0], {"kind": "shoot", "angle": 0.0, "power": 0.40})
    assert g.balls[1]["eliminated"] is True and g.balls[1]["in_play"] is False
    assert g.balls[0]["eliminated"] is False
    assert g.balls[0]["eliminations"] == 1
    assert g.turn_idx == 2, f"Eliminated P2 must be skipped; expected turn_idx=2, got {g.turn_idx}"

    # Now test Normal (P3) initiating collision into Poison (P1) -> P3 eliminated, P1 wins as last survivor!
    g.balls[0]["x"], g.balls[0]["z"] = 1.5, -2.0
    g.balls[2]["x"], g.balls[2]["z"] = 2.3, -2.0
    g.act(players[2], {"kind": "shoot", "angle": math.pi, "power": 0.40})
    assert g.balls[2]["eliminated"] is True, "Normal ball striking Poison ball must be eliminated"
    assert g.balls[0]["eliminated"] is False
    assert g.phase == "finished" and g.winner_side == g.balls[0]["side"]
    assert room.winner == players[0].id

    # Poison vs Poison: struck Poison ball is eliminated, striker survives
    room2, players2 = make_room({"mode": "quick", "poison": "on"}, n_players=3)
    g2 = room2.game
    g2.balls[0]["poison"] = True
    g2.balls[1]["poison"] = True
    g2.balls[0]["x"], g2.balls[0]["z"] = -2.0, 2.0
    g2.balls[1]["x"], g2.balls[1]["z"] = -1.3, 2.0
    g2.balls[2]["x"], g2.balls[2]["z"] = 2.5, -2.0
    g2.act(players2[0], {"kind": "shoot", "angle": 0.0, "power": 0.40})
    assert g2.balls[1]["eliminated"] is True, "Struck Poison ball must be eliminated"
    assert g2.balls[0]["eliminated"] is False, "Striking Poison ball must survive"
    assert g2.phase == "aiming" and g2.turn_idx == 2
    print("✓ Poison-vs-Normal, Normal-vs-Poison, Poison-vs-Poison & turn skipping verified")


def test_poison_wicket_stake_and_simultaneous_draw():
    # 1. Poison ball passing through any wicket (either direction) is eliminated
    room, players = make_room({"mode": "quick", "poison": "on"}, n_players=3)
    g = room.game
    q1 = g.course["wickets"][0]  # (0, 5.6), normal North
    g.balls[0]["poison"] = True
    g.balls[0]["x"], g.balls[0]["z"] = q1["x"], q1["z"] - 0.65  # Southbound (reverse direction!)
    g.balls[1]["x"], g.balls[1]["z"] = 3.0, 0.0
    g.balls[2]["x"], g.balls[2]["z"] = -3.0, 0.0
    g.act(players[0], {"kind": "shoot", "angle": math.pi / 2, "power": 0.38})
    assert g.balls[0]["eliminated"] is True, "Poison ball passing through any wicket in either direction must be eliminated"
    assert "Wicket" in g.balls[0]["elim_reason"]

    # 2. Poison ball hitting either stake after activation is eliminated
    room2, players2 = make_room({"mode": "quick", "poison": "on"}, n_players=3)
    g2 = room2.game
    turn_stake = g2.course["stakes"][1]  # stake_n
    g2.balls[0]["poison"] = True
    g2.balls[0]["x"], g2.balls[0]["z"] = turn_stake["x"], turn_stake["z"] + 0.65
    g2.balls[1]["x"], g2.balls[1]["z"] = 3.0, 0.0
    g2.balls[2]["x"], g2.balls[2]["z"] = -3.0, 0.0
    g2.act(players2[0], {"kind": "shoot", "angle": -math.pi / 2, "power": 0.40})
    assert g2.balls[0]["eliminated"] is True, "Poison ball striking turning stake must be eliminated"
    assert "Stake" in g2.balls[0]["elim_reason"]

    # 3. Simultaneous elimination draw: P1 (Poison) hits last opponent P2 dead-on AND follows through Q1 -> Draw
    room3, players3 = make_room({"mode": "quick", "poison": "on"}, n_players=2)
    g3 = room3.game
    q1 = g3.course["wickets"][0]
    g3.balls[0]["poison"] = True
    g3.balls[0]["x"], g3.balls[0]["z"] = q1["x"], q1["z"] + 0.55
    g3.balls[1]["x"], g3.balls[1]["z"] = q1["x"], q1["z"] + 0.14
    g3.act(players3[0], {"kind": "shoot", "angle": -math.pi / 2, "power": 0.85, "spinY": 1.0})
    assert g3.balls[1]["eliminated"] is True, "Opponent P2 must be eliminated on contact"
    assert g3.balls[0]["eliminated"] is True, "Poison P1 following through wicket must also be eliminated"
    assert g3.phase == "finished" and g3.is_draw is True and g3.winner_side is None
    assert room3.winner is None
    print("✓ Poison wicket/stake self-elimination & simultaneous elimination draw verified")


def test_ball_in_jaws_completes_next_stroke():
    """A ball that stops halfway through its wicket may finish running it with the next stroke."""
    room, players = make_room({"mode": "backyard"}, n_players=2)
    g = room.game
    w1 = g.course["wickets"][0]
    g.balls[1]["x"], g.balls[1]["z"] = 4.0, 8.0
    # Gentle tap from just in front: should come to rest inside the jaws, not through
    for pw in (0.05, 0.06, 0.07, 0.08, 0.09, 0.1):
        g.balls[0]["x"], g.balls[0]["z"], g.balls[0]["progress"] = w1["x"], w1["z"] + 0.62, 0
        g.gates = []
        r = simulate_shot(g.course, g.balls, 0, -math.pi / 2, pw, record_frames=False)
        end_z = r["balls"][0]["z"]
        if w1["z"] - BALL_R * 0.48 < end_z < w1["z"] + BALL_R * 0.15 and r["gates"]:
            break
    else:
        raise AssertionError("could not find a power that stops the ball in the jaws")
    g.act(players[0], {"kind": "shoot", "angle": -math.pi / 2, "power": pw})
    assert g.balls[0]["progress"] == 0 and g.gates, "ball should be resting in the jaws, not through"
    g.turn_idx, g.strokes_left = 0, 1
    g._sync_room_turn()
    g.act(players[0], {"kind": "shoot", "angle": -math.pi / 2, "power": 0.12})
    assert g.balls[0]["progress"] == 1, "finishing the run from the jaws must score the wicket"
    print("✓ Ball resting in the jaws completes the wicket on the next stroke")


def test_croquet_shot_must_move_partner():
    room, players = make_room({"mode": "backyard", "rules": "classic"}, n_players=2)
    g = room.game
    for b in g.balls:
        b["progress"] = 3
    g.balls[0]["x"], g.balls[0]["z"] = 1.5, 4.0
    g.balls[1]["x"], g.balls[1]["z"] = 1.5, 3.0
    g.act(players[0], {"kind": "shoot", "angle": -math.pi / 2, "power": 0.35})
    assert g.phase == "croquet_place"
    g.act(players[0], {"kind": "croquet_place", "angle": math.pi / 2})
    # Strike away from the croqueted ball: a fault, so the turn ends
    g.act(players[0], {"kind": "shoot", "angle": math.pi / 2, "power": 0.3})
    assert g.turn_idx == 1, "croquet shot that misses the other ball earns no continuation"
    print("✓ Croquet shot must move the croqueted ball")


def test_poison_spares_partner_ball():
    room, players = make_room({"mode": "quick", "poison": "on", "teams": "teams"}, n_players=4)
    g = room.game
    assert g.balls[0]["side"] == g.balls[2]["side"]
    g.balls[0]["poison"] = True
    g.balls[0]["progress"] = len(g.course["sequence"])
    g.balls[0]["x"], g.balls[0]["z"] = -2.0, 2.0
    g.balls[2]["x"], g.balls[2]["z"] = -1.2, 2.0
    g.act(players[0], {"kind": "shoot", "angle": 0.0, "power": 0.40})
    assert not g.balls[2]["eliminated"] and not g.balls[0]["eliminated"]
    print("✓ Poison spares partner balls")


def test_bot_playing_lines():
    g = make_room({"mode": "quick", "poison": "on"})[0].game
    striker, rival = g.balls
    striker.update(x=0.3, z=6.7)
    rival.update(x=0, z=4.7)
    for diff in ("medium", "hard"):
        result = g._ai_sim(*g._choose_shot(striker, diff))
        assert any(p["ball"] == 0 and p["wicket"] == "Q1" for p in result["passages"]), (
            "A clear but off-centre approach should run the wicket")
    striker.update(x=0, z=6.3, poison=True, progress=len(g.course["sequence"]))
    for diff in ("medium", "hard"):
        rival.update(x=0, z=4.7)
        result = g._ai_sim(*g._choose_shot(striker, diff))
        assert not result["passages"], "Poison must not run a wicket to reach a rival"
        assert abs(result["balls"][0]["x"]) > 0.4, "Move around the obstructing hoop"
        rival.update(x=1, z=6.3)
        result = g._ai_sim(*g._choose_shot(striker, diff))
        assert 1 in result["roquets"], "Take a safe knockout when available"


def test_bots_finish_matches():
    """Bots must actually make progress: each mode's bot match ends well inside the shot budget."""
    import games.croquet as C
    real = C.time.monotonic
    C.time.monotonic = lambda: 1e12
    try:
        for mode, levels in (("quick", ("hard", "normal")), ("golf", ("easy", "hard")),
                             ("backyard", ("normal", "normal"))):
            room = server.Room("BOTS")
            room.switch_game("croquet")
            room.settings.update({"mode": mode})
            for lv in levels:
                room.add_bot(lv)
            room.start()
            g = room.game
            shots = 0
            while g.phase != "finished" and shots < 260:
                seq = g.shot_seq
                g.bot_turn(room.players[g.current_ball()["owner"]])
                shots += g.shot_seq != seq
            assert g.phase == "finished", f"{mode} bot match stalled after {shots} shots"
    finally:
        C.time.monotonic = real
    print("✓ Bot matches finish (Quick, Golf, Backyard)")


def test_registered_in_catalogue():
    assert "croquet" in GAMES
    info = Croquet.info()
    assert info["id"] == "croquet"
    assert info["min"] == 1 and info["max"] == 6
    assert "poison" in Croquet.settings_schema
    print("✓ Game catalogue registration verified")


if __name__ == "__main__":
    test_registered_in_catalogue()
    test_deterministic_physics()
    test_momentum_conservation()
    test_anti_tunneling_wicket_and_stake()
    test_directional_and_partial_wicket_scoring()
    test_bonus_strokes_roquet_and_croquet_shot()
    test_out_of_bounds_replacement()
    test_golf_croquet_mode()
    test_practice_and_ai_difficulties()
    test_refined_hoop_geometry_and_glancing_collisions()
    test_poison_activation_and_classic_toggle()
    test_poison_collisions_and_turn_skipping()
    test_poison_wicket_stake_and_simultaneous_draw()
    test_ball_in_jaws_completes_next_stroke()
    test_croquet_shot_must_move_partner()
    test_poison_spares_partner_ball()
    test_bot_playing_lines()
    test_bots_finish_matches()
    print("\nALL CROQUET RULES & PHYSICS TESTS PASSED!")
