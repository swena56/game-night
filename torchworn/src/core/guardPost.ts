/**
 * The guard post: the other reason to put the torch out (roadmap TW-923).
 *
 * The Sleepers ask whether you will go dark so as not to wake somebody. Here somebody is awake. On floors without
 * Sleepers, two or three of the floor's own foes stand watch in an unlit room over some of the floor's own loot. A bright
 * flame is seen from across the room and walks into a fight; a dark one can go round them to the find and out again.
 *
 *   - nothing new to learn: a foe sees a doused hero from two tiles and a bright one from eight (senses.ts, light.ts)
 *   - the guards keep a beat of one tile about their posts, and there is a way to the find that stays out of their sight and
 *     hearing wherever on it they are, with nothing lit along it and no shut door that would creak
 *   - only creatures that see badly in the dark are set to watch: a bat finds you by echo, and that would be a trick. No scavengers
 *     either, who would be off with the find, and no two who hate each other
 *   - the foes and finds are the floor's own, nothing solid is put down and nothing needed to go on ever lies here
 *   - placed from its own seeded stream straight after the Sleepers; dungeon.ts takes it back if the floor no longer passes its rules
 */
import { createItemFromTemplate } from './content';
import { areRivalFactions } from './ecology';
import { hasLineOfSight, isPassable } from './fov';
import { illuminationAt } from './illumination';
import { hashSeed, SeededRNG } from './rng';
import { sensesOf } from './senses';
import { DARK_ENOUGH, darken, gap, quietReach, roomsToWatch, SLEEPERS_FROM, type Spot, type Watcher } from './sleepers';
import { DIRS_8, type DungeonFloor, type Enemy, type EnemyKind, type RoomRect } from './types';

export interface GuardPost {
  roomId: number;
  lore: string;
  clued: boolean;
  x: number;
  y: number;
  /** Who stands watch. Players' pages are never sent it. */
  guards?: string[];
}

/** How far a guard strays from its post. */
export const POST_BEAT = 1;
/** The best sight in the dark that can still be gone round. */
export const POST_DARK_SIGHT = 3;
/** A step in ordinary boots carries this far, and a door that is opened this far (engine.ts). */
const STEP_NOISE = 2, DOOR_NOISE = 4;
/** From further off than this no light gives anybody away (ai.ts). */
const LIT_RANGE = 12;

const LORE = 'Somebody is awake in there, and not talking. They have let the lamps go out, so as to see yours coming.';

/** What a guard at `at` takes in of somebody in the dark, from anywhere on its beat. */
const watcher = (kind: EnemyKind, at: Spot): Watcher => {
  const { darkSight, hearing } = sensesOf(kind);
  return { x: at.x, y: at.y, near: POST_BEAT + Math.max(darkSight, Math.floor(STEP_NOISE * hearing)), door: POST_BEAT + Math.floor(DOOR_NOISE * hearing) };
};

/** Every tile that can be crept to past these watchers: out of their reach, and not lit where they could see it from anywhere on their beats. */
function pastReach(floor: DungeonFloor, watchers: readonly Watcher[]): Set<number> {
  const beats = watchers.flatMap((w) => [{ dx: 0, dy: 0 }, ...DIRS_8].map((d) => ({ x: w.x + d.dx, y: w.y + d.dy })).filter((p) => isPassable(floor.tiles[p.y * floor.width + p.x].type, false)));
  return quietReach(floor, watchers, (p) => watchers.some((w) => gap(w, p) <= LIT_RANGE + POST_BEAT) && illuminationAt(floor, p.x, p.y).brightness >= DARK_ENOUGH && beats.some((b) => hasLineOfSight(floor, b.x, b.y, p.x, p.y, LIT_RANGE)));
}

/** The guards of a floor's post who still stand. */
export const postGuards = (floor: DungeonFloor): Enemy[] => floor.enemies.filter((e) => e.hp > 0 && Boolean(floor.guardPost?.guards?.includes(e.id)));

/** Every tile of the way past the guards. */
export function postReach(floor: DungeonFloor): Set<number> {
  return pastReach(floor, postGuards(floor).map((e) => watcher(e.kind, { x: e.guardX ?? e.x, y: e.guardY ?? e.y })));
}

