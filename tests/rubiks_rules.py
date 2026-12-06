"""Rules & engine tests for Rubik's Cube (games/rubiks.py)."""
import os
import random
import sys

sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

import server
import tests.testkit as testkit
from games import GAMES
from games.base import GameError
from games.rubiks import (
    SUPPORTED_SIZES,
    apply_move,
    clone_cubies,
    coords_for,
    face_progress,
    is_solved,
    make_scramble,
    move_label,
    simplify_moves,
    solved_cubies,
)

testkit.seasoned_players()


def check_cube_math():
    expected = (
        (2, 8, 24),
        (3, 26, 54),
        (4, 56, 96),
        (5, 98, 150),
        (6, 152, 216),
        (7, 218, 294),
    )
    for n, expected_cubies, expected_stickers in expected:
        c = solved_cubies(n)
        assert len(c) == expected_cubies, f"{n}x{n}: expected {expected_cubies} cubies, got {len(c)}"
        assert sum(len(x["s"]) for x in c) == expected_stickers
        assert is_solved(c)
        done, total = face_progress(c, n)
        assert done == total

        # Order-4 and inverse properties on all axes and layers
        layers = coords_for(n)
        for ax in ("x", "y", "z"):
            for lay in layers:
                for d in (-1, 1):
                    snap = clone_cubies(c)
                    apply_move(c, ax, lay, d)
                    assert c != snap
                    apply_move(c, ax, lay, -d)
                    assert c == snap
                    for _ in range(4):
                        apply_move(c, ax, lay, d)
                    assert c == snap

        # Orientation-independent solved check: rotate entire cube around Y by turning all layers
        rot_c = solved_cubies(n)
        for lay in layers:
            apply_move(rot_c, "y", lay, 1)
        assert is_solved(rot_c), f"Whole-cube rotation should still be solved for {n}x{n}"

    # Scramble + exact reverse always solves for 2x2 through 7x7
    rng = random.Random(42)
    for n in SUPPORTED_SIZES:
        scr = make_scramble(n, 20, rng)
        c = solved_cubies(n)
        for ax, lay, d in scr:
            apply_move(c, ax, lay, d)
        assert not is_solved(c), f"{n}x{n} scramble unexpectedly solved"
        for ax, lay, d in reversed(scr):
            apply_move(c, ax, lay, -d)
        assert is_solved(c)

    # Move notation labels for outer, inner, and middle slices
    assert move_label("x", 1, -1, 3) == "R"
    assert move_label("x", 0, 1, 3) == "M"
    assert move_label("x", 3, -1, 4) == "R"
    assert move_label("x", 1, -1, 4) == "2R"
    assert move_label("x", -1, 1, 4) == "2L"
    assert move_label("y", 1, -1, 6) == "3U"
    assert move_label("z", 0, -1, 7) == "S"
    assert move_label("z", 2, -1, 7) == "2F"

    # Simplify moves cancels inverses, triples, and parallel-axis commutations
    assert simplify_moves([["x", 1, 1], ["x", 1, -1]]) == []
    assert simplify_moves([["y", 1, 1], ["y", 1, 1], ["y", 1, 1]]) == [["y", 1, -1]]
    assert simplify_moves([["z", 1, 1], ["z", -1, 1], ["z", 1, -1]]) == [["z", -1, 1]]
    print("ok   cube math invariants (2x2 through 7x7)")


def check_solo_game_and_hints():
    assert "rubiks" in GAMES
    r = server.Room("R1")
    p = r.add_player("Alice")
    r.switch_game("rubiks")
    r.settings["size"] = 3
    r.settings["scramble"] = "easy"
    r.settings["rounds"] = 1
    r.start()

    v = r.game.view(p)["rubiks"]
    assert v["n"] == 3
    assert len(v["cubies"]) == 26
    assert v["moves"] == 0
    assert not v["canUndo"]
    assert not v["done"]

    # Invalid move rejected
    try:
        r.game.act(p, {"type": "turn", "axis": "w", "layer": 1, "dir": 1})
        raise AssertionError("Expected GameError")
    except GameError:
        pass

    # Turn + undo + reset
    r.game.act(p, {"type": "turn", "axis": "y", "layer": 1, "dir": -1})
    assert r.game.view(p)["rubiks"]["moves"] == 1
    assert r.game.view(p)["rubiks"]["canUndo"]
    r.game.act(p, {"type": "undo"})
    assert r.game.view(p)["rubiks"]["moves"] == 0
    assert not r.game.view(p)["rubiks"]["canUndo"]

    r.game.act(p, {"type": "turn", "axis": "x", "layer": 1, "dir": 1})
    r.game.act(p, {"type": "reset"})
    assert r.game.view(p)["rubiks"]["moves"] == 0

    # Solve completely via hints
    for _ in range(30):
        if r.game.stage != "play":
            break
        r.game.act(p, {"type": "hint"})
    assert p.id in r.game.done, "Hints must solve the cube"
    assert r.game.stage == "reveal"
    # Advance reveal timeout -> finish_game
    r.game.on_timeout()
    assert r.phase == "over"
    assert r.winner == p.id
    print("ok   solo 3x3 turn/undo/reset/hint-solve lifecycle")


