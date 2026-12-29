"""Feedback inbox, screenshot attachments, and doodle review storage for Game Night."""
import base64
import binascii
import hashlib
import json
import math
import os
import re
import secrets
import threading
import time

from games import GAMES, GameError, doodle_edits

FEEDBACK_KINDS = ("bug", "idea", "table", "play")
FEEDBACK_MAX_BYTES = 8 * 1024 * 1024
FEEDBACK_PRIORITIES = ("high", "", "low", "none")
# "wontfix": closed without a fix (declined, out of scope). Closed like "done", but nothing ships for it.
FEEDBACK_STATUSES = ("open", "done", "wontfix")
SHOT_TYPES = {"png": ("image/png", b"\x89PNG\r\n\x1a\n"), "jpg": ("image/jpeg", b"\xff\xd8\xff"), "webp": ("image/webp", b"RIFF")}
SHOT_NAME = re.compile(r"[0-9]{1,9}-[0-9a-f]{12}\.(?:png|jpg|webp)")
SHOT_MAX_BYTES, SHOTS_PER_REPORT = 2 * 1024 * 1024, 4
SHOT_TOTAL_BYTES = 100 * 1024 * 1024

FEEDBACK_LOCK = threading.Lock()
DOODLE_REVIEW_LOCK = threading.Lock()

_cfg = None


def configure(cfg):
    """Bind the server module so runtime/test path overrides apply."""
    global _cfg
    _cfg = cfg


class FeedbackStorageError(Exception):
    """The feedback status file needs repair before it can be read or changed."""


def _capacity_error():
    return getattr(_cfg, "CapacityError", GameError)


def _limit(name):
    """The server module's value wins, so a test or deployment that changes it there is obeyed."""
    return getattr(_cfg, name, globals()[name])


def _feedback_file():
    return _cfg.FEEDBACK_FILE


def _feedback_status_file():
    return _cfg.FEEDBACK_STATUS


def _shot_dir():
    return _cfg.SHOT_DIR


def _doodle_review_file():
    return _cfg.DOODLE_REVIEW_FILE


def doodle_review_catalog():
    """Stable identifiers survive drawing edits and library reordering."""
    from games.doodle_art import ORIGINAL_DRAWINGS, RETIRED_INDICES
    edits = doodle_edits.read_edits()
    drawings = doodle_edits.apply_edits(ORIGINAL_DRAWINGS, edits)
    return [{"id": doodle_edits.picture_id(ORIGINAL_DRAWINGS[i][0], category),
             "index": i, "answer": answer, "category": category, "strokes": strokes,
             "retired": i in RETIRED_INDICES}
            for i, (answer, category, _aliases, strokes) in enumerate(drawings)]


def doodle_review_marks():
    try:
        with open(_doodle_review_file(), encoding="utf-8") as f:
            data = json.load(f)
    except FileNotFoundError:
        return {}
    if not isinstance(data, dict):
        raise ValueError("Drawing review data is invalid.")
    return data


def list_doodle_review():
    with DOODLE_REVIEW_LOCK:
        marks = doodle_review_marks()
    return {"drawings": [{**d, "needs_fix": bool(marks.get(d["id"], False))} for d in doodle_review_catalog()]}


def set_doodle_review(body):
    drawing_id, needs_fix = body.get("id"), body.get("needs_fix")
    if not isinstance(drawing_id, str) or type(needs_fix) is not bool or drawing_id not in {d["id"] for d in doodle_review_catalog()}:
        raise GameError("Invalid drawing or review status.")
    review_file = _doodle_review_file()
    with DOODLE_REVIEW_LOCK:
        marks = doodle_review_marks()
        if needs_fix:
            marks[drawing_id] = True
        else:
            marks.pop(drawing_id, None)
        os.makedirs(os.path.dirname(os.path.abspath(review_file)), exist_ok=True)
        tmp = review_file + ".tmp"
        with open(tmp, "w", encoding="utf-8") as f:
            json.dump(marks, f, sort_keys=True)
        os.replace(tmp, review_file)
    return {"ok": True, "id": drawing_id, "needs_fix": needs_fix}


_DRAWING_TOKEN = re.compile(r"[MLCQZ]|-?(?:\d+\.?\d*|\.\d+)")


