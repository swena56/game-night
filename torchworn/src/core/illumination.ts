/**
 * Logical illumination: how much light reaches a tile, and how much comfort that light gives.
 *
 * This is the rules' own answer, worked out from floor state and the torch's oil. It never reads the renderer: no
 * pixels, shadow maps, flicker or graphics settings, so every machine, replay and co-op client gets the same number
 * and a guttering animation can't make sanity jitter.
 *
 * Two things are measured apart, because seeing is not the same as feeling safe:
 *
 *   brightness   what the light shows. Cave crystals and burning oil are bright.
 *   comfort      what the light holds back. A hearth is all comfort; crystal glow is almost none.
 *
 * Every kind of source has its own profile (LIGHT_PROFILES). At most one source of each kind counts for a tile (the
 * strongest: standing over a lava lake is not two hundred lights), and the kinds combine as 1 - Π(1 - light), so
 * overlapping lights always add something and never pass 1. A source needs a clear line to the tile, by the same rules
 * as sight: walls, shut doors and steam block it, and tall grass does past two tiles.
 */
import { getTile, hasLineOfSight, isPassable } from './fov';
import { glowing } from './regionMechanics';
import { effectiveStance, TORCH_DIM, torchFuel } from './light';
import { hasStatus } from './status';
import { TileType, type DungeonFloor, type Hero } from './types';

export type LightKind =
  | 'torch' | 'ally_torch' | 'wall_torch' | 'sconce' | 'hearth' | 'candle' | 'flare'
  | 'brazier' | 'fire' | 'lava' | 'crystal' | 'woken' | 'fungus' | 'mirror' | 'pylon' | 'burning' | 'enchantment';

export interface LightProfile {
  /** Reach in tiles; nothing past it. */
  radius: number;
  /** Brightness at the source, 0..1. */
  intensity: number;
  /** Comfort at the source, 0..1. */
  comfort: number;
  /** Attenuation: 1 falls off evenly to the rim, below 1 holds its strength and drops late. */
  falloff: number;
  /** The light's own colour. */
  color: number;
  /** What the player is told it is. */
  label: string;
}

export const LIGHT_PROFILES: Record<LightKind, LightProfile> = {
  torch: { radius: 6, intensity: 1, comfort: 1, falloff: 0.7, color: 0xffa850, label: 'your torch' },
  ally_torch: { radius: 5, intensity: 0.9, comfort: 0.85, falloff: 0.7, color: 0xffa850, label: "an ally's torch" },
  hearth: { radius: 5, intensity: 1, comfort: 1, falloff: 0.5, color: 0xff9a3c, label: 'the hearth' },
  candle: { radius: 3, intensity: 0.8, comfort: 1, falloff: 0.5, color: 0xffd28a, label: 'the vigil candle' },
  sconce: { radius: 5, intensity: 0.9, comfort: 0.7, falloff: 0.55, color: 0xffa24a, label: 'firelight' },
  wall_torch: { radius: 4, intensity: 0.8, comfort: 0.6, falloff: 0.55, color: 0xffa24a, label: 'firelight' },
  flare: { radius: 4, intensity: 1, comfort: 0.6, falloff: 0.55, color: 0xffb46a, label: 'the flare' },
  brazier: { radius: 4, intensity: 0.85, comfort: 0.65, falloff: 0.55, color: 0xff8f3a, label: 'the brazier' },
  fire: { radius: 3, intensity: 0.8, comfort: 0.4, falloff: 0.7, color: 0xff7a2a, label: 'open flame' },
  lava: { radius: 3, intensity: 0.8, comfort: 0.45, falloff: 0.6, color: 0xff5a1e, label: 'the glow of the lava' },
  crystal: { radius: 3, intensity: 0.6, comfort: 0.15, falloff: 0.7, color: 0x7dd3fc, label: 'cold crystal light' },
  woken: { radius: 5, intensity: 0.85, comfort: 0.42, falloff: 0.55, color: 0xa5e8ff, label: 'waking crystal' },
  fungus: { radius: 2, intensity: 0.45, comfort: 0.12, falloff: 0.8, color: 0x7ee0b0, label: 'fungus glow' },
  mirror: { radius: 2, intensity: 0.35, comfort: 0.1, falloff: 0.8, color: 0xcfe3ff, label: 'mirror glow' },
  pylon: { radius: 3, intensity: 0.65, comfort: 0.15, falloff: 0.7, color: 0xa78bfa, label: 'the pylon' },
  burning: { radius: 2, intensity: 0.6, comfort: 0.1, falloff: 0.8, color: 0xff7a2a, label: 'something burning' },
  enchantment: { radius: 1, intensity: 0.24, comfort: 0.05, falloff: 1, color: 0xff9a5a, label: 'your enchanted gear' },
};

