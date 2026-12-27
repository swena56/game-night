import { describe, expect, it } from 'vitest';
import { GameEngine, migrateSaveState } from '../src/core/engine';
import { classTalentId, createEnemyFromTemplate, createItemFromTemplate, ENEMY_TEMPLATES, HERO_CLASS_DEFS, ITEM_TEMPLATES, talentRank, UNIVERSAL_TALENTS } from '../src/core/content';
import { generateFloor } from '../src/core/dungeon';
import { ACHIEVEMENT_DEFS, achievementsFor } from '../src/core/meta';
import { acceptQuest, claimQuest, questOnHeroHit, questOnKill, questOnStep } from '../src/core/quests';
import { TileType, type EnemyKind, type HeroClass, type NpcQuest } from '../src/core/types';

let idSeq = 0;
const gen = (depth: number, seed: number) => generateFloor(depth, seed, 'normal', () => `g${idSeq++}`, 25);

function openRoom(seed: string, heroClass: HeroClass = 'warrior') {
  const eng = new GameEngine({ seed, difficulty: 'normal', heroClass, maxDepth: 25 });
  const floor = eng.getFloor();
  floor.enemies = [];
  floor.groundItems = [];
  floor.chests = [];
  floor.barrels = [];
  const cx = Math.floor(floor.width / 2);
  const cy = Math.floor(floor.height / 2);
  for (let y = cy - 5; y <= cy + 5; y++) {
    for (let x = cx - 5; x <= cx + 5; x++) {
      const t = floor.tiles[y * floor.width + x];
      t.type = TileType.Floor;
      t.toxicGas = 0;
      t.fire = 0;
      t.trap = undefined;
    }
  }
  eng.state.hero.x = cx;
  eng.state.hero.y = cy;
  eng.state.hero.maxHp = eng.state.hero.hp = 5000;
  eng.recomputeFOV();
  return { eng, floor, cx, cy };
}

function spawn(eng: GameEngine, kind: EnemyKind, x: number, y: number) {
  const e = createEnemyFromTemplate(kind, `t_${kind}_${x}_${y}`, x, y);
  e.aiState = 'hunting';
  e.alerted = true;
  e.targetX = eng.state.hero.x;
  e.targetY = eng.state.hero.y;
  eng.getFloor().enemies.push(e);
  (eng as unknown as { scheduler: { add(id: string, t: number): void } }).scheduler.add(e.id, eng.state.time + 0.5);
  return e;
}

describe('Phase 4: Halls of Ash natives', () => {
  it('Halls floors spawn the new natives (and stray burning fists deeper in)', () => {
    const seen = new Set<string>();
    for (let s = 0; s < 6; s++) {
      for (const depth of [21, 22, 23, 24]) {
        const f = gen(depth, 1000 + s * 7 + depth);
        for (const e of f.enemies) seen.add(e.kind);
        for (const e of f.enemies.filter((x) => x.kind === 'burning_fist')) expect(e.name).toContain('Stray');
      }
    }
    for (const k of ['cinder_herald', 'shade_duelist', 'brimstone_warden', 'burning_fist']) expect(seen.has(k), k).toBe(true);
  });

  it('Cinder Herald: marks your square, and the sigil only hurts if you stay in it', () => {
    const { eng, cx, cy } = openRoom('HERALD-1');
    const herald = spawn(eng, 'cinder_herald', cx + 4, cy);
    let guard = 0;
    while (herald.markX === undefined && guard++ < 6) eng.waitTurn();
    expect(herald.markX).toBe(cx);
    // step two tiles away, out of the 3x3
    eng.state.hero.x = cx - 2;
    const hp0 = eng.state.hero.hp;
    guard = 0;
    while (herald.markX !== undefined && guard++ < 6) eng.waitTurn();
    expect(herald.markX).toBeUndefined();
    expect(eng.state.log.some((l) => l.text.includes('stepped clear'))).toBe(true);
    expect(hp0 - eng.state.hero.hp).toBeLessThan(40);
  });

  it('Shade Duelist: strikes, then slips back out of reach', () => {
    const { eng, cx, cy } = openRoom('DUELIST-1');
    const d = spawn(eng, 'shade_duelist', cx + 1, cy);
    d.maxHp = d.hp = 100000;
    let retreated = false;
    for (let i = 0; i < 8 && !retreated; i++) {
      eng.waitTurn();
      if (Math.max(Math.abs(d.x - cx), Math.abs(d.y - cy)) > 1) retreated = true;
    }
    expect(retreated).toBe(true);
  });

  it('Brimstone Warden: halves your blows on foes within 2 tiles of it', () => {
    const { eng, cx, cy } = openRoom('WARDEN-1');
    const rat = spawn(eng, 'rat', cx + 1, cy);
    rat.maxHp = rat.hp = 1000;
    const block = (eng as unknown as { shieldBlock(e: unknown, n: number): number }).shieldBlock.bind(eng);
    expect(block(rat, 20)).toBe(20);
    spawn(eng, 'brimstone_warden', cx + 3, cy);
    expect(block(rat, 20)).toBe(10);
  });
});

