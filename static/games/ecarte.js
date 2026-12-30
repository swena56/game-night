// Before you swap, say what the picked cards leave in your hand and how many trumps are still out. It stays on this
// screen: the server hears only the cards you send, and your rival only how many.
const EcarteSwap = (() => {
  const rk = (c) => c.slice(0, -1), st = (c) => c.slice(-1), G = { S: '♠', H: '♥', D: '♦', C: '♣' };
  const show = (cs) => cs.map((c) => rk(c).replace('T', '10') + G[st(c)]).join(' ');
  function note(picked, hand, trump, turned) {
    const left = hand.filter((c) => !picked.includes(c)), mine = hand.filter((c) => st(c) === trump);
    const kept = left.filter((c) => st(c) === trump), thrown = picked.filter((c) => st(c) === trump);
    const out = 8 - mine.length - (turned && st(turned) === trump ? 1 : 0);   // the rest of the suit: theirs, or the stock's
    return { ok: thrown.length ? false : undefined, text: `Gives up ${show(picked)}. Keeps ${kept.length ? `${kept.length} trump${kept.length > 1 ? 's' : ''} (${show(kept)})` : 'no trumps'}`
      + `${left.length > kept.length ? ` and ${show(left.filter((c) => st(c) !== trump))}` : ''}; ${out} trump${out === 1 ? '' : 's'} you can't see.`
      + (thrown.length ? ` ⚠️ You're throwing ${thrown.length > 1 ? 'trumps' : 'a trump'}.` : '') };
  }
  return { note };
})();
if (typeof module !== 'undefined') module.exports = EcarteSwap;
else UI.ecarte = CardTable.screen('ecarte', { pickNote: (cards, t) => (t.pick?.act === 'discard' ? EcarteSwap.note(cards, t.hand || [], t.trump, t.piles?.[0]?.cards?.[0]) : null) });
