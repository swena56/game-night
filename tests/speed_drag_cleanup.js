// Feedback #2410: unmount cancels both pending and active card drags.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const source = fs.readFileSync('static/games/speed.js', 'utf8');
const code = source.slice(source.indexOf('  function unmount()'), source.indexOf('  const live ='));
function run(moveFirst) {
  const listeners = new Map();
  let removed = 0;
  const context = {
    drag: null, stopDrag: null, tickTimer: 1, dragged: false, chosen: null,
    clearInterval() {}, live: () => true, paint() {},
    face: () => ({style: {}, remove() { removed++; }}),
    document: {body: {append() {}}, elementFromPoint: () => null},
    $: () => ({classList: {toggle() {}, remove() {}}}),
    addEventListener: (name, fn) => listeners.set(name, fn),
    removeEventListener: (name, fn) => { if (listeners.get(name) === fn) listeners.delete(name); },
    setTimeout,
  };
  vm.createContext(context);
  vm.runInContext(code, context);
  context.startDrag({button:0, clientX:0, clientY:0, currentTarget:{getBoundingClientRect:() => ({left:0, top:0})}}, 'AS');
  assert.equal(listeners.size, 3);
  if (moveFirst) listeners.get('pointermove')({clientX:20, clientY:0});
  context.unmount();
  assert.equal(listeners.size, 0);
  assert.equal(context.drag, null);
  assert.equal(removed, moveFirst ? 1 : 0);
}
run(false);
run(true);
console.log('Speed pending and active drag cleanup checks passed');
