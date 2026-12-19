# Torchworn — Phase 7: Final Polish and QA

Goal: make Torchworn production-ready. Fix inconsistencies, defects and performance problems. No new features and no
architectural rewrites. Keep the existing camera and zoom controls. Keep the warm torchlight and cold dungeon
atmosphere without darkening the environment overall.

Status as of 2026-12-11. ✅ done and verified · ⬜ not started · 🟡 partly done

## 1. Diagnostics ✅
- ✅ `/health` and the new `server_stats` socket count every room, private Game Night matches included. They report
  rooms in play, players, command time (p50/p95/max), heartbeat tick time, packet size, estimated bytes out and
  memory. Code: `server/metrics.ts`, `CoopRoomManager.roomStats`.
- ✅ The 🔬 probe shows a `torchworn` client line (fps, CPU ms, draw calls, triangles) and a `torchworn-server` line.
  A solo run says it runs in the browser instead of showing "no game running". Code: `src/ui/perfProbe.ts`.
- ✅ Tests: `tests/phase7_diag.test.ts`.

## 2. Visual consistency ✅
- ✅ Floor and water light (fog of war, torch pools, light spill) comes from a light map with one texel per tile,
  sampled bilinearly, so it no longer steps tile by tile. Code: `src/render/tileBlend.ts`, `DungeonRenderer.writeLight`.
- ✅ Mist puffs fade to exactly zero at the edge of their quad. Shore strips feather at both ends and overlap.
- ✅ Remembered torches and sconces no longer leave a halo floating where their flame is hidden.
- ✅ Staircases: five treads on risers, each with a rounded nose and a paler worn middle, between sloped stringers,
  with a landing at the top. Stone and trim follow the region (moss in the cisterns and caves, iron posts in the
  prison, gold in the metropolis, a red runner in the halls). Merged per material (≤ 12 meshes). Perilous stairs no
  longer dispose a shared material. Code: `createStairsMesh(isDown, region)`; gallery `dev/gallery.html?set=stairs`.
- ✅ Wall tops: capstones overlapped their neighbours by 5 cm at nearly the same height and flickered along every
  seam. Each cap is now flush against a neighbouring wall and keeps a 2.5 cm lip only over open floor, with tilt but
  no twist, so seams stay closed at T-junctions and corners. Corner pillars stood at buried corners inside solid
  rock and poked 15 cm above the coping like crates. They now appear only where the corner borders open floor, rise
  11 cm above their own wall, and carry a cap stone.
- ✅ Single-primitive props replaced: pressure plate (four brass quarters, carved cross, rivets, glowing boss), push
  block (band, iron pull rings, drag marks), collapsing bridge (`createBridgeMesh`: planks on beams, rope rails, a
  sagging cracked plank, turned to span the chasm), floor fire (core and tongues around the outer flame). Fire
  and gas are effects and stay simple. Grass blades and mushrooms are deliberately small.
- ✅ Shadows: one rule in `DungeonRenderer.applyPropShadows`, applied in `placeProp`. Standing kinds
  (`SHADOW_CASTING_PROPS`: doors, stairs, chests, shrines, barrels, statues, crystals, pylons, bars, levers, push
  blocks, gates, bridges, shelves, barricades, shop) cast from every solid lit part. Flat and tiny kinds cast none.
- ✅ Clipping: `tests/phase7_models.test.ts` builds the wall dressing and room themes for 3 seeds in every region and
  checks that nothing sits more than 0.3 inside rock (wall-top moss excepted). All clean. Stairs stay inside their
  tile.

## 3. Interface consistency ✅
- ✅ Icons: one drawn set. `src/ui/IconText.tsx` maps emoji that have a UiIcon counterpart (sword, shield, heart,
  crown, skull, check, close, bag, door, wait…) and swaps them in string-built text: match bar lines, race chips,
  results, awards, party alerts, the relic objective and bot order tags. JSX literals in the modals, match bar, test
  panel and crash screen now use UiIcon directly (every "✕ Close" button, hero stats, shop, duel, run setup, dev
  tools). Emoji with no drawn counterpart (🔒, 📅, 🌑/🔥 torch, boon art) stay as they are.
- ✅ Typography and spacing: `.spd-root` defines one type scale (`--spd-fs-xs…3xl`: 10/11/12/13/14/16/20 px) and
  one spacing scale (`--spd-sp-1…6`: 2–12 px). 160 CSS font sizes, 146 gaps and 67 inline React font sizes now use
  them; half-pixel sizes round up. Large text steps the whole scale up, so labels without their own override grow too.
