/** Endings round: the chronicle, which ending a run earns, how it is settled, and that nothing is lost or paid twice. */
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { migrateChronicle, newChronicle, noteDeed, noteKill, runDeeds, type Chronicle, type DeedId } from '../src/core/chronicle';
import { deathReport } from '../src/core/deathReport';
import { BALANCE_MIN, DEED_WEIGHT, endingFor, endingScene, ENDINGS, ENDING_IDS, LEAN_MIN, leanings, leanOf } from '../src/core/endings';
import { CoopEngine } from '../src/core/coopEngine';
import { GameEngine, migrateSaveState } from '../src/core/engine';
import { buildRunRecord, migrateRecord, paysProgress, personalRecords, runEntryOf, runKind, type RunRecord } from '../src/core/runRecord';
import type { GameConfig, GameState } from '../src/core/types';
import { fileRun, loadArchive, pruneRuns, RECENT_RUNS } from '../src/save/archive';
import { commit, kv } from '../src/save/kv';
import { foeKnowledge, loadProfile, profileIsNewer, saveProfile } from '../src/save/profile';
import { alreadyOver, hasFinishedRun, omenOpen, openedBy, settleAbandoned, settleCoopRun, settleRun } from '../src/save/settle';
import { loadHearth, loadLifetimeStats, loadUnlockedAscension } from '../src/save/storage';

class Store {
  m = new Map<string, string>();
  /** Writes left before the "page closes". */
  budget = Infinity;
  getItem(k: string) { return this.m.get(k) ?? null; }
  setItem(k: string, v: string) { if (this.budget-- <= 0) throw new Error('closed'); this.m.set(k, String(v)); }
  removeItem(k: string) { if (this.budget-- <= 0) throw new Error('closed'); this.m.delete(k); }
}
let store: Store;
beforeEach(() => { store = new Store(); vi.stubGlobal('localStorage', store); });

const cfg = (over: Partial<GameConfig> = {}): GameConfig => ({ seed: 'ENDINGS-1', difficulty: 'normal', heroClass: 'warrior', maxDepth: 25, runId: 'r1', ...over });
const start = (over: Partial<GameConfig> = {}) => { const e = new GameEngine(cfg(over)); e.skipStartBoon(); return e; };
const deeds = (e: GameEngine, list: Partial<Record<DeedId, number>>) => {
  for (const [id, n] of Object.entries(list)) for (let i = 0; i < n!; i++) noteDeed(e.state.chronicle!, id as DeedId, { depth: 1, turn: i });
};
const crowned = (over: Partial<GameConfig> = {}) => { const e = start(over); e.state.hasAmulet = true; return e; };
const name = (i: { name: string }) => i.name;
const die = (e: GameEngine, by = 'gnoll brute') => { e.state.hero.hp = 0; e.state.status = 'dead'; e.state.causeOfDeath = `Slain by ${by} on Floor ${e.state.currentDepth}`; return e.state; };

const FLAME = { wick_shrine: 1, vigil_lamp: 2 } as const;
const DARK = { veiled_shrine: 1, veiled_peddler: 1 } as const;
const REST = { choir_circle: 1, kept_flame: 1, undone_guardian: 2 } as const;

