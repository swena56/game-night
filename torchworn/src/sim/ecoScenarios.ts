/**
 * Living dungeon: small, reproducible set pieces for watching the senses, sound and ecology rules at work.
 *
 * Each is a drawn map, a cast and a short script of hero turns, played on the real engine from a fixed seed, so what a
 * test asserts, `scripts/ecosystem.ts` prints and the dev panel shows are the same thing.
 */
import { GameEngine } from '../core/engine';
import { createEnemyFromTemplate } from '../core/content';
import { awarenessState } from '../core/awareness';
import { buildTestMapFloor } from '../core/testMap';
import { TileType, type AIState, type DungeonFloor, type Enemy, type EnemyKind } from '../core/types';
import type { TorchStance } from '../core/light';

export interface CastMember { mark: string; kind: EnemyKind; state?: AIState }

const GLYPHS: Record<string, TileType> = {
  '#': TileType.Wall, '.': TileType.Floor, '+': TileType.DoorClosed, "'": TileType.DoorOpen, '~': TileType.Water,
  '"': TileType.HighGrass, 'O': TileType.Pillar, 'B': TileType.Crate,
};

export interface Stage { eng: GameEngine; floor: DungeonFloor; foes: Record<string, Enemy>; at: (mark: string) => { x: number; y: number } }

/**
 * Put a drawn map on the test floor with the hero at '@' and each foe at its mark. Letters that aren't terrain are
 * floor and can be looked up with `at`. No torches, no sconces: the only light is what the scene brings.
 */
export function stage(map: string[], cast: CastMember[], opts: { depth?: number; torch?: TorchStance; heroClass?: 'warrior' | 'rogue'; seed?: string } = {}): Stage {
  const eng = new GameEngine({ seed: opts.seed ?? 'ECO', difficulty: 'normal', heroClass: opts.heroClass ?? 'warrior', maxDepth: 25 });
  eng.skipStartBoon();
  eng.debugLoadTestMap(opts.depth ?? 1);
  const floor = eng.getFloor();
  const blank = buildTestMapFloor(floor.depth, floor.seed).tiles[floor.width + 1];
  floor.torches = [];
  floor.sconces = [];
  floor.chests = [];
  floor.shopItems = [];
  floor.merchant = undefined;
  floor.groundItems = [];
  floor.enemies = [];
  floor.barrels = [];
  floor.tiles = floor.tiles.map(() => ({ ...blank, type: TileType.Wall, roomId: -1, explored: false, visible: false }));
  const marks = new Map<string, { x: number; y: number }>();
  map.forEach((row, y) => [...row].forEach((ch, x) => {
    const c = floor.tiles[(y + 1) * floor.width + x + 1];
    c.type = GLYPHS[ch] ?? TileType.Floor;
    if (c.type !== TileType.Wall) c.roomId = 0;
    if (!(ch in GLYPHS)) marks.set(ch, { x: x + 1, y: y + 1 });
  }));
  const at = (m: string) => {
    const p = marks.get(m);
    if (!p) throw new Error(`No mark ${m} on this map`);
    return p;
  };
  const hero = eng.state.hero;
  Object.assign(hero, at('@'));
  hero.hp = hero.maxHp = 200;
  hero.torchStance = opts.torch ?? 'bright';
  const foes: Record<string, Enemy> = {};
  for (const m of cast) {
    const p = at(m.mark);
    const e = createEnemyFromTemplate(m.kind, `eco-${m.mark}`, p.x, p.y, 'normal');
    e.aiState = m.state ?? 'wandering';
    e.alerted = false;
    e.targetX = null;
    e.targetY = null;
    floor.enemies.push(e);
    foes[m.mark] = e;
  }
  eng.debugResync();
  return { eng, floor, foes, at };
}

