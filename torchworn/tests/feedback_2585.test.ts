import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it, vi } from 'vitest';
import * as ai from '../src/core/ai';
import { GameEngine } from '../src/core/engine';
import { hasLineOfSight } from '../src/core/fov';
import * as combat from '../src/core/combat';
import { TileType, type EnemyKind, type HeroClass } from '../src/core/types';
import { createEnemyFromTemplate, createItemFromTemplate, ENEMY_TEMPLATES } from '../src/core/content';

/** An engine whose hero stands in the middle of an empty 11x11 room, with no enemies around. */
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
  eng.recomputeFOV();
  return { eng, floor, cx, cy, at: (x: number, y: number) => floor.tiles[y * floor.width + x] };
}

describe('Feedback #2585: search, doors, danger confirms', () => {
  it('active search takes several turns and its radius grows until it finds the secret door', () => {
    const { eng, cx, cy, at } = openRoom('SEARCH-2585');
    at(cx + 3, cy).type = TileType.DoorSecret;
    const turn0 = eng.state.turn;
    eng.searchArea();
    expect(at(cx + 3, cy).type).toBe(TileType.DoorClosed);
    // radius 1, 2, then 3 finds it: three turns, not one
    expect(eng.state.turn - turn0).toBe(3);
  });

  it('a search with nothing to find stops after 4 turns', () => {
    const { eng } = openRoom('SEARCH-EMPTY');
    const turn0 = eng.state.turn;
    eng.searchArea();
    expect(eng.state.turn - turn0).toBe(4);
  });

  it('walking past a hidden trap usually spots it without pressing Search', () => {
    let spotted = 0;
    for (let s = 0; s < 20; s++) {
      const { eng, cx, cy, at } = openRoom(`PASSIVE-${s}`);
      const trap = at(cx, cy + 1);
      trap.type = TileType.TrapHidden;
      trap.trap = { kind: 'poison_dart' } as never;
      // pace beside the trap: 8 steps, always within 1 tile of it
      for (let i = 0; i < 8; i++) eng.moveOrAct(i % 2 === 0 ? 1 : -1, 0);
      if ((trap.type as TileType) === TileType.TrapRevealed) spotted++;
    }
    expect(spotted).toBeGreaterThanOrEqual(10);
  });

  it('Close Door shuts an adjacent open door, which blocks line of sight', () => {
    const { eng, cx, cy, at } = openRoom('DOOR-2585');
    // a wall line with a door in it, right of the hero
    for (let y = cy - 5; y <= cy + 5; y++) at(cx + 1, y).type = TileType.Wall;
    at(cx + 1, cy).type = TileType.DoorOpen;
    const floor = eng.getFloor();
    expect(hasLineOfSight(floor, cx, cy, cx + 4, cy)).toBe(true);
    expect(eng.getClosableDoors()).toEqual([{ x: cx + 1, y: cy }]);
    expect(eng.closeDoor()).toBe(true);
    expect(at(cx + 1, cy).type).toBe(TileType.DoorClosed);
    expect(hasLineOfSight(floor, cx, cy, cx + 4, cy)).toBe(false);
    expect(eng.getClosableDoors()).toEqual([]);
  });

  it('stepping onto a revealed trap needs a second move to confirm, unless confirms are skipped', () => {
    const { eng, cx, cy, at } = openRoom('CONFIRM-2585');
    const trap = at(cx + 1, cy);
    trap.type = TileType.TrapRevealed;
    trap.trap = { kind: 'poison_dart' } as never;
    expect(eng.moveOrAct(1, 0)).toBe(false);
    expect(eng.state.hero.x).toBe(cx);
    expect(eng.moveOrAct(1, 0)).toBe(true);
    expect(eng.state.hero.x).toBe(cx + 1);

    const b = openRoom('CONFIRM-SKIP');
    b.eng.confirmDangers = false;
    const t2 = b.at(b.cx + 1, b.cy);
    t2.type = TileType.TrapRevealed;
    t2.trap = { kind: 'poison_dart' } as never;
    expect(b.eng.moveOrAct(1, 0)).toBe(true);
    expect(b.eng.state.hero.x).toBe(b.cx + 1);
  });

  it('originality: no class, kit, subclass, artifact, seed, food, challenge or quest-giver name from the other game, and no SPD', () => {
    const borrowed = [
      'Warrior', 'Huntress', 'Duelist', 'Cleric', 'Broken Seal', "Mage's Staff", 'Cloak of Shadows', 'Spirit Bow',
      'Holy Tome', 'Berserker', 'Gladiator', 'Battlemage', 'Warlock', 'Assassin', 'Freerunner', 'Sniper', 'Paladin',
      'Ethereal Chains', 'Timekeeper', 'Chalice of Blood', 'Horn of Plenty', 'Sungrass', 'Firebloom', 'Sorrowmoss',
      'Earthroot', 'Icecap', 'Mystery Meat', 'Chargrilled', 'Meat Pasty', 'Dew Vial', 'dewdrop', 'Badder Bosses',
      'Hostile Champions', 'On Diet', 'Into Darkness', 'Sad Ghost', 'Wandmaker', 'Troll Blacksmith', 'Ambitious Imp',
      'Yog-Dzewa', 'Yendor', 'DM-300', 'Tengu', 'Dwarf King', 'Wand of Corruption', 'Wand of Disintegration', 'SPD',
    ];
    const files: string[] = [];
    const walk = (d: string) => {
      for (const n of readdirSync(d)) {
        const p = join(d, n);
        if (statSync(p).isDirectory()) walk(p);
        else if (/\.(ts|tsx)$/.test(n)) files.push(p);
      }
    };
    walk(join(__dirname, '../src'));
    const hits: string[] = [];
    for (const f of files) {
      const text = readFileSync(f, 'utf8');
      for (const name of borrowed) {
        if (new RegExp(`\\b${name.replace(/[-']/g, (c) => `\\${c}`)}`).test(text)) hits.push(`${f.split('/src/')[1]}: ${name}`);
      }
    }
    expect(hits).toEqual([]);
  });

  it('an old save gets the new item and quest-giver names on load (ids unchanged)', () => {
    const eng = new GameEngine({ seed: 'SAVE-2585', difficulty: 'normal', heroClass: 'warrior', maxDepth: 25 });
    const saved = JSON.parse(JSON.stringify(eng.state));
    const food = saved.hero.inventory.find((i: { templateId: string }) => i.templateId === 'ration') ?? saved.hero.inventory[0];
    food.name = 'Mystery Meat';
    const reloaded = new GameEngine(saved.config, saved);
    const again = reloaded.state.hero.inventory.find((i) => i.id === food.id)!;
    expect(again.name).not.toBe('Mystery Meat');
    expect(again.templateId).toBe(food.templateId);
  });

  // ---- #2585 item 3: new positional roles ----
  const spawn = (eng: GameEngine, kind: EnemyKind, x: number, y: number) => {
    const e = createEnemyFromTemplate(kind, `t_${kind}_${x}_${y}`, x, y);
    e.aiState = 'hunting';
    e.alerted = true;
    e.targetX = eng.state.hero.x;
    e.targetY = eng.state.hero.y;
    eng.getFloor().enemies.push(e);
    (eng as unknown as { scheduler: { add(id: string, t: number): void } }).scheduler.add(e.id, eng.state.time + 0.5);
    return e;
  };
  const tank = (eng: GameEngine) => {
    const h = eng.state.hero;
    h.maxHp = h.hp = 5000;
  };

  it('Gaol Bulwark: blows from the front lose most of their damage; from behind they land in full', () => {
    const { eng, cx, cy } = openRoom('BULWARK-2585');
    tank(eng);
    eng.state.hero.equipment.weapon!.minDmg = 12;
    const front = spawn(eng, 'gaol_bulwark', cx + 1, cy);
    front.maxHp = front.hp = 100000;
    front.defenseSkill = 0;
    let frontDmg = 0;
    for (let i = 0; i < 40; i++) {
      front.facingX = -1;
      front.facingY = 0;
      front.guardDown = false;
      const before = front.hp;
      eng.moveOrAct(1, 0);
      frontDmg += before - front.hp;
    }
    front.hp = 0;
    eng.getFloor().enemies = [];
    const back = spawn(eng, 'gaol_bulwark', cx + 1, cy);
    back.maxHp = back.hp = 100000;
    back.defenseSkill = 0;
    let backDmg = 0;
    for (let i = 0; i < 40; i++) {
      back.facingX = 1; // facing away from the hero
      back.facingY = 0;
      back.guardDown = false;
      const before = back.hp;
      eng.moveOrAct(1, 0);
      backDmg += before - back.hp;
    }
    expect(backDmg).toBeGreaterThan(0);
    expect(frontDmg).toBeLessThan(backDmg * 0.25);
  });

  it('Gaol Bulwark: stepping round its flank makes it spend a turn turning, with its guard down', () => {
    const { eng, cx, cy } = openRoom('BULWARK-TURN');
    tank(eng);
    const b = spawn(eng, 'gaol_bulwark', cx + 1, cy);
    b.facingX = 1;
    b.facingY = 0; // you are behind it
    eng.waitTurn();
    eng.waitTurn();
    expect(b.facingX).toBe(-1);
  });

  it('Silt Lurker: erupts right beside you from a distance', () => {
    const { eng, cx, cy } = openRoom('LURKER-2585');
    tank(eng);
    const l = spawn(eng, 'silt_lurker', cx + 4, cy);
    let adjacentAt = -1;
    for (let i = 0; i < 6 && adjacentAt < 0; i++) {
      eng.waitTurn();
      if (Math.max(Math.abs(l.x - cx), Math.abs(l.y - cy)) <= 1) adjacentAt = i;
    }
    expect(adjacentAt).toBeGreaterThanOrEqual(0);
  });

  it('Chain Binder: its chains root you so a step fails', () => {
    const { eng, cx, cy } = openRoom('BINDER-2585');
    tank(eng);
    const c = spawn(eng, 'chain_binder', cx + 4, cy);
    c.attackSkill = 1000;
    for (let i = 0; i < 8 && !eng.state.hero.statuses.some((s) => s.kind === 'rooted'); i++) eng.waitTurn();
    expect(eng.state.hero.statuses.some((s) => s.kind === 'rooted')).toBe(true);
    const x0 = eng.state.hero.x;
    eng.moveOrAct(-1, 0);
    expect(eng.state.hero.x).toBe(x0);
  });

  it('Shard Caller: summons mites that crumble when it dies', () => {
    const { eng, cx, cy } = openRoom('CALLER-2585');
    tank(eng);
    const caller = spawn(eng, 'shard_caller', cx + 5, cy);
    for (let i = 0; i < 4; i++) eng.waitTurn();
    const mites = () => eng.getFloor().enemies.filter((e) => e.summonerId === caller.id && e.hp > 0);
    expect(mites().length).toBeGreaterThan(0);
    // the mites take turns (they were scheduled)
    const m = mites()[0];
    const start = `${m.x},${m.y}`;
    for (let i = 0; i < 3; i++) eng.waitTurn();
    expect(`${m.x},${m.y}` !== start || Math.max(Math.abs(m.x - cx), Math.abs(m.y - cy)) <= 1).toBe(true);
    // kill the caller with a thrown stone's worth of damage applied directly
    caller.hp = 1;
    (eng as unknown as { applyDamageToEnemy(e: unknown, n: number, s: string, m: boolean): void }).applyDamageToEnemy(caller, 5, 'test', false);
    expect(mites().length).toBe(0);
  });

  it('Gilded Chaplain: heals a wounded foe beside it', () => {
    const { eng, cx, cy } = openRoom('CHAPLAIN-2585');
    tank(eng);
    const brute = spawn(eng, 'skeleton', cx + 3, cy);
    brute.hp = Math.round(brute.maxHp * 0.3);
    spawn(eng, 'gilded_chaplain', cx + 4, cy + 1);
    const hp0 = brute.hp;
    for (let i = 0; i < 3; i++) eng.waitTurn();
    expect(brute.hp).toBeGreaterThan(hp0);
  });

  it('roster: at least 35 enemy kinds', () => {
    expect(Object.keys(ENEMY_TEMPLATES).length).toBeGreaterThanOrEqual(35);
  });
});

