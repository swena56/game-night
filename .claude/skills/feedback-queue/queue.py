#!/usr/bin/env python3
"""Feedback change queue for the feedback-queue skill.

Watches the local inbox (data/feedback.jsonl + data/feedback-status.json), turns changes into a work queue ordered by
priority then arrival, remembers which files each item's work touched, and stages exactly that work once the report is
accepted (marked done). State lives in .claude/feedback-queue/ (git-ignored).

  queue.py preview [--limit N]  inspect pending changes without modifying queue state
  queue.py poll                 diff the inbox against the last look; queue changes; print what happened
  queue.py watch [SECS]         poll every SECS (default 20) until there is work or an accepted item; then print + exit
  queue.py list [--limit N]     queue in work order, items waiting for the user, items accepted
  queue.py next                 the item to work on now (JSON), or nothing
  queue.py start ID             snapshot the working tree before working on ID
  queue.py finish ID            record ID's files + patch, take it off the queue, put it on the user's check list
  queue.py drop ID [REASON]     take ID off the queue without work (duplicate, can't act, already done)
  queue.py stage ID             stage ID's recorded work in the git index (prints what it staged / couldn't)
  queue.py committed ID SHA     record ID as committed
"""
import contextlib, fcntl, hashlib, json, math, os, re, shutil, stat, subprocess, sys, tempfile, time, urllib.request

ROOT = subprocess.run(["git", "rev-parse", "--show-toplevel"], capture_output=True, text=True,
                      cwd=os.path.dirname(os.path.abspath(__file__))).stdout.strip()
DATA = os.path.join(ROOT, "data")
FEEDBACK = os.path.join(DATA, "feedback.jsonl")
STATUS = os.path.join(DATA, "feedback-status.json")
STATE_DIR = os.path.join(ROOT, ".claude", "feedback-queue")
STATE = os.path.join(STATE_DIR, "state.json")
PRIO = {"high": 0, "": 1, "low": 2}
API = os.environ.get("FQ_API", "http://localhost:8000/api/admin/feedback/update")
SKIP = (os.path.join(".claude", "feedback-queue"),)   # our own files never count as an item's work


@contextlib.contextmanager
def queue_lock():
    """Serialize complete state transactions across queue processes."""
    os.makedirs(STATE_DIR, exist_ok=True)
    with open(os.path.join(STATE_DIR, ".lock"), "a", encoding="utf-8") as lock:
        fcntl.flock(lock, fcntl.LOCK_EX)
        try:
            yield
        finally:
            fcntl.flock(lock, fcntl.LOCK_UN)


def load_state():
    try:
        with open(STATE, encoding="utf-8") as f:
            return json.load(f)
    except FileNotFoundError:
        return None


def save_state(s):
    os.makedirs(STATE_DIR, exist_ok=True)
    tmp = STATE + ".tmp"
    with open(tmp, "w", encoding="utf-8") as f:
        json.dump(s, f, indent=1, ensure_ascii=False)
    os.replace(tmp, STATE)


def reports():
    try:
        with open(STATUS, encoding="utf-8") as f:
            status = json.load(f)
    except FileNotFoundError:
        status = {}
    except (json.JSONDecodeError, UnicodeDecodeError) as error:
        raise ValueError("Feedback status file is invalid; restore or repair it before continuing.") from error
    if (not isinstance(status, dict)
            or any(not re.fullmatch(r"[1-9][0-9]*", key) for key in status)
            or any(value not in ("open", "done", "wontfix") for value in status.values())):
        raise ValueError("Feedback status file is invalid; restore or repair it before continuing.")
    for attempt in range(3):
        out = {}
        try:
            with open(FEEDBACK, "rb") as f:
                for number, raw in enumerate(f, 1):
                    if not raw.endswith(b"\n"):
                        if attempt < 2:
                            time.sleep(0.05)
                            break
                        raise ValueError(f"Feedback inbox line {number} is invalid; restore or repair it before continuing.")
                    try:
                        e = json.loads(raw.decode("utf-8"))
                    except (json.JSONDecodeError, UnicodeDecodeError) as error:
                        raise ValueError(f"Feedback inbox line {number} is invalid; restore or repair it before continuing.") from error
                    if not isinstance(e, dict) or type(e.get("id")) is not int or e["id"] <= 0:
                        raise ValueError(f"Feedback inbox line {number} is invalid; restore or repair it before continuing.")
                    if str(e["id"]) in out:
                        raise ValueError(f"Feedback inbox line {number} has a duplicate ID; restore or repair it before continuing.")
                    out[str(e["id"])] = {"kind": e.get("kind"), "text": e.get("text", ""), "note": e.get("note", ""),
                                         "priority": e.get("priority", ""), "verify": bool(e.get("verify")),
                                         "images": len(e.get("images", [])), "image_names": e.get("images", []),
                                         "touched": e.get("touched_at"), "game": (e.get("context") or {}).get("game"),
                                         "status": status.get(str(e["id"]), "done" if e.get("imported_done") is True
                                                             else "wontfix" if e.get("imported_status") == "wontfix" else "open")}
                else:
                    return out
        except FileNotFoundError:
            return out
    return out