/** The find can still be crept to. Whatever is placed after the post must leave this true. */
export const postWay = (floor: DungeonFloor): boolean => !floor.guardPost || postReach(floor).has(floor.guardPost.y * floor.width + floor.guardPost.x);

export function placeGuardPost(floor: DungeonFloor, floorSeed: number, allocId: () => string): void {
  if (floor.depth < SLEEPERS_FROM || floor.sleepers || floor.enemies.some((e) => e.isBoss)) return;
  const rng = new SeededRNG(hashSeed(`${floorSeed}:guard_post`));
  const { rooms, halls, cast, loot, openIn } = roomsToWatch(floor);
  const guards = cast.filter((e) => sensesOf(e.kind).darkSight <= POST_DARK_SIGHT && e.kind !== 'scavenger');
  if (guards.length < 2) return;

  const setPost = (r: RoomRect): boolean => {
    const inRoom = (p: Spot) => p.x >= r.x - 1 && p.x <= r.x + r.w && p.y >= r.y - 1 && p.y <= r.y + r.h;
    // whoever is in there already stands watch, or it is no post
    const here = guards.filter(inRoom);
    if (here.length > 3 || floor.enemies.some((e) => e.hp > 0 && inRoom(e) && !guards.includes(e))) return false;
    const open = openIn(r);
    if (!open || open.length < 16) return false;
    const relight = darken(floor, r);
    const by = (p: Spot) => (a: Enemy, b: Enemy) => Number(!inRoom(a)) - Number(!inRoom(b)) || Number(Boolean(a.companyId)) - Number(Boolean(b.companyId)) || gap(a, p) - gap(b, p) || a.id.localeCompare(b.id);
    const prizes = rng.shuffle(open.filter((p) => gap(p, floor.entrance) >= 6 && illuminationAt(floor, p.x, p.y).brightness < DARK_ENOUGH));
    for (const prize of prizes.slice(0, 10)) {
      const near = [...guards].sort(by(prize));
      for (const count of [3, 2]) {
        if (near.length < count || here.length > count) continue;
        // no two who would sooner fight each other
        const who = near.reduce<Enemy[]>((a, e) => (a.length < count && a.every((o) => !areRivalFactions(o.kind, e.kind)) ? [...a, e] : a), []);
        if (who.length < count || here.some((e) => !who.includes(e))) continue;
        // as close about the find as leaves a way in, each with the find before its eyes
        const watchers: Watcher[] = [];
        for (const e of who) {
          const spot = open.map((p) => watcher(e.kind, p))
            .filter((w) => gap(w, prize) > w.near! && gap(w, prize) <= 7 && gap(w, floor.entrance) >= 6 && watchers.every((o) => gap(o, w) >= 2) && hasLineOfSight(floor, w.x, w.y, prize.x, prize.y, 8))
            .sort((a, b) => gap(a, prize) - gap(b, prize) || a.y - b.y || a.x - b.x)[0];
          if (spot) watchers.push(spot);
        }
        if (watchers.length < count || !pastReach(floor, watchers).has(prize.y * floor.width + prize.x)) continue;
        who.forEach((e, i) => Object.assign(e, { x: watchers[i].x, y: watchers[i].y, homeX: watchers[i].x, homeY: watchers[i].y, guardX: watchers[i].x, guardY: watchers[i].y, guardBeat: POST_BEAT, aiState: 'wandering', alerted: false, companyId: undefined }));
        const find = loot[0];
        if (find) Object.assign(find, prize);
        // nothing lying loose to bring here: something small of its own
        else floor.groundItems.push({ ...prize, item: createItemFromTemplate(rng.pick(['wick_cordial', 'potion_shielding', 'smoke_bomb']), allocId(), {}) });
        if (floor.stories) floor.stories = floor.stories.filter((s) => s.roomId !== r.id);
        r.story = undefined;
        floor.guardPost = { roomId: r.id, lore: LORE, clued: false, x: prize.x, y: prize.y, guards: who.map((e) => e.id) };
        return true;
      }
    }
    relight();
    return false;
  };
  // going round somebody takes space, and the halls have it
  for (const some of [rooms, halls]) for (const r of rng.shuffle(some.filter((q) => Math.max(q.w, q.h) >= 6 && q.w * q.h >= 24))) if (setPost(r)) return;
}
