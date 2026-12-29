/**
 * Hidden signs: writing that only one kind of light brings out. Every sign leaves a faint trace that anyone passing can
 * notice, and the trace says what is wrong with the light; holding the right one (or losing the wrong one) reads it.
 *
 *   flame   a strong torch, held close: Bright, with oil in it
 *   fire    a fire that isn't yours: a relit sconce, a brazier, a flare, a candle, burning ground
 *   cold    crystal, fungus or spell light, or a spell loosed beside it; a strong torch drowns it
 *   dark    no light at all
 *   fray    any light, but a mind the dark has been at (sanity between FRAY.min and FRAY.max)
 *
 * All of it is decided by illumination.ts, never by what is drawn. Reading happens by being there, so there is no
 * command for it. A sign is read once, and what it gives was settled when the floor was made.
 */
import { createItemFromTemplate } from './content';
import type { EventBus } from './events';
import { chebyshev, hasLineOfSight } from './fov';
import { illuminationAt, type Illumination, type LightKind } from './illumination';
import { effectiveStance } from './light';
import { hashSeed, SeededRNG } from './rng';
import { restoreSanity, sanityOf } from './sanity';
import { openGround } from './spectral';
import { TileType, type DungeonFloor, type Hero, type Item, type RegionId } from './types';
import { claimedTiles } from './worldPlaces';

export type SeeBy = 'flame' | 'fire' | 'cold' | 'dark' | 'fray';
export type SignGift = 'seams' | 'way' | 'calm' | 'cache' | 'omen';

export interface HiddenSign {
  /** Its journal entry (discoveryLore.ts), which is also its definition's id. */
  id: string;
  x: number;
  y: number;
  gift: SignGift;
  item?: Item;
  /** The trace has been pointed out. */
  hinted?: boolean;
  read?: boolean;
}

export interface SignDef {
  id: string;
  region: RegionId;
  by: SeeBy;
}

export const SIGNS: readonly SignDef[] = [
  { id: 'sign_soot_tally', region: 'sewers', by: 'flame' },
  { id: 'sign_drowned_name', region: 'sewers', by: 'fire' },
  { id: 'sign_tide_dark', region: 'sewers', by: 'dark' },
  { id: 'sign_warden_oath', region: 'prison', by: 'flame' },
  { id: 'sign_cell_count', region: 'prison', by: 'dark' },
  { id: 'sign_unsigned', region: 'prison', by: 'fray' },
  { id: 'sign_miners_chalk', region: 'caves', by: 'cold' },
  { id: 'sign_bridge_orders', region: 'caves', by: 'fire' },
  { id: 'sign_physician_plea', region: 'metropolis', by: 'flame' },
  { id: 'sign_gilt_face', region: 'metropolis', by: 'cold' },
  { id: 'sign_servants', region: 'metropolis', by: 'fray' },
  { id: 'sign_choir_rest', region: 'halls', by: 'fire' },
  { id: 'sign_ash_names', region: 'halls', by: 'dark' },
  { id: 'sign_tenth', region: 'halls', by: 'fray' },
];
export const signDef = (id: string): SignDef | undefined => SIGNS.find((s) => s.id === id);

/** What the trace looks like when the light is wrong. Each says how, without naming a button. */
export const TRACE: Record<SeeBy, string> = {
  flame: 'Fine lines of soot cross the floor here, too faint to follow by this light. A strong flame held close might lift them.',
  fire: 'Something is written here in wax. Your own torch slides off it. It was meant to be read by a fire that stays put.',
  cold: 'A mineral stain glitters and goes dull as your flame comes near. It would show better by a colder light.',
  dark: 'The floor is rough under your boots, in rows, like lettering. Your eyes are no use to you here while anything is lit.',
  fray: 'You are sure there was writing here a moment ago. It is only bare stone, and you are quite well.',
};

/** Between these, the mind lets things in. Below the floor there is too much noise to make anything out. */
export const FRAY = { min: 20, max: 60 } as const;
export const isFrayed = (h: Pick<Hero, 'sanity'>): boolean => sanityOf(h) >= FRAY.min && sanityOf(h) < FRAY.max;

export const SIGN_SIGHT = 2;
/** How strong the light has to be on the sign itself. */
export const SIGN_LIGHT = { flame: 0.7, fire: 0.3, cold: 0.15, drowned: 0.5 } as const;
export const CALM_GIFT = 15;