def validate_doodle_path(path):
    if not isinstance(path, str) or not path or len(path) > 12000 or not re.fullmatch(r"[MLCQZ0-9.,\s-]+", path):
        return False
    tokens = _DRAWING_TOKEN.findall(path)
    if not tokens or tokens[0] != "M" or _DRAWING_TOKEN.sub("", path).strip(" ,\t\r\n"):
        return False
    arity = {"M": 2, "L": 2, "Q": 4, "C": 6}
    i, command, started = 0, None, False
    while i < len(tokens):
        if tokens[i] in "MLCQZ":
            command = tokens[i]; i += 1
            if command == "Z":
                if not started:
                    return False
                command = None
                continue
        if command not in arity or (command != "M" and not started):
            return False
        count = arity[command]
        if i + count > len(tokens) or any(t in "MLCQZ" for t in tokens[i:i + count]):
            return False
        if any(abs(float(t)) > 1000 for t in tokens[i:i + count]):
            return False
        i += count
        if command == "M":
            started, command = True, "L"
    return started


def save_doodle_edit(body):
    from games.doodle import norm
    drawing_id, answer, strokes = body.get("id"), body.get("answer"), body.get("strokes")
    if not isinstance(drawing_id, str) or not isinstance(answer, str):
        raise GameError("Invalid drawing or answer.")
    answer = " ".join(answer.split())
    if not answer or len(answer) > 40 or not norm(answer):
        raise GameError("Enter an answer of up to 40 characters.")
    if not isinstance(strokes, list) or not 1 <= len(strokes) <= 200 or sum(len(x) if isinstance(x, str) else 12001 for x in strokes) > 100000 or not all(validate_doodle_path(x) for x in strokes):
        raise GameError("Draw at least one valid stroke (up to 200 strokes).")
    with DOODLE_REVIEW_LOCK:
        drawings = doodle_review_catalog()
        drawing = next((d for d in drawings if d["id"] == drawing_id), None)
        if not drawing:
            raise GameError("Drawing not found.")
        from games.doodle_art import ORIGINAL_DRAWINGS, RETIRED_INDICES
        edits = doodle_edits.read_edits()
        current = doodle_edits.apply_edits(ORIGINAL_DRAWINGS, edits)
        for i, (name, _category, aliases, _paths) in enumerate(current):
            if i != drawing["index"] and i not in RETIRED_INDICES and norm(answer) in {norm(v) for v in [name, *aliases]}:
                raise GameError("That answer is already used by another active drawing.")
        edits[drawing_id] = {"answer": answer, "strokes": strokes}
        path = doodle_edits.edits_file()
        os.makedirs(os.path.dirname(os.path.abspath(path)), exist_ok=True)
        tmp = path + ".tmp"
        with open(tmp, "w", encoding="utf-8") as f:
            json.dump(edits, f, ensure_ascii=False, sort_keys=True)
        os.replace(tmp, path)
    return {"ok": True, "restart_required": True}


def submit_feedback(body):
    kind = body.get("kind")
    if kind not in FEEDBACK_KINDS:
        raise GameError("Pick bug or suggestion.")
    text = str(body.get("text") or "").strip()[:2000]
    if len(text) < 5:
        raise GameError("Please describe it in a few words.")
    context = body.get("context") if isinstance(body.get("context"), dict) else {}
    if kind == "table":
        # a table submission carries its share code; it must be a table that builds, so the inbox only ever holds real candidates
        from games.pinball_custom import build, decode_table
        code = context.get("pinball_table")
        if not isinstance(code, str) or len(code) > 8000:
            raise GameError("Send the table's share code (up to 8,000 characters).")
        parts = len(build(decode_table(code))[1]["items"])
        context = {"pinball_table": code, "parts": parts}
    elif len(json.dumps(context)) > 6000:
        game = context.get("game") if isinstance(context.get("game"), str) else None
        context = {"note": "details too large, dropped", **({"game": game} if game else {})}
    request_id = body.get("request_id")
    if request_id is not None and (not isinstance(request_id, str) or not re.fullmatch(r"[0-9a-f]{32}", request_id)):
        raise GameError("Invalid feedback request ID.")
    entry = append_feedback(kind, text, clean_feedback_name(body.get("name")), context, request_id=request_id)
    if not entry.get("_replayed"):
        print(f"{'🐞' if kind == 'bug' else '🎱' if kind == 'table' else '🎮' if kind == 'play' else '💡'} Feedback #{entry['id']}: {text[:80]}")
    return {"ok": True, "id": entry["id"]}


def clean_feedback_name(name):
    return " ".join(str(name or "").split())[:16] or None


