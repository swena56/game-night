# How a run ends, and what is kept

For anyone changing endings, the run record, or what carries over. Contains spoilers.

## One run, start to finish

1. The page builds a `GameConfig` with a `runId`, an `entry` (`random` or `seeded`), perhaps an `origin`, and perhaps `legacy` traces. **The engine never reads storage**, so a run follows from its config alone and ranked runs can be replayed.
2. While it runs, `core/chronicle.ts` listens to the event stream and keeps counters and firsts. A few hundred bytes, saved with the run.
3. It ends through `GameEngine.conclude` (well) or `damageHero` (badly). Both emit `run_end`.
4. `save/settle.ts` writes everything the run earned in one commit and puts its id in the ledger. Asking again returns `already: true` and writes nothing.
5. The scene (`ui/RunEnd.tsx`), then the summary.

## Endings (`core/endings.ts`)

`DEED_WEIGHT` says what each deed is worth to one of three ways (flame, dark, rest), and the most it can be worth in one run. `leanOf` reads the total:

| Leaning | Ending when the Crown is given back |
|---|---|
| flame | The Lamps Relit |
| dark | The Long Dark |
| rest | The Song Finished |
| flame and dark, close together | The Tenth Watch |

Taking the Crown and leaving is always Daylight. Climbing to Floor 1 with it is The Tenth Comes Home. A run shorter than the full descent has only Daylight, told differently. A co-op party is not asked: its deeds decide.

Rules to keep:

- No single deed reaches `LEAN_MIN`, and every deed is capped. `tests/endings_lifecycle.test.ts` checks both.
- The player is never shown a score. The deep remarks on a leaning once a region (`LEAN_WHISPER`), without naming endings.
- An ending nobody has seen is not named in the journal, the badges, or the new-run window.

## What is kept, and where

| Key | What | Written by |
|---|---|---|
| IndexedDB `saves` | the run in progress, and the copy before it | `saveGameSlot` |
| `spd_profile_v1` | endings, foe knowledge, fieldcraft, traces met, the ledger | `save/profile.ts` |
| `spd_archive_v1` | 40 recent runs, then up to 20 wins and records | `save/archive.ts` |
| `spd_prefs` | settings and cloak | `savePrefs` |
| older `spd_*` keys | embers, badges, codex, lore, Ascension, lifetime | `save/storage.ts` |

`save/kv.ts` `commit` writes the whole set to `spd_txn` before touching the keys. A page closed half way is finished by the next one.

A profile or archive from a newer build is shown and never written over. A profile that will not read falls back to the previous copy, and the broken text is kept under `spd_profile_broken`.

## What opens what

- **Origins** (`core/origins.ts`): each gives and takes. None raises health, damage or armour. They replaced the old perks that gave every later run free supplies.
- **Omens**: hidden until a first run is over. The four newest open by discovery (`OMEN_OPENS`).
- **Cloaks**: looks only.
- **Traces** (`core/legacy.ts`): only from runs that reached Floor 3 and lasted 400 turns, on an ordinary run, each met once. What lies there is a flask, a ration or a few coins, never the hero's own gear.
- **Seeded runs** keep knowledge, endings, badges and an archive entry. They earn no embers, Ascension or class badge.

## Reaching all this without playing to it

Debug panel (localhost only), "Endings and deaths": every ending, the Crown with any leaning, four deaths, six past runs, a trace on this floor.

`tests/shattered_endings_browser.js` walks the lot in a real browser, on a phone and a desktop size.
