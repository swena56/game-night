import { chebyshev, getTile } from './fov';
import { applyStatus } from './status';
import { TileType, type DungeonFloor, type Hero } from './types';

/** TODO #11: how long a coloured torch oil lasts once poured, in turns of burning. */
export const COLOURED_OIL_TURNS = 40;
/** The coloured oils, by template. */
export const COLOURED_OILS: Record<string, 'brimstone' | 'frost' | 'lumen'> = {
  oil_brimstone: 'brimstone',
  oil_frostwick: 'frost',
  oil_lumen: 'lumen',
};
/** Foes the Frost-Wick flame chills. */
export const UNDEAD_KINDS: ReadonlySet<string> = new Set(['skeleton', 'dwarf_ghoul']);
/** How far Brimstone sniffs out hidden traps and secret doors. */
export const BRIMSTONE_RADIUS = 5;

const NAMES = { brimstone: 'Brimstone', frost: 'Frost-Wick', lumen: 'Lumen' } as const;

/** Start (or refresh) a coloured oil's timer. Returns the log line. */
export function pourColouredOil(hero: Hero, templateId: string): string | null {
  const kind = COLOURED_OILS[templateId];
  if (!kind) return null;
  hero.oilTurns = { ...(hero.oilTurns ?? {}), [kind]: COLOURED_OIL_TURNS };
  return `🔥 The ${NAMES[kind]} oil takes: ${kind === 'brimstone' ? 'hidden traps and secret doors will show themselves.' : kind === 'frost' ? 'the undead beside you will slow.' : 'your light reaches farther.'}`;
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
}
