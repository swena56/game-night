// Start a test server, then run BASE=https://localhost:8799 node tests/doodle_live_browser.js.
const { chromium } = require('playwright-core');
const assert = require('assert');
const BASE = process.env.BASE || 'https://localhost:8799';
const MODE = process.env.DOODLE_MODE || 'levels';
const SCORING = process.env.DOODLE_SCORING || 'all';
(async () => {
  const browser = await chromium.launch({executablePath:'/usr/bin/chromium',args:['--no-sandbox']});
  const context = await browser.newContext({ignoreHTTPSErrors:true,viewport:{width:1100,height:800}});
  const guestContext = await browser.newContext({ignoreHTTPSErrors:true,viewport:{width:390,height:844},isMobile:true,hasTouch:true});
  const errors = [];
  const host = await context.newPage(), guest = await guestContext.newPage();
  for (const page of [host,guest]) page.on('pageerror',e=>errors.push(e.message));
  try {
    await host.goto(BASE); await host.locator('#name').fill('Doodle host'); await host.locator('#createBtn').click();
    await host.locator('#lobbyCode').waitFor(); await host.locator('#shareBtn').click();
    const invite=await host.locator('#modalBody input').inputValue(); await host.locator('#modalOk').click();
    await guest.goto(new URL(new URL(invite).search,BASE).href); await guest.locator('#name').fill('Doodle guest'); await guest.locator('#joinBtn').click();
    await host.waitForFunction(()=>S.players.length===2);
    await host.evaluate(()=>act('settings',{settings:{game:'doodle'}}));
    await host.waitForFunction(()=>S.gameId==='doodle');
    await host.evaluate(mode=>act('settings',{settings:{progression:mode[0],mode:mode[1],pictures:6,drawtime:12,attempts:2}}), [MODE, SCORING]);
    await host.waitForFunction(mode=>S.settings.progression===mode, MODE);
    await host.locator('#startBtn').click();
    await host.waitForFunction(()=>S.doodle?.strokes.length>0);
    if (MODE === 'board') {
      assert.strictEqual(await host.locator('#ddBoard .dd-sp:not(.go)').count(),32, 'two rings of 16 spaces by default');
      assert.strictEqual(await host.locator('.dd-pcard').count(),2);
    } else assert.strictEqual(await host.locator('.dd-board-cell').count(),6);
    assert.strictEqual(await guest.evaluate(()=>S.doodle.answer),null);
    if (SCORING === 'chime') {
      await host.locator('#ddChime').click();
      await guest.waitForFunction(()=>S.doodle.chime);
      assert(await guest.locator('#ddChime').isDisabled() && await guest.locator('#ddSend').isDisabled(), 'guest waits while the host answers');
      const drawn = await guest.evaluate(()=>S.doodle.drawn);
      await guest.waitForTimeout(1500);
      assert.strictEqual(await guest.evaluate(()=>S.doodle.drawn), drawn, 'drawing waits during a chime');
    }
    await host.locator('#ddGuess').fill('unlikelywronganswer');
    await host.locator('#ddGuess').press('Enter');
    await host.waitForFunction(()=>S.doodle.tries_left===1);
    assert(await host.locator('#ddSend').isEnabled(), 'no lockout after a miss');
    await host.locator('#ddGuess').fill('another wrong one');
    await host.locator('#ddGuess').press('Enter');
    await host.waitForFunction(()=>S.doodle.tries_left===0 || S.doodle.stage==='reveal');
    if (await host.evaluate(()=>S.doodle.stage) === 'draw') assert(await host.locator('#ddSend').isDisabled(), 'out of guesses');
    await host.waitForFunction(()=>S.doodle.stage==='reveal',{timeout:45000});
    if (MODE === 'board') assert(await host.locator('#ddRibbon').isVisible());
    else assert(await host.locator('#ddAnswer').isVisible());
    await host.waitForFunction(()=>S.doodle.round===2,{timeout:12000});
    assert.strictEqual(await host.locator('#ddGuess').inputValue(),'');
    assert.deepStrictEqual(errors,[]);
    console.log('ok live two-player settings, moving drawing, hidden answer, two guesses and round transition');
  } finally { await context.close(); await guestContext.close(); await browser.close(); }
})().catch(e=>{console.error(e);process.exit(1)});
