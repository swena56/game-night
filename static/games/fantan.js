// Fan Tan: each suit is a compact run, with the next ranks marked at its open ends.
UI.fantan = CardTable.screen('fantan', {
  decorate(t, R, ctx) {
    const ranks = ['A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K'];
    const names = { S: 'Spades', H: 'Hearts', D: 'Diamonds', C: 'Clubs' };
    for (const run of t.runs || []) {
      const row = ctx.el('div', 'ft-run' + ('HD'.includes(run.suit) ? ' red' : ''));
      const started = run.lo != null;
      const complete = started && run.lo === 0 && run.hi === 12;
      const next = run.next.map(i => ranks[i]);
      const description = !started ? (next.length ? `not started; next ${next.join(' and ')}` : 'not started; wait for the seven of diamonds')
        : complete ? 'complete, ace through king' : `played ${ranks[run.lo]} through ${ranks[run.hi]}; next ${next.join(' and ')}`;
      row.setAttribute('role', 'img');
      row.setAttribute('aria-label', `${names[run.suit]}: ${description}`);
      row.append(ctx.el('b', 'ft-suit', run.glyph));
      ranks.forEach((rank, i) => {
        const played = started && i >= run.lo && i <= run.hi;
        row.append(ctx.el('span', 'ft-rank' + (played ? ' played' : '') + (run.next.includes(i) ? ' next' : ''), rank));
      });
      row.append(ctx.el('small', 'ft-state', complete ? 'complete' : !started ? 'not started' : ''));
      R.piles.append(row);
    }
    if (t.runs?.length) R.piles.append(ctx.el('small', 'ft-legend', 'White: played · outline: next rank'));
    if (t.holdConfirm) {
      const index = (t.buttons || []).findIndex(b => b.a?.type === 'hold');
      const button = R.btns.querySelectorAll('button')[index];
      if (button) button.onclick = async () => {
        const confirmed = await ctx.ask(t.holdConfirm, { ok: '🛑 Hold back' });
        if (confirmed && button.isConnected) ctx.quiet(ctx.act('hold'));
      };
    }
  },
});
