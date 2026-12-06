"""Odd One Out: everyone gets the same secret word except one player, who gets a similar one and
doesn't know it. Give one-word clues, then vote out whoever seems off. A caught odd one can still
steal points by guessing everyone else's word."""
import random
import re
import time

from .base import Game, GameError
from .oddone_words import PAIRS, PARTNER, WORDS
from .textmatch import norm, same

VOTE_SECS = 60
REVEAL_SECS = 7
DEFENSE_SECS = 25
DEFENSE_REVEAL_SECS = 3
CLUE_RE = re.compile(r"^[A-Za-z][A-Za-z'\-]{0,19}$")


BLANK = "🫥"  # the odd one's "word" in 🫥 Blank mode

class OddOne(Game):
    id = "oddone"
    solo_bots = 3
    category = "party"
    howto = [
        "Everyone gets a secret word, but one player's word is slightly different. Nobody knows who.",
        "Take turns giving a one-word clue about your word. Don't make it too obvious!",
        "Then everyone votes for the player they think has the odd word.",
        "After votes lock, the most-voted player may give one final clue or pass before the reveal.",
        "Catch the odd one: +2 each. If they escape, they get +4, and 🐐 an innocent who took the most votes gets +1.",
        "A caught odd one can still guess the real word for +3.",
        "🫥 Blank (an option): the odd one gets no word at all and knows it, so they have to bluff their clues.",
    ]
    name = "Odd One Out"
    icon = "🕵️"
    blurb = "Everyone shares a secret word except one player, who doesn't even know they're odd. Clue, suspect, vote."
    min_players = 3
    max_players = 6
    badges = {**Game.badges, "ghost": ("🫥", "Invisible", "Be the odd one and get no votes at all")}
    settings_schema = {
        "rounds": ("Rounds", [(3, "3"), (4, "4"), (6, "6")], 4),
        "laps": ("Clues each", [(1, "1"), (2, "2")], 2),
        "blank": ("🫥 Blank", [(False, "Off: the odd one has a close word"), (True, "On: the odd one has no word, and knows it")], False),
    }

    # -- setup

    def start(self, seated, rng):
        self.rng = rng
        self.ids = [p.id for p in seated]
        # pairs this room has played tonight wait until the rest have had a turn
        seen = getattr(self.room, "oddone_seen", set())
        fresh = [p for p in PAIRS if tuple(p) not in seen]
        # #2420 the remaining fresh pairs come first; only the shortfall is topped up from older ones (a new cycle)
        fresh = rng.sample(fresh, len(fresh))
        if len(fresh) < self.s["rounds"]:
            older = [p for p in PAIRS if tuple(p) in seen]
            fresh += rng.sample(older, len(older))
            seen = set()   # the new cycle starts with what's played now
        self.pairs = fresh
        self.room.oddone_seen = seen | {tuple(p) for p in self.pairs[:self.s["rounds"]]}
        self.round = 0
        self.result = None
        self.defender = None
        self.defense = None
        self.pending_vote = None
        for p in seated:
            p.g.score = 0
            p.g.word = None
        self.room.add_log("🕵️ Odd One Out! One of you has a different word, and they don't know it.", "big")
        self.new_round()

    def live(self):
        return [p for p in self.room.contenders() if p.id in self.ids and p.id not in self.joining]

    joining = frozenset()  # games saved before late joining

    def late_join(self, p):
        """Watchers have seen this round's secret words, so a newcomer plays from the next round, at 0."""
        p.g.score = 0
        p.g.word = None
        self.ids.append(p.id)
        self.joining = {*self.joining, p.id}
        self.room.add_log(f"🕵️ {p.name} plays from the next round.")

    def new_round(self):
        r = self.room
        self.joining = set()
        self.round += 1
        pair = list(self.pairs[(self.round - 1) % len(self.pairs)])
        self.rng.shuffle(pair)
        self.common, self.odd_word = pair
        if self.s.get("blank"):
            self.odd_word = BLANK
        players = self.live()
        self.odd = self.rng.choice(players).id
        for p in players:
            p.g.word = self.odd_word if p.id == self.odd else self.common
        shift = (self.round - 1) % len(players)
        self.order = [p.id for p in players[shift:] + players[:shift]]
        self.clues = []
        self.votes = {}
        self.result = None
        self.defender = None
        self.defense = None
        self.pending_vote = None
        self.stage = "clue"
        r.add_log(f"🔎 Round {self.round}/{self.s['rounds']}: check your word and give a clue.")
        r.begin_turn(self.order[0])

    # -- actions

    def act(self, p, a):
        t = a.get("type")
        if p.id not in self.ids or p.eliminated:
            raise GameError("You're watching this round.")
        if p.id in self.joining:
            raise GameError("You play from the next round: this one's words were on show while you watched.")
        if t == "clue":
            if self.stage != "clue":
                raise GameError("It's not clue time.")
            self.require_turn(p)
            text = a.get("text")
            if not isinstance(text, str) or not CLUE_RE.match(text.strip()):
                raise GameError("One word only (letters, up to 20).")
            text = text.strip()
            w = norm(p.g.word)
            if w and (w in norm(text) or same(text, p.g.word)):
                raise GameError("That's your secret word! Try another.")
            if any(norm(text) == norm(c["text"]) for c in self.clues):
                raise GameError("Someone already said that.")
            return self.give_clue(p, text)
        if t == "vote":
            if self.stage != "vote":
                raise GameError("It's not time to vote.")
            target = a.get("target")
            if target == p.id or target not in [q.id for q in self.live()]:
                raise GameError("Vote for another player.")
            self.votes[p.id] = target
            return self.maybe_count()
        if t == "guess":
            if self.stage != "guess":
                raise GameError("No guessing right now.")
            self.require_turn(p)
            text = a.get("text")
            if not isinstance(text, str) or not text.strip() or len(text) > 30:
                raise GameError("Type one word.")
            return self.guess(p, text.strip())
        if t in ("defend", "pass_defense"):
            if self.stage != "defense" or p.id != self.defender:
                raise GameError("Only the accused player can give a final clue.")
            self.require_turn(p)
            text = a.get("text", "")
            if t == "pass_defense":
                self.defense = "passed"
            else:
                if not isinstance(text, str) or not CLUE_RE.match(text.strip()):
                    raise GameError("Give a one-word clue or pass.")
                text = text.strip()
                w = norm(p.g.word)
                if (w and (w in norm(text) or same(text, p.g.word))) or any(norm(text) == norm(c["text"]) for c in self.clues):
                    raise GameError("Use a new clue that doesn't say your word.")
                self.defense = text
            return self.show_defense()
        raise GameError("Unknown action.")

    def give_clue(self, p, text):
        self.clues.append({"by": p.id, "text": text})
        self.room.add_log(f"💬 {p.name}: {text}", "question")
        self.next_clue()

    def next_clue(self):
        total = len(self.order) * self.s["laps"]
        alive = {q.id for q in self.live()}
        while len(self.clues) < total:
            pid = self.order[len(self.clues) % len(self.order)]
            if pid in alive:
                return self.room.begin_turn(pid)
            self.clues.append({"by": pid, "text": "—"})  # a player who left
        self.start_vote()

    def start_vote(self):
        r = self.room
        self.stage = "vote"
        r.turn = None
        r.deadline = time.time() + VOTE_SECS
        r.bot_at = time.time() + random.uniform(2.0, 4.0)
        r.add_log("🗳️ Vote! Who has the odd word?", "big")

    def waiting_on(self):
        return [p for p in self.live() if p.id not in self.votes] if self.stage == "vote" else []

    def maybe_count(self):
        if not self.waiting_on():
            self.count_votes()

    def vote_result(self):
        tally = {}
        for target in self.votes.values():
            tally[target] = tally.get(target, 0) + 1
        top = max(tally.values(), default=0)
        leaders = [pid for pid, n in tally.items() if n == top]
        caught = len(leaders) == 1 and leaders[0] == self.odd
        return {"tally": tally, "leaders": leaders, "caught": caught}

    def count_votes(self):
        r = self.room
        pending = self.vote_result()
        tally, leaders, caught = pending["tally"], pending["leaders"], pending["caught"]
        top = max(tally.values(), default=0)
        self.defender = None
        self.defense = None
        shown = ", ".join(f"{r.players[pid].name} {n}" for pid, n in sorted(tally.items(), key=lambda x: -x[1]) if pid in r.players)
        r.add_log(f"🗳️ Votes: {shown or 'none'}", "question")
        if len(tally) == 1 and top >= 3:
            self.moment("🗳️ UNANIMOUS!", "gold" if caught else "bad", "tag")
        self.pending_vote = pending
        if len(leaders) == 1:
            self.defender = leaders[0]
            self.defense = None
            self.stage = "defense"
            r.add_log(f"🛡️ {r.players[self.defender].name} gets one optional final clue before the reveal.", "big")
            r.begin_turn(self.defender)
            r.deadline = time.time() + DEFENSE_SECS
            return
        self.resolve_votes()

    def show_defense(self):
        r = self.room
        r.turn = None
        r.deadline = time.time() + DEFENSE_REVEAL_SECS
        self.stage = "defense_reveal"
        if self.defense == "passed":
            r.add_log(f"🛡️ {r.players[self.defender].name} passed on a final clue.", "question")
        else:
            r.add_log(f"🛡️ {r.players[self.defender].name}'s final clue: {self.defense}", "question")

    def resolve_votes(self):
        r = self.room
        pending = self.pending_vote or {"tally": {}, "leaders": [], "caught": False}
        tally, leaders, caught = pending["tally"], pending["leaders"], pending["caught"]
        top = max(tally.values(), default=0)
        self.pending_vote = None
        oddp = r.players.get(self.odd)
        right = [pid for pid, t in self.votes.items() if t == self.odd]
        gains = []   # #2258 every point this round, with why: [player id, points, reason]
        for pid in right:
            if pid in r.players:
                r.players[pid].g.score += 2 if caught else 1
                gains.append([pid, 2 if caught else 1, "voted for the odd one" + (" (caught)" if caught else "")])
        # 🐐 a scapegoat: an innocent who drew every vote gets a point for the trouble
        if not caught and len(leaders) == 1 and leaders[0] != self.odd and top >= 2 and leaders[0] in r.players:
            goat = r.players[leaders[0]]
            if hasattr(goat.g, "score"):
                goat.g.score += 1
                gains.append([goat.id, 1, "🐐 scapegoat: wrongly accused by the most votes"])
                r.add_log(f"🐐 {goat.name} was the scapegoat — wrongly accused, +1.", "power")
        self.result = {"votes": tally, "caught": caught, "guess": None, "guessed": False,
                       "defender": getattr(self, "defender", None), "defense": getattr(self, "defense", None),  # saved games predate the defense
                       "gains": gains}
        if caught and oddp:
            r.add_log(f"🎯 Caught! {oddp.name} had the odd word “{self.odd_word}”. Last chance: guess the real word.", "power")
            self.stage = "guess"
            r.begin_turn(oddp.id)
        else:
            if oddp:
                oddp.g.score += 4
                gains.append([oddp.id, 4, "🏃 the odd one escaped"])
                if not tally.get(self.odd):
                    self.award(oddp, "ghost")
                r.add_log(f"🏃 {oddp.name} slipped away with “{self.odd_word}” (everyone else had “{self.common}”). +4", "power")
            self.reveal()

    def guess(self, p, text):
        ok = same(text, self.common)
        self.result.update(guess=text, guessed=ok)
        if ok:
            p.g.score += 3
            self.result.setdefault("gains", []).append([p.id, 3, "💡 guessed the real word"])
            self.room.add_log(f"💡 {p.name} guessed “{self.common}”! +3", "power")
        else:
            self.room.add_log(f"❌ {p.name} guessed “{text}”. The word was “{self.common}”.", "power")
        self.reveal()

    def reveal(self):
        r = self.room
        self.stage = "reveal"
        r.turn = None
        r.deadline = time.time() + REVEAL_SECS

    def on_timeout(self):
        r = self.room
        if self.stage == "clue":
            p = r.players[r.turn]
            r.add_log(f"⏰ {p.name} ran out of time.", "power")
            self.clues.append({"by": p.id, "text": "🤐"})
            self.next_clue()
        elif self.stage == "vote":
            for p in self.waiting_on():
                r.add_log(f"⏰ {p.name} didn't vote.", "power")
            self.count_votes()
        elif self.stage == "guess":
            self.guess(r.players[r.turn], "…")
        elif self.stage == "defense":
            self.defense = "passed"
            self.show_defense()
        elif self.stage == "defense_reveal":
            self.resolve_votes()
        elif self.round >= self.s["rounds"]:
            self.finish()
        else:
            self.new_round()

    def finish(self):
        r = self.room
        ranked = sorted(self.live(), key=lambda q: -q.g.score)
        text = " · ".join(f"{q.name} {q.g.score}" for q in ranked)
        if len(ranked) > 1 and ranked[0].g.score == ranked[1].g.score:
            return r.finish(None, f"🤝 Tie! {text}", draw=True)
        r.finish(ranked[0], f"🏆 {ranked[0].name} wins Odd One Out! {text}")

    def on_leave(self, p):
        r = self.room
        r.add_log(f"{p.name} left the game.")
        p.eliminated = True
        self.votes = {k: v for k, v in self.votes.items() if k != p.id and v != p.id}
        if len(self.live()) < 2:
            return self.finish()
        if p.id == self.odd and self.stage in ("clue", "vote", "guess", "defense", "defense_reveal"):
            r.add_log(f"🚪 The odd one left — the words were “{self.common}” and “{self.odd_word}”.", "power")
            self.result = {"votes": {}, "caught": False, "guess": None, "guessed": False}
            return self.reveal()
        if self.stage in ("defense", "defense_reveal"):
            updated = self.vote_result()
            leaders = updated["leaders"]
            if len(leaders) != 1:
                self.pending_vote = updated
                r.add_log("🗳️ The remaining votes are tied or empty after the departure.", "question")
                return self.resolve_votes()
            if leaders[0] != self.defender:
                r.add_log("🗳️ The accused changed after the departure; recounting the remaining votes.", "question")
                return self.count_votes()
            self.pending_vote = updated
        if self.stage == "clue" and r.turn == p.id:
            self.next_clue()
        elif self.stage == "vote":
            self.maybe_count()

    # -- view

    def meta(self, p):
        if not hasattr(p.g, "score"):
            return ""
        voted = " · ✅" if self.stage == "vote" and p.id in self.votes else ""
        return f"{p.g.score} pts{voted}"

    def final_scores(self):
        return {q.id: q.g.score for q in self.room.seated() if hasattr(q.g, "score")}

    def view(self, p):
        see_all = p.spectator or p.eliminated or self.room.phase == "over" or self.stage == "reveal"
        out = {
            "stage": self.stage, "round": self.round, "rounds": self.s["rounds"],
            "word": getattr(p.g, "word", None), "clues": [[c["by"], c["text"]] for c in self.clues],
            "order": self.order, "laps": self.s["laps"],
            "voted": [pid for pid in self.votes], "myVote": self.votes.get(p.id),
            "waiting": [q.id for q in self.waiting_on()],
            "odd": None, "common": None, "oddWord": None, "result": None,
        }
        if see_all or self.stage == "guess":
            out.update(odd=self.odd, oddWord=self.odd_word, result=self.result)
        if see_all:
            out.update(common=self.common)
        if self.stage in ("guess", "reveal") or see_all:
            out["votes"] = dict(self.votes)
        if self.stage in ("defense", "defense_reveal"):
            out.update(defender=self.defender, defense=self.defense)
        return {"oddone": out}

    # -- bots

    def bot_ready(self):
        r = self.room
        if self.stage == "vote":
            return any(p.bot for p in self.waiting_on())
        if self.stage in ("clue", "guess", "defense"):
            p = r.players.get(r.turn)
            return bool(p and p.bot)
        return False

    def bot_tick(self):
        r = self.room
        if self.stage == "vote":
            p = random.choice([q for q in self.waiting_on() if q.bot])
            self.votes[p.id] = self.bot_vote(p)
            r.bot_at = time.time() + random.uniform(0.6, 2.0)
            return self.maybe_count()
        p = r.players[r.turn]
        if self.stage == "clue":
            self.give_clue(p, self.bot_clue(p) or "🤐")
        elif self.stage == "guess":
            self.guess(p, self.bot_guess(p))
        elif self.stage == "defense":
            text = self.bot_clue(p)
            self.defense = text or "passed"
            self.show_defense()

    def lists(self, p):
        if p.g.word == BLANK:  # the blank: guess the word from everyone else's clues
            return WORDS.get(self.best_guess(p), []), []
        mine = WORDS.get(p.g.word, [])
        other = WORDS.get(PARTNER.get(p.g.word), [])
        return mine, [c for c in other if c not in mine]

    def thinks_odd(self, p):
        """True when the table's clues fit the partner word better than mine."""
        mine, theirs = self.lists(p)
        others = [c["text"].lower() for c in self.clues if c["by"] != p.id]
        return sum(c in theirs for c in others) > sum(c in mine for c in others) + 1

    def bot_clue(self, p):
        mine, theirs = self.lists(p)
        used = {norm(c["text"]) for c in self.clues}
        w = norm(p.g.word)
        def allowed(c):
            return norm(c) not in used and (not w or (w not in norm(c) and not same(c, p.g.word)))
        cands = [c for c in mine if allowed(c)]
        if not cands:
            fallback = [c for c in ("thing", "stuff", "hmm", "maybe") if allowed(c)]
            return random.choice(fallback) if fallback else None
        if p.bot == "easy":
            return random.choice(cands)
        if p.bot == "normal":
            return random.choice(cands[:max(1, len(cands) * 3 // 5)])
        partner = WORDS.get(PARTNER.get(p.g.word), [])
        shared = [c for c in cands if c in partner]
        if shared and (self.thinks_odd(p) or random.random() < 0.6):
            return random.choice(shared)
        return random.choice(cands[:max(1, len(cands) // 2)])

    def bot_vote(self, p):
        mine, theirs = self.lists(p)
        noise = {"easy": 3.0, "normal": 1.0, "hard": 0.3}[p.bot]
        others = [q for q in self.live() if q.id != p.id]
        flip = -1 if p.bot != "easy" and self.thinks_odd(p) else 1

        def suspicion(q):
            s = 0.0
            for c in self.clues:
                if c["by"] == q.id:
                    t = c["text"].lower()
                    s += (t in theirs) - (t in mine and t not in WORDS.get(PARTNER.get(p.g.word), []))
            return flip * s + random.uniform(0, noise)
        return max(others, key=suspicion).id

    def best_guess(self, p):
        """The word whose clue list matches the table's clues best."""
        others = [c["text"].lower() for c in self.clues if c["by"] != p.id]
        return max(WORDS, key=lambda w: (sum(c in WORDS[w] for c in others), random.random()))

    def bot_guess(self, p):
        if p.g.word == BLANK:
            return self.best_guess(p) if random.random() < {"easy": 0.3, "normal": 0.55, "hard": 0.8}[p.bot] else random.choice(list(WORDS))
        if random.random() < {"easy": 0.35, "normal": 0.6, "hard": 0.85}[p.bot]:
            return PARTNER.get(p.g.word, "something")
        return random.choice(list(WORDS))
