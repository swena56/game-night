/**
 * Meetings: somebody, or something, in the middle of a room that can be answered in more than one way. This file is the
 * definitions, where they may stand and what the run remembers; what each answer does is in actions/meetings.ts, and the
 * window that asks is ui/MeetingModal.tsx, which only ever shows what is written here.
 *
 * Every answer says what it costs and what kind of thing it gives. What it can't be sure of, it says is unsure
 * (`risk`), and what the run will remember, it says will be remembered (`later`). Nothing here kills, and leaving is
 * always free.
 *
 * A run keeps one small record (`Threads`): who has been met, marks left by what was done, and who is due to come
 * back. A mark is only ever one of the words in MARKS, a meeting happens once in a run, and a return can't set up
 * another return, so consequences can't pile up or loop.
 */
import { claimedRooms, usableRooms, arrange, claimedTiles, type StoryDef, type StoryProp } from './worldPlaces';
import { BARGAINS } from './bargains';
import { markUpShop } from './merchantStock';
import { hashSeed, SeededRNG } from './rng';
import { isBossDepth } from './dungeon';
import { CROWDED, oddities } from './sealedWays';
import { TileType, type DungeonFloor, type RegionId } from './types';
import { roomOpenings, tryBlock } from './variety';

export type MeetingId =
  | 'chained_man' | 'cold_camp' | 'procession' | 'counting_engine' | 'unpaid_table' | 'blind_whelp' | 'still_place' | 'lender' | 'thirsty_lamp' | 'cage'
  // these only ever come back for somebody
  | 'freed_man' | 'collector' | 'whelp_grown' | 'seventh_guest' | 'lender_back';

/** Everything a run can remember about what was done. */
export const MARKS = ['freed', 'robbed', 'buried', 'greedy', 'paid', 'fed', 'bound'] as const;
export type Mark = (typeof MARKS)[number];

export interface Threads {
  met: MeetingId[];
  marks: Mark[];
  due: { id: MeetingId; from: number }[];
  /** Depth of the last floor that held one. */
  last?: number;
}
export const newThreads = (): Threads => ({ met: [], marks: [], due: [] });

export interface PlacedMeeting {
  id: MeetingId;
  x: number;
  y: number;
  roomId: number;
  props: StoryProp[];
  /** This one is not what it looks like (chained_man): settled when the floor is made, and it shows. */
  false?: boolean;
  found?: boolean;
  /** The answer that ended it. */
  done?: string;
}

export interface MeetingOption {
  id: string;
  label: string;
  /** What it takes, in plain figures where there are any. */
  costs: string;
  gives: string;
  /** What can't be known beforehand. */
  risk?: string;
  /** The run remembers this one. */
  later?: boolean;
}

export interface MeetingDef {
  id: MeetingId;
  name: string;
  icon: string;
  regions: readonly RegionId[];
  minDepth: number;
  weight: number;
  /** Only placed when something is due to come back. */
  returns?: boolean;
  /** Said on first sight. */
  line: string;
  /** The window's text. `falseText` replaces it when this one is not what it looks like. */
  text: string;
  falseText?: string;
  spent: string;
  /** Gone from the room once answered: its tile opens up again. */
  leaves?: boolean;
  entry: string;
  props: StoryDef['props'];
  options: readonly MeetingOption[];
}

const ALL: readonly RegionId[] = ['sewers', 'prison', 'caves', 'metropolis', 'halls'];
export const LOOK_OIL = 40;
export const CAMP_OIL = 60;
export const BURY_OIL = 30;
export const WALK_SANITY = 18;
export const CAMP_SANITY = 12;
export const LAMP_BLOOD = 0.2;
export const LAMP_OIL = 160;
export const LAMP_POUR = 90;
export const engineFee = (depth: number) => 20 + depth * 4;
export const collectorFee = (depth: number) => 40 + depth * 6;
export const handful = (depth: number) => 20 + depth * 5;
export const wholeTable = (depth: number) => 70 + depth * 12;

