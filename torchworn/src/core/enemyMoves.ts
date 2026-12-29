/**
 * Signature moves for regular foes (gameplay depth round 2, phase 1).
 *
 * Every non-boss foe has one thing it does besides walking up and swinging. Most new moves are telegraphed: the foe
 * spends a turn winding up and marks the tiles it will hit, then strikes exactly those tiles on its next turn. A
 * hero who steps off the marks takes nothing, and a foe whose move caught nobody is left Recovering (+25%). A stagger
 * or any paralysis cancels the wind-up.
 *
 * Both engines call this through `runEnemyTurn` (ai.ts), so solo and co-op play the same. Competitive matches turn
 * the moves off (their foes keep the tuning PvP was balanced with).
 */
import type { DeedSource } from './chronicle';
import { relicUnmovable } from './relics';
import { insulatorTakes, shockImmune } from './legendaries';
import { DIRS_8, TileType, type DungeonFloor, type Enemy, type EnemyKind, type Hero } from './types';
import { chebyshev, getTile, hasLineOfSight, isPassable, isSolid } from './fov';
import type { SeededRNG } from './rng';
import type { EventBus } from './events';
import { applyStatus, hasStatus } from './status';
import { resolveEnemyAttack } from './combat';
import { applyChargeStoneCrash, heroBracedCovers, heroShieldCovers, SHIELD_BLOCK_KEEP } from './combatTactics';
import { igniteArea, type EnvDamageCallback } from './environment';
import { GAS_FLASH, waterPool } from './elements';
import { FIREPROOF } from './senses';
import { createItemFromTemplate } from './content';
import { effectiveStance, setFuel, torchFuel } from './light';

export type MoveShape = 'line' | 'cone' | 'ring' | 'self' | 'ally' | 'adjacent' | 'ranged';

export interface FoeMoveInfo {
  name: string;
  icon: string;
  /** What it does, one line. */
  text: string;
  /** How to beat it, one line (shown on the inspect card and in the codex). */
  counter: string;
  /** True when the move is run by this module (false: an older special handled elsewhere). */
  scripted: boolean;
  windup?: boolean;
  shape?: MoveShape;
  cooldown?: number;
}

/**
 * One entry for every regular foe. `scripted` moves live here; the rest describe specials that already existed in
 * ai.ts / combat.ts / the engines, so the inspect card and codex can show them the same way.
 */
