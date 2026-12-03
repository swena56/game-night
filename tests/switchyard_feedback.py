"""Switchyard feedback #1367–#1377, #2078–#2094, #2194. Run with python3 tests/switchyard_feedback.py."""
import sys
import unittest
from pathlib import Path
from unittest.mock import patch

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

import server
from games.base import GameError
from games.switchyard import CRASH_FRAMES, WORK_BEATS, EXPRESS_DUE, LOST_BEATS, PARTY_GOAL, SANDBOX_PARTS, STALL_BEATS, WAVES


class SwitchyardFeedback(unittest.TestCase):
    def setUp(self):
        self.clock = patch("time.time", return_value=1_000_000)
        self.now = self.clock.start()
        self.addCleanup(self.clock.stop)
        self.room = server.Room("YARD")
        self.player = self.room.add_player("Dispatcher")
        self.room.switch_game("switchyard")
        self.room.settings["rules"] = "classic"

    def act(self, action_type, player=None, **payload):
        self.room.no_bump = False
        self.room.act(player or self.player, {"type": action_type, "gameNo": self.room.game_no, **payload})

    def start(self, rules="classic", **settings):
        self.room.settings["rules"] = rules
        self.room.settings.update(settings)
        self.room.start()
        game = self.room.game
        self.act("reset_yard", starter=False)
        return game

    def run_trains(self, game, trains):
        """Put trains on the board mid-wave with nothing left to spawn."""
        game.trains = [{"from": "N", "held": False, **t} for t in trains]
        game.stage = "running"
        game.beat = 99
        game.spawned = len(game.wave_spawns)

    def test_chained_signals_hold_in_any_order(self):
        # #2078: a trailing signal listed before the leading one used to crash into the held train
        game = self.start()
        for y in (1, 2):
            game.grid[(0, y)] = {"kind": "signal", "dir": "S"}
        game.grid[(0, 3)] = {"kind": "track", "dir": "S"}
        game.grid[(1, 3)] = {"kind": "track", "dir": "W"}
        # (0,2)'s train waits for the one entering (0,3) from the east; (0,1)'s train is listed first
        self.run_trains(game, [{"id": 1, "target": 0, "x": 0, "y": 1}, {"id": 2, "target": 0, "x": 0, "y": 2},
                               {"id": 3, "target": 0, "x": 1, "y": 3, "from": "E"}])
        game.step(0)
        self.assertEqual(game.strikes, 0)
        pos = {t["id"]: (t["x"], t["y"], t["held"]) for t in game.trains}
        self.assertEqual(pos[1], (0, 1, True))
        self.assertEqual(pos[2], (0, 2, True))
        self.assertEqual(pos[3][:2], (0, 3))

    def test_signal_into_a_bridge_ignores_the_crossing_axis(self):
        # #2079: a train sitting on a bridge's N/S line doesn't block a signal sending a train along E/W
        game = self.start()
        game.grid[(2, 2)] = {"kind": "bridge"}
        game.grid[(2, 1)] = {"kind": "signal", "dir": "S"}
        game.grid[(1, 2)] = {"kind": "signal", "dir": "E"}
        game.grid[(2, 3)] = {"kind": "signal", "dir": "S"}
        game.grid[(2, 4)] = {"kind": "rock"}       # (2,3)'s train is stuck behind a held signal: make it a held one
        game.grid[(3, 2)] = {"kind": "track", "dir": "S"}
        # train 1 sits held on the bridge's N/S line (its own next cell is a held signal train)
        self.run_trains(game, [{"id": 1, "target": 0, "x": 2, "y": 2, "from": "N"},
                               {"id": 2, "target": 0, "x": 2, "y": 3, "from": "N"},
                               {"id": 3, "target": 0, "x": 1, "y": 2, "from": "W"}])
        game.grid[(2, 2)] = {"kind": "bridge"}
        held = game._blocked(game.trains[2], (2, 2), "E", [], {(2, 2): game.trains[0]})
        self.assertFalse(held)
        self.assertTrue(game._blocked(game.trains[2], (2, 2), "E", [], {(2, 2): {"from": "W"}}))

    def test_head_on_swap_is_a_collision(self):
        # #1367
        game = self.start()
        game.grid[(1, 1)] = {"kind": "track", "dir": "E"}
        game.grid[(2, 1)] = {"kind": "track", "dir": "W"}
        self.run_trains(game, [{"id": 1, "target": 0, "x": 1, "y": 1, "from": "W"},
                               {"id": 2, "target": 1, "x": 2, "y": 1, "from": "E"}])
        game.step(0)
        self.assertEqual(game.trains, [])
        self.assertEqual(game.strikes, 2)
        self.assertEqual({e["reason"] for e in game.events}, {"collision"})

    def test_a_stuck_signal_and_a_looping_ring_are_cleared_with_strikes(self):
        # #1367 / #2097: a ring of signals keeps four trains turning for ever, and a fifth train waiting at a signal
        # to join it never gets a gap: neither may keep the wave from ending
        game = self.start("party")
        ring = {(1, 1): "E", (2, 1): "S", (2, 2): "W", (1, 2): "N"}
        for pos, d in ring.items():
            game.grid[pos] = {"kind": "signal", "dir": d}
        game.grid[(0, 1)] = {"kind": "signal", "dir": "E"}
        self.run_trains(game, [{"id": i, "target": 0, "x": x, "y": y} for i, (x, y) in enumerate(ring)] +
                        [{"id": 9, "target": 0, "x": 0, "y": 1, "from": "W"}])
        for _ in range(3):
            game.step(0)
        waiting = next(t for t in game.trains if t["id"] == 9)
        self.assertEqual((waiting["held"], waiting["wait"]), (True, 3))
        self.assertTrue(any("waited 3 beats" in line["text"] for line in self.room.log))
        for _ in range(STALL_BEATS - 3):
            game.step(0)
        self.assertNotIn(9, [t["id"] for t in game.trains])
        self.assertEqual(game.wave_stats["stalled"], 1)
        self.assertEqual(len(game.trains), 4)                     # the ring never stopped turning
        for _ in range(LOST_BEATS):
            if not game.trains:
                break
            game.step(0)
        self.assertEqual(game.trains, [])
        self.assertEqual(game.strikes, 5)
        self.assertEqual([e["reason"] for e in game.events][-4:], ["lost"] * 4)
        self.assertEqual(game.wave, 1)                            # and the wave could end

    def test_same_beat_events_all_reach_the_view(self):
        # #2080: two arrivals on one beat
        game = self.start()
        for col in (0, 1):
            game.grid[(col, 4)] = {"kind": "track", "dir": "S"}
        self.run_trains(game, [{"id": 1, "target": 0, "x": 0, "y": 4}, {"id": 2, "target": 0, "x": 1, "y": 4}])
        game.mirror = 0
        game.step(0)
        events = self.room.view(self.player)["switchyard"]["events"]
        self.assertEqual([e["correct"] for e in events], [True, False])
        self.assertEqual(len({e["seq"] for e in events}), 2)

    def test_tiles_under_a_train_are_protected_mid_wave(self):
        # #1369 / #2081
        game = self.start()
        game.grid[(2, 0)] = {"kind": "track", "dir": "S"}
        game.grid[(2, 1)] = {"kind": "track", "dir": "S"}
        self.act("dispatch")
        self.assertTrue(game.train_at((2, 0)))
        with self.assertRaisesRegex(GameError, "train is on that tile"):
            self.act("remove_tile", x=2, y=0)
        with self.assertRaisesRegex(GameError, "train is on that tile"):
            self.act("place_tile", x=2, y=0, kind="signal", dir="S")
        self.act("place_tile", x=2, y=0, kind="track")           # rotating it is still a hot-patch
        self.assertEqual(game.grid[(2, 0)]["dir"], "W")
        self.act("remove_tile", x=2, y=1)                        # nobody on this one

    def test_rotating_keeps_a_custom_branch(self):
        # #2082
        game = self.start()
        self.act("place_tile", x=1, y=1, kind="sorter", dir="S", branch="W", shapes=[1])
        self.act("configure_tile", x=1, y=1, branch="N")
        self.act("place_tile", x=1, y=1, kind="sorter")          # tap again: rotate the whole tile
        self.assertEqual((game.grid[(1, 1)]["dir"], game.grid[(1, 1)]["branch"]), ("W", "E"))
        self.act("configure_tile", x=1, y=1, dir="E")            # main onto the branch: the two swap
        self.assertEqual((game.grid[(1, 1)]["dir"], game.grid[(1, 1)]["branch"]), ("E", "W"))

    def test_undo_steps_back_through_build_edits_and_a_reset(self):
        # #1377 / #2094 / #2194.15
        game = self.start()
        self.act("place_tile", x=0, y=0, kind="track", dir="S")
        self.act("place_tile", x=0, y=1, kind="track", dir="S")
        grid = dict(game.grid)
        self.act("reset_yard")
        self.assertNotIn((0, 0), game.grid)
        self.assertEqual(self.room.view(self.player)["switchyard"]["undo"], "reset the yard")
        self.act("undo")
        self.assertEqual(game.grid, grid)
        self.act("undo")
        self.assertNotIn((0, 1), game.grid)
        self.act("dispatch")
        with self.assertRaises(GameError):
            self.act("undo")

    def test_wave_one_reset_offers_the_starter_line(self):
        # #2083
        game = self.start()
        self.assertEqual([t["kind"] for t in game.grid.values()], ["rock"])
        self.act("reset_yard", starter=True)
        self.assertEqual(game.grid[(2, 1)]["kind"], "sorter")
        self.assertIn("starter", game.last_edit["text"])

    def test_test_run_plays_the_wave_on_a_copy(self):
        # #1377 / #2194.2
        game = self.start()
        game.mirror = 0
        self.act("reset_yard", starter=True)
        before = {k: dict(v) for k, v in game.grid.items()}
        self.act("test_run")
        test = self.room.view(self.player)["switchyard"]["test"]
        self.assertTrue(test["done"])
        self.assertEqual(test["sent"], len(WAVES[0]["spawns"]))
        self.assertEqual(test["delivered"] + test["missCount"], test["sent"])
        self.assertGreater(test["delivered"], 0)                  # the starter line sorts circles
        self.assertTrue(test["frames"][0]["t"])
        self.assertEqual((game.delivered, game.strikes, game.trains, game.stage), (0, 0, [], "build"))
        self.assertEqual(game.grid, before)
        self.act("place_tile", x=4, y=0, kind="track", dir="S")
        self.assertIsNone(self.room.view(self.player)["switchyard"]["test"])   # stale once the yard changes

    def test_party_ends_when_the_goal_is_out_of_reach(self):
        # #1370
        game = self.start("party")
        for _ in range(200):
            if self.room.phase != "playing":
                break
            if game.stage == "build":
                self.act("dispatch")
            self.now.return_value = game.next_beat
            game.frame(self.now.return_value)
        self.assertEqual(game.wave, 1)                            # wave 2's first miss makes 18 of 24 impossible
        self.assertEqual(game.strikes, 7)
        self.assertFalse(game.won)
        self.assertTrue(any("out of reach" in line["text"] for line in self.room.log))

    def test_next_wave_rocks_are_shown_and_crushed_tiles_reported(self):
        # #1372
        game = self.start()
        view = self.room.view(self.player)["switchyard"]
        self.assertEqual(sorted(map(tuple, view["nextRocks"])), [(0, 2), (4, 2)])
        game.grid[(0, 2)] = {"kind": "track", "dir": "S"}
        game.wave = 1
        game.setup_wave()
        self.assertEqual(game.grid[(0, 2)]["kind"], "rock")
        self.assertTrue(any("crushed 1 tile" in line["text"] for line in self.room.log))

    def test_rush_previews_its_rockfall(self):
        game = self.start("rush")
        for w in range(len(WAVES) - 1, len(WAVES) + 6):
            game.wave = w
            game.setup_wave()
            preview = {tuple(r) for r in self.room.view(self.player)["switchyard"]["nextRocks"]}
            game.wave = w + 1
            game.setup_wave()
            now = {tuple(r) for r in game.spec()["rocks"]}
            self.assertTrue(preview <= now)
            game.wave = w

    def test_sandbox_daily_and_relaxed(self):
        # #2194.1/.10/.14/.18
        game = self.start("sandbox", pace="relaxed")
        self.assertEqual(game.inventory()["bridge"], SANDBOX_PARTS)
        self.assertAlmostEqual(game.beat_length(), WAVES[0]["beat"] * 1.4)
        self.act("dispatch")
        for _ in range(40):
            self.now.return_value = game.next_beat
            game.frame(self.now.return_value)
        self.assertGreaterEqual(game.strikes, 3)
        self.assertEqual(self.room.phase, "playing")              # practice never strikes out
        self.assertIsNone(self.room.view(self.player)["switchyard"]["waves"])

        def daily_spawns():
            room = server.Room("DAY" + str(id(object())))
            p = room.add_player("Solo")
            room.switch_game("switchyard")
            room.settings["rules"] = "daily"
            room.start()
            room.game.wave = len(WAVES)
            room.game.setup_wave()
            return room.game.mirror, room.game.wave_spawns, room.view(p)["switchyard"]["daily"]
        a, b = daily_spawns(), daily_spawns()
        self.assertEqual(a, b)
        self.assertTrue(a[2])

    def test_express_trains_count_double_on_time(self):
        # #2194.16
        game = self.start("rush")
        game.wave = len(WAVES)
        game.setup_wave()
        self.assertEqual(len(game.express), 1)
        game.grid[(0, 4)] = {"kind": "track", "dir": "S"}
        self.run_trains(game, [{"id": 7, "target": 0, "x": 0, "y": 4, "express": True, "due": 100},
                               {"id": 8, "target": 0, "x": 0, "y": 3, "express": True, "due": 90}])
        game.grid[(0, 3)] = {"kind": "track", "dir": "S"}
        game.mirror = 0
        game.step(0)
        self.assertEqual(game.delivered, 2)
        game.step(0)                                              # beat 100 > due 90: an ordinary delivery
        self.assertEqual(game.delivered, 3)
        self.assertEqual(EXPRESS_DUE, 9)

    def test_wave_summary_and_thrifty_badge(self):
        # #2194.17 / #2194.20
        game = self.start()
        game.mirror = 0
        # circles only: col 0; a four-way sorter yard would be lavish. Send everything straight down a lean yard
        game.grid[(2, 0)] = {"kind": "track", "dir": "S"}
        self.act("dispatch")
        game.trains = []
        game.spawned = len(game.wave_spawns)
        game.delivered = len(game.wave_spawns)
        self.now.return_value = game.next_beat
        game.frame(self.now.return_value)
        summary = self.room.view(self.player)["switchyard"]["lastWave"]
        self.assertEqual(summary["wave"], 1)
        self.assertTrue(summary["perfect"])
        self.assertEqual(summary["parts"], 1)
        self.assertIn("thrifty", str(self.player.badges))

    def test_pings_mark_each_players_last_edit(self):
        # #1371
        partner = self.room.add_player("Engineer")
        game = self.start("party")
        self.act("place_tile", x=0, y=0, kind="track", dir="S")
        self.act("place_tile", player=partner, x=4, y=4, kind="track", dir="S")
        pings = {p["name"]: (p["x"], p["y"]) for p in self.room.view(self.player)["switchyard"]["pings"]}
        self.assertEqual(pings, {"Dispatcher": (0, 0), "Engineer": (4, 4)})
        self.assertTrue(all(p["color"] for p in self.room.view(self.player)["switchyard"]["pings"]))
        self.assertEqual(PARTY_GOAL, 18)
        self.assertIs(game, self.room.game)


    def test_work_crew_closes_a_tile_and_the_test_run_sees_it(self):
        # #2194.7 (practice yard: wrong depots don't strike the game out before the crew arrives)
        game = self.start("sandbox")
        game.wave = len(WAVES) + 1
        game.setup_wave()
        self.assertIsNotNone(game.work_plan)
        for x in (1, 3):
            for y in range(5):
                if game.grid.get((x, y), {}).get("kind") != "rock":
                    game.grid[(x, y)] = {"kind": "track", "dir": "S"}
        self.act("test_run")
        test = game.test
        self.act("dispatch")
        start = game.work_plan["start"]
        while game.beat < start and self.room.phase == "playing":
            self.now.return_value = game.next_beat
            game.frame(self.now.return_value)
        work = self.room.view(self.player)["switchyard"]["work"]
        self.assertTrue(work and work["active"])
        self.assertEqual(work["until"] - work["from"], WORK_BEATS)
        self.assertIn((work["x"], work["y"]), [(x, y) for x in (1, 3) for y in range(5)])
        self.assertTrue(any("work crew" in line["text"] for line in self.room.log))
        # a train rolling into the closed tile is a strike, and the dry run had the same crew
        game.trains = [{"id": 77, "target": 0, "x": work["x"], "y": work["y"] - 1, "from": "N", "held": False}] if work["y"] else []
        if game.trains:
            game.grid[(work["x"], work["y"] - 1)] = {"kind": "track", "dir": "S"}
            game.step(0)
            self.assertEqual(game.events[-1]["reason"], "work")
        self.assertIsNotNone(test)

    def test_a_crash_keeps_a_slow_motion_replay(self):
        # #2194.9
        game = self.start()
        game.grid[(1, 1)] = {"kind": "track", "dir": "E"}
        game.grid[(2, 1)] = {"kind": "track", "dir": "S"}
        game.grid[(3, 1)] = {"kind": "track", "dir": "W"}
        game.grid[(1, 0)] = {"kind": "track", "dir": "S"}
        game.grid[(3, 0)] = {"kind": "track", "dir": "S"}
        self.run_trains(game, [{"id": 1, "target": 0, "x": 1, "y": 0}, {"id": 2, "target": 1, "x": 3, "y": 0}])
        game.step(0)                       # both drop to row 2
        game.step(0)                       # and meet at (3,2)
        crash = self.room.view(self.player)["switchyard"]["crash"]
        self.assertIsNotNone(crash)
        self.assertLessEqual(len(crash["frames"]), CRASH_FRAMES + 1)
        self.assertEqual(crash["at"], [2, 1])
        self.assertEqual(sorted(t[0] for t in crash["frames"][-1]), [1, 2])   # both wrecks in the last frame

    def test_crew_recap_and_mvp(self):
        # #282/#288: who built the yard
        partner = self.room.add_player("Engineer")
        game = self.start("classic")
        self.act("place_tile", x=0, y=0, kind="track", dir="S")
        self.act("place_tile", player=partner, x=4, y=0, kind="track", dir="S")
        self.act("place_tile", player=partner, x=4, y=1, kind="track", dir="S")
        self.act("place_tile", player=partner, x=4, y=2, kind="track", dir="S")
        self.act("dispatch")
        while self.room.phase == "playing":
            self.now.return_value = game.next_beat
            game.frame(self.now.return_value)
        self.assertTrue(any("Crew MVP: Engineer" in line["text"] for line in self.room.log))
        self.assertEqual(game.crew_total[partner.id]["edits"], 3)

if __name__ == "__main__":
    unittest.main()
