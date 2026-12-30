import React from 'react';

/**
 * How full a bar is, for one that spans its whole track. By transform and not by width: a bar that glides to its new
 * width has the page laid out and painted again for every picture of the dungeon meanwhile.
 */
export const barFill = (value: number, max: number): React.CSSProperties =>
  ({ transform: `scaleX(${Math.max(0, Math.min(1, value / Math.max(1, max))).toFixed(4)})` });

/**
 * One segmented gauge: icon, cells, exact number. The cells are countable, the number is always printed, and what was
 * just lost lingers pale behind the fill for a moment (theme.css .tw-gauge).
 */
export const Gauge: React.FC<{
  kind: 'hp' | 'torch' | 'mind' | 'xp';
  value: number;
  max: number;
  /** Cells the bar is cut into. */
  cells?: number;
  icon?: React.ReactNode;
  /** Printed value; leave out for a bare bar. */
  text?: React.ReactNode;
  /** Drawn over the fill along the top edge (a shield). */
  over?: number;
  /** A tick across the track (how far rest mends). */
  tick?: number;
  tone?: 'warn' | 'crit' | '';
  className?: string;
}> = ({ kind, value, max, cells = 10, icon, text, over = 0, tick, tone = '', className = '' }) => {
  const pct = (v: number) => `${Math.max(0, Math.min(100, (v / Math.max(1, max)) * 100))}%`;
  return (
    <span className={`tw-gauge tw-${kind} ${tone} ${className}`}>
      {icon}
      <span className="tw-gauge-track" aria-hidden="true">
        <span className="tw-gauge-ghost" style={barFill(value, max)} />
        <span className="tw-gauge-fill" style={barFill(value, max)} />
        {over > 0 && <span className="tw-gauge-over" style={{ width: pct(over) }} />}
        {cells > 1 && <span className="tw-gauge-cells" style={{ ['--cells' as string]: cells }} />}
        {tick !== undefined && tick < max && <span className="tw-gauge-tick" style={{ left: pct(tick) }} />}
      </span>
      {text !== undefined && <span className="tw-gauge-num">{text}</span>}
    </span>
  );
};

/** Charges as countable pips; past eight it prints the number instead. */
export const Pips: React.FC<{ n: number; max: number }> = ({ n, max }) =>
  max > 8 ? (
    <span className="tw-pips-n">{n}/{max}</span>
  ) : (
    <span className="tw-pips" role="img" aria-label={`${n} of ${max} charges`}>
      {Array.from({ length: max }, (_, i) => <span key={i} className={`tw-pip${i < n ? ' on' : ''}`} />)}
    </span>
  );
