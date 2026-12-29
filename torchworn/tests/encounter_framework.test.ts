import { describe, expect, it } from 'vitest';
import { wayOut } from '../src/core/bossMarks';
import { bossBreakLeft, bossConditions, bossDamage, BOSS_ATTACKS, BOSS_SCRIPTS, explainBoss, forceAttack, pullArenaValve, type BossKind } from '../src/core/bossScripts';
import { BREAK_REEL, MAX_WARNING, MIND_FLOOR, RELIGHT_COMFORT, shakeMind, summon, tally, tickEncounter } from '../src/core/encounter';
import { arenaGround, arenaSconces, arenaTiles, bossRoom, placeLit, rayTiles } from '../src/core/encounterShapes';
import { GUARDIAN_BLOW } from '../src/core/combat';
import { GameEngine } from '../src/core/engine';
import { chebyshev, getTile } from '../src/core/fov';
import { applyStatus } from '../src/core/status';
import { TileType, type Enemy } from '../src/core/types';
import { generateBranchFloor, isBossDepth } from '../src/core/dungeon';
import type { MoveCtx } from '../src/core/enemyMoves';
import { SeededRNG } from '../src/core/rng';
import { bossBout, LAB_BOSSES, LAB_BUILDS, labEngine, setLabPhase } from '../src/sim/bossLab';

const guard = LAB_BUILDS.find((b) => b.id === 'guard')!;
const lab = (stage: number, seed = 'enc') => {
  const eng = labEngine({ stage, build: guard, seed });
  const floor = eng.getFloor();
  const boss = floor.enemies.find((e) => e.isBoss)!;
  floor.enemies = [boss];
  boss.aiState = 'hunting';
  boss.alerted = true;
  eng.state.hero.hp = eng.state.hero.maxHp = 400;
  return { eng, floor, boss, hero: eng.state.hero };
};
const ctxOf = ({ eng, floor, boss, hero }: ReturnType<typeof lab>): MoveCtx => ({
  floor, enemy: boss, hero, rng: new SeededRNG('ctx'), events: eng.events, dmgMult: 1, canSeeHero: true,
  dist: chebyshev(boss.x, boss.y, hero.x, hero.y), readyIn: () => 1 /* as in play: the boss announces after the hero's turn */, allocId: (() => { let n = 0; return () => `t${n++}`; })(),
  cb: { damageHero: (_h: unknown, n: number) => { hero.hp -= n; }, damageEnemy: (e: Enemy, n: number) => { e.hp -= n; }, addLog: () => {} } as unknown as MoveCtx['cb'],
});
/** Stand the pair somewhere the attack can be used from, and announce it. */
function announceAnywhere(l: ReturnType<typeof lab>, id: string): boolean {
  const ground = arenaGround(l.floor).filter((p) => getTile(l.floor, p.x, p.y)!.type === TileType.Floor || id === 'flood_surge');
  for (const b of ground) for (const h of ground) {
    const d = chebyshev(b.x, b.y, h.x, h.y);
    if (d < 1 || d > 4 || (b.x + b.y * 3 + h.x) % 5) continue;
    Object.assign(l.boss, { x: b.x, y: b.y });
    Object.assign(l.hero, { x: h.x, y: h.y });
    if (forceAttack(ctxOf(l), id) === null && l.boss.windup) return true;
  }
  return false;
}
const marked = Object.values(BOSS_ATTACKS).filter((a) => !a.now);
const stageOf = (id: string) => LAB_BOSSES.findIndex((k) => BOSS_SCRIPTS[k as BossKind].attacks.includes(id));

