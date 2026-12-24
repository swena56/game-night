"""Torchworn: a turn-based 3D roguelike inspired by Shattered Pixel Dungeon.

The deterministic turn-based roguelike simulation, Three.js miniature diorama renderer,
and IndexedDB persistence run locally in the browser (built from shattered-dungeon/).
This module registers the game in Game Night, provides seeded/daily runs, tracks
player floor progress, score, and outcomes in the room log and scoreboard, and supports
solo play or multi-player seeded races.
"""
import datetime
import json
import os
import random
import time
import urllib.request

from .base import Game, GameError


PVP_MODES = ["crucible", "relic_rush", "hollow_hunt", "last_flame"]
COMP_MODES = PVP_MODES + ["race"]


def coop_match_result(code, timeout=1.5):
    """The co-op server's own record of a finished competitive match (None if unreachable or still running).
    Results come from there, never from a client's claim."""
    host = os.environ.get("COOP_HOST", "127.0.0.1")
    port = int(os.environ.get("COOP_PORT", "8001"))
    try:
        with urllib.request.urlopen(f"http://{host}:{port}/match/{code}", timeout=timeout) as r:
            data = json.loads(r.read().decode("utf-8"))
    except Exception:
        return None
    return data if isinstance(data, dict) and data.get("ended") else None