def fresh_state(now):
    return {"snapshot": now, "seq": 0, "queue": {}, "ledger": {}, "log": []}


def diff(old, new):
    """[(id, event)] for the changes that mean work, and the ones that mean accepted."""
    ev = []
    for i, r in new.items():
        o = old.get(i)
        if r["kind"] in ("table", "play"):   # answers after a run are no work to do; pinball table suggestions follow docs/pinball-tables.md, not this queue
            continue
        if o is None:
            if r["status"] == "open":
                ev.append((i, "new"))
            continue
        if r["status"] == "wontfix":   # closed without a fix: drop it, commit nothing
            if o["status"] != "wontfix":
                ev.append((i, "declined"))
            continue
        if r["status"] == "done":
            if o["status"] != "done":
                ev.append((i, "accepted"))
            continue
        if o["status"] in ("done", "wontfix"):
            ev.append((i, "reopened"))
        elif r["text"] != o["text"]:
            ev.append((i, "reworded"))
        elif o["verify"] and not r["verify"]:
            ev.append((i, "sent back"))
        if r["note"] != o["note"] and r["note"]:
            ev.append((i, "note"))
        # Older snapshots only stored a count. After the first poll with this
        # version, names also detect a replacement that leaves the count unchanged.
        if (set(r.get("image_names", [])) - set(o["image_names"]) if "image_names" in o
                else r["images"] > o["images"]):
            ev.append((i, "screenshot"))
        if r.get("touched") and r.get("touched") != o.get("touched"):   # 🔄 Refresh on the admin page: work on it again
            ev.append((i, "refreshed"))
    return ev


def poll(s=None, quiet=False):
    now = reports()
    first = s is None
    s = s or fresh_state(now)
    if first:   # first look: the backlog is the baseline, only later changes are work
        save_state(s)
        if not quiet:
            print(f"baseline taken: {len(now)} reports; changes from now on are queued")
        return s, []
    events = diff(s["snapshot"], now)
    for report_id, ledger in s["ledger"].items():
        report = now.get(report_id)
        if ledger.get("needs_check_flag") and report and (report.get("verify") or report.get("status") in ("done", "wontfix")):
            ledger.pop("needs_check_flag", None)
    t = time.strftime("%Y-%m-%d %H:%M:%S")
    for i, what in events:
        if what == "declined":
            s["queue"].pop(i, None)
            led = s["ledger"].get(i)
            if led:
                led.pop("accepted", None)
            continue
        if what == "accepted":
            q = s["queue"].pop(i, None)
            led = s["ledger"].get(i)
            if led and not led.get("commit"):
                led["accepted"] = t
            elif q:
                s["log"].append([t, i, "done before work started; dropped from queue"])
            continue
        q = s["queue"].get(i)
        if q:
            if what not in q["events"]:
                q["events"].append(what)
        else:
            s["seq"] += 1
            s["queue"][i] = {"seq": s["seq"], "events": [what], "queued": t}
        led = s["ledger"].get(i)
        if led:
            led.pop("accepted", None)   # reopened or sent back before the commit: not accepted any more
        if led and led.get("commit"):   # committed earlier, now sent back: a new round of work, a new commit
            s["ledger"][i] = {"rounds": [], "prev_commits": led.get("prev_commits", []) + [led["commit"]]}
    for i, what in events:
        s["log"].append([t, i, what])
    s["log"] = s["log"][-300:]
    s["snapshot"] = now
    save_state(s)
    if events and not quiet:
        for i, what in events:
            r = now[i]
            print(f"#{i} {what} [{r['priority'] or 'normal'}] {r['game'] or '-'}: {r['text'][:100]!r}")
    return s, events


