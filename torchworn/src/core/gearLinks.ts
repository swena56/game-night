/**
 * Which pieces of gear work together, and which get in each other's way. Nothing here is a list of combinations: each
 * property says what it makes (foes on fire, a charge, shielding…) and what it needs, both read off its own data in
 * affixData.ts, and a link is one piece making what another needs. A new property joins in by itself.
 *
 * Pure, and only for telling the player: no rule asks it anything. What is hidden (an unidentified piece) stays hidden.
 */
import { slotsFor, wornItems } from './equipment';
import { AFFIX_BY_ID, pactOf, type AffixDef, type GearCond, type StatMod } from './affixData';
import { INNATES } from './expansionItems';
import { weaponFamily } from './loot';
import type { Hero, Item, StatusKind } from './types';

export type Token = 'burning' | 'chill' | 'poison' | 'wound' | 'shield' | 'charge' | 'light' | 'dark' | 'frayed' | 'composed' | 'unaware' | 'crit' | 'curse' | 'cast' | 'draught' | 'roused';

/** "Blazing (weapon) sets foes alight", and what to say when nothing does. */
const WORDS: Record<Token, { makes: string; lacks: string }> = {
  burning: { makes: 'sets foes alight', lacks: 'something that sets foes alight' },
  chill: { makes: 'chills or pins foes', lacks: 'something that chills or pins foes' },
  poison: { makes: 'poisons foes', lacks: 'something that poisons foes' },
  wound: { makes: 'wounds foes', lacks: 'something that makes foes bleed, sunders or pins them' },
  shield: { makes: 'gives you shielding', lacks: 'something that gives you shielding' },
  charge: { makes: 'charges you', lacks: 'something that charges you' },
  light: { makes: 'leaves light behind', lacks: '' },
  dark: { makes: 'favours the dark', lacks: '' },
  frayed: { makes: 'wears your mind down', lacks: '' },
  composed: { makes: 'steadies your mind', lacks: '' },
  unaware: { makes: 'helps you go unseen', lacks: '' },
  crit: { makes: 'lands critical hits', lacks: 'something that lands critical hits' },
  curse: { makes: 'is cursed or bound by a pact', lacks: 'a cursed piece, or one with a pact' },
  cast: { makes: 'is there to cast with', lacks: 'a wand, staff or psalter' },
  draught: { makes: 'are there to use', lacks: '' },
  roused: { makes: 'rouses you', lacks: 'something that rouses you' },
};

const OF_STATUS: Partial<Record<StatusKind, Token>> = {
  burning: 'burning', slow: 'chill', rooted: 'chill', poison: 'poison', corrosion: 'poison',
  bleeding: 'wound', paralysis: 'wound', crippled: 'wound', terror: 'wound', sundered: 'wound', invisibility: 'unaware',
};

/** Does more of this number help the wearer? Everything else is better lower. */
const MORE_IS_WORSE = new Set<StatMod['stat']>(['taken', 'burn', 'hazard', 'sanityLoss', 'hollow', 'flatTaken', 'noise', 'notice']);
const ADDS = new Set<StatMod['stat']>(['crit', 'critBonus', 'life', 'phase', 'thorns', 'flatTaken', 'noise', 'notice', 'deathward', 'unbound']);
const helps = (s: StatMod) => (s.n > (ADDS.has(s.stat) ? 0 : 1)) !== MORE_IS_WORSE.has(s.stat);

function needsOf(c: GearCond | undefined): Token[] {
  if (!c) return [];
  const out: Token[] = [];
  if (c.light) out.push(c.light === 'lit' ? 'light' : 'dark');
  if (c.sanityBelow !== undefined) out.push('frayed');
  if (c.sanityFrom !== undefined) out.push('composed');
  if (c.charged) out.push('charge');
  if (c.fervor) out.push('roused');
  if (c.nearFire) out.push('burning');
  if (c.shielded) out.push('shield');
  if (c.cursesWorn) out.push('curse');
  if (c.surprise) out.push('unaware');
  if (c.foeWetOrChilled) out.push('chill');
  for (const s of c.foeStatus ?? []) if (OF_STATUS[s]) out.push(OF_STATUS[s]!);
  return out;
}

