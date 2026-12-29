/**
 * The chronicle: what a run is remembered by. One small, versioned record inside the run's own state, filled from the
 * event stream both engines already emit plus one tick a turn. Counters and firsts only, never a turn-by-turn log, so it
 * stays a few hundred bytes however long the run is.
 *
 * It decides nothing by itself. `runDeeds` reads it (and what the floors already remember) as a list of deeds, which
 * endings.ts weighs, runRecord.ts files away and deathReport.ts quotes. Everything here is a pure function of play: no
 * clock, no storage, no random draw, so a replayed run writes the same chronicle.
 */
import { hungerStage } from './hunger';
import { effectiveStance, isGuttering } from './light';
import { hashSeed } from './rng';
import { sanityOf } from './sanity';
import type { DungeonFloor, Hero, Item, SimEvent } from './types';

export const CHRONICLE_VERSION = 1;

/** Things a run did that say something about it. Counted; floors add the ones they keep themselves (`runDeeds`). */
export type DeedId =
  // giving light back
  | 'sconce' | 'vigil_lamp' | 'ritual' | 'wick_shrine' | 'black_hearth' | 'avenues_lit' | 'explorer' | 'rescue'
  // keeping company with the dark
  | 'veiled_door' | 'veiled_shrine' | 'veiled_peddler' | 'singing_stone' | 'dark_reading' | 'gloam_mark' | 'deep_echo'
  | 'hollow_met' | 'whisper_crack' | 'blood_niche' | 'walked_dark'
  // laying it to rest
  | 'choir_circle' | 'kept_flame' | 'lair_terror' | 'story_ended' | 'last_verse' | 'undone_guardian'
  // told in the summary, weighed by nothing
  | 'legacy' | 'secret_chamber' | 'echo';

export interface ChronicleNote {
  id: DeedId;
  depth: number;
  turn: number;
}

export interface Chronicle {
  v: number;
  /** The hero's own name: the class is what they are, this is who. */
  name: string;
  deeds: Partial<Record<DeedId, number>>;
  /** The first time each deed was done, in order. */
  firsts: ChronicleNote[];
  /** Foes this hero felled, by kind. */
  kills: Record<string, number>;
  /** Foes whose marked attack this hero has walked out of: the bestiary writes the counter down after this. */
  dodged: string[];
  /** Worn properties that have done something (affix ids). */
  gear: string[];
  goldSpent: number;
  /** Turns with a mind below 60 / below 20, in bad light, with the torch out on purpose, and with it burnt out. */
  frayed: number;
  fractured: number;
  dark: number;
  doused: number;
  guttered: number;
  sanityLow: number;
  /** Lowest sanity on each floor, last 30 floors. */
  sanityByFloor: [depth: number, low: number][];
  /** Rare gear picked up, by name, first 10. */
  finds: string[];
}

const FIRST = ['Ansel', 'Berit', 'Cael', 'Dorrin', 'Edda', 'Fenn', 'Gisla', 'Hale', 'Isolt', 'Joren', 'Kestrel', 'Liesel', 'Maren', 'Nils', 'Orla', 'Perrin', 'Quill', 'Runa', 'Sabe', 'Tove', 'Ulric', 'Vesna', 'Wren', 'Yorick', 'Zofia', 'Aldous', 'Brida', 'Corvin', 'Dagny', 'Emeric'];
const LAST = ['Ashdown', 'Bellwether', 'Candlish', 'Dray', 'Emberley', 'Farrow', 'Greaves', 'Hollin', 'Ironmonger', 'Kettering', 'Lampwright', 'Marrow', 'Nightingale', 'Oakes', 'Pike', 'Quarry', 'Rushlight', 'Sallow', 'Tallowby', 'Underhill', 'Vane', 'Wickham', 'Yarrow', 'Cinderford', 'Thorne'];

/** Who went down this time. The same run always has the same name. */
export function heroNameFor(key: string): string {
  const h = hashSeed(`name:${key}`) >>> 0;
  return `${FIRST[h % FIRST.length]} ${LAST[Math.floor(h / FIRST.length) % LAST.length]}`;
}

export function newChronicle(nameKey: string): Chronicle {
  return {
    v: CHRONICLE_VERSION, name: heroNameFor(nameKey), deeds: {}, firsts: [], kills: {}, dodged: [], gear: [],
    goldSpent: 0, frayed: 0, fractured: 0, dark: 0, doused: 0, guttered: 0, sanityLow: 100, sanityByFloor: [], finds: [],
  };
}

