// A personal scratchpad: kept in this screen only and never sent with a game action.
UI.eleusis = CardTable.screen('eleusis', {
  decorate(t, parts, ctx) {
    const panel = parts.hint.parentElement;
    if (panel.querySelector('.eleusis-notebook')) return;
    const section = ctx.el('section', 'eleusis-notebook');
    const title = ctx.el('label', '', '📝 My rule notebook');
    const notes = ctx.el('textarea');
    notes.id = 'eleusis-notes';
    notes.rows = 4;
    notes.maxLength = 2000;
    notes.placeholder = 'Which ideas fit the accepted and rejected cards?';
    title.htmlFor = notes.id;
    const hint = ctx.el('p', 'hint left', 'Private to this screen. Notes clear when you leave or reload the game.');
    const clear = ctx.el('button', 'chip-btn', 'Clear notes');
    clear.type = 'button';
    clear.onclick = () => { notes.value = ''; notes.focus(); };
    section.append(title, notes, hint, clear);
    panel.append(section);
  },
});
