/**
 * Phase 7: compact tile grids on the wire. A floor's tiles went out as ~3,000 objects with every field spelled out
 * (~325 kB of JSON per state update). They now travel as flat arrays plus a sparse map for the rare extras, and the
 * client unpacks them before anything reads the state. Saves and the engine never see the packed form.
 */
import type { TileCell } from './types';

export interface PackedTiles {
  /** tile type per cell */
  t: number[];
  /** visible | explored << 1 | variant << 2 */
  f: number[];
  r: number[];
  /** cells with fire, gas, a trap or water depth: index → those fields */
  x: Record<number, Partial<TileCell>>;
}

export function packTiles(tiles: TileCell[]): PackedTiles {
  const n = tiles.length;
  const t = new Array<number>(n);
  const f = new Array<number>(n);
  const r = new Array<number>(n);
  const x: Record<number, Partial<TileCell>> = {};
  for (let i = 0; i < n; i++) {
    const c = tiles[i];
    t[i] = c.type;
    f[i] = (c.visible ? 1 : 0) | (c.explored ? 2 : 0) | ((c.variant ?? 0) << 2);
    r[i] = c.roomId;
    if (c.fire || c.toxicGas || c.paralyticGas || c.steam || c.ward || c.oil || c.ice || c.heat || c.latched || c.ajar || c.trap || c.waterDepth !== undefined) {
      const e: Partial<TileCell> = {};
      if (c.fire) e.fire = c.fire;
      if (c.toxicGas) e.toxicGas = c.toxicGas;
      if (c.paralyticGas) e.paralyticGas = c.paralyticGas;
      if (c.steam) e.steam = c.steam;
      if (c.ward) e.ward = c.ward;
      if (c.oil) e.oil = c.oil;
      if (c.ice) e.ice = c.ice;
      if (c.heat) e.heat = c.heat;
      if (c.latched) e.latched = true;
      if (c.ajar) e.ajar = true;
      if (c.trap) e.trap = c.trap;
      if (c.waterDepth !== undefined) e.waterDepth = c.waterDepth;
      x[i] = e;
    }
  }
  return { t, f, r, x };
}

export function unpackTiles(p: PackedTiles): TileCell[] {
  const out: TileCell[] = new Array(p.t.length);
  for (let i = 0; i < p.t.length; i++) {
    const fl = p.f[i];
    const cell: TileCell = {
      type: p.t[i],
      visible: (fl & 1) !== 0,
      explored: (fl & 2) !== 0,
      fire: 0,
      toxicGas: 0,
      paralyticGas: 0,
      variant: fl >> 2,
      roomId: p.r[i],
    };
    const e = p.x[i];
    if (e) Object.assign(cell, e);
    out[i] = cell;
  }
  return out;
}

type FloorsHolder = { floors?: Record<number, { tiles?: TileCell[]; tilesPacked?: PackedTiles }> };

/** Server side: a copy of the state whose floors carry packed tiles. */
export function packStateTiles<S extends FloorsHolder>(s: S): S {
  if (!s.floors) return s;
  const floors: Record<number, unknown> = {};
  for (const [d, f] of Object.entries(s.floors)) {
    if (f && Array.isArray(f.tiles)) {
      const { tiles, ...rest } = f;
      floors[Number(d)] = { ...rest, tilesPacked: packTiles(tiles) };
    } else floors[Number(d)] = f;
  }
  return { ...s, floors } as S;
}

/** Client side, in place: turn packed tiles back into tile objects (a no-op for an older server's plain tiles). */
export function unpackStateTiles(s: FloorsHolder | null | undefined): void {
  if (!s?.floors) return;
  for (const f of Object.values(s.floors)) {
    if (f && f.tilesPacked && !f.tiles) {
      f.tiles = unpackTiles(f.tilesPacked);
      delete f.tilesPacked;
    }
  }
}

/** Unpack whatever a socket reply or broadcast carries: { state }, { packet: { state } } or a packet itself. */
export function unpackWire<T>(msg: T): T {
  const m = msg as { state?: FloorsHolder; packet?: { state?: FloorsHolder } | null } | null;
  if (m && typeof m === 'object') {
    unpackStateTiles(m.state);
    unpackStateTiles(m.packet?.state);
  }
  return msg;
}
