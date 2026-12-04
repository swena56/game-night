UI.spades = CardTable.screen('spades', {
  confirmAction(action, table, ctx) {
    if (action.type !== 'bid' || action.bid !== 0) return null;
    return ctx.ask('Bid Nil? Your team gains 100 points if you take no tricks, or loses 100 if you take any. Your partner’s contract is scored separately; tricks you take on a failed Nil count toward it.', { ok: 'Bid Nil' });
  },
  confirmStillValid(action, before, current) {
    return action.type === 'bid' && action.bid === 0 &&
      JSON.stringify(before.hand) === JSON.stringify(current?.hand) &&
      !!current?.buttons?.some(button => button.a?.type === 'bid' && button.a.bid === 0);
  },
});
