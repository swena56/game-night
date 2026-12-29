import { describe, expect, it } from 'vitest';
import { ARENA_PLANS, arenaPlan } from '../src/core/arenaPlans';
import { reliefProgress, scriptFor, type BossKind } from '../src/core/bossScripts';
import { chooseTies, floorTies, PURSE_NOTICED, TIES, tieFacts, type TieFacts, type TieId } from '../src/core/encounterTies';
import { arenaGround, arenaSconces, arenaTiles, bossRoom } from '../src/core/encounterShapes';
import { newChronicle, type DeedSource } from '../src/core/chronicle';
import { CoopEngine } from '../src/core/coopEngine';
import { generateFloor, validateFloor } from '../src/core/dungeon';
import { GameEngine } from '../src/core/engine';
import { chebyshev, getTile, isPassable } from '../src/core/fov';
import { TileType, type Enemy } from '../src/core/types';
import { bossBout, LAB_BOSSES, LAB_BUILDS, labEngine, setLabPhase } from '../src/sim/bossLab';

const guard = LAB_BUILDS.find((b) => b.id === 'guard')!;
const none: TieFacts = { deeds: {}, lean: null, floors: [], purse: 0 };
const lab = (stage: number, ties: TieId[], phase?: 2 | 3) => {
  const eng = labEngine({ stage, build: guard, seed: 'ties', ties });
  const floor = eng.getFloor();
  const boss = floor.enemies.find((e) => e.isBoss)!;
  floor.enemies = [boss];
  Object.assign(boss, { aiState: 'hunting', alerted: true });
  const hero = eng.state.hero;
  hero.hp = hero.maxHp = 5000;
  // stand well clear, in sight
  Object.assign(hero, arenaTiles(floor).find((p) => chebyshev(p.x, p.y, boss.x, boss.y) >= 5)!);
  if (phase) setLabPhase(eng, phase);
  eng.debugResync();
  return { eng, floor, boss, hero };
};
const until = (l: ReturnType<typeof lab>, done: () => boolean, n = 12) => { for (let i = 0; i < n && !done(); i++) l.eng.waitTurn(); expect(done()).toBe(true); };

