/**
 * What a guardian already knows about whoever walks in: the run so far, reaching into the fight.
 *
 * Data only. Each tie names the earlier act it comes from, says so when the guardian wakes, and is switched on by
 * bossScripts.ts. Rules every tie keeps:
 *
 * - **It follows from something the hero did**, usually in that guardian's own region, and the line spoken says what.
 * - **Never needed.** A hero who did none of it meets the ordinary fight, and nothing announces what was missed.
 * - At most one tie that helps and one that costs per fight (Vaelor: what the hero has become, and one more), so a run
 *   can't pile them up either way. None of them raises a guardian's health or damage.
 * - Settled once, as the guardian wakes, and kept on the floor: a save, a co-op client and a replay all read the same.
 *
 * Side runs, the laboratory and matches have no history, so they have no ties unless one is put there by hand.
 */
import { leanOf } from './endings';
import { runDeeds, type DeedId, type DeedSource } from './chronicle';
import type { DungeonFloor, EnemyKind, RegionId } from './types';

export type TieId =
  | 'sluice_open' | 'oil_on_you'
  | 'relief' | 'dark_told_him'
  | 'ringed_flame' | 'borrowed_fire'
  | 'laid_to_rest' | 'full_purse'
  | 'lean_flame' | 'lean_dark' | 'lean_rest' | 'lean_balance' | 'stood_down' | 'expected';

/** Kept on a guardian's floor. */
export interface FloorTies {
  ids: TieId[];
  /** The guardian has woken and they have been spoken and applied. */
  woke?: boolean;
}

export interface TieFacts {
  deeds: Partial<Record<DeedId, number>>;
  lean: ReturnType<typeof leanOf>;
  floors: DungeonFloor[];
  /** The fullest purse in the party. */
  purse: number;
}

export interface Tie {
  id: TieId;
  boss: EnemyKind;
  side: 'help' | 'cost' | 'mixed';
  icon: string;
  label: string;
  /** Spoken as it wakes: what was done, and what comes of it. */
  said: string;
  /** On the boss bar: what it means in the fight. */
  text: string;
  met: (f: TieFacts) => boolean;
}

/** Gold at which Auric takes notice. Spending it on the way down is the answer. */
export const PURSE_NOTICED = 2400;
/** Guardians undone by their own halls before Vaelor's hold on the first shards slips. */
export const STOOD_DOWN = 3;

/** People helped in a region. Most runs help somebody, so a tie asks for more than one. */
const helped = (f: TieFacts, region: RegionId) => f.floors.filter((x) => x.region === region).reduce((n, x) => n + (x.questNpc?.rewardClaimed ? 1 : 0) + (x.explorer?.state === 'helped' ? 1 : 0), 0);
const roomDone = (f: TieFacts, id: string) => f.floors.some((x) => x.stories?.some((s) => s.id === id && s.room?.done));
const did = (f: TieFacts, ...ids: DeedId[]) => ids.some((id) => (f.deeds[id] ?? 0) > 0);

