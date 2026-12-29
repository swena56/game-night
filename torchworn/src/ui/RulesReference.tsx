import React, { useState } from 'react';
import type { Chronicle } from '../core/chronicle';
import type { EnemyKind } from '../core/types';
import { foeKnowledge, loadProfile } from '../save/profile';
import { searchCodexAndRules } from './bestiaryCodex';

/** Searchable help & mid-run Bestiary/Mechanics Codex that can be opened without advancing a turn. */
export function RulesReference({
  onClose,
  discoveredEnemies = [],
  chronicle,
}: {
  onClose: () => void;
  discoveredEnemies?: readonly EnemyKind[];
  /** The run in progress: what it has learnt counts at once. */
  chronicle?: Chronicle;
}): React.ReactElement {
  const [profile] = useState(loadProfile);
  const [query, setQuery] = useState('');
  const [scope, setScope] = useState<'all' | 'rules' | 'bestiary'>('all');
  const { rules, monsters } = searchCodexAndRules(query, discoveredEnemies, (k, seen) => foeKnowledge(k, seen, profile, chronicle));
  const showRules = scope === 'all' || scope === 'rules';
  const showBestiary = (scope === 'all' || scope === 'bestiary') && discoveredEnemies.length > 0;

  return (
    <div className="spd-modal-backdrop" onClick={onClose}>
      <section className="spd-modal" role="dialog" aria-modal="true" aria-labelledby="spd-rules-title" onClick={(e) => e.stopPropagation()}>
        <div className="spd-modal-head">
          <h3 id="spd-rules-title">Mechanics Codex &amp; Bestiary</h3>
          <button className="spd-btn" onClick={onClose}>Back to pause menu</button>
        </div>
        <div className="spd-action-row" style={{ justifyContent: 'flex-start', marginBottom: 6 }} role="group" aria-label="Codex filter">
          <button className={`spd-btn ${scope === 'all' ? 'spd-btn-accent' : ''}`} aria-pressed={scope === 'all'} onClick={() => setScope('all')}>All</button>
          <button className={`spd-btn ${scope === 'rules' ? 'spd-btn-accent' : ''}`} aria-pressed={scope === 'rules'} onClick={() => setScope('rules')}>Rules ({rules.length})</button>
          <button className={`spd-btn ${scope === 'bestiary' ? 'spd-btn-accent' : ''}`} aria-pressed={scope === 'bestiary'} onClick={() => setScope('bestiary')}>Bestiary ({monsters.length})</button>
        </div>
        <label htmlFor="spd-rules-search">Search rules or creatures met</label>
        <input id="spd-rules-search" type="search" value={query} onChange={(e) => setQuery(e.target.value)} autoFocus />
        <div aria-live="polite">
          {showRules && rules.map((entry) => (
            <article key={entry.id} className="spd-inspect-box">
              <strong>{entry.title}</strong> <span className="spd-hint-line">{entry.category}</span>
              <p>{entry.body}</p>
            </article>
          ))}
          {showBestiary && monsters.map((m) => (
            <article key={m.kind} className="spd-inspect-box">
              <strong>{m.name}</strong>{' '}
              {m.known >= 2 && <span className="spd-hint-line">HP {m.hp} · Dmg {m.minDmg}–{m.maxDmg} · DR {m.dr}</span>}
              <p>{m.description}</p>
              {m.known < 3 && <div className="spd-hint-line">{m.known === 1 ? 'Beat one to learn its measure.' : 'Fight more of them to learn their ways.'}</div>}
              {m.known >= 3 && <div className="spd-hint-line">
                Weak: {m.weaknesses.join(', ')} · Resists: {m.resistances.join(', ')}
              </div>}
              {m.known >= 3 && m.move && (
                <div className="spd-hint-line">
                  Move: {m.move.icon} {m.move.name} — {m.move.text}
                </div>
              )}
            </article>
          ))}
          {((showRules && !rules.length) && (!showBestiary || !monsters.length)) && <p>No matching entries.</p>}
        </div>
      </section>
    </div>
  );
}
