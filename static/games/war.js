UI.war = CardTable.screen('war', {
  decorate(t, refs, ctx) {
    const entries = t.battleHistory || [];
    const panel = refs.hint.parentElement;
    let details = panel.querySelector('.war-history');
    if (!details) {
      details = ctx.el('details', 'war-history');
      details.append(ctx.el('summary', '', 'Recent battles'), ctx.el('ol', 'rules'));
      panel.append(details);
    }
    const key = JSON.stringify(entries);
    if (details.dataset.history === key) return;
    details.dataset.history = key;
    const name = (seat) => Number(seat) === t.me ? 'You' : ctx.player(t.seats[seat])?.name ?? '?';
    const suit = { C: '♣', D: '♦', H: '♥', S: '♠' };
    const card = (c) => (c[0] === 'T' ? '10' : c[0]) + suit[c[1]];
    const items = [...entries].reverse().map((entry) => {
      const line = ctx.el('li');
      const result = entry.winner == null ? `tied · ${entry.won.length} cards shared` : `${name(entry.winner)} won ${entry.won.length}`;
      line.append(ctx.el('b', '', `Battle ${entry.battle} · ${result}`));
      if (entry.shares) line.append(ctx.el('div', '', Object.entries(entry.shares).map(([seat, n]) => `${name(seat)}: ${n}`).join(' · ')));
      entry.rounds.forEach(({ up, down }, i) => {
        const plays = Object.entries(up).map(([seat, c]) => {
          const hidden = down[seat]?.map(card).join(' ');
          return `${name(seat)}: ${hidden ? hidden + ' down, ' : ''}${card(c)} up`;
        });
        // #2271 a war names who is still in it (only the tied players fight on), stake face down, decider face up
        const still = i ? ` (${Object.keys(up).map(name).join(' & ')} still in)` : '';
        line.append(ctx.el('div', '', `${i ? `War ${i}${still}` : 'Flip'} · ${plays.join(' · ')}`));
      });
      const endedOnTie = entry.ties >= entry.rounds.length;
      if (endedOnTie) line.append(ctx.el('div', '', 'No further war flip available.'));
      line.append(ctx.el('small', '', `Won: ${entry.won.map(card).join(' ')}${entry.extra ? ` · includes ${entry.extra} from gambles` : ''}`));
      return line;
    });
    // the panel stays put (no hidden -> shown jump after the first battle)
    details.lastElementChild.replaceChildren(...(items.length ? items : [ctx.el('li', '', 'No battles yet.')]));
  },
});
