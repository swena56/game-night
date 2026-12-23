# Torchworn: remaining work to 1.0

Snapshot: 2026-12-22, about 18:25 (fifth pass, plus working plans for 3A and 5B group 1), branch `torchworn-content` at `da0ac58`.

This details the "Finish Torchworn: 1.0" plan approved earlier today
(`~/.claude/plans/quiet-prancing-octopus-of-aeb63503-ab76-4dc1-9ad7-4b76eb520058.md`). Another session is carrying that
plan out in this working tree: check `git log` and `git status` before starting an item.

## Status, 2026-12-23 (branch `torchworn-1.0`)

This section replaces the tables and boxes below where they differ.

| Phase | State |
|---|---|
| 2 wiring | Done, except a browser check of #85 ("Lead" on an absent teammate's party card): unit tests pass, the browser test hasn't reached that step yet |
| 3 bosses and bugs | Done, in `main` |
| 4 balance | **Not confirmed.** Draft numbers in `lateFoes.ts` won 30% of 60 fresh runs (mage 0/10, huntress 1/10). The 120-run check, prefix `FINAL`, was still playing when this was written |
| 5 art | Groups 1–4 built; group 5 (projectiles) was already done with #2780. **Waiting for the owner to approve the look.** |
| 6 release | Saves done (`SAVE_VERSION` 2, fixtures in `tests/fixtures/saves`). Gates, version and tag still to do |

Low graphics, seed PROFILE-1, before (`db7a224`) and after the art groups, `PROFILE_QUALITY=low node tests/shattered_profile.js`:

| Floor | Draw calls | Triangles |
|---|---|---|
| 1 | 97 → 97 | 43,439 → 42,943 |
| 6 | 131 → 114 | 76,871 → 77,855 |
| 11 | 144 → 126 | 97,485 → 96,525 |
| 16 | 202 → 148 | 84,483 → 94,431 |
| 21 | 113 → 95 | 62,237 → 61,549 |

### Next steps, in order

1. [ ] **Confirm the balance:** `npx tsx scripts/balanceBand.ts --prefix FINAL`, nothing else running. Pass: 15–35%, no run that never
       ends, no class under 10%, floors 1–2 under 35% of deaths. If it misses, tune `lateFoes.ts` and use a **new** prefix. A class under 10% on
       20 runs is only a hint: replay that class on fresh seeds before changing it
2. [ ] Spot-check Hard (`scripts/simulate.ts --difficulty hard`), co-op (`scripts/coopSim.ts`) and `scripts/pvpMatrix.ts 12`
3. [ ] Run `tests/balance_bot_stuck.test.ts`. P3C-19 failed before the bot fixes and hasn't been rerun; T2-12 is new
4. [ ] Write the results into `balance-report.md`: the win table, the sweeps, and the Thornstalker's +6 PvP health
       (18% → 34% of 120 duels in the matrix)
5. [ ] Full test suite: not run on this branch yet. Check that `enemy_moves` and `feedback_2579_2580` keep inside their time limits
6. [ ] Browser scripts from 6A, one at a time on a quiet machine. `shattered_coop_browser.js` failed twice beside the simulations: once waiting for
       the drop-out (wait since raised to 90 s), once waiting for the refused-seat message. Rerun it before calling either one load
7. [ ] Watch the new death animations in a browser; look again at the gremlin's belt and the repairer's brow
8. [ ] Reconnect soak, 1,860 s, with nothing else running
9. [ ] Before/after pictures of art groups 1–4 for the owner
10. [ ] Changelog under 1.0.0, version 1.0.0, commit, then rebuild the bundle from that clean commit and commit it
11. [ ] Ask the owner, one OK each: merge to `main`, push, tag `torchworn-v1.0.0`, restart port 8000

`npm run audit:deps` found 0 vulnerabilities on 2026-12-23.

Only the owner can do: approve the art, 6C (device benchmarks, a solo and a co-op run, listening to the new sounds), and
closing reports.

## Rules

- 1.0 is a feature freeze plus the art overhaul. Finishing something half-connected is fine; new rooms, foes, items and
  systems are not. New ideas go under "After 1.0".
