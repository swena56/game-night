// Feedback #443: responses belonging to a previous room must not affect the current one.
const assert = require('assert');
const fs = require('fs');
const vm = require('vm');
const source = fs.readFileSync('static/app.js', 'utf8');
const verify = source.slice(source.indexOf('async function verifySeat()'), source.indexOf('\nfunction reconnectSoon()'));
const presence = source.slice(source.indexOf('async function presence()'), source.indexOf('\nsetInterval(presence'));

// What api() throws: only the server's own seat errors end a seat; busy, broken or proxy answers retry.
const ERRORS = {
  seat: () => Object.assign(new Error('Not in this room.'), {network: false, status: 400}),
  room: () => Object.assign(new Error('Room not found.'), {network: false, status: 400}),
  network: () => Object.assign(new Error("Can't reach the server."), {network: true}),
  busy: () => Object.assign(new Error('Too many requests.'), {network: false, status: 429, retryAfter: 5}),
  proxy: () => Object.assign(new Error('Bad response'), {network: false, status: 400}),
  bug: () => Object.assign(new Error('Something went wrong — try again.'), {network: false, status: 500}),
};
async function scenario(method, outcome, switchRoom) {
  let resolve, reject;
  const pending = new Promise((ok, fail) => { resolve = ok; reject = fail; });
  const oldSeat = {room: 'OLD', player: 'one'};
  const newSeat = {room: 'NEW', player: 'two'};
  const calls = {left: 0, reconnect: 0, toast: 0, sent: null};
  const context = {
    session: oldSeat, document: {hidden: false},
    api: (_path, seat) => { calls.sent = seat; return pending; },
    leaveLocal: () => { calls.left++; context.session = null; },
    reconnectSoon: () => { calls.reconnect++; },
    toast: () => { calls.toast++; },
  };
  vm.createContext(context);
  vm.runInContext(verify + '\n' + presence, context);
  const check = context[method]();
  if (switchRoom) context.session = newSeat;
  if (outcome === 'ok') resolve({});
  else reject(ERRORS[outcome]());
  await check;
  assert.strictEqual(calls.sent, oldSeat);
  if (switchRoom) {
    assert.strictEqual(context.session, newSeat);
    assert.deepStrictEqual([calls.left, calls.reconnect, calls.toast], [0, 0, 0]);
  } else if (outcome === 'seat' || outcome === 'room') {
    assert.deepStrictEqual([calls.left, calls.reconnect, calls.toast], [1, 0, 1]);
  } else if (method === 'verifySeat') {
    assert.deepStrictEqual([calls.left, calls.reconnect, calls.toast], [0, 1, 0]);
  } else {
    assert.deepStrictEqual([calls.left, calls.reconnect, calls.toast], [0, 0, 0]);
  }
}
(async () => {
  for (const method of ['presence', 'verifySeat']) {
    for (const outcome of ['ok', ...Object.keys(ERRORS)]) {
      for (const changed of [false, true]) await scenario(method, outcome, changed);
    }
  }
  console.log('Stale presence, seat-error and retryable-error checks passed');
})().catch(e => { console.error(e); process.exitCode = 1; });
