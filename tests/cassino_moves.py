"""Cassino large combinations and build commitments (feedback #626–628)."""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from games.cassino import Cassino, num
from games.cardbase import rank


def loose(card):
    return {"cards": [card], "value": num(card), "owner": None, "rank": rank(card)}


g = Cassino.__new__(Cassino)
g.hands = [["9H"]]
g.table_items = [loose(c) for c in ("AC", "AD", "AH", "AS", "2C", "3C")]
assert any(m["kind"] == "take" and len(m["items"]) == 6 for m in g.moves_for(0))

g.hands = [["2C", "6C"]]
g.table_items = [loose(c) for c in ("AC", "AD", "AH", "AS")]
assert any(m["kind"] == "build" and m["card"] == "2C" and m["value"] == 6 and len(m["items"]) == 4 for m in g.moves_for(0))

g.hands = [["8C", "2C"]]
g.table_items = [{"cards": ["3C", "5C"], "value": 8, "owner": 0, "rank": None}, loose("8D")]
moves = g.moves_for(0)
assert any(m["card"] == "8C" and m["kind"] == "take" and 0 in m["items"] for m in moves)
assert not any(m["card"] == "8C" and 0 not in m["items"] for m in moves)
g.hands = [["8C", "8H"]]
assert any(m["card"] == "8C" and m["kind"] == "take" and m["items"] == [1] for m in g.moves_for(0))

# One matching card must be able to take multiple builds it is committed to (#2416).
g.hands = [["5S"]]
g.table_items = [{"cards": ["2C", "3C"], "value": 5, "owner": 0, "rank": None},
                 {"cards": ["AD", "4D"], "value": 5, "owner": 0, "rank": None}]
assert any(m["kind"] == "take" and m["items"] == [0, 1] for m in g.moves_for(0))
print("Cassino move checks passed")
