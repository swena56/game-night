import { describe, expect, it } from 'vitest';
import { createEnemyFromTemplate, createItemFromTemplate } from '../src/core/content';
import { pickWeaponArtMomentTarget } from '../src/core/combatTactics';
import { GameEngine } from '../src/core/engine';
import { TileType } from '../src/core/types';
import { computeTurnPreview } from '../src/ui/turnPreview';

describe('TW-104 & TW-804 combat readability', () => {
  it('inspectTile reports active Weapon Art Moment cues when ready and inactive otherwise', () => {
    const eng = new GameEngine({ seed: 'READ-1', difficulty: 'normal', heroClass: 'warrior', maxDepth: 10 });
    eng.skipStartBoon();
    const floor = eng.getFloor();
    const cx = Math.floor(floor.width / 2);
    const cy = Math.floor(floor.height / 2);
    for (let y = cy - 2; y <= cy + 2; y++) {
      for (let x = cx - 2; x <= cx + 2; x++) {
        const t = floor.tiles[y * floor.width + x];
        t.type = TileType.Floor;
        t.visible = true;
        t.explored = true;
      }
    }
    eng.state.hero.x = cx;
    eng.state.hero.y = cy;
    eng.state.hero.equipment.weapon = createItemFromTemplate('spear', 'sp1', { identified: true });
    const foe = createEnemyFromTemplate('gnoll', 'g1', cx + 1, cy, 'normal');
    foe.aiState = 'hunting';
    foe.alerted = true;
    floor.enemies = [foe];

    const plainInfo = eng.inspectTile(foe.x, foe.y);
    expect(plainInfo?.enemyMomentActive).toBe(false);
    expect(pickWeaponArtMomentTarget(floor, eng.state.hero, 2, floor.enemies)).toBeNull();

    foe.windup = { moveId: 'gnoll', tiles: [{ x: cx, y: cy }], fromX: foe.x, fromY: foe.y, name: 'Gnoll Charge', icon: '!', counter: 'sidestep' };
    const momentInfo = eng.inspectTile(foe.x, foe.y);
    expect(momentInfo?.enemyMomentActive).toBe(true);
    expect(momentInfo?.enemyMoment).toMatch(/180%/);
    expect(pickWeaponArtMomentTarget(floor, eng.state.hero, 2, floor.enemies)?.id).toBe(foe.id);
  });

  it('computeTurnPreview flags enemy wind-up tiles along a hovered move path', () => {
    const eng = new GameEngine({ seed: 'READ-2', difficulty: 'normal', heroClass: 'warrior', maxDepth: 10 });
    eng.skipStartBoon();
    const floor = eng.getFloor();
    const cx = Math.floor(floor.width / 2);
    const cy = Math.floor(floor.height / 2);
    for (let y = cy - 2; y <= cy + 2; y++) {
      for (let x = cx - 2; x <= cx + 3; x++) {
        const t = floor.tiles[y * floor.width + x];
        t.type = TileType.Floor;
        t.visible = true;
        t.explored = true;
        t.fire = 0;
        t.toxicGas = 0;
        t.trap = undefined;
      }
    }
    eng.state.hero.x = cx;
    eng.state.hero.y = cy;
    const foe = createEnemyFromTemplate('gnoll', 'winder', cx + 3, cy, 'normal');
    foe.windup = {
      moveId: 'gnoll',
      tiles: [{ x: cx + 1, y: cy }],
      fromX: foe.x,
      fromY: foe.y,
      name: 'Gnoll Charge',
      icon: '!',
      counter: 'sidestep',
    };
    floor.enemies = [foe];

    const preview = computeTurnPreview(eng.state, cx + 2, cy);
    expect(preview).not.toBeNull();
    expect(preview!.hazardTicks.some((h) => h.kind === 'windup' && h.x === cx + 1 && h.y === cy)).toBe(true);
  });
});
