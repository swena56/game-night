"""Unified platform check runner: executes syntax, stability, and platform hardening tests.

    python3 tests/platform_check.py
"""
import subprocess
import sys
import time
from pathlib import Path

TESTS_DIR = Path(__file__).resolve().parent
ROOT = TESTS_DIR.parent

CHECKS = [
    ("JS syntax", [sys.executable, str(TESTS_DIR / "jscheck.py")]),
    ("CSS syntax", [sys.executable, str(TESTS_DIR / "csscheck.py")]),
    ("Python compileall", [sys.executable, "-m", "compileall", "-q", "server.py", "games", "tests"]),
    ("Stability", [sys.executable, str(TESTS_DIR / "stability.py")]),
    ("Pause & resume", [sys.executable, str(TESTS_DIR / "pause.py")]),
    ("Badges", [sys.executable, str(TESTS_DIR / "badges.py")]),
    ("Highscores & profiles", [sys.executable, str(TESTS_DIR / "highscores.py")]),
    ("Moments", [sys.executable, str(TESTS_DIR / "moments.py")]),
    ("Platform hardening", [sys.executable, str(TESTS_DIR / "platform_hardening.py")]),
    ("Platform improvements", [sys.executable, str(TESTS_DIR / "platform_improvements_test.py")]),
    ("Catalog rules", [sys.executable, str(TESTS_DIR / "catalog_rules.py")]),
    ("Feedback admin rules", [sys.executable, str(TESTS_DIR / "feedback_admin_rules.py")]),
    ("Feedback HTTP", [sys.executable, str(TESTS_DIR / "feedback_http_inmemory.py")]),
]


def main():
    failed = []
    t0 = time.perf_counter()
    for name, cmd in CHECKS:
        start = time.perf_counter()
        res = subprocess.run(cmd, cwd=ROOT, capture_output=True, text=True)
        dt = time.perf_counter() - start
        status = "PASS" if res.returncode == 0 else "FAIL"
        print(f"[{status}] {name} ({dt:.2f}s)")
        if res.returncode != 0:
            failed.append(name)
            if res.stdout:
                print(res.stdout.rstrip())
            if res.stderr:
                print(res.stderr.rstrip(), file=sys.stderr)
    total = time.perf_counter() - t0
    print(f"\nCompleted {len(CHECKS)} platform suites in {total:.2f}s ({len(failed)} failed).")
    return 1 if failed else 0


if __name__ == "__main__":
    sys.exit(main())
