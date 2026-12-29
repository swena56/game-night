import React from 'react';
import type { CoopGameState, LobbyState, PartyOrderKind, PingKind, PlayerCommand } from '../../core/coopTypes';
import { ORDER_META } from '../../core/coopParty';
import type { CoopClient } from '../../net/coopClient';
import { PartyOffers } from '../CoopTeamwork';
import { EliminatedBanner, MatchBar, MatchResults } from '../MatchHud';
import { getCombatTimerState } from '../PartyCommand';
import { UiIcon } from '../UiIcon';
import type { ActiveModal } from '../blockingModal';

export interface CoopBannersProps {
  coopState: CoopGameState | null;
  coopLobby: LobbyState | null;
  coopClient: CoopClient | null;
  coopConnected: boolean;
  myCoopId: string;
  spectating: boolean;
  modal: ActiveModal;
  countdownSec: number | null;
  planCombatActions: boolean;
  onTogglePlanCombat: () => void;
  confirmingIntent: boolean;
  onConfirmCombatIntent: () => void;
  orderMode: { kind: PartyOrderKind; botId?: string } | null;
  onCancelOrderMode: () => void;
  pingMode: PingKind | null;
  onCancelPingMode: () => void;
  matchResultsClosed: boolean;
  onSetMatchResultsClosed: (closed: boolean) => void;
  autoCoop: boolean;
  gnRoom: { phase?: string; isHost: boolean; hostName?: string } | undefined;
  afterMatchBusy: boolean;
  onSetAfterMatchBusy: (busy: boolean) => void;
  onRematch?: () => void;
  onOpenRoomResults?: () => void;
  onOpenCoopModal: () => void;
  onDispatchCoop: (cmd: PlayerCommand) => void;
  onStartSpiritSpark?: () => void;
  onToast: (msg: { text: string; tone: 'warn' | 'danger' }) => void;
}

/**
 * Co-op & competitive banners: tactical combat bar, party offers, match bar,
 * eliminated banner, match results modal/reopen button, order/ping aim banners,
 * and offline reconnection notice.
 */