const TILE_LIGHT: Partial<Record<TileType, LightKind>> = {
  [TileType.Lava]: 'lava',
  [TileType.Crystal]: 'crystal',
  [TileType.Fungus]: 'fungus',
  [TileType.Mirror]: 'mirror',
  [TileType.Brazier]: 'brazier',
  [TileType.PylonActive]: 'pylon',
};

/** Reach of the widest source: how far around a tile the scan looks. */
const MAX_RADIUS = Math.max(...Object.values(LIGHT_PROFILES).map((p) => p.radius));
/** Reach of the widest tile-based light (brazier=4, lava/crystal/pylon/fire=3, fungus/mirror=2). */
const MAX_TILE_LIGHT_RADIUS = 4;

const TILE_LIGHT_BY_TYPE: (LightKind | undefined)[] = new Array(64);
TILE_LIGHT_BY_TYPE[TileType.Lava] = 'lava';
TILE_LIGHT_BY_TYPE[TileType.Crystal] = 'crystal';
TILE_LIGHT_BY_TYPE[TileType.Fungus] = 'fungus';
TILE_LIGHT_BY_TYPE[TileType.Mirror] = 'mirror';
TILE_LIGHT_BY_TYPE[TileType.Brazier] = 'brazier';
TILE_LIGHT_BY_TYPE[TileType.PylonActive] = 'pylon';

export interface LightSample {
  kind: LightKind;
  brightness: number;
  comfort: number;
  x: number;
  y: number;
}

/**
 * How the light at a tile reads, from worst to best. Sanity (sanity.ts) and The Hollow (hollow.ts) both work from this.
 *
 *   dark    nothing reaches it
 *   dim     something shows, barely
 *   weak    bright enough to see by, but there is no comfort in it (crystals, fungus, spell light)
 *   steady  real light: holds the dark off without healing it
 *   warm    a healthy flame close by: the mind mends
 */
export type LightBand = 'dark' | 'dim' | 'weak' | 'steady' | 'warm';
export const LIGHT_BANDS: readonly LightBand[] = ['dark', 'dim', 'weak', 'steady', 'warm'];

/** Lines between the bands. */
export const BAND_LINES = { warm: 0.75, steady: 0.28, weak: 0.3, dim: 0.1 } as const;

export interface Illumination {
  brightness: number;
  comfort: number;
  band: LightBand;
  /** The source giving the most comfort (or, failing that, the most light), if any. */
  main: LightSample | null;
  /** Strongest source of each kind that reaches the tile. */
  sources: LightSample[];
}

export function bandOf(brightness: number, comfort: number): LightBand {
  if (comfort >= BAND_LINES.warm) return 'warm';
  if (comfort >= BAND_LINES.steady) return 'steady';
  if (brightness >= BAND_LINES.weak) return 'weak';
  if (brightness >= BAND_LINES.dim) return 'dim';
  return 'dark';
}

/** Share of a source's strength left at `d` tiles: 1 at the source, 0 past its radius. */
export function attenuation(p: LightProfile, d: number): number {
  if (d > p.radius) return 0;
  return Math.pow(1 - d / (p.radius + 1), p.falloff);
}

/**
 * The strength of a carried torch, 0..1: its stance, then its oil. Above TORCH_DIM the flame is healthy; below, it
 * weakens evenly as the oil runs out, so the last stretch of a torch stops healing, then stops protecting.
 */
export function torchStrength(h: Pick<Hero, 'torchFuel' | 'hunger' | 'torchStance' | 'gusting' | 'sporeTurns' | 'oilTurns'>): number {
  const st = effectiveStance(h);
  if (st === 'doused') return 0;
  const health = Math.min(1, 0.3 + 0.7 * (torchFuel(h) / TORCH_DIM));
  const wind = (h.gusting ? 0.75 : 1) * ((h.sporeTurns ?? 0) > 0 ? 0.75 : 1);
  const lumen = (h.oilTurns?.lumen ?? 0) > 0 ? 1.15 : 1;
  return Math.min(1, (st === 'bright' ? 1 : 0.6) * health * wind * lumen);
}

