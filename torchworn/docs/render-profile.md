# Renderer baseline

Run `node tests/torchworn_profile.js` from the repository root after building the client. It opens a solo run on seed `PROFILE-1`, jumps to floors 1, 6, 11, 16 and 21, and centers the unchanged default camera on each entrance. It warms up for 1.2 seconds per floor, then keeps the renderer active and samples browser frames for three seconds. The result includes the game's draw calls, triangles, geometry and texture counts, JavaScript heap when available, frame p95 and the count over 50 ms.

The 2026-12-11 capture is in `render-profile-2026-12-11.json`. It used headless Chromium and SwiftShader at 1280×800 with High graphics while other tests and the network soak were active. Draw calls ranged from 76 to 108 and triangles from about 215,000 to 280,000. The software renderer managed only 1–2 fps, so these very small frame samples cannot establish player-device performance or the two-minute slow-frame target. Three.js exposes a texture **count** here, not GPU texture memory in bytes. Each camera is at the same orientation and centered on its floor's entrance, but the generated scenes differ.

Repeat on representative hardware with an otherwise idle machine, record texture memory with a suitable GPU profiler, and measure two minutes each of actual exploration and combat at Low and High. This capture is a diagnostic starting point, not a performance acceptance result.

## Quality changes and live diagnostics

The post-processing composer now follows the renderer's pixel ratio when a quality preset changes. Previously it retained the ratio from its construction, so changing presets could leave bloom and antialiasing targets at the wrong resolution. The in-game performance panel distinguishes browser animation callbacks from rendered frames, shows the 95th percentile interval between rendered frames, and reports the actual drawing-buffer dimensions. CPU time measures wall-clock JavaScript update and render submission, including any driver stalls; it is not GPU execution time. Idle rendering intentionally runs below browser refresh rate. Long pauses and hidden tabs are excluded from the next sampling window. Draw calls include post-processing passes when those are enabled.

This change has not been benchmarked on physical mobile or desktop GPUs. The existing software-renderer baseline cannot support an FPS comparison or establish the requested 30/60 FPS targets. Memory estimates and comprehensive preset-level visual comparisons remain future work. The renderer now offers Low, Medium, High and Ultra presets, but does not yet implement all of the requested independent controls.


## Water and preset fixture (2026-12-18)

`tests/torchworn_graphics_browser.js` mounts the actual game on seed `PROFILE-1`, uses the default entrance camera at 1280×800, disables motion, and changes 20 visible floor tiles into water. It checks that an unexplored water tile remains hidden and that each preset applies its budgets. Set `GRAPHICS_SHOT` to capture a screenshot; set `GRAPHICS_CLIENT_JS` to a previous built client to capture the same fixture before a change. The baseline and current images are in `docs/graphics-comparison/`. Timing-dependent lighting and particles can differ slightly even with the same seed and camera.

Water retains visibility-aware instancing and the existing tile lightmap. Its color and normal fields use world-space coordinates, so waves do not restart on each tile; a low-contrast color and separately scrolling linear normal texture replace repeated bright markings. Explicitly supplied water depth changes the color smoothly via the lightmap's previously unused alpha channel, and a restrained Fresnel term approximates cool ambient reflection. Depth is retained only after the tile is visible and does not update while hidden. For water without explicit depth, the renderer estimates a visual depth from previously observed water neighbors; the estimate is not gameplay depth and ignores hidden changes. Unseen or forgotten neighbors are treated conservatively until observed. This remains a single material and draw batch; it does not provide real-time scene reflections. An additional normal texture is used per region and disposed when that region is unloaded.

A shoreline bank is recorded only after both adjoining tiles have been visible together. Its last observed state is retained while either tile is hidden, and it is discarded if exploration is revoked. The renderer compacts the observed bank instances rather than drawing hidden candidates. Ripple footprints are checked against visible tiles both while animating and immediately on visibility updates. These measures address the tested water effects; they do not constitute a complete multiplayer visibility audit.

Ultra raises the shadow map from 1024 to 2048, the pooled torch budget from six to eight, and the particle pool from 1000 to 1400; High and Ultra use the existing bloom path. Mobile defaults to Medium for new preferences, and saved preferences are preserved. Software renderers and mobile devices retain the existing pixel-ratio cap. The browser fixture runs on SwiftShader, where shadows and post-processing are suppressed by the renderer; it verifies settings and shader compilation, not Ultra visual quality or GPU cost. GPU memory bytes are not available from these diagnostics.

In this single SwiftShader fixture, the sampled before and after frames each reported 92 draw calls and 213,009 triangles; texture count rose from 22 to 23. The sample ran at about 2 FPS and cannot establish a performance gain or loss on actual hardware. The JSON snapshots include short, timing-sensitive CPU samples and are not a benchmark. The idle animation target is now 30 FPS; actual frame rate depends on device capability.


## Visibility and GPU timing

Baked torch illumination considers only torch tiles currently visible to the local player; hiding a source also clears its pooled point light immediately. The bake cache includes exact opaque cells and source visibility. A nearest-sampled, per-tile bit mask now gates direct contributions from the hero lamp, its bounce light and the wall torch pool in the game's standard and physical materials. It uses the same shadowcasting rules as vision with last-observed blocker states; unknown tiles block visual light regardless of their hidden type. Previously explored doors that change while hidden retain their last-seen lighting until observed again. The mask is rebuilt when blockers, the hero tile, or active source assignments change, and adds one RGBA texture per active floor. Shared model materials keep their existing shader effects, and the mask is disabled in the separate inventory thumbnail renderer.

The browser fixture renders the same actor and instanced floor with a closed and open door, testing the hero lamp, bounce light and final Ultra torch slot. In the isolated SwiftShader scene, the red channel was 0 behind the closed door and 146/80/128 with the door open for those respective lights. It also checks light order and WebGL context recovery. The capture pair `lighting-before.png` / `lighting-after.png` shows the normal entrance fixture; it is not a comprehensive scene audit. The mask is a tile-resolution approximation: it does not cast detailed shadows from small props, and emissive effects, halos, ambient light and post-processing are not masked by it. The same sampled fixture reported 92 draw calls and 213,009 triangles both before and after the mask; texture count increased from 23 to 24. These single SwiftShader samples cannot establish a GPU cost. Hardware GPU cost, other camera angles and multiplayer visibility still need separate testing.

