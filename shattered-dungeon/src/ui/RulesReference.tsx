import React, { useState } from 'react';
import { searchRulesReference } from './accessibility';

/** Searchable help that can be opened from an active run without advancing it. */
export function RulesReference({ onClose }: { onClose: () => void }): React.ReactElement {
  const [query, setQuery] = useState('');
  const entries = searchRulesReference(query);
  return (
    <div className="spd-modal-backdrop" onClick={onClose}>
      <section className="spd-modal" role="dialog" aria-modal="true" aria-labelledby="spd-rules-title" onClick={(e) => e.stopPropagation()}>
        <div className="spd-modal-head">
          <h3 id="spd-rules-title">Rules reference</h3>
          <button className="spd-btn" onClick={onClose}>Back to pause menu</button>
        </div>
        <label htmlFor="spd-rules-search">Search rules</label>
        <input id="spd-rules-search" type="search" value={query} onChange={(e) => setQuery(e.target.value)} autoFocus />
        <div aria-live="polite">
          {entries.length ? entries.map((entry) => (
            <article key={entry.id} className="spd-inspect-box">
              <strong>{entry.title}</strong> <span className="spd-hint-line">{entry.category}</span>
              <p>{entry.body}</p>
            </article>
          )) : <p>No matching rules.</p>}
        </div>
      </section>
    </div>
  );
}
