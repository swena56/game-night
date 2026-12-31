"""Lucky Letters quality & regression checks: expanded puzzle/trivia pool, custom room puzzle bot safety,
final-wager RSTLNE filter, empty-guess guard, and multi-mode bot simulation.

    python3 tests/lucky_quality.py
"""
import json
import os
import random
import re
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, ROOT)
sys.path.insert(0, os.path.join(ROOT, "tests"))
import server  # noqa: E402
from games import lucky as L  # noqa: E402
from testkit import seasoned_players  # noqa: E402

seasoned_players()
fails = []


def check(name, ok, detail=""):
    print(f"{'ok  ' if ok else 'FAIL'} {name}{f'  ({detail})' if detail != '' else ''}")
    if not ok:
        fails.append(name)


# -- 1. Puzzle & trivia library integrity
all_phrases = [ph for ps in L.PUZZLES.values() for ph in ps]
check("at least 210 unique puzzles", len(all_phrases) >= 210 and len(all_phrases) == len(set(all_phrases)), len(all_phrases))
check("all phrases are clean A-Z and single spaces", all(re.fullmatch(r"[A-Z]+( [A-Z]+)*", ph) for ph in all_phrases))
check("all 11 categories have at least 13 puzzles", all(len(ps) >= 13 for ps in L.PUZZLES.values()))
bad_facts = [k for k in L.FACTS if k not in set(all_phrases)]
missing_facts = [ph for ph in all_phrases if ph not in L.FACTS]
check("every trivia fact matches a real puzzle", not bad_facts, bad_facts)
check("100% curated trivia coverage across all puzzles", not missing_facts, f"{len(L.FACTS)}/{len(all_phrases)}")

# -- 2. Bot safety on custom 📝 Room puzzles (no KeyError in try_solve)
r = server.Room("LQ1")
ps = [r.add_player("Ann"), r.add_player("BotA"), r.add_player("BotB")]
ps[1].bot = "easy"
ps[2].bot = "hard"
r.switch_game("lucky")
r.settings.update(rounds=2)
r.start()
r.game.act(ps[0], {"type": "custom", "phrase": "CUSTOM STUDIO CHALLENGE"})
# rematch so custom puzzle enters the queue
r.game.finish()
r.start()
g = r.game
g.category = "📝 Room puzzle"
g.answer = "CUSTOM STUDIO CHALLENGE"
g.called = set("CUSTOM STUDIO")
ok_bots = True
for b in ps[1:]:
    try:
        g.try_solve(b)
    except KeyError:
        ok_bots = False
check("bots safely handle custom room puzzles without KeyError", ok_bots)

# -- 3. Final wager prefers phrases with >= 4 hidden letters after RSTLNE
r = server.Room("LQ2")
ps = [r.add_player("Ann"), r.add_player("Bo")]
r.switch_game("lucky")
r.settings.update(final=True)
r.start()
g = r.game
min_hidden = 99
for seed in range(30):
    g.rng = random.Random(seed)
    g.start_wager()
    h = sum(1 for c in g.final_answer if c.isalpha() and c not in L.FINAL_GIVEN)
    min_hidden = min(min_hidden, h)
check("final wager always leaves >= 4 hidden letters after RSTLNE", min_hidden >= 4, min_hidden)

# -- 4. Empty normalized solve guess doesn't pollute wrong set
r = server.Room("LQ3")
ps = [r.add_player("Ann"), r.add_player("Bo")]
r.switch_game("lucky")
r.start()
g = r.game
p = r.players[r.turn]
g.act(p, {"type": "solve", "guess": "   !!!"})
check("empty solve guess passes turn without polluting wrong set", "" not in g.wrong and r.turn != p.id)

# -- 5. lastCall telemetry & end-of-match highlights
r = server.Room("LQ4")
ps = [r.add_player("Ann"), r.add_player("Bo")]
r.switch_game("lucky")
r.settings.update(rounds=2)
r.start()
g = r.game
p = r.players[r.turn]
g.act(p, {"type": "spin"})
g.spin["wedge"] = g.wedges.index(500)
g.on_timeout()
ch = next(c for c in g.answer if c in L.CONSONANTS)
g.act(p, {"type": "letter", "letter": ch})
lc = g.view(p)["lucky"]["lastCall"]
check("lastCall reports hit letter, count and gain", lc and lc["ch"] == ch and lc["n"] == g.answer.count(ch) and lc["gain"] == 500 * lc["n"], lc)
# miss call
miss_ch = next(c for c in L.CONSONANTS if c not in g.answer and c not in g.called)
g.act(p, {"type": "spin"})
g.spin["wedge"] = g.wedges.index(500)
g.on_timeout()
g.act(p, {"type": "letter", "letter": miss_ch})
lc2 = g.view(p)["lucky"]["lastCall"]
check("lastCall reports miss with n=0 and advancing seq", lc2 and lc2["ch"] == miss_ch and lc2["n"] == 0 and lc2["seq"] > lc["seq"], lc2)
# solve & finish -> highlights populated
g.act(r.players[r.turn], {"type": "solve", "guess": g.answer})
g.on_timeout()
g.act(r.players[r.turn], {"type": "solve", "guess": g.answer})
hl = g.view(p)["lucky"]["highlights"]
titles = {h["title"] for h in hl}
check("match highlights generated at game over", r.phase == "over" and "Biggest Spin" in titles and "Sharpshooter" in titles, hl)

