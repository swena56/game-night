"""Feedback #1043: pinball bots read the ball instead of pulsing blindly; #1047: the mission stat names its shot."""
from pathlib import Path
import random
import sys
import unittest

sys.path.insert(0, str(Path(__file__).resolve().parent.parent))
from games.pinball import Pinball, Table


class Frames:
    frames = 0


class PinballBot(unittest.TestCase):
    def held(self, table, level="normal"):
        return Pinball.bot_held(Frames(), table, level)

    def test_plunger_pull_lands_in_the_skill_band(self):
        random.seed(3)
        table = Table()
        low, high = table.layout.skill_charge
        pulls = 0
        while self.held(table, "hard") == 4:
            table.input(4, 0, pulls / 60)
            for _ in range(4):
                table.step()
            pulls += 1
            self.assertLess(pulls, 200)
        self.assertTrue(low <= table.charge <= high + 8, table.charge)

    def test_flips_the_side_the_ball_is_coming_down_on(self):
        (lx, ly, *_), (rx, ry, *_) = Table().layout.flippers[:2]
        left = Table(staged=False, x=lx + .9, y=ly - .1, vx=0, vy=6)
        right = Table(staged=False, x=rx - .9, y=ry - .1, vx=0, vy=6)
        self.assertEqual(self.held(left, "hard"), 1)
        self.assertEqual(self.held(right, "hard"), 2)

    def test_no_flip_for_a_ball_going_up_or_far_away(self):
        (lx, ly, *_), _ = Table().layout.flippers[:2]
        self.assertEqual(self.held(Table(staged=False, x=lx + .9, y=ly - .1, vx=0, vy=-8), "hard"), 0)
        self.assertEqual(self.held(Table(staged=False, x=5, y=6, vx=0, vy=4), "hard"), 0)

    def test_a_swing_lets_go_to_re_arm(self):
        (lx, ly, *_), _ = Table().layout.flippers[:2]
        table = Table(staged=False, x=lx + .9, y=ly - .1, vx=0, vy=6)
        seen = [self.held(table, "hard") for _ in range(20)]
        self.assertIn(0, seen[1:], seen)       # not held for ever
        self.assertGreater(seen.count(1), 5, seen)

    def test_mission_stat_names_its_shot(self):
        table = Table()
        table.start_mission()
        mission = table.public()[-1]["mission"]
        self.assertEqual(mission[4], table.rules.missions[table.mission][1])


if __name__ == "__main__":
    unittest.main()
