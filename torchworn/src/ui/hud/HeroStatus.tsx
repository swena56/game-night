/**
 * The hero's status block: health, torch and sanity as one compact card with exact numbers, and under it a strip that
 * holds only what is true right now (statuses, light and nerve warnings, hunger, points to spend, gold, bounty).
 * Presentation only: everything it shows is worked out by the engine or by lightRead.ts.
 */
import React, { useState } from 'react';
import type { GameEngine } from '../../core/engine';
import { BOUNTY_META, contractProgress } from '../../core/bounty';
import { HERO_CLASS_DEFS } from '../../core/content';
import { HUNGER_LABEL, type hungerStage } from '../../core/hunger';
import { STANCE_LABEL, TORCH_DYING, TORCH_LOW, TORCH_MAX, torchTurnsLeft, type TorchStance } from '../../core/light';
import type { SanityOutlook } from '../../core/sanity';
import { STATUS_META } from '../../core/status';
import type { Hero, Item, StatusKind } from '../../core/types';
import { GoldCount } from '../GoldCount';
import { foodSupply, oilSupply, type Supply } from '../supplies';
import { CLASS_ICON, UiIcon } from '../UiIcon';
import { Gauge } from './Gauge';
import { lightRead, mindAdvice, mindRead, type SeenRead } from './lightRead';
import { StatusIcon } from './StatusIcon';

export interface MindView { value: number; tier: number; label: string; look: SanityOutlook }

interface Props {
  engine: GameEngine;
  hero: Hero;
  stance: TorchStance;
  fuel: number;
  /** What the light means for being seen, in words. */
  torchTactics: string;
  /** How far off foes pick the hero out, as things stand. */
  seen?: SeenRead | null;
  mind: MindView | null;
  mindText: string;
  belly: ReturnType<typeof hungerStage>;
  lowHp: boolean;
  /** Health rest reaches by torchlight alone (wounds.ts); at or above full health where rest mends everything. */
  restTo: number;
  statusColor: (kind: StatusKind, fallback: string) => string;
  onSheet: () => void;
  onTorch: () => void;
  /** Use a supply from the pack; absent while only watching. */
  onUse?: (item: Item) => void;
  /** False in matches, where nobody goes hungry. */
  hungers: boolean;
  /** Say something in full (a tap on a phone has no hover). */
  onExplain: (text: string, tone: 'warn' | 'danger') => void;
}

const BELLY: Record<string, string> = {
  peckish: 'Peckish: no effect yet. Eat when it is safe.',
  hungry: 'Hungry: wounds no longer mend on their own. Eat something.',
  starving: 'Starving: blows land softer and charges come back slowly. Eat!',
};

/** The Pit Fighter's chain (engine.ts, combat.ts): it was kept, and used, without ever being shown. */
const COMBO_TEXT = (n: number) => `Combo ${n}: melee blows deal up to ${Math.min(8, n)} more${n >= 3 ? ', and you are harder to hit' : ''}. A miss ends it.`;