# -- 6. Wheel of Fortune 24-slot wheel, Round progression (Classic -> Mystery -> Prize Puzzle -> Championship), Free Spin token, all-shown guard, and Final 3C+1V picks
r = server.Room("LQ5")
ps = [r.add_player("Ann"), r.add_player("Bo")]
r.switch_game("lucky")
r.settings.update(rounds=5, final=True, stakes=False)
r.start()
g = r.game
p = r.players[r.turn]
check("24-slot wheel in Round 1 with Top Dollar 2,500 next to Bankrupt", len(g.wedges) == 24 and g.wedges[2] == "bankrupt" and g.wedges[3] == 2500 and g.wedges.count("bankrupt") == 2)
g.act(p, {"type": "spin"})
g.spin["wedge"] = g.wedges.index("freespin")
g.on_timeout()
hit_c = next(c for c in g.answer if c in L.CONSONANTS)
g.act(p, {"type": "letter", "letter": hit_c})
check("free spin earns token + 500 x count", g.free_spins[p.id] == 1 and g.bank[p.id] == 500 * g.answer.count(hit_c) and g.stage == "spin" and r.turn == p.id)
# Bankrupt wipes bank but Free Spin token lets you keep your turn!
g.act(p, {"type": "spin"})
g.spin["wedge"] = g.wedges.index("bankrupt")
g.on_timeout()
check("Bankrupt wipes bank but offers Free Spin token to save turn", g.bank[p.id] == 0 and g.stage == "use_freespin" and r.turn == p.id)
g.act(p, {"type": "use_freespin"})
check("cashing Free Spin after Bankrupt keeps turn", g.stage == "spin" and r.turn == p.id and g.free_spins[p.id] == 0)
# all letters revealed -> spin refused
g.called |= set(g.answer)
try:
    g.act(p, {"type": "spin"})
    check("spinning refused when every letter is revealed", False)
except Exception as e:
    check("spinning refused when every letter is revealed", "revealed" in str(e), str(e))
# Advance through Round 2 (Mystery Round: 3500 + 2 Mystery), Round 3 (Prize Puzzle), Round 4 (Championship: 5000), Round 5 -> Final
g.act(p, {"type": "solve", "guess": g.answer})
g.on_timeout()
check("Round 2 Mystery Round has Top Dollar 3,500 and 2 Mystery wedges", len(g.wedges) == 24 and g.wedges[3] == 3500 and g.wedges.count("mystery") == 2 and g.round_theme()["kind"] == "mystery")
g.act(r.players[r.turn], {"type": "solve", "guess": g.answer})
g.on_timeout()
rp = dict(g.round_prize)
check("Round 3 Prize Puzzle has featured Vacation getaway", g.round_theme()["kind"] == "prize" and rp and rp["value"] >= 1500)
g.act(r.players[r.turn], {"type": "solve", "guess": g.answer})
check("solving Prize Puzzle awards its Vacation getaway", any("Prize Puzzle" in pt[0] and pt[1] == rp["value"] for pt in g.last_answer["parts"]))
g.on_timeout()
check("Round 4 Championship Round has Top Dollar 5,000", len(g.wedges) == 24 and g.wedges[3] == 5000 and g.round_theme()["kind"] == "champ")
g.act(r.players[r.turn], {"type": "solve", "guess": g.answer})
g.on_timeout()
g.act(r.players[r.turn], {"type": "solve", "guess": g.answer})
g.on_timeout()
g.act(ps[0], {"type": "wager", "amount": 0})
g.act(ps[1], {"type": "wager", "amount": 0})
g.act(ps[0], {"type": "final_pick", "letter": "C"})
g.act(ps[0], {"type": "final_pick", "letter": "D"})
g.act(ps[0], {"type": "final_pick", "letter": "M"})
g.act(ps[0], {"type": "final_pick", "letter": "A"})
v0 = g.view(ps[0])["lucky"]["final"]
v1 = g.view(ps[1])["lucky"]["final"]
check("final 3C+1V picks are private to each player", v0["picks"] == {"c": ["C", "D", "M"], "v": ["A"]} and v1["picks"] == {"c": [], "v": []})

