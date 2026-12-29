import { describe, expect, it } from 'vitest';
import { GameEngine } from '../src/core/engine';
import { createItemFromTemplate } from '../src/core/content';

describe('co-op inventory mirror', () => {
  it('retains local quickslots across updates and clears removed items', () => {
    const engine = new GameEngine({ seed: 'inventory-mirror', difficulty: 'normal', heroClass: 'rogue', maxDepth: 10 });
    const item = createItemFromTemplate('potion_frost', 'mirror-potion');
    engine.state.hero.inventory.push(item);
    const update = engine.exportState();
    engine.setQuickslot(0, item.id);
    engine.loadMirrorState(update);
    expect(engine.state.hero.quickslots[0]).toBe(item.id);
    update.hero.inventory = update.hero.inventory.filter((i) => i.id !== item.id);
    engine.loadMirrorState(update);
    expect(engine.state.hero.quickslots[0]).toBeNull();
  });
});
