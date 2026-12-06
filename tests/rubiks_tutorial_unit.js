// Unit tests for the 7-lesson Rubik's Cube Tutorial Engine (static/games/rubiks-tutorial.js).
const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const { join } = require('node:path');
const vm = require('node:vm');

const store = new Map();
const sandbox = {
  window: {},
  localStorage: {
    getItem: (k) => (store.has(k) ? store.get(k) : null),
    setItem: (k, v) => store.set(k, String(v)),
  },
};
vm.runInNewContext(readFileSync(join(__dirname, '../static/games/rubiks-tutorial.js'), 'utf8'), sandbox);

const T = sandbox.window.RubiksTutorial;
assert(T && Array.isArray(T.LESSONS) && T.LESSONS.length === 7, 'Expected 7 lessons');

// 1. Verify every lesson starts scrambled and solves cleanly via its exact step sequence
for (const lesson of T.LESSONS) {
  const { cubies, steps } = T.buildLessonState(lesson);
  assert.equal(cubies.length, 26, `${lesson.id}: expected 26 cubies`);
  assert(!T.isSolved(cubies), `${lesson.id}: start state must not already be solved`);
  assert(steps.length >= 3, `${lesson.id}: expected >=3 steps`);
  for (const st of steps) {
    assert(T.MOVE_DESCRIPTIONS[st.token], `Missing description for ${st.token}`);
    T.applyMove(cubies, st.axis, st.layer, st.dir);
  }
  assert(T.isSolved(cubies), `${lesson.id}: executing lesson steps must solve the cube!`);
}
console.log('ok   all 7 lessons start non-solved and solve cleanly via their step sequences');

// 2. Verify session workflow: wrong move -> manual reverse recovery -> undo -> completion -> persistence
const s = T.createSession();
assert.equal(s.snapshot().index, 0);
assert.equal(s.snapshot().completedCount, 0);

// Make a wrong move (not D')
const bad = s.applyTurn('x', 1, 1);
assert.equal(bad.status, 'wrong');
assert.equal(bad.snap.wrongMoves, 1);
assert.equal(bad.snap.nextMove, null);

// Manually reverse the wrong move -> recovers cleanly
const rec = s.applyTurn('x', 1, -1);
assert.equal(rec.status, 'recovered');
assert.equal(rec.snap.wrongMoves, 0);
assert.equal(rec.snap.nextMove.token, "D'");

// Make a wrong move and use undo()
s.applyTurn('y', 1, 1);
assert.equal(s.snapshot().wrongMoves, 1);
const u = s.undo();
assert(u && u.snap.wrongMoves === 0);

// Complete all 7 lessons in order
for (let i = 0; i < T.LESSONS.length; i++) {
  s.loadLesson(i);
  const steps = s.snapshot().steps;
  let lastRes = null;
  for (const m of steps) {
    lastRes = s.applyTurn(m.axis, m.layer, m.dir);
  }
  assert.equal(lastRes.status, 'completed', `Lesson ${i + 1} should complete`);
  assert.equal(lastRes.snap.done, true);
}
assert.equal(s.snapshot().completedCount, 7);

// Fresh session remembers all 7 completed lessons from localStorage
const s2 = T.createSession();
assert.equal(s2.snapshot().completedCount, 7);

// Focus toggle works
assert.equal(s2.snapshot().focusEnabled, true);
s2.toggleFocus();
assert.equal(s2.snapshot().focusEnabled, false);

console.log('ok   session wrong-move recovery, undo, 7/7 completion, focus toggle, and localStorage persistence');
console.log('\nall tutorial unit checks ok');
