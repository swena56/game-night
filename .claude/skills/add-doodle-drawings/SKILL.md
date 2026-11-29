---
name: add-doodle-drawings
description: Draw a batch of 25 new Doodle Dash pictures from the word list's to-draw queue and hook them into the game (validate, append, rebuild scenes, test). Use when the user asks for more Doodle Dash drawings, pictures or words, or says to run the next drawing batch.
---

# Adding a batch of Doodle Dash drawings

The tool is `tools/doodle_gen.py`; the format and why it is what it is: `docs/doodle-drawing-generator-plan.md`.
Batch 001 (`tools/doodle_batches/001_places.py`, 25 places and vehicles) is the worked example: copy its style.

## 1. Pick the 25
```
python3 tools/doodle_gen.py todo <words.json>     # → data/doodle_todo.json (nouns with no drawing, by group)
python3 -c "import sys; sys.path.insert(0,'.'); from games.doodle_art import DRAWINGS; from games.doodle import BOARD_GROUPS; print([sum(d[1] in g for d in DRAWINGS) for g in BOARD_GROUPS])"
```
- The word list is the user's `doodle_8000_words.json` (ask for it if it isn't in the conversation; `data/doodle_todo.json`
  may already exist from the last run).
- Take the board color with the **fewest** pictures (green Nature/Animal, orange Food, blue Place/Vehicle/Travel,
  purple Thing/Clothing/Sport). Mixing two groups is fine when one runs short of drawable words.
- Choose nouns with a clear outline that a player could name from a doodle. Skip abstract or near-identical ones
  ("suburb", "dentist office", "bank"), real brands and people. Note what you skipped.
- **Names must not clash**: an answer or alias that is already a picture's name is rejected by `add`. Watch existing
  aliases such as "tower" (lighthouse), "ship"/"boat" (sailboat), "truck"/"van" (truck), "plane"/"jet" (airplane).
  Aliases must contain letters: `norm()` strips digits, so "4x4" or "f1" become useless.

## 2. Draw them: `tools/doodle_batches/NNN_<group>.py`
`NEW = [(answer, category, aliases, [strokes]), ...]` using the helpers from `games/doodle_art.py`:
`poly(*pts, close=)`, `circle(cx, cy, r)`, `ellipse(cx, cy, rx, ry)`, `arc(cx, cy, r, a0, a1)` (degrees, 0 = right,
90 = down, so 180→360 is the top half), `rect(x, y, w, h)`, `multi(...)`, and raw path strings (absolute M L C Q Z).
- Canvas 100×100, y down. Use most of it (about 4–96) and centre the subject.
- **Order the strokes from the vague outline to the giveaway detail**: the game reveals them one by one and the
  first right guess scores most. Body or outline first, then the parts that make it unmistakable (the skull flag on a
  pirate ship, the clock on a tower).
- Every `M` starts a separate pen stroke that takes at least 0.7 s: 4–10 strokes, at most 16. One continuous line
  per part where you can (a fence or a zigzag in one `poly`, not one per picket).
- No letters or numbers drawn on the canvas.
- Category: an existing chip name (`Animal`, `Nature`, `Food`, `Place`, `Vehicle`, `Travel`, `Thing`, `Clothing`,
  `Sport`), so `BOARD_GROUPS` in `games/doodle.py` gives it a color. A new category must be added there.

## 3. Look before adding
```
python3 tools/doodle_gen.py sheet /tmp/.../batch.png tools/doodle_batches/NNN_<group>.py
```
Open the PNG and check each picture: recognisable? Does it fill the cell? Are the parts where you meant them? Fix and
re-render until all 25 read clearly. Show the sheet to the user.

## 4. Hook it in
```
python3 tools/doodle_gen.py add tools/doodle_batches/NNN_<group>.py   # validates, appends to games/doodle_extra.json
python3 tools/doodle_gen.py scenes <words.json>                       # new pictures get their "in the rain" etc. looks
python3 tools/doodle_gen.py check
python3 tests/doodle_feedback.py && python3 tests/doodle_rules.py && python3 tests/doodle_drawtime.py
```
- `add` must say "added 25 of 25". It rejects bad paths, off-canvas points, too many strokes and name clashes: fix the
  batch file and run `add` again (entries already added are rejected as clashes, which is harmless).
- `games/doodle_extra.json` is **append-only**: saved games remember pictures by their index in `DRAWINGS`. Never
  reorder, delete or edit entries in place. To fix a drawing that's already added, ask the user first.
- No client change and no `sw.js` bump are needed: drawings come from the server. A server restart picks them up
  (`commit-restart` skill, or ask the user).

## 5. Report
Say what was added (by group), what you skipped and why, the new per-color counts, the scene count, and the sheet.
Leave committing to the user unless asked; the files are the batch `.py`, `games/doodle_extra.json` and
`games/doodle_scenes.json`.