export const MEETINGS: readonly MeetingDef[] = [
  { id: 'chained_man', name: 'The Chained Man', icon: '⛓️', regions: ['prison', 'caves', 'metropolis'], minDepth: 6, weight: 3, entry: 'meet_chained', leaves: true,
    line: 'Someone is chained in the middle of this room, sitting up very straight. “Is it still today?” they ask.',
    text: 'They are thin, polite, and certain there has been a mistake. A pack lies just past the end of the chain. The dust is scuffed in a circle, as far as the chain will reach.',
    falseText: 'They are thin, polite, and certain there has been a mistake. A pack lies just past the end of the chain. The dust around them is thick, and has not been touched in a very long time.',
    spent: 'Four links of chain, and a circle in the dust.',
    props: [{ k: 'chains', at: { near: 0 } }, { k: 'pack', at: { near: 0, d: 2 } }],
    options: [
      { id: 'free', label: 'Break the chain', costs: 'A great deal of noise.', gives: 'Their freedom, and whatever that is worth to you.', risk: 'You are trusting your eyes.', later: true },
      { id: 'look', label: 'Hold your flame up to them', costs: `${LOOK_OIL} oil.`, gives: 'The truth. If they are what they say, they will tell you what they know of this floor.' },
      { id: 'rob', label: 'Take the pack and go', costs: 'Nothing they can stop.', gives: 'Gold and a supply.', risk: 'Somebody may come to ask about it.', later: true },
    ] },
  { id: 'cold_camp', name: 'The Cold Camp', icon: '🏕️', regions: ALL, minDepth: 3, weight: 3, entry: 'meet_cold_camp',
    line: 'Three delvers are asleep around a dead fire. There is frost in their hair.',
    text: 'They went to sleep with the fire lit and nobody on watch. Their packs are still buckled. There is a fourth blanket, folded, and no fourth sleeper.',
    spent: 'The camp is quiet. You have done what you came to do here.',
    props: [{ k: 'skeleton_lie', at: { near: 0 } }, { k: 'skeleton_lie', at: { near: 0, d: 2 } }, { k: 'bedroll', at: { near: 0, d: 2 } }, { k: 'pack', at: 'wall' }],
    options: [
      { id: 'rest', label: 'Light their fire and sit with them', costs: `${CAMP_OIL} oil.`, gives: 'A quarter of your health and a calmer mind.' },
      { id: 'search', label: 'Go through their packs', costs: `${CAMP_SANITY} sanity.`, gives: 'Two supplies.' },
      { id: 'bury', label: 'Lay them out properly', costs: `${BURY_OIL} oil, to see by.`, gives: 'Nothing you can carry. You feel better for it.', later: true },
    ] },
  { id: 'procession', name: 'The Procession', icon: '🕯️', regions: ['prison', 'metropolis', 'halls'], minDepth: 8, weight: 2, entry: 'meet_procession', leaves: true,
    line: 'A line of pale figures is crossing the room, two by two, each with a hand cupped round nothing.',
    text: 'They walk as if the wall ahead were not there. There is a gap in the line, about your size. None of them looks at you. All of them slow down a little.',
    spent: 'Nothing but a draught, going the same way they were.',
    props: [{ k: 'candle_out', at: { near: 0 } }, { k: 'candle_out', at: { near: 0, d: 2 } }, { k: 'candle_out', at: 'wall' }],
    options: [
      { id: 'aside', label: 'Put out your torch and let them pass', costs: 'Your light, until you strike it again.', gives: 'Peace of mind.' },
      { id: 'walk', label: 'Take the empty place', costs: `${WALK_SANITY} sanity.`, gives: 'They know the way down. So will you.' },
      { id: 'name', label: 'Call out a name', costs: 'Nothing, if anyone here has cause to answer.', gives: 'A gift, from someone you once did right by.', risk: 'If nobody knows you, they will all turn round.' },
    ] },
  { id: 'counting_engine', name: 'The Counting Engine', icon: '⚙️', regions: ['sewers', 'caves', 'metropolis'], minDepth: 4, weight: 2, entry: 'meet_engine',
    line: 'A brass engine stands here, still counting. The number on its drum goes down by one.',
    text: 'There is a slot for coins, a funnel stained by a hundred different things, and a crank with BACKWARD worn almost smooth. It has been keeping a tally of something on this floor.',
    spent: 'The drum has stopped at nought. The engine sounds content.',
    props: [{ k: 'gauge', at: 'wall' }, { k: 'valve', at: 'wall' }],
    options: [
      { id: 'coin', label: 'Feed it coins', costs: 'Gold.', gives: 'A useful scroll, already read for you.' },
      { id: 'pour', label: 'Pour a potion into the funnel', costs: 'One potion from your pack, the most common first.', gives: 'A different potion, named, and better than most.' },
      { id: 'back', label: 'Wind it backward', costs: 'Noise. Everything near will hear it.', gives: 'Every hidden door and trap on this floor, undone.' },
    ] },
  { id: 'unpaid_table', name: 'The Unpaid Table', icon: '🪙', regions: ['caves', 'metropolis', 'halls'], minDepth: 7, weight: 2, entry: 'meet_table',
    line: 'A long table is laid for seven. In place of food there is gold, a great deal of it, in seven neat portions.',
    text: 'Seven chairs, seven piles, seven cards with the names scraped off. The dust on the chairs is fresher than the dust on the floor. Somebody expects to be paid.',
    spent: 'The table is as you left it. So are the chairs, you think.',
    props: [{ k: 'chair_turned', at: { near: 0 } }, { k: 'chair_turned', at: { near: 0 } }, { k: 'goblet', at: 'wall' }],
    options: [
      { id: 'some', label: 'Take a handful', costs: 'Nothing. A handful might not be missed.', gives: 'Some gold.' },
      { id: 'all', label: 'Sweep the table bare', costs: 'You will owe it to someone.', gives: 'A great deal of gold.', risk: 'They will come and find you.', later: true },
      { id: 'leave_coin', label: 'Lay a coin of your own', costs: '10 gold.', gives: 'Nothing, tonight.', later: true },
    ] },
  { id: 'blind_whelp', name: 'The Candle-Eater', icon: '🐾', regions: ['sewers', 'prison', 'caves'], minDepth: 2, weight: 2, entry: 'meet_whelp', leaves: true,
    line: 'Something small, pale and eyeless is eating candle ends in the middle of the floor. It turns its face toward your warmth.',
    text: 'It has claws made for digging, and ribs you could count. It is not afraid of you. It has a hoard of bright things under it, the way a hen has eggs.',
    spent: 'A few licked-clean wicks.',
    props: [{ k: 'candle_heap', at: { near: 0 } }, { k: 'nest', at: 'corner' }],
    options: [
      { id: 'feed', label: 'Give it something to eat', costs: 'One food, or a candle.', gives: 'It would remember you.', later: true },
      { id: 'follow', label: 'Follow it home', costs: 'Nothing but the time.', gives: 'It digs. If there is a hidden place on this floor, it knows it.', risk: 'There may not be one.' },
      { id: 'chase', label: 'Chase it off its hoard', costs: 'It will not forget that either, but it is very small.', gives: 'Gold and a candle.' },
    ] },
  { id: 'still_place', name: 'The Still Place', icon: '🌀', regions: ['caves', 'metropolis', 'halls'], minDepth: 9, weight: 2, entry: 'meet_still',
    line: 'There is a hollow in the stone here where no sound comes back. Dust hangs over it without falling.',
    text: 'Things have been laid in it before: you can see the shapes they left. Whatever goes in comes out less than it was, and more like something else.',
    spent: 'The dust has come down. It is only a hollow in a stone.',
    props: [{ k: 'rubble', at: { near: 0 } }, { k: 'shield', at: 'wall' }],
    options: [
      { id: 'weapon', label: 'Lay your weapon in it', costs: 'One level from the weapon you hold, for good.', gives: 'An enchantment on it, replacing any it has.', risk: 'You do not get to choose which.' },
      { id: 'armor', label: 'Lay your armour in it', costs: 'One level from the armour you wear, for good.', gives: 'A glyph on it, replacing any it has.', risk: 'You do not get to choose which.' },
      { id: 'listen', label: 'Sit down in the quiet', costs: 'Nothing.', gives: 'A calmer mind. It works once.' },
    ] },
  { id: 'lender', name: 'The Lender', icon: '🤝', regions: ALL, minDepth: 4, weight: 3, entry: 'meet_lender', leaves: true,
    line: 'Somebody has set out a small table and two stools in the middle of the dungeon. One stool is empty. “Sit,” they say. “It costs nothing to sit.”',
    text: 'They have your way of holding their hands. Three things lie on the cloth, and each has a tag with your name on it. “A loan,” they say. “I always come back for what is mine, and you may be rid of it then, for gold or for blood. I am not a monster.”',
    spent: 'Two marks in the dust where a stool stood, and two where another did.',
    props: [{ k: 'candle_heap', at: { near: 0 } }, { k: 'page', at: 'wall' }],
    options: [
      { id: 'edge', label: 'Take the edge', costs: BARGAINS.edge.down, gives: BARGAINS.edge.up, risk: 'It stays until they come back, two to four floors on, and you pay to be rid of it.', later: true },
      { id: 'wick', label: 'Take the wick', costs: BARGAINS.wick.down, gives: BARGAINS.wick.up, risk: 'It stays until they come back, two to four floors on, and you pay to be rid of it.', later: true },
      { id: 'voice', label: 'Take the voice', costs: BARGAINS.voice.down, gives: BARGAINS.voice.up, risk: 'It stays until they come back, two to four floors on, and you pay to be rid of it.', later: true },
    ] },
  { id: 'thirsty_lamp', name: 'The Thirsty Lamp', icon: '🪔', regions: ALL, minDepth: 3, weight: 3, entry: 'meet_lamp',
    line: 'An iron lamp stands here, unlit, with a lip worn smooth on one side. It is not oil that has stained it.',
    text: 'The bowl is dry. As you lean over it the flame of your torch leans too, toward the iron. It is not particular about what it drinks, but it will only drink once.',
    spent: 'The lamp burns low and steady. It has had enough.',
    props: [{ k: 'candle_out', at: { near: 0 } }, { k: 'skeleton_lie', at: 'wall' }],
    options: [
      { id: 'blood', label: 'Give it blood', costs: 'A fifth of your full health.', gives: `${LAMP_OIL} oil.` },
      { id: 'oil', label: 'Give it oil', costs: `${LAMP_POUR} oil.`, gives: 'A quarter of your health.' },
      { id: 'steel', label: 'Give it a spare blade or coat', costs: 'One enchanted, fine or levelled weapon or armour from your pack, the least of them.', gives: 'One level on the weapon you hold, or the armour you wear: whichever matches.' },
    ] },
  { id: 'cage', name: 'The Cage', icon: '🔒', regions: ALL, minDepth: 5, weight: 3, entry: 'meet_cage', leaves: true,
    line: 'There is a cage in the middle of the room, and something in it that has stopped throwing itself at the bars to look at you.',
    text: 'It is a champion of its kind, and it has been shut in here with whatever it was guarding. You can see the glint of it behind. The bolt is on your side.',
    spent: 'A cage with its door open.',
    props: [{ k: 'chains', at: { near: 0 } }, { k: 'shield', at: 'wall' }],
    options: [
      { id: 'open', label: 'Draw the bolt', costs: 'A fight, here and now, with an elite foe at full strength.', gives: 'What it was guarding: a good weapon or piece of armour, already identified.' },
      { id: 'feed', label: 'Feed it first, then draw the bolt', costs: 'One food, and the same fight.', gives: 'The same prize, from a foe slow with sleep: it starts at three fifths of its health.' },
      { id: 'bars', label: 'Take the silver off the bars', costs: 'Nothing. It watches you do it.', gives: 'A little gold.' },
    ] },

  // ---- coming back ----
  { id: 'freed_man', name: 'Someone You Know', icon: '🔥', regions: ALL, minDepth: 1, weight: 0, returns: true, entry: 'meet_freed', leaves: true,
    line: 'There is a small fire here and someone beside it, rubbing one wrist. “I hoped you would come this way,” they say.',
    text: '“I have been ahead of you. I was a fair scout, before.” They have laid out what they own on a cloth. It is not much, and they mean it. “One of these. I insist.”',
    spent: 'A small neat fire, properly put out.',
    props: [{ k: 'cold_fire', at: { near: 0 } }, { k: 'pack', at: { near: 0, d: 2 } }],
    options: [
      { id: 'meal', label: 'Share the meal', costs: 'Nothing.', gives: 'Three tenths of your health, and company.' },
      { id: 'map', label: 'Ask about the way ahead', costs: 'Nothing.', gives: 'This whole floor, drawn on your map.' },
      { id: 'knife', label: 'Take the parcel they kept from the guards', costs: 'Nothing.', gives: 'A scroll of enchantment.' },
    ] },
  { id: 'collector', name: 'The Collector', icon: '📒', regions: ALL, minDepth: 1, weight: 0, returns: true, entry: 'meet_collector', leaves: true,
    line: 'Someone tall sits here at a very small desk. The ledger is open. The name at the top of the page is yours.',
    text: 'They turn the book so you can read it. Every item is correct. They do not seem angry. They hold out one long hand, and with the other they put the cap on their pen.',
    spent: 'A torn-out page. The sum at the bottom is nought.',
    props: [{ k: 'page', at: { near: 0 } }, { k: 'page', at: { near: 0, d: 2 } }],
    options: [
      { id: 'settle', label: 'Pay what is written', costs: 'Gold.', gives: 'The page torn out, and a clear conscience.' },
      { id: 'mind', label: 'Offer something else', costs: '30 sanity. They will take a memory.', gives: 'The page torn out.', risk: 'You will not know which one.' },
      { id: 'refuse', label: 'Shut the book', costs: 'A fight, here and now, with a strong foe.', gives: 'You keep it all, and whatever they carry.' },
    ] },
  { id: 'whelp_grown', name: 'The Candle-Eater, Grown', icon: '🐾', regions: ALL, minDepth: 1, weight: 0, returns: true, entry: 'meet_whelp_grown', leaves: true,
    line: 'Something large, pale and eyeless is waiting in the middle of the floor. It smells of candles. It knows you.',
    text: 'It is as big as a pony now. It puts its blunt face against your hand, then turns and scratches at the floor, and waits to be told.',
    spent: 'Deep claw marks, all pointing the way you came in.',
    props: [{ k: 'candle_heap', at: { near: 0 } }, { k: 'rubble', at: 'wall' }],
    options: [
      { id: 'dig', label: 'Let it dig', costs: 'Nothing.', gives: 'Every hidden way on this floor opened, and something it turned up.' },
      { id: 'stay', label: 'Sit with it a while', costs: 'Nothing.', gives: 'Two fifths of your sanity back. It is very warm.' },
    ] },
  { id: 'seventh_guest', name: 'The Seventh Guest', icon: '🍷', regions: ALL, minDepth: 1, weight: 0, returns: true, entry: 'meet_guest', leaves: true,
    line: 'A chair stands by itself in the middle of the room, and there is a card on it. The card has your name on it, and has not been scraped.',
    text: '“You were the only one who paid.” Under the card there is a parcel, and under the parcel a purse. The ink is still wet. “One, please,” it says on the back. “The others are watching.”',
    spent: 'An empty chair, turned to the wall.',
    props: [{ k: 'goblet', at: 'wall' }],
    options: [
      { id: 'parcel', label: 'Take the parcel', costs: 'Nothing.', gives: 'A scroll of enchantment.' },
      { id: 'purse', label: 'Take the purse', costs: 'Nothing.', gives: 'Gold, several times what you left.' },
    ] },
  { id: 'lender_back', name: 'The Lender, Again', icon: '🤝', regions: ALL, minDepth: 1, weight: 0, returns: true, entry: 'meet_lender_back',
    line: 'The same small table, the same two stools. “There you are,” says the Lender, as if you were late.',
    text: '“It has been good to you. I can tell.” They turn their palm up on the cloth. “I will have it back now, and something for my trouble. Or we could go on. I would so like to go on.” You may also get up and leave, and keep it as it is.',
    spent: 'A folded cloth on a small table. Nobody is sitting there.',
    props: [{ k: 'candle_heap', at: { near: 0 } }],
    options: [
      { id: 'pay', label: 'Give it back, with gold', costs: 'Gold, and the power you were lent.', gives: 'You are free of it, all of it.' },
      { id: 'bleed', label: 'Give it back, with blood', costs: 'Two fifths of your full health, and the power you were lent.', gives: 'You are free of it, all of it.' },
      { id: 'deeper', label: 'Go on', costs: 'What it costs you grows, and nobody will come to end it.', gives: 'What it gives you grows.' },
    ] },
];
export const meetingDef = (id: string): MeetingDef | undefined => MEETINGS.find((m) => m.id === id);

