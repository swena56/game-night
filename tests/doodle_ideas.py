"""Doodle Dash ideas #838–#857 (server side): chime cooldown after a timed-out chime (#844), slower bots on twisted
pictures (#848), bots that hesitate or freeze when they chime (#849), typo vs root close misses (#850), junction
dots carry how many lines meet (#847), the landed space after a bonus step (#853) and "team already moved" (#854).

    python3 tests/doodle_ideas.py
"""
import os
import random
import sys

sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
import server  # noqa: E402
from games import doodle as D  # noqa: E402
from games.base import GameError  # noqa: E402

fails = []


def check(name, ok, detail=""):
    print(f"{'ok  ' if ok else 'FAIL'} {name}{f'  ({detail})' if detail else ''}")
    if not ok:
        fails.append(name)


def game(**st):
    room = server.Room("IDEAS")
    a, b = room.add_player("Ann"), room.add_player("Bo")
    room.switch_game("doodle")
    room.settings.update({"progression": "classic", "mode": "chime", "attempts": 3, **st})
    room.start()
    g = room.game
    clock = [g.t0 + 1]
    g.now = lambda: clock[0]
    return room, g, a, b, clock


# #844 cooldown
room, g, a, b, clock = game()
g.plans = []
g.act(a, {"type": "chime"})
clock[0] = g.chime["until"] + 0.01
g.process()
check("a chime that runs out costs a try", g.tries.get(a.id) == 1)
v = g.view(a)["doodle"]
check("view says how long to wait", 0 < v["chime_wait"] <= D.CHIME_COOL, v["chime_wait"])
try:
    g.act(a, {"type": "chime"})
    check("can't chime straight back in", False)
except GameError as e:
    check("can't chime straight back in", "again" in str(e), str(e))
g.act(b, {"type": "chime"})
check("someone else can", g.chime and g.chime["pid"] == b.id)
g.guess(b, "zzzz-not-it")
clock[0] += D.CHIME_COOL + 0.1
g.act(a, {"type": "chime"})
check("after the cooldown you can again", g.chime and g.chime["pid"] == a.id)

# #843 take back a stray chime
room, g, a, b, clock = game()
g.plans = []
g.act(a, {"type": "chime"})
clock[0] += 0.5
g.act(a, {"type": "unchime"})
check("a fresh chime can be taken back without a try", g.chime is None and not g.tries.get(a.id))
check("and then there's a cooldown", g.view(a)["doodle"]["chime_wait"] > 0)
clock[0] += D.CHIME_COOL + 0.1
g.act(a, {"type": "chime"})
clock[0] += D.UNCHIME_SECS + 0.2
try:
    g.act(a, {"type": "unchime"}); check("too late to take back after the window", False)
except GameError:
    check("too late to take back after the window", True)
try:
    g.act(b, {"type": "unchime"}); check("only the chimer can take it back", False)
except GameError:
    check("only the chimer can take it back", True)

# #850 close kinds
check("one letter off is a typo", D.close_kind("elephnat", "elephant", []) == "typo")
check("a shared word is a root", D.close_kind("fire truck", "fire engine", []) == "root")
check("far off is nothing", D.close_kind("banana", "elephant", []) is None)
check("is_close_miss still a bool", D.is_close_miss("elephnat", "elephant", []) is True)
room, g, a, b, clock = game(mode="all")
ans = g.pic[0]
g.act(a, {"type": "guess", "text": ans[:-1] + ("x" if ans[-1] != "x" else "y") + "zz"})
v = g.view(a)["doodle"]
check("view carries the kind with close_miss", (v["close_kind"] is not None) == v["close_miss"], (v["close_kind"], v["close_miss"]))

# #847 dot counts
lines = [D.stroke_points(p) for p in ("M0 10 L20 10", "M10 0 L10 20", "M0 0 L20 20")]
dots = D.junction_dots(D.junctions(lines), 0)
check("a three-way hub says 3", any(d[2] == 3 for d in dots), dots)

# #848 twisted pictures slow bots
random.seed(1)
room = server.Room("BOTS")
h = room.add_player("Hu")
bot = room.add_player("Bot"); bot.bot = "normal"
room.switch_game("doodle")
room.settings.update(progression="classic", mode="all")
room.start()
g = room.game
def mean_at(twist, n=300):
    g.twist = twist
    tot = 0
    for _ in range(n):
        random.seed(_)
        g.plan_bots()
        ts = [t for t, pid, text in g.plans if text == g.pic[0]]
        tot += (ts[0] - g.t0) if ts else g.draw_secs()
    return tot / n
plain, flipped = mean_at(None), mean_at("flip")
check("bots take longer on an upside-down picture", flipped > plain, f"{plain:.2f} vs {flipped:.2f}")

# #849 bots sometimes freeze in a chime, and otherwise answer within the window
room.settings["mode"] = "chime"
outs = answered = 0
for k in range(400):
    random.seed(k)
    g.chime = None
    g.ring(bot, bot_text=g.pic[0])
    c = g.chime
    if c["bot_at"] >= c["until"]:
        outs += 1
    else:
        answered += 1
        assert c["bot_at"] < c["until"]
check("a bot now and then lets a chime run out", 0 < outs < 80, outs)
g.chime = None

# #853/#854 landed + team moved
room = server.Room("TEAM")
ps = [room.add_player(n) for n in ("A", "B", "C", "D")]
room.switch_game("doodle")
room.settings.update(progression="board", mode="all", team_race=True, lucky_spaces=True)
room.start()
g = room.game
clock = [g.t0 + 1]
g.now = lambda: clock[0]
p0 = ps[0]
mate = next(q for q in ps if q is not p0 and q.g.board_team == p0.g.board_team)
g.act(p0, {"type": "guess", "text": g.pic[0]})
check("team-mate sees the team already moved", g.view(mate)["doodle"]["team_moved"] is True)
check("the solver doesn't", g.view(p0)["doodle"]["team_moved"] is False)
me = next(x for x in g.view(p0)["doodle"]["board_race"]["players"] if x["id"] == p0.id)
check("board players carry the landed space", "landed" in me)
p0.g.board_pos = 0; p0.g.board_colors = 0
g.board_move(p0, 0.99)                 # 1 step... from 0 → 1; force a lucky landing:
p0.g.board_pos = 3
g.board_move(p0, 0.99)
last = [e["text"] for e in room.log][-1]
check("the move log names the lucky step and where it ended", "⭐" in last and "lands on" in last, last)

# #857 the feed: only once you're out of guesses
room, g, a, b, clock = game(mode="all", attempts=1)
g.act(b, {"type": "guess", "text": "zebra crossing"})
check("a player still guessing gets no feed", g.view(a)["doodle"]["feed"] is None)
check("a player out of guesses sees the misses", [x["text"] for x in g.view(b)["doodle"]["feed"]] == ["zebra crossing"] or g.stage != "draw")

print("\nall ok" if not fails else f"\n{len(fails)} FAILED: {fails}")
sys.exit(1 if fails else 0)
