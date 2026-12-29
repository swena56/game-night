import { describe, expect, it } from 'vitest';
import { nearbyAudioCues } from '../src/audio/nearbyCues';
import { CoopEngine } from '../src/core/coopEngine';
import { runEnemyTurn } from '../src/core/ai';
import { createEnemyFromTemplate, createItemFromTemplate, ITEM_TEMPLATES } from '../src/core/content';
import { EventBus } from '../src/core/events';
import { generateFloor } from '../src/core/dungeon';
import { GameEngine } from '../src/core/engine';
import { hashSeed, SeededRNG } from '../src/core/rng';
import { TileType } from '../src/core/types';

const solo = () => new GameEngine({ seed: 'WIRING', difficulty: 'normal', heroClass: 'warrior', maxDepth: 25 });

describe('phase 2 wiring', () => {
  it('solo and co-op expeditions can generate side-branch stairs while Boss Rush and matches disable them', () => {
    let n = 0;
    for (const depth of [3, 7, 12]) {
      const make = (sideStairs: boolean) => Array.from({ length: 6 }, (_, i) => generateFloor(depth, hashSeed(`side-${depth}-${i}`), 'normal', () => `s${n++}`, 25, false, 2, [], { sideStairs }));
      expect(make(true).some((f) => f.branchStairs)).toBe(true);
      expect(make(false).every((f) => !f.branchStairs)).toBe(true);
    }
    const coop = Reflect.get(CoopEngine.prototype, 'buildScaledFloor').toString();
    expect(coop).toContain('sideStairs');
  }, 30000);

  it('a save from before the removals still loads and plays', () => {
    const save = JSON.parse(JSON.stringify(solo().exportState()));
    save.hero.transmog = { weapon: 'greatsword' };
    save.hero.wardStance = 'bodyguard';
    save.config.mutators = ['glass_cannon'];
    save.hero.runRelics = ['pact_glass_cannon'];
    const e = GameEngine.fromState(save);
    const turn = e.state.turn;
    e.waitTurn();
    expect(e.state.turn).toBeGreaterThan(turn);
  });

  it('using a rune on a weapon sets it there and spends it', () => {
    const e = solo();
    e.state.hero.inventory.push(createItemFromTemplate('rune_ember', 'r1'));
    expect(e.useItem('r1', e.state.hero.equipment.weapon!.id)).toBe(true);
    expect(e.state.hero.equipment.weapon!.socketedRune).toBe('ember');
    expect(e.state.hero.inventory.some((i) => i.id === 'r1')).toBe(false);
  });

  it('Briar-Forged armour and the Aegis Reflector pairing hurt a melee attacker', () => {
    const taken = (affixes: string[], ring: string | null) => {
      const e = solo();
      const hero = e.state.hero;
      hero.hp = hero.maxHp = 9999;
      hero.shield = 0;
      hero.defenseSkill = 0;
      hero.equipment.armor!.affixes = affixes as never;
      hero.equipment.ring = ring ? createItemFromTemplate(ring, 'ring') : null;
      const foe = createEnemyFromTemplate('rat', 'foe', hero.x + 1, hero.y, 'normal');
      const hits: number[] = [];
      for (let i = 0; i < 60; i++) runEnemyTurn(foe, e.getFloor(), hero, new SeededRNG(i), new EventBus(), {
        damageEnemy: (_f: unknown, n: number, source: string) => { if (source === 'Thorns') hits.push(n); }, damageHero: () => {}, addLog: () => {}, alertFloor: () => {},
      } as never);
      return [...new Set(hits)];
    };
    expect(taken([], null)).toEqual([]);
    expect(taken(['thorned'], null)).toEqual([3]);
    expect(taken(['thorned'], 'ring_regeneration')).toEqual([5]);
  });

  it('every item a set bonus or rule names exists', () => {
    const missing = new Set<string>();
    for (const [, text] of Object.entries(import.meta.glob(['../src/core/**/*.ts', '!../src/core/contentIndex.ts'], { query: '?raw', import: 'default', eager: true }) as Record<string, string>)) {
      for (const m of text.matchAll(/(?:heroOwnsTemplate\([a-z.]+, |createItemFromTemplate\(|(?<!typeof )[a-z]\.templateId === )'([a-z0-9_]+)'/g)) if (!ITEM_TEMPLATES[m[1]]) missing.add(m[1]);
    }
    expect([...missing]).toEqual([]);
  });

  it('the audio guide names the nearest of each kind in sight and never a hidden trap', () => {
    const tiles = Array.from({ length: 49 }, () => ({ type: TileType.Floor, visible: true, fire: 0 }));
    const put = (x: number, y: number, type: TileType, visible = true) => { tiles[y * 7 + x] = { type, visible, fire: 0 }; };
    put(5, 3, TileType.DoorClosed);
    put(1, 1, TileType.DoorClosed);
    put(3, 5, TileType.TrapHidden);
    put(2, 3, TileType.Lava, false);
    put(3, 1, TileType.TrapRevealed);
    const cues = nearbyAudioCues({ width: 7, height: 7, tiles } as never, { x: 3, y: 3 }, (x) => x - 3);
    expect(cues.map((c) => c.kind).sort()).toEqual(['door', 'trap']);
    expect(cues.find((c) => c.kind === 'door')!.distance).toBe(2);
  });
});
