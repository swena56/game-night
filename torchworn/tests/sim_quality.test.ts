/** The simulation and QA layer: tuning, commands, agents, invariants, metrics, reports, replays. */
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';
import { GameEngine } from '../src/core/engine';
import { CoopEngine } from '../src/core/coopEngine';
import { runEnemyTurn } from '../src/core/ai';
import { EventBus } from '../src/core/events';
import { isLit } from '../src/core/actions/delve';
import { spendTalent } from '../src/core/actions/heroActions';
import { createEnemyFromTemplate, createItemFromTemplate } from '../src/core/content';
import { getTile } from '../src/core/fov';
import { generateBranchFloor, generateFloor } from '../src/core/dungeon';
import { hashSeed, SeededRNG } from '../src/core/rng';
import { RELIC_DEFS } from '../src/core/relics';
import { KNOBS, SHIPPED, knob, tuningErrors, withTuning, type Knob } from '../src/core/tuning';
import { TileType, type HeroClass } from '../src/core/types';
import { AGENTS, PERSONALITIES } from '../src/sim/agents';
import { commandError, execute, plausibleCommands, PLAYER_COMMANDS } from '../src/sim/commands';
import { badNumber, firstDifference, InvariantWatch } from '../src/sim/invariants';
import { buildReport, compareRuns, interval, rowOf, runsCsv, signTest, type RunRow } from '../src/sim/report';
import { configError, openReplay, PULSE_EVERY, replayBundle, simulate, stateHash, type SimConfig } from '../src/sim/simHarness';

const fresh = (seed = 'QA-1', heroClass: HeroClass = 'warrior') => {
  const e = new GameEngine({ seed, heroClass, difficulty: 'normal', maxDepth: 25 });
  e.skipStartBoon();
  e.confirmDangers = false;
  return e;
};

describe('tuning', () => {
  afterEach(() => { for (const k of Object.keys(KNOBS) as Knob[]) expect(knob(k), `${k} was left turned`).toBe(1); });

  it('ships with every knob at 1, inside its own limits', () => {
    for (const [k, d] of Object.entries(KNOBS)) {
      expect(SHIPPED[k as Knob]).toBe(1);
      expect(d.min).toBeLessThan(1);
      expect(d.max).toBeGreaterThan(1);
    }
    expect(Object.isFrozen(SHIPPED)).toBe(true);
  });
  it('refuses unknown knobs, non-numbers and values out of range', () => {
    expect(tuningErrors({ foeDamage: 1.1 })).toEqual([]);
    for (const bad of [{ nope: 1 }, { toString: 1 }, { foeDamage: NaN }, { foeDamage: '2' }, { foeDamage: 99 }]) expect(tuningErrors(bad as never)).toHaveLength(1);
    expect(() => withTuning({ foeDamage: -1 })).toThrow(/Bad tuning/);
  });
  it('applies to one run and puts everything back, even when a run throws', () => {
    const undo = withTuning({ torchBurn: 1.5 });
    expect(knob('torchBurn')).toBe(1.5);
    undo();
    const base: SimConfig = { seed: 'TUNE-3', heroClass: 'warrior', maxTurns: 400, maxDepth: 5, keepHistory: true };
    const a = simulate(base), b = simulate({ ...base, tuning: { foeDamage: 1.5 } });
    expect(b.hash).not.toBe(a.hash);
    expect(replayBundle(b.history!).ok, 'a tuned run replays under its own tuning').toBe(true);
    expect(simulate(base).hash).toBe(a.hash);
  }, 60000);
  it('nothing in the game turns a knob', () => {
    const walk = (d: string): string[] => readdirSync(d).flatMap((f) => { const p = join(d, f); return statSync(p).isDirectory() ? walk(p) : [p]; });
    for (const f of [...walk('src/core'), ...walk('src/ui'), ...walk('src/render'), ...walk('server')]) if (/\.tsx?$/.test(f) && !f.endsWith('tuning.ts')) expect(readFileSync(f, 'utf8'), f).not.toMatch(/withTuning/);
  });
});