const ON: Partial<Record<string, Token>> = { soaked: 'shield', cast: 'cast', crit: 'crit', consume: 'draught', sow: 'draught', enter_dark: 'dark', mind_worse: 'frayed' };

interface Reading { makes: ReadonlySet<Token>; needs: ReadonlySet<Token>; cuts: { heal: boolean; loud: boolean; noticed: boolean }; heals: boolean; spends: boolean }
const readings = new Map<AffixDef, Reading>();

/** What a property makes and needs, from its data. */
export function readProperty(d: AffixDef): Reading {
  const had = readings.get(d);
  if (had) return had;
  const makes = new Set<Token>();
  const needs = new Set<Token>();
  const cuts = { heal: false, loud: false, noticed: false };
  let heals = false;
  if (d.tier === 'pact') makes.add('curse');
  for (const s of d.stats ?? []) {
    if (helps(s)) for (const t of needsOf(s.when)) needs.add(t);
    if (s.stat === 'crit') makes.add('crit');
    if (s.stat === 'life') heals = true;
    if (s.stat === 'mend' && s.n < 1) cuts.heal = true;
    if (s.stat === 'noise' && s.n > 0) cuts.loud = true;
    if (s.stat === 'noise' && s.n < 0) makes.add('unaware');
    if (s.stat === 'notice' && s.n > 0) cuts.noticed = true;
    if ((s.stat === 'sanityLoss' && s.n > 1) || (s.stat === 'sanityGain' && s.n < 1)) makes.add('frayed');
    if (s.stat === 'sanityLoss' && s.n < 1) makes.add('composed');
  }
  for (const t of d.triggers ?? []) {
    for (const n of needsOf(t.when)) needs.add(n);
    if (ON[t.on]) needs.add(ON[t.on]!);
    for (const e of t.do) {
      if ('status' in e && e.status && OF_STATUS[e.status] && e.kind !== 'deepen') makes.add(OF_STATUS[e.status]!);
      if (e.kind === 'shield') makes.add('shield');
      if (e.kind === 'charge') makes.add('charge');
      if (e.kind === 'fervor') makes.add('roused');
      if (e.kind === 'glow') makes.add('light');
      if (e.kind === 'freeze') makes.add('chill');
      if (e.kind === 'heal') heals = true;
      if (e.kind === 'sanity') makes.add('composed');
    }
  }
  const r = { makes, needs, cuts, heals, spends: Boolean(d.triggers?.some((t) => t.spends)) };
  readings.set(d, r);
  return r;
}

const MAGIC: Record<string, Token> = {
  blazing: 'burning', chilling: 'chill', venomous: 'poison', thorns: 'wound', camouflage: 'unaware', ember: 'burning', frost: 'chill', venom: 'poison',
};
const CARRIED: Record<string, Token[]> = {
  wand_fireblast: ['cast', 'burning'], wand_frost: ['cast', 'chill'], mages_staff: ['cast'], holy_tome: ['cast'], cloak_of_shadows: ['unaware'],
  potion_shielding: ['draught', 'shield'], potion_liquid_flame: ['draught', 'burning'], potion_frost: ['draught', 'chill'],
  seed_firebloom: ['draught', 'burning'], seed_icecap: ['draught', 'chill'], seed_sorrowmoss: ['draught', 'poison'], caltrops: ['wound'], throwing_bola: ['chill'],
};
const cap = (s: string) => s[0].toUpperCase() + s.slice(1);

interface Part { name: string; makes: ReadonlySet<Token>; def?: AffixDef }
/** Everything on one item that makes or needs something: properties, enchantment, rune, the make itself. */
function partsOf(item: Item): Part[] {
  const out: Part[] = [];
  const own = INNATES.get(item.templateId);
  if (own) out.push({ name: own.name, makes: readProperty(own).makes, def: own });
  for (const id of item.affixes ?? []) {
    const d = AFFIX_BY_ID.get(id);
    if (d) out.push({ name: d.name, makes: readProperty(d).makes, def: d });
  }
  for (const m of [item.enchant, item.glyph, item.socketedRune]) if (m && MAGIC[m]) out.push({ name: cap(m), makes: new Set([MAGIC[m]]) });
  if (item.category === 'weapon' && weaponFamily(item) === 'mace') out.push({ name: item.name, makes: new Set<Token>(['wound']) });
  if (item.cursed && !pactOf(item)) out.push({ name: item.name, makes: new Set<Token>(['curse']) });
  const c = CARRIED[item.templateId] ?? (item.category === 'wand' ? ['cast'] : item.category === 'potion' || item.category === 'scroll' || item.category === 'seed' ? ['draught'] : []);
  if (c.length) out.push({ name: item.name, makes: new Set(c as Token[]) });
  return out;
}

