// Run with node tests/doodle_feedback_browser.js. Checks the real SVG animation and input on desktop and touch screens.
const { chromium } = require('playwright-core');
const path = require('path');
const assert = require('assert');
(async () => {
  const browser = await chromium.launch({executablePath: '/usr/bin/chromium', args: ['--no-sandbox']});
  try {
    for (const mobile of [false, true]) {
      const context = await browser.newContext(mobile ? {viewport:{width:390,height:844}, isMobile:true, hasTouch:true} : {viewport:{width:1200,height:800}});
      const page = await context.newPage();
      await page.setContent('<body><main></main><aside></aside><button id="other">Other</button></body>');
      for (const file of ['static/style.css', 'static/games/doodle.css']) await page.addStyleTag({path: path.join(__dirname, '..', file)});
      await page.evaluate(() => { window.UI={}; window.motionOK=()=>true; window.standingsCard=()=>{}; window.Kit={callout:()=>{},flyText:()=>{}}; });
      await page.addScriptTag({path:path.join(__dirname,'../static/games/doodle.js')});
      await page.evaluate(() => {
        window.state={phase:'playing',paused:false,log:[],me:{id:'a',spectator:false},doodle:{round:1,rounds:6,level:1,board:{a:0,b:0},stage:'draw',strokes:[],age:0,per:2,drawn:0,secs:18,grace:9,left:27,locked:0,solvers:[],hint:'',category:'Thing',mode:'all'}};
        const players={a:{id:'a',name:'Ann',color:'#d00'},b:{id:'b',name:'Bo',color:'#00d'}};
        window.sent=[]; window.ctx={act:(...args)=>{sent.push(args); return Promise.resolve()},quiet:()=>{},sfx:()=>{},confetti:()=>{},player:id=>players[id],el:(tag,cls,text)=>{const e=document.createElement(tag);e.className=cls;if(text!==undefined)e.textContent=text;return e;}};
        UI.doodle.mount(document.querySelector('main'),document.querySelector('aside')); UI.doodle.render(state,ctx);
      });
      assert.strictEqual(await page.evaluate(() => document.activeElement.id === 'ddGuess'), !mobile, 'desktop focus only');
      // a big screen puts the controls beside the paper so the paper can take the whole height
      await page.waitForTimeout(300);
      const lay = await page.evaluate(() => ({ wide: document.querySelector('.dd').classList.contains('wide'), paper: document.querySelector('.dd-paper').getBoundingClientRect().width }));
      if (mobile) assert(!lay.wide, 'phones stack the controls under the paper');
      else assert(lay.wide && lay.paper > 600, `large view fills the height (${JSON.stringify(lay)})`);
      assert.strictEqual(await page.locator('.dd-board-cell').count(), 6);
      await page.focus('#ddGuess');
      // a miss spends one of two guesses but never disables the button: guess again straight away
      await page.evaluate(() => {state.doodle.tries_left=1; state.doodle.max_tries=2; UI.doodle.render(state,ctx);});
      assert.strictEqual(await page.evaluate(() => document.activeElement.id), 'ddGuess', 'wrong guess keeps focus');
      assert(await page.locator('#ddSend').isEnabled(), 'no lockout after a miss');
      assert.match(await page.locator('#ddStatus').textContent(), /one more guess/);
      await page.locator('#ddGuess').fill('next guess');
      await page.locator('#ddGuess').press('Enter');
      assert.strictEqual(await page.evaluate(() => sent.length), 1, 'second guess sends at once');
      await page.evaluate(() => {state.doodle.tries_left=2; UI.doodle.render(state,ctx);});
      await page.evaluate(() => {state.doodle.strokes=['M10 10 L90 90']; state.doodle.age=0; UI.doodle.render(state,ctx);});
      // the marker filter's region is fixed to the canvas: a bounding-box region hid flat strokes and made lines flicker
      assert.strictEqual(await page.locator('#ddMarker').getAttribute('filterUnits'), 'userSpaceOnUse');
      const stroke=page.locator('#ddSvg path');
      const start=parseFloat(await stroke.evaluate(e=>getComputedStyle(e).strokeDashoffset));
      await page.waitForTimeout(500);
      const later=parseFloat(await stroke.evaluate(e=>getComputedStyle(e).strokeDashoffset));
      assert(start > later && later > 0, `stroke should move gradually (${start}, ${later})`);
      await page.evaluate(() => {state.paused=true; UI.doodle.render(state,ctx);});
      const frozen=parseFloat(await stroke.evaluate(e=>getComputedStyle(e).strokeDashoffset));
      await page.waitForTimeout(250);
      assert(Math.abs(parseFloat(await stroke.evaluate(e=>getComputedStyle(e).strokeDashoffset))-frozen)<0.05,'pause freezes line');
      await page.evaluate(() => {state.paused=false;state.doodle.solvers=[['a',5]];state.doodle.board.a=1;UI.doodle.render(state,ctx);});
      assert.strictEqual(await page.locator('.dd-board-marker[aria-label="Ann: picture 1"]').count(),1);
      await page.evaluate(() => {state.doodle.stage='reveal';state.doodle.answer='TEST';state.doodle.standings=[];state.doodle.strokes=[]; UI.doodle.render(state,ctx);});
      await page.evaluate(() => {document.querySelector('#other').focus();state.doodle.round=2;state.doodle.stage='draw';state.doodle.solvers=[];UI.doodle.render(state,ctx);});
      assert.strictEqual(await page.evaluate(()=>document.activeElement.id),'other','new picture does not steal another control');
      assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth),'no horizontal overflow');
      await page.evaluate(() => { state.doodle.board=null; state.doodle.rounds=null; state.doodle.board_race={color:1,groups:['Nature & animals','Food','Places & travel','Everyday things'],spaces:16,layouts:[0,1,2].map(()=>[0,1,2,3,0,1,2,3,0,1,2,3,0,1,2,3]),players:[{id:'a',level:2,position:3,colors:5,last:0},{id:'b',level:1,position:0,colors:0,last:0}]}; UI.doodle.render(state,ctx); });
      assert.strictEqual(await page.locator('.dd-space-g').count(),48, 'three tracks of 16 spaces');
      assert.strictEqual(await page.locator('.dd-gate').count(),3);
      assert.strictEqual(await page.locator('.dd-race-chip.earned').count(),2);
      assert.match(await page.locator('#ddRacePill').textContent(), /On .* Places & travel — already collected/, 'I stand on space 3 (color 2), which I hold');
      assert.strictEqual(await page.locator('.dd-space-g.here').count(), 1, 'my space is marked');
      assert.strictEqual(await page.locator('.dd-level.mine').getAttribute('data-level'), '2');
      assert(await page.locator('#ddMove').isVisible(), 'answer-now meter under the bar');
      assert.match(await page.locator('#ddMove b').textContent(), /^[1-6] spaces?$/);
      assert.strictEqual(await page.locator('#ddMove .dd-move-ladder i.now').count(), 1);
      assert.strictEqual(await page.locator('#ddMove .dd-need').count(), 2, 'my two missing colors');
      assert.strictEqual(await page.locator('.dd-race-player.me .dd-race-count').textContent(), '2/4');
      const pawn = page.locator('.dd-pawn.me');
      const before = await pawn.boundingBox();
      await page.evaluate(() => { state.doodle.board_race={...state.doodle.board_race, players:[{id:'a',level:2,position:8,colors:7,last:5},{id:'b',level:1,position:0,colors:0,last:0}]}; UI.doodle.render(state,ctx); });
      assert.strictEqual(await page.locator('.dd-pawn').count(), 2, 'pawns are kept, not rebuilt');
      await page.waitForTimeout(1500);
      const after = await pawn.boundingBox();
      assert(after.x > before.x + 20, `my pawn hops forward (${before.x} -> ${after.x})`);
      assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'board fits viewport');
      // two guesses, then out; chime in first
      await page.evaluate(() => { state.doodle.stage='draw'; state.doodle.solvers=[]; state.doodle.tries_left=0; state.doodle.max_tries=2; UI.doodle.render(state,ctx); });
      assert(await page.locator('#ddGuess').isDisabled() && await page.locator('#ddSend').isDisabled(), 'no third guess');
      assert.match(await page.locator('#ddStatus').textContent(), /Out of guesses/);
      await page.evaluate(() => { state.doodle.tries_left=2; state.doodle.mode='chime'; state.doodle.chime=null; UI.doodle.render(state,ctx); });
      assert(await page.locator('#ddChime').isVisible() && await page.locator('#ddChime').isEnabled(), 'chime button');
      await page.locator('#ddChime').click();
      assert.deepStrictEqual(await page.evaluate(() => sent.at(-1)), ['chime', {}]);
      // almost any key chimes in, and a letter starts the answer
      await page.evaluate(() => { sent.length = 0; document.activeElement?.blur(); document.querySelector("#ddGuess").value = ""; });
      await page.keyboard.press('b');
      assert.deepStrictEqual(await page.evaluate(() => sent.at(-1)), ['chime', {}], 'a key rings the chime');
      assert.strictEqual(await page.locator('#ddGuess').inputValue(), 'b', 'the letter goes into the guess box');
      await page.keyboard.press('Tab');
      assert.strictEqual(await page.evaluate(() => sent.length), 1, 'Tab does not chime');
      await page.evaluate(() => { state.doodle.chime={pid:'b',left:6}; UI.doodle.render(state,ctx); });
      assert(await page.locator('#ddChime').isDisabled() && await page.locator('#ddSend').isDisabled(), 'a rival holds the chime');
      assert.match(await page.locator('#ddStatus').textContent(), /Bo is answering/);
      await page.evaluate(() => { state.doodle.chime={pid:'a',left:6}; UI.doodle.render(state,ctx); });
      assert(await page.locator('#ddSend').isEnabled(), 'my chime: I can answer');
      await page.evaluate(() => { state.doodle.chime=null; state.doodle.mode='all'; UI.doodle.render(state,ctx); });
      assert(await page.locator('#ddChime').isHidden());
      if (!mobile && process.env.SHOT) await page.screenshot({path: process.env.SHOT, fullPage: true});
      await page.evaluate(() => {state.doodle.round=3;state.doodle.stage='draw';state.doodle.partial_ink=true;state.doodle.strokes=['M0 0 L10 0'];UI.doodle.render(state,ctx);});
      await page.evaluate(() => {state.doodle.strokes=['M0 0 L40 0']; UI.doodle.render(state,ctx);});
      const partial = page.locator('#ddSvg path');
      assert.strictEqual(await partial.getAttribute('d'), 'M0 0 L40 0');
      assert(await partial.evaluate(e => e.getAnimations().length > 0), 'new segment animates');
      await page.waitForTimeout(140);
      assert.strictEqual(await page.locator('.dd-pen-tip').count(), 1, 'pen tip is shown');
      // a finished line stays finished when later updates arrive (play() on a finished animation replayed it: lines pulsed)
      await page.waitForTimeout(200);
      await page.evaluate(() => { state.doodle.hint = '__'; UI.doodle.render(state, ctx); });
      await page.waitForTimeout(20);
      const shown = await partial.evaluate(e => 1 - (parseFloat(getComputedStyle(e).strokeDashoffset) || 0));
      assert(shown > 0.99, `finished line stays drawn (${shown})`);
      await page.evaluate(()=>UI.doodle.unmount());
      await context.close();
      console.log(`ok ${mobile?'touch':'desktop'} focus, drawing, pause, board and layout`);
    }
  } finally { await browser.close(); }
})().catch(e=>{console.error(e);process.exit(1)});
