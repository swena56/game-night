/**
 * How a run can end well. Six conclusions, each of them the answer to what the hero did with the light on the way down.
 *
 * Canon (worldLore.ts, discoveryLore.ts): the Crown is the Heart of the First Flame, cut out and set in gold. The flame
 * was the deep's memory. The Wick put out the lamps, the Choir went down to sing the thing at the bottom to sleep, the
 * Nine each found part of this out and never agreed what to do. The hero is the tenth, and settles it one way:
 *
 *   rekindled   the Wick's answer: give the Heart back and let everything be remembered
 *   long_dark   the Ninth's answer: give it to the forgotten, and stay with them
 *   last_verse  the Choir's answer: break it, so nothing is held here any more
 *   tenth_watch nobody's yet: one small lamp and somebody to mind it, light and dark both
 *   homecoming  climb the whole way back with it: the first of the ten to come home
 *   daylight    take it and go; the question stays below
 *
 * Which of the first four the deep will accept is worked out from deeds (`lean`), never from a menu: the last screen only
 * offers the one the run has earned, beside leaving and climbing. Every deed is capped, so no single act, early or late,
 * decides it, and any leaning can be outweighed by what is done afterwards. Nothing shows the player a score; the deep
 * remarks on it once a region (`leanWhisper`).
 */
import { runDeeds, type DeedId, type DeedSource } from './chronicle';
import { TileType, type DungeonFloor } from './types';

export type EndingId = 'rekindled' | 'long_dark' | 'last_verse' | 'tenth_watch' | 'homecoming' | 'daylight';
export type Lean = 'flame' | 'dark' | 'rest' | 'balance';
/** What the hero does with the Crown: go, give it back, or climb (which ends at the surface). */
export type CrownChoice = 'leave' | 'return';

/** What each deed says, how much, and the most it can say in one run. */
export const DEED_WEIGHT: Partial<Record<DeedId, { way: 'flame' | 'dark' | 'rest'; each: number; cap: number }>> = {
  sconce: { way: 'flame', each: 0.15, cap: 2 },
  vigil_lamp: { way: 'flame', each: 1.5, cap: 3 },
  ritual: { way: 'flame', each: 1.5, cap: 3 },
  wick_shrine: { way: 'flame', each: 2.5, cap: 2.5 },
  black_hearth: { way: 'flame', each: 2.5, cap: 2.5 },
  avenues_lit: { way: 'flame', each: 2, cap: 2 },
  explorer: { way: 'flame', each: 1, cap: 1 },
  rescue: { way: 'flame', each: 1, cap: 1 },
  veiled_door: { way: 'dark', each: 2, cap: 4 },
  veiled_shrine: { way: 'dark', each: 3, cap: 3 },
  veiled_peddler: { way: 'dark', each: 3, cap: 3 },
  singing_stone: { way: 'dark', each: 2, cap: 2 },
  dark_reading: { way: 'dark', each: 1, cap: 3 },
  gloam_mark: { way: 'dark', each: 0.5, cap: 3 },
  deep_echo: { way: 'dark', each: 1, cap: 3 },
  hollow_met: { way: 'dark', each: 1, cap: 2 },
  whisper_crack: { way: 'dark', each: 1.5, cap: 3 },
  blood_niche: { way: 'dark', each: 1.5, cap: 3 },
  walked_dark: { way: 'dark', each: 1, cap: 4.5 },
  choir_circle: { way: 'rest', each: 3, cap: 3 },
  kept_flame: { way: 'rest', each: 2, cap: 2 },
  // fights a good player wins anyway: they count, but never settle it
  lair_terror: { way: 'rest', each: 1.5, cap: 3 },
  story_ended: { way: 'rest', each: 2, cap: 6 },
  last_verse: { way: 'rest', each: 3, cap: 3 },
  undone_guardian: { way: 'rest', each: 0.5, cap: 1.5 },
};

/** Below this the deep has no opinion of you. */
export const LEAN_MIN = 5;
/** Light and dark both past this, and close together, is a balance. */
export const BALANCE_MIN = 4;
export const BALANCE_GAP = 3;

export function leanings(state: DeedSource): Record<'flame' | 'dark' | 'rest', number> {
  const out = { flame: 0, dark: 0, rest: 0 };
  for (const [id, n] of Object.entries(runDeeds(state)) as [DeedId, number][]) {
    const w = DEED_WEIGHT[id];
    if (w) out[w.way] += Math.min(w.cap, n * w.each);
  }
  return out;
}

