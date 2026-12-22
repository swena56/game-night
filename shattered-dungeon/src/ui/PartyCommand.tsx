/**
 * Phase 5 cooperative UI: the compact party-order bar (inside the Party comms popover), bot personality picker,
 * teammate bearings, cooperative alert toasts and the expedition summary on the co-op results screen.
 */
import React, { useEffect, useRef, useState } from 'react';
import { iconize } from './IconText';
import type { BotPersonality, CoopGameState, CoopHero, PartyAlert, PartyOrderKind, PingKind } from '../core/coopTypes';
import { PING_INTENTS, VALID_PING_KINDS } from '../core/coopTypes';
import {
  computeAwards,
  emptyContribution,
  fellowshipScore,
  ORDER_KINDS,
  ORDER_META,
  PERSONALITIES,
  PERSONALITY_META,
  ROLE_META,
  roleOf,
} from '../core/coopParty';

/** "12 ↗": how far and which way a teammate is, for party cards. */
export function allyBearing(me: { x: number; y: number }, ally: { x: number; y: number }): string {
  const dx = ally.x - me.x;
  const dy = ally.y - me.y;
  const d = Math.max(Math.abs(dx), Math.abs(dy));
  if (d === 0) return '·';
  const sx = Math.abs(dx) * 2 < Math.abs(dy) ? 0 : Math.sign(dx);
  const sy = Math.abs(dy) * 2 < Math.abs(dx) ? 0 : Math.sign(dy);
  const arrows: Record<string, string> = {
    '0,-1': '↑', '1,-1': '↗', '1,0': '→', '1,1': '↘', '0,1': '↓', '-1,1': '↙', '-1,0': '←', '-1,-1': '↖',
  };
  return `${d}${arrows[`${sx},${sy}`] ?? ''}`;
}

/** What a bot is doing because of an order, for its party card ("🛡️ Defend"). */
export function botOrderTag(state: CoopGameState, bot: CoopHero): string | null {
  const id = bot.botState?.orderId;
  if (!id) return null;
  const o = state.orders?.find((x) => x.id === id);
  if (!o) return null;
  return `${ORDER_META[o.kind].icon} ${ORDER_META[o.kind].label}`;
}

export function botIdentity(bot: CoopHero): { role: string; personality: string; icon: string; title: string } {
  const role = ROLE_META[roleOf(bot)];
  const p = bot.personality && PERSONALITY_META[bot.personality] ? PERSONALITY_META[bot.personality] : PERSONALITY_META.balanced;
  return { role: role.label, personality: p.label, icon: p.icon, title: `${role.label}: ${role.blurb}\n${p.label}: ${p.blurb}` };
}

interface OrdersPanelProps {
  state: CoopGameState;
  myId: string;
  /** Pick a tile/foe on the map for orders that need one. */
  onPickTarget: (kind: PartyOrderKind, botId?: string) => void;
  onOrder: (kind: PartyOrderKind, botId?: string) => void;
  onCancel: () => void;
  onPersonality: (botId: string, p: BotPersonality) => void;
}

/** The order grid: who it's for (all bots or one), then one tap per order. */
export const PartyOrdersPanel: React.FC<OrdersPanelProps> = ({ state, myId, onPickTarget, onOrder, onCancel, onPersonality }) => {
  const bots = state.heroOrder.map((id) => state.heroes[id]).filter((h) => h && h.isBot && !h.dead);
  const [to, setTo] = useState<string>('');
  const target = bots.find((b) => b.id === to);
  const mine = (state.orders ?? []).filter((o) => o.issuerId === myId);
  if (bots.length === 0) return null;
  return (
    <div className="spd-orders" role="group" aria-label="Orders to the party's bots">
      <div className="spd-orders-to" role="radiogroup" aria-label="Order goes to">
        <button
          className={`spd-btn spd-order-chip${to === '' ? ' spd-btn-accent' : ''}`}
          role="radio"
          aria-checked={to === ''}
          onClick={() => setTo('')}
        >
          All bots
        </button>
        {bots.map((b) => (
          <button
            key={b.id}
            className={`spd-btn spd-order-chip${to === b.id ? ' spd-btn-accent' : ''}`}
            role="radio"
            aria-checked={to === b.id}
            title={botIdentity(b).title}
            onClick={() => setTo(b.id)}
          >
            <span className="spd-party-dot" style={{ background: b.color }} />
            {b.playerName.replace(/\s*\(Bot\)$/, '').split(' ')[0]}
          </button>
        ))}
      </div>
      <div className="spd-order-grid">
        {ORDER_KINDS.map((k) => {
          const meta = ORDER_META[k];
          return (
            <button
              key={k}
              className="spd-btn spd-order-btn"
              title={meta.hint}
              aria-label={`Order: ${meta.label}${meta.target !== 'none' ? ' (then tap the map)' : ''}`}
              onClick={() => (meta.target === 'none' ? onOrder(k, to || undefined) : onPickTarget(k, to || undefined))}
            >
              <span aria-hidden="true">{meta.icon}</span>
              <span className="spd-order-label">{meta.label}</span>
            </button>
          );
        })}
      </div>
      {target && (
        <div className="spd-orders-persona" role="radiogroup" aria-label={`${target.playerName}'s personality`}>
          <span className="spd-hint-line">{botIdentity(target).role} ·</span>
          {PERSONALITIES.map((p) => (
            <button
              key={p}
              className={`spd-btn spd-persona-btn${(target.personality ?? 'balanced') === p ? ' spd-btn-accent' : ''}`}
              role="radio"
              aria-checked={(target.personality ?? 'balanced') === p}
              title={`${PERSONALITY_META[p].label}: ${PERSONALITY_META[p].blurb}`}
              aria-label={PERSONALITY_META[p].label}
              onClick={() => onPersonality(target.id, p)}
            >
              {PERSONALITY_META[p].icon}
            </button>
          ))}
        </div>
      )}
      {mine.length > 0 && (
        <div className="spd-orders-standing">
          <span>
            {mine.map((o) => `${ORDER_META[o.kind].icon} ${ORDER_META[o.kind].label}`).join(' · ')}
          </span>
          <button className="spd-btn spd-order-chip" onClick={onCancel}>
            Call off
          </button>
        </div>
      )}
    </div>
  );
};

