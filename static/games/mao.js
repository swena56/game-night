// Review the selected words before they are spoken; cancel leaves the selections intact.
UI.mao = CardTable.screen('mao', {
  decorate(t, R, ctx) {
    if (R.hint) {
      const panel = R.hint.parentElement;
      let notebook = panel.querySelector('.mao-notebook');
      if (!notebook) {
        notebook = document.createElement('details');
        notebook.className = 'mao-notebook';
        const summary = document.createElement('summary'); summary.textContent = '📝 Private notebook';
        const label = document.createElement('label'); label.textContent = 'Your hypotheses (kept in this browser tab)';
        const notes = document.createElement('textarea'); notes.rows = 4; notes.setAttribute('aria-label', 'Your hypotheses');
        const clues = document.createElement('div'); clues.className = 'mao-notebook-clues';
        notes.addEventListener('input', () => { try { sessionStorage.setItem('mao.notes.' + notebook.dataset.key, notes.value); } catch {} });
        label.append(notes); notebook.append(summary, label, clues); panel.append(notebook);
      }
      notebook.hidden = !t.notebookKey;
      if (t.notebookKey && notebook.dataset.key !== t.notebookKey) {
        notebook.dataset.key = t.notebookKey;
        let saved = ''; try { saved = sessionStorage.getItem('mao.notes.' + t.notebookKey) || ''; } catch {}
        notebook.querySelector('textarea').value = saved;
      }
      notebook.querySelector('.mao-notebook-clues').textContent = t.penaltyClues || 'No public penalties yet.';
    }
    if (!t.phrasePreview) return;
    const index = (t.buttons || []).findIndex(b => b.a?.type === 'done');
    const button = index < 0 ? null : R.btns.querySelectorAll('button')[index];
    if (!button) return;
    button.onclick = async () => {
      const confirmed = await ctx.ask(t.phrasePreview, { ok: '🗣️ Say it' });
      if (confirmed && button.isConnected) ctx.quiet(ctx.act('done', {}));
    };
  },
});