/** What the run has added up to so far, or null while it is still anybody's. */
export function leanOf(state: DeedSource): Lean | null {
  const l = leanings(state);
  const both = Math.min(l.flame, l.dark);
  if (both >= BALANCE_MIN && Math.abs(l.flame - l.dark) <= BALANCE_GAP && l.flame + l.dark > l.rest * 1.5) return 'balance';
  // ties fall to the rarer way, so that a tie is never settled by table order
  const top = Math.max(l.flame, l.dark, l.rest);
  if (top < LEAN_MIN) return null;
  return l.rest === top ? 'rest' : l.dark === top ? 'dark' : 'flame';
}

const LEAN_ENDING: Record<Lean, EndingId> = { flame: 'rekindled', dark: 'long_dark', rest: 'last_verse', balance: 'tenth_watch' };

/** Only a full descent reaches the place the Heart was cut from. A shorter run brings its Crown home and that is that. */
export function canReturnHeart(maxDepth: number): boolean {
  return maxDepth >= 25;
}

export function endingFor(state: DeedSource & { ascending?: boolean }, maxDepth: number, choice: CrownChoice): EndingId {
  if (state.ascending) return 'homecoming';
  const lean = choice === 'return' && canReturnHeart(maxDepth) ? leanOf(state) : null;
  return lean ? LEAN_ENDING[lean] : 'daylight';
}

export interface EndingDef {
  id: EndingId;
  title: string;
  icon: string;
  /** Under the title. */
  epigraph: string;
  /** The scene, a line at a time. */
  scene: readonly string[];
  /** How the journal remembers it. */
  memory: string;
  /** What happens to the light in the room as it plays (scene.ts, sound.ts). */
  mood: 'dawn' | 'night' | 'still' | 'ember' | 'gold';
  color: string;
}

export const ENDINGS: Record<EndingId, EndingDef> = {
  rekindled: {
    id: 'rekindled', title: 'The Lamps Relit', icon: '🔥', color: '#ffb347', mood: 'dawn',
    epigraph: 'What the dark takes, the light remembers.',
    scene: [
      'You set the Crown in the hollow it was cut from, and it fits.',
      'The gold runs off it like water. Then the first lamp catches, and the one above it, and the one above that.',
      'All the way up the shaft people stop where they stand, and say their own names out loud.',
    ],
    memory: 'You gave the Heart back whole. The lamps lit from the bottom up, in the order they had been put out.',
  },
  long_dark: {
    id: 'long_dark', title: 'The Long Dark', icon: '🌑', color: '#8ea2d8', mood: 'night',
    epigraph: 'It looked the way people look at a lit window.',
    scene: [
      'You set your torch down on the stone, and step away from it with open hands.',
      'They come in from the edges, very tall, in no hurry. You hold out the Heart, and they pass it from one to the next.',
      'Each of them has a face for as long as they are holding it. After a while it comes round to you.',
    ],
    memory: 'You gave the Heart to the ones who had been forgotten, and stayed to see that it went round.',
  },
  last_verse: {
    id: 'last_verse', title: 'The Song Finished', icon: '⭕', color: '#d9d4c7', mood: 'still',
    epigraph: 'Sleep, for we remember you.',
    scene: [
      'You bring the Crown down on the edge of the rock. It breaks along the cracks it already had.',
      'Every oath sworn by it lets go. In the Gaol the guards lean their spears on the wall, and lie down.',
      'There is a tune in the stone. It has been stuck on one line for a very long time. It finishes.',
    ],
    memory: 'You broke the Heart, and nothing down there is held to its post any more. It is only a hole in the ground now, and quiet.',
  },
  tenth_watch: {
    id: 'tenth_watch', title: 'The Tenth Watch', icon: '🕯️', color: '#f2c98a', mood: 'ember',
    epigraph: 'So the deep would always see a light above it.',
    scene: [
      'You set the Heart back, and cup your hands around it until it burns low.',
      'Enough to be seen by. Not enough to climb toward. The dark comes up to the edge of it and sits down.',
      'Somebody will have to mind it. There is a stool by the wall, and it is about your height.',
    ],
    memory: 'You kept the Heart burning low, with the dark for company. Somebody has to trim it. For now that is you.',
  },
  homecoming: {
    id: 'homecoming', title: 'The Tenth Comes Home', icon: '🌅', color: '#ffe3a0', mood: 'gold',
    epigraph: 'Someone should be on the stair.',
    scene: [
      'The last step is lower than the others. You had forgotten that.',
      'Nine sets of tools were left at the Threshold for whoever came next. You put yours down beside them, and pick the lantern up again.',
      'Outside it is morning, and the thing in your arms is only as bright as the day.',
    ],
    memory: 'Ten went down, and one walked out again by the way it came in, with the Heart in its arms.',
  },
  daylight: {
    id: 'daylight', title: 'Daylight', icon: '🌤️', color: '#cfe0ee', mood: 'gold',
    epigraph: 'Nobody asked what was still down there.',
    scene: [
      'You take what you came for, and you go.',
      'It is heavier than it looks, and it is warm on one side, the side that faces down.',
      'For years afterwards you will wake at night sure that something is counting the stairs.',
    ],
    memory: 'You came out alive with the Crown under your arm. What it was cut from is still down there.',
  },
};
export const ENDING_IDS = Object.keys(ENDINGS) as EndingId[];
export const isEndingId = (v: unknown): v is EndingId => typeof v === 'string' && v in ENDINGS;

