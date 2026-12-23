import type { CoopGameState, CoopHero, PlayerCommand } from '../core/coopTypes';
import { liveOffers } from '../core/actions/party';
import { getTile } from '../core/fov';
import { TileType } from '../core/types';
import { UiIcon } from './UiIcon';

type Send = (cmd: PlayerCommand) => void;
const beside = (a: { x: number; y: number }, b: { x: number; y: number }) => Math.max(Math.abs(a.x - b.x), Math.abs(a.y - b.y)) === 1;

/** What a teammate has asked of you, answered in one tap; and what you are still waiting to hear. */
export function PartyOffers({ state, myId, send }: { state: CoopGameState; myId: string; send: Send }) {
  if (state.match) return null;
  const offers = liveOffers(state.offers, state.heroes, state.turnId).filter((o) => !o.agreed);
  const toMe = offers.filter((o) => o.to === myId);
  const mine = offers.filter((o) => o.from === myId);
  if (!toMe.length && !mine.length) return null;
  return (
    <div className="spd-party-offers" role="status" data-testid="party-offers">
      {toMe.map((o) => {
        const from = state.heroes[o.from];
        const full = [0, 1, 2, 3].every((i) => state.heroes[myId].quickslots[i]);
        return (
          <div key={o.from} className="spd-party-offer">
            <span>
              <strong>{from.playerName}</strong>{' '}
              {o.kind === 'swap' ? 'wants to trade places with you.' : `offers you ${o.itemName}.${full ? ' It will replace quick slot 4.' : ''}`}
            </span>
            <button className="spd-btn spd-btn-accent" onClick={() => send({ type: 'party_answer', targetHeroId: o.from, yes: true })}>{o.kind === 'swap' ? 'Trade places' : 'Take it'}</button>
            <button className="spd-btn" onClick={() => send({ type: 'party_answer', targetHeroId: o.from, yes: false })}>No</button>
          </div>
        );
      })}
      {mine.map((o) => (
        <div key={o.to} className="spd-party-offer spd-hint-line">Waiting for {state.heroes[o.to].playerName} to answer.</div>
      ))}
    </div>
  );
}

/** Action buttons for working together: trade places, give a turn, breach a door. */
export function TeamworkActions({ state, myId, send }: { state: CoopGameState; myId: string; send: Send }) {
  const me = state.heroes[myId];
  if (state.match || !me || me.dead || me.downed) return null;
  const floor = state.floors[state.currentDepth];
  const fighting = state.turnMode === 'combat';
  const mates = state.heroOrder.map((id) => state.heroes[id]).filter((h): h is CoopHero => Boolean(h && h.id !== myId && !h.dead && !h.downed));
  const near = mates.filter((h) => beside(h, me));
  const doors: { x: number; y: number }[] = [];
  for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
    if (getTile(floor, me.x + dx, me.y + dy)?.type === TileType.DoorClosed) doors.push({ x: me.x + dx, y: me.y + dy });
  }
  const readyAt = (d: { x: number; y: number }) => (state.breach?.x === d.x && state.breach.y === d.y && state.breach.depth === floor.depth ? state.breach.ready : []);
  return (
    <>
      {fighting && near.filter((h) => !h.isBot).map((h) => (
        <button key={`swap-${h.id}`} className="spd-btn spd-act spd-act-env" title={`Ask ${h.playerName} to trade places. It costs you both the step, and only happens if they agree.`} onClick={() => send({ type: 'party_ask', kind: 'swap', targetHeroId: h.id })}>
          <UiIcon name="trade" size={14} /> Swap with {h.playerName}
        </button>
      ))}
      {fighting && !state.handoffs?.includes(myId) && mates.filter((h) => near.includes(h) || mates.length === 1).map((h) => (
        <button key={`turn-${h.id}`} className="spd-btn spd-act spd-act-env" title={`Spend your turn so ${h.playerName} acts twice. Once per fight.`} onClick={() => send({ type: 'hand_turn', targetHeroId: h.id })}>
          <UiIcon name="gather" size={14} /> Give {h.playerName} my turn
        </button>
      ))}
      {mates.length > 0 && doors.slice(0, 1).map((d) => {
        const ready = readyAt(d);
        return (
          <button key="breach" className="spd-btn spd-act spd-act-env" disabled={ready.includes(myId)} title="Get ready at this door. When two of you are, it bursts in: foes behind it are staggered and you act in the order you got ready." onClick={() => send({ type: 'breach', x: d.x, y: d.y })}>
            <UiIcon name="door" size={14} /> {ready.includes(myId) ? 'Ready, waiting' : ready.length ? `Breach after ${state.heroes[ready[0]]?.playerName}` : 'Ready to breach'}
          </button>
        );
      })}
    </>
  );
}
