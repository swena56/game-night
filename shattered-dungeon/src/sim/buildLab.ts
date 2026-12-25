/**
 * The build lab: any mix of gear properties, fought through real waves by the real engine, so a dominant or useless
 * one shows up as a number. The same mix, setting and seed always give the same result.
 *
 * One bout is TURNS turns on the test arena against waves of local foes. The hero closes in, swings at whatever is beside it and
 * uses a wand every sixth turn (force and frost by turns). It starts each wave with a little shielding, and in the dark
 * settings it douses its torch as the wave arrives. A killing blow is counted and healed (nobody learns much from a short fight).
 */
import { AFFIX_DEFS, type AffixDef } from '../core/affixData';
import { createItemFromTemplate } from '../core/content';
import { GameEngine } from '../core/engine';
import { chebyshev } from '../core/fov';
import { TORCH_MAX } from '../core/light';
import type { EnemyKind } from '../core/types';

export const TURNS = 60;
export interface Setting {
  id: string;
  dark: boolean;
  sanity: number;
}
/** Light and mind, the two things a hero chooses. */
export const SETTINGS: readonly Setting[] = [
  { id: 'lit, composed', dark: false, sanity: 100 },
  { id: 'lit, frayed', dark: false, sanity: 45 },
  { id: 'dark, composed', dark: true, sanity: 100 },
  { id: 'dark, frayed', dark: true, sanity: 45 },
];
const WAVES: readonly (readonly { kind: EnemyKind; elite?: boolean }[])[] = [
  [{ kind: 'skeleton' }, { kind: 'skeleton' }],
  [{ kind: 'prison_guard', elite: true }],
  [{ kind: 'skeleton' }, { kind: 'gnoll' }, { kind: 'gnoll' }],
  [{ kind: 'shaman' }, { kind: 'skeleton' }],
];

export interface Bout {
  /** Health taken off foes, and off the hero (after shielding), per turn. */
  dealt: number;
  taken: number;
  healed: number;
  falls: number;
  kills: number;
  triggers: number;
  oil: number;
  /** Most triggers seen in one turn. */
  peak: number;
}