- ✅ Targeting: one reticle (the `target` sigil) for arts, kicks, throws, wands and PvP rivals, plus a range ring for
  arts and kicks drawn by the same rule the action uses (`aimReachTiles` in `scene.ts`, so walls and corners cut it
  where the strike is blocked). Throws and wands fly to the first wall, so they show the flight line instead.
- ✅ Status effects: every status in `STATUS_META` has a shape, code, colour and description shared by the HUD pill
  and the actor marker (`tests/status_visuals.test.ts`). Pills are now buttons: a tap or Enter shows the
  description as a toast, and screen readers get it as the label with turns left.
- ✅ Checked at 390×780, 1100×760 and 1600×1000: a full solo bag, a 4-hero party panel, and the backpack opened over
  the party panel all stay on screen, as does the action dock (`tests/shattered_browser.js`,
  `tests/shattered_coop_browser.js`; `SPD_SHOTS=<dir>` saves screenshots). On phones an item jumped to (focus,
  search) lands above the docked item panel instead of under it.
- Tests: `tests/phase7_interface.test.ts`.

## 4. Gameplay audit ✅
- ✅ Deterministic seed sweep with invariant checks (`src/sim/qaSweep.ts`, `scripts/qaSweep.ts`):
  - every check: no stacked actors, no actor inside rock, no NaN or negative HP or gold, no duplicate item ids
  - solo runs also check that the stairs are reachable on each floor
  - save round-trips, and same seed gives the same result
  - every class and every game mode (Race and Hollow Hunt through their wrapper engines)
  - results: 60 solo seeds and 72 mode runs are clean
- ✅ Fixed:
  - a quest keepsake lost its name on load
  - floor generation could put two foes on one tile
  - a Relic Rush respawn could land on a teammate
  - combat "cleared" / "initiated" log spam (announcements debounced)
- ✅ Class abilities and talents against their tooltips (`tests/phase7_talents.test.ts`, 66c20f6): a class's talent in
  a shared slot no longer powers another class's effect; Hearty Meal follows each class tooltip; Arcane Surge reaches
  found and traded wands; Arc Sweep / Piercing Lunge tooltips give the real side-target percentages.
- 🟡 Weapon Art charge capacity is now consistent across all class starts and co-op class switches; Weaponmaster
  adds two as described, and old saves with broken limits are repaired (`tests/weapon_charge_limits.test.ts`).
  Co-op now applies the cloak, last-charge staff and tome shielding talents, Grovekeeper/Barkskin Stride on grass,
  and shared food effects and talents (`tests/coop_class_talents.test.ts`). Co-op bow, tome and wand damage now
  include class bonuses, subclass and elemental effects; wards, chains and blast waves now support their expected
  co-op effects (`tests/coop_ranged_talents.test.ts`). The broader ability and talent audit remains open.
- 🟡 Co-op regeneration now includes the regeneration ring and chalice when calculating healing intervals, including
  Regrowth (`tests/coop_class_talents.test.ts`); further solo/co-op parity review remains open.
- 🟡 Co-op PvE melee now applies the four subclass effects and vampiric and shocking weapon effects covered by
  `tests/coop_class_talents.test.ts`. Enemy shield handling remains a separate audit lead.
- 🟡 Co-op enemy reactions now include melee-splitting swarms, fetid-rat gas, Colossus pylons and Auric's
  summons. Co-op enemy kills also award ordinary drops, elite treasure, and the killer's Wealth Ring and Lucky
  weapon bonuses (`tests/coop_enemy_reactions.test.ts`). Further encounter and item parity review remains open.
- ✅ Arcane Surge now increases capacity and recharge for wands, the Rune Rod, and Ember Psalter, without boosting
  charged artifacts such as the Smokeweave Mantle or Stillwater Hourglass. Previously tracked artifact bonuses are
  removed on settlement (`tests/phase7_talents.test.ts`, solo and co-op).
- ✅ Enemies and bosses (`scripts/enemyAudit.ts`, `tests/phase7_enemy_audit.test.ts`): all 37 foes spawn, swing, die
  and pay XP against a hero kitted for their home floor; bosses unseal their exit; every elite affix still dies and
  drops treasure. Chain Binder no longer re-roots on every hit.