/** One line per foe: where it is and what it is thinking. */
export function report(s: Stage): string {
  return Object.entries(s.foes)
    .map(([m, e]) => (e.hp <= 0 ? `${m} ${e.kind}: dead` : `${m} ${e.kind} (${e.x},${e.y}) ${awarenessState(e)}${e.aiState === 'sleeping' ? ', asleep' : ''}${e.targetX !== null ? ` -> (${e.targetX},${e.targetY})` : ''} hp ${e.hp}`))
    .join('; ');
}

export interface Scenario { id: string; what: string; run: () => { stage: Stage; lines: string[] } }

function play(s: Stage, turns: number, act: (i: number) => void = () => s.eng.waitTurn()): string[] {
  const lines = [`start: ${report(s)}`];
  for (let i = 0; i < turns; i++) {
    act(i);
    lines.push(`turn ${i + 1}: ${report(s)}`);
  }
  return lines;
}

const TWO_ROOMS = [
  '###################',
  '#......#..........#',
  '#......#..........#',
  '#...@..+....a.....#',
  '#......#..........#',
  '#......#.......b..#',
  '###################',
];

const MOUTH = [
  '##################',
  '########.........#',
  '########..a......#',
  '#....@....b......#',
  '########..c......#',
  '########.........#',
  '##################',
];
const HALL = [
  '############',
  '#..........#',
  '#......a...#',
  '#.@.....b..#',
  '#..........#',
  '############',
];

export const SCENARIOS: Scenario[] = [
  {
    id: 'next-room', what: 'A fight behind a shut door brings a guard to look, without telling it who is there',
    run: () => {
      const s = stage(TWO_ROOMS, [{ mark: 'a', kind: 'prison_guard' }, { mark: 'b', kind: 'golem' }]);
      return { stage: s, lines: play(s, 8, (i) => (i === 0 ? s.eng.debugNoise(s.at('@').x, s.at('@').y, 12) : s.eng.waitTurn())) };
    },
  },
  {
    id: 'torch-out', what: 'The same walk past the same guard: seen with a torch, missed without one',
    run: () => {
      const map = ['##########', '#........#', '#@.....a.#', '#........#', '##########'];
      const lit = stage(map, [{ mark: 'a', kind: 'prison_guard' }]);
      const dark = stage(map, [{ mark: 'a', kind: 'prison_guard' }], { torch: 'doused' });
      return { stage: dark, lines: ['torch bright', ...play(lit, 3), 'torch out', ...play(dark, 3)] };
    },
  },
  {
    id: 'dark-hunters', what: 'In the dark a bat finds you by echo and a guard does not',
    run: () => {
      const s = stage(['###########', '#.........#', '#a...@...b#', '#.........#', '###########'], [{ mark: 'a', kind: 'bat' }, { mark: 'b', kind: 'prison_guard' }], { torch: 'doused' });
      return { stage: s, lines: play(s, 3) };
    },
  },
  {
    id: 'corridor-mouth', what: 'A pack will not file into a passage after you while it is unhurt, and runs out of patience',
    run: () => {
      const s = stage(MOUTH, [{ mark: 'a', kind: 'rat' }, { mark: 'b', kind: 'rat' }, { mark: 'c', kind: 'rat' }], { depth: 6 });
      for (const e of Object.values(s.foes)) Object.assign(e, { aiState: 'hunting', awareness: 100, targetX: s.at('@').x, targetY: s.at('@').y });
      return { stage: s, lines: play(s, 10) };
    },
  },
  {
    id: 'cover-the-caster', what: 'A guard stands between you and the one doing the mending',
    run: () => {
      const s = stage(HALL, [{ mark: 'a', kind: 'prison_guard' }, { mark: 'b', kind: 'gilded_chaplain' }], { depth: 7 });
      s.foes.a.oozeCooldown = 9;
      for (const e of Object.values(s.foes)) Object.assign(e, { aiState: 'hunting', awareness: 100, targetX: s.at('@').x, targetY: s.at('@').y });
      return { stage: s, lines: play(s, 5) };
    },
  },
];

