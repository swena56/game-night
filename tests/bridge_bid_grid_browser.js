// Feedback #2438: all contract buttons fit and remain usable on a narrow phone viewport.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const {chromium} = require('playwright-core');
(async () => {
  const browser = await chromium.launch({executablePath:process.env.CHROMIUM || '/usr/bin/chromium', args:['--headless=new','--no-sandbox']});
  try {
    const page = await browser.newPage({viewport:{width:360,height:740}, isMobile:true, hasTouch:true});
    const css = fs.readFileSync('static/games/cardtable.css','utf8');
    const src = fs.readFileSync('static/games/cardtable.js','utf8');
    const code = src.slice(src.indexOf('    function buttons() {'), src.indexOf('    function scores() {'));
    await page.setContent('<div class="ct-btns"></div>');
    await page.addStyleTag({content:css});
    await page.evaluate(code => {
      const R={btns:document.querySelector('.ct-btns')};
      const ctx={el:(tag,cls,text) => Object.assign(document.createElement(tag),{className:cls || '',textContent:text || ''})};
      const t={buttons:[{label:'Pass',a:{type:'call',call:'P'}}],bidGrid:[]};
      for (let level=1;level<=7;level++) for (const [strain,label] of [['C','♣'],['D','♦'],['H','♥'],['S','♠'],['N','NT']]) {
        t.bidGrid.push({label:`${level}${label}`,aria:`${level} ${strain}`,a:{type:'call',call:`${level}${strain}`}});
      }
      window.calls=[]; const send=a => window.calls.push(a.call); let picked=[];
      new Function('R','ctx','t','send','picked',code+'\nbuttons();')(R,ctx,t,send,picked);
    }, code);
    const grid=page.locator('.ct-bid-grid');
    assert.equal(await grid.locator('button').count(),35);
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
    const box=await grid.locator('button').last().boundingBox();
    assert.ok(box.width >= 40 && box.height >= 40, `button size ${box.width}×${box.height}`);
    await grid.getByRole('button',{name:'7 N'}).click();
    assert.deepEqual(await page.evaluate(() => window.calls),['7N']);
    // Five Hundred uses the same grid and includes point values in longer labels.
    await grid.locator('button').last().evaluate(b => { b.textContent = '10NT 520'; });
    assert.ok(await grid.locator('button').last().evaluate(b => b.scrollWidth <= b.clientWidth), 'Five Hundred label fits');
    console.log('Bridge bidding grid fits and accepts a jump bid on a phone viewport');
  } finally { await browser.close(); }
})().catch(e => {console.error(e);process.exitCode=1;});
