/** Temperaments and the choices they lead to: when each is made, that it runs out, how it is beaten, and that saves keep it. */
import { describe, expect, it } from 'vitest';
import { getEnemyIntent } from '../src/core/ai';
import { ENEMY_TEMPLATES } from '../src/core/content';
import { choiceOf, companyOf, decide, HOLD_TURNS, SCREEN_TURNS, TEMPER_INFO, TEMPERS, temperOf, waysOnto } from '../src/core/foeMind';
import { STALK_PATIENCE } from '../src/core/foeTactics';
import { chebyshev, hasLineOfSight } from '../src/core/fov';
import { hasStatus } from '../src/core/status';
import { TileType, type Enemy, type EnemyKind } from '../src/core/types';
import { SCENARIOS, stage, type Stage } from '../src/sim/ecoScenarios';

const hunt = (s: Stage) => {
  for (const e of Object.values(s.foes)) Object.assign(e, { aiState: 'hunting', awareness: 100, alerted: true, targetX: s.at('@').x, targetY: s.at('@').y });
  return s;
};
const MOUTH = ['##################', '########.........#', '########..a......#', '#....@....b......#', '########..c......#', '########.........#', '##################'];
const HALL = ['############', '#..........#', '#......a...#', '#.@.....b..#', '#..........#', '############'];
const ROOM = ['##########', '#........#', '#.@...a..#', '#.......b#', '#.......c#', '##########'];
const act = (s: Stage, m: string) => decide(s.foes[m], s.floor, s.eng.state.hero, chebyshev(s.foes[m].x, s.foes[m].y, s.eng.state.hero.x, s.eng.state.hero.y)).act;

describe('temperaments', () => {
  it('every ordinary creature has one, every one is used, and each says how to beat it', () => {
    const own = new Set(['mire_sovereign', 'razor_phantom', 'ironclad_colossus', 'sovereign_auric', 'vaelor', 'hollow', 'arcane_ward']);
    for (const k of Object.keys(ENEMY_TEMPLATES) as EnemyKind[]) if (!own.has(k) && !ENEMY_TEMPLATES[k].isBoss) expect(TEMPERS[k], k).toBeTruthy();
    expect(new Set(Object.values(TEMPERS)).size).toBe(Object.keys(TEMPER_INFO).length);
    for (const t of Object.values(TEMPER_INFO)) expect(t.beat.length).toBeGreaterThan(5);
  });
  it('choosing changes nothing and always chooses the same', () => {
    const s = hunt(stage(MOUTH, [{ mark: 'a', kind: 'rat' }, { mark: 'b', kind: 'rat' }], { depth: 6 }));
    const was = JSON.stringify(s.floor.enemies);
    for (let i = 0; i < 5; i++) expect(act(s, 'a')).toBe('hold');
    expect(JSON.stringify(s.floor.enemies)).toBe(was);
  });
});

describe('a pack at the mouth of a passage', () => {
  const at = (depth: number) => hunt(stage(MOUTH, [{ mark: 'a', kind: 'rat' }, { mark: 'b', kind: 'rat' }, { mark: 'c', kind: 'rat' }], { depth }));
  it('waits in the open, says so, and comes in when its patience is spent', () => {
    const s = at(6);
    expect(waysOnto(s.floor, s.at('@').x, s.at('@').y)).toBeLessThanOrEqual(3);
    expect(getEnemyIntent(s.foes.b, s.floor, s.eng.state.hero).label).toMatch(/come out/);
    for (let i = 0; i < 3; i++) s.eng.waitTurn();
    expect(Object.values(s.foes).every((e) => chebyshev(e.x, e.y, s.at('@').x, s.at('@').y) > 1)).toBe(true);
    for (let i = 0; i < HOLD_TURNS + 9; i++) s.eng.waitTurn();
    expect(Object.values(s.foes).some((e) => e.hp <= 0 || chebyshev(e.x, e.y, s.at('@').x, s.at('@').y) <= 1)).toBe(true);
  });
  it('stops waiting once one is hurt, is not taught on the first floors, and one alone just comes', () => {
    const s = at(6);
    s.foes.b.hp -= 1;
    expect(act(s, 'b')).toBe('press');
    expect(act(at(2), 'b')).toBe('press');
    expect(act(hunt(stage(MOUTH, [{ mark: 'a', kind: 'rat' }], { depth: 6 })), 'a')).toBe('press');
  });
});

describe('defenders', () => {
  const at = (depth: number) => {
    const s = hunt(stage(HALL, [{ mark: 'a', kind: 'prison_guard' }, { mark: 'b', kind: 'gilded_chaplain' }], { depth }));
    s.foes.a.oozeCooldown = 9;
    return s;
  };
  it('stand between the hero and who they cover, and not for ever', () => {
    const s = at(7);
    expect(act(s, 'a')).toBe('screen');
    let covered = false;
    for (let i = 0; i < 4; i++) {
      s.eng.waitTurn();
      const { a, b } = s.foes, h = s.eng.state.hero;
      if (chebyshev(a.x, a.y, b.x, b.y) === 1 && chebyshev(a.x, a.y, h.x, h.y) < chebyshev(b.x, b.y, h.x, h.y)) covered = true;
    }
    expect(covered).toBe(true);
    s.foes.a.mind = { screened: SCREEN_TURNS };
    expect(act(s, 'a')).toBe('press');
    expect(act(at(3), 'a')).toBe('press');
  });
});

