import { describe, expect, it, vi } from 'vitest';
import { playEventSound, type EventSoundContext } from '../src/audio/eventSounds';
import type { DungeonAudio } from '../src/audio/sound';
import { createEnemyFromTemplate, ENEMY_TEMPLATES } from '../src/core/content';
import { createEnemyModel } from '../src/render/models';
import type { EnemyKind, SimEvent } from '../src/core/types';

function makeMockAudio() {
  return {
    playFootstep: vi.fn(),
    playHit: vi.fn(),
    playMiss: vi.fn(),
    playDoor: vi.fn(),
    playPickup: vi.fn(),
    playCoins: vi.fn(),
    playLevelUp: vi.fn(),
    playWandZap: vi.fn(),
    playUpgradeChime: vi.fn(),
    playRegionEnter: vi.fn(),
    playBossTelegraph: vi.fn(),
    playBleedTick: vi.fn(),
    playDeath: vi.fn(),
    playTrap: vi.fn(),
    playExplosion: vi.fn(),
    playChestOpen: vi.fn(),
    playAlert: vi.fn(),
    playStairs: vi.fn(),
    playHeal: vi.fn(),
    playThrow: vi.fn(),
    playLightning: vi.fn(),
    playSearch: vi.fn(),
    playStatus: vi.fn(),
  };
}

function makeCtx(overrides: Partial<EventSoundContext> = {}): EventSoundContext {
  return {
    pan: (x) => (x > 5 ? 0.5 : -0.5),
    footSurface: () => 'water',
    isHero: (id) => id === 'hero',
    heroMaxHp: 40,
    heroId: 'hero',
    heroPos: { x: 3, y: 3 },
    ascending: false,
    ...overrides,
  };
}

