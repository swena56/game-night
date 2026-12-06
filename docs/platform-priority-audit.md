# Platform priorities from player feedback

On 2026-12-04, the local inbox contained 2,525 reports, of which 1,997 were open and
9 were marked high priority. These counts are a snapshot, not usage statistics. The
largest open game queues were Putt Party (87), Sheepdog (80), and Wind Archery (50).

The open high-priority reports include connection and room identity (#443 and #449),
input and animation (#283, #327, #329, #425), save failure (#451), and legal bidding
choices (#2438 and #2440). These reports justify prioritizing reliability, input,
and regression coverage over new individual-game features. CI runs the existing
focused tests for #283, #425, #443, #449, #2438, and #2440, plus Dart input
regressions relevant to #329. A test passing is not
itself a resolution: review the actual player scenario before changing report status.
The #451 browser regression requires a running editor server; #327 and #329 need
their reported large-screen interactions reviewed directly.

Use the feedback admin's issue labels to group related reports with different wording,
then review the highest-priority open groups regularly. Do not infer that every
report in a large game queue has the same cause.

## Local verification on 2026-12-05

The focused checks for #283, #425, #443, #449, #2438 and #2440 passed in this
checkout, as did the darts input suite related to #329. The Pinball #451 storage
failure scenario also passed in headless Chromium: the editor preserved the table
and offered a share code after the named save failed. The darts suite initially
failed at an exact animation boundary and passed after the test advanced one
millisecond beyond impact. These checks do not verify the public deployment or
replace the outstanding large-screen reviews for #327 and #329.

Sheepdog's rules suite passed its checks for several of #2448–#2462, including
leavers, flock replacement, initial countdown, collisions and cornered sheep.
The browser suite's 3D round transitions failed timing checks under software
rendering in this environment; investigate on a normally performing browser before
attributing those failures to the game or closing the associated reports.

## Local verification on 2026-12-06

Reviewed and fixed the large-screen interactions for #327 and #329:

- **#327 (Prism Pop large-view drag):** Scaled active drag glide (`held`) and the
  minimum swap completion floor in `static/games/prism.js` with large-view `pace()`,
  and switched `aim(e)` to use live rendered canvas width. Verified in headless
  Chromium (`node tests/prism_drag_browser.js`) at 390×844 and 1085×611 (initial-frame
  drag ratio 0.602 in large view vs 0.876 on mobile, zero page errors) and
  `python3 tests/prism_rules.py`.
- **#329 (Bar Darts large-view mouse throws):** Capped large-view mouse drag scale in
  `static/games/archery.js` to match mobile travel distance, hardened `pointermove` /
  `pointerup` / `lostpointercapture` handling at document level, deduplicated
  same-timestamp release samples, and added a mobile-comparable mouse pace floor and
  spike damping. Verified with `node tests/darts_input.js`,
  `python3 tests/bar_darts_rules.py` (33/33), and `node tests/darts_browser.js`
  (fixed the stale Tab-order assertion for the Fine Aim checkbox and added a live
  Chromium desktop mouse drag-and-release check; all 8 mobile SVG and desktop WebGL
  scenarios pass).
