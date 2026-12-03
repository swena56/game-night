// Exercise the admin page's real event handlers with a minimal DOM and mocked HTTP.
const fs = require('fs');
const vm = require('vm');
const assert = require('assert');
const html = fs.readFileSync('static/admin.html', 'utf8');
const script = html.split('<script>')[1].split('</script>')[0];

class Element {
  constructor(tag = 'div') { this.tagName = tag; this.children = []; this.value = ''; this.style = {}; this.dataset = {}; }
  append(...nodes) { for (const node of nodes) this.children.push(...(node?.fragment ? node.children : [node])); }
  replaceChildren(...nodes) { this.children = []; this.append(...nodes); }
  setAttribute() {}
  addEventListener() {}
  focus() {}
  get options() { return this.children; }
  get childElementCount() { return this.children.length; }
  get firstChild() { return this.children[0]; }
}
const nodes = {};
for (const match of html.matchAll(/\bid="([^"]+)"/g)) nodes[match[1]] = new Element();
Object.assign(nodes.fStatus, {value:'open'});
Object.assign(nodes.fPriority, {value:'any'});
Object.assign(nodes.fGame, {value:'*'});
Object.assign(nodes.sort, {value:'new'});
const bulk = [...html.matchAll(/data-bulk='([^']+)'/g)].map(match => {
  const button = new Element('button'); button.dataset.bulk = match[1]; return button;
});
const controls = [...bulk, nodes.bulkPriority, nodes.copy];
let timer = null;
let failUpdate = false, deferLoads = false, deferJobs = false;
const pendingLoads = [], pendingJobs = [];
const updates = [];
const items = Array.from({length:120}, (_, n) => ({id:n+1, at:1700000000, status:'open', kind:'bug', text:`report ${n+1}`, context:{}}));
const context = {
  document: {
    getElementById: id => nodes[id], createElement: tag => new Element(tag),
    createDocumentFragment: () => Object.assign(new Element(), {fragment:true}),
    querySelectorAll: selector => selector === '[data-bulk]' ? bulk : controls,
    addEventListener() {}, hidden:false,
  },
  Option: function(label, value) { const option = new Element('option'); option.textContent = label; option.value = value; return option; },
  fetch: async (url, options) => {
    if (url === '/api/admin/feedback') {
      if (deferLoads) return await new Promise(resolve => pendingLoads.push(resolve));
      return {ok:true, json:async()=>({items, remote:false})};
    }
    if (url === '/api/admin/logout') return {ok:true, json:async()=>({})};
    if (url === '/api/admin/implement') {
      if (deferJobs) return await new Promise(resolve => pendingJobs.push(resolve));
      return {ok:false, status:404, json:async()=>({})};
    }
    if (url === '/api/admin/feedback/update') {
      const update = JSON.parse(options.body);
      updates.push(update);
      if (!failUpdate) for (const item of items) if (update.ids.includes(item.id)) Object.assign(item, {status:update.status});
      return {ok:!failUpdate, status:failUpdate ? 500 : 200, json:async()=>failUpdate ? {error:'Try again'} : {ok:true}};
    }
    throw Error(`Unexpected request ${url}`);
  },
  setTimeout: callback => { timer = callback; return 1; }, clearTimeout: () => { timer = null; },
  confirm: () => true, console, URL, Date,
};
vm.createContext(context);
vm.runInContext(script, context);
const flush = () => new Promise(resolve => setImmediate(resolve));
(async () => {
  await flush(); await flush();
  assert.strictEqual(nodes.list.children.length, 50);
  assert.match(nodes.matches.textContent, /120 matching reports · 50 shown/);
  nodes.all.checked = true; nodes.all.onchange();
  assert.strictEqual(nodes.picked.textContent, '50 selected');
  nodes.showMore.onclick();
  assert.strictEqual(nodes.list.children.length, 100);
  assert.strictEqual(nodes.picked.textContent, '50 selected');
  failUpdate = true;
  bulk.find(b => JSON.parse(b.dataset.bulk).status === 'done').onclick();
  await flush(); await flush();
  assert.strictEqual(updates.length, 1);
  assert.strictEqual(updates[0].ids.length, 50);
  assert.match(nodes.message.textContent, /Try again/);
  assert.strictEqual(nodes.picked.textContent, '50 selected');
  failUpdate = false;
  bulk.find(b => JSON.parse(b.dataset.bulk).status === 'done').onclick();
  await flush(); await flush();
  assert.strictEqual(updates.length, 2);
  assert.strictEqual(items.filter(i => i.status === 'done').length, 50);
  assert.strictEqual(nodes.list.children.length, 70);
  assert.match(nodes.matches.textContent, /70 matching reports · 70 shown/);
  assert.strictEqual(nodes.picked.textContent, 'Select all shown');
  nodes.search.value = '#1'; nodes.search.oninput();
  assert(nodes.all.disabled && nodes.copy.disabled && nodes.showMore.disabled);
  assert(timer); timer();
  assert.strictEqual(nodes.list.children.length, 1);
  assert.match(nodes.matches.textContent, /1 matching report · 1 shown/);
  nodes.resetFilters.onclick();
  deferLoads = true; deferJobs = true;
  const oldRefresh = nodes.refresh.onclick(), newRefresh = nodes.refresh.onclick();
  assert.strictEqual(pendingLoads.length, 2);
  pendingLoads[1]({ok:true, json:async()=>({items:items.slice(0, 10), remote:true})});
  await newRefresh;
  assert.strictEqual(pendingJobs.length, 1);
  assert.match(nodes.matches.textContent, /10 matching reports/);
  pendingLoads[0]({ok:true, json:async()=>({items, remote:true})});
  await oldRefresh;
  assert.match(nodes.matches.textContent, /10 matching reports/);
  const newerJobs = vm.runInContext('loadJobs()', context);
  assert.strictEqual(pendingJobs.length, 2);
  pendingJobs[1]({ok:true, json:async()=>({jobs:{}, server:{stale:[]}})});
  await newerJobs;
  pendingJobs[0]({ok:true, json:async()=>({jobs:{}, server:{stale:['old.py'], cant:'test'}})});
  await flush(); await flush();
  assert.strictEqual(nodes.restartBox.children.length, 0);
  const pendingJob = vm.runInContext('loadJobs()', context);
  pendingLoads.length = 0;
  const pending = nodes.refresh.onclick();
  await nodes.signOut.onclick();
  pendingJobs[2]({ok:true, json:async()=>({jobs:{}, server:{stale:['changed.py'], cant:'test'}})});
  await pendingJob;
  assert.strictEqual(nodes.restartBox.children.length, 0);
  assert.strictEqual(timer, null);
  pendingLoads[0]({ok:true, json:async()=>({items, remote:true})});
  await pending;
  assert.strictEqual(nodes.tool.hidden, true);
  assert.strictEqual(nodes.login.hidden, false);
  assert.strictEqual(nodes.list.children.length, 0);
  console.log('feedback admin interaction checks passed');
})().catch(error => { console.error(error); process.exitCode = 1; });
