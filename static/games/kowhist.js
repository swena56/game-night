UI.kowhist = CardTable.screen('kowhist', {
  decorate(t, refs, ctx) {
    let recap = refs.hint.parentElement.querySelector('.kowhist-recap');
    if (!recap) {
      recap = ctx.el('details', 'kowhist-recap'); recap.open = true;
      recap.append(ctx.el('summary', '', 'Previous hand'), ctx.el('div'));
      refs.hint.parentElement.append(recap);
    }
    recap.hidden = !t.handRecap;
    if (!t.handRecap) return;
    const name = seat => seat === t.me ? 'You' : ctx.player(t.seats[seat])?.name ?? '?';
    const r = t.handRecap;
    const rows = r.rows.map(row => ctx.el('p', 'hint left', `${name(row.seat)}: ${row.tricks} ${row.tricks === 1 ? 'trick' : 'tricks'}${row.knocked ? ' · knocked out' : ''}`));
    if (r.chooser != null) rows.push(ctx.el('p', 'hint left', `${name(r.chooser)} chooses trumps next · ${r.nextSize} cards each.`));
    recap.lastElementChild.replaceChildren(...rows);
  },
});
