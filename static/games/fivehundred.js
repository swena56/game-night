UI.fivehundred = CardTable.screen('fivehundred', {
  decorate(t, parts, ctx) {
    let reference = parts.note.parentElement.querySelector('.fh-reference');
    if (!reference) {
      reference = ctx.el('details', 'fh-reference');
      reference.append(ctx.el('summary', '', 'Trump and card ranks'), ctx.el('p', 'hint left'));
      parts.note.after(reference);
    }
    reference.hidden = !t.rankReference;
    reference.querySelector('p').textContent = t.rankReference || '';
  },
});