/** `look` is called after every turn, for checks. */
export function bout(ids: readonly string[], setting: Setting, seed: string, look?: (eng: GameEngine) => void): Bout {
  const eng = new GameEngine({ seed: `LAB-${seed}`, heroClass: 'warrior', difficulty: 'normal', maxDepth: 25 });
  eng.skipStartBoon();
  eng.debugLoadTestMap(8);
  eng.debugGodMode = true;
  const hero = eng.state.hero;
  Object.assign(hero, { level: 9, strength: 15, maxHp: 58, hp: 58, attackSkill: 18, defenseSkill: 12, talents: {} });
  const of = (slot: AffixDef['slot']) => ids.filter((id) => AFFIX_DEFS.find((d) => d.id === id)?.slot === slot);
  const weapon = eng.debugWearProperties('weapon', of('weapon'), 'sword');
  weapon.enchant = 'blazing';
  eng.debugWearProperties('armor', of('armor'), 'mail_armor');
  eng.debugWearProperties('ring', of('ring'), 'ring_wealth');
  const wand = createItemFromTemplate('wand_magic_missile', 'lab_wand', { identified: true });
  const frost = createItemFromTemplate('wand_frost', 'lab_frost', { identified: true });
  hero.inventory = [wand, frost];
  hero.torchFuel = TORCH_MAX;
  hero.torchStance = setting.dark ? 'doused' : 'bright';

  const out: Bout = { dealt: 0, taken: 0, healed: 0, falls: 0, kills: 0, triggers: 0, oil: 0, peak: 0 };
  let thisTurn = 0;
  eng.events.subscribe((ev) => {
    if (ev.type === 'damage') {
      if (ev.targetId === hero.id) out.taken += ev.amount;
      else out.dealt += Math.max(0, ev.amount);
    } else if (ev.type === 'heal' && ev.targetId === hero.id) out.healed += ev.amount;
    else if (ev.type === 'death' && !ev.isHero) out.kills++;
    else if (ev.type === 'gear_trigger') {
      out.triggers++;
      thisTurn++;
    }
  });
  let wave = 0;
  for (let t = 0; t < TURNS; t++) {
    const floor = eng.getFloor();
    hero.sanity = setting.sanity;
    hero.hunger = 0;
    wand.charges = frost.charges = 3;
    if (!floor.enemies.some((e) => e.hp > 0 && !e.isAlly)) {
      if (setting.dark) {
        hero.torchStance = 'bright';
        eng.waitTurn();
        hero.torchStance = 'doused';
      }
      hero.shield = Math.max(hero.shield, 6);
      for (const f of WAVES[wave % WAVES.length]) eng.debugSpawnEnemyAt(f.kind, hero.x, hero.y - 2, { elite: f.elite ? 'swift' : undefined });
      wave++;
    }
    const foes = floor.enemies.filter((e) => e.hp > 0 && !e.isAlly).sort((a, b) => chebyshev(a.x, a.y, hero.x, hero.y) - chebyshev(b.x, b.y, hero.x, hero.y) || a.hp - b.hp || (a.id < b.id ? -1 : 1));
    const foe = foes[0];
    const hp = hero.hp;
    const taken = out.taken;
    const healed = out.healed;
    const fuel = hero.torchFuel ?? 0;
    thisTurn = 0;
    let acted = false;
    if (t % 6 === 0 && foe) acted = eng.zapItem((t % 12 ? frost : wand).id, foe.x, foe.y);
    if (!acted && foe && chebyshev(foe.x, foe.y, hero.x, hero.y) <= 1) acted = eng.moveOrAct(foe.x - hero.x, foe.y - hero.y);
    // walk up to a foe that keeps its distance, or it would shoot a standing target for the rest of the bout
    if (!acted && foe && chebyshev(foe.x, foe.y, hero.x, hero.y) > 1) {
      const [dx, dy] = [Math.sign(foe.x - hero.x), Math.sign(foe.y - hero.y)];
      acted = eng.moveOrAct(dx, dy) || (dx !== 0 && eng.moveOrAct(dx, 0)) || (dy !== 0 && eng.moveOrAct(0, dy));
    }
    if (!acted) eng.waitTurn();
    // god mode put a fallen hero back on full health
    if (hero.hp > hp - (out.taken - taken) + (out.healed - healed) + 2) out.falls++;
    out.oil += Math.max(0, fuel - (hero.torchFuel ?? 0));
    out.peak = Math.max(out.peak, thisTurn);
    look?.(eng);
    if (hero.torchFuel! < 200) hero.torchFuel = TORCH_MAX;
    if (eng.state.status !== 'playing') break;
  }
  for (const k of ['dealt', 'taken', 'healed', 'triggers', 'oil'] as const) out[k] /= TURNS;
  return out;
}

export function average(bouts: readonly Bout[]): Bout {
  const sum = { ...bouts[0] };
  for (const b of bouts.slice(1)) for (const k of Object.keys(sum) as (keyof Bout)[]) sum[k] = k === 'peak' ? Math.max(sum.peak, b.peak) : sum[k] + b[k];
  for (const k of Object.keys(sum) as (keyof Bout)[]) if (k !== 'peak') sum[k] /= bouts.length;
  return sum;
}

/**
 * How much better a fighter this makes the hero than plain gear does in the same setting: foes fall this much faster
 * times the hero lasts this much longer (healing counts as lasting). 1 = no difference.
 */
export function power(b: Bout, plain: Bout): number {
  const net = (x: Bout) => Math.max(0.15 * plain.taken, x.taken - x.healed);
  return (b.dealt / plain.dealt) * (net(plain) / net(b));
}
