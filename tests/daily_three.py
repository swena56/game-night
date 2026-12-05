"""📅 Daily three: the catalogue says how each game goes on its daily seed (`daily` settings, `dailyBots`), every one
of those starts solo on the server, and static/profile.js picks three a day, counts only daily-seeded finishes and keeps
the day streak (checked in Node against fake states). The server's profile mirror merges two copies' streaks.

    python3 tests/daily_three.py        # a few seconds (needs node)
"""
import json
import os
import subprocess
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, ROOT)
sys.path.insert(0, os.path.join(ROOT, "tests"))
import server  # noqa: E402
import testkit  # noqa: E402
from games import GAME_LIST, GAMES  # noqa: E402
from games.server_profiles import merge_profile  # noqa: E402

testkit.seasoned_players()
fails = []


def check(name, ok, detail=""):
    print(f"{'ok  ' if ok else 'FAIL'} {name}{f'  ({detail})' if detail else ''}")
    if not ok:
        fails.append(name)


daily = [g for g in GAME_LIST if "daily" in g]
check("about thirty games have a daily seed", len(daily) >= 25, len(daily))
for g in daily:
    schema = GAMES[g["id"]].settings_schema
    for key, value in g["daily"].items():
        allowed = [o for o, _ in schema[key][1]]
        check(f"{g['id']}: {key}={value!r} is a choice", key in schema and value in allowed)
    room = server.Room("D" + g["id"][:3].upper())
    host = room.add_player("Solo")
    try:
        room.act(host, {"type": "settings", "settings": {"game": g["id"]}})
        room.act(host, {"type": "settings", "settings": g["daily"]})
        for _ in range(g.get("dailyBots", g.get("soloBots", 1))):
            room.act(host, {"type": "add_bot", "level": "easy"})
        room.act(host, {"type": "start"})
        ok = room.phase == "playing" and all(room.settings.get(k) == v for k, v in g["daily"].items())
        check(f"{g['id']}: starts solo on its daily seed", ok, room.phase)
    except server.GameError as e:
        check(f"{g['id']}: starts solo on its daily seed", False, e)
body = server._GAMES_LIST_JS_PAYLOAD[1].decode("utf-8")   # (etag, raw, gzip)
check("/games/list.js carries the daily settings", '"daily":{"daily":true}' in body and '"dailyBots":0' in body)

# the mirror: the best streak, the latest finished day with its streak, and the union of today's finished games
a = {"daily": {"date": "2026-12-05", "games": ["x", "y", "z"], "done": ["x"], "streak": 4, "best": 6, "lastFull": "2026-12-04"}}
b = {"daily": {"date": "2026-12-05", "games": ["x", "y", "z"], "done": ["y"], "streak": 1, "best": 1, "lastFull": "2026-11-20"}}
m = merge_profile(a, b)["daily"]
check("merge keeps the best and the later streak", (m["best"], m["streak"], m["lastFull"]) == (6, 4, "2026-12-04"), m)
check("merge joins today's finished games", sorted(m["done"]) == ["x", "y"], m["done"])
check("merge is idempotent", merge_profile(merge_profile(a, b), b)["daily"] == m and merge_profile(a, merge_profile(a, b))["daily"] == m)

catalog = {"categories": [["party", "Party"], ["action", "Action"], ["words", "Words"], ["cards", "Cards"]],
           "games": [{k: g[k] for k in ("id", "name", "icon", "category", "unlockLevel", "daily") if k in g} for g in GAME_LIST]}
