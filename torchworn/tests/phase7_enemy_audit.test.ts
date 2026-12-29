import { describe, expect, it } from 'vitest';
import { ENEMY_TEMPLATES } from '../src/core/content';
import { GameEngine } from '../src/core/engine';
import type { EliteAffix, EnemyKind } from '../src/core/types';
import { ALLY_ONLY, auditEnemy, homeDepth } from '../scripts/enemyAudit';

const KINDS = (Object.keys(ENEMY_TEMPLATES) as EnemyKind[]).filter((k) => !ALLY_ONLY.has(k) && k !== 'hollow'); // The Hollow pays nothing: its own check below
const CHECKS = ['spawned', 'attacked', 'died', 'deathEvent', 'removed', 'rewarded', 'payout'] as const;

// Phase 7 §4: every foe spawns, swings, dies, leaves the floor and pays out; bosses unseal, elites drop treasure
describe('phase 7 enemy audit', () => {
  it.each(KINDS)('%s, against a hero kitted for its home floor', (kind) => {
    const r = auditEnemy(kind);
    expect(CHECKS.filter((c) => !r[c]), r.note).toEqual([]);
  });

  it.each(['vampiric', 'explosive', 'swift', 'shielded'] as EliteAffix[])('every %s elite still dies and drops its treasure', (affix) => {
    const bad = KINDS.filter((k) => !ENEMY_TEMPLATES[k].isBoss).map((k) => auditEnemy(k, 'AUDIT', affix)).filter((r) => CHECKS.some((c) => !r[c]));
    expect(bad.map((r) => `${r.kind}: ${CHECKS.filter((c) => !r[c]).join(',')} ${r.note}`)).toEqual([]);
  });

  it('The Hollow spawns, swings, dies and leaves the floor, but credits no kill and pays nothing', () => {
    const r = auditEnemy('hollow');
    expect(CHECKS.filter((c) => !r[c]), r.note).toEqual(['died', 'rewarded']);
  });

  it('a Chain Binder cannot keep the hero rooted shot after shot', () => {
    const eng = new GameEngine({ seed: 'CHAIN', difficulty: 'normal', heroClass: 'warrior', maxDepth: 25 });
    eng.debugLoadTestMap(homeDepth('chain_binder'));
    eng.debugClearEnemies();
    eng.debugGodMode = true;
    const h = eng.state.hero;
    h.maxHp = h.hp = 300;
    eng.debugSpawnEnemyAt('chain_binder', h.x + 4, h.y);
    let rootedTurns = 0;
    for (let i = 0; i < 30; i++) {
      eng.waitTurn();
      if (h.statuses.some((s) => s.kind === 'rooted')) rootedTurns++;
    }
    expect(rootedTurns).toBeLessThan(20);
  });
});