Where `EXT_disjoint_timer_query_webgl2` is available, the panel shows a rolling mean of asynchronous GPU draw timings. Queries wrap the render and post-processing passes, are sampled at most four times per second, and never wait for a result. Disjoint samples are discarded and quality changes reset the sample window. The number is GPU execution time for the timed commands, not total display latency or CPU time. Unsupported browsers show “unavailable”; software-renderer timing describes software rendering and is not representative of a physical GPU. A SwiftShader smoke run returned timing data and verified that unseen torch lights and their baked contribution were cleared, but it is not a hardware benchmark.


## Advanced settings and gameplay graphics lab

The settings dialog exposes optional resolution scale, pixel-ratio cap, shadow resolution, floor surface detail, particle density, wall-light budget, bloom, post-processing MSAA, and ambient mist/particles. Each override follows the selected preset until changed; selecting any preset clears overrides. Mobile and software-renderer limits still apply. Post-processing MSAA affects the composer only: direct-render antialiasing is fixed when the WebGL context is created. Turning off atmosphere leaves gameplay indicators and the hero light in place. A renderer recovery or automatic quality reduction clears overrides so the lower preset actually reduces the workload.

For a local developer session, run `npm run dev -- --host 127.0.0.1` and open `/dev/graphics-lab.html`. The lab embeds the actual standalone gameplay renderer on its isolated `TESTMAP` save slot. The in-game test panel can spawn enemies and items; the lab controls region, quality, resolution, shadow and particle budgets, torch lights, bloom, mist, exposure, fill, reduced motion, viewport size and seeded effect bursts. It reports the same live renderer metrics, captures downloadable before/after images, and inspects the live scene's materials and source texture channels. Enable continuous rendering for profiling; idle frame rate is otherwise deliberately capped. The model gallery links to the lab when served by Vite. On a LAN debug host, append `?debug=1`.

Run `node tests/torchworn_graphics_lab.js` from the repository root with Vite on port 5175 (or set `LAB_URL`); it checks live controls, material and normal-map inspection, particle emission, two captures, region switching and a 390×844 iframe viewport in headless Chromium. This viewport check is not a physical-phone test. The lab does not yet provide GPU shader-output previews, animation timelines, controlled multiplayer scenes, automated long-duration benchmarks or all requested effects and rendering settings. Captures should use the same viewport, camera, region and actor placements when comparing changes.

The full Vitest run on 2026-12-18 finished with 751 of 753 tests passing (105 of 107 files). The two failures were the `DEEP-warrior` floor-depth assertion in `balance_deep.test.ts` and the `RRC-2` extraction assertion in `phase7_pvp_weak_points.test.ts`. Both were rerun against a clean archive of the committed pre-render-work tree and failed with the same results. They are recorded here for transparency; no gameplay balance or bot logic was changed in the graphics work.

## Wall-contact ambient shading

Known walls and closed doors now produce a soft, tile-edge ambient occlusion on adjacent stone and water. It attenuates indirect diffuse light while leaving direct torchlight intact. A nearest-filtered RGBA texture stores four edge flags per tile; it is updated only when last-observed edges change. Undiscovered neighbors and changes to out-of-view doors cannot affect it. This is a low-cost baked approximation, not screen-space AO: it does not resolve arbitrary small props, height changes or all architectural recesses. Existing model contact shadows continue to ground actors and several props.

The advanced settings and gameplay graphics lab expose **Wall contact shading**. When disabled, the shader skips the AO sample and the edge map is refreshed on re-enable. `GRAPHICS_STONE_SCENE=1 GRAPHICS_AO_PAIR_DIR=torchworn/docs/graphics-comparison node tests/torchworn_graphics_browser.js` captures on/off images from the same scene and checks that the render changes. The images `ao-off.png` and `ao-on.png` were captured from identical seed, viewport, camera and lighting in a single session. A SwiftShader sample showed 89 draw calls and 219,439 triangles both before and after, with one extra texture; it cannot establish hardware GPU cost or the requested frame-rate targets.


The `water-depth-before` and `water-depth-after` captures use the same fixed seed, entrance camera, viewport and a fixture with explicit deep tiles near the hero. In the sampled SwiftShader frames, both reported 92 draw calls and 25 textures; triangles changed from 213,009 to 212,965 because only observed shoreline instances are drawn. The sample is not a hardware performance benchmark, and the captures may differ slightly in timing-dependent cosmetic effects.


## Floor relief and inferred water depth

Each of the eight floor color variants now has a normal map and a roughness map derived from that same variant. This aligns joints, cracks and damp patches with their lighting response; the maps are linear data textures. The original color-map pipeline and floor instancing remain in place. Low defaults to a shared normal and roughness pair; Medium, High and Ultra use variant-specific maps, and the floor surface detail control can override that choice. Switching to shared detail disposes the seven extra map pairs from the GPU; switching back uploads them again. The canvas sources remain allocated until the region is disposed. A browser check compared the derived normal direction with its source texture for all eight variants and verified that all 16 maps are disposed when the region changes.

In the fixed implicit-water fixture, the sampled draw calls and triangles remained 92 and 212,965, while Three.js reported 25 textures before and 39 after. In the same browser session, switching from detailed to shared and back changed the reported texture count from 39 to 25 to 39. The 14 additional 64×64 RGBA maps represent roughly 299 KiB including a full mip chain under an uncompressed RGBA8 assumption; actual driver allocation varies. The screenshots and short SwiftShader samples in `graphics-comparison/water-implicit-*` and `floor-material-*` are visual diagnostics, not evidence of hardware frame rate or memory residency. The floor screenshots use the same seed, camera and viewport, but cosmetic animation timing can differ.

When a tile has no explicit water depth, a renderer-only estimate uses the remembered water/non-water state of its four neighbors. Only currently visible cells update that memory; changing a hidden cell cannot change the estimate until it is observed. The estimate and material tint do not change simulation or procedural generation. Last-observed terrain, water depth and known shoreline edges are kept across solo floor rebuilds and checkpoints. A fixed-scene browser check confirmed a hidden neighbor change left the visible depth unchanged and that observing the change updated it.

