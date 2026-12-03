// Review the selected words before they are spoken; cancel leaves the selections intact.
UI.mao = CardTable.screen('mao', {
  decorate(t, R, ctx) {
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