describe('Phase 4: quest kinds', () => {
  it('quests on floors 4, 9, 14 and 22 use the new kinds, and every region has one', () => {
    const kinds: Record<number, string | undefined> = {};
    for (const d of [2, 4, 7, 9, 12, 14, 17, 22]) kinds[d] = gen(d, 4242).questNpc?.kind;
    expect(kinds[4]).toBe('fetch');
    expect(kinds[9]).toBe('rescue');
    expect(kinds[14]).toBe('fetch');
    expect(kinds[22]).toBe('flawless');
    expect(kinds[2]).toBe('slay');
  });

  it('fetch: the keepsake is on the floor; carrying it completes the quest and claiming hands it over', () => {
    const f = gen(4, 777);
    const npc = f.questNpc!;
    const gi = f.groundItems.find((g) => g.item.questId === npc.id)!;
    expect(gi).toBeDefined();
    const bag = [gi.item];
    acceptQuest(npc, f, []);
    expect(npc.completed).toBe(false);
    expect(questOnStep(f, 0, 0, bag)).toMatch(/found/i);
    expect(npc.completed).toBe(true);
    const got = claimQuest(npc, 'weapon', bag);
    expect(got).toHaveLength(1);
    expect(bag).toHaveLength(0);
  });

  it('rescue: the prisoner is guarded; freeing needs the guards gone', () => {
    const f = gen(9, 888);
    const npc = f.questNpc!;
    expect(npc.prisonerX).toBeDefined();
    const px = npc.prisonerX!;
    const py = npc.prisonerY!;
    const guards = f.enemies.filter((e) => Math.max(Math.abs(e.x - px), Math.abs(e.y - py)) <= 3);
    expect(guards.length).toBeGreaterThan(0);
    acceptQuest(npc, f, []);
    expect(questOnStep(f, px + 1, py, [])).toBeNull();
    for (const g of guards) g.hp = 0;
    expect(questOnStep(f, px + 1, py, [])).toMatch(/shackles/);
    expect(npc.completed).toBe(true);
  });

  it('flawless: untouched pays both prizes, a hit from the rival costs one', () => {
    const make = () => {
      const f = gen(22, 999);
      return { f, npc: f.questNpc as NpcQuest, rival: f.enemies.find((e) => e.id === f.questNpc!.targetId)! };
    };
    const a = make();
    acceptQuest(a.npc, a.f, []);
    a.rival.hp = 0;
    expect(questOnKill(a.f, a.rival)).toMatch(/Flawless/);
    expect(claimQuest(a.npc, 'weapon', [])).toHaveLength(2);

    const b = make();
    acceptQuest(b.npc, b.f, []);
    expect(questOnHeroHit(b.f, b.rival.name)).toMatch(/lost/);
    b.rival.hp = 0;
    questOnKill(b.f, b.rival);
    expect(claimQuest(b.npc, 'weapon', [])).toHaveLength(1);
  });
});