describe('Phase 3: unified event sound mapping', () => {
  it('voices footsteps only for hero actors with tile surface', () => {
    const aud = makeMockAudio();
    const ctx = makeCtx();
    playEventSound(aud as unknown as DungeonAudio, { type: 'actor_moved', actorId: 'enemy-1', fromX: 1, fromY: 1, toX: 2, toY: 2 }, ctx);
    expect(aud.playFootstep).not.toHaveBeenCalled();

    playEventSound(aud as unknown as DungeonAudio, { type: 'actor_moved', actorId: 'hero', fromX: 1, fromY: 1, toX: 2, toY: 2 }, ctx);
    expect(aud.playFootstep).toHaveBeenCalledWith('water', 0, 1); // your own steps: centred, full level
  });

  it('distinguishes gold coins from normal item pickups', () => {
    const aud = makeMockAudio();
    const ctx = makeCtx();
    playEventSound(aud as unknown as DungeonAudio, { type: 'item_pickup', x: 2, y: 2, itemName: '35 Gold' }, ctx);
    playEventSound(aud as unknown as DungeonAudio, { type: 'item_pickup', x: 2, y: 2, itemName: 'Healing Potion' }, ctx);
    expect(aud.playCoins).toHaveBeenCalledTimes(1);
    expect(aud.playPickup).toHaveBeenCalledTimes(1);
  });

  it('distinguishes descending vs ascending stairs', () => {
    const aud = makeMockAudio();
    playEventSound(aud as unknown as DungeonAudio, { type: 'floor_changed', depth: 2 }, makeCtx({ ascending: false }));
    playEventSound(aud as unknown as DungeonAudio, { type: 'floor_changed', depth: 1 }, makeCtx({ ascending: true }));
    expect(aud.playStairs).toHaveBeenNthCalledWith(1, true);
    expect(aud.playStairs).toHaveBeenNthCalledWith(2, false);
  });

  it('filters regrowth 1-HP heals and deduplicates hero wand projectiles', () => {
    const aud = makeMockAudio();
    const ctx = makeCtx();
    // 1 HP tick ignored, enemy heal ignored, real hero heal plays
    playEventSound(aud as unknown as DungeonAudio, { type: 'heal', targetId: 'hero', amount: 1, x: 3, y: 3 }, ctx);
    playEventSound(aud as unknown as DungeonAudio, { type: 'heal', targetId: 'enemy-1', amount: 12, x: 4, y: 4 }, ctx);
    playEventSound(aud as unknown as DungeonAudio, { type: 'heal', targetId: 'hero', amount: 10, x: 3, y: 3 }, ctx);
    expect(aud.playHeal).toHaveBeenCalledTimes(1);

    // Styled bolt from hero tile is skipped (zap_fx voices it); enemy bolt plays
    playEventSound(aud as unknown as DungeonAudio, { type: 'projectile', fromX: 3, fromY: 3, toX: 7, toY: 3, color: '#fff', style: 'fire' }, ctx);
    expect(aud.playThrow).not.toHaveBeenCalled();
    playEventSound(aud as unknown as DungeonAudio, { type: 'projectile', fromX: 7, fromY: 3, toX: 3, toY: 3, color: '#fff', style: 'arrow' }, ctx);
    expect(aud.playThrow).toHaveBeenCalledWith('arrow', 0.5);
  });

  it('maps traps, explosions, alerts, searches, chests, lightning, and statuses', () => {
    const aud = makeMockAudio();
    const ctx = makeCtx();
    const events: SimEvent[] = [
      { type: 'trap_triggered', x: 6, y: 2, kind: 'fire' },
      { type: 'explosion', x: 6, y: 2, radius: 2, color: '#f97316' },
      { type: 'chest_opened', x: 2, y: 2 },
      { type: 'enemy_alert', enemyId: 'e1', state: 'alert', x: 6, y: 2 },
      { type: 'enemy_alert', enemyId: 'e1', state: 'lost', x: 6, y: 2 },
      { type: 'lightning_arc', points: [{ x: 3, y: 3 }, { x: 7, y: 3 }], color: '#93c5fd' },
      { type: 'search_pulse', x: 3, y: 3, found: 2 },
      { type: 'status_applied', targetId: 'hero', kind: 'poison', x: 3, y: 3 },
    ];
    for (const ev of events) playEventSound(aud as unknown as DungeonAudio, ev, ctx);

    expect(aud.playTrap).toHaveBeenCalledWith('fire', 0.5);
    expect(aud.playExplosion).toHaveBeenCalledWith(0.5, true);
    expect(aud.playChestOpen).toHaveBeenCalledTimes(1);
    expect(aud.playAlert).toHaveBeenCalledTimes(1);
    expect(aud.playLightning).toHaveBeenCalledWith(0.5);
    expect(aud.playSearch).toHaveBeenCalledWith(2);
    expect(aud.playStatus).toHaveBeenCalledWith('poison', -0.5);
  });
});

describe('Phase 3: distinct 3D enemy models', () => {
  it('constructs a valid 3D model and gait for every enemy template', () => {
    const prevDoc = globalThis.document;
    // Provide a minimal canvas stub for sprite textures in Vitest's node environment
    (globalThis as unknown as { document: unknown }).document = {
      createElement: () => ({
        width: 64,
        height: 64,
        getContext: () => ({
          clearRect: () => {},
          fillText: () => {},
          strokeText: () => {},
          fillRect: () => {},
          beginPath: () => {},
          arc: () => {},
          fill: () => {},
          stroke: () => {},
          createRadialGradient: () => ({ addColorStop: () => {} }),
        }),
      }),
    };
    try {
      const kinds = Object.keys(ENEMY_TEMPLATES) as EnemyKind[];
      expect(kinds.length).toBeGreaterThanOrEqual(30);

      for (const kind of kinds) {
        const enemy = createEnemyFromTemplate(kind, `test-${kind}`, 1, 1, 'normal');
        const visual = createEnemyModel(enemy);
        expect(visual.root.children.length).toBeGreaterThanOrEqual(2);
        expect(visual.body.children.length).toBeGreaterThan(0);
        expect(['hover', 'waddle']).toContain(visual.root.userData.gait);
      }
    } finally {
      (globalThis as unknown as { document: unknown }).document = prevDoc;
    }
  });
});
