import React from 'react';
import type { BotMode, CoopGameState, CoopHero } from '../../core/coopTypes';
import { HERO_CLASS_DEFS } from '../../core/content';
import { effectiveStance, TORCH_LOW, TORCH_MAX, torchFuel } from '../../core/light';
import { STATUS_META } from '../../core/status';
import { iconize } from '../IconText';
import { allyBearing, botIdentity, botOrderTag, objectiveLine } from '../PartyCommand';
import { UiIcon } from '../UiIcon';
import { barFill } from './Gauge';

export function botModeLabel(mode?: BotMode): string {
  switch (mode) {
    case 'combat': return 'Fighting';
    case 'retreat': return 'Retreating';
    case 'rescue': return 'Rescuing';
    case 'heal': return 'Healing';
    case 'loot': return 'Looting';
    case 'explore': return 'Exploring';
    case 'regroup': return 'Regrouping';
    case 'stairs': return 'To Stairs';
    case 'yield': return 'Yielding';
    case 'support': return 'Supporting';
    case 'order': return 'On orders';
    case 'wait': return 'Guarding';
    default: return 'Active';
  }
}

export interface CoopPartyPanelProps {
  coopState: CoopGameState;
  exitPos?: { x: number; y: number } | null;
  mySeatId: string;
  myCoopId: string;
  myCoopHero?: CoopHero;
  spectating: boolean;
  partyInspectId: string | null;
  onToggleInspect: (id: string) => void;
  onShowMap: () => void;
  onOpenTrade: () => void;
  onLeadHero: (id: string | null) => void;
  isMate: (cs: CoopGameState, myId: string, id: string) => boolean;
}