describe('what a guardian knows of you', () => {
  it('knows nothing of a hero who did nothing, and the fight is the plain one', () => {
    for (const k of LAB_BOSSES) {
      expect(chooseTies(k, none)).toEqual([]);
      expect(scriptFor({ ties: { ids: [], woke: true } }, k as BossKind)).toBe(scriptFor({}, k as BossKind));
    }
  });

  it('never has more than one of each side, whatever was done', () => {
    const all: TieFacts = {
      deeds: { vigil_lamp: 9, wick_shrine: 9, ritual: 9, walked_dark: 9, hollow_met: 9, kept_flame: 9, singing_stone: 9, last_verse: 9, undone_guardian: 4 },
      lean: 'balance', purse: 99999,
      floors: (['sewers', 'prison', 'caves', 'metropolis'] as const).map((region) => ({ region, questNpc: { rewardClaimed: true }, wayside: { used: true, kind: 'oil_seep' } })) as unknown as TieFacts['floors'],
    };
    for (const k of LAB_BOSSES) {
      const got = chooseTies(k, all).map((id) => TIES.find((t) => t.id === id)!);
      expect(got.length).toBeGreaterThan(0);
      expect(new Set(got.map((t) => t.side)).size).toBe(got.length);
      expect(got.every((t) => t.boss === k)).toBe(true);
    }
  });

  it('says why, and never names the ending or the last floor', () => {
    for (const t of TIES) {
      expect(t.said.length).toBeGreaterThan(20);
      expect(t.text.length).toBeGreaterThan(20);
      expect(`${t.label} ${t.said} ${t.text}`).not.toMatch(/ending|last floor|floor 2\d|Vaelor|final/i);
    }
  });

  it('is settled once as it wakes, from the run, and costs no turn; a reload does not do it twice', () => {
    const l = lab(1, []);
    l.floor.ties = undefined;
    l.eng.state.chronicle = { ...newChronicle('t'), deeds: { vigil_lamp: 1, veiled_door: 1 } };
    const awake: number[] = [];
    const watch = (e: GameEngine) => e.events.subscribe((ev) => { if (ev.type === 'boss_awake') awake.push(e.state.turn); });
    watch(l.eng);
    until(l, () => Boolean(l.floor.ties?.woke));
    expect(l.floor.ties!.ids).toEqual(['relief', 'dark_told_him']);
    expect(arenaSconces(l.floor).filter((s) => !s.lit)).toHaveLength(1);
    const again = GameEngine.fromState(JSON.parse(JSON.stringify(l.eng.state)));
    watch(again);
    for (let i = 0; i < 3; i++) again.waitTurn();
    expect(awake).toHaveLength(1);
    expect(floorTies(again.getFloor())).toHaveLength(2);
  });

  it('leaves a fight begun in an older save as it was', () => {
    const l = lab(1, [], 3);
    l.floor.ties = undefined;
    l.eng.state.chronicle = { ...newChronicle('t'), deeds: { vigil_lamp: 1 } };
    until(l, () => Boolean(l.floor.ties));
    expect(l.floor.ties!.ids).toEqual([]);
  });

  it('still knows a hero who opened with a shot from the door', () => {
    const l = lab(1, []);
    l.floor.ties = undefined;
    l.boss.hp = Math.round(l.boss.maxHp * 0.7);
    l.eng.state.chronicle = { ...newChronicle('t'), deeds: { vigil_lamp: 1 } };
    until(l, () => Boolean(l.floor.ties));
    expect(l.floor.ties!.ids).toEqual(['relief']);
  });

  it('reads the run: a rich hero, two people helped, an oil seep', () => {
    const one = { floors: { 2: { depth: 2, region: 'sewers', questNpc: { rewardClaimed: true } } } } as unknown as DeedSource;
    expect(chooseTies('mire_sovereign', tieFacts(one, 0))).toEqual([]);
    const run = { floors: { 2: { depth: 2, region: 'sewers', questNpc: { rewardClaimed: true }, explorer: { state: 'helped' }, wayside: { used: true, kind: 'oil_seep' } } } } as unknown as DeedSource;
    expect(chooseTies('mire_sovereign', tieFacts(run, 0))).toEqual(['sluice_open', 'oil_on_you']);
    expect(chooseTies('sovereign_auric', tieFacts(run, PURSE_NOTICED))).toEqual(['full_purse']);
    expect(chooseTies('sovereign_auric', tieFacts(run, PURSE_NOTICED - 1))).toEqual([]);
  });
});