def check_clean_solve_and_badges():
    r = server.Room("R2")
    p = r.add_player("Speedy")
    r.switch_game("rubiks")
    r.settings["size"] = 3
    r.settings["scramble"] = "easy"
    r.start()

    # Reverse the scramble directly without hints
    for ax, lay, d in reversed(r.game.scramble):
        r.game.act(p, {"type": "turn", "axis": ax, "layer": lay, "dir": -d})
    assert p.id in r.game.done
    assert r.game.st[p.id]["hints"] == 0
    # Both speed (<60s on 3x3) and clean (0 hints) badges awarded
    earned = p.badges
    assert "rubiks:clean" in earned, f"Expected clean badge, got {earned}"
    assert "rubiks:speed" in earned, f"Expected speed badge, got {earned}"
    print("ok   pure solve & badges (speed + clean)")


def check_2x2_and_daily_and_bots():
    # 2x2 daily determinism
    r1 = server.Room("D1")
    p1 = r1.add_player("A")
    r1.switch_game("rubiks")
    r1.settings["size"] = 2
    r1.settings["daily"] = True
    r1.start()

    r2 = server.Room("D2")
    p2 = r2.add_player("B")
    r2.switch_game("rubiks")
    r2.settings["size"] = 2
    r2.settings["daily"] = True
    r2.start()

    assert r1.game.scramble == r2.game.scramble
    assert len(r1.game.view(p1)["rubiks"]["cubies"]) == 8

    # Multiplayer race with bot solving
    rb = server.Room("B1")
    h = rb.add_player("Host")
    bot = rb.add_player("Robo")
    bot.bot = "hard"
    rb.switch_game("rubiks")
    rb.settings["size"] = 2
    rb.settings["scramble"] = "easy"
    rb.settings["secs"] = 300
    rb.start()

    # Host solves immediately, bot solves via timeouts
    for ax, lay, d in reversed(rb.game.scramble):
        rb.game.act(h, {"type": "turn", "axis": ax, "layer": lay, "dir": -d})
    assert h.id in rb.game.done
    for _ in range(40):
        if rb.phase == "over":
            break
        rb.game.on_timeout()
    assert rb.phase == "over"
    assert bot.id in rb.game.done
    print("ok   2x2 mode, daily seed determinism, and bot race")


def check_default_2x2_and_big_cubes():
    # Default cube size must be 2x2
    r0 = server.Room("DEF")
    p0 = r0.add_player("DefaultPlayer")
    r0.switch_game("rubiks")
    assert r0.settings["size"] == 2, f"Expected default size 2, got {r0.settings['size']}"
    r0.start()
    v0 = r0.game.view(p0)["rubiks"]
    assert v0["n"] == 2
    assert len(v0["cubies"]) == 8

    # 4x4, 5x5, 6x6, 7x7 full hint-solve lifecycle
    for n, expected_cubies in ((4, 56), (5, 98), (6, 152), (7, 218)):
        r = server.Room(f"N{n}")
        p = r.add_player(f"Solver{n}")
        r.switch_game("rubiks")
        r.settings["size"] = n
        r.settings["scramble"] = "easy"
        r.start()
        v = r.game.view(p)["rubiks"]
        assert v["n"] == n
        assert len(v["cubies"]) == expected_cubies
        for _ in range(len(r.game.scramble) + 5):
            if r.game.stage != "play":
                break
            r.game.act(p, {"type": "hint"})
        assert p.id in r.game.done, f"{n}x{n}: hints must solve the cube"
    print("ok   default 2x2 and 4x4/5x5/6x6/7x7 hint-solve lifecycles")


if __name__ == "__main__":
    check_cube_math()
    check_solo_game_and_hints()
    check_clean_solve_and_badges()
    check_2x2_and_daily_and_bots()
    check_default_2x2_and_big_cubes()
    print("\nall ok")
