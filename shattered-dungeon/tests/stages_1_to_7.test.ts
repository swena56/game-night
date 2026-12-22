import { describe, expect, it } from 'vitest';
import { GameEngine } from '../src/core/engine';
import {
  buildDiagnosticSnapshot,
  describeSoundCaption,
  getActionUnavailableReason,
  inspectNearbyTiles,
  searchRulesReference,
} from '../src/ui/accessibility';
import { createItemFromTemplate } from '../src/core/content';
import { buildTestMapFloor } from '../src/core/testMap';
import { TileType, type Item } from '../src/core/types';

describe('Stages 1-7 Shattered Dungeon completion suite', () => {
  it('Stage 1: board inspector, directional captions, unavailable reasons, rules search, diagnostics', () => {
    const eng = new GameEngine({ seed: 'stage1-seed', heroClass: 'warrior', difficulty: 'normal', maxDepth: 25 });
    const state = eng.state;
    const inspected = inspectNearbyTiles(state, eng, 5);
    expect(Array.isArray(inspected)).toBe(true);

    const caption = describeSoundCaption(
      { type: 'trap_triggered', x: state.hero.x + 2, y: state.hero.y - 1, kind: 'fire' },
      { x: state.hero.x, y: state.hero.y },
    );
    expect(caption?.direction).toBe('North-East');
    expect(caption?.priority).toBe('high');

    expect(getActionUnavailableReason({ cooldown: 2 })).toBe('Cooldown: 2 turns');
    expect(getActionUnavailableReason({ maxCharges: 3, charges: 0 })).toBe('No charges left');
    expect(searchRulesReference('stealth').length).toBeGreaterThan(0);

    const diag = buildDiagnosticSnapshot(state);
    expect(diag.seed).toBe('stage1-seed');
    expect(diag.heroClass).toBe('warrior');
  });

  it('look around lists every thing in sight, keeps unidentified items secret, and joins a pool into one line', () => {
    const eng = new GameEngine({ seed: 'look', heroClass: 'warrior', difficulty: 'normal', maxDepth: 25 });
    eng.state.floors[1] = buildTestMapFloor(1);
    Object.assign(eng.state.hero, { x: 15, y: 14 });
    const f = eng.getFloor();
    const { x, y } = eng.state.hero;
    const at = (dx: number, dy: number) => f.tiles[(y + dy) * f.width + x + dx];
    f.groundItems.push({ x: x + 1, y, item: createItemFromTemplate('potion_strength', 'look_potion') });
    f.barrels = [{ id: 'b', x: x - 1, y, kind: 'explosive', intact: true }];
    for (const [dx, dy] of [[2, 1], [3, 1], [3, 0]]) at(dx, dy).type = TileType.Lava;
    eng.recomputeFOV();
    const said = inspectNearbyTiles(eng.state, eng, 8).map((e) => e.summary);
    expect(said.filter((t) => t.startsWith('Treasure Chest')).length).toBeGreaterThanOrEqual(1);
    expect(said.some((t) => t.includes('Powder Keg'))).toBe(true);
    expect(said.filter((t) => t.startsWith('Molten Lava'))).toEqual([expect.stringContaining('(3 tiles)')]);
    expect(said).toContain(eng.getDisplayName(f.groundItems.find((g) => g.item.id === 'look_potion')!.item));
    expect(said.join()).not.toContain('Strength');
  });
});
