/**
 * The boss laboratory: one guardian, fought from its door by the real engine and the balance bot, with a chosen build,
 * light and state of mind. The same setup and seed always give the same fight. Used by scripts/bossLab.ts, the encounter
 * tests, and (through `labEngine`) the dev panel.
 */
import { GameEngine } from '../core/engine';
import { createItemFromTemplate } from '../core/content';
import { TORCH_MAX } from '../core/light';
import { bossPractice } from '../core/runModes';
import type { EnemyKind, HeroClass, SimEvent } from '../core/types';
import { runBotGame } from './balanceBot';
import { stepsToSafety } from '../core/bossMarks';
import type { TieId } from '../core/encounterTies';

export const LAB_BOSSES: readonly EnemyKind[] = ['mire_sovereign', 'razor_phantom', 'ironclad_colossus', 'sovereign_auric', 'vaelor'];

export interface LabBuild {
  id: string;
  label: string;
  heroClass: HeroClass;
  /** Weapon and armor per boss (stage 0-4). Common shop and floor kit only: no rare find is ever needed. */
  weapon: readonly string[];
  armor: readonly string[];
  ring?: string;
  affixes?: { weapon?: string[]; armor?: string[]; ring?: string[] };
  pack?: { tpl: string; qty?: number }[];
  /** Fights with its own torch out. */
  dark?: boolean;
  sanity?: number;
  /** Fewer supplies than the rest. */
  heals?: number;
}

const HEAVY = ['mace', 'mace', 'war_hammer', 'war_hammer', 'greatsword'];
const BLADE = ['sword', 'longsword', 'longsword', 'runic_blade', 'runic_blade'];
const LIGHT_BLADE = ['dagger', 'sword', 'sai', 'sai', 'runic_blade'];
const PLATE = ['leather_armor', 'mail_armor', 'scale_armor', 'plate_armor', 'plate_armor'];
const SUPPLE = ['studded_jack', 'studded_jack', 'brigandine', 'brigandine', 'scale_armor'];

/** The eight ways to play that the encounters are held to. One modest property each, the kind a run usually finds. */
export const LAB_BUILDS: readonly LabBuild[] = [
  { id: 'heavy', label: 'Heavy melee', heroClass: 'warrior', weapon: HEAVY, armor: PLATE, affixes: { weapon: ['breacher'] } },
  { id: 'guard', label: 'Defensive', heroClass: 'cleric', weapon: BLADE, armor: PLATE, affixes: { armor: ['stalwart'] } },
  { id: 'crit', label: 'Precision and criticals', heroClass: 'duelist', weapon: LIGHT_BLADE, armor: SUPPLE, affixes: { weapon: ['keen_eyed'] } },
  { id: 'ranged', label: 'Ranged', heroClass: 'huntress', weapon: LIGHT_BLADE, armor: SUPPLE, affixes: { armor: ['deflecting'] } },
  { id: 'magic', label: 'Elemental magic', heroClass: 'mage', weapon: ['mages_staff', 'mages_staff', 'mages_staff', 'mages_staff', 'mages_staff'], armor: SUPPLE, pack: [{ tpl: 'wand_frost' }, { tpl: 'wand_fireblast' }], affixes: { armor: ['insulated'] } },
  { id: 'dark', label: 'Darkness', heroClass: 'rogue', weapon: LIGHT_BLADE, armor: SUPPLE, ring: 'ring_gloam', affixes: { weapon: ['gloamforged'], armor: ['umbral'] }, dark: true },
  { id: 'lucid', label: 'High sanity and light', heroClass: 'cleric', weapon: BLADE, armor: PLATE, ring: 'ring_accuracy', affixes: { weapon: ['emberlit'], ring: ['charm_lucid'] } },
  { id: 'thrifty', label: 'Resource-efficient', heroClass: 'warrior', weapon: BLADE, armor: PLATE, heals: 1 },
];

export type LabLight = 'lit' | 'torch_out' | 'dark_arena';

