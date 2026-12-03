// Run with node tests/feedback_submit.js. Exercise the real report form without a browser or server.
const assert = require('assert');
const fs = require('fs');
const vm = require('vm');
const source = fs.readFileSync('static/app.js', 'utf8');
const form = source.slice(source.indexOf('function newFeedbackRequestId('), source.indexOf('\nconst logHasEntries'));

function element(tag) {
  return {tag, children: [], style: {}, value: '', checked: false,
    append(...children) { this.children.push(...children); }, setAttribute() {}, focus() {},
    querySelector(selector) {
      if (selector !== 'input[name=reportKind]:checked') throw Error(selector);
      const find = node => {
        if (node && typeof node === 'object') {
          if (node.name === 'reportKind' && node.checked) return node;
          for (const child of node.children || []) { const match = find(child); if (match) return match; }
        }
      };
      return find(this);
    }};
}
async function run(failSend, retry = false, editRetry = false, hasCrypto = true, editDetails = false) {
  const calls = [], messages = [], drafts = [];
  let asks = 0, key = 0;
  const context = {
    crypto: hasCrypto ? {getRandomValues: bytes => bytes.fill(++key)} : undefined,
    S: null, el: element, matchMedia: () => ({matches: true}),
    $: () => ({value: 'Player'}), reportContext: () => ({ua: 'test'}),
    ask: async (_message, {body}) => {
      asks++;
      const text = body.children.find(e => e && e.id === 'reportText');
      const details = body.children.find(e => e && e.children?.[0]?.id === 'reportDetails');
      if (asks === 1) text.value = 'The game stopped responding';
      if (asks === 2 && editRetry) text.value = 'A different report';
      if (asks === 2 && editDetails) details.children[0].checked = false;
      drafts.push(text.value);
      return asks === 1 || (asks === 2 && retry);
    },
    api: async (_path, body) => { calls.push(body); if (failSend && (!retry || calls.length === 1)) throw Error('Network unavailable'); return {id: 17}; },
    load: () => [], store: () => { if (!failSend) throw Error('Local storage failed'); },
    toast: message => messages.push(message), console: {warn() {}},
  };
  vm.createContext(context);
  vm.runInContext(form, context);
  await context.reportForm('bug', {game: {id:'test', name:'Test'}, gameContext: {game:'test'}});
  return {calls, messages, drafts, asks};
}
(async () => {
  const success = await run(false);
  assert.strictEqual(success.calls.length, 1);
  assert.strictEqual(success.asks, 1);
  assert.match(success.messages[0], /#17 sent/);
  const failure = await run(true);
  assert.strictEqual(failure.calls.length, 1);
  assert.strictEqual(failure.asks, 2);
  assert.strictEqual(failure.drafts[1], 'The game stopped responding');
  assert.match(failure.messages[0], /Network unavailable/);
  const retried = await run(true, true);
  assert.strictEqual(retried.calls.length, 2);
  assert.match(retried.calls[0].request_id, /^[0-9a-f]{32}$/);
  assert.strictEqual(retried.calls[0].request_id, retried.calls[1].request_id);
  assert.match(retried.messages.at(-1), /#17 sent/);
  const edited = await run(true, true, true);
  assert.notStrictEqual(edited.calls[0].request_id, edited.calls[1].request_id);
  const detailsEdited = await run(true, true, false, true, true);
  assert.notDeepStrictEqual(detailsEdited.calls[0].context, detailsEdited.calls[1].context);
  assert.notStrictEqual(detailsEdited.calls[0].request_id, detailsEdited.calls[1].request_id);
  const oldBrowser = await run(false, false, false, false);
  assert.strictEqual(oldBrowser.calls[0].request_id, undefined);
  assert.match(oldBrowser.messages[0], /#17 sent/);
  console.log('feedback submission checks passed');
})().catch(error => { console.error(error); process.exitCode = 1; });