describe('what it does to the fight', () => {
  const wakeUp = (stage: number, ids: TieId[], phase?: 2 | 3) => { const l = lab(stage, ids, phase); until(l, () => Boolean(l.floor.ties?.woke)); return l; };

  it('the sluice: one valve is open and its side is dry', () => {
    const l = wakeUp(0, ['sluice_open']);
    const room = bossRoom(l.floor)!;
    const open = arenaTiles(l.floor, [TileType.LeverOn]);
    expect(open).toHaveLength(1);
    const mid = room.x + Math.floor(room.w / 2);
    expect(arenaTiles(l.floor, [TileType.Water]).filter((p) => Math.sign(p.x - mid) === Math.sign(open[0].x - mid))).toEqual([]);
  });

  it('the Wick’s mark: the core is already warm; the court has fewer to call', () => {
    expect(wakeUp(2, ['ringed_flame']).boss.tally!.heat).toBeGreaterThanOrEqual(1);
    expect(wakeUp(3, ['laid_to_rest']).boss.tally!['summoned_Court Retainer']).toBeGreaterThanOrEqual(3);
  });

  it('a full purse brings the tithe a stage early', () => {
    const count = (ids: TieId[]) => { const l = lab(3, ids, 2); until(l, () => l.boss.bossPhase === 2); return l.floor.groundItems.filter((g) => g.item.name === 'Tithe Gold').length; };
    expect(count(['full_purse'])).toBeGreaterThan(0);
    expect(count([])).toBe(0);
  });

  it('shards: one fewer, never none', () => {
    const shards = (ids: TieId[], phase: 2 | 3) => { const l = lab(4, ids, phase); until(l, () => Boolean(l.boss.stageWard)); return l.floor.enemies.filter((e) => e.wardFor).length; };
    expect(shards([], 2)).toBe(2);
    expect(shards(['stood_down'], 2)).toBe(1);
    expect(shards(['lean_rest'], 3)).toBe(1);
  });

  it('Vex stands down when the whole yard is lit in his last stage, and not before', () => {
    for (const ids of [['relief'], []] as TieId[][]) {
      const l = lab(1, ids, 3);
      until(l, () => l.boss.bossPhase === 3);
      const lit = arenaSconces(l.floor).filter((s) => s.lit).length;
      expect(lit).toBe(ids.length); // the one flame that holds
      expect(reliefProgress(l.floor, l.boss)).toEqual(ids.length ? { lit: 1, of: 4 } : null);
      for (const e of l.floor.enemies) if (e.wardFor) e.hp = 0;
      l.floor.enemies = l.floor.enemies.filter((e) => e.hp > 0);
      until(l, () => !l.boss.stageWard);
      const exp = l.eng.state.hero.exp + l.eng.state.hero.level * 1000;
      const said: string[] = [];
      l.eng.events.subscribe((ev) => { if (ev.type === 'log') said.push(ev.entry.text); });
      for (const s of arenaSconces(l.floor)) s.lit = true;
      for (let i = 0; i < 4 && l.boss.hp > 0; i++) l.eng.waitTurn();
      expect(l.boss.hp <= 0, ids.join()).toBe(ids.length > 0);
      if (!ids.length) continue;
      expect(said.some((t) => t.includes('off duty'))).toBe(true);
      expect(l.floor.bossDefeated).toBe(true);
      expect(l.eng.state.hero.exp + l.eng.state.hero.level * 1000).toBeGreaterThan(exp);
      // paid once: the trophy and the feat are not there twice
      const loot = l.floor.groundItems.map((g) => g.item.id);
      expect(new Set(loot).size).toBe(loot.length);
      for (let i = 0; i < 5; i++) l.eng.waitTurn();
      expect(l.floor.groundItems.length).toBeLessThanOrEqual(loot.length);
    }
  });

  it('the light it cannot take: two sconces are left alone', () => {
    const plain = scriptFor({}, 'vaelor');
    expect(scriptFor({ ties: { ids: ['lean_flame'], woke: true } }, 'vaelor').rotation[1]).toEqual([...plain.rotation[1], 'devour_light']);
    const veil = (ids: TieId[]) => scriptFor({ ties: { ids, woke: true } }, 'vaelor').conditions.find((k) => k.id === 'veiled')!.mult;
    expect(veil(['lean_dark'])).toBeGreaterThan(veil(['lean_rest']));
  });

  it.each(TIES.map((t) => [t.id, t.boss] as const))('%s: the fight can still be won, and always ends', (id, boss) => {
    let won = false;
    for (let seed = 1; seed <= 6 && !won; seed++) {
      const r = bossBout({ stage: LAB_BOSSES.indexOf(boss), build: guard, seed: `T${seed}`, ties: [id] });
      expect(r.won || r.died, `${id} seed ${seed}`).toBe(true);
      expect(r.trapped).toBe(0);
      won = r.won;
    }
    expect(won).toBe(true);
  }, 30_000);

  it('co-op: the host settles it from the party’s run, for everyone', () => {
    const coop = new CoopEngine('TIE', { seed: 'TIE', difficulty: 'normal', maxPlayers: 4, maxDepth: 25, hardcore: false, lootMode: 'free_for_all', turnTimerSec: 0, isPublic: false, roomName: 'T' }, [
      { playerId: 'p1', name: 'Ann', heroClass: 'warrior' }, { playerId: 'p2', name: 'Bo', heroClass: 'rogue' },
    ]);
    let n = 0;
    const floor = coop.getFloor();
    Object.assign(floor, generateFloor(10, 77, 'normal', () => `f${n++}`), { depth: 10 });
    const boss = floor.enemies.find((e) => e.isBoss)! as Enemy;
    floor.enemies = [boss];
    Object.assign(boss, { aiState: 'hunting', alerted: true });
    const near = arenaTiles(floor).filter((p) => chebyshev(p.x, p.y, boss.x, boss.y) === 4);
    const heroes = Object.values(coop.state.heroes);
    heroes.forEach((h, i) => Object.assign(h, { ...near[i * 3], hp: 700, maxHp: 700 }));
    coop.state.chronicle!.deeds = { vigil_lamp: 1 };
    (coop as unknown as { scheduler: { add: (id: string, t: number) => void } }).scheduler.add(boss.id, coop.state.time + 1);
    for (let t = 0; t < 6 && !floor.ties?.woke; t++) for (const h of heroes) coop.handlePlayerCommand(h.id, { type: 'wait' });
    expect(floor.ties).toEqual({ ids: ['relief'], woke: true });
  });
});