export const FOE_MOVES: Record<Exclude<EnemyKind, 'mire_sovereign' | 'razor_phantom' | 'ironclad_colossus' | 'sovereign_auric' | 'vaelor'>, FoeMoveInfo> = {
  // --- Sunken Cisterns
  rat: { name: 'Swarm', icon: '🐀', text: 'Bites harder for every other vole next to you.', counter: 'Fight in a corridor so only one can reach you.', scripted: true, shape: 'adjacent' },
  albino_rat: { name: 'Jagged Bite', icon: '🩸', text: 'Its bites often leave you bleeding.', counter: 'Kill it fast; bleeding stops when you stand still.', scripted: false },
  gnoll: { name: 'Lunge', icon: '🐺', text: 'Winds up, then dashes 3 tiles in a line and bites.', counter: 'Sidestep the marked line, then hit it while it recovers.', scripted: true, windup: true, shape: 'line', cooldown: 5 },
  crab: { name: 'Shell Up', icon: '🦀', text: 'When hurt, it pulls into its shell and shrugs off blows for a few turns.', counter: 'Kick it to break the shell, or wait it out.', scripted: true, shape: 'self', cooldown: 12 },
  swarm: { name: 'Split', icon: '🪰', text: 'Melee blows split it into two smaller swarms.', counter: 'Use fire, a wand or a thrown weapon.', scripted: false },
  slime: { name: 'Ooze Body', icon: '🟢', text: 'Huge single hits barely hurt it, and it corrodes your armor.', counter: 'Many quick hits, not one big one.', scripted: false },
  fetid_rat: { name: 'Stench', icon: '☁️', text: 'Hitting it may burst a cloud of toxic gas.', counter: 'Kill it from range, or step out of the cloud.', scripted: false },
  bog_chanter: { name: 'Murk Call', icon: '🫧', text: 'Winds up, then floods the 3×3 around you: the surge slows you and drowns some of your torch oil.', counter: 'Step out of the marked square; close in, it is frail.', scripted: true, windup: true, shape: 'ring', cooldown: 6 },
  // --- Iron Gaol
  skeleton: { name: 'Bone Burst', icon: '💀', text: 'It bursts into shrapnel when it dies next to you.', counter: 'Finish it from range, or step back for the last blow.', scripted: false },
  thief: { name: 'Oil Thief', icon: '🫗', text: 'Steals lamp oil from your torch (or gold), then runs.', counter: 'Kill it before it gets away: it drops what it took.', scripted: true, shape: 'adjacent' },
  prison_guard: { name: 'Chain Pull', icon: '⛓️', text: 'Hooks you from 4 tiles away and drags you next to it.', counter: 'Break line of sight, or stay out of reach.', scripted: false },
  spark_automaton: { name: 'Discharge', icon: '⚡', text: 'Winds up, then shocks everything within 2 tiles.', counter: 'Back off out of the marked ring.', scripted: true, windup: true, shape: 'ring', cooldown: 7 },
  gaol_bulwark: { name: 'Tower Shield', icon: '🛡️', text: 'Blocks most blows from the front; turning costs it a turn.', counter: 'Flank it: step round its side.', scripted: false },
  bell_ringer: { name: 'Alarm Bell', icon: '🔔', text: 'When it spots you it raises its bell, then rings it: every sleeper within 10 tiles wakes and comes to look.', counter: 'Kill or stagger it while the bell is raised, or slip past unseen.', scripted: true, windup: true, shape: 'self', cooldown: 90 },
  chain_binder: { name: 'Binding Chain', icon: '🔗', text: 'Its chain shot roots you in place.', counter: 'Close in fast or break line of sight.', scripted: false },
  // --- Crystal Caves
  bat: { name: 'Dive', icon: '🦇', text: 'Swoops from 4 tiles onto a hero carrying a bright torch.', counter: 'Turn the torch to Low or douse it.', scripted: true, shape: 'adjacent', cooldown: 5 },
  brute: { name: 'Haymaker', icon: '👊', text: 'Winds up a huge swing across the 3 tiles in front of it.', counter: 'Step back out of the arc, then punish it.', scripted: true, windup: true, shape: 'cone', cooldown: 5 },
  shaman: { name: 'Rally', icon: '🥁', text: 'Drums its pack into a frenzy: they hit more often for 3 turns.', counter: 'Kill or stagger the shaman first.', scripted: true, shape: 'ally', cooldown: 6 },
  spinner: { name: 'Web Shot', icon: '🕸️', text: 'Spits a web that roots you for 2 turns.', counter: 'Break line of sight; fire burns it down.', scripted: true, shape: 'ranged', cooldown: 7 },
  silt_lurker: { name: 'Burrow', icon: '🪨', text: 'Tunnels through the silt and erupts beside you.', counter: 'Root it, or fight with your back to a wall.', scripted: false },
  shard_caller: { name: 'Crystal Song', icon: '💎', text: 'Calls crystal mites out of the walls; they shatter when it dies.', counter: 'Kill the caller, not the mites.', scripted: false },
  // --- Gilded Metropolis
  dwarf_ghoul: { name: 'Pounce', icon: '🧟', text: 'Crouches, then leaps 2 tiles onto you.', counter: 'Step off the marked line.', scripted: true, windup: true, shape: 'line', cooldown: 6 },
  dwarf_warlock: { name: 'Withering Bolt', icon: '🟣', text: 'Its bolts leave you weakened.', counter: 'Close in: it gives two steps, then has to stand, and it is frail up close.', scripted: false },
  monk_enemy: { name: 'Palm Strike', icon: '🖐️', text: 'Settles into a stance, then drives a palm through the two tiles in front of it and throws you back; against a wall it crushes.', counter: 'Step round it off the marked line, then punish the stance.', scripted: true, windup: true, shape: 'line', cooldown: 5 },
  golem: { name: 'Ground Slam', icon: '🗿', text: 'Winds up, then slams every tile around it and throws you back.', counter: 'Step out of the ring; never take it with your back to a wall.', scripted: true, windup: true, shape: 'ring', cooldown: 6 },
  gilded_chaplain: { name: 'Mending', icon: '✨', text: 'Heals the most hurt foe near it.', counter: 'Focus the chaplain first.', scripted: false },
  // --- Ember Halls
  succubus: { name: 'Beckon', icon: '💋', text: 'Draws you a step towards it from 3 tiles away.', counter: 'Break line of sight.', scripted: true, shape: 'ranged', cooldown: 6 },
  evil_eye: { name: 'Deathgaze', icon: '👁️', text: 'Charges a beam along a line to you.', counter: 'Break line of sight before it fires.', scripted: false },
  scorpio: { name: 'Crippling Sting', icon: '🦂', text: 'Its tail rises, then a heavy spine flies down a marked line and lames whoever is on it. Its ordinary spines are light.', counter: 'Step off the line, or put something solid between you. Then keep after it: it gives two steps and has to stand.', scripted: true, windup: true, shape: 'line', cooldown: 5 },
  burning_fist: { name: 'Flame Line', icon: '🔥', text: 'Winds up, then sends fire down a 4-tile line and relights sconces.', counter: 'Step off the line; water puts the fire out.', scripted: true, windup: true, shape: 'line', cooldown: 7 },
  cinder_herald: { name: 'Sigil', icon: '🔶', text: 'Brands a 3×3 square around you that erupts next turn.', counter: 'Step out of the square.', scripted: false },
  shade_duelist: { name: 'Slip Away', icon: '🗡️', text: 'Lunges, then slips back out of reach.', counter: 'Corner it against a wall.', scripted: false },
  brimstone_warden: { name: 'Brimstone Ward', icon: '🛡️', text: 'Its aura shields foes near it.', counter: 'Kill the warden or pull foes away from it.', scripted: false },
  cultist_acolyte: { name: 'Dark Ward & Mend', icon: '🕯️', text: 'Stays in the backline, shielding and mending wounded allies.', counter: 'Close in past its frontline or silence it.', scripted: false },
  clockwork_repairer: { name: 'Weld & Shield', icon: '🔧', text: 'Repairs wounded allies and charges their plating from the backline.', counter: 'Focus it before it shields an automaton.', scripted: false },
  scavenger: { name: 'Loot Snatch', icon: '🎒', text: 'Darts in to grab dropped gold or potions, then flees into the dark.', counter: 'Corner it or slay it to recover your loot.', scripted: false },
  necromancer: { name: 'Bone Revival', icon: '💀', text: 'Raises slain skeletons back from intact bone piles.', counter: 'Smash bone piles underfoot or burn them with fire.', scripted: false },
  // --- Anywhere
  mimic: { name: 'Disguise', icon: '📦', text: 'Waits as a treasure chest.', counter: 'Treasure floors hide more of them.', scripted: false },
  hollow: { name: 'Drawn to the Dark', icon: '🌑', text: 'Follows a frayed mind through the dark, then hunts it.', counter: 'Any real light: torch, fire, lava or a candle. Three turns of it and it is gone.', scripted: true, shape: 'adjacent' },
  arcane_ward: { name: 'Ward', icon: '🔷', text: 'A conjured ally that guards you.', counter: '', scripted: false },
};

export function foeMoveInfo(kind: EnemyKind): FoeMoveInfo | undefined {
  return (FOE_MOVES as Partial<Record<EnemyKind, FoeMoveInfo>>)[kind];
}

/** Another hero the move may also hit (co-op: everyone standing on the marked tiles takes the blow). */
export interface MoveBystander {
  hero: Hero;
  hurt: (amount: number, source: string) => void;
}

export interface MoveCtx {
  enemy: Enemy;
  floor: DungeonFloor;
  hero: Hero;
  rng: SeededRNG;
  events: EventBus;
  cb: EnvDamageCallback;
  dmgMult: number;
  noGraze?: boolean;
  canSeeHero: boolean;
  dist: number;
  bystanders?: MoveBystander[];
  allocId?: () => string;
  /** Time until this hero can act again, from now (the scheduler knows): warnings are measured in the hero's own turns. */
  readyIn?: (heroId: string) => number;
  /** The run so far, for what a guardian makes of it (encounterTies.ts). Absent: no history. */
  run?: () => DeedSource;
}

const BOSS_KINDS = new Set<EnemyKind>(['mire_sovereign', 'razor_phantom', 'ironclad_colossus', 'sovereign_auric', 'vaelor']);

// -------------------------------------------------------------------------------------------------------------------
// Geometry
// -------------------------------------------------------------------------------------------------------------------

function sgn(n: number): number {
  return n > 0 ? 1 : n < 0 ? -1 : 0;
}

