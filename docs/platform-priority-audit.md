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
