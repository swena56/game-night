// FreeCell: four free cells and four foundations across the top, eight columns below (static/patience.js
// does the drawing and the dragging; games/freecell.py is the referee).
UI.freecell = Patience.screen({
  key: 'freecell', prefix: 'fc', cols: 8, icon: '🗃️', maxCw: 84,
  dealCode: (view) => `F1-${view.deal}`,   // #2290 the same layout for anyone who enters it
  drawTop(top, { B, slot, cardNode }) {
    B.c.forEach((c, k) => {
      const s = slot(`c${k}`, 'pt-cell');
      if (c) s.append(cardNode(c, `c${k}`, 0));
      top.append(s);
    });
  },
  // #2262 the run limit, how the free cells and empty columns make it, and the smaller limit into an empty column
  note(v, sel) {
    const free = v.board.c.filter((x) => !x).length, empty = v.board.t.filter((c) => !c.length).length;
    const cap = (1 + free) * 2 ** empty, capEmpty = (1 + free) * 2 ** Math.max(0, empty - 1);
    const held = sel?.cards?.length > 1 ? `Holding ${sel.cards.length}: ${sel.cards.length <= cap ? 'it can move' : `too long, the most is ${cap}`}${empty && sel.cards.length > capEmpty && sel.cards.length <= cap ? ` (not into an empty column: ${capEmpty} there)` : ''}. ` : '';
    // 🛡️ why a card flew home, is safe to send, or waits
    const nm = (c) => `${c[0] === 'T' ? '10' : c[0]}${{ S: '♠', H: '♥', D: '♦', C: '♣' }[c[1]]}`, sf = v.safe;
    const last = sf?.flew[sf.flew.length - 1], can = !sf?.auto && sf?.safe[0], w = sf?.wait[0];
    const why = last ? `🛡️ ${sf.flew.map((x) => nm(x.card)).join(' ')} flew home: ${last.why}. `
      : can ? `🛡️ ${nm(can.card)} is safe to send home: ${can.why}. `
      : w ? `🛡️ ${nm(w.card)} could go home but waits: ${w.for.map(nm).join(' and ')} may still need to sit on it. ` : '';
    return held + why + `${free} free cell${free === 1 ? '' : 's'}${empty ? `, ${empty} empty column${empty === 1 ? '' : 's'}` : ''}: runs of ${cap} move in one go`
      + (empty ? ` (1 + ${free}) × 2${empty > 1 ? `^${empty}` : ''}, but ${capEmpty} into an empty column (it can't count itself).` : ` (1 + ${free} free).`);
  },
});
