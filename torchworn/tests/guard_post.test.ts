/** The guard post: foes who are awake, and can be gone round in the dark (guardPost.ts, roadmap TW-923). */
import { describe, expect, it } from 'vitest';
import { CoopEngine } from '../src/core/coopEngine';
import { generateFloor } from '../src/core/dungeon';
import { GameEngine } from '../src/core/engine';
import { POST_BEAT, POST_DARK_SIGHT, postGuards, postReach, postWay } from '../src/core/guardPost';
import { illuminationAt } from '../src/core/illumination';
import { findPath } from '../src/core/pathfinding';
import { sensesOf } from '../src/core/senses';
import type { DungeonFloor } from '../src/core/types';
import { inspectFloor } from '../src/sim/floorValidator';

const gen = (depth: number, seed: number, chambers = true): DungeonFloor => {
  let n = 0;
  return generateFloor(depth, seed, 'normal', () => `id${n++}`, 25, false, 1, [], { chambers });
};
/** Foes put on a floor by hand get no turns until the turn order knows them. */
const schedule = (eng: GameEngine, id: string) => (eng as unknown as { scheduler: { add(id: string, at: number): void } }).scheduler.add(id, eng.state.time + 0.5);
const DEPTHS = [2, 4, 7, 9, 12, 14, 17, 19, 22, 24];
const floors: { f: DungeonFloor; depth: number; seed: number }[] = [];
for (const depth of DEPTHS) for (let i = 1; i <= 12; i++) floors.push({ f: gen(depth, i * 6151 + depth), depth, seed: i * 6151 + depth });
const placed = floors.filter((o) => o.f.guardPost);
/** Enough of them to walk into, whatever the share is. */
const posts = [...placed];
for (let i = 13; posts.length < 30 && i < 40; i++) for (const depth of DEPTHS) { const seed = i * 6151 + depth, f = gen(depth, seed); if (f.guardPost) posts.push({ f, depth, seed }); }

