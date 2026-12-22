/**
 * Phase 6: the competitive HUD — a compact match bar (mode, teams and how many of each still stand, the clock,
 * your torch), the "you are out" banner, and the end-of-match results. It only ever shows what the filtered
 * state holds: rivals your team cannot see are not in it.
 */
import React from 'react';
import { UiIcon } from './UiIcon';
import { iconize } from './IconText';
import { MODE_META } from '../core/competitive';
import { computeMvpCards } from '../core/expeditionSummary';
import { canToggleSpectatorFog, coopViewId, cycleSpectateTarget, spectatorDamageBreakdown } from './coopSpectate';
import type { CompHeroStats, CoopGameState, CoopHero, MatchState, TeamInfo } from '../core/coopTypes';

const pct = (a: number, b: number) => (b > 0 ? Math.round((a / b) * 100) : 0);

function teamName(m: MatchState, state: CoopGameState, team: number): string {
  const t = m.teams.find((x) => x.id === team);
  if (t?.name) return t.name;
  const names = m.roster
    ? m.roster.filter((r) => r.team === team).map((r) => r.name)
    : state.heroOrder.map((id) => state.heroes[id]).filter((h) => h && (h.team ?? 0) === team).map((h) => h.playerName);
  return names[0] ?? `Rival ${team + 1}`;
}

/** Relic Rush: what you carry and whether the gates are open. */
function relicLine(m: MatchState, myId: string): string {
  const carried = m.relics.filter((r) => r.carrierId === myId).reduce((s, r) => s + r.value, 0);
  const out = m.relics.filter((r) => r.extracted).length;
  const gates = m.extracts.some((g) => g.open) ? '🚪 open' : '🚪 sealed';
  return `${carried ? `🎒 ${carried} · ` : ''}${out}/${m.relicTotal ?? m.relics.length} out · ${gates}`;
}

/** The Last Flame: how the ring stands, and whether you are in the dark or about to be. */
function flameLine(m: MatchState, state: CoopGameState, myId: string): string {
  const fl = m.flame!;
  const now = Math.floor(state.time ?? 0);
  const floor = state.floors[state.currentDepth];
  const me = state.heroes[myId];
  const idx = me && floor ? me.y * floor.width + me.x : -1;
  const inDark = idx >= 0 && (m.flameView?.dark ?? []).includes(idx);
  const soon = idx >= 0 && (m.flameView?.warn ?? []).includes(idx);
  const head = inDark ? '🌑 In the dark — get to the light!' : soon ? '⚠️ Dark coming — go to the hearth!' : '🕯️ In the light';
  const when =
    fl.shrinkAt !== null
      ? ` · dark in ${Math.max(0, fl.shrinkAt - now)}`
      : fl.warnAt !== null
        ? ` · calm for ${Math.max(0, fl.warnAt - now)}`
        : fl.radius < 0
          ? ' · the flame is out'
          : '';
  const left = m.teams.filter((t) => t.outTurn === null).length;
  return `${head}${when} · ⚔️ ${left} standing`;
}

/** The Hollow Hunt: where the crown is (public: every change is announced) and your floor. */
function huntLine(m: MatchState, state: CoopGameState, myId: string): string {
  const crown =
    m.crown === 'carried'
      ? m.relics.some((r) => r.ultimate && r.carrierId === myId)
        ? '👑 You bear the crown — reach a gate!'
        : '👑 The crown is taken'
      : m.crown === 'loose'
        ? '👑 The crown lies loose'
        : m.crown === 'out'
          ? '👑 The crown is out'
          : `👑 Guarded on floor ${m.huntFloors ?? '?'}`;
  const rivals = m.teams.filter((t) => t.id !== (state.heroes[myId]?.team ?? -1) && t.outTurn === null).length;
  return `${crown} · ⚔️ ${rivals} part${rivals === 1 ? 'y' : 'ies'} hunting`;
}

