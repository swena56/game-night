"""Device profile storage and idempotent record merging for Game Night."""
import hashlib
import json
import os
import secrets
import threading
import time

from games import CATEGORIES, GameError
from games.putt import DAILY_HOLES

PROFILE_LOCK = threading.Lock()
PROFILE_MAX = 64_000
PROFILE_POST_MAX = 70_000
BENCHMARK_MAX = 160_000
PROFILE_WITH_BENCHMARKS_MAX = PROFILE_POST_MAX + BENCHMARK_MAX

_cfg = None


def configure(cfg):
    """Bind the server module so runtime/test path overrides (e.g. PROFILE_DIR) apply."""
    global _cfg
    _cfg = cfg


def _profile_dir():
    if _cfg is not None:
        return _cfg.PROFILE_DIR
    return os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "data", "profiles")


def _profile_path(body):
    pid, key = body.get("id"), body.get("key")
    if not (isinstance(pid, str) and len(pid) == 16 and all(c in "0123456789abcdef" for c in pid)):
        raise GameError("Bad device id.")
    if not (isinstance(key, str) and 16 <= len(key) <= 64 and key.replace("-", "").replace("_", "").isalnum() and key.isascii()):
        raise GameError("Bad device key.")
    return os.path.join(_profile_dir(), pid + ".json"), hashlib.sha256(key.encode()).hexdigest()


def _profile_read(path, keyhash):
    try:
        with open(path, encoding="utf-8") as f:
            saved = json.load(f)
    except FileNotFoundError:
        return None
    except (OSError, ValueError):
        return None  # a broken file: the next write replaces it
    if not secrets.compare_digest(str(saved.get("keyhash", "")), keyhash):
        raise GameError("That record belongs to another device.")
    return current_ids(saved["profile"]) if isinstance(saved.get("profile"), dict) else {}


def current_ids(profile):
    """Torchworn's id used to be "shattered": read a record kept under it (games, badges, dailies) as Torchworn's."""
    text = json.dumps(profile)
    if '"shattered' not in text:
        return profile
    return json.loads(text.replace('"shattered"', '"torchworn"').replace('"shattered:', '"torchworn:'))


def _seen_time(k):
    try:
        return float(str(k).rsplit(":", 1)[1])
    except (IndexError, ValueError):
        return 0.0


