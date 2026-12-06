// #2234 name the picked cards and say, before you play them, whether they beat the table (the server still decides)
const BigTwoRules = (() => {
  const ORDER = '3456789TJQKA2', rk = (c) => c.slice(0, -1), st = (c) => c.slice(-1);
  const KINDS = ['straight', 'flush', 'full house', 'four of a kind', 'straight flush'], NAMES = { 1: 'single', 2: 'pair', 3: 'three' };
  const val = (c, suits) => ORDER.indexOf(rk(c)) * 4 + suits.indexOf(st(c));
  function judge(cards) {   // classic Big Two: [size, kind, key] or null
    const n = cards.length, rs = cards.map(rk), v = (c) => val(c, 'DCHS'), top = Math.max(...cards.map(v));
    if (n >= 1 && n <= 3) return new Set(rs).size === 1 ? [n, 0, top] : null;
    if (n !== 5) return null;
    const count = {}; rs.forEach((r) => { count[r] = (count[r] || 0) + 1; });
    const shape = Object.values(count).sort().join(), flush = new Set(cards.map(st)).size === 1;
    const idx = rs.map((r) => ORDER.indexOf(r)).sort((a, b) => a - b);
    const straight = new Set(idx).size === 5 && idx[4] - idx[0] === 4 && idx[4] <= ORDER.indexOf('A');
    const most = () => ORDER.indexOf(Object.keys(count).sort((a, b) => count[b] - count[a])[0]);
    if (straight && flush) return [5, 4, top];
    if (shape === '1,4') return [5, 3, most()];
    if (shape === '2,3') return [5, 2, most()];
    if (flush) return [5, 1, top];
    if (straight) return [5, 0, top];
    return null;
  }
  function tjudge(cards) {  // Tiến Lên: [type, length, key] or null
    const n = cards.length, rs = cards.map(rk), top = Math.max(...cards.map((c) => val(c, 'SCDH')));
    if (!n) return null;
    if (new Set(rs).size === 1 && n <= 4) return [['single', 'pair', 'three', 'four'][n - 1], n, top];
    if (rs.includes('2')) return null;
    const idx = rs.map((r) => ORDER.indexOf(r)).sort((a, b) => a - b);
    if (n >= 3 && new Set(idx).size === n && idx[n - 1] - idx[0] === n - 1) return ['run', n, top];
    if (n >= 6 && n % 2 === 0) {
      const pairs = idx.filter((_, k) => k % 2 === 0);
      if (pairs.every((p, k) => idx[2 * k + 1] === p) && new Set(pairs).size === n / 2 && pairs.at(-1) - pairs[0] === n / 2 - 1) return ['pairs', n, top];
    }
    return null;
  }
  const name = (j, tl) => (tl ? ({ run: `run of ${j[1]}`, pairs: `${j[1] / 2} pairs in a row` }[j[0]] || j[0]) : j[0] === 5 ? KINDS[j[1]] : NAMES[j[0]]);
  function beats(a, b, tl, old) {
    if (!tl) return a[0] === b[0] && (a[1] > b[1] || (a[1] === b[1] && a[2] > b[2]));
    if (a[0] === b[0] && a[1] === b[1]) return a[2] > b[2];
    const two = old.every((c) => rk(c) === '2');
    if (two && b[0] === 'single' && (a[0] === 'four' || (a[0] === 'pairs' && a[1] >= 6))) return 'bomb';
    if (two && b[0] === 'pair' && a[0] === 'pairs' && a[1] >= 8) return 'bomb';
    return false;
  }
  function note(cards, check) {
    const tl = check.rules === 'tienlen', J = tl ? tjudge : judge, a = J(cards);
    if (!a) return { ok: false, text: tl ? '✗ Not a play: a run, pairs in a row, or one to four of a kind.' : '✗ Not a play: a single, pair, three or five-card hand.' };
    const what = name(a, tl);
    const label = what[0].toUpperCase() + what.slice(1);
    if (check.must && !cards.includes(check.must)) return { ok: false, text: `${label}, but the first play must include the ${check.must.slice(0, -1).replace('T', '10')}${{ S: '♠', H: '♥', D: '♦', C: '♣' }[check.must.slice(-1)]}.` };
    if (!check.beat) return { ok: true, text: `✓ ${label}: leads.` };
    const b = J(check.beat), won = b && beats(a, b, tl, check.beat);
    if (won === 'bomb') return { ok: true, text: `💣 ${label}: a bomb, it beats the 2s.` };
    return won ? { ok: true, text: `✓ ${label}: beats the ${name(b, tl)}.` }
      : { ok: false, text: `✗ ${label} doesn't beat the ${b ? name(b, tl) : 'last play'}${tl ? '' : `: play ${check.beat.length} card${check.beat.length > 1 ? 's' : ''}, higher`}.` };
  }
  return { note, judge, tjudge };
})();
if (typeof module !== 'undefined') module.exports = BigTwoRules;
else UI.bigtwo = CardTable.screen('bigtwo', { pickNote: (cards, t) => (t.pick?.check ? BigTwoRules.note(cards, t.pick.check) : null) });