describe('the guard post', () => {
  it('makes places for the dark on three floors in five together with the Sleepers, never both on one', () => {
    const naps = floors.filter((o) => o.f.sleepers).length;
    console.log(`posts ${placed.length} (${posts.length} by floor ${posts.at(-1)?.seed}), sleepers ${naps}, situations ${floors.filter((o) => o.f.situation).length} of ${floors.length}`, DEPTHS.map((d) => `${d}:${placed.filter((o) => o.depth === d).length}`).join(' '));
    expect(floors.some((o) => o.f.sleepers && o.f.guardPost)).toBe(false);
    expect((naps + placed.length) / floors.length).toBeGreaterThanOrEqual(0.6);
    expect(new Set(placed.map((o) => o.f.region)).size).toBe(5);
    for (let s = 1; s < 6; s++) expect(gen(1, s).guardPost).toBeUndefined();
  });

  it('has two or three guards who see badly in the dark, a find in the dark, and a way round their whole beat', () => {
    for (const { f, depth, seed } of posts) {
      const why = `depth ${depth} seed ${seed}`, post = f.guardPost!, guards = postGuards(f);
      expect(guards.length, why).toBeGreaterThanOrEqual(2);
      expect(guards.length, why).toBeLessThanOrEqual(3);
      const find = post.y * f.width + post.x;
      expect(f.groundItems.some((g) => g.x === post.x && g.y === post.y), why).toBe(true);
      expect(illuminationAt(f, post.x, post.y).brightness, why).toBeLessThan(0.3);
      expect(postReach(f).has(find), why).toBe(true);
      for (const e of guards) {
        expect(sensesOf(e.kind).darkSight, why).toBeLessThanOrEqual(POST_DARK_SIGHT);
        expect([e.aiState, e.x, e.y, e.guardBeat], why).toEqual(['wandering', e.guardX, e.guardY, POST_BEAT]);
        // from the far end of its beat it still does not see to the find
        expect(Math.max(Math.abs(e.x - post.x), Math.abs(e.y - post.y)) - POST_BEAT, why).toBeGreaterThan(sensesOf(e.kind).darkSight);
      }
      expect(new Set(f.enemies.map((e) => `${e.x},${e.y}`)).size, why).toBe(f.enemies.length);
      expect(new Set(f.groundItems.map((g) => g.item.id)).size, why).toBe(f.groundItems.length);
      expect(inspectFloor(f), why).toEqual([]);
    }
  });

  it('is the same for the same seed, and stays out of matches', () => {
    expect(JSON.stringify(gen(placed[0].depth, placed[0].seed))).toBe(JSON.stringify(placed[0].f));
    for (const o of placed.slice(0, 6)) expect(gen(o.depth, o.seed, false).guardPost).toBeUndefined();
  });

  it('is found out by the validator when the way round is shut', () => {
    const f = structuredClone(placed[0].f), e = postGuards(f)[0];
    e.guardX = f.guardPost!.x + 1; e.guardY = f.guardPost!.y;
    expect(postWay(f)).toBe(false);
    expect(inspectFloor(f).map((x) => x.rule)).toContain('guard_post_reach');
  });

  /** Walk a real hero in by the quiet way, in ordinary boots, and out again; and stand about on the find for a while. */
  function walkIn(o: (typeof placed)[number], dark: boolean): { seen: boolean; there: boolean } {
    const eng = new GameEngine({ seed: `POST-${o.seed}`, heroClass: 'warrior', difficulty: 'normal', maxDepth: 25 });
    eng.skipStartBoon();
    const f = structuredClone(o.f), post = f.guardPost!;
    f.enemies = postGuards(f);
    const guards = f.enemies, hero = eng.state.hero;
    Object.assign(hero, { hp: 9999, maxHp: 9999, torchStance: dark ? 'doused' : 'bright' });
    eng.state.floors[eng.state.currentDepth] = f;
    for (const e of guards) schedule(eng, e.id);
    const quiet = postReach(f);
    const way = findPath(f, f.entrance.x, f.entrance.y, post.x, post.y, { occupied: new Set(f.tiles.flatMap((_, i) => (quiet.has(i) ? [] : [i]))) });
    if (!way.length) throw new Error(`no way in, depth ${o.depth} seed ${o.seed}`);
    const near = way.slice(-14);
    Object.assign(hero, near[0]);
    eng.recomputeFOV();
    let there = false;
    const seen = () => guards.some((e) => e.aiState !== 'wandering');
    for (const p of [...near.slice(1), ...near.slice(0, -1).reverse()]) {
      if (seen()) break;
      if (hero.x === post.x && hero.y === post.y) { there = true; for (let i = 0; i < 5; i++) eng.waitTurn(); }
      eng.moveOrAct(p.x - hero.x, p.y - hero.y);
    }
    return { seen: seen(), there };
  }

  it('lets a dark hero in and out unseen, and notices a bright one', () => {
    const some = posts.slice(0, 30);
    const dark = some.map((o) => walkIn(o, true)), bright = some.map((o) => walkIn(o, false));
    console.log(`dark: ${dark.filter((r) => r.there && !r.seen).length} in and out unseen, bright: ${bright.filter((r) => r.seen).length} noticed, of ${some.length}`);
    expect(dark.filter((r) => r.there && !r.seen).length).toBeGreaterThanOrEqual(some.length - 1);
    expect(bright.filter((r) => r.seen).length).toBeGreaterThanOrEqual(some.length * 0.85);
  });

  /** The same way walked by one of a party of two, in the server's engine; the friend stands at the start of it with the same flame. */
  function partyWalkIn(o: (typeof placed)[number], dark: boolean): { seen: boolean; there: boolean } {
    const seat = (playerId: string, slot: number) => ({ playerId, playerName: playerId.toUpperCase(), heroClass: 'warrior' as const, isReady: true, isConnected: true, isHost: slot === 0, isBot: false, slot });
    const eng = new CoopEngine(`POST-${o.seed}`, { seed: `POST-${o.seed}`, difficulty: 'normal', maxPlayers: 4, maxDepth: 25, hardcore: false, lootMode: 'free_for_all', turnTimerSec: 0, isPublic: false, roomName: 'x' }, [seat('a', 0), seat('b', 1)] as never);
    const f = structuredClone(o.f), post = f.guardPost!, { a, b } = eng.state.heroes;
    f.enemies = postGuards(f);
    eng.state.floors[eng.state.currentDepth] = f;
    for (const h of [a, b]) Object.assign(h, { hp: 9999, maxHp: 9999, torchStance: dark ? 'doused' : 'bright' });
    for (const e of f.enemies) (eng as unknown as { scheduler: { add(id: string, at: number): void } }).scheduler.add(e.id, eng.state.time + 0.5);
    const quiet = postReach(f);
    const way = findPath(f, f.entrance.x, f.entrance.y, post.x, post.y, { occupied: new Set(f.tiles.flatMap((_, i) => (quiet.has(i) ? [] : [i]))) }).slice(-14);
    Object.assign(b, way[0]);
    Object.assign(a, way[1]);
    let there = false;
    const seen = () => f.enemies.some((e) => e.aiState !== 'wandering');
    for (const p of [...way.slice(2), ...way.slice(1, -1).reverse()]) {
      for (let i = 0; i < 6 && !seen() && (a.x !== p.x || a.y !== p.y); i++) {
        eng.handlePlayerCommand('a', { type: 'move', dx: p.x - a.x, dy: p.y - a.y }, { confirm: true });
        eng.handlePlayerCommand('b', { type: 'wait' }, { confirm: true });
      }
      there ||= a.x === post.x && a.y === post.y;
    }
    return { seen: seen(), there };
  }

  it('does the same for one of a party of two', () => {
    const some = posts.slice(0, 16);
    const dark = some.map((o) => partyWalkIn(o, true)), bright = some.map((o) => partyWalkIn(o, false));
    console.log(`party, dark: ${dark.filter((r) => r.there && !r.seen).length} in and out unseen, bright: ${bright.filter((r) => r.seen).length} noticed, of ${some.length}`);
    expect(dark.filter((r) => r.there && !r.seen).length).toBeGreaterThanOrEqual(some.length - 1);
    expect(bright.filter((r) => r.seen).length).toBeGreaterThanOrEqual(some.length * 0.85);
  });
});
