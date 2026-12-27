# Smoother character movement in Torchworn

Start by walking the same corridor twice. **Hold an arrow key, then click or tap a distant tile.** Watch the hero's feet against the floor and the walls against the edge of the screen. If the whole view stalls, measure frame times. If the walls scroll smoothly but the hero pauses at tile boundaries, check the timing of steps and animation.

## Quick settings check

1. Set **Animation speed** to **Normal**. In **Settings → Graphics**, choose **Medium** to keep quality fixed, then open **Advanced graphics** and enable **Performance panel**. Note your current settings first. Selecting a preset clears overrides.
2. Compare **Render resolution** at **100%** and **75%** on the same route, with the same zoom and window size. Watch **rendered fps** and **p95 frame time** while moving. A p95 of 18 ms means 95% of drawn frame intervals took at most 18 ms. The game deliberately draws less often at idle.
3. If 75% reduces stutter, keep it and test **Shadows**, **Post-processing antialiasing** and **Bloom** one at a time. Test antialiasing with bloom on. Try **Low** if needed. Keep the highest settings that stay smooth in a fight. Recheck **Auto** separately if you want adaptive quality.
4. If both resolutions hitch on the same steps, move on to the checks below. Increasing animation speed also shortens the interval between turns and can make a stall harder to diagnose.

