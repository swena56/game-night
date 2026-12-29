import type { RegionId } from './types';

export interface RegionalEncounterDef {
  id: string;
  region: RegionId;
  name: string;
  loreSnippet: string;
}

/** The optional miniboss of each region, met in its lair (secretChambers.ts). The regional rooms are in regionalRooms.ts. */
export const REGIONAL_ENCOUNTERS: RegionalEncounterDef[] = [
  { id: 'drowned_bellkeeper', region: 'sewers', name: 'The Drowned Bellkeeper', loreSnippet: 'Once rang the flood warning; still tolls for anyone who disturbs the cistern.' },
  { id: 'the_redactor', region: 'prison', name: 'The Redactor', loreSnippet: 'Strikes out names from the register with a heavy iron stamp.' },
  { id: 'geode_choir', region: 'caves', name: 'The Geode Choir', loreSnippet: 'Their hum vibrates through the bedrock before you open the chamber.' },
  { id: 'tax_hound', region: 'metropolis', name: 'The Tax Hound', loreSnippet: 'Built to weigh tribute to the grain; forgives no shortfall.' },
  { id: 'ash_cartographer', region: 'halls', name: 'The Ash Cartographer', loreSnippet: 'Refuses to surrender the last accurate map of the descent.' },
];

/** The closing scene of a win (#2690): what you carried up, who you put to rest, and whose story you finished. */
export function buildSurfaceReturnScene(opts: {
  heroClass: string;
  relicsCollected: string[];
  minibossesDefeated: string[];
  /** Ids of regional rooms finished on the way down. */
  roomsFinished?: readonly string[];
  /** Regions in which the artisan showed the hero her commission. */
  commission?: number;
  explorerSaved?: boolean;
}): string {
  const lines = [
    opts.relicsCollected.length > 0
      ? `The ${opts.heroClass} comes up into daylight carrying ${opts.relicsCollected.join(', ')}. People stand back to let the light through.`
      : `The ${opts.heroClass} comes up into daylight with empty hands and a great many scars, and nobody asks to see anything else.`,
  ];
  if (opts.minibossesDefeated.length > 0) lines.push(`By evening the whole street knows that ${opts.minibossesDefeated.join(' and ')} will not be heard below again.`);
  const done = new Set(opts.roomsFinished ?? []);
  const told: [string, string][] = [
    ['cistern_memorial', "Six names are read out at the sluice house. An old woman says the sixth one twice. \"Tamsin,\" she says. \"That's my sister.\""],
    ['the_night_shift', 'At dawn you unlock a door, any door, and stand in it a while. It seems right that somebody should.'],
    ['the_last_lift', 'Eleven strangers are waiting at the top of the shaft. "Bera said someone would bring the packs," one of them says.'],
    ['court_of_petitions', "You leave the red petition on the new council's table, open, where nobody can stamp it."],
    ['ash_pilgrim_shelter', 'Two people come up the stair a week behind you, arguing about bread.'],
  ];
  // the deepest story finished is the one that is told
  const last = told.filter(([id]) => done.has(id)).pop();
  if (last) lines.push(last[1]);
  else if (opts.explorerSaved) lines.push('The explorer you found is there before you, and has already told everyone a better version of it.');
  if ((opts.commission ?? 0) >= 3) lines.push('On the last step, where the light changes, a small brass tree is ringing in the draught.');
  return lines.join(' ');
}