const FIRES: ReadonlySet<LightKind> = new Set<LightKind>(['wall_torch', 'sconce', 'hearth', 'candle', 'flare', 'brazier', 'fire', 'burning']);
const COLD: ReadonlySet<LightKind> = new Set<LightKind>(['crystal', 'fungus', 'mirror', 'pylon', 'enchantment']);
const strongest = (l: Illumination, kinds: ReadonlySet<LightKind>) => l.sources.reduce((m, s) => (kinds.has(s.kind) ? Math.max(m, s.brightness) : m), 0);
const TORCHES: ReadonlySet<LightKind> = new Set<LightKind>(['torch', 'ally_torch']);

/** Is the light on this tile the kind that brings the writing out, for this hero? */
export function lightShows(floor: DungeonFloor, hero: Hero, allies: readonly Hero[], by: SeeBy, x: number, y: number): boolean {
  if (by === 'fray') return isFrayed(hero);
  const light = illuminationAt(floor, x, y, { hero, allies });
  switch (by) {
    case 'flame':
      return strongest(light, TORCHES) >= SIGN_LIGHT.flame;
    case 'fire':
      return strongest(light, FIRES) >= SIGN_LIGHT.fire;
    case 'cold':
      // spell light is cold light: a wand or spell loosed here, or a torch burning lumen oil, does as well as crystal
      if (hero.lastHeroAction === 'cast' || (hero.oilTurns?.lumen ?? 0) > 0) return true;
      return strongest(light, COLD) >= SIGN_LIGHT.cold && strongest(light, TORCHES) < SIGN_LIGHT.drowned;
    case 'dark':
      return effectiveStance(hero) === 'doused' && (light.band === 'dark' || light.band === 'dim');
  }
}

const near = (floor: DungeonFloor, h: Hero, s: { x: number; y: number }) =>
  chebyshev(h.x, h.y, s.x, s.y) <= SIGN_SIGHT && hasLineOfSight(floor, h.x, h.y, s.x, s.y, SIGN_SIGHT + 1);

export interface SignCtx {
  floor: DungeonFloor;
  events: EventBus;
  log: (text: string, tone: 'info' | 'positive' | 'loot') => void;
  onDiscover?: (hero: Hero) => void;
}

/** One turn beside a sign: point out the trace, or read it. */
export function tickSigns(ctx: SignCtx, hero: Hero, allies: readonly Hero[]): void {
  for (const s of ctx.floor.signs ?? []) {
    const def = signDef(s.id);
    if (!def || s.read || !near(ctx.floor, hero, s)) continue;
    if (lightShows(ctx.floor, hero, allies, def.by, s.x, s.y)) readSign(ctx, hero, s);
    else if (!s.hinted) {
      s.hinted = true;
      ctx.log(`✒️ ${TRACE[def.by]}`, 'info');
      ctx.events.emit({ type: 'state_updated' });
    }
  }
}

function readSign(ctx: SignCtx, hero: Hero, s: HiddenSign): void {
  s.read = s.hinted = true;
  ctx.events.emit({ type: 'sign_read', x: s.x, y: s.y, by: signDef(s.id)!.by });
  ctx.events.emit({ type: 'discovery', entry: s.id, x: s.x, y: s.y });
  ctx.log('✒️ The writing comes up out of the stone, all at once.', 'info');
  giveGift(ctx, hero, s.gift, s, s.item);
  s.item = undefined;
  ctx.onDiscover?.(hero);
}

/** What is known about whoever keeps the end of this region. Never says how far off it is. */
export const GUARDIAN_OMEN: Record<RegionId, string> = {
  sewers: 'Further on, something drinks from the cisterns. Water carries a spark, and it is mostly water.',
  prison: 'Further on, a Warden you cannot hold in your eye still walks his post. Where every sconce burns he has nowhere to stand.',
  caves: 'Further on, a made thing guards a door. Its strength comes down the pylons. Turn its own weight against them.',
  metropolis: 'Further on, a king is still owed. Take up the gold before it reaches him.',
  halls: 'Further on, something puts lights out as easily as breathing. Do not let it have them all.',
};

/** Hand over what a discovery was worth. Shared by signs and strange rooms; falls through when a gift has no use here. */
export function giveGift(ctx: SignCtx, hero: Hero, gift: SignGift, at: { x: number; y: number }, item?: Item): void {
  const { floor } = ctx;
  if (gift === 'cache' && item) {
    floor.groundItems.push({ x: at.x, y: at.y, item });
    ctx.log(`🎁 A stone lifts under the writing. ${item.name} was left beneath it.`, 'loot');
    return;
  }
  if (gift === 'seams') {
    const n = openSeams(floor);
    if (n > 0) {
      ctx.events.emit({ type: 'search_pulse', x: at.x, y: at.y, found: n });
      ctx.log(`👁️ Below it is a plan of this floor, with ${n} thing${n === 1 ? '' : 's'} on it that someone meant to hide.`, 'positive');
      return;
    }
  }
  if (gift === 'omen') {
    ctx.log(`👁️ Below it, a warning: ${GUARDIAN_OMEN[floor.region]}`, 'positive');
    return;
  }
  const stairs = floor.tiles[floor.exit.y * floor.width + floor.exit.x];
  if (gift !== 'calm' && stairs && !stairs.explored) {
    stairs.explored = true;
    floor.mapNotes = [...(floor.mapNotes ?? []).filter((n) => n.x !== floor.exit.x || n.y !== floor.exit.y), { x: floor.exit.x, y: floor.exit.y, label: 'Way down (from the writing)' }];
    ctx.log('🧭 Below it, a few strokes show the way down. You mark it on your map.', 'positive');
    return;
  }
  const got = Math.round(restoreSanity(hero, CALM_GIFT));
  if (got > 0) ctx.log(`✨ Someone stood here before you and kept their head. It helps to know (+${got} sanity).`, 'positive');
}

