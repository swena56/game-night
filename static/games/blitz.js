UI.blitz = CardTable.screen('blitz', {
  confirmAction(action, t, ctx) {
    if (action.type !== 'knock') return null;
    const forecast = t.knockForecast;
    if (!forecast) return false;
    const suits = { C: 'clubs', D: 'diamonds', H: 'hearts', S: 'spades' };
    const values = { A: 11, T: 10, J: 10, Q: 10, K: 10 };
    const totals = Object.fromEntries(Object.keys(suits).map(s => [s, 0]));
    for (const card of t.hand) totals[card.at(-1)] += values[card[0]] ?? Number(card[0]);
    const best = Object.keys(suits).filter(s => totals[s] === forecast.sameSuit).map(s => suits[s]).join(' / ');
    const score = forecast.current === forecast.sameSuit ? `${forecast.current} in ${best}`
      : `${forecast.current} with three of a kind (best suit ${best}: ${forecast.sameSuit})`;
    return ctx.ask(`Knock with ${score}? Everyone else gets one last turn. If you tie for lowest or finish lowest, you lose two lives.`, { ok: 'Knock' });
  },
  confirmStillValid(action, before, current) {
    return action.type === 'knock' && JSON.stringify(before.hand) === JSON.stringify(current?.hand) &&
      JSON.stringify(before.knockForecast) === JSON.stringify(current?.knockForecast) &&
      !!current?.buttons?.some(button => button.a?.type === 'knock');
  },
  decorate(t, refs, ctx) {
    const forecast = t.knockForecast;
    if (!forecast) return;
    const current = forecast.sameSuit === forecast.current ? `Current: ${forecast.current}`
      : `Current: ${forecast.current} with three of a kind (${forecast.sameSuit} same-suit)`;
    const best = forecast.best == null ? 'No stock draw available' : `Stock draw could reach ${forecast.best} (upper bound)`;
    const knock = forecast.knock ? 'Knocking risks two lives if your hand ties for lowest or loses' : 'A rival has already knocked';
    refs.note.append(ctx.el('div', 'hint', `${current} · ${best} · ${knock}`));
  },
});
