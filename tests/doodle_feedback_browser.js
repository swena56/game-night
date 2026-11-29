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
      assert(await page.locator('#ddWait').isVisible(), 'drawing wait is visible before the first stroke');
      assert.match(await page.locator('#ddWait').textContent(), /Get ready to guess/);
      assert.strictEqual(await page.locator('#ddWait .dd-wait-art').count(), 1, 'drawing wait has an illustration');

      await page.evaluate(() => { state.doodle.hint='___'; UI.doodle.render(state,ctx); window.firstHint = document.querySelector('#ddHint span'); UI.doodle.render(state,ctx); });
      assert(await page.evaluate(() => document.querySelector('#ddHint span') === firstHint), 'unchanged hints retain their nodes');
      await page.evaluate(() => { state.doodle.hint='A__'; UI.doodle.render(state,ctx); });
      assert.strictEqual(await page.locator('#ddHint span').first().textContent(), 'A', 'changed hints update');

      // a big screen puts the controls beside the paper so the paper can take the whole height
      await page.waitForTimeout(300);
      const lay = await page.evaluate(() => ({ wide: document.querySelector('.dd').classList.contains('wide'), paper: document.querySelector('.dd-paper').getBoundingClientRect().width }));
      if (mobile) assert(!lay.wide, 'phones stack the controls under the paper');
      else assert(lay.wide && lay.paper > 600, `large view fills the height (${JSON.stringify(lay)})`);
      assert.strictEqual(await page.locator('.dd-board-cell').count(), 6);
      if (mobile) {
        const heights = await page.evaluate(async () => {
          const paper = document.querySelector('.dd-paper'), before = paper.offsetHeight;
          const vv = window.visualViewport, original = Object.getOwnPropertyDescriptor(vv, 'height');
          Object.defineProperty(vv, 'height', { configurable: true, value: 360 });
          document.querySelector('#ddGuess').focus();
          vv.dispatchEvent(new Event('resize'));
          await new Promise(requestAnimationFrame);
          await new Promise(requestAnimationFrame);
          const during = paper.offsetHeight;
          document.querySelector('#ddGuess').blur();
          if (original) Object.defineProperty(vv, 'height', original); else delete vv.height;
          vv.dispatchEvent(new Event('resize'));
          await new Promise(requestAnimationFrame);
          return { before, during, after: paper.offsetHeight };
        });
        assert(heights.during < heights.before && heights.during >= 120 && heights.after === heights.before,
          `picture fits the keyboard viewport and restores afterward (${JSON.stringify(heights)})`);
      }
      await page.focus('#ddGuess');
      // a miss spends one of two guesses but never disables the button: guess again straight away
      await page.evaluate(() => {state.doodle.tries_left=1; state.doodle.max_tries=2; UI.doodle.render(state,ctx);});
      assert.strictEqual(await page.evaluate(() => document.activeElement.id), 'ddGuess', 'wrong guess keeps focus');
      assert(await page.locator('#ddSend').isEnabled(), 'no lockout after a miss');
      assert.match(await page.locator('#ddStatus').textContent(), /1 guess left/);
      assert.match(await page.locator('#ddTries').textContent(), /1 of 2 guesses left/);
      await page.evaluate(() => {state.doodle.max_tries=3; state.doodle.tries_left=2; UI.doodle.render(state,ctx);});
      assert.match(await page.locator('#ddStatus').textContent(), /2 guesses left/);
      assert.match(await page.locator('#ddTries').textContent(), /2 of 3 guesses left/);
      await page.evaluate(() => {state.doodle.max_tries=2; state.doodle.tries_left=1; UI.doodle.render(state,ctx);});

      await page.locator('#ddGuess').fill('next guess');
      await page.locator('#ddGuess').press('Enter');
      assert.strictEqual(await page.evaluate(() => sent.length), 1, 'second guess sends at once');
      assert.strictEqual(await page.evaluate(() => document.activeElement.id === 'ddGuess'), !mobile, 'submitting dismisses the touch keyboard and keeps desktop focus');
      await page.evaluate(() => {state.doodle.tries_left=2; UI.doodle.render(state,ctx);});
      assert.strictEqual(await page.evaluate(() => document.activeElement.id === 'ddGuess'), !mobile, 'a response does not reopen the touch keyboard');
      await page.evaluate(() => {state.doodle.strokes=['M10 10 L90 90']; state.doodle.age=0; UI.doodle.render(state,ctx);});
      assert(await page.locator('#ddWait').isHidden(), 'drawing wait clears when ink arrives');
      // the marker filter's region is fixed to the canvas: a bounding-box region hid flat strokes and made lines flicker
      assert.strictEqual(await page.locator('#ddMarker').getAttribute('filterUnits'), 'userSpaceOnUse');
      const stroke=page.locator('#ddSvg path');
      const start=parseFloat(await stroke.evaluate(e=>getComputedStyle(e).strokeDashoffset));
      await page.waitForTimeout(500);
      const later=parseFloat(await stroke.evaluate(e=>getComputedStyle(e).strokeDashoffset));
      assert(start > later && later > 0, `stroke should move gradually (${start}, ${later})`);
      await page.evaluate(() => {state.paused=true; UI.doodle.render(state,ctx);});
      assert.match(await page.locator('#ddStatus').textContent(), /paused/i);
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
      assert.strictEqual(await page.locator('#ddBoard .dd-sp:not(.go)').count(),48, 'three rings of 16 colored spaces');
      assert.strictEqual(await page.locator('#ddBoard .dd-sp[data-at="1:1"]').textContent(), 'Level 1 · space 1 · Green', 'just colors: the name is only a tooltip');
      assert.strictEqual(await page.locator('.dd-pcard').count(), 2, 'a card per player');
      assert.strictEqual(await page.locator('.dd-pcard.me .dd-rings i.got').count(), 2, 'my two colors');
      assert.strictEqual(await page.locator('#ddBoard .dd-ring.mine').getAttribute('data-level'), '2');
      assert.strictEqual(await page.locator('#ddBoard .dd-pawn.me[data-at="2:3"]').count(), 1, 'my pawn on space 3');
      assert.strictEqual(await page.locator('#ddBoard .dd-pawn[data-at="1:0"]').count(), 1, 'Bo waits on GO');
      assert(await page.locator('#ddSolversPanel').isHidden(), 'the cards replace the solvers panel');
      await page.evaluate(() => { state.doodle.board_race={...state.doodle.board_race, players:[{id:'a',level:2,position:8,colors:7,last:5,score:4},{id:'b',level:1,position:0,colors:0,last:0}]}; UI.doodle.render(state,ctx); });
      assert.strictEqual(await page.locator('#ddBoard .dd-pawn.me.hop[data-at="2:8"]').count(), 1, 'my pawn moves to space 8');
      assert.match(await page.locator('.dd-pcard.me small').textContent(), /4 points/);
      assert.match(await page.locator('#ddPrize').textContent(), /Solve to collect.*Purple/, 'space 8 is purple, which I lack');
      await page.evaluate(() => { window.prizeNode = document.querySelector('#ddPrize small'); UI.doodle.render(state,ctx); });
      assert(await page.evaluate(() => document.querySelector('#ddPrize small') === prizeNode), 'unchanged prize retains its nodes');
      await page.evaluate(() => { state.doodle.board_race.players[0].colors=15; UI.doodle.render(state,ctx); });
      assert.match(await page.locator('#ddPrize').textContent(), /Gate open/, 'changed prize updates');
      await page.evaluate(() => { state.doodle.board_race.players[0].colors=7; UI.doodle.render(state,ctx); });

      assert.strictEqual(await page.locator('#ddBoard .dd-sp.prize[data-at="2:8"]').count(), 1);
      assert.strictEqual(await page.locator('.dd-pcard.me .dd-rings i.want.color-3').count(), 1);
      assert(await page.evaluate(() => document.querySelector('.dd-paper').classList.contains('prize')));
      assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'board fits viewport');
      await page.evaluate(() => { state.doodle.stage='reveal'; state.doodle.answer='TEST'; state.doodle.standings=[]; state.doodle.solvers=[['a',5]]; Object.assign(state.doodle.board_race.players[0], {got:3, catch_up:true}); UI.doodle.render(state,ctx); });
      assert.match(await page.locator('#ddRaceResult').textContent(), /Purple \(catch-up help\)/, 'catch-up award explained on reveal');
      assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'catch-up reveal fits viewport');

      // two guesses, then out; chime in first
      await page.evaluate(() => { state.doodle.stage='draw'; state.doodle.solvers=[]; state.doodle.tries_left=0; state.doodle.max_tries=2; UI.doodle.render(state,ctx); });
      assert(await page.locator('#ddGuess').isDisabled() && await page.locator('#ddSend').isDisabled(), 'no third guess');
      assert.match(await page.locator('#ddStatus').textContent(), /Out of guesses/);
      await page.evaluate(() => { state.doodle.tries_left=2; state.doodle.mode='chime'; state.doodle.chime=null; UI.doodle.render(state,ctx); });
      assert(await page.locator('#ddChime').isVisible() && await page.locator('#ddChime').isEnabled(), 'chime button');
      assert(await page.locator('#ddForm').isHidden(), 'the guess box waits for a buzz');
      if (mobile) await page.locator('#ddChime').tap();
      else await page.locator('#ddChime').click();
      assert.strictEqual(await page.evaluate(() => document.activeElement.id), 'ddGuess', 'buzz focuses the visible guess input immediately');
      assert(await page.locator('#ddForm').isVisible(), 'guess form opens with the buzz');
      await page.evaluate(() => UI.doodle.render(state,ctx));
      assert.strictEqual(await page.evaluate(() => document.activeElement.id), 'ddGuess', 'focus survives a render before the buzz response');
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
      assert.strictEqual(await page.locator('#ddGuess').inputValue(), 'b', 'rival buzz preserves prepared guess');
      await page.evaluate(() => { state.doodle.chime={pid:'a',left:6}; UI.doodle.render(state,ctx); });
      assert(await page.locator('#ddSend').isEnabled(), 'my chime: I can answer');
      await page.evaluate(() => { state.doodle.chime=null; state.doodle.mode='all'; UI.doodle.render(state,ctx); });
      assert(await page.locator('#ddChime').isHidden());
      if (!mobile && process.env.SHOT) await page.screenshot({path: process.env.SHOT, fullPage: true});
      await page.evaluate(() => {state.doodle.round=3;state.doodle.stage='draw';state.doodle.partial_ink=true;state.doodle.strokes=['M0 0 L10 0'];UI.doodle.render(state,ctx);});
      await page.evaluate(() => {state.doodle.dots=[[12,0],[16,0]]; UI.doodle.render(state,ctx);});
      assert.strictEqual(await page.locator('#ddDots circle').count(), 2, 'dots follow supplied ink coordinates');
      await page.evaluate(() => {state.doodle.dots=[[16,0]]; UI.doodle.render(state,ctx);});
      assert.strictEqual(await page.locator('#ddDots circle').count(), 1, 'reached dots disappear');
      await page.evaluate(() => {delete state.doodle.dots; UI.doodle.render(state,ctx);});
      assert.strictEqual(await page.locator('#ddDots circle').count(), 0, 'dots clear when help ends');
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
      // Expert hidden category never renders as "null" in turnText; trailing catch-up shows its color prize.
      assert.strictEqual(await page.evaluate(() => UI.doodle.turnText({ phase: 'playing', doodle: { stage: 'draw', round: 4, board_race: {}, category: null } })), '✏️ Picture 4 — ???');
      await page.evaluate(() => {
        state.doodle.stage = 'draw';
        state.doodle.board_race = { ...state.doodle.board_race, catch_up: true, players: [{ id: 'a', level: 1, position: 0, colors: 1, last: 0, score: 2 }, { id: 'b', level: 2, position: 3, colors: 0, last: 0, score: 8 }] };
        UI.doodle.render(state, ctx);
      });
      assert.match(await page.locator('#ddPrize').textContent(), /Catch-up.*Orange/, 'trailing player sees catch-up color prize');
      // Fast delta stroke updates animate in place without a full render; close-miss & duplicate-guess guard work.
      await page.evaluate(() => {
        state.doodle.round = 4; state.doodle.stage = 'draw'; state.doodle.partial_ink = true;
        state.doodle.strokes = ['M0 0 L10 0']; state.doodle.tries_left = 2; state.doodle.max_tries = 2; state.doodle.close_miss = false;
        UI.doodle.render(state, ctx);
        UI.doodle.fast({ r: 4, i: 0, d: 'M0 0 L60 0', drawn: 0.6, left: 15 });
      });
      assert.strictEqual(await page.locator('#ddSvg path').getAttribute('d'), 'M0 0 L60 0', 'fast delta updates active stroke');
      await page.evaluate(() => { sent.length = 0; state.doodle.tries_left = 1; state.doodle.close_miss = true; UI.doodle.render(state, ctx); });
      assert.match(await page.locator('#ddStatus').textContent(), /So close!.*1 guess left/, 'close miss shows hot hint');
      await page.locator('#ddGuess').fill('sandwich');
      await page.locator('#ddGuess').press('Enter');
      assert.strictEqual(await page.evaluate(() => sent.length), 1, 'first guess sends');
      await page.waitForTimeout(400);
      await page.locator('#ddGuess').fill('sandwich');
      await page.locator('#ddGuess').press('Enter');
      assert.strictEqual(await page.evaluate(() => sent.length), 1, 'duplicate guess on same picture blocked client-side');
      assert.match(await page.locator('#ddStatus').textContent(), /Already tried/, 'duplicate guess shows nudge');
      // Post-game gallery shows match highlights and supports stroke-by-stroke replay.
      await page.evaluate(() => {
        state.phase = 'over'; state.doodle.stage = 'reveal';
        state.doodle.gallery = [{ round: 1, category: 'Animal', answer: 'cat', aliases: ['kitty'], strokes: ['M10 10 L90 10', 'M10 50 L90 50'], solvers: [['a', 9]], guesses: [{ pid: 'a', text: 'cat', accepted: true }], fastest: { pid: 'a', secs: 2.1, frac: 0.12 } }];
        state.doodle.highlights = { quickest: { pid: 'a', answer: 'cat', secs: 2.1, pct: 12, round: 1 }, streak: { pid: 'a', count: 3 }, most: { pid: 'a', count: 5, total: 6 } };
        UI.doodle.render(state, ctx);
      });
      assert(await page.locator('#ddHighlights').isVisible(), 'match highlights render in post-game gallery');
      assert.match(await page.locator('#ddHighlights').textContent(), /Quickest draw.*2\.1s.*Longest streak.*3 in a row/s);
      await page.locator('.dd-replay-btn').click();
      assert.strictEqual(await page.locator('.dd-replay-btn').getAttribute('aria-pressed'), 'true', 'replay starts on click');
      assert(await page.locator('.dd-gallery-art').evaluate((el) => el.classList.contains('replaying')));
      await page.locator('.dd-replay-btn').click();
      assert.strictEqual(await page.locator('.dd-replay-btn').getAttribute('aria-pressed'), 'false', 'replay stops on second click');
      await page.evaluate(()=>UI.doodle.unmount());
      await context.close();
      console.log(`ok ${mobile?'touch':'desktop'} focus, drawing, pause, board and layout`);
    }
  } finally { await browser.close(); }
})().catch(e=>{console.error(e);process.exit(1)});
