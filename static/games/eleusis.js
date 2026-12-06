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
    // #2356 a guided example under a sample rule, and a practice at ruling out candidates (nothing is sent)
    if (!panel.querySelector('.eleusis-example')) {
      const ex = ctx.el('details', 'eleusis-example');
      ex.append(ctx.el('summary', '', '🎓 Guided example: how a rule shows itself'));
      const say = (text) => ex.append(ctx.el('p', 'hint left', text));
      say('Sample secret rule: "the next card must be a different colour from the last one".');
      say('Line so far: 7♥. Someone plays 4♠ → ✅ accepted (black after red). Someone plays 9♦ on the 4♠? Fine. Now the line ends 9♦ and someone plays K♥ → ❌ rejected (red after red).');
      say('Practice: the line is 7♥ ✅ 4♠ ✅ 9♦, and K♥ ❌ was rejected on the 9♦. Tick every rule these cards rule out, then check.');
      const cands = [
        ['Next card is higher than the last', true, '4♠ after 7♥ is lower and was accepted.'],
        ['Colours alternate', false, 'Fits every card: red, black, red, and red-after-red was rejected.'],
        ['Any card is fine', true, 'K♥ was rejected, so not everything is accepted.'],
        ['Next card is odd', true, '4♠ is even and was accepted.'],
        ['No face cards', false, 'Fits too: the only face card (K♥) was rejected. You need another play to tell it from "colours alternate".'],
      ];
      const boxes = cands.map(([label]) => { const l = ctx.el('label', 'eleusis-candidate'), b = ctx.el('input'); b.type = 'checkbox'; l.append(b, ctx.el('span', '', label)); ex.append(l); return b; });
      const out = ctx.el('div', 'hint left'); out.setAttribute('aria-live', 'polite');
      const check = ctx.el('button', 'chip-btn', 'Check my answer'); check.type = 'button';
      check.onclick = () => {
        const wrong = cands.filter(([, out], k) => boxes[k].checked !== out);
        out.replaceChildren(ctx.el('p', '', wrong.length ? `Not quite: ${wrong.length} to rethink.` : '✅ Right! Two rules still fit: play a card that only one of them allows to split them.'),
          ...cands.map(([label, isOut, why]) => ctx.el('p', '', `${isOut ? '✗ out' : '✓ still possible'}: ${label}. ${why}`)));
      };
      ex.append(check, out);
      panel.append(ex);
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
