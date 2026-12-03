"""Gin Rummy (#663): the hand is shown meld by meld, then deadwood, with a tag per card; the knock showdown
keeps melds, laid-off cards and deadwood apart (laid-off cards used to vanish from it).

    python3 tests/gin_groups.py
"""
import os
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, ROOT)
sys.path.insert(0, os.path.join(ROOT, "tests"))
import server  # noqa: E402
from testkit import seasoned_players  # noqa: E402

seasoned_players()
fails = []


def check(name, ok, detail=""):
    print(f"{'ok  ' if ok else 'FAIL'} {name}{f'  ({detail})' if detail else ''}")
    if not ok:
        fails.append(name)


r = server.Room("TEST")
ann = r.add_player("Ann")
r.add_bot("easy")
r.switch_game("gin")
r.start()
g = r.game
i = g.seats.index(ann.id)
o = 1 - i
g.hands[i] = ["2H", "3H", "4H", "7S", "7D", "7C", "KD", "QS", "9C", "AD"]
g.hands[o] = ["5H", "6H", "8D", "8S", "8C", "JC", "TD", "9S", "2C", "3D"]
t = g.view(ann)["gin"]
kinds = [t["handTags"][c]["kind"] for c in t["hand"]]
check("melds first, then deadwood", kinds[:6] == ["meld"] * 6 and set(kinds[6:]) == {"dead"}, t["hand"])
check("each meld starts a group", sum(1 for c in t["hand"] if t["handTags"][c].get("start")) == 3)
g.hands[i] = ["2H", "3H", "4H", "7S", "7D", "7C", "KD", "QD", "JD", "AS"]
g.do_knock(i)
t = g.view(ann)["gin"]
defender = t["piles"][1]
check("laid-off cards are on the showdown", {"5H", "6H"} <= set(defender["cards"]), defender["cards"])
lay = [c for c, tag in zip(defender["cards"], defender["tags"]) if tag["kind"] == "lay"]
check("…tagged as laid off (5-6♥ on 2-3-4♥, 10♦ on J-Q-K♦)", set(lay) == {"5H", "6H", "TD"}, lay)
check("every showdown card has a tag", all(len(p["cards"]) == len(p["tags"]) for p in t["piles"]))

print("all ok" if not fails else "FAILED")
sys.exit(1 if fails else 0)
