// Run with: node tests/monopoly_controls_browser.js
const { chromium } = require('playwright-core');
const path = require('path');
const assert = require('assert');
(async () => {
  const browser = await chromium.launch({ executablePath: '/usr/bin/chromium', args: ['--no-sandbox'] });
  try {
    const page = await browser.newPage();
    await page.setContent('<main></main><aside></aside><div id="modal" hidden></div>');
    await page.evaluate(() => {
      window.UI = {};
      window._sndCalls = 0;
      window.Snd = {
        play: (fn) => {
          window._sndCalls++;
          const K = { at: () => ({}), burst: () => {}, mode: () => {}, sweep: () => {} };
          fn(0, K);
        },
      };
    });
    await page.addScriptTag({ path: path.join(__dirname, '../static/games/monopoly.js') });
    await page.evaluate(() => {
      const spaces = Array.from({length:40}, (_, i) => ({name:'Space '+i, price:i===1?60:0, group:i===1?'brown':'', houseCost:0, owner:i===1?'a':null, buildings:0, mortgaged:false}));
      window.state = { phase:'playing', turn:'a', me:{id:'a'}, monopoly:{seats:['a','b'], spaces, players:{a:{money:100,position:1},b:{money:100,position:0}}, stage:'roll', dice:[1,1], rollId:0, message:'Roll', history:[]} };
      window.sent = [];
      window.ctx = {myTurn:true, player:id=>({name:id}), act:(type,payload)=>{sent.push([type,payload]);}, quiet:()=>{}};
      UI.monopoly.mount(document.querySelector('main'), document.querySelector('aside'));
      UI.monopoly.render(state,ctx);
      window.setStage = stage => { state=structuredClone(state); state.monopoly.stage=stage; UI.monopoly.render(state,ctx); };
      window.key = (key, target=document.body) => target.dispatchEvent(new KeyboardEvent('keydown',{key,bubbles:true}));
    });
    await page.evaluate(() => key('Enter'));
    await page.evaluate(() => { state.monopoly.doubles=2; state.monopoly.players.a.worth=350; state.monopoly.players.a.jailCards=2; UI.monopoly.render(state,ctx); });
    assert((await page.textContent('#mpTurnBadge')).includes('next double sends you to jail'));
    assert((await page.textContent('#mpPlayers')).includes('2 jail cards'));
    assert((await page.textContent('#mpPlayers')).includes('Worth $350'));
    await page.evaluate(() => { document.querySelector('#mpGive input').checked=true; document.querySelector('#mpGive input').dispatchEvent(new Event('change',{bubbles:true})); });
    assert((await page.textContent('#mpTradeValue')).includes('You offer $60'));
    assert.equal(await page.getAttribute('#mpCash', 'max'), '100');
    assert.equal(await page.getAttribute('#mpRequest', 'max'), '100');
    await page.evaluate(() => { state.settings={timer:60}; state.timeLeft=30; state.paused=true; UI.monopoly.render(state,ctx); });
    assert.equal(await page.locator('.mp-turn-clock span').evaluate(el => el.style.width), '50%');
    await page.waitForTimeout(350);
    assert.equal(await page.locator('.mp-turn-clock span').evaluate(el => el.style.width), '50%');
    await page.evaluate(() => { state.paused=false; state.timeLeft=1; UI.monopoly.render(state,ctx); });
    await page.waitForTimeout(350);
    assert(parseFloat(await page.locator('.mp-turn-clock span').evaluate(el => el.style.width)) < 1.67);
    assert.equal(await page.evaluate(() => sent.at(-1)[0]), 'roll');
    await page.evaluate(() => {setStage('end'); key('Enter');});
    assert.equal(await page.evaluate(() => sent.at(-1)[0]), 'end');
    await page.evaluate(() => {setStage('buy'); key('b');});
    assert.equal(await page.evaluate(() => sent.at(-1)[0]), 'buy');
    await page.evaluate(() => {setStage('roll'); key('Enter',document.querySelector('#mpSpaceSelect'));});
    assert.equal(await page.evaluate(() => sent.length), 3);
    await page.evaluate(() => {document.querySelector('#modal').hidden=false; key('Enter');});
    assert.equal(await page.evaluate(() => sent.length), 3);
    await page.evaluate(() => {document.querySelector('#modal').hidden=true; state=structuredClone(state); state.monopoly.stage='auction'; state.monopoly.auction={property:3,bid:0,high:null,bidders:['a']}; UI.monopoly.render(state,ctx); document.querySelector('#mpSpaceSelect').value='1'; document.querySelector('#mpSpaceSelect').dispatchEvent(new Event('change'));});
    assert.equal(await page.getAttribute('#mpProperty button[data-action="mortgage"]', 'disabled'), null);
    await page.click('#mpActions button.mp-bid-step[data-step="10"]');
    assert.equal(await page.inputValue('#mpBid'), '20');
    assert((await page.textContent('#mpMessage')).includes('b: passed'));
    await page.click('#mpActions button.mp-bid-step[data-step="100"]');
    assert.equal(await page.inputValue('#mpBid'), '100');
    await page.fill('#mpBid', '30');
    await page.click('#mpActions button.mp-bid-max');
    assert.equal(await page.inputValue('#mpBid'), '100');
    await page.click('#mpProperty button[data-action="mortgage"]');
    assert.deepEqual(await page.evaluate(() => sent.at(-1)), ['mortgage', {property:1}]);
    // Verify money sound effect triggers cleanly on cash change (#521)
    const sndBefore = await page.evaluate(() => window._sndCalls);
    await page.evaluate(() => {
      state = structuredClone(state);
      state.monopoly.players.a.money = 250;
      UI.monopoly.render(state, ctx);
    });
    await page.waitForTimeout(120);
    const sndAfter = await page.evaluate(() => window._sndCalls);
    assert(sndAfter > sndBefore, `Money SFX should play on cash delta (${sndBefore} -> ${sndAfter})`);
    await page.evaluate(() => {
      state=structuredClone(state); state.monopoly.stage='trade';
      state.monopoly.spaces[3].owner='b'; state.monopoly.spaces[3].price=100;
      state.monopoly.trade={from:'b',to:'a',give:[3],receive:[1],cash:25,request:10,stage:'roll'};
      UI.monopoly.render(state,ctx);
    });
    assert(await page.locator('#mpGive input[value="1"]').isChecked());
    assert(await page.locator('#mpReceive input[value="3"]').isChecked());
    assert.equal(await page.inputValue('#mpCash'), '10');
    assert.equal(await page.inputValue('#mpRequest'), '25');
    await page.click('#mpActions .mp-counter');
    await page.click('#mpOffer');
    assert.deepEqual(await page.evaluate(() => sent.at(-1)), ['counter_trade', {give:[1],receive:[3],target:'b',cash:10,request:25}]);
    console.log('Monopoly keyboard, modal, auction controls & money SFX: OK');
  } finally { await browser.close(); }
})().catch(e => { console.error(e); process.exitCode=1; });