/** The straight flight of a shot from one tile through another for `len`, up to the first thing that stops it. */
export function shotTiles(floor: DungeonFloor, x0: number, y0: number, tx: number, ty: number, len: number): { x: number; y: number }[] {
  const out: { x: number; y: number }[] = [];
  const n = Math.max(Math.abs(tx - x0), Math.abs(ty - y0));
  if (n === 0) return out;
  for (let i = 1; i <= len; i++) {
    const x = x0 + Math.round(((tx - x0) * i) / n);
    const y = y0 + Math.round(((ty - y0) * i) / n);
    if (!openForStrike(floor, x, y) || isSolid(getTile(floor, x, y)!.type)) break;
    out.push({ x, y });
  }
  return out;
}

export function openForStrike(floor: DungeonFloor, x: number, y: number): boolean {
  const c = getTile(floor, x, y);
  return Boolean(c && c.type !== TileType.Wall && c.type !== TileType.Void && c.type !== TileType.DoorSecret && c.type !== TileType.DoorClosed);
}

/** A straight 8-way line from the foe towards (tx, ty), `len` tiles long, stopping at walls. */
export function lineTiles(floor: DungeonFloor, fromX: number, fromY: number, tx: number, ty: number, len: number): { x: number; y: number }[] {
  const dx = sgn(tx - fromX);
  const dy = sgn(ty - fromY);
  const out: { x: number; y: number }[] = [];
  if (!dx && !dy) return out;
  for (let i = 1; i <= len; i++) {
    const x = fromX + dx * i;
    const y = fromY + dy * i;
    if (!openForStrike(floor, x, y)) break;
    out.push({ x, y });
  }
  return out;
}

/** The hero's tile and the two tiles beside it that are also next to the foe: the arc of a wide swing. */
export function coneTiles(floor: DungeonFloor, ex: number, ey: number, hx: number, hy: number): { x: number; y: number }[] {
  const out: { x: number; y: number }[] = [];
  for (const d of DIRS_8) {
    const x = ex + d.dx;
    const y = ey + d.dy;
    if (chebyshev(x, y, hx, hy) <= 1 && openForStrike(floor, x, y)) out.push({ x, y });
  }
  return out;
}

export function ringTiles(floor: DungeonFloor, ex: number, ey: number, radius: number): { x: number; y: number }[] {
  const out: { x: number; y: number }[] = [];
  for (let dy = -radius; dy <= radius; dy++) {
    for (let dx = -radius; dx <= radius; dx++) {
      if (!dx && !dy) continue;
      const x = ex + dx;
      const y = ey + dy;
      if (openForStrike(floor, x, y) && hasLineOfSight(floor, ex, ey, x, y, radius + 1)) out.push({ x, y });
    }
  }
  return out;
}

/** A co-op hero who is down or dead can't be targeted (solo heroes never carry these flags). */
export function isOut(h: Hero): boolean {
  const f = h as Hero & { dead?: boolean; downed?: boolean };
  return Boolean(f.dead || f.downed);
}

export function onTiles(tiles: { x: number; y: number }[], x: number, y: number): boolean {
  return tiles.some((t) => t.x === x && t.y === y);
}

export function occupiedByFoe(floor: DungeonFloor, x: number, y: number, ignoreId?: string): boolean {
  return floor.enemies.some((e) => e.hp > 0 && e.id !== ignoreId && e.x === x && e.y === y);
}

export function standable(floor: DungeonFloor, x: number, y: number): boolean {
  const c = getTile(floor, x, y);
  if (!c || !isPassable(c.type, false)) return false;
  return c.type !== TileType.Chasm && c.type !== TileType.Lava && c.type !== TileType.TrapRevealed && c.fire <= 0;
}

// -------------------------------------------------------------------------------------------------------------------
// Shared pieces
// -------------------------------------------------------------------------------------------------------------------

export interface Target {
  hero: Hero;
  hurt: (amount: number, source: string) => void;
}

export function targets(ctx: MoveCtx): Target[] {
  const out: Target[] = [{ hero: ctx.hero, hurt: ctx.cb.damageHero }];
  for (const b of ctx.bystanders ?? []) if (b.hero.id !== ctx.hero.id) out.push(b);
  return out;
}

/** Remember who was actually on a marked tile, rather than crediting every empty attack as a dodge. */
export function threatenedHeroes(ctx: MoveCtx, tiles: { x: number; y: number }[]): string[] {
  return targets(ctx).filter(({ hero }) => hero.hp > 0 && !isOut(hero) && onTiles(tiles, hero.x, hero.y)).map(({ hero }) => hero.id);
}

/** Credit only a living, originally threatened hero who is off all marked tiles when the attack resolves. */
export function recordEvadedTelegraph(ctx: MoveCtx, windup: NonNullable<Enemy['windup']>): void {
  const threatened = new Set(windup.threatenedHeroIds ?? []);
  for (const { hero } of targets(ctx)) {
    if (threatened.has(hero.id) && hero.hp > 0 && !isOut(hero) && !onTiles(windup.tiles, hero.x, hero.y)) {
      ctx.events.emit({ type: 'telegraph_evaded', heroId: hero.id, enemyId: ctx.enemy.id });
    }
  }
}

export function anyHeroAt(ctx: MoveCtx, x: number, y: number): boolean {
  return targets(ctx).some((t) => t.hero.x === x && t.hero.y === y);
}

/** One blow from the foe's move against one hero. Returns the damage dealt. */
export function strike(ctx: MoveCtx, t: Target, mult: number, label: string, smash = false): number {
  const { enemy, rng } = ctx;
  const outcome = resolveEnemyAttack(enemy, t.hero, rng, { noGraze: ctx.noGraze, floor: ctx.floor, dmgMult: ctx.dmgMult * mult, isPumpSmash: smash });
  ctx.events.emit({
    type: 'attack',
    attackerId: enemy.id,
    defenderId: t.hero.id,
    damage: outcome.damage,
    hit: outcome.hit,
    graze: outcome.graze,
    surprise: false,
    crit: !outcome.graze && outcome.hit,
    x: t.hero.x,
    y: t.hero.y,
  });
  if (!outcome.hit) {
    ctx.cb.addLog(`You twist clear of ${enemy.name}'s ${label}.`, 'info');
    return 0;
  }
  if (outcome.damage > 0) t.hurt(outcome.damage, `${enemy.name} (${label})`);
  ctx.cb.addLog(`${enemy.name}'s ${label} ${outcome.graze ? 'grazes' : 'hits'} you for ${outcome.damage}!`, outcome.damage > 0 ? 'danger' : 'info');
  return outcome.damage;
}

/**
 * Throw a hero one tile directly away from (fromX, fromY). If the tile behind is a wall, a foe, a pit, lava or fire,
 * the hero is crushed against it for extra damage instead of being moved.
 */