describe('Feedback #2585: kick, pity timer, stairs tally', () => {
  const put = (eng: GameEngine, kind: EnemyKind, x: number, y: number) => {
    const e = createEnemyFromTemplate(kind, `k-${kind}-${x}-${y}`, x, y);
    e.maxHp = e.hp = 500;
    eng.getFloor().enemies.push(e);
    return e;
  };

  it('kick shoves an adjacent foe one tile and costs a turn', () => {
    const { eng, cx, cy } = openRoom('KICK-2585');
    const rat = put(eng, 'rat', cx + 1, cy);
    const t0 = eng.state.turn;
    expect(eng.getKickTargets()).toContain(rat);
    expect(eng.kickAt(cx + 1, cy)).toBe(true);
    expect([rat.x, rat.y]).toEqual([cx + 2, cy]);
    expect(eng.state.turn).toBeGreaterThan(t0);
  });

  it('kicking a foe into a wall slams it, into a chasm drops it', () => {
    const { eng, cx, cy, at } = openRoom('KICK2-2585');
    const a = put(eng, 'rat', cx + 1, cy);
    at(cx + 2, cy).type = TileType.Wall;
    eng.kickAt(cx + 1, cy);
    expect(a.x).toBe(cx + 1);
    expect(a.hp).toBeLessThan(500);
    const b = put(eng, 'rat', cx, cy + 1);
    at(cx, cy + 2).type = TileType.Chasm;
    eng.kickAt(cx, cy + 1);
    expect(eng.getFloor().enemies).not.toContain(b);
  });

  it('bosses and heavyweights do not budge', () => {
    const { eng, cx, cy } = openRoom('KICK3-2585');
    const g = put(eng, 'gaol_bulwark', cx + 1, cy);
    eng.kickAt(cx + 1, cy);
    expect([g.x, g.y]).toEqual([cx + 1, cy]);
  });

  it('pity timer: after dry floors a notable find is placed and hinted, and the counter resets', () => {
    const eng = new GameEngine({ seed: 'PITY-2585', difficulty: 'normal', heroClass: 'warrior', maxDepth: 25 });
    eng.state.pityDry = 3;
    eng.debugJumpFloor(3);
    expect(eng.state.pityDry).toBe(0);
    expect(eng.state.log.some((l) => l.text.includes('Your luck turns'))).toBe(true);
    eng.debugJumpFloor(4);
    expect(eng.state.pityDry).toBe(1);
  });

  it('the stairs tally counts what was picked up on this floor', () => {
    const { eng, cx, cy, floor } = openRoom('TALLY-2585');
    floor.groundItems.push({ x: cx + 1, y: cy, item: createItemFromTemplate('ring_might', 'tally-ring') });
    floor.groundItems.push({ x: cx + 2, y: cy, item: createItemFromTemplate('gold', 'tally-gold', { quantity: 30 }) });
    eng.state.pityDry = 2;
    eng.moveOrAct(1, 0);
    eng.moveOrAct(1, 0);
    const t = eng.getFloorTally();
    expect(t.items).toBe(1);
    expect(t.gold).toBe(30);
    expect(t.notable.length).toBe(1);
    expect(eng.state.pityDry).toBe(0);
  });
});

