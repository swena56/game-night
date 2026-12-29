import { useEffect, useRef, useState, type ReactNode } from 'react';
import { UiIcon, type UiIconName } from './UiIcon';

/** Taps this soon after the window opened, or in the same burst, were aimed at the fight behind it. */
export const SETTLE_MS = 400;

export interface ChoiceOption {
  id: string;
  name: string;
  icon: ReactNode;
  lines: ReactNode[];
}

/**
 * The window for a choice that lasts the whole run (relic, edge, path). A tap only selects; a labelled button chooses.
 * It opens while people are tapping fast at a dying guardian, so nothing in it answers for a moment, nothing is selected
 * to begin with, and the keyboard starts on "Decide later".
 */
export function LastingChoice(props: {
  title: string;
  icon: UiIconName;
  intro: ReactNode;
  testId: string;
  options: ChoiceOption[];
  /** The words on the button, from the name of what is selected. */
  verb: (name: string) => string;
  /** A second question that has to be answered too, and whether it has been. */
  also?: { ask: ReactNode; answered: boolean; needs: string };
  /** Offer to take nothing, as one of the choices. */
  none?: string;
  onChoose: (id: string) => void;
  onLater: () => void;
}) {
  const { title, icon, intro, testId, options, verb, also, none, onChoose, onLater } = props;
  const [picked, setPicked] = useState<string | null>(null);
  const quietSince = useRef(performance.now());
  const awake = useRef(false);
  const later = useRef<HTMLButtonElement>(null);
  // a new offer in the same place starts again
  const offer = options.map((o) => o.id).join();
  useEffect(() => {
    quietSince.current = performance.now();
    awake.current = false;
    setPicked(null);
    later.current?.focus({ preventScroll: true });
  }, [offer]);
  // until there has been one real pause, every tap only starts the wait again
  const settled = (go: () => void) => () => {
    const now = performance.now();
    if (!awake.current && now - quietSince.current < SETTLE_MS) {
      quietSince.current = now;
      return;
    }
    awake.current = true;
    go();
  };
  const all = none ? [...options, { id: '', name: none, icon: null, lines: [] }] : options;
  const chosen = all.find((o) => o.id === picked);
  const needsMore = Boolean(chosen?.id && also && !also.answered);
  return (
    <div className="spd-modal-backdrop">
      <div className="spd-modal spd-boon-draft tw-lasting" data-testid={testId} role="dialog" aria-modal="true" aria-label={title}>
        <div className="spd-modal-head">
          <h3><UiIcon name={icon} size={18} /> {title}</h3>
        </div>
        <p className="spd-hint-line tw-lasting-intro">{intro}</p>
        <div className="tw-lasting-list" data-count={options.length} role="radiogroup" aria-label={title}>
          {all.map((o) => (
            <button
              key={o.id || 'none'}
              type="button"
              role="radio"
              aria-checked={picked === o.id}
              data-choice={o.id || 'none'}
              className={`spd-boon-tile tw-lasting-card ${o.id ? '' : 'tw-lasting-none'} ${picked === o.id ? 'is-picked' : ''}`}
              onClick={settled(() => setPicked(o.id))}
            >
              {o.icon && <span className="tw-lasting-icon" aria-hidden="true">{o.icon}</span>}
              <span className="tw-lasting-text">
                <strong>{o.name}</strong>
                {o.lines.map((l, i) => <span key={i} className="tw-lasting-line">{l}</span>)}
              </span>
              {o.id && <span className="tw-lasting-mark" aria-hidden="true">{picked === o.id ? '✓' : ''}</span>}
            </button>
          ))}
        </div>
        {also && <div className="tw-lasting-also">{also.ask}</div>}
        <div className="tw-lasting-foot">
          <button ref={later} type="button" className="spd-btn" data-autofocus data-choice-later onClick={settled(onLater)}>Decide later</button>
          <button
            type="button"
            className="spd-btn spd-btn-accent"
            data-choice-confirm
            aria-disabled={!chosen || needsMore}
            onClick={settled(() => { if (chosen && !needsMore) onChoose(chosen.id); })}
          >
            {!chosen ? 'Choose one first' : needsMore ? also!.needs : chosen.id ? verb(chosen.name) : chosen.name}
          </button>
        </div>
      </div>
    </div>
  );
}
