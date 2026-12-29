import { ENEMY_TEMPLATES } from './content';
import type { DungeonFloor, Enemy, Item, NpcQuest, QuestKind } from './types';

/** Shared quest rules (polish plan phase 4) for solo and co-op: kinds, goal text, progress and rewards. */

const chebyshev = (ax: number, ay: number, bx: number, by: number) => Math.max(Math.abs(ax - bx), Math.abs(ay - by));

export function questKind(npc: NpcQuest): QuestKind {
  return npc.kind ?? 'slay';
}

function targetName(npc: NpcQuest): string {
  return ENEMY_TEMPLATES[npc.targetKind]?.name ?? npc.targetKind.replace(/_/g, ' ');
}

/** One line saying what the quest wants, for the dialog, the journal and logs. */
export function questGoalText(npc: NpcQuest): string {
  switch (questKind(npc)) {
    case 'fetch':
      return `Find ${npc.fetchName ?? 'the lost keepsake'} somewhere on this floor and bring it back.`;
    case 'rescue':
      return `Free ${npc.prisonerName ?? 'the prisoner'}: clear the guards around them, then step up beside them.`;
    case 'flawless':
      return `Slay the ${targetName(npc)}. If it never lands a hit on you, take both rewards.`;
    case 'gather':
      return `Find the ${npc.gatherNeed ?? 3} scattered ${npc.fetchName ?? 'pages'} on this floor (${npc.gathered ?? 0} found).`;
    case 'kindle': {
      const n = npc.kindleIds?.length ?? 3;
      return `Relight the ${n} cold lamps on this floor: stand at each and bump the wall it hangs on.`;
    }
    default:
      return `Slay a ${targetName(npc)} on this floor.`;
  }
}

/** The quest is satisfied right now (fetch is checked against the carrier's bag). */
export function isQuestDone(npc: NpcQuest, floor: DungeonFloor, bag: Item[]): boolean {
  switch (questKind(npc)) {
    case 'fetch':
      return bag.some((i) => i.questId === npc.id);
    case 'rescue':
      return Boolean(npc.prisonerFreed);
    case 'gather':
      return (npc.gathered ?? 0) >= (npc.gatherNeed ?? 3);
    case 'kindle':
      return kindleLeft(npc, floor) === 0;
    default:
      return npc.completed || !floor.enemies.some((e) => e.kind === npc.targetKind && e.hp > 0 && (!npc.targetId || e.id === npc.targetId));
  }
}

/** Accepting: mark accepted and settle anything already done. Returns the giver's line. */
export function acceptQuest(npc: NpcQuest, floor: DungeonFloor, bag: Item[]): string {
  npc.accepted = true;
  if (isQuestDone(npc, floor, bag)) npc.completed = true;
  return npc.completed
    ? `${npc.npcName}: "You've already done it! Choose your reward."`
    : `${npc.npcName}: "${questGoalText(npc)}"`;
}

/** A foe died: settles slay/flawless quests. Returns a log line when it mattered. */
export function questOnKill(floor: DungeonFloor, enemy: Enemy): string | null {
  const npc = floor.questNpc;
  if (!npc || npc.completed || npc.rewardClaimed) return null;
  const k = questKind(npc);
  if (k !== 'slay' && k !== 'flawless') return null;
  if (enemy.kind !== npc.targetKind || (npc.targetId && enemy.id !== npc.targetId)) return null;
  npc.completed = true;
  if (k === 'flawless' && !npc.flawlessBroken) return `Flawless! The ${enemy.name} never touched you. Return to ${npc.npcName} for both prizes.`;
  return `You slew the ${enemy.name}! Return to ${npc.npcName} for your reward.`;
}

/** The hero took a hit from `source`: a flawless duel is broken if it came from the duel target. */
export function questOnHeroHit(floor: DungeonFloor, source: string, attackerId?: string): string | null {
  const npc = floor.questNpc;
  if (!npc || questKind(npc) !== 'flawless' || npc.completed || npc.flawlessBroken) return null;
  const target = floor.enemies.find((e) => e.hp > 0 && (npc.targetId ? e.id === npc.targetId : e.kind === npc.targetKind));
  if (!target || (attackerId !== undefined ? target.id !== attackerId : target.name !== source)) return null;
  npc.flawlessBroken = true;
  return `The ${target.name} drew blood. ${npc.npcName}'s flawless prize is lost, but slaying it still earns a reward.`;
}

