import React from 'react';
import { UiIcon, type UiIconName } from '../UiIcon';
import { Pips } from './Gauge';

/**
 * One contextual action. When it can't be used it stays on the row, says why in a few words, and a tap spells the
 * reason out; it is never a dead grey button (`why` wins over `onClick`).
 */
export const ActButton: React.FC<{
  kind: 'danger' | 'art' | 'spell' | 'item' | 'env';
  icon: UiIconName;
  label: React.ReactNode;
  title?: string;
  /** Charges as pips. */
  charges?: { n: number; max: number };
  note?: string;
  keycap?: string;
  /** Why it can't be used now, in full; null or empty when it can. */
  why?: string | null;
  /** The two or three words shown on the button itself. */
  whyShort?: string;
  onWhy?: (why: string) => void;
  onClick: () => void;
  testId?: string;
}> = ({ kind, icon, label, title, charges, note, keycap, why, whyShort = 'Recharging', onWhy, onClick, testId }) => (
  <button
    className={`spd-btn spd-act spd-act-${kind}`}
    aria-disabled={why ? true : undefined}
    title={why ? `${title ? `${title}. ` : ''}${why}` : title}
    data-testid={testId}
    onClick={() => (why ? onWhy?.(why) : onClick())}
  >
    <UiIcon name={icon} size={16} />
    <span className="tw-act-text">{label}{why && <small className="spd-why">{whyShort}</small>}</span>
    {charges && <Pips n={charges.n} max={charges.max} />}
    {note && <span className="spd-act-note">{note}</span>}
    {keycap && <kbd className="spd-keycap">{keycap}</kbd>}
  </button>
);
