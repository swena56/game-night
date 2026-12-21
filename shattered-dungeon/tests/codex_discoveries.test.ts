import { describe, expect, it } from 'vitest';
import { GameEngine } from '../src/core/engine';
import { runDiscoveries } from '../src/core/codexDiscoveries';
import { achievementsFor } from '../src/core/meta';
import type { GameConfig } from '../src/core/types';

const cfg = { seed: 'CODEX-1', heroClass: 'warrior', difficulty: 'normal', maxDepth: 25 } as unknown as GameConfig;

describe('persistent discoveries + new achievements', () => {
  it('records carried legendaries, entered chambers, felled guardians and the one that ended the run', () => {
    const e = new GameEngine(cfg);
    e.debugSpawnItem('artifact_prism');
    e.debugJumpFloor(5);
    const f5 = e.getFloor();
    f5.bossDefeated = true;
    e.debugJumpFloor(3);
    const f3 = e.getFloor();
    f3.chamber = { kind: 'relic', region: 'sewers', x: 0, y: 0, w: 1, h: 1, door: { x: 0, y: 0 }, clue: { x: 0, y: 0 }, entered: true };
    let d = runDiscoveries(e.state);
    expect(d.legendaries).toContain('artifact_prism');
    expect(d.chambers).toEqual(['relic']);
    expect(d.bossesSlain).toEqual(['mire_sovereign']);
    expect(d.slainBy).toBeUndefined();
    e.state.status = 'dead';
    e.state.causeOfDeath = 'Slain by Vex, Razor Phantom on Floor 10';
    d = runDiscoveries(e.state);
    expect(d.slainBy).toBe('razor_phantom');
    const badges = achievementsFor(e.state);
    expect(badges).toContain('wall_reader');
    expect(badges).toContain('relic_bearer');
    expect(badges).not.toContain('reliquarian');
  });
});

import { expeditionSummary } from '../src/core/expeditionSummary';

describe('expedition summary', () => {
  it('lists guardians, relics, secrets and lairs, and closes a victory with the surface epilogue', () => {
    const e = new GameEngine({ ...cfg, seed: 'SUMMARY-1' } as GameConfig);
    e.debugSpawnItem('artifact_emberbox');
    e.debugJumpFloor(7);
    const f = e.getFloor();
    f.chamber = { kind: 'lair', region: 'prison', x: 0, y: 0, w: 1, h: 1, door: { x: 0, y: 0 }, clue: { x: 0, y: 0 }, entered: true, defeated: true };
    e.debugJumpFloor(5);
    e.getFloor().bossDefeated = true;
    e.state.status = 'victory';
    const s = expeditionSummary(e.state);
    const text = s.highlights.map((h) => h.text).join(' | ');
    expect(text).toContain("Pilgrim's Ember Box");
    expect(text).toContain('The Redactor');
    expect(text).toContain('Lair');
    expect(text).toContain('Felled');
    expect(s.epilogue).toContain('Vanguard');
    expect(s.epilogue).toContain('The Redactor');
  });
});
