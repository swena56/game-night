import { expect, it } from 'vitest';
import { readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';

/**
 * Titles that belong to the game that inspired this one, and were replaced here (docs/origins.md). Words the whole genre
 * shares, such as "Longsword" or "Scroll of Teleportation", are not on this list. Internal ids are not text and may differ.
 */
const NOT_OURS = [
  'Hearty Meal', 'Iron Will', 'Empowering Meal', 'Backup Barrier', 'Cached Rations', 'Protective Shadows', "Nature's Bounty",
  'Focused Meal', 'Satiated Spells', 'Iron Stomach', 'Ring of Furor', 'Fireblast', 'Worn Shortsword', 'Caustic Slime', 'Broken Seal',
  'Tengu', 'DM-300', 'Dwarf King', 'Yog-Dzewa', 'Amulet of Yendor', 'Sad Ghost', 'Sungrass', 'Firebloom', 'Icecap', 'Earthroot',
  'Fadeleaf', 'Stormvine', 'Rotberry', 'Swiftthistle', 'Dewdrop',
  // given up in 2.0 (REL-1, decided by the owner on 29 December 2026)
  'Scrolls? of Upgrade', 'Upgrade Scrolls?', 'Magic Mapping', 'Scrolls? of Lullaby', 'Scrolls? of Rage', 'Remove Curse', 'Ring of Wealth',
  'Ring of Sharpshooting', 'Ring of Energy', 'Magic Missiles?', 'Stones? of Aggression', 'Stones? of Blink', 'Stones? of Blast', 'Runic Blade',
  'Studded Gloves', 'Shadow Step', 'Caustic Ooze',
];

it('shows none of the names that were given up', () => {
  const found: string[] = [];
  const walk = (dir: string): void => {
    for (const e of readdirSync(dir, { withFileTypes: true })) {
      const p = path.join(dir, e.name);
      if (e.isDirectory()) walk(p);
      else if (/\.tsx?$/.test(e.name)) {
        const text = readFileSync(p, 'utf8').replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|\s)\/\/.*$/gm, '').replace(/\\'/g, "'");
        for (const n of NOT_OURS) if (new RegExp(`\\b${n}\\b`).test(text)) found.push(`${path.relative(dir, p)}: ${n}`);
      }
    }
  };
  walk(path.join(__dirname, '../src'));
  expect(found).toEqual([]);
});