- Every merge, push and restart needs an explicit OK from the owner. The Droplet deploy is the owner's.
- Reports are handed over for acceptance, never marked done by an agent.
- One commit per numbered item where files allow. Commit source first, then the rebuilt bundle, so the build id is clean.
- Run commands from `shattered-dungeon/` unless noted. One Chromium at a time; three simulation processes at most.

## Where things stand

| Area | State | Source |
|---|---|---|
| Phase 1, tree safe | **Done.** Work committed in groups, bundle built from `3fa53d5`, bosses committed as `6a3d89f` | git |
| Phase 2, wiring | **In progress**: 2A committed, 2B and 2C being built | git, finish session |
| Phases 3–6 | Not started | |
| Unmerged | 24 commits ahead of `main`; `main` matches `origin/main` | git |
| Type check | Clean at 18:16 | run for this doc |
| Content validation | 0 errors, 2 warnings (Metropolis has no hazard, Halls have no swarm) | run for this doc |
| Fast tests | 1,387 pass, 1 timeout under load (`level_quality`, lever and sluice puzzles); test edited since | finish session |
| Nightly on `main` | Fails on 4 tests, listed in phase 4 | `gh run view 51074917930` |
| Balance | Careful bot won 11 of 16; target 15–35% | finish session |
| Reports | 192 of 237 not marked done | `data/feedback*.json*` |
| Art | 203 raw primitives, 76 in `scene.ts` | `scripts/assetAudit.ts` |

## Phase 2: every feature reachable, or gone

**Goal:** nothing is ticked, promised or dropped in the game unless a player can use it.

### 2A. Land what is written

