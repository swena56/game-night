import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { GameEngine } from '../src/core/engine';
import { hasLineOfSight } from '../src/core/fov';
import { TileType, type HeroClass } from '../src/core/types';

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
});
