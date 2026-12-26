# Torchworn performance plan

For stutter while walking, start with [Smoother character movement in Torchworn](smooth-movement.md). It covers graphics settings, input latency and the timing differences between held arrows and click-to-walk.

Torchworn should feel immediate when you move, steady during a crowded fight, and responsive when you descend or open a full backpack. Aim for **60 FPS during active play** on representative desktops and midrange phones at a suitable preset, with an evenly paced **30 FPS fallback** on lower-end hardware. Deliver the highest visual quality each device can sustain through a full session. Keep the existing lower idle cadence for a quiet dungeon.

## First pass for higher FPS on port 8000

1. **Get a baseline on the machine where movement feels slow.** Refresh [Game Night on port 8000](http://localhost:8000/), open Torchworn, and enable **Show performance** in Settings. Run the built-in Low/High benchmark and copy its report. Then record the rendered FPS and p95 frame interval during a repeatable two-minute route with held arrow keys, direction changes, and a fight. Keep the tab in front and record the preset, browser, GPU and viewport. Use active play for the comparison because the dungeon intentionally draws fewer frames at idle.
2. **Find the cheapest setting that helps.** Start from Medium with Auto Graphics off for the comparison. Rerun the same route at 75% resolution scale, then test bloom, post-processing MSAA and shadow resolution individually. Use Low as a reference. If reducing resolution or effects materially improves frame pacing, prioritize the expensive GPU pass. If both Low and Medium hitch on the same key presses, capture a browser trace and check what happens between input, the accepted turn and the first rendered movement. Check visibility updates, React commits and autosaves in the slow frames. Use the scaled resolution test even when GPU timing is unavailable.
3. **Fix the measured bottleneck and retest.** For sustained GPU load, start with the settings with the biggest measured savings and tune Auto Graphics to scale them. For movement hitches, prioritize the largest measured main-thread cost per step. Rebuild the client served on port 8000, then replay the same route and a crowded fight at the same preset. Aim for p95 frame intervals of at most 18 ms on the 60 FPS tier or 36 ms on the 30 FPS fallback. Also compare frames over 50 ms and check that attacks, hazards and fog remain readable.

### Measured resolution comparison

The port 8000 build (`gameNightEntry-DTg2JelC`) ran in headless Chrome 159 on the Intel HD Graphics 620 with hardware acceleration (ANGLE OpenGL), a 1280×800 viewport and device pixel ratio 1. Medium, full model detail and Auto Graphics off were fixed. Each 12-second run used the same test-arena starting position and 24 successful alternating arrow-key taps. Each run had a 2.5-second warm-up after applying the settings. The order was 100%, 75%, 75%, 100%. Draws and triangles in the final frame were identical in all four runs (178 and 182,749).

| Run | Resolution scale | Drawing buffer | Rendered FPS | Frame p95 | Frames over 50 ms | GPU draw time |
| --- | ---: | --- | ---: | ---: | ---: | ---: |
| 1 | 100% | 1276×796 | 16.44 | 133.3 ms | 83 | 26.85 ms |
| 2 | 75% | 957×597 | 23.68 | 83.3 ms | 47 | 17.16 ms |
| 3 | 75% | 957×597 | 22.56 | 83.3 ms | 63 | 17.85 ms |
| 4 | 100% | 1276×796 | 18.24 | 116.7 ms | 85 | 26.00 ms |

The two runs at 75% averaged 23.12 FPS, up 33% from 17.34 FPS at 100%. GPU draw time is the median of sampled rolling GPU timings per run. The comparison covers short test-arena movement on one machine. Both settings fell below the 30 FPS fallback target in this fixture. The longer exploration and combat runs are still needed for a release verdict.

## What the measurements say

| Area | Evidence | First thing to verify |
| --- | --- | --- |
| Floor transitions | On an Intel HD 620 with Chrome at 1280×800, the pooled-light fix cut the first floor 1→2 transition from 5.1–5.8 s to 1.1–2.3 s on Medium and shader compiles from 29 to 6. The same write-up reports 0.7–1.6 s entering a region. | Break down the remaining wait into generation, scene construction, first upload, shader compile and first draw. Repeat the timings on an otherwise idle machine. |
| Active rendering | The same capture reported 7.7–8.1 ms of CPU time per frame on floor 6 after a walk, a roughly 14 ms step, and a 2 ms visibility pass on a repeated floor-16 case. These rough timings came from different workloads. | Trace an actual step and a boss fight to see which costs land in the same frame, including browser layout and GPU time. |
| Late-run saves | The Dec 25 browser run reduced total autosave blocking from 3.1 s to 0.7 s over 12 s of late-run play, with a longest hitch of 101 ms. The current tree has since added split IndexedDB floor records and cached off-floor snapshots. | Remeasure the current real browser checkpoint path at floor 25. The Node budget's legacy full-state export and stringify workload measures a different path. |
| Busy inventory | A cold 3D item icon can create a mesh, render it in a separate WebGL context and synchronously encode a PNG via `toDataURL()` from React render. | Compare first and second opens of a large backpack or shop. Attribute stalls to thumbnail cache misses, React commits or layout. |
| Real-device coverage | The existing in-game benchmark is a useful quick check. The scripted renderer profile and soak use SwiftShader, and the HD 620 trace is a single hardware configuration. | Establish current production-build baselines across desktops and physical phones. |

[Renderer profile and HD 620 capture](render-profile.md#floor-change-stall-and-per-frame-waste-2026-12-26) · [December 25 save measurements](release-readiness-2026-12-25.md#speed-and-memory) · [Checkpoint snapshot](../src/core/engine.ts) · [Thumbnail renderer](../src/render/itemThumbnails.ts)

## Release targets

These are proposed budgets for the performance pass. Use hardware results to select the default preset for each tier. Record the chosen device models and presets with the baseline.

| Experience | Target |
| --- | --- |
| Active exploration and combat at 60 Hz | At least 58 rendered FPS, p95 frame interval ≤18 ms and p99 ≤25 ms. At most one frame over 50 ms per two-minute scenario. |
| Active play on the 30 FPS fallback | At least 29 rendered FPS, p95 ≤36 ms and p99 ≤45 ms. At most one frame over 50 ms per two-minute scenario. |
| Local feedback | p95 from input to the first visible response ≤50 ms at 60 FPS or ≤85 ms at 30 FPS. Include keyboard, pointer and touch. |
| Stairs | Acknowledge input within the local feedback budget. From accepted action to the next controllable frame, aim for p95 ≤250 ms within a region and ≤500 ms entering an unvisited region on the 60 FPS tier. Allow ≤750 ms on the fallback tier. |
| Large backpack and shop | p95 ≤100 ms to first interactive paint on reference devices. Measure cold and warm opens. Scroll and drag should meet the selected frame target while thumbnails fill in. |
| Late-run autosave | p95 ≤4 ms of synchronous main-thread checkpoint work on the 60 FPS tier and ≤8 ms on the fallback tier. Measure time to durable commit separately. Active saves and resume must preserve the last complete checkpoint. |
| Long sessions | Repeat the active targets after 30 minutes of play on a physical phone. In a repeated same-scene soak, resource counts and retained memory should plateau after warm-up. |

For 60 Hz, the frame interval is 16.7 ms. Start with **≤8 ms p95 for the main-thread work of an ordinary active frame** and **≤11 ms p95 for GPU draw time** as diagnostic budgets. CPU and GPU work can overlap. Judging the rendered intervals and the visible response together catches stalls that either timing alone misses.

## Implementation order

### 1. Capture reproducible gameplay and attribute the stalls

- Extend the [existing in-game benchmark](render-profile.md#on-device-benchmark-for-the-16-real-hardware-run) with scripted movement and combat, a normal stair transition, and a late-run inventory open and autosave. Retain the continuous orbit and burst test as a quick GPU stress fixture.
- Instrument input, accepted command, scene update, first render submission and browser frame timing. Use a browser performance trace or high-frame-rate recording to validate when the response actually appears. Mark floor generation, teardown, texture and model preparation, render submission, React commits, checkpoint snapshot and IndexedDB commit separately. Collect sampled GPU timings where supported.
- Keep frame samples for active play, idle, transitions and menus separately. Include long gaps during active play, and tag intentional hit-stop and known background pauses. Capture p50/p95/p99, the worst frames and their causes, and the count of frames over 33 and 50 ms. Make detailed capture opt-in and use bounded buffers so profiling has low overhead.

### 2. Make floor transitions incremental

- In [the scene renderer](../src/render/scene.ts), trace the synchronous `floor_changed` path through `rebuildFloor()`, entity sync and first draw. Measure same-region stairs, first entry to another region, returning to a visited floor, and a same-floor rebuild triggered by newly observed terrain.
- Reuse immutable regional geometry, textures and materials with explicit ownership and a bounded cache. Use trace data to decide what to prepare during idle time or a stair approach. Keep the light pool layout stable and preserve the existing instanced depth materials. If a trace still shows a first-draw compile stall, warm only the shader variants the incoming scene actually uses. The earlier broad compile attempt produced no measurable improvement.
- Make the first playable frame include walkable surfaces, blocking geometry, doors, actors, fog of war and hazard cues. Build decorative props, decal layers and ambient effects over subsequent frames within a measured time budget. Cancel stale work on another floor change, a viewer switch or renderer disposal. Keep live light and terrain visibility tied to the current viewer.
- If profiling still identifies floor generation as a major synchronous cost, prototype deterministic preparation using cloned inputs and explicit seed and ID ownership. Consider a worker for pure generation or texture preparation after measuring transfer costs. Keep a synchronous fallback and verify replay parity and save compatibility.

### 3. Stabilize active frame times at the highest sustainable quality

- On a GPU-bound trace, compare resolution scale, shadow-map budget, bloom/MSAA, transparent overdraw and water/lava detail one at a time with the [graphics lab](render-profile.md#advanced-settings-and-gameplay-graphics-lab). Prefer lower internal 3D resolution while keeping text, targeting and HUD crisp. Test dirty-driven shadow updates before reducing their resolution or coverage. Photograph the same fight at each setting to check legibility.
- On a CPU-bound trace, start with `updateTileVisibility()`, camera-triggered updates, instance compaction and uploads, actor pose work and bursts of queued events. Reuse the existing compact instance and pooling paths. Measure whether dirty cells or compacted visible sets can remove scans and uploads. Evaluate spatial batches only where saved culling and upload work pays for the extra draws.
- Tune the [Auto Graphics governor](../src/render/autoQuality.ts) for the selected 60 or 30 FPS target. It currently uses mean busy FPS with a 40 FPS step-down threshold. Include missed frames and tail latency so sustained pacing problems can trigger a reduction before average FPS reaches 40. Keep hysteresis and cooldowns, and test thermal throttling, recovery and the cost of quality changes. Keep manual presets and settings effective when Auto is off.
- Apply cosmetic reductions first. Preserve fog boundaries, visible actor silhouettes, attack and trap cues, input timing and reduced-motion preferences. Check that the [frame pacer](../src/render/framePacer.ts) wakes the renderer promptly on input, camera movement and engine events.

### 4. Remove save and inventory work from the interaction path

- Measure `exportSaveState()`, renderer terrain capture, floor fingerprinting, IndexedDB preparation and the write transaction in [the save path](../src/ui/App.tsx) and [floor store](../src/save/floorStore.ts). Keep immutable off-floor snapshots and reuse unchanged records. Where traces justify it, track dirty floor and presentation data and coalesce pending saves. Preserve atomic rollback, ordering within a slot, older save formats and checkpoint behavior on hide or exit.
- In [the item icon](../src/ui/ItemIcon.tsx), use existing glyphs for immediate first paint when a thumbnail is absent. If the cold-open trace confirms a stall, prebuild common thumbnails or generate misses through a bounded queue outside React render. Cache by displayed appearance, preserve unidentified item disguises and bound both the queue and cache. Use a full late-game backpack, shop and large loot pile to test scrolling, selection and drag.
- Profile cold launch and resume separately. Use the existing [production bundle split](../vite.config.ts), then measure download, parse, save load, WebGL setup and first draw before moving any more code across chunks. Schedule optional UI and cosmetic assets after the first interaction.

### 5. Check co-op and sustained play

- Split co-op latency into local feedback, command round trip, server processing, client state application and subsequent rendering. Use [the network soak](network-soak.md) for sustained server load and add real browser clients for movement, fights, transitions and reconnects. Start with four rooms of four players and a controlled 50 ms RTT browser scenario. Under that workload, target p95 server command time ≤25 ms and p95 accepted command to visible authoritative response ≤150 ms, including network time.
- If packet or apply costs dominate, profile server visibility filtering, repeated fields and client reconciliation before changing the payload. Any incremental update scheme needs ordered application and a full resync path. Keep the server authoritative and run the visibility audit against initial state, updates and reconnects.
- Repeat stairs, preset switches, fights and inventory opens through a 30-minute session, then revisit the same floor, view and preset to compare heap and WebGL resource counts. Check that temporary resources are reclaimed after settling and test tab resume and WebGL context recovery.

## How to verify the work

- Use the production build on an integrated-GPU laptop, a mainstream desktop, a midrange Android phone and a recent iPhone. Include a physical lower-end device for the fallback. Cover Chromium, Safari and a Firefox desktop smoke run. Log the browser, GPU, display refresh, viewport and drawing-buffer resolution, DPR, preset, build revision and power conditions.
- Start with fixed seeds, camera and actions. Cover exploration that reveals tiles, a late-region scene with water or lava, a crowded guardian fight, first and repeat stairs, a floor-25 checkpoint, a full inventory and four-player co-op. Repeat each two-minute active scenario three times per target device and report per-run results. Perform cold and warm transition runs separately and gather at least 20 timings for each reported p95 interaction. Repeat the worst case on a warmed phone.
- Keep deterministic replay, legacy save and rollback, visibility, graphics quality and context restoration checks alongside performance gates. Use the existing [visual and simulation workflows](simulation-qa.md) when changes affect presentation or turn handling.
- Keep the headless checks in CI for simulation regressions, resource leaks and browser behavior. Use physical-device traces for the release frame-pacing verdict. Record before/after results with the same fixture and settings, and use the highest preset that passes the full device scenario set.

Run the existing diagnostics from the repository root with the project dependencies and Playwright/Chromium available. Build the client first when you need the browser scripts to profile current source.

```sh
npm --prefix shattered-dungeon run build:bundle
npm --prefix shattered-dungeon run perf
npm --prefix shattered-dungeon run memory
PROFILE_QUALITY=medium node tests/shattered_profile.js
SOAK_CYCLES=20 node tests/shattered_render_soak.js
(cd shattered-dungeon && node --import tsx scripts/network-soak.ts --seconds 1860 --sample-ms 30000)
```