describe('player commands', () => {
  it('names real engine methods, and no developer tool or state writer', () => {
    for (const m of Object.keys(PLAYER_COMMANDS)) {
      expect(typeof (GameEngine.prototype as unknown as Record<string, unknown>)[m], m).toBe('function');
      expect(m).not.toMatch(/^debug|^sync|^export|^from/);
    }
  });
  it('refuses malformed ones before the engine sees them', () => {
    const e = fresh();
    expect(commandError({ m: 'debugSetSanity', a: [100] })).toMatch(/not something a player can do/);
    expect(commandError({ m: 'constructor', a: [] })).toBeTruthy();
    expect(commandError({ m: 'moveOrAct', a: [2, 0] })).toBeTruthy();
    expect(commandError({ m: 'useItem', a: [] })).toMatch(/missing/);
    expect(() => execute(e, { m: 'moveOrAct', a: [NaN, 0] } as never)).toThrow(/Bad command/);
  });
});

describe('what a refused action may not do (found by the exploit agent)', () => {
  const armed = () => { const e = fresh(); e.state.hero.shieldUp = true; e.state.hero.momentum = 3; e.state.hero.momentumDir = { dx: 1, dy: 0 }; return e; };
  it('leaves a raised shield, a run-up and the clock alone', () => {
    const wall = (e: GameEngine) => {
      const h = e.state.hero, f = e.getFloor();
      f.tiles[(h.y - 1) * f.width + h.x].type = TileType.Wall;
      return e.moveOrAct(0, -1);
    };
    for (const act of [(e: GameEngine) => e.useItem('no-such-item'), (e: GameEngine) => e.moveOrAct(5, 5), (e: GameEngine) => e.moveOrAct(NaN, 0), (e: GameEngine) => e.moveOrAct(0.5, 0), wall]) {
      const e = armed();
      const { turn, time } = e.state;
      expect(act(e)).toBe(false);
      expect([e.state.hero.shieldUp, e.state.hero.momentum, e.state.turn, e.state.time]).toEqual([true, 3, turn, time]);
    }
  });
  it('a step that is taken still lowers the shield', () => {
    const e = armed();
    const h = e.state.hero, f = e.getFloor();
    f.tiles[h.y * f.width + h.x + 1].type = TileType.Floor;
    f.enemies = [];
    expect(e.moveOrAct(1, 0)).toBe(true);
    expect(h.shieldUp).toBe(false);
  });
  it('a talent has to exist and belong to the class, in solo and co-op', () => {
    const e = fresh('QA-2', 'rogue');
    const party = new CoopEngine('QA-2', {
      seed: 'QA-2', difficulty: 'normal', maxPlayers: 4, maxDepth: 25,
      hardcore: false, lootMode: 'free_for_all', turnTimerSec: 0, isPublic: false, roomName: 'QA',
    }, [{ playerId: 'a', name: 'Ana', heroClass: 'rogue', isBot: false }]);
    const teammate = party.state.heroes.a;
    e.state.hero.talentPoints = 2;
    teammate.talentPoints = 2;
    for (const id of ['no-such-talent', '__proto__', 'constructor', 'warrior_iron_will', '']) {
      expect(e.chooseLevelUpTalent(id), id).toBe(false);
      expect(e.spendTalentPoint(id), id).toBe(false);
      expect(party.handlePlayerCommand('a', { type: 'spend_talent', talentId: id }).ok, id).toBe(false);
    }
    expect(e.state.hero.talentPoints).toBe(2);
    expect(teammate.talentPoints).toBe(2);
    expect(e.spendTalentPoint('rogue_iron_will')).toBe(true);
    expect(party.handlePlayerCommand('a', { type: 'spend_talent', talentId: 'rogue_iron_will' }).ok).toBe(true);
    expect(teammate.talentPoints).toBe(1);
    expect(teammate.talents.rogue_iron_will).toBe(1);
    expect(spendTalent({ ...e.state.hero, talentPoints: 1 }, 'mage_iron_will')).toBe(false);
  });
});

describe('invariants', () => {
  it('a fresh run is sound, and each kind of damage is noticed', () => {
    const breaks: [string, (e: GameEngine) => void][] = [
      ['health', (e) => { e.state.hero.hp = e.state.hero.maxHp + 5; }],
      ['goes on', (e) => { e.state.hero.hp = 0; }],
      ['sanity', (e) => { e.state.hero.sanity = 140; }],
      ['is in', (e) => { e.state.hero.inventory.push(e.state.hero.inventory[0]); }],
      ['gold', (e) => { e.state.hero.gold = -5; }],
      ['share an id', (e) => { const f = e.getFloor(); f.enemies.push({ ...f.enemies[0], x: f.enemies[0].x }); }],
      ['clock|time', (e) => { e.state.time = NaN; }],
    ];
    expect(new InvariantWatch().check(fresh(), true)).toEqual([]);
    for (const [what, damage] of breaks) {
      const e = fresh();
      damage(e);
      expect(new InvariantWatch().check(e, true).join(' | '), what).toMatch(new RegExp(what));
    }
  });
  it('finds the number and the difference', () => {
    expect(badNumber({ a: [{ b: Infinity }] })).toBe('state.a.0.b is Infinity');
    expect(firstDifference({ a: { b: 1 } }, { a: { b: 2 } })).toBe('state.a.b: 1 became 2');
    expect(firstDifference({ a: [1, { c: null }] }, { a: [1, { c: null }] })).toBeNull();
  });
});