describe('Feedback #2585 item 7: armour traits', () => {
  it('every tier has two armours with different traits', async () => {
    const { ITEM_TEMPLATES: T, ARMOR_TRAITS } = await import('../src/core/content');
    for (let tier = 2; tier <= 5; tier++) {
      const arms = Object.values(T).filter((t) => t.category === 'armor' && t.tier === tier);
      expect(arms.length).toBeGreaterThanOrEqual(2);
      expect(new Set(arms.map((a) => ARMOR_TRAITS[a.templateId])).size).toBeGreaterThanOrEqual(2);
    }
  });

  it('heavy armour blocks a steady amount; evasive armour dodges more in the open', async () => {
    const { getArmorDrRange } = await import('../src/core/content');
    expect(getArmorDrRange(createItemFromTemplate('plate_armor', 'p')).min).toBeGreaterThan(0);
    expect(getArmorDrRange(createItemFromTemplate('thornplate', 't')).min).toBe(0);
    const hits = (tid: string) => {
      const { eng, cx, cy } = openRoom(`EVADE-${tid}`);
      const h = eng.state.hero;
      h.strength = 20;
      h.equipment.armor = createItemFromTemplate(tid, 'a', { identified: true });
      const rat = createEnemyFromTemplate('rat', 'r', cx + 1, cy);
      let n = 0;
      const rng = (eng as unknown as { rng: import('../src/core/rng').SeededRNG }).rng;
      for (let i = 0; i < 400; i++) if (combat.resolveEnemyAttack(rat, h, rng, { floor: eng.getFloor() }).hit) n++;
      return n;
    };
    expect(hits('brigandine')).toBeLessThan(hits('mail_armor'));
  });

  it('light-footed armour walks silently; fireproof armour never catches fire', () => {
    const { eng, cx, cy, at } = openRoom('LIGHT-2585');
    const h = eng.state.hero;
    h.strength = 20;
    h.equipment.armor = createItemFromTemplate('leather_armor', 'l', { identified: true });
    // footstep noise only travels when the armour isn't light-footed
    const spy = vi.spyOn(ai, 'propagateNoise');
    for (let i = 0; i < 6; i++) eng.moveOrAct(0, i % 2 ? 1 : -1);
    expect(spy.mock.calls.filter((c) => (c[3] as number) > 0).length).toBe(0);
    spy.mockRestore();
    h.equipment.armor = createItemFromTemplate('lamellar_coat', 'f', { identified: true });
    at(h.x, h.y).fire = 5;
    eng.waitTurn();
    expect(h.statuses.some((s) => s.kind === 'burning')).toBe(false);
  });
});

