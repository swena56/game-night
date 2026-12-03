// Feedback #425: a canceled aim gesture must not stop an earlier putt's replay.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const src = fs.readFileSync('static/games/putt.js', 'utf8');
const down = src.slice(src.indexOf("    stage.addEventListener('pointerdown', (e) => {"), src.indexOf("    stage.addEventListener('pointermove', (e) => {"));
const cancelStart = src.indexOf("    stage.addEventListener('pointercancel', (e) => { pts.delete");
const cancel = src.slice(cancelStart, src.indexOf('\n', cancelStart));
assert.ok(down.includes('onBall') && cancel.includes('aim = null'));
const handlers = {};
const current = {id: 11}, queued = [{id: 12}];
const power = {hidden: false};
const context = {
  stage: {addEventListener: (name, handler) => { handlers[name] = handler; }, setPointerCapture() {}},
  pts: new Map(), gl: null, aim: null, gest: null, anim: current, queue: queued,
  $: () => power, myTurn: () => true, cameraHeld: () => false, coarse: () => false,
  performance: {now: () => 1000},
};
vm.createContext(context);
vm.runInContext(down + '\n' + cancel, context);
handlers.pointerdown({target:{closest: () => null}, pointerId:1, clientX:30, clientY:30, button:0, shiftKey:false});
assert.ok(context.aim, 'touching the ball starts aiming');
handlers.pointercancel({pointerId:1});
assert.equal(context.aim, null);
assert.equal(context.pts.size, 0);
assert.equal(context.anim, current, 'the rolling shot is retained');
assert.equal(context.queue, queued, 'queued shots are retained');
assert.deepEqual(context.queue, [{id:12}]);
console.log('Putt canceled aim preserves current and queued replay');
