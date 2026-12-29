/**
 * The end of a run on screen: the last choice, the moment of a death, the scene of an ending, and the part of the summary
 * that says what the run was and what it brought. Nothing here decides or writes anything (endings.ts, save/settle.ts).
 *
 * Both scenes can be skipped with any key or a tap, wait for nobody's animation, and hold still under reduced motion.
 */
import { AIDS } from '../core/aids';
import React, { useEffect, useRef, useState } from 'react';
import { HERO_CLASS_DEFS } from '../core/content';
import { deathReport } from '../core/deathReport';
import { endingScene, type CrownChoice as Choice } from '../core/endings';
import { ORIGIN_BY_ID } from '../core/origins';
import { ACHIEVEMENT_DEFS } from '../core/meta';
import { buildLine, omenName, runEntryOf, type RunRecord } from '../core/runRecord';
import { floorNumber } from '../core/runStats';
import type { GameState } from '../core/types';
import type { Settlement } from '../save/settle';
import { UiIcon } from './UiIcon';
import './runEnd.css';

/** Any key or tap moves a scene on. Keys held from the last move of the run don't count. */
function useAdvance(onAdvance: () => void): void {
  const cb = useRef(onAdvance);
  cb.current = onAdvance;
  useEffect(() => {
    const from = performance.now();
    const onKey = (e: KeyboardEvent) => {
      if (e.repeat || e.ctrlKey || e.metaKey || e.altKey || performance.now() - from < 250) return;
      if (e.code !== 'Space' && e.code !== 'Enter' && e.code !== 'Escape') return;
      e.preventDefault();
      e.stopPropagation();
      cb.current();
    };
    window.addEventListener('keydown', onKey, true);
    return () => window.removeEventListener('keydown', onKey, true);
  }, []);
}

export const CrownChoice: React.FC<{ offer: { canReturn: boolean; line: string } | null; onChoose: (c: Choice | 'climb') => void }> = ({ offer, onChoose }) => (
  <div className="spd-modal-backdrop">
    <div className="spd-modal spd-overlay-end spd-crown" role="dialog" aria-label="The Crown of the Shattered Heart" data-testid="crown-choice">
      <h2><UiIcon name="crown" size={20} /> The Crown of the Shattered Heart</h2>
      <p>It is heavier than it looks, and warm on the side that faces down.</p>
      {offer && <p className="spd-crown-line">{offer.line}</p>}
      <div className="spd-crown-choices">
        {offer?.canReturn && (
          <button className="spd-btn spd-btn-accent" data-testid="crown-return" onClick={() => onChoose('return')}>
            <strong>Give it back</strong>
            <span>Set it in the rock. Whatever you have been down here, it will answer to that.</span>
          </button>
        )}
        <button className={`spd-btn ${offer?.canReturn ? '' : 'spd-btn-accent'}`} data-testid="crown-leave" onClick={() => onChoose('leave')}>
          <strong>Take it and go</strong>
          <span>End the descent here, with the Crown under your arm.</span>
        </button>
        <button className="spd-btn" data-testid="crown-climb" onClick={() => onChoose('climb')}>
          <strong>Climb</strong>
          <span>Carry it all the way back up, floor by floor. More score, and nothing on the way has gone home.</span>
        </button>
      </div>
    </div>
  </div>
);

export const DEATH_SCENE_MS = 2800;

/** The fall itself stays in view; what did it, and what stood against them, is written over it. */
export const DeathScene: React.FC<{ state: GameState; onDone: () => void }> = ({ state, onDone }) => {
  const report = deathReport(state);
  const done = useRef(false);
  const finish = () => {
    if (done.current) return;
    done.current = true;
    onDone();
  };
  useAdvance(finish);
  useEffect(() => {
    const id = window.setTimeout(finish, DEATH_SCENE_MS);
    return () => window.clearTimeout(id);
  }, []);
  return (
    <button type="button" className="spd-death-scene" data-testid="death-scene" onClick={finish} aria-label="Skip to the run summary">
      <span className="spd-death-name">{state.chronicle?.name ?? HERO_CLASS_DEFS[state.hero.heroClass].name}</span>
      <span className="spd-death-cause">{report.cause}</span>
      {report.conditions.slice(0, 2).map((c, i) => (
        <span key={c} className="spd-death-cond" style={{ animationDelay: `${0.7 + i * 0.35}s` }}>{c}</span>
      ))}
      <span className="spd-death-skip">Tap or press Space</span>
    </button>
  );
};

/** Seconds between one line of an ending and the next. */
const LINE_GAP = 2.3;