/** What an answer sets in motion, and how many floors later. */
export const RETURNS: Partial<Record<string, { mark: Mark; id?: MeetingId }>> = {
  'chained_man:free': { mark: 'freed', id: 'freed_man' },
  'chained_man:rob': { mark: 'robbed', id: 'collector' },
  'cold_camp:bury': { mark: 'buried' },
  'unpaid_table:all': { mark: 'greedy', id: 'collector' },
  'unpaid_table:leave_coin': { mark: 'paid', id: 'seventh_guest' },
  'lender:edge': { mark: 'bound', id: 'lender_back' },
  'lender:wick': { mark: 'bound', id: 'lender_back' },
  'lender:voice': { mark: 'bound', id: 'lender_back' },
  'blind_whelp:feed': { mark: 'fed', id: 'whelp_grown' },
};
export const RETURN_AFTER = [2, 4] as const;

/** Note an answer in the run's record. The collector comes once, however much there is to collect. */
export function remember(t: Threads, id: MeetingId, option: string, depth: number, rng: SeededRNG): void {
  const r = RETURNS[`${id}:${option}`];
  if (!r) return;
  if (!t.marks.includes(r.mark)) t.marks.push(r.mark);
  if (r.id && !t.met.includes(r.id) && !t.due.some((d) => d.id === r.id)) t.due.push({ id: r.id, from: depth + rng.int(RETURN_AFTER[0], RETURN_AFTER[1]) });
}