describe('endings', () => {
  it('different deeds reach different endings, and leaving is always open', () => {
    for (const [list, id] of [[FLAME, 'rekindled'], [DARK, 'long_dark'], [REST, 'last_verse'], [{ ...FLAME, ...DARK }, 'tenth_watch']] as const) {
      const e = crowned();
      deeds(e, list);
      expect(e.crownOffer()!.canReturn, id).toBe(true);
      e.claimAmuletVictory('return');
      expect(e.state.ending).toBe(id);
      expect(e.state.status).toBe('victory');
      const f = crowned();
      deeds(f, list);
      f.claimAmuletVictory('leave');
      expect(f.state.ending).toBe('daylight');
    }
  });

  it('no single deed settles it, and a leaning can be outweighed later', () => {
    for (const [id, w] of Object.entries(DEED_WEIGHT)) {
      const ch = newChronicle('x');
      noteDeed(ch, id as DeedId, { depth: 1, turn: 1 });
      expect(leanOf({ chronicle: ch, floors: {} }), id).toBeNull();
      expect(w!.each).toBeLessThan(LEAN_MIN);
    }
    const e = crowned();
    deeds(e, FLAME);
    expect(leanOf(e.state)).toBe('flame');
    deeds(e, { choir_circle: 1, kept_flame: 1, lair_terror: 3 });
    expect(leanOf(e.state)).toBe('rest');
  });

  it('each way is capped, so repeating one deed is not enough for ever', () => {
    const e = crowned();
    deeds(e, { sconce: 900 });
    expect(leanings(e.state).flame).toBe(DEED_WEIGHT.sconce!.cap);
    expect(leanOf(e.state)).toBeNull();
    expect(BALANCE_MIN).toBeLessThanOrEqual(LEAN_MIN);
  });

  it('a hero the deep has no view of is not offered the choice, and asking for it anyway is daylight', () => {
    const e = crowned();
    expect(e.crownOffer()!.canReturn).toBe(false);
    e.claimAmuletVictory('return');
    expect(e.state.ending).toBe('daylight');
  });

  it('climbing home and short runs have their own endings', () => {
    const e = crowned();
    deeds(e, FLAME);
    e.beginAmuletAscent();
    expect(endingFor(e.state, 25, 'leave')).toBe('homecoming');
    const s = crowned({ maxDepth: 10 });
    deeds(s, FLAME);
    expect(s.crownOffer()).toBeNull();
    s.claimAmuletVictory('return');
    expect(s.state.ending).toBe('daylight');
    expect(endingScene('daylight', 10).title).not.toBe(ENDINGS.daylight.title);
  });

  it('nothing claims a run twice, and the Endless Depths follow any ending', () => {
    const e = crowned();
    deeds(e, FLAME);
    e.claimAmuletVictory('return');
    e.claimAmuletVictory('leave');
    expect(e.state.ending).toBe('rekindled');
    expect(e.canContinueEndless()).toBe(true);
    const d = crowned();
    d.claimAmuletVictory();
    expect(d.canContinueEndless()).toBe(true);
  });

  it('every ending has a scene and says nothing of the others', () => {
    for (const id of ENDING_IDS) {
      expect(ENDINGS[id].scene).toHaveLength(3);
      for (const other of ENDING_IDS) if (other !== id) expect(JSON.stringify(ENDINGS[id])).not.toContain(ENDINGS[other].title);
    }
  });
});

describe('chronicle', () => {
  it('reads old and damaged saves', () => {
    const e = start();
    const old = e.exportState() as GameState & { chronicle?: unknown };
    delete old.chronicle;
    expect(new GameEngine(old.config, migrateSaveState(old)).state.chronicle!.kills).toEqual({});
    const odd = migrateChronicle({ v: 1, deeds: { sconce: 'x', ritual: 2 }, kills: [], firsts: [null, { id: 'ritual', depth: 2, turn: 9 }], sanityLow: 'low' }, 'k');
    expect(odd.deeds).toEqual({ ritual: 2 });
    expect(odd.firsts).toHaveLength(1);
    expect(odd.sanityLow).toBe(100);
  });

  it('is the same for the same run, survives a save, and takes the floors at their word', () => {
    const play = (e: GameEngine) => { for (let i = 0; i < 30; i++) e.waitTurn(); return e.state.chronicle; };
    const a = play(start()), b = play(start());
    expect(a).toEqual(b);
    const e = start();
    for (let i = 0; i < 12; i++) e.waitTurn();
    const back = GameEngine.fromState(JSON.parse(JSON.stringify(e.exportState())));
    expect(back.state.chronicle).toEqual(e.state.chronicle);
    const floor = e.getFloor();
    floor.chamber = { defeated: true } as never;
    expect(runDeeds(e.state).lair_terror).toBe(1);
  });

  it('counts healing in a run picked up again', () => {
    const e = GameEngine.fromState(JSON.parse(JSON.stringify(start().exportState())));
    e.events.emit({ type: 'heal', targetId: e.state.hero.id, amount: 4, x: 0, y: 0 } as never);
    expect(e.state.runStats!.healingConsumed).toBe(4);
  });
});