describe('any legal command, in any order (property)', () => {
  // seeds are fixed: a failure names one that can be run again
  it.each(Array.from({ length: 8 }, (_, i) => [`PROP-${i}`, (['warrior', 'mage', 'rogue', 'huntress', 'duelist', 'cleric'] as const)[i % 6]] as const))('%s %s keeps every rule, and a save comes back the same', (seed, cls) => {
    const e = fresh(seed, cls);
    const rng = new SeededRNG(1 + seed.length * 7919 + Number(seed.slice(5)) * 104729);
    const watch = new InvariantWatch();
    if (Number(seed.slice(5)) % 2) e.debugJumpFloor(3 + Number(seed.slice(5)) * 3);
    for (let i = 0; i < 260 && e.state.status === 'playing'; i++) {
      const options = plausibleCommands(e);
      const c = rng.pick(options);
      const before = e.state.turn;
      const o = execute(e, c);
      if (!o.ok && e.state.status === 'playing') expect(e.state.turn, `${c.m} was refused but took a turn`).toBe(before);
      expect(watch.check(e, i % 20 === 0), `after ${c.m}(${JSON.stringify(c.a)})`).toEqual([]);
    }
    const saved = JSON.parse(JSON.stringify(e.exportState()));
    const back = GameEngine.fromState(JSON.parse(JSON.stringify(saved)));
    expect(firstDifference(saved, JSON.parse(JSON.stringify(back.exportState())))).toBeNull();
    // and goes on the same: the save carries the dice
    back.confirmDangers = false;
    for (let i = 0; i < 25 && e.state.status === 'playing'; i++) { const c = plausibleCommands(e)[0]; execute(e, c); execute(back, c); }
    expect(stateHash(back)).toBe(stateHash(e));
  }, 40000);
});

