import { describe, expect, it } from 'vitest';
import { GameEngine } from '../src/core/engine';
import { CoopEngine } from '../src/core/coopEngine';
import type { CoopRoomSettings } from '../src/core/coopTypes';
import { createEnemyFromTemplate, createItemFromTemplate, HERO_CLASS_DEFS, UNIVERSAL_TALENTS } from '../src/core/content';
import { spendTalent, talentDraft } from '../src/core/actions/heroActions';
import { resolveEnemyAttack, resolveHeroAttack } from '../src/core/combat';
import { burnTorch, noticeRange, STANCE_NOTICE, TORCH_MAX, torchFuel, torchViewRadius } from '../src/core/light';
import { SeededRNG } from '../src/core/rng';
import { applyStatus } from '../src/core/status';
import {
  botTalentScore,
  canTake,
  CLASS_PATHS,
  KEYSTONES,
  maxRankOf,
  openTalents,
  pendingKeystoneLevel,
} from '../src/core/talentPaths';
import { TileType, type DungeonFloor, type HeroClass } from '../src/core/types';

/** Gameplay depth phase 3: talent paths and keystones. */

const CLASSES: HeroClass[] = ['warrior', 'mage', 'rogue', 'huntress', 'duelist', 'cleric'];

function clearRoom(floor: DungeonFloor, cx: number, cy: number) {
  floor.enemies = [];
  floor.groundItems = [];
  floor.barrels = [];
  floor.chests = [];
  floor.sconces = [];
  floor.questNpc = undefined;
  for (let y = cy - 6; y <= cy + 6; y++) {
    for (let x = cx - 6; x <= cx + 6; x++) {
      const t = floor.tiles[y * floor.width + x];
      if (!t) continue;
      t.type = TileType.Floor;
      t.toxicGas = 0;
      t.fire = 0;
      t.trap = undefined;
    }
  }
}

function solo(heroClass: HeroClass = 'warrior', seed = 'PATHS') {
  const eng = new GameEngine({ seed, difficulty: 'normal', heroClass, maxDepth: 25 });
  eng.skipStartBoon();
  const floor = eng.getFloor();
  const cx = Math.floor(floor.width / 2);
  const cy = Math.floor(floor.height / 2);
  clearRoom(floor, cx, cy);
  eng.state.hero.x = cx;
  eng.state.hero.y = cy;
  return { eng, floor, hero: eng.state.hero, cx, cy };
}

describe('path data', () => {
  it('every class has three paths whose first tier is one of its own class talents, and node ids are unique', () => {
    const seen = new Set<string>();
    for (const cls of CLASSES) {
      const paths = CLASS_PATHS[cls];
      expect(paths).toHaveLength(3);
      const own = HERO_CLASS_DEFS[cls].talents.map((t) => t.id);
      expect(paths.map((p) => p.tiers[0]).sort()).toEqual([...own].sort());
      for (const p of paths) {
        for (const n of [p.tiers[1], p.tiers[2]]) {
          expect(seen.has(n.id)).toBe(false);
          seen.add(n.id);
          expect(maxRankOf(n.id)).toBe(1);
          expect(n.desc.length).toBeGreaterThan(10);
        }
      }
    }
    expect(maxRankOf('warrior_iron_will')).toBe(3);
    expect(maxRankOf('keen_eye')).toBe(3);
  });
});

describe('gating', () => {
  it('tier II needs a rank of tier I and tier III needs tier II; other classes’ nodes stay closed', () => {
    const { hero } = solo('warrior');
    hero.talentPoints = 10;
    expect(canTake(hero, 'war_shield_bash')).toBe(false);
    expect(spendTalent(hero, 'war_shield_bash')).toBe(false);
    expect(spendTalent(hero, 'warrior_iron_will')).toBe(true);
    expect(canTake(hero, 'war_shield_bash')).toBe(true);
    expect(canTake(hero, 'war_unbroken')).toBe(false);
    expect(spendTalent(hero, 'war_shield_bash')).toBe(true);
    expect(spendTalent(hero, 'war_shield_bash')).toBe(false); // one rank only
    expect(spendTalent(hero, 'war_unbroken')).toBe(true);
    hero.talents['mage_iron_will'] = 1;
    expect(canTake(hero, 'mage_glimmer')).toBe(false);
  });

  it('keystones need their level and exclude each other', () => {
    const { hero } = solo('rogue');
    hero.talentPoints = 5;
    hero.level = 5;
    expect(pendingKeystoneLevel(hero)).toBeNull();
    expect(spendTalent(hero, 'ks_gloomborn')).toBe(false);
    hero.level = 6;
    expect(pendingKeystoneLevel(hero)).toBe(6);
    expect(spendTalent(hero, 'ks_gloomborn')).toBe(true);
    expect(canTake(hero, 'ks_flamekeeper')).toBe(false);
    expect(pendingKeystoneLevel(hero)).toBeNull();
    hero.level = 12;
    expect(pendingKeystoneLevel(hero)).toBe(12);
    expect(canTake(hero, 'ks_wildfire')).toBe(true);
  });
});