- ✅ Items (`tests/phase7_items.test.ts`, `shop_sales`, `trade_privacy`): stacking, quickslot cleanup on drop, cursed
  gear bound until Remove Curse, Identify, Upgrade (lifts curses, works on wands, ignores potions), Enchantment.
- ✅ NPCs and quests (`tests/phase7_quests.test.ts`, `quest_reach`): slay, rescue and flawless duel complete and pay
  out once; fetch keepsakes update the shared quest in co-op.
- 🟡 Quest interaction now checks the giver's range in solo and co-op; round-robin keepsakes update the shared
  quest whether collected before or after acceptance, and claimed items leave no stale quickslot
  (`tests/quest_reach.test.ts`). Co-op rescue and flawless-duel reward paths are also exercised there; the full
  quest audit remains open.
- 🟡 Shop sales now remain available after stock runs out and use the same single-unit price, curse rule and
  quickslot cleanup in both modes. Quest-linked items cannot be sold, preventing a fetch quest from becoming
  impossible to complete (`tests/shop_sales.test.ts`). The rest of the item audit remains open.
- 🟡 Teleport scroll reachability respects blocked diagonal corners, avoiding sealed pockets while retaining paths
  through closed doors (`tests/teleport_reach.test.ts`).
- 🟡 Co-op trade now shows unidentified items using their normal aliases and colours, and its log no longer reveals
  unidentified potion or scroll names. Cursed items in a backpack can be traded without exposing a hidden curse;
  equipped cursed gear remains bound (`tests/trade_privacy.test.ts`). The broader item audit remains open.
- ✅ Bots: a paired six-seed check found all six alive at the 4,000-turn cap on floors 9–12. With the same seeds and
  a 20,000-turn cap, one won and five died on floors 17–24. The cap explains the six short-run non-finishes, though
  deaths still matter in longer runs; this small sample is not a win-rate estimate. See `docs/balance-report.md`.
- ✅ Known weak points from phase 6 (`scripts/pvpMatrix.ts`, `scripts/compBotCheck.ts`,
  `tests/phase7_pvp_weak_points.test.ts`):
  - Mage: a fresh 4-seed matrix had Huntress over Mage at 6–2 (no longer 12–0), but the Mage itself was the weak
    class at ~20% of duels (0–8 against Rogue and Duelist). The Mage now enters PvP with `PVP_MAGE_HP` (+3) health:
    48% of 60 duels in the matrix, 67% on the balance test's own seeds (band 25–75%).
  - Relic Rush 2v2: bots knew of no relic and nothing sent them exploring, so they met in the middle and brawled
    (nothing carried out in 2 of 6 games, 19 of 47 relics overall). With nothing known they now search the nearest
    edge of the team's map away from rivals and teammates: treasure carried out in 6 of 6 games, 36 of 47 relics.
  - Hollow Hunt: hunt bots slip away from rivals until the stairs are known (0b006c3). About 40% of bot hunts
    still end on floor 1, but as genuine duels won as "last party standing", which is a valid result. A
    stall was also possible: two 1v1 bots backing away from each other for all 600 turns on floor 1
    (`phase6_hunt` failed on the committed code). With the stairs unknown, a bot now searches the nearest map edge
    that does not lead back past its rivals instead of only stepping away.
- ✅ Solo balance band, which the talent audit broke: the careful bot won 2 of 16 runs (band 15–35%) and the warrior 0
  of 8. Bisected to one line: before the audit, every class's Arms Mastery added +2 per rank to wand zaps, and the
  warrior relies on the wands it finds against late ranged foes. Melee-only buffs (+1/+2 per blow, Aegis
  recharge, Iron Will shielding) did not move it. The warrior's Arms Mastery now says and does "surprise attacks
  +1 and wand zaps +2 per rank"; other classes still get no wand bonus. Band back to 3 of 16 (19%).

## 5. Multiplayer and network 🟡
- ✅ Packets carry only the floor being played. Saves still keep every floor.
- ✅ Tile grids travel packed (`src/core/wire.ts`). CoopClient unpacks every reply and every `state_update`.
- ✅ socket.io per-message deflate is on.
- ✅ Average state packet: about 380 kB → about 70 kB on floor 1 (before deflate). The old size grew with every floor
  visited.
- ⬜ Reconnection under load: fix the scratch stress script (it never joined the second players) and test leaving
  and rejoining mid-combat with 4 players.
- 🟡 `tests/coop_multiplayer.test.ts` now joins four real socket clients and verifies a disconnect and rejoin during
  combat, including a subsequent four-player round. A sustained reconnect-under-load test remains open.
