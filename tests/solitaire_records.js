// Exercise the real Solitaire screen with a small jsdom board and local storage.
const { JSDOM } = require('jsdom');
const fs = require('fs');
const assert = require('assert');
const dom = new JSDOM('<main></main><aside></aside>', { url: 'http://localhost', runScripts: 'outside-only' });
const w = dom.window;
w.eval(`
const UI = {};
function load(k) { return JSON.parse(localStorage.getItem(k)); }
function store(k,v) { localStorage.setItem(k, JSON.stringify(v)); }
const Kit = { snap: () => new Map(), glide() {}, callout() {} };
const Cards = { face: () => document.createElement('div'), back: () => document.createElement('div'), suit: () => document.createElement('span') };
function motionOK() { return false; }
` + fs.readFileSync('static/patience.js', 'utf8') + fs.readFileSync('static/games/klondike.js', 'utf8') + '\nwindow.screen = UI.klondike;');
const ctx = { el: (tag, cls, text) => { const e = w.document.createElement(tag); e.className = cls || ''; if (text != null) e.textContent = text; return e; }, player: () => null, sfx() {} };
const screen = w.screen;
screen.mount(w.document.querySelector('main'), w.document.querySelector('aside'));
const view = { board: { f: { S: 0, H: 0, D: 0, C: 0 }, t: Array.from({length: 7}, () => []), stock: 0, waste: [], wasted: 0, draw: 1 }, round: 1, rounds: 1, deal: 42, stage: 'play', playing: true, done: true, moves: 90, rivals: [], left: 100, secs: 100 };
const state = { phase: 'playing', me: { id: 'p' }, klondike: view };
const render = () => screen.render(state, ctx);
const info = () => w.document.querySelector('#klInfo').textContent;
render(); assert.match(info(), /90 moves · best 90/);
view.moves = 100; render(); assert.match(info(), /100 moves · best 90/);
view.moves = 80; render(); assert.match(info(), /80 moves · best 80/);
view.daily = true; view.moves = 95; render(); assert.match(info(), /best 95/);
view.board.draw = 3; view.moves = 110; render(); assert.match(info(), /best 110/);
view.done = false; view.deal = 43; render(); assert.doesNotMatch(info(), /best/);
const toggle = w.document.querySelector('#klMoveCount'); toggle.checked = false; toggle.dispatchEvent(new w.Event('change'));
assert.doesNotMatch(info(), /moves/);
toggle.checked = true; toggle.dispatchEvent(new w.Event('change')); assert.match(info(), /110 moves/);
screen.unmount(); dom.window.close();
console.log('solitaire records: all checks passed');
