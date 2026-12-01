"""Room names are required; feedback names remain optional (report #448)."""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
import server

before = set(server.ROOMS)
try:
    server.create_room({"name": "   "})
    raise AssertionError("blank name was accepted")
except server.GameError as exc:
    assert str(exc) == "Enter a name."
assert set(server.ROOMS) == before, "invalid request registered a room"
assert server.clean_feedback_name("  ") is None
assert server.clean_feedback_name("  Jane  Doe ") == "Jane Doe"
print("room name validation OK")