/** Race to the Depths: what everyone may know about a party — its floor and whether it is still going. */
function raceChip(t: TeamInfo): string {
  if (t.raceStatus === 'cleared') return `✅ ${t.turns}t`;
  if (t.raceStatus === 'fallen') return `☠️ F${t.depth ?? 1}`;
  if (t.raceStatus === 'timeout') return `⌛ F${t.depth ?? 1}`;
  return `F${t.depth ?? 1}`;
}
function raceTitle(t: TeamInfo): string {
  if (t.raceStatus === 'cleared') return `cleared in ${t.turns} turns`;
  if (t.raceStatus === 'fallen') return `fell on floor ${t.depth ?? 1}`;
  if (t.raceStatus === 'timeout') return `out of time on floor ${t.depth ?? 1}`;
  return `on floor ${t.depth ?? 1}`;
}

export function MatchBar(props: {
  state: CoopGameState;
  myId: string;
  onTorch: (lit: boolean) => void;
}): React.ReactElement | null {
  const { state, myId } = props;
  const m = state.match;
  if (!m) return null;
  const meta = MODE_META[m.mode];
  const me = state.heroes[myId];
  const myTeam = me?.team ?? -1;
  const ffa = state.settings.comp?.layout === 'ffa';
  const rivalsLeft = m.teams.filter((t) => t.id !== myTeam).reduce((n, t) => n + (t.standing ?? 0), 0);
  const left = m.turnLimit > 0 ? Math.max(0, m.turnLimit - state.turnId) : null;
  return (
    <div className="spd-match-bar" data-testid="match-bar" role="status" aria-label={`${meta.name} match status`}>
      <span className="spd-match-mode" title={meta.blurb}>
        {meta.icon} {meta.name}
        {m.arenaName ? <em> · {m.arenaName}</em> : null}
      </span>
      <span className="spd-match-teams">
        {m.teams.map((t) => (
          <span
            key={t.id}
            className={`spd-match-team${t.id === myTeam ? ' mine' : ''}${t.outTurn !== null ? ' out' : ''}`}
            style={{ borderColor: t.color }}
            title={
              m.mode === 'race'
                ? `${t.id === myTeam ? 'Your party' : ffa ? 'Rival' : `Team ${t.name}`}: ${raceTitle(t)}`
                : `${t.id === myTeam ? 'Your team' : ffa ? 'Rival' : `Team ${t.name}`}: ${t.standing ?? 0} of ${t.size ?? 0} standing`
            }
          >
            <i style={{ background: t.color }} />
            {t.id === myTeam ? 'You' : teamName(m, state, t.id)}{' '}
            {iconize(m.mode === 'race' ? raceChip(t) : m.mode === 'relic_rush' ? `💎${t.score}` : `${t.standing ?? 0}/${t.size ?? 0}`, 12)}
          </span>
        ))}
      </span>
      <span className="spd-match-meta" data-testid="match-rivals-left">
        {iconize(m.mode === 'race'
          ? `🏁 ${state.settings.comp?.raceWin === 'turns' ? 'Fewest turns' : 'First to clear'}`
          : m.mode === 'relic_rush'
            ? relicLine(m, myId)
            : m.mode === 'hollow_hunt'
              ? huntLine(m, state, myId)
              : m.flame
                ? flameLine(m, state, myId)
            : `⚔️ ${rivalsLeft} rival${rivalsLeft === 1 ? '' : 's'} left`, 12)}
        {left !== null ? iconize(` · ⏳ ${left}`, 12) : ''}
      </span>
      {me && !me.dead && meta.pvp && (
        <button
          type="button"
          className={`spd-btn spd-torch-btn${me.torch === 'doused' ? ' doused' : ''}`}
          data-testid="torch-toggle"
          aria-pressed={me.torch !== 'doused'}
          title={
            me.torch === 'doused'
              ? 'Torch doused: rivals spot you only within 2 tiles (or in sconce light); your sight is 4. Tap to relight.'
              : 'Torch lit: you see 8 tiles, but rivals with a line of sight spot you from 12. Tap to douse.'
          }
          onClick={() => props.onTorch(me.torch === 'doused')}
        >
          {me.torch === 'doused' ? '🌑 Doused' : '🔥 Lit'}
        </button>
      )}
    </div>
  );
}

