/**
 * The way in. Shown for a fresh solo run and from the pause menu; a run already under way opens straight into itself.
 * A first-timer gets one button and a sentence. The rest arrives once there is something behind it.
 */
import React from 'react';
import { HERO_CLASS_DEFS } from '../core/content';
import { heroNameFor } from '../core/chronicle';
import { floorNumber } from '../core/runStats';
import type { GameState } from '../core/types';
import { runLengthLabel } from '../save/storage';
import './sanctuary.css';
import './runEnd.css';

export const Title: React.FC<{
  state: GameState;
  /** A run with turns behind it, to go back to. */
  underWay: boolean;
  firstTime: boolean;
  runs: number;
  endings: number;
  onBegin: () => void;
  /** A run waiting beside this one, and the way back to it. */
  aside?: { what: string; onBack: () => void };
  onNewRun: () => void;
  onJournal: () => void;
  onRuns: () => void;
  onSettings: () => void;
}> = ({ state, underWay, firstTime, runs, endings, onBegin, aside, onNewRun, onJournal, onRuns, onSettings }) => {
  const cls = HERO_CLASS_DEFS[state.hero.heroClass];
  const who = state.chronicle?.name ?? heroNameFor(state.config.seed);
  return (
    <section className="sanctuary spd-title" aria-label="Torchworn" data-testid="title-screen">
      <div className="sanctuary-architecture" aria-hidden="true">
        <div className="sanctuary-arch" /><div className="sanctuary-gate" /><div className="sanctuary-altar" />
        <div className="sanctuary-candle left" /><div className="sanctuary-candle right" /><div className="sanctuary-dust" />
      </div>
      <div className="sanctuary-content">
        <h1>Torchworn</h1>
        <p className="sanctuary-narration">{firstTime ? 'There is a stair, and a torch, and somebody has to go down.' : 'The stair is where you left it.'}</p>
        <div className="spd-title-menu">
          <button type="button" className="main" autoFocus onClick={onBegin} data-testid="title-begin">
            {underWay ? 'Continue' : firstTime ? 'Begin' : 'Descend'}
            <small>{who}, {cls.name}{underWay ? ` · Level ${state.hero.level} · Floor ${floorNumber(state)}` : firstTime ? '' : ` · ${state.config.bossRush ? 'Boss Rush' : runLengthLabel(state.config.maxDepth)}`}</small>
          </button>
          {aside && (
            <button type="button" onClick={aside.onBack} data-testid="title-aside">
              Back to the run set aside
              <small>{aside.what}</small>
            </button>
          )}
          <button type="button" onClick={onNewRun} data-testid="title-new">
            {firstTime ? 'Choose a different hero' : 'New run'}
            {!firstTime && <small>Hero, origin, omens, length</small>}
          </button>
          {!firstTime && (
            <div className="spd-title-row">
              <button type="button" onClick={onJournal} data-testid="title-journal">Journal</button>
              <button type="button" onClick={onRuns} data-testid="title-runs">Past runs</button>
            </div>
          )}
          <button type="button" onClick={onSettings} data-testid="title-settings">Settings</button>
        </div>
        {!firstTime && runs > 0 && (
          <p className="spd-title-foot">{runs} {runs === 1 ? 'descent' : 'descents'} remembered{endings ? ` · ${endings} ${endings === 1 ? 'ending' : 'endings'} seen` : ''}</p>
        )}
      </div>
    </section>
  );
};