Relic effects on bolts (#41), Hearth trophies, plaques and mastery (#47, #48), auto-pickup (#55), turn timer (#88), aiming
(#94), status colours (#95). Pact relics (#44), mutators (#46) and the unused helpers are removed.

- [x] Browser check passes: `tests/shattered_wiring_browser.js` (repo root)
- [x] Fast tests pass: 1,389 (reported by the finish session)
- [x] Committed as `da0ac58`

### 2B. Two faults players can meet now

- [ ] **Fake side stairs in co-op.** Reproduced on floor 3: "The Flooded Undercroft" takes the party to floor 4. The stairs are
      placed on floors 3, 7 and 12 but `coopEngine.ts` has no branch handling. Skip `placeBranchStairs` for co-op and matches.
      *Test:* no `branchStairs` on those floors in co-op; solo still enters, claims the relic and rejoins.
- [ ] **Runes can't be used (#52).** In solo, elites drop them, but the bag's target picker opens only for upgrade and identify
      scrolls. Let `handleUse` in `Modals.tsx` open it for runes, with weapons and armour as targets.
      *Test:* click a rune in the bag, pick a weapon, see the rune on it. Co-op has no runes; leave it that way for 1.0.

### 2C. Decided: connect

| # | Feature | Smallest way to finish it | Check |
|---|---|---|---|
| 56 | Loadout quick-swap | "Save as set 1 / 2" in the bag, calling `saveLoadout`; a tappable swap, since Shift+X needs a keyboard | Save two sets, swap both ways, reload the run |
| 85 | Pilot a disconnected hero | A button on that hero's party row, calling `takeoverHero` | Two browsers: one leaves, the other pilots, the first returns and gets the hero back |
| 57 | Unidentified items | A new-run option that sets `mysteryConsumables`; off by default | Names hidden until used, and hidden in the shop too |
| 87 | Spectator panel | Render `SpectatorControls`; fog toggle stays off in competitive matches | Spectate a co-op room and a match |
| 58 | Scrap and dust totals | Render `SalvageMaterialsBar` in the bag | Salvage an item, see the total move |

### 2D. Decided: remove

- [ ] Transmog (#54): `transmog.ts`, its engine method and render hooks. Old saves that carry the field must still load
- [ ] Ward behaviours (#49): keep the flanker behaviour, drop the other two
- [ ] Subclass titles (#45, title half): `formatHeroTitle`
- [ ] Weapon trims (#48, trim half): `weaponTrimFor`. Mastery progress stays
- [ ] "Turn back": `abandonRun`

### 2E. Make the backlog honest

- [ ] In `TORCHWORN_ENHANCEMENTS_TODO.md`, untick or reword #40 (solo only), #44, #45, #46, #48, #49, #54, #77, #86 and #100
- [ ] Check #22–#99 by entry point, not by unit test, and note the entry point beside each tick. #21–#100 landed in one commit

Checked so far, by reading code: #21 arena changes, #50 endless descent (solo only) and #84 fog filtering are real. #100 replay is
a flat grid of the current solo run's last 200 frames, not a 3D view.

### 2F. Found later, now decided

Rules or sounds exist, but nothing calls them. The owner approved these choices on 2026-12-22, and confirmed the 2D removals.

| # | Feature | Decision |
|---|---|---|
| 86 | Shared party stash: server side works, no screen | Remove, server side included; old co-op saves with a stash must still load |
| 76 | Loot chimes by rarity (`playLootDrop`) | Connect: one call when loot drops, on the existing volume settings |
| 77 | NPC murmurs (`playNpcMurmur`) | Remove |
| 79 | Audio cues for doors, stairs and hazards | Connect: an accessibility setting, off by default |

**Exit:** 2A–2F ticked, fast tests and browser check pass on a clean commit, bundle rebuilt.
**Order inside the phase:** 2B, then 2D and 2F removals (less code to connect around), then 2C, then 2E last, when the code has settled.
**Hand-over to phase 3:** a clean commit and rebuilt bundle. The boss merge starts from that commit, not from a moving tree.
**Risk:** the 78 unchecked ticks could hide more work. If one needs more than a small UI hook, remove it and list it for after 1.0.

## Phase 3: bosses and bugs

**Goal:** solo and co-op runs reach and finish every boss with no errors and no softlocks.

### 3A. Merge the boss stages

> **Working plan: `plan-boss-merge.md`** (file by file, updated conflict list). It replaces the notes below where they differ.

In `~/game-night-bosses`, merge `torchworn-content` into `torchworn-boss-stages` after phase 2 lands. A trial merge conflicts in six files:

| File | How to resolve |
|---|---|
| `ai.ts` | Keep the Echo-elite block (#2607), then the branch's one-line phase check. The branch already advances stages earlier in the function; keeping both advances a boss twice |
| `bossScripts.ts` | Keep both sides of the Colossus pylon hunk: record the counterplay **and** break the ward. Keep content's pillar, oil, gas and vent effects with the branch's log lines. For Auric, drop `raiseCourt(c, 2)`: the ward is his court now |
| `engine.ts` | Imports only: keep both |
| `effectVisibility.ts` | Keep both lists of events |
| `scene.ts` | Keep the shadow glimpse and both ward effects; keep `addWardTethers` beside the newer telegraph lines |
| `App.tsx` | Root class list: keep both additions |

- [ ] Merge, type check, then `boss_stages`, `boss_scripts`, `coop_enemy_reactions` and PvP tests
- [ ] Boss damage stays gated. Each engine takes foe HP away in one damage function (`engine.ts` near line 4979, `coopEngine.ts` near
      4494), and the branch gates that function. After the merge, check the gate is still there and that no new code subtracts boss HP
      elsewhere. One test per source against a warded boss: rune, sundered hit, cleave overflow, fall, blast, burning
- [ ] Things that skip damage altogether, such as chasm falls and corruption, can't remove or convert a warded boss
- [ ] Collapsed pillars and vents never cut off a ward source or the hero
- [ ] Per boss, solo and co-op: reach stage III, break a ward, let a ward time out, reload mid-ward. PvP keeps two phases

### 3B. Bot loops

- [ ] Replay the saved bundles `FIN-3-mage-loop.json` and `FIN-3-huntress-loop.json` with `scripts/simulate.ts --replay`. Copies are in
      `~/torchworn-backup-2026-12-22/sim-loops/`
- [ ] If a player could be trapped too, fix the floor and add a rule to `validateFloors`. If only the bot is confused, fix the bot
- [ ] Add the seed as a regression test

### 3C. Shader errors

> **Fixed on branch `torchworn-small-fixes` (`871a9c9`), merged as `65ce41d` and live.** A second light patch on the same material is now skipped. Unit test only; the original error wasn't reproduced in a browser.

Logged 12-22 in four sessions, each time **before** any context loss, so losing the context doesn't explain them. Three give the
same message, `'pointMaskWorld' : redefinition`: a material received the light-mask patch twice. All four were `dev` builds. Likely
cause, not confirmed: hot reload gives `pointLightOcclusion.ts` a fresh record of patched materials, so it patches them again.

- [ ] Reproduce by hot-reloading that file, and check that a production build never logs it
- [ ] Mark the patch on the material or in the shader text, so a second pass does nothing. Add a test that patches twice

### 3D. New reports

| Report | State | Next |
|---|---|---|
| #2779 drink from the backpack-full page | Already there: the "Backpack full" sheet has a Drink button | Check on a phone-sized screen, solo and co-op, then hand over |
| #2780 visible wand projectiles | Both engines send one for every wand. Flight lasts 0.18–0.46 s, by distance | Watch each wand at desktop size; adjust size, glow or time. Mind reduced motion |
| #2781 "brown rings modal" | Solved from a phone screenshot: "modal" means **model**. They are the hoops of storage-room barrels whose wood isn't drawn | 3F |
| #2782 goblin models | | Phase 5 |

### 3E. Old saves and the inbox

- [ ] Let the hero past a wounded explorer blocking a corridor in an old save. New floors already prevent it
- [ ] Work through the 192 open reports (12 bugs, 180 ideas) in this order:

      | Batch | Reports | What to do |
      |---|---|---|
      | 1. Bugs | #2759, #2761, #2762, #2763, #2768, #2771–#2775, #2777, #2778 | Try each in the game. Triage calls most of them shipped. #2759 (closing a door) was never triaged |
      | 2. Said to be shipped | 31 in the triage's 👀 list, overlapping batch 1 | Confirm and hand over |
      | 3. Cited in code since | 77 that the triage called unwired or not started | Check a real entry point. A cited number isn't proof |
      | 4. No trace in code | 28 "not started" and 46 "unwired" | New rooms, foes and systems: propose *after 1.0*. Art (#2707–#2749): fold into phase 5 or defer |
      | 5. New | #2779–#2782 | 3D |

- [ ] #2757 (rename to Torchworn) looks done; confirm no old name shows
- [ ] Correct `../../docs/shattered-dungeon-feedback-plan.md`: its 206 "done" rows only mean claimed in code

**Batch 1 checked in a browser, 12-22 (bundle `65ce41d`, phone size).** Ready for the owner to confirm and close; nothing was marked done.

| Report | Result |
|---|---|
| #2759 close door | Works: "Close Door" button, and the door shuts |
| #2761 room result hidden | Fixed: the run summary comes first, and "Room Results" opens the room's card. See 3H for what that card says |
| #2762 map buttons in the way | Fixed: zoom and close sit above the map |
| #2763 chest looks full | Opens and is empty, apart from an item still lying there to be picked up |
| #2771 talk button | Text fits, and tapping the character starts the talk |
| #2773 tap the map to walk | Works |
| #2774 large bag | New layout with a details panel |
| #2775 alchemy Close | Stays on screen while the list scrolls |
| #2777 spring water | Flat and clean in a still picture; flicker needs a look in motion |
| #2778 light on floor 22 | The room, props and exits read clearly; the owner judges |
| #2779 drink when the bag is full | Works: health went from 9 to 20 and the sheet stayed open. Solo only; co-op not tried |
| #2768 hotkey style | On a phone, four equal slots. Desktop not checked |
| #2772 game crash | Can't be checked: the report has no details. Later crashes are logged |

Seen on the way: outside Game Night, the full-screen map uses the browser's serif font. Check whether it does inside Game Night too.

### 3H. Dying alone says "You win!"

Found 12-22 by really dying in a one-player room: the room card shows a crown, "Winner", +15 XP for a win, and counts a win. When nobody
conquers the dungeon, `_maybe_finish_room` in `games/shattered.py` names the best score the winner, even when there is only one player.

- [x] Decided 12-22: if nobody conquers the dungeon, nobody wins, alone or in a group. The card says who got furthest
- [x] Fixed in `games/shattered.py`, with rules tests for one player, a fallen group and a single survivor
- [ ] Needs a server restart to go live

### 3F. Barrels drawn without their wood (#2781)

> **Fixed on branch `torchworn-small-fixes` (`871a9c9`), merged as `65ce41d` and live.** Bounds are measured again when scenery is revealed. 13 of 18 room stops had missing scenery before, 0 after. More is drawn now: one storage room went from 162 to 251 draw calls and 29k to 75k triangles, so take the phase 5 baseline after this lands.

`barrels()` in `roomThemes.ts` makes a wooden cylinder and two rust hoops, drawn as separate instanced meshes. The screenshot
(floor 3, Low graphics) shows only hoops. Likely cause: Three.js works out each mesh's bounds once, on first draw, while most props
are still hidden. The loop over `decorInsts` in `scene.ts` reveals them later without resetting the bounds, so the mesh can be culled
while on screen. In a rough model with an assumed camera, 9 of 44 wooden cylinders vanished this way. It did not reproduce hoops staying
while the wood goes, so confirm in the game. Grates, moss, mushrooms, pipes and `fissures` share the pattern.

- [ ] Reproduce on a storage-room floor, then reset `boundingSphere` when instances change, or turn culling off for these meshes
- [ ] Test: reveal part of a floor, draw, reveal the rest, and check every shown prop is inside its mesh's bounds
- [ ] The crates beside them are drawn, but look like flat orange boxes with a loose black strap. Rebuild both props in phase 5, group 4

### 3G. The lobby says "Fallen" during a live run

> **Fixed on branch `torchworn-small-fixes` (`871a9c9`), merged as `65ce41d` and live.** The server follows a run started after the room's game ended; the recorded result stays.

Seen in the same screenshot: the header reads "Fallen in the Dungeon" and the player chip shows 💀 F2, while the hero stands on floor 3 at
full health. In `games/shattered.py`, `finish` marks the player dead, and `sync` updates the numbers but never sets them back to playing.
Likely the player died, then started or resumed another run in the same room.

- [ ] Reproduce: die, play again without leaving the room, look at the header
- [ ] Decide what a second run in a finished room means. Simplest: "Play again" starts a new round for the room. The header should
      never contradict the game
- [ ] Add a rules test in `../tests/shattered_rules.py`

**Order inside the phase:** 3F, 3G and 3C are small and visible, so do them first. Then 3A, 3B on the merged code, and 3D and 3E last.
**Exit:** 3A–3D, 3F and 3G done, 60 runs of `scripts/simulate.ts` with no stall, loop or exception, and the inbox list handed over.
**Hand-over to phase 4:** rules frozen at a named commit, with its hash written here.
**Risk:** the boss merge can move the win rate either way. Don't tune here; that is phase 4.

## Phase 4: balance to 15–35%

**Goal:** the careful bot wins 15–35% of full Normal runs, on seeds not used for tuning.

**The current test can't show that.** It plays 16 runs, Warrior and Mage only. If the true rate were a perfect 25%, it would still
fail about 4 times in 10. With 120 runs it would pass about 99% of the time. Fix the measurement before tuning.

### 4A. Measure

- [ ] Freeze rules: no rule changes from other work until this phase ends
- [ ] Baseline, two classes per process, three processes:
      `npx tsx scripts/simulate.ts 20 --policy careful --classes <class> --prefix BASE --json <file>`.
      CI took 175 s for 16 full runs, so 120 runs is roughly 22 minutes of CPU, or 8 split three ways
- [ ] The same seeds on `98c8865` in a separate worktree, to see what the content work changed
- [ ] Record win rate, deaths by floor and cause, and class spread

### 4B. Find the cause, then tune

- [ ] Switch off one suspect at a time, on the same seeds, in a throwaway worktree. Never commit the switches:

      | Suspect | Where to switch it off |
      |---|---|
      | Poise breaks | `weaponPoise` in `combat.ts` returns 0 |
      | Cleave overflow | `cleaveRatio` in `combat.ts` returns 0 |
      | Spear lunge, sundered armour | Their bonuses in `resolveHeroAttack` and `engine.ts` |
      | Forges and rest sites | `placeCraftStations` and `placeCampfire` in `section4Features.ts` |
      | Bought tempering | The temper service in `merchantServices.ts` |
      | Relic bolts | `relicSpellDamageMult` returns 1 |
      | Runes | No switch needed: the bot has no rune code, so they don't explain its wins. They will make real players stronger than the bot, so allow for that |

- [ ] A switch matters only if it moves wins by more than chance. With 120 runs a side, treat under 12 points as noise
- [ ] Rules that place things on a floor also change every later roll on that seed, so compare totals, not run by run
- [ ] Tune in this order: the outlier system, prices in `economy.ts`, then `LATE_FOE_DMG` (`ai.ts`, now 1.15) in small steps
- [ ] Floor 21: about 29% of arriving bots died there on 12-20. Smooth it before raising damage everywhere
- [ ] Classes: re-run any class under 10% on fresh seeds before changing it; 20 runs is a small sample
- [ ] Confirm on 120 new seeds (`--prefix FINAL`). If it misses, tune and use another new prefix

### 4C. Repair the nightly

| Failing test | Fix |
|---|---|
| `balance_sim`: 0.50 wins against a 0.35 cap | Move the band to a 120-run, six-class step of its own |
| `balance_sim`: 179 s against a 120 s stopwatch | Limit turns or steps, not seconds |
| `enemy_moves`: set pieces, 5 s timeout | Give it a longer limit |
| `feedback_2579_2580`: 20 s timeout | Fixed on this branch; confirm |

- [ ] Spot-check Hard, co-op (`scripts/coopSim.ts`; never pass it `--help`, it runs the full sim) and PvP (`scripts/pvpMatrix.ts`)
- [ ] Record before, after and what changed in `balance-report.md`

**Exit:** 15–35% on 120 fresh seeds, no class under 10%, floors 1–2 under 35% of deaths, damage over time under 20%, nightly tests green.
**Hand-over to phase 6:** the final commit, seed prefix and win table in `balance-report.md`.
**Risk:** a bot isn't a player. The owner's solo run in phase 6 is the check on how it feels.

## Phase 5: art overhaul

**Goal:** nothing in normal play looks like a placeholder, and Low graphics costs no more than today. Can start after phase 3;
render files only, so it doesn't disturb phase 4.

### 5A. Baseline

- [ ] Capture the gallery (`dev/gallery.html`) and fixed-seed scenes in all five regions (`tests/shattered_world_shots.js`), at phone and desktop
- [ ] Record draw calls and triangles on Low, Medium and High: `node tests/shattered_profile.js` from the repo root covers floors 1, 6, 11, 16
      and 21. Headless frame rates mean nothing; use the counts only
- [ ] Phone numbers. A first sample came from the owner's phone on 12-22: Low, floor 3, one minute, four readings. 126–218 draw calls,
      67,000–97,000 triangles, 73–81 fps, with one dip to 26 fps (66 ms slow frames). Too short to be a baseline; find what the dip was
- [ ] Rank the worst; the owner confirms the order

### 5B. Groups, each ending in before/after captures for approval

1. [ ] **Doors and arches**, planned in `plan-art-doors.md`. Each door is 22–26 draw calls against a budget of 4 (`scene.ts` 5056–5128 and 3560–3571): jambs, lintels, planks, straps, locks, wall niches. On nearly every screen
2. [ ] **Floor pieces** (`scene.ts` 3854–3923 and 4842–4896): grates, pipes, chasm rims, planks, traps, spikes, cracks
3. [ ] **Goblins** (#2782): the Loot Gremlin (`monsterModels.ts` 1144) and gnolls (`models.ts`), then the lowest-ranked foes
4. [ ] **Set pieces and items:** room barrels and crates first (seen in the 12-22 screenshot), then `setpieceModels.ts`, `specialItemModels.ts`, `roomThemes.ts`
5. [ ] **Projectiles:** `projectileFx.ts`, together with #2780

Move `scene.ts` pieces into model files built on `modelKit.ts`, as `coverModels.ts` did for crates. Light beams, water planes and
decals can stay as simple shapes when they read well.

### 5C. Across all groups

- [ ] One shared set of stone, wood, metal, cloth and bone materials, tinted by region
- [ ] Every model within `ASSET_BUDGETS`; repeated pieces instanced; simpler distant versions only where the numbers call for them
- [ ] Old visual checks: shield flicker with a moving camera, bow and sleeve clipping, wind-up marks in dark rooms, reduced motion

**What a group needs for approval:** the same camera, seed and light before and after; phone and desktop; one bright and one dark scene;
draw calls and triangles for both; and nothing that hides a wind-up mark, item or door.

**Exit:** every group approved, Low draw calls and triangles at or below the baseline, model and gallery tests pass.
**Risk:** this phase has no natural end. If time runs short, stop after group 3 and list the rest for after 1.0.

## Phase 6: release 1.0

**Goal:** a tagged build that passed every gate, live on the local server.

### 6A. Automated gates, on the release candidate commit

- [ ] `npm run check:nightly` (its parts can run as separate jobs) and `npm run audit:deps`
- [ ] Browser scripts from the repo root: `shattered_browser`, `shattered_phase6_browser`, `shattered_qol_browser`,
      `shattered_phone_shop`, `shattered_coop_browser`, `shattered_webgl_recovery`, `shattered_wiring_browser`.
      The CI "Floor 1/25" badge failure is already fixed on this branch; confirm in CI after the push
- [ ] Reconnect soak with nothing else running:
      `node --import tsx scripts/network-soak.ts --seconds 1860 --sample-ms 30000 --reconnect-ms 5000`
- [ ] Two real browsers in co-op, with one leaving and rejoining mid-fight

### 6B. Saves

> **Working plan: `plan-saves.md`**, with test results. 31 old saves load in the new version without a fault. The reverse isn't safe: 1 of 18
> new saves crashed the previous version. Decided: raise `SAVE_VERSION` to 2, so older
> versions refuse 1.0 saves instead of crashing.

- [ ] Make test saves **now**, before they are hard to make: play or simulate on `main` and on `98c8865` (before the economy change), and
      keep the files as test fixtures. Solo and co-op, early floor, late floor, mid-boss, full pack
- [ ] Load each in the release build and play ten turns. New fields must have defaults; removed ones (transmog, ward behaviour, stash,
      pact relics) must be ignored, including a pact relic the hero already holds
- [ ] Raise `SAVE_VERSION` to 2 with a migration step (decided 12-22). Leaving it at 1 doesn't make rollback safe (see the working plan); raising it makes older builds refuse newer saves cleanly
- [ ] Interrupt a save, then recover from it

### 6C. Owner's checks

- [ ] Perf-panel benchmark on a desktop, a phone, and the Mali-G78 phone that loses its graphics context
- [ ] 20+ minutes on that phone. If it still resets, ship it as a known issue: the view recovers, and it can't be reproduced here
- [ ] One full solo run and one full co-op run
- [ ] Ideally, watch one new player, using `player-experience-phase8.md`

### 6D. Ship, with an OK at each step

1. [ ] Changelog under 1.0.0, known limits listed, version bumped, bundle rebuilt from a clean commit
2. [ ] Merge to `main` and push; wait for CI and a nightly run on that commit
3. [ ] Tag `torchworn-v1.0.0` and push the tag
4. [ ] Restart the local servers (`bash start.sh restart`); check the build id, one solo floor and a two-player room
5. [ ] Hand over the Droplet command from `RELEASE.md`; the owner deploys

**Stop the release if:** a run can be lost or stuck, a save fails to load, co-op splits between players, or the view doesn't come back after
a context loss. Anything else can be listed as known and fixed in 1.0.1.

**Exit:** CI and nightly green on the tagged commit, and the local server shows that build.
**If it goes wrong:** follow "Rollback" in `RELEASE.md`. Expect runs saved in 1.0 to be lost or to crash in the older version, whatever `SAVE_VERSION` says; prefer fixing forward.

## Order

```
2 wiring -> 3 bosses and bugs -> 4 balance -----> 6 release
                              \-> 5 art -------/
```

Balance waits for phases 2 and 3 because both change player and boss power. Cut from the bottom of phase 5 first, never from 2–4.

## After 1.0

- Move rules duplicated between `engine.ts` and `coopEngine.ts` into `core/actions/`, with a parity test for each
- Finish the co-op audit: command ordering, restores, floor transitions (`multiplayer-phase5-audit.md`)
- Side branches, runes and endless descent in co-op; a true 3D replay
- Transmog, ward behaviours, titles, trims, pact relics and mutators, if wanted, built whole
- Automatic image comparison, and more browser scripts in CI
- Fewer spare items: the bot's pack grows to about 60 by floor 25
- Bots that shop in co-op; bots that never path through lava
- The two content warnings, and more Underhold story scenes
- Idea reports not started (`inbox-triage-2026-12-20.md`; some have shipped since)