node = r"""
const fs = require('fs'); let mem = {};
global.load = (k) => (k in mem ? JSON.parse(mem[k]) : null);
global.store = (k, v) => { if (v == null) delete mem[k]; else mem[k] = JSON.stringify(v); };
global.SOLO_GAMES = [];
global.GAME_CATALOG = JSON.parse(process.argv[2]);
let now = Date.parse('2026-12-05T15:00:00Z');
const RealDate = Date;
global.Date = class extends RealDate { constructor(...a) { super(...(a.length ? a : [now])); } static now() { return now; } };
eval(fs.readFileSync(process.argv[1], 'utf8') + ';global.Profile = Profile;');
const out = {};
const info = (id) => GAME_CATALOG.games.find((g) => g.id === id);
let t = 0;
const finish = (game, daily = true) => {
  const settings = daily ? { ...info(game).daily } : {};
  return Profile.onState({ code: 'D' + (++t), gameId: game, settings, phase: 'over', me: { id: 'me' }, games: [], players: [{ id: 'me' }],
    history: [{ game, icon: '', name: game, at: t, players: [{ id: 'me', name: 'me', bot: null, score: 1, won: true }, { id: 'b', name: 'b', bot: 'easy', score: 0 }] }] });
};
const d1 = Profile.daily();
out.three = d1.games.length;
out.distinctCats = new Set(d1.games.map((id) => info(id).category)).size;
out.allDaily = d1.games.every((id) => info(id).daily);
out.samePick = JSON.stringify(Profile.pickDaily('2026-12-05', {})) === JSON.stringify(Profile.pickDaily('2026-12-05', {}));
out.otherDay = JSON.stringify(Profile.pickDaily('2026-12-06', {})) !== JSON.stringify(Profile.pickDaily('2026-12-05', {}));
// a plain (not daily-seeded) game of the same id doesn't count
finish(d1.games[0], false);
out.plainSkipped = Profile.daily().done.length;
const n1 = finish(d1.games[0]);
out.firstNews = n1.find((s) => s.includes('Daily three')) || '';
finish(d1.games[0]);  // twice doesn't count twice
out.noDouble = Profile.daily().done.length;
finish(d1.games[1]);
const xpBefore = JSON.parse(mem['gn.profile']).xp;
const n3 = finish(d1.games[2]);
const after = Profile.daily();
out.doneAll = after.done.length; out.streak1 = after.streak; out.next = after.next;
out.xpLine = JSON.parse(mem['gn.profile']).last.lines.some(([l]) => l.startsWith('📅 Daily three'));
out.xpUp = JSON.parse(mem['gn.profile']).xp - xpBefore;
out.complete = n3.some((s) => s.includes('complete'));
// the next day: a new three, the streak still shows; finishing them makes it 2
now += 864e5;
const d2 = Profile.daily();
out.newDay = d2.done.length === 0 && d2.streak === 1 && d2.date === '2026-12-06';
for (const id of d2.games) finish(id);
out.streak2 = Profile.daily().streak;
// a missed day: the streak shows 0, and finishing starts again at 1
now += 2 * 864e5;
out.missed = Profile.daily().streak;
for (const id of Profile.daily().games) finish(id);
out.restart = Profile.daily().streak; out.best = Profile.daily().best;
console.log(JSON.stringify(out));
"""
res = subprocess.run(["node", "-e", node, os.path.join(ROOT, "static/profile.js"), json.dumps(catalog)],
                     capture_output=True, text=True, timeout=60)
if res.returncode:
    print(res.stderr)
    sys.exit(1)
o = json.loads(res.stdout.strip().splitlines()[-1])
check("three games a day", o["three"] == 3, o)
check("from three categories", o["distinctCats"] == 3, o["distinctCats"])
check("all of them have a daily seed", o["allDaily"])
check("the same pick for the same day", o["samePick"])
check("another pick the next day", o["otherDay"])
check("a game off its daily seed doesn't count", o["plainSkipped"] == 0)
check("the first one says 1/3", "1/3" in o["firstNews"], o["firstNews"])
check("finishing one twice counts once", o["noDouble"] == 1)
check("all three: done, streak 1", (o["doneAll"], o["streak1"], o["next"]) == (3, 1, None), o)
check("the results card shows the daily XP", o["xpLine"] and o["xpUp"] >= 60, o["xpUp"])
check("completion news", o["complete"])
check("next day: fresh three, streak carried", o["newDay"])
check("two days in a row: streak 2", o["streak2"] == 2, o["streak2"])
check("a missed day shows 0", o["missed"] == 0, o["missed"])
check("after a gap it starts again at 1, best kept", (o["restart"], o["best"]) == (1, 2), o)

print(f"\n{len(fails)} failed" if fails else "\nDaily three checks passed")
sys.exit(1 if fails else 0)
