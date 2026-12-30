import { describe, expect, it } from 'vitest';
import { CHALLENGE_DEFS, ENEMY_TEMPLATES, ITEM_TEMPLATES } from '../src/core/content';
import { generateFloor } from '../src/core/dungeon';
import { chooseTies, TIES } from '../src/core/encounterTies';
import { GameEngine } from '../src/core/engine';
import { freshSeed, seedTraits } from '../src/core/freshSeed';
import { pactOf } from '../src/core/affixData';
import { itemRarity, rarityRank } from '../src/core/itemRarity';
import { canonicalRankedConfig, rankedConfigProblem } from '../src/core/rankedRun';
import { hashSeed } from '../src/core/rng';
import { canShare, readRunCode, setupOf, setupOfRecord, writeRunCode, type RunSetup } from '../src/core/runCode';
import { practiceAfter } from '../src/core/runModes';
import { buildRunRecord, migrateRecord, personalRecords, runKind } from '../src/core/runRecord';
import type { GameConfig } from '../src/core/types';
import { GENERATION, RULESET, madeNow, versionGap, versionNote } from '../src/core/versions';
import { THEMES_FROM, WEEKLY_THEMES, weeklyTheme } from '../src/core/weeklyThemes';
import { botGameSteps } from '../src/sim/balanceBot';

const FULL: RunSetup = { ...madeNow(), seed: 'TW-4K9M2X', heroClass: 'mage', difficulty: 'hard', maxDepth: 15, challenges: ['small_pack', 'cold_lamps'], origin: 'debtor', ascension: 2, heroic: true, bossRush: false, mystery: true };
const read = (raw: string) => {
  const r = readRunCode(raw);
  if (!r.ok) throw new Error(r.why);
  return r;
};

/** Raise the number in versions.ts, then put the new print here. (Only the balance bot changed? Then the second print moves alone.) */
const PRINTS = { gen: { [GENERATION]: '17abbc8c' }, rules: { [RULESET]: '3cb65ec9' } };

describe('versions', () => {
  it('the floors a seed builds have not moved without GENERATION', () => {
    let print = 0;
    for (const seed of [11, 4242, 90210]) for (const depth of [1, 4, 5, 8, 10, 13, 15, 18, 20, 23, 25]) {
      let n = 0;
      const f = generateFloor(depth, seed, 'normal', () => `v${n++}`);
      print = hashSeed(`${print}|${f.tiles.map((t) => t.type).join('')}|${f.enemies.map((e) => `${e.kind}${e.x},${e.y}`)}|${f.groundItems.map((g) => `${g.item.templateId}${g.x},${g.y}${g.item.rarity}`)}`);
    }
    expect((print >>> 0).toString(16), 'the same seed builds other floors: raise GENERATION in versions.ts, then this print').toBe(PRINTS.gen[GENERATION]);
  }, 30_000); // 2 s alone, over 5 s beside other suites: the work is fixed, the clock is not the test

  it('the rules have not moved without RULESET', () => {
    // words are left out: 2.0.0 gave 14 things new names, played the same to the byte, and moved a print that had them
    const WORDS = new Set(['name', 'description']);
    let print = hashSeed(JSON.stringify([ENEMY_TEMPLATES, ITEM_TEMPLATES, CHALLENGE_DEFS.map((c) => [c.id, c.scoreBonus])], (k, v) => (WORDS.has(k) ? undefined : typeof v === 'function' ? String(v.length) : v)));
    const steps = botGameSteps('VERSIONS', 'warrior', 'normal', { maxDepth: 25, maxTurns: 600, floorTurns: 200 });
    let r = steps.next();
    while (!r.done) r = steps.next();
    print = hashSeed(`${print}|${JSON.stringify(r.value)}`);
    expect((print >>> 0).toString(16), 'the same floors play otherwise: raise RULESET in versions.ts, then this print').toBe(PRINTS.rules[RULESET]);
  }, 30_000);

  it('say plainly when a seed may not mean what it did', () => {
    expect(versionGap(madeNow())).toBeNull();
    expect(versionGap({ gen: GENERATION + 1, rules: RULESET })).toBe('floors');
    expect(versionGap({ gen: GENERATION, rules: RULESET + 1 })).toBe('rules');
    expect(versionGap({})).toBe('unknown');
    for (const m of [{ gen: GENERATION + 1 }, { gen: GENERATION, rules: RULESET + 1 }, {}]) expect(versionNote(m)).toBeTruthy();
  });
});