export function EliminatedBanner(props: { state: CoopGameState; myId: string }): React.ReactElement | null {
  const m = props.state.match;
  const me = props.state.heroes[props.myId];
  if (m?.mode === 'race' && me && m.winnerTeam === null) {
    const t = m.teams.find((x) => x.id === (me.team ?? 0));
    if (!t || t.raceStatus === 'delving' || !t.raceStatus) return null;
    return (
      <div className="spd-eliminated-banner" data-testid="eliminated-banner" role="status">
        <strong>{iconize(t.raceStatus === 'cleared' ? `🏆 Cleared in ${t.turns} turns!` : t.raceStatus === 'fallen' ? '☠️ Your party fell.' : '⏳ Out of time.')}</strong>
        <span>Waiting for the other parties to finish — the scoreboard above shows how far they are.</span>
      </div>
    );
  }
  if (!m || !me?.eliminated || m.winnerTeam !== null) return null;
  const mates = props.state.heroOrder
    .map((id) => props.state.heroes[id])
    .filter((h): h is CoopHero => Boolean(h) && h.id !== me.id && (h.team ?? 0) === (me.team ?? 0) && !h.dead);
  return (
    <div className="spd-eliminated-banner" data-testid="eliminated-banner" role="status">
      <strong><UiIcon name="skull" size={14} /> You are out of the match.</strong>
      <span>
        {mates.length > 0
          ? `Watching ${mates.map((h) => h.playerName).join(' & ')} — you see only what your team sees.`
          : 'Your team is out. The full picture is revealed when the match ends.'}
      </span>
    </div>
  );
}

/** Columns worth showing for a mode (the rest stay zero there). */
const MODE_STATS: Partial<Record<MatchState['mode'], (keyof CompHeroStats)[]>> = {
  crucible: ['rivalsDefeated', 'damageToRivals', 'healing', 'rescues', 'damageTaken', 'survivedTurns'],
  race: ['objectives', 'monstersDefeated', 'damageTaken', 'survivedTurns'],
  relic_rush: ['relicValueExtracted', 'relicsFound', 'rivalsDefeated', 'damageToRivals', 'healing', 'rescues', 'damageTaken'],
  last_flame: ['rivalsDefeated', 'damageToRivals', 'monstersDefeated', 'healing', 'rescues', 'damageTaken', 'survivedTurns'],
  hollow_hunt: ['objectives', 'rivalsDefeated', 'monstersDefeated', 'damageToRivals', 'healing', 'rescues', 'damageTaken', 'survivedTurns'],
};

const STAT_ROWS: { key: keyof CompHeroStats; label: string }[] = [
  { key: 'objectives', label: 'Objectives' },
  { key: 'relicValueExtracted', label: 'Treasure out' },
  { key: 'relicsFound', label: 'Relics found' },
  { key: 'rivalsDefeated', label: 'Rivals defeated' },
  { key: 'damageToRivals', label: 'Damage to rivals' },
  { key: 'healing', label: 'Healing & shields' },
  { key: 'rescues', label: 'Rescues' },
  { key: 'monstersDefeated', label: 'Monsters slain' },
  { key: 'damageTaken', label: 'Damage taken' },
  { key: 'survivedTurns', label: 'Survived (turns)' },
];

/** Recognition first for objectives and teamwork, then fighting. */
function awards(state: CoopGameState): { heroId: string; title: string }[] {
  return computeMvpCards(state).map((c) => ({ heroId: c.heroId, title: `${c.icon} ${c.title}` }));
}

