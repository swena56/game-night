/**
 * Echoes of the Depths: 52 items on top of the first 149. Pure data (type imports only), merged into ITEM_TEMPLATES by
 * content.ts. The rules that use it:
 *   - worn gear: `innate`, a property the pattern itself carries, played by the same engine as every other property
 *     (gearMods.ts, actions/gear.ts), so its limits, rests and floor allowances hold here too
 *   - things that are used: actions/expansion.ts, called by both engines
 *   - where they turn up: expansionLoot.ts. A find takes the place of another of its kind, so there is never more loot
 *
 * Nothing about an innate property is saved on the item: it follows from the template. Base numbers sit a little under
 * the plain weapon or armor of the tier, and the condition earns it back.
 *
 * `exotic` keeps a template out of the pools that draw from the whole catalog (merchant tables, guardian drops, wagers,
 * exchanges): these are found where the table below says and nowhere else.
 */
import type { AffixDef, GearTheme, StatMod, TriggerMod } from './affixData';
import type { ItemCategory, RegionId } from './types';
import type { MerchantKind } from './economy';

export interface ExpansionItem {
  id: string;
  name: string;
  category: ItemCategory;
  /** Regions whose floors it turns up on. Empty: only sold. */
  regions: readonly RegionId[];
  /** Merchants who may have it on the table. */
  sold: readonly MerchantKind[];
  value: number;
  color: string;
  description: string;
  tier?: number;
  strReq?: number;
  dmg?: readonly [number, number];
  dr?: readonly [number, number];
  acc?: number;
  delay?: number;
  charges?: number;
  innate?: { name: string; icon: string; theme: GearTheme; text: string; drawback?: string; stats?: readonly StatMod[]; triggers?: readonly TriggerMod[] };
}

const STR = [0, 10, 12, 14, 16, 18];
const GEAR_VALUE = [0, 20, 45, 80, 135, 200];
type Innate = NonNullable<ExpansionItem['innate']>;

function weapon(id: string, name: string, tier: number, regions: readonly RegionId[], sold: readonly MerchantKind[], color: string, dmg: readonly [number, number], acc: number, delay: number, lore: string, innate: Innate): ExpansionItem {
  return { id, name, category: 'weapon', tier, regions, sold, value: GEAR_VALUE[tier], color, strReq: STR[tier], dmg, acc, delay, description: `${lore} ${innate.text}`, innate };
}
function armor(id: string, name: string, tier: number, regions: readonly RegionId[], sold: readonly MerchantKind[], color: string, dr: readonly [number, number], lore: string, innate: Innate): ExpansionItem {
  return { id, name, category: 'armor', tier, regions, sold, value: GEAR_VALUE[tier], color, strReq: STR[tier], dr, description: `${lore} ${innate.text}${innate.drawback ? ` ${innate.drawback}` : ''}`, innate };
}
function ring(id: string, name: string, regions: readonly RegionId[], sold: readonly MerchantKind[], value: number, color: string, lore: string, innate: Innate): ExpansionItem {
  return { id, name, category: 'ring', regions, sold, value, color, description: `${lore} ${innate.text}`, innate };
}
function used(id: string, name: string, category: ItemCategory, regions: readonly RegionId[], sold: readonly MerchantKind[], value: number, color: string, description: string, more: Partial<ExpansionItem> = {}): ExpansionItem {
  return { id, name, category, regions, sold, value, color, description, ...more };
}

