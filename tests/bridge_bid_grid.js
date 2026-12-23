// Feedback #2438: the card table renders legal and disabled calls as usable buttons.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const {JSDOM} = require('jsdom');
const src = fs.readFileSync('static/games/cardtable.js', 'utf8');
const code = src.slice(src.indexOf('    function buttons() {'), src.indexOf('    function scores() {'));
const dom = new JSDOM('<div id="buttons"></div>');
const sent = [];
const context = {
  R:{btns:dom.window.document.getElementById('buttons')}, picked:[],
  t:{buttons:[{label:'Pass',a:{type:'call',call:'P'}}],bidGrid:[
    {label:'1♣',aria:'1 clubs',disabled:true,a:{type:'call',call:'1C'}},
    {label:'7NT',aria:'7 no trump',disabled:false,a:{type:'call',call:'7N'}},
  ]},
  ctx:{el:(tag, cls, text) => Object.assign(dom.window.document.createElement(tag), {className:cls || '',textContent:text || ''})},
  send:a => sent.push(a),
  pendingBid:null, // the optional confirm step (#2439) is off by default, so a tap sends the call
};
vm.createContext(context);
vm.runInContext(code, context);
context.buttons();
const buttons = context.R.btns.querySelectorAll('.ct-bid-grid button');
assert.equal(buttons.length, 2);
assert.equal(buttons[0].disabled, true);
assert.equal(buttons[1].getAttribute('aria-label'), '7 no trump');
buttons[0].click(); buttons[1].click(); context.R.btns.querySelector(':scope > button').click();
assert.deepEqual(sent.map(a => a.call), ['7N','P']);
console.log('Bridge bidding grid rendering checks passed');