/** Co-op party teammates status cards, loot mode header, and stairs gathering indicator. */
export const CoopPartyPanel: React.FC<CoopPartyPanelProps> = ({
  coopState,
  exitPos,
  mySeatId,
  myCoopId,
  myCoopHero,
  spectating,
  partyInspectId,
  onToggleInspect,
  onShowMap,
  onOpenTrade,
  onLeadHero,
  isMate,
}) => {
  const living = coopState.heroOrder
    .map((id) => coopState.heroes[id])
    .filter((a) => a && !a.dead);
  const atStairsCount = exitPos
    ? living.filter((a) => Math.max(Math.abs(a.x - exitPos.x), Math.abs(a.y - exitPos.y)) <= 2).length
    : 0;
  const lootLabel =
    coopState.settings.lootMode === 'round_robin'
      ? 'Round-Robin'
      : coopState.settings.lootMode === 'shared_pool'
        ? 'Free-for-All · shared resources'
        : 'Free-for-All';
  const lootEligible = coopState.heroOrder
    .map((id) => coopState.heroes[id])
    .filter((member) => member && !member.dead && !member.downed);
  const nextLoot =
    coopState.settings.lootMode === 'round_robin' && lootEligible.length
      ? lootEligible[coopState.lootRoundRobinIdx % lootEligible.length]
      : null;

  return (
    <div className="spd-card spd-party-list">
      {myCoopId !== mySeatId && (
        <div className="spd-pilot" data-testid="pilot-banner" role="status">
          <span>
            Leading <b>{myCoopHero?.playerName}</b>
          </span>
          <button className="spd-btn spd-btn-accent" data-testid="pilot-stop" onClick={() => onLeadHero(null)}>
            {coopState.heroes[mySeatId]?.dead ? 'Stop leading' : 'Back to your hero'}
          </button>
          <span className="spd-pilot-sub">
            {coopState.turnMode === 'combat' && coopState.eligibleHeroIds?.includes(mySeatId) && !coopState.intents[mySeatId]
              ? 'Your own hero has not acted yet this round.'
              : 'They get their hero back when they return.'}
          </span>
        </div>
      )}
      <div className="spd-party-meta">
        <span>
          Loot: <b style={{ color: '#e8d5a8' }}>{lootLabel}</b>
        </span>
        {nextLoot && <span title="The next eligible member with room receives the item.">Next: {nextLoot.playerName} (if space)</span>}
        {objectiveLine(coopState) && (
          <span style={{ color: '#67e8f9', fontWeight: 700 }} data-testid="party-objective">
            {iconize(objectiveLine(coopState) ?? '', 13)}
          </span>
        )}
        {atStairsCount > 0 && atStairsCount < living.length && (
          <span style={{ color: '#2dd4bf', fontWeight: 700, display: 'inline-flex', alignItems: 'center', gap: 3 }}>
            <UiIcon name="stairsDown" size={12} /> Gathering at Stairs ({atStairsCount}/{living.length})
          </span>
        )}
        {living.some((a) => a.readyForStairs) && (
          <span style={{ color: 'var(--frost-hi)', fontWeight: 700 }}>Descent pending</span>
        )}
      </div>
      {coopState.heroOrder
        .filter((id) => id !== myCoopId && isMate(coopState, myCoopId, id))
        .map((id) => {
          const ally = coopState.heroes[id];
          const intent = coopState.intents[id];
          if (!ally) return null;
          const allyHpPct = Math.max(0, Math.min(100, (ally.hp / Math.max(1, ally.maxHp)) * 100));
          const allyFuel = torchFuel(ally);
          const harmfulStatuses = ally.statuses.filter((status) => status.duration > 0 && !STATUS_META[status.kind]?.positive);
          return (
            <div key={id} className="spd-party-card" data-ally-id={id}>
              <span className="spd-party-dot" style={{ background: ally.color }} />
              <div className="spd-party-info">
                <div className="spd-party-name-row">
                  <button
                    className="spd-party-inspect"
                    aria-expanded={partyInspectId === id}
                    aria-label={`Inspect ${ally.playerName}`}
                    onClick={() => onToggleInspect(id)}
                  >
                    {ally.playerName}
                  </button>
                  <span className="spd-party-hp">
                    {ally.hp}/{ally.maxHp}
                  </span>
                  {!ally.dead && coopState.heroes[myCoopId] && (
                    <span className="spd-party-bearing" title="Distance and direction">
                      {allyBearing(coopState.heroes[myCoopId], ally)}
                    </span>
                  )}
                  {ally.downed ? (
                    <span className="spd-party-tag danger">Downed {ally.bleedoutTurns}t</span>
                  ) : ally.dead ? (
                    <span className="spd-party-tag">Slain</span>
                  ) : ally.isBot ? (
                    <span className="spd-party-tag" title={`${botIdentity(ally).title}\n${ally.botState?.lastDecisionReason ?? ''}`}>
                      {iconize(botIdentity(ally).icon, 12)}{' '}
                      {iconize(botOrderTag(coopState, ally) ?? botModeLabel(ally.botState?.mode), 12)}
                    </span>
                  ) : !ally.connected ? (
                    <span className="spd-party-tag">
                      {ally.pilotedBy ? `Led by ${coopState.heroes[ally.pilotedBy]?.playerName ?? 'a friend'}` : 'Offline (AI)'}
                    </span>
                  ) : ally.readyForStairs ? (
                    <span className="spd-party-tag" style={{ color: 'var(--frost-hi)' }}>
                      At Stairs
                    </span>
                  ) : coopState.turnMode === 'combat' && !intent ? (
                    <span className="spd-party-tag">
                      {coopState.eligibleHeroIds?.includes(id) ? 'Choosing' : 'Recovering'}
                    </span>
                  ) : null}
                </div>
                <div className="spd-party-hp-track">
                  <div className="spd-party-hp-fill" style={barFill(allyHpPct, 100)} />
                </div>
                {!ally.dead && (
                  <div className="spd-party-conditions">
                    <span
                      className={allyFuel <= TORCH_LOW ? 'spd-party-torch-low' : ''}
                      title={`Torch ${effectiveStance(ally)} · ${Math.round((allyFuel / TORCH_MAX) * 100)}% fuel`}
                    >
                      Torch {effectiveStance(ally) === 'doused' ? 'out' : `${Math.round((allyFuel / TORCH_MAX) * 100)}%`}
                    </span>
                    {harmfulStatuses.slice(0, 2).map((status) => (
                      <span
                        key={status.kind}
                        className="spd-party-condition"
                        title={`${STATUS_META[status.kind]?.label ?? status.kind}: ${status.duration} turns`}
                      >
                        {STATUS_META[status.kind]?.code ?? status.kind}
                      </span>
                    ))}
                    {harmfulStatuses.length > 2 && (
                      <span title={harmfulStatuses.map((status) => STATUS_META[status.kind]?.label ?? status.kind).join(', ')}>
                        +{harmfulStatuses.length - 2}
                      </span>
                    )}
                  </div>
                )}
                {partyInspectId === id && (
                  <div className="spd-party-details">
                    <span>
                      Level {ally.level} {HERO_CLASS_DEFS[ally.heroClass].name} · Floor {coopState.currentDepth} · {ally.x},{' '}
                      {ally.y}
                    </span>
                    {ally.statuses
                      .filter((status) => status.duration > 0)
                      .map((status) => (
                        <span key={status.kind}>
                          {STATUS_META[status.kind]?.label ?? status.kind} ({status.duration})
                        </span>
                      ))}
                    <div className="spd-action-row">
                      <button className="spd-btn" onClick={onShowMap}>
                        Show map
                      </button>
                      {!spectating && !ally.dead && (
                        <button
                          className="spd-btn"
                          disabled={!myCoopHero || Math.max(Math.abs(ally.x - myCoopHero.x), Math.abs(ally.y - myCoopHero.y)) > 2}
                          title="Move within two tiles to share an item"
                          onClick={onOpenTrade}
                        >
                          Trade
                        </button>
                      )}
                      {!coopState.match &&
                        coopState.heroes[mySeatId] &&
                        !ally.isBot &&
                        !ally.connected &&
                        !ally.dead &&
                        (!ally.pilotedBy || ally.pilotedBy === mySeatId) &&
                        myCoopId === mySeatId && (
                          <button
                            className="spd-btn"
                            data-testid={`pilot-${id}`}
                            title="Play this hero until they come back"
                            onClick={() => onLeadHero(id)}
                          >
                            Lead {ally.playerName}
                          </button>
                        )}
                    </div>
                  </div>
                )}
              </div>
              {intent && (
                <span className={`spd-party-intent ${intent.confirmed ? 'ready' : ''}`}>
                  <UiIcon name={intent.confirmed ? 'check' : 'wait'} size={11} /> {intent.label}
                </span>
              )}
            </div>
          );
        })}
    </div>
  );
};
