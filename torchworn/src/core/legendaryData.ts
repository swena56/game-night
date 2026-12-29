/**
 * Legendary artifacts (content expansion, section 4): the data. Pure (no imports), so content.ts can merge the item
 * templates into ITEM_TEMPLATES and the rules (legendaries.ts) can read the definitions without an import cycle.
 *
 * Each legendary changes how a run is played rather than adding a number, and each has a cost. They are carried, not
 * equipped (like the Ember Censer), one of each per run: four are the trophies of the region guardians, five lie in a
 * hidden chamber, one per region (secretChambers.ts).
 */
export type LegendaryId =
  | 'artifact_stormglass'
  | 'artifact_gloamreaver'
  | 'artifact_governor'
  | 'artifact_prism'
  | 'artifact_emberbox'
  | 'artifact_brinkdancer'
  | 'artifact_mirrorcloth'
  | 'artifact_emberwake'
  | 'artifact_ascetic';

export type LegendarySource = { boss: 'mire_sovereign' | 'razor_phantom' | 'ironclad_colossus' | 'sovereign_auric' } | { chamber: 'sewers' | 'prison' | 'caves' | 'metropolis' | 'halls' };

export interface LegendaryDef {
  id: LegendaryId;
  name: string;
  icon: string;
  color: string;
  /** What it does, in one or two plain sentences. */
  power: string;
  /** What it costs. */
  cost: string;
  /** Lore: who made it, or who carried it. */
  lore: string;
  /** The build or habit it pulls a run towards (codex). */
  playstyle: string;
  source: LegendarySource;
  /** Recharging artifacts: charges and turns per charge. */
  charges?: { max: number; turnsPerCharge: number };
}

