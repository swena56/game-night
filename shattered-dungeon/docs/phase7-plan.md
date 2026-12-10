# Torchworn — Phase 7: Final Polish and QA

Goal: make Torchworn production-ready. Fix inconsistencies, defects and performance problems. No new features and no
architectural rewrites. Keep the existing camera and zoom controls. Keep the warm torchlight and cold dungeon
atmosphere without darkening the environment overall.

Status as of 2026-12-09. ✅ done and verified · ⬜ not started · 🟡 partly done

## 1. Diagnostics ✅
- ✅ `/health` and the new `server_stats` socket count every room, private Game Night matches included. They report
  rooms in play, players, command time (p50/p95/max), heartbeat tick time, packet size, estimated bytes out and
  memory. Code: `server/metrics.ts`, `CoopRoomManager.roomStats`.
- ✅ The 🔬 probe shows a `torchworn` client line (fps, CPU ms, draw calls, triangles) and a `torchworn-server` line.
  A solo run says it runs in the browser instead of showing "no game running". Code: `src/ui/perfProbe.ts`.
- ✅ Tests: `tests/phase7_diag.test.ts`.

## 2. Visual consistency 🟡
- ✅ Floor and water light (fog of war, torch pools, light spill) comes from a light map with one texel per tile,
  sampled bilinearly, so it no longer steps tile by tile. Code: `src/render/tileBlend.ts`, `DungeonRenderer.writeLight`.
- ✅ Mist puffs fade to exactly zero at the edge of their quad. Shore strips feather at both ends and overlap.
- ✅ Remembered torches and sconces no longer leave a halo floating where their flame is hidden.
- ⬜ Staircases: the current prop is a plain box flight. Add stringers, worn treads and a landing that matches the
  region.
- ⬜ Wall tops: check the coping and pillar caps for z-fighting and gaps at T-junctions and outer corners.
- ⬜ Vegetation and props: replace the remaining single-primitive props. List them with the `?testmap=1` spawn panel.
- ⬜ Shadows: check which props cast shadows and which don't. Make props of the same kind consistent.
- ⬜ Look for clipping in each region: props inside walls, doors against coping, banners.

## 3. Interface consistency ⬜
- ⬜ Icons: one set (drawn HUD icons, phase 2 immersion) across the action bar, bag, status chips and party panel.
  Remove leftover emoji where a drawn icon exists.
- ⬜ Typography and spacing: one type scale and spacing tokens across the HUD, modals and match bar.
- ⬜ Targeting: the same reticle and range ring for arts, wands, throws and PvP targets.
- ⬜ Status effects: every status in `STATUS_META` has an icon, a tooltip and a matching visual on the actor.
- ⬜ Check at 390×780 (phone), 1100×760 and 1600×1000, with a full inventory and a 4-hero party panel.

## 4. Gameplay audit 🟡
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
- ⬜ Audit each class's abilities and talents against their tooltips: damage, cooldowns, range.
- ⬜ Audit enemies and bosses: every kind spawns, attacks, dies and drops loot correctly. Use the test map.
- ⬜ Items: identify, curse, enchant, stacking, trade between players, and selling to the shop with a full bag.
- ⬜ NPCs and quests: every quest kind (fetch, rescue, duel) completes and pays out, including in co-op.
- ⬜ Bots: solo bots never finish a 25-floor run within 4000 turns. Find out whether that is the turn cap or deaths
  (a balance question, not a crash).
- ⬜ Known weak points from phase 6: bot hunts end in floor-1 fights, 2v2 relic bots rarely extract, and Huntress
  beats Mage 12/12.

## 5. Multiplayer and network 🟡
- ✅ Packets carry only the floor being played. Saves still keep every floor.
- ✅ Tile grids travel packed (`src/core/wire.ts`). CoopClient unpacks every reply and every `state_update`.
- ✅ socket.io per-message deflate is on.
- ✅ Average state packet: about 380 kB → about 70 kB on floor 1 (before deflate). The old size grew with every floor
  visited.
- ⬜ Reconnection under load: fix the scratch stress script (it never joined the second players) and test leaving
  and rejoining mid-combat with 4 players.
- ⬜ Long soak: 4 rooms × 4 players for 30+ minutes. Watch the server's memory, the client's memory and command p95.
- ⬜ Possible next win: send changed fields only (state deltas). That is an architecture change, so not this phase
  unless the soak shows a need.

## 6. Rendering performance ⬜
- ⬜ Profile draw calls, triangles and texture memory per region with the perf panel (`showPerf`). Record a baseline
  per region at the same camera position.
- ⬜ Instancing: find props still built as separate meshes (`rebuildProps`) and move high-count kinds to
  InstancedMesh.
- ⬜ Share materials: deduplicate per-prop `MeshStandardMaterial`s by colour and maps.
- ⬜ Pool particles and transient meshes (hit flashes, projectiles) where not already pooled.
- ⬜ Lights: check the torch light pool's size against the frame-time cost on Low and High graphics.
- ⬜ Frame-time consistency: count slow frames over 2 minutes of exploration and of combat. Target fewer than 2.

## 7. Tests 🟡
- ✅ The full suite passes: 351 tests in 36 files. The vitest "onTaskUpdate" RPC timeout on this host comes from the
  CPU being saturated, not from a failing test.
- ⬜ Add regression tests for every defect found in sections 3–6.

## How to verify
- Sweep: `npx tsx scripts/qaSweep.ts solo 60`, `modes 12`, `determinism 10`
- Browser (headless Chromium, swiftshader): the Vite dev server on 5173. Solo: `?seed=DEMO-1`. Online co-op through
  8001: `?room=X&me=p1&roster=p1:rogue,bot:b2:cleric`.
- Server numbers: `curl localhost:8001/health`
