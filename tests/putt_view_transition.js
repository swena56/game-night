// Switching views cancels an unfinished gesture without changing shot history.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const src = fs.readFileSync('static/games/putt.js', 'utf8');
const start = src.indexOf('    const applyView = () => {');
const end = src.indexOf("    $('ppPrefsBtn').onclick", start);
assert(start >= 0 && end > start);
const power = { hidden: false }, cam = {};
const released = [], old = { dispose() { this.disposed = true; } };
const history = [{ id: 1 }];
const c = {
  stage: { isConnected: true, hasPointerCapture: () => true, releasePointerCapture: id => released.push(id) },
  pts: new Map([[7, {}]]), aim: {}, gest: {}, lastTap: {}, gl: old, flat: null,
  view2d: true, webglReady: true, holeKey: 'hole', history,
  $: id => id === 'ppPower' ? power : cam,
  make2d: () => ({ kind: 'flat' }), make3d: () => ({ kind: '3d' }), syncPrefsUI() {},
};
vm.createContext(c);
vm.runInContext(src.slice(start, end) + '\nglobalThis.switchView = applyView;', c);
c.switchView();
assert.deepEqual(released, [7]);
assert.equal(c.pts.size, 0); assert.equal(c.aim, null); assert.equal(c.gest, null); assert.equal(c.lastTap, null);
assert.equal(power.hidden, true); assert(old.disposed); assert.equal(c.flat.kind, 'flat'); assert.equal(c.history, history);
console.log('Putt view switch cancels pointer gesture and retains history');
