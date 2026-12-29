import type { CoopGameState } from '../core/coopTypes';

const ACTIONS: Record<string, string> = {
  move: 'move', wait: 'wait', search: 'search', use_item: 'item', throw_item: 'throw', zap_item: 'wand', kick: 'kick',
  equip_item: 'gear change', unequip_slot: 'gear change', pickup_ground: 'pickup', weapon_art: 'weapon art', revive: 'revive', stairs: 'stairs',
};

/** #2693: what a player needs on coming back: did the last action count, and whose turn is it? */
export function rejoinText(state: CoopGameState | null, playerId: string, last: { label: string; counted: boolean } | null): string {
  const parts = ['Back with the party.'];
  if (last) {
    const what = ACTIONS[last.label] ? `Your last action (${ACTIONS[last.label]})` : 'Your last action';
    parts.push(last.counted ? `${what} counted.` : `${what} was not recorded: look over the board, then try it again.`);
  }
  if (state?.status === 'playing' && state.turnMode === 'combat') {
    const waiting = (state.eligibleHeroIds ?? state.heroOrder).filter((id) => {
      const h = state.heroes[id];
      return h && !h.dead && !h.downed && !state.intents[id]?.confirmed;
    });
    if (waiting.includes(playerId)) parts.push('It is your turn.');
    else if (waiting.length) parts.push(`Waiting for ${waiting.map((id) => state.heroes[id].playerName).join(', ')}.`);
  }
  return parts.join(' ');
}