export const EXPANSION_ITEMS: readonly ExpansionItem[] = [
  // ---- weapons: axes ---------------------------------------------------------------------------------------------
  weapon('axe_sluice', 'Sluice Axe', 2, ['sewers'], [], '#5f9ea0', [2, 11], 1.25, 1, 'A gatekeeper\'s axe with a drain cut through the blade.',
    { name: 'Undertow', icon: '🌊', theme: 'elemental', text: '+30% damage while you stand in water.', stats: [{ stat: 'damage', n: 1.3, when: { heroInWater: true } }] }),
  weapon('axe_warrant', 'Warrant Axe', 3, ['prison'], [], '#9a8f84', [3, 16], 1.15, 1, 'It opened cells when the paperwork was late.',
    { name: 'Break the Seal', icon: '🪓', theme: 'heavy', text: 'Every third hit sunders the foe\'s armor for 3 turns.', triggers: [{ on: 'hit', every: 3, do: [{ kind: 'foe_status', status: 'sundered', turns: 3, power: 1 }] }] }),
  weapon('axe_shoring', 'Shoring Axe', 4, ['caves'], [], '#b08d57', [4, 21], 1.12, 1, 'For cutting pit props, with rock at your back.',
    { name: 'Back to the Rock', icon: '⛰️', theme: 'defence', text: '+25% damage while a wall is right beside you.', stats: [{ stat: 'damage', n: 1.25, when: { byWall: true } }] }),
  weapon('axe_great_cinder', 'Cinder Greataxe', 5, ['halls'], [], '#e2703a', [5, 26], 1, 1, 'The edge never quite went out.',
    { name: 'Reaper\'s Ring', icon: '🔥', theme: 'heavy', text: 'With two or more foes beside you, a hit also strikes everything beside its target for 35%. Rests 2 turns.', triggers: [{ on: 'hit', when: { crowded: true }, rest: 2, do: [{ kind: 'burst', share: 0.35 }] }] }),
  // ---- weapons: spears -------------------------------------------------------------------------------------------
  weapon('spear_weir', 'Weir Spear', 2, ['sewers'], [], '#7fb7be', [2, 18], 1, 1.5, 'Barbed for whatever comes up through the grating.',
    { name: 'Fisher\'s Patience', icon: '🐟', theme: 'elemental', text: '+25% damage to a foe standing in water.', stats: [{ stat: 'damage', n: 1.25, when: { foeInWater: true } }] }),
  weapon('pike_turnkey', 'Turnkey\'s Pike', 3, ['prison'], [], '#8b929c', [3, 26], 1, 1.5, 'Held through the bars, from behind a door.',
    { name: 'Behind the Door', icon: '🛡️', theme: 'defence', text: '+25% damage while you have any shielding.', stats: [{ stat: 'damage', n: 1.25, when: { shielded: true } }] }),
  weapon('glaive_caver', 'Caver\'s Glaive', 4, ['caves'], [], '#a3b18a', [4, 33], 1, 1.5, 'A long blade for short tempers in low tunnels.',
    { name: 'Meet the Rush', icon: '🔱', theme: 'precision', text: 'A hit on a foe that is winding up also cripples it for 2 turns. Rests 6 turns.', triggers: [{ on: 'hit', when: { foeWindup: true }, rest: 6, do: [{ kind: 'foe_status', status: 'crippled', turns: 2, power: 1 }] }],
      stats: [{ stat: 'accuracy', n: 1.2, when: { foeWindup: true } }] }),
  weapon('spear_rime', 'Rimewater Spear', 5, ['metropolis'], [], '#9fd8ef', [5, 40], 1, 1.5, 'Drawn from a fountain that froze with the city.',
    { name: 'Slow Water', icon: '❄️', theme: 'elemental', text: 'Every third hit chills the foe for 3 turns.', triggers: [{ on: 'hit', every: 3, do: [{ kind: 'foe_status', status: 'slow', turns: 3, power: 1 }] }] }),
  // ---- weapons: daggers ------------------------------------------------------------------------------------------
  weapon('dagger_gutter', 'Gutter Dagger', 2, ['sewers'], [], '#a9b4a0', [2, 10], 1.1, 1, 'Filed from a drain cover.',
    { name: 'Open Vein', icon: '🩸', theme: 'dark', text: 'A blow the foe never saw coming leaves it bleeding for 4 turns.', triggers: [{ on: 'hit', when: { surprise: true }, do: [{ kind: 'foe_status', status: 'bleeding', turns: 4, power: 2 }] }] }),
  weapon('dirk_confessor', 'Confessor\'s Dirk', 3, ['prison'], [], '#c9b8d8', [3, 14], 1.1, 1, 'Carried into rooms with one chair.',
    { name: 'Just the Two of Us', icon: '🎯', theme: 'precision', text: '+18% critical chance against a foe with no other foe within 2 tiles of it.', stats: [{ stat: 'crit', n: 0.18, when: { foeAlone: true } }] }),
  weapon('dagger_gloamfang', 'Gloamfang Dagger', 5, ['metropolis'], [], '#7a6fb0', [4, 20], 1.1, 1, 'It is only ever half in the room.',
    { name: 'Swallowed Light', icon: '🌘', theme: 'dark', text: 'A kill made in darkness hides you for 3 turns. Rests 20 turns.', triggers: [{ on: 'kill', when: { light: 'dark' }, rest: 20, do: [{ kind: 'self_status', status: 'invisibility', turns: 3, power: 1 }] }] }),
  weapon('dirk_last_word', 'Last Word', 5, ['halls'], [], '#d98ca0', [4, 22], 1.1, 1, 'A dirk with one sentence worn off the blade.',
    { name: 'Unfinished Thought', icon: '👁️', theme: 'mind', text: '+18% critical chance while your sanity is below 50.', drawback: 'The dark costs you 15% more sanity.', stats: [{ stat: 'crit', n: 0.18, when: { sanityBelow: 50 } }, { stat: 'sanityLoss', n: 1.15 }] }),
  // ---- weapons: sold only ----------------------------------------------------------------------------------------
  weapon('mace_tollman', 'Tollman\'s Mace', 4, [], ['armorer'], '#c2a25a', [3, 18], 1.2, 1, 'You pay, or you pay.',
    { name: 'Paid in Full', icon: '🔨', theme: 'heavy', text: 'When shielding soaks a blow, your next hit within 5 turns deals +40%. Rests 5 turns.',
      stats: [{ stat: 'damage', n: 1.4, when: { charged: true } }],
      triggers: [{ on: 'soaked', rest: 5, do: [{ kind: 'charge', turns: 5 }] }, { on: 'hit', when: { charged: true }, spends: true, do: [] }] }),
  weapon('sword_lamplighter', 'Lamplighter\'s Sword', 3, [], ['peddler', 'quartermaster'], '#ffb257', [3, 17], 1, 1, 'A long blade with a wick where the fuller should be.',
    { name: 'Lit Wick', icon: '🔥', theme: 'light', text: 'Standing in light, every fourth hit sets the foe alight for 3 turns, for 5 oil.', triggers: [{ on: 'hit', every: 4, when: { light: 'lit' }, oil: 5, do: [{ kind: 'foe_status', status: 'burning', turns: 3, power: 2 }] }] }),

  // ---- armor -----------------------------------------------------------------------------------------------------
  armor('armor_eelskin', 'Eelskin Coat', 2, ['sewers'], [], '#4f7f78', [0, 3], 'Supple, slick, and never quite dry.',
    { name: 'Slip the Grip', icon: '🐍', theme: 'elemental', text: 'Standing in water: +20% evasion, and fire, gas and shocks hurt a quarter less.', stats: [{ stat: 'dodge', n: 1.2, when: { heroInWater: true } }, { stat: 'hazard', n: 0.75 }] }),
  armor('armor_gaoler', 'Gaoler\'s Riot Coat', 3, ['prison'], [], '#7d7468', [0, 5], 'Quilted for the day every door opened at once.',
    { name: 'Hold the Corridor', icon: '🛡️', theme: 'defence', text: 'With two or more foes beside you, blows hurt 15% less.', stats: [{ stat: 'taken', n: 0.85, when: { crowded: true } }] }),
  armor('armor_shorer', 'Shorer\'s Harness', 4, ['caves'], [], '#a07d4f', [0, 7], 'Iron ribs that brace against the rock.',
    { name: 'Pit Prop', icon: '⛰️', theme: 'defence', text: 'With a wall right beside you, heavy blows hurt 25% less.', stats: [{ stat: 'taken', n: 0.75, when: { byWall: true, heavyBlow: true } }] }),
  armor('armor_glassweave', 'Glassweave Robe', 5, ['metropolis'], [], '#bfe3f0', [0, 7], 'Court dress for someone who never expected to be hit.',
    { name: 'Clear Channel', icon: '✨', theme: 'elemental', text: 'Your wands and spells hit 18% harder.', drawback: 'Blows hurt you 8% more.', stats: [{ stat: 'spell', n: 1.18 }, { stat: 'taken', n: 1.08 }] }),
  armor('armor_ashwalker', 'Ashwalker\'s Plate', 5, ['halls'], [], '#8a7f7a', [0, 9], 'A pilgrim\'s plate, fired twice.',
    { name: 'Twice Fired', icon: '🌋', theme: 'defence', text: 'Fire, gas, traps and shocks hurt half as much.', stats: [{ stat: 'hazard', n: 0.5 }] }),
  armor('armor_tollkeeper', 'Tollkeeper\'s Mail', 4, [], ['armorer'], '#c9a94f', [0, 7], 'Every link has a price stamped on it.',
    { name: 'Exact Change', icon: '⚖️', theme: 'defence', text: 'When shielding soaks a blow, the attacker beside you takes back up to 4 of it. Rests 2 turns.', triggers: [{ on: 'soaked', rest: 2, do: [{ kind: 'answer', max: 4 }] }] }),
  armor('armor_unlit', 'Unlit Shroud', 5, [], ['lampless'], '#3f3a5c', [0, 7], 'It was given up. Nobody says by whom.',
    { name: 'Nobody There', icon: '🌑', theme: 'dark', text: 'In darkness: +20% evasion. Foes notice you from 1 tile less.', drawback: 'In real light, blows hurt you 10% more.', stats: [{ stat: 'dodge', n: 1.2, when: { light: 'dark' } }, { stat: 'notice', n: -1 }, { stat: 'taken', n: 1.1, when: { light: 'lit' } }] }),

  // ---- rings (perLevel: what each + adds) -------------------------------------------------------------------------
  ring('ring_tidewater', 'Ring of Tidewater', ['sewers'], [], 110, '#4bb3c4', 'A band of green bronze that sweats.',
    { name: 'Tidewater', icon: '🌊', theme: 'elemental', text: 'Standing in water: +15% accuracy and +10% evasion, 4% more per level.', stats: [{ stat: 'accuracy', n: 1.15, perLevel: 0.04, when: { heroInWater: true } }, { stat: 'dodge', n: 1.1, perLevel: 0.04, when: { heroInWater: true } }] }),
  ring('ring_oathkeeper', 'Ring of the Oathkeeper', ['prison'], [], 130, '#b9c3d6', 'Worn by the ones who stayed at the door.',
    { name: 'Oathkeeper', icon: '🛡️', theme: 'defence', text: 'While you have any shielding: +10% damage, 4% more per level.', stats: [{ stat: 'damage', n: 1.1, perLevel: 0.04, when: { shielded: true } }] }),
  ring('ring_tremor', 'Ring of Tremors', ['caves'], [], 130, '#b48a5a', 'It hums before the roof does.',
    { name: 'Tremorsense', icon: '〰️', theme: 'defence', text: 'Charged blows, and blows from elites and guardians, hurt 12% less, 3% more per level.', stats: [{ stat: 'taken', n: 0.88, perLevel: -0.03, when: { heavyBlow: true } }] }),
  ring('ring_hoarfrost', 'Ring of Hoarfrost', ['metropolis'], [], 140, '#a7dcf5', 'The cold in it is a memory of a street.',
    { name: 'Hoarfrost', icon: '❄️', theme: 'elemental', text: '+12% damage to foes that are chilled or standing in water, 4% more per level.', stats: [{ stat: 'damage', n: 1.12, perLevel: 0.04, when: { foeWetOrChilled: true } }] }),
  ring('ring_last_candle', 'Ring of the Last Candle', ['halls'], ['archivist'], 140, '#ffd59a', 'A wick coiled where a stone should sit.',
    { name: 'Last Candle', icon: '🕯️', theme: 'mind', text: 'The dark costs you 15% less sanity, 5% more per level. Once a floor, when your torch goes out, you steady yourself: +12 sanity.', stats: [{ stat: 'sanityLoss', n: 0.85, perLevel: -0.05 }], triggers: [{ on: 'torch_out', perFloor: 1, do: [{ kind: 'sanity', n: 12 }] }] }),
  ring('ring_broker', 'Broker\'s Ring', [], ['curio'], 150, '#d4b06a', 'It has been sold eleven times and never worn out.',
    { name: 'Finder\'s Fee', icon: '🪔', theme: 'resource', text: 'Oil goes 10% further when poured, 4% more per level. Finding something hidden gives 12 oil, twice a floor.', stats: [{ stat: 'oilGain', n: 1.1, perLevel: 0.04 }], triggers: [{ on: 'discover', perFloor: 2, do: [{ kind: 'oil', n: 12 }] }] }),

  // ---- wands -----------------------------------------------------------------------------------------------------
  used('wand_tides', 'Wand of Tides', 'wand', ['sewers', 'caves'], [], 95, '#3aa6c9', 'A weak bolt that leaves a pool where it lands for 20 turns, putting out fire there. Whoever stands in it is wet: lightning and frost do the rest.', { charges: 3 }),
  used('wand_briars', 'Wand of Briars', 'wand', ['caves', 'metropolis'], [], 95, '#6b8f3a', 'Thorns hold the foe in place for 2 turns, then drag at it for 6. A foe still dragging can not be held again.', { charges: 3 }),
  used('wand_dawn', 'Wand of First Light', 'wand', ['prison', 'halls'], [], 100, '#ffe08a', 'A bolt of clean light. It leaves a glow for 10 turns, and burns the undead and the hollow half as hard again.', { charges: 3 }),
  used('wand_hush', 'Wand of Hush', 'wand', [], ['arcanist'], 115, '#9aa3c7', 'A bolt with no sound in it. It breaks whatever a foe is winding up (guardians excepted) and leaves its blows a quarter weaker for 3 turns. Nothing hears you cast it.', { charges: 2 }),

  // ---- potions ---------------------------------------------------------------------------------------------------
  used('potion_stoneblood', 'Draught of Stoneblood', 'potion', ['caves', 'halls'], ['alchemist'], 45, '#a08a78', 'Your skin hardens for 15 turns, and so do your knees: you walk at half speed for the first 5.'),
  used('potion_lanternwine', 'Lanternwine', 'potion', ['prison', 'metropolis'], ['alchemist', 'peddler'], 45, '#ffc864', 'Light you can drink: +15 sanity, and for 25 turns your torch reaches two tiles farther.'),
  used('potion_undertow', 'Bottled Undertow', 'potion', ['sewers', 'caves'], ['alchemist'], 40, '#3f8fb0', 'Drink it or throw it: water covers the ground around for 20 turns, putting out fire and washing away gas. Drunk, it also rinses off burning, poison and acid.'),
  used('potion_dusk', 'Draught of Dusk', 'potion', ['metropolis', 'halls'], ['lampless'], 50, '#6c5f9c', 'You fade for 6 turns, or 12 if you drink it standing in darkness.'),

  // ---- scrolls ---------------------------------------------------------------------------------------------------
  used('scroll_stillness', 'Scroll of Stillness', 'scroll', ['prison', 'caves', 'metropolis'], ['archivist'], 50, '#c7d2e8', 'Every foe in sight loses what it was winding up and is slowed for 3 turns. Guardians are slowed, no more.'),
  used('scroll_rekindling', 'Scroll of Rekindling', 'scroll', [], ['archivist', 'arcanist'], 60, '#ffb48a', 'Worn properties that are resting wake at once, and your emptiest wand regains a charge.'),
  used('scroll_way_back', 'Scroll of the Way Back', 'scroll', ['sewers', 'metropolis', 'halls'], ['archivist'], 45, '#d9c7a0', 'Sets you down by the stairs you came in on, wherever you are on the floor.'),

  // ---- thrown (belt pouch: no slot) ------------------------------------------------------------------------------
  used('throwing_hatchet', 'Throwing Hatchet', 'thrown', ['prison', 'caves', 'metropolis', 'halls'], ['quartermaster', 'armorer'], 16, '#a8a29e', 'Heavier than a knife. A hit sunders armor for 2 turns.', { tier: 2, strReq: 12, dmg: [3, 9] }),
  used('flash_powder', 'Flash Powder', 'thrown', ['prison', 'metropolis'], ['peddler', 'quartermaster'], 24, '#fff2b0', 'Bursts white: foes within 1 tile are blinded for 3 turns and lose track of you. Guardians only blink.'),
  used('chain_net', 'Chain Net', 'thrown', ['prison', 'halls'], ['armorer', 'quartermaster'], 24, '#8e959f', 'Opens as it flies: foes within 1 tile are crippled for 4 turns.'),
  used('grave_salt_pouch', 'Pouch of Grave Salt', 'thrown', ['prison', 'metropolis', 'halls'], ['alchemist', 'archivist'], 22, '#e7e2d4', 'Bursts over 1 tile: strips shields and hardened hide from foes, and burns the undead and the hollow.'),
  used('firepot', 'Lamplighter\'s Firepot', 'thrown', ['sewers', 'caves', 'halls'], ['quartermaster', 'peddler'], 26, '#e2703a', 'A pot of oil with a lit wick. It breaks into fire over 1 tile. Stand back.'),

  // ---- torch oils: 300 oil, and an effect while they burn ---------------------------------------------------------
  used('oil_gravewax', 'Jar of Gravewax Oil', 'fuel', ['metropolis', 'halls'], ['archivist', 'quartermaster'], 90, '#cbbf9f', 'Burns low and even (+300 oil). For 40 turns the dark costs you 40% less sanity.'),
  used('oil_hunters', 'Tin of Hunter\'s Tallow', 'fuel', ['caves', 'metropolis'], ['peddler', 'quartermaster'], 90, '#8f7a52', 'A close, smokeless flame (+300 oil). For 40 turns foes notice your torch from 2 tiles less.'),
  used('oil_spitfire', 'Vial of Spitfire Oil', 'fuel', ['prison', 'halls'], ['alchemist'], 90, '#ff6a3d', 'It spits (+300 oil). For 40 turns, every 4th turn, sparks set the foes beside you alight.'),

  // ---- seeds (belt pouch: no slot) -------------------------------------------------------------------------------
  used('seed_lanternmoss', 'Lanternmoss Seed', 'seed', ['sewers', 'prison', 'metropolis'], ['alchemist'], 15, '#d8f08a', 'Eat it: your torch reaches farther for 12 turns. Throw it: it glows for 15 turns and shows what is hidden close by.'),
  used('seed_gritwort', 'Gritwort Seed', 'seed', ['caves', 'halls'], ['alchemist'], 15, '#b9a58c', 'Eat it: a small shield, and your legs come free of whatever holds them. Throw it: its burrs sunder the foes beside where it lands.'),
  used('seed_hushbell', 'Hushbell Seed', 'seed', ['prison', 'metropolis', 'halls'], ['alchemist'], 15, '#b7a6dc', 'Eat it: +10 sanity. Throw it: foes beside where it lands hit a quarter less hard for 5 turns.'),

  // ---- artifacts: charged, and they share one breath (ARTIFACT_BREATH) ---------------------------------------------
  used('artifact_tidestone', 'Tidestone', 'misc', ['sewers', 'caves'], ['curio'], 190, '#3aa6c9', 'Knock on it: water rises around you for 20 turns and foes beside you lose their footing (crippled, 3 turns). A charge every 60 turns.', { charges: 2 }),
  used('artifact_dusk_mirror', 'Dusk Mirror', 'misc', ['metropolis', 'halls'], ['curio'], 200, '#8d84c9', 'Look past yourself: you change places with the nearest foe in sight. Guardians and the very large do not budge. A charge every 90 turns.', { charges: 1 }),
  used('artifact_votive', 'Keeper\'s Votive', 'misc', ['prison', 'halls'], ['curio', 'lampless'], 190, '#ffcf8f', 'Feed it 60 oil: it gives back a shield (8, and 1 more per level), and foes beside you shy from the flare for 2 turns. A charge every 80 turns.', { charges: 1 }),
];

