// #2408 one-tap moves (a card with exactly one legal place goes there at once) can be turned off on this device
const nzOneTap = () => { try { return localStorage.getItem('nertz.oneTap') !== '0'; } catch { return true; } };
UI.nertz = CardTable.screen('nertz', {
  oneTap: nzOneTap,
  decorate(t, refs, ctx) {
    const box = refs.hint.parentElement;
    if (!box.querySelector('.nz-onetap')) {
      const lab = ctx.el('label', 'check nz-onetap'), cb = ctx.el('input'); cb.type = 'checkbox'; cb.checked = nzOneTap();
      cb.onchange = () => { try { localStorage.setItem('nertz.oneTap', cb.checked ? '1' : '0'); } catch {} };
      lab.append(cb, ' ⚡ One-tap moves (only when a card has a single legal place)');
      box.append(lab);
    }
    // the newest card in the middle, as a line of words so it can't be taken for a card to tap
    let last = refs.mid.querySelector('.nz-last');
    if (!last) { last = ctx.el('div', 'nz-last'); last.setAttribute('role', 'status'); refs.piles.after(last); }
    last.hidden = !t.lastMove;
    if (t.lastMove && last.dataset.n !== String(t.lastMove.n)) {
      last.dataset.n = t.lastMove.n; last.textContent = '⬆ ' + t.lastMove.text;
      last.style.setProperty('--pc', ctx.player(t.seats[t.lastMove.seat])?.color ?? '#888');
      last.classList.remove('new'); void last.offsetWidth; last.classList.add('new');
    }
    const nertz = refs.rows.children[0];
    nertz?.classList.toggle('nz-near-empty', t.nertzRemaining != null && t.nertzRemaining > 0 && t.nertzRemaining <= 2);
    const panel = refs.hint.parentElement;
    let recap = panel.querySelector('.nz-recap');
    if (!recap) {
      recap = ctx.el('details', 'nz-recap');
      recap.open = true;
      recap.append(ctx.el('summary', '', 'Round scoring'), ctx.el('div'));
      panel.append(recap);
    }
    recap.hidden = !t.roundRecap;
    if (t.roundRecap) {
      const heading = t.roundRecap.reason === 'time' ? 'Time expired.' : 'A Nertz pile was cleared.';
      recap.lastElementChild.replaceChildren(ctx.el('p', 'hint left', heading), ...t.roundRecap.rows.map(row => {
        const name = row.seat === t.me ? 'You' : ctx.player(t.seats[row.seat])?.name ?? '?';
        return ctx.el('p', 'hint left', `${name}: ${row.played} foundation cards (+${row.played}) − ${row.remaining} Nertz cards (−${2 * row.remaining}) = ${row.gain >= 0 ? '+' : ''}${row.gain}.`);
      }));
    }
    if (t.stockCount != null) refs.note.append(ctx.el('div', 'hint', `Your stock: ${t.stockCount} cards · ${t.nertzRemaining} Nertz cards remaining${t.nertzRemaining > 0 && t.nertzRemaining <= 2 ? ' — almost clear!' : ''}`));
  },
});
