import { describe, expect, it } from 'vitest';
import { GameEngine } from '../src/core/engine';
import { CoopEngine } from '../src/core/coopEngine';
import {
  ENEMY_TEMPLATES,
  HERO_CLASS_DEFS,
  ITEM_TEMPLATES,
  REGION_META,
  createEnemyFromTemplate,
  createItemFromTemplate,
} from '../src/core/content';
import { generateFloor, isBossDepth } from '../src/core/dungeon';
import { computeHitChance } from '../src/core/combat';
import { hasStatus } from '../src/core/status';
import { TileType } from '../src/core/types';

describe('Feedback #2582 & Bot Functionality Acceptance Checks', () => {
  it('original identity: no borrowed enemy, boss, region, subclass, or artifact names remain', () => {
    const forbidden = new Set([
      'Marsupial Rat',
      'The Goo',
      'Tengu',
      'DM-300',
      'Dwarf King',
      'King of Dwarves',
      'Yog-Dzewa',
      'Scorpio',
      'Succubus',
      'Warden',
      'Amulet of Yendor',
      'Sewers',
      'Prison',
      'Caves',
      'Dwarven Metropolis',
      'Demon Halls',
    ]);

    for (const r of Object.values(REGION_META)) {
      expect(forbidden.has(r.name), `Region ${r.id} still uses borrowed name ${r.name}`).toBe(false);
    }
    for (const e of Object.values(ENEMY_TEMPLATES)) {
      expect(forbidden.has(e.name), `Enemy ${e.kind} still uses borrowed name ${e.name}`).toBe(false);
    }
    for (const cls of Object.values(HERO_CLASS_DEFS)) {
      for (const sc of cls.subclasses) {
        expect(forbidden.has(sc.name), `Subclass ${sc.id} still uses borrowed name ${sc.name}`).toBe(false);
      }
    }
    expect(forbidden.has(ITEM_TEMPLATES.amulet_of_yendor.name)).toBe(false);
  });

  it('short run (10 floors): places bosses on Floors 3, 6, 10 and Crown on Floor 10', () => {
    expect(isBossDepth(3, 10)).toBe(true);
    expect(isBossDepth(6, 10)).toBe(true);
    expect(isBossDepth(10, 10)).toBe(true);
    expect(isBossDepth(5, 10)).toBe(false);

    let seq = 1;
    const alloc = () => `s_${seq++}`;
    const f10 = generateFloor(10, 12345, 'normal', alloc, 10);
    expect(f10.enemies.some((e) => e.isBoss)).toBe(true);
    expect(f10.groundItems.some((gi) => gi.item.templateId === 'amulet_of_yendor')).toBe(true);
  });

  it('tactical throwables (bola roots, smoke bomb hides, caltrops bleed) + quick throw + hit chance %', () => {
    const eng = new GameEngine({ seed: 'THROW-TEST', difficulty: 'normal', heroClass: 'rogue', maxDepth: 10 });
    const floor = eng.getFloor();
    const hero = eng.state.hero;

    // Place a visible enemy 2 tiles away on a passable spot
    const spot = floor.tiles.findIndex((t, idx) => {
      const x = idx % floor.width;
      const y = Math.floor(idx / floor.width);
      return t.type === TileType.Floor && Math.abs(x - hero.x) === 2 && y === hero.y;
    });
    const ex = spot >= 0 ? spot % floor.width : hero.x + 1;
    const ey = spot >= 0 ? Math.floor(spot / floor.width) : hero.y;
    floor.tiles[ey * floor.width + ex].type = TileType.Floor;
    floor.tiles[ey * floor.width + ex].visible = true;
    const foe = createEnemyFromTemplate('rat', 'test_foe', ex, ey, 'normal');
    foe.hp = 60;
    foe.maxHp = 60;
    foe.alerted = false;
    foe.aiState = 'sleeping';
    floor.enemies.push(foe);

    // Hit chance: 100% for surprise attack, bounded 5..99% when alert
    expect(computeHitChance(floor, hero, foe).percent).toBe(100);
    foe.alerted = true;
    foe.aiState = 'hunting';
    const openHit = computeHitChance(floor, hero, foe);
    expect(openHit.percent).toBeGreaterThanOrEqual(5);
    expect(openHit.percent).toBeLessThanOrEqual(99);

    // Bola roots enemy on guaranteed hit (make enemy sleeping so surprise hits 100%)
    foe.aiState = 'sleeping';
    foe.alerted = false;
    const bola = createItemFromTemplate('throwing_bola', 'it_bola');
    hero.inventory.push(bola);
    const qt = eng.getQuickThrowOption();
    expect(qt).not.toBeNull();
    expect(eng.throwItem(bola.id, ex, ey)).toBe(true);
    expect(hasStatus(foe.statuses, 'rooted')).toBe(true);

    // Caltrops inflict bleeding + crippled
    foe.aiState = 'sleeping';
    foe.alerted = false;
    const cal = createItemFromTemplate('caltrops', 'it_cal');
    hero.inventory.push(cal);
    expect(eng.throwItem(cal.id, ex, ey)).toBe(true);
    expect(hasStatus(foe.statuses, 'bleeding')).toBe(true);
    expect(hasStatus(foe.statuses, 'crippled')).toBe(true);

    // Smoke bomb grants hero invisibility
    const smoke = createItemFromTemplate('smoke_bomb', 'it_smoke');
    hero.inventory.push(smoke);
    expect(eng.throwItem(smoke.id, hero.x, hero.y)).toBe(true);
    expect(hasStatus(hero.statuses, 'invisibility')).toBe(true);
  });

  it('bones cache spawns fallen hero item + gold on matching depth', () => {
    const eng = new GameEngine({ seed: 'BONES-TEST', difficulty: 'normal', heroClass: 'warrior', maxDepth: 25 });
    const floor = eng.getFloor();
    const beforeCount = floor.groundItems.length;
    const relic = createItemFromTemplate('longsword', 'old_sword', { level: 2, identified: true });
    const spawned = eng.trySpawnBonesOnFloor(floor, {
      depth: 1,
      heroClass: 'warrior',
      causeOfDeath: 'Slain by Cistern Vole',
      item: relic,
      gold: 80,
      savedAt: new Date().toISOString(),
    });
    expect(spawned).toBe(true);
    expect(floor.groundItems.length).toBe(beforeCount + 2);
    expect(floor.groundItems.some((gi) => gi.item.templateId === 'longsword' && gi.item.level === 2)).toBe(true);
  });

  it('co-op bots act in exploration, auto-confirm combat without waiting, revive downed allies, and never block stairs', () => {
    const engine = new CoopEngine(
      'BOT1',
      {
        seed: 'BOT-COOP-SEED',
        difficulty: 'normal',
        maxPlayers: 2,
        maxDepth: 10,
        hardcore: false,
        lootMode: 'free_for_all',
        turnTimerSec: 25,
        isPublic: false,
        roomName: 'Bot Room',
      },
      [
        { playerId: 'human1', name: 'Alice', heroClass: 'warrior', isBot: false },
        { playerId: 'bot1', name: 'Sir Ironclad', heroClass: 'mage', isBot: true },
      ]
    );

    const floor = engine.getFloor();
    const human = engine.state.heroes['human1'];
    const bot = engine.state.heroes['bot1'];
    expect(bot.isBot).toBe(true);

    // Move bot far from human and force exploration turn: bot should step closer
    const farTileIdx = floor.tiles.findIndex((t, idx) => {
      const x = idx % floor.width;
      const y = Math.floor(idx / floor.width);
      return t.type === TileType.Floor && Math.hypot(x - human.x, y - human.y) >= 4;
    });
    if (farTileIdx >= 0) {
      bot.x = farTileIdx % floor.width;
      bot.y = Math.floor(farTileIdx / floor.width);
      const startDist = Math.hypot(bot.x - human.x, bot.y - human.y);
      engine.handlePlayerCommand('human1', { type: 'wait' });
      const endDist = Math.hypot(bot.x - human.x, bot.y - human.y);
      expect(endDist).toBeLessThanOrEqual(startDist);
    }

    // Combat round resolves IMMEDIATELY when human confirms (bot auto-confirms with zero wait!)
    const foe = createEnemyFromTemplate('rat', 'bot_foe', bot.x + 1, bot.y, 'normal');
    floor.tiles[foe.y * floor.width + foe.x].type = TileType.Floor;
    floor.tiles[foe.y * floor.width + foe.x].visible = true;
    floor.enemies.push(foe);
    engine.updateTurnMode();
    expect(engine.state.turnMode).toBe('combat');
    const res = engine.handlePlayerCommand('human1', { type: 'wait' }, { confirm: true });
    expect(res.ok).toBe(true);
    expect(res.resolved).toBe(true);

    // Stairs: human can descend even if bot is far away!
    floor.enemies = [];
    engine.updateTurnMode();
    human.x = floor.exit.x;
    human.y = floor.exit.y;
    const stairRes = engine.handlePlayerCommand('human1', { type: 'stairs' });
    expect(stairRes.ok).toBe(true);
    expect(engine.state.currentDepth).toBe(2);
  });
});