describe('run codes', () => {
  it('carry the whole setup there and back, always as the same line', () => {
    const line = writeRunCode(FULL);
    expect(line).toMatch(/^TW2\|g=\d+\|r=\d+\|seed=TW-4K9M2X\|/);
    expect(read(line).setup).toEqual(FULL);
    expect(read(line).notes).toEqual([]);
    expect(writeRunCode({ ...FULL, challenges: ['cold_lamps', 'small_pack'] })).toBe(line);
    // a chat that wraps the line does no harm
    expect(read(`  ${line.slice(0, 30)}\n${line.slice(30)} `).setup).toEqual(FULL);
  });

  it('refuse a line cut short, changed, or from a later format, and say why', () => {
    const line = writeRunCode(FULL);
    for (const bad of [line.slice(0, -6), line.replace('hard', 'easy'), line.replace('TW2', 'TW9'), 'hello', '', 'TW2|k=0000', `TW2|${'x'.repeat(900)}`, 'TW1|seed=DAILY-2026-12-25']) {
      const r = readRunCode(bad);
      expect(r.ok, bad.slice(0, 40)).toBe(false);
      if (!r.ok) expect(r.why.length).toBeGreaterThan(10);
    }
  });

  it('a card from before versions still opens, and does not claim to be the same dungeon', () => {
    const r = read('TW1|seed=RACE-2026|class=mage|diff=hard|depth=25|mut=thin_mind,no_such_omen');
    expect(r.setup).toMatchObject({ seed: 'RACE-2026', heroClass: 'mage', difficulty: 'hard', maxDepth: 25, challenges: ['thin_mind'] });
    expect(r.notes).toHaveLength(2);
    expect(r.notes[0]).toMatch(/before versions/);
  });

  it('a code from another version is opened with a warning', () => {
    expect(read(writeRunCode({ ...FULL, gen: GENERATION + 1 })).notes[0]).toMatch(/different dungeon/);
  });

  it('two players with one code get one dungeon and one hero', () => {
    const s = read(writeRunCode({ ...FULL, origin: 'quartermaster' })).setup;
    const cfg = (): GameConfig => ({ seed: s.seed, heroClass: s.heroClass!, difficulty: s.difficulty, maxDepth: s.maxDepth, challenges: s.challenges, origin: s.origin, ascensionLevel: s.ascension, heroic: s.heroic, mysteryConsumables: s.mystery, gen: s.gen, rules: s.rules });
    const a = new GameEngine(cfg());
    const b = new GameEngine(cfg());
    expect(JSON.stringify(a.exportState())).toBe(JSON.stringify(b.exportState()));
    expect(setupOf(a.state.config)).toEqual(s);
  });

  it('a record keeps enough to play the same run again; an old one gives what it has', () => {
    const e = new GameEngine({ ...madeNow(), seed: 'REC-1', heroClass: 'rogue', difficulty: 'hard', maxDepth: 10, challenges: ['forgotten'], origin: 'surveyor' });
    e.state.status = 'dead';
    const rec = migrateRecord(JSON.parse(JSON.stringify(buildRunRecord(e.state, { id: 'r', date: '' }))))!;
    expect(setupOfRecord(rec)).toEqual(setupOf(e.state.config));
    const old = setupOfRecord(migrateRecord({ id: 'x', seed: 'OLD' })!);
    expect(old).toMatchObject({ seed: 'OLD', maxDepth: 25, challenges: [] });
    expect(versionGap(old)).toBe('unknown');
  });

  it('what is the same for everyone already has no code', () => {
    const base = { heroClass: 'warrior', difficulty: 'normal', maxDepth: 25 } as const;
    expect(canShare({ ...base, seed: 'A' })).toBe(true);
    expect(canShare({ ...base, seed: 'DAILY-2026-12-25' })).toBe(false);
    expect(canShare({ ...base, seed: 'A', practice: 1 })).toBe(false);
  });
});