export interface LabSetup {
  /** 0-4, in the order the guardians are met. */
  stage: number;
  build: LabBuild;
  seed: string;
  /** torch_out: the hero's own torch has burned out. dark_arena: that, and every sconce starts cold. */
  light?: LabLight;
  sanity?: number;
  ascension?: number;
  difficulty?: 'normal' | 'hard';
  /** What the run so far is to have meant (encounterTies.ts): a lab hero has no history of its own. */
  ties?: TieId[];
  /** Begin at this stage of the fight. */
  phase?: 1 | 2 | 3;
}

/** A real engine standing at the boss's door. */
export function labEngine(s: LabSetup): GameEngine {
  const eng = new GameEngine({ seed: `BOSSLAB-${s.seed}`, heroClass: s.build.heroClass, difficulty: s.difficulty ?? 'normal', maxDepth: 25, practice: s.stage, ascensionLevel: s.ascension ?? 0 });
  eng.skipStartBoon();
  const hero = eng.state.hero;
  const b = s.build;
  const wear = (slot: 'weapon' | 'armor' | 'ring', tpl: string | undefined) => {
    if (!tpl) return;
    const it = eng.debugWearProperties(slot, b.affixes?.[slot] ?? [], tpl);
    if (slot !== 'ring') it.level = Math.floor((s.stage + 1) / 2);
    hero.strength = Math.max(hero.strength, it.strReq ?? 0);
    if (it.category === 'wand' || it.maxCharges) it.charges = it.maxCharges ?? it.charges;
  };
  wear('weapon', b.weapon[s.stage]);
  wear('armor', b.armor[s.stage]);
  wear('ring', b.ring);
  let n = 0;
  const give = (tpl: string, qty = 1) => hero.inventory.push(createItemFromTemplate(tpl, `lab_${n++}`, { identified: true, quantity: qty }));
  const heals = hero.inventory.find((i) => i.templateId === 'potion_healing');
  if (heals) heals.quantity = b.heals ?? bossPractice(s.stage)!.consumables[0].qty;
  // the class's own tool, which boss practice's fixed kit leaves at home
  const own: Partial<Record<HeroClass, string>> = { huntress: 'spirit_bow', rogue: 'cloak_of_shadows', cleric: 'holy_tome' };
  const tool = own[b.heroClass];
  if (tool && !hero.inventory.some((i) => i.templateId === tool)) give(tool);
  for (const p of b.pack ?? []) give(p.tpl, p.qty);
  for (const i of hero.inventory) if (!eng.state.identifiedTemplates.includes(i.templateId)) eng.state.identifiedTemplates.push(i.templateId);
  hero.sanity = s.sanity ?? b.sanity ?? 100;
  setLabLight(eng, s.light ?? 'lit', b.dark);
  if (s.ties) eng.getFloor().ties = { ids: [...s.ties] };
  if (s.phase === 2 || s.phase === 3) setLabPhase(eng, s.phase);
  eng.debugResync();
  return eng;
}

export function setLabLight(eng: GameEngine, light: LabLight, doused = false): void {
  const hero = eng.state.hero;
  hero.torchFuel = light === 'lit' ? TORCH_MAX : 0;
  hero.torchStance = doused ? 'doused' : 'bright';
  for (const s of eng.getFloor().sconces ?? []) s.lit = light !== 'dark_arena';
}

/** Put the boss on the line of a stage: it enters it on its next turn, exactly as in play. */
export function setLabPhase(eng: GameEngine, phase: 2 | 3): void {
  const boss = eng.getFloor().enemies.find((e) => e.isBoss);
  if (!boss) return;
  boss.bossPhase = (phase - 1) as 1 | 2;
  boss.hp = Math.floor(boss.maxHp * (phase === 2 ? 0.66 : 0.33));
}

export interface LabLine {
  turn: number;
  text: string;
}

export interface LabResult {
  won: boolean;
  died: boolean;
  turns: number;
  /** Boss health left, 0..1. */
  bossLeft: number;
  hpLeft: number;
  taken: number;
  heals: number;
  sanityEnd: number;
  sanityLow: number;
  /** The largest single hit, as a share of max health. */
  biggest: number;
  /** Marked attacks that caught the hero when they were announced, and how many of those could not be walked out of in time. */
  warned: number;
  trapped: number;
  /** Damage taken by source. */
  by: Record<string, number>;
  /** Moves announced, by name. */
  moves: Record<string, number>;
  summons: number;
  /** Most foes besides the boss at once. */
  crowd: number;
  /** Turns the boss could not be hurt. */
  warded: number;
  log: LabLine[];
}