def ignored(i, now):
    """A report marked priority "none" isn't worked: its events stay queued but out of order() until it's raised."""
    return now.get(i, {}).get("priority") == "none"


def order(s, now):
    items = [kv for kv in s["queue"].items()
             if kv[0] in now and now[kv[0]].get("status") == "open" and not ignored(kv[0], now)]
    return sorted(items, key=lambda kv: (PRIO.get(now.get(kv[0], {}).get("priority", ""), 1), kv[1]["seq"]))


def accepted(s):
    return [i for i, led in s["ledger"].items() if led.get("accepted") and not led.get("commit") and not led.get("working")]


def working(s):
    return [i for i, led in s["ledger"].items() if led.get("working")]


def missing_check_flags(s):
    return [i for i, led in s["ledger"].items() if led.get("needs_check_flag") and not led.get("commit")]


def git(*args, check=True, **kw):
    return subprocess.run(["git", *args], cwd=ROOT, capture_output=True, text=True, check=check, **kw)


def dirty_files():
    out = git("status", "--porcelain", "-z", "--untracked-files=all").stdout.split("\0")
    files, skip = [], False
    for entry in out:
        if skip:
            skip = False
            continue
        if not entry:
            continue
        code, path = entry[:2], entry[3:]
        if code[0] in "RC":
            skip = True
        if not path.startswith(SKIP):
            files.append(path)
    return files


def digest(path):
    try:
        with open(os.path.join(ROOT, path), "rb") as f:
            return hashlib.sha1(f.read()).hexdigest()
    except FileNotFoundError:
        return None


def _same_file_state(left, right):
    return (left.st_dev, left.st_ino, left.st_mode, left.st_size, left.st_mtime_ns, left.st_ctime_ns) == \
        (right.st_dev, right.st_ino, right.st_mode, right.st_size, right.st_mtime_ns, right.st_ctime_ns)


def worktree_snapshot(path):
    """Return a stable Git-visible signature and bytes from the same file snapshot."""
    absolute = os.path.join(ROOT, path)
    for _ in range(3):
        try:
            before = os.lstat(absolute)
        except FileNotFoundError:
            return None, None
        mode = stat.S_IMODE(before.st_mode)
        if stat.S_ISLNK(before.st_mode):
            target = os.readlink(absolute)
            try:
                after = os.lstat(absolute)
            except FileNotFoundError:
                continue
            if _same_file_state(before, after) and os.readlink(absolute) == target:
                return {"kind": "symlink", "mode": mode, "target": target}, os.fsencode(target)
            continue
        if stat.S_ISREG(before.st_mode):
            try:
                fd = os.open(absolute, os.O_RDONLY | getattr(os, "O_NOFOLLOW", 0))
            except FileNotFoundError:
                continue
            with os.fdopen(fd, "rb") as f:
                opened = os.fstat(f.fileno())
                content = f.read()
            try:
                after = os.lstat(absolute)
            except FileNotFoundError:
                continue
            if (_same_file_state(before, opened) and _same_file_state(opened, after)
                    and len(content) == opened.st_size):
                signature = {"kind": "file", "mode": stat.S_IMODE(opened.st_mode),
                             "digest": hashlib.sha1(content).hexdigest()}
                return signature, content
            continue
        return {"kind": "other", "mode": mode}, None
    raise OSError(f"{path} kept changing while the feedback queue was recording it")


def worktree_content(path):
    return worktree_snapshot(path)[1]


def worktree_signature(path):
    """State used to avoid staging whole files changed after a run finished."""
    return worktree_snapshot(path)[0]