export const HeroStatus: React.FC<Props> = ({ engine, hero, stance, fuel, torchTactics, seen, mind, mindText, belly, lowHp, restTo, statusColor, onSheet, onTorch, onUse, hungers, onExplain }) => {
  const [bountyOpen, setBountyOpen] = useState(false);
  const [contractOpen, setContractOpen] = useState(false);
  const def = HERO_CLASS_DEFS[hero.heroClass];
  const subReady = hero.level >= 3 && hero.subclass === 'none';
  const name = def.subclasses.find((s) => s.id === hero.subclass)?.name ?? def.name;
  const oil = Math.max(fuel > 0 ? 1 : 0, Math.round((fuel / TORCH_MAX) * 100));
  const turns = torchTurnsLeft(hero);
  const light = lightRead({ fuel, stance, turnsLeft: turns, look: mind?.look ?? null });
  const nerve = mind ? mindRead(mind.look, mind.tier) : null;
  const forecast = hero.statuses.length > 0 ? engine.getDotForecast() : null;
  const bounty = engine.state.bounty;
  // a count when the bounty has one, else its name; the whole goal and reward open on a tap
  const bountyShort = bounty && engine.getBountyLabel()
    ? bounty.status !== 'active' ? `${BOUNTY_META[bounty.kind].name} ${bounty.status}`
      : bounty.kind === 'swift' ? `${Math.max(0, (bounty.turnLimit ?? 0) - (engine.state.turn - bounty.startTurn))} turns left`
        : bounty.kind === 'survey' ? `${bounty.rooms ?? 0}/${bounty.roomTarget} rooms` : BOUNTY_META[bounty.kind].name
    : null;
  const torchState = fuel <= 0 ? 'burnt out' : STANCE_LABEL[stance].toLowerCase();
  const torchText = `Torch ${torchState}, ${oil} percent oil${turns !== null ? `, about ${turns} turns left` : ''}. ${torchTactics} Tap or press T to change it.`;
  const fullMind = mind ? [mindText, mindAdvice(mind.look, mind.tier, fuel)].filter(Boolean).join(' ') : '';

  const supply = (s: Supply, icon: 'oil' | 'food', verb: string, urgent: boolean) => {
    const text = s.why ?? `${verb} with ${s.item ? engine.getDisplayName(s.item) : ''}, ${s.count} left`;
    return (
      <button
        type="button"
        className={`tw-supply ${urgent && !s.why ? 'is-urgent' : ''}`}
        data-testid={`supply-${icon}`}
        aria-disabled={s.why ? true : undefined}
        title={text}
        aria-label={s.why ? `${verb}. ${s.why}` : text}
        onClick={() => (s.why || !s.item ? onExplain(s.why ?? '', 'warn') : onUse?.(s.item))}
      >
        <UiIcon name={icon} size={18} /><span>{s.count}</span>
      </button>
    );
  };

  return (
    <div className="tw-status">
      <div className={`spd-card spd-hero-panel ${lowHp ? 'spd-low-hp-pulse' : ''}`}>
        <button
          type="button"
          className="spd-portrait"
          title="Character sheet (H)"
          onClick={onSheet}
          aria-label={`Character sheet, ${name}, level ${hero.level}${hero.talentPoints > 0 ? `, ${hero.talentPoints} talent point${hero.talentPoints === 1 ? '' : 's'} to spend` : ''}${subReady ? ', subclass ready' : ''}`}
        >
          {CLASS_ICON[def.id] ? <UiIcon name={CLASS_ICON[def.id]} size={30} /> : def.icon}
          <span className="tw-level" aria-hidden="true">{hero.level}</span>
          {(hero.talentPoints > 0 || subReady) && <span className="spd-portrait-badge" aria-hidden="true" />}
        </button>
        <div className="tw-vitals">
          <div className="tw-nameline">
            <b>{name}</b>
            <span>XP {Math.floor(hero.exp)}/{hero.expToNext}</span>
          </div>
          <span role="img" aria-label={`Health ${hero.hp} of ${hero.maxHp}${hero.shield > 0 ? `, ${hero.shield} shield` : ''}`} title={`Health ${hero.hp}/${hero.maxHp}${hero.shield > 0 ? `, shield ${hero.shield}` : ''}${restTo < hero.maxHp ? `. Rest by torchlight mends to ${restTo}; a lit sconce or a hearth mends more` : ''}`}>
            <Gauge
              kind="hp" tick={restTo} value={hero.hp} max={hero.maxHp} over={hero.shield} tone={lowHp ? 'crit' : ''} className="tw-gauge-lg"
              icon={<UiIcon name="heart" size={15} />}
              text={<>{hero.hp}<small>/{hero.maxHp}</small>{hero.shield > 0 && <span className="tw-shield"><UiIcon name="shield" size={11} />{hero.shield}</span>}</>}
            />
          </span>
          <div className="tw-lights">
            <button type="button" className="tw-vital-btn spd-torch-chip" data-stance={stance} onClick={onTorch} title={torchText} aria-label={torchText}>
              <Gauge
                kind="torch" value={fuel} max={TORCH_MAX} cells={6}
                className={stance === 'doused' ? 'doused' : ''}
                tone={fuel <= TORCH_DYING ? 'crit' : fuel <= TORCH_LOW ? 'warn' : ''}
                icon={<UiIcon name="torch" size={15} className={stance === 'doused' ? 'tw-unlit' : ''} />}
                text={`${oil}%`}
              />
              <span className="tw-stance">{fuel <= 0 ? 'Out' : STANCE_LABEL[stance]}</span>
            </button>
            {mind && (
              <button
                type="button"
                className={`tw-vital-btn tw-mind-btn tw-mind-t${mind.tier}`}
                data-testid="sanity-chip"
                data-trend={mind.look.trend}
                title={fullMind}
                aria-label={fullMind}
                onClick={() => onExplain(fullMind, mind.tier >= 2 ? 'danger' : 'warn')}
              >
                <Gauge
                  kind="mind" tick={mind.look.most} value={mind.value} max={100} cells={5}
                  tone={mind.tier >= 3 ? 'crit' : mind.tier >= 1 ? 'warn' : ''}
                  icon={<UiIcon name="mind" size={15} />}
                  text={<>{mind.value}<span className="tw-trend" aria-hidden="true">{mind.look.trend === 'falling' ? '▾' : mind.look.trend === 'rising' ? '▴' : ''}</span></>}
                />
                <span className="tw-stance">{mind.label}</span>
              </button>
            )}
          </div>
        </div>
        {onUse && (
          <div className="tw-supplies" role="group" aria-label="Supplies">
            {supply(oilSupply(hero), 'oil', 'Refill the torch', fuel <= TORCH_LOW)}
            {hungers && supply(foodSupply(hero), 'food', 'Eat', belly !== 'fed')}
          </div>
        )}
        <span className="tw-xpline" role="img" aria-label={`Experience ${Math.floor(hero.exp)} of ${hero.expToNext}`} title={`Experience ${Math.floor(hero.exp)}/${hero.expToNext}`}>
          <Gauge kind="xp" value={hero.exp} max={hero.expToNext} cells={1} />
        </span>
      </div>

      <div className="tw-strip tw-alert-strip">
        {forecast && (forecast.lethal || forecast.gas > 0) && (
          <span className={`tw-tag ${forecast.lethal ? 'tw-tag-crit spd-dot-forecast lethal' : 'tw-tag-warn spd-dot-forecast'}`} data-lethal={forecast.lethal ? '1' : '0'} role="status">
            {forecast.lethal && <UiIcon name="skull" size={12} />} {forecast.lethal ? 'Lethal: ' : ''}−{forecast.total}{forecast.gas ? ` and ${forecast.gas} a turn from gas` : ''}
          </span>
        )}
        {light && <span className={`tw-tag tw-tag-${light.tone}`} data-testid="light-read" role="status"><UiIcon name="torch" size={13} className={stance === 'doused' ? 'tw-unlit' : ''} /> {light.text}</span>}
        {nerve && <span className={`tw-tag tw-tag-${nerve.tone}`} data-testid="mind-read"><UiIcon name="mind" size={13} /> {nerve.text}</span>}
      </div>
      <div className="tw-strip">
        {/* the shield is already printed beside the health */}
        {hero.statuses.filter((st) => st.kind !== 'shielding').map((st) => {
          const meta = STATUS_META[st.kind];
          const part = forecast?.parts.find((p) => p.kind === st.kind);
          const left = `${Math.ceil(st.duration)} turn${Math.ceil(st.duration) === 1 ? '' : 's'} left`;
          const explain = `${meta.label}, ${left}. ${meta.description}${part ? ` ${part.damage} damage over ${part.turns} turn${part.turns === 1 ? '' : 's'}.` : ''}`;
          return (
            <button
              type="button"
              key={st.kind}
              className={`spd-status-pill spd-status-${st.kind} ${meta.positive ? 'is-boon' : 'is-bane'}${part && forecast?.lethal ? ' spd-status-lethal' : ''}`}
              style={{ color: statusColor(st.kind, meta.color) }}
              title={explain}
              aria-label={explain}
              onClick={() => onExplain(explain, meta.positive ? 'warn' : 'danger')}
            >
              <StatusIcon kind={st.kind} />
              <span className="tw-st-left">{Math.ceil(st.duration)}</span>
              {!part && st.power > 1 && <span className="tw-st-power">×{Math.round(st.power)}</span>}
              {part && <span className="tw-st-dmg">−{part.damage}</span>}
            </button>
          );
        })}
        {hero.subclass === 'gladiator' && hero.comboCount > 0 && (
          <span className="tw-tag tw-tag-gold" data-testid="combo-read" role="img" title={COMBO_TEXT(hero.comboCount)} aria-label={COMBO_TEXT(hero.comboCount)}><UiIcon name="sword" size={12} /> Combo {hero.comboCount}</span>
        )}
        {seen && (
          <button type="button" className={`tw-tag tw-tag-${seen.tone}`} data-testid="seen-read" title={seen.explain} aria-label={seen.explain} onClick={() => onExplain(seen.explain, 'warn')}>
            <UiIcon name="eye" size={13} /> Seen from {seen.range}
          </button>
        )}
        {belly !== 'fed' && (
          <button type="button" className={`tw-tag ${belly === 'starving' ? 'tw-tag-crit' : belly === 'hungry' ? 'tw-tag-warn' : ''}`} title={BELLY[belly]} aria-label={BELLY[belly]} onClick={() => onExplain(BELLY[belly], belly === 'peckish' ? 'warn' : 'danger')}>
            <UiIcon name="food" size={13} /> {HUNGER_LABEL[belly]}
          </button>
        )}
        {(subReady || hero.talentPoints > 0) && (
          <button type="button" className="tw-tag tw-tag-gold" onClick={onSheet}>
            <UiIcon name="spark" size={12} /> {subReady ? 'Choose a subclass' : `${hero.talentPoints} talent point${hero.talentPoints === 1 ? '' : 's'}`}
          </button>
        )}
        <span className="tw-tag tw-gold" data-spd-gold title={`${hero.gold} gold`}><UiIcon name="gold" size={13} /> <GoldCount value={hero.gold} /></span>
        {bounty && bountyShort && (
          <button
            type="button"
            className={`tw-tag tw-bounty is-${bounty.status}`}
            aria-expanded={bountyOpen}
            data-testid="bounty-chip"
            aria-label={`Optional floor bounty: ${bounty.goal} Reward: ${bounty.rewardGold} gold and an item. ${bountyOpen ? 'Hide' : 'Show'} details.`}
            onClick={() => setBountyOpen((v) => !v)}
          >
            <UiIcon name={bounty.status === 'done' ? 'check' : bounty.status === 'failed' ? 'close' : 'target'} size={12} />{' '}
            {bountyOpen ? <span>{bounty.goal} Reward: {bounty.rewardGold} gold and an item.</span> : bountyShort}
          </button>
        )}
        {engine.state.abyssalContract && (() => {
          const c = engine.state.abyssalContract!;
          const p = contractProgress(c, hero, engine.state);
          return (
            <button
              type="button"
              className={`tw-tag tw-bounty is-${c.status}`}
              aria-expanded={contractOpen}
              data-testid="abyssal-contract-chip"
              title={c.desc}
              onClick={() => setContractOpen((v) => !v)}
            >
              🌀 {contractOpen ? `${c.name}: ${c.desc}` : `${c.name}${c.status === 'done' ? ' ✓' : c.status === 'failed' ? ' ✗' : p ? ` (${p.done}/${p.of})` : ''}`}
            </button>
          );
        })()}
      </div>
    </div>
  );
};