describe('the draft', () => {
  it('offers only open picks, at most one universal talent, and a keystone pair on its own', () => {
    const { hero } = solo('huntress');
    const uni = new Set(UNIVERSAL_TALENTS.map((t) => t.id));
    for (let s = 0; s < 20; s++) {
      const d = talentDraft(hero, new SeededRNG(`D${s}`));
      expect(d).toHaveLength(3);
      for (const c of d) expect(canTake(hero, c.talentId)).toBe(true);
      expect(d.filter((c) => uni.has(c.talentId)).length).toBeLessThanOrEqual(1);
      expect(new Set(d.map((c) => c.talentId)).size).toBe(3);
    }
    hero.talents['huntress_iron_will'] = 1;
    const seen = new Set<string>();
    for (let s = 0; s < 40; s++) for (const c of talentDraft(hero, new SeededRNG(`E${s}`))) seen.add(c.talentId);
    expect(seen.has('hunt_thick_hide')).toBe(true);
    expect(seen.has('hunt_regrowth')).toBe(false);
    hero.level = 6;
    const ks = talentDraft(hero, new SeededRNG('K'));
    expect(ks.map((c) => c.talentId).sort()).toEqual(KEYSTONES.filter((k) => k.level === 6).map((k) => k.id).sort());
  });

  it('the solo level-up flow takes a node from the draft', () => {
    const { eng, hero } = solo('warrior');
    hero.talents['warrior_arms_mastery'] = 1;
    hero.talentPoints = 1;
    expect(eng.chooseLevelUpTalent('war_wallbreaker')).toBe(true);
    expect(hero.talents['war_wallbreaker']).toBe(1);
    expect(hero.talentPoints).toBe(0);
  });
});