def parse_feedback_line(line, number, seen):
    """Reject damaged inbox lines instead of silently hiding reports."""
    try:
        entry = json.loads(line)
    except json.JSONDecodeError as error:
        raise FeedbackStorageError(f"Feedback inbox line {number} is invalid; restore or repair it before continuing.") from error
    if not line.endswith("\n") or not isinstance(entry, dict) or type(entry.get("id")) is not int or entry["id"] <= 0:
        raise FeedbackStorageError(f"Feedback inbox line {number} is invalid; restore or repair it before continuing.")
    if entry["id"] in seen:
        raise FeedbackStorageError(f"Feedback inbox line {number} has a duplicate ID; restore or repair it before continuing.")
    seen.add(entry["id"])
    if isinstance(entry.get("context"), dict) and entry["context"].get("game") == "shattered":
        entry["context"]["game"] = "torchworn"  # its id when the report was sent
    return entry


def append_feedback(kind, text, name, context, *, shots=None, request_id=None, **extra):
    legacy_fingerprint = hashlib.sha256(json.dumps([kind, text, context.get("pinball_table") if kind == "table" else None]).encode()).hexdigest() if request_id else None
    fingerprint = hashlib.sha256(json.dumps([kind, text, name, context], ensure_ascii=False,
                                            sort_keys=True, separators=(",", ":")).encode()).hexdigest() if request_id else None
    fb_file = _feedback_file()
    with FEEDBACK_LOCK:
        previous = None
        try:
            size = os.path.getsize(fb_file)
            with open(fb_file, encoding="utf-8") as f:
                next_id, seen = 1, set()
                for number, line in enumerate(f, 1):
                    entry = parse_feedback_line(line, number, seen)
                    if request_id and entry.get("request_id") == request_id:
                        previous = entry
                    next_id = max(next_id, number + 1, entry["id"] + 1)
        except FileNotFoundError:
            size, next_id = 0, 1
        except UnicodeDecodeError as error:
            raise FeedbackStorageError("Feedback inbox has invalid UTF-8; restore or repair it before continuing.") from error
        if previous is not None:
            expected = fingerprint if previous.get("request_fingerprint_version") == 2 else legacy_fingerprint
            if previous.get("request_fingerprint") != expected:
                raise GameError("This request ID was already used for different feedback.")
            return {**previous, "_replayed": True}
        statuses = feedback_status()
        while str(next_id) in statuses:
            next_id += 1  # preserve status IDs from a newer or partially restored inbox
        entry = {"id": next_id, "at": time.time(), "kind": kind, "text": text, "name": name, "context": context, **extra}
        if request_id:
            entry.update(request_id=request_id, request_fingerprint=fingerprint, request_fingerprint_version=2)
        names = save_shots(next_id, shots or [])
        try:
            if names:
                entry["images"] = names
            line = json.dumps(entry, ensure_ascii=False) + "\n"
            if size + len(line.encode("utf-8")) > _limit("FEEDBACK_MAX_BYTES"):
                raise _capacity_error()("The feedback inbox is full.")
            with open(fb_file, "a", encoding="utf-8") as f:
                f.write(line)
        except Exception:
            delete_shots(names)
            raise
    return entry


def feedback_status():
    try:
        with open(_feedback_status_file(), encoding="utf-8") as f:
            status = json.load(f)
    except FileNotFoundError:
        return {}
    except (json.JSONDecodeError, UnicodeDecodeError) as error:
        raise FeedbackStorageError("Feedback status file is invalid; restore or repair it before continuing.") from error
    if (not isinstance(status, dict)
            or any(not isinstance(key, str) or not re.fullmatch(r"[1-9][0-9]*", key) for key in status)
            or any(value not in FEEDBACK_STATUSES for value in status.values())):
        raise FeedbackStorageError("Feedback status file is invalid; restore or repair it before continuing.")
    return status


def imported_status(entry):
    """A report's status before anyone here changed it: what its source inbox said when it was merged in."""
    if entry.get("imported_done") is True:
        return "done"
    return "wontfix" if entry.get("imported_status") == "wontfix" else "open"


def list_feedback():
    items = []
    with FEEDBACK_LOCK:
        status = feedback_status()
        try:
            with open(_feedback_file(), encoding="utf-8") as f:
                seen = set()
                for number, line in enumerate(f, 1):
                    e = parse_feedback_line(line, number, seen)
                    e["status"] = status.get(str(e["id"]), imported_status(e))
                    items.append(e)
        except FileNotFoundError:
            pass
        except UnicodeDecodeError as error:
            raise FeedbackStorageError("Feedback inbox has invalid UTF-8; restore or repair it before continuing.") from error
    return {"items": items[::-1]}