export function knockBack(ctx: MoveCtx, t: Target, fromX: number, fromY: number, baseDamage: number): void {
  if (relicUnmovable(t.hero)) return; // round 2: Anchor Stone
  const dx = sgn(t.hero.x - fromX);
  const dy = sgn(t.hero.y - fromY);
  const nx = t.hero.x + dx;
  const ny = t.hero.y + dy;
  const blocked =
    !standable(ctx.floor, nx, ny) || occupiedByFoe(ctx.floor, nx, ny) || targets(ctx).some((o) => o.hero !== t.hero && o.hero.x === nx && o.hero.y === ny);
  if (blocked) {
    const crush = Math.max(1, Math.round(baseDamage * 0.5));
    t.hurt(crush, `${ctx.enemy.name} (crushed)`);
    ctx.cb.addLog(`You're slammed against what's behind you for ${crush} more!`, 'danger');
    return;
  }
  const ox = t.hero.x;
  const oy = t.hero.y;
  t.hero.x = nx;
  t.hero.y = ny;
  ctx.events.emit({ type: 'actor_moved', actorId: t.hero.id, fromX: ox, fromY: oy, toX: nx, toY: ny });
}

/**
 * What a move did with the foe's turn. `free`: the move took no time (a wind-up is marked, a shell raised, a drum
 * struck) and the foe still fights normally this turn. Measured 2026-12-12: when wind-ups cost the foe its attack,
 * the careful bot (which steps off every marked tile) won 62% instead of 25%. A dodge should avoid an extra blow,
 * not cancel the foe's normal one.
 */
export interface MoveResult {
  timeSpent: number;
  free?: boolean;
}

/**
 * Element reactions: a discharge that touches water runs through the pool, jolting everyone wading in it, its own
 * kind included (lure an automaton beside wet foes). Deterministic: a fixed share, no roll.
 */
function conductDischarge(ctx: MoveCtx, tiles: { x: number; y: number }[], already: Target[]): void {
  const { floor, enemy } = ctx;
  const wet = new Set<number>();
  for (const p of tiles) {
    if (getTile(floor, p.x, p.y)?.type !== TileType.Water || wet.has(p.y * floor.width + p.x)) continue;
    for (const q of waterPool(floor, p.x, p.y)) wet.add(q.y * floor.width + q.x);
  }
  if (wet.size === 0) return;
  const ring = new Set(tiles.map((p) => p.y * floor.width + p.x));
  const share = Math.max(2, Math.round(2 + floor.depth * 0.3));
  let n = 0;
  for (const e of [...floor.enemies]) {
    const k = e.y * floor.width + e.x;
    if (e.id === enemy.id || e.hp <= 0 || !wet.has(k) || hasStatus(e.statuses, 'levitation')) continue;
    ctx.cb.damageEnemy(e, share, 'charged water');
    n++;
  }
  for (const t of targets(ctx)) {
    const k = t.hero.y * floor.width + t.hero.x;
    if (already.includes(t) || ring.has(k) || !wet.has(k) || isOut(t.hero) || hasStatus(t.hero.statuses, 'levitation') || shockImmune(t.hero)) continue;
    if (insulatorTakes(t.hero)) {
      ctx.cb.addLog('⚡ The Porcelain Insulator takes the jolt and cracks.', 'positive');
      continue;
    }
    t.hurt(share, `${enemy.name} (charged water)`);
    n++;
  }
  if (n > 0) ctx.cb.addLog(`⚡ The discharge races through the water and jolts ${n === 1 ? 'one more' : `${n} more`}!`, 'combat');
}

function startWindup(ctx: MoveCtx, info: FoeMoveInfo, tiles: { x: number; y: number }[], msg: string): MoveResult {
  ctx.enemy.windup = { moveId: ctx.enemy.kind, tiles, fromX: ctx.enemy.x, fromY: ctx.enemy.y, threatenedHeroIds: threatenedHeroes(ctx, tiles) };
  ctx.enemy.moveCooldown = info.cooldown ?? 5;
  ctx.events.emit({ type: 'boss_telegraph', enemyId: ctx.enemy.id, x: ctx.enemy.x, y: ctx.enemy.y, stage: 1, label: info.name });
  ctx.cb.addLog(`${info.icon} ${msg}`, 'danger');
  return { timeSpent: 0, free: true };
}

// -------------------------------------------------------------------------------------------------------------------
// Wind-ups resolve on the tiles they marked
// -------------------------------------------------------------------------------------------------------------------

/**
 * TODO #2: a wind-up that lands while a shield-bearer holds its shield up toward the foe. The blow keeps only part of
 * its damage, and the foe is left open: the next hero blow on it is a riposte (an opening).
 */
function shieldWindup(ctx: MoveCtx, t: Target): Target {
  const { enemy } = ctx;
  if (heroShieldCovers(t.hero, enemy.x, enemy.y)) {
    enemy.riposteReady = true;
    ctx.cb.addLog(`🛡️ Your shield catches ${enemy.name}'s wind-up. It's open: strike back!`, 'positive');
    return {
      hero: t.hero,
      hurt: (amount, source) => {
        const kept = Math.floor(amount * SHIELD_BLOCK_KEEP);
        if (amount > kept) ctx.cb.addLog(`Your shield takes ${amount - kept} of the blow.`, 'info');
        t.hurt(kept, source);
      },
    };
  }
  if (heroBracedCovers(t.hero, enemy.x, enemy.y)) {
    enemy.riposteReady = true;
    ctx.cb.addLog(`▣ Your brace catches ${enemy.name}'s wind-up. It's open: strike back!`, 'positive');
  }
  return t;
}

// ---- firebrand (reactive dungeon) ---------------------------------------------------------------------------------

/** Foes that carry flame, and have the wits to use the ground you stand on. */
export const FIRE_HANDS: ReadonlySet<EnemyKind> = new Set<EnemyKind>(['prison_guard', 'cultist_acolyte', 'cinder_herald', 'brimstone_warden', 'burning_fist']);
export const BRAND_COOLDOWN = 9;

/** Would a flame dropped here take hold: oil, gas, or grass? Bare stone gives a brand nothing to burn. */
export function catchesFire(floor: DungeonFloor, x: number, y: number): boolean {
  const c = getTile(floor, x, y);
  if (!c || c.fire > 0) return false;
  return (c.oil ?? 0) > 0 || c.toxicGas > GAS_FLASH || c.type === TileType.HighGrass || c.type === TileType.Grass;
}

/**
 * The hero is standing in something that burns, and this foe has fire: it marks the ground and throws a brand next turn.
 * Everything it lights is what was already lying there, so the answer is to be off it (or not to fight in it at all).
 */