describe('every guardian attack', () => {
  it('has a name, a counter and a home', () => {
    for (const a of Object.values(BOSS_ATTACKS)) {
      expect(a.counter.length, a.id).toBeGreaterThan(8);
      expect(stageOf(a.id), a.id).toBeGreaterThanOrEqual(0);
    }
    for (const s of Object.values(BOSS_SCRIPTS)) for (const r of s.rotation) for (const id of r) expect(s.attacks).toContain(id);
  });

  it.each(marked.map((a) => a.id))('%s: a hero who walks off the marks is never touched by it', (id) => {
    let tried = 0;
    for (const seed of ['a', 'b', 'c']) {
      const l = lab(stageOf(id), seed);
      if (id === 'dark_tide' || id === 'lights_out') for (const s of arenaSconces(l.floor)) s.lit = false;
      l.eng.debugResync();
      if (!announceAnywhere(l, id)) continue;
      tried++;
      expect(l.boss.windup!.turns).toBeLessThanOrEqual(MAX_WARNING);
      const name = BOSS_ATTACKS[id].name.toLowerCase();
      const label = (BOSS_ATTACKS[id].effects ?? []).flatMap((e) => (e.k === 'strike' && e.label ? [e.label] : []))[0] ?? name;
      const hits: string[] = [];
      const off = l.eng.events.subscribe((e) => { if (e.type === 'damage' && e.targetId === l.hero.id) hits.push(e.source); });
      l.boss.recoveryTurns = 0;
      let left = Infinity;
      for (let i = 0; i < 8 && l.boss.windup?.moveId === id && l.boss.windup.turns! < left; i++) {
        left = l.boss.windup.turns!;
        const way = wayOut(l.floor, l.hero, l.boss.windup.tiles);
        expect(way, `${id} left no way out`).not.toBeNull();
        if (way!.length) l.eng.moveOrAct(way![0].x - l.hero.x, way![0].y - l.hero.y);
        else l.eng.waitTurn();
      }
      off();
      expect(hits.filter((h) => h.includes(label)), id).toEqual([]);
    }
    expect(tried, `${id} could never be used`).toBeGreaterThan(0);
  });

  it.each(marked.filter((a) => a.effects?.some((e) => e.k === 'strike')).map((a) => a.id))('%s: a hero who stays is hit, for no more than the cap', (id) => {
    const l = lab(stageOf(id), 'stay');
    if (id === 'dark_tide' || id === 'lights_out') for (const s of arenaSconces(l.floor)) s.lit = false;
    l.eng.debugResync();
    expect(announceAnywhere(l, id)).toBe(true);
    const on = l.boss.windup!.tiles.find((t) => (t.x !== l.boss.x || t.y !== l.boss.y) && getTile(l.floor, t.x, t.y)!.type !== TileType.Pillar)!;
    if (!l.boss.windup!.tiles.some((t) => t.x === l.hero.x && t.y === l.hero.y)) Object.assign(l.hero, { x: on.x, y: on.y });
    let most = 0;
    let n = 0;
    const off = l.eng.events.subscribe((e) => { if (e.type === 'damage' && e.targetId === l.hero.id) { n++; most = Math.max(most, e.amount); } });
    for (let i = 0; i < 6 && l.boss.windup?.moveId === id; i++) l.eng.waitTurn();
    off();
    expect(n).toBeGreaterThan(0);
    expect(most).toBeLessThanOrEqual(Math.ceil(l.hero.maxHp * GUARDIAN_BLOW.marked));
  });
});

