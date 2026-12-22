import React, { useEffect, useState } from 'react';
import type { GameState, RegionId, SimEvent } from '../core/types';
import { HERO_CLASS_DEFS, REGION_META } from '../core/content';
import { buildDiagnosticSnapshot, describeSoundCaption, inspectNearbyTiles, type LookSource, type SoundCaption } from './accessibility';

/** #2692: what is in sight, in reading order. Costs no turn and never names anything unseen. */
export function LookAround({ state, look, onClose, onWalk }: { state: GameState; look: LookSource; onClose: () => void; onWalk?: (x: number, y: number) => void }): React.ReactElement {
  const entries = inspectNearbyTiles(state, look, 8);
  return (
    <div className="spd-modal-backdrop" onClick={onClose}>
      <section className="spd-modal" role="dialog" aria-modal="true" aria-labelledby="spd-look-title" data-testid="look-around" onClick={(e) => e.stopPropagation()}>
        <div className="spd-modal-head">
          <h3 id="spd-look-title">Look around</h3>
          <button className="spd-btn" onClick={onClose}>Close</button>
        </div>
        <p className="spd-hint-line">Everything in sight within 8 tiles, top to bottom. Looking takes no time.</p>
        {entries.length === 0 && <p>Bare floor and walls. Nothing stands out.</p>}
        <ul className="spd-look-list">
          {entries.map((e, i) => {
            const where = e.distance === 0 ? 'Under you' : `${e.direction}, ${e.distance} ${e.distance === 1 ? 'tile' : 'tiles'}`;
            const walk = onWalk && e.distance > 0 && (e.category === 'item' || e.category === 'feature');
            return (
              <li key={`${e.x},${e.y},${i}`} className={`spd-look-row is-${e.category}`}>
                <span><strong>{where}</strong> {e.summary}</span>
                {walk && <button className="spd-btn spd-btn-sm" onClick={() => onWalk(e.x, e.y)} aria-label={`Walk to ${e.summary}, ${where}`}>Walk there</button>}
              </li>
            );
          })}
        </ul>
      </section>
    </div>
  );
}

/** How far off a sound still gets a caption when its source is out of sight. */
export const HEARING = 9;

/** Can the hero hear this? Anything seen, or close by. */
export function audible(ev: SimEvent, state: GameState): boolean {
  if (!('x' in ev) || typeof ev.x !== 'number' || !('y' in ev) || typeof ev.y !== 'number') return true;
  const floor = state.floors[state.currentDepth];
  if (floor?.tiles[ev.y * floor.width + ev.x]?.visible) return true;
  return Math.max(Math.abs(ev.x - state.hero.x), Math.abs(ev.y - state.hero.y)) <= HEARING;
}

export function captionFor(ev: SimEvent, state: GameState): SoundCaption | null {
  return audible(ev, state) ? describeSoundCaption(ev, state.hero) : null;
}

const listeners = new Set<(c: SoundCaption) => void>();
export function showCaption(c: SoundCaption): void {
  listeners.forEach((l) => l(c));
}

/** #2696: the last few sounds in words, newest at the bottom. */
export function SoundCaptions(): React.ReactElement | null {
  const [list, setList] = useState<SoundCaption[]>([]);
  useEffect(() => {
    const timers = new Set<number>();
    const add = (c: SoundCaption) => {
      // the same sound from the same side again replaces the line instead of stacking
      setList((cur) => [...cur.filter((o) => o.text !== c.text || o.direction !== c.direction), c].slice(-3));
      const t = window.setTimeout(() => {
        timers.delete(t);
        setList((cur) => cur.filter((o) => o.id !== c.id));
      }, c.priority === 'high' ? 4200 : 2600);
      timers.add(t);
    };
    listeners.add(add);
    return () => {
      listeners.delete(add);
      timers.forEach((t) => window.clearTimeout(t));
    };
  }, []);
  if (!list.length) return null;
  return (
    <div className="spd-captions" role="status" aria-live="polite" data-testid="sound-captions">
      {list.map((c) => (
        <span key={c.id} className={`is-${c.priority}`}>[{c.text}{c.direction && c.direction !== 'Here' ? `, ${c.direction.toLowerCase()}` : ''}]</span>
      ))}
    </div>
  );
}

/** #2697: a run report the player reads and trims before copying it. Nothing is sent anywhere. */
export function ProblemReport({ state, build, onClose }: { state: GameState; build: string; onClose: () => void }): React.ReactElement {
  const snap = buildDiagnosticSnapshot(state);
  const rows: [string, string][] = [
    ['Build', build],
    ['Seed', snap.seed],
    ['Floor', `${snap.depth} (${REGION_META[snap.region as RegionId]?.name ?? snap.region})`],
    ['Turn', String(snap.turn)],
    ['Mode', snap.mode],
    ['Difficulty', snap.difficulty],
    ['Hero', `${HERO_CLASS_DEFS[state.hero.heroClass].name}, level ${snap.level}, ${snap.hp} HP`],
    ['Status effects', snap.statusEffects.join(', ') || 'none'],
    ['Rule changes', snap.activeBoons.join(', ') || 'none'],
  ];
  const [off, setOff] = useState<string[]>([]);
  const [note, setNote] = useState('');
  const [result, setResult] = useState('');
  const text = ['Torchworn problem report', ...(note.trim() ? [note.trim()] : []), ...rows.filter(([k]) => !off.includes(k)).map(([k, v]) => `${k}: ${v}`)].join('\n');
  return (
    <div className="spd-modal-backdrop" onClick={onClose}>
      <section className="spd-modal" role="dialog" aria-modal="true" aria-labelledby="spd-report-title" data-testid="problem-report" onClick={(e) => e.stopPropagation()}>
        <div className="spd-modal-head">
          <h3 id="spd-report-title">Report a problem</h3>
          <button className="spd-btn" onClick={onClose}>Back to pause menu</button>
        </div>
        <p className="spd-hint-line">Untick anything you would rather not share. Nothing is sent: you copy the text and paste it where you like.</p>
        <label className="spd-field">What went wrong?
          <textarea rows={3} value={note} onChange={(e) => setNote(e.target.value)} />
        </label>
        <div className="spd-report-rows">
          {rows.map(([k, v]) => (
            <label key={k}>
              <input type="checkbox" checked={!off.includes(k)} onChange={(e) => setOff((cur) => (e.target.checked ? cur.filter((x) => x !== k) : [...cur, k]))} />
              <span><strong>{k}</strong> {v}</span>
            </label>
          ))}
        </div>
        <pre className="spd-report-preview" aria-label="Report preview">{text}</pre>
        <button className="spd-btn spd-btn-accent" onClick={() => {
          const p = navigator.clipboard?.writeText(text);
          if (!p) setResult('This browser blocks copying. Select the text above instead.');
          else void p.then(() => setResult('Report copied.'), () => setResult('This browser blocks copying. Select the text above instead.'));
        }}>Copy report</button>
        <p role="status">{result}</p>
      </section>
    </div>
  );
}