function tryFirebrand(ctx: MoveCtx): MoveResult | null {
  const { enemy, floor, hero, canSeeHero, dist } = ctx;
  if (!FIRE_HANDS.has(enemy.kind) || floor.plainSenses) return null;
  if ((enemy.brandCooldown ?? 0) > 0) {
    enemy.brandCooldown = enemy.brandCooldown! - 1;
    return null;
  }
  if (!canSeeHero || dist < 2 || dist > 6 || isOut(hero) || enemy.aiState !== 'hunting' || hasStatus(enemy.statuses, 'charm')) return null;
  if (!catchesFire(floor, hero.x, hero.y)) return null;
  // not if it would burn itself: it must stand clear of what it means to light
  if (!FIREPROOF.has(enemy.kind) && catchesFire(floor, enemy.x, enemy.y)) return null;
  const tiles = [{ x: hero.x, y: hero.y }, ...DIRS_8.map((d) => ({ x: hero.x + d.dx, y: hero.y + d.dy }))].filter((p) => catchesFire(floor, p.x, p.y));
  enemy.brandCooldown = BRAND_COOLDOWN;
  enemy.windup = { moveId: 'firebrand', tiles, fromX: enemy.x, fromY: enemy.y, name: 'Firebrand', icon: '🔥', counter: 'get off what burns!', threatenedHeroIds: threatenedHeroes(ctx, tiles) };
  ctx.events.emit({ type: 'boss_telegraph', enemyId: enemy.id, x: enemy.x, y: enemy.y, stage: 1, label: 'Firebrand' });
  const c = getTile(floor, hero.x, hero.y)!;
  const under = (c.oil ?? 0) > 0 ? 'the oil' : c.toxicGas > GAS_FLASH ? 'the gas' : 'the grass';
  ctx.cb.addLog(`🔥 ${enemy.name} looks at ${under} around you and raises a brand. Get off it!`, 'danger');
  return { timeSpent: 1 };
}