def merge_profile(old, new):
    """Merge two copies of one device's record: the larger of each count (the smaller best for low-score games),
    the union of badges, finished games and unlocks; anything else from the newer copy. Idempotent:
    merging the result with either side again changes nothing."""
    old = old if isinstance(old, dict) else {}
    new = new if isinstance(new, dict) else {}
    out = {**old, **new}
    num = lambda v: v if isinstance(v, (int, float)) and not isinstance(v, bool) else None
    old_cat = old.get("categoryXp") if isinstance(old.get("categoryXp"), dict) else {}
    new_cat = new.get("categoryXp") if isinstance(new.get("categoryXp"), dict) else {}
    out["categoryXp"] = {cat: max(0, *(num(v) or 0 for v in (old_cat.get(cat), new_cat.get(cat))))
                         for cat, _ in CATEGORIES}
    for k in ("xp", "lvl"):
        vals = [v for v in (num(old.get(k)), num(new.get(k))) if v is not None]
        if vals:
            out[k] = max(vals)
    if old.get("since") and new.get("since"):
        out["since"] = min(str(old["since"]), str(new["since"]))
    games = {}
    og, ng = old.get("games") if isinstance(old.get("games"), dict) else {}, new.get("games") if isinstance(new.get("games"), dict) else {}
    for gid in {**og, **ng}:
        a, b = og.get(gid) if isinstance(og.get(gid), dict) else {}, ng.get(gid) if isinstance(ng.get(gid), dict) else {}
        g = {**a, **b}
        for k in ("played", "wins", "stars"):
            vals = [v for v in (num(a.get(k)), num(b.get(k))) if v is not None]
            if vals:
                g[k] = max(vals)
        if a.get("low") or b.get("low"):
            g["low"] = True
        if a.get("tried") or b.get("tried"):
            g["tried"] = True
        bests = [v for v in (num(a.get("best")), num(b.get("best"))) if v is not None]
        if bests:
            g["best"] = min(bests) if g.get("low") else max(bests)
        if a.get("lastAt") or b.get("lastAt"):
            g["lastAt"] = max(str(a.get("lastAt") or ""), str(b.get("lastAt") or ""))
        if isinstance(a.get("data"), dict) or isinstance(b.get("data"), dict):
            g["data"] = {**(a.get("data") if isinstance(a.get("data"), dict) else {}), **(b.get("data") if isinstance(b.get("data"), dict) else {})}
        games[gid] = g
    out["games"] = games

    def benchmarks(profile):
        value = profile.get("benchmarks")
        return value if isinstance(value, dict) else {}

    a_records, b_records = benchmarks(old), benchmarks(new)
    records = {}
    for key in a_records.keys() | b_records.keys():
        sources = [value for value in (a_records.get(key), b_records.get(key)) if isinstance(value, dict)]
        if not sources:
            continue
        valid = [source for source in sources if isinstance(source.get("recent"), list)]
        if not valid:
            continue
        record = dict(valid[-1])
        recent = {row[0]: row for source in valid for row in source["recent"]
                  if isinstance(row, list) and len(row) == 3 and isinstance(row[0], str)
                  and num(row[1]) is not None and num(row[2]) is not None}
        record["recent"] = sorted(recent.values(), key=lambda row: (row[1], row[0]))[-5:]
        if not record["recent"]:
            continue
        bests = [source["best"] for source in valid if num(source.get("best")) is not None]
        if record.get("kind") in ("wins", "crew") and len(record["recent"]) == 5:
            bests.append(sum(row[2] for row in record["recent"]))
        if bests:
            choose = min if record.get("kind") in ("lowPoints", "strokes", "time") else max
            record["best"] = choose(bests)
        if record.get("game") == "putt" and any("bestHoles" in source for source in valid):
            record.pop("bestHoles", None)
            for source in reversed(valid):
                holes = source.get("bestHoles")
                if (isinstance(holes, list) and len(holes) == DAILY_HOLES
                        and all(type(strokes) is int and strokes > 0 for strokes in holes)
                        and sum(holes) == record.get("best")):
                    record["bestHoles"] = holes
                    break
        records[key] = record
    if records:
        out["benchmarks"] = dict(sorted(records.items(), key=lambda pair:
                                        (pair[1]["recent"][-1][1], pair[0]))[-256:])

    # 📅 Daily three: the best streak, the latest finished day with its streak, and the games done that day on either copy
    od, nd = (x.get("daily") if isinstance(x.get("daily"), dict) else {} for x in (old, new))
    if od or nd:
        d = {**od, **nd}
        d["best"] = max(num(od.get("best")) or 0, num(nd.get("best")) or 0)
        if str(od.get("lastFull") or "") > str(nd.get("lastFull") or ""):
            d["lastFull"], d["streak"] = od.get("lastFull"), od.get("streak", 0)
        if str(od.get("date") or "") > str(nd.get("date") or ""):
            d["date"], d["games"], d["done"] = od.get("date"), od.get("games"), od.get("done")
        elif od.get("date") == nd.get("date") and isinstance(od.get("done"), list) and isinstance(nd.get("done"), list):
            d["done"] = list(dict.fromkeys([*od["done"], *nd["done"]]))
        out["daily"] = d

    ob, nb = old.get("badges") if isinstance(old.get("badges"), dict) else {}, new.get("badges") if isinstance(new.get("badges"), dict) else {}
    badges = {}
    for k in {**ob, **nb}:
        a, b = ob.get(k) if isinstance(ob.get(k), dict) else {}, nb.get(k) if isinstance(nb.get(k), dict) else {}
        badges[k] = {**a, **b, "n": max(num(a.get("n")) or 0, num(b.get("n")) or 0)}
    out["badges"] = badges
    seen = {str(k) for x in (old, new) for k in (x.get("seen") if isinstance(x.get("seen"), list) else [])}
    out["seen"] = sorted(seen, key=lambda k: (_seen_time(k), k))[-40:]
    unl = [str(u) for x in (old, new) for u in (x.get("unl") if isinstance(x.get("unl"), list) else [])]
    out["unl"] = list(dict.fromkeys(unl))
    # per-room badge snapshots: this device's own copy, else the saved one (a cleared browser doesn't count badges twice)
    if not (isinstance(new.get("snap"), dict) and new["snap"]) and isinstance(old.get("snap"), dict):
        out["snap"] = old["snap"]
    return out


def profile_get(body):
    path, keyhash = _profile_path(body)
    with PROFILE_LOCK:
        return {"profile": _profile_read(path, keyhash) or {}}


def profile_fits(profile):
    base = {key: value for key, value in profile.items() if key != "benchmarks"}
    size = lambda value: len(json.dumps(value, separators=(",", ":")))
    return size(base) <= PROFILE_MAX and size(profile.get("benchmarks", {})) <= BENCHMARK_MAX


def profile_put(body):
    path, keyhash = _profile_path(body)
    prof = body.get("profile")
    if not isinstance(prof, dict):
        raise GameError("Send a record.")
    if not profile_fits(prof):
        raise GameError("That record is too big.")
    pdir = _profile_dir()
    with PROFILE_LOCK:
        merged = merge_profile(_profile_read(path, keyhash), current_ids(prof))
        if not profile_fits(merged):
            raise GameError("That record is too big.")
        os.makedirs(pdir, exist_ok=True)
        tmp = path + ".tmp"
        with open(tmp, "w", encoding="utf-8") as f:
            json.dump({"keyhash": keyhash, "at": time.time(), "profile": merged}, f, separators=(",", ":"))
        os.replace(tmp, path)
    return {"profile": merged}
