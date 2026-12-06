// Check the shared board's sizing calculations at phone and rotated phone sizes.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const { JSDOM } = require('jsdom');
const dom = new JSDOM('<main></main><aside></aside>', { url: 'http://localhost', runScripts: 'outside-only' });
const w = dom.window;
let width = 465, height = 916, landscape = false;
Object.defineProperty(w, 'innerHeight', { get: () => height });
w.matchMedia = () => ({ matches: landscape });
Object.defineProperty(w.HTMLElement.prototype, 'clientWidth', { get() { return this.id === 'klRoot' ? width : 0; } });
Object.defineProperty(w.HTMLElement.prototype, 'offsetHeight', { get() { return this.id === 'klTools' ? 48 : this.id === 'klNote' ? 20 : 0; } });
w.HTMLElement.prototype.getBoundingClientRect = function () { return { top: this.id === 'klRoot' ? 60 : this.id === 'klTab' ? (landscape ? 190 : 200) : 0 }; };
w.eval(`
const UI = {};
function load() { return null; } function store() {}
const Kit = { snap: () => new Map(), glide() {}, callout() {} };
const Cards = { face: () => Object.assign(document.createElement('div'), { className: 'pc' }), back: () => Object.assign(document.createElement('div'), { className: 'pc' }), suit: () => document.createElement('span') };
function motionOK() { return false; }
` + fs.readFileSync('static/patience.js', 'utf8') + fs.readFileSync('static/games/klondike.js', 'utf8') + '\nwindow.game = UI.klondike;');
const ctx = { el: (tag, cls, text) => { const el = w.document.createElement(tag); el.className = cls || ''; if (text != null) el.textContent = text; return el; }, player: () => null, sfx() {} };
w.game.mount(w.document.querySelector('main'), w.document.querySelector('aside'));
const board = { f: { S: 0, H: 0, D: 0, C: 0 }, t: Array.from({ length: 7 }, () => ['??', 'AS']), stock: 24, waste: [], wasted: 0, draw: 1 };
w.game.render({ phase: 'playing', me: { id: 'p' }, klondike: { board, round: 1, rounds: 1, deal: 42, stage: 'play', playing: true, rivals: [], left: 100, secs: 100 } }, ctx);
const root = w.document.querySelector('#klRoot'), tab = w.document.querySelector('#klTab');
const portraitWidth = parseFloat(root.style.getPropertyValue('--ptw'));
assert.ok(portraitWidth * 7 + parseFloat(root.style.getPropertyValue('--gap')) * 6 <= width);
assert.ok(parseFloat(tab.style.minHeight) >= 600, 'portrait tableau fills available height');
width = 896; height = 485; landscape = true;
w.dispatchEvent(new w.Event('resize'));
const landscapeWidth = parseFloat(root.style.getPropertyValue('--ptw'));
assert.ok(landscapeWidth <= Math.floor((height - 60 - 125) / 3.5), 'landscape cards fit the shorter viewport');
assert.ok(parseFloat(tab.style.minHeight) + 190 + 84 <= height, 'landscape controls fit below tableau');
// #2530: klondike.css moves the top row to the sides (.pt-top display: contents): the tableau shares the width with
// three card columns, and the cards come out bigger than in portrait
const sideStyle = w.document.createElement('style');
sideStyle.textContent = '#klTop { display: contents; }';
w.document.head.append(sideStyle);
w.dispatchEvent(new w.Event('resize'));
const sideWidth = parseFloat(root.style.getPropertyValue('--ptw')), sideGap = parseFloat(root.style.getPropertyValue('--gap'));
assert.ok(sideWidth * 10 + sideGap * 11.5 <= width, `side layout: tableau + side columns fit the width (${sideWidth}px cards)`);
assert.ok(sideWidth > portraitWidth, 'side layout: bigger cards than portrait');
assert.ok(sideWidth * 1.4 * 2 + 110 <= height - 60 - 80, 'side layout: foundations 2 × 2 and the tools fit the height');
w.game.unmount(); dom.window.close();
console.log('solitaire layout: all checks passed');
