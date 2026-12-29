import { describe, expect, it } from 'vitest';
import { createEnemyFromTemplate } from '../src/core/content';
import { createEnemyModel } from '../src/render/models';

// Bot watch 2026-12-11 frame 4: a Cistern Vole's HP bar hung a tile above it, reading as a stray bar on the floor
describe('botwatch review 2026-12-11', () => {
  it('overhead HP bar and marks sit just above the model, not at one fixed height', () => {
    const prevDoc = globalThis.document;
    const ctx = new Proxy({}, { get: () => () => ({ addColorStop: () => {} }) });
    (globalThis as unknown as { document: unknown }).document = {
      createElement: () => ({ width: 64, height: 64, getContext: () => ctx }),
    };
    try {
      const vole = createEnemyModel(createEnemyFromTemplate('rat', 'v', 1, 1, 'normal'));
      const voleY = vole.root.userData.overheadY as number;
      expect(voleY).toBeLessThan(0.9);
      expect(vole.hpBarBg!.position.y).toBe(voleY);
      expect(vole.alertSprite!.position.y).toBeGreaterThan(voleY);
      const boss = createEnemyFromTemplate('rat', 'b', 1, 1, 'normal');
      boss.isBoss = true;
      expect(createEnemyModel(boss).root.userData.overheadY).toBe(1.45);
    } finally {
      (globalThis as unknown as { document: unknown }).document = prevDoc;
    }
  });
});