export const EXPANSION_BY_ID: ReadonlyMap<string, ExpansionItem> = new Map(EXPANSION_ITEMS.map((d) => [d.id, d]));

/** The property a pattern carries by itself, as the property engine reads it. */
export const INNATES: ReadonlyMap<string, AffixDef> = new Map(
  EXPANSION_ITEMS.flatMap((d) => (d.innate ? [[d.id, { id: `innate:${d.id}`, slot: d.category as AffixDef['slot'], tier: 'innate', ...d.innate }]] : [])) as [string, AffixDef][]
);
/** By property id, for anything that hears about a trigger. */
export const INNATE_BY_AFFIX: ReadonlyMap<string, AffixDef> = new Map([...INNATES.values()].map((d) => [d.id, d]));

const STACKS: ReadonlySet<ItemCategory> = new Set<ItemCategory>(['potion', 'scroll', 'thrown', 'fuel', 'seed']);
const HIDDEN: ReadonlySet<ItemCategory> = new Set<ItemCategory>(['weapon', 'armor', 'ring']);

export const EXPANSION_ITEM_TEMPLATES = Object.fromEntries(
  EXPANSION_ITEMS.map((d) => [d.id, {
    templateId: d.id,
    name: d.name,
    category: d.category,
    stackable: STACKS.has(d.category),
    value: d.value,
    color: d.color,
    description: d.description,
    exotic: true as const,
    ...(d.tier ? { tier: d.tier } : {}),
    ...(d.strReq ? { strReq: d.strReq } : {}),
    ...(d.dmg ? { minDmg: d.dmg[0], maxDmg: d.dmg[1] } : {}),
    ...(d.acc ? { accuracyMod: d.acc, delayMod: d.delay ?? 1 } : {}),
    ...(d.dr ? { minDr: d.dr[0], maxDr: d.dr[1] } : {}),
    ...(d.charges ? { maxCharges: d.charges } : {}),
    // what is drunk, read, thrown or poured is labelled; worn gear is identified like any other
    ...(HIDDEN.has(d.category) ? {} : { alwaysIdentified: true as const }),
  }])
);

/** How long a pool made by an item stands before it drains. */
export const PUDDLE_TURNS = 20;
/** After one charged artifact of this set is used, turns before any of them can be used again. */
export const ARTIFACT_BREATH = 12;
/** Turns per charge. Only the first copy of each in the pack gathers. */
export const EXOTIC_RECHARGE: Readonly<Record<string, number>> = { artifact_tidestone: 60, artifact_dusk_mirror: 90, artifact_votive: 80 };
export const VOTIVE_OIL = 60;
/** Artifacts the player sets off from the pack, for every screen that offers it. */
export const ACTIVATED_ARTIFACTS: ReadonlySet<string> = new Set(['artifact_hourglass', 'artifact_horn', 'artifact_bell', ...Object.keys(EXOTIC_RECHARGE)]);