In the [earlier HD 620 comparison](performance-plan.md#measured-resolution-comparison), 75% raised average rendered FPS from 17.34 to 23.12. Even then, p95 was 83.3 ms. That machine still missed the 30 FPS goal.

## Find the cause

For a repeatable solo test, run `npm --prefix shattered-dungeon run dev` from the repository root. Open the printed localhost URL with `?testmap=1&seed=TESTMAP` appended. Close the spawn panel and use a clear lane. Repeat in a real dungeon to include fog, enemies and checkpoints.

| Symptom | What to check | First change to try if confirmed |
| --- | --- | --- |
| First tap feels late after standing still | Wait five seconds, tap once and trace input through [`poke()` and `shouldDraw()`](../src/render/framePacer.ts). Check whether the first eligible draw is skipped. | Wake the renderer on the affected input path. Keep idle throttling between moves. |
| Steps slow down as the dungeon gets busy | Time `stepRef.current`, `moveOrAct` and `syncAndSave` in [App.tsx](../src/ui/App.tsx). The held-arrow timer starts its next delay **after** the step returns. | Remove repeated work from the slowest part of the turn. If timer drift remains, schedule against the previous deadline and discard missed repeats. Never issue a burst of catch-up turns. |
| The view freezes on revealing tiles or rotating | In [scene.ts](../src/render/scene.ts), count `updateTileVisibility()` calls and buffer uploads per draw. Compare a new corridor with the return trip. | Reuse unchanged visibility results or instance buffers where the trace shows duplicate work. Verify hidden actors stay hidden. |
| A hitch recurs during a long walk | Match long frames to `flushSave()`. The debounce allows checkpoints after roughly five seconds of walking. Measure snapshot and terrain capture separately from storage completion. | Reuse unchanged snapshot data. Keep the last complete checkpoint and verify resume after hiding the tab. |
| The hero moves evenly but the camera surges | Compare the interpolated hero position, `composeNow` and `camTarget` through a turn. Check for a long frame or intentional combat hit-stop. | Isolate camera lean and follow easing. Keep the camera anchored to the interpolated hero. |
| Only click-to-walk pauses between tiles | Compare the actual interval between `actor_moved` events with distance moved per draw. | Check that continuous movement starts on the second step and stops on arrival or interruption. |

### Test the gap between steps

In solo play, [App.tsx](../src/ui/App.tsx) takes the first step immediately. Held arrows request the next step after **110 / 65 / 55 ms** in Normal / Fast / Instant. Auto-walk uses **95 / 45 / 45 ms**. Record actual event spacing because browser timers and turn work can add delay.

The [renderer](../src/render/scene.ts) gives the hero a **1.5×** speed multiplier for a single step. Held arrows switch to continuous walking on repeat, dropping that multiplier. Normal-speed solo auto-walk now uses **1.2×** from the second step until the final step, when it returns to **1.5×**. This also applies to solo auto-explore paths. If the model reaches its target early, [`stepMotion()`](../src/render/combatAnim.ts) can return zero until the next target arrives.

Here is a straight-line simulation using the game's motion function with the old 1.5× path speed from `fb728fea` and the current speed. It assumes perfect frame and turn timing at Normal speed. It counts stationary frames during three seconds of continuous travel after a one-second warm-up. The last column measures the largest gap between the accepted tile and the model after a frame update.

| Scenario | 30 Hz | 60 Hz | 120 Hz | Peak gap at 60 Hz |
| --- | ---: | ---: | ---: | ---: |
| Held arrow | 0/90 | 0/180 | 0/360 | 1.05 tiles |
| Previous auto-walk | 5/90 | 10/180 | 6/360 | 0.96 tiles |
| Current auto-walk | 0/90 | 0/180 | 0/360 | 0.97 tiles |

At 60 Hz the model stayed in motion throughout the sample, with an extra 0.01 tiles of peak lag. The simulation isolates animation timing. Check corners, abrupt stops and hostile interruptions in a browser too.

<details>
<summary>Reproduce the simulation from shattered-dungeon/ with dependencies installed</summary>

```sh
node --import tsx --input-type=module <<'JS'
import { stepMotion, heroWalkSpeed } from './src/render/combatAnim.ts';
for (const [mode, period] of [['hold', 110], ['old', 95], ['path', 95]]) {
  for (const hz of [30, 60, 120]) {
    const m = {curX: 0, curZ: 0, targetX: 0, targetZ: 0};
    let still = 0, peak = 0;
    for (let i = 0; i < 4 * hz; i++) {
      m.targetX = 1 + Math.floor(i * 1000 / (hz * period));
      const speed = heroWalkSpeed(1, mode === 'hold' && m.targetX > 1, mode === 'path' && m.targetX > 1);
      const distance = stepMotion(m, 1 / hz, speed);
      if (i < hz) continue;
      if (distance === 0) still++;
      peak = Math.max(peak, m.targetX - m.curX);
    }
    console.log(mode, hz, still, '/', 3 * hz, peak.toFixed(2));
  }
}
JS
```

</details>

## Verify the result

Use the production Game Night build for before-and-after comparisons. After source changes, rebuild with `npm --prefix shattered-dungeon run build:bundle` from the repository root. Record the build, device, browser, refresh rate, viewport, preset and seed. Repeat the same two-minute active route three times per configuration.

- **Responsiveness.** Record at least 20 unobstructed taps. Match the input timestamp to the first presented frame showing displacement using a browser trace with screenshots or high-speed video. A draw timestamp alone measures only part of that delay.
- **Continuity.** Hold a direction, roll onto another arrow, release, then retrace the path by click or touch. Check for stationary frames mid-walk, growing distance from the target, corner cutting and extra turns after release or loss of focus. Repeat in Fast, Instant and reduced-motion modes.
- **Frame pacing.** Include fog reveals and a crowded fight. Use full-run draw intervals for percentiles. The panel shows short windows, and its orbit benchmark skips real movement input. Count frames over 50 ms separately. For co-op, [measure network delay separately](performance-plan.md#5-check-co-op-and-sustained-play).

Use the [proposed performance targets](performance-plan.md#release-targets) for each run.

| Tier | Rendered FPS | Frame p95 / p99 | Tap to visible motion p95 | Frames over 50 ms |
| --- | ---: | ---: | ---: | ---: |
| 60 Hz | ≥58 | ≤18 / 25 ms | ≤50 ms | ≤1 in two minutes |
| 30 FPS fallback | ≥29 | ≤36 / 45 ms | ≤85 ms | ≤1 in two minutes |

Run the existing motion, frame pacing and input checks from `shattered-dungeon/`. Add regression cases for any changed cadence, including the first-step multiplier, late frames and release during a turn.

```sh
npm test -- tests/combat_feel.test.ts tests/render_perf_polish.test.ts tests/qol_resume_inventory_fire.test.ts
```
