# Where Torchworn's parts come from

Reading done on 24 December 2026 for TW-601. It lists facts and what they rest on. It is not legal advice, and the owner
decided the open points on 29 December 2026 (end of this page).

The game was written as a new program "inspired by Shattered Pixel Dungeon" (`games/torchworn.py`), which is published under
the GNU General Public License, version 3. Its first version (`35b9af9`, 6 December) used that game's bosses, items and
regions by name. A pass on 7 December (`f718cb1`) replaced most of them.

## How it was compared

- **Text:** every string in `src/` against the original's six English message files (items, actors, plants, journal, levels,
  windows), looking for any run of six words in both. Shorter echoes and reworded sentences would not show.
- **Names:** every capitalised string against the original's item, talent, creature and window titles.
- **Numbers:** by eye, only weapons, armour strength and the penalties around them.
- **Not compared:** the program code itself, foe numbers, floor generation, drop rates, sounds and pictures.

## What was found

| Part | Finding | Mark |
|---|---|---|
| Descriptions, log lines, story | One shared run of six words, a stock phrase ("have a chance to trigger a") | Own |
| Bosses, regions, plants, foes on screen | Own names | Own |
| Nine talents, the award Iron Stomach, Ring of Furor, Wand of Fireblast, Worn Shortsword, Caustic Slime | The original's exact titles | **Replaced in 1.2.0** |
| Longsword, Mace, Rapier, Leather Armor, Scroll of Teleportation, Potion of Healing and the like | Same titles, used by the whole genre | Common |
| Scroll of Upgrade, Magic Mapping, Lullaby, Rage, Remove Curse; Rings of Wealth, Sharpshooting, Energy; Wand of Magic Missile; Stones of Aggression, Blink, Blast; Runic Blade; Studded Gloves; Shadow Step; Caustic Ooze | Same titles. Each is ordinary alone; together they followed the original's list closely | **Replaced in 2.0.0**, except Rage, Aggression and Studded Gloves, which had gone before |
| Weapon damage | Longsword 4 to 25, Greatsword 5 to 30, War Hammer 5 to 24: the original's formulas (`tier` to `5 × (tier + 1)`, and 4 in place of 5 for the hammer) give these numbers. An upgrade adds the same amount too | **Same numbers** |
| Strength needed | `8 + 2 × tier`, falling with upgrades as in the original: a Greatsword +2 needs 17 in both | **Same numbers** |
| Too little strength | Same shape of penalty in `combat.ts`: slower by 1.2 and less accurate by 1.5 for each missing point | Likely the same; the original's side was not read |
| Ids inside the code | Classes and paths keep the original's ids (`battlemage`, `gladiator`, `freerunner`), as do some items (`wand_fireblast`, `ring_furor`). Players don't see them; saves depend on them | Own code, borrowed words |
| Models, textures, sounds | Made in code. The repository holds no picture or sound file for the game besides captures in `docs/` | Own |

## Credits owed

| Part | Licence |
|---|---|
| three.js 0.175 | MIT |
| React and React DOM 19 | MIT |
| Socket.IO 4.8 | MIT |
| Alegreya SC, Barlow Semi Condensed | SIL Open Font License; texts in `static/fonts/OFL-*.txt` |

Settings shows these with the MIT notice in full (`ui/Credits.tsx`), so the built bundle carries it too. `tests/credits.test.ts`
fails if a bundled package isn't named.

## What the owner decided

1. **The weapon table** stays as it is, under GPL-3 with credit (29 December 2026).
2. **The item list** was renamed in 2.0.0 (29 December 2026). The old and new names are in [CHANGELOG.md](../CHANGELOG.md).
3. **Still open, and only for a public release:** whether to have the code compared by someone who knows both.
4. ~~A licence.~~ Decided on 25 December 2026: GPL-3 for Torchworn, the same licence as the original, with credit in the game. If
   the comparison in 3 finds code from the original, its copyright notices have to be added.

`tests/borrowed_names.test.ts` fails if a replaced name comes back.
