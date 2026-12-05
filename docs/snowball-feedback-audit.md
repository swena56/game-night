# Snowball Scramble feedback audit

The local inbox contains Snowball reports 122, 123, 126, 148, 153, 178, 181–183,
1278–1297, 1998–2017, 2176, and 2442. This file tracks implementation and verification;
report status is not changed here. The public instance must be deployed and the
original scenarios reproduced before its reports can be closed.

- The original sound, performance, team, freeze, crown, gift, and gameplay-depth
  reports have corresponding implementation in `games/snowball.py` and
  `static/games/snowball.js`. Real-device performance and WebGL stability remain
  unverified in this environment.
- Reports 1278–1297 cover aim preview, ice and slush effects, fort damage, giant
  warnings, audio, manual aim, cancellation, input deadzone, symmetric giant
  collisions, fort regrowth, gifts, ammo, deflections, bots, crown progress, and
  hit indicators. Their corresponding paths exist; visual and audio appearance
  still needs a real browser/device check.
- Reports 1998–2017 cover fort and body collisions, interrupted packing, crown
  decay, bot tactics, team scoring, client prediction, multi-touch, reloads,
  freeze cracks, projectile markers, the flat renderer, texture lifetime,
  projectile pooling, boundaries, crown placement, and fort reactions. Targeted
  rules and simulated UI/scene checks cover parts of this set; graphics,
  performance, and touch behavior still need real-browser verification.
- Report 2176 asks for capture the flag, teams, buildable cover, a range,
  allied markers, classic rules, creek ice, thaw safety, assists, refill heap,
  gift warnings, non-regrowing forts, a giant-dodge replay, decoys, fort damage
  feedback, cooperative waves, cosmetics, recap, overtime, and a compact field.
  Each has a corresponding implementation in this checkout; the new modes,
  replay, cosmetics and graphics still require real-browser and gameplay checks.

Relevant targeted checks: `tests/snowball_rules.py`, `snowball_more_fun.py`,
`snowball_feedback.py`, `snowball_flags.py`, `snowball_waves.py`,
`snowball_build.py`, `snowball_drills.py`, `snowball_cosmetics.py`,
`snowball_dodge_replay.py`, `snowball_drills_ui.js`, `snowball_flat_ui.js`, and
`snowball_scene_ui.js`. The scene test uses real Three.js objects with a stub
renderer; it does not exercise WebGL, audio, network streaming, or a real phone.

- Report 2442 requests clearer forts, rounds, lives and respawning elsewhere.
  A contrasting fort material and an optional three-life rounds mode are implemented;
  the screen and play balance still need real-device verification.