def set_feedback_status(body):
    if body.get("status") not in FEEDBACK_STATUSES or type(body.get("id")) is not int:
        raise GameError("Bad status.")
    # Use the same validation and reopen behavior as the admin page.
    return admin_update_feedback({"ids": [body["id"]], "status": body["status"]})


def write_feedback_status(ids, value):
    """Call with FEEDBACK_LOCK held."""
    status = feedback_status()
    status.update((str(i), value) for i in ids)
    status_file = _feedback_status_file()
    tmp = status_file + ".tmp"
    with open(tmp, "w", encoding="utf-8") as f:
        json.dump(status, f)
    os.replace(tmp, status_file)


def admin_fields(body):
    """The report fields the admin tool sent, checked and cleaned."""
    fields = {}
    if "kind" in body:
        if body["kind"] not in FEEDBACK_KINDS:
            raise GameError("Unknown kind of report.")
        fields["kind"] = body["kind"]
    if "text" in body:
        text = body["text"].strip() if isinstance(body["text"], str) else ""
        if not 5 <= len(text) <= 2000:
            raise GameError("The report text needs 5 to 2,000 characters.")
        fields["text"] = text
    if "name" in body:
        fields["name"] = clean_feedback_name(body["name"])
    if "note" in body:
        if not isinstance(body["note"], str) or len(body["note"].strip()) > 4000:
            raise GameError("A note can be up to 4,000 characters.")
        fields["note"] = body["note"].strip()
    if "issue" in body:
        if not isinstance(body["issue"], str) or len(body["issue"].strip()) > 80:
            raise GameError("An issue label can be up to 80 characters.")
        fields["issue"] = body["issue"].strip()
    if "priority" in body:
        if body["priority"] not in FEEDBACK_PRIORITIES:
            raise GameError("Unknown priority.")
        fields["priority"] = body["priority"]
    if "touch" in body:   # 🔄 Refresh: stamps the report as changed now, so the feedback queue works on it again
        if body["touch"] is not True:
            raise GameError("Bad refresh.")
        fields["touched_at"] = round(time.time(), 3)
    if "verify" in body:   # a change is in place and waits for the maintainer to check it, then resolve the report
        if type(body["verify"]) is not bool:
            raise GameError("Bad check flag.")
        fields["verify"] = body["verify"]
    if "game" in body:
        raw_game = body["game"]
        game = "" if raw_game is None else raw_game.strip() if isinstance(raw_game, str) else None
        if game is None or (game and game not in GAMES):
            raise GameError("Unknown game.")
        fields["game"] = game
    return fields


def decode_shots(value):
    """The pasted screenshots as (extension, bytes), all checked before any is written."""
    if not isinstance(value, list) or len(value) > SHOTS_PER_REPORT:
        raise GameError(f"A report holds up to {SHOTS_PER_REPORT} screenshots.")
    shots = []
    for url in value:
        head, _, data = url.partition(",") if isinstance(url, str) else ("", "", "")
        ext = next((e for e, (ctype, _) in SHOT_TYPES.items() if head == f"data:{ctype};base64"), None)
        try:
            raw = base64.b64decode(data, validate=True) if ext else b""
        except (binascii.Error, ValueError):
            raw = b""
        if not raw or not raw.startswith(SHOT_TYPES[ext][1]) or (ext == "webp" and raw[8:12] != b"WEBP"):
            raise GameError("A screenshot must be a PNG, JPEG or WebP picture.")
        if len(raw) > _limit("SHOT_MAX_BYTES"):
            raise GameError("A screenshot can be up to 2 MB.")
        shots.append((ext, raw))
    return shots


def save_shots(report_id, shots):
    """Call with FEEDBACK_LOCK held. Returns the new file names."""
    if not shots:
        return []
    shot_dir = _shot_dir()
    os.makedirs(shot_dir, exist_ok=True)
    with os.scandir(shot_dir) as entries:
        used = sum(e.stat().st_size for e in entries if e.is_file())
    if used + sum(len(raw) for _, raw in shots) > _limit("SHOT_TOTAL_BYTES"):
        raise _capacity_error()("The screenshot folder is full. Remove some screenshots first.")
    names = []
    try:
        for ext, raw in shots:
            names.append(f"{report_id}-{secrets.token_hex(6)}.{ext}")
            with open(os.path.join(shot_dir, names[-1]), "wb") as f:
                f.write(raw)
    except OSError:
        delete_shots(names)
        raise
    return names


