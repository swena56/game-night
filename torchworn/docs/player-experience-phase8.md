# Player experience: Phase 8 baseline

This is a code and existing-report review, not a report of observed player sessions. The questions below are hypotheses until tested with consenting players. Do not infer confusion, abandonment, intent, or fairness from one event or bot behavior alone.

## Journey review and observation targets

| Journey | Existing support and questions to observe |
| --- | --- |
| Loading and menu | Observe time to interactive, blank screens, errors and whether solo/co-op entry is clear on desktop and mobile. Test slow connections. |
| Character selection | Observe whether a newcomer can explain the choices and commit without studying every class. |
| Threshold and arrival | The Threshold has a journal entry; arrival states the stairs and oil objective. Observe whether that objective is noticed and whether the transition feels voluntary. |
| Exploration | Movement guidance now fits on one card; the rules reference and shortcuts remain available. Observe whether tile tapping, keyboard movement, searching and auto-explore are discoverable. |
| First combat | The first visible awake enemy triggers a short combat tip. Observe recognition of turn advancement, enemy intent, attack range and consequences. |
| Equipment and spells | Visible weapons or armour trigger a comparison tip; targeting and elements are in the rules reference. Observe whether players notice comparisons, understand requirements and can cancel targeting. |
| Inventory and level-up | Inspect bag capacity, full-pack feedback, quickslots and talent-point notification with actual players. Record attempted actions and the words players use, not an assumed intent. |
| Merchant and floor transition | Observe whether prices and transaction results are understood, and whether the stairs, bounty and next-floor cues are clear. |
| Boss and death | Observe whether telegraphs and damage causes are understood. The summary includes cause, damage breakdown, highlights and a play-again action. It now obeys the unlocked depth-display setting. Check that the cause and breakdown explain actual deaths, including status damage. |
| Restoration | Test solo reload and co-op reconnection after normal and interrupted saves. The hydration gate and fallback recovery exist; verify no input reaches a placeholder state, progress remains and failures are understandable. |
| Completion and another expedition | Verify the ending feels conclusive without an early total-depth spoiler, depth preferences unlock correctly, and Play Again starts the intended mode and character. |

## Existing evidence and limits

`early-game-pacing-2026-12-20.md` reports 60 careful-bot runs with no deaths in the first five floors. `expedition-report-2026-12-20.md` reports a large damage and mortality increase at floor 21 and a growing inventory across 120 careful-bot runs. The reports use different runs and samples; neither demonstrates human confusion or proves a balance defect. Prioritize human observation of resource pressure, late-game preparation and inventory burden before changing generation or damage. Check both successful and failed runs and segment by class, experience, platform and mode; do not treat small samples as representative rates.

## Playtest protocol

Recruit first-time dungeon-crawler players, experienced roguelike players, returning Torchworn players, mobile and desktop players, solo players and cooperative groups. Include overlapping categories. Record version, platform, mode, broad experience group, observed actions and approximate elapsed time only with permission. Do not record names, chat, credentials or unrelated activity. Let participants stop, decline recording or withdraw their notes. Store any notes access-controlled and delete them on an agreed schedule.

Give participants the goal of beginning an expedition and playing naturally. Do not teach mechanics during observation; ask them to think aloud if comfortable. If stuck, record the context and time before offering a neutral prompt. Observe hesitation, repeated actions, surprises, excitement and frustration. For co-op record the beginning and end of waiting periods and their context, not private communications. Distinguish deliberate planning from confusion by asking afterward what the player was considering. For a death, capture the player's explanation before showing or explaining any developer interpretation.

Afterward ask: What was your next goal? What felt unclear or unfair? Which decision was most interesting? What did you think caused your death or interruption? What did you expect the expedition's length and conclusion to be? What would you change first? Ask co-op groups about waiting, coordination and reconnecting. Do not disclose the maximum depth while asking first-time players.

Record each observation with scenario, expected and observed behavior, participant group, severity, reproducibility and confidence. Prioritize blockers and repeated independent observations; preserve contradictory evidence. Retest fixes against the same scenario and include players who have not seen the previous version.

## Privacy and measurement work still required

Optional **play notes** (`src/ui/playNotes.ts`, 1.0.1) replaced the five local counters. They are off by default, solo only, kept on the device, dropped after 30 days and deleted when switched off. They hold totals only: play time by floor and for the last ten finished runs, the health at which large heals were used, guardian fights, taps that did nothing or were taken back at once, offers closed without taking them, deaths, level-ups, pickups and full packs. The player can read, copy or delete them in Settings, Gameplay; nothing is sent. Anyone who had switched on the old counters is asked again, because these record more. Broader analytics remain unimplemented. Before collecting or transmitting additional behavioral analytics, specify an explicit opt-in that defaults off, a clear withdrawal and deletion path, retention limits, event schema and aggregation rules, and verify that gameplay works identically when disabled or unavailable. Avoid chat, names, network identifiers, precise device details, arbitrary text, seeds and raw save data. Use a rotating random identifier only if required, document its lifetime, and do not combine it with unrelated browsing data. Review any existing diagnostics independently before describing them as covered by these controls.

Candidate events should capture bounded categories for expedition start and end, floor transitions, encounters, deaths, discoveries, inventory and targeting outcomes, resource depletion, merchant and quest outcomes, session interruptions and co-op waiting. Do not equate an interrupted session with abandonment or repeated actions with confusion: define denominators and time windows, allow for tactical pauses and reconnects, and corroborate with observed playtests. Avoid telemetry on every movement unless a privacy-reviewed, sampled aggregate is shown to be necessary.
