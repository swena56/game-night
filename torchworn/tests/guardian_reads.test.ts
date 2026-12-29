import { describe, expect, it } from 'vitest';
import { BOSS_ATTACKS, BOSS_SCRIPTS, bossConditions, bossDamage, measured, runBossScript, WISE_AFTER, WISE_AFTER_HARD, WISE_MULT } from '../src/core/bossScripts';
import { runEnemyTurn } from '../src/core/ai';
import { arenaTiles, placeLit } from '../src/core/encounterShapes';
import { FAR, FAR_PATIENCE } from '../src/core/encounter';
import { EventBus } from '../src/core/events';
import { SeededRNG } from '../src/core/rng';
import { chebyshev, hasLineOfSight } from '../src/core/fov';
import { generateFloor } from '../src/core/dungeon';
import { GameEngine } from '../src/core/engine';
import type { Enemy } from '../src/core/types';

/** 1.3: guardians answer a hero who shoots the same thing from afar, or simply stays away. */

const DEPTH: Record<string, number> = { mire_sovereign: 5, razor_phantom: 10, ironclad_colossus: 15, sovereign_auric: 20, vaelor: 25 };

function fight(kind: string) {
  let n = 0;
  const floor = generateFloor(DEPTH[kind], 4242, 'normal', () => `g${n++}`);
  const boss = floor.enemies.find((e) => e.isBoss)!;
  floor.enemies = [boss];
  Object.assign(boss, { aiState: 'hunting', alerted: true });
  const eng = new GameEngine({ seed: 'READS', difficulty: 'normal', heroClass: 'warrior', maxDepth: 25 });
  const hero = eng.state.hero;
  hero.hp = hero.maxHp = 999;
  if (kind === 'razor_phantom') for (const s of floor.sconces ?? []) s.lit = false;
  // Vex can only come through shadow: stand him an unlit tile
  const spot = arenaTiles(floor).find((p) => (kind !== 'razor_phantom' || !placeLit(floor, p.x, p.y)) && chebyshev(p.x, p.y, boss.x, boss.y) === FAR + 1 && hasLineOfSight(floor, boss.x, boss.y, p.x, p.y, 14) &&
    // and nothing solid in the way of a pull: cover is meant to stop one
    arenaTiles(floor).some((q) => q.x === p.x + Math.sign(boss.x - p.x) && q.y === p.y + Math.sign(boss.y - p.y)))!;
  Object.assign(hero, { x: spot.x, y: spot.y });
  return { floor, boss, hero };
}

const bow = { templateId: 'wand_magic_missile', category: 'wand' } as const;
const other = { templateId: 'wand_frost', category: 'wand' } as const;
const knife = { templateId: 'throwing_knife', category: 'thrown' } as const;
const quiet = () => undefined;

describe('a guardian reads a repeated shot', () => {
  it('halves the same shot after enough of them, says so once, and shows it', () => {
    const { floor, boss, hero } = fight('razor_phantom');
    const said: string[] = [];
    // two wands turn about are one habit
    const shots = Array.from({ length: WISE_AFTER + 2 }, (_, i) => measured(floor, boss, hero, i % 2 ? other : bow, 20, (t) => said.push(t)));
    expect(shots).toEqual([...Array(WISE_AFTER).fill(20), 20 * WISE_MULT, 20 * WISE_MULT]);
    expect(said).toHaveLength(1);
    expect(bossConditions(floor, boss).some((c) => c.id === 'wise')).toBe(true);
  });

  it('forgets it for a different weapon, or a blow up close', () => {
    const { floor, boss, hero } = fight('sovereign_auric');
    for (let i = 0; i < 6; i++) measured(floor, boss, hero, bow, 20, quiet);
    expect(measured(floor, boss, hero, knife, 20, quiet)).toBe(20);
    for (let i = 0; i < 6; i++) measured(floor, boss, hero, bow, 20, quiet);
    bossDamage(floor, boss, 5, 0.5, true);
    expect(measured(floor, boss, hero, bow, 20, quiet)).toBe(20);
  });

  it('learns sooner on Hard, and leaves ordinary foes and point-blank shots out of it', () => {
    const { floor, boss, hero } = fight('vaelor');
    floor.hard = true;
    const shots = Array.from({ length: WISE_AFTER_HARD + 1 }, () => measured(floor, boss, hero, bow, 20, quiet));
    expect(shots.at(-1)).toBe(20 * WISE_MULT);
    const beside = { x: boss.x + 1, y: boss.y };
    expect(measured(floor, boss, beside, bow, 20, quiet)).toBe(20);
    const rat = { ...boss, isBoss: false } as Enemy;
    for (let i = 0; i < 6; i++) expect(measured(floor, rat, hero, bow, 20, quiet)).toBe(20);
  });
});

