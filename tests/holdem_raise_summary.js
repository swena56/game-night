const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const { JSDOM } = require('jsdom');

async function run() {
  const dom = new JSDOM('<div id="main"></div><div id="side"></div>');
  const document = dom.window.document;
  const context = { UI: {}, document, performance, Cards: { face: () => document.createElement('span') },
    setTimeout, clearTimeout, motionOK: () => false };
  vm.createContext(context);
  vm.runInContext(fs.readFileSync('static/games/holdem.js', 'utf8'), context);
  const actions = [];
  let reply;
  const ctx = {
    myTurn: true, el: (tag, cls, text) => Object.assign(document.createElement(tag), { className: cls || '', textContent: text ?? '' }),
    player: id => ({ id, name: id }), sfx() {}, act: (...args) => actions.push(args), quiet() {},
    ask: () => new Promise((resolve) => { reply = resolve; }),
  };
  const game = context.UI.holdem;
  const $ = id => document.getElementById(id);
  game.mount($('main'), $('side'));
  const h = { actionKey: '1', canRaise: true, stage: 'flop', hand: 1, board: [], pot: 140,
    seats: [{ id: 'a', chips: 200, bet: 40, inHand: true }], blinds: [10, 20], pace: 3, curBet: 100,
    shown: {}, result: '', runout: null, history: [], myCards: [], toCall: 60, minRaise: 160,
    minFullRaise: 160, maxRaise: 240, myBet: 40 };
  const state = { phase: 'playing', me: { id: 'a' }, turn: 'a', holdem: h, settings: {} };
  game.render(state, ctx);
  assert.match($('heRaiseSummary').textContent, /To call 60.*Min. raise 160.*200 behind/);
  assert.equal($('heRaisePanel').hidden, true);
  $('heRaise').click();
  assert.equal($('heRaisePanel').hidden, false);
  $('heEntry').value = '159';
  $('heEntry').oninput();
  assert.equal($('heRaise').disabled, true);
  $('heEntry').value = '181';
  $('heEntry').oninput();
  assert.equal($('heAmount').value, '181');
  document.querySelector('[data-p="all"]').click();
  assert.match($('heRaiseSummary').textContent, /0 behind/);
  $('heRaise').click();
  assert.equal(actions.length, 0);
  reply(false);
  await new Promise(setImmediate);
  $('heRaise').click();
  reply(true);
  await new Promise(setImmediate);
  assert.equal(actions[0][0], 'allin');
  assert.equal(actions[0][1].pokerTurn, '1');
  assert.equal($('heCall').disabled, true);
  Object.assign(h, { actionKey: '2', canRaise: false, maxRaise: 101, minRaise: 101, toCall: 61 });
  game.render(state, ctx);
  assert.equal($('heRaise').hidden, true);
  $('heCall').click();
  assert.equal(actions.length, 1);
  h.actionKey = '3';
  game.render(state, ctx);
  reply(true);
  await new Promise(setImmediate);
  assert.equal(actions.length, 1, 'An all-in confirmation expires when the turn changes');
  $('heCall').click();
  reply(true);
  await new Promise(setImmediate);
  assert.equal(actions[1][0], 'call');
  assert.equal(actions[1][1].pokerTurn, '3');
  console.log('Hold’em betting control checks passed');
}

run().catch((error) => { console.error(error); process.exitCode = 1; });
