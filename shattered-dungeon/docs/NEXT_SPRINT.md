# Torchworn: the next sprint

Written 2026-12-24. **Status: rows 4, 5, 7, 8, 9 and 11 are built** on branch `torchworn-1.2`, uncommitted. Rows 1 to 3 need the owner's word; 6 and 10 need the owner. Items are described in full in [ROADMAP.md](ROADMAP.md).

## Goal

**People are playing the current game, and we are watching.**

By the end: 1.1.1 is on `main` and tagged, the nightly checks it, Explore keeps going, no stray tap chooses a relic, and at least three of five first sessions are written up.

## What to build

In this order. Each row can stop there and still be worth having.

| # | Work | Item | Size | Finished when |
|---|---|---|---|---|
| 1 | **Commit 1.1.1** in its worktree. It is about 39 changed files and no commit | 001 | S | `git status` is clean there |
| 2 | Finish its gates: browser scripts with co-op, then the 31-minute reconnect soak on a quiet machine | 001 | S | All green on that commit |
| 3 | Merge, rebuild the bundle, push `main`, tag, restart. **One OK for each** | 001 | S | Tag, `main` and the served build id match |
| 4 | Split the nightly into jobs; replace clock limits with less work per test | 002 | S | A planted fault turns one job red |
| 5 | Merge the play notes; add hero, path, difficulty, killer, minutes; save the 1.1.1 baseline | 004 | S | A pasted note lines up with the bot table |
| 6 | **Sessions one to three**, more if people are free | 003 | S | Three write-ups, facts apart from guesses |
| 7 | Explore that keeps going | 101 | M | Tests below pass; the owner has explored three floors |
| 8 | Two-step choices; right path names; "Chain Grovekeeper" renamed; no jump on Salvage (#2792) | 102 | S | 20 fast taps choose nothing |
| 9 | **Fix slow storage losing a run** (reproduced; never drop this one) | 103 | S | A test that delays storage by 10 s keeps the old run |
| 10 | Benchmarks from the owner's phone and desktop | 005 | S | Two reports in `render-profile.md` |
| 11 | Start the origins list: names, texts, tables, formulas | 601 | S | A first list with a mark for each |

**If something must go:** 11, then 10, then 8. **Never** 1, 6 or 9.

## Only the owner can do

- [ ] Find five people new to the game, 30 minutes each, on their own phones. **Ask the first one before any code is written**
- [ ] Say yes or no to commit, merge, push, tag and restart
- [ ] Play one floor of 1.1.1, and explore three with the new Explore
- [ ] Run the benchmark on a phone and a desktop
- [ ] Decide: is a public release wanted, or is this for friends?

## Running a session

1. Ask permission to take notes. No names
2. Say only: "Start an expedition and play as you like. I can't answer questions until the end"
3. Write what happened, with the floor and time. If someone is stuck for two minutes, note it, then ask "What are you trying to do?"
4. Ask, before explaining anything:
   - What killed you, or nearly did?
   - What was the hardest choice you made?
   - Was there a time you didn't know what to do?
   - What will you do differently next time?
   - Do you want to go again now?
5. Write up the same day: seen, might mean, seen in another session too?

Watch for: Do they keep their distance from the first guardian? Do they ever touch the torch? Do they notice sanity? What do they tap that does nothing?

## Explore: rules to build to

- **Stops for:** a foe in view, damage, health, oil, hunger or sanity crossing the line the HUD already uses, the first sight of a chest, shrine, merchant, station, sign or quest figure, an
  item that needs a decision, a locked door, the stairs, any window. Each says why. None stops twice for the same thing
- **Never stops for:** ordinary items, plain doors, empty rooms, things already declined
- **Never does:** step on lava, chasms, known traps or gas; kick a barrel; accept an offer; enter a sealed room; attack; take the stairs
- **In full darkness:** six steps at most, only ground in sight, and says so. Firelight counts as lit. Bots keep the full version
- **Tests:** 200 floors with no forbidden step or loop; one press at a time and all in one go end in the same state; a ranked run replays; co-op with 200 ms delay; a tap stops it within one step on a phone-sized screen

The full table is in `release-1.2-spec.md`, 6.5.

## Checks before calling it done

- [ ] All gates in [QUALITY_STRATEGY.md](QUALITY_STRATEGY.md), section 3
- [ ] The careful bot's win rate hasn't moved: Explore's choice of target is unchanged
- [ ] A save from 1.1.0 loads, and Explore works in it
- [ ] The roadmap is revised in light of the sessions, even if only to say "nothing changed"

## Not in this sprint

Any balance change. Any new content. Any art. The curve waits for the sessions, on purpose.

## What could go wrong

| Risk | Answer |
|---|---|
| Nobody is free | One person this week beats five next month. The owner's own full run counts as one |
| 1.1.1 clashes with edits in the main checkout | They are earlier copies of the same fixes. Compare them, then drop them with the owner's OK |
| Another session starts work on the same files | One release branch; say so in the memory notes |
| The soak fails | It needs an idle machine. Repeat once alone before looking for a fault |
