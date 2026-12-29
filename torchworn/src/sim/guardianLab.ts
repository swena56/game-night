/**
 * Guardians fought with the gear and wounds of real runs. The boss lab (bossLab.ts) hands out a modest kit, and full runs
 * reach the same doors far better equipped, so the lab showed losses that never happen in play.
 *
 *   capture    play full runs and keep the state of the hero on arriving at each guardian's floor
 *   refight    play one of those states on from there, under the rules as they are now
 *
 * The same capture and `salt` always give the same fight, so two versions of the rules are compared on the same heroes.
 */
import { GameEngine } from '../core/engine';
import { GUARDIAN_MIGHT, GUARDIAN_VIGOR } from '../core/dungeon';
import { attunedWands } from '../core/attunement';
import { chebyshev, hasLineOfSight } from '../core/fov';
import { isScriptedBoss } from '../core/bossScripts';
import { withTuning, type Tuning } from '../core/tuning';
import type { EnemyKind, GameState, HeroClass, SimEvent } from '../core/types';
import { runBotGame, type BotOptions } from './balanceBot';

export interface GuardianCapture {
  seed: string;
  heroClass: HeroClass;
  difficulty: 'normal' | 'hard';
  depth: number;
  kind: EnemyKind;
  /** What the boss was made with, so a later change of the tables reaches a boss that is already on its floor. */
  vigor: number;
  might: number;
  state: GameState;
}

/** An onlooker that keeps the state on arriving at each guardian's floor. */
export function guardianCapturer(seed: string, heroClass: HeroClass, difficulty: 'normal' | 'hard', out: GuardianCapture[]): (eng: GameEngine) => void {
  let last = 0;
  return (eng) => {
    const depth = eng.state.currentDepth;
    if (depth === last) return;
    last = depth;
    const boss = eng.getFloor().enemies.find((e) => e.isBoss && isScriptedBoss(e.kind));
    if (!boss) return;
    const state = eng.exportState();
    state.floors = { [depth]: state.floors[depth] };
    state.log = state.log.slice(-1);
    delete state.chronicle;
    out.push({ seed, heroClass, difficulty, depth, kind: boss.kind, vigor: GUARDIAN_VIGOR[boss.kind] ?? 1, might: GUARDIAN_MIGHT[boss.kind] ?? 1, state });
  };
}

export function captureGuardians(seed: string, heroClass: HeroClass, difficulty: 'normal' | 'hard' = 'normal'): GuardianCapture[] {
  const out: GuardianCapture[] = [];
  runBotGame(seed, heroClass, difficulty, { onStep: guardianCapturer(seed, heroClass, difficulty, out) });
  return out;
}

export interface Refight {
  kind: EnemyKind;
  heroClass: HeroClass;
  outcome: 'won' | 'lost' | 'left';
  turns: number;
  /** Damage taken in the fight as a share of the hero's full health, shields not counted. */
  hurt: number;
  /** Lowest health reached, 0 to 1. */
  low: number;
  heals: number;
  marks: Record<'hit' | 'missed' | 'broken', number>;
  /** Turns spent at each distance from the guardian: 1, 2, 3-4, 5+. */
  at: [number, number, number, number];
  /** Damage the guardian took from blows in reach, and from everything else. */
  melee: number;
  ranged: number;
  /** Turns it did nothing that could hurt: reeling, recovering, walking. */
  by: Record<string, number>;
  bossHp: number;
  /** What the guardian was doing, in turns. */
  doing: Record<'warded' | 'winding' | 'reeling' | 'cooling' | 'far' | 'unseen', number>;
  /** Its blows and shots at the hero, and how many landed. */
  blows: [number, number];
}