/** What merchants have heard. Taking what was not yours costs a tenth more until the Collector is settled with. */
export const WORD = { bad: 1.1, good: 0.92 } as const;
export function wordOf(t: Pick<Threads, 'marks'>): 'bad' | 'good' | null {
  const bad = t.marks.includes('robbed') || t.marks.includes('greedy');
  const good = t.marks.includes('freed') || t.marks.includes('paid');
  return bad === good ? null : bad ? 'bad' : 'good';
}
/** Tell the merchant of a floor just made, once. */
export function spreadWord(floor: DungeonFloor, t: Pick<Threads, 'marks'>): void {
  const w = wordOf(t);
  if (!w || !floor.merchant || floor.merchant.word) return;
  floor.merchant.word = w;
  markUpShop(floor, WORD[w]);
}

/** Chance on a floor where nobody is due. Never two floors running. */
export const MEETING_CHANCE = 0.36;

/** Put at most one meeting on a floor that has just been made. Changes one tile, and only where nothing is cut off. */
export function placeMeeting(floor: DungeonFloor, threads: Threads, runSeed: string | number, maxDepth: number): void {
  if (floor.meeting || floor.depth < 2 || isBossDepth(floor.depth, maxDepth)) return;
  const rng = new SeededRNG(hashSeed(`${runSeed}:meeting:${floor.depth}`));
  const lucky = rng.chance(MEETING_CHANCE);
  const due = threads.due.filter((d) => d.from <= floor.depth).map((d) => meetingDef(d.id)!).filter(Boolean);
  let pool = due;
  if (!due.length) {
    if (!lucky || threads.last === floor.depth - 1 || oddities(floor) > CROWDED) return;
    pool = [];
    const open = MEETINGS.filter((m) => !m.returns && m.regions.includes(floor.region) && floor.depth >= m.minDepth && !threads.met.includes(m.id));
    while (open.length) {
      const m = rng.weightedPick(open.map((o) => ({ item: o, weight: o.weight })));
      pool.push(m);
      open.splice(open.indexOf(m), 1);
    }
  }
  const W = floor.width;
  const home = floor.tiles[floor.entrance.y * W + floor.entrance.x]?.roomId;
  const used = claimedRooms(floor);
  // a plain scene may make way for one, never a regional room with things to do in it
  for (const s of floor.stories ?? []) if (s.room) used.add(s.roomId);
  const storied = (id: number) => (floor.stories ?? []).some((s) => s.roomId === id);
  for (const o of [floor.landmark, floor.guttering, floor.wayside, floor.strange]) if (o) used.add(o.roomId);
  const rooms = rng.shuffle(usableRooms(floor, true).filter((r) => r.id !== home && !used.has(r.id) && r.w >= 4 && r.h >= 4));
  rooms.sort((a, b) => Number(storied(a.id)) - Number(storied(b.id)));
  for (const def of pool) for (const r of rooms) {
    const scenes = floor.stories;
    floor.stories = scenes?.filter((q) => q.roomId !== r.id);
    const taken = claimedTiles(floor);
    floor.stories = scenes;
    const scene = (props: StoryDef['props']): StoryDef => ({ id: def.id, entry: def.entry, regions: [...def.regions], line: def.line, props: [{ k: 'focal', at: 'center' }, ...props] });
    // the room dressed for it where there is space, or the figure alone
    const s = arrange(floor, r, scene(def.props), taken, rng) ?? arrange(floor, r, scene([]), taken, rng);
    if (!s || roomOpenings(floor, r).some((o) => Math.max(Math.abs(o.x - s.x), Math.abs(o.y - s.y)) <= 1)) continue;
    if (floor.tiles[s.y * W + s.x].type !== TileType.Floor || floor.enemies.some((e) => e.x === s.x && e.y === s.y)) continue;
    if (!tryBlock(floor, floor.entrance.x, floor.entrance.y, [{ x: s.x, y: s.y }], TileType.Statue)) continue;
    r.story = def.id;
    if (scenes) floor.stories = scenes.filter((q) => q.roomId !== r.id);
    floor.meeting = { id: def.id, x: s.x, y: s.y, roomId: r.id, props: s.props.slice(1), ...(def.falseText && rng.chance(0.35) ? { false: true } : {}) };
    threads.met.push(def.id);
    threads.due = threads.due.filter((d) => d.id !== def.id);
    threads.last = floor.depth;
    return;
  }
}