# -- 7. Bankrupt label, vowel-buy-only wheel, puzzle-consonants spin lock, and Vacation prizes
r = server.Room("LQ6")
ps = [r.add_player("Ann"), r.add_player("Bo")]
r.switch_game("lucky")
r.settings.update(rounds=2)
r.start()
g = r.game
p = r.players[r.turn]
labels = [w["label"] for w in g.view(p)["lucky"]["wedges"]]
check("wheel uses BANKRUPT (no skull) and VACATION, no vowel wedge", "BANKRUPT" in labels and "💀 BANKRUPT" not in labels and "🏝️ VACATION" in labels and "vowel" not in g.wedges, labels)
# Claim a vacation prize
spot = dict(g.vacation_spot)
g.act(p, {"type": "spin"})
g.spin["wedge"] = g.wedges.index("vacation")
g.on_timeout()
vc = next(c for c in g.answer if c in L.CONSONANTS)
g.act(p, {"type": "letter", "letter": vc})
check("vacation claims dream getaway prize and rotates destination", g.prizes[p.id] == [spot] and g.vacation_spot != spot, spot["name"])
# Bankrupt wipes bank AND held vacation prizes
g.act(p, {"type": "spin"})
g.spin["wedge"] = g.wedges.index("bankrupt")
g.on_timeout()
check("BANKRUPT wipes round bank and held vacation prizes", g.bank[p.id] == 0 and g.prizes[p.id] == [] and "BANKRUPT" in r.log[-1]["text"])
# Reveal ONLY the puzzle's consonants (leaving other English consonants uncalled) -> spinning must be refused!
q = r.players[r.turn]
puzzle_cons = {c for c in g.answer if c in L.CONSONANTS}
g.called |= puzzle_cons
check("consonants_left is False when all puzzle consonants are up (even with unused alphabet consonants)", not g.consonants_left() and len(set(L.CONSONANTS) - g.called) > 0)
try:
    g.act(q, {"type": "spin"})
    check("spinning refused when puzzle has no more consonants", False)
except Exception as e:
    check("spinning refused when puzzle has no more consonants", "consonants" in str(e).lower(), str(e))
# Solve with a vacation prize -> banks prize & awards Jet Setter at game over
g.act(q, {"type": "solve", "guess": g.answer})
g.on_timeout()
p2 = r.players[r.turn]
spot2 = dict(g.vacation_spot)
g.act(p2, {"type": "spin"})
g.spin["wedge"] = g.wedges.index("vacation")
g.on_timeout()
vc2 = next(c for c in g.answer if c in L.CONSONANTS)
g.act(p2, {"type": "letter", "letter": vc2})
g.act(p2, {"type": "solve", "guess": g.answer})
hl2 = {h["title"] for h in g.view(p2)["lucky"]["highlights"]}
check("solving with Vacation banks its full value and awards Jet Setter", any(spot2["name"] in pt[0] and pt[1] == spot2["value"] for pt in g.last_answer["parts"]) and "Jet Setter" in hl2, hl2)

# -- 8. Multi-mode bot simulation: finishes cleanly & serializes views
for idx, opts in enumerate([
    {"rounds": 3, "stakes": True, "buy": True},
    {"rounds": 3, "vote": True, "speed": True, "final": True},
    {"rounds": 2, "teams": True, "bust": False, "buzz": True},
]):
    r = server.Room(f"LQS{idx}")
    n = 4 if opts.get("teams") else 3
    ps = [r.add_player(f"B{k}") for k in range(n)]
    for k, p in enumerate(ps):
        p.bot = ("easy", "normal", "hard")[k % 3]
    r.switch_game("lucky")
    r.settings.update(opts)
    r.start()
    g = r.game
    steps = 0
    while r.phase == "playing" and steps < 500:
        steps += 1
        if g.stage in ("wheel", "solved", "vote", "speed", "wager", "final", "buzz"):
            g.on_timeout()
        else:
            cur = r.players[r.turn]
            if g.stage == "risk":
                g.act(cur, {"type": "pass"})
            else:
                g.bot_turn(cur)
        json.dumps(r.view(ps[0]), default=str)
    check(f"bot sim {idx} finishes cleanly", r.phase == "over" and steps < 500, f"{steps} steps")

print("\nall ok" if not fails else f"\n{len(fails)} failed: {fails}")
sys.exit(1 if fails else 0)