/** #87: Spectator free-cam / split-follow controls, fog toggle (non-competitive), and live damage breakdown. */
export function SpectatorControls(props: {
  state: CoopGameState;
  viewerId: string;
  selectedId: string | null;
  fogRevealed: boolean;
  onSelectHero: (heroId: string | null) => void;
  onToggleFog?: (revealed: boolean) => void;
}): React.ReactElement | null {
  const { state, viewerId, selectedId, fogRevealed } = props;
  const activeId = coopViewId(state, viewerId, selectedId);
  const activeHero = activeId ? state.heroes[activeId] : undefined;
  const allowFog = canToggleSpectatorFog(state);
  const rows = spectatorDamageBreakdown(state);
  return (
    <div className="spd-spectator-controls" data-testid="spectator-controls">
      <div className="spd-spectator-follow">
        <button
          type="button"
          className="spd-btn"
          data-testid="spectate-prev"
          onClick={() => props.onSelectHero(cycleSpectateTarget(state, viewerId, activeId, -1))}
        >
          ◀ Prev
        </button>
        <span className="spd-spectator-target">
          👁️ {activeHero ? activeHero.playerName : 'Free-cam'}
        </span>
        <button
          type="button"
          className="spd-btn"
          data-testid="spectate-next"
          onClick={() => props.onSelectHero(cycleSpectateTarget(state, viewerId, activeId, 1))}
        >
          Next ▶
        </button>
        {allowFog && props.onToggleFog && (
          <button
            type="button"
            className={`spd-btn${fogRevealed ? ' spd-btn-accent' : ''}`}
            data-testid="spectate-fog-toggle"
            onClick={() => props.onToggleFog?.(!fogRevealed)}
          >
            {fogRevealed ? '🌫️ Fog: Off' : '🌫️ Fog: On'}
          </button>
        )}
      </div>
      {rows.length > 0 && (
        <div className="spd-spectator-breakdown" data-testid="spectator-damage-breakdown">
          {rows.map((r) => (
            <span key={r.heroId} className="spd-spectator-row" style={{ borderColor: r.color }}>
              {r.name}: {r.damageDealt} dmg ({r.pctDamage}%) · {r.kills}K
            </span>
          ))}
        </div>
      )}
    </div>
  );
}

/** What comes after the match: the host rematches or goes back to the lobby; everyone else sees who they wait for. */
export interface NextMatch {
  isHost: boolean;
  hostName?: string;
  /** The room has finished closing the match (the server refuses a rematch before then). */
  ready: boolean;
  busy?: boolean;
  onRematch?: () => void;
  onLobby?: () => void;
  lobbyLabel?: string;
}