describe('nerve and temper', () => {
  it('a berserker roars once, at the cost of a turn and its guard', () => {
    const s = hunt(stage(ROOM, [{ mark: 'a', kind: 'brute' }], { depth: 11 }));
    const e = s.foes.a, hp = s.eng.state.hero.hp;
    e.hp = Math.floor(e.maxHp / 2);
    s.eng.waitTurn();
    expect(hasStatus(e.statuses, 'rallied') && hasStatus(e.statuses, 'vulnerable')).toBe(true);
    expect(s.eng.state.hero.hp).toBe(hp);
    e.statuses = [];
    expect(act(s, 'a')).not.toBe('rage');
  });
  it('the last of a pack breaks off once and then comes back; the mindless never do', () => {
    const s = hunt(stage(ROOM, [{ mark: 'a', kind: 'dwarf_ghoul' }, { mark: 'b', kind: 'dwarf_ghoul' }, { mark: 'c', kind: 'dwarf_ghoul' }], { depth: 17 }));
    s.foes.a.mind = { company: 2 };
    s.foes.a.hp = Math.floor(s.foes.a.maxHp * 0.55);
    expect(act(s, 'a')).not.toBe('quail');
    s.foes.b.hp = s.foes.c.hp = 0;
    expect(companyOf(s.foes.a, s.floor)).toHaveLength(0);
    expect(act(s, 'a')).toBe('quail');
    s.eng.waitTurn();
    expect(s.foes.a.aiState).toBe('fleeing');
    for (let i = 0; i < 9; i++) s.eng.waitTurn();
    expect(s.foes.a.aiState).not.toBe('fleeing');
    const sk = hunt(stage(ROOM, [{ mark: 'a', kind: 'skeleton' }], { depth: 7 }));
    sk.foes.a.mind = { company: 3 };
    sk.foes.a.hp = 2;
    expect(act(sk, 'a')).toBe('press');
  });
});

describe('getting about', () => {
  it('a hunter shut out by its own side waits its turn: it never wanders off', () => {
    const s = hunt(stage(['###########', '#@.a.b.c..#', '###########'], [{ mark: 'a', kind: 'skeleton' }, { mark: 'b', kind: 'skeleton' }, { mark: 'c', kind: 'skeleton' }], { depth: 7 }));
    let last = [99, 99, 99];
    for (let i = 0; i < 8; i++) {
      s.eng.waitTurn();
      const now = ['a', 'b', 'c'].map((m) => chebyshev(s.foes[m].x, s.foes[m].y, s.eng.state.hero.x, s.eng.state.hero.y));
      if (['a', 'b', 'c'].every((m) => s.foes[m].hp > 0)) now.forEach((d, k) => expect(d).toBeLessThanOrEqual(last[k]));
      last = now;
    }
  });
  it('one that is shot from where it cannot go gets out of sight', () => {
    const s = hunt(stage(['###########', '#@..x..a..#', '#...y.....#', '#...z..O..#', '#...w.....#', '###########'], [{ mark: 'a', kind: 'monk_enemy' }], { depth: 7 }));
    for (const m of ['x', 'y', 'z', 'w']) s.floor.tiles[s.at(m).y * s.floor.width + s.at(m).x].type = TileType.Chasm;
    const hero = s.eng.state.hero, e = s.foes.a, gap = chebyshev(e.x, e.y, hero.x, hero.y);
    s.eng.waitTurn();
    expect([e.x, e.y]).toEqual([s.at('a').x, s.at('a').y]); // unhurt, it stands and watches
    e.hp -= 3;
    s.eng.waitTurn();
    s.eng.waitTurn();
    expect(chebyshev(e.x, e.y, hero.x, hero.y) > gap || !hasLineOfSight(s.floor, e.x, e.y, hero.x, hero.y, 12)).toBe(true);
  });
});

describe('saves', () => {
  it('a waiting stalker, a cry for help and a made-up mind come back as they were', () => {
    const s = hunt(stage(ROOM, [{ mark: 'a', kind: 'gnoll' }], { depth: 7 }));
    for (let i = 0; i < 3; i++) s.eng.waitTurn();
    expect(s.foes.a.stalkTurns).toBeGreaterThan(0);
    expect(s.foes.a.stalkTurns).toBeLessThan(STALK_PATIENCE);
    const e = JSON.parse(JSON.stringify(s.foes.a)) as Enemy;
    expect(e.stalkTurns).toBe(s.foes.a.stalkTurns);
    expect(e.stalking).toBe(true);
    expect(e.mind).toEqual(s.foes.a.mind);
  });
  it('a reloaded floor plays on exactly as the one it was saved from', () => {
    const go = () => hunt(stage(MOUTH, [{ mark: 'a', kind: 'rat' }, { mark: 'b', kind: 'gnoll' }, { mark: 'c', kind: 'dwarf_ghoul' }], { depth: 6, seed: 'SAME' }));
    const one = go(), two = go();
    for (let i = 0; i < 4; i++) { one.eng.waitTurn(); two.eng.waitTurn(); }
    two.floor.enemies = JSON.parse(JSON.stringify(two.floor.enemies));
    two.eng.debugResync();
    one.eng.debugResync();
    for (let i = 0; i < 8; i++) { one.eng.waitTurn(); two.eng.waitTurn(); }
    expect(two.floor.enemies.map((e) => [e.x, e.y, e.hp, e.aiState])).toEqual(one.floor.enemies.map((e) => [e.x, e.y, e.hp, e.aiState]));
  });
  it('the scenarios play, and the choice is there for the developer panel', () => {
    for (const id of ['corridor-mouth', 'cover-the-caster']) {
      const r = SCENARIOS.find((q) => q.id === id)!.run();
      expect(r.lines.length).toBeGreaterThan(4);
      expect(Object.values(r.stage.foes).some((e) => choiceOf(e))).toBe(true);
    }
    expect(temperOf('hollow')).toBe('mindless');
  });
});