/** Called at the start of the foe's turn when it has a wind-up stored. Always uses the turn. */
export function resolveWindup(ctx: MoveCtx): { timeSpent: number } {
  const { enemy, floor } = ctx;
  const w = enemy.windup!;
  enemy.windup = undefined;
  const tiles = w.tiles;
  recordEvadedTelegraph(ctx, w);
  const hit = targets(ctx)
    .filter((t) => onTiles(tiles, t.hero.x, t.hero.y) && !isOut(t.hero))
    .map((t) => shieldWindup(ctx, t));
  const info = foeMoveInfo(enemy.kind);
  const name = info?.name ?? 'attack';

  if (w.moveId === 'sound_alarm') {
    enemy.alarmSounded = true;
    let woken = 0;
    for (const e of floor.enemies) {
      if (e.id === enemy.id || e.hp <= 0 || e.isAlly || e.isBoss || chebyshev(e.x, e.y, enemy.x, enemy.y) > 12) continue;
      if (e.aiState !== 'sleeping' && e.aiState !== 'wandering') continue;
      if (e.aiState === 'sleeping') {
        woken++;
        e.alerted = true;
        ctx.events.emit({ type: 'enemy_alert', enemyId: e.id, state: 'alert', x: e.x, y: e.y });
      }
      e.aiState = 'investigating';
      e.targetX = ctx.hero.x;
      e.targetY = ctx.hero.y;
    }
    ctx.events.emit({ type: 'distant_sound', x: enemy.x, y: enemy.y, kind: 'bell_ringer' });
    ctx.events.emit({ type: 'explosion', x: enemy.x, y: enemy.y, radius: 2, color: '#eab308' });
    ctx.cb.addLog(
      woken > 0
        ? `📯 ${enemy.name} blows the alarm horn, alerting ${woken} nearby guard${woken > 1 ? 's' : ''}!`
        : `📯 ${enemy.name} blows the alarm horn through the garrison!`,
      'danger'
    );
    return { timeSpent: 1 };
  }

  if (w.moveId === 'firebrand') {
    const at = tiles[0] ?? { x: ctx.hero.x, y: ctx.hero.y };
    ctx.events.emit({ type: 'projectile', fromX: enemy.x, fromY: enemy.y, toX: at.x, toY: at.y, color: '#f97316', style: 'fire' });
    for (const p of tiles) if (catchesFire(floor, p.x, p.y)) igniteArea(floor, p.x, p.y, 0);
    ctx.cb.addLog(hit.length ? `🔥 ${enemy.name}'s brand lands, and the ground goes up.` : `🔥 ${enemy.name}'s brand lights the ground you left.`, hit.length ? 'danger' : 'positive');
    return { timeSpent: 1 };
  }

  switch (w.moveId) {
    case 'gnoll':
    case 'dwarf_ghoul': {
      // dash along the line: stop before the first hero, foe or wall
      const ox = enemy.x;
      const oy = enemy.y;
      let stopX = enemy.x;
      let stopY = enemy.y;
      for (const p of tiles) {
        if (anyHeroAt(ctx, p.x, p.y) || occupiedByFoe(floor, p.x, p.y, enemy.id) || !standable(floor, p.x, p.y)) break;
        stopX = p.x;
        stopY = p.y;
      }
      if (stopX !== ox || stopY !== oy) {
        enemy.x = stopX;
        enemy.y = stopY;
        ctx.events.emit({ type: 'actor_moved', actorId: enemy.id, fromX: ox, fromY: oy, toX: stopX, toY: stopY });
      }
      const victim = hit.find((t) => chebyshev(t.hero.x, t.hero.y, enemy.x, enemy.y) <= 1);
      // #2606: a charge that finds stone instead of a hero cracks the charger's own guard. Nothing says so beforehand.
      const cdx = sgn((tiles[0]?.x ?? ox) - ox);
      const cdy = sgn((tiles[0]?.y ?? oy) - oy);
      if (!victim && (cdx || cdy) && applyChargeStoneCrash(enemy, floor, enemy.x + cdx, enemy.y + cdy)) {
        ctx.events.emit({ type: 'explosion', x: enemy.x + cdx, y: enemy.y + cdy, radius: 0, color: '#a8a29e' });
        ctx.cb.addLog(`🪨 ${enemy.name} charges headlong into the stone and its guard cracks!`, 'positive');
        break;
      }
      if (victim) strike(ctx, victim, w.moveId === 'gnoll' ? 1.6 : 1.5, name.toLowerCase());
      else ctx.cb.addLog(`${enemy.name}'s ${name.toLowerCase()} bites empty air. It's open!`, 'positive');
      break;
    }
    case 'brute': {
      ctx.events.emit({ type: 'explosion', x: enemy.x, y: enemy.y, radius: 1, color: '#f97316' });
      if (hit.length === 0) ctx.cb.addLog(`${enemy.name}'s haymaker swings through empty air. Punish it!`, 'positive');
      for (const t of hit) strike(ctx, t, 2.1, 'haymaker');
      break;
    }
    case 'monk_enemy': {
      if (hit.length === 0) ctx.cb.addLog(`${enemy.name}'s palm splits the air where you stood. It's open!`, 'positive');
      for (const t of hit) {
        const dmg = strike(ctx, t, 1.7, 'palm strike');
        if (dmg > 0) knockBack(ctx, t, enemy.x, enemy.y, dmg);
      }
      break;
    }
    case 'scorpio': {
      const end = tiles[tiles.length - 1];
      if (end) ctx.events.emit({ type: 'projectile', fromX: enemy.x, fromY: enemy.y, toX: end.x, toY: end.y, color: '#fbbf24', style: 'arrow' });
      if (hit.length === 0) ctx.cb.addLog(`${enemy.name}'s spine shatters on the stone. Its tail is spent: close in!`, 'positive');
      for (const t of hit) {
        const dmg = strike(ctx, t, 1.8, 'heavy spine');
        if (dmg > 0) applyStatus(t.hero.statuses, 'crippled', 3, 1, enemy.name);
      }
      break;
    }
    case 'golem': {
      ctx.events.emit({ type: 'explosion', x: enemy.x, y: enemy.y, radius: 1, color: '#a8a29e' });
      if (hit.length === 0) ctx.cb.addLog(`${enemy.name} slams the empty floor. It's off balance!`, 'positive');
      for (const t of hit) {
        const dmg = strike(ctx, t, 1.6, 'ground slam');
        if (dmg > 0) knockBack(ctx, t, enemy.x, enemy.y, dmg);
      }
      break;
    }
    case 'spark_automaton': {
      ctx.events.emit({ type: 'explosion', x: enemy.x, y: enemy.y, radius: 2, color: '#facc15' });
      if (hit.length === 0) ctx.cb.addLog(`${enemy.name} discharges into nothing and sputters.`, 'positive');
      for (const t of hit) strike(ctx, t, 1.5, 'discharge');
      conductDischarge(ctx, tiles, hit);
      break;
    }
    case 'burning_fist': {
      for (const p of tiles) {
        const c = getTile(floor, p.x, p.y);
        if (c && c.type !== TileType.Water) igniteArea(floor, p.x, p.y, 0);
      }
      // the flame reaches up the walls: cold sconces along the line catch
      for (const s of floor.sconces ?? []) {
        if (!s.lit && tiles.some((p) => chebyshev(p.x, p.y, s.x, s.y) <= 1)) {
          s.lit = true;
          ctx.cb.addLog('The flame line catches a cold sconce.', 'info');
        }
      }
      ctx.events.emit({ type: 'projectile', fromX: enemy.x, fromY: enemy.y, toX: tiles[tiles.length - 1]?.x ?? enemy.x, toY: tiles[tiles.length - 1]?.y ?? enemy.y, color: '#f97316', style: 'fire' });
      if (hit.length === 0) ctx.cb.addLog(`${enemy.name}'s flame line roars past you.`, 'positive');
      for (const t of hit) {
        const dmg = strike(ctx, t, 1.3, 'flame line');
        if (dmg > 0) applyStatus(t.hero.statuses, 'burning', 3, 1, enemy.name);
      }
      break;
    }
    case 'bog_chanter': {
      ctx.events.emit({ type: 'explosion', x: tiles[0]?.x ?? enemy.x, y: tiles[0]?.y ?? enemy.y, radius: 1, color: '#65a30d' });
      if (hit.length === 0) ctx.cb.addLog(`${enemy.name}'s murk surges up around empty stone.`, 'positive');
      for (const t of hit) {
        strike(ctx, t, 0.7, 'murk surge');
        applyStatus(t.hero.statuses, 'slow', 2, 1, enemy.name);
        const fuel = torchFuel(t.hero);
        // Drowns some oil but never puts a torch out on its own: darkness is a pressure, not an instant loss.
        const left = Math.max(Math.min(fuel, 40), fuel - 45);
        if (left < fuel) {
          setFuel(t.hero, left);
          ctx.cb.addLog(`🫧 Black water slops over your torch: −${fuel - left} oil, and the mud drags at your legs.`, 'danger');
        }
      }
      break;
    }
    case 'bell_ringer': {
      // The bell carries through stone: no path needed. Sleepers and wanderers come to where the hero was seen.
      let woken = 0;
      for (const e of floor.enemies) {
        if (e.id === enemy.id || e.hp <= 0 || e.isAlly || e.isBoss || chebyshev(e.x, e.y, enemy.x, enemy.y) > 10) continue;
        if (e.aiState !== 'sleeping' && e.aiState !== 'wandering') continue;
        if (e.aiState === 'sleeping') {
          woken++;
          e.alerted = true;
          ctx.events.emit({ type: 'enemy_alert', enemyId: e.id, state: 'alert', x: e.x, y: e.y });
        }
        e.aiState = 'investigating';
        e.targetX = ctx.hero.x;
        e.targetY = ctx.hero.y;
      }
      ctx.events.emit({ type: 'distant_sound', x: enemy.x, y: enemy.y, kind: 'bell_ringer' });
      ctx.events.emit({ type: 'explosion', x: enemy.x, y: enemy.y, radius: 2, color: '#d6a84a' });
      ctx.cb.addLog(
        woken > 0 ? `🔔 CLANG! CLANG! The alarm bell wakes ${woken} sleeper${woken > 1 ? 's' : ''} on the block!` : '🔔 The alarm bell clangs through the halls.',
        'danger'
      );
      enemy.aiState = 'fleeing';
      enemy.fleeTurns = 4;
      // ringing is not a missed attack: no recovery opening
      return { timeSpent: 1 };
    }
    default:
      break;
  }
  // a move that caught nobody leaves the foe open; one that landed doesn't (it already cost the foe its wind-up turn)
  if (hit.length === 0) enemy.recoveryTurns = Math.max(enemy.recoveryTurns ?? 0, 1);
  return { timeSpent: 1 };
}

// -------------------------------------------------------------------------------------------------------------------
// Trying a move
// -------------------------------------------------------------------------------------------------------------------

/**
 * Called each turn a hostile, awake foe acts (after state changes, before roles and attacks). Returns a result when
 * the foe used its turn on its move, or null to carry on with the normal AI.
 */