const ALERT_ICON: Record<PartyAlert['kind'], string> = {
  stairs: '🪜',
  danger: '⚠️',
  downed: '🩹',
  help: '🆘',
  objective: '💠',
  request: '🗨️',
  order: '📯',
};

/**
 * Cooperative alerts (stairs found, a teammate down or in trouble, objective progress, bot requests) as a short
 * stack of toasts. New ones only: alerts already in the state when you join are not replayed.
 */
export const PartyAlerts: React.FC<{ alerts: PartyAlert[] | undefined; myId: string; onAlert?: (a: PartyAlert) => void }> = ({
  alerts,
  myId,
  onAlert,
}) => {
  const seenRef = useRef<number | null>(null);
  const [shown, setShown] = useState<(PartyAlert & { until: number })[]>([]);
  useEffect(() => {
    const list = alerts ?? [];
    const maxId = list.reduce((m, a) => Math.max(m, a.id), 0);
    if (seenRef.current === null) {
      seenRef.current = maxId;
      return;
    }
    const fresh = list.filter((a) => a.id > (seenRef.current ?? 0) && !(a.kind === 'order' && a.heroId === myId));
    seenRef.current = Math.max(seenRef.current, maxId);
    if (fresh.length === 0) return;
    for (const a of fresh) onAlert?.(a);
    const now = Date.now();
    setShown((prev) => [...prev.filter((p) => p.until > now), ...fresh.map((a) => ({ ...a, until: now + 4200 }))].slice(-3));
  }, [alerts, myId, onAlert]);
  useEffect(() => {
    if (shown.length === 0) return;
    const id = window.setTimeout(() => {
      const now = Date.now();
      setShown((prev) => prev.filter((p) => p.until > now));
    }, 900);
    return () => window.clearTimeout(id);
  }, [shown]);
  if (shown.length === 0) return null;
  return (
    <div className="spd-party-alerts" aria-live="polite">
      {shown.map((a) => (
        <div key={a.id} className={`spd-party-alert spd-party-alert-${a.kind}`}>
          <span aria-hidden="true">{iconize(ALERT_ICON[a.kind])}</span> {a.text}
        </div>
      ))}
    </div>
  );
};

/** The party's shared objective, as one compact line ("💠 Relic 1/3"). */
export function objectiveLine(state: CoopGameState): string | null {
  const po = state.partyObjective;
  if (!po || po.depth !== state.currentDepth) return null;
  const got = po.shards.filter((s) => s.found).length;
  return po.done ? '💠 Relic restored' : `💠 Relic shards ${got}/${po.shards.length}`;
}