The lighting and wall-shading blocker cache is presentation-only and updates a cell's blocker state only while that cell is visible. A change to the mirrored hero clears blocker, water-depth and shoreline memories before rebuilding the view, preventing one spectator view from carrying observations into another. In solo play, a validated terrain snapshot restores known blockers after a floor rebuild; unknown blockers remain conservative. Unit and browser fixtures check hidden door changes and viewer switches; they are not a complete multiplayer security audit.

Wall torch flames now use shared tapered, low-poly profiles for their outer flame and bright core. A single deterministic heat signal drives both flame scale and the pooled point-light intensity, while independent gentle sway keeps individual torches from moving together. Reduced-motion mode holds the flame still and suppresses the drifting torch embers. The change keeps the existing three flame meshes per torch and the existing light and particle budgets; it does not add a smoke simulation. The `torch-before.png` and `torch-after.png` captures use the same `PROFILE-1` stone fixture, 1280×800 viewport, entrance camera, High preset and reduced motion on SwiftShader. The flames are small at the gameplay camera, so these captures are a regression reference rather than evidence of a detailed artistic evaluation. Real-device performance and close-up motion still need review.

Visibility updates now immediately remove hidden pooled particles, projectile paths, transient meshes, splats, floating text and glow pulses, and rebuild the halo buffer before an out-of-band screenshot. A local-viewer switch also clears effects and delayed presentation callbacks inherited from the prior view. The browser fixture tests these transitions without waiting for an animation frame. Particle visibility is checked at its world-space center; projected sprite footprints, other rendering layers and multiplayer end-to-end privacy still require a broader audit.

Dynamic props are now retained at their last observed state while their tile is hidden; a hidden newly created prop is not shown, and a hidden removal does not erase the remembered prop. Door swings stop when they leave view, and a change of local viewer discards the previous viewer's prop memory. The WebGL browser fixture exercises a door and chest changing or disappearing while hidden and confirms they update on observation. This memory currently lives only in the renderer: on a fresh load, explored but currently unseen dynamic props are omitted until seen again. The test is not a complete multiplayer or all-props privacy audit.

Floor tint and the wall-neighbor visibility check use last-observed terrain types; water, lava, and wall instances with no observation for the current viewer remain hidden. The wall-cutaway animation follows the same visibility guard. A browser fixture changes a previously visible grass tile into embers while hidden and confirms its instance color stays unchanged until observed. Solo checkpoints include renderer-only last-observed terrain for visited floors, stored atomically with the matching game state and backup. Restore validates the run, viewer, floor identity and explored flags; older checkpoints lack this data and their unseen surfaces remain unknown until observed. Co-op projections do not import or export this memory. Last-observed water depth and shoreline edges are also persisted for solo saves; dynamic prop memories are not. Static architectural detail still warrants a broader hidden-neighbor audit.

`tests/torchworn_terrain_save_browser.js` exercises the real solo save, backup and reload path: tiles changed while hidden return with their last observed appearance, water depth and shoreline while the simulation retains their live types. The checkpoint metadata is removed before restoring the simulation. This is a software-rendered browser test, not a full multiplayer or long-session audit.

Surface meshes include both the remembered and live terrain categories when they differ. A newly observed category triggers a same-floor rebuild that preserves the current viewer's known terrain and props. This makes a pool that changed while hidden remain water until the change is seen; after observation the floor replaces it. The rebuild is an infrequent whole-floor operation rather than incremental chunk replacement, and its cost has not been profiled on physical devices.

The graphics lab material inspector enumerates the live gameplay scene's material objects, reports their color, emissive, roughness, metalness and opacity, and previews their source albedo, normal, roughness, metalness, ambient-occlusion, emissive and alpha textures when present. It identifies texture color space and UV channel and refreshes when the lab changes regions. Previews show source pixels, not the final shader or lighting result; unusual compressed or GPU-only sources may be unavailable. The inspector is read-only and the browser fixture checks that it leaves material properties and maps unchanged.

## Selective metal reflections and memory estimate

Forged metal now receives a dim image-based environment: warm amber from above (torch height), cold grey-blue at eye level and near-black below (`src/render/environmentReflections.ts`). Only standard materials with metalness ≥ 0.5 get it, applied lazily from the same per-draw hook as the point-light mask, so stone, wood, cloth and leather keep exactly their previous lighting. The cube is six 16×16 canvases rather than a PMREM render target, so the inventory thumbnail renderer and model gallery, which share model materials, can upload and pre-filter it in their own WebGL contexts. It is uniform and carries no scene information, so it cannot reveal hidden terrain or actors.

The new **Water and metal reflections** setting (off on Low, on from Medium) controls both this environment and the water's Fresnel sheen through a shared uniform. The browser fixture checks that drawn metals pick up the map on High, that no non-metal does, and that Low removes it. Frustum-culled metals receive it when first drawn. `reflections-before.png` / `reflections-after.png` use the same `PROFILE-1` entrance fixture; at the gameplay camera only 283 pixels change, mostly the floor key's sheen, which is the intended restraint.

The performance panel and graphics lab now show an estimated texture, geometry and render-target footprint (`src/render/resourceMemory.ts`). It counts unique scene textures (texels × bytes, plus mips and cube faces), unique geometry and instance buffers, the drawing buffer, shadow map and post-processing targets, recomputed at most every two seconds. WebGL exposes no allocation sizes, so drivers will differ; use it to compare presets on one device. On the SwiftShader fixture at Ultra it reported about 2.3 MiB of textures, 2.8 MiB of geometry and 7.7 MiB of targets.

## Volcanic floors: Ashen Sanctum lighting, lava and fissures (2026-12-19)

The Sanctum (floors 21–25) read as one dark red: a pink ambient sky, red torches (`0xff6b4a`), mauve stone, a +12% saturation CSS grade, and one red additive halo per lava tile that piled up over every pool. Lava was a 32 px scrolling texture with a flat red emissive. The "cracks" were a 32 px random-walk mask on three of the eight floor variants, so glowing scratches repeated across about a third of all slabs.

