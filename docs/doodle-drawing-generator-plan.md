# Doodle Dash: drawing generator

`tools/doodle_gen.py` turns a word list (like `doodle_8000_words.json`: `{"Nature": [...], "Food": [...],
"Places & Travel": [...], "Things": [...]}`) into drawings the game plays without any code change.

## The format the app uses (and the script writes)

A drawing is `(answer, category, aliases, [svg path, ...])` on a 100×100 canvas (`games/doodle_art.py`):

- Paths use **absolute `M L C Q Z` only**. `new_picture()` splits every path at each `M` into separate **pen
  strokes**, and each pen stroke is revealed in its own time slot. So one continuous line is one stroke, and
  every extra `M` costs a slot of at least 0.7 s.
- The server samples each stroke with `stroke_points()` (16 points per curve). It times the strokes by
  `stroke_length()` and sends browsers only the part already drawn, using `partial_stroke()` (`M x y L x y …`).
- Strokes are ordered **from vague outline to giveaway detail**.
- Points stay on the paper (−4…104). At most 16 pen strokes, so the picture fits its clock.
- `category` is the chip text (Animal, Nature, Food, Place, Vehicle, Thing, Clothing, Sport). `BOARD_GROUPS` maps it to
  a board color.
- Saved games remember pictures by **their index in `DRAWINGS`**, so new drawings are only ever appended.

`problems(entry)` in the script checks all of this with the server's own functions. `check` runs it over every
generated file, and `tests/doodle_feedback.py` runs `check`.

## What it produces

| File | What | Loaded by |
|---|---|---|
| `games/doodle_scenes.json` | `{answer: [{phrase, scene, strokes}]}`: other looks of an existing picture | `doodle_art.SCENES` |
| `games/doodle_extra.json` | `[[answer, category, aliases, strokes], …]`: new pictures, **append-only** | appended to `DRAWINGS` |
| `data/doodle_todo.json` | base nouns with no drawing yet, by group (local, not committed) | you / the authoring step |

**Scenes.** The list is mostly "noun + phrase" ("koala crossing a stream", "apple on a plate", "barn at night").
For the 43 phrases that are props, the script takes the existing drawing, scales it into a box that leaves room,
and adds 1–4 prop strokes after it, so the subject is still drawn first and stays the main clue. Examples:
rain cloud, snow, sunset, tree, stream, rock, grass, hill, pot, fence, branch, nest, butterfly, plate, bowl, tray,
cutting board, lunchbox, takeout box, gift box, bag, fork, knife, drink, tea, flag, signpost, road, shelf,
display case, price tag, ruler. In play, `SCENE_CHANCE` (40%) of pictures that have scenes use one. The answer
doesn't change: the phrase is accepted too, and it shows under the answer at the reveal and in the gallery.
Poses ("sleeping X", "viewed from above", "from the side") need a new drawing, so the script skips them.

First run: **886 scenes for 171 of the 249 pictures**. A picture can't have scenes until it's drawn, so adding
the missing nouns and rerunning `scenes` multiplies them.

## Commands

```
python3 tools/doodle_gen.py scenes WORDS.json      # rebuild games/doodle_scenes.json
python3 tools/doodle_gen.py todo WORDS.json        # 701 nouns still to draw → data/doodle_todo.json
python3 tools/doodle_gen.py add NEW.json           # validate + append new drawings → games/doodle_extra.json
python3 tools/doodle_gen.py check                  # validate everything generated
python3 tools/doodle_gen.py sheet OUT.png [WHAT]   # contact sheet to review: scenes | extra | text to match
```

`add` takes a list of `[answer, category, aliases, strokes]` or `{answer, category, aliases, strokes}`. It rejects
an entry with relative or unknown commands, off-canvas points, too many or too-short strokes, or a name or alias
that's already a picture's. It never reorders what's there.

## Adding the missing nouns (next step)

The todo list has 701 nouns: Nature 169, Food 163, Places & Travel 155, Things 214. The plan for drawing them:

1. Take about 25 per group from `data/doodle_todo.json`.
2. Draw them in the format above, by hand or with an AI model. Give the model 5–10 drawings from
   `doodle_art.py` as examples, the rules from "The format the app uses" above, and the instruction "say no if it
   has no recognisable silhouette".
3. Run `add`, then `sheet OUT.png extra`, and review. Fix entries or drop them before committing.
4. Run `scenes` again, so the new pictures get their rain, plates, shelves and so on.
5. Commit `games/doodle_extra.json` and `games/doodle_scenes.json`.

Worth doing alongside:

- Balance the board colors: Place has 18 drawings and Thing 88. Aim for 150 or more per color.
- Remember recently shown answers per room, so a picture doesn't come back too soon.