export const CoopBanners: React.FC<CoopBannersProps> = ({
  coopState,
  coopLobby,
  coopClient,
  coopConnected,
  myCoopId,
  spectating,
  modal,
  countdownSec,
  planCombatActions,
  onTogglePlanCombat,
  confirmingIntent,
  onConfirmCombatIntent,
  orderMode,
  onCancelOrderMode,
  pingMode,
  onCancelPingMode,
  matchResultsClosed,
  onSetMatchResultsClosed,
  autoCoop,
  gnRoom,
  afterMatchBusy,
  onSetAfterMatchBusy,
  onRematch,
  onOpenRoomResults,
  onOpenCoopModal,
  onDispatchCoop,
  onStartSpiritSpark,
  onToast,
}) => {
  return (
    <>
      {/* TACTICAL CO-OP COMBAT BANNER */}
      {coopState && coopState.turnMode === 'combat' && (!coopState.match || coopState.match.winnerTeam === null) && (() => {
        const myId = myCoopId;
        const me = coopState.heroes[myId];
        const alivePlayers = coopState.heroOrder
          .map((id) => coopState.heroes[id])
          .filter((p) => Boolean(p && !p.dead && !p.downed));
        const eligibleIds =
          coopState.eligibleHeroIds && coopState.eligibleHeroIds.length > 0
            ? coopState.eligibleHeroIds
            : alivePlayers.map((p) => p.id);
        const eligibleSet = new Set(eligibleIds);
        const eligiblePlayers = alivePlayers.filter((p) => eligibleSet.has(p.id));
        const myEligible = eligibleSet.has(myId);
        const myReady = Boolean(coopState.intents[myId]?.confirmed);
        const myIntent = coopState.intents[myId];
        const readyCount = eligiblePlayers.filter((p) => coopState.intents[p.id]?.confirmed).length;
        const waitingOn = eligiblePlayers
          .filter((p) => !coopState.intents[p.id]?.confirmed && p.id !== myId)
          .map((p) => p.playerName);
        return (
          <div className="spd-target-banner spd-coop-combat-banner" data-testid="coop-combat-banner">
            <span className={`spd-combat-pill${!myReady && getCombatTimerState(coopState).urgent ? ' urgent' : ''}`}>
              <UiIcon name="sword" size={14} /> Combat · R{coopState.turnId + 1}
              {countdownSec !== null ? ` · ${countdownSec}s` : ''}
            </span>
            <span className="spd-combat-readiness" title={`${readyCount} of ${eligiblePlayers.length} eligible party members ready`}>
              {eligiblePlayers.map((p) => {
                const isConfirmed = Boolean(coopState.intents[p.id]?.confirmed);
                const roleLabel = p.isBot ? 'Bot' : !p.connected ? 'Offline' : 'Player';
                return (
                  <span
                    key={p.id}
                    className={`spd-ready-dot ${isConfirmed ? 'ready' : ''}`}
                    title={`${p.playerName} (${roleLabel}): ${isConfirmed ? coopState.intents[p.id]?.label ?? 'Ready' : 'Selecting'}`}
                  />
                );
              })}
              <span className="spd-ready-count">
                {readyCount}/{eligiblePlayers.length}
              </span>
            </span>
            <span
              className="spd-hint-line"
              style={{
                color: myReady ? 'var(--venom-hi)' : !myEligible ? 'var(--frost-hi)' : 'var(--gold-hi)',
                display: 'inline-flex',
                alignItems: 'center',
                gap: 4,
              }}
            >
              {me?.downed ? (
                <>
                  <span>Downed — awaiting revival</span>
                  {!coopState.match && onStartSpiritSpark && (() => {
                    const left = Math.max(0, 3 - (coopState.turnId - (me.spiritSparkTurn ?? -99)));
                    return (
                      <button
                        className="spd-btn spd-btn-sm spd-btn-accent"
                        data-testid="spirit-spark-btn"
                        disabled={left > 0}
                        title="Shield an adjacent ally (+2) or light a 2-tile area (3-turn cooldown)"
                        onClick={onStartSpiritSpark}
                      >
                        ✨ {left > 0 ? `Spirit Spark (${left}t)` : 'Spirit Spark'}
                      </button>
                    );
                  })()}
                </>
              ) : me?.dead ? (
                'Fallen — spectating party'
              ) : !me ? (
                'Spectating'
              ) : !myEligible ? (
                'Recovering — next round'
              ) : myReady ? (
                waitingOn.length > 0 ? (
                  <>
                    <UiIcon name="check" size={13} /> Locked In · Waiting for {waitingOn.join(', ')}
                  </>
                ) : (
                  <>
                    <UiIcon name="check" size={13} /> Resolving round…
                  </>
                )
              ) : planCombatActions && myIntent ? (
                `Planning: ${myIntent.label}`
              ) : planCombatActions ? (
                'Choose an action to plan'
              ) : (
                'Your Turn — Select action or Wait'
              )}
            </span>
            {me && !me.dead && !me.downed && !me.eliminated && myEligible && !myReady && (
              <span className="spd-combat-plan-controls">
                <button className="spd-btn" aria-pressed={planCombatActions} onClick={onTogglePlanCombat}>
                  {planCombatActions ? 'Planning' : 'Plan'}
                </button>
                {planCombatActions && myIntent && (
                  <button
                    className="spd-btn spd-btn-accent"
                    disabled={confirmingIntent || !coopConnected}
                    onClick={onConfirmCombatIntent}
                  >
                    Confirm
                  </button>
                )}
              </span>
            )}
          </div>
        );
      })()}

      {coopState && !spectating && coopClient && (
        <PartyOffers state={coopState} myId={coopClient.playerId} send={onDispatchCoop} />
      )}
      {coopState?.match && coopClient && (
        <>
          <MatchBar
            state={coopState}
            myId={coopClient.playerId}
            onTorch={(lit) => onDispatchCoop({ type: 'torch', lit })}
          />
          <EliminatedBanner state={coopState} myId={coopClient.playerId} />
        </>
      )}
      {coopState?.match && coopState.match.winnerTeam !== null && !matchResultsClosed && coopClient && modal === 'none' && (
        <MatchResults
          state={coopState}
          myId={coopClient.playerId}
          onClose={() => onSetMatchResultsClosed(true)}
          onRoomResults={
            gnRoom?.phase === 'over' && onOpenRoomResults
              ? () => {
                  onSetMatchResultsClosed(true);
                  onOpenRoomResults();
                }
              : undefined
          }
          next={(() => {
            if (autoCoop) {
              const ready = gnRoom?.phase === 'over';
              return {
                isHost: Boolean(gnRoom?.isHost),
                hostName: gnRoom?.hostName,
                ready,
                busy: afterMatchBusy,
                onRematch: onRematch
                  ? () => {
                      onSetAfterMatchBusy(true);
                      onRematch();
                      window.setTimeout(() => onSetAfterMatchBusy(false), 4000);
                    }
                  : undefined,
                lobbyLabel: '',
              };
            }
            const isHost = Boolean(coopLobby?.players.some((p) => p.isHost && p.playerId === coopClient.playerId));
            const go = (choice: 'rematch' | 'lobby') => {
              onSetAfterMatchBusy(true);
              void coopClient.afterMatch(choice).then((res) => {
                onSetAfterMatchBusy(false);
                if (!res.ok) onToast({ text: res.error ?? 'Could not start the next match.', tone: 'warn' });
                else if (choice === 'lobby') onOpenCoopModal();
              });
            };
            return {
              isHost,
              hostName: coopLobby?.players.find((p) => p.isHost)?.name,
              ready: coopLobby?.phase === 'over',
              busy: afterMatchBusy,
              onRematch: () => go('rematch'),
              onLobby: () => go('lobby'),
              lobbyLabel: 'Change teams / mode',
            };
          })()}
        />
      )}
      {coopState?.match && coopState.match.winnerTeam !== null && matchResultsClosed && modal === 'none' && (
        <button
          className="spd-btn spd-btn-accent spd-match-reopen"
          data-testid="match-reopen"
          onClick={() => onSetMatchResultsClosed(false)}
        >
          Results &amp; next match
        </button>
      )}

      {orderMode && (
        <div className="spd-target-banner spd-ping-banner" data-testid="order-banner">
          <span>
            {ORDER_META[orderMode.kind].icon} {ORDER_META[orderMode.kind].target === 'enemy' ? 'Tap a foe' : 'Tap a spot'} for:{' '}
            {ORDER_META[orderMode.kind].label}
          </span>
          <button className="spd-btn" onClick={onCancelOrderMode}>
            Cancel
          </button>
        </div>
      )}
      {pingMode && (
        <div className="spd-target-banner spd-ping-banner">
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
            <UiIcon name="ping" size={14} /> Tap any tile to place a {pingMode.toUpperCase()} ping
          </span>
          <button className="spd-btn" onClick={onCancelPingMode}>
            Cancel
          </button>
        </div>
      )}

      {coopState && !coopConnected && coopState.status === 'playing' && (
        <div className="spd-target-banner spd-offline-banner" role="status" data-testid="coop-offline">
          <UiIcon name="wait" size={14} /> Connection lost. Reconnecting… This is the party as last seen
          {coopState.turnMode === 'combat' ? `, in round ${coopState.turnId + 1}` : ''}.
        </div>
      )}
    </>
  );
};