export interface GearLink {
  kind: 'works' | 'clash';
  /** The other piece. */
  with: Item;
  text: string;
  token?: Token;
}

export interface LinkReport {
  links: GearLink[];
  /** What its properties need that nothing worn or carried makes. */
  lacks: string[];
}

function clash(a: AffixDef, b: AffixDef): string | null {
  const [x, y] = [readProperty(a), readProperty(b)];
  if (a === b) return `Both carry ${a.name}: it counts once, a second adds nothing.`;
  const pull = (p: Token, q: Token) => (x.needs.has(p) && y.needs.has(q)) || (x.needs.has(q) && y.needs.has(p));
  if (pull('light', 'dark')) return `${a.name} and ${b.name}: one wants good light, the other darkness. Only one works at a time.`;
  if (pull('frayed', 'composed')) return `${a.name} and ${b.name}: one wants a frayed mind, the other a clear one.`;
  if (x.spends && y.spends) return `${a.name} and ${b.name} share one charge: both raise the blow, but only the first to answer spends it.`;
  for (const [p, q, P, Q] of [[x, y, a, b], [y, x, b, a]] as const) {
    if (p.cuts.heal && q.heals) return `${P.name} cuts what ${Q.name} heals.`;
    if ((p.cuts.loud || p.cuts.noticed) && q.needs.has('unaware')) return `${P.name} gives you away, and ${Q.name} needs foes caught unaware.`;
  }
  return null;
}

/** The other worn pieces and what is carried that could take part; the slot this item would take is left out. */
function company(hero: Pick<Hero, 'equipment' | 'inventory'>, item: Item, known: (i: Item) => boolean): Item[] {
  // with two places for it, what is in them may well stay
  const slots = slotsFor(item);
  const gives = slots.length === 1 ? hero.equipment[slots[0]] : null;
  return [...wornItems(hero).filter((i) => i !== gives), ...hero.inventory.filter((i) => i.category === 'wand' || CARRIED[i.templateId])].filter((i): i is Item => Boolean(i) && i!.id !== item.id && known(i!));
}

/**
 * How this item works with everything else the hero wears and carries, as if it were worn. At most one link for each
 * thing made or needed, worn gear first: enough to decide by, not a table.
 */
