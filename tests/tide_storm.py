"""Feedback #654: Tide Castles storm tide side-wave event in the last tide."""
import os
import random
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, ROOT)
import server  # noqa: E402
from games.tide import COLS, KEEP_ROW, ROWS, TIDES, WAVES, Tide, new_plot, run_tide  # noqa: E402


def check(ok, name, detail=""):
    print(f"{'ok  ' if ok else 'FAIL'} {name}{f'  ({detail})' if detail else ''}")
    assert ok, f"{name}: {detail}"


def test_storm_side_wave_physics():
    # A front wall in row 0 does not block a left-side wave from hitting the keep at (KEEP_ROW, 1).
    p_open = new_plot()
    p_open["keep"] = 1
    p_open["g"][0][1] = ("wall", 3)
    recs, _, _ = run_tide(p_open, [5], storm={"wave": 0, "side": "left"})
    check(recs[0]["keep"], "left storm wave bypasses front wall to hit keep", recs[0])
    check(recs[0]["dmg"] > 0, "left storm wave damages keep", recs[0])

    # Side walls along column 0 block the left storm wave from reaching keep at (KEEP_ROW, 1).
    p_side = new_plot()
    p_side["keep"] = 1
    for r in range(ROWS):
        p_side["g"][r][0] = ("wall", 3)
    recs2, _, _ = run_tide(p_side, [5], storm={"wave": 0, "side": "left"})
    check(not recs2[0]["keep"], "side wall along left lane blocks left storm wave", recs2[0])

    # Right storm wave enters from column COLS - 1.
    p_right = new_plot()
    p_right["keep"] = COLS - 1
    recs3, _, _ = run_tide(p_right, [4], storm={"wave": 0, "side": "right"})
    check(recs3[0]["keep"] and recs3[0]["dmg"] > 0, "right storm wave hits keep on right edge", recs3[0])


def test_storm_only_in_last_tide():
    room = server.Room("TEST")
    p0 = room.add_player("Ann")
    p1 = room.add_player("Bo")
    players = [p0, p1]
    g = Tide(room)
    g.start(players, random.Random(42))
    check(g.tide == 1 and g.storm is None, "tide 1 has no storm", (g.tide, g.storm))
    check(g.view(p0)["tide"]["storm"] is None, "view storm is None in tide 1")

    g.roll(0)
    g.stage = "between"
    g.after(100)
    check(g.tide == 2 and g.storm is None, "tide 2 has no storm", (g.tide, g.storm))

    g.roll(200)
    g.stage = "between"
    g.after(300)
    check(g.tide == TIDES and g.storm is not None, "last tide has storm event", (g.tide, g.storm))
    check(1 <= g.storm["wave"] < WAVES, "storm wave index in range", g.storm)
    check(g.storm["side"] in ("left", "right"), "storm side is left or right", g.storm)
    v = g.view(p0)["tide"]
    check(v["storm"] == g.storm, "view exposes storm forecast", v["storm"])

    g.roll(400)
    check(g.wave_history[-1]["storm"] == g.storm, "wave_history records storm", g.wave_history[-1].get("storm"))


if __name__ == "__main__":
    test_storm_side_wave_physics()
    test_storm_only_in_last_tide()
    print("\nall storm tide checks ok")