/** An ending: three lines over the room as it changes, then its name. Waits at the end; the first tap shows it all. */
export const EndingScene: React.FC<{ state: GameState; still: boolean; onDone: () => void }> = ({ state, still, onDone }) => {
  const def = endingScene(state.ending!, state.config.maxDepth);
  const last = def.scene.length;
  const [shown, setShown] = useState(still ? last : 0);
  const next = () => (shown >= last ? onDone() : setShown(last));
  useAdvance(next);
  useEffect(() => {
    if (shown >= last) return;
    const id = window.setTimeout(() => setShown((n) => Math.min(last, n + 1)), LINE_GAP * 1000);
    return () => window.clearTimeout(id);
  }, [shown, last]);
  return (
    <div className={`spd-ending spd-ending-${def.mood}`} style={{ '--ending': def.color } as React.CSSProperties} role="dialog" aria-label={def.title} data-testid="ending-scene" data-ending={def.id} onClick={next}>
      <div className="spd-ending-text" aria-live="polite">
        {def.scene.map((line, i) => (i <= shown ? <p key={i}>{line}</p> : null))}
        {shown >= last && (
          <div className="spd-ending-name">
            <span className="spd-ending-rule" aria-hidden="true" />
            <h2>{def.title}</h2>
            <em>{def.epigraph}</em>
            <button type="button" className="spd-btn" autoFocus onClick={(e) => { e.stopPropagation(); onDone(); }} data-testid="ending-continue">Continue</button>
          </div>
        )}
      </div>
      {shown < last && <span className="spd-death-skip">Tap or press Space to skip</span>}
    </div>
  );
};

export function conclusionTitle(state: GameState): string {
  if (state.status === 'dead') return `${state.chronicle?.name ?? 'You'} fell on Floor ${floorNumber(state)}`;
  return state.ending ? endingScene(state.ending, state.config.maxDepth).title : 'Victory';
}

/** What the run was, and what it changed: sits under the head of the run summary. */
export const RunConclusion: React.FC<{ state: GameState; settlement: Settlement | null }> = ({ state, settlement }) => {
  const report = state.status === 'dead' ? deathReport(state) : null;
  const ending = state.ending ? endingScene(state.ending, state.config.maxDepth) : null;
  const record = settlement?.record ?? null;
  const badges = (settlement?.badges ?? []).map((id) => ACHIEVEMENT_DEFS.find((a) => a.id === id)).filter((a): a is NonNullable<typeof a> => Boolean(a));
  const brought = Boolean(settlement && (settlement.newEnding || badges.length || settlement.opened.length || settlement.bests.length));
  const entry = runEntryOf(state.config);
  return (
    <>
      {ending && (
        <div className="spd-summary-section spd-conclusion" data-testid="summary-ending">
          <p>{ending.memory}</p>
          {settlement?.newEnding && <p className="spd-hint-line">Written in the journal, under Endings.</p>}
        </div>
      )}
      {report && (report.conditions.length > 0 || report.lost > 0) && (
        <div className="spd-summary-section spd-conclusion" data-testid="summary-death">
          <h3>How it stood</h3>
          <ul>
            {report.conditions.map((c) => <li key={c}>{c}</li>)}
            {report.lost > 0 && (
              <li>
                {report.lost} health lost {report.turns <= 1 ? 'in one turn' : `over the last ${report.turns} turns`}
                {report.worst ? `, ${report.worst.amount} of it at once to ${report.worst.source}` : ''}
              </li>
            )}
          </ul>
        </div>
      )}
      {brought && (
        <div className="spd-summary-section spd-conclusion" data-testid="summary-brought">
          <h3>What this run brought</h3>
          <ul className="spd-brought">
            {settlement!.newEnding && <li><span aria-hidden="true">{ending?.icon}</span> An ending you had not seen: <strong>{ending?.title}</strong></li>}
            {settlement!.opened.map((o) => <li key={`${o.kind}${o.name}`}><span aria-hidden="true">{o.icon}</span> {o.kind}: <strong>{o.name}</strong></li>)}
            {badges.map((b) => <li key={b.id}><span aria-hidden="true">{b.icon}</span> <strong>{b.name}</strong>. {b.desc}</li>)}
            {settlement!.bests.length > 0 && <li>Your best yet: {settlement!.bests.join(', ').toLowerCase()}</li>}
          </ul>
        </div>
      )}
      {record && <BuildSection record={record} />}
      {entry === 'seeded' && settlement?.record && (
        <p className="spd-hint-line" data-testid="summary-seeded">Played on a chosen seed: kept in the archive and the journal, with no embers or Ascension.</p>
      )}
      {settlement && !settlement.saved && (
        <p className="spd-hint-line spd-warn" role="alert">This browser would not store the result of this run. Its storage may be full or blocked.</p>
      )}
    </>
  );
};

export const BuildSection: React.FC<{ record: RunRecord }> = ({ record }) => {
  const rows: [string, string | undefined][] = [
    ['Wore', record.finalGear?.join(', ')],
    ['Aids', AIDS.filter((a) => record.aids?.includes(a.id)).map((a) => a.name).join(', ') || undefined],
    ['Origin', record.origin ? ORIGIN_BY_ID.get(record.origin)?.name : undefined],
    ['Omens', record.challenges?.map(omenName).join(', ')],
    ['Finds', record.rareFinds?.slice(0, 4).join(', ')],
  ];
  return (
    <div className="spd-summary-section spd-conclusion" data-testid="summary-build">
      <h3>{buildLine(record)}</h3>
      <dl>
        {rows.filter(([, v]) => v).map(([k, v]) => (
          <React.Fragment key={k}><dt>{k}</dt><dd>{v}</dd></React.Fragment>
        ))}
      </dl>
    </div>
  );
};