export function gearLinks(hero: Pick<Hero, 'equipment' | 'inventory'>, item: Item, known: (i: Item) => boolean = () => true): LinkReport {
  if (!known(item)) return { links: [], lacks: [] };
  const mine = partsOf(item);
  const others = company(hero, item, known).map((it) => ({ it, parts: partsOf(it) }));
  const links: GearLink[] = [];
  const told = new Set<string>();
  const say = (key: string, l: GearLink) => { if (!told.has(key)) { told.add(key); links.push(l); } };
  const worn = wornItems(hero);
  const isWorn = (it: Item) => worn.includes(it) && it.category !== 'misc' && it.category !== 'wand';
  const where = (p: Part, it: Item) => (p.name === it.name ? `Your ${it.name}` : `${p.name} on your ${isWorn(it) ? it.category : it.name}`);
  for (const { it, parts } of others) {
    for (const p of parts) for (const m of mine) {
      if (m.def) for (const t of readProperty(m.def).needs) if (p.makes.has(t)) say(`in:${t}:${m.def.id}`, { kind: 'works', with: it, token: t, text: `${where(p, it)} ${WORDS[t].makes}: ${m.name} makes use of that.` });
      if (p.def) for (const t of readProperty(p.def).needs) if (m.makes.has(t)) say(`out:${t}:${p.def.id}`, { kind: 'works', with: it, token: t, text: `${m.name === item.name ? 'This' : m.name} ${WORDS[t].makes}: ${where(p, it)} makes use of that.` });
      if (m.def && p.def) {
        const c = clash(m.def, p.def);
        // the same quarrel with the same piece is told once, whichever of its properties picks it
        if (c) say(`clash:${it.id}:${p.def.id}:${c.split(':')[1] ?? c.split(' ')[0]}`, { kind: 'clash', with: it, text: c });
        // two things that ask for the same footing pull together without either making it
        else for (const t of ['light', 'dark', 'frayed', 'composed', 'unaware'] as const) {
          if (readProperty(m.def).needs.has(t) && readProperty(p.def).needs.has(t)) say(`same:${t}`, { kind: 'works', with: it, token: t, text: `${m.name} and ${where(p, it)} both want ${SAME[t]}.` });
        }
      }
    }
  }
  const all = new Set([...mine, ...others.flatMap((o) => o.parts)].flatMap((p) => [...p.makes]));
  const lacks = new Set<string>();
  for (const m of mine) {
    if (!m.def || m.def.tier === 'minor') continue;
    const need = [...readProperty(m.def).needs].filter((t) => WORDS[t].lacks);
    // any one of what it can use is enough
    if (need.length && !need.some((t) => all.has(t))) lacks.add(`${m.name} needs ${WORDS[need[0]].lacks}.`);
  }
  return { links: links.sort((a, b) => Number(a.kind === 'clash') - Number(b.kind === 'clash')), lacks: [...lacks] };
}
const SAME = { light: 'good light', dark: 'darkness', frayed: 'a frayed mind', composed: 'a clear mind', unaware: 'foes caught unaware' } as const;

/** Worn gear that this item would work with (never what is only carried): the short mark in lists. */
export function worksWithWorn(hero: Pick<Hero, 'equipment' | 'inventory'>, item: Item, known: (i: Item) => boolean = () => true): Item[] {
  if (!INNATES.has(item.templateId) && !item.affixes?.length && !item.enchant && !item.glyph && !item.socketedRune) return [];
  const worn = wornItems(hero);
  if (worn.includes(item)) return [];
  const l = gearLinks({ equipment: hero.equipment, inventory: [] }, item, known).links;
  return worn.filter((w) => l.some((x) => x.kind === 'works' && x.with === w));
}

export interface PlayChange {
  gains: { name: string; text: string; price?: string }[];
  loses: { name: string; text: string; price?: string }[];
}

/** What putting this on changes about how the hero fights: properties and magic gained and given up, not numbers. */
export function playChange(item: Item, worn: Item | null, magicText: (id: string) => string): PlayChange {
  const list = (i: Item | null) => [
    ...[i ? INNATES.get(i.templateId) : undefined, ...(i?.affixes ?? []).map((a) => AFFIX_BY_ID.get(a))].filter((d): d is AffixDef => Boolean(d) && d!.tier !== 'minor').map((d) => ({ name: d.name, text: d.text, price: d.drawback })),
    ...[i?.enchant, i?.glyph].filter((m): m is NonNullable<typeof m> => Boolean(m)).map((m) => ({ name: cap(m), text: magicText(m) })),
  ];
  const a = list(item);
  const b = list(worn);
  return { gains: a.filter((x) => !b.some((y) => y.name === x.name)), loses: b.filter((x) => !a.some((y) => y.name === x.name)) };
}

/** The limits on a property in a few words, from its data: "every 3 turns · 5 a floor". */
export function limitsOf(d: AffixDef, hero?: Pick<Hero, 'gear'>): string {
  const out: string[] = [];
  for (const [i, t] of (d.triggers ?? []).entries()) {
    const id = i ? `${d.id}#${i}` : d.id;
    const left = hero?.gear?.rest[id] ?? 0;
    if (left > 0) out.push(`ready in ${left} turn${left === 1 ? '' : 's'}`);
    if (t.perFloor && hero) out.push(`${Math.max(0, t.perFloor - (hero.gear?.used[id] ?? 0))} of ${t.perFloor} left on this floor`);
  }
  return out.join(' · ');
}
