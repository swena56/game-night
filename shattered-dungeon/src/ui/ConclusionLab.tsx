/** Dev only (inside the debug panel, debug hosts): reach every ending and death without playing to one. */
import React from 'react';
import type { GameEngine } from '../core/engine';
import { ENDINGS, leanings, leanOf } from '../core/endings';
import type { RunRecord } from '../core/runRecord';
import { fileRun, loadArchive } from '../save/archive';
import { loadProfile, updateProfile } from '../save/profile';

const DEATHS = ['gnoll brute', 'poison', 'the dark', 'Vaelor'];

/** A plausible past run, so traces and the archive have something to show. */
function fakeRun(i: number, depth: number): RunRecord {
  const cls = ['warrior', 'mage', 'rogue', 'huntress', 'duelist', 'cleric'][i % 6];
  return {
    v: 2, id: `dev-${Date.now()}-${i}`, date: new Date(Date.now() - i * 86400000).toISOString(), seed: `DEV-${i}`, entry: 'random', outcome: i % 5 === 4 ? 'victory' : 'dead',
    ending: i % 5 === 4 ? 'daylight' : undefined, name: ['Berit Pike', 'Joren Sallow', 'Edda Farrow', 'Cael Wickham', 'Runa Marrow', 'Tove Quarry'][i % 6], heroClass: cls, maxDepth: 25,
    depth, level: 2 + depth, kills: 10 * depth, score: 900 * depth, turns: 420 * depth, cause: `Slain by gnoll brute on Floor ${depth}`, slainBy: 'gnoll brute', finalGear: ['Longsword +2', 'Scale Armor'],
  };
}

export const ConclusionLab: React.FC<{ engine: GameEngine; onConclude: () => void; onRefresh: () => void }> = ({ engine, onConclude, onRefresh }) => {
  const l = leanings(engine.state);
  const lean = (way: Parameters<GameEngine['debugLean']>[0], act: 'offer' | 'return' | 'leave' | 'climb') => {
    engine.debugLean(way);
    if (act === 'climb') {
      engine.beginAmuletAscent();
      engine.debugConcludeClimb();
    } else if (act !== 'offer') engine.claimAmuletVictory(act);
    onConclude();
  };
  const row = { display: 'flex', flexWrap: 'wrap', gap: 6, margin: '6px 0' } as const;
  return (
    <details className="spd-inspect-box" style={{ marginTop: 0, marginBottom: 10 }} data-testid="conclusion-lab">
      <summary><strong>Endings and deaths</strong></summary>
      <div className="spd-hint-line">Flame {l.flame.toFixed(1)} · dark {l.dark.toFixed(1)} · rest {l.rest.toFixed(1)} · leaning: {leanOf(engine.state) ?? 'none'}</div>
      <div style={row}>
        <button className="spd-btn" onClick={() => lean('flame', 'return')}>{ENDINGS.rekindled.title}</button>
        <button className="spd-btn" onClick={() => lean('dark', 'return')}>{ENDINGS.long_dark.title}</button>
        <button className="spd-btn" onClick={() => lean('rest', 'return')}>{ENDINGS.last_verse.title}</button>
        <button className="spd-btn" onClick={() => lean('balance', 'return')}>{ENDINGS.tenth_watch.title}</button>
        <button className="spd-btn" onClick={() => lean('none', 'climb')}>{ENDINGS.homecoming.title}</button>
        <button className="spd-btn" onClick={() => lean('none', 'leave')}>{ENDINGS.daylight.title}</button>
      </div>
      <div style={row}>
        {(['flame', 'dark', 'rest', 'balance', 'none'] as const).map((w) => <button key={w} className="spd-btn" onClick={() => lean(w, 'offer')}>Crown, {w}</button>)}
      </div>
      <div style={row}>
        {DEATHS.map((d) => <button key={d} className="spd-btn" onClick={() => { engine.debugDie(d); onConclude(); }}>Die: {d}</button>)}
      </div>
      <div style={row}>
        <button className="spd-btn" onClick={() => { for (let i = 0; i < 6; i++) fileRun(fakeRun(i, 3 + i * 2)); onRefresh(); }}>Add six past runs</button>
        <button className="spd-btn" onClick={() => { engine.debugTrace({ id: `dev-${Date.now()}`, name: 'Berit Pike', heroClass: 'huntress', depth: 1, slainBy: 'gnoll brute' }); onRefresh(); }}>Trace on this floor</button>
        <button className="spd-btn" onClick={() => { updateProfile((p) => { p.met = []; }); onRefresh(); }}>Forget traces met ({loadProfile().met.length})</button>
        <span className="spd-hint-line">{loadArchive().length} runs in the archive</span>
      </div>
    </details>
  );
};