const count = (v: unknown): number => (typeof v === 'number' && Number.isFinite(v) && v > 0 ? Math.floor(v) : 0);
const words = (v: unknown, max: number): string[] => (Array.isArray(v) ? v.filter((x): x is string => typeof x === 'string').slice(0, max) : []);
const counts = (v: unknown): Record<string, number> =>
  v && typeof v === 'object' && !Array.isArray(v) ? Object.fromEntries(Object.entries(v).map(([k, n]) => [k, count(n)] as const).filter(([, n]) => n > 0)) : {};

/** Read a saved chronicle: a missing one (a run from before it) starts now, a damaged field starts empty. */
export function migrateChronicle(raw: unknown, nameKey: string): Chronicle {
  const base = newChronicle(nameKey);
  if (!raw || typeof raw !== 'object') return base;
  const r = raw as Partial<Chronicle>;
  return {
    ...base,
    name: typeof r.name === 'string' && r.name ? r.name.slice(0, 40) : base.name,
    deeds: counts(r.deeds),
    firsts: (Array.isArray(r.firsts) ? r.firsts : []).filter((n) => n && typeof n.id === 'string' && Number.isFinite(n.depth) && Number.isFinite(n.turn)).slice(0, 40),
    kills: counts(r.kills),
    dodged: words(r.dodged, 80),
    gear: words(r.gear, 80),
    goldSpent: count(r.goldSpent), frayed: count(r.frayed), fractured: count(r.fractured), dark: count(r.dark),
    doused: count(r.doused), guttered: count(r.guttered),
    sanityLow: typeof r.sanityLow === 'number' ? Math.max(0, Math.min(100, r.sanityLow)) : 100,
    sanityByFloor: (Array.isArray(r.sanityByFloor) ? r.sanityByFloor : []).filter((p) => Array.isArray(p) && p.length === 2 && p.every(Number.isFinite)).slice(-30) as [number, number][],
    finds: words(r.finds, 10),
  };
}

export function noteDeed(ch: Chronicle, id: DeedId, at: { depth: number; turn: number }): void {
  const n = ch.deeds[id] ?? 0;
  ch.deeds[id] = Math.min(999, n + 1);
  if (n === 0) ch.firsts.push({ id, depth: at.depth, turn: at.turn });
}

export function noteKill(ch: Chronicle | undefined, kind: string): void {
  if (ch) ch.kills[kind] = Math.min(9999, (ch.kills[kind] ?? 0) + 1);
}

export function noteFind(ch: Chronicle | undefined, name: string): void {
  if (ch && ch.finds.length < 10 && !ch.finds.includes(name)) ch.finds.push(name);
}

const ROOM_DEED: Partial<Record<string, DeedId>> = {
  wick_shrine: 'wick_shrine', black_hearth: 'black_hearth', choir_circle: 'choir_circle', eternal_flame: 'kept_flame', singing_stone: 'singing_stone',
  veiled_door: 'veiled_door', veiled_shrine: 'veiled_shrine', veiled_peddler: 'veiled_peddler',
};

/** Read one event into the chronicle. `floor` is the floor it happened on. */
export function observe(ch: Chronicle, ev: SimEvent, floor: DungeonFloor | undefined, turn: number): void {
  const at = { depth: floor?.depth ?? 1, turn };
  switch (ev.type) {
    case 'sconce_lit': {
      const lamp = floor?.sconces?.find((s) => s.x === ev.wx && s.y === ev.wy);
      noteDeed(ch, lamp?.vigil ? 'vigil_lamp' : 'sconce', at);
      break;
    }
    case 'strange_used': {
      const deed = ROOM_DEED[ev.room];
      if (deed) noteDeed(ch, deed, at);
      break;
    }
    case 'spectral_read':
      noteDeed(ch, 'gloam_mark', at);
      break;
    case 'sign_read':
      if (ev.by === 'dark' || ev.by === 'fray') noteDeed(ch, 'dark_reading', at);
      break;
    case 'echo':
      noteDeed(ch, 'echo', at);
      break;
    case 'discovery':
      if (ev.entry.startsWith('deep_echo')) noteDeed(ch, 'deep_echo', at);
      break;
    case 'hollow_stir':
      if (ev.phase === 'stalk') noteDeed(ch, 'hollow_met', at);
      break;
    case 'legacy_met':
      noteDeed(ch, 'legacy', at);
      break;
    case 'transaction':
      if (ev.kind !== 'sell') ch.goldSpent += Math.max(0, Math.round(ev.gold));
      break;
    case 'telegraph_evaded': {
      const kind = floor?.enemies.find((e) => e.id === ev.enemyId)?.kind;
      if (kind && !ch.dodged.includes(kind)) ch.dodged.push(kind);
      break;
    }
    case 'gear_trigger':
      if (!ch.gear.includes(ev.affix) && ch.gear.length < 80) ch.gear.push(ev.affix);
      break;
  }
}

