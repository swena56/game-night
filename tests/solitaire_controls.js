// Drive the real Solitaire screen to check quick moves and keyboard shortcuts.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const { JSDOM } = require('jsdom');
const dom = new JSDOM('<main></main><aside></aside>', { url: 'http://localhost', runScripts: 'outside-only' });
const w = dom.window;
w.eval(`
const UI = {}; function load(){return null} function store(){} function motionOK(){return false}
const Kit = { snap: () => new Map(), glide(){}, callout(){} };
const Cards = { face: () => Object.assign(document.createElement('div'), {className:'pc'}), back: () => Object.assign(document.createElement('div'), {className:'pc'}), suit: () => document.createElement('span') };
` + fs.readFileSync('static/patience.js', 'utf8') + fs.readFileSync('static/games/klondike.js', 'utf8') + '\nwindow.game = UI.klondike;');
const calls = [];
const ctx = { el: (tag, cls, text) => { const e = w.document.createElement(tag); e.className = cls || ''; if (text != null) e.textContent = text; return e; }, player: () => null, sfx() {}, act: (type, data) => { calls.push({type, data}); return Promise.resolve(); } };
w.game.mount(w.document.querySelector('main'), w.document.querySelector('aside'));
const b = { f: { S: 0, H: 2, D: 0, C: 0 }, t: [['3H'], ['4S'], [], [], [], [], []], stock: 24, waste: [], wasted: 0, draw: 1 };
const v = { board: b, round: 1, rounds: 1, deal: 42, stage: 'play', playing: true, done: false, undo: true, rivals: [], left: 100, secs: 100 };
const state = { phase: 'playing', hintsOk: true, me: { id: 'p' }, klondike: v };
const render = () => w.game.render(state, ctx);
const tap = (node) => { for (const type of ['pointerdown', 'pointerup']) node.dispatchEvent(new w.MouseEvent(type, { bubbles: true, cancelable: true })); };
(async () => {
  render();
  assert.match(w.document.querySelector('.pt-stock').getAttribute('aria-label'), /24 cards, draw 1, pass 1/);
  assert.match(w.document.querySelector('#klNote').textContent, /Draw 1 · pass 1 · stock 24 · waste 0/);
  let card = w.document.querySelector('.pc[data-pile="t0"]');
  tap(card); tap(card);
  assert.equal(calls[0].data.dst, 't1', 'unsafe card prefers tableau');
  await new Promise(setImmediate);
  b.t[1] = []; v.deal++; render(); calls.length = 0;
  card = w.document.querySelector('.pc[data-pile="t0"]'); tap(card); tap(card);
  assert.equal(calls.length, 0, 'unsafe card is not automatically sent home');
  tap(card); tap(w.document.querySelector('.pt-found[data-pile="f1"] .pc:last-child'));
  assert.equal(calls[0].data.dst, 'f', 'explicit move home remains available');
  await new Promise(setImmediate); calls.length = 0;
  for (const key of [' ', 'z', 'h']) {
    w.document.body.dispatchEvent(new w.KeyboardEvent('keydown', { key, bubbles: true, cancelable: true }));
    await new Promise(setImmediate);
  }
  assert.deepEqual(calls.map(c => c.type), ['draw', 'undo', 'hint']);
  assert.match(w.document.querySelector('#klDealCode').textContent, /^K1-1-43$/);
  b.waste = ['QH']; b.wasted = 1; b.passes = 1; render();
  assert.equal(w.document.querySelector('.pt-waste .pc').getAttribute('aria-label'), 'Top waste card: queen of hearts');
  assert.match(w.document.querySelector('#klNote').textContent, /pass 2 · stock 24 · waste 1/);
  v.gained = { p: 9 }; v.hints = 2; render();
  assert.match(w.document.querySelector('#klNote').textContent, /9 points · 💡 2 hints/);
  w.game.unmount(); dom.window.close();
  console.log('solitaire controls: all checks passed');
})().catch(e => { console.error(e); process.exitCode = 1; dom.window.close(); });
