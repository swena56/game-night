import { chebyshev, getTile } from './fov';
import { effectiveStance } from './light';
import { applyStatus } from './status';
import { TileType, type DungeonFloor, type Hero } from './types';

/** TODO #11: how long a coloured torch oil lasts once poured, in turns of burning. */
export const COLOURED_OIL_TURNS = 40;
/** The coloured oils, by template. */
export const COLOURED_OILS: Record<string, keyof NonNullable<Hero['oilTurns']>> = {
  oil_brimstone: 'brimstone',
  oil_frostwick: 'frost',
  oil_lumen: 'lumen',
  oil_gravewax: 'gravewax',
  oil_hunters: 'hunters',
  oil_spitfire: 'spitfire',
};
/** Foes the Frost-Wick flame chills. */
export const UNDEAD_KINDS: ReadonlySet<string> = new Set(['skeleton', 'dwarf_ghoul']);
/** How far Brimstone sniffs out hidden traps and secret doors. */
export const BRIMSTONE_RADIUS = 5;

const NAMES = { brimstone: 'Brimstone', frost: 'Frost-Wick', lumen: 'Lumen', gravewax: 'Gravewax', hunters: 'Hunter\'s Tallow', spitfire: 'Spitfire' } as const;
const TAKES: Record<keyof typeof NAMES, string> = {
  brimstone: 'hidden traps and secret doors will show themselves.',
  frost: 'the undead beside you will slow.',
  lumen: 'your light reaches farther.',
  gravewax: 'the dark leans on you less.',
  hunters: 'your flame draws fewer eyes.',
  spitfire: 'stand close to them and let it spit.',
};
/** While Gravewax burns, the share of the dark's cost still felt; while Hunter's Tallow burns, how much nearer foes must be. */
export const GRAVEWAX_CALM = 0.6;
export const HUNTERS_NOTICE = -2;
/** Spitfire sets foes alight every this many turns. */
export const SPITFIRE_EVERY = 4;

/** Start (or refresh) a coloured oil's timer. Returns the log line. */
export function pourColouredOil(hero: Hero, templateId: string): string | null {
  const kind = COLOURED_OILS[templateId];
  if (!kind) return null;
  hero.oilTurns = { ...(hero.oilTurns ?? {}), [kind]: COLOURED_OIL_TURNS };
  return `🔥 The ${NAMES[kind]} oil takes: ${TAKES[kind]}`;
}

/** Each burning turn: apply the active oils' effects and count their timers down. */
export function tickColouredOils(hero: Hero, floor: DungeonFloor, log: (text: string, tone?: 'info' | 'positive' | 'danger') => void): void {
  const t = hero.oilTurns;
  if (!t) return;
  if ((t.brimstone ?? 0) > 0) {
    for (let y = hero.y - BRIMSTONE_RADIUS; y <= hero.y + BRIMSTONE_RADIUS; y++) {
      for (let x = hero.x - BRIMSTONE_RADIUS; x <= hero.x + BRIMSTONE_RADIUS; x++) {
        const c = getTile(floor, x, y);
        if (!c) continue;
        if (c.type === TileType.TrapHidden) c.type = TileType.TrapRevealed;
        else if (c.type === TileType.DoorSecret) c.type = TileType.DoorClosed;
      }
    }
    t.brimstone = (t.brimstone ?? 0) - 1;
    if (t.brimstone === 0) log('The Brimstone burns down.', 'info');
  }
  if ((t.frost ?? 0) > 0) {
    for (const e of floor.enemies) {
      if (e.hp <= 0 || e.isAlly || !UNDEAD_KINDS.has(e.kind) || chebyshev(e.x, e.y, hero.x, hero.y) > 1) continue;
      applyStatus(e.statuses, 'slow', 2, 1, 'Frost-Wick');
    }
    t.frost = (t.frost ?? 0) - 1;
    if (t.frost === 0) log('The Frost-Wick flame gutters back to normal.', 'info');
  }
  if ((t.lumen ?? 0) > 0) {
    t.lumen = (t.lumen ?? 0) - 1;
    if (t.lumen === 0) log('The Lumen oil is spent: your light dims to its usual reach.', 'info');
  }
  if ((t.spitfire ?? 0) > 0) {
    // it needs a flame to spit from
    if (t.spitfire! % SPITFIRE_EVERY === 0 && effectiveStance(hero) !== 'doused') {
      for (const e of floor.enemies) {
        if (e.hp > 0 && !e.isAlly && chebyshev(e.x, e.y, hero.x, hero.y) <= 1) applyStatus(e.statuses, 'burning', 3, 2, 'Spitfire');
      }
    }
    if (--t.spitfire! === 0) log('The Spitfire oil spits its last.', 'info');
  }
  if ((t.gravewax ?? 0) > 0 && --t.gravewax! === 0) log('The Gravewax is gone: the dark has its full weight again.', 'info');
  if ((t.hunters ?? 0) > 0 && --t.hunters! === 0) log('The tallow is gone: your flame shows from as far as ever.', 'info');
}
