// Check the actual admin filtering, batching, and bulk-selection code without a browser.
const fs = require('fs');
const vm = require('vm');
const assert = require('assert');
const html = fs.readFileSync('static/admin.html', 'utf8');
const code = html.slice(html.indexOf('    const repeatKey'), html.indexOf('    function card(i)'));
const nodes = {};
for (const id of ['fStatus','fKind','fPriority','fGame','sort','search','picked','all','counts','list','matches','showMore']) {
  nodes[id] = {value:'', textContent:'', children:[], replaceChildren(...c) {this.children = c;}};
}
Object.assign(nodes.fStatus, {value:'open'});
Object.assign(nodes.fPriority, {value:'any'});
Object.assign(nodes.fGame, {value:'*'});
Object.assign(nodes.sort, {value:'new'});
const controls = [{}, {}];
const context = {
  $: id => nodes[id],
  items: Array.from({length:120}, (_, n) => ({id:n+1, status:'open', kind:'bug', text:`report ${n+1}`, context:{}})),
  picked:new Set(), drafts:new Map(), logs:new Map(), visibleLimit:50, PAGE_SIZE:50, searchPending:false,
  PRIORITIES:[['high'],[''],['low'],['none']], gameOf:i=>i.context?.game || '', needsCheck:()=>false,
  document:{querySelectorAll:()=>controls, createDocumentFragment:()=>({children:[],append(...c){this.children.push(...c)}})},
  el:(_tag,_class,text)=>({text}), card:i=>({id:i.id}), placeLog(){}, followLog(){}
};
vm.createContext(context);
vm.runInContext(code + '\nthis.render=render; this.visible=visible; this.selected=selected; this.syncBulk=syncBulk;', context);
context.render();
assert.strictEqual(nodes.list.children[0].children.length, 50);
assert.match(nodes.matches.textContent, /120 matching reports · 50 shown/);
for (const item of context.visible()) context.picked.add(item.id);
context.syncBulk();
assert.strictEqual(nodes.picked.textContent, '50 selected');
context.visibleLimit = 100;
context.render();
assert.strictEqual(nodes.list.children[0].children.length, 100);
assert.strictEqual(context.selected().length, 50);
context.searchPending = true;
context.syncBulk();
assert(nodes.all.disabled && controls.every(c=>c.disabled));
context.searchPending = false;
nodes.search.value = '#1';
context.render();
assert.strictEqual(nodes.list.children[0].children.length, 1);
assert.strictEqual(context.selected().length, 0);
context.items[42].origin = {source:'Public Server', id:12};
nodes.search.value = 'origin:#12';
context.render();
assert.strictEqual(nodes.list.children[0].children.length, 1);
assert.strictEqual(nodes.list.children[0].children[0].id, 43);
nodes.search.value = 'public server';
context.render();
assert.strictEqual(nodes.list.children[0].children.length, 1);
assert.strictEqual(nodes.list.children[0].children[0].id, 43);
nodes.search.value = '';
nodes.sort.value = 'repeat';
context.items[0].text = ' Same issue ';
context.items[1].text = 'same   issue';
context.items[2].text = 'same issue';
context.items[2].context.game = 'other';
context.render();
assert.match(nodes.list.children[0].children[0].text, /2 reports with matching text/);
assert.deepStrictEqual(nodes.list.children[0].children.slice(1, 3).map(i => i.id), [2, 1]);
context.items[0].issue = 'Loading';
context.items[1].issue = 'loading';
nodes.sort.value = 'issue';
nodes.search.value = 'loading';
context.render();
assert(nodes.list.children[0].children.some(c => /loading \(2\)/i.test(c.text || '')));
assert.match(nodes.matches.textContent, /2 matching reports/);
console.log('feedback admin model checks passed');