def start(s, i):
    active = working(s) if s else []
    if active:
        if active[0] == i:
            sys.exit(f"#{i} is already started; finish or drop the existing work before starting again.")
        sys.exit(f"#{active[0]} is already in progress; finish or drop it before starting #{i}.")
    s, _ = poll(s, quiet=True)
    if i not in s["queue"] or i not in s["snapshot"]:
        sys.exit(f"#{i} is not an available queued report.")
    if ignored(i, s["snapshot"]):
        sys.exit(f"#{i} has priority none and is not eligible for work.")
    ready = order(s, s["snapshot"])
    if ready and ready[0][0] != i:
        sys.exit(f"#{i} is not next in priority order; use next (currently #{ready[0][0]}).")
    base = os.path.join(STATE_DIR, "base", i)
    subprocess.run(["rm", "-rf", base])
    os.makedirs(base)
    files = {}
    for p in dirty_files():   # the content of every dirty file now, so finish can tell this item's edits apart
        files[p] = worktree_signature(p)
        if files[p] and files[p].get("kind") in ("file", "symlink"):
            dst = os.path.join(base, p)
            os.makedirs(os.path.dirname(dst), exist_ok=True)
            if files[p]["kind"] == "symlink":
                with open(dst, "wb") as f:
                    f.write(os.fsencode(files[p]["target"]))
            else:
                subprocess.run(["cp", "-p", os.path.join(ROOT, p), dst])
    led = s["ledger"].setdefault(i, {"rounds": []})
    led["working"] = {"started": time.strftime("%Y-%m-%d %H:%M:%S"), "head": git("rev-parse", "HEAD").stdout.strip(),
                      "dirty": files}
    save_state(s)
    print(f"#{i}: started; {len(files)} files already dirty are the baseline")


def base_content(i, path, dirty, head):
    """What PATH held when work on I started."""
    if path in dirty:
        state = dirty[path]
        if state is None:
            return None
        # Earlier queue states recorded only a digest; keep reading those snapshots.
        with open(os.path.join(STATE_DIR, "base", i, path), "rb") as f:
            return f.read()
    r = subprocess.run(["git", "show", f"{head}:{path}"], cwd=ROOT, capture_output=True)
    return r.stdout if r.returncode == 0 else None


def finish(s, i, mark=True):
    led = s["ledger"].get(i, {})
    w = led.get("working")
    if not w:
        sys.exit(f"#{i} was not started")
    report = reports().get(i)
    if not report or report.get("status") != "open":
        sys.exit(f"#{i} is missing or resolved; reopen it before finishing, or drop the in-progress work.")
    changed, snapshots = [], {}
    for p in sorted(set(dirty_files()) | set(w["dirty"])):
        current, content = worktree_snapshot(p)
        if p in w["dirty"]:
            baseline = w["dirty"][p]
            if isinstance(baseline, dict):
                is_changed = current != baseline
            elif current is None:
                is_changed = baseline is not None
            elif current.get("kind") == "file":
                is_changed = hashlib.sha1(content).hexdigest() != baseline
            else:   # older snapshots hashed through symlinks
                is_changed = digest(p) != baseline
        else:
            is_changed = True   # clean (or absent) at start, dirty now
        if is_changed:
            changed.append(p)
            snapshots[p] = (current, content)
    rd = os.path.join(STATE_DIR, "patches")
    os.makedirs(rd, exist_ok=True)
    n = len(led["rounds"]) + 1
    patch_path = os.path.join(rd, f"{i}-{n}.patch")
    patch = b""
    tmp = os.path.join(STATE_DIR, "tmp")
    for p in changed:   # a/<p> = content at start, b/<p> = now; diffed with --no-prefix gives a normal git patch
        subprocess.run(["rm", "-rf", tmp])
        old = base_content(i, p, w["dirty"], w["head"])
        _signature, current = snapshots[p]
        for side, content in (("a", old), ("b", current)):
            if content is not None:
                os.makedirs(os.path.dirname(os.path.join(tmp, side, p)), exist_ok=True)
                with open(os.path.join(tmp, side, p), "wb") as f:
                    f.write(content)
        r = subprocess.run(["git", "diff", "--no-index", "--no-prefix", "--binary", "--",
                            f"a/{p}" if old is not None else "/dev/null",
                            f"b/{p}" if current is not None else "/dev/null"], cwd=tmp, capture_output=True)
        patch += r.stdout
    subprocess.run(["rm", "-rf", tmp])
    with open(patch_path, "wb") as f:
        f.write(patch)
    led["rounds"].append({"started": w["started"], "finished": time.strftime("%Y-%m-%d %H:%M:%S"), "files": changed,
                          "clean_at_start": [p for p in changed if p not in w["dirty"]],
                          "finished_state": {p: snapshots[p][0] for p in changed}, "patch": patch_path})
    led.pop("working")
    s["queue"].pop(i, None)
    s["log"].append([time.strftime("%Y-%m-%d %H:%M:%S"), i, f"finished: {len(changed)} files"])
    if mark:
        if flag(i, True):
            led.pop("needs_check_flag", None)
        else:
            led["needs_check_flag"] = True
    s, _ = poll(s, quiet=True)   # swallow our own verify flip so it isn't read as the user's
    save_state(s)
    print(f"#{i}: finished; files: {', '.join(changed) or '(none)'}; patch {os.path.relpath(patch_path, ROOT)}")


