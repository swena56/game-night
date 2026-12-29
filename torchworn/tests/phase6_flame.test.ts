/**
 * Phase 6, stage 9: the Last Flame — darkness eats one floor from the edges in toward a central hearth, in announced
 * steps that always leave time to walk to safety; the dark bites (more each turn), takes the supplies, and sends its
 * own in at the edge; the last team standing wins. The per-tile distances never leave the server.
 */
import { describe, expect, it } from 'vitest';
import { CoopEngine, type CoopRosterEntry } from '../src/core/coopEngine';
import { filterStateFor } from '../src/core/competitive';
import { DARK_SIGHT, darkBite, DARK_WARN_SPARE, FLAME_GRACE, flameRadii, warnTurns } from '../src/core/lastFlame';
import type { CompSettings, CoopRoomSettings } from '../src/core/coopTypes';
import { TileType } from '../src/core/types';

function settings(comp: Partial<CompSettings> = {}, seed = 'P6-FLAME'): CoopRoomSettings {
  return {
    seed,
    difficulty: 'normal',
    maxPlayers: 4,
    maxDepth: 25,
    hardcore: false,
    lootMode: 'free_for_all',
    turnTimerSec: 20,
    isPublic: false,
    roomName: 'Flame',
    mode: 'last_flame',
    comp: comp as CompSettings,
  };
}
const R = (id: string, cls: CoopRosterEntry['heroClass'], o: Partial<CoopRosterEntry> = {}): CoopRosterEntry => ({ playerId: id, name: id, heroClass: cls, ...o });
const DUO = [R('a', 'warrior'), R('b', 'rogue')];

/** Run the flame's world-turn tick directly (the engine calls it once per world turn). */
const tick = (e: CoopEngine, t: number) => (e as any).tickLastFlame(t);
const distAt = (e: CoopEngine, x: number, y: number) => e.getFloor().flameDist![y * e.getFloor().width + x];