The fix is in the light and the materials, not a filter:

- **Palette** (`REGION_META.halls`): basalt and ash stone, amber torches (`0xffa04a`), a cool slate sky fill with a warm floor bounce, and a cool rim light. The CSS grade is now plain `contrast(1.05)`. Wall relief and floor variants gained ash in the joints, soot scorch, a dull rust heat bloom and basalt vesicles (`textures.ts`).
- **Lava** (`render/volcanic.ts`, `createLavaMaterial`): one lit material, shaded in world space. Domain-warped noise drives slow currents. A Voronoi field makes cooling crust plates whose seams glow, and a broad temperature field opens hot channels. A known-lava mask (one texel per tile, bilinear) finds the banks, so the crust thickens there and an irregular basalt lip creeps 0.05–0.3 of a tile over the melt. The ramp runs crust, then deep red-brown, orange, amber, and yellow-white only at the peaks. Crust and lip are real stone and take torchlight and shadow; only the melt is emissive. The mask holds only lava the viewer has seen.
- **Lava light**: a baked per-tile warmth (`bakeLavaLight`, about 2.5 tiles, saturating sum) goes into the existing tile lightmap and wall tints, weakened where a torch already lights the stone. No extra point lights, so no recompiles and no light-mask changes. The halos are now amber, weaker, and on every other tile.
- **Fissures** (`placeFissures` / `buildFissures`): branching fractures with a scorched halo, near-black lips and a recessed molten core. They are dense along lava banks (26% of tiles next to lava, thinning to 2% four tiles out, 0.8% elsewhere), radiate away from the pool, are never placed side by side, and their heat falls off with distance. All sit in one instanced draw over a 2×2 atlas. Remembered fissures keep a dull ember, and they show only on ground this viewer has seen. Their *placement* uses the real terrain (it is built once per floor), so a seen crack can point toward lava up to 4 tiles away that has not been seen yet: an accepted, minor hint.
- **Atmosphere**: sparse amber sparks and the odd smoke wisp rise from visible lava near the hero (none on Low, with atmosphere off, or with reduced motion). Thin smoke-grey mist patches sit over a third of the lava tiles. Falling ash is greyer and fainter.
- **Readability at low torch**: basalt is darker than other regions' stone, so remembered Sanctum tiles are lifted ×1.6 and the cool hemisphere fill is 1.1 (others 0.92). Lit stone is unchanged; explored rooms stay legible with a guttering torch, and walls stay darker than walkable floor.
- **Tone mapping**: AgX was compared with ACES on the same frame. AgX lifted the blacks and turned the lava a washed-out pastel pink, losing both the hazard read and the dark identity, so ACES at 1.18 stays.
- **Quality**: lava detail is Low 0 (2 noise octaves), Medium 1 (4 octaves), High/Ultra 2 (adds bubbles and heat shimmer). Embers follow the particle and atmosphere settings. Cost on the fixture: +2 draw calls, +1 program, +2 textures, about +0.7 MB texture memory.

Captures: `graphics-comparison/volcanic-2026-12-19/`, made with the same floor-25 spot (seed `VOLCANIC-1`), the same camera, reduced motion and SwiftShader. They cover the High and Low presets, desktop 1280×800 and phone 390×844, at torch Bright, Low, Doused and Guttered (left to right in each strip), plus a lava close-up. Tests: `tests/volcanic_floors.test.ts`. Real-device FPS for the magma shader is still to be checked with the in-game benchmark.

## Ground detail parity: every region as detailed as the Sanctum (2026-12-20)

Floors 1–20 now get the same finish as floor 21:

- `src/render/groundDetail.ts`: one instanced decal mesh per floor, a 2×2 hand-drawn atlas per region (albedo + alpha,
  plus an emissive layer for the marks that glow). It is drawn and hidden by the same code as the volcanic fissures:
  only on explored ground, dimmed when remembered, with glow in instance green. Placement is hashed from the tile and
  gathers along the wall foot and around feature tiles, pointing away from them. It is never two side by side, and about
  as dense as the fissures (tests/ground_detail.test.ts).
  - Cisterns: algae with bioluminescent flecks, seeps with a mineral rim, mossy cracks, drain grates.
  - Gaol: rust blooms, chain scrapes, impact cracks, old stains.
  - Warren: glowing crystal veins (dense beside Crystal tiles), shard glints, mineral cracks, gravel.
  - Underhold: worn gold rune circles in most room centres, kintsugi cracks, inlay, soot.
- Feature light (`FEATURE_GLOW`): Crystal tiles pool blue light and water a faint teal on the stone around them, through
  the same bake and tint path as lava light. Only tiles the viewer has seen count.
- Floor texture (`textures.ts`): the per-slab pass the basalt has (joint fill, stained slabs, grain) now exists for every
  region: silt and damp, rust and wear paths, ochre blooms and crystal glints, gold dust joints and marble veins.

## Overhaul status by section

This maps the 2026-12-18 graphics overhaul brief to what is in the code. "Done" means implemented and covered by unit or SwiftShader browser tests; none of it has been measured on physical GPUs.

