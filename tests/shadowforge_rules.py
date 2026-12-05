#!/usr/bin/env python3
"""Shadow Forge rules and generator tests on real rooms.

    python3 tests/shadowforge_rules.py
"""
import os
import random
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, ROOT)
import server  # noqa: E402
from games import shadowforge as SF  # noqa: E402
from games.base import GameError  # noqa: E402

fails = []


def check(name, ok, detail=""):
    print(f"{'ok  ' if ok else 'FAIL'} {name}{f'  ({detail})' if detail else ''}")
    if not ok:
        fails.append(name)


def refused(name, fn):
    try:
        fn()
        check(name, False, "was allowed")
    except GameError as e:
        check(name, True, str(e))


def room_for(bots=(), **settings):
    room = server.Room("SF01")
    ann = room.add_player("Ann")
    for lvl in bots:
        room.add_bot(lvl)
    room.switch_game("shadowforge")
    room.settings.update(settings)
    room.start()
    return room, ann


# 1. Generator invariants across sizes 3, 4, 5
for n in (3, 4, 5):
    ok_all = True
    for seed in range(12):
        sol, targets = SF.make_puzzle(random.Random(f"sf-{n}-{seed}"), n)
        # Valid coordinates and exact match with 0 spills
        matched, total, spills = SF.evaluate(sol, targets, n)
        if matched != total or spills != 0 or total == 0:
            ok_all = False
            break
        # Spans >= 2 height layers (genuinely 3D)
        if len({SF.coords(i, n)[1] for i in sol}) < 2:
            ok_all = False
            break
        # Strictly irredundant: removing any voxel changes at least one wall
        for v in sol:
            trial = [u for u in sol if u != v]
            if SF.project(trial, n) == targets:
                ok_all = False
                break
        if not ok_all:
            break
    check(f"generator {n}x{n}x{n}: 3D, irredundant, exact match", ok_all)

# 2. Daily determinism
r1, _ = room_for(daily=True, size=4, rounds=2)
r2, _ = room_for(daily=True, size=4, rounds=2)
check("daily mode produces identical sculpture and targets",
      r1.game.solution == r2.game.solution and r1.game.targets == r2.game.targets)

# 3. Solution secrecy during play, toggle, spill detection, clear, solve & badges
room, ann = room_for(size=4, rounds=2, secs=90, strict=False)
G = room.game
v = G.view(ann)["shadowforge"]
check("solution hidden during play", v["solution"] is None and v["par"] == len(G.solution))

# Find a spill voxel and toggle it on then off
spill_idx = next(i for i in range(G.n ** 3) if SF.is_spill_voxel(i, G.targets, G.n))
room.act(ann, {"type": "toggle", "idx": spill_idx})
_, _, spill_cnt = SF.evaluate(G.st[ann.id]["voxels"], G.targets, G.n)
check("spill voxel recorded and counted",
      spill_idx in G.st[ann.id]["voxels"] and G.st[ann.id]["spills_ever"] == 1 and spill_cnt >= 1 and G.progress(ann.id)[0] >= 0)

# Hint fixes spill first
room.act(ann, {"type": "hint"})
check("hint removes spill voxel first and counts hint",
      spill_idx not in G.st[ann.id]["voxels"] and G.st[ann.id]["hints"] == 1)

# Clear empties cage
room.act(ann, {"type": "toggle", "idx": G.solution[0]})
room.act(ann, {"type": "clear"})
check("clear empties player voxels", G.st[ann.id]["voxels"] == [])

# Refuses invalid voxel index
refused("out-of-bounds voxel rejected", lambda: room.act(ann, {"type": "toggle", "idx": G.n ** 3 + 5}))

# Solve with exact solution -> finishes round and reveals solution
for idx in G.solution:
    room.act(ann, {"type": "toggle", "idx": idx})
check("placing solution finishes solo round and enters reveal",
      ann.id in G.done and G.stage == "reveal")
check("solution exposed during reveal", G.view(ann)["shadowforge"]["solution"] == G.solution)

# 4. Par bonus + clean + minimal badges on clean par solve
room2, ann2 = room_for(size=3, rounds=1, secs=90, strict=False)
G2 = room2.game
for idx in G2.solution:
    room2.act(ann2, {"type": "toggle", "idx": idx})
check("par bonus awarded on clean par solve (10 base + 4 par + 10 clear = 24)",
      G2.gained[ann2.id] == 24, f"got {G2.gained[ann2.id]}")

# 5. Strict par cap enforced
room3, ann3 = room_for(size=3, rounds=1, secs=90, strict=True)
G3 = room3.game
# Fill up to par with non-solution voxels (or mix) that don't finish the puzzle
non_sol = [i for i in range(G3.n ** 3) if i not in G3.solution]
for idx in non_sol[:G3.par]:
    room3.act(ann3, {"type": "toggle", "idx": idx})
refused("strict mode caps placed voxels at par",
        lambda: room3.act(ann3, {"type": "toggle", "idx": non_sol[G3.par]}))

# 6. Hints disabled respected
room4, ann4 = room_for(size=3, rounds=1, assist="off")
refused("hint refused when room hints are off", lambda: room4.act(ann4, {"type": "hint"}))

# 7. Late join during active round
room5, ann5 = room_for(bots=("easy",), size=3, rounds=2)
bob = room5.add_player("Bob")
room5.game.late_join(bob)
check("late join creates fresh state", bob.id in room5.game.st and room5.game.st[bob.id]["voxels"] == [])

# 8. Full bot match simulation (easy, normal, hard) runs cleanly to phase == 'over'
room6, ann6 = room_for(bots=("easy", "normal", "hard"), size=3, rounds=2, secs=60)
room6.act(ann6, {"type": "bank"})
steps = 0
while room6.phase == "playing" and steps < 400:
    if room6.game.stage == "play" and room6.game.playing(ann6.id):
        room6.act(ann6, {"type": "bank"})
    room6.game.on_timeout()
    steps += 1
check("full multi-bot match completes cleanly", room6.phase == "over", f"phase={room6.phase}, steps={steps}")

if fails:
    print(f"\n{len(fails)} failure(s): {', '.join(fails)}")
    sys.exit(1)
print("shadowforge rules OK")
