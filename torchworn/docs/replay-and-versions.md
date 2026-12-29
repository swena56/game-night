# Playing a run again

## Versions

`src/core/versions.ts` holds `GENERATION` (the same seed builds the same floors) and `RULESET` (the same floors play the
same). A run's config, its record and its code all carry both. `tests/run_code.test.ts` keeps a fingerprint of each and
fails when one moves without its number. **After a merge that changes floors or rules, raise the number and put in the new
print.** Nothing claims a run from another version can be had again: the summary, archive, bookmarks and the new-run window
say what differs.

## Run codes

`src/core/runCode.ts`. One line holding versions, seed, hero, difficulty, length, omens, origin, Ascension, Heroic, Boss Rush
and unlabelled potions, with a check on the end. Copied from the pause menu, the run summary and the archive; pasted under
*Run code* in New run. `TW1` cards still open, and say they carry no version. A code may use an omen or origin the player has
not opened: it belongs to the challenge, and a chosen seed pays no embers, Ascension or class badges.

Replays from the summary, archive and bookmarks go through the same setup, so they keep omens, origin and length. (They used
to drop some of these.)

## Weekly themes

`src/core/weeklyThemes.ts`, from 2027-W01. The week's number alone picks a theme of none to two omens; the server applies the
same one when it verifies. Only omens open from the start are used. Server and page must be deployed together.

## New omens

Cold Lamps, Every Blade a Bargain and Word Went Down change how a run is played; none adds health or damage. Clashes are in
`CHALLENGE_CONFLICTS`.

## Not the same dungeon again

`src/core/freshSeed.ts`: before an ordinary run the page draws up to eight random seeds and takes the one sharing least with
the last three runs (hall layouts, boons on offer). The run still follows from its seed alone.

## After a defeat

Falling to a guardian you have reached offers *Practise against …* on the summary: the existing practice fight, with a fixed
kit and no record. *Traces of earlier heroes* can be turned off in Settings.

## Not done

- Practice is against guardians only.
- The archive keeps 40 recent and 20 kept runs; the numbers are not a setting.
- Co-op rooms have no run code. Both players use the server's version, so theirs cannot differ.