describe('the plans of the arenas', () => {
  const depths = [5, 10, 15, 20, 25];
  it('come from the seed, and every plan turns up', () => {
    for (const d of depths) {
      expect(arenaPlan(d, 42)).toBe(arenaPlan(d, 42));
      expect(new Set(Array.from({ length: 60 }, (_, s) => arenaPlan(d, s * 7919))).size).toBe(ARENA_PLANS[d].length);
    }
  });

  it('keep the way in, the way out, the guardian and the machinery clear, and leave no corner cut off', () => {
    for (const d of depths) {
      const seen = new Set<unknown>();
      for (let seed = 1; seed < 80 && seen.size < ARENA_PLANS[d].length; seed++) {
        const plan = arenaPlan(d, seed);
        if (seen.has(plan)) continue;
        seen.add(plan);
        let n = 0;
        const floor = generateFloor(d, seed, 'normal', () => `a${n++}`);
        expect(validateFloor(floor).valid).toBe(true);
        for (const [x, y] of plan) {
          expect([TileType.Pillar, TileType.Statue], `${d}: ${x},${y}`).toContain(getTile(floor, x, y)!.type);
          expect(plan.some(([a, b]) => a === 26 - x && b === y), 'mirrors').toBe(true);
        }
        expect(plan.length).toBeGreaterThanOrEqual(4);
        expect(plan.some(([, y]) => y < 14) && plan.some(([, y]) => y > 14) || plan.some(([, y]) => y === 14), 'cover in both halves').toBe(true);
        for (const [x, y] of [[13, 8], [13, 20], [13, 17]]) expect(isPassable(getTile(floor, x, y)!.type)).toBe(true);
        for (const e of floor.enemies) expect(plan.some(([x, y]) => x === e.x && y === e.y)).toBe(false);
        expect(arenaSconces(floor)).toHaveLength(4);
        if (d === 5) expect(arenaTiles(floor, [TileType.LeverOff])).toHaveLength(2);
        if (d === 15) expect(arenaTiles(floor, [TileType.PylonInactive])).toHaveLength(4);
        // every tile of dry ground can be walked to from the door without lava
        const ground = arenaGround(floor);
        const key = (p: { x: number; y: number }) => `${p.x},${p.y}`;
        const all = new Map(ground.map((p) => [key(p), p]));
        const got = new Set(['13,8']);
        const q = [{ x: 13, y: 8 }];
        for (let c = q.pop(); c; c = q.pop()) for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
          const p = { x: c.x + dx, y: c.y + dy };
          if (all.has(key(p)) && !got.has(key(p))) { got.add(key(p)); q.push(p); }
        }
        expect(ground.filter((p) => !got.has(key(p))), `floor ${d}`).toEqual([]);
      }
      expect(seen.size).toBe(ARENA_PLANS[d].length);
    }
  });
});
