/** Past runs: personal records, a searchable list, one run in full, and two side by side. Reads the archive only. */
import React, { useState } from 'react';
import { HERO_CLASS_DEFS } from '../core/content';
import { getBoon } from '../core/boons';
import { endingScene } from '../core/endings';
import type { GameEngine } from '../core/engine';
import { ORIGIN_BY_ID } from '../core/origins';
import { bossName, buildLine, omenName, personalRecords, RUN_KIND_LABEL, runKind, type RunRecord } from '../core/runRecord';
import { setupOfRecord, writeRunCode, type RunSetup } from '../core/runCode';
import { versionNote } from '../core/versions';
import { copySeed } from './copySeed';
import { compareRuns, filterAndSortRuns, loadRunBuildSnapshots, type RunFilterOptions } from './runHistoryBrowser';
import { SeedBookmarks } from './SeedBookmarks';
import './runEnd.css';

const day = (iso: string): string => (iso ? iso.slice(0, 10) : '');

/** Only what the record holds; an old one simply has fewer rows. */
function runFacts(r: RunRecord): [string, string][] {
  const rows: [string, string | undefined][] = [
    ['Gear', r.finalGear?.join(', ')],
    ['Finds', (r.rareFinds ?? r.notable)?.join(', ')],
    ['Bosses', r.bosses?.map(bossName).join(', ')],
    ['Origin', r.origin ? ORIGIN_BY_ID.get(r.origin)?.name : undefined],
    ['Boon', r.boon ? getBoon(r.boon)?.name ?? r.boon : undefined],
    ['Omens', [...(r.challenges ?? []).map(omenName), r.heroic ? 'Heroic' : '', r.ascension ? `Ascension ${r.ascension}` : ''].filter(Boolean).join(', ')],
    ['Party', r.party?.join(', ')],
    ['Gold', r.goldFound !== undefined ? `${r.goldFound} found, ${r.goldSpent ?? 0} spent` : undefined],
    ['Damage', r.damageDealt !== undefined ? `${r.damageDealt} dealt, ${r.damageTaken ?? 0} taken` : undefined],
    ['Mind', r.sanityLow !== undefined ? `lowest ${r.sanityLow}${r.darkTurns ? `, ${r.darkTurns} turns in the dark` : ''}` : undefined],
    ['At the end', r.conditions?.join('. ')],
    ['Seed', r.seed],
    ['Version', r.party ? undefined : versionNote(r) ?? undefined],
  ];
  return rows.filter((x): x is [string, string] => Boolean(x[1]));
}