| § | Area | Status |
|---|------|--------|
| 1 | PBR materials | Done: linear pipeline with OutputPass, sRGB/linear texture colour spaces, per-variant floor normal + roughness maps, selective metal environment. Model texture maps beyond the floor are future work. |
| 2 | Lighting | Done: amber torch pool with shared heat signal, cool fill, hero lamp + bounce, per-tile light mask stops leaks through walls and closed doors. |
| 3 | Shadows / AO | Done: PCF soft shadows tuned per preset, prop and actor contact shadows, baked wall-contact AO. The brief asked to *evaluate* SSAO/GTAO against performance; at a fixed top-down camera, baked tile-edge AO covers the recesses that matter at no per-frame cost, so screen-space AO was not adopted. |
| 4 | Models | Done in earlier rounds (model round 2, `model-improvements-plan.md`). |
| 5 | Environmental materials | Done: tile-blended lightmap, eight floor variants with matched relief, region detail props (moss, damp patches, puddles, rubble, roots, webs) in `environmentDetails.ts`, combat floor marks and splats, room themes. No texture atlas or wet-surface shader beyond water. |
| 6 | Water | Done: continuous world-space waves, Fresnel, depth tint (explicit + inferred), observed shorelines, ripples and splashes. 2026-12-19 realism pass (`waterMaterial.ts`): a parallax pool bed of the region's floor stone bent by the ripples, Beer-Lambert absorption into the region's water colour, tileable caustics on the bed, a second finer ripple layer, a smoother surface with damped torch glints, lapping foam patches on the shore strip and a wet-stone band on the dry side. Still one material and draw batch, no transparency; Low drops caustics and the second layer. No real-time reflections, by design. |
| 7 | Fire / atmosphere | Done: tapered flame profiles, embers, mist and motes, reduced-motion handling. 2026-12-19: procedural magma, lava sparks and smoke wisps, bank fissures and a basalt/amber Sanctum (see *Volcanic floors*). No smoke simulation or light shafts. |
| 8 | Post-processing | Done: ACES tone mapping, exposure, restrained bloom, MSAA composer, CSS region colour grade and edge vignette. SSR and light scattering were optional in the brief. Water already has Fresnel sheen, and SSR at this camera would mostly reflect off-screen space, so neither was adopted. |
| 9 | Effects | Done: every event-driven burst goes through the recipe registry, including bleeding, deaths, metal and spectral hits, traps, chests, pickups, sconces and doors (17 recipes added). The scene's old spray and wisp helpers are gone. Continuous emitters (torch embers, drips, projectile trails) stay in the scene, by design. |
| 10 | Animation | Done in phase 3 (`combatAnim.ts`): anticipation, recovery, locomotion, deaths, damage reactions. |
| 11 | Fog of war / privacy | Done: renderer-side gating for lighting, AO, water, particles, props and terrain memory. A server audit (`tests/privacy_audit.test.ts`) plays bot matches in all competitive modes and scans every delivered event and filtered state generically. It found one leak, now fixed: `lastTargetEnemyId` named rivals who had slipped out of sight. |
| 12 | Quality presets | Done: Low–Ultra with overrides for resolution, pixel ratio, shadows, texture detail, AO, reflections, model detail, particles, torch budget, bloom, MSAA, atmosphere; automatic step-down. Model LOD drops sub-pixel parts by projected size. |
| 13 | Performance | Instancing, pooling, visibility-aware culling, projected-size LOD and disposal are in place. A prolonged-session soak found and fixed a per-floor GPU texture leak (5 textures a cycle). SwiftShader samples show unchanged draw calls. |
| 14 | Graphics lab | Done: `/dev/graphics-lab.html` on the gameplay renderer with presets, toggles, captures, material/texture inspector, effect bursts. No shader-output previews or animation timeline. |
| 15 | Diagnostics | Done: rendered vs browser FPS, avg/p95, CPU and GPU (timer query) time, draws, triangles, lights, shadow lights, particles, geometry/texture counts, resolution, estimated memory, server line. |
| 16 | Verification | Fixed-seed before/after captures in `graphics-comparison/`; unit, browser, audit and soak tests; in-game benchmark with 60/30 FPS verdicts. **Pending (user testing):** benchmark reports from a physical desktop and phone; this host has no GPU. |


## Effects registry, model LOD, privacy audit and soak (2026-12-19)

**Effects.** The renderer's last ad-hoc bursts now use named recipes in `effects.ts`, with parameters matching the old calls: `bleed`, `impactSparks`, `impactWisps`, `heroDeath`, `deathFall`, `deathCrumble`, `deathCollapse`, `deathDissolve`, `statusWisps`, `sconceSparks`, `doorDust`, `chestGlint`, `pickupGlint`, `trapSparks`, `trapChill`, `trapFumes` and `trapFlames`. Per-event colour still comes from the caller. They appear in the model gallery's effects lab automatically. `tests/effects_events.test.ts` checks every recipe emits a bounded burst and that the scene no longer calls the removed helpers.

**Model LOD.** `src/render/modelLod.ts` measures each actor's projected scale (orthographic zoom or perspective distance) four times a second. Opaque, non-emissive parts under 0.07 world units move to a layer the cameras skip once their projected diameter drops below Low 3 px, Medium 1.5 px or High 1 px; Ultra and **Model detail: Full** keep everything. `visible` is never changed, so game code that hides parts is unaffected, and glowing eyes, runes, rings and indicators are always kept. In the browser fixture with the camera zoomed out on Low, 6 of 99 actor parts were skipped, and Ultra restored all of them. The performance panel shows the culled count.

**Privacy audit.** `tests/privacy_audit.test.ts` plays 250 bot ticks each of Crucible FFA and teams, Relic Rush, Hollow Hunt, Race and Last Flame, and checks each player's delivered events and filtered state every tick. Coordinates in any field (`x/y`, `fooX/fooY`, nested points) must lie in the team's vision unless the event concerns the team's own hero. No hidden rival id may appear anywhere, and enemies must be on visible tiles. It found `lastTargetEnemyId` naming an unseen rival, both on rival copies (who they were hunting) and on one's own hero after the target slipped away. `filterStateFor` now clears it. The audit covers what the server sends; the renderer's own pixel-level fog clipping (large sprites near the fog edge) remains an approximation.

**Prolonged-session soak.** `tests/torchworn_render_soak.js` repeatedly visits floors in every region, fires 300-particle bursts and cycles Low→Ultra presets, collecting garbage between cycles. The first run showed the GPU texture count climbing by 5 per cycle while the scene's referenced textures stayed flat: `Material.dispose()` never frees its maps, so per-object textures were orphaned on every floor rebuild (the fire-bed radial alpha, wall-seep alpha maps, ally name tags). These are now tagged and freed with their material (`disposeMaterial` in `scene.ts`, `tests/texture_disposal.test.ts`). After the fix, geometry, texture and program counts and the memory estimate were identical from the second to the last cycle. `render-soak-2026-12-19.json` holds the 20-cycle run: 140 floor visits in 6.7 minutes. Geometry (74), textures (42), shader programs (58) and the 9.8 MiB estimate ended where they started, and the collected JS heap levelled off at 22.7 MB. It measures leaks, not frame rate.

