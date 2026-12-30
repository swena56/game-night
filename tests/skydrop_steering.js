// Feedback #283: rapid drag reversals deliver the latest steering, and release centers it.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const source = fs.readFileSync('static/games/skydrop.js', 'utf8');
const functions = source.slice(source.indexOf('  function steerFrom(e)'), source.indexOf('  function jump()'));
let now = 100, nextTimer = 0;
const timers = new Map(), sent = [];
const stick = {hidden:true, style:{}, firstElementChild:{style:{}}, classList:{toggle(){}}};
let tube = false;
const context = {
  stage:{getBoundingClientRect:() => ({left:0, top:0})},
  drag:{x:0,y:0}, $:() => stick, sx:0, sz:0, sentAt:0,
  S:{phase:'playing', paused:false}, tubeRun:() => tube, ctx:{input: value => sent.push(value)},
  performance:{now:() => now}, keys:new Set(),
  setTimeout:fn => { const id=++nextTimer; timers.set(id,fn); return id; },
  clearTimeout:id => timers.delete(id),
};
vm.createContext(context);
vm.runInContext(functions + '\nthis.center = () => keySteer();', context);
context.steerFrom({clientX:30,clientY:0});
assert.equal(sent.at(-1).sx, 1);
now += 5;
context.steerFrom({clientX:-30,clientY:0});
assert.equal(sent.length, 1, 'updates within the throttle window are delayed');
assert.equal(timers.size, 1);
now += 33;
[...timers.values()].at(-1)();
assert.equal(sent.at(-1).sx, -1, 'the newest reversal is sent');
context.center();
assert.equal(sent.at(-1).sx, 0);
assert.equal(sent.at(-1).sz, 0);
// #1992 Tube Runner: holding S (or ↓) with → still turns at full speed; #1991 the stick ignores up/down
tube = true; now += 100;
context.keys.add('ArrowRight'); context.keys.add('KeyS');
context.center();
assert.equal(sent.at(-1).sx, 1, 'tube: a diagonal key pair still turns at full speed');
assert.equal(sent.at(-1).sz, 0);
context.keys.clear(); now += 100;
context.drag = {x:0, y:0};
context.steerFrom({clientX:20, clientY:25});
assert.equal(sent.at(-1).sz, 0, 'tube: the stick is a left-right bar');
assert.ok(sent.at(-1).sx > .6, 'tube: horizontal drag keeps its full reach');
now += 100;
context.drag = {x: 0, y: 100};
context.steerFrom({clientX: 30, clientY: 100});
now += 100;
context.steerFrom({clientX: 30, clientY: 15});
assert.equal(sent.at(-1).sx, 1, 'tube: an upward jump swipe keeps the current turn at full strength');
assert.equal(sent.at(-1).sz, 0);
console.log('Sky Drop steering throttle and release checks passed');
