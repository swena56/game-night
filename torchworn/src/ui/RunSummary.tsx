import React from 'react';
import { RankedPanel } from './RankedPanel';
import { rankedBoardForSeed } from '../core/rankedRun';
import { expeditionSummary } from '../core/expeditionSummary';
import { nextUnlock } from '../core/hearth';
import { GameEngine } from '../core/engine';
import { floorNumber, damageBreakdown, floorTimeline } from '../core/runStats';
import { copySeed } from './copySeed';
import { type GameState, type HeroClass, type Item } from '../core/types';
import { HERO_CLASS_DEFS, REGION_META } from '../core/content';
import { type CoopGameState } from '../core/coopTypes';
import { canPartyGoOn, ONE_EMBER, practiceAfter, practiceBossName } from '../core/runModes';
import { canShare, setupOf, writeRunCode } from '../core/runCode';
import { versionGap, versionNote } from '../core/versions';
import { type UserPreferences, loadEndlessHallOfFame, loadEndlessScores, loadHearth, shouldShowConventionalDepth } from '../save/storage';
import { type Settlement } from '../save/settle';
import { endingScene } from '../core/endings';
import { conclusionTitle, RunConclusion } from './RunEnd';
import { ItemIcon } from './ItemIcon';
import { RunQuestions } from './RunQuestions';
import { UiIcon } from './UiIcon';
import { CoopExpeditionSummary } from './PartyCommand';

const focusInPlace = (el: HTMLElement | null) => el?.focus({ preventScroll: true });

interface Props {
  state: GameState;
  eng: GameEngine;
  settlement: Settlement | null;
  bestItem: Item | null | undefined;
  prefs: UserPreferences;
  coopState: CoopGameState | null;
  coopServerUrl: string;
  aside?: { what: string; onBack: () => void };
  onEndless: () => void;
  onEndlessRush?: () => void;
  onCoopEndless?: () => void;
  onAgain: () => void;
  onReplay: () => void;
  onPractice?: (stage: number) => void;
  onNewRun: () => void;
  onJournal: () => void;
  onOpenRoomResults?: () => void;
  onToast: (t: { text: string; tone: 'warn' }) => void;
}