/** The scene of a shorter expedition: it found a crown, and it was not the whole of the story. */
export const SHORT_ROAD: Pick<EndingDef, 'title' | 'epigraph' | 'scene' | 'memory'> = {
  title: 'A Shorter Road',
  epigraph: 'The stair went on. You did not.',
  scene: [
    'You take what you came for, and you go.',
    'Behind you the stair keeps on down, further than your light does.',
    'You tell people it was the bottom. It is easier than telling them how it felt to stop.',
  ],
  memory: 'You came home early with a crown to show for it. The stair went on without you.',
};

export function endingScene(id: EndingId, maxDepth: number): EndingDef {
  return id === 'daylight' && !canReturnHeart(maxDepth) ? { ...ENDINGS.daylight, ...SHORT_ROAD } : ENDINGS[id];
}

/** What giving the Crown back feels like, on the last screen. It says what the hero has become, not what comes of it. */
export const RETURN_OFFER: Record<Lean, string> = {
  flame: 'There is a hollow in the rock the size of the Crown. Every lamp you lit on the way down seems to be waiting on what you do next.',
  dark: 'There is a hollow in the rock the size of the Crown. At the edge of your light, people you nearly recognise are standing very still.',
  rest: 'There is a hollow in the rock, and its edge is sharp. You have been laying things to rest all the way down. One is left.',
  balance: 'There is a hollow in the rock the size of the Crown. You have learned to see by it and to see without it, and your hands are quite steady.',
};
export const NO_RETURN = 'There is a hollow in the rock the size of the Crown. You look at it for some time. Nothing you have done down here tells you what it is for.';

/** One line on arriving in a new region, for a hero the deep has begun to form a view of. */
export const LEAN_WHISPER: Record<Lean, readonly string[]> = {
  flame: ['Your torch leans forward, as if something below were drawing breath.', 'Far behind you, one of the lamps you lit is still burning. You are somehow sure of it.', 'The cold sconces here tick faintly, like metal warming.'],
  dark: ['The dark here makes room for you, politely.', 'You have stopped counting your own footsteps. Something else has not.', 'For a moment you could find your way with your eyes shut.'],
  rest: ['It is quieter behind you than it was when you came through.', 'A tune goes by in the stone, one line of it, over and over. You very nearly know the next.', 'Somewhere above, something that has been standing for years has sat down.'],
  balance: ['Your shadow and your light seem to have come to an arrangement.', 'The flame burns low and does not mind. Neither do you.', 'You catch yourself walking along the exact edge of the torchlight.'],
};

export function leanWhisper(state: DeedSource, regionIndex: number): string | null {
  const lean = leanOf(state);
  if (!lean) return null;
  const lines = LEAN_WHISPER[lean];
  return lines[Math.max(0, regionIndex - 1) % lines.length];
}

/** The room itself takes part: which lamps burn on the last floor once it is over. Safe to run twice. */
export function settleEndingFloor(floor: DungeonFloor | undefined, id: EndingId): void {
  if (!floor) return;
  if (id === 'rekindled') for (const s of floor.sconces ?? []) s.lit = true;
  if (id === 'long_dark') for (const s of floor.sconces ?? []) s.lit = false;
  if (id === 'rekindled' || id === 'last_verse' || id === 'tenth_watch') {
    floor.eclipse = false;
    for (const t of floor.tiles) if (t.type === TileType.Lava && t.fire) t.fire = 0;
  }
}