def flag(i, verify):
    req = urllib.request.Request(API, data=json.dumps({"ids": [int(i)], "verify": verify}).encode(),
                                 headers={"Content-Type": "application/json"})
    try:
        with urllib.request.urlopen(req, timeout=10) as response:
            if json.load(response).get("ok") is not True:
                raise ValueError("server did not confirm the update")
        print(f"#{i}: {'on' if verify else 'off'} the 👀 Needs my check list")
        return True
    except Exception as e:   # server down mid-restart: say so, the item is still finished
        print(f"#{i}: could not set the check flag ({e}); set it in the admin page")
        return False


_UNRECORDED_STATE = object()


def stage_hunks_atomically(path, patch_files, expected_state=_UNRECORDED_STATE):
    """Apply all rounds to a temporary index and publish only a conflict-free result."""
    index = git("rev-parse", "--git-path", "index").stdout.strip()
    index = os.path.abspath(os.path.join(ROOT, index))
    lock_path = index + ".lock"
    try:
        fd = os.open(lock_path, os.O_WRONLY | os.O_CREAT | os.O_EXCL, 0o666)
    except FileExistsError:
        sys.exit("The Git index is locked; finish the other Git operation and retry.")
    published = False
    try:
        if os.path.exists(index):
            os.fchmod(fd, stat.S_IMODE(os.stat(index).st_mode))
        with tempfile.TemporaryDirectory(prefix="feedback-index-") as folder:
            candidate = os.path.join(folder, "index")
            if os.path.exists(index):
                shutil.copyfile(index, candidate)
            env = {**os.environ, "GIT_INDEX_FILE": candidate}
            def index_entries(index_env):
                result = subprocess.run(["git", "ls-files", "--stage", "-z"], cwd=ROOT,
                                        env=index_env, capture_output=True, check=True)
                return [entry for entry in result.stdout.split(b"\0") if entry]
            target = os.fsencode(path)
            before = index_entries(None)
            # Git treats --include as a pattern; escape metacharacters in literal file names.
            pattern = "".join("\\" + c if c in "\\*?[]" else c for c in path)
            result = git("apply", "--cached", "--3way", "--include", pattern, *patch_files,
                         check=False, env=env)
            after = index_entries(env)
            outside = lambda entries: [e for e in entries if e.partition(b"\t")[2] != target]
            if result.returncode or outside(after) != outside(before):
                return False
            inside = lambda entries: [e for e in entries if e.partition(b"\t")[2] == target]
            target_before, target_after = inside(before), inside(after)
            if target_after == target_before:
                return None
            if expected_state is _UNRECORDED_STATE:
                if os.path.islink(os.path.join(ROOT, path)) or any(e.startswith(b"120000 ") for e in target_before):
                    return False  # old snapshots do not record enough to validate symlinks
            elif expected_state is None:
                if target_after:
                    return False
            elif expected_state.get("kind") == "file":
                expected_mode = b"100755" if expected_state["mode"] & 0o111 else b"100644"
                if len(target_after) != 1 or target_after[0].split(b" ", 1)[0] != expected_mode:
                    return False  # the recorded patch cannot safely express the intended mode
            else:
                return False  # symlink and special-file changes require manual review
            with open(candidate, "rb") as source, os.fdopen(fd, "wb") as destination:
                fd = None
                shutil.copyfileobj(source, destination)
            os.replace(lock_path, index)
            published = True
            return True
    finally:
        if fd is not None:
            os.close(fd)
        if not published:
            try:
                os.unlink(lock_path)
            except FileNotFoundError:
                pass