export function MatchResults(props: { state: CoopGameState; myId: string; onClose?: () => void; onRoomResults?: () => void; next?: NextMatch }): React.ReactElement | null {
  const { state, myId } = props;
  const m = state.match;
  if (!m || m.winnerTeam === null) return null;
  const meta = MODE_META[m.mode];
  const me = state.heroes[myId];
  const myTeam = me?.team ?? -1;
  const won = m.winnerTeam === myTeam;
  const draw = m.winnerTeam === -1;
  // placement: winner first, then teams in reverse order of elimination
  const order = [
    ...m.teams.filter((t) => t.id === m.winnerTeam),
    ...m.teams.filter((t) => t.id !== m.winnerTeam && t.outTurn === null).sort((a, b) => b.score - a.score),
    ...[...m.outOrder].reverse().map((id) => m.teams.find((t) => t.id === id)!).filter((t) => t && t.id !== m.winnerTeam),
  ].filter((t, i, arr) => arr.findIndex((x) => x.id === t.id) === i);
  const list = awards(state);
  const rows = MODE_STATS[m.mode] ? STAT_ROWS.filter((r) => MODE_STATS[m.mode]!.includes(r.key)) : STAT_ROWS;
  return (
    <div className="spd-modal-backdrop" data-testid="match-results">
      <div className="spd-modal spd-run-summary spd-match-results" role="dialog" aria-label="Match results">
        <div className="spd-summary-head">
          <h2 style={{ margin: 0, color: draw ? '#e2e8f0' : won ? '#facc15' : '#ef4444' }}>
            {iconize(draw ? '🤝 A draw' : won ? '🏆 Victory!' : '☠️ Defeat', 20)}
          </h2>
          <div className="spd-summary-sub">
            {meta.icon} {meta.name}
            {m.arenaName ? ` · ${m.arenaName}` : ''} · {m.endedTurn ?? state.turnId} turns
          </div>
          <p className="spd-summary-cause">{m.endReason}</p>
        </div>
        <ol className="spd-match-placing">
          {order.map((t, i) => (
            <li key={t.id} style={{ borderColor: t.color }}>
              <b>#{i + 1}</b> <i style={{ background: t.color }} /> {t.id === myTeam ? 'Your team' : teamName(m, state, t.id)}
              {m.mode === 'relic_rush' || m.mode === 'race' || m.mode === 'hollow_hunt' ? ` · ${t.score} pts` : ''}
            </li>
          ))}
        </ol>
        {list.length > 0 && (
          <div className="spd-match-awards">
            {list.map((a) => (
              <span key={`${a.heroId}${a.title}`}>
                {iconize(a.title)}: <b>{state.heroes[a.heroId]?.playerName ?? m.roster?.find((r) => r.id === a.heroId)?.name ?? '?'}</b>
              </span>
            ))}
          </div>
        )}
        <div className="spd-match-table-wrap">
          <table className="spd-match-table">
            <thead>
              <tr>
                <th>Hero</th>
                {rows.map((r) => (
                  <th key={r.key}>{r.label}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {(m.roster ?? state.heroOrder.map((id) => ({ id, name: state.heroes[id]?.playerName ?? '?', team: state.heroes[id]?.team ?? 0 }))).map(({ id, name, team }) => {
                const h = state.heroes[id];
                const st = m.stats[id];
                if (!st) return null;
                const tc = m.teams.find((t) => t.id === team)?.color ?? '#94a3b8';
                return (
                  <tr key={id} className={id === myId ? 'me' : ''}>
                    <td>
                      <i style={{ background: tc }} /> {name}
                      {h?.eliminated ? iconize(' ☠️', 12) : ''}
                    </td>
                    {rows.map((r) => (
                      <td key={r.key}>{st[r.key]}</td>
                    ))}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        {m.mode === 'crucible' && <div className="spd-summary-sub">Damage share of your team: {pct(m.stats[myId]?.damageToRivals ?? 0, state.heroOrder.filter((id) => (state.heroes[id]?.team ?? 0) === myTeam).reduce((n, id) => n + (m.stats[id]?.damageToRivals ?? 0), 0))}%</div>}
        {props.next && (
          <div className="spd-match-next" data-testid="match-next">
            {props.next.isHost ? (
              <>
                <button
                  className="spd-btn spd-btn-accent"
                  data-testid="match-rematch"
                  disabled={!props.next.ready || props.next.busy || !props.next.onRematch}
                  onClick={props.next.onRematch}
                >
                  {iconize(props.next.busy ? '⏳ Starting…' : props.next.ready ? '🔁 Rematch' : '⏳ Wrapping up the match…')}
                </button>
                {props.next.onLobby && (
                  <button className="spd-btn" data-testid="match-lobby" disabled={!props.next.ready || props.next.busy} onClick={props.next.onLobby}>
                    🏠 {props.next.lobbyLabel || 'Back to lobby'}
                  </button>
                )}
                <span className="spd-hint-line">Rematch keeps the players, teams and rules on a fresh map.</span>
              </>
            ) : (
              <span className="spd-hint-line" data-testid="match-waiting">
                <UiIcon name="wait" size={14} /> Waiting for {props.next.hostName ?? 'the host'} to start the next match. It starts for you automatically.
              </span>
            )}
          </div>
        )}
        <div style={{ display: 'flex', gap: 8, justifyContent: 'center', flexWrap: 'wrap', marginTop: 10 }}>
          {props.onRoomResults && (
            <button className="spd-btn" onClick={props.onRoomResults}>
              Room results
            </button>
          )}
          {props.onClose && (
            <button className="spd-btn" onClick={props.onClose}>
              {m.mode === 'crucible' ? 'Look at the arena' : 'Look around'}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
