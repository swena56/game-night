// Feedback #2372: the required sequence and the next die stay clear at every stage.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const { JSDOM } = require('jsdom');
const document = new JSDOM('<div id="main"></div><div id="side"></div>').window.document;
const context = { UI: {}, document, Dice: { PIPS: {}, die: (n, cls = '', tag = 'span') => Object.assign(document.createElement(tag), { className: cls, textContent: String(n) }), roll() {} }, Kit: {}, setTimeout };
vm.createContext(context); vm.runInContext(fs.readFileSync('static/games/shipcrew.js', 'utf8'), context);
const game = context.UI.shipcrew;
const ctx = { myTurn: true, act() {}, el: (tag, cls, text) => Object.assign(document.createElement(tag), { className: cls || '', textContent: text ?? '' }), player: id => ({ name: id, color: 'red' }) };
game.mount(document.getElementById('main'), document.getElementById('side'));
const sc = { round: 1, rounds: 3, found: [], free: [], loaded: false, rolls: 0, maxRolls: 3, seats: ['A', 'B'], scores: {}, parrots: [], solo: false, pot: null };
const state = { phase: 'playing', turn: 'A', me: { id: 'A' }, shipcrew: sc };
for (const [found, next, value] of [[[], 'Ship', 6], [[6], 'Captain', 5], [[6, 5], 'Crew', 4]]) {
  sc.found = found; game.render(state, ctx);
  assert.match(document.getElementById('scLabel').textContent, new RegExp(`Next: ${next} \\(${value}\\).*Cargo scores only after`));
  assert.equal(document.querySelector('.crew-slot.next').getAttribute('aria-label'), `${next}, ${value}, needed next`);
}
sc.found = [6, 5, 4]; sc.loaded = true; sc.free = [4, 6]; game.render(state, ctx);
assert.equal(document.querySelector('.crew-slot.next'), null);
assert.match(document.getElementById('scLabel').textContent, /All three secured. Cargo: 10/);
assert.match(document.querySelector('.crew-sequence').textContent, /Ship 6.*Captain 5.*Crew 4/);
sc.potResult = { round: 1, pot: 5, carryIn: 2, antes: { A: 1, B: 1 }, cargo: { A: 8, B: 8 }, winners: ['A', 'B'], payouts: {}, remainder: 5, carried: true, coins: { A: 9, B: 8 } };
game.render(state, ctx);
const recap = document.getElementById('scPotResult');
assert.equal(recap.hidden, false);
assert.match(recap.textContent, /Carry in: 2.*Antes: A 1.*Cargo: A 8.*Tied best cargo: A, B.*Payouts: none.*Carried: 5.*Coins after payout: A 9/s);
console.log('Ship Captain Crew sequence checks passed');
