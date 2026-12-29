import React from 'react';
import { AFFIX_DEFS } from '../core/affixData';
import type { GameEngine } from '../core/engine';
import { gearStat, LIMITS, lightAt, wornAffixes } from '../core/gearMods';
import type { GearStat } from '../core/affixData';

/**
 * Dev-only gear bench (debug hosts only): wear any mix of properties and read what the rules make of them where the
 * hero stands. `npx tsx scripts/buildLab.ts` runs the same mixes through whole fights.
 */
const SLOTS = ['weapon', 'armor', 'ring'] as const;

/** Every number worn gear is changing right now, with its limit when it has hit one, and the triggers' state. */
export function gearReadout(engine: GameEngine): string {
  const hero = engine.state.hero;
  const floor = engine.getFloor();
  const nums = (Object.keys(LIMITS) as GearStat[])
    .map((k) => ({ k, v: gearStat(hero, k, { floor }), base: gearStat({ ...hero, equipment: { weapon: null, armor: null, ring: null } }, k) }))
    .filter((r) => r.v !== r.base)
    .map((r) => `${r.k} ${+r.v.toFixed(3)}${LIMITS[r.k].includes(r.v) ? ' (limit)' : ''}`);
  const g = hero.gear;
  const rests = Object.entries(g?.rest ?? {}).map(([id, n]) => `${id} ${n}`);
  return `light: ${lightAt(floor, hero)}\n${nums.join(', ') || 'nothing at work without a foe'}\nresting: ${rests.join(', ') || 'none'}${g?.charged ? `, charged ${g.charged}` : ''}`;
}

export const GearPanel: React.FC<{ engine: GameEngine; onRefresh: () => void }> = ({ engine, onRefresh }) => {
  const worn = wornAffixes(engine.state.hero).map((d) => d.id);
  return (
    <details style={{ marginTop: 8 }} data-testid="dev-gear">
      <summary><b>Gear properties</b></summary>
      {SLOTS.map((slot) => {
        const defs = AFFIX_DEFS.filter((d) => (d.slot === slot || (d.slot === 'any' && slot !== 'ring')) && d.tier !== 'mythic');
        const has = engine.state.hero.equipment[slot]?.affixes ?? [];
        return (
          <fieldset key={slot} style={{ border: 0, padding: 0, margin: '4px 0' }}>
            <legend>{slot}</legend>
            {defs.map((d) => (
              <button
                key={d.id}
                className={`spd-btn${has.includes(d.id) ? ' spd-btn-accent' : ''}`}
                style={{ padding: '1px 5px', margin: 1, fontSize: 'var(--spd-fs-xs)' }}
                aria-pressed={has.includes(d.id)}
                title={`${d.text}${d.drawback ? ` Price: ${d.drawback}` : ''}`}
                onClick={() => {
                  engine.debugWearProperties(slot, has.includes(d.id) ? has.filter((x) => x !== d.id) : [...has, d.id]);
                  onRefresh();
                }}
              >
                {d.icon} {d.name}
              </button>
            ))}
          </fieldset>
        );
      })}
      <pre style={{ margin: 0, whiteSpace: 'pre-wrap', fontSize: 'var(--spd-fs-xs)' }}>{worn.join(', ') || 'plain gear'}{'\n'}{gearReadout(engine)}</pre>
    </details>
  );
};