/** blind: plays carefully but never reads the marks on the floor. */
export type LabPolicy = 'careful' | 'strong' | 'blind';

export function bossBout(s: LabSetup, opts: { maxTurns?: number; policy?: LabPolicy; log?: boolean } = {}): LabResult {
  const eng = labEngine(s);
  return bossBoutOn(eng, s, opts);
}

export function bossBoutOn(eng: GameEngine, s: LabSetup, opts: { maxTurns?: number; policy?: LabPolicy; log?: boolean } = {}): LabResult {
  const hero = eng.state.hero;
  const boss = eng.getFloor().enemies.find((e) => e.isBoss)!;
  const out: LabResult = { won: false, died: false, turns: 0, bossLeft: 1, hpLeft: 0, taken: 0, heals: 0, sanityEnd: 0, sanityLow: 100, biggest: 0, warned: 0, trapped: 0, by: {}, moves: {}, summons: 0, crowd: 0, warded: 0, log: [] };
  const seen = new Set(eng.getFloor().enemies.map((e) => e.id));
  const potions = () => hero.inventory.filter((i) => i.templateId === 'potion_healing').reduce((n, i) => n + i.quantity, 0);
  const healsAt = potions();
  const off = eng.events.subscribe((ev: SimEvent) => {
    if (ev.type === 'damage' && ev.targetId === hero.id) {
      out.taken += ev.amount;
      out.biggest = Math.max(out.biggest, ev.amount / hero.maxHp);
      const src = ev.source.replace(/^.*?\((.*)\)$/, '$1');
      out.by[src] = (out.by[src] ?? 0) + ev.amount;
    } else if (ev.type === 'boss_telegraph' && ev.stage === 1 && ev.enemyId === boss.id) {
      const name = ev.label ?? 'charge';
      out.moves[name] = (out.moves[name] ?? 0) + 1;
      // measured as the marks appear: a turn later the count is one short, and calls a fair warning unfair
      const steps = boss.windup ? stepsToSafety(eng.getFloor(), hero, boss.windup.tiles) : 0;
      if (steps > 0) {
        out.warned++;
        if (steps > (boss.windup!.turns ?? 1)) out.trapped++;
      }
    } else if (ev.type === 'log' && opts.log) out.log.push({ turn: eng.state.turn, text: ev.entry.text });
  });
  let last = -1;
  runBotGame(s.seed, s.build.heroClass, s.difficulty ?? 'normal', {
    engine: eng,
    maxTurns: opts.maxTurns ?? 400,
    policy: opts.policy === 'strong' ? 'strong' : 'careful',
    ignoreMarks: opts.policy === 'blind',
    onStep: () => {
      const floor = eng.getFloor();
      if (eng.state.turn === last) return;
      last = eng.state.turn;
      if (s.build.dark && hero.torchStance !== 'doused') eng.setTorchStance('doused');
      out.sanityLow = Math.min(out.sanityLow, hero.sanity ?? 100);
      if (boss.stageWard) out.warded++;
      let crowd = 0;
      for (const e of floor.enemies) {
        if (e.hp <= 0 || e.isAlly || e.id === boss.id) continue;
        crowd++;
        if (!seen.has(e.id)) {
          seen.add(e.id);
          out.summons++;
        }
      }
      out.crowd = Math.max(out.crowd, crowd);
    },
  });
  off();
  out.won = eng.state.status === 'victory';
  out.died = eng.state.status === 'dead';
  out.turns = eng.state.turn;
  out.bossLeft = Math.max(0, boss.hp) / boss.maxHp;
  out.hpLeft = Math.max(0, hero.hp) / hero.maxHp;
  out.heals = healsAt - potions();
  out.sanityEnd = hero.sanity ?? 100;
  return out;
}