describe('defects the agents found', () => {
  it('a side floor stocks its merchant under ids of its own', () => {
    let shops = 0;
    for (let i = 0; i < 40 && shops < 3; i++) for (const sub of [1, 2] as const) {
      let n = 0;
      const id = () => `x${n++}`;
      const side = generateBranchFloor(7, sub, 'flooded_undercroft', 'x', hashSeed(`SIDE-${i}-${sub}`), 'normal', id, 25);
      if (!side.shopItems.length) continue;
      shops++;
      // every main floor of that depth with a shop: none may share an id with it
      for (let k = 0; k < 12; k++) {
        const main = generateFloor(side.depth, hashSeed(`MAIN-${k}`), 'normal', id, 25);
        expect(main.shopItems.filter((a) => side.shopItems.some((b) => b.item.id === a.item.id))).toEqual([]);
      }
    }
    expect(shops).toBe(3);
  }, 30000);
  it('a necromancer standing on bones does not raise them into its own tile', () => {
    const e = fresh('NECRO-1');
    const f = e.getFloor();
    const h = e.state.hero;
    const near = f.tiles.map((t, i) => ({ type: t.type, x: i % f.width, y: Math.floor(i / f.width) }))
      .filter((t) => t.type === TileType.Floor && Math.max(Math.abs(t.x - h.x), Math.abs(t.y - h.y)) === 2);
    const necro = createEnemyFromTemplate('necromancer', 'nec_1', near[0].x, near[0].y, 'normal');
    Object.assign(necro, { aiState: 'hunting', alerted: true, oozeCooldown: 0 });
    f.enemies = [necro];
    getTile(f, necro.x, necro.y)!.bonePile = 'skeleton';
    const cb = { addLog: () => {}, damageHero: () => {}, killEnemy: () => {} } as never;
    const under = { ...near[0] };
    runEnemyTurn(necro, f, h, new SeededRNG(1), new EventBus(), cb, {});
    expect(f.enemies.map((q) => q.kind)).toEqual(['necromancer']);
    // the pile is still there to raise once nobody stands on it
    Object.assign(necro, { x: near[1].x, y: near[1].y, oozeCooldown: 0 });
    runEnemyTurn(necro, f, h, new SeededRNG(1), new EventBus(), cb, {});
    expect(f.enemies.filter((q) => q.kind === 'skeleton').map((q) => [q.x, q.y])).toEqual([[under.x, under.y]]);
  });
  it("a lamp's light stops at a door that shuts and comes back when it opens", () => {
    const e = fresh('LAMP-DOOR');
    const f = e.getFloor();
    const w = f.width;
    // a corridor: lamp at the left end, a door in the middle
    for (let y = 1; y <= 3; y++) for (let x = 1; x <= 9; x++) f.tiles[y * w + x].type = y === 2 && x > 1 && x < 9 ? TileType.Floor : TileType.Wall;
    f.flares = [];
    f.sconces = [{ id: 'l1', x: 3, y: 1, fx: 3, fy: 2, lit: true, roomId: 0 }];
    const door = f.tiles[2 * w + 4];
    expect(isLit(f, 5, 2)).toBe(true);
    door.type = TileType.DoorClosed;
    expect(isLit(f, 5, 2)).toBe(false);
    door.type = TileType.DoorOpen;
    expect(isLit(f, 5, 2)).toBe(true);
    door.steam = 3;
    expect(isLit(f, 5, 2)).toBe(false);
  });
  it('a relic that is not on offer is refused, and the offer stands', () => {
    const e = fresh('RELIC-1');
    const id = RELIC_DEFS[0].id;
    e.state.hero.relicOffer = [id];
    expect(e.chooseRelic('no-such-relic')).toBe(false);
    expect(e.state.hero.relicOffer).toEqual([id]);
    expect(e.chooseRelic(id)).toBe(true);
    expect(e.state.hero.runRelics).toContain(id);
  });
  it('a pile of tithe gold keeps its name through a save, so the curse on it still lifts', () => {
    const e = fresh('TITHE-1');
    const gold = createItemFromTemplate('gold', 'tithe_x', { quantity: 20 });
    Object.assign(gold, { cursed: true, name: 'Tithe Gold' });
    e.getFloor().groundItems.push({ x: 3, y: 3, item: gold });
    const back = GameEngine.fromState(JSON.parse(JSON.stringify(e.exportState())));
    expect(back.getFloor().groundItems.find((g) => g.item.id === 'tithe_x')!.item.name).toBe('Tithe Gold');
  });
});

describe('following a sequence', () => {
  it('a guardian stage that ends between two checks is not called skipped, and a real skip is', () => {
    for (const [seen, wrong] of [[[1, 2, 3], false], [[1, 3], true]] as const) {
      const e = fresh('STAGE-1');
      const boss = createEnemyFromTemplate('mire_sovereign', 'boss_1', 1, 1, 'normal');
      boss.isBoss = true;
      e.getFloor().enemies = [boss];
      const watch = new InvariantWatch();
      for (const p of seen) { boss.bossPhase = p; watch.follow(e); }
      expect(watch.check(e).some((x) => x.includes('skipped from stage'))).toBe(wrong);
    }
  });
});

describe('winning', () => {
  it('has to be earned: no command claims the Crown, an ending or the Endless Depths before it is held', () => {
    const e = fresh('WIN-1');
    for (const m of Object.keys(PLAYER_COMMANDS).filter((k) => /claim|ending|endless|victory|crown/i.test(k))) {
      const fn = (e as unknown as Record<string, (...a: unknown[]) => unknown>)[m];
      for (const arg of [undefined, 'return', 'leave', 'keep']) fn.call(e, arg);
      expect(e.state.status, m).toBe('playing');
      expect(e.state.currentDepth, m).toBe(1);
    }
  });
});