def delete_shots(names):
    shot_dir = _shot_dir()
    for name in names:
        if SHOT_NAME.fullmatch(name):
            try:
                os.remove(os.path.join(shot_dir, name))
            except FileNotFoundError:
                pass


def admin_add_feedback(body):
    fields = admin_fields({"kind": None, "text": None, **body})
    if fields["kind"] == "table":
        raise GameError("Table suggestions come from the pinball editor, which attaches the share code.")
    if fields["kind"] == "play":
        raise GameError("Answers after a run come from the game.")
    game = fields.pop("game", "")
    context = {"game": game} if game else {}
    extra = {k: fields[k] for k in ("note", "priority", "issue") if fields.get(k)}
    shots = decode_shots(body.get("add_images", []))
    entry = append_feedback(fields["kind"], fields["text"], fields.get("name"), context, shots=shots, source="admin", **extra)
    return {"ok": True, "id": entry["id"]}


def import_feedback(body):
    """Merge reports from another instance's inbox into this one (#274; fetch_feedback.py --merge). Each keeps
    its text, time and details and remembers where it came from, so merging again adds only what is new."""
    source, items = body.get("source"), body.get("items")
    if not isinstance(source, str) or not source.strip() or len(source) > 60:
        raise GameError("Name the inbox the reports come from.")
    if not isinstance(items, list) or len(items) > 2000:
        raise GameError("Send a list of up to 2,000 reports.")
    for position, item in enumerate(items, 1):
        if not isinstance(item, dict) or type(item.get("id")) is not int or item["id"] <= 0:
            raise GameError(f"Invalid report ID at import position {position}.")
        at = item.get("at")
        if (item.get("kind") not in FEEDBACK_KINDS or not str(item.get("text") or "").strip()
                or type(at) not in (int, float) or (type(at) is float and not math.isfinite(at))):
            raise GameError(f"Invalid kind, text or time for imported report #{item['id']}.")
    # Serialize the read, deduplication and append with all other inbox writes. A
    # single scan also avoids rereading the whole file for every imported item.
    fb_file = _feedback_file()
    with FEEDBACK_LOCK:
        try:
            size = os.path.getsize(fb_file)
            seen, have, line_count, max_id = set(), set(), 0, 0
            with open(fb_file, encoding="utf-8") as f:
                for line_count, line in enumerate(f, 1):
                    entry = parse_feedback_line(line, line_count, seen)
                    max_id = max(max_id, entry["id"])
                    origin = entry.get("origin")
                    if isinstance(origin, dict):
                        have.add((origin.get("source"), origin.get("id")))
        except FileNotFoundError:
            size, line_count, max_id, have = 0, 0, 0, set()
        except UnicodeDecodeError as error:
            raise FeedbackStorageError("Feedback inbox has invalid UTF-8; restore or repair it before continuing.") from error
        added, new_lines = [], []
        next_id = max(line_count, max_id) + 1
        statuses = feedback_status()
        for item in sorted(items, key=lambda i: i["id"]):
            kind, text, at = item.get("kind"), str(item.get("text") or "").strip()[:2000], item.get("at")
            if (source, item["id"]) in have:
                continue
            context = item.get("context") if isinstance(item.get("context"), dict) else {}
            if len(json.dumps(context)) > 10_000:
                context = {"note": "details too large, dropped"}
            extra = {"origin": {"source": source, "id": item["id"]}}
            if item.get("status") == "done":
                extra["imported_done"] = True
            elif item.get("status") == "wontfix":
                extra["imported_status"] = "wontfix"
            if item.get("priority") in FEEDBACK_PRIORITIES:
                extra["priority"] = item.get("priority")
            if isinstance(item.get("note"), str) and item["note"].strip():
                extra["note"] = item["note"].strip()[:4000]
            if isinstance(item.get("issue"), str) and item["issue"].strip():
                extra["issue"] = item["issue"].strip()[:80]
            while str(next_id) in statuses:
                next_id += 1
            report_id = next_id
            next_id += 1
            entry = {"id": report_id, "at": at, "kind": kind, "text": text,
                     "name": clean_feedback_name(item.get("name")), "context": context, **extra}
            new_lines.append(json.dumps(entry, ensure_ascii=False) + "\n")
            have.add((source, item["id"]))
            added.append(report_id)
        if size + sum(len(line.encode("utf-8")) for line in new_lines) > _limit("FEEDBACK_MAX_BYTES"):
            raise _capacity_error()("The feedback inbox is full.")
        if new_lines:
            with open(fb_file, "a", encoding="utf-8") as f:
                f.writelines(new_lines)
    return {"ok": True, "added": added}