describe('death report', () => {
  it('states what stood, in order, and names the killer', () => {
    const e = start();
    e.state.hero.torchFuel = 0;
    e.state.hero.sanity = 10;
    e.state.runStats!.recentHarm = [{ turn: 5, source: 'gnoll brute', amount: 9, hpAfter: 4 }, { turn: 7, source: 'poison', amount: 4, hpAfter: 0 }] as never;
    const r = deathReport(die(e));
    expect(r.source).toBe('gnoll brute');
    expect(r.conditions).toContain('Your torch had burnt out');
    expect(r.conditions).toContain('Your mind had come apart');
    expect(r).toMatchObject({ lost: 13, turns: 3, worst: { source: 'gnoll brute', amount: 9 } });
  });
});

describe('settling a run', () => {
  it('pays once, however often it is asked', () => {
    const e = start();
    e.state.hero.deepestFloor = 6;
    const first = settleRun(die(e), name);
    expect(first).toMatchObject({ already: false, saved: true });
    expect(first.embers).toBeGreaterThan(0);
    const embers = loadHearth().embers;
    const again = settleRun(e.state, name);
    expect(again.already).toBe(true);
    expect(again.record!.id).toBe('r1');
    expect(loadHearth().embers).toBe(embers);
    expect(loadLifetimeStats().runs).toBe(1);
    expect(loadArchive()).toHaveLength(1);
    // the save it was played from is not played on
    expect(alreadyOver({ config: cfg() })).toBe(true);
    expect(alreadyOver({ config: cfg({ runId: 'r2' }) })).toBe(false);
  });

  it('is whole or absent wherever the page closes', () => {
    const e = start();
    e.state.hero.deepestFloor = 6;
    die(e);
    // how many writes a full settlement takes
    settleRun(e.state, name);
    const whole = JSON.stringify([...store.m].filter(([k]) => k !== 'spd_txn').sort());
    for (let stop = 0; stop < 16; stop++) {
      store = new Store();
      vi.stubGlobal('localStorage', store);
      kv.getItem('x');
      store.budget = stop;
      settleRun(e.state, name);
      store.budget = Infinity;
      // the next page: same contents, a storage object it has not seen
      const next = new Store();
      next.m = new Map(store.m);
      vi.stubGlobal('localStorage', next);
      const paid = loadProfile().settled.includes('r1');
      expect(loadLifetimeStats().runs, `stopped after ${stop}`).toBe(paid ? 1 : 0);
      expect(loadHearth().embers > 0).toBe(paid);
      expect(loadArchive().length).toBe(paid ? 1 : 0);
      if (stop > 0) expect(paid).toBe(true);
      expect(next.m.has('spd_txn')).toBe(false);
      if (paid) expect(JSON.stringify([...next.m].sort()).length).toBe(whole.length);
      store = next;
    }
  });

  it('a commit is one step, and a broken log is dropped', () => {
    commit(() => { kv.setItem('a', '1'); expect(kv.getItem('a')).toBe('1'); expect(store.m.has('a')).toBe(false); });
    expect(store.m.get('a')).toBe('1');
    const s = new Store();
    s.m.set('spd_txn', '{"v":1,"set":[["a","9"');
    vi.stubGlobal('localStorage', s);
    expect(kv.getItem('a')).toBeNull();
    expect(s.m.has('spd_txn')).toBe(false);
  });

  it('a seeded run teaches but does not pay; practice does neither', () => {
    const e = start({ entry: 'seeded', runId: 's1' });
    noteKill(e.state.chronicle, 'skeleton');
    e.state.hasAmulet = true;
    e.claimAmuletVictory();
    const s = settleRun(e.state, name);
    expect(s.embers).toBeNull();
    expect(s.newEnding).toBe('daylight');
    expect(loadUnlockedAscension()).toBe(0);
    expect(loadProfile().foes.skeleton.killed).toBe(1);
    expect(runKind(s.record!)).toBe('seeded');
    expect(paysProgress(cfg({ practice: 0 }))).toBe(false);
    expect(runEntryOf({ seed: 'DAILY-2026-12-23', entry: 'seeded' })).toBe('daily');
  });

  it('a win carried on into the Endless Depths pays for the win once, then for the floors below it, and keeps one record', () => {
    const e = crowned();
    e.claimAmuletVictory();
    const win = settleRun(e.state, name);
    const { embers } = loadHearth();
    expect(win.embers).toBeGreaterThan(0);
    e.continueEndless();
    expect(alreadyOver(e.state)).toBe(false);
    e.state.hero.deepestFloor = 28;
    const leg = settleRun(die(e), name);
    expect(leg.already).toBe(false);
    expect(leg.embers).toBe(18); // three floors below 25, six embers each
    expect(loadHearth().embers).toBe(embers + 18);
    expect(settleRun(e.state, name).already).toBe(true);
    expect(loadHearth().embers).toBe(embers + 18);
    expect(loadLifetimeStats().runs).toBe(1);
    expect(loadArchive()).toHaveLength(1);
    expect(loadArchive()[0]).toMatchObject({ outcome: 'victory', ending: 'daylight', endless: true, depth: 28 });
    expect(alreadyOver(e.state)).toBe(true);
  });

  it('giving up keeps what was learnt and closes the save', () => {
    const e = start({ runId: 'q' });
    noteKill(e.state.chronicle, 'skeleton');
    settleAbandoned(e.state);
    expect(loadProfile().foes.skeleton.killed).toBe(1);
    expect(loadArchive()).toHaveLength(0);
    expect(alreadyOver(e.state)).toBe(true);
    expect(hasFinishedRun()).toBe(false);
  });

  it('omens and knowledge open with play', () => {
    expect(omenOpen('thin_mind', openedBy())).toBe(false);
    const e = start();
    e.state.chronicle!.sanityLow = 5;
    expect(settleRun(die(e), name).opened.map((o) => o.name)).toContain('Thin Mind');
    expect(omenOpen('thin_mind', openedBy())).toBe(true);
    const p = { foes: {} };
    const now = newChronicle('n') as Chronicle;
    expect(foeKnowledge('skeleton', false, p, now)).toBe(0);
    expect(foeKnowledge('skeleton', true, p, now)).toBe(1);
    noteKill(now, 'skeleton');
    expect(foeKnowledge('skeleton', true, p, now)).toBe(2);
    now.dodged.push('skeleton');
    expect(foeKnowledge('skeleton', true, p, now)).toBe(3);
  });
});

