"""Run with python3 tests/switchyard_rules.py."""
import pickle
import sys
import unittest
from pathlib import Path
from unittest.mock import patch

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

import server
from games.base import GameError
from games.switchyard import PARTY_GOAL, RUSH_ENTRIES, TOTAL, WAVES, routes_open, rush_spec
import random


class SwitchyardRules(unittest.TestCase):
    def setUp(self):
        self.clock = patch("time.time", return_value=1_000_000)
        self.now = self.clock.start()
        self.addCleanup(self.clock.stop)
        self.room = server.Room("RAIL")
        self.player = self.room.add_player("Dispatcher")
        self.room.switch_game("switchyard")
        self.room.settings["rules"] = "classic"

    def act(self, action_type, player=None, **payload):
        self.room.no_bump = False
        self.room.act(player or self.player, {"type": action_type, "gameNo": self.room.game_no, **payload})

    def tick(self):
        game = self.room.game
        self.now.return_value = game.next_beat
        return game.frame(self.now.return_value)

    def _build_full_sorter_yard(self, partner=None):
        """Build a fully automated 4-depot sorter network for 1-entry waves (2,0) -> depots 0,1,3,4."""
        self.act("reset_yard", starter=False)
        # Spine down col 2: (2,0) -> (2,1) -> (2,2) -> (2,3)
        self.act("place_tile", x=2, y=0, kind="track", dir="S")
        self.act("place_tile", x=2, y=1, kind="sorter", dir="S", branch="W", shapes=[0, 1])
        self.act("place_tile", x=2, y=2, kind="track", dir="E", player=partner)
        # West wing: (1,1) sorts Circle(0) W to col 0, Diamond(1) S to col 1
        self.act("place_tile", x=1, y=1, kind="sorter", dir="S", branch="W", shapes=[0])
        self.act("place_tile", x=0, y=1, kind="track", dir="S")
        for y in (2, 3, 4):
            self.act("place_tile", x=0, y=y, kind="track", dir="S")
            self.act("place_tile", x=1, y=y, kind="track", dir="S")
        # East wing: (3,2) sorts Triangle(2) S to col 3, Square(3) E to col 4
        self.act("place_tile", x=3, y=2, kind="sorter", dir="S", branch="E", shapes=[3], player=partner)
        self.act("place_tile", x=4, y=2, kind="track", dir="S")
        for y in (3, 4):
            self.act("place_tile", x=3, y=y, kind="track", dir="S")
            self.act("place_tile", x=4, y=y, kind="track", dir="S")

    def test_automated_sorters_deliver_wave_and_team_wins(self):
        partner = self.room.add_player("Engineer")
        self.room.settings["rules"] = "party"
        self.room.start()
        game = self.room.game
        watcher = self.room.add_player("Watcher")
        self.assertFalse(self.room.view(watcher)["switchyard"]["canEdit"])
        self.assertEqual(game.stage, "build")

        self._build_full_sorter_yard(partner=partner)
        self.act("dispatch")
        self.assertEqual(game.stage, "running")
        while game.wave == 0 and self.room.phase == "playing":
            self.tick()
        self.assertEqual(game.delivered, 6)
        self.assertEqual(game.strikes, 0)
        self.assertEqual(game.wave, 1)
        self.assertEqual(game.stage, "build")

        # Wave 2 has rocks at (0,2) and (4,2); route around them using row 1 & row 3!
        self.act("place_tile", x=0, y=1, kind="track", dir="E")
        self.act("place_tile", x=1, y=1, kind="sorter", dir="S", branch="W", shapes=[0])
        # Actually col 0 row 2 is a rock, so send Circle down col 1 -> (1,3) -> W -> (0,3) -> (0,4)!
        self.act("place_tile", x=1, y=1, kind="track", dir="S")
        self.act("place_tile", x=1, y=2, kind="track", dir="S")
        self.act("place_tile", x=1, y=3, kind="sorter", dir="S", branch="W", shapes=[0])
        self.act("place_tile", x=0, y=3, kind="track", dir="S")
        # Col 4 row 2 is a rock, so send Square down col 3 -> (3,3) -> E -> (4,3) -> (4,4)!
        self.act("place_tile", x=3, y=2, kind="track", dir="S")
        self.act("place_tile", x=3, y=3, kind="sorter", dir="S", branch="E", shapes=[3])
        self.act("place_tile", x=4, y=3, kind="track", dir="S")
        self.act("dispatch")
        while game.wave == 1 and self.room.phase == "playing":
            self.tick()
        self.assertEqual(game.delivered, 14)
        self.assertEqual(game.strikes, 0)
        self.assertEqual(game.wave, 2)

        # Wave 3 has dual entries (1,0), (3,0) and rocks at (2,1), (0,3), (4,3), (2,4).
        # Clear row 0-2 central spine and build a dual-entry bridge crossover at (2,2)!
        for pos in ((2, 0), (2, 2), (1, 1), (3, 2), (1, 3), (3, 3), (0, 1), (4, 2)):
            self.act("remove_tile", x=pos[0], y=pos[1])
        # Entry A (1,0): Circle/Diamond -> S, Triangle/Square -> S to (1,2) -> E across bridge (2,2)!
        self.act("place_tile", x=1, y=0, kind="track", dir="S")
        self.act("place_tile", x=1, y=1, kind="track", dir="S")
        self.act("place_tile", x=1, y=2, kind="sorter", dir="S", branch="E", shapes=[2, 3])
        # Entry B (3,0): S -> (3,1) -> Circle/Diamond go W across bridge (2,2)? Wait: bridge is N/S & E/W!
        # Send Entry B S to (3,1) -> (3,2) -> (3,3) for Triangle/Square; or (3,1) W -> (2,1) is rock, so use (3,0) -> (3,1) -> (3,2)!
        # Let's send Entry A (1,0) S -> (1,2) E->(2,2)->(3,2)S; and Entry B (3,0) -> (4,0)->(4,1)->(4,2)->... wait (4,3) is rock!
        # Let's send Entry B (3,0) S -> (3,1) S -> (3,2): wait (1,2) and (3,1) both converge if we use bridge at (2,2) N/S vs E/W!
        # Bridge at (2,2): E/W carries Entry A's [2,3] from (1,2) -> (3,2) -> (3,3)!
        # Entry B (3,0) goes W to (2,0) -> S? (2,1) is rock. So Entry B goes (3,0) S -> (3,1) S -> (3,2) S -> (3,3):
        # Put Signal at (3,2) or put Circle/Diamond from Entry B at (3,1) -> E (4,1) -> (4,2) -> W? No, (3,3) -> (2,3) -> (1,3)!
        # Even simpler: Entry B (3,0) -> (3,1) sorter: [0,1] go S? Wait: (3,3) -> (2,3) W -> (1,3) sorter [0] W!
        # Let's wire:
        # Entry A (1,0) S -> (1,1) S -> (1,2) sorter([2,3] -> E, [0,1] -> S)
        # (1,3) sorter([0] -> W? (0,3) is rock! Wait: (0,4) needs (1,4)->W or (0,2)->S->(0,3) is rock, so (1,4) W -> (0,4)!)
        self.act("place_tile", x=1, y=3, kind="track", dir="S")
        self.act("place_tile", x=1, y=4, kind="sorter", dir="S", branch="W", shapes=[0])
        self.act("place_tile", x=0, y=4, kind="track", dir="S")
        # Cross bridge at (2,2) E -> (3,2)
        self.act("place_tile", x=2, y=2, kind="bridge")
        self.act("place_tile", x=3, y=0, kind="track", dir="S")
        self.act("place_tile", x=3, y=1, kind="track", dir="S")
        self.act("place_tile", x=3, y=2, kind="signal", dir="S")
        self.act("place_tile", x=3, y=3, kind="sorter", dir="S", branch="W", shapes=[0, 1])
        self.act("place_tile", x=2, y=3, kind="track", dir="W")
        self.act("place_tile", x=3, y=4, kind="sorter", dir="S", branch="E", shapes=[3])
        self.act("place_tile", x=4, y=4, kind="track", dir="S")
        self.act("dispatch")
        while self.room.phase == "playing":
            self.tick()
        self.assertGreaterEqual(game.delivered, PARTY_GOAL)
        self.assertTrue(game.won)
        self.assertEqual(self.player.wins, 1)
        self.assertEqual(partner.wins, 1)
        self.assertEqual(watcher.wins, 0)

        self.room.act(self.player, {"type": "rematch"})
        fresh = self.room.game
        self.assertEqual((fresh.wave, fresh.delivered, fresh.strikes, fresh.trains), (0, 0, 0, []))
        self.assertEqual(TOTAL, 24)

    def test_bridge_allows_crossing_without_collision(self):
        self.room.start()
        game = self.room.game
        game.wave = 2
        game.setup_wave()
        self.act("reset_yard", starter=False)
        # Put a bridge at (2, 2); send one train S through (2,2) -> (2,3) -> (1,3) -> (1,4) (depot 1)
        # and one train E through (2,2) -> (3,2) -> (3,3) -> (3,4) (depot 2)
        self.act("place_tile", x=2, y=2, kind="bridge")
        self.act("place_tile", x=2, y=3, kind="track", dir="W")
        self.act("place_tile", x=1, y=3, kind="track", dir="S")
        self.act("place_tile", x=1, y=4, kind="track", dir="S")
        self.act("place_tile", x=3, y=2, kind="track", dir="S")
        self.act("place_tile", x=3, y=3, kind="track", dir="S")
        self.act("place_tile", x=3, y=4, kind="track", dir="S")
        # (2,1) is rock in wave 3, so use wave 2 (index 1) where (2,1) is open and (3,2),(3,3),(3,4) are open!
        game.wave = 1
        game.setup_wave()
        self.act("place_tile", x=2, y=1, kind="track", dir="S")
        self.act("place_tile", x=1, y=2, kind="track", dir="E")
        game.trains = [
            {"id": 100, "target": 1, "x": 2, "y": 1, "from": "N", "held": False},
            {"id": 101, "target": 2, "x": 1, "y": 2, "from": "W", "held": False},
        ]
        game.stage = "running"
        game.beat = 99
        game.spawned = len(game.wave_spawns)
        game.step(self.now.return_value)
        # Both trains are on the bridge (2,2) at the same time without colliding!
        self.assertEqual(len(game.trains), 2)
        self.assertTrue(all(t["x"] == 2 and t["y"] == 2 for t in game.trains))
        self.assertEqual(game.strikes, 0)
        while self.room.phase == "playing" and game.trains:
            game.step(self.now.return_value)
        self.assertEqual(game.delivered, 2)
        self.assertEqual(game.strikes, 0)

    def test_splitter_and_manual_switch_and_signal_hold(self):
        self.room.start()
        game = self.room.game
        self.act("reset_yard", starter=False)
        self.act("place_tile", x=2, y=0, kind="splitter", dir="S", branch="E")
        self.act("place_tile", x=2, y=1, kind="switch", dir="S", branch="W")
        self.act("place_tile", x=3, y=0, kind="track", dir="S")
        # Test switch toggle
        self.assertEqual(game.grid[(2, 1)]["state"], 0)
        self.act("toggle_switch", x=2, y=1)
        self.assertEqual(game.grid[(2, 1)]["state"], 1)
        # Test signal holds train when two trains converge on (2,2)
        self.act("place_tile", x=1, y=2, kind="signal", dir="E")
        self.act("place_tile", x=2, y=1, kind="track", dir="S")
        self.act("place_tile", x=2, y=2, kind="track", dir="S")
        game.trains = [
            {"id": 1, "target": 0, "x": 2, "y": 1, "from": "N", "held": False},
            {"id": 2, "target": 1, "x": 1, "y": 2, "from": "W", "held": False},
        ]
        game.stage = "running"
        game.beat = 99
        game.spawned = len(game.wave_spawns)
        game.step(self.now.return_value)
        by_id = {t["id"]: t for t in game.trains}
        self.assertEqual((by_id[1]["x"], by_id[1]["y"]), (2, 2))
        self.assertEqual((by_id[2]["x"], by_id[2]["y"]), (1, 2))
        self.assertTrue(by_id[2]["held"])
        self.assertEqual(game.strikes, 0)

    def test_budget_rocks_and_permissions(self):
        self.room.start()
        game = self.room.game
        watcher = self.room.add_player("Watcher")
        with self.assertRaises(GameError):
            self.act("place_tile", player=watcher, x=0, y=0, kind="track")
        with self.assertRaisesRegex(GameError, "rock"):
            self.act("place_tile", x=2, y=4, kind="track")
        with self.assertRaisesRegex(GameError, "No bridges"):
            self.act("place_tile", x=0, y=0, kind="bridge")
        # Placing and removing refunds inventory
        before = game.inventory()["track"]
        self.act("place_tile", x=0, y=0, kind="track", dir="S")
        self.assertEqual(game.inventory()["track"], before - 1)
        self.act("remove_tile", x=0, y=0)
        self.assertEqual(game.inventory()["track"], before)

    def test_pause_restore_and_speed_toggle(self):
        self.room.start()
        game = self.room.game
        self.act("dispatch")
        self.assertAlmostEqual(game.beat_length(), 1.2)
        self.act("set_speed", fast=True)
        self.assertAlmostEqual(game.beat_length(), 0.6)
        self.now.return_value += 0.3
        self.room.pause(self.player)
        self.assertFalse(game.frame(game.next_beat + 10))
        saved = pickle.dumps(self.room)
        self.now.return_value += 20
        restored = pickle.loads(saved)
        player = restored.players[self.player.id]
        self.assertAlmostEqual(restored.view(player)["switchyard"]["timeLeft"], 0.3, places=4)
        self.now.return_value += 10
        restored.resume(player)
        self.assertAlmostEqual(restored.game.next_beat - self.now.return_value, 0.3, places=4)

    def test_start_requires_humans(self):
        self.room.switch_game("unmask")
        self.room.add_bot("hard")
        self.room.switch_game("switchyard")
        self.assertFalse(self.room.fits("switchyard"))
        with self.assertRaisesRegex(GameError, "Remove computer players"):
            self.room.start()
        bot = next(p for p in self.room.seated() if p.bot)
        self.room.remove_bot(self.player, bot.id)
        self.assertTrue(self.room.fits("switchyard"))
        self.room.start()
        self.assertEqual(self.room.game.crew, {self.player.id})

    def test_classic_three_strikes_ends_game(self):
        self.room.start()
        game = self.room.game
        self.act("reset_yard", starter=False)
        self.act("dispatch")
        while self.room.phase == "playing":
            self.tick()
        self.assertEqual(game.strikes, 3)
        self.assertFalse(game.won)
        self.assertEqual(self.room.history[-1]["teamWinnerIds"], [])

    def _run_wave(self, game):
        """Dispatch and run the current wave out as a perfect yard: every train on the board is delivered."""
        for ex, ey in game.spec()["entries"]:
            game.grid[(ex, ey)] = {"kind": "track", "dir": "S"}
        self.act("dispatch")
        wave = game.wave
        while game.wave == wave and self.room.phase == "playing":
            game.delivered += len(game.trains)
            game.trains = []
            self.tick()

    def test_rush_hour_keeps_going_until_three_strikes(self):
        self.room.settings["rules"] = "rush"
        self.room.start()
        game = self.room.game
        self.assertTrue(game.rush)
        view = self.room.view(self.player)["switchyard"]
        self.assertIsNone(view["waves"])
        self.assertIsNone(view["total"])
        for _ in range(len(WAVES) + 3):       # the standard three, then three rush waves
            self._run_wave(game)
        self.assertEqual(self.room.phase, "playing")
        self.assertEqual(game.wave, len(WAVES) + 3)
        self.assertEqual(game.strikes, 0)
        view = self.room.view(self.player)["switchyard"]
        self.assertEqual(view["rushWave"], 4)
        self.assertLess(view["beatLength"], WAVES[-1]["beat"])
        self.assertTrue(any("Rush wave" in line["text"] for line in self.room.log))
        delivered = game.delivered
        self.assertGreater(delivered, TOTAL)
        # an empty yard: every train of the next wave derails, the third ends it
        game.grid = {tuple(pos): {"kind": "rock"} for pos in game.spec()["rocks"]}
        self.act("dispatch")
        while self.room.phase == "playing":
            self.tick()
        self.assertGreaterEqual(game.strikes, 3)  # both entries can miss on the same beat
        self.assertTrue(game.won)                 # past the standard yard counts as a crew win
        self.assertEqual(self.room.switch_rush_best, delivered)
        self.assertIn(f"{delivered} delivered", self.room.history[-1]["result"] if "result" in self.room.history[-1]
                      else str(self.room.history[-1]))

    def test_rush_hour_early_shutdown_is_a_loss(self):
        self.room.settings["rules"] = "rush"
        self.room.start()
        self.act("reset_yard", starter=False)
        self.act("dispatch")
        while self.room.phase == "playing":
            self.tick()
        self.assertFalse(self.room.game.won)

    def test_rush_waves_get_busier_and_rocks_never_seal_a_depot(self):
        rng = random.Random(7)
        rocks = list(WAVES[-1]["rocks"])
        last = rush_spec(1, rng, rocks)
        for k in range(2, 12):
            spec = rush_spec(k, rng, rocks)
            self.assertGreaterEqual(len(spec["spawns"]), len(last["spawns"]))
            self.assertLessEqual(spec["beat"], last["beat"])
            self.assertGreaterEqual(spec["beat"], 0.5)
            last = spec
        self.assertTrue(routes_open(WAVES[-1]["rocks"]))
        self.assertFalse(routes_open(list(WAVES[-1]["rocks"]) + [(0, 4), (1, 4), (1, 3), (0, 2), (1, 2)]))
        # the game's own rockfalls keep every entry joined to every depot
        self.room.settings["rules"] = "rush"
        self.room.start()
        game = self.room.game
        for w in range(len(WAVES), len(WAVES) + 12):
            game.wave = w
            game.setup_wave()
            self.assertTrue(routes_open(game.spec()["rocks"]))
            self.assertLessEqual(len(game.spec()["rocks"]), 7)
            for ex, ey in RUSH_ENTRIES:
                self.assertNotIn((ex, ey), [tuple(r) for r in game.spec()["rocks"]])


if __name__ == "__main__":
    unittest.main()
