"""Public directory visibility and joins use the room's current state."""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
import server

created = server.create_room({"name": "Host"})
room = server.ROOMS[created["code"]]
host = room.players[created["pid"]]
assert server.public_rooms() == []
room.set_public(host, True)
assert server.public_rooms()[0]["code"] == room.code
guest = server.join_room({"name": "Guest", "code": room.code}, public_only=True)
try:
    room.set_public(room.players[guest["pid"]], False)
    raise AssertionError("guest changed room visibility")
except server.GameError:
    pass
room.settings["locked"] = True
assert server.public_rooms() == []
room.settings["locked"] = False
room.phase = "playing"
listing = server.public_rooms()[0]
assert listing["phase"] == "playing" and listing["spectator"]
watcher = server.join_room({"name": "Watcher", "code": room.code}, public_only=True)
assert room.players[watcher["pid"]].spectator
room.phase = "lobby"
room.set_public(host, False)
try:
    server.join_room({"name": "Late", "code": room.code}, public_only=True)
    raise AssertionError("joined a room after it became private")
except server.GameError:
    pass
assert server.join_room({"name": "Invited", "code": room.code})
server.ROOMS.pop(room.code)
print("public rooms OK")
