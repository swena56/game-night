"""Room names are required; feedback names remain optional (report #448)."""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
import server

before = set(server.ROOMS)
created = server.create_room({"name": "   "})
assert created["code"] in server.ROOMS
host = server.ROOMS[created["code"]].players[created["pid"]]
assert host.name.startswith("Player") and len(host.name) == 10, host.name
joined = server.join_room({"code": created["code"], "name": "\t\n "})
guest = server.ROOMS[created["code"]].players[joined["pid"]]
assert guest.name.startswith("Player") and len(guest.name) == 10, guest.name
assert server.clean_feedback_name("  ") is None
assert server.clean_feedback_name("  Jane  Doe ") == "Jane Doe"
try:
    server.clean_name("   ")
    raise AssertionError("clean_name accepted blank")
except server.GameError as exc:
    assert str(exc) == "Enter a name."
print("room name validation OK")
