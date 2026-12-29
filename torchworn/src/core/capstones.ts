import { isLit } from './actions/delve';
import { getTile } from './fov';
import { addFuel, effectiveStance } from './light';
import { isRoomKill } from './killSource';
import { hasRelic } from './relics';
import { restoreSanity } from './sanity';
import { applyStatus, hasStatus } from './status';
import { has } from './talentPaths';
import { TileType, type DungeonFloor, type Enemy, type Hero, type Item } from './types';
import type { AttackOutcome } from './combat';

/**
 * The level 18 keystones and the abyss's relics, where they fire inside a turn. Each rule is written once and called by
 * both engines (dungeon runs only: competitive matches keep their own tuning).
 */
type Log = (text: string, tone: 'positive' | 'combat') => void;
const cheb = (ax: number, ay: number, bx: number, by: number) => Math.max(Math.abs(ax - bx), Math.abs(ay - by));

const ready = (hero: Hero, turn: number): boolean => (hero.keystoneReadyAt ?? -Infinity) <= turn;

/** Sunlit Pyre: a foe in firelight, or within three tiles of its bearer's Bright torch. */
export function inPyreLight(hero: Hero, floor: DungeonFloor | undefined, foe: Pick<Enemy, 'x' | 'y'>): boolean {
  if (!floor || !has(hero, 'ks_sunlit_pyre')) return false;
  return (effectiveStance(hero) === 'bright' && cheb(hero.x, hero.y, foe.x, foe.y) <= 3) || isLit(floor, foe.x, foe.y);
}
export const PYRE_MULT = 1.15;

/** Piercing Volley: an arrow goes on through a foe that is rooted or crippled. */
export function arrowPasses(hero: Hero, foe: Enemy): boolean {
  return has(hero, 'ks_piercing_volley') && (hasStatus(foe.statuses, 'rooted') || hasStatus(foe.statuses, 'crippled'));
}

/** After a melee blow has landed. */
export function capstoneBlow(hero: Hero, foe: Enemy, outcome: Pick<AttackOutcome, 'crit' | 'surprise'>, flank: boolean, turn: number): void {
  if (flank && foe.hp > 0 && has(hero, 'ks_serrated_edge')) applyStatus(foe.statuses, 'bleeding', 3, 2, 'Serrated Edge');
  if ((outcome.crit || outcome.surprise) && hasRelic(hero, 'torch_lens') && (hero.lensReadyAt ?? -Infinity) <= turn) {
    hero.lensReadyAt = turn + 3;
    addFuel(hero, 8);
    restoreSanity(hero, 4);
  }
}

/** Conduit Arc: a wand bolt into a foe standing in something that reacts gives its charge back, once every four turns. */
export function conduitArc(hero: Hero, item: Item, floor: DungeonFloor, foe: Enemy, turn: number, log: Log): void {
  if (!has(hero, 'ks_conduit_arc') || !ready(hero, turn)) return;
  const t = getTile(floor, foe.x, foe.y);
  if (!t || !(t.type === TileType.Water || t.type === TileType.Ice || (t.oil ?? 0) > 0 || t.toxicGas > 0 || t.paralyticGas > 0)) return;
  hero.keystoneReadyAt = turn + 4;
  item.charges = Math.min(item.maxCharges ?? 3, (item.charges ?? 0) + 1);
  log('⚡ Conduit Arc draws the charge back out of the ground.', 'positive');
}

/** Rift Surge: every third wand cast, a spark at the nearest foe in reach. Null when this cast isn't the third, or nobody is near. */
export function riftSpark(hero: Hero, item: Item, foes: readonly Enemy[], sees: (e: Enemy) => boolean): { foe: Enemy; damage: number } | null {
  if (!has(hero, 'ks_rift_surge')) return null;
  hero.riftCount = ((hero.riftCount ?? 0) + 1) % 3;
  if (hero.riftCount !== 0) return null;
  const foe = foes
    .filter((o) => o.hp > 0 && !o.isAlly && cheb(hero.x, hero.y, o.x, o.y) <= 4 && sees(o))
    .sort((a, b) => cheb(hero.x, hero.y, a.x, a.y) - cheb(hero.x, hero.y, b.x, b.y))[0];
  return foe ? { foe, damage: Math.max(4, Math.round((4 + item.level * 2) * 0.85)) } : null;
}

/** Bastion Counter: the hero braced against this blow, so whoever struck it is thrown back and loses a turn. */
export function bastionCounters(hero: Hero, foe: Enemy, outcome: Pick<AttackOutcome, 'note'>): boolean {
  return foe.hp > 0 && outcome.note === 'braced' && has(hero, 'ks_bastion_counter');
}

/** A foe has fallen to this hero: counters for the abyss contracts, then what the keystones and relics make of it. */
export function capstoneKill(hero: Hero, counts: { envKills?: number; darkKills?: number }, foe: Enemy, source: string, turn: number, log: Log): void {
  if (foe.isAlly) return;
  if (isRoomKill(source)) counts.envKills = (counts.envKills ?? 0) + 1;
  if (effectiveStance(hero) !== 'bright' || hasStatus(hero.statuses, 'invisibility')) {
    counts.darkKills = (counts.darkKills ?? 0) + 1;
    if (has(hero, 'ks_fade_to_black') && ready(hero, turn)) {
      hero.keystoneReadyAt = turn + 6;
      applyStatus(hero.statuses, 'invisibility', 2, 1, 'Fade to Black');
      log('🌑 Fade to Black: the dark closes over its killer.', 'positive');
    }
  }
  if ((foe.isElite || foe.isBoss) && hasRelic(hero, 'echoing_bell')) {
    hero.weaponCharges = hero.maxWeaponCharges;
    hero.shield += 8;
    log('🔔 The Echoing Bell tolls: every art charge returns, and 8 shielding.', 'positive');
  }
}

/** Briar Warden: a seed used or a trap sprung wraps its bearer in bark. */
export function briarBark(hero: Hero, log?: Log): void {
  if (!has(hero, 'ks_briar_warden')) return;
  applyStatus(hero.statuses, 'barkskin', 4, 3, 'Briar Warden');
  log?.('🌿 Briar Warden wraps its bearer in bark (+3 armour, 4 turns).', 'positive');
}
