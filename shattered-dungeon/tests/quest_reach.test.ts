import { describe, expect, it } from 'vitest';
import { GameEngine } from '../src/core/engine';
import { CoopEngine } from '../src/core/coopEngine';
import { createEnemyFromTemplate, createItemFromTemplate } from '../src/core/content';
import type { CoopRoomSettings } from '../src/core/coopTypes';
import { TileType, type NpcQuest } from '../src/core/types';
import { questOnHeroHit } from '../src/core/quests';

const settings: CoopRoomSettings = { seed: 'QUEST-REACH', difficulty: 'normal', maxPlayers: 4, maxDepth: 5, hardcore: false, lootMode: 'free_for_all', turnTimerSec: 0, isPublic: false, roomName: 'Quest' };

describe('quest giver reach', () => {
  it.each(['solo', 'coop'] as const)('%s requires the hero to be near the giver to accept and claim', (mode) => {
    const solo = mode === 'solo' ? new GameEngine({ seed: 'QUEST-REACH', difficulty: 'normal', heroClass: 'warrior', maxDepth: 5 }) : null;
    const coop = mode === 'coop' ? new CoopEngine('QUEST', settings, [{ playerId: 'p1', name: 'P1', heroClass: 'warrior' }]) : null;
    const floor = (solo ?? coop!).getFloor();
    const hero = solo ? solo.state.hero : coop!.state.heroes.p1;
    const npc: NpcQuest = floor.questNpc = {
      id: 'quest-reach', npcName: 'Keeper', x: hero.x + 4, y: hero.y, kind: 'fetch', targetKind: 'rat',
      accepted: false, completed: false, rewardClaimed: false,
      rewardWeapon: createItemFromTemplate('longsword', 'quest-weapon', { identified: true }),
      rewardArmor: createItemFromTemplate('cloth_armor', 'quest-armor', { identified: true }),
    };
    const talk = (rewardChoice?: 'weapon' | 'armor') => solo
      ? solo.interactQuestNpc(rewardChoice)
      : coop!.handlePlayerCommand('p1', { type: 'quest_npc', rewardChoice }).ok;
    expect(talk()).toBe(false);
    expect(npc.accepted).toBe(false);
    hero.x = npc.x - 1;
    expect(talk()).toBe(true);
    const keepsake = createItemFromTemplate('ration', 'keepsake', { identified: true });
    keepsake.questId = npc.id;
    hero.inventory.push(keepsake);
    hero.quickslots[0] = keepsake.id;
    npc.completed = true;
    hero.x = npc.x - 4;
    expect(talk('weapon')).toBe(false);
    expect(npc.rewardClaimed).toBe(false);
    hero.x = npc.x - 1;
    expect(talk('weapon')).toBe(true);
    expect(npc.rewardClaimed).toBe(true);
    expect(hero.inventory.some((item) => item.id === 'keepsake')).toBe(false);
    expect(hero.quickslots[0]).toBeNull();
    expect(hero.inventory.some((item) => item.id === 'quest-weapon')).toBe(true);
    expect(talk('weapon')).toBe(false);
  });
});

describe('co-op keepsakes with round-robin loot', () => {
  it.each([true, false])('updates the shared quest when it was accepted before pickup: %s', (accepted) => {
    const coop = new CoopEngine('ROUND', { ...settings, lootMode: 'round_robin' }, [
      { playerId: 'a', name: 'A', heroClass: 'warrior' },
      { playerId: 'b', name: 'B', heroClass: 'mage' },
    ]);
    const floor = coop.getFloor();
    floor.enemies = [];
    const a = coop.state.heroes.a, b = coop.state.heroes.b;
    const startX = a.x, startY = a.y;
    b.x = startX + 3; b.y = startY;
    const tile = floor.tiles[startY * floor.width + startX + 1];
    tile.type = TileType.Floor;
    const npc: NpcQuest = floor.questNpc = {
      id: 'round-quest', npcName: 'Keeper', x: startX, y: startY, kind: 'fetch', targetKind: 'rat',
      accepted, completed: false, rewardClaimed: false,
      rewardWeapon: createItemFromTemplate('longsword', 'round-weapon', { identified: true }),
      rewardArmor: createItemFromTemplate('cloth_armor', 'round-armor', { identified: true }),
    };
    const item = createItemFromTemplate('quest_keepsake', 'round-keepsake', { identified: true });
    item.questId = npc.id;
    floor.groundItems = [{ x: startX + 1, y: startY, item }];
    coop.state.lootRoundRobinIdx = 1;
    coop.recomputeAllFOV();
    coop.updateTurnMode();
    expect(coop.handlePlayerCommand('a', { type: 'move', dx: 1, dy: 0 }).ok).toBe(true);
    expect(b.inventory.some((entry) => entry.id === item.id)).toBe(true);
    expect(a.inventory.some((entry) => entry.id === item.id)).toBe(false);
    if (!accepted) {
      expect(npc.completed).toBe(false);
      expect(coop.handlePlayerCommand('a', { type: 'quest_npc' }).ok).toBe(true);
    }
    expect(npc.completed).toBe(true);
    b.x = startX + 1; b.y = startY + 1;
    b.quickslots[0] = item.id;
    expect(coop.handlePlayerCommand('b', { type: 'quest_npc', rewardChoice: 'weapon' }).ok).toBe(true);
    expect(npc.rewardClaimed).toBe(true);
    expect(b.inventory.some((entry) => entry.id === 'round-keepsake')).toBe(false);
    expect(b.quickslots[0]).toBeNull();
    expect(b.inventory.some((entry) => entry.id === 'round-weapon')).toBe(true);
  });
});

