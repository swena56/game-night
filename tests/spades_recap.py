"""Spades: the hand-end review shows each team's bid, tricks taken and score swing.

    python3 tests/spades_recap.py
"""
import os
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, ROOT)
import server  # noqa: E402

room = server.Room("TEST")
ps = [room.add_player(f"P{k}") for k in range(4)]
ps[0].unlocked_games = ["spades"]
room.switch_game("spades")
room.start()
g = room.game
ps.sort(key=lambda p: g.seat(p))
g.bids = [3, 4, 3, 2]
g.tricks = [4, 2, 4, 3]
g.bags = [0, 0]
g.team_score = [0, 0]
g.end_hand()
note = g.table(ps[0], 0).get("note", "")
print(note)
ok = "🔵 bid 6, took 8" in note and "+62" in note and "🟠 bid 6, took 5" in note and "-60" in note
g.bids = [1, 0, 0, 0]
g.tricks = [13, 0, 0, 0]
g.bags = [9, 0]
g.team_score = [0, 0]
g.end_hand()
assert g.bags[0] == 1, g.bags
assert g.team_score[0] == -78, g.team_score  # made nil + 10 + 12 overtricks - two bag penalties
assert "-78" in g.recap[0], g.recap

# Partnership bid review reconciles contract, nil, bags, and penalties across hands
rev = g.table(ps[0], 0).get("bidReview")
assert isinstance(rev, list) and len(rev) == 2, rev
t0 = rev[-1]["teams"][0]
assert t0["contract"] == 1 and t0["tricks"] == 13 and t0["made"] is True, t0
assert t0["contractPts"] == 10 and t0["newBags"] == 12 and t0["bagsAfter"] == 1, t0
assert t0["bagPenalties"] == 2 and t0["bagPts"] == -200, t0
assert len(t0["nils"]) == 1 and t0["nils"][0]["made"] is True and t0["nils"][0]["pts"] == 100, t0
assert t0["contractPts"] + t0["newBags"] + sum(n["pts"] for n in t0["nils"]) + t0["bagPts"] == t0["points"] == -78, t0

# Failed Nil: -100 nil penalty + failed nil's tricks count toward partner's contract
g.bids = [0, 4, 5, 4]
g.tricks = [2, 4, 4, 3]
g.bags = [0, 0]
g.team_score = [0, 0]
g.end_hand()
rev3 = g.table(ps[0], 0)["bidReview"][-1]["teams"][0]
assert rev3["contract"] == 5 and rev3["tricks"] == 6 and rev3["made"] is True, rev3
assert rev3["nils"][0]["made"] is False and rev3["nils"][0]["pts"] == -100, rev3
assert rev3["contractPts"] == 50 and rev3["newBags"] == 1 and rev3["points"] == -49, rev3
assert rev3["contractPts"] + rev3["newBags"] + sum(n["pts"] for n in rev3["nils"]) + rev3["bagPts"] == rev3["points"], rev3

print("ok  " if ok else "FAIL")
sys.exit(0 if ok else 1)
