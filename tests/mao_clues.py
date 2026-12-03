"""Mao (#665): penalty reasons collect in a 'Penalties seen' list under the scores, and after a jack names a
suit the note asks for that suit (a matching rank no longer counts).

    python3 tests/mao_clues.py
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


r = server.Room("TEST")
ann, bo = r.add_player("Ann"), r.add_player("Bo")
r.switch_game("mao")
r.start()
g = r.game
check("no clue list before any penalty", "Penalties seen" not in g.view(ann)["mao"]["scores"]["hint"])
g.penalty(0, "talking")
g.penalty(1, "talking")
g.penalty(0, 'failure to say "Mao"', "mao")
hint = g.view(bo)["mao"]["scores"]["hint"]
check("reasons are listed once, with a count", "talking ×2" in hint and hint.count("talking") == 1, hint)
check("secret-rule penalties are flagged", '🔎 failure to say "Mao"' in hint, hint)
p = r.players[r.turn]
g.stage = "play"
g.want_suit = None
check("normal note: suit or rank", "Match suit or rank" in g.view(p)["mao"]["note"])
g.want_suit = "H"
note = g.view(p)["mao"]["note"]
check("after a jack names a suit, the note asks for it", "hearts" in note and "Match suit or rank" not in note, note)

print("all ok" if not fails else "FAILED")
sys.exit(1 if fails else 0)
