# Torchworn completion ledger

Status is based on the checked-in plans and the Phase 8 integration review. Older plan status can be stale; an item is not closed without current evidence.

| Area | Evidence and current status | Remaining work |
| --- | --- | --- |
| Player experience | `player-experience-phase8.md` records the journey, questions and protocol. Opening guidance was shortened; combat and equipment guidance is contextual; the death summary respects the depth preference. | Observe and retest with first-time and returning players, across solo/co-op and desktop/mobile. Validate pacing, fairness, the death recap and depth mystery. No human sessions are claimed. |
| Analytics | Optional local-only solo counters, default off, collect bounded event totals without payloads or identifiers; settings show and delete them. | Broader event coverage, co-op, analysis/export and any collection beyond the device remain unimplemented. Establish consent, retention, deletion and privacy controls for any wider collection before adding it. |
| Multiplayer rules | Targeted enemy-shield, enemy-reaction, class and ranged-talent tests pass. The old shield concern has coverage. | Complete the broader parity, encounter membership, protocol guards, ordering, transactions, floor transitions and competitive visibility reviews in `multiplayer-phase5-audit.md`. |
| Reconnect and soak | Four-room, 16-client short reconnect smoke passed. A longer run attempted during concurrent build and test workload timed out; see integration report below. | Repeat the 31-minute reconnect soak on an otherwise idle host; investigate any recurrence. Run a real-browser, representative-device soak and reconnection checks. |
| Rendering and models | Physical shield geometry already has a depth separation and regression test; targeted shield, bow and transparency tests and gallery build passed. | Moving-camera shield verification, model gallery review, physical-device baselines and Mali context-loss investigation remain open. Do not claim a geometry test proves no visible flicker. |
| Saves and legacy floors | Generator checks prevent new explorer-blocked exits; save restoration and recovery already exist. | Test real interruptions and old saves; the planned runtime escape for an explorer blocking a corridor in an existing save remains open. |
| Release gates | See `RELEASE.md` for fast/nightly checks, browser checks, dependency audit, builds and deployment smoke tests. The QoL phone/desktop browser script is now in the fast CI workflow. | Run all gates against the final integrated release commit. Review results before versioning, tagging or deployment. Visual comparison automation and remaining browser CI coverage remain open. |

## Integration observations

- Floor validation: 1,080 floors, zero failures and zero fallbacks; six trap-route warnings. Content validation: zero errors and four ecology warnings across two floors per depth.
- Six-class, six-floor simulation smoke: all runs completed without reported problems or rejected actions that spent a turn. This is not evidence of human difficulty or fairness.
- Runtime dependency audit reported zero vulnerabilities at the time of the check.
- The QoL browser regression passed in emulated phone and desktop Chromium, including session restoration and inventory checks. This does not substitute for a physical-device test.
- A 31-minute reconnect soak attempt terminated early on a Socket.IO timeout after the 30-second sample while the production build and the fast test suite ran concurrently. The sample had four playing rooms, 16 connected clients and 496 accepted commands. This is not a passed soak, and host contention is a possible explanation, not a proven cause.
- The initial fast-suite run was interrupted after multiple test timeouts while concurrent build and soak work saturated the host. A two-worker rerun found one source-pattern assertion affected by guidance condition ordering. After restoring that order, the full fast suite passed: 143 files and 1,013 tests. Re-run the release gates on the final release commit.
