# Sealed ways and meetings

Built 2026-12-25 on branch `torchworn-secrets` (from `torchworn-regions`). Signs, echoes, strange rooms and veiled things
are in `discovery.md`; secret chambers and weak walls in `world-building.md`. The audit found three gaps beside them:
hidden places opened to searching and nothing else, every offer was take it or leave it, and almost nothing a hero did
came back later. These two parts fill those gaps and nothing more.

| Part | Files |
| --- | --- |
| Sealed ways | `core/sealedWays.ts` (seals, placing, playing), `core/wayAnswers.ts` (the one call fire, frost, sparks and noise make) |
| Meetings | `core/meetings.ts` (who, where, what the run remembers), `core/actions/meetings.ts` (what each answer does) |
| Window | `ui/MeetingModal.tsx` |
| Drawing | `render/secretModels.ts` |
| Checks | `core/discoveryChecks.ts`, `sim/floorValidator.ts`, `tests/secrets.test.ts`, `../tests/shattered_secret_shots.js` |

## Sealed ways

| Seal | Answers to | By hand |
| --- | --- | --- |
| Waxed seam | fire beside it, or a Bright torch held close for 3 turns | dig it out: loud, the fragile find breaks |
| Fevered door | any burst of frost | 15% health, the fragile find is spoiled; refused when it would be dangerous |
| Dead contact | lightning on it, or through the pool in front of it | lever it: loud, the fragile find breaks |
| Blind glass | steam (fire on water or ice) | break it: loud, the fragile find breaks |
| Night door | 3 turns beside it with the torch out and no other light | not needed: anyone can put a torch out |
| Hollow wall | a noise of 7 or more within 3 tiles | knock: that is such a noise |

- Passing within two tiles is enough to notice one. A frayed mind notices from four, Brimstone oil or a Delver charm from seven.
  The log says what is odd, the map is marked, a caption gives the direction, and the inspect text holds the hint.
- Behind it is a small room (three finds), or a tunnel to somewhere at least 12 steps' walk away (one find).
- Until it opens it is solid rock to every map, check and path. Both ends of a tunnel can already be walked to with every
  lock shut, so none of them goes round a vault, a key or a guardian.
- At most one a floor, and none on a floor that already has four odd things on it.

## Meetings

Ten who can be met (each once a run, never two floors running) and five who only come back for somebody. The Lender, the
Thirsty Lamp and the Cage are described in `risk-and-reward.md`.

| Answer | What comes of it, 2 to 4 floors later |
| --- | --- |
| Free the chained man (when it is one) | They have gone ahead and are waiting with a fire: food, a map or a scroll |
| Rob them, or clear the unpaid table | The Collector: pay, give a memory, or fight |
| Lay a coin on the table | The seventh guest leaves a parcel or a purse |
| Feed the candle-eater | It comes back large, and digs |
| Bury the cold camp | A name to call when the Procession passes |

Rules:
- Every answer shows its cost and what it gives. What can't be known is under **Unsure**. What the run will remember says so;
  a content check fails if an answer is remembered without saying it.
- No answer kills. Where health is the price it is shown as a number, and refused when it would leave 3 or fewer; sanity never goes under 1. Leaving is free.
- `done` is set and saved before anything is handed over. A return can't set up another return.
- Whether the chained man is a man is settled when the floor is made, and the dust says which.
- Bots and auto-explore never answer. In co-op one person answers for the party. A match has none of this.

## Adding one

A seal: an entry in `SEALS`, a journal entry, a shape in `createSealMesh`. A new kind of answer also needs one
`answerWays` call where that thing happens. A meeting: an entry in `MEETINGS`, a case per answer in `answerMeeting`, any
requirement in `whyNot`, a journal entry and a figure. The tests give every answer of every meeting once.