export function tryFoeMove(ctx: MoveCtx): MoveResult | null {
  const { enemy, floor, hero, rng, canSeeHero, dist } = ctx;
  if (BOSS_KINDS.has(enemy.kind) || enemy.isAlly || enemy.summonerId) return null;
  const info = foeMoveInfo(enemy.kind);
  if ((enemy.moveCooldown ?? 0) > 0) enemy.moveCooldown = (enemy.moveCooldown ?? 1) - 1;
  const ready = (enemy.moveCooldown ?? 0) <= 0;
  // #27: Garrisoned sentinels wind up "Sound Alarm" once if nearby rooms have sleepers/wanderers
  if (
    (enemy.kind === 'prison_guard' || enemy.kind === 'monk_enemy') &&
    !enemy.alarmSounded &&
    ready &&
    canSeeHero &&
    dist <= 7 &&
    !hasStatus(enemy.statuses, 'charm') &&
    enemy.aiState !== 'fleeing' &&
    enemy.aiState !== 'sleeping' &&
    !isOut(hero)
  ) {
    const nearby = floor.enemies.some(
      (e) =>
        e.id !== enemy.id &&
        e.hp > 0 &&
        !e.isAlly &&
        !e.isBoss &&
        (e.aiState === 'sleeping' || e.aiState === 'wandering') &&
        chebyshev(e.x, e.y, enemy.x, enemy.y) <= 12
    );
    if (nearby) {
      enemy.windup = { moveId: 'sound_alarm', tiles: [], fromX: enemy.x, fromY: enemy.y, name: 'Sound Alarm', icon: '📯' };
      enemy.moveCooldown = 6;
      ctx.events.emit({ type: 'boss_telegraph', enemyId: enemy.id, x: enemy.x, y: enemy.y, stage: 1, label: 'Sound Alarm' });
      ctx.cb.addLog(`📯 ${enemy.name} raises a war-horn to sound the alarm! Interrupt or stagger it!`, 'danger');
      return { timeSpent: 1 };
    }
  }

  const brand = tryFirebrand(ctx);
  if (brand) return brand;

  if (!info?.scripted) return null;
  if (!ready || hasStatus(enemy.statuses, 'charm') || enemy.aiState === 'fleeing' || enemy.aiState === 'sleeping') return null;
  if (isOut(hero)) return null;

  switch (enemy.kind) {
    case 'gnoll':
    case 'dwarf_ghoul': {
      const reach = enemy.kind === 'gnoll' ? 3 : 2;
      if (!canSeeHero || dist < 2 || dist > reach || !rng.chance(0.55)) return null;
      // only straight or true-diagonal lines: the dash is a clean line the player can read
      const adx = Math.abs(hero.x - enemy.x);
      const ady = Math.abs(hero.y - enemy.y);
      if (adx !== 0 && ady !== 0 && adx !== ady) return null;
      const tiles = lineTiles(floor, enemy.x, enemy.y, hero.x, hero.y, reach);
      if (!onTiles(tiles, hero.x, hero.y)) return null;
      return startWindup(ctx, info, tiles, `${enemy.name} crouches low, ready to ${info.name.toLowerCase()}! Get off the marked line!`);
    }
    case 'brute': {
      if (!canSeeHero || dist !== 1 || !rng.chance(0.4)) return null;
      return startWindup(ctx, info, coneTiles(floor, enemy.x, enemy.y, hero.x, hero.y), `${enemy.name} rears back for a haymaker! Step out of the arc!`);
    }
    case 'golem': {
      if (!canSeeHero || dist !== 1 || !rng.chance(0.4)) return null;
      return startWindup(ctx, info, ringTiles(floor, enemy.x, enemy.y, 1), `${enemy.name} raises both fists for a ground slam! Get clear!`);
    }
    case 'spark_automaton': {
      if (!canSeeHero || dist > 2 || !rng.chance(0.5)) return null;
      return startWindup(ctx, info, ringTiles(floor, enemy.x, enemy.y, 2), `${enemy.name} crackles and builds a charge! Back off 3 tiles!`);
    }
    case 'burning_fist': {
      if (!canSeeHero || dist < 2 || dist > 4 || !rng.chance(0.5)) return null;
      const adx = Math.abs(hero.x - enemy.x);
      const ady = Math.abs(hero.y - enemy.y);
      if (adx !== 0 && ady !== 0 && adx !== ady) return null;
      const tiles = lineTiles(floor, enemy.x, enemy.y, hero.x, hero.y, 4);
      if (!onTiles(tiles, hero.x, hero.y)) return null;
      return startWindup(ctx, info, tiles, `${enemy.name} draws back a burning fist! Step off the line!`);
    }
    case 'bog_chanter': {
      if (!canSeeHero || dist < 2 || dist > 5 || !rng.chance(0.5)) return null;
      const tiles: { x: number; y: number }[] = [];
      for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) if (openForStrike(floor, hero.x + dx, hero.y + dy)) tiles.push({ x: hero.x + dx, y: hero.y + dy });
      // the centre first, so the splash lands where the hero stood
      tiles.sort((a, b) => chebyshev(a.x, a.y, hero.x, hero.y) - chebyshev(b.x, b.y, hero.x, hero.y));
      return startWindup(ctx, info, tiles, `${enemy.name}'s throat swells: the water is rising around you! Step out of the marked square!`);
    }
    case 'bell_ringer': {
      if (!canSeeHero || dist > 8) return null;
      return startWindup(ctx, info, [], `${enemy.name} raises his alarm bell! Stop him before he rings it!`);
    }
    case 'crab': {
      if (enemy.hp > enemy.maxHp * 0.5 || hasStatus(enemy.statuses, 'barkskin')) return null;
      applyStatus(enemy.statuses, 'barkskin', 4, 4, 'shell');
      enemy.moveCooldown = info.cooldown ?? 12;
      ctx.cb.addLog(`${enemy.name} pulls into its shell! Kick it to crack it open.`, 'info');
      return { timeSpent: 0, free: true };
    }
    case 'shaman': {
      if (!canSeeHero) return null;
      const pack = floor.enemies.filter(
        (e) => e.id !== enemy.id && e.hp > 0 && !e.isAlly && chebyshev(e.x, e.y, enemy.x, enemy.y) <= 3 && !hasStatus(e.statuses, 'rallied')
      );
      if (pack.length === 0) return null;
      for (const e of pack) applyStatus(e.statuses, 'rallied', 3, 1, enemy.name);
      enemy.moveCooldown = info.cooldown ?? 6;
      ctx.events.emit({ type: 'explosion', x: enemy.x, y: enemy.y, radius: 1, color: '#f59e0b' });
      ctx.cb.addLog(`🥁 ${enemy.name} drums ${pack.length} foe${pack.length > 1 ? 's' : ''} into a frenzy! Silence it first.`, 'danger');
      return { timeSpent: 0, free: true };
    }
    case 'spinner': {
      if (!canSeeHero || dist < 2 || dist > 4 || hasStatus(hero.statuses, 'rooted') || relicUnmovable(hero) || !rng.chance(0.5)) return null;
      enemy.moveCooldown = info.cooldown ?? 7;
      ctx.events.emit({ type: 'projectile', fromX: enemy.x, fromY: enemy.y, toX: hero.x, toY: hero.y, color: '#e5e7eb', style: 'magic' });
      const outcome = resolveEnemyAttack(enemy, hero, rng, { noGraze: true, floor, dmgMult: ctx.dmgMult * 0.4 });
      if (outcome.hit) {
        if (outcome.damage > 0) ctx.cb.damageHero(outcome.damage, `${enemy.name} (web)`);
        applyStatus(hero.statuses, 'rooted', 2, 1, 'web');
        ctx.cb.addLog(`🕸️ ${enemy.name}'s web pins your legs: rooted for 2 turns!`, 'danger');
      } else {
        ctx.cb.addLog(`You duck ${enemy.name}'s web.`, 'info');
      }
      return { timeSpent: 1 };
    }
    case 'succubus': {
      if (!canSeeHero || dist < 2 || dist > 3 || hasStatus(hero.statuses, 'rooted') || relicUnmovable(hero) || !rng.chance(0.5)) return null;
      const nx = hero.x + sgn(enemy.x - hero.x);
      const ny = hero.y + sgn(enemy.y - hero.y);
      if (!standable(floor, nx, ny) || occupiedByFoe(floor, nx, ny) || anyHeroAt(ctx, nx, ny)) return null;
      enemy.moveCooldown = info.cooldown ?? 6;
      const ox = hero.x;
      const oy = hero.y;
      hero.x = nx;
      hero.y = ny;
      ctx.events.emit({ type: 'actor_moved', actorId: hero.id, fromX: ox, fromY: oy, toX: nx, toY: ny });
      ctx.cb.addLog(`💋 ${enemy.name} beckons, and your feet carry you a step closer…`, 'danger');
      return { timeSpent: 0, free: true };
    }
    case 'bat': {
      if (!canSeeHero || dist < 2 || dist > 4 || effectiveStance(hero) !== 'bright' || !rng.chance(0.6)) return null;
      let best: { x: number; y: number } | null = null;
      let bestD = Infinity;
      for (const d of DIRS_8) {
        const x = hero.x + d.dx;
        const y = hero.y + d.dy;
        if (!standable(floor, x, y) || occupiedByFoe(floor, x, y, enemy.id) || anyHeroAt(ctx, x, y)) continue;
        const dd = chebyshev(x, y, enemy.x, enemy.y);
        if (dd < bestD) {
          bestD = dd;
          best = { x, y };
        }
      }
      if (!best) return null;
      enemy.moveCooldown = info.cooldown ?? 5;
      const ox = enemy.x;
      const oy = enemy.y;
      enemy.x = best.x;
      enemy.y = best.y;
      ctx.events.emit({ type: 'actor_moved', actorId: enemy.id, fromX: ox, fromY: oy, toX: best.x, toY: best.y });
      ctx.cb.addLog(`🦇 ${enemy.name} dives at your bright torch!`, 'danger');
      strike(ctx, { hero, hurt: ctx.cb.damageHero }, 1.2, 'dive');
      return { timeSpent: enemy.attackDelay };
    }
    case 'monk_enemy': {
      if (!canSeeHero || dist !== 1 || !rng.chance(0.5)) return null;
      return startWindup(ctx, info, lineTiles(floor, enemy.x, enemy.y, hero.x, hero.y, 2), `${enemy.name} sinks into a stance, one palm drawn back! Get off the marked line!`);
    }
    case 'scorpio': {
      // only at a hero with ground to step to, and never while its last venom still holds them
      if (!canSeeHero || dist < 2 || dist > 6 || hasStatus(hero.statuses, 'rooted') || hasStatus(hero.statuses, 'crippled') || !rng.chance(0.6)) return null;
      const tiles = shotTiles(floor, enemy.x, enemy.y, hero.x, hero.y, 7);
      if (!onTiles(tiles, hero.x, hero.y)) return null;
      return startWindup(ctx, info, tiles, `${enemy.name}'s tail rises, dripping! Step off the marked line!`);
    }
    default:
      return null;
  }
}