## On-device benchmark (for the §16 real-hardware run)

The performance panel (Settings → show performance) has **Run benchmark (~1 min)**. For Low and then High, it warms up for 1.5 s, then renders continuously for 25 s while the camera orbits the hero and particle bursts every half second stand in for combat. It reports rendered FPS, average/p95/p99 frame time, counts over 33 and 50 ms, CPU and GPU time, draws, triangles, estimated memory and peak particles. Each preset gets a verdict against the brief: **60 FPS** (average ≤ 17.5 ms and p95 ≤ 20 ms), **30 FPS fallback** (average ≤ 34 ms and p95 ≤ 40 ms) or below. The report includes the unmasked GPU name, user agent, viewport and DPR, and has a Copy button. Quality, overrides and camera are restored afterwards, and automatic quality step-down is held off while it runs. Keep the tab in front, since background tabs are throttled.

On this host (headless SwiftShader, no GPU) the button works end to end and reports about 4 FPS with ~190 ms GPU and ~5 ms CPU per frame, correctly identifying the software rasteriser as the bottleneck. These are not device results. Run it on a capable desktop and a mid-range phone and record the reports here.

## Floor-change stall and per-frame waste (2026-12-26)

Measured on a real GPU (Intel HD 620, Chrome 159, ANGLE on GL, 1280x800, Medium, seed `PROFILE-1`), old and new builds taking turns on a machine that was also in use. Treat the times as rough and the counts as exact.

| | Before | After |
|---|---|---|
| First floor change of a session (1 to 2) | 5.1 to 5.8 s | 1.1 to 2.3 s |
| The same at High | 6.6 to 7.5 s | 1.8 to 1.9 s |
| Shader programs compiled by it | 29 | 6 |
| Shader program lookups per frame, floor 6 after a walk | 26 | 2 |
| CPU per frame, floor 6 | 9.1 to 9.2 ms | 7.7 to 8.1 ms |
| Visibility pass, floor 16, repeated | 3.0 ms | 2.0 ms |
| Scenery meshes uploaded again by a step that reveals nothing | about 40 | 0 |

- **The stall.** `floor_changed` empties `fxGroup`, which also held the lights of `TemporaryLightPool`. `NUM_POINT_LIGHTS` fell and every lit material was compiled again. The pool now puts its lights back in `clear()`. Anything that adds or removes a light has this cost.
- **Lookups.** three.js draws a transparent `DoubleSide` material in two passes and works out its program for both, every frame. `singlePass.ts` marks the ones where order can't show. It must run before the first draw, or a third shader variant is compiled. Instanced shadow casters have depth materials of their own (`instancedShadows.ts`) for the same reason.
- **Tried and dropped.** Compiling a new floor's shaders together with `renderer.compile` made no measurable difference, and `willReadFrequently` on the texture canvases didn't help.
- **Left.** Entering a region still takes about 0.7 to 1.6 s: floor generation, region textures, monster models, and the few shaders only that region uses. A step takes about 14 ms, not clearly better than before.

## By situation, 1.6.0 against 1.6.1 (2026-12-27)

Same laptop (Intel HD 620, 1280x800, Medium), builds taking turns, with `tests/torchworn_situations.js`. The chip's clock swings about twofold, so trust the counts over the times. Measured before the deaths were rebuilt, which only touch a foe while it falls.

| | 1.6.0 | 1.6.1 | Target |
|---|---|---|---|
| Stairs 1 to 2 | 585 ms | 185 ms | 250 |
| Stairs within a region | 282 to 802 ms | 125 to 281 ms | 250 |
| Side path, floor 1031 | 700 ms | 322 ms | 250 |
| Into a new region (floor 11) | 423 ms | 309 ms | 500 |
| Fight with nine foes | 21.4 fps, 245 draws | 24.6 to 26.1 fps, 207 to 209 draws | 30 fps |
| The same, 95% of frames within | 100 ms | 67 to 83 ms | 33 |
| Walk | 25.1 fps, 353 draws | 26.5 fps, 237 draws | 30 fps |
| Autosave with 25 floors: the copy | 7.6 ms | 2.4 to 3.3 ms | 4 |

- **Low gains nothing in a fight:** 31 to 32 fps against 34, and 95% of frames within 67 ms in both.
- **Turns.** A turn taken on the spot shows first and redoes the tiles one frame later: 18 to 22 ms for the key press, from about 33.
- **Left.** The worst autosave still holds the page for 80 to 170 ms (184 before). Five ground shaders are built late at Low.

## Long pauses, 1.8.2 against 1.9.0 (2026-12-28)

**In software drawing only** (SwiftShader, 1280x800, a virtual machine without a graphics chip), builds taking turns, with `tests/torchworn_situations.js`. Frame
rates here say nothing about a real device. Counts do, and so does the time the page is held by the processor.

| | 1.8.2 | 1.9.0 |
|---|---|---|
| Autosave after 25 new floors: longest hold of the page | 64.1 and 63.6 ms | 31.0 and 31.5 ms |
| The same: longest single copy | 13.9 and 11.9 ms | 1.5 and 1.2 ms |
| Automatic graphics, Medium to Low: shaders built late | 14 | 0 |
| The same: longest hold | 1,065 and 892 ms | 472 and 454 ms |
| Fight on Low, 44 turns: times the swing's shader was built again | 12 | 0 |
| The same: time to submit a frame, 95% within | 477 and 466 ms | 217 and 334 ms |
| Shaders built late after the warm-up, Low and Medium | 10 and 13 | 2 (prepared, not drawn) and 0 |

- **Why a fight was uneven on Low.** three.js destroys a shader with the last material that uses it. The arc of a swing was the only thing drawn with its shader, so each
  blow built it, used it once and threw it away. `shaderWarmup.ts` now keeps one of its kind, and of the cloth and ground shaders, for the life of the view.
- **A change of level.** `shaderRehearsal.ts` compiles stand-ins for everything in use against the lights of the next level, a few a frame, and the level changes when they
  are ready or after 20 s. In software the change came 8 to 9 s later than before.