describe('effects (solo)', () => {
  it('Wallbreaker doubles the slam, Shield Bash shields on a stagger', () => {
    const a = solo('warrior', 'WB1');
    const b = solo('warrior', 'WB1');
    for (const s of [a, b]) {
      s.hero.talents['warrior_arms_mastery'] = 1;
      s.hero.talents['warrior_iron_will'] = 1;
    }
    b.hero.talents['war_wallbreaker'] = 1;
    b.hero.talents['war_shield_bash'] = 1;
    const run = (s: ReturnType<typeof solo>) => {
      // a wall right behind the foe
      s.floor.tiles[s.cy * s.floor.width + s.cx + 2].type = TileType.Wall;
      const e = createEnemyFromTemplate('gnoll', 'g', s.cx + 1, s.cy, 'normal');
      e.hp = e.maxHp = 200;
      s.floor.enemies.push(e);
      s.hero.shield = 0;
      expect(s.eng.kickAt(s.cx + 1, s.cy)).toBe(true);
      return { lost: 200 - e.hp, shield: s.hero.shield };
    };
    const ra = run(a);
    const rb = run(b);
    expect(rb.lost).toBe(ra.lost * 2);
    expect(rb.shield).toBeGreaterThanOrEqual(2);
  });

  it('Punish raises the opening bonus on a pinned foe', () => {
    const base = solo('warrior', 'PUN');
    const pun = solo('warrior', 'PUN');
    pun.hero.talents['war_punish'] = 1;
    const hit = (s: ReturnType<typeof solo>) => {
      s.hero.strength = 40; // big swings, so +30% and +60% round apart
      const e = createEnemyFromTemplate('gnoll', 'g', s.cx + 1, s.cy, 'normal');
      e.dr = 0;
      e.hp = e.maxHp = 500;
      e.defenseSkill = 0.01;
      e.alerted = true;
      e.aiState = 'hunting';
      applyStatus(e.statuses, 'rooted', 5, 1, 'test');
      s.floor.enemies.push(e);
      s.eng.moveOrAct(1, 0);
      return 500 - e.hp;
    };
    expect(hit(pun)).toBeGreaterThan(hit(base));
  });

  it('Lamp Sense, Slow Burn, Starlit, Keen Nose, Gloomwalker and Flamekeeper change the torch rules', () => {
    const h = { torchFuel: 300, torchStance: 'low' as const, hunger: 0, talents: { mage_lamp_sense: 1 } as Record<string, number> };
    burnTorch(h as never);
    expect(h.torchFuel).toBeCloseTo(299.75);
    const c = { torchFuel: 300, torchStance: 'bright' as const, hunger: 0, talents: { cler_slow_burn: 1 } as Record<string, number> };
    burnTorch(c as never);
    expect(c.torchFuel).toBeCloseTo(299.25);
    expect(torchViewRadius({ torchFuel: 50, torchStance: 'doused', hunger: 0, talents: { mage_starlit: 1 } }, 8)).toBe(3);
    expect(torchViewRadius({ torchFuel: 50, torchStance: 'low', hunger: 0, talents: { hunt_keen_nose: 1 } }, 8)).toBe(8);
    expect(noticeRange({ torchFuel: 50, torchStance: 'doused', hunger: 0, talents: { rogue_gloomwalk: 1 } }, false, false)).toBe(1);
    expect(noticeRange({ torchFuel: 50, torchStance: 'doused', hunger: 0, talents: { rogue_gloomwalk: 1 } }, true, false)).toBe(STANCE_NOTICE.bright);
    expect(noticeRange({ torchFuel: 50, torchStance: 'bright', hunger: 0, talents: { ks_flamekeeper: 1 } }, false, true)).toBe(STANCE_NOTICE.low);
  });

  it('Riposte turns a graze into shielding; Unbroken makes grazes miss while the sigil is full', () => {
    const { hero } = solo('duelist');
    const e = createEnemyFromTemplate('gnoll', 'g', hero.x + 1, hero.y, 'normal');
    hero.talents['duel_riposte'] = 1;
    let grazes = 0;
    let shieldGain = 0;
    for (let s = 0; s < 400; s++) {
      hero.hp = hero.maxHp;
      const before = hero.shield;
      const out = resolveEnemyAttack(e, hero, new SeededRNG(`R${s}`));
      expect(out.graze).toBeFalsy();
      if (out.note === 'riposte') {
        grazes++;
        shieldGain += hero.shield - before;
      }
      hero.shield = 0;
    }
    expect(grazes).toBeGreaterThan(0);
    expect(shieldGain).toBe(grazes * 2);

    const w = solo('warrior').hero;
    w.talents['war_unbroken'] = 1;
    w.maxShield = 5;
    for (let s = 0; s < 400; s++) {
      w.shield = 5;
      expect(resolveEnemyAttack(e, w, new SeededRNG(`U${s}`)).graze).toBeFalsy();
    }
  });

  it('Pyre and Wildfire hit burning foes harder; Opening Cut bleeds on surprise', () => {
    const { hero } = solo('mage');
    const e = createEnemyFromTemplate('gnoll', 'g', hero.x + 1, hero.y, 'normal');
    e.defenseSkill = 0.01;
    e.dr = 0;
    applyStatus(e.statuses, 'burning', 9, 1, 'test');
    const avg = (n: number) => {
      let sum = 0;
      for (let s = 0; s < n; s++) sum += resolveHeroAttack(hero, { ...e, statuses: [...e.statuses] }, new SeededRNG(`P${s}`), { surprise: true }).damage;
      return sum / n;
    };
    const plain = avg(60);
    hero.talents['mage_pyre'] = 1;
    const pyre = avg(60);
    expect(pyre).toBeGreaterThan(plain + 2);
    const r = solo('rogue').hero;
    r.talents['rogue_opening_cut'] = 1;
    const tgt = createEnemyFromTemplate('gnoll', 'g2', r.x + 1, r.y, 'normal');
    resolveHeroAttack(r, tgt, new SeededRNG('OC'), { surprise: true });
    expect(tgt.statuses.some((st) => st.kind === 'bleeding')).toBe(true);
  });

  it('Ember Heart holds you at 1 HP once every three floors for 150 oil', () => {
    const { eng, hero } = solo('warrior', 'EMB');
    hero.talents['ks_emberheart'] = 1;
    hero.hp = 5;
    hero.torchFuel = 300;
    (eng as unknown as { damageHero: (n: number, s: string) => void }).damageHero(50, 'test');
    expect(hero.hp).toBe(1);
    expect(hero.torchFuel).toBe(150);
    expect(eng.state.status).toBe('playing');
    (eng as unknown as { damageHero: (n: number, s: string) => void }).damageHero(50, 'test');
    expect(eng.state.status).toBe('dead');
  });

  it('Blessed Oil goes further, Tallow Render feeds the torch from food, Scavenger doubles sconce oil', () => {
    const { eng, hero, floor, cx, cy } = solo('cleric', 'OIL');
    hero.talents['cler_blessed_oil'] = 1;
    hero.torchFuel = 0;
    const flask = createItemFromTemplate('oil_flask', 'f1');
    hero.inventory.push(flask);
    eng.useItem('f1');
    expect(torchFuel(hero)).toBeGreaterThanOrEqual(TORCH_MAX - 1); // 300 * 1.5, less the turn spent pouring

    const r = solo('rogue', 'SCV');
    r.hero.talents['rogue_scavenger'] = 1;
    r.hero.torchFuel = 100;
    r.floor.tiles[r.cy * r.floor.width + r.cx + 1].type = TileType.Wall;
    r.floor.sconces = [{ id: 'sc1', x: r.cx + 1, y: r.cy, fx: r.cx, fy: r.cy, lit: false, roomId: 0 }];
    r.eng.moveOrAct(1, 0);
    expect(torchFuel(r.hero)).toBeGreaterThanOrEqual(100 + 240 - 1);

    const hu = solo('huntress', 'TAL');
    hu.hero.talents['hunt_tallow'] = 1;
    hu.hero.torchFuel = 100;
    const food = createItemFromTemplate('ration', 'r1');
    hu.hero.inventory.push(food);
    hu.eng.useItem('r1');
    expect(torchFuel(hu.hero)).toBeGreaterThanOrEqual(160 - 2);
    void floor;
    void cx;
    void cy;
  });
});

