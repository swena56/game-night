import React from 'react';
import type { GameEngine } from '../../core/engine';
import { ELITE_AFFIX_META } from '../../core/content';
import type { TurnPreview } from '../turnPreview';
import { UiIcon } from '../UiIcon';
import { barFill } from './Gauge';

export interface InspectCardProps {
  hoverInfo: NonNullable<ReturnType<GameEngine['inspectTile']>>;
  turnPreview: TurnPreview | null;
  rootSize: { w: number; h: number };
  enemyDetailsOpen: boolean;
  onToggleEnemyDetails: () => void;
  onDismiss: () => void;
  coopCombat: boolean;
  hasActiveBoss: boolean;
}

/** Hover / inspect tooltip and compact enemy target bar. */
export const InspectCard: React.FC<InspectCardProps> = ({
  hoverInfo,
  turnPreview,
  rootSize,
  enemyDetailsOpen,
  onToggleEnemyDetails,
  onDismiss,
  coopCombat,
  hasActiveBoss,
}) => {
  const isCompact = rootSize.w > 0 && (rootSize.w < 760 || rootSize.h < 560);
  const showFullEnemy = !isCompact || enemyDetailsOpen;
  const hpPct = Math.max(
    0,
    Math.min(100, ((hoverInfo.enemyHp ?? 0) / Math.max(1, hoverInfo.enemyMaxHp ?? 1)) * 100)
  );
  const desktopStyle = isCompact
    ? undefined
    : { top: coopCombat ? 56 : hasActiveBoss ? 64 : 12 };

  if (hoverInfo.enemyHp !== undefined) {
    return (
      <div
        className={`spd-card spd-enemy-card${isCompact ? ' spd-enemy-compact' : ''}${showFullEnemy ? ' spd-enemy-expanded' : ''}`}
        style={desktopStyle}
      >
        <div
          className="spd-enemy-card-head"
          onClick={isCompact ? onToggleEnemyDetails : undefined}
          style={isCompact ? { cursor: 'pointer' } : undefined}
        >
          <strong
            className="spd-enemy-name"
            style={{
              color:
                hoverInfo.allyTurns !== undefined
                  ? '#7dd3fc'
                  : hoverInfo.isBoss
                    ? 'var(--gold-hi)'
                    : hoverInfo.isElite
                      ? '#e879f9'
                      : 'var(--gold-hi)',
            }}
          >
            {hoverInfo.isElite && !hoverInfo.isBoss ? '★ ' : ''}
            {hoverInfo.title}
          </strong>
          {isCompact ? (
            <>
              <div className="spd-enemy-hp-inline">
                <div className="spd-enemy-hp-track">
                  <div
                    className={`spd-enemy-hp-fill${hoverInfo.allyTurns !== undefined ? ' spd-enemy-hp-ally' : ''}`}
                    style={barFill(hpPct, 100)}
                  />
                </div>
                <span className="spd-enemy-hp-text">
                  {hoverInfo.enemyHp}/{hoverInfo.enemyMaxHp}
                </span>
              </div>
              {hoverInfo.allyTurns !== undefined ? (
                <span className="spd-ai-pill spd-ai-ally" title={hoverInfo.enemyIntent} aria-label={hoverInfo.enemyIntent}>
                  Ally
                </span>
              ) : hoverInfo.enemyTactical ? (
                <span className="spd-ai-pill spd-ai-charging" title={hoverInfo.enemyIntent} aria-label={hoverInfo.enemyIntent}>
                  {hoverInfo.enemyTactical === 'windup' ? 'Wind-up' : 'Recovering'}
                </span>
              ) : hoverInfo.enemyPumpedUp && hoverInfo.enemyPumpedUp > 0 ? (
                <span className="spd-ai-pill spd-ai-charging">
                  <UiIcon name="warning" size={12} />
                </span>
              ) : hoverInfo.willSurprise ? (
                <span className="spd-ai-pill spd-ai-surprise" title="Surprise Attack Guaranteed">
                  <UiIcon name="bolt" size={12} />
                </span>
              ) : hoverInfo.threat ? (
                <span
                  className={`spd-stat-chip spd-threat spd-threat-${hoverInfo.threat.level}`}
                  data-threat={hoverInfo.threat.level}
                >
                  <UiIcon
                    name={
                      hoverInfo.threat.level === 'deadly'
                        ? 'skull'
                        : hoverInfo.threat.level === 'even'
                          ? 'sword'
                          : 'check'
                    }
                    size={12}
                  />
                </span>
              ) : null}
              <button
                type="button"
                className="spd-enemy-mini-btn"
                aria-label={enemyDetailsOpen ? 'Hide enemy details' : 'Show enemy details'}
                onClick={(e) => {
                  e.stopPropagation();
                  onToggleEnemyDetails();
                }}
              >
                <UiIcon name={enemyDetailsOpen ? 'chevronUp' : 'eye'} size={12} />
              </button>
              <button
                type="button"
                className="spd-enemy-mini-btn"
                aria-label="Dismiss enemy info"
                onClick={(e) => {
                  e.stopPropagation();
                  onDismiss();
                }}
              >
                <UiIcon name="close" size={11} />
              </button>
            </>
          ) : (
            <span
              className={`spd-ai-pill spd-ai-${(hoverInfo.allyTurns !== undefined ? 'ally' : hoverInfo.enemyState || 'wandering').toLowerCase().replace(/[^a-z]/g, '')}`}
            >
              {hoverInfo.allyTurns !== undefined ? (
                `Ally · ${hoverInfo.allyTurns} turns left`
              ) : hoverInfo.enemyTactical === 'windup' ? (
                'Wind-up'
              ) : hoverInfo.enemyTactical === 'recover' ? (
                'Recovering'
              ) : hoverInfo.enemyPumpedUp && hoverInfo.enemyPumpedUp > 0 ? (
                <>
                  <UiIcon name="warning" size={12} /> CHARGING
                </>
              ) : hoverInfo.enemyState === 'sleeping' ? (
                'Sleeping'
              ) : hoverInfo.enemyState === 'hunting' ? (
                <>
                  <UiIcon name="target" size={12} /> Hunting
                </>
              ) : hoverInfo.enemyState === 'fleeing' ? (
                'Fleeing'
              ) : (
                'Wandering'
              )}
            </span>
          )}
        </div>

        {!isCompact && (
          <div className="spd-enemy-hp-row">
            <div className="spd-enemy-hp-track">
              <div
                className={`spd-enemy-hp-fill${hoverInfo.allyTurns !== undefined ? ' spd-enemy-hp-ally' : ''}`}
                style={barFill(hpPct, 100)}
              />
            </div>
            <span className="spd-enemy-hp-text">
              {hoverInfo.enemyHp}/{hoverInfo.enemyMaxHp}
            </span>
          </div>
        )}

        {showFullEnemy && (
          <div className="spd-enemy-details">
            <div className="spd-enemy-stats-row">
              <span className="spd-stat-chip">
                <UiIcon name="sword" size={13} /> {hoverInfo.enemyDmgMin}–{hoverInfo.enemyDmgMax}
              </span>
              <span className="spd-stat-chip">
                <UiIcon name="shield" size={13} /> {hoverInfo.enemyArmor ?? 0}
              </span>
              <span className="spd-stat-chip">
                <UiIcon name="spark" size={13} /> +{hoverInfo.enemyXp ?? 0} XP
              </span>
              {hoverInfo.enemyShield && hoverInfo.enemyShield > 0 && (
                <span className="spd-stat-chip" style={{ borderColor: '#60a5fa', color: 'var(--frost-hi)' }}>
                  <UiIcon name="shield" size={13} /> {hoverInfo.enemyShield}/{hoverInfo.enemyMaxShield}
                </span>
              )}
              {hoverInfo.hitChance !== undefined && (
                <span
                  className="spd-stat-chip"
                  style={{
                    borderColor:
                      hoverInfo.hitChance >= 80
                        ? 'var(--venom-hi)'
                        : hoverInfo.hitChance >= 55
                          ? 'var(--gold-hi)'
                          : 'var(--blood-hi)',
                    color:
                      hoverInfo.hitChance >= 80
                        ? 'var(--venom-hi)'
                        : hoverInfo.hitChance >= 55
                          ? 'var(--gold-hi)'
                          : 'var(--blood-hi)',
                  }}
                >
                  <UiIcon name="target" size={13} /> {hoverInfo.hitChance}%
                </span>
              )}
              {hoverInfo.threat && (
                <span
                  className={`spd-stat-chip spd-threat spd-threat-${hoverInfo.threat.level}`}
                  title={`About ${hoverInfo.threat.turnsToKill} hits to kill it; it needs about ${hoverInfo.threat.turnsToDie} to kill you`}
                  data-threat={hoverInfo.threat.level}
                >
                  <UiIcon
                    name={
                      hoverInfo.threat.level === 'deadly'
                        ? 'skull'
                        : hoverInfo.threat.level === 'even'
                          ? 'sword'
                          : 'check'
                    }
                    size={12}
                  />
                  {hoverInfo.threat.level === 'deadly'
                    ? ' Deadly'
                    : hoverInfo.threat.level === 'even'
                      ? ' Even'
                      : ' Easy'}
                  <span className="spd-threat-sub">
                    {' '}
                    {hoverInfo.threat.turnsToKill}↔{hoverInfo.threat.turnsToDie}
                  </span>
                </span>
              )}
              {hoverInfo.eliteAffix &&
                (() => {
                  const meta = ELITE_AFFIX_META[hoverInfo.eliteAffix as keyof typeof ELITE_AFFIX_META];
                  return (
                    <span
                      className="spd-stat-chip"
                      title={meta?.desc}
                      style={{ borderColor: meta?.color ?? '#e879f9', color: '#f5d0fe' }}
                    >
                      {meta ? `${meta.icon} ${meta.label}` : `★ ${hoverInfo.eliteAffix}`}
                    </span>
                  );
                })()}
            </div>
            {hoverInfo.enemyStatuses && hoverInfo.enemyStatuses.length > 0 && (
              <div className="spd-enemy-status-row">
                {hoverInfo.enemyStatuses.map((st, idx) => (
                  <span key={`${st.kind}-${idx}`} className="spd-enemy-status-pill">
                    {st.kind} ({st.turns})
                  </span>
                ))}
              </div>
            )}
            {hoverInfo.enemyIntent && (
              <div className={`spd-enemy-intent ${hoverInfo.enemyPumpedUp && hoverInfo.enemyPumpedUp > 0 ? 'critical' : ''}`}>
                {hoverInfo.enemyIntent}
              </div>
            )}
            {hoverInfo.enemySenses && <div className="spd-hint-line spd-enemy-senses">Senses: {hoverInfo.enemySenses}.</div>}
            {hoverInfo.enemyKick && (
              <div className="spd-hint-line spd-enemy-kick">
                <UiIcon name="kick" size={13} /> {hoverInfo.enemyKick}
              </div>
            )}
            {hoverInfo.enemyMove && <div className="spd-hint-line spd-enemy-move">{hoverInfo.enemyMove}</div>}
            {hoverInfo.enemyMomentActive && hoverInfo.enemyMoment && (
              <div className="spd-hint-line" style={{ color: 'var(--gold-hi)' }}>
                <UiIcon name="bolt" size={13} /> {hoverInfo.enemyMoment}
              </div>
            )}
            {hoverInfo.enemyTrigger && <div className="spd-hint-line spd-enemy-trigger">{hoverInfo.enemyTrigger}</div>}
            {hoverInfo.willSurprise && (
              <div className="spd-enemy-surprise">
                <UiIcon name="bolt" size={13} /> Unaware of you: this hit is certain
              </div>
            )}
            {turnPreview?.tacticalNote && (
              <div className="spd-hint-line" data-testid="turn-tactical-note" style={{ color: 'var(--gold-hi)' }}>
                {turnPreview.tacticalNote}
              </div>
            )}
            <div className="spd-hint-line" style={{ marginTop: 3 }}>
              {hoverInfo.detail}
            </div>
          </div>
        )}
      </div>
    );
  }

  return (
    <div
      className={`spd-card spd-tile-tip${isCompact ? ' spd-tile-tip-compact' : ''}`}
      style={desktopStyle}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, fontSize: 'var(--spd-fs-md)' }}>
        <strong style={{ color: 'var(--gold-hi)' }}>{hoverInfo.title}</strong>
        {hoverInfo.groundCompare && hoverInfo.groundCompare.verdictLabel && (
          <span className={`spd-stat-chip tw-tone-${hoverInfo.groundCompare.verdictTone}`}>
            {hoverInfo.groundCompare.verdictGlyph} {hoverInfo.groundCompare.verdictLabel}
          </span>
        )}
      </div>
      {hoverInfo.groundCompare && hoverInfo.groundCompare.badges.length > 0 && (
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4, marginTop: 4 }} data-testid="ground-quick-compare">
          {hoverInfo.groundCompare.badges.map((b, idx) => (
            <span key={idx} className={`spd-stat-chip tw-tone-${b.tone}`}>
              {b.diffText}
            </span>
          ))}
        </div>
      )}
      <div className="spd-hint-line" style={{ marginTop: 2 }}>
        {hoverInfo.detail}
      </div>
      {turnPreview && turnPreview.mode !== 'blocked' && (
        <div className="spd-hint-line spd-turn-preview" data-testid="turn-preview-tip" style={{ marginTop: 3 }}>
          {turnPreview.steps} {turnPreview.steps === 1 ? 'turn' : 'turns'} · {turnPreview.oilCost} oil
          {turnPreview.hazardTicks.length > 0 ? ` · ${turnPreview.hazardTicks.map((h) => h.label).join(', ')}` : ''}
          {turnPreview.newLosEnemies.length > 0
            ? ` · In sight of: ${turnPreview.newLosEnemies.map((e) => e.name).join(', ')}`
            : ''}
          {turnPreview.tacticalNote && (
            <span data-testid="turn-tactical-note" style={{ display: 'block', color: 'var(--gold-hi)' }}>
              {turnPreview.tacticalNote}
            </span>
          )}
        </div>
      )}
    </div>
  );
};