/** In order of telling: the first of each side that is true is the one that counts. */
export const TIES: readonly Tie[] = [
  { id: 'sluice_open', boss: 'mire_sovereign', side: 'help', icon: '🔧', label: 'A sluice left open',
    said: 'One of the drains is already running. The people you helped upstairs have been down here ahead of you.',
    text: 'The people you helped opened a drain valve: one side of the pool starts dry.',
    met: (f) => helped(f, 'sewers') >= 2 },
  { id: 'oil_on_you', boss: 'mire_sovereign', side: 'cost', icon: '🛢️', label: 'It smells the oil',
    said: 'It grew from spilled lamp oil, and you have been drinking at the same crack. It turns toward the smell.',
    text: 'You filled your torch at an oil seep. It is quicker to reach for you when you keep your distance.',
    met: (f) => f.floors.some((x) => x.region === 'sewers' && x.wayside?.used && x.wayside.kind === 'oil_seep') },

  { id: 'relief', boss: 'razor_phantom', side: 'help', icon: '🎖️', label: 'Come to relieve him',
    said: 'Vex looks past your blade, at your lantern. Somebody has been relighting the watch lamps. "Is it... the relief?"',
    text: 'You kept the watch’s lamps or finished its work. In his last stage one flame won’t go out, and if every sconce in the yard burns he will stand down.',
    met: (f) => roomDone(f, 'the_night_shift') || did(f, 'vigil_lamp', 'wick_shrine') },
  { id: 'dark_told_him', boss: 'razor_phantom', side: 'cost', icon: '🌑', label: 'The dark told him',
    said: 'You have walked a long way without a light, and the dark talks. He was waiting: one sconce is already out.',
    text: 'You kept company with the dark on the way down. He begins with one sconce put out.',
    met: (f) => did(f, 'walked_dark', 'veiled_door', 'veiled_shrine', 'veiled_peddler', 'hollow_met') },

  { id: 'ringed_flame', boss: 'ironclad_colossus', side: 'help', icon: '🔥', label: 'It knows the ringed flame',
    said: 'It sees the mark of the Wick on you and stops, half risen, trying to remember. Its core is already running hot.',
    text: 'You served the Wick who built it, or learned how it was drawn. It overheats a blow sooner the first time.',
    met: (f) => roomDone(f, 'colossus_workshop') || did(f, 'wick_shrine', 'ritual') },
  { id: 'borrowed_fire', boss: 'ironclad_colossus', side: 'cost', icon: '🫙', label: 'Drawn to a borrowed fire',
    said: 'Something in you is burning that is not oil, and its crystals sing to it.',
    text: 'You took a flame that was not yours, or gave the stone your name. It charges sooner when you keep away.',
    met: (f) => did(f, 'kept_flame', 'singing_stone') || f.floors.some((x) => x.strange?.done && x.strange.id === 'glass_flame') },

  { id: 'laid_to_rest', boss: 'sovereign_auric', side: 'help', icon: '⚰️', label: 'The dead stay down',
    said: 'He calls the roll of his court, and there are gaps in the answer. You laid some of them to rest.',
    text: 'You finished what the dead had left undone. Fewer of his retainers will rise for him.',
    met: (f) => did(f, 'last_verse', 'choir_circle') || (f.deeds.lair_terror ?? 0) >= 2 },
  { id: 'full_purse', boss: 'sovereign_auric', side: 'cost', icon: '💰', label: 'He counts your purse',
    said: '"So much of it," says Auric, looking at your belt. "And all of it mine."',
    text: 'You came to him rich. He scatters his tithe a stage early.',
    met: (f) => f.purse >= PURSE_NOTICED },

  // the last of them answers to what the hero has become on the way down (endings.ts), which is why it is never quite
  // the same fight; no leaning at all is a fight like any other
  { id: 'lean_flame', boss: 'vaelor', side: 'mixed', icon: '🔥', label: 'Every lamp you lit',
    said: 'The eye narrows. Behind you, floor above floor, the lamps you lit are still burning, and it can see them all.',
    text: 'Two sconces will always stay lit against it. It hates them for that, and goes for the lights a stage sooner.',
    met: (f) => f.lean === 'flame' },
  { id: 'lean_dark', boss: 'vaelor', side: 'mixed', icon: '🌒', label: 'It knows you',
    said: 'The eye rests on you, and does not go hard. You have been its guest the whole way down. It has company ready for you.',
    text: 'Its own dark hides it less from you, and weighs half as much on your mind. More pale echoes answer it.',
    met: (f) => f.lean === 'dark' },
  { id: 'lean_rest', boss: 'vaelor', side: 'mixed', icon: '⭕', label: 'The song so far',
    said: 'Something has been going quiet up there, one voice after another, and it has noticed. It wakes all at once.',
    text: 'One heart shard fewer holds its last ward. It draws you in sooner when you keep away.',
    met: (f) => f.lean === 'rest' },
  { id: 'lean_balance', boss: 'vaelor', side: 'mixed', icon: '🕯️', label: 'Light and dark both',
    said: 'The eye looks for your light, then for your shadow, and cannot decide which of them is holding the blade.',
    text: 'Two sconces will always stay lit, and its dark weighs half as much on your mind. It goes for the lights sooner, and draws you in sooner.',
    met: (f) => f.lean === 'balance' },
  { id: 'stood_down', boss: 'vaelor', side: 'help', icon: '🛡️', label: 'Posts left empty',
    said: 'It reaches up for the ones who stood watch over it, and finds how each of them ended. Its hold slips.',
    text: 'You undid its guardians by their own halls. One heart shard fewer holds its first ward.',
    met: (f) => (f.deeds.undone_guardian ?? 0) >= STOOD_DOWN },
  // only ever by the omen: nothing a run does brings this one
  { id: 'expected', boss: 'vaelor', side: 'cost', icon: '📜', label: 'It was told',
    said: 'The eye is already open, and already on the door. Word of you got here first.',
    text: 'It was told you were coming. It draws you in sooner when you keep away.',
    met: () => false },
];
const BY_ID = Object.fromEntries(TIES.map((t) => [t.id, t])) as Record<TieId, Tie>;

export function hasTie(floor: Pick<DungeonFloor, 'ties'>, id: TieId): boolean {
  return floor.ties?.ids.includes(id) ?? false;
}

/** The ties of this floor's guardian, once it is awake (boss bar, laboratory, summary). */
export function floorTies(floor: Pick<DungeonFloor, 'ties'>): Tie[] {
  return floor.ties?.woke ? floor.ties.ids.map((id) => BY_ID[id]).filter(Boolean) : [];
}

export function tieFacts(run: DeedSource, purse: number): TieFacts {
  return { deeds: runDeeds(run), lean: leanOf(run), floors: Object.values(run.floors ?? {}).filter(Boolean), purse };
}

/** Which ties hold for this guardian: the first of each side, in the order of the list. */
export function chooseTies(boss: EnemyKind, facts: TieFacts, forewarned = false): TieId[] {
  const out: Tie[] = [];
  // the omen: what would count against a hero does, whatever they did
  if (forewarned) out.push(...TIES.filter((t) => t.boss === boss && t.side === 'cost').slice(0, 1));
  for (const t of TIES) if (t.boss === boss && !out.some((o) => o.side === t.side) && t.met(facts)) out.push(t);
  return out.map((t) => t.id);
}