describe('weekly themes', () => {
  it('leave weeks already played alone, and never come twice running', () => {
    expect(weeklyTheme('2026-W52').omens).toEqual([]);
    const weeks = [2027, 2028].flatMap((y) => Array.from({ length: 52 }, (_, i) => `${y}-W${String(i + 1).padStart(2, '0')}`));
    const ids = weeks.map((w) => weeklyTheme(w).id);
    for (let i = 1; i < ids.length; i++) expect(ids[i], weeks[i]).not.toBe(ids[i - 1]);
    expect(new Set(ids.slice(0, WEEKLY_THEMES.length)).size).toBe(WEEKLY_THEMES.length);
  });

  it('a board takes its own omens and no others', () => {
    const w = Array.from({ length: 9 }, (_, i) => `2027-W0${i + 1}`).find((p) => p >= THEMES_FROM && weeklyTheme(p).omens.length)!;
    const cfg = canonicalRankedConfig(`WEEKLY-${w}`, 'mage');
    expect(cfg.challenges).toEqual([...weeklyTheme(w).omens]);
    expect(rankedConfigProblem(cfg)).toBeNull();
    expect(rankedConfigProblem({ ...cfg, challenges: [] })).toBeTruthy();
    expect(rankedConfigProblem({ ...cfg, ...madeNow() })).toBeNull();
    expect(rankedConfigProblem({ ...cfg, gen: GENERATION + 1, rules: RULESET })).toMatch(/another version/);
    expect(rankedConfigProblem({ ...canonicalRankedConfig('DAILY-2027-01-05', 'mage'), challenges: ['cold_lamps'] })).toBeTruthy();
    // nothing in a theme clashes, or it would be dropped as the run begins
    for (const t of WEEKLY_THEMES) expect(new GameEngine({ ...cfg, challenges: [...t.omens] }).state.config.challenges).toEqual([...t.omens]);
  });

  it('a themed week is filed as a weekly, and sets no records its omens would have paid for', () => {
    expect(runKind({ entry: 'weekly', challenges: ['cold_lamps'] })).toBe('weekly');
    const r = migrateRecord({ id: 'w', seed: 'WEEKLY-2027-W02', entry: 'weekly', depth: 9, score: 9000, turns: 900 })!;
    expect(personalRecords([r]).length).toBeGreaterThan(0);
    expect(personalRecords([{ ...r, challenges: ['cold_lamps'] }])).toEqual([]);
  });
});

describe('the new omens', () => {
  const floorsWith = (id: 'cold_lamps' | 'bound_gear' | undefined, seed: string) => {
    const e = new GameEngine({ seed, heroClass: 'warrior', difficulty: 'normal', maxDepth: 25, challenges: id ? [id] : [] });
    return [1, 2, 3, 4, 5].map((d) => { e.debugJumpFloor(d); return structuredClone(e.getFloor()); });
  };

  it('Cold Lamps: nothing burns but a guardian’s own, and every sconce can still be lit', () => {
    const floors = ['CL1', 'CL2'].flatMap((s) => floorsWith('cold_lamps', s));
    expect(floors.some((f) => f.sconces?.length && !f.enemies.some((e) => e.isBoss))).toBe(true);
    for (const f of floors) for (const s of f.sconces ?? []) expect(s.lit).toBe(f.enemies.some((e) => e.isBoss));
  });

  it('Every Blade a Bargain: plain gear on the floor is cursed with a pact; better gear is left alone', () => {
    let bound = 0;
    for (const s of ['BG1', 'BG2', 'BG3']) for (const f of floorsWith('bound_gear', s)) for (const item of [...f.groundItems.map((g) => g.item), ...f.chests.flatMap((c) => c.items)]) {
      if (item.category !== 'weapon' && item.category !== 'armor') continue;
      if (rarityRank(itemRarity(item)) <= 1) { bound++; expect(item.cursed).toBe(true); expect(pactOf(item)).toBeTruthy(); }
      else expect(item.cursed).toBe(false);
    }
    expect(bound).toBeGreaterThan(5);
  });

  it('Word Went Down: every guardian has its grudge, whatever the run did, and still only one', () => {
    const nothing = { deeds: {}, lean: null as never, floors: [], purse: 0 };
    for (const boss of new Set(TIES.map((t) => t.boss))) {
      expect(chooseTies(boss, nothing)).toEqual([]);
      const ids = chooseTies(boss, nothing, true);
      expect(ids).toHaveLength(1);
      expect(TIES.find((t) => t.id === ids[0])!.side).toBe('cost');
    }
  });
});

describe('after a run', () => {
  it('practice is offered against the guardian that stood there, and only then', () => {
    const e = new GameEngine({ seed: 'PRAC', heroClass: 'warrior', difficulty: 'normal', maxDepth: 25 });
    e.debugJumpFloor(10);
    e.state.status = 'dead';
    const boss = e.getFloor().enemies.find((x) => x.isBoss)!;
    boss.alerted = false;
    expect(practiceAfter(e.state)).toBeNull();
    boss.alerted = true;
    expect(practiceAfter(e.state)?.depth).toBe(10);
    e.state.config = { ...e.state.config, practice: 1 };
    expect(practiceAfter(e.state)).toBeNull();
  });

  it('a new seed shares less with the last three runs than a blind draw does', () => {
    let n = 0;
    const make = () => `S-${n++}`;
    const recent = ['R-1', 'R-2', 'R-3'];
    const seen = new Set(recent.flatMap((s) => seedTraits(s, 25)));
    const shared = (s: string) => seedTraits(s, 25).filter((t) => seen.has(t)).length;
    let blind = 0, chosen = 0;
    for (let i = 0; i < 60; i++) { blind += shared(make()); chosen += shared(freshSeed(make, recent, 25)); }
    expect(chosen).toBeLessThan(blind * 0.8);
    expect(freshSeed(() => 'ONLY', recent, 25)).toBe('ONLY');
  });
});