- **Autosave.** Floors are sealed, compared and handed to the store one at a time. When the page is left, everything is still written at once.
- **Idle.** After 45 s without a touch or an event the view is drawn 8 times a second instead of 15 (`framePacer.ts`).
- **Not done: the 75% resolution step and a steady 30 in Automatic (10.5).** Whether it helps can only be measured on a real chip.

## On the laptop, 1.8.2, 1.9.0 and 1.10.0 (2026-12-28)

Intel HD 620, 1280x800, Medium, three builds taking turns three times, with other programs open (load 8 to 9). Frames a second:

| Turn | Walk: 1.8.2, 1.9.0, 1.10.0 | Fight with nine foes: 1.8.2, 1.9.0, 1.10.0 |
|---|---|---|
| 1, still cool | 45, 42, 36 | 38, 34, 25 |
| 2 | 26, 28, 23 | 24, 24, 14 |
| 3 | 19, 21, 24 | 14, 15, 19 |

- **The three builds can't be told apart.** The laptop slowed by more than half while they ran, whichever build came next. 1.10.0 always ran last in a turn, so its first two lower figures are no evidence against it.
- **The target of 29 in a fight was met while the machine was cool and missed once it was hot.** It is a matter of heat and of what else is running more than of the game: the same frame took the page's thread 20 ms at first and 45 ms later.
- **A fight's profile is flat.** The largest cost is sending about 205 draws a frame, a third of the time. 1.11.0, made the same evening, took a third of them away.
- **A change of level** (REL-20): longest hold 32, 19 and 23 ms from a fresh browser; 61, 43 and 38 ms from a used one. No shader built late. It was 8 to 9 s on this laptop.
- **Stairs** 0.17 to 0.44 s, the backpack 0.17 to 0.32 s, a merchant 0.09 to 0.30 s. Autosave with 25 floors: 35 ms in the middle, 74 ms at worst.

## Less for each picture, and an even pace: 1.10.0 against 1.11.0 (2026-12-28)

**In software drawing only** (SwiftShader, Low, 571x1028, a virtual machine without a graphics chip), with `tests/torchworn_situations.js census`. It counts what is drawn for one picture on a floor
that has been looked round. The processor time is that of the same picture 300 times over with the painting itself switched off, so the missing graphics chip has no say; builds took turns, two runs each.

| | 1.10.0 | 1.11.0 |
|---|---|---|
| Draws, floors 1, 3, 6, 13 and 21 | 77, 110, 88, 76, 72 | 61, 83, 69, 64, 62 |
| Draws with six foes round the hero, floor 6 | 146 | 98 |
| Places worked out for a picture, floors 1, 3, 6 | 433, 733, 523 | 201, 265, 225 |
| Processor time for a picture, floor 3 | 1.9 and 2.0 ms | 1.4 and 1.7 ms |
| The same with six foes | 2.6 and 2.6 ms | 1.8 and 1.9 ms |
| Shaders built late after the warm-up | 0 | 0 |

- **Painted figures** (`paintParts.ts`). A hero was 28 draws and a creature 6 to 11, nearly all of plain parts whose materials differ in numbers only. The numbers now sit in the corners of the
  triangles, and all figures share a few materials. Also for stairs, things on the floor and the shop. Pictures of both builds differ in 0.003 to 0.014% of their pixels, along edges.
- **Wall torches** (`wallTorches.ts`). Five draws for each became four for all of them.
- **An even pace** (`frameRhythm.ts`). When over a fifth of the pictures in motion miss the screen's beat for two windows of three seconds, every second beat is drawn (or every third, never under 28 a
  second). It isn't done where it would cost more than a third of the pictures: 52 a second look better than an even 30. The full rate is tried again after 20 s, and if that fails, after five minutes.
  In simulation at 60, 90 and 120 Hz over 90% of pictures then come evenly, from under 70%.
- **Short of the goal.** 30% fewer draws were wanted. A fight reaches 33%, the calm floors 14 to 25% (20% over all five). What is left is mostly the floor and walls (20 to 27) and the hero's
  parts with a leather or metal picture on them (12 of 21).
- **Left out: placing still things only once.** Working out every place takes 0.04 to 0.18 ms of a picture, and painting halved the number of objects. There was nothing left to win.
- **A trap.** The water's edge is drawn even with nothing in it. Hiding it saved two draws, and had its shader built at the first shore instead of with the floor. `shaders` caught that.
- **Owed.** Rough moments on the phone (goal: 2%) and a fight of nine on the laptop (goal: a steady 30). `scripts/playReport.ts` shows the first after any play on the local network; the second is
  `SPD_QUALITY=low node tests/torchworn_situations.js walk,fight` on the laptop.

## The computer at "7 frames a second", 1.11.1 (2026-12-29)

The play log of 29 December has a computer (window 1400 by 622 on a 2.25x screen, Low, drawing at three quarters) whose 87 heartbeats show 7 frames a second in the middle.

- **Half of that is the game's own slow pace.** 42 of the 87 heartbeats came from a scene at rest, and after 45 s without a touch the game draws 8 a second on purpose. In motion, 4,672 gaps between pictures were
  counted: 9% under 36 ms, 48% between 36 and 100 ms, 43% longer. That is still slow.
- **The processor held it back.** Handing over a picture took 35 to 55 ms for about 100 draws, from the first seconds on; the graphics chip needed 10 to 24. The laptop of the table above took 20 ms while cool and 45 when hot and busy, on
  1.8.2, 1.9.0 and 1.10.0 alike. The same class of machine in the same state is the likeliest reading. The log doesn't name the machine or its load, so this is not proven.
- **No version made it slower.** With `census` (Low, 1400x622, software drawing, builds taking turns twice), 1.11.0, 1.11.1 and 2.0.0 draw the same 61, 102 and 98 parts on floors 1, 3 and 6 with six foes, for 1.1 to 2.5 ms of processor time.
- **One fault was found on the way.** The even pace was held at every second picture while the screen's own beat had doubled to 33 ms: 15 a second where 30 were possible, for up to five minutes. Fixed in 2.0.0 (`frameRhythm.ts`).
- **Owed.** The benchmark on that computer, plugged in and with nothing else running: Settings, Display, Performance panel, Run benchmark.

