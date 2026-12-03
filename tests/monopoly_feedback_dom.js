// Run with: node tests/monopoly_feedback_dom.js
const { JSDOM } = require('jsdom');
const fs = require('fs');
const path = require('path');
const assert = require('assert');

const dom = new JSDOM('<main></main><aside></aside><div id="modal" hidden></div>', {
  url: 'http://localhost/', runScripts: 'outside-only', pretendToBeVisual: true,
});
const w = dom.window;
w.UI = {};
w.matchMedia = () => ({matches:false, addEventListener(){}, removeEventListener(){}});
w.eval(fs.readFileSync(path.join(__dirname, '../static/games/monopoly.js'), 'utf8'));
const spaces = Array.from({length:40}, (_, i) => ({name:`Space ${i}`, price:0, group:'', houseCost:0, owner:null, buildings:0, mortgaged:false}));
Object.assign(spaces[1], {price:60, group:'brown', houseCost:50, owner:'a'});
Object.assign(spaces[3], {price:60, group:'brown', houseCost:50, owner:'a'});
Object.assign(spaces[6], {price:100, group:'lightblue', houseCost:50, owner:'b'});
const state = {phase:'playing', turn:'a', me:{id:'a'}, settings:{timer:60}, timeLeft:30, paused:true,
  monopoly:{seats:['a','b'],spaces,players:{a:{money:300,worth:420,position:1,jailCards:1},b:{money:200,position:6}},stage:'roll',dice:[2,2],doubles:2,rollId:1,message:'Roll',history:[]}};
