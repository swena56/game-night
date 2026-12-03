// Feedback #2418: standard button activation works without duplicating pointer presses.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const {JSDOM} = require('jsdom');
const source = fs.readFileSync('static/games/qork.js', 'utf8');
const lines = source.split('\n').filter(line => line.includes("$('qkGo').addEventListener"));
assert.equal(lines.length, 2);
const window = new JSDOM('<button id="qkGo">Yank</button>').window;
const button = window.document.getElementById('qkGo');
let calls = 0;
vm.runInNewContext(lines.join('\n'), {$: () => button, press: () => calls++});
button.dispatchEvent(new window.MouseEvent('pointerdown', {bubbles:true, cancelable:true, detail:1}));
button.dispatchEvent(new window.MouseEvent('click', {bubbles:true, detail:1}));
assert.equal(calls, 1, 'pointerdown and its click produce one reaction');
button.click();
assert.equal(calls, 2, 'standard programmatic or keyboard activation reacts');
console.log('Qork pointer and accessible button activation checks passed');