- 🟡 Long soak: 4 rooms × 4 players for 30+ minutes. Watch the server's memory, the client's memory and command p95.
- ✅ 2026-12-11 heap soak (12 min, 4 rooms × 4 socket clients, 11,248 commands, 6 rematches): `/health` now
  reports heap, so the earlier RSS growth could be checked. Heap in use swung 21–115 MB and ended at 23 MB, and
  RSS levelled off at 280–325 MB (V8 keeps the heap it has grown), so there is no server leak. Command p95
  ranged 8–25 ms while bot simulations ran beside it. All 785 rejected commands had expected reasons (downed hero,
  hero cannot act, one "game is not running" at a rematch). A browser-client soak still needs real devices.
- 🟡 `scripts/network-soak.ts` runs the four-room socket workload with server and Node-client memory samples;
  see `docs/network-soak.md` for its limitations and the separate browser-client soak still needed.
- ⬜ Possible next win: send changed fields only (state deltas). That is an architecture change, so not this phase
  unless the soak shows a need.

## 6. Rendering performance ⬜
- ⬜ Profile draw calls, triangles and texture memory per region with the perf panel (`showPerf`). Record a baseline
  per region at the same camera position.
- 🟡 A headless five-region diagnostic capture and reproduction script are documented in `docs/render-profile.md`.
  SwiftShader was too slow for a useful frame-time acceptance test, and the panel reports texture count rather than
  GPU memory; representative-device profiling remains open.
- ⬜ Instancing: find props still built as separate meshes (`rebuildProps`) and move high-count kinds to
  InstancedMesh.
- 🟡 Explored chasm bottoms now share one instanced mesh instead of one mesh per tile. Its batch rebuilds when the
  explored chasm coordinates change, and `tests/chasm_rims.test.ts` checks positions and the culling bound. The
  expected draw reduction is one per additional chasm tile; representative-device profiling is still needed.
- ⬜ Share materials: deduplicate per-prop `MeshStandardMaterial`s by colour and maps.
- ✅ Particles were already one pooled system (`ParticlePool`). Projectiles now share two geometries and one
  material per colour (`projectileFx.ts`, marked `userData.shared`) instead of building and disposing both per
  shot (`tests/projectile_fx.test.ts`).
- ⬜ Lights: check the torch light pool's size against the frame-time cost on Low and High graphics.
- ⬜ Frame-time consistency: count slow frames over 2 minutes of exploration and of combat. Target fewer than 2.

## 7. Tests 🟡
- ✅ The full suite passes: 351 tests in 36 files (plus `phase7_models`, 17 tests, for section 2). The vitest "onTaskUpdate" RPC timeout on this host comes from the
  CPU being saturated, not from a failing test.
- 🟡 The 2026-12-11 full-suite run passed 467 tests in 62 files after the combat-announcement fix. The CPU-heavy
  balance test now yields between batches so Vitest can process worker messages.
- ✅ A later 2026-12-11 run covered all 468 tests in 63 files. The sandbox denied local socket binding for eight
  tests; rerunning all six affected files with socket binding permitted passed all 76 tests. The other 460 tests,
  including the full-length balance simulation and renderer tests, passed in the original run. This is combined
  evidence from two runs, not a single clean full-suite run.
- ✅ 2026-12-11 (end of phase): 544 tests in 74 files pass in one full run, after the fixes above.
- ✅ Regression tests for defects found in sections 3–6: `phase7_interface`, `phase7_talents`, `phase7_enemy_audit`,
  `phase7_items`, `phase7_quests`, `phase7_pvp_weak_points`, `projectile_fx`, `phase6_hunt` (hunt stall).

## Left for real hardware (cannot be measured on this host)
Section 6's frame-time, texture-memory and light-cost checks, and a browser-client soak, need a representative
phone and desktop GPU. The headless SwiftShader renderer runs at 1–2 fps here, so its frame numbers mean nothing.
Material sharing for props and InstancedMesh for high-count props should be driven by those profiles, not guessed.

## How to verify
- Sweep: `npx tsx scripts/qaSweep.ts solo 60`, `modes 12`, `determinism 10`
- Browser (headless Chromium, swiftshader): the Vite dev server on 5173. Solo: `?seed=DEMO-1`. Online co-op through
  8001: `?room=X&me=p1&roster=p1:rogue,bot:b2:cleric`.
- Server numbers: `curl localhost:8001/health`
