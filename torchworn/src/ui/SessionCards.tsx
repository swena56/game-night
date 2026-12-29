import type { GameEngine } from '../core/engine';
import { HERO_CLASS_DEFS, REGION_META } from '../core/content';
import { HUNGER_LABEL, hungerStage } from '../core/hunger';
import { effectiveStance, TORCH_LOW, torchFuel, torchTurnsLeft } from '../core/light';
import { floorNumber } from '../core/runStats';
import type { HeroClass } from '../core/types';
import type { SlotMark } from '../save/storage';

export type HoldState = { kind: 'slow' | 'unread' | 'other' | 'lost'; mark: SlotMark | null };

/** After this long away the board means nothing at a glance. */
export const AWAY_MS = 60 * 60 * 1000;
export const awayLong = (mark: SlotMark, now = Date.now()): boolean => now - mark.at >= AWAY_MS;

export function awayText(mark: SlotMark, now = Date.now()): string {
  const h = Math.floor((now - mark.at) / 3_600_000);
  if (h < 24) return `${h} hour${h === 1 ? '' : 's'} ago`;
  const d = Math.floor(h / 24);
  return `${d} day${d === 1 ? '' : 's'} ago`;
}

const whose = (m: SlotMark | null) => (m ? `${HERO_CLASS_DEFS[m.heroClass as HeroClass]?.name ?? 'Your hero'}, floor ${m.floor}, turn ${m.turn}` : '');

/** What the page waits for, when it can't simply open the saved run. */
export function Hold({ state, onUseHere, onRetry, onWithout }: { state: HoldState; onUseHere: () => void; onRetry: () => void; onWithout: () => void }) {
  const { kind, mark } = state;
  const text = {
    slow: ['Still reading your run', 'This device is slow to answer. Your run is safe, and opens as soon as it is read.'],
    unread: ['Your run could not be read', 'This device says there is nothing there. Trying again often helps.'],
    other: ['This run is open in another tab', 'Playing it in two places would lose one of them.'],
    lost: ['You are playing in another tab', 'Your run was saved and moved there.'],
  }[kind];
  return (
    <div className="tw-hold" data-testid={`hold-${kind}`}>
      <strong>{text[0]}</strong>
      {mark && <span>{whose(mark)}</span>}
      <span>{text[1]}</span>
      <div className="tw-hold-acts">
        {(kind === 'other' || kind === 'lost') && <button type="button" className="spd-btn spd-btn-accent" onClick={onUseHere}>Play here instead</button>}
        {kind === 'unread' && <button type="button" className="spd-btn spd-btn-accent" onClick={onRetry}>Try again</button>}
        {kind === 'slow' && <button type="button" className="spd-btn" onClick={onWithout}>Start a new run meanwhile</button>}
        {kind === 'unread' && <button type="button" className="spd-btn spd-btn-ghost-danger" onClick={onWithout}>Give it up and start a new run</button>}
      </div>
    </div>
  );
}

/** After an hour or more: where you are, what matters now, and who is near. It costs no turn. */
export function ReturnCard({ engine, mark, onClose }: { engine: GameEngine; mark: SlotMark; onClose: () => void }) {
  const { hero } = engine.state;
  const floor = engine.getFloor();
  const foes = engine.getVisibleEnemies().filter((e) => !e.isAlly);
  const left = torchTurnsLeft(hero);
  const belly = hungerStage(hero);
  const now = [
    `Health ${hero.hp} of ${hero.maxHp}`,
    effectiveStance(hero) === 'doused' ? 'torch out' : torchFuel(hero) <= TORCH_LOW && left !== null ? `torch low, about ${left} turns` : 'torch lit',
    ...(belly === 'fed' ? [] : [HUNGER_LABEL[belly].toLowerCase()]),
    ...(hero.talentPoints > 0 ? [`${hero.talentPoints} talent point${hero.talentPoints === 1 ? '' : 's'} to spend`] : []),
  ];
  const quest = floor.questNpc && floor.questNpc.accepted && !floor.questNpc.rewardClaimed ? `${floor.questNpc.npcName} ${floor.questNpc.completed ? 'has your reward' : 'is waiting on your promise'}.` : '';
  return (
    <div className="spd-modal-backdrop" onClick={onClose}>
      <div className="spd-modal spd-confirm" role="dialog" aria-modal="true" aria-label="Where you left off" data-testid="return-card" onClick={(e) => e.stopPropagation()}>
        <div className="spd-modal-head"><h3>Where you left off</h3></div>
        <p>Floor {floorNumber(engine.state)}, {REGION_META[floor.region]?.name}. You last played {awayText(mark)}.</p>
        <p>{now.join(', ')}.</p>
        <p>{foes.length ? `In sight: ${[...new Set(foes.map((f) => f.name))].join(', ')}.` : 'No foe in sight.'} {quest}</p>
        <div className="spd-confirm-actions"><button className="spd-btn spd-btn-accent" autoFocus onClick={onClose}>Carry on</button></div>
      </div>
    </div>
  );
}