describe('Feedback #2585 item 6: branching descents', () => {
  it('some floors offer a reachable perilous second stairs; it leads to a twisted floor with an elite and an upgrade', async () => {
    const { generateFloor, offersPerilousStairs, validateFloor } = await import('../src/core/dungeon');
    let offered = 0;
    let n = 0;
    for (let i = 0; i < 20; i++) {
      for (const d of [2, 8, 11]) {
        expect(offersPerilousStairs(d)).toBe(true);
        let id = 0;
        const f = generateFloor(d, 1000 + i * 37 + d, 'normal', () => `p${id++}`);
        n++;
        expect(validateFloor(f).valid).toBe(true);
        if (f.perilousStairs) {
          offered++;
          expect(f.tiles[f.perilousStairs.y * f.width + f.perilousStairs.x].type).toBe(TileType.StairsDown);
        }
      }
    }
    expect(offered / n).toBeGreaterThan(0.7);
    expect(offersPerilousStairs(4)).toBe(false); // next to a boss
    expect(offersPerilousStairs(3)).toBe(false);

    for (let i = 0; i < 10; i++) {
      const eng = new GameEngine({ seed: `PERIL-${i}`, difficulty: 'normal', heroClass: 'warrior', maxDepth: 25 });
      eng.debugJumpFloor(2);
      const f2 = eng.getFloor();
      if (!f2.perilousStairs) continue;
      eng.state.hero.x = f2.perilousStairs.x;
      eng.state.hero.y = f2.perilousStairs.y;
      expect(eng.isOnPerilousStairs()).toBe(true);
      expect(eng.useStairs()).toBe(true);
      const f3 = eng.getFloor();
      expect(f3.depth).toBe(3);
      expect(f3.perilous).toBe(true);
      expect(f3.modifier).toBeTruthy();
      expect(f3.enemies.some((e) => e.isElite)).toBe(true);
      expect(f3.groundItems.some((g) => g.item.templateId === 'scroll_upgrade')).toBe(true);
      return;
    }
    throw new Error('no engine seed offered perilous stairs on floor 2');
  });
});

