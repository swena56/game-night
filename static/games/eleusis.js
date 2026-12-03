// A personal scratchpad: kept in this screen only and never sent with a game action.
UI.eleusis = CardTable.screen('eleusis', {
  decorate(t, parts, ctx) {
    const panel = parts.hint.parentElement;
    let checklist = panel.querySelector('.eleusis-checklist');
    if (!checklist) {
      checklist = ctx.el('details', 'eleusis-checklist');
      checklist.append(ctx.el('summary', '', '📋 Private candidate checklist'), ctx.el('p', 'hint left', 'Check a rule to mark it ruled out for yourself. Unchecked means possible. Your marks stay in this browser tab.'));
      checklist.append(ctx.el('div', 'eleusis-candidates'));
      panel.append(checklist);
    }
    checklist.hidden = !t.checklistKey;
    if (t.checklistKey) {
      const signature = JSON.stringify([t.checklistKey, t.candidates]);
      if (checklist.dataset.signature !== signature) {
        checklist.dataset.signature = signature;
        const storageKey = `eleusis.checklist.${t.checklistKey}`;
        let ruled = [];
        try { ruled = JSON.parse(sessionStorage.getItem(storageKey) || '[]'); if (!Array.isArray(ruled)) ruled = []; } catch { ruled = []; }
        const marked = new Set(ruled);
        const list = checklist.querySelector('.eleusis-candidates'); list.innerHTML = '';
        for (const candidate of t.candidates || []) {
          const label = ctx.el('label', 'eleusis-candidate');
          const box = ctx.el('input'); box.type = 'checkbox'; box.checked = marked.has(candidate.id);
          box.setAttribute('aria-label', `Mark ${candidate.label} ruled out`);
          box.onchange = () => {
            if (box.checked) marked.add(candidate.id); else marked.delete(candidate.id);
            try { sessionStorage.setItem(storageKey, JSON.stringify([...marked])); } catch {}
          };
          label.append(box, ctx.el('span', '', candidate.label + (candidate.crossed ? ' (publicly ruled out)' : '')));
          list.append(label);
        }
      }
    }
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