describe('co-op rescue and duel quests', () => {
  function setup(kind: 'rescue' | 'flawless') {
    const eng = new CoopEngine('QUESTS', settings, [{ playerId: 'a', name: 'A', heroClass: 'warrior' }]);
    const floor = eng.getFloor(), hero = eng.state.heroes.a;
    floor.enemies = [];
    const npc: NpcQuest = floor.questNpc = {
      id: 'quest-kind', npcName: 'Keeper', x: hero.x, y: hero.y, kind, targetKind: 'rat',
      accepted: false, completed: false, rewardClaimed: false,
      rewardWeapon: createItemFromTemplate('longsword', 'kind-weapon', { identified: true }),
      rewardArmor: createItemFromTemplate('cloth_armor', 'kind-armor', { identified: true }),
    };
    floor.tiles[hero.y * floor.width + hero.x + 1].type = TileType.Floor;
    eng.state.turnMode = 'exploration';
    return { eng, floor, hero, npc };
  }

  it('frees an unguarded prisoner and pays the chosen reward', () => {
    const { eng, hero, npc } = setup('rescue');
    npc.prisonerX = hero.x + 2;
    npc.prisonerY = hero.y;
    expect(eng.handlePlayerCommand('a', { type: 'quest_npc' }).ok).toBe(true);
    expect(eng.handlePlayerCommand('a', { type: 'move', dx: 1, dy: 0 }).ok).toBe(true);
    expect(npc.prisonerFreed).toBe(true);
    expect(npc.completed).toBe(true);
    expect(eng.handlePlayerCommand('a', { type: 'quest_npc', rewardChoice: 'armor' }).ok).toBe(true);
    expect(hero.inventory.some((item) => item.id === 'kind-armor')).toBe(true);
    expect(hero.inventory.some((item) => item.id === 'kind-weapon')).toBe(false);
  });

  it('pays both rewards after a flawless duel', () => {
    const { eng, floor, hero, npc } = setup('flawless');
    const foe = createEnemyFromTemplate('rat', 'duel-rat', hero.x + 1, hero.y, 'normal');
    foe.hp = 1;
    foe.dr = 0;
    foe.aiState = 'sleeping';
    foe.alerted = false;
    floor.enemies = [foe];
    npc.targetId = foe.id;
    expect(eng.handlePlayerCommand('a', { type: 'quest_npc' }).ok).toBe(true);
    expect(eng.handlePlayerCommand('a', { type: 'move', dx: 1, dy: 0 }).ok).toBe(true);
    expect(npc.completed).toBe(true);
    expect(eng.handlePlayerCommand('a', { type: 'quest_npc', rewardChoice: 'weapon' }).ok).toBe(true);
    expect(hero.inventory.some((item) => item.id === 'kind-weapon')).toBe(true);
    expect(hero.inventory.some((item) => item.id === 'kind-armor')).toBe(true);
  });
});

describe('flawless duel attacker identity', () => {
  it('only breaks the duel when the designated enemy hits, even when another shares its name', () => {
    const eng = new GameEngine({ seed: 'DUEL-IDENTITY', difficulty: 'normal', heroClass: 'warrior', maxDepth: 5 });
    const floor = eng.getFloor();
    const target = createEnemyFromTemplate('rat', 'target', 1, 1, 'normal');
    const other = createEnemyFromTemplate('rat', 'other', 2, 1, 'normal');
    floor.enemies = [target, other];
    const npc: NpcQuest = floor.questNpc = {
      id: 'duel', npcName: 'Keeper', x: 1, y: 1, kind: 'flawless', targetKind: 'rat', targetId: target.id,
      accepted: true, completed: false, rewardClaimed: false,
      rewardWeapon: createItemFromTemplate('longsword', 'duel-weapon', { identified: true }),
      rewardArmor: createItemFromTemplate('cloth_armor', 'duel-armor', { identified: true }),
    };
    expect(questOnHeroHit(floor, other.name, other.id)).toBeNull();
    expect(npc.flawlessBroken).toBeFalsy();
    expect(questOnHeroHit(floor, target.name, target.id)).not.toBeNull();
    expect(npc.flawlessBroken).toBe(true);
  });
});
