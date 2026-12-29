/**
 * Daily / weekly verified board on the run summary (content expansion §11). The run's recorded calls go to the server,
 * which replays them; what is shown afterwards is the replay's result. Missing a day or a week costs nothing.
 */
import React, { useEffect, useState } from 'react';
import type { GameEngine } from '../core/engine';
import { HERO_CLASS_DEFS } from '../core/content';
import { attachRecorder, rankedBoardForSeed, rankedConfigProblem, type RankedEntry } from '../core/rankedRun';
import type { HeroClass } from '../core/types';

const NAME_KEY = 'spd_board_name';

/** Start recording a ranked run (fresh daily/weekly runs on the canonical setup), or keep recording a restored one. */
export function armRanked(eng: GameEngine): void {
  const st = eng.state;
  if (rankedConfigProblem(st.config)) return;
  if (!st.rankedLog) {
    if (st.turn > 0) return; // started without a recorder (an older save): it can't be verified
    st.rankedLog = { v: 1, confirmDangers: eng.confirmDangers, actions: [] };
  }
  attachRecorder(eng, st.rankedLog);
}

function boardUrl(serverUrl: string): string {
  const sameOrigin = typeof window !== 'undefined' && (serverUrl === window.location.origin || serverUrl.startsWith('https://'));
  return sameOrigin ? `${serverUrl.replace(/\/$/, '')}/coop-leaderboard` : `${serverUrl.replace(/\/$/, '')}/leaderboard`;
}

export const RankedPanel: React.FC<{ engine: GameEngine; serverUrl: string }> = ({ engine, serverUrl }) => {
  const st = engine.state;
  const board = rankedBoardForSeed(st.config.seed);
  const problem = rankedConfigProblem(st.config);
  const [name, setName] = useState(() => {
    try {
      return localStorage.getItem(NAME_KEY) ?? '';
    } catch {
      return '';
    }
  });
  const [entries, setEntries] = useState<RankedEntry[] | null>(null);
  const [status, setStatus] = useState<string>('');
  const [sent, setSent] = useState(false);
  const url = boardUrl(serverUrl);

  useEffect(() => {
    if (!board) return;
    let live = true;
    fetch(`${url}?board=${encodeURIComponent(board.id)}`)
      .then((r) => r.json())
      .then((b: { entries?: RankedEntry[] }) => live && setEntries(b.entries ?? []))
      .catch(() => live && setEntries(null));
    return () => {
      live = false;
    };
  }, [board?.id, url, sent]);

  if (!board) return null;
  const label = board.kind === 'daily' ? `📅 Daily ${board.period}` : `🗓️ Weekly ${board.period}`;
  const canSubmit = !problem && Boolean(st.rankedLog) && st.status !== 'playing' && !sent;

  const submit = async () => {
    const who = name.trim().slice(0, 20) || 'Wanderer';
    try {
      localStorage.setItem(NAME_KEY, who);
    } catch {
      // ignore
    }
    setStatus('Replaying your run on the server…');
    try {
      const res = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: who, config: st.config, log: st.rankedLog, claimed: { score: st.score, depth: st.hero.deepestFloor, turns: st.turn, status: st.status } }),
      });
      const out = (await res.json()) as { ok: boolean; reason?: string; rank?: number };
      if (out.ok) {
        setSent(true);
        setStatus(out.rank ? `Verified: rank ${out.rank} on the board.` : 'Verified. Your earlier run on this board scored higher, so it stays.');
      } else setStatus(`Not ranked: ${out.reason ?? 'the server refused the run'}.`);
    } catch {
      setStatus('The board is unreachable right now. Your run is still saved here.');
    }
  };

  return (
    <div className="spd-inspect-box" style={{ marginTop: 10 }} data-testid="ranked-panel">
      <strong style={{ fontSize: 'var(--spd-fs-lg)' }}>{label} board</strong>
      <div className="spd-hint-line">
        Everyone plays the same dungeon with no Hearth unlocks. The server replays your moves and ranks what it sees. No streaks: play when you like.
      </div>
      {problem || !st.rankedLog ? (
        <div className="spd-hint-line">Unranked run: {problem ?? 'it was started before recording was available'}.</div>
      ) : (
        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', alignItems: 'center', marginTop: 6 }}>
          <input aria-label="Name on the board" value={name} maxLength={20} placeholder="Your name" onChange={(e) => setName(e.target.value)} style={{ minHeight: 36, flex: '1 1 120px' }} disabled={!canSubmit} />
          <button className="spd-btn spd-btn-accent" disabled={!canSubmit} onClick={() => void submit()}>
            Submit for verification
          </button>
        </div>
      )}
      {status && <div className="spd-hint-line" role="status">{status}</div>}
      {entries && entries.length > 0 && (
        <ol className="spd-endless-board">
          {entries.slice(0, 10).map((e, i) => (
            <li key={i}>
              {e.name} · {e.score.toLocaleString()} pts · Floor {e.depth} · {HERO_CLASS_DEFS[e.heroClass as HeroClass]?.name ?? e.heroClass}{e.status === 'victory' ? ' · 🏆' : ''}
            </li>
          ))}
        </ol>
      )}
      {entries && entries.length === 0 && <div className="spd-hint-line">No verified runs on this board yet.</div>}
    </div>
  );
};