## The first picture on the laptop (2026-12-29)

Intel HD 620, Chromium 130 from Playwright's image drawing on the chip (`gl-egl`), three processor threads, other programs open (load 8 to 14), 1280x800, seed `E2E-SEED-1`. The second visit is the same browser
profile, started again. One run of each, so these show the size of it and don't compare versions.

| | First picture after | Longest single hold of the page |
|---|---|---|
| High, first visit | 24.4 s | 19.4 s |
| High, second visit | 14.3 s | 9.4 s |
| Low, first visit | 15.3 s | 8.6 s |
| Low, second visit | 5.9 s | 2.4 s |

- **It is one wait.** As soon as something is drawn, three.js asks for its finished shader and stands still until the driver has built it (`getUniforms`): 27.3 of the first picture's 28 seconds in a processor profile, on
  High. The warm-up (`shaderWarmup.ts`) begins after the first picture and can't help it.
- **2.0.1 didn't make it slower.** On High, 2.0.0 and 2.0.1 were each held for 19.5 s in one piece.
- **What it did.** No key, message or timer gets through while it lasts. The answer to a join was read after its limit of 8 seconds, and that locked a player out of their own seat in a party (REL-26, mended in 2.0.1).
- **Owed.** Let the driver build those shaders while the title or the altar is up (`compileAsync` in three.js), and count how many kinds the first picture needs (TW-912).

## Where a picture goes, and a start without a freeze, 2.1 (2026-12-29)

Intel HD 620, Chromium 130 from Playwright's image drawing on the chip (`gl-egl`), Low unless it says otherwise, 1280x800. Other programs were open all the time (load 2 to 7, 60 to 70 °C); nobody has measured the laptop idle yet.

**How to compare on this laptop.** One and the same build drew a fight at 17.5 and then at 25.9 pictures a second, so runs one after the other prove nothing. `tests/torchworn_situations.js` can now put two builds
(`SPD_AGAINST`) or one build in several dresses (`SPD_CSS`) into one browser, by turns of a second, and count the processor time the browser itself used. Two builds have to be compared both ways round: the first page
opened has about a tenth in its favour.

**The three parts of a picture** (roadmap TW-911), a fight of nine:

- **The browser's graphics process is the bottleneck.** It was busy 97% of the time. The chip itself needed 13 to 17 ms a picture, and the game's own thread 19 to 31.
- **Half of what it does is the interface, not the dungeon.** With everything but the dungeon hidden, a picture took 36% less time and the graphics process 52% less work.
- **On the page's thread** sending the parts is a sixth, and about a third is the browser itself: styles, layout, painting, putting the page together.

| What was tried, on Low in a fight | Work of the graphics process | Kept |
|---|---|---|
| Numbers over heads moved by `transform`, no longer laid out and painted for every picture | 7 to 12% less | yes |
| Bars that step instead of gliding (Low only; what was lost still lingers) | 21 to 22% less | yes |
| `will-change: opacity` on the numbers as well | 6% more, and pictures 23% later | taken back |
| No `will-change` on them at all | 57% more | no |
| The region's colour filter, the vignettes, the bottom bar, the map, the low-health glow | no difference that could be measured | left alone |

**Together, against 2.0.1:** a picture of a fight comes 14 to 16% sooner, both ways round, with 9 to 15% less work for the graphics process. A walk shows no clear difference (ahead in 8 rounds of 16): few numbers and bars move there.

**The stage's own goal,** two runs of the last build with the laptop fairly quiet (load 4 to 6): a fight of nine at 40.6 and 41.4 pictures a second, a walk at 43.3 and 45.6. The slowest hundredth took 50 to 83 ms, so under 1% were over
100 ms. The quieter laptop is part of that: 2.0.1 drew the same fight at 27 beside heavier work. Hot, and for longer than half a minute, is not measured.

**The start.** The first picture needs 23 shaders on Low and 36 on High, and three.js waits for each as it is first used. Now they are asked for ahead and the page stays awake (`src/render/firstPicture.ts`). First visit, builds
by turns:

| | Longest single hold of the page | Held in all | First picture after |
|---|---|---|---|
| High, 2.0.1 | 13.7 and 15.7 s | 14.8 and 18.6 s | 14.5 and 16.2 s |
| High, 2.1 | 3.7 and 3.5 s | 4.4 and 4.5 s | 14.1 and 15.6 s |
| Low, 2.0.1 | 4.7, 4.8 and 4.3 s | 6.6, 6.5 and 5.3 s | 5.2, 5.3 and 4.7 s |
| Low, 2.1 | 1.6, 2.1 and 1.7 s | 3.8, 4.2 and 2.9 s | 6.6, 7.5 and 5.5 s |

The last build once more, alone: High 3.1 s, 7.1 s and 11.0 s; Low 1.4 s, 3.0 s and 5.7 s. On a second visit, Low, three turns each: longest hold 0.8 s (2.0.1: 0.9 to 1.0), first picture after 1.9 s (1.5 to 1.6).

- **The picture comes 1 to 2 s later on Low.** The title is up meanwhile and answers. What is left of the hold is mostly the start of the browser's graphics and the building of the first floor.
- **Whoever is quicker than the picture sees "Lighting the dungeon…".** The page answers now, so somebody can press through the title and the altar before there is anything to see. No turn is taken until there is
  (`onOpening`). Browser scripts wait for it with `lit` in `tests/torchworn_title.js`.
- **One question can hold the page for seconds.** Whatever the browser has to ask the graphics driver is answered only after everything already in the queue: a shader's list of inputs, how much texture filtering there is, a second
  context. So no shader is opened before all are ready, three.js's one-off questions are asked first, and the item pictures, whose own context held the page for 3 to 5 s, wait until the chip has finished the
  first picture (`opening.ts`).
- **"Ready" is not the end.** On High the driver works for up to 6 s more when the shaders are first used. The page no longer waits for that either.

**Parts can't creep up** (TW-913). `docs/part-limits.json` holds the parts drawn on six fixed scenes; the nightly counts them, all six in one go. With a part planted (`SPD_PLANT=1`) every scene is one over and the job is red; without it, green.