export interface IlluminationOpts {
  /** The hero whose own torch and gear count as `torch` / `enchantment`. */
  hero?: Hero;
  /** Other heroes on the floor: their torches light the tiles round them. */
  allies?: readonly Hero[];
}

/** The light reaching tile (x, y). */
export function illuminationAt(floor: DungeonFloor, x: number, y: number, opts: IlluminationOpts = {}): Illumination {
  const best = new Map<LightKind, LightSample>();
  const add = (kind: LightKind, sx: number, sy: number, strength = 1) => {
    const p = LIGHT_PROFILES[kind];
    const dx = sx - x;
    const dy = sy - y;
    const d2 = dx * dx + dy * dy;
    if (d2 > p.radius * p.radius) return;
    const k = attenuation(p, Math.sqrt(d2)) * strength;
    if (k <= 0) return;
    const bright = p.intensity * k;
    const had = best.get(kind);
    if (had && had.brightness >= bright) return;
    if ((dx !== 0 || dy !== 0) && !hasLineOfSight(floor, sx, sy, x, y, MAX_RADIUS + 1)) return;
    best.set(kind, { kind, brightness: bright, comfort: p.comfort * k, x: sx, y: sy });
  };

  const w = floor.width;
  const tiles = floor.tiles;
  const y0 = Math.max(0, y - MAX_TILE_LIGHT_RADIUS);
  const y1 = Math.min(floor.height - 1, y + MAX_TILE_LIGHT_RADIUS);
  const x0 = Math.max(0, x - MAX_TILE_LIGHT_RADIUS);
  const x1 = Math.min(w - 1, x + MAX_TILE_LIGHT_RADIUS);
  for (let ty = y0; ty <= y1; ty++) {
    const rowOff = ty * w;
    for (let tx = x0; tx <= x1; tx++) {
      const cell = tiles[rowOff + tx];
      const kind = TILE_LIGHT_BY_TYPE[cell.type];
      if (kind !== undefined) add(kind, tx, ty);
      if (cell.fire > 0) add('fire', tx, ty);
    }
  }
  for (const i of glowing(floor)) add('woken', i % w, Math.floor(i / w));
  for (const s of floor.sconces ?? []) if (s.lit) add('sconce', s.fx, s.fy);
  if (wallTorchesBurn(floor)) for (const t of floor.torches) add('wall_torch', t.x, t.y);
  for (const f of floor.flares ?? []) if (f.turns > 0) add(f.candle ? 'candle' : 'flare', f.x, f.y);
  for (const c of floor.campfires ?? []) add('hearth', c.x, c.y);
  for (const s of floor.stations ?? []) if (s.kind === 'brazier' && !s.used) add('brazier', s.x, s.y);
  for (const e of floor.enemies) if (e.hp > 0 && hasStatus(e.statuses, 'burning')) add('burning', e.x, e.y);

  const h = opts.hero;
  if (h) {
    add('torch', h.x, h.y, torchStrength(h));
    if (h.equipment.weapon?.enchant === 'blazing' || h.equipment.weapon?.enchant === 'shocking' || h.equipment.armor?.glyph === 'brimstone') add('enchantment', h.x, h.y);
    if (hasStatus(h.statuses, 'burning')) add('burning', h.x, h.y);
  }
  for (const a of opts.allies ?? []) if (a.id !== h?.id && a.hp > 0) add('ally_torch', a.x, a.y, torchStrength(a));

  const sources = [...best.values()];
  const mix = (f: (s: LightSample) => number) => 1 - sources.reduce((dark, s) => dark * (1 - f(s)), 1);
  const brightness = mix((s) => s.brightness);
  const comfort = mix((s) => s.comfort);
  let main: LightSample | null = null;
  for (const s of sources) if (!main || s.comfort > main.comfort || (s.comfort === main.comfort && s.brightness > main.brightness)) main = s;
  return { brightness, comfort, band: bandOf(brightness, comfort), main, sources };
}

