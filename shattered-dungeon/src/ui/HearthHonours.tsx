import React from 'react';
import { HERO_CLASS_DEFS } from '../core/content';
import { TROPHY_DEFS, type HearthSave } from '../core/hearth';
import { WEAPON_MASTERY_DEFS } from '../core/loot';
import { RELIC_BY_ID } from '../core/relics';

/** #47/#48: what the Hearth remembers of finished runs: guardians felled, winning builds and weapon feats. */
export const HearthHonours: React.FC<{ save: HearthSave }> = ({ save }) => {
  const owned = new Set(save.trophies ?? []);
  const memorials = save.memorials ?? [];
  return (
    <section aria-label="Trophies and plaques" data-testid="hearth-honours" className="spd-exhibit" style={{ marginTop: 10 }}>
      <strong>Trophies ({owned.size}/{TROPHY_DEFS.length})</strong>
      <div className="spd-inv-grid" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(150px, 1fr))' }}>
        {TROPHY_DEFS.map((t) => {
          const have = owned.has(t.id);
          return (
            <figure key={t.id} className={`spd-exhibit-card${have ? '' : ' is-missing'}`} data-trophy={t.id}>
              <span aria-hidden="true" style={{ fontSize: 26 }}>{have ? t.icon : '▫️'}</span>
              <figcaption>
                <strong>{have ? t.name : t.pedestal}</strong>
                <span className="spd-hint-line">{have ? t.lore : 'Empty.'}</span>
              </figcaption>
            </figure>
          );
        })}
      </div>
      <strong>Weapon feats</strong>
      <ul style={{ listStyle: 'none', margin: 0, padding: 0 }}>
        {Object.values(WEAPON_MASTERY_DEFS).map((d) => {
          const n = Math.min(d.target, save.weaponMastery?.[d.family] ?? 0);
          return (
            <li key={d.id} style={{ marginTop: 4 }}>
              <span style={{ fontWeight: 700, color: n >= d.target ? 'var(--venom-hi)' : undefined }}>{n >= d.target ? '✓ ' : ''}{d.name}</span> {n}/{d.target}
              <span className="spd-hint-line" style={{ display: 'block' }}>{n >= d.target ? d.lore : d.goalText}</span>
            </li>
          );
        })}
      </ul>
      <strong>Winning runs</strong>
      {memorials.length === 0 ? (
        <span className="spd-hint-line">Win an expedition and its plaque hangs here.</span>
      ) : (
        <ol style={{ margin: 0, paddingLeft: 20 }}>
          {memorials.map((m) => (
            <li key={m.id} style={{ marginTop: 4 }}>
              <strong>{m.heroName}</strong>
              {m.heroName !== HERO_CLASS_DEFS[m.heroClass]?.name && `, ${HERO_CLASS_DEFS[m.heroClass]?.name ?? ''}`} · level {m.level} · {m.score} points · {m.turns} turns
              <span className="spd-hint-line" style={{ display: 'block' }}>
                {[m.weaponName, m.armorName, ...m.relics.map((id) => RELIC_BY_ID.get(id)?.name)].filter(Boolean).join(', ')} ({m.date})
              </span>
            </li>
          ))}
        </ol>
      )}
    </section>
  );
};
