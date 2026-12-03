// Exercise the pinball editor's real feedback handlers without a browser or network.
const fs = require('fs');
const vm = require('vm');
const assert = require('assert');
const source = fs.readFileSync('static/pinball-editor.js', 'utf8');
const code = source.slice(source.indexOf('  function feedbackRequestId()'), source.indexOf('  // On the server\'s own device only'));
const ids = ['peSuggestDlg','peSuggest','peSugName','peSugMsg','peSugSend','peSugBy','peFbDlg','peFeedback','peFbMsg','peFbSend','peFbText','peFbTable','peFbKind'];
const nodes = Object.fromEntries(ids.map(id => [id, {value:'', checked:false, disabled:false, textContent:'', showModal(){}}]));
nodes.peFbKind.value = 'bug';
let key = 0, tableVersion = 1, mode = 'fail', release;
const sent = [];
const context = {
  $: id => nodes[id], state:{name:'Test table'},
  toSpec: () => ({items:[1,2,3,4,5,6], version:tableVersion}),
  shareCode: async spec => `code-${spec.version}`,
  crypto:{getRandomValues: bytes => bytes.fill(++key)}, innerWidth:800, innerHeight:600,
  navigator:{userAgent:'test'},
  post: async (_path, body) => {
    sent.push(body);
    if (mode === 'fail') throw Error('Connection lost');
    if (mode === 'wait') return await new Promise(resolve => { release = resolve; });
    return {id:22};
  },
};
vm.createContext(context);
vm.runInContext(code, context);
(async () => {
  nodes.peSuggest.onclick();
  await nodes.peSugSend.onclick();
  assert.match(nodes.peSugMsg.textContent, /Connection lost/);
  const first = sent.at(-1);
  mode = 'ok'; await nodes.peSugSend.onclick();
  assert.strictEqual(sent.at(-1).request_id, first.request_id);
  assert(nodes.peSugSend.disabled);
  nodes.peSuggest.onclick();
  tableVersion = 2; await nodes.peSugSend.onclick();
  assert.notStrictEqual(sent.at(-1).request_id, first.request_id);
  nodes.peSuggest.onclick();
  mode = 'fail'; await nodes.peSugSend.onclick();
  const failedTable = sent.at(-1);
  tableVersion = 3; mode = 'ok'; await nodes.peSugSend.onclick();
  assert.notStrictEqual(sent.at(-1).request_id, failedTable.request_id);

  nodes.peFeedback.onclick();
  nodes.peFbText.value = 'The editor is broken';
  mode = 'fail'; await nodes.peFbSend.onclick();
  const report = sent.at(-1);
  assert.strictEqual(nodes.peFbText.value, 'The editor is broken');
  mode = 'ok'; await nodes.peFbSend.onclick();
  assert.strictEqual(sent.at(-1).request_id, report.request_id);
  assert.strictEqual(nodes.peFbText.value, '');
  nodes.peFeedback.onclick();
  nodes.peFbText.value = 'The editor is broken';
  await nodes.peFbSend.onclick();
  assert.notStrictEqual(sent.at(-1).request_id, report.request_id);
  nodes.peFeedback.onclick();
  nodes.peFbText.value = 'Original issue';
  mode = 'fail'; await nodes.peFbSend.onclick();
  const failedReport = sent.at(-1);
  nodes.peFbText.value = 'Changed issue';
  mode = 'ok'; await nodes.peFbSend.onclick();
  assert.notStrictEqual(sent.at(-1).request_id, failedReport.request_id);

  nodes.peFeedback.onclick();
  nodes.peFbText.value = 'Context should match too';
  mode = 'fail'; await nodes.peFbSend.onclick();
  const contextualReport = sent.at(-1);
  context.innerWidth = 1024;
  mode = 'ok'; await nodes.peFbSend.onclick();
  assert.notStrictEqual(sent.at(-1).request_id, contextualReport.request_id);

  nodes.peFeedback.onclick();
  nodes.peFbText.value = 'Another report';
  mode = 'wait'; const pending = nodes.peFbSend.onclick();
  await Promise.resolve(); await Promise.resolve();
  const before = sent.length;
  nodes.peFeedback.onclick();
  assert(nodes.peFbSend.disabled);
  await nodes.peFbSend.onclick();
  assert.strictEqual(sent.length, before);
  release({id:23}); await pending;
  assert(nodes.peFbSend.disabled);
  console.log('pinball feedback retry checks passed');
})().catch(error => { console.error(error); process.exitCode = 1; });
