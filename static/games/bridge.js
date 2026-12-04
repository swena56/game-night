UI.bridge = CardTable.screen('bridge', {
  decorate(t, refs, ctx) {
    const panel = refs.hint.parentElement;
    let details = panel.querySelector('.bridge-auction');
    if (!details) {
      details = ctx.el('details', 'bridge-auction');
      details.append(ctx.el('summary', '', 'Full auction'), ctx.el('ol', 'rules'));
      panel.append(details);
    }
    const calls = t.auctionHistory || [];
    details.hidden = !calls.length;
    const key = JSON.stringify(calls);
    if (details.dataset.calls === key) return;
    details.dataset.calls = key;
    details.lastElementChild.replaceChildren(...calls.map(({ seat, call }) =>
      ctx.el('li', '', `${seat === t.me ? 'You' : ctx.player(t.seats[seat])?.name ?? '?'}: ${call}`)));
  },
});