export const LEGENDARY_DEFS: readonly LegendaryDef[] = [
  {
    id: 'artifact_stormglass',
    name: 'Stormglass Phial',
    icon: '⚗️',
    color: '#7dd3fc',
    power: 'Charged water never hurts you. While you stand in water, every melee hit jolts the whole pool.',
    cost: 'The glass is brittle: −1 armor.',
    lore: 'The Mire Sovereign grew around this phial. The Sluice Wardens filled it with a storm to keep the cisterns clean; it kept the storm and drank the wardens.',
    playstyle: 'Fight in the water. Lure packs into pools and let every swing carry.',
    source: { boss: 'mire_sovereign' },
  },
  {
    id: 'artifact_gloamreaver',
    name: 'Gloamreaver Sigil',
    icon: '🌘',
    color: '#818cf8',
    power: 'Your blows deal +35% to foes in the dark: 3 or more tiles away, or anyone while your torch is Low or Doused.',
    cost: 'Up close under a Bright torch you deal 10% less.',
    lore: "Vex wore it under the Warden's badge. It is the mark the night-watch gave those who walked the cells without a lamp, and it never forgave the light.",
    playstyle: 'Keep the torch low and strike from range or from the shadows.',
    source: { boss: 'razor_phantom' },
  },
  {
    id: 'artifact_governor',
    name: "Colossus Governor",
    icon: '⚙️',
    color: '#fbbf24',
    power: 'Once per floor, a blow that would drop you below a quarter of your health is halved, and you gain 3 turns of shielding.',
    cost: 'The flywheel is heavy: you move 8% slower.',
    lore: 'The brass regulator that kept the Ironclad Colossus from shaking itself apart. Without it the machine forgot its purpose; with it, so might you.',
    playstyle: 'Take risks: it buys one second chance each floor.',
    source: { boss: 'ironclad_colossus' },
  },
  {
    id: 'artifact_prism',
    name: "Auric's Prism",
    icon: '🔺',
    color: '#f0abfc',
    power: 'Every wand bolt that hits splits: half its damage leaps to the nearest other foe within 3 tiles (it never splits again).',
    cost: 'The prism drinks the light: your wands recharge 25% slower.',
    lore: '"Auric wanted a wand that never runs dry." This is what the Rodwright made instead: one that never wastes a bolt.',
    playstyle: 'A wand build: fewer zaps, each one hitting two foes.',
    source: { boss: 'sovereign_auric' },
  },
  {
    id: 'artifact_emberbox',
    name: "Pilgrim's Ember Box",
    icon: '🧰',
    color: '#fb923c',
    power: 'When your torch would gutter out, the ember inside relights it to 150 oil.',
    cost: 'One ember. It rekindles only after 500 turns.',
    lore: 'Sealed tight so no glow leaks through the seams. The ash pilgrims carried one each, and none of them came home in the dark.',
    playstyle: 'Push deeper on a thin torch: it is a safety net, not a lamp.',
    source: { chamber: 'sewers' },
    charges: { max: 1, turnsPerCharge: 500 },
  },
  {
    id: 'artifact_brinkdancer',
    name: 'Brinkdancer Sash',
    icon: '🎗️',
    color: '#f43f5e',
    power: 'You deal +12% damage for each foe next to you beyond the first (up to +36%).',
    cost: 'A sash is not armor: −1 armor.',
    lore: 'Pit-fighters in the Gaol tied red silk to their wrists so the crowd could follow them. The ones who lived wore it as a sash.',
    playstyle: 'Wade into the middle of a pack, on purpose.',
    source: { chamber: 'prison' },
  },
  {
    id: 'artifact_emberwake',
    name: 'Emberwake Lantern',
    icon: '🏮',
    color: '#f97316',
    power: 'Every foe you slay feeds your torch 12 oil (at most 120 per floor).',
    cost: 'Its flame is hungry: your torch burns 15% faster.',
    lore: 'An Ember Choir lantern. They said a life is only fuel that has not burned yet. The lantern agrees.',
    playstyle: 'Keep killing to keep the light. Hesitate, and it eats your oil.',
    source: { chamber: 'halls' },
  },
  {
    id: 'artifact_mirrorcloth',
    name: 'Mirrorcloth Mantle',
    icon: '🪞',
    color: '#e2e8f0',
    power: 'One in four magic bolts fired at you is turned back on the caster.',
    cost: 'It catches the light: while your torch is Bright, foes notice you from 1 tile further.',
    lore: "Woven from the conservatory's daylight mirrors when the upper gates sealed. It still remembers the sun, and throws it back.",
    playstyle: 'Stand and face the casters instead of hiding from them.',
    source: { chamber: 'metropolis' },
  },
  {
    id: 'artifact_ascetic',
    name: "Hermit's Begging Bowl",
    icon: '🥣',
    color: '#a8a29e',
    power: 'You grow hungry 40% slower.',
    cost: 'Food and potions heal you 25% less.',
    lore: 'A hermit of the deep caves ate from it once a week and lived forty years. Nobody says he lived well.',
    playstyle: 'Carry less food, and lean on regeneration and care.',
    source: { chamber: 'caves' },
  },
];

export const LEGENDARY_BY_ID: ReadonlyMap<string, LegendaryDef> = new Map(LEGENDARY_DEFS.map((d) => [d.id, d]));

/** Item templates for content.ts (shape matches ItemTemplate). */
export const LEGENDARY_ITEM_TEMPLATES: Record<
  string,
  { templateId: string; name: string; category: 'misc'; stackable: false; maxCharges?: number; value: number; color: string; description: string; alwaysIdentified: true }
> = Object.fromEntries(
  LEGENDARY_DEFS.map((d) => [
    d.id,
    {
      templateId: d.id,
      name: d.name,
      category: 'misc' as const,
      stackable: false as const,
      ...(d.charges ? { maxCharges: d.charges.max } : {}),
      value: 400,
      color: d.color,
      description: `★ Legendary. ${d.power} Cost: ${d.cost} Works while carried.`,
      alwaysIdentified: true as const,
    },
  ])
);