describe('a guardian comes for whoever stays away', () => {
  it.each(Object.keys(DEPTH))('%s has an answer to distance, and is patient before using it', (kind) => {
    const { floor, boss, hero } = fight(kind);
    const start = { x: boss.x, y: boss.y };
    const reach = BOSS_ATTACKS[BOSS_SCRIPTS[kind as keyof typeof BOSS_SCRIPTS].reach];
    expect(reach).toBeDefined();
    const events = new EventBus();
    const from = { x: hero.x, y: hero.y };
    let used = 0;
    // out of the rotation, so that only its patience running out can bring it
    boss.bossMoveIdx = 0;
    for (let turn = 1; turn <= 20 && !used; turn++) {
      Object.assign(boss, start);
      // hold the hero at a distance: only the reach attack may move them
      const c = { enemy: boss, floor, hero, rng: new SeededRNG(turn), events, dmgMult: 1, canSeeHero: true, dist: chebyshev(boss.x, boss.y, hero.x, hero.y), cb: { damageHero: () => 0, damageEnemy: quiet, alertFloor: quiet, addLog: quiet } };
      runBossScript(c as unknown as Parameters<typeof runBossScript>[0]);
      if (boss.windup?.moveId === reach.id || (reach.now && (hero.x !== from.x || hero.y !== from.y))) used = turn;
    }
    // the Colossus's is also part of its ordinary round, so it may come sooner
    const usual = BOSS_SCRIPTS[kind as keyof typeof BOSS_SCRIPTS].rotation[0].includes(reach.id);
    expect(used).toBeGreaterThanOrEqual(usual ? 1 : FAR_PATIENCE);
  });
});

describe('marking an attack without giving up the turn', () => {
  it.each(Object.keys(DEPTH))('%s in stage II: what it marks stays marked, and lands or misses in its time', (kind) => {
    const { floor, boss, hero } = fight(kind);
    Object.assign(boss, { bossPhase: 2, stageWard: undefined, hp: Math.round(boss.maxHp * 0.5) });
    const near = arenaTiles(floor).find((p) => chebyshev(p.x, p.y, boss.x, boss.y) === (kind === 'razor_phantom' ? 3 : 1))!;
    Object.assign(hero, near);
    const events = new EventBus();
    let announced = 0;
    let settled = 0;
    let struck = 0;
    events.subscribe((e) => {
      if (e.type === 'boss_telegraph' && e.stage === 1) announced++;
      if (e.type === 'boss_attack') settled++;
      if (e.type === 'attack' && e.attackerId === boss.id) struck++;
    });
    for (let t = 0; t < 40; t++) {
      Object.assign(boss, { hp: Math.round(boss.maxHp * 0.5), bossPhase: 2, stageWard: undefined });
      runEnemyTurn(boss, floor, hero, new SeededRNG(t), events, { damageHero: () => 0, damageEnemy: quiet, alertFloor: quiet, addLog: quiet });
    }
    expect(announced).toBeGreaterThan(3);
    expect(announced - settled).toBeLessThanOrEqual(1);
    expect(struck).toBeGreaterThan(3);
  });
});
