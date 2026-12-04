UI.bezique = CardTable.screen('bezique', {
  decorate(t, refs, ctx) {
    if (t.playPhase) refs.note.append(ctx.el('div', 'hint', t.playPhase));
    const panel = refs.hint.parentElement;
    let recap = panel.querySelector('.bezique-recap');
    if (!recap) {
      recap = ctx.el('details', 'bezique-recap');
      recap.append(ctx.el('summary', '', 'Hand scoring'), ctx.el('div'));
      panel.append(recap);
    }
    recap.hidden = !t.handRecap;
    if (t.handRecap) recap.lastElementChild.replaceChildren(...t.handRecap.map(row => {
      const name = row.seat === t.me ? 'You' : ctx.player(t.seats[row.seat])?.name ?? '?';
      const giant = row.giant == null ? 'Giant killer: unavailable for this saved hand' : `Giant killer +${row.giant}`;
      return ctx.el('p', 'hint left', `${name}: ${row.aces} aces +${row.aces * 10} · ${row.tens} tens +${row.tens * 10} · last trick +${row.last} · ${giant}. Meld and turned-seven points were scored as declared.`);
    }));
  },
});
