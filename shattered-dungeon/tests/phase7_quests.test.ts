import { describe, expect, it } from 'vitest';
import { createEnemyFromTemplate, createItemFromTemplate } from '../src/core/content';
import { CoopEngine } from '../src/core/coopEngine';
import type { CoopRoomSettings } from '../src/core/coopTypes';
import { GameEngine } from '../src/core/engine';
import { TileType, type NpcQuest, type QuestKind } from '../src/core/types';

const settings: CoopRoomSettings = { seed: 'QUEST-AUDIT', difficulty: 'normal', maxPlayers: 4, maxDepth: 5, hardcore: false, lootMode: 'free_for_all', turnTimerSec: 0, isPublic: false, roomName: 'Quest' };

function setup(mode: 'solo' | 'coop', kind: QuestKind) {
  const solo = mode === 'solo' ? new GameEngine({ seed: 'QUEST-AUDIT', difficulty: 'normal', heroClass: 'warrior', maxDepth: 5 }) : null;
  const coop = mode === 'coop' ? new CoopEngine('QA', settings, [{ playerId: 'a', name: 'A', heroClass: 'warrior' }]) : null;
  if (solo) solo.debugLoadTestMap(2);
  const floor = (solo ?? coop!).getFloor();
  const hero = solo ? solo.state.hero : coop!.state.heroes.a;
  floor.enemies = [];
  for (let dx = -2; dx <= 3; dx++) floor.tiles[hero.y * floor.width + hero.x + dx].type = TileType.Floor;
  const npc: NpcQuest = (floor.questNpc = {
    id: `qa-${kind}`, npcName: 'Keeper', x: hero.x - 1, y: hero.y + 1, kind, targetKind: 'rat',
    accepted: false, completed: false, rewardClaimed: false, prisonerName: 'Ada',
    rewardWeapon: createItemFromTemplate('longsword', 'qa-weapon', { identified: true }),
    rewardArmor: createItemFromTemplate('mail_armor', 'qa-armor', { identified: true }),
  });
  if (coop) coop.state.turnMode = 'exploration';
  const talk = (rewardChoice?: 'weapon' | 'armor') => (solo ? solo.interactQuestNpc(rewardChoice) : coop!.handlePlayerCommand('a', { type: 'quest_npc', rewardChoice }).ok);
  const step = (dx: number, dy: number) => (solo ? solo.moveOrAct(dx, dy) : coop!.handlePlayerCommand('a', { type: 'move', dx, dy }).ok);
  const has = (id: string) => hero.inventory.some((i) => i.id === id);
  return { solo, coop, floor, hero, npc, talk, step, has };
}

// Phase 7 §4: every quest kind completes and pays out, solo and co-op
describe.each(['solo', 'coop'] as const)('phase 7 quest audit (%s)', (mode) => {
  it('slay: killing the target completes it and pays the chosen reward', () => {
    const { floor, hero, npc, talk, step, has } = setup(mode, 'slay');
    const rat = createEnemyFromTemplate('rat', 'qa-rat', hero.x + 1, hero.y, 'normal');
    rat.hp = 1; rat.dr = 0; rat.defenseSkill = 0; rat.aiState = 'sleeping';
    floor.enemies = [rat];
    expect(talk()).toBe(true);
    for (let i = 0; i < 8 && !npc.completed; i++) step(1, 0);
    expect(npc.completed).toBe(true);
    expect(talk('armor')).toBe(true);
    expect(has('qa-armor')).toBe(true);
    expect(has('qa-weapon')).toBe(false);
  });

  it('rescue: freeing the prisoner completes it', () => {
    const { hero, npc, talk, step, has } = setup(mode, 'rescue');
    npc.prisonerX = hero.x + 2;
    npc.prisonerY = hero.y;
    expect(talk()).toBe(true);
    step(1, 0);
    expect(npc.prisonerFreed).toBe(true);
    expect(npc.completed).toBe(true);
    step(-1, 0);
    expect(talk('weapon')).toBe(true);
    expect(has('qa-weapon')).toBe(true);
  });

  it('flawless broken: a hit from the duel target leaves one prize, not two', () => {
    const { floor, hero, npc, talk, step, has, solo, coop } = setup(mode, 'flawless');
    const rat = createEnemyFromTemplate('rat', 'qa-duel', hero.x + 1, hero.y, 'normal');
    rat.hp = 1; rat.dr = 0; rat.defenseSkill = 0; rat.aiState = 'sleeping';
    floor.enemies = [rat];
    npc.targetId = rat.id;
    expect(talk()).toBe(true);
    // the rat lands a hit before it dies
    if (solo) (solo as unknown as { damageHero: (n: number, src: string) => void }).damageHero(1, rat.name);
    else (coop as unknown as { damageHero: (h: unknown, n: number, src: string) => void }).damageHero(hero, 1, rat.name);
    expect(npc.flawlessBroken).toBe(true);
    for (let i = 0; i < 8 && !npc.completed; i++) step(1, 0);
    expect(npc.completed).toBe(true);
    expect(talk('weapon')).toBe(true);
    expect(has('qa-weapon')).toBe(true);
    expect(has('qa-armor')).toBe(false);
  });
});