describe('profile and archive', () => {
  it('a profile that will not read falls back to the copy before it, and is kept', () => {
    const p = loadProfile();
    p.met.push('a');
    saveProfile(p);
    p.met.push('b');
    saveProfile(p);
    store.m.set('spd_profile_v1', '{"v":1,"met":["a","b"');
    expect(loadProfile().met).toEqual(['a']);
    expect(store.m.get('spd_profile_broken')).toContain('"met"');
  });

  it('a newer profile is read and never written over', () => {
    const raw = JSON.stringify({ v: 9, met: ['z'], endings: { rekindled: { first: 'x', times: 2, heroClass: 'mage' }, unheard_of: {} } });
    store.m.set('spd_profile_v1', raw);
    const p = loadProfile();
    expect(p.met).toEqual(['z']);
    expect(Object.keys(p.endings)).toEqual(['rekindled']);
    expect(profileIsNewer()).toBe(true);
    expect(saveProfile(p)).toBe(false);
    expect(store.m.get('spd_profile_v1')).toBe(raw);
  });

  it('a player from before this build keeps every bestiary entry they had', () => {
    store.m.set('spd_lifetime', JSON.stringify({ runs: 4 }));
    store.m.set('spd_codex', JSON.stringify({ enemies: ['skeleton'], items: [] }));
    expect(foeKnowledge('skeleton', true, loadProfile())).toBe(3);
    expect(hasFinishedRun()).toBe(true);
  });

  const rec = (i: number, over: Partial<RunRecord> = {}): RunRecord => ({ id: `n${i}`, date: new Date(2026, 0, 1 + i).toISOString(), seed: 's', outcome: 'dead', depth: 1, level: 1, kills: 1, score: 1, cause: '', ...over });
  it('stays bounded, and keeps wins and bests past the end of it', () => {
    const runs = Array.from({ length: 200 }, (_, i) => rec(i, i === 2 ? { score: 9999 } : i === 3 ? { outcome: 'victory' } : {}));
    const kept = pruneRuns(runs);
    expect(kept.length).toBeLessThan(RECENT_RUNS + 21);
    expect(kept.map((r) => r.id)).toEqual(expect.arrayContaining(['n199', 'n2', 'n3']));
    fileRun(rec(500));
    fileRun(rec(500, { score: 7 }));
    expect(loadArchive()).toHaveLength(1);
    expect(loadArchive()[0].score).toBe(7);
  });

  it('bad records cost only themselves, and challenge runs hold no ordinary record', () => {
    store.m.set('spd_archive_v1', JSON.stringify({ v: 1, runs: [null, { id: 3, seed: 'old', depth: 'x', routes: 'no' }, rec(1)] }));
    expect(loadArchive().map((r) => r.id).sort()).toEqual(['3', 'n1']);
    expect(migrateRecord({ id: 'a' })).toBeNull();
    expect(personalRecords([rec(1, { challenges: ['thin_mind'], score: 50 }), rec(2, { score: 5 })]).find((r) => r.label === 'Highest score')!.run.id).toBe('n2');
  });

  it('a record says what the run was', () => {
    const e = start();
    noteKill(e.state.chronicle, 'skeleton');
    e.state.goldFound = 120;
    e.state.hero.gold = 7;
    const r = buildRunRecord(die(e), { id: 'x', date: 'd' });
    expect(r).toMatchObject({ v: 2, goldFound: 120, slainBy: 'gnoll brute', entry: 'random', heroClass: 'warrior' });
    expect(r.name).toMatch(/^\w+ \w+$/);
    expect(JSON.stringify(r).length).toBeLessThan(4000);
  });
});

