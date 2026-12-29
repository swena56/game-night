# Working plan: merge the staged bosses (phase 3A)

Written 2026-12-22 from a trial merge of `torchworn-boss-stages` (`6a3d89f`) with `torchworn-small-fixes` (`871a9c9`). Nothing was merged.
Part of `remaining-work.md`. Line numbers will drift; search by function name.

**Result wanted:** all five region bosses fight in three stages with a ward between them, and the arena changes from the content work
(falling pillars, oil, magma vents) still happen.

## Before starting

- [ ] Phase 2 is committed and `src/` is free. Changes to `engine.ts`, `ai.ts`, `scene.ts` and `App.tsx` are still uncommitted there
- [ ] `torchworn-small-fixes` is merged first. It applies cleanly to the tree as of 12-22
- [ ] Repeat the trial merge (`git merge-tree --write-tree --name-only <target> torchworn-boss-stages`) and compare with the table below
- [ ] The owner has agreed to this merge into `torchworn-content`

## The seven conflicts

| File | What to keep |
|---|---|
| `core/ai.ts`, `runEnemyTurn` | The Echo-elite block from ours, then the branch's single line for unscripted bosses. **Drop our old `advanceBossPhase` block:** the branch moved it to the top of the function. Keeping both would run it twice |
| `core/bossScripts.ts`, pylon | Both: record `counter_colossus`, then break the ward when no pylon is lit |
| `core/bossScripts.ts`, five `onPhase` | Arena changes from ours, log lines from the branch. See below |
| `core/engine.ts` | Both import lines |
| `render/effectVisibility.ts` | The union: `boss_warded`, `boss_ward_broken`, `gesture`, `brewed` |
| `render/scene.ts`, events | Both cases: `shadow_glimpse` and the two ward events |
| `render/scene.ts`, telegraphs | `addWardTethers`, then our `playing ?` line and `fadeBrokenMarks` |
| `ui/App.tsx`, root class | One long class string: take ours and add what the branch added |
| `audio/eventSounds.ts` | Ours for the telegraph and phase sounds: they are placed left or right and name the attack. Then add the branch's ward sounds, placed the same way. **Delete the branch's second `case 'boss_phase'`** that lands just below the conflict: ours already handles it |

### The five `onPhase` functions

The branch already logs "STAGE II: name", so remove "PHASE II/III" from our texts or players read it twice.

| Boss | Combined behaviour |
|---|---|
| Mire Sovereign | Flood; pillars fall at stage III |
| Vex | II: oil, fallen pillars and fire. III: sconces out, pillars fall |
| Colossus | Pylon charges; pillars fall; gas |
| Auric | Pillars fall. **No `raiseCourt` at stage II:** the ward's retainers are the court. III: tithe |
| Vaelor | Magma vents; II: rifts. III: eclipse and fallen pillars |

`onPhase` runs before `raiseStageWard`, so ward sources are placed on the changed floor. Keep that order.

## Can anything get past the ward?

| Way in | Finding | Action |
|---|---|---|
| Ordinary damage, solo and co-op | One function per engine, and the branch gates both | Keep the gate at the top |
| Kick or shove into a chasm | Bosses are "too heavy to budge" in both engines | One test each |
| Wand of corruption on the boss | Refused for bosses in both engines | None |
| Splitting in half | Swarms only | None |
| Shield on the boss | The gate runs before the shield absorbs | One test: the stage line still holds |

**One likely fault, on the other side.** A ward source can be corrupted into an ally. `wardFoes` counts every living foe with `wardFor`, so
the new ally would still hold the ward up, and the party has no reason to kill it. The ward would then last until it times out, and the
ally would vanish. Found by reading, not by running it.

- [ ] Clear `wardFor` when a foe is corrupted, in both engines, so turning a retainer counts as removing it. Test it

## Other points to settle

- [ ] A save made mid-boss before the merge can have a boss already past a stage line. By the code it takes no damage until its next turn
      starts the new stage. Test with a boss saved at 40% and at 20%
- [ ] Vents turn floor into lava around the hall centre. Check Vaelor's rooted shards can always be reached on foot, over 200 seeds
- [ ] A boss killed while its ward sources live: no leftovers, and the exit opens
- [ ] Endless and Boss Rush use the same bosses; decide whether both get stages. Matches keep the old two phases

## Checks, in this order

1. [ ] `npx tsc --noEmit`
2. [ ] `boss_stages`, `boss_scripts`, `coop_enemy_reactions`, `feedback_2579_2580`, `feedback_2585`, then the competitive tests
3. [ ] New tests from this page
4. [ ] Fast suite in two shards, with nothing else running. On 12-22 `dungeon_procgen` and `level_quality` timed out under load and passed alone
5. [ ] Browser: one boss reached with the debug jump, at phone size. The boss bar shows the ward, and tethers point at its sources
6. [ ] 60 bot runs with no stall or exception. Record the win rate but don't tune

**Commit** as one merge commit with the resolutions listed in its message. **Undo** by reverting that commit; the branch stays as it is.
**Remember for phase 4:** the branch set `WARDED_CAST_DMG` and `WARD_CHARGE_TURNS` using bot fights from before the content work.
