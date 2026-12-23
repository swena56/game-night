import React, { useEffect, useState } from 'react';
import { getBoon } from '../core/boons';
import { ITEM_TEMPLATES } from '../core/content';
import type { Item } from '../core/types';
import { ItemIcon } from './ItemIcon';
import './sanctuary.css';

/** A presentation-only threshold: offers and their effects remain owned by the engine. */
export function Sanctuary({ offer, onChoose, onSound, onOpenSandbox }: { offer: string[]; onChoose: (id: string) => void; onSound: () => void; onOpenSandbox?: () => void }) {
  const [atAltar, setAtAltar] = useState(false);
  return <div className="sanctuary" role="dialog" aria-modal="true" aria-labelledby="sanctuary-title" data-testid="boon-draft">
    <div className="sanctuary-architecture" aria-hidden="true"><div className="sanctuary-arch"/><div className="sanctuary-gate"/><div className="sanctuary-altar"/><div className="sanctuary-relics"/><i className="sanctuary-candle left"/><i className="sanctuary-candle right"/><div className="sanctuary-dust"/></div>
    <div className="sanctuary-content">
      <p className="sanctuary-kicker">THE LAST LIGHT ABOVE</p>
      <h2 id="sanctuary-title">{atAltar ? 'The Offering Altar' : 'The Threshold'}</h2>
      {!atAltar ? <>
        <p className="sanctuary-narration">Below, something stirs in the dark. The ones who came before left their tools, their prayers, and little else. Keep your flame close.</p>
        <p className="sanctuary-inscription">“What the dark takes, the light remembers.”</p>
        <button className="sanctuary-primary" autoFocus onClick={() => { onSound(); setAtAltar(true); }}>Approach the altar</button>
        <button className="sanctuary-link" onClick={() => setAtAltar(true)}>Skip introduction</button>
      </> : <>
        <p className="sanctuary-narration">Among the abandoned offerings, one may accompany you below.</p>
        <div className="sanctuary-offerings">{offer.map(id => {
          const boon = getBoon(id);
          if (!boon) return null;
          const templateId = boon.items?.[0]?.tpl ?? boon.ringFrom?.[0];
          const template = templateId ? ITEM_TEMPLATES[templateId] : undefined;
          const item = template && templateId ? { id: `offering-${id}`, templateId, name: template.name, category: template.category, quantity: 1, level: 0, identified: true, stackable: template.stackable } as Item : null;
          return <button key={id} className="sanctuary-offering" data-boon={id} onClick={() => onChoose(id)}>
            <span className="sanctuary-item-art">{item && template ? <ItemIcon item={item} displayColor={template.color} size={54} prefer3D={false}/> : <svg viewBox="0 0 48 48" width="54" height="54" aria-hidden="true"><path d="M24 40S8 30 8 19c0-9 11-12 16-4 5-8 16-5 16 4 0 11-16 21-16 21Z" fill="#773c32" stroke="#e1bc75" strokeWidth="2"/><path d="M15 24h6l3-7 3 12 3-5h4" fill="none" stroke="#f3d89b" strokeWidth="2"/></svg>}</span>
            <strong>{boon.name}</strong><span>{boon.desc}</span><small>Take offering</small>
          </button>;
        })}</div>
        <button className="sanctuary-link" onClick={() => onChoose('')}>Descend without an offering</button>
        {onOpenSandbox && (
          <button className="sanctuary-link" onClick={onOpenSandbox} data-testid="sanctuary-training-btn">
            ⚔️ Enter Training Courtyard (test weapons &amp; spells)
          </button>
        )}
      </>}
    </div>
  </div>;
}

export function Descent({ region, depth, onDone }: { region: string; depth: number; onDone: () => void }) {
  useEffect(() => { const timer = window.setTimeout(onDone, window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ? 350 : 2600); return () => window.clearTimeout(timer); }, [onDone]);
  return <div className="descent" role="status" aria-label={`Descending to ${region}, floor ${depth}`} onClick={onDone}>
    <div className="descent-gate descent-gate-left"/><div className="descent-gate descent-gate-right"/>
    <div className="descent-title"><span>THE DESCENT · FLOOR {depth}</span><strong>{region}</strong><em>The flame goes with you.</em></div>
    <button className="descent-skip" onClick={e => { e.stopPropagation(); onDone(); }}>Skip</button>
  </div>;
}