def admin_update_feedback(body):
    """Change one report, or the status / priority / check flag of many at once. All of it is checked before anything is written."""
    ids = body.get("ids")
    if not isinstance(ids, list) or not ids or not all(type(i) is int for i in ids):
        raise GameError("Pick at least one report.")
    ids = set(ids)
    status = body.get("status")
    if "status" in body and status not in FEEDBACK_STATUSES:
        raise GameError("Bad status.")
    fields = admin_fields(body)
    shots = decode_shots(body.get("add_images", []))
    drop = body.get("remove_images", [])
    if not isinstance(drop, list) or not all(isinstance(n, str) for n in drop):
        raise GameError("Bad screenshot list.")
    if len(ids) > 1 and (set(fields) - {"priority", "verify", "touched_at"} or shots or drop):
        raise GameError("Only status, priority, the check flag and 🔄 Refresh can be changed on several reports at once.")
    if status == "open":   # reopened: whatever was waiting to be checked didn't do it
        fields["verify"] = False
    fb_file = _feedback_file()
    with FEEDBACK_LOCK:
        if status:
            feedback_status()  # refuse before editing reports if the status file needs repair
        try:
            with open(fb_file, encoding="utf-8") as f:
                lines = f.readlines()
        except FileNotFoundError:
            lines = []
        except UnicodeDecodeError as error:
            raise FeedbackStorageError("Feedback inbox has invalid UTF-8; restore or repair it before continuing.") from error
        seen = set()
        entries = [parse_feedback_line(line, number, seen) for number, line in enumerate(lines, 1)]
        known_ids = {e["id"] for e in entries}
        if ids - known_ids:
            raise GameError("Unknown report IDs: " + ", ".join(map(str, sorted(ids - known_ids))))
        changed, added, dropped = False, [], []
        for n, e in enumerate(entries):
            if e.get("id") not in ids:
                continue
            new = {k: v for k, v in fields.items() if k != "game" and v != e.get(k, {"name": None, "verify": False}.get(k, ""))}
            if "game" in fields:
                ctx = e.get("context") if isinstance(e.get("context"), dict) else {}
                if fields["game"] != (ctx.get("game") or ""):
                    ctx = dict(ctx)
                    if fields["game"]:
                        ctx["game"] = fields["game"]
                    else:
                        ctx.pop("game", None)
                    new["context"] = ctx
            have = e.get("images", [])
            if not new and not shots and not set(drop) & set(have):
                continue
            if "kind" in new and "table" in (new["kind"], e["kind"]):
                raise GameError("A table suggestion can't change kind, and nothing else can become one.")
            if "kind" in new and "play" in (new["kind"], e["kind"]):
                raise GameError("Answers after a run can't change kind, and nothing else can become one.")
            if shots or drop:   # one report only, and nothing after this can refuse the change
                keep = [name for name in have if name not in drop]
                if len(keep) + len(shots) > SHOTS_PER_REPORT:
                    raise GameError(f"A report holds up to {SHOTS_PER_REPORT} screenshots.")
                if ids - {e["id"]}:
                    raise GameError("Screenshots change one report at a time.")
                added = save_shots(e["id"], shots)
                dropped = [name for name in have if name in drop]
                new["images"] = keep + added
            if "text" in new:
                e.setdefault("original_text", e["text"])   # what the player actually wrote stays on record
                if e.get("verify") and "verify" not in fields:   # reworded: the change waiting to be checked answered the old text
                    new["verify"] = False
            e.update(new, edited_at=time.time())
            lines[n] = json.dumps(e, ensure_ascii=False) + "\n"
            changed = True
        if changed:
            tmp = fb_file + ".tmp"
            try:
                with open(tmp, "w", encoding="utf-8") as f:
                    f.writelines(lines)
                os.replace(tmp, fb_file)
            except OSError:
                delete_shots(added)
                raise
            delete_shots(dropped)
        if status:
            write_feedback_status(sorted(ids), status)
    return {"ok": True}
