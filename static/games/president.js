// While the President picks what to give back, say what those cards leave behind (nothing is sent until the button).
const PresidentSwap = (() => {
  const rk = (c) => c.slice(0, -1), WORD = { 2: ['two', 'twos'], A: ['ace', 'aces'], K: ['king', 'kings'] };
  function shape(cards) {   // the same words as games/president.py `shape`
    const n = {}; for (const c of cards) n[rk(c)] = (n[rk(c)] || 0) + 1;
    const tops = ['2', 'A', 'K'].filter((r) => n[r]).map((r) => `${n[r]} ${WORD[r][n[r] > 1 ? 1 : 0]}`);
    const sets = Object.values(n).filter((v) => v > 1).length;
    return { n, text: `${tops.join(', ') || 'no king or better'}; ${sets} set${sets === 1 ? '' : 's'}; ${Object.keys(n).length} plays to empty it` };
  }
  function note(picked, hand) {
    const left = hand.filter((c) => !picked.includes(c)), was = shape(hand).n;
    const broke = [...new Set(picked.map(rk))].filter((r) => was[r] > 1 && left.some((c) => rk(c) === r)).map((r) => r.replace('T', '10'));
    return { ok: broke.length ? false : undefined, text: `Leaves you ${left.length}: ${shape(left).text}${broke.length ? ` · breaks your ${broke.join(' and ')}s` : ''}` };
  }
  return { shape, note };
})();
if (typeof module !== 'undefined') module.exports = PresidentSwap;
else UI.president = CardTable.screen('president', { pickNote: (cards, t) => (t.pick?.act === 'give' ? PresidentSwap.note(cards, t.hand || []) : null) });
