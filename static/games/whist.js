UI.whist = CardTable.screen('whist', {
  decorate(t, refs, ctx) {
    let recap = refs.hint.parentElement.querySelector('.whist-recap');
    if (!recap) {
      recap = ctx.el('details', 'whist-recap'); recap.open = true;
      recap.append(ctx.el('summary', '', 'Hand recap'), ctx.el('div'));
      refs.hint.parentElement.append(recap);
    }
    recap.hidden = !t.handRecap;
    if (!t.handRecap) return;
    const r = t.handRecap;
    const names = seat => `${ctx.player(t.seats[seat])?.name ?? '?'} & ${ctx.player(t.seats[seat + 2])?.name ?? '?'}`;
    recap.lastElementChild.replaceChildren(...[0, 1].map(seat =>
      ctx.el('p', 'hint left', `${names(seat)}: ${r.tricks[seat]} tricks · +${r.trickPoints[seat]} over six${r.honoursStatus === 'counted' ? ` · honours +${r.honours[seat]}` : ''}.`)),
      ctx.el('p', 'hint left', `Honours: ${r.honoursStatus}.`));
  },
});