describe('the framework', () => {
  it('gives a rooted hero longer, and never marks one who cannot leave in time', () => {
    const l = lab(0);
    Object.assign(l.boss, { x: 10, y: 16 });
    Object.assign(l.hero, { x: 11, y: 16 });
    expect(forceAttack(ctxOf(l), 'tidal_slam')).toBeNull();
    const plain = l.boss.windup!.turns!;
    l.boss.windup = undefined;
    applyStatus(l.hero.statuses, 'rooted', 1, 1, 'test');
    expect(forceAttack(ctxOf(l), 'tidal_slam')).toBeNull();
    expect(l.boss.windup!.turns!).toBeGreaterThanOrEqual(plain);
    l.boss.windup = undefined;
    applyStatus(l.hero.statuses, 'rooted', 9, 1, 'test');
    expect(forceAttack(ctxOf(l), 'tidal_slam')).toMatch(/turns to leave/);
  });

  it('breaks a wind-up on enough damage, and the boss reels', () => {
    const l = lab(0);
    expect(announceAnywhere(l, 'tidal_slam')).toBe(true);
    const need = bossBreakLeft(l.boss)!;
    expect(need).toBeGreaterThan(0);
    l.boss.hp -= need;
    expect(bossBreakLeft(l.boss)).toBe(0);
    l.eng.waitTurn();
    expect(l.boss.windup).toBeUndefined();
    expect(tally(l.boss, 'broken')).toBe(1);
    expect(l.boss.recoveryTurns).toBeGreaterThanOrEqual(BREAK_REEL - 1);
  });

  it('rays stop at pillars', () => {
    const { floor } = lab(1);
    const p = arenaTiles(floor, [TileType.Pillar])[0];
    expect(p).toBeDefined();
    const ray = rayTiles(floor, p.x - 2, p.y, p.x + 4, p.y, 6);
    expect(ray.every((t) => t.x < p.x)).toBe(true);
    expect(rayTiles(floor, p.x - 2, p.y, p.x + 4, p.y, 6, true).at(-1)).toEqual(p);
  });

  it('a charge into a pillar brings it down and stuns the Colossus', () => {
    const l = lab(2);
    const p = arenaTiles(l.floor, [TileType.Pillar])[0];
    Object.assign(l.boss, { x: p.x + 4, y: p.y });
    Object.assign(l.hero, { x: p.x + 2, y: p.y });
    expect(forceAttack(ctxOf(l), 'piston_line')).toBeNull();
    l.eng.moveOrAct(0, 1);
    for (let i = 0; i < 3 && l.boss.windup; i++) l.eng.waitTurn();
    expect(getTile(l.floor, p.x, p.y)!.type).toBe(TileType.Floor);
    expect(tally(l.boss, 'crashed')).toBe(1);
  });

  it('caps summons in a whole fight, not just at once', () => {
    const l = lab(3);
    const c = ctxOf(l);
    const what = { kind: 'dwarf_ghoul' as const, name: 'Test', alive: 2, total: 3, hp: 0.05, dmg: 0.4 };
    const spots = () => arenaTiles(l.floor).filter((p) => chebyshev(p.x, p.y, l.boss.x, l.boss.y) > 2);
    let made = 0;
    for (let i = 0; i < 5; i++) {
      made += summon(c, what, spots());
      l.floor.enemies = l.floor.enemies.filter((e) => e.isBoss);
    }
    expect(made).toBe(3);
  });

  it('takes no more of a mind than the floor, and relighting gives some back once', () => {
    const l = lab(1);
    l.hero.sanity = 20;
    shakeMind(l.hero, 50);
    expect(l.hero.sanity).toBe(MIND_FLOOR);
    l.hero.sanity = 8;
    expect(shakeMind(l.hero, 50)).toBe(0);
    expect(l.hero.sanity).toBe(8);
    const s = arenaSconces(l.floor)[0];
    s.lit = false; s.snuffed = true;
    Object.assign(l.hero, { x: s.fx, y: s.fy, sanity: 40 });
    l.floor.enemies = [l.boss];
    Object.assign(l.boss, { x: 13, y: 9, recoveryTurns: 9 });
    l.eng.moveOrAct(s.x - s.fx, s.y - s.fy);
    expect(s.lit).toBe(true);
    expect(s.snuffed).toBeUndefined();
    expect(l.hero.sanity).toBeGreaterThan(40 + RELIGHT_COMFORT / 2);
  });

  it('shadows burn away in the light of the place, never by a torch', () => {
    const l = lab(4);
    const c = ctxOf(l);
    const s = arenaSconces(l.floor)[0];
    s.lit = true;
    summon(c, { kind: 'shade_duelist', name: 'Echo', alive: 1, total: 1, hp: 0.05, dmg: 0.4, lightBane: true }, [{ x: s.fx, y: s.fy }]);
    const echo = l.floor.enemies.find((e) => e.lightBane)!;
    expect(placeLit(l.floor, echo.x, echo.y)).toBe(true);
    const before = echo.hp;
    tickEncounter(c);
    expect(echo.hp).toBeLessThan(before);
  });
});

describe('what makes each guardian weak', () => {
  it('Vex is strong in shadow and weak in the light', () => {
    const l = lab(1);
    const s = arenaSconces(l.floor)[0];
    Object.assign(l.boss, { x: s.fx, y: s.fy });
    s.lit = true;
    const lit = bossDamage(l.floor, l.boss, 20);
    for (const x of arenaSconces(l.floor)) x.lit = false;
    const dark = arenaGround(l.floor).find((p) => !placeLit(l.floor, p.x, p.y))!;
    Object.assign(l.boss, dark);
    expect(lit).toBeGreaterThan(20);
    expect(bossDamage(l.floor, l.boss, 20)).toBeLessThan(20);
    expect(bossConditions(l.floor, l.boss).map((k) => k.id)).toEqual(['shadowed']);
  });

  it('a drain valve empties its half of the cistern', () => {
    const l = lab(0);
    const v = arenaTiles(l.floor, [TileType.LeverOff]);
    expect(v.length).toBe(2);
    const mid = bossRoom(l.floor)!.x + Math.floor(bossRoom(l.floor)!.w / 2);
    expect(pullArenaValve(l.floor, v[0].x, v[0].y, () => {})).toBe(true);
    expect(arenaTiles(l.floor, [TileType.Water]).some((p) => Math.sign(p.x - mid) === Math.sign(v[0].x - mid))).toBe(false);
  });

  it('the Colossus opens its core when it overheats', () => {
    const l = lab(2);
    tally(l.boss, 'heat', 3);
    expect(forceAttack(ctxOf(l), 'cool_down')).toBeNull();
    expect(bossConditions(l.floor, l.boss).map((k) => k.id)).toContain('core_open');
    expect(bossDamage(l.floor, l.boss, 20)).toBeGreaterThan(20);
  });
});