describe('The Last Flame', () => {
  it('builds one stairless floor with a central hearth and starts about as far from it, for 2–4 teams', () => {
    for (const roster of [DUO, [...DUO, R('c', 'mage')], [...DUO, R('c', 'mage'), R('d', 'cleric')]]) {
      for (const seed of ['F1', 'F2', 'F3']) {
        const e = new CoopEngine('LF', settings({ layout: 'ffa' }, seed), roster);
        const f = e.getFloor();
        const fl = e.state.match!.flame!;
        expect(fl, seed).toBeTruthy();
        expect(f.tiles.some((t) => t.type === TileType.StairsDown || t.type === TileType.StairsUp)).toBe(false);
        const ds = roster.map((r) => distAt(e, e.state.heroes[r.playerId].x, e.state.heroes[r.playerId].y));
        expect(Math.min(...ds), `${seed} ${ds}`).toBeGreaterThanOrEqual(8);
        expect(Math.max(...ds) - Math.min(...ds), `${seed} ${ds}`).toBeLessThanOrEqual(3 + 2 * (roster.length - 2) + 2);
        // everyone starts in the light, with nothing hostile beside them
        for (const r of roster) {
          const h = e.state.heroes[r.playerId];
          expect(distAt(e, h.x, h.y)).toBeLessThanOrEqual(fl.radius);
          expect(f.enemies.some((en) => !en.isAlly && Math.max(Math.abs(en.x - h.x), Math.abs(en.y - h.y)) <= 4)).toBe(false);
        }
      }
    }
  });

  it('every step is warned at least the walk it asks for plus spare turns, and the schedule ends', () => {
    const e = new CoopEngine('LF', settings({ layout: 'ffa' }), DUO);
    const fl = e.state.match!.flame!;
    const radii = fl.radii;
    // no rest between the start distances: every start goes dark at the same step
    const ds = ['a', 'b'].map((id) => distAt(e, e.state.heroes[id].x, e.state.heroes[id].y));
    for (const r of radii) expect(r >= Math.min(...ds) && r < Math.max(...ds), `${r} ${ds}`).toBe(false);
    expect(flameRadii(fl.radius).length).toBeGreaterThanOrEqual(radii.length);
    let prev = fl.radius;
    for (const r of radii) {
      expect(r).toBeLessThan(prev);
      // the worst walk: from the edge of the old ring to the edge of the new one
      expect(warnTurns(prev, r)).toBeGreaterThanOrEqual(prev - Math.max(0, r) + DARK_WARN_SPARE);
      prev = r;
    }
    expect(radii[radii.length - 1]).toBe(-1);
    expect(darkBite(1)).toBe(1);
    expect(darkBite(40)).toBeLessThanOrEqual(6);
  });

  it('warns, then darkens the outer halls: supplies there are gone, the hearth stays lit', () => {
    const e = new CoopEngine('LF', settings({ layout: 'ffa' }), DUO);
    const f = e.getFloor();
    const fl = e.state.match!.flame!;
    for (let t = 1; t < FLAME_GRACE; t++) tick(e, t);
    expect(fl.next).toBeNull();
    tick(e, FLAME_GRACE);
    expect(fl.next).toBe(fl.radii[0]);
    expect(e.state.log.some((l) => l.text.includes('The dark is coming'))).toBe(true);
    // an item far out will be swallowed
    const far = f.flameDist!.findIndex((d) => d > fl.next!);
    f.groundItems.push({ x: far % f.width, y: Math.floor(far / f.width), item: { ...(e.state.heroes.a.inventory[0]) } } as any);
    // the heroes stand in the hearth room (no bites)
    e.state.heroes.a.x = fl.hx;
    e.state.heroes.a.y = fl.hy;
    e.state.heroes.b.x = fl.hx + (f.tiles[fl.hy * f.width + fl.hx + 1].type === TileType.Floor ? 1 : -1);
    e.state.heroes.b.y = fl.hy;
    const at = fl.shrinkAt!;
    for (let t = FLAME_GRACE + 1; t <= at; t++) tick(e, t);
    expect(fl.radius).toBe(fl.radii[0]);
    expect(fl.next).toBeNull();
    expect(f.groundItems.some((g) => g.y * f.width + g.x === far)).toBe(false);
    expect(e.state.heroes.a.hp).toBe(e.state.heroes.a.maxHp);
    expect(fl.warnAt).toBeGreaterThan(at);
  });

  it('a hero who sets off for the hearth when warned is never caught; one who stays is bitten, more each turn, and sees little', () => {
    const e = new CoopEngine('LF', settings({ layout: 'ffa' }), DUO);
    const f = e.getFloor();
    const fl = e.state.match!.flame!;
    const W = f.width;
    for (let t = 1; t <= FLAME_GRACE; t++) tick(e, t);
    // a: at the very edge of the light; walks one step closer each turn. b: at the edge too, stays.
    const edge = f.flameDist!.map((d, i) => [d, i]).filter(([d]) => d === fl.radius).map(([, i]) => i);
    const a = e.state.heroes.a;
    const b = e.state.heroes.b;
    a.x = edge[0] % W;
    a.y = Math.floor(edge[0] / W);
    b.x = edge[edge.length - 1] % W;
    b.y = Math.floor(edge[edge.length - 1] / W);
    f.enemies = [];
    const walk = () => {
      const d = distAt(e, a.x, a.y);
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]]) {
        if (distAt(e, a.x + dx, a.y + dy) === d - 1) {
          a.x += dx;
          a.y += dy;
          return;
        }
      }
    };
    const end = fl.shrinkAt! + 6;
    const hpB: number[] = [];
    for (let t = FLAME_GRACE + 1; t <= end; t++) {
      walk();
      tick(e, t);
      hpB.push(b.hp);
    }
    expect(a.hp).toBe(a.maxHp);
    expect(distAt(e, a.x, a.y)).toBeLessThanOrEqual(fl.radius);
    expect(b.hp).toBeLessThan(b.maxHp);
    expect(b.darkTurns).toBeGreaterThan(3);
    expect(e.state.log.some((l) => l.text.includes('The dark bites b'))).toBe(true);
    // sight in the dark
    e.recomputeAllFOV();
    for (const i of e.state.visibleByHero.b) {
      expect(Math.max(Math.abs((i % W) - b.x), Math.abs(Math.floor(i / W) - b.y))).toBeLessThanOrEqual(DARK_SIGHT);
    }
  });

  it('packets carry no distances, only the dark and soon-dark tiles the team has explored', () => {
    const e = new CoopEngine('LF', settings({ layout: 'ffa' }), DUO);
    const fl = e.state.match!.flame!;
    for (let t = 1; t <= FLAME_GRACE; t++) tick(e, t);
    e.recomputeAllFOV();
    const v = filterStateFor(e.state, { playerId: 'a' });
    const vf = v.floors[v.currentDepth];
    expect(vf.flameDist).toBeUndefined();
    expect(JSON.stringify(v)).not.toContain('flameDist');
    const fv = v.match!.flameView!;
    expect(fv).toBeTruthy();
    for (const i of [...fv.dark, ...fv.warn]) expect(vf.tiles[i].explored).toBe(true);
    // the soon-dark tiles near a's start are marked (a starts at about the outer ring's distance)
    expect(fl.next).not.toBeNull();
    // the server's own state still has them
    expect(e.getFloor().flameDist).toBeTruthy();
  });

  it('the dark ends every match: all bots, 1v1 and 2v2, finish with one result', () => {
    for (const [roster, layout] of [
      [[R('a', 'warrior', { isBot: true }), R('b', 'huntress', { isBot: true })], 'ffa'],
      [[R('a', 'warrior', { isBot: true }), R('b', 'mage', { isBot: true }), R('c', 'rogue', { isBot: true }), R('d', 'cleric', { isBot: true })], 'teams'],
    ] as [CoopRosterEntry[], 'ffa' | 'teams'][]) {
      const e = new CoopEngine('LFB', settings({ layout }, `LFB-${roster.length}`), roster);
      let now = 0;
      for (let t = 0; t < 6000 && e.state.match!.winnerTeam === null; t++) e.tickBots({ now: (now += 1000), force: true });
      const m = e.state.match!;
      const fl = m.flame!;
      const darkDeaths = e.state.log.filter((l) => /defeated by the dark|slain by the dark|the dark/.test(l.text) && /💀|☠️/.test(l.text)).length;
      console.log('flame bots', roster.length, layout, 'turn', e.state.turnId, 'world', Math.floor(e.state.time), 'radius', fl.radius, 'step', fl.step, '/', fl.radii.length, 'darkDeaths', darkDeaths, 'bites', e.state.log.filter((l) => l.text.includes('The dark bites')).length, '|', m.endReason);
      expect(m.winnerTeam).not.toBeNull();
    }
  }, 300_000);

  it('saves and restores mid-warning', () => {
    const e = new CoopEngine('LF', settings({ layout: 'ffa' }), DUO);
    for (let t = 1; t <= FLAME_GRACE; t++) tick(e, t);
    const back = CoopEngine.fromState(JSON.parse(JSON.stringify(e.exportState())));
    expect(back.state.match!.flame).toEqual(e.state.match!.flame);
    expect(back.getFloor().flameDist).toEqual(e.getFloor().flameDist);
  });
});
