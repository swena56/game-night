/**
 * Phase 7 §4 enemy audit: every monster kind on the dev test map. It must spawn, attack the hero within a few
 * turns, take damage, die, emit its death event, leave the floor and pay XP (or log the kill when overleveled).
 * Usage: npx tsx scripts/enemyAudit.ts [kind...]
 */
import { createItemFromTemplate, ENEMY_TEMPLATES } from '../src/core/content';
import { GameEngine } from '../src/core/engine';
import type { EliteAffix, EnemyKind, SimEvent } from '../src/core/types';

/** Where each foe lives: bosses on their own floor, the rest mid-region (dungeon.ts regionTables). */
const BOSS_DEPTH: Partial<Record<EnemyKind, number>> = { mire_sovereign: 5, razor_phantom: 10, ironclad_colossus: 15, sovereign_auric: 20, vaelor: 25 };
const REGION_KINDS: EnemyKind[][] = [
  ['rat', 'albino_rat', 'gnoll', 'crab', 'swarm', 'fetid_rat', 'silt_lurker', 'slime', 'mimic'],
  ['skeleton', 'thief', 'spark_automaton', 'prison_guard', 'gaol_bulwark'],
  ['bat', 'brute', 'shaman', 'spinner', 'shard_caller', 'chain_binder'],
  ['dwarf_ghoul', 'dwarf_warlock', 'monk_enemy', 'golem', 'gilded_chaplain'],
  ['succubus', 'evil_eye', 'scorpio', 'cinder_herald', 'shade_duelist', 'brimstone_warden', 'burning_fist'],
];
export function homeDepth(kind: EnemyKind): number {
  if (BOSS_DEPTH[kind]) return BOSS_DEPTH[kind]!;
  const r = REGION_KINDS.findIndex((ks) => ks.includes(kind));
  return (r < 0 ? 2 : r) * 5 + 3;
}
/** A hero kitted the way a careful run would be on that floor: weapon, armor, upgrades and level. */
const KIT = [
  { weapon: 'worn_shortsword', armor: 'leather_armor', level: 0 },
  { weapon: 'sword', armor: 'mail_armor', level: 1 },
  { weapon: 'longsword', armor: 'scale_armor', level: 2 },
  { weapon: 'longsword', armor: 'plate_armor', level: 3 },
  { weapon: 'greatsword', armor: 'plate_armor', level: 4 },
];

/** Summons that fight for the hero, never against them. */
export const ALLY_ONLY: ReadonlySet<EnemyKind> = new Set<EnemyKind>(['arcane_ward']);

export interface EnemyAuditRow {
  kind: EnemyKind;
  spawned: boolean;
  attacked: boolean;
  damaged: boolean;
  died: boolean;
  deathEvent: boolean;
  removed: boolean;
  rewarded: boolean;
  /** bosses: the floor's exit unsealed; elites: bonus treasure on the ground */
  payout: boolean;
  turns: number;
  note: string;
}