export const ArchivePanel: React.FC<{
  engine: GameEngine;
  history: RunRecord[];
  onReplaySeed?: (setup: RunSetup) => void;
}> = ({ engine, history, onReplaySeed }) => {
  const [filter, setFilter] = useState<RunFilterOptions>({ outcome: 'all', sortBy: 'date', kind: 'all', query: '' });
  const [compareIds, setCompareIds] = useState<string[]>([]);
  const [copied, setCopied] = useState<string | null>(null);
  const runs = filterAndSortRuns(history, filter);
  const bests = personalRecords(history);
  const kinds = [...new Set(history.map(runKind))];
  const pair = compareIds.map((id) => history.find((r) => r.id === id));
  const cmp = pair[0] && pair[1] ? compareRuns(pair[0], pair[1], loadRunBuildSnapshots()) : null;
  const delta = (n: number) => (n >= 0 ? `+${n}` : `${n}`);
  return (
    <div className="spd-archive" data-testid="archive">
      {bests.length > 0 && (
        <div className="spd-bests" aria-label="Personal records">
          {bests.map((b) => (
            <div key={b.label} className="spd-summary-stat"><span>{b.label}</span><strong>{b.value}</strong><small className="spd-hint-line">{b.run.name ?? HERO_CLASS_DEFS[b.run.heroClass as keyof typeof HERO_CLASS_DEFS]?.name ?? ''}</small></div>
          ))}
        </div>
      )}
      {bests.length > 0 && <div className="spd-hint-line">Records count ordinary, daily and weekly runs. Challenge, seeded and party runs are listed below on their own.</div>}
      <SeedBookmarks engine={engine} onPlay={onReplaySeed} />
      {history.length > 0 && (
        <div className="spd-archive-bar">
          <select aria-label="Show runs by outcome" value={filter.outcome} onChange={(e) => setFilter({ ...filter, outcome: e.target.value as RunFilterOptions['outcome'] })}>
            <option value="all">Every outcome</option><option value="victory">Ended well</option><option value="dead">Deaths</option>
          </select>
          {kinds.length > 1 && (
            <select aria-label="Show runs by kind" value={filter.kind} onChange={(e) => setFilter({ ...filter, kind: e.target.value })}>
              <option value="all">Every kind</option>
              {kinds.map((k) => <option key={k} value={k}>{RUN_KIND_LABEL[k]}</option>)}
            </select>
          )}
          <select aria-label="Sort runs by" value={filter.sortBy} onChange={(e) => setFilter({ ...filter, sortBy: e.target.value as RunFilterOptions['sortBy'] })}>
            <option value="date">Newest</option><option value="score">Score</option><option value="depth">Depth</option><option value="kills">Kills</option><option value="turns">Turns</option>
          </select>
          <input type="search" aria-label="Search past runs" placeholder="Name, foe, gear, seed…" value={filter.query} onChange={(e) => setFilter({ ...filter, query: e.target.value })} />
        </div>
      )}
      {cmp && (
        <div className="spd-inspect-box" data-testid="run-comparison-box">
          <strong>{cmp.runA.name ?? 'First'} beside {cmp.runB.name ?? 'second'}</strong>
          <div className="spd-hint-line">Score {delta(cmp.scoreDelta)} · Depth {delta(cmp.depthDelta)} · Kills {delta(cmp.killsDelta)} · Turns {delta(cmp.turnsDelta)}</div>
          {(cmp.onlyAGear.length > 0 || cmp.onlyBGear.length > 0) && <div className="spd-hint-line">Gear: {cmp.onlyAGear.join(', ') || '—'} against {cmp.onlyBGear.join(', ') || '—'}</div>}
          {cmp.pacingRows.length > 0 && <div className="spd-hint-line">Reached on turn: {cmp.pacingRows.slice(0, 5).map((p) => `Floor ${p.depth}: ${p.turnA ?? '—'} and ${p.turnB ?? '—'}`).join(' · ')}</div>}
        </div>
      )}
      {runs.length === 0 && <p className="spd-hint-line">{history.length ? 'No run matches.' : 'Nobody has gone down yet. Finished runs are written here.'}</p>}
      {runs.map((r) => (
        <details key={r.id} className="spd-inspect-box spd-run" style={{ marginTop: 0 }}>
          <summary>
            <strong>
              {r.name ?? HERO_CLASS_DEFS[r.heroClass as keyof typeof HERO_CLASS_DEFS]?.name ?? 'A delver'}
              {runKind(r) !== 'random' && <span className="spd-run-tag">{RUN_KIND_LABEL[runKind(r)]}</span>}
            </strong>
            <span className="spd-hint-line">{buildLine(r)} · Level {r.level}</span>
            <span className="spd-hint-line">
              {r.outcome === 'victory' ? `${r.ending ? endingScene(r.ending, r.maxDepth ?? 25).title : 'Victory'}, Floor ${r.depth}${r.endless ? ' of the Endless Depths' : ''}` : r.cause || `Fell on Floor ${r.depth}`}
              {' · '}{r.score.toLocaleString('en-US')} points{r.turns ? ` · ${r.turns.toLocaleString('en-US')} turns` : ''} · {r.kills} kills{r.date ? ` · ${day(r.date)}` : ''}
            </span>
          </summary>
          <dl>{runFacts(r).map(([k, v]) => <React.Fragment key={k}><dt>{k}</dt><dd>{v}</dd></React.Fragment>)}</dl>
          {r.routes && r.routes.length > 0 && (
            <details className="spd-run-route">
              <summary>Route by floor</summary>
              <ol>
                {r.routes.map((f) => (
                  <li key={f.depth}>
                    <strong>Floor {f.depth}</strong> {f.turns} turns
                    {f.rooms > 1 ? ` · ${f.seen >= f.rooms ? 'every room seen' : `skipped ${f.rooms - f.seen} of ${f.rooms} rooms`}` : ''}
                    {f.returns ? ` · came back ${f.returns === 1 ? 'once' : `${f.returns} times`}` : ''}
                    {f.finds.length ? ` · found ${f.finds.join(', ')}` : ''}
                  </li>
                ))}
              </ol>
            </details>
          )}
          <div className="spd-action-row" style={{ justifyContent: 'flex-start', marginTop: 6 }}>
            <button className="spd-btn" onClick={() => void copySeed(r.party || /^(DAILY|WEEKLY)-/.test(r.seed) ? r.seed : writeRunCode(setupOfRecord(r))).then((ok) => setCopied(ok ? r.id : null))}>{copied === r.id ? '✓ Copied' : r.party || /^(DAILY|WEEKLY)-/.test(r.seed) ? 'Copy seed' : 'Copy run code'}</button>
            {onReplaySeed && !r.party && <button className="spd-btn" title="The same seed, omens, origin and length again. A chosen seed earns no embers or Ascension." onClick={() => onReplaySeed(setupOfRecord(r))}>Replay seed</button>}
            <button className={`spd-btn ${compareIds.includes(r.id) ? 'spd-btn-accent' : ''}`} aria-pressed={compareIds.includes(r.id)} onClick={() => setCompareIds((p) => (p.includes(r.id) ? p.filter((x) => x !== r.id) : [...p.slice(-1), r.id]))}>
              {compareIds.includes(r.id) ? '✓ Comparing' : 'Compare'}
            </button>
          </div>
        </details>
      ))}
    </div>
  );
};