describe('Phase 4: items, talents, ids', () => {
  it('new artifacts, seeds and universal talents exist', () => {
    for (const t of ['artifact_bell', 'artifact_lantern', 'artifact_censer', 'seed_dreamleaf', 'seed_swiftthistle']) expect(ITEM_TEMPLATES[t], t).toBeDefined();
    const ids = UNIVERSAL_TALENTS.map((t) => t.id);
    expect(ids).toContain('forager');
    expect(ids).toContain('second_wind');
  });

  it('Warding Bell shields you and dazes foes within 2 tiles', () => {
    const { eng, cx, cy } = openRoom('BELL-1');
    const rat = spawn(eng, 'rat', cx + 2, cy);
    const bell = createItemFromTemplate('artifact_bell', 'bell1', { identified: true });
    bell.charges = 3;
    eng.state.hero.equipment.trinket = bell;
    expect(eng.useItem('bell1')).toBe(true);
    expect(eng.state.hero.shield).toBeGreaterThan(0);
    expect(rat.statuses.some((s) => s.kind === 'paralysis')).toBe(true);
  });

  it('class talents have their own ids per class, and old saves map onto them', () => {
    const all = Object.values(HERO_CLASS_DEFS).flatMap((c) => c.talents.map((t) => t.id));
    expect(new Set(all).size).toBe(all.length);
    const eng = new GameEngine({ seed: 'TALENT-1', difficulty: 'normal', heroClass: 'mage', maxDepth: 25 });
    const raw = JSON.parse(JSON.stringify(eng.state));
    raw.hero.talents = { iron_will: 2, keen_eye: 1 };
    const migrated = migrateSaveState(raw);
    expect(migrated.hero.talents[classTalentId('mage', 'iron_will')]).toBe(2);
    expect(migrated.hero.talents.iron_will).toBeUndefined();
    expect(talentRank(migrated.hero, 'iron_will')).toBe(2);
  });

  it('legacy enemy ids are gone from the content and old saves are renamed', () => {
    for (const old of ['goo', 'tengu', 'dm300', 'dwarf_king', 'yog_dzewa', 'dm100']) expect(ENEMY_TEMPLATES[old as EnemyKind]).toBeUndefined();
    const eng = new GameEngine({ seed: 'LEGACY-1', difficulty: 'normal', heroClass: 'warrior', maxDepth: 25 });
    const raw = JSON.parse(JSON.stringify(eng.state));
    raw.floors[1].enemies.push({ ...raw.floors[1].enemies[0], id: 'old', kind: 'goo' });
    raw.discoveredEnemies = ['goo', 'rat'];
    raw.runAchievements = ['goo_slayer'];
    const m = migrateSaveState(raw);
    expect(m.floors[1].enemies.find((e) => e.id === 'old')!.kind).toBe('mire_sovereign');
    expect(m.discoveredEnemies).toContain('mire_sovereign');
    expect(m.runAchievements).toEqual(['mire_slayer']);
  });
});

describe('Phase 4: achievements', () => {
  it('about thirty badges with unique ids', () => {
    expect(ACHIEVEMENT_DEFS.length).toBeGreaterThanOrEqual(30);
    expect(new Set(ACHIEVEMENT_DEFS.map((a) => a.id)).size).toBe(ACHIEVEMENT_DEFS.length);
  });

  it('every awarded id has a definition, and Boss Rush never grants floor-boss badges', () => {
    const eng = new GameEngine({ seed: 'ACH-1', difficulty: 'normal', heroClass: 'rogue', maxDepth: 25, bossRush: true });
    const st = eng.state;
    for (const d of [5, 10, 15, 20]) if (st.floors[d]) st.floors[d].bossDefeated = true;
    st.status = 'victory';
    const got = achievementsFor(st);
    expect(got).toContain('rush_champion');
    for (const id of ['mire_slayer', 'gaol_slayer', 'win_rogue', 'teetotal_win']) expect(got).not.toContain(id);
    const ids = new Set(ACHIEVEMENT_DEFS.map((a) => a.id));
    st.config.bossRush = false;
    for (const id of achievementsFor(st)) expect(ids.has(id), id).toBe(true);
  });

  it('the engine announces each badge once, from its event stream', () => {
    const eng = new GameEngine({ seed: 'ACH-2', difficulty: 'normal', heroClass: 'warrior', maxDepth: 25 });
    const heard: string[] = [];
    eng.events.subscribe((ev) => {
      if (ev.type === 'achievement') heard.push(ev.id);
    });
    eng.state.hero.kills = 1;
    eng.waitTurn();
    eng.waitTurn();
    expect(heard.filter((id) => id === 'first_blood')).toHaveLength(1);
  });
});
