"""Torchworn: a turn-based 3D roguelike inspired by Shattered Pixel Dungeon.

The deterministic turn-based roguelike simulation, Three.js miniature diorama renderer,
and IndexedDB persistence run locally in the browser (built from shattered-dungeon/).
This module registers the game in Game Night, provides seeded/daily runs, tracks
player floor progress, score, and outcomes in the room log and scoreboard, and supports
solo play or multi-player seeded races.
"""
import datetime
import random
import time

from .base import Game, GameError


def daily_seed():
    today = datetime.date.today().isoformat()
    return f"SPD-{today}"


class ShatteredDungeon(Game):
    id = "shattered"
    category = "strategy"
    name = "Torchworn"
    icon = "⚔️"
    blurb = ("Descend through procedural 3D dungeon floors across 5 distinct regions. "
             "Choose from 6 hero classes, defeat regional bosses, and claim the Crown of the Shattered Heart.")
    howto = [
        "Click or tap any floor tile to move or attack along the A* path; WASD / Arrow keys / Numpad also move in 8 directions.",
        "The dungeon only advances when you take a turn — inspecting menus, rotating the camera, or checking stats is free.",
        "Use Q/E (or right-drag) to rotate the 3D diorama camera, scroll to zoom, and Space to wait or F to search.",
        "Choose from 6 hero classes (Vanguard, Runecaster, Nightblade, Thornstalker, Bladedancer, Lampbearer), unlock subclasses at Level 3, and brew alchemy.",
        "Conquer Sunken Cisterns, Iron Gaol, Crystal Warren, Gilded Underhold, and Ashen Sanctum — or pick a 10-floor Short Run!",
    ]
    min_players = 1
    max_players = 4
    solo_bots = 0
    replayable = False
    badges = {
        **Game.badges,
        "goo_slayer": ("🟢", "Mire Slayer", "Defeat the Mire Sovereign and conquer the dungeon"),
        "delver": ("🧭", "Deep Delver", "Reach Floor 4 or deeper without dying"),
    }
    settings_schema = {
        "hero_class": ("Hero class", [
            ("warrior", "🛡️ Vanguard (Aegis Sigil & Armor)"),
            ("mage", "🧙 Runecaster (Staff & Wands)"),
            ("rogue", "🗡️ Nightblade (Smokeweave Mantle)"),
            ("huntress", "🏹 Thornstalker (Thornwood Bow)"),
            ("duelist", "⚔️ Bladedancer (Weapon Arts)"),
            ("cleric", "✨ Lampbearer (Ember Psalter)"),
        ], "warrior"),
        "run_length": ("Run length", [
            ("short", "⚡ Short Run (10 floors · 3 bosses · ~20–30 min)"),
            ("full", "🏔️ Full Descent (25 floors · 5 bosses · ~55–75 min)"),
            ("rush", "⚔️ Boss Rush (5 bosses back to back · draft between · ~10–15 min)"),
        ], "full"),
        "mode": ("Run mode", [
            ("standard", "⚔️ Standard (random seed)"),
            ("daily", "📅 Daily Seed"),
            ("custom", "🔢 Seeded Run"),
        ], "standard"),
        "difficulty": ("Difficulty", [
            ("normal", "🛡️ Normal"),
            ("hard", "💀 Veteran (+25% enemy HP)"),
        ], "normal"),
    }
    setting_notes = {
        "mode": {
            "standard": "Fresh deterministic seed every run.",
            "daily": "Everyone plays today's shared dungeon seed.",
            "custom": "Deterministic seed you can replay or share.",
        },
        "difficulty": {
            "normal": "Standard Torchworn balance.",
            "hard": "Tougher enemies and sharper resource pressure.",
        },
    }

    def start(self, seated, rng):
        self.players = [p.id for p in seated]
        mode = self.s.get("mode", "standard")
        if mode == "daily":
            self.seed = daily_seed()
        else:
            alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"
            self.seed = "".join(rng.choice(alphabet) for _ in range(8))
        self.difficulty = self.s.get("difficulty", "normal")
        self.hero_class = self.s.get("hero_class", "warrior")
        self.max_depth = 10 if self.s.get("run_length") == "short" else 25
        self.boss_rush = self.s.get("run_length") == "rush"
        self._bot_rng = random.Random(f"{self.seed}-bots")
        self._coop_bot_sync_at = 0.0
        self.progress = {
            pid: {
                "depth": 1,
                "level": 1,
                "hp": 20,
                "maxHp": 20,
                "gold": 0,
                "kills": 0,
                "turns": 0,
                "score": 0,
                "status": "playing",  # playing | victory | dead
                "cause": "",
            }
            for pid in self.players
        }
        self.room.turn = None
        self._bot_ids = {p.id for p in seated if getattr(p, "bot", False)}
        if self._bot_ids:
            self.room.bot_at = time.time() + 3.0
        self.room.add_log(f"⚔️ Entered the Dungeon (Seed: {self.seed}).", "big")

    def _is_bot(self, pid):
        if pid in getattr(self, "_bot_ids", ()):
            return True
        pl = getattr(self.room, "players", {}).get(pid)
        return bool(pl and getattr(pl, "bot", False))

    def _sync_party_bots(self, party):
        if not isinstance(party, dict):
            return
        updated = False
        for pid, data in party.items():
            if pid not in self.progress or not isinstance(data, dict):
                continue
            if not self._is_bot(pid):
                continue
            st = self.progress[pid]
            for k in ("depth", "level", "hp", "maxHp", "gold", "kills", "turns", "score"):
                if k in data and isinstance(data[k], (int, float)):
                    st[k] = int(data[k])
            if data.get("status") in ("playing", "victory", "dead"):
                st["status"] = data["status"]
            updated = True
        if updated:
            self._coop_bot_sync_at = time.time()

    def _maybe_finish_room(self):
        if all(v["status"] != "playing" for v in self.progress.values()):
            winners = [pid for pid, v in self.progress.items() if v["status"] == "victory"]
            if winners:
                best_id = max(winners, key=lambda pid: self.progress[pid]["score"])
            else:
                best_id = max(self.players, key=lambda pid: self.progress[pid]["score"])
            players_map = getattr(self.room, "players", {})
            winner_obj = players_map.get(best_id, best_id)
            best_name = getattr(winner_obj, "name", best_id)
            best_st = self.progress[best_id]
            summary = (
                f"🏆 {best_name} conquered the dungeon with {best_st['score']} pts!"
                if winners
                else f"⚔️ Descent complete — {best_name} led with {best_st['score']} pts."
            )
            self.room.finish(winner_obj, summary)
            return True
        return False

    def bot_ready(self):
        active_bots = [
            pid for pid in self.players
            if self.progress.get(pid, {}).get("status") == "playing"
            and self._is_bot(pid)
        ]
        if not active_bots:
            return False
        humans_playing = any(
            self.progress.get(pid, {}).get("status") == "playing"
            and not self._is_bot(pid)
            for pid in self.players
        )
        # If co-op client is actively syncing bot heroes, don't override them while humans are still playing
        if humans_playing and (time.time() - getattr(self, "_coop_bot_sync_at", 0.0)) < 12.0:
            return False
        return True

    def bot_tick(self):
        rng = getattr(self, "_bot_rng", random.Random())
        max_depth = getattr(self, "max_depth", 25)
        players_map = getattr(self.room, "players", {})
        humans_playing = any(
            self.progress.get(pid, {}).get("status") == "playing"
            and not self._is_bot(pid)
            for pid in self.players
        )
        for pid in self.players:
            st = self.progress.get(pid)
            if not (self._is_bot(pid) and st and st["status"] == "playing"):
                continue
            pl = players_map.get(pid)
            bot_name = getattr(pl, "name", pid)
            # Simulate a dungeon step for the bot
            st["turns"] += rng.randint(4, 10)
            if rng.random() < 0.65:
                st["kills"] += 1
                st["gold"] += rng.randint(6, 22)
                st["score"] += rng.randint(45, 95)
            dmg = rng.randint(0, 4 + st["depth"] // 3)
            st["hp"] = max(1, st["hp"] - dmg)
            if st["hp"] <= st["maxHp"] * 0.35 and rng.random() < 0.6:
                st["hp"] = min(st["maxHp"], st["hp"] + max(6, st["maxHp"] // 2))
            if st["kills"] >= st["level"] * 3:
                st["level"] += 1
                st["maxHp"] += 5
                st["hp"] = min(st["maxHp"], st["hp"] + 5)
                st["score"] += 120
            if st["turns"] >= st["depth"] * 28 and st["depth"] < max_depth:
                st["depth"] += 1
                st["score"] += 200
                if st["depth"] >= 4 and pl:
                    self.award(pl, "delver")
            # Determine finish condition
            if st["depth"] >= max_depth and st["turns"] >= max_depth * 28:
                st["status"] = "victory"
                st["score"] += 1500
                if pl:
                    self.award(pl, "goo_slayer")
                self.moment(f"🏆 {bot_name} conquered the dungeon! (Score {st['score']})", "gold")
            elif (not humans_playing and rng.random() < 0.35) or (dmg > 0 and st["hp"] <= 2 and rng.random() < 0.25):
                st["hp"] = 0
                st["status"] = "dead"
                st["cause"] = f"Slain on Floor {st['depth']}"
                self.room.add_log(f"💀 {bot_name} fell on Floor {st['depth']}. Score: {st['score']}", "big")
        if not self._maybe_finish_room():
            self.room.bot_at = time.time() + (0.6 if not humans_playing else 3.0)

    def act(self, p, a):
        if p.id not in self.progress:
            raise GameError("You are watching this run.")
        t = a.get("type")
        if t == "sync":
            st = self.progress[p.id]
            for k in ("depth", "level", "hp", "maxHp", "gold", "kills", "turns", "score"):
                if k in a and isinstance(a[k], (int, float)):
                    st[k] = int(a[k])
            if st["depth"] >= 4 and st["status"] == "playing":
                self.award(p, "delver")
            self._sync_party_bots(a.get("party"))
            return
        if t == "finish":
            st = self.progress[p.id]
            outcome = a.get("outcome")
            if outcome not in ("victory", "dead"):
                raise GameError("Invalid run outcome.")
            for k in ("depth", "level", "hp", "maxHp", "gold", "kills", "turns", "score"):
                if k in a and isinstance(a[k], (int, float)):
                    st[k] = int(a[k])
            st["status"] = outcome
            st["cause"] = str(a.get("cause", ""))[:120]
            self._sync_party_bots(a.get("party"))
            if outcome == "victory":
                self.award(p, "goo_slayer")
                self.moment(f"🏆 {p.name} conquered the dungeon! (Score {st['score']})", "gold")
            else:
                reason = f" ({st['cause']})" if st["cause"] else ""
                self.room.add_log(f"💀 {p.name} fell on Floor {st['depth']}{reason}. Score: {st['score']}", "big")
            # End the room match once all seated players have finished
            if not self._maybe_finish_room():
                # Speed up remaining bots if all humans finished
                self.room.bot_at = time.time() + 0.5
            return
        raise GameError("Unknown Torchworn action.")

    def view(self, p):
        return {
            "shattered": {
                "seed": self.seed,
                "difficulty": self.difficulty,
                "heroClass": getattr(self, "hero_class", "warrior"),
                "maxDepth": getattr(self, "max_depth", 25),
                "bossRush": bool(getattr(self, "boss_rush", False)),
                "progress": self.progress,
            },
        }

    def meta(self, p):
        st = self.progress.get(p.id)
        if not st:
            return ""
        if st["status"] == "victory":
            return f"🏆 F{st['depth']} · {st['score']}pt"
        if st["status"] == "dead":
            return f"💀 F{st['depth']} · {st['score']}pt"
        return f"F{st['depth']} Lv{st['level']} ❤️{st['hp']}/{st['maxHp']}"

    def final_scores(self):
        return {pid: st["score"] for pid, st in self.progress.items()}