describe('Feedback #2585 item 9 finding: teleport softlock', () => {
  it('a Scroll of Teleport never drops you inside a sealed vault', () => {
    for (let i = 0; i < 6; i++) {
      const { eng, cx, cy, at, floor } = openRoom(`TELE-${i}`);
      // wall a 3x3 pocket off the room with a barricade; teleport must never land inside it
      for (let y = 1; y <= 5; y++) for (let x = 1; x <= 5; x++) at(x, y).type = x === 1 || y === 1 || x === 5 || y === 5 ? TileType.Wall : TileType.Floor;
      at(5, 3).type = TileType.Barricade;
      for (let n = 0; n < 40; n++) {
        const scroll = createItemFromTemplate('scroll_teleport', `tp${n}`, { identified: true });
        eng.state.hero.inventory.push(scroll);
        eng.state.hero.x = cx;
        eng.state.hero.y = cy;
        eng.useItem(scroll.id);
        const { x, y } = eng.state.hero;
        expect(x >= 2 && x <= 4 && y >= 2 && y <= 4).toBe(false);
      }
      expect(floor.entrance).toBeTruthy();
    }
  });
});

describe('Feedback #2585 item 12: endless depths and heroic classes', () => {
  it('after a full win the run can carry on into scaling endless floors, with a guardian every fifth', () => {
    const eng = new GameEngine({ seed: 'ENDLESS-2585', difficulty: 'normal', heroClass: 'warrior', maxDepth: 25 });
    expect(eng.canContinueEndless()).toBe(false);
    eng.state.status = 'victory';
    expect(eng.canContinueEndless()).toBe(true);
    expect(eng.continueEndless()).toBe(true);
    expect(eng.state.status).toBe('playing');
    expect(eng.state.currentDepth).toBe(26);
    expect(eng.state.config.endless).toBe(true);
    expect(eng.canContinueEndless()).toBe(false);
    const f26 = eng.getFloor();
    expect(f26.enemies.some((e) => e.isBoss)).toBe(false);
    // stairs keep going down, never ending the run in victory
    eng.state.hero.x = f26.exit.x;
    eng.state.hero.y = f26.exit.y;
    expect(eng.useStairs()).toBe(true);
    expect(eng.state.currentDepth).toBe(27);
    expect(eng.state.status).toBe('playing');
    eng.debugJumpFloor(30);
    expect(eng.getFloor().enemies.some((e) => e.isBoss)).toBe(true);
  });

  it('ascending or short runs are not offered endless', () => {
    const short = new GameEngine({ seed: 'E2', difficulty: 'normal', heroClass: 'mage', maxDepth: 10 });
    short.state.status = 'victory';
    expect(short.canContinueEndless()).toBe(false);
    const asc = new GameEngine({ seed: 'E3', difficulty: 'normal', heroClass: 'mage', maxDepth: 25 });
    asc.state.status = 'victory';
    asc.state.ascending = true;
    expect(asc.canContinueEndless()).toBe(false);
  });

  it('Heroic starts with 3/4 max HP, no potions, and scores ×1.5', () => {
    const plain = new GameEngine({ seed: 'HERO-2585', difficulty: 'normal', heroClass: 'cleric', maxDepth: 25 });
    const heroic = new GameEngine({ seed: 'HERO-2585', difficulty: 'normal', heroClass: 'cleric', maxDepth: 25, heroic: true });
    expect(heroic.state.hero.maxHp).toBe(Math.round(plain.state.hero.maxHp * 0.75));
    expect(heroic.state.hero.inventory.some((i) => i.category === 'potion')).toBe(false);
    expect(plain.state.hero.inventory.some((i) => i.category === 'potion')).toBe(true);
    plain.state.hero.kills = heroic.state.hero.kills = 10;
    const sync = (e: GameEngine) => (e as unknown as { syncMeta(): void }).syncMeta();
    sync(plain);
    sync(heroic);
    expect(heroic.state.score).toBeGreaterThan(plain.state.score);
  });
});