/** Once a turn for the hero: how the light and the mind stand. */
export function tickChronicle(ch: Chronicle, hero: Hero, floor: DungeonFloor): void {
  const sanity = Math.round(sanityOf(hero));
  if (sanity < 60) ch.frayed++;
  if (sanity < 20) ch.fractured++;
  if ((hero.darkTurns ?? 0) > 0) ch.dark++;
  if (isGuttering(hero)) ch.guttered++;
  else if (effectiveStance(hero) === 'doused') ch.doused++;
  ch.sanityLow = Math.min(ch.sanityLow, sanity);
  const last = ch.sanityByFloor[ch.sanityByFloor.length - 1];
  if (last && last[0] === floor.depth) last[1] = Math.min(last[1], sanity);
  else {
    ch.sanityByFloor.push([floor.depth, sanity]);
    if (ch.sanityByFloor.length > 30) ch.sanityByFloor.shift();
  }
}

/** Turns in the dark by choice that count as having walked there once. */
export const WALKED_DARK_TURNS = 60;

/** The parts of a solo or co-op run that deeds are read from. */
export interface DeedSource {
  chronicle?: Chronicle;
  floors: Record<number, DungeonFloor>;
  config?: { challenges?: readonly string[] };
  runStats?: { rescues?: number; bossCounterplays?: string[] };
}

/**
 * Everything the run did that is worth weighing. What floors already remember (a finished room, a lair cleared, a quest
 * paid) is read from them, so it is right even for a run saved before the chronicle existed.
 */
export function runDeeds(state: DeedSource): Partial<Record<DeedId, number>> {
  const ch = state.chronicle;
  const out: Partial<Record<DeedId, number>> = { ...(ch?.deeds ?? {}) };
  const add = (id: DeedId, n: number) => { if (n > 0) out[id] = (out[id] ?? 0) + n; };
  const set = (id: DeedId, n: number) => { if (n > 0) out[id] = Math.max(out[id] ?? 0, n); };
  const floors = Object.values(state.floors ?? {}).filter(Boolean);
  set('ritual', floors.reduce((n, f) => n + (f.rituals ?? []).filter((r) => r.done).length, 0));
  set('lair_terror', floors.filter((f) => f.chamber?.defeated).length);
  set('secret_chamber', floors.filter((f) => f.chamber?.entered).length);
  set('story_ended', floors.reduce((n, f) => n + (f.stories ?? []).filter((s) => s.room?.done).length, 0));
  set('avenues_lit', floors.filter((f) => f.questNpc?.kind === 'kindle' && f.questNpc.rewardClaimed).length);
  set('last_verse', floors.filter((f) => f.questNpc?.kind === 'gather' && f.questNpc.rewardClaimed).length);
  set('explorer', floors.filter((f) => f.explorer?.state === 'helped').length);
  set('rescue', state.runStats?.rescues ?? 0);
  set('undone_guardian', new Set([...(state.runStats?.bossCounterplays ?? []), ...floors.flatMap((f) => (f.bossDefeated ? f.bossCounterplays ?? [] : []))]).size);
  for (const f of floors) if (f.wayside?.used && (f.wayside.kind === 'whisper_crack' || f.wayside.kind === 'blood_niche')) add(f.wayside.kind, 1);
  set('walked_dark', Math.floor((ch?.doused ?? 0) / WALKED_DARK_TURNS));
  return out;
}

/** What a hero was carrying in the way of needs when it mattered (deathReport.ts). */
export function needsOf(hero: Hero): { torch: 'burning' | 'low' | 'doused' | 'out'; sanity: number; hungry: boolean; healing: Item[] } {
  const stance = effectiveStance(hero);
  return {
    torch: isGuttering(hero) ? 'out' : stance === 'doused' ? 'doused' : stance === 'low' ? 'low' : 'burning',
    sanity: Math.round(sanityOf(hero)),
    hungry: hungerStage(hero) === 'starving',
    healing: hero.inventory.filter((i) => i.templateId === 'potion_healing' && i.identified),
  };
}
