// Feedback #652: Kindred dims dangerous gifts (3+ rival points) when room Hints are on.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const { JSDOM } = require('jsdom');

const src = fs.readFileSync('static/games/kindred.js', 'utf8');
const dom = new JSDOM('<div id="main"></div><div id="side"></div>');
const doc = dom.window.document;
const context = {
  document: doc,
  UI: {},
  gridKeys: () => {},
  standingsCard: () => {},
  Kit: { flyText: () => {} },
};
vm.createContext(context);
vm.runInContext(src, context);

const mod = context.UI.kindred;
const ctx = {
  myTurn: true,
  el: (tag, cls, text) => Object.assign(doc.createElement(tag), { className: cls || '', textContent: text ?? '' }),
  player: (id) => ({ id, name: id === 'p1' ? 'Alice' : 'Bob' }),
  act: (type, a) => ({ type, ...a }),
  quiet: () => {},
  ask: async () => false,
  toast: () => {},
};
mod.mount(doc.getElementById('main'), doc.getElementById('side'));

// Row 0 has three pieces: 0, 2, 4 (all small, plain; 2 is moon, 0 & 4 are sun; 4 is square).
// Giving piece 0 (small sun round plain) completes row 0: 4 small (2) + 4 plain (2) + 3 sun (1) + 3 round (1) = 6 pts (>= 3, dangerous!).
// Giving piece 11 (big moon square starred) completes row 0: 3 small (1) + 2 moon/sun (0) + 2 square/round (0) + 3 plain (1) = 2 pts (< 3, safe from dimming!).
const board = Array(16).fill(null);
board[0] = 0b0000;
board[1] = 0b0010;
board[2] = 0b0100;
// Replace board[0] with 1 so piece 0 is in pool:
board[0] = 0b0001; // big sun round plain -> row 0 has 1, 2, 4.
// With piece 0: small(3)->1, sun(3)->1, round(3)->1, plain(4)->2 => 5 pts!
// With piece 15 (big moon square starred): big(2)->0, moon(2)->0, square(2)->0, plain(3)->1 => 1 pt!
const state = {
  phase: 'playing',
  turn: 'p1',
  hintsOk: true,
  kindred: {
    board,
    hand: null,
    pool: [0, 15],
    stage: 'give',
    seats: ['p1', 'p2'],
    me: 0,
    scores: [0, 0],
    round: 0,
    rounds: 2,
    variant: 'classic',
    last: null,
    bonus: null,
    scored: [],
    lines: [[0, 1, 2, 3]],
    standings: null,
  },
};

mod.render(state, ctx);
let btns = [...doc.querySelectorAll('#knPool .kn-pp')];
assert.equal(btns.length, 2);
assert.ok(btns[0].classList.contains('danger'), '5-pt gift should be dimmed when Hints are on');
assert.ok(btns[0].getAttribute('aria-label').includes('risky (+5 for rival)'));
assert.ok(!btns[1].classList.contains('danger'), '1-pt gift should not be dimmed');

state.hintsOk = false;
mod.render(state, ctx);
btns = [...doc.querySelectorAll('#knPool .kn-pp')];
assert.ok(!btns[0].classList.contains('danger'), 'no dimming when Hints are off');
assert.ok(!btns[1].classList.contains('danger'));

// Feedback #2395: the symbols, full trait labels and recipient are available without color.
assert.match(btns[0].getAttribute('aria-label'), /small sun round plain.*Bob will place/);
assert.match(btns[1].getAttribute('aria-label'), /big moon square starred.*Bob will place/);
assert.equal(btns[0].querySelector('svg text').textContent, '☀');
assert.equal(btns[1].querySelector('svg text').textContent, '☾');
assert.match(doc.getElementById('knAnnounce').textContent, /Bob will place/);
assert.match(doc.getElementById('side').textContent, /Piece key:.*sun.*moon/);
ctx.myTurn = false;
mod.render(state, ctx);
assert.match(doc.getElementById('knAnnounce').textContent, /Alice is choosing a piece for Bob to place/);

console.log('Kindred dangerous-gift hints checks passed');
