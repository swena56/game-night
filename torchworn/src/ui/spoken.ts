/**
 * What a turn sounds like to somebody who can't see the dungeon (roadmap TW-304).
 *
 * The log alone left most of a fight unsaid: in a recorded run of five floors health fell 24 times and 5 of those were
 * read out. With "Speak every turn" on, each turn says what was written, then health if it changed, foes that came into
 * sight or moved while they hunt, and the ways open from here when they differ from the last tile's. Only what the hero
 * sees is used.
 */
import { getTile, isPassable } from '../core/fov';
import type { DungeonFloor, Enemy, Hero } from '../core/types';
import { relativeDirection } from './accessibility';

export interface Heard {
  depth: number;
  x: number;
  y: number;
  hp: number;
  shield: number;
  foes: ReadonlyMap<string, string>;
  ways: string;
}

const SIDES = [['north', 0, -1], ['east', 1, 0], ['south', 0, 1], ['west', -1, 0]] as const;
/** Foes named in one turn: more than this and the next turn has begun before the list ends. */
const FOES_SAID = 3;

const list = (words: readonly string[]): string => (words.length < 2 ? words.join('') : `${words.slice(0, -1).join(', ')} and ${words[words.length - 1]}`);

/** "north-east, 3 tiles" as the keys go: up is north. */
export function whereabouts(from: { x: number; y: number }, to: { x: number; y: number }): string {
  const far = Math.max(Math.abs(to.x - from.x), Math.abs(to.y - from.y));
  if (far === 0) return 'here';
  return `${relativeDirection(from.x, from.y, to.x, to.y).toLowerCase()}, ${far === 1 ? 'beside you' : `${far} tiles`}`;
}

export function waysFrom(floor: DungeonFloor, at: { x: number; y: number }): string {
  const open = SIDES.filter(([, dx, dy]) => { const t = getTile(floor, at.x + dx, at.y + dy); return !!t && isPassable(t.type); }).map(([name]) => name);
  return open.length === 4 ? 'open on all sides' : open.length ? `open ${list(open)}` : 'no way on';
}

/** `foes` are those the hero sees: `engine.getVisibleEnemies()`. */
export function hear(hero: Hero, floor: DungeonFloor, foes: readonly Enemy[], depth: number): Heard {
  const near = foes.filter((e) => !e.isAlly && e.hp > 0)
    .sort((a, b) => Math.max(Math.abs(a.x - hero.x), Math.abs(a.y - hero.y)) - Math.max(Math.abs(b.x - hero.x), Math.abs(b.y - hero.y)));
  return {
    depth, x: hero.x, y: hero.y, hp: hero.hp, shield: hero.shield,
    foes: new Map(near.map((e) => [e.id, `${e.name}${e.aiState === 'sleeping' ? ', asleep' : ''}, ${whereabouts(hero, e)}, ${e.hp} of ${e.maxHp}`])),
    ways: waysFrom(floor, hero),
  };
}

/** The sentences for what changed between two turns, most pressing first. */
export function turnReport(was: Heard | null, now: Heard, maxHp: number): string[] {
  const out: string[] = [];
  if (was && (now.hp !== was.hp || now.shield < was.shield)) out.push(`Health ${now.hp} of ${maxHp}${now.shield ? `, shield ${now.shield}` : ''}`);
  const news = [...now.foes].filter(([id, said]) => was?.foes.get(id) !== said).map(([, said]) => said);
  out.push(...news.slice(0, FOES_SAID));
  if (news.length > FOES_SAID) out.push(`${news.length - FOES_SAID} more`);
  if (was && was.foes.size && !now.foes.size) out.push('No foe in sight');
  if (!was || was.depth !== now.depth || ((was.x !== now.x || was.y !== now.y) && was.ways !== now.ways)) out.push(now.ways[0].toUpperCase() + now.ways.slice(1));
  return out;
}
