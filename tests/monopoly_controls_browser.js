// Run with: node tests/monopoly_controls_browser.js
const { chromium } = require('playwright-core');
const path = require('path');
const assert = require('assert');
(async () => {
  const browser = await chromium.launch({ executablePath: '/usr/bin/chromium', args: ['--no-sandbox'] });
  try {
    const page = await browser.newPage();
    await page.setContent('<main></main><aside></aside><div id="modal" hidden></div>');
    await page.evaluate(() => { window.UI = {}; });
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
    assert.equal(await page.evaluate(() => sent.at(-1)[0]), 'roll');
    await page.evaluate(() => {setStage('end'); key('Enter');});
    assert.equal(await page.evaluate(() => sent.at(-1)[0]), 'end');
    await page.evaluate(() => {setStage('buy'); key('b');});
    assert.equal(await page.evaluate(() => sent.at(-1)[0]), 'buy');
    await page.evaluate(() => {setStage('roll'); key('Enter',document.querySelector('#mpSpaceSelect'));});
    assert.equal(await page.evaluate(() => sent.length), 3);
    await page.evaluate(() => {document.querySelector('#modal').hidden=false; key('Enter');});
    assert.equal(await page.evaluate(() => sent.length), 3);
    await page.evaluate(() => {document.querySelector('#modal').hidden=true; state=structuredClone(state); state.monopoly.stage='auction'; state.monopoly.auction={property:3,bid:0,high:null}; UI.monopoly.render(state,ctx); document.querySelector('#mpSpaceSelect').value='1'; document.querySelector('#mpSpaceSelect').dispatchEvent(new Event('change'));});
    assert.equal(await page.getAttribute('#mpProperty button[data-action="mortgage"]', 'disabled'), null);
    await page.click('#mpProperty button[data-action="mortgage"]');
    assert.deepEqual(await page.evaluate(() => sent.at(-1)), ['mortgage', {property:1}]);
    console.log('Monopoly keyboard, modal and auction controls: OK');
  } finally { await browser.close(); }
})().catch(e => { console.error(e); process.exitCode=1; });