describe('a party', () => {
  const party = () => new CoopEngine('PARTY1', { seed: 'PARTY-END', difficulty: 'normal', maxDepth: 25, explorationMode: 'simultaneous', friendlyFire: false, sharedLoot: true } as never, [
    { playerId: 'a', name: 'Ana', heroClass: 'warrior' }, { playerId: 'b', name: 'Bo', heroClass: 'mage' },
  ]);
  const conclude = (e: CoopEngine) => (e as unknown as { concludeRun(): void }).concludeRun();

  it('is not asked: what it did on the way down decides', () => {
    const plain = party();
    plain.state.hasAmulet = true;
    conclude(plain);
    expect(plain.state.ending).toBe('daylight');
    const lit = party();
    lit.state.hasAmulet = true;
    noteDeed(lit.state.chronicle!, 'wick_shrine', { depth: 6, turn: 1 });
    noteDeed(lit.state.chronicle!, 'black_hearth', { depth: 9, turn: 2 });
    conclude(lit);
    expect(lit.state).toMatchObject({ status: 'victory', ending: 'rekindled' });
  });

  it('settles once for each player, and says who was there', () => {
    const e = party();
    e.state.hasAmulet = true;
    e.state.heroes.a.deepestFloor = 25;
    conclude(e);
    const once = settleCoopRun(e.state, 'a');
    expect(once).toMatchObject({ already: false, saved: true, newEnding: 'daylight' });
    expect(once.record).toMatchObject({ party: ['Ana', 'Bo'], outcome: 'victory' });
    expect(settleCoopRun(e.state, 'a').already).toBe(true);
    expect(loadArchive()).toHaveLength(1);
    expect(loadProfile().endings.daylight?.times).toBe(1);
    // the party goes on below: its own pay, once, and still one record for the run
    expect(e.continueEndless()).toBe(true);
    e.state.heroes.a.deepestFloor = 31;
    e.state.status = 'dead';
    const leg = settleCoopRun(e.state, 'a');
    expect(leg).toMatchObject({ already: false, embers: 36 });
    expect(settleCoopRun(e.state, 'a').already).toBe(true);
    expect(loadArchive()).toHaveLength(1);
    expect(loadArchive()[0]).toMatchObject({ outcome: 'victory', ending: 'daylight', depth: 31 });
  });
});
