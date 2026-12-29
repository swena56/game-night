import { describe, expect, it } from 'vitest';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { CoopEngine } from '../src/core/coopEngine';
import { createItemFromTemplate } from '../src/core/content';
import { TradeModal } from '../src/ui/CoopModal';
import type { CoopRoomSettings } from '../src/core/coopTypes';

const settings: CoopRoomSettings = {
  seed: 'TRADE-PRIVACY', difficulty: 'normal', maxPlayers: 4, maxDepth: 5,
  hardcore: false, lootMode: 'free_for_all', turnTimerSec: 20, isPublic: false, roomName: 'Test',
};

describe('co-op trade item privacy', () => {
  it('shows the supplied unidentified appearance and does not hide an unknown cursed item', () => {
    const item = createItemFromTemplate('potion_toxic_gas', 'unknown-potion', { identified: false });
    const cursed = createItemFromTemplate('longsword', 'unknown-curse', { identified: false, cursed: true });
    const engine = new CoopEngine('TRADE-UI', settings, [{ playerId: 'a', name: 'A', heroClass: 'warrior' }, { playerId: 'b', name: 'B', heroClass: 'mage' }]);
    const html = renderToStaticMarkup(React.createElement(TradeModal, {
      allies: [engine.state.heroes.b], items: [item, cursed], onGive: () => {}, onClose: () => {},
      getDisplayName: (entry) => entry.id === item.id ? 'Amber Potion' : 'Longsword',
      getDisplayColor: (entry) => entry.id === item.id ? '#aabbcc' : entry.color,
    }));
    expect(html).toContain('Amber Potion');
    expect(html).not.toContain(item.name);
    expect(html).toContain('#aabbcc');
    expect(html).toContain('Longsword');
  });

  it('trades backpack cursed gear and logs an unidentified potion by its appearance', () => {
    const engine = new CoopEngine('TRADE-LOG', settings, [{ playerId: 'a', name: 'A', heroClass: 'warrior' }, { playerId: 'b', name: 'B', heroClass: 'mage' }]);
    engine.getFloor().enemies = [];
    const a = engine.state.heroes.a, b = engine.state.heroes.b;
    b.x = a.x + 1; b.y = a.y;
    engine.recomputeAllFOV(); engine.updateTurnMode();
    const item = createItemFromTemplate('potion_toxic_gas', 'unknown-potion', { identified: false });
    const cursed = createItemFromTemplate('longsword', 'unknown-curse', { identified: false, cursed: true });
    a.inventory.push(item, cursed);
    a.quickslots[0] = cursed.id;
    expect(engine.handlePlayerCommand('a', { type: 'give_item', targetHeroId: 'b', itemId: item.id }).ok).toBe(true);
    const log = engine.state.log.find((line) => line.text.includes('gave'))!.text;
    expect(log).toContain(`${engine.state.potionAliases[item.templateId].label} Potion`);
    expect(log).not.toContain(item.name);
    expect(engine.handlePlayerCommand('a', { type: 'give_item', targetHeroId: 'b', itemId: cursed.id }).ok).toBe(true);
    expect(b.inventory.some((entry) => entry.id === cursed.id && entry.cursed)).toBe(true);
    expect(a.quickslots[0]).toBeNull();
  });
});