describe('bots', () => {
  it('both bots follow their class path and take keystones they like', () => {
    for (const cls of CLASSES) {
      const { hero } = solo(cls);
      hero.level = 13;
      hero.talentPoints = 30;
      for (let i = 0; i < 30; i++) {
        const open = openTalents(hero, UNIVERSAL_TALENTS.map((t) => t.id)).sort((a, b) => botTalentScore(hero, a) - botTalentScore(hero, b));
        if (!open.length) break;
        expect(spendTalent(hero, open[0])).toBe(true);
      }
      expect(hero.talents['ks_flamekeeper'] ?? 0).toBe(1);
      expect(hero.talents['ks_emberheart'] ?? 0).toBe(1);
      const path = CLASS_PATHS[cls].find((p) => (hero.talents[p.tiers[2].id] ?? 0) > 0);
      expect(path).toBeTruthy();
    }
  });
});

describe('co-op parity', () => {
  const settings = (mode?: CoopRoomSettings['mode']): CoopRoomSettings => ({
    seed: 'PATHS', difficulty: 'normal', maxPlayers: 4, maxDepth: 25, hardcore: false, lootMode: 'free_for_all', turnTimerSec: 0, isPublic: false, roomName: 'Paths', mode,
  });

  it('spend_talent keeps the tier gates, and a co-op kick uses Wallbreaker', () => {
    const eng = new CoopEngine('PTC', settings(), [{ playerId: 'p1', name: 'Ann', heroClass: 'warrior' }]);
    const h = eng.state.heroes.p1;
    h.talentPoints = 3;
    expect(eng.handlePlayerCommand('p1', { type: 'spend_talent', talentId: 'war_wallbreaker' }).ok).toBe(false);
    expect(eng.handlePlayerCommand('p1', { type: 'spend_talent', talentId: 'warrior_arms_mastery' }).ok).toBe(true);
    expect(eng.handlePlayerCommand('p1', { type: 'spend_talent', talentId: 'war_wallbreaker' }).ok).toBe(true);

    const floor = eng.getFloor();
    clearRoom(floor, h.x, h.y);
    floor.tiles[h.y * floor.width + h.x + 2].type = TileType.Wall;
    const e = createEnemyFromTemplate('gnoll', 'g', h.x + 1, h.y, 'normal');
    e.hp = e.maxHp = 200;
    floor.enemies.push(e);
    expect(eng.handlePlayerCommand('p1', { type: 'kick', tx: h.x + 1, ty: h.y }).ok).toBe(true);
    expect(200 - e.hp).toBe((2 + Math.floor(floor.depth / 3)) * 2);
  });
});