def daily_seed():
    today = datetime.date.today().isoformat()
    return f"DAILY-{today}"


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
    # Turn-based and simulated in the browser: the dungeon waits for the player, so leaving the tab never pauses
    # the room (returning then needed a tap on the paused cover) and no stand-in bot fakes floor progress.
    away_safe = True
    badges = {
        **Game.badges,
        "goo_slayer": ("🟢", "Mire Slayer", "Defeat the Mire Sovereign and conquer the dungeon"),
        "delver": ("🧭", "Deep Delver", "Reach Floor 4 or deeper without dying"),
    }
    settings_schema = {
        "match": ("Game mode", [
            ("coop", "🔥 Expedition (co-op)"),
            ("crucible", "⚔️ The Crucible (arena PvP)"),
            ("race", "🏁 Race to the Depths (same dungeon, no PvP)"),
            ("relic_rush", "💎 Relic Rush (grab & extract)"),
            ("hollow_hunt", "👑 The Hollow Hunt (PvPvE)"),
            ("last_flame", "🕯️ The Last Flame (survival)"),
        ], "coop"),
        "teams": ("Sides", [
            ("auto", "👥 Two teams (mixed)"),
            ("humans", "🙂 People vs bots"),
            ("ffa", "🎲 Free-for-all"),
            ("3", "3 teams"),
            ("4", "4 teams"),
        ], "auto"),
        "bot_skill": ("Bot skill", [
            ("novice", "🌱 Novice"),
            ("skilled", "⚔️ Skilled"),
            ("veteran", "💀 Veteran"),
        ], "skilled"),
        "floors": ("Expedition floors", [(3, "3 floors"), (4, "4 floors"), (5, "5 floors")], 3),
        "match_len": ("Match length", [
            ("preset", "⏳ Mode default"),
            ("short", "⚡ Short"),
            ("long", "🏔️ Long"),
            ("none", "♾️ No turn limit"),
        ], "preset"),
        "race_win": ("Race winner", [("first", "🏁 First party to clear"), ("turns", "⏱️ Fewest turns to clear")], "first"),
        "friendly_fire": ("Friendly fire", [(False, "Off"), (True, "On (area effects hit teammates)")], False),
        "revive": ("When a hero falls", [("preset", "Mode default"), ("downed", "Downed — teammates can revive"), ("out", "Out until the match ends")], "preset"),
        "kit": ("Starting kit", [("even", "⚖️ Even (same armour for all)"), ("class", "🎒 Class kit")], "even"),
        "spectate": ("Spectators see", [("team", "🔒 Only their team's view"), ("open", "👁️ Everything")], "team"),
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
            ("medium", "🌗 Medium Run (15 floors · 3 regions · ~35–45 min)"),
            ("full", "🏔️ Full Descent (The complete expedition · ~55–75 min)"),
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
    settings_when = {
        "teams": {"match": COMP_MODES},
        "bot_skill": {"match": PVP_MODES},
        "race_win": {"match": ["race"]},
        "floors": {"match": ["race", "hollow_hunt"]},
        "match_len": {"match": ["crucible", "relic_rush", "race", "hollow_hunt"]},
        "friendly_fire": {"match": PVP_MODES},
        "revive": {"match": PVP_MODES},
        "kit": {"match": ["crucible"]},
        "spectate": {"match": PVP_MODES},
        "run_length": {"match": ["coop"]},
    }
    setting_notes = {
        "match": {
            "coop": "One party, one dungeon: descend together.",
            "crucible": "A compact symmetric arena. Even kits. Last team standing wins.",
            "race": "Every team gets its own copy of the same dungeon. First to clear it wins.",
            "relic_rush": "Grab relics on a shared floor and carry them out. Most value extracted wins.",
            "hollow_hunt": "Rival parties, one dungeon. Slay the guardian, take the Hollow Crown, escape alive.",
            "last_flame": "Darkness closes in from the edges. Last team standing wins.",
        },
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

    def check_players(self, seated):
        super().check_players(seated)
        if self.s.get("match", "coop") in COMP_MODES and len(seated) < 2:
            raise GameError("Competitive modes need at least 2 seats — add a bot or a friend.")

    def _comp_settings(self):
        """Lobby choices → the co-op server's competitive rules (the server normalises them again)."""
        mode = self.s.get("match", "coop")
        if mode not in COMP_MODES:
            return None
        teams = self.s.get("teams", "auto")
        comp = {
            "layout": "ffa" if teams == "ffa" else "teams",
            "teamCount": int(teams) if teams in ("3", "4") else 2,
            "friendlyFire": bool(self.s.get("friendly_fire", False)),
            "botSkill": self.s.get("bot_skill", "skilled"),
            "floors": int(self.s.get("floors", 3) or 3),
            "kit": self.s.get("kit", "even"),
            "spectate": self.s.get("spectate", "team"),
            "raceWin": "turns" if self.s.get("race_win") == "turns" else "first",
        }
        if self.s.get("revive", "preset") in ("downed", "out"):
            comp["revive"] = self.s.get("revive")
        ln = self.s.get("match_len", "preset")
        base = {"crucible": 150, "relic_rush": 260, "race": 350 * comp["floors"], "hollow_hunt": 0, "last_flame": 0}[mode]
        if ln == "short":
            comp["matchTurns"] = max(80, (base or 300) * 2 // 3)
        elif ln == "long":
            comp["matchTurns"] = (base or 300) * 3 // 2
        elif ln == "none":
            comp["matchTurns"] = 0
        return {"mode": mode, "comp": comp, "humansVsBots": teams == "humans"}

    def start(self, seated, rng):
        self.players = [p.id for p in seated]
        self.match_result = None
        mode = self.s.get("mode", "standard")
        if mode == "daily":
            self.seed = daily_seed()
        else:
            alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"
            self.seed = "".join(rng.choice(alphabet) for _ in range(8))
        self.difficulty = self.s.get("difficulty", "normal")
        self.hero_class = self.s.get("hero_class", "warrior")
        self.max_depth = {"short": 10, "medium": 15}.get(self.s.get("run_length"), 25)
        self.boss_rush = self.s.get("run_length") == "rush"
        self._bot_rng = random.Random(f"{self.seed}-bots")
        self.comp = self._comp_settings()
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
            players_map = getattr(self.room, "players", {})
            if winners:
                best_id = max(winners, key=lambda pid: self.progress[pid]["score"])
                winner_obj = players_map.get(best_id, best_id)
                best_name = getattr(winner_obj, "name", best_id)
                self.room.finish(winner_obj, f"🏆 {best_name} conquered the dungeon with {self.progress[best_id]['score']} pts!")
                return True
            # Nobody conquered it, so nobody wins: say who got furthest, but no crown and no win XP
            best_id = max(self.progress, key=lambda pid: (self.progress[pid]["depth"], self.progress[pid]["score"]))
            best = self.progress[best_id]
            name = getattr(players_map.get(best_id), "name", best_id)
            if len(self.progress) == 1:
                summary = f"💀 The dungeon wins. {name} reached Floor {best['depth']} with {best['score']} pts."
            else:
                summary = f"💀 The dungeon wins. {name} got furthest: Floor {best['depth']}, {best['score']} pts."
            self.room.finish(None, summary)
            return True
        return False

    def bot_ready(self):
        if getattr(self, "comp", None):
            # competitive bots are played by the co-op server itself; this only retries an unconfirmed result
            return bool(getattr(self, "_finish_pending", False)) and time.time() >= getattr(self, "_finish_retry_at", 0)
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
        if getattr(self, "comp", None):
            self._finish_retry_at = time.time() + 3.0
            try:
                self._finish_competitive()
                self._finish_pending = False
            except GameError:
                pass
            if getattr(self, "_finish_pending", False):
                self.room.bot_at = self._finish_retry_at
            return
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
        if t == "finish" and getattr(self, "comp", None):
            try:
                self._finish_competitive()
            except GameError:
                # not confirmed yet (the server is a moment behind): keep asking it for a while
                self._finish_pending = True
                self._finish_retry_at = time.time() + 2.0
                self.room.bot_at = self._finish_retry_at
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

    def act_over(self, p, a):
        """
        Tapping "play again" on the death screen starts a new run on that device while the room still shows the last
        result. Follow that run in the player's status, so a living hero isn't shown as fallen. The room's own result
        (winner, summary, scores) is already recorded and stays as it is.
        """
        if p.spectator or p.id not in self.progress:
            raise GameError("You are watching this run.")
        if a.get("type") not in ("sync", "finish") or getattr(self, "comp", None):
            raise GameError("The game isn't running.")
        status = "playing"
        if a["type"] == "finish":
            status = a.get("outcome")
            if status not in ("victory", "dead"):
                raise GameError("Invalid run outcome.")
        st = self.progress[p.id]
        for k in ("depth", "level", "hp", "maxHp", "gold", "kills", "turns", "score"):
            if k in a and isinstance(a[k], (int, float)):
                st[k] = int(a[k])
        st["status"] = status
        st["cause"] = str(a.get("cause", ""))[:120] if status == "dead" else ""

    def _finish_competitive(self):
        """End the room from the co-op server's verified result, exactly once (a client's word is only a nudge)."""
        if self.match_result is not None or self.room.phase == "over":
            return
        res = coop_match_result(self.room.code)
        if not res:
            raise GameError("The match result isn't confirmed by the server yet.")
        self.match_result = res
        heroes = res.get("heroes") or []
        winner_team = res.get("winnerTeam")
        players_map = getattr(self.room, "players", {})
        winners = [h["id"] for h in heroes if h.get("team") == winner_team and h["id"] in self.progress]
        for h in heroes:
            st = self.progress.get(h["id"])
            if not st:
                continue
            st["status"] = "victory" if h["id"] in winners else "dead"
            st["score"] = int(h.get("score", 0))
            st["kills"] = int(h.get("rivalsDefeated", 0) or h.get("monstersDefeated", 0))
        reason = str(res.get("endReason", ""))[:120]
        if winner_team == -1 or not winners:
            self.room.finish(None, f"🤝 {reason or 'A draw.'}", draw=True)
            return
        lead = players_map.get(winners[0])
        names = ", ".join(getattr(players_map.get(w), "name", w) for w in winners)
        self.moment(f"🏆 {names} win{'s' if len(winners) == 1 else ''}! {reason}", "gold")
        self.room.finish(lead, f"🏆 {names} won {res.get('modeName', 'the match')}.", team_winner_ids=winners)

    def view(self, p):
        return {
            "shattered": {
                "seed": self.seed,
                "difficulty": self.difficulty,
                "heroClass": getattr(self, "hero_class", "warrior"),
                "maxDepth": getattr(self, "max_depth", 25),
                "bossRush": bool(getattr(self, "boss_rush", False)),
                "comp": getattr(self, "comp", None),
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
