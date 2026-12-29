import { addFuel, torchFuel } from '../light';
import type { DungeonFloor, Enemy, Hero } from '../types';

export function awardXP(hero: Hero, amount: number, onLevel: () => void): void {
  if (amount <= 0) return;
  hero.exp += amount;
  while (hero.exp >= hero.expToNext) {
    hero.exp -= hero.expToNext;
    hero.level++;
    hero.maxHp += 5;
    hero.hp = Math.min(hero.maxHp, hero.hp + 5);
    hero.attackSkill++;
    hero.defenseSkill++;
    hero.expToNext = 5 + hero.level * 5;
    hero.talentPoints++;
    onLevel();
  }
}

export function disturbSleeper(floor: DungeonFloor, enemyId: string): void {
  const quiet = floor.sleepers?.quiet;
  if (quiet && !quiet.claimed && quiet.guards.includes(enemyId)) quiet.disturbed = true;
}

export function checkSleepers(floor: DungeonFloor): void {
  const quiet = floor.sleepers?.quiet;
  if (!quiet || quiet.claimed || quiet.disturbed) return;
  const allAsleep = quiet.guards.every((id) =>
    floor.enemies.some((enemy) => enemy.id === id && enemy.hp > 0 && !enemy.isAlly
      && !enemy.alerted && enemy.aiState === 'sleeping'));
  if (!allAsleep) quiet.disturbed = true;
}

export function claimQuietXP<T extends Hero>(floor: DungeonFloor, itemId: string, picker: Hero, recipients: T[],
  killXP: (enemy: Enemy) => number, grant: (hero: T, amount: number) => void): void {
  const quiet = floor.sleepers?.quiet;
  if (!quiet || quiet.prize !== itemId || quiet.claimed) return;
  checkSleepers(floor);
  quiet.claimed = true;
  if (quiet.disturbed || !(picker.sneaking || (picker.torchStance === 'doused' && torchFuel(picker) > 0))) return;

  const guards = floor.enemies.filter((enemy) => quiet.guards.includes(enemy.id));
  for (const hero of recipients) {
    const availableXP = guards.reduce((total, enemy) => total + (hero.level <= enemy.maxLvl ? killXP(enemy) : 0), 0);
    const credit = Math.min(availableXP, Math.floor(hero.expToNext / 5));
    if (credit <= 0) continue;
    quiet.credit[hero.id] = credit;
    grant(hero, credit);
  }
}

export function deductQuietXP(floor: DungeonFloor, enemy: Enemy, hero: Hero, amount: number): number {
  const quiet = floor.sleepers?.quiet;
  if (!quiet || !quiet.guards.includes(enemy.id)) return amount;
  const balance = quiet.credit[hero.id];
  const deduction = typeof balance === 'number' ? Math.min(amount, balance) : 0;
  if (deduction > 0) quiet.credit[hero.id] -= deduction;
  return amount - deduction;
}

export type ExpeditionUpgrade = NonNullable<Hero['expeditionUpgrade']>['choice'];
export const EXPEDITION_OIL_COST = 15;
export const EXPEDITION_UPGRADES = {
  light: { name: 'Leave a Light', detail: 'Leave a flare on your tile for four turns.' },
  shield: { name: 'Burn Brighter', detail: 'Spend 15 oil to gain 4 extra shielding.' },
} as const;

export function applyExpeditionUpgrade(floor: DungeonFloor, hero: Hero, action: 'brace' | 'shield',
  log: (message: string) => void): void {
  const upgrade = hero.expeditionUpgrade;
  if (floor.depth !== 5 || floor.branch || !upgrade || upgrade.used) return;
  if (action !== (hero.heroClass === 'cleric' ? 'shield' : 'brace')) return;
  if (upgrade.choice === 'shield') {
    if (torchFuel(hero) < EXPEDITION_OIL_COST) return;
    addFuel(hero, -EXPEDITION_OIL_COST);
    hero.shield += 4;
    log('Burn Brighter grants 4 extra shielding for 15 oil.');
  } else {
    (floor.flares ??= []).push({ x: hero.x, y: hero.y, turns: 4 });
    log('Leave a Light kindles a flare.');
  }
  upgrade.used = true;
}
