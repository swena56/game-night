UI.ranter = CardTable.screen('ranter', {
  decorate(t, parts, ctx) {
    let guide = parts.note.parentElement.querySelector('.ranter-order');
    if (!guide) {
      guide = ctx.el('div', 'ranter-order hint');
      parts.note.after(guide);
    }
    const order = (t.swapOrder || []).map(i => {
      const name = i === t.me ? 'You' : ctx.player(t.seats[i])?.name ?? 'Left player';
      return i === t.dealer ? `${name} (dealer → deck)` : name;
    });
    guide.textContent = `${order.length ? `Swap order: ${order.join(' → ')}. The dealer swaps with the deck.` : ''}${t.blockNote ? ` 👑 ${t.blockNote}` : ''}`;
  },
});
