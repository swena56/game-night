// Keep the active source visible even while waiting for another player.
UI.palace = CardTable.screen('palace', {
  decorate(t, parts, ctx) {
    let stage = parts.note.parentElement.querySelector('.palace-stage');
    if (!stage) {
      stage = ctx.el('div', 'palace-stage');
      stage.setAttribute('role', 'status'); stage.setAttribute('aria-live', 'polite');
      parts.note.before(stage);
    }
    stage.textContent = t.stageLabel || '';
    stage.hidden = !t.stageLabel;
  },
});