def stage(s, i):
    led = s["ledger"].get(i)
    if led and led.get("working"):
        sys.exit(f"#{i} is still in progress; finish or drop it before staging.")
    if not led or not led["rounds"]:
        sys.exit(f"#{i} has no recorded work")
    others = {p for j, l in s["ledger"].items() if j != i and not l.get("commit")
              for r in l["rounds"] for p in r["files"]}
    files = {p for r in led["rounds"] for p in r["files"]}
    first_clean = set(led["rounds"][0]["clean_at_start"])
    whole = []
    for p in sorted(files):
        last = next(r for r in reversed(led["rounds"]) if p in r["files"])
        finished_state = last.get("finished_state", {})
        if (p in first_clean and p not in others and p in finished_state
                and worktree_signature(p) == finished_state[p]
                and git("--literal-pathspecs", "diff", "--cached", "--quiet", "--", p, check=False).returncode == 0):
            whole.append(p)
    staged, mixed, unchanged = [], [], []
    for p in whole:
        git("--literal-pathspecs", "add", "-A", "--", p)
        staged.append(p)
    rest = sorted(files - set(whole))
    for p in rest:   # publish all of this file's rounds together, or leave its index unchanged
        patch_files = [r["patch"] for r in led["rounds"] if p in r["files"]]
        last = next(r for r in reversed(led["rounds"]) if p in r["files"])
        expected = last.get("finished_state", {}).get(p, _UNRECORDED_STATE)
        result = stage_hunks_atomically(p, patch_files, expected)
        (unchanged if result is None else staged if result else mixed).append(p)
    print(json.dumps({"staged_whole": whole, "staged_hunks": [p for p in staged if p not in whole],
                      "mixed": mixed, "unchanged": unchanged}, indent=1))
    if mixed:
        print("mixed: these files hold other uncommitted work this item's patch could not be separated from; "
              "stage them by hand (see the patch files) or leave them out")


def display_limit(args, default, command):
    if not args:
        return default
    if len(args) != 2 or args[0] != "--limit":
        sys.exit(f"Usage: queue.py {command} [--limit N]")
    try:
        limit = int(args[1])
        if limit <= 0:
            raise ValueError
    except ValueError:
        sys.exit("Limit must be a positive integer.")
    return limit


def run_command(cmd, args):
    s = load_state()
    if cmd == "preview":
        limit = display_limit(args, 20, "preview")
        if s is None:
            print("No snapshot yet. The first poll will establish a baseline and queue no existing reports.")
            return
        now = reports()
        events = diff(s["snapshot"], now)
        counts = {}
        for _, event in events:
            counts[event] = counts.get(event, 0) + 1
        print(f"{len(events)} pending change(s): " + (", ".join(f"{kind} {count}" for kind, count in sorted(counts.items())) or "none"))
        for report_id, event in events[:limit]:
            report = now[report_id]
            print(f"#{report_id} {event} [{report['priority'] or 'normal'}] {report['game'] or '-'}")
        if len(events) > limit:
            print(f"... and {len(events) - limit} more changes; use a higher limit to inspect.")
        print("Preview only; queue state was not changed.")
    elif cmd == "poll":
        poll(s)
    elif cmd in ("list", "next"):
        s, _ = poll(s, quiet=True)
        now = reports()
        items = order(s, now)
        if cmd == "next":
            active = working(s)
            if active:
                i = active[0]
                print(json.dumps({"id": int(i), **s["queue"].get(i, {}), **now.get(i, {}), "working": True}, ensure_ascii=False, indent=1))
            elif items:
                i, q = items[0]
                print(json.dumps({"id": int(i), **q, **now.get(i, {})}, ensure_ascii=False, indent=1))
            return
        limit = display_limit(args, len(items), "list")
        for i, q in items[:limit]:
            r = now.get(i, {})
            print(f"queue  #{i} [{r.get('priority') or 'normal'}] {', '.join(q['events'])}: {r.get('text', '')[:80]!r}")
        if len(items) > limit:
            print(f"... and {len(items) - limit} more queued; use a higher limit or list all.")
        ignored_items = [(i, q) for i, q in s["queue"].items()
                         if i in now and now[i].get("status") == "open" and ignored(i, now)]
        ignored_limit = limit if args else len(ignored_items)
        for i, q in ignored_items[:ignored_limit]:
            print(f"ignored #{i} [none] {', '.join(q['events'])}: {now[i].get('text', '')[:80]!r}")
        if len(ignored_items) > ignored_limit:
            print(f"... and {len(ignored_items) - ignored_limit} more ignored; use a higher limit or list all.")
        unavailable = [(i, q) for i, q in s["queue"].items() if i not in now or now[i].get("status") != "open"]
        unavailable_limit = limit if args else len(unavailable)
        for i, _ in unavailable[:unavailable_limit]:
            print(f"unavailable #{i}: report is missing or not open; review before dropping")
        if len(unavailable) > unavailable_limit:
            print(f"... and {len(unavailable) - unavailable_limit} more unavailable; use a higher limit or list all.")
        for i, led in s["ledger"].items():
            if led.get("working"):
                print(f"working #{i} since {led['working']['started']}")
            elif led.get("commit"):
                continue
            elif led.get("accepted"):
                print(f"accepted #{i} at {led['accepted']}: commit it")
            elif led.get("needs_check_flag"):
                print(f"needs check flag #{i}: set 👀 Needs my check in the admin page")
            elif led["rounds"]:
                print(f"waiting #{i}: on the user's check list ({len(led['rounds'])} round(s))")
    elif cmd == "start":
        start(s, args[0])
    elif cmd == "finish":
        finish(s, args[0])
    elif cmd == "drop":
        s, _ = poll(s, quiet=True)
        ledger = s["ledger"].get(args[0], {})
        if ignored(args[0], s["snapshot"]) and not ledger.get("working"):
            sys.exit(f"#{args[0]} has priority none; raise its priority before dropping it.")
        s["queue"].pop(args[0], None)
        was_working = bool(ledger.pop("working", None))
        s["log"].append([time.strftime("%Y-%m-%d %H:%M:%S"), args[0], "dropped: " + " ".join(args[1:])])
        save_state(s)
        print(f"#{args[0]} dropped" + ("; in-progress tracking cleared, working-tree edits remain." if was_working else ""))
    elif cmd == "stage":
        stage(s, args[0])
    elif cmd == "committed":
        led = s["ledger"][args[0]]
        if led.get("working"):
            sys.exit(f"#{args[0]} is still in progress; finish or drop it before recording a commit.")
        led["commit"] = args[1]
        save_state(s)
        print(f"#{args[0]} recorded as {args[1]}")
    else:
        print(__doc__)