describe('agents', () => {
  it('are the ones asked for, each saying what it may see', () => {
    for (const id of ['balanced', 'beginner', 'explorer', 'aggressive', 'survivalist', 'strategist', 'speedrunner', 'hoarder', 'darkness', 'optimizer', 'random', 'exploit']) expect(AGENTS[id]?.what, id).toBeTruthy();
    for (const id of PERSONALITIES) expect(AGENTS[id].sight).toBe('player');
    expect(configError({ seed: 'x', heroClass: 'warrior', agent: 'nobody' })).toBeTruthy();
  });
  it.each(Object.keys(AGENTS))('%s plays, breaks nothing, and replays to the same state', (agent) => {
    const c: SimConfig = { seed: 'AGENT-1', heroClass: 'huntress', agent, maxTurns: 350, keepHistory: true };
    const r = simulate(c);
    expect(r.problem?.reason ?? null).toBeNull();
    expect(r.turnMs.turns).toBeGreaterThan(20);
    const again = replayBundle(JSON.parse(JSON.stringify(r.history!)));
    expect(again.ok).toBe(true);
    expect(again.strayed).toBeUndefined();
    expect(simulate({ ...c, checkEvery: 0 }).hash, 'watching a run does not change it').toBe(r.hash);
  }, 60000);
});

describe('replays', () => {
  it('step one command at a time, and say where a different game parted from the recording', () => {
    const r = simulate({ seed: 'STEP-1', heroClass: 'mage', maxTurns: 300, keepHistory: true });
    const tape = JSON.parse(JSON.stringify(r.history!));
    const p = openReplay(tape);
    let n = 0;
    while (p.next()) n++;
    p.close();
    expect(n).toBe(r.actions);
    expect(stateHash(p.engine)).toBe(tape.hash);
    // leave out one early move: the fingerprints notice long before the end
    const cut = tape.actions.findIndex((a: { m: string }, i: number) => i > 10 && a.m === 'moveOrAct');
    tape.actions.splice(cut, 1);
    const off = replayBundle(tape);
    expect(off.ok).toBe(false);
    expect(off.strayed!.step).toBeLessThanOrEqual(tape.actions[Math.min(cut + PULSE_EVERY * 2, tape.actions.length - 1)].s + PULSE_EVERY);
  }, 60000);
  it('a bundle carries nothing about the person or the machine', () => {
    const r = simulate({ seed: 'PRIV-1', heroClass: 'mage', maxTurns: 200, stallSteps: 1 });
    expect(JSON.stringify(r.problem)).not.toMatch(/\/home\/|\/Users\/|[\w.]+@[\w.]+\.\w+/);
  }, 30000);
});

describe('metrics and reports', () => {
  const rows = (tuning?: SimConfig['tuning']): RunRow[] => (['warrior', 'mage', 'rogue'] as const).map((heroClass, i) => rowOf(simulate({ seed: `REP-${i}`, heroClass, agent: 'aggressive', maxTurns: 500, tuning })));
  const base = rows();
  it('add up: floors to the run, and the hero to what was measured', () => {
    for (const r of base) {
      const m = r.metrics;
      expect(m.floors.reduce((a, f) => a + f.kills, 0)).toBe(Object.values(m.foes).reduce((a, f) => a + f.killed, 0));
      expect(m.combat.hits).toBeLessThanOrEqual(m.combat.swings);
      expect(m.dark.lowest).toBeGreaterThanOrEqual(0);
      expect(Object.values(m.dark.bands).reduce((a, b) => a + b, 0)).toBe(m.dark.turns);
      expect(badNumber(m)).toBeNull();
    }
  });
  it('count every run once, with honest ranges', () => {
    const rep = buildReport(base);
    expect(rep.total.runs).toBe(3);
    expect(Object.values(rep.byClass).reduce((a, g) => a + g.runs, 0)).toBe(3);
    expect(rep.floors[0].arrived).toBe(3);
    expect(badNumber(rep)).toBeNull();
    expect(buildReport([]).total.runs).toBe(0);
    const [lo, hi] = interval(0, 3);
    expect([lo, hi > 0.5]).toEqual([0, true]);
    expect(runsCsv(base).trim().split('\n')).toHaveLength(4);
  });
  it('compare the same seeds, and find no change where there is none', () => {
    const same = compareRuns(base, base);
    expect([same.pairs, same.unpaired, same.means.turns.change]).toEqual([3, 0, 0]);
    expect(compareRuns(base, base.slice(1)).unpaired).toBe(1);
    expect(signTest(0, 5)).toBeCloseTo(0.0625);
    expect(signTest(5, 5)).toBe(1);
  });
}, 60000);

describe('what players get', () => {
  it('no page or module of the game reaches the dashboard, the replay page or the agents', () => {
    const app = readFileSync('src/ui/App.tsx', 'utf8') + readFileSync('index.html', 'utf8') + readFileSync('vite.config.ts', 'utf8');
    expect(app).not.toMatch(/sim-dashboard|sim\/agents|sim\/report|sim\/simHarness|dev\/replay/);
  });
});