const sent=[];
const ctx={myTurn:true, player:id=>({name:id}), act:(type,payload)=>sent.push([type,payload]), quiet:()=>{}};
const ui=w.UI.monopoly;
ui.mount(w.document.querySelector('main'), w.document.querySelector('aside'));
ui.render(state,ctx);
const $=selector=>w.document.querySelector(selector);
assert($('#mpTurnBadge').textContent.includes('next double sends you to jail'));
assert.equal($('.mp-turn-clock span').style.width,'50%');
assert($('#mpPlayers').textContent.includes('1 jail card'));
assert($('#mpPlayers').textContent.includes('Worth $420'));
$('.mp-group-pill.brown').click();
assert.equal($('#mpSpaceSelect').value,'1');
$('.mp-group-pill.brown').click();
assert.equal($('#mpSpaceSelect').value,'3');
$('#mpGive input[value="1"]').click();
assert($('#mpTradeValue').textContent.includes('You offer $60'));
assert.equal($('#mpCash').max,'300');
assert.equal($('#mpRequest').max,'200');
state.paused=false;
state.monopoly.stage='trade';
state.monopoly.trade={from:'b',to:'a',give:[6],receive:[1],cash:25,request:10,stage:'roll'};
ui.render(state,ctx);
assert($('#mpGive input[value="1"]').checked);
assert($('#mpReceive input[value="6"]').checked);
assert.equal($('#mpCash').value,'10');
assert.equal($('#mpRequest').value,'25');
$('#mpOffer').click();
assert.equal(sent.at(-1)[0], 'counter_trade');
assert.deepEqual(JSON.parse(JSON.stringify(sent.at(-1)[1])), {give:[1],receive:[6],target:'b',cash:10,request:25});
state.monopoly.stage='auction'; state.monopoly.trade=null;
state.monopoly.auction={property:6,bid:50,high:'b',bidders:['a']};
ui.render(state,ctx);
assert($('#mpMessage').textContent.includes('b: passed'));
$('#mpActions [data-step="100"]').click();
assert.equal($('#mpBid').value,'160');
$('.mp-bid-max').click();
assert.equal($('#mpBid').value,'300');
$('#mpActions [data-action="bid"]').click();
assert.equal(sent.at(-1)[0], 'bid');
assert.equal(sent.at(-1)[1].amount,300);
// #1745: sell building available in #mpProperty during auction
state.monopoly.spaces[1].owner='a'; state.monopoly.spaces[3].owner='a'; state.monopoly.spaces[1].buildings=1;
ui.render(state,ctx);
$('#mpSpaceSelect').value='1'; $('#mpSpaceSelect').dispatchEvent(new dom.window.Event('change'));
assert($('#mpProperty [data-action="sell"]:not(:disabled)'), 'sell button enabled during auction');
// #1746: D declines in buy stage, Y/N accept/reject in trade stage
state.monopoly.stage='buy'; state.monopoly.auction=null; state.monopoly.players.a.position=8;
ui.render(state,ctx);
dom.window.dispatchEvent(new dom.window.KeyboardEvent('keydown',{key:'d',bubbles:true}));
assert.equal(sent.at(-1)[0],'decline');
const tradeState=JSON.parse(JSON.stringify(state));
tradeState.monopoly.stage='trade'; tradeState.monopoly.trade={from:'b',to:'a',give:[6],receive:[1],cash:0,request:0};
ui.render(tradeState,ctx);
dom.window.dispatchEvent(new dom.window.KeyboardEvent('keydown',{key:'y',bubbles:true}));
assert.equal(sent.at(-1)[0],'accept_trade');
// #1747 & #1748: narrow tradeKey preserves draft on unrelated mortgage, +$50 chip increments
state.monopoly.stage='end'; state.monopoly.trade=null;
ui.render(state,ctx);
$('#mpTrade [type="checkbox"]').checked=true;
$('#mpTrade [data-cash-target="mpCash"][data-add="50"]').click();
assert.equal($('#mpCash').value,'50');
state.monopoly.spaces[6].mortgaged=true;
ui.render(state,ctx);
assert.equal($('#mpCash').value,'50');
// #1749 & #1750: stats tooltips/totals and jailed token badge
state.monopoly.history=[{turn:1,event:'Game started',players:{a:{cash:300,worth:420},b:{cash:200,worth:260}}}];
ui.render(state,ctx);
assert($('#mpStats svg circle title'));
assert($('#mpStats').textContent.includes('props'));
state.monopoly.players.a.jail=1;
ui.render(state,ctx);
assert($('#mpToken0').classList.contains('is-jailed'));
// #2158: turn badge hidden on normal turns without timer or 2+ doubles
state.monopoly.doubles=0; state.settings.timer=0;
ui.render(state,ctx);
assert.equal($('#mpTurnBadge').hidden, true);
// #2198: auto-roll disables in jail, enables out of jail
assert.equal($('#mpAutoRoll').disabled, true);
state.monopoly.players.a.jail=0;
ui.render(state,ctx);
assert.equal($('#mpAutoRoll').disabled, false);
// #2199: owner colors toggle
$('#mpOwnerColors').click();
assert($('.mp').classList.contains('is-owners'));
// #2200: trade choices color-coded
assert($('#mpGive .mp-choice.brown'));
// #2202: per-color quick build button
state.monopoly.stage='end';
ui.render(state,ctx);
const buildBefore=sent.length;
$('#mpGroupQuick .mp-group-build').click();
assert.equal(sent.length, buildBefore+1);
assert.equal(sent.at(-1)[0], 'build');
// #2192: bank supply in stats
assert($('#mpStats').textContent.includes('Bank supply:'));
// #2210: right-click/long-press on End opens #mpAutoModal; board interaction disables auto-end; auto-end fires when closed
assert.equal($('#mpAutoModal').hidden, true);
const endBtn = $('#mpActions [data-action="end"]');
endBtn.dispatchEvent(new dom.window.Event('contextmenu', { bubbles: true, cancelable: true }));
assert.equal($('#mpAutoModal').hidden, false);
assert.equal($('#mpAutoEnd').disabled, false);
$('#mpAutoEnd').checked = true;
$('#mpAutoEnd').dispatchEvent(new dom.window.Event('change'));
assert.equal($('#mpAutoModal').hidden, true);
assert.equal($('#mpAutoBtn').hidden, false);
assert.equal($('#mpAutoBtn').classList.contains('is-armed'), true);
assert($('#mpAutoBtn').textContent.includes('Auto-ending'));
$('#mpTiles button').click();
assert.equal($('#mpAutoEnd').checked, false);
assert.equal($('#mpAutoBtn').classList.contains('is-armed'), false);
assert.equal($('#mpAutoBtn').textContent, '⚡ Auto ▾');
$('#mpAutoEnd').checked = true;
$('#mpAutoEnd').dispatchEvent(new dom.window.Event('change'));
const endBefore=sent.length;
setTimeout(async ()=>{
  assert.equal(sent.length, endBefore+1);
  assert.equal(sent.at(-1)[0], 'end');
  // Right-handed layout & expandable Auto-play dropdown (#auto-btn)
  assert($('.mp').classList.contains('is-right-handed'), 'right-handed class applied');
  assert.equal($('#mpAutoBtn').getAttribute('aria-expanded'), 'false');
  $('#mpAutoBtn').click();
  assert.equal($('#mpAutoModal').hidden, false);
  assert.equal($('#mpAutoBtn').getAttribute('aria-expanded'), 'true');
  $('#mpAutoBtn').click();
  assert.equal($('#mpAutoModal').hidden, true);
  assert.equal($('#mpAutoBtn').getAttribute('aria-expanded'), 'false');

  // Auto-end works in jail, disables after leaving jail and on touching the board (#mpScene)
  $('#mpAutoEnd').checked = true;
  $('#mpAutoEnd').dispatchEvent(new dom.window.Event('change'));
  assert.equal($('#mpAutoEnd').checked, true);
  state.monopoly.players.a.jail = 1;
  ui.render(state, ctx);
  assert.equal($('#mpAutoEnd').checked, true, 'auto-end stays enabled in jail');
  state.monopoly.players.a.jail = 0;
  ui.render(state, ctx);
  assert.equal($('#mpAutoEnd').checked, false, 'auto-end disabled after leaving jail');
  $('#mpAutoEnd').checked = true;
  $('#mpAutoEnd').dispatchEvent(new dom.window.Event('change'));
  $('#mpScene').dispatchEvent(new dom.window.Event('pointerdown', { bubbles: true }));
  assert.equal($('#mpAutoEnd').checked, false, 'auto-end disabled on board tap');
  $('#mpAutoEnd').checked = true;
  $('#mpAutoEnd').dispatchEvent(new dom.window.Event('change'));
  $('.mp-panel').dispatchEvent(new dom.window.Event('pointerdown', { bubbles: true }));
  assert.equal($('#mpAutoEnd').checked, false, 'auto-end disabled on table panel click');

  // Portfolio drawer renders owned deeds & threat radar highlights upcoming tiles
  state.turn = 'a'; state.monopoly.stage = 'roll'; state.monopoly.players.a.position = 0;
  state.monopoly.spaces[1].owner = 'a';
  state.monopoly.spaces[6].owner = 'b'; state.monopoly.spaces[6].mortgaged = false; state.monopoly.spaces[6].buildings = 4; state.monopoly.spaces[6].rents = [6, 30, 90, 270, 400, 550];
  ui.render(state, ctx);
  assert($('#mpPortfolio').textContent.includes('Space 1'), 'portfolio lists owned property');
  assert($('[data-index="6"]').classList.contains('radar-danger'), 'radar marks high-rent opponent property');

  // Hold modal updates live when turn becomes yours
  state.paused = false; state.turn = 'b'; ctx.myTurn = false;
  ui.render(state, ctx);
  const tile1 = $('[data-index="1"]');
  tile1.onpointerdown(new dom.window.Event('pointerdown'));
  await new Promise((r) => setTimeout(r, 480));
  assert.equal($('#mpHoldModal').hidden, false);
  assert.equal($('#mpHoldModal [data-act="build"]'), null, 'no disabled buttons off-turn');
  state.turn = 'a'; ctx.myTurn = true;
  ui.render(state, ctx);
  assert($('#mpHoldModal [data-act]:not(:disabled)'), 'action button enabled once turn starts');
  $('#mpHoldModal .mp-hold-close').click();
  assert.equal($('#mpHoldModal').hidden, true);

  state.phase='over'; state.winner='a';
  ui.render(state,ctx);
  assert.equal($('#mpAutoEnd').disabled, true);
  assert.equal($('#mpAutoEnd').checked, false);
  ui.unmount();
  dom.window.close();
  console.log('Monopoly feedback DOM: OK');
}, 600);