describe('whole fights', () => {
  it('a guardian that has lost the trail takes it up again while the hero is in its arena', () => {
    const l = lab(2);
    Object.assign(l.boss, { x: 13, y: 3, aiState: 'wandering' });
    Object.assign(l.hero, { x: 17, y: 15 });
    l.eng.debugResync();
    for (let i = 0; i < 12; i++) l.eng.waitTurn();
    expect(l.boss.aiState).toBe('hunting');
    expect(chebyshev(l.boss.x, l.boss.y, l.hero.x, l.hero.y)).toBeLessThan(6);
  });

  it('explains every attack of the stage', () => {
    const l = lab(4);
    const rows = explainBoss(ctxOf(l));
    expect(rows.map((r) => r.id)).toEqual(BOSS_SCRIPTS.vaelor.rotation[0]);
  });

  it.each([0, 1, 2, 3, 4])('boss %i: a save in the middle of a wind-up plays on exactly the same', (stage) => {
    const run = (reload: boolean) => {
      let eng = labEngine({ stage, build: guard, seed: 'save' });
      eng.state.hero.hp = eng.state.hero.maxHp = 900;
      setLabPhase(eng, 2);
      let saved = false;
      const track: string[] = [];
      for (let i = 0; i < 40; i++) {
        const boss = eng.getFloor().enemies.find((e) => e.isBoss);
        if (!boss) break;
        if (reload && !saved && boss.windup) {
          eng = GameEngine.fromState(JSON.parse(JSON.stringify(eng.state)), { preserveFov: true });
          saved = true;
          continue;
        }
        const h = eng.state.hero;
        const p = eng.planPathTo(boss.x, boss.y);
        if (p.length) eng.moveOrAct(p[0].x - h.x, p[0].y - h.y);
        else eng.waitTurn();
        track.push(`${boss.windup?.moveId}/${boss.windup?.turns}/${boss.hp}/${h.hp}`);
      }
      return { track, saved };
    };
    const a = run(false);
    const b = run(true);
    expect(b.saved).toBe(true);
    expect(b.track.slice(0, 30)).toEqual(a.track.slice(0, 30));
  });

  it('settles the arena once, and leaves the hero better than the last blow did', () => {
    const r = LAB_BOSSES.map((_, stage) => {
      const l = lab(stage, 'after');
      l.boss.bossPhase = 3;
      l.boss.hp = 1;
      l.hero.hp = 100;
      l.hero.sanity = 30;
      for (let i = 0; i < 25 && l.boss.hp > 0; i++) {
        // it may have moved off: a blow only reaches the next tile
        if (chebyshev(l.hero.x, l.hero.y, l.boss.x, l.boss.y) !== 1) {
          Object.assign(l.hero, arenaTiles(l.floor).find((p) => chebyshev(p.x, p.y, l.boss.x, l.boss.y) === 1)!);
          l.eng.debugResync();
        }
        l.eng.moveOrAct(l.boss.x - l.hero.x, l.boss.y - l.hero.y);
      }
      return { dead: l.boss.hp <= 0, sanity: l.hero.sanity, fire: l.floor.tiles.some((t) => t.roomId === bossRoom(l.floor)!.id && (t.fire > 0 || t.type === TileType.PylonActive)), eclipse: Boolean(l.floor.eclipse) };
    });
    for (const x of r) {
      expect(x.dead).toBe(true);
      expect(x.sanity).toBeGreaterThan(30);
      expect(x.fire).toBe(false);
      expect(x.eclipse).toBe(false);
    }
  });

  it('every guardian can be beaten with the torch out and a frayed mind', () => {
    for (let stage = 0; stage < 5; stage++) {
      // a slow, shielded hero and a quick one by turns: Auric's decree is more than the first can stand with no nerve left
      let won = false;
      for (let seed = 1; seed <= 12 && !won; seed++) won = bossBout({ stage, build: seed % 2 ? guard : LAB_BUILDS.find((b) => b.id === 'crit')!, seed: String(seed), light: 'torch_out', sanity: 15 }).won;
      expect(won, LAB_BOSSES[stage]).toBe(true);
    }
  }, 30000);
});

describe('guardians and side branches', () => {
  it('a side branch never holds a guardian, so no guardian is met or paid for twice', () => {
    let n = 0;
    for (const maxDepth of [25, 10]) {
      for (const entry of [3, 4, 7, 8, 9, 12, 13, 14].filter((d) => d < maxDepth - 1)) {
        for (const sub of [1, 2] as const) {
          const f = generateBranchFloor(entry, sub, 'flooded_undercroft', 'Undercroft', 77 + entry, 'normal', () => `b${n++}`, maxDepth);
          expect(f.enemies.filter((e) => e.isBoss), `entry ${entry} sub ${sub} of ${maxDepth}`).toEqual([]);
          expect(isBossDepth(f.depth, maxDepth)).toBe(false);
          expect(f.tiles.some((t) => t.type === TileType.BossExitLocked)).toBe(false);
        }
      }
    }
  });
});