def main():
    cmd, args = (sys.argv[1] if len(sys.argv) > 1 else "list"), sys.argv[2:]
    if cmd in ("preview", "list"):
        display_limit(args, None, cmd)  # validate before touching queue state
    if cmd in ("poll", "next") and args:
        sys.exit(f"Usage: queue.py {cmd}")
    if cmd in ("start", "finish", "drop", "stage", "committed"):
        valid_count = len(args) >= 1 if cmd == "drop" else len(args) == (2 if cmd == "committed" else 1)
        if not valid_count:
            sys.exit(f"Usage: queue.py {cmd} ID" + (" SHA" if cmd == "committed" else " [REASON]" if cmd == "drop" else ""))
        if not re.fullmatch(r"[1-9][0-9]*", args[0]):
            sys.exit("Report ID must be a positive decimal integer.")
    if cmd == "preview":
        return run_command(cmd, args)  # state is read atomically; preview creates no files
    if cmd == "watch":
        try:
            if len(args) > 1:
                raise ValueError
            every = float(args[0]) if args else 20
            if not math.isfinite(every) or every <= 0:
                raise ValueError
        except ValueError:
            sys.exit("Watch interval must be a positive finite number of seconds.")
        while True:
            with queue_lock():
                s, _ = poll(load_state(), quiet=True)
                now = reports()
                ready = order(s, now)
                accepted_items = accepted(s)
                active = working(s)
                missing_flags = missing_check_flags(s)
            if ready or accepted_items or active or missing_flags:
                if active:
                    for i in active:
                        print(f"working #{i}: finish or drop before starting another")
                else:
                    for i, q in ready[:20]:
                        print(f"queued #{i} ({', '.join(q['events'])})")
                    if len(ready) > 20:
                        print(f"... and {len(ready) - 20} more queued; use list --limit N to inspect.")
                for i in accepted_items:
                    print(f"accepted #{i}: commit its work")
                for i in missing_flags:
                    print(f"needs check flag #{i}: set 👀 Needs my check in the admin page")
                return
            time.sleep(every)  # never hold the lock while waiting
    with queue_lock():
        return run_command(cmd, args)


if __name__ == "__main__":
    main()