/** Expedition summary for co-op results: one award per adventurer and what each did for the party. */
export const CoopExpeditionSummary: React.FC<{ state: CoopGameState }> = ({ state }) => {
  const awards = computeAwards(state);
  const fellowship = fellowshipScore(state);
  const rows = state.heroOrder.map((id) => state.heroes[id]).filter(Boolean);
  return (
    <div className="spd-coop-summary" data-testid="coop-summary">
      <div className="spd-coop-awards">
        {awards.map((a) => {
          const h = state.heroes[a.heroId];
          return (
            <div key={a.heroId} className="spd-coop-award">
              <span className="spd-coop-award-icon" aria-hidden="true">{a.icon}</span>
              <div>
                <b style={{ color: h?.color }}>{h?.playerName}</b> — {a.title}
                <div className="spd-hint-line">{a.detail}</div>
              </div>
            </div>
          );
        })}
      </div>
      {rows.length > 1 && (
        <div className="spd-hint-line" style={{ textAlign: 'center' }}>
          Fellowship {fellowship}/100 — rescues, shared items, healing and shielding count as much as damage
        </div>
      )}
      <details className="spd-floor-table">
        <summary>Who did what</summary>
        <table>
          <thead>
            <tr>
              <th scope="col">Hero</th>
              <th scope="col" title="Damage dealt">Dmg</th>
              <th scope="col" title="Damage taken off allies (Vanguard guard)">Guard</th>
              <th scope="col" title="Healing and shields given">Heal</th>
              <th scope="col" title="Allies rescued">Rescues</th>
              <th scope="col" title="Foes defeated">Kills</th>
              <th scope="col" title="Rooms seen first">Rooms</th>
              <th scope="col" title="Secrets and traps found">Finds</th>
              <th scope="col" title="Items given to teammates">Shared</th>
              <th scope="col" title="Times downed">Falls</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((h) => {
              const c = state.contributions?.[h.id] ?? emptyContribution();
              return (
                <tr key={h.id}>
                  <td style={{ color: h.color }}>{h.playerName.replace(/\s*\(Bot\)$/, '')}{h.isBot ? ' 🤖' : ''}</td>
                  <td>{c.damageDealt}</td>
                  <td>{c.damagePrevented}</td>
                  <td>{c.healingGiven}</td>
                  <td>{c.alliesRescued}</td>
                  <td>{c.kills}</td>
                  <td>{c.roomsDiscovered}</td>
                  <td>{c.secretsFound + c.trapsFound}</td>
                  <td>{c.itemsShared}</td>
                  <td>{c.timesDowned}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </details>
    </div>
  );
};

/** #83: Quick radial ping wheel with tactical intent icons ("Stack here", "Pull back", "Need oil", "Chest/Trap", etc.). */
export const TacticalPingWheel: React.FC<{
  activeKind: PingKind | null;
  onSelect: (kind: PingKind) => void;
}> = ({ activeKind, onSelect }) => (
  <div className="spd-ping-wheel" role="group" aria-label="Tactical map pings" data-testid="tactical-ping-wheel">
    {VALID_PING_KINDS.map((kind) => {
      const meta = PING_INTENTS[kind];
      return (
        <button
          key={kind}
          type="button"
          className={`spd-btn spd-ping-wheel-btn${activeKind === kind ? ' spd-btn-accent' : ''}`}
          title={meta.label}
          aria-pressed={activeKind === kind}
          onClick={() => onSelect(kind)}
        >
          <span aria-hidden="true">{meta.icon}</span>
          <span>{meta.shortLabel}</span>
        </button>
      );
    })}
  </div>
);

/** #88: Combat turn-timer state with gentle pulse in the final 5 seconds. */
export function getCombatTimerState(
  state: Pick<CoopGameState, 'turnMode' | 'combatDeadline'>,
  now = Date.now()
): { active: boolean; remainingSec: number; urgent: boolean } {
  if (state.turnMode !== 'combat' || state.combatDeadline === null) {
    return { active: false, remainingSec: 0, urgent: false };
  }
  const remainingSec = Math.max(0, Math.ceil((state.combatDeadline - now) / 1000));
  return { active: true, remainingSec, urgent: remainingSec > 0 && remainingSec <= 5 };
}

/** #88: Avatar ring status for party members during combat rounds. */
export function getHeroReadinessRing(
  state: Pick<CoopGameState, 'turnMode' | 'heroes' | 'eligibleHeroIds' | 'intents'>,
  heroId: string
): 'locked' | 'pending' | 'recovering' | 'down' {
  const h = state.heroes[heroId];
  if (!h || h.dead || h.downed || h.eliminated) return 'down';
  if (state.turnMode !== 'combat') return 'pending';
  if (state.eligibleHeroIds && !state.eligibleHeroIds.includes(heroId)) return 'recovering';
  return state.intents[heroId]?.confirmed ? 'locked' : 'pending';
}

/** #88: Subtle avatar rings around party members who locked in combat intent + final-5s pulse. */
export const PartyReadinessRings: React.FC<{ state: CoopGameState; now?: number }> = ({ state, now }) => {
  const timer = getCombatTimerState(state, now);
  return (
    <div className={`spd-readiness-bar${timer.urgent ? ' spd-timer-urgent' : ''}`} data-testid="party-readiness-rings">
      {state.heroOrder.map((id) => {
        const h = state.heroes[id];
        if (!h) return null;
        const ring = getHeroReadinessRing(state, id);
        return (
          <span
            key={id}
            className={`spd-avatar-ring spd-ring-${ring}`}
            style={{ borderColor: ring === 'locked' ? '#4ade80' : h.color }}
            title={`${h.playerName}: ${ring}`}
          >
            {h.playerName.slice(0, 2)}
          </span>
        );
      })}
      {timer.active && (
        <span className={`spd-turn-countdown${timer.urgent ? ' urgent' : ''}`} data-testid="combat-timer-pill">
          ⏳ {timer.remainingSec}s
        </span>
      )}
    </div>
  );
};