/** Kindle: how many of the quest's lamps are still cold. */
export function kindleLeft(npc: NpcQuest, floor: DungeonFloor): number {
  const ids = new Set(npc.kindleIds ?? []);
  return (floor.sconces ?? []).filter((s) => ids.has(s.id) && !s.lit).length;
}

/** After a hero acts or picks something up: fetch, rescue, gather and kindle progress. Returns a log line when it changed. */
export function questOnStep(floor: DungeonFloor, hx: number, hy: number, bag: Item[]): string | null {
  const npc = floor.questNpc;
  if (!npc || npc.rewardClaimed) return null;
  const k = questKind(npc);
  if (k === 'gather') {
    // pieces are taken from whoever finds them, so a party never has to pool them in one bag
    let got = 0;
    for (let i = bag.length - 1; i >= 0; i--) {
      if (bag[i].questId !== npc.id) continue;
      got += Math.max(1, bag[i].quantity ?? 1);
      bag.splice(i, 1);
    }
    if (!got) return null;
    const need = npc.gatherNeed ?? 3;
    npc.gathered = Math.min(need, (npc.gathered ?? 0) + got);
    const name = npc.fetchName ?? 'pages';
    if (npc.gathered >= need) {
      if (npc.accepted) npc.completed = true;
      return `That's all ${need} ${name}! Bring them to ${npc.npcName}.`;
    }
    return `Found one of the ${name} (${npc.gathered}/${need}).`;
  }
  if (k === 'kindle') {
    if (npc.completed || !npc.kindleIds?.length) return null;
    if (kindleLeft(npc, floor) > 0) return null;
    npc.completed = true;
    return npc.accepted ? `Every lamp ${npc.npcName} asked for burns again. Go and tell them.` : null;
  }
  if (k === 'rescue' && !npc.prisonerFreed && npc.prisonerX !== undefined && npc.prisonerY !== undefined) {
    if (chebyshev(hx, hy, npc.prisonerX, npc.prisonerY) > 1) return null;
    const px = npc.prisonerX;
    const py = npc.prisonerY;
    const guarded = floor.enemies.some((e) => e.hp > 0 && !e.isAlly && chebyshev(e.x, e.y, px, py) <= 3);
    if (guarded) return null;
    npc.prisonerFreed = true;
    if (npc.accepted) npc.completed = true;
    return `You strike off ${npc.prisonerName ?? 'the prisoner'}'s shackles! Tell ${npc.npcName}.`;
  }
  if (k === 'fetch' && npc.accepted && !npc.completed && bag.some((i) => i.questId === npc.id)) {
    npc.completed = true;
    return `You found ${npc.fetchName ?? 'the keepsake'}! Bring it to ${npc.npcName}.`;
  }
  return null;
}

/** What claiming pays out: the chosen item, or both after a flawless duel. Fetch hands the keepsake back. */
export function claimQuest(npc: NpcQuest, choice: 'weapon' | 'armor', bag: Item[], quickslots?: (string | null)[]): Item[] {
  npc.rewardClaimed = true;
  if (questKind(npc) === 'fetch') {
    const i = bag.findIndex((it) => it.questId === npc.id);
    if (i >= 0) {
      const [item] = bag.splice(i, 1);
      if (quickslots) for (let slot = 0; slot < quickslots.length; slot++) if (quickslots[slot] === item.id) quickslots[slot] = null;
    }
  }
  // copies: what the hero does to the item must not reach the quest's own record, which a save would part from it
  if (questKind(npc) === 'flawless' && !npc.flawlessBroken) return [structuredClone(npc.rewardWeapon), structuredClone(npc.rewardArmor)];
  return [structuredClone(choice === 'weapon' ? npc.rewardWeapon : npc.rewardArmor)];
}
