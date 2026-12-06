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
    apply_move,
    clone_cubies,
    face_progress,
    is_solved,
    make_scramble,
    simplify_moves,
    solved_cubies,
)

testkit.seasoned_players()


def check_cube_math():
    for n, expected_cubies, expected_stickers in ((3, 26, 54), (2, 8, 24)):
        c = solved_cubies(n)
        assert len(c) == expected_cubies, f"{n}x{n}: expected {expected_cubies} cubies, got {len(c)}"
        assert sum(len(x["s"]) for x in c) == expected_stickers
        assert is_solved(c)
        done, total = face_progress(c, n)
        assert done == total

        # Order-4 and inverse properties on all axes and layers
        layers = (-1, 0, 1) if n == 3 else (-1, 1)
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

    # Orientation-independent solved check: rotate entire 3x3 cube around Y by turning all 3 layers
    c = solved_cubies(3)
    for lay in (-1, 0, 1):
        apply_move(c, "y", lay, 1)
    assert is_solved(c), "Whole-cube rotation should still be solved"

    # Scramble + exact reverse always solves
    rng = random.Random(42)
    for n in (2, 3):
        scr = make_scramble(n, 20, rng)
        c = solved_cubies(n)
        for ax, lay, d in scr:
            apply_move(c, ax, lay, d)
        assert not is_solved(c)
        for ax, lay, d in reversed(scr):
            apply_move(c, ax, lay, -d)
        assert is_solved(c)

    # Simplify moves cancels inverses, triples, and parallel-axis commutations
    assert simplify_moves([["x", 1, 1], ["x", 1, -1]]) == []
    assert simplify_moves([["y", 1, 1], ["y", 1, 1], ["y", 1, 1]]) == [["y", 1, -1]]
    assert simplify_moves([["z", 1, 1], ["z", -1, 1], ["z", 1, -1]]) == [["z", -1, 1]]
    print("ok   cube math invariants (2x2 & 3x3)")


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


if __name__ == "__main__":
    check_cube_math()
    check_solo_game_and_hints()
    check_clean_solve_and_badges()
    check_2x2_and_daily_and_bots()
    print("\nall ok")