/** The end of a run, won or lost: what happened, what it was worth, and what to do next. Moved out of App.tsx whole (TW-107). */
export const RunSummary: React.FC<Props> = ({ state, eng, settlement, bestItem, prefs, coopState, coopServerUrl, aside, onEndless, onEndlessRush, onCoopEndless, onAgain, onReplay, onPractice, onNewRun, onJournal, onOpenRoomResults, onToast }) => {
  const classDef = HERO_CLASS_DEFS[state.hero.heroClass];
  const regionMeta = REGION_META[eng.getFloor().region];
  const share = !coopState && canShare(state.config) ? setupOf(state.config) : null;
  const moved = share && versionGap(share) ? versionNote(share) : null;
  const practice = coopState ? null : practiceAfter(state);
  return (
    <div className="spd-modal-backdrop">
      <div className="spd-modal spd-run-summary" aria-labelledby="spd-run-outcome">
        <div className="spd-summary-body">
          <div className="spd-summary-head">
            <h2 id="spd-run-outcome" className={state.status === 'victory' ? 'tw-won' : 'tw-fell'}>
              <UiIcon name={state.status === 'victory' ? 'crown' : 'skull'} size={22} />{' '}
              {state.status === 'victory'
                ? state.ending
                  ? conclusionTitle(state)
                  : state.config.practice !== undefined
                    ? 'Guardian Beaten'
                    : state.config.scenario
                      ? `${ONE_EMBER.title}: Complete`
                      : 'Dungeon Conquered!'
                : conclusionTitle(state)}
            </h2>
            <div className="spd-summary-sub">
              {classDef.name}, level {state.hero.level} · {regionMeta.name}, Floor {floorNumber(state)}
            </div>
            <p className="spd-summary-cause">
              {state.status === 'victory'
                ? state.ending
                  ? endingScene(state.ending, state.config.maxDepth).epigraph
                  : state.config.practice !== undefined
                    ? 'Practice only: nothing was added to your record.'
                    : state.config.scenario
                      ? `You climbed out with ${Math.ceil(state.hero.torchFuel ?? 0)} oil left in the torch.`
                      : state.config.bossRush ? 'Five guardians, one after another.' : 'As far down as anyone has been.'
                : state.causeOfDeath}
            </p>
          </div>

          <dl className="tw-tally spd-summary-key">
            <div className="main"><dt>Final score</dt><dd>{state.score.toLocaleString()}</dd></div>
            <div><dt>Deepest floor</dt><dd>{state.hero.deepestFloor}{state.config.endless ? ', endless' : shouldShowConventionalDepth(prefs) ? ` of ${state.config.maxDepth}` : ''}</dd></div>
            <div><dt>Turns</dt><dd>{state.turn}</dd></div>
            <div><dt>Foes slain</dt><dd>{state.hero.kills}</dd></div>
          </dl>

          <RunConclusion state={state} settlement={settlement} />

          {coopState && <CoopExpeditionSummary state={coopState} />}

          <RunQuestions state={state} prefs={prefs} party={coopState ? Object.values(coopState.heroes).filter((h) => !h.isBot).length : 1} />

          <details className="spd-summary-section">
            <summary>Run statistics</summary>
            <dl className="tw-tally">
              <div><dt>Damage dealt</dt><dd>{state.hero.damageDealt}</dd></div>
              <div><dt>Damage taken</dt><dd>{state.hero.damageTaken}</dd></div>
              <div><dt>Gold found</dt><dd>{state.goldFound ?? state.hero.gold}</dd></div>
              <div><dt>Gold spent</dt><dd>{state.chronicle?.goldSpent ?? 0}</dd></div>
              <div><dt>Health drunk</dt><dd>{state.runStats?.healingConsumed ?? 0}</dd></div>
              <div><dt>Oil burned</dt><dd>{Math.round(state.runStats?.torchOilUsed ?? 0)}</dd></div>
              {state.chronicle && <div><dt>Lowest sanity</dt><dd>{state.chronicle.sanityLow}</dd></div>}
              {state.chronicle && <div><dt>Turns in the dark</dt><dd>{state.chronicle.dark}</dd></div>}
              {state.hero.subclass !== 'none' && <div><dt>Subclass</dt><dd>{classDef.subclasses.find((s) => s.id === state.hero.subclass)?.name}</dd></div>}
            </dl>
          </details>

          <div className="tw-keepsakes">
            {bestItem && (
              <span><ItemIcon item={bestItem} displayColor={eng.getItemDisplayColor(bestItem)} size={26} /> <span>Best find<b>{eng.getDisplayName(bestItem)}</b></span></span>
            )}
            {settlement?.embers != null && (
              <span data-testid="recap-embers"><UiIcon name="torch" size={24} /> <span>Embers earned<b>+{settlement.embers}</b>
                {(() => {
                  const hs = loadHearth();
                  const nu = nextUnlock(hs);
                  return nu ? <small>{hs.embers >= nu.cost ? `Ready at the Hearth: ${nu.name}` : `${nu.cost - hs.embers} more for ${nu.name}`}</small> : null;
                })()}
              </span></span>
            )}
            <span><span>Seed<b>{state.config.seed}</b></span>
              <button className="spd-btn spd-btn-sm" onClick={() => void copySeed(share ? writeRunCode(share) : state.config.seed).then((ok) => onToast({ text: ok ? (share ? 'Run code copied: it can be pasted into New run' : `Seed ${state.config.seed} copied`) : 'Could not copy the seed', tone: 'warn' }))}>Copy</button>
            </span>
          </div>

          {(() => {
            const exp = expeditionSummary(state);
            if (!exp.highlights.length && !exp.epilogue && !exp.awards.length) return null;
            return (
              <div className="spd-summary-section" data-testid="expedition-highlights" style={{ marginTop: 10 }}>
                {exp.epilogue && <p className="spd-summary-cause" style={{ fontStyle: 'italic' }}>{exp.epilogue}</p>}
                {exp.awards.length > 0 && (
                  <div className="spd-run-awards" data-testid="run-awards" style={{ display: 'flex', flexWrap: 'wrap', gap: 6, margin: '6px 0' }}>
                    {exp.awards.map((a) => (
                      <span key={a.name} className="spd-run-award" title={a.detail} >
                        <span aria-hidden="true">{a.icon}</span> <strong>{a.name}</strong> · {a.detail}
                      </span>
                    ))}
                  </div>
                )}
                {exp.highlights.length > 0 && (
                  <>
                    <h3>Expedition highlights</h3>
                    <ul className="spd-highlight-list" style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: 4 }}>
                      {exp.highlights.map((h, i) => (
                        <li key={i}><span aria-hidden="true">{h.icon}</span> {h.text}</li>
                      ))}
                    </ul>
                  </>
                )}
              </div>
            );
          })()}

          {(() => {
            const hits = damageBreakdown(state);
            const floors = floorTimeline(state);
            const tactics = state.runStats?.tacticalHits;
            const evaded = state.runStats?.telegraphsEvaded ?? 0;
            const recentHarm = state.runStats?.recentHarm ?? [];
            if (!hits.length && floors.length < 2 && !tactics && !evaded && !(state.status === 'dead' && recentHarm.length)) return null;
            return (
              <div className="spd-summary-extra">
                {state.status === 'dead' && recentHarm.length > 0 && (
                  <div className="spd-summary-section" data-testid="death-recap-timeline">
                    <h3>Final moments</h3>
                    <div className="spd-hint-line" style={{ lineHeight: 1.5 }}>
                      {recentHarm.map((e, i) => (
                        <span key={`${e.turn}-${i}`}>
                          {i > 0 ? ' → ' : ''}
                          Turn {e.turn}: <strong>{e.source}</strong> (-{e.amount}, {e.hpAfter} HP)
                        </span>
                      ))}
                    </div>
                  </div>
                )}
                {evaded > 0 && <div className="spd-summary-section"><h3>Attacks avoided</h3><p>{evaded} marked {evaded === 1 ? 'attack' : 'attacks'} escaped</p></div>}
                {tactics && <div className="spd-summary-section"><h3>Tactical hits</h3><p>{tactics.flanks} flanks · {tactics.openings} openings · {tactics.counters} recovery counters</p></div>}
                {hits.length > 0 && (
                  <div className="spd-summary-section">
                    <h3>Damage taken · {state.hero.damageTaken}</h3>
                    <ul className="spd-dmg-list">
                      {hits.map((h) => (
                        <li key={h.source}>
                          <span className="spd-dmg-name">{h.source}</span>
                          <span className="spd-dmg-bar" aria-hidden="true">
                            <span style={{ width: `${Math.max(3, Math.round(h.share * 100))}%` }} />
                          </span>
                          <span className="spd-dmg-val">
                            {h.amount} · {Math.round(h.share * 100)}%
                          </span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
                {floors.length > 0 && (
                  <details className="spd-summary-section" open={floors.length <= 6}>
                    <summary>Floor by floor · {floors.length} {floors.length === 1 ? 'visit' : 'visits'}</summary>
                    <table className="spd-floor-table">
                      <thead>
                        <tr>
                          <th scope="col">Floor</th>
                          <th scope="col">Turns</th>
                          <th scope="col">Kills</th>
                          <th scope="col">Hurt</th>
                          <th scope="col">Gold</th>
                        </tr>
                      </thead>
                      <tbody>
                        {floors.map((f, i) => (
                          <tr key={i} className={f.last ? 'spd-floor-last' : undefined}>
                            <td>
                              {f.depth}
                              {f.levels > 0 ? <span className="spd-floor-lv" title="Levels gained">▲{f.levels}</span> : null}
                            </td>
                            <td>{f.turns}</td>
                            <td>{f.kills}</td>
                            <td>{f.damageTaken}</td>
                            <td>{f.gold > 0 ? `+${f.gold}` : '—'}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </details>
                )}
              </div>
            );
          })()}

          {!coopState && rankedBoardForSeed(state.config.seed) && <RankedPanel engine={eng} serverUrl={coopServerUrl} />}

          {state.config.endless && (() => {
            const hall = loadEndlessHallOfFame().slice(0, 5);
            return (
              <div className="spd-inspect-box" style={{ marginTop: 10 }}>
                <strong style={{ fontSize: 'var(--spd-fs-lg)' }}>Endless Depths: best on seed {state.config.seed}</strong>
                <ol className="spd-endless-board">
                  {loadEndlessScores(state.config.seed).map((e, i) => (
                    <li key={i}>
                      Floor {e.depth} · {e.score.toLocaleString()} pts · {HERO_CLASS_DEFS[e.heroClass as HeroClass]?.name ?? e.heroClass} · {e.date}
                    </li>
                  ))}
                </ol>
                {hall.length > 0 && (
                  <>
                    <strong style={{ display: 'block', marginTop: 8 }}>Abyssal Hall of Fame (Global)</strong>
                    <ol className="spd-endless-board" data-testid="endless-hall-of-fame">
                      {hall.map((e, i) => (
                        <li key={`${e.seed}-${i}`}>
                          Floor {e.depth} · {e.score.toLocaleString()} pts · {HERO_CLASS_DEFS[e.heroClass as HeroClass]?.name ?? e.heroClass} ({e.mode}) · {e.date}
                        </li>
                      ))}
                    </ol>
                  </>
                )}
              </div>
            );
          })()}

          <div className="spd-action-row spd-summary-links">
            {practice && onPractice && (
              <button className="spd-btn" data-testid="practise-guardian" title="A fixed kit, and nothing counts toward your record." onClick={() => onPractice(practice.stage)}>
                Practise against {practiceBossName(practice)}
              </button>
            )}
            <button className="spd-btn" onClick={() => onJournal()}>
              <UiIcon name="journal" size={16} /> Journal
            </button>
            {onOpenRoomResults && (
              <button
                className="spd-btn"
                onClick={() => {
                  onOpenRoomResults();
                }}
              >
                Room results
              </button>
            )}
          </div>
        </div>

        <div className="spd-action-row spd-summary-actions">
          {!coopState && eng.canContinueEndless() && (
            <button
              className="spd-btn spd-btn-accent"
              title="Keep going below the final boss: scaling floors with no end, ranked per seed"
              onClick={onEndless}
            >
              Continue into the Endless Depths
            </button>
          )}
          {!coopState && eng.canContinueEndlessRush() && onEndlessRush && (
            <button
              className="spd-btn spd-btn-accent"
              title="Continue into remixed Stage 6+ Abyssal guardian trials"
              onClick={onEndlessRush}
            >
              Continue into Endless Boss Rush
            </button>
          )}
          {coopState && canPartyGoOn(coopState) && onCoopEndless && (
            <button
              className="spd-btn spd-btn-accent"
              title="Carry the party below Floor 25 or Stage 5 into Endless trials"
              onClick={onCoopEndless}
            >
              Continue Party into Endless
            </button>
          )}
          <button className="spd-btn spd-btn-accent" ref={focusInPlace} data-testid="play-again" onClick={onAgain}>
            <UiIcon name="sword" size={16} /> Play Again ({classDef.name})
          </button>
          {aside && (
            <button className="spd-btn spd-btn-accent" data-testid="end-aside" onClick={aside.onBack}>
              Back to {aside.what}
            </button>
          )}
          <button
            className="spd-btn"
            title={moved ?? 'The same dungeon, omens and origin again. A chosen seed earns no embers or Ascension.'}
            onClick={onReplay}
          >
            Replay this seed
          </button>
          <button className="spd-btn" onClick={() => onNewRun()}>
            New run…
          </button>
        </div>
      </div>
    </div>
  );
};
