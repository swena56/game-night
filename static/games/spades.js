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
  decorate(t, R, ctx) {
    const host = R.scores?.parentElement;
    if (!host) return;
    let box = host.querySelector('.sp-review');
    const reviews = t.bidReview || [];
    if (!reviews.length) {
      if (box) box.hidden = true;
      return;
    }
    if (!box) {
      box = ctx.el('div', 'sp-review');
      box.style.marginTop = '10px';
      box.style.paddingTop = '8px';
      box.style.borderTop = '1px solid var(--line, #ffffff18)';
      host.append(box);
    }
    box.hidden = false;
    box.innerHTML = '';
    const sign = (n) => (n > 0 ? `+${n}` : String(n));
    const renderHand = (entry) => {
      const wrap = ctx.el('div', 'sp-hand-rev');
      wrap.append(ctx.el('div', 'hint left', `Hand ${entry.hand} bid review`));
      for (const team of entry.teams) {
        const parts = [];
        if (team.contract) {
          parts.push(`Contract ${team.contract}, took ${team.tricks} (${team.made ? 'made' : 'set'} ${sign(team.contractPts)})`);
        } else {
          parts.push(`No contract (${team.tricks} tricks)`);
        }
        for (const nil of team.nils || []) {
          parts.push(`${nil.name} Nil ${nil.made ? 'made' : `missed (${nil.tricks}t)`} ${sign(nil.pts)}`);
        }
        if (team.newBags) parts.push(`+${team.newBags} bag${team.newBags === 1 ? '' : 's'} (${team.bagsAfter}/10)`);
        if (team.bagPenalties) parts.push(`👜 penalty ${sign(team.bagPts)}`);
        const line = ctx.el('p', 'hint left', `${team.badge} ${team.name}: ${parts.join(' · ')} → ${sign(team.points)} (${team.total})`);
        line.style.margin = '4px 0';
        wrap.append(line);
      }
      return wrap;
    };
    box.append(renderHand(reviews.at(-1)));
    if (reviews.length > 1) {
      const prev = ctx.el('details', 'sp-rev-hist');
      prev.append(ctx.el('summary', 'hint left', `Earlier hands (${reviews.length - 1})`));
      for (let k = reviews.length - 2; k >= 0; k--) prev.append(renderHand(reviews[k]));
      box.append(prev);
    }
  },
});
