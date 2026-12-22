import { prepOptions, type PrepOffer } from '../core/actions/prep';
import { REGION_META } from '../core/content';
import { UiIcon } from './UiIcon';

/** #2603, #2604: one free preparation at a boss's threshold or on entering a new region. */
export function PrepModal({ offer, onPick }: { offer: PrepOffer; onPick: (choice: string) => void }) {
  const boss = offer.kind === 'antechamber';
  const torch = offer.kind === 'torch';
  const title = boss ? 'Before the guardian' : torch ? 'You know this flame well' : `Ready yourself for ${REGION_META[offer.region!].name}`;
  return (
    <div className="spd-modal-backdrop">
      <div className="spd-modal spd-boon-draft" role="dialog" aria-label={title} data-testid="prep-modal">
        <div className="spd-modal-head">
          <h3><UiIcon name={boss ? 'shield' : 'torch'} size={18} /> {title}</h3>
        </div>
        <p className="spd-hint-line" style={{ margin: '0 0 8px' }}>
          {boss ? 'The way ahead is quiet for a moment. Choose one.' : torch ? 'Floors behind you, and it never went out. Improve your torch for the rest of the run.' : 'The road changes here. Choose one.'}
        </p>
        <div className="spd-inv-grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))' }}>
          {prepOptions(offer).map((o, i) => (
            <button key={o.id} autoFocus={i === 0} className="spd-item-tile spd-boon-tile" data-prep={o.id} onClick={() => onPick(o.id)}>
              <span style={{ fontSize: 28 }} aria-hidden="true">{o.icon}</span>
              <strong>{o.label}</strong>
              <span className="spd-hint-line">{o.summary}</span>
            </button>
          ))}
        </div>
        <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 8 }}>
          <button className="spd-btn" onClick={() => onPick('')}>{boss ? "Take none" : "Take neither"}</button>
        </div>
      </div>
    </div>
  );
}
