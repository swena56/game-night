"""Cheat (#664): hands can be sorted by rank, the Call window has a clock bar, and each seat shows whether it
has believed the claim yet.

    python3 tests/cheat_call_window.py
"""
import os
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, ROOT)
sys.path.insert(0, os.path.join(ROOT, "tests"))
import server  # noqa: E402
import testkit  # noqa: E402
testkit.seasoned_players()

fails = []


def check(name, ok, detail=""):
    print(f"{'ok  ' if ok else 'FAIL'} {name}{f'  ({detail})' if detail else ''}")
    if not ok:
        fails.append(name)


room = server.Room("TEST")
ps = [room.add_player(n) for n in ("Ann", "Bo", "Cy")]
room.switch_game("cheat")
room.start()
g = room.game
seat = lambda p: g.seats.index(p.id)
t = g.view(ps[0])["cheat"]
check("the hand can be sorted by rank", t.get("sortable") is True)
check("no clock while playing", "clock" not in t)
player = room.players[room.turn]
i = seat(player)
g.act(player, {"type": "play", "cards": g.hands[i][:1], "rank": g.claimable()[0]})
others = [p for p in ps if p is not player]
t = g.view(others[0])["cheat"]
check("the call window has a clock", t.get("clock") and 0 < t["clock"]["left"] <= t["clock"]["total"], t.get("clock"))
check("everyone else is deciding", all("🤔 deciding" in t["info"][seat(p)]["tags"] for p in others))
g.act(others[0], {"type": "believe"})
t = g.view(others[1])["cheat"]
check("a believer is marked", "✓ believes" in t["info"][seat(others[0])]["tags"] and "🤔 deciding" in t["info"][seat(others[1])]["tags"])

print("all ok" if not fails else "FAILED")
sys.exit(1 if fails else 0)
