import { useState } from 'react';
import { RELIC_BY_ID } from '../core/relics';
import { UiIcon } from './UiIcon';

/**
 * Round 2 relic pick: one of three after a boss. When every relic slot is full, the player also picks which held
 * relic to give up (the first is selected to start with).
 */
export function RelicDraft(props: {
  offer: string[];
  held: string[];
  slots: number;
  onPick: (relicId: string, replace?: string) => void;
}) {
  const { offer, held, slots, onPick } = props;
  const full = held.length >= slots;
  const [giveUp, setGiveUp] = useState<string | undefined>(full ? held[0] : undefined);
  return (
    <div className="spd-modal-backdrop">
      <div className="spd-modal spd-boon-draft" data-testid="relic-draft">
        <div className="spd-modal-head">
          <h3><UiIcon name="spark" size={18} /> Choose a relic</h3>
        </div>
        <p className="spd-hint-line" style={{ margin: '0 0 8px' }}>
          You carry a relic for the rest of the run. Each one has an upside and a downside.
          {full ? ' Your relic slots are full: pick the one to leave behind below.' : ''}
        </p>
        <div className="spd-inv-grid" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(190px, 1fr))' }}>
          {offer.map((rid) => {
            const r = RELIC_BY_ID.get(rid);
            if (!r) return null;
            return (
              <button key={rid} className="spd-item-tile spd-boon-tile" data-relic={rid} onClick={() => onPick(rid, full ? giveUp : undefined)}>
                <span style={{ fontSize: 28 }}>{r.icon}</span>
                <strong>{r.name}</strong>
                <span className="spd-hint-line">➕ {r.up}</span>
                <span className="spd-hint-line">➖ {r.down}</span>
              </button>
            );
          })}
        </div>
        {full && (
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', alignItems: 'center', marginTop: 8 }} role="radiogroup" aria-label="Relic to give up">
            <span className="spd-hint-line">Give up:</span>
            {held.map((rid) => {
              const r = RELIC_BY_ID.get(rid);
              return (
                <button
                  key={rid}
                  role="radio"
                  aria-checked={giveUp === rid}
                  className={`spd-btn ${giveUp === rid ? 'spd-btn-accent' : ''}`}
                  onClick={() => setGiveUp(rid)}
                >
                  {r?.icon} {r?.name ?? rid}
                </button>
              );
            })}
          </div>
        )}
        <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 8 }}>
          <button className="spd-btn" onClick={() => onPick('')}>
            Take none
          </button>
        </div>
      </div>
    </div>
  );
}