export function auditEnemy(kind: EnemyKind, seed = 'AUDIT', elite?: EliteAffix): EnemyAuditRow {
  const row: EnemyAuditRow = { kind, spawned: false, attacked: false, damaged: false, died: false, deathEvent: false, removed: false, rewarded: false, payout: true, turns: 0, note: '' };
  const eng = new GameEngine({ seed: `${seed}-${kind}`, difficulty: 'normal', heroClass: 'warrior', maxDepth: 25 });
  const tpl = ENEMY_TEMPLATES[kind];
  // a depth where this foe belongs: bosses on their own floor so the unseal path runs
  const depth = homeDepth(kind);
  eng.debugLoadTestMap(depth);
  eng.debugClearEnemies();
  eng.debugGodMode = true;
  const h = eng.state.hero;
  const kit = KIT[Math.min(4, Math.floor((depth - 1) / 5))];
  h.equipment.weapon = createItemFromTemplate(kit.weapon, 'audit-w', { level: kit.level, identified: true });
  h.equipment.armor = createItemFromTemplate(kit.armor, 'audit-a', { level: kit.level, identified: true });
  h.level = Math.max(1, depth);
  h.strength = 12 + Math.floor(depth / 3);
  h.attackSkill = 10 + depth;
  h.defenseSkill = 5 + depth;
  h.maxHp = 20 + depth * 5;
  h.hp = h.maxHp;
  (eng as unknown as { recalcHeroDerived?: () => void }).recalcHeroDerived?.();
  const events: SimEvent[] = [];
  eng.events.subscribe((ev) => events.push(ev));
  if (!eng.debugSpawnEnemyAt(kind, h.x + 1, h.y, { elite })) {
    row.note = 'no tile to spawn on';
    return row;
  }
  const foe = eng.getFloor().enemies.find((e) => e.kind === kind);
  if (!foe) {
    row.note = 'spawn left no enemy';
    return row;
  }
  row.spawned = true;
  const id = foe.id;
  const startHp = foe.hp;
  const xp0 = h.exp + h.level * 1000;
  const kills0 = h.kills;
  const heroHits = () => events.some((e) => (e.type === 'damage' && 'targetId' in e && e.targetId === h.id) || (e.type === 'attack' && 'attackerId' in e && e.attackerId === id));
  // let it come and swing first
  const hp0 = h.hp;
  const swung = () => heroHits() || h.hp < hp0 || eng.state.log.some((l) => l.text.includes(foe.name) && /hits you|misses you|you for|dodged/i.test(l.text));
  for (let i = 0; i < 10 && !swung(); i++) eng.waitTurn();
  row.attacked = swung();
  for (let t = 0; t < 400; t++) {
    const e = eng.getFloor().enemies.find((x) => x.id === id);
    if (!e) break;
    if (e.hp < startHp) row.damaged = true;
    const dx = Math.sign(e.x - h.x);
    const dy = Math.sign(e.y - h.y);
    // step (or strike) toward it; a wall corner blocks diagonals, so fall back to the straight steps
    const tries: [number, number][] = [[dx, dy], [dx, 0], [0, dy], [dx, dy === 0 ? 1 : 0], [dx === 0 ? 1 : 0, dy]];
    if (!tries.some(([x, y]) => (x !== 0 || y !== 0) && eng.moveOrAct(x, y))) eng.waitTurn();
    row.turns = t + 1;
    if (eng.state.status !== 'playing') {
      row.note = `run ended: ${eng.state.status}`;
      break;
    }
  }
  row.deathEvent = events.some((e) => e.type === 'death' && 'actorId' in e && e.actorId === id);
  row.removed = !eng.getFloor().enemies.some((x) => x.id === id);
  row.died = row.removed && h.kills > kills0;
  if (row.died) row.damaged = true;
  row.rewarded = h.exp + h.level * 1000 > xp0 || eng.state.log.some((l) => l.text.includes(`defeated ${foe.name}`));
  if (row.died && tpl.isBoss) row.payout = Boolean(eng.getFloor().bossDefeated);
  if (row.died && elite && !tpl.isBoss && kind !== 'mimic') row.payout = eng.getFloor().groundItems.filter((g) => g.x === foe.x && g.y === foe.y).length >= 2 || eng.state.log.some((l) => l.text.includes('dropped bonus treasure'));
  if (!row.died && !row.note) row.note = 'still alive after 400 turns';
  return row;
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const elite = process.env.ELITE as EliteAffix | undefined;
  const kinds = ((process.argv.slice(2).length ? process.argv.slice(2) : Object.keys(ENEMY_TEMPLATES)) as EnemyKind[]).filter((k) => !ALLY_ONLY.has(k));
  let bad = 0;
  for (const k of kinds) {
    let r: EnemyAuditRow;
    try {
      r = auditEnemy(k, 'AUDIT', elite);
    } catch (err) {
      console.log(`${k}: THREW ${(err as Error).stack?.split('\n').slice(0, 3).join(' | ')}`);
      bad++;
      continue;
    }
    const fails = (['spawned', 'attacked', 'died', 'deathEvent', 'removed', 'rewarded', 'payout'] as const).filter((f) => !r[f]);
    if (fails.length) bad++;
    console.log(`${fails.length ? 'FAIL' : 'ok  '} ${k.padEnd(18)} turns=${String(r.turns).padStart(3)} ${fails.join(',')} ${r.note}`);
  }
  console.log(`${kinds.length - bad}/${kinds.length} clean`);
}
