/**
 * What each week's expedition is about: a name and one or two omens, the same for everyone. Chosen by the week's number
 * alone, so the server that replays a run and the page that starts it always agree, and two weeks running are never alike.
 *
 * Only omens open to everyone from the start are used. Missing a week costs nothing: every theme comes round again, and
 * any of them can be set by hand on an ordinary run.
 */
import type { ChallengeId } from './types';

export interface WeeklyTheme {
  id: string;
  icon: string;
  name: string;
  line: string;
  omens: readonly ChallengeId[];
}

/** Weeks before this keep the plain expedition they were played as. */
export const THEMES_FROM = '2027-W01';

export const WEEKLY_THEMES: readonly WeeklyTheme[] = [
  { id: 'plain', icon: '🧭', name: 'The Open Road', line: 'No omens this week: the dungeon as it is.', omens: [] },
  { id: 'cold_watch', icon: '🕯️', name: 'The Cold Watch', line: 'Nobody has kept the lamps.', omens: ['cold_lamps'] },
  { id: 'bargains', icon: '🩸', name: 'A Week of Bargains', line: 'What lies about down there wants something back.', omens: ['bound_gear'] },
  { id: 'light_pack', icon: '🎒', name: 'Travelling Light', line: 'Less room, and nobody to buy from.', omens: ['small_pack', 'silent_depths'] },
  { id: 'old_grudges', icon: '👁️', name: 'Word Went Down', line: 'The guardians have heard about you.', omens: ['forewarned'] },
  { id: 'wild', icon: '🌀', name: 'Wild Week', line: 'Untamed magic over unsafe floors.', omens: ['unstable_magic', 'volatile_dungeon'] },
  { id: 'forgotten', icon: '🌫️', name: 'What Was It Called', line: 'No potion or scroll is known to you.', omens: ['forgotten'] },
  { id: 'thin_oil', icon: '🛢️', name: 'The Last Barrel', line: 'Oil and food go half as far.', omens: ['on_diet'] },
  { id: 'abyssal_echoes', icon: '🌒', name: 'Abyssal Echoes', line: 'Guardians know your tricks, and darkness weighs heavier on the mind.', omens: ['forewarned', 'thin_mind'] },
  { id: 'glass_and_oil', icon: '🕯️', name: 'Glass and Oil', line: 'Half the healing, twice as dark beyond the beam.', omens: ['scarce_healing', 'into_darkness'] },
  { id: 'crimson_company', icon: '⚡', name: 'Crimson Company', line: 'Every fifth foe is tempered, and every hunter sees farther.', omens: ['hostile_champions', 'keen_hunters'] },
  { id: 'quiet_torch', icon: '🌑', name: 'The Quiet Torch', line: 'Lean shelves and creatures drawn to every flicker.', omens: ['lean_markets', 'restless_dark'] },
];

/** Weeks since a fixed Monday; ISO years have 52 or 53, so counting by year and week would stumble at the turn. */
function weekNumber(period: string): number {
  const [, y, w] = /^(\d{4})-W(\d{2})$/.exec(period) ?? [];
  const jan4 = Date.UTC(Number(y), 0, 4);
  const monday = jan4 - ((new Date(jan4).getUTCDay() || 7) - 1) * 86400000;
  return Math.round((monday + (Number(w) - 1) * 7 * 86400000 - Date.UTC(2024, 0, 1)) / (7 * 86400000));
}

export function weeklyTheme(period: string): WeeklyTheme {
  if (!/^\d{4}-W\d{2}$/.test(period) || period < THEMES_FROM) return WEEKLY_THEMES[0];
  // a step that shares no factor with the length: every theme once in a cycle, never the same twice together
  return WEEKLY_THEMES[(weekNumber(period) * 5) % WEEKLY_THEMES.length];
}
