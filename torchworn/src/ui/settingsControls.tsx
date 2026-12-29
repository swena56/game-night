/** The rows the settings are made of: a switch, a slider, a choice of a few. Also used by the first-launch offer (EasySetup.tsx). */
import React from 'react';

const pct = (v: number) => `${Math.round(v * 100)}%`;

export const Section: React.FC<{ title: string; children: React.ReactNode }> = ({ title, children }) => (
  <section className="spd-set-section" aria-label={title}>
    <h4>{title}</h4>
    {children}
  </section>
);

export const Toggle: React.FC<{ label: string; hint?: string; checked: boolean; onChange: (v: boolean) => void; disabled?: boolean; testId?: string }> = ({
  label, hint, checked, onChange, disabled, testId,
}) => (
  <label className={`spd-set-row ${disabled ? 'is-disabled' : ''}`}>
    <span className="spd-set-label">
      {label}
      {hint && <small>{hint}</small>}
    </span>
    <input type="checkbox" checked={checked} disabled={disabled} onChange={(e) => onChange(e.target.checked)} data-testid={testId} />
  </label>
);

export const Slider: React.FC<{ label: string; hint?: string; value: number; onChange: (v: number) => void; min?: number; max?: number; step?: number; testId?: string }> = ({
  label, hint, value, onChange, min = 0, max = 1, step = 0.05, testId,
}) => (
  <label className="spd-set-row">
    <span className="spd-set-label">
      {label}
      {hint && <small>{hint}</small>}
    </span>
    <span className="spd-set-slider">
      <input type="range" min={min} max={max} step={step} value={value} aria-valuetext={pct(value)} onChange={(e) => onChange(parseFloat(e.target.value))} data-testid={testId} />
      <output>{pct(value)}</output>
    </span>
  </label>
);

interface ChoiceProps<T extends string | number> {
  label: string;
  hint?: string;
  value: T | null;
  options: readonly (readonly [T, string])[];
  onChange: (v: T) => void;
  testId?: string;
}
export function Choice<T extends string | number>({ label, hint, value, options, onChange, testId }: ChoiceProps<T>): React.ReactElement {
  return (
    <div className="spd-set-row is-choice">
      <span className="spd-set-label">
        {label}
        {hint && <small>{hint}</small>}
      </span>
      <div className="spd-set-options" role="group" aria-label={label}>
        {options.map(([id, text]) => (
          <button key={id} type="button" className={`spd-btn ${value === id ? 'spd-btn-accent' : ''}`} aria-pressed={value === id} data-testid={testId && `${testId}-${id}`} onClick={() => onChange(id)}>
            {text}
          </button>
        ))}
      </div>
    </div>
  );
}
