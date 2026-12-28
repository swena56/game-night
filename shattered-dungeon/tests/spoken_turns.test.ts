import { describe, expect, it } from 'vitest';
import { GameEngine } from '../src/core/engine';
import { TileType, type DungeonFloor, type Enemy, type Hero, type LogEntry } from '../src/core/types';
import { linesToAnnounce } from '../src/ui/LogAnnouncer';
import { hear, turnReport, waysFrom, whereabouts } from '../src/ui/spoken';

const eng = () => new GameEngine({ seed: 'SPOKEN-1', difficulty: 'normal', heroClass: 'warrior', maxDepth: 5 });
const foe = (over: Partial<Enemy>) => ({ id: 'e1', name: 'Cave Rat', x: 5, y: 5, hp: 8, maxHp: 8, aiState: 'hunting', statuses: [], ...over }) as Enemy;
const listen = (e: GameEngine, foes: Enemy[] = []) => hear(e.state.hero, e.getFloor(), foes, e.state.currentDepth);

describe('speak every turn (roadmap TW-304)', () => {
  it('says where something is the way the keys go', () => {
    expect(whereabouts({ x: 5, y: 5 }, { x: 5, y: 4 })).toBe('north, beside you');
    expect(whereabouts({ x: 5, y: 5 }, { x: 8, y: 7 })).toBe('south-east, 3 tiles');
  });

  it('says health whenever it changes, and a shield that was knocked off', () => {
    const e = eng(), was = listen(e), h = e.state.hero;
    h.hp -= 3;
    expect(turnReport(was, listen(e), h.maxHp)[0]).toMatch(new RegExp(`^Health ${h.hp} of ${h.maxHp}`));
    const hurt = listen(e);
    expect(turnReport(hurt, listen(e), h.maxHp)).toEqual([]);
    h.shield = Math.max(0, h.shield - 1);
    if (hurt.shield) expect(turnReport(hurt, listen(e), h.maxHp)[0]).toMatch(/^Health/);
  });

  it('names a foe when it comes into sight and when it moves, the nearest first, and says when none is left', () => {
    const e = eng(), { x, y } = e.state.hero, none = listen(e);
    const rat = foe({ x: x + 3, y }), bat = foe({ id: 'e2', name: 'Bat', x: x + 1, y });
    const two = listen(e, [rat, bat]);
    expect(turnReport(none, two, 20)).toEqual(['Bat, east, beside you, 8 of 8', 'Cave Rat, east, 3 tiles, 8 of 8']);
    expect(turnReport(two, listen(e, [rat, bat]), 20)).toEqual([]);
    rat.x--;
    expect(turnReport(two, listen(e, [rat, bat]), 20)).toEqual(['Cave Rat, east, 2 tiles, 8 of 8']);
    expect(turnReport(two, none, 20)).toEqual(['No foe in sight']);
  });

  it('keeps a crowd short', () => {
    const e = eng(), { x, y } = e.state.hero;
    const crowd = Array.from({ length: 6 }, (_, i) => foe({ id: `c${i}`, x: x + 1 + i, y }));
    const said = turnReport(listen(e), listen(e, crowd), 20);
    expect(said).toHaveLength(4);
    expect(said[3]).toBe('3 more');
  });

  it('leaves out allies and the dead', () => {
    const e = eng();
    expect(listen(e, [foe({ isAlly: true }), foe({ id: 'e3', hp: 0 })]).foes.size).toBe(0);
  });

  it('tells the ways on, and only when they change', () => {
    const floor = { width: 3, height: 3, tiles: Array.from({ length: 9 }, () => ({ type: TileType.Wall })) } as unknown as DungeonFloor;
    const open = (...at: number[]) => at.forEach((i) => { floor.tiles[i].type = TileType.Floor; });
    expect(waysFrom(floor, { x: 1, y: 1 })).toBe('no way on');
    open(1, 5);
    expect(waysFrom(floor, { x: 1, y: 1 })).toBe('open north and east');
    open(3, 7);
    expect(waysFrom(floor, { x: 1, y: 1 })).toBe('open on all sides');
    const e = eng(), was = listen(e);
    expect(turnReport({ ...was, x: was.x - 1 }, was, 20)).toEqual([]);
    expect(turnReport({ ...was, x: was.x - 1, ways: 'open east' }, was, 20)).toHaveLength(1);
  });

  it('reads the routine lines too, five at most', () => {
    const log = Array.from({ length: 8 }, (_, i) => ({ id: i + 1, turn: 1, text: `You hit ${i}.`, tone: 'combat' })) as LogEntry[];
    expect(linesToAnnounce(log, 0)).toEqual([]);
    expect(linesToAnnounce(log, 0, true)).toEqual(['You hit 3.', 'You hit 4.', 'You hit 5.', 'You hit 6.', 'You hit 7.']);
  });

  it('covers every loss of health on a long walk', () => {
    const e = eng();
    let was = listen(e), lost = 0;
    const unsaid: string[] = [];
    for (let i = 0; i < 400 && e.state.status === 'playing'; i++) {
      if (e.state.boonOffer?.length) e.skipStartBoon();
      const dir = [[0, -1], [1, 0], [0, 1], [-1, 0]][(i * 7 + (i >> 3)) % 4];
      e.moveOrAct(dir[0], dir[1]);
      const now = hear(e.state.hero as Hero, e.getFloor(), e.getVisibleEnemies(), e.state.currentDepth), said = turnReport(was, now, e.state.hero.maxHp);
      if (now.hp < was.hp) { lost++; if (!said[0]?.startsWith('Health')) unsaid.push(said.join()); }
      was = now;
    }
    expect(lost).toBeGreaterThan(0);
    expect(unsaid).toEqual([]);
  });
});

describe('keys in a window', () => {
  const key = (k: string, prevented = false) => ({ key: k, shiftKey: false, defaultPrevented: prevented, preventDefault: () => {} }) as unknown as KeyboardEvent;
  it('leaves an arrow alone that the window has already answered', async () => {
    const { handleModalKeyNav } = await import('../src/ui/focusNav');
    const el = { querySelectorAll: () => { throw new Error('looked for a control'); } } as unknown as HTMLElement;
    expect(handleModalKeyNav(el, key('ArrowDown', true))).toBe(false);
  });
  it('lets a slider, a line of text and a list keep the arrows they need', async () => {
    const { keepsArrow } = await import('../src/ui/focusNav');
    const input = (type: string) => ({ tagName: 'INPUT', type }) as unknown as Element;
    expect(keepsArrow(input('range'), 'left')).toBe(true);
    expect(keepsArrow(input('range'), 'down')).toBe(false);
    expect(keepsArrow(input('text'), 'right')).toBe(true);
    expect(keepsArrow(input('radio'), 'down')).toBe(true);
    expect(keepsArrow({ tagName: 'SELECT' } as Element, 'up')).toBe(true);
    expect(keepsArrow(input('checkbox'), 'left')).toBe(false);
    expect(keepsArrow({ tagName: 'BUTTON' } as Element, 'left')).toBe(false);
  });
  it('has the four diagonals without a numpad', async () => {
    const { helpRows, moveForKey } = await import('../src/ui/keymap');
    expect(['Home', 'PageUp', 'End', 'PageDown'].map((k) => moveForKey(k))).toEqual([[-1, -1], [1, -1], [-1, 1], [1, 1]]);
    expect(helpRows().some(([k]) => k.startsWith('Home'))).toBe(true);
  });
});
