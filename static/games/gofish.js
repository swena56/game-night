const goFishRack = { seen: null };
UI.gofish = CardTable.screen('gofish', {
  decorate(t, refs, ctx) {
    // #2268 the book rack: every completed book as a little four-card stack under its owner, a new one popping in
    if (t.rack) {
      const panel0 = refs.hint.parentElement;
      let rack = panel0.querySelector('.gofish-rack');
      if (!rack) { rack = ctx.el('div', 'gofish-rack'); refs.hint.after(rack); }
      const key = JSON.stringify(t.rack);
      if (rack.dataset.key !== key) {
        const before = goFishRack.seen, left = 13 - t.rack.reduce((n, b) => n + b.length, 0);
        rack.dataset.key = key;
        rack.replaceChildren(ctx.el('b', '', `📚 Book rack · ${left} of 13 still to make`));
        t.rack.forEach((books, seat) => {
          if (!books.length) return;
          const row = ctx.el('div', 'gofish-rack-row');
          row.append(ctx.el('span', 'gofish-rack-who', seat === t.me ? 'You' : ctx.player(t.seats[seat])?.name ?? '?'));
          for (const r of books) {
            const fresh = before && !before[seat]?.includes(r);
            const book = ctx.el('span', 'gofish-book' + (fresh && (typeof motionOK !== 'function' || motionOK()) ? ' fresh' : ''), r === 'T' ? '10' : r);
            book.title = `A book of ${r === 'T' ? '10' : r}s (all four)`;
            row.append(book);
          }
          rack.append(row);
        });
        goFishRack.seen = t.rack;
      }
    }
    const entries = t.memory || [];
    const panel = refs.hint.parentElement;
    let memory = panel.querySelector('.gofish-memory');
    if (!memory) {
      memory = ctx.el('details', 'gofish-memory');
      memory.append(ctx.el('summary', '', 'Your table memory'), ctx.el('ul', 'rules'));
      panel.append(memory);
    }
    memory.hidden = !entries.length;
    const key = JSON.stringify(entries);
    if (memory.dataset.entries === key) return;
    memory.dataset.entries = key;
    const ranks = (cards) => cards.map((rank) => rank === 'T' ? '10' : rank).join(', ');
    memory.lastElementChild.replaceChildren(...entries.map(({ seat, asked, denied }) => {
      const facts = [];
      if (asked.length) facts.push(`asked for ${ranks(asked)}`);
      if (denied.length) facts.push(`said “go fish” for ${ranks(denied)}`);
      return ctx.el('li', '', `${ctx.player(t.seats[seat])?.name ?? '?'} · ${facts.join(' · ')}`);
    }));
  },
});