describe('Feedback #2585 item 8: boss rush', () => {
  it('drafts 1 of 3, fights the five bosses in order, levels up between them, and wins after the fifth', () => {
    const eng = new GameEngine({ seed: 'RUSH-2585', difficulty: 'normal', heroClass: 'warrior', maxDepth: 25, bossRush: true });
    const kill = (e: import('../src/core/types').Enemy) =>
      (eng as unknown as { applyDamageToEnemy(e: unknown, d: number, s: string, x: boolean): void }).applyDamageToEnemy(e, e.hp + 9999, 'test', false);
    for (let stage = 0; stage < 5; stage++) {
      const rush = eng.state.rush!;
      expect(rush.stage).toBe(stage);
      expect(rush.draft.length).toBe(3);
      expect(new Set(rush.draft).size).toBe(3);
      expect(eng.pickRushDraft(rush.draft[0])).toBe(true);
      expect(eng.state.currentDepth).toBe((stage + 1) * 5);
      expect(eng.state.hero.level).toBe(3 + stage * 4);
      expect(eng.state.hero.hp).toBe(eng.state.hero.maxHp);
      const boss = eng.getFloor().enemies.find((e) => e.isBoss);
      expect(boss, `boss on floor ${(stage + 1) * 5}`).toBeTruthy();
      boss!.bossPhase = 3; // one blow can only end the last stage of a boss (bossStages.ts)
      kill(boss!);
    }
    expect(eng.state.status).toBe('victory');
    expect(eng.canContinueEndless()).toBe(false);
  });

  it('a draft pick not on offer is refused', () => {
    const eng = new GameEngine({ seed: 'RUSH2', difficulty: 'normal', heroClass: 'mage', maxDepth: 25, bossRush: true });
    expect(eng.pickRushDraft('amulet_of_yendor')).toBe(false);
    expect(eng.state.currentDepth).toBe(1);
  });
});