/** Wall torches burn except on a blackout floor while its braziers are out (blackout.ts snuffs the sconces). */
function wallTorchesBurn(floor: DungeonFloor): boolean {
  return floor.modifier !== 'blackout' || Boolean(floor.sconces?.some((s) => s.lit));
}

/** How far each steady source shows the ground round it to a hero whose own light doesn't reach (engine FOV). */
const SHOW_RADIUS: Partial<Record<LightKind, number>> = { woken: 3, wall_torch: 2, lava: 1, fire: 2, brazier: 3, hearth: 3, pylon: 2, burning: 1 };

/**
 * Tiles near (hx, hy) that the dungeon's own fires light, for a hero with little or no light of their own: lava, wall
 * torches, braziers, hearths and anything burning keep showing the ground beside them once the torch is out. Sconces
 * and flares have their own wider rule (delve.ts litTiles). `inSight` are the tiles the hero has a clear line to.
 */
export function environmentLitTiles(floor: DungeonFloor, hx: number, hy: number, reach: number, inSight: ReadonlySet<number>): Set<number> {
  const out = new Set<number>();
  const w = floor.width;
  const show = (kind: LightKind, sx: number, sy: number) => {
    const r = SHOW_RADIUS[kind] ?? 0;
    if (Math.abs(sx - hx) > reach + r || Math.abs(sy - hy) > reach + r) return;
    for (let y = Math.max(0, sy - r); y <= Math.min(floor.height - 1, sy + r); y++) {
      for (let x = Math.max(0, sx - r); x <= Math.min(w - 1, sx + r); x++) {
        const i = y * w + x;
        if (!inSight.has(i) || out.has(i)) continue;
        if ((x === sx && y === sy) || hasLineOfSight(floor, sx, sy, x, y, r + 1)) out.add(i);
      }
    }
  };
  for (let y = Math.max(0, hy - reach - 1); y <= Math.min(floor.height - 1, hy + reach + 1); y++) {
    for (let x = Math.max(0, hx - reach - 1); x <= Math.min(w - 1, hx + reach + 1); x++) {
      const cell = floor.tiles[y * w + x];
      if (cell.type === TileType.Lava || cell.type === TileType.Brazier || cell.type === TileType.PylonActive) show(TILE_LIGHT[cell.type]!, x, y);
      if (cell.fire > 0) show('fire', x, y);
    }
  }
  for (const i of glowing(floor)) show('woken', i % w, Math.floor(i / w));
  if (wallTorchesBurn(floor)) for (const t of floor.torches) show('wall_torch', t.x, t.y);
  for (const c of floor.campfires ?? []) show('hearth', c.x, c.y);
  for (const s of floor.stations ?? []) if (s.kind === 'brazier' && !s.used) show('brazier', s.x, s.y);
  for (const e of floor.enemies) if (e.hp > 0 && hasStatus(e.statuses, 'burning')) show('burning', e.x, e.y);
  // The Hollow's pale eyes: it lights nothing, but where it stands can always be seen, so it never arrives unannounced
  for (const e of floor.enemies) if (e.kind === 'hollow' && e.hp > 0 && inSight.has(e.y * w + e.x)) out.add(e.y * w + e.x);
  return out;
}

/** True where the hero can rest with the dark held off: an open shop, a lit sanctuary, or a hearth's circle. */
export function isRefuge(floor: DungeonFloor, x: number, y: number, light: Illumination): boolean {
  if (light.comfort < BAND_LINES.steady) return false;
  const hearth = light.sources.find((s) => s.kind === 'hearth');
  if (hearth && Math.max(Math.abs(hearth.x - x), Math.abs(hearth.y - y)) <= 2) return true;
  const room = floor.rooms[getTile(floor, x, y)?.roomId ?? -1];
  if (!room) return false;
  return room.feature === 'sanctuary' || (room.kind === 'shop' && !floor.merchant?.closed && floor.merchant?.kind !== 'lampless');
}

/** Tiles walkable enough to stand on without harm (shared by the marks' and The Hollow's placement). */
export function isSafeGround(floor: DungeonFloor, x: number, y: number): boolean {
  const c = getTile(floor, x, y);
  if (!c || !isPassable(c.type)) return false;
  if (c.fire > 0 || c.toxicGas > 0.35) return false;
  return c.type === TileType.Floor || c.type === TileType.Embers || c.type === TileType.Grass || c.type === TileType.Fungus;
}
