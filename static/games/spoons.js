// Spoons on the shared card table: with 📢 Loud alerts, an alarm and a buzz the moment a spoon goes (🤫 Quiet, the
// default, leaves spotting it to you; #194)
UI.spoons = (() => {
  let seen = null, count = null, table = null, announcement = null;
  return CardTable.screen('spoons', {
    decorate(t, R, ctx) {
      if (table !== R.table) {
        table = R.table; seen = null; count = null;
        announcement = document.createElement('div');
        announcement.className = 'sr-only';
        announcement.setAttribute('role', 'status');
        announcement.setAttribute('aria-live', 'polite');
        announcement.setAttribute('aria-atomic', 'true');
        R.table.append(announcement);
      }
      if (t.stage === 'grab' && seen === 'pass' && t.mine && t.alert === 'loud') { ctx.sfx('alarm'); ctx.buzz?.(80); }
      if (count != null && t.spoonCount < count && (seen === 'pass' || seen === 'grab')) {
        const n = t.spoonCount;
        announcement.textContent = n ? `A spoon is gone. ${n} spoon${n === 1 ? '' : 's'} left.` : 'A spoon is gone. No spoons left.';
      } else if (t.stage === 'pass' && seen !== 'pass') announcement.textContent = '';
      count = t.spoonCount;
      seen = t.stage;
    },
  });
})();