/** Show every secret door and hidden trap on the floor. Returns how many there were. */
export function openSeams(floor: DungeonFloor): number {
  let n = 0;
  for (const t of floor.tiles) {
    if (t.type === TileType.DoorSecret) t.type = TileType.DoorClosed;
    else if (t.type === TileType.TrapHidden) t.type = TileType.TrapRevealed;
    else continue;
    t.explored = true;
    n++;
  }
  return n;
}

export const SIGN_CHANCE = [0.6, 0.2] as const;
const CACHE_POOL = ['oil_flask', 'vigil_candle', 'wick_cordial', 'scroll_identify', 'smoke_bomb', 'oil_lumen', 'stone_blink'];

/** Up to two signs on a floor, each where its light can be had: wax near a cold sconce, mineral stains near crystal. */
export function placeSigns(floor: DungeonFloor, floorSeed: number, allocId: () => string): void {
  const rng = new SeededRNG(hashSeed(`${floorSeed}:signs`));
  const w = floor.width;
  const taken = claimedTiles(floor);
  const ground = openGround(floor).filter((g) => g.roomId >= 0 && !taken.has(g.y * w + g.x) && chebyshev(g.x, g.y, floor.entrance.x, floor.entrance.y) >= 4);
  const out: HiddenSign[] = [];
  const pool = rng.shuffle(SIGNS.filter((s) => s.region === floor.region));
  for (const chance of SIGN_CHANCE) {
    if (!rng.chance(chance)) break;
    while (pool.length) {
      const def = pool.pop()!;
      const at = spotFor(floor, def.by, rng.shuffle([...ground]).filter((g) => out.every((o) => chebyshev(o.x, o.y, g.x, g.y) > 6)));
      if (!at) continue;
      const gift = rng.weightedPick<SignGift>([
        { item: 'cache', weight: 3 }, { item: 'seams', weight: 2 }, { item: 'way', weight: 2 }, { item: 'calm', weight: 2 }, { item: 'omen', weight: 2 },
      ]);
      out.push({ id: def.id, x: at.x, y: at.y, gift, ...(gift === 'cache' ? { item: createItemFromTemplate(rng.pick(CACHE_POOL), allocId(), { identified: true }) } : {}) });
      break;
    }
  }
  if (out.length) floor.signs = out;
}

function spotFor(floor: DungeonFloor, by: SeeBy, ground: { x: number; y: number }[]): { x: number; y: number } | undefined {
  if (by === 'flame' || by === 'fray') return ground[0];
  // lighting every tile is slow, so only a sample is measured
  const lightOf = (g: { x: number; y: number }) => illuminationAt(floor, g.x, g.y);
  if (by === 'fire') {
    const cold = (floor.sconces ?? []).filter((s) => !s.lit);
    return ground
      .filter((g) => cold.some((s) => { const d = chebyshev(s.fx, s.fy, g.x, g.y); return d >= 1 && d <= 3 && hasLineOfSight(floor, s.fx, s.fy, g.x, g.y, 5); }))
      .slice(0, 24)
      .find((g) => strongest(lightOf(g), FIRES) < SIGN_LIGHT.fire);
  }
  if (by === 'cold') {
    const glows: { x: number; y: number }[] = [];
    floor.tiles.forEach((t, i) => {
      if (t.type === TileType.Crystal || t.type === TileType.Fungus || t.type === TileType.Mirror) glows.push({ x: i % floor.width, y: Math.floor(i / floor.width) });
    });
    return ground.filter((g) => glows.some((c) => chebyshev(c.x, c.y, g.x, g.y) <= 2)).slice(0, 24).find((g) => strongest(lightOf(g), COLD) >= SIGN_LIGHT.cold);
  }
  return ground.slice(0, 40).find((g) => { const b = lightOf(g).band; return b === 'dark' || b === 'dim'; });
}
