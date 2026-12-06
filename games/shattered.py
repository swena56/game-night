"""Shattered Dungeon 3D: a turn-based 3D roguelike inspired by Shattered Pixel Dungeon.

The deterministic turn-based roguelike simulation, Three.js miniature diorama renderer,
and IndexedDB persistence run locally in the browser (built from shattered-dungeon/).
This module registers the game in Game Night, provides seeded/daily runs, tracks
player floor progress, score, and outcomes in the room log and scoreboard, and supports
solo play or multi-player seeded races.
"""
import datetime
import random

from .base import Game, GameError


def daily_seed():
    today = datetime.date.today().isoformat()
    return f"SPD-{today}"


class ShatteredDungeon(Game):
    id = "shattered"
    category = "strategy"
    name = "Shattered Dungeon"
    icon = "⚔️"
    blurb = ("Descend through 25 procedural 3D dungeon floors across 5 regions inspired by Shattered Pixel Dungeon. "
             "Choose from 6 hero classes, defeat 5 regional bosses, and claim the Amulet of Yendor.")
    howto = [
        "Click or tap any floor tile to move or attack along the A* path; WASD / Arrow keys / Numpad also move in 8 directions.",
        "The dungeon only advances when you take a turn — inspecting menus, rotating the camera, or checking stats is free.",
        "Use Q/E (or right-drag) to rotate the 3D diorama camera, scroll to zoom, and Space to wait or F to search.",
        "Choose from 6 hero classes (Warrior, Mage, Rogue, Huntress, Duelist, Cleric), unlock subclasses at Level 3, and brew alchemy.",
        "Conquer Sewers (Goo), Prison (Tengu), Caves (DM-300), Dwarven Metropolis (Dwarf King), and Demon Halls (Yog-Dzewa) to claim the Amulet of Yendor!",
    ]
    min_players = 1
    max_players = 4
    solo_bots = 0
    replayable = False
    badges = {
        **Game.badges,
        "goo_slayer": ("🟢", "Goo Slayer", "Defeat the Goo on Floor 5 of the Sewers"),
        "delver": ("🧭", "Deep Delver", "Reach Floor 4 or deeper without dying"),
    }
    settings_schema = {
        "hero_class": ("Hero class", [
            ("warrior", "🛡️ Warrior (Armor & Broken Seal)"),
            ("mage", "🧙 Mage (Staff & Wands)"),
            ("rogue", "🗡️ Rogue (Cloak of Shadows)"),
            ("huntress", "🏹 Huntress (Spirit Bow)"),
            ("duelist", "⚔️ Duelist (Weapon Abilities)"),
            ("cleric", "✨ Cleric (Holy Tome)"),
        ], "warrior"),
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
            "daily": "Everyone plays today's shared Sewer seed.",
            "custom": "Deterministic seed you can replay or share.",
        },
        "difficulty": {
            "normal": "Classic Shattered Pixel Dungeon Sewer balance.",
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
        self.room.add_log(f"⚔️ Entered the Sewers (Seed: {self.seed}).", "big")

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
            if outcome == "victory":
                self.award(p, "goo_slayer")
                self.moment(f"🏆 {p.name} defeated the Goo and conquered the Sewers! (Score {st['score']})", "gold")
            else:
                reason = f" ({st['cause']})" if st["cause"] else ""
                self.room.add_log(f"💀 {p.name} fell on Floor {st['depth']}{reason}. Score: {st['score']}", "big")
            # End the room match once all seated players have finished
            if all(v["status"] != "playing" for v in self.progress.values()):
                winners = [pid for pid, v in self.progress.items() if v["status"] == "victory"]
                if winners:
                    best = max(winners, key=lambda pid: self.progress[pid]["score"])
                else:
                    best = max(self.players, key=lambda pid: self.progress[pid]["score"])
                self.room.finish(best)
            return
        raise GameError("Unknown Shattered Dungeon action.")

    def view(self, p):
        return {
            "shattered": {
                "seed": self.seed,
                "difficulty": self.difficulty,
                "heroClass": getattr(self, "hero_class", "warrior"),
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