export function refight(cap: GuardianCapture, opts: { salt?: number; policy?: BotOptions['policy']; blind?: boolean; oldWands?: boolean; tuning?: Partial<Tuning>; maxTurns?: number } = {}): Refight {
  const restore = withTuning(opts.tuning);
  try {
    const state = JSON.parse(JSON.stringify(cap.state)) as GameState;
    if (opts.salt) state.rngState = (state.rngState + opts.salt * 7919) >>> 0;
    const eng = GameEngine.fromState(state);
    const depth = cap.depth;
    const boss = eng.getFloor().enemies.find((e) => e.isBoss)!;
    boss.hp = boss.maxHp = Math.round((boss.maxHp / cap.vigor) * (GUARDIAN_VIGOR[boss.kind] ?? 1) * (opts.tuning?.bossHealth ?? 1));
    const might = (GUARDIAN_MIGHT[boss.kind] ?? 1) / cap.might;
    boss.minDmg = Math.round(boss.minDmg * might);
    boss.maxDmg = Math.round(boss.maxDmg * might);
    const hero = eng.state.hero;
    // a pack caught under the old rule holds charges it could not have gathered now (attunement.ts)
    if (!opts.oldWands) { const own = attunedWands(hero); for (const i of hero.inventory) if (i.category === 'wand' && !own.includes(i)) i.charges = 0; }
    const r: Refight = { kind: cap.kind, heroClass: cap.heroClass, outcome: 'left', turns: 0, hurt: 0, low: 1, heals: 0, marks: { hit: 0, missed: 0, broken: 0 }, at: [0, 0, 0, 0], melee: 0, ranged: 0, by: {}, bossHp: boss.maxHp, doing: { warded: 0, winding: 0, reeling: 0, cooling: 0, far: 0, unseen: 0 }, blows: [0, 0] };
    const heals0 = eng.state.runStats?.healingConsumed ?? 0;
    let begun = 0;
    let hpSeen = boss.hp;
    let healed = 0;
    const off = eng.events.subscribe((ev: SimEvent) => {
      if (ev.type === 'damage' && ev.targetId === hero.id) {
        r.hurt += ev.amount / hero.maxHp;
        const src = ev.source.replace(/^.*?\((.*)\)$/, '$1');
        r.by[src] = (r.by[src] ?? 0) + ev.amount / hero.maxHp;
      } else if (ev.type === 'attack' && ev.attackerId === boss.id && ev.defenderId === hero.id) { r.blows[0]++; if (ev.hit) r.blows[1]++; }
      else if (ev.type === 'boss_attack' && ev.enemyId === boss.id) r.marks[ev.result]++;
      else if (ev.type === 'attack' && ev.attackerId === hero.id && ev.defenderId === boss.id && ev.hit && chebyshev(hero.x, hero.y, boss.x, boss.y) <= 1) r.melee += ev.damage;
      else if (ev.type === 'heal' && ev.targetId === boss.id) healed += ev.amount;
    });
    let total = 0;
    let turn = eng.state.turn;
    const done = new Error('done');
    try {
      runBotGame(cap.seed, cap.heroClass, cap.difficulty, {
        engine: eng, policy: opts.policy ?? 'careful', ignoreMarks: opts.blind, maxTurns: eng.state.turn + (opts.maxTurns ?? 700),
        onStep: () => {
          if (eng.state.currentDepth !== depth || boss.hp <= 0) throw done;
          if (boss.hp < hpSeen) total += hpSeen - boss.hp;
          hpSeen = boss.hp;
          r.low = Math.min(r.low, hero.hp / hero.maxHp);
          const n = eng.state.turn - turn;
          turn = eng.state.turn;
          if (n <= 0 || !boss.alerted || boss.aiState === 'sleeping') return;
          begun ||= eng.state.turn - n;
          const d = chebyshev(hero.x, hero.y, boss.x, boss.y);
          r.doing[boss.stageWard ? 'warded' : boss.windup ? 'winding' : (boss.recoveryTurns ?? 0) > 0 ? 'reeling' : !hasLineOfSight(eng.getFloor(), boss.x, boss.y, hero.x, hero.y, 14) ? 'unseen' : d > 2 ? 'far' : 'cooling'] += n;
          r.at[d <= 1 ? 0 : d === 2 ? 1 : d <= 4 ? 2 : 3] += n;
        },
      });
    } catch (e) { if (e !== done) throw e; }
    off();
    if (boss.hp < hpSeen) total += Math.max(0, hpSeen - Math.max(0, boss.hp));
    r.ranged = Math.max(0, total - r.melee);
    r.turns = begun ? eng.state.turn - begun : 0;
    r.heals = (eng.state.runStats?.healingConsumed ?? 0) - heals0;
    r.outcome = boss.hp <= 0 ? 'won' : eng.state.status === 'dead' ? 'lost' : 'left';
    return r;
  } finally { restore(); }
}
