import React, { useState } from 'react';
import { BUILD_ID } from '../buildInfo';
import type { GameState } from '../core/types';
import type { UserPreferences } from '../save/storage';
import { runClock } from './runClock';
import { answered, DRAG, FIGHTS, NO_ANSWERS, playerName, runFacts, sendPlay, sentText, worthAsking, type Answers } from './runQuestions';
import { Choice } from './settingsControls';

/** The summary closes while the journal is open, so what was answered, and that it was, outlives the card. */
let kept: { run: string; answers: Answers; done: '' | 'sent' | 'skipped' } | null = null;

export const RunQuestions: React.FC<{ state: GameState; prefs: UserPreferences; party?: number }> = ({ state, prefs, party }) => {
  const run = `${state.config.seed}|${state.turn}|${state.status}`;
  const [answers, setAnswers] = useState<Answers>(kept?.run === run ? kept.answers : NO_ANSWERS);
  const [done, setDone] = useState(kept?.run === run ? kept.done : '');
  const [sending, setSending] = useState(false);
  const [error, setError] = useState('');
  if (!worthAsking(state, prefs) || done === 'skipped') return null;
  if (done === 'sent') return <p className="spd-summary-section spd-hint-line" role="status" data-testid="run-questions-sent">Sent. Thank you!</p>;

  const facts = runFacts(state, runClock.seconds(state), BUILD_ID, prefs, party);
  const name = playerName();
  const set = (next: Partial<Answers>) => {
    const a = { ...answers, ...next };
    kept = { run, answers: a, done: '' };
    setAnswers(a);
    setError('');
  };
  const finish = (how: 'sent' | 'skipped') => {
    kept = { run, answers, done: how };
    setDone(how);
  };
  const send = async () => {
    setSending(true);
    setError('');
    try {
      await sendPlay({ text: sentText(answers, facts), name, context: { play: { ...answers, words: undefined, ...facts } } });
      finish('sent');
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    } finally {
      setSending(false);
    }
  };
  return (
    <section className="spd-summary-section spd-run-questions" aria-label="How was this run?" data-testid="run-questions">
      <h3>How was it?</h3>
      <Choice label="The fights" value={answers.fights} options={FIGHTS} onChange={(fights) => set({ fights })} testId="ask-fights" />
      <Choice label="Did it drag anywhere?" value={answers.drag} options={DRAG} onChange={(drag) => set({ drag })} testId="ask-drag" />
      <input
        type="text" maxLength={300} value={answers.words} onChange={(e) => set({ words: e.target.value })}
        aria-label="Anything else, if you like" placeholder={answers.drag === 'yes' ? 'Where did it drag?' : 'Anything else, if you like'} data-testid="ask-words"
      />
      {answered(answers) && (
        <p className="spd-hint-line" data-testid="run-questions-text">
          Goes to whoever runs this Game Night{name ? `, from ${name}` : ''}: <span>{sentText(answers, facts)}</span>
        </p>
      )}
      <div className="spd-set-options">
        <button type="button" className="spd-btn spd-btn-accent" disabled={sending || !answered(answers)} onClick={() => void send()} data-testid="ask-send">{sending ? 'Sending…' : 'Send'}</button>
        <button type="button" className="spd-btn" disabled={sending} onClick={() => finish('skipped')} data-testid="ask-skip">Skip</button>
      </div>
      <p className="spd-hint-line" role="alert">{error}</p>
    </section>
  );
};
