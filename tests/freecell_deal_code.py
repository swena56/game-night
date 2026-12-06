"""#2290 FreeCell deal codes: F1-<n> replays the same layout; bad codes are refused; changing Deals clears it."""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
import server
import testkit
from games.base import GameError

testkit.seasoned_players()


def room(code=None):
    r = server.Room("TEST")
    host = r.add_player("Host")
    r.switch_game("freecell")
    if code:
        r.change_settings(host, {"deal_code": code})
    return r, host


r1, h1 = room("f1-4242")
assert r1.settings["deal_code"] == "F1-4242" and r1.settings["daily"] is False
r1.start()
r2, h2 = room("F1-4242")
r2.start()
assert r1.game.deal_no == r2.game.deal_no == 4242
assert r1.game.deal == r2.game.deal, "the same code deals the same layout"
v = r1.game.view(h1)["freecell"]
assert v["deal"] == 4242
for bad in ("K1-1-5", "F1-0", "F1-1234567", "F2-5", 7):
    r, h = room()
    try:
        r.change_settings(h, {"deal_code": bad})
        raise AssertionError(f"accepted {bad!r}")
    except GameError:
        pass
r, h = room("F1-99")
r.change_settings(h, {"daily": True})
assert "deal_code" not in r.settings, "choosing today's deals drops the code"
r.change_settings(h, {"deal_code": "F1-99"})
r.change_settings(h, {"deal_code": ""})
assert "deal_code" not in r.settings
print("all ok")