/** Swarm: a vole bites harder for each other vole already next to the hero. */
export function swarmMult(enemy: Enemy, floor: DungeonFloor, hero: Hero): number {
  if (enemy.kind !== 'rat') return 1;
  const others = floor.enemies.filter(
    (e) => e.id !== enemy.id && e.hp > 0 && !e.isAlly && (e.kind === 'rat' || e.kind === 'albino_rat') && chebyshev(e.x, e.y, hero.x, hero.y) <= 1
  ).length;
  return 1 + 0.25 * Math.min(3, others);
}

/**
 * Oil Thief: when the thief's bite lands, it takes lamp oil out of the torch (or gold when the torch is low) and
 * runs. The oil goes into a flask it carries, so killing it gets the oil back with interest.
 */
export function thiefSteal(enemy: Enemy, hero: Hero, rng: SeededRNG, cb: EnvDamageCallback, allocId?: () => string): void {
  const fuel = torchFuel(hero);
  const id = allocId ? allocId() : `stolen_${Math.floor(rng.next() * 1e9)}`;
  if (fuel >= 120) {
    const took = Math.min(150, fuel - 60);
    setFuel(hero, fuel - took);
    enemy.carriedItems = [...(enemy.carriedItems ?? []), createItemFromTemplate('oil_flask', id)];
    cb.addLog(`🫗 ${enemy.name} siphons ${took} oil from your torch and bolts! Catch it to get a flask back.`, 'danger');
  } else if (hero.gold > 0) {
    const stolen = Math.min(hero.gold, rng.int(10, 25));
    hero.gold -= stolen;
    enemy.carriedItems = [...(enemy.carriedItems ?? []), createItemFromTemplate('gold', id, { quantity: stolen })];
    cb.addLog(`${enemy.name} snatches ${stolen}g and bolts!`, 'danger');
  } else {
    return;
  }
  enemy.aiState = 'fleeing';
  enemy.fleeTurns = 5;
}

/** Crab shell: a kick knocks it out of its shell. Returns true when a shell cracked. */
export function crackShell(enemy: Enemy, cb: Pick<EnvDamageCallback, 'addLog'>): boolean {
  const i = enemy.statuses.findIndex((st) => st.kind === 'barkskin' && st.source === 'shell');
  if (i < 0) return false;
  enemy.statuses.splice(i, 1);
  cb.addLog(`Your kick cracks ${enemy.name} out of its shell!`, 'positive');
  return true;
}
