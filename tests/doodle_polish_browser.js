// Run with node tests/doodle_polish_browser.js. Doodle Dash polish round: fireworks (#473/#481), callouts on the paper
// clear of the letter blanks (#480), the answer card off the picture (#475), the last-seconds countdown (#474), the wide
// board-race layout (#472), Enter chimes (#479) and swipe-keyboard sends (#476).
const { chromium } = require('playwright-core');
const path = require('path');
const assert = require('assert');
const root = path.join(__dirname, '..');

async function setup(browser, opts) {
  const context = await browser.newContext(opts);
  const page = await context.newPage();
  await page.setContent('<!doctype html><body><main></main><aside></aside></body>');
  for (const file of ['static/style.css', 'static/games/doodle.css']) await page.addStyleTag({ path: path.join(root, file) });
  await page.evaluate(() => {
    window.UI = {}; window.motionOK = () => true; window.standingsCard = () => {};
    window.callouts = []; window.Kit = { callout: (text, kind, o) => callouts.push([text, o?.placement]), flyText: () => {} };
  });
  await page.addScriptTag({ path: path.join(root, 'static/fx2d.js') });
  await page.addScriptTag({ path: path.join(root, 'static/games/doodle.js') });
  await page.evaluate(() => {
    window.state = { phase: 'playing', paused: false, log: [], me: { id: 'a', spectator: false }, doodle: { round: 1, rounds: 6, level: 1, stage: 'draw',
      strokes: ['M10 10 L90 90'], age: 0, per: 2, drawn: 0.3, secs: 18, grace: 9, left: 20, solvers: [], hint: '_____', category: 'Thing', mode: 'all' } };
    const players = { a: { id: 'a', name: 'Ann', color: '#d00' }, b: { id: 'b', name: 'Bo', color: '#00d' } };
    window.sent = [];
    window.ctx = { act: (...a) => { sent.push(a); return Promise.resolve(); }, quiet: () => {}, sfx: () => {}, confetti: () => {}, player: (id) => players[id],
      el: (tag, cls, text) => { const e = document.createElement(tag); e.className = cls; if (text !== undefined) e.textContent = text; return e; } };
    UI.doodle.mount(document.querySelector('main'), document.querySelector('aside')); UI.doodle.render(state, ctx);
  });
  return { context, page };
}
const render = (page, fn) => page.evaluate(`(${fn})(); UI.doodle.render(state, ctx);`);
const RACE = `{color:1,groups:['A','B','C','D'],spaces:16,layouts:[0,1].map(()=>[0,1,2,3,0,1,2,3,0,1,2,3,0,1,2,3]),
  players:[{id:'a',level:1,position:3,colors:5,last:0,score:2},{id:'b',level:1,position:0,colors:0,last:0,score:0}],move:{window:27,least:1,max:6}}`;

(async () => {
  const browser = await chromium.launch({ executablePath: '/usr/bin/chromium', args: ['--no-sandbox'] });
  try {
    // ---- the reporter's large screen
    {
      const { context, page } = await setup(browser, { viewport: { width: 1447, height: 716 } });
      // #472: a board race takes the wide layout too, cards across the top
      await render(page, `() => { state.doodle.board_race = ${RACE}; }`);
      await page.waitForTimeout(300);
      assert(await page.locator('#ddMove').isVisible(), 'the move die remains visible');
      assert.match(await page.locator('#ddLeft').textContent(), /\d+s remaining/, 'time remaining stays visible');
      assert.strictEqual(await page.locator('.dd-dock .dd-bar').count(), 0, 'no redundant progress bar');
      const lay = await page.evaluate(() => { const p = document.querySelector('.dd-paper').getBoundingClientRect(), c = document.querySelector('#ddCards').getBoundingClientRect();
        return { wide: document.querySelector('.dd').classList.contains('wide'), h: p.height, w: p.width, under: p.top >= c.bottom - 1 }; });
      assert(lay.wide && lay.h > 450 && lay.under, `race fills the height beside its controls (${JSON.stringify(lay)})`);
      const mini = await page.evaluate(() => { const m = document.querySelector('#ddMini').getBoundingClientRect(), c = document.querySelector('#ddCards').getBoundingClientRect();
        return { w: m.width, beside: m.right <= c.left + 1 && m.bottom > c.top && m.top < c.bottom, pawns: document.querySelectorAll('#ddMini .pawns circle').length }; });
      assert(mini.w >= 90 && mini.beside && mini.pawns === 2, `mini round board beside the player cards on a large screen (${JSON.stringify(mini)})`);
      await render(page, () => { state.doodle.stage = 'reveal'; state.doodle.answer = 'kite'; state.doodle.standings = [];
        state.doodle.solvers = [['a', 5]]; state.doodle.board_race.players[0].last = 3; state.doodle.board_race.players[0].got = 0; });
      assert.match(await page.locator('#ddRaceResult').textContent(), /Collected Green.*Moved 3 spaces/);
      assert.match(await page.locator('#ddAnnounce').textContent(), /^Picture complete\. Collected Green/);
      await render(page, () => { state.doodle.stage = 'draw'; state.doodle.solvers = []; });
      assert(await page.locator('#ddRaceResult').isHidden(), 'race result only appears on reveal');
      // a gate pass and a lap round are told apart from where the picture started
      await render(page, () => { state.doodle.round = 7; const me = state.doodle.board_race.players[0]; me.level = 1; me.colors = 15; me.position = 14; });
      await render(page, () => { const me = state.doodle.board_race.players[0]; state.doodle.stage = 'reveal'; state.doodle.solvers = [['a', 5]];
        me.level = 2; me.colors = 0; me.position = 0; me.last = 4; me.got = null; });
      assert.match(await page.locator('#ddRaceResult').textContent(), /Moved 4 spaces · .*level 2/);
      assert(await page.locator('#ddRaceResult.up').count(), 'gate pass glows');
      await render(page, () => { state.doodle.round = 8; state.doodle.stage = 'draw'; state.doodle.solvers = []; const me = state.doodle.board_race.players[0]; me.colors = 3; me.position = 15; });
      await render(page, () => { const me = state.doodle.board_race.players[0]; state.doodle.stage = 'reveal'; state.doodle.solvers = [['a', 5]]; me.position = 2; me.last = 4; });
      assert.match(await page.locator('#ddRaceResult').textContent(), /Around again: still need Blue, Purple/);
      await render(page, () => { state.doodle.solvers = []; });
      assert.match(await page.locator('#ddRaceResult').textContent(), /No move this picture/);
      // the winning move: through the last gate onto the trophy, then the game's over
      await render(page, () => { const me = state.doodle.board_race.players[0]; state.doodle.round = 9; state.doodle.stage = 'draw'; me.level = 2; me.colors = 15; me.position = 14; });
      await render(page, () => { const me = state.doodle.board_race.players[0]; state.doodle.stage = 'reveal'; state.doodle.solvers = [['a', 5]]; me.position = 17; me.last = 5; });
      assert.match(await page.locator('#ddRaceResult').textContent(), /Through the last gate/);
      await render(page, () => { state.phase = 'over'; state.winner = 'a'; });
      assert.match(await page.locator('#ddStatus').textContent(), /You won/);
      assert.match(await page.locator('#ddLeft').textContent(), /Game over/);
      assert.match(await page.locator('.dd-race-note').textContent(), /You reached the trophy/);
      const onTrophy = await page.evaluate(() => { const t = getComputedStyle(document.querySelector('#ddRings .dd-pawn.me')).transform.match(/-?[\d.]+/g).slice(4).map(Number); return Math.hypot(...t); });
      assert(onTrophy < 12, `my piece sits on the trophy in the middle (${onTrophy})`);
      await render(page, () => { state.phase = 'playing'; state.winner = null; const me = state.doodle.board_race.players[0]; Object.assign(me, { level: 1, position: 3, colors: 5 }); state.doodle.round = 1; state.doodle.stage = 'draw'; state.doodle.solvers = []; });
      // #480: callouts go on the top of the paper, clear of the letter blanks
      assert.strictEqual(await page.evaluate(() => UI.doodle.calloutPlacement(state)), 'paper');
      const spot = await page.evaluate(() => {
        const y = parseFloat(document.documentElement.style.getPropertyValue('--callout-y')), p = document.querySelector('.dd-paper').getBoundingClientRect();
        const c = document.createElement('div'); c.className = 'kit-callout paper good'; c.textContent = '✅ +5'; document.body.append(c);
        const r = c.getBoundingClientRect(), h = document.querySelector('#ddHint').getBoundingClientRect(); c.remove();
        const hits = !(r.right < h.left || r.left > h.right || r.bottom < h.top || r.top > h.bottom);
        return { inTop: y > p.top && y < p.top + p.height * 0.3, hits };
      });
      assert(spot.inTop && !spot.hits, `callout on the paper's top, not over the hint (${JSON.stringify(spot)})`);
      // #473/#481: my right answer sets off fireworks over the paper, and a callout at that spot
      await render(page, () => { state.doodle.solvers = [['a', 5]]; });
      assert.deepStrictEqual(await page.evaluate(() => callouts.at(-1)), ['✅ +5', 'paper']);
      await page.waitForTimeout(700);
      const lit = await page.evaluate(() => { const c = document.querySelector('.dd-fx'), d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data;
        let n = 0; for (let i = 3; i < d.length; i += 4) if (d[i]) n++; return n; });
      assert(lit > 50, `fireworks drawn (${lit} pixels)`);
      // #475: in classic mode the finished picture is left clear; the answer goes above it and the card under the dock
      await render(page, () => { delete state.doodle.board_race; state.doodle.stage = 'reveal'; state.doodle.answer = 'kite'; state.doodle.scene = 'a kite on a windy hill'; state.doodle.standings = []; });
      const rev = await page.evaluate(() => ({ inPaper: !!document.querySelector('.dd-paper #ddAnswer'), card: !document.querySelector('#ddAnswer').hidden,
        ribbon: !document.querySelector('#ddRibbon').hidden && document.querySelector('#ddRibbon').textContent, form: document.querySelector('#ddForm').hidden,
        scene: document.querySelector('#ddScene').textContent }));
      assert(!rev.inPaper && rev.card && /KITE/.test(rev.ribbon) && rev.form && rev.scene === 'a kite on a windy hill', `reveal layout ${JSON.stringify(rev)}`);
      // #474: once the drawing is done the dock says how long is left
      await render(page, () => { state.doodle.round = 2; state.doodle.stage = 'draw'; state.doodle.solvers = []; state.doodle.drawn = 1; state.doodle.left = 6; });
      assert.match(await page.locator('#ddLeft').textContent(), /Drawing done · last [56]s!/);
      // #479: Enter with an empty box rings the chime
      await render(page, () => { state.doodle.mode = 'chime'; state.doodle.chime = null; state.doodle.drawn = 0.5; state.doodle.left = 20; sent.length = 0; document.activeElement?.blur(); });
      await page.keyboard.press('Enter');
      assert.deepStrictEqual(await page.evaluate(() => sent.at(-1)), ['chime', {}], 'Enter chimes in');
      // Picture twists, streak flames, and live table cheers.
      await render(page, () => {
        state.doodle.round = 4; state.doodle.stage = 'draw'; state.doodle.mode = 'all'; state.doodle.solvers = [];
        state.doodle.strokes = ['M10 10 L40 40', 'M40 10 L10 40', 'M20 60 L80 60', 'M50 20 L50 80'];
        state.doodle.twist = { id: 'flip', icon: '🙃', name: 'Upside-down', note: 'Drawn upside down until reveal' };
        state.doodle.runs = { a: 3 };
        state.doodle.board_race = { ...JSON.parse(JSON.stringify(state.doodle.board_race || null)) };
        delete state.doodle.board_race;
      });
      assert(await page.locator('#ddTwist').isVisible() && /Upside-down/.test(await page.locator('#ddTwist').textContent()), 'twist pill shows');
      assert(await page.evaluate(() => document.querySelector('.dd-paper').classList.contains('twist-active') && document.querySelector('.dd-paper').dataset.twist === 'flip'), 'flip twist active during draw');
      assert(await page.locator('#ddStreak').isVisible() && /3 streak/.test(await page.locator('#ddStreak').textContent()), 'streak pill shows');
      assert(await page.locator('#ddCheers').isHidden(), 'cheer bar stays hidden while still guessing');
      await render(page, () => { state.doodle.twist = { id: 'ghost', icon: '👻', name: 'Vanishing ink', note: 'Older lines fade while drawing' }; });
      assert(await page.evaluate(() => parseFloat(document.querySelectorAll('#ddSvg .dd-ink')[0].style.opacity) < 0.3), 'ghost twist fades older ink');
      await render(page, () => { state.doodle.stage = 'reveal'; state.doodle.answer = 'kite'; state.doodle.standings = []; sent.length = 0; });
      assert(await page.evaluate(() => !document.querySelector('.dd-paper').classList.contains('twist-active') && document.querySelectorAll('#ddSvg .dd-ink')[0].style.opacity === ''), 'reveal restores twist ink and orientation');
      assert(await page.locator('#ddCheers').isVisible(), 'cheer bar appears on reveal');
      await page.locator('.dd-cheer-btn').first().click();
      assert.deepStrictEqual(await page.evaluate(() => sent.at(-1)), ['cheer', { emoji: '😂' }], 'clicking cheer sends action');
      assert.strictEqual(await page.locator('.dd-cheer-pop').count(), 1, 'local cheer floats over the paper');
      await page.evaluate(() => UI.doodle.fast({ kind: 'cheer', r: 4, pid: 'b', name: 'Bo', color: '#00d', emoji: '🔥' }));
      assert.strictEqual(await page.locator('.dd-cheer-pop').count(), 2, 'remote cheer floats over the paper');
      await page.evaluate(() => UI.doodle.unmount());
      await context.close();
      console.log('ok large screen: wide race, callout spot, fireworks, reveal clear of the picture, last seconds, Enter chimes, twists, streaks & cheers');
    }
    // ---- a phone with a swipe keyboard
    {
      const { context, page } = await setup(browser, { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
      assert(!(await page.evaluate(() => document.querySelector('.dd').classList.contains('wide'))), 'phones stack');
      // #476: a send pressed while the swiped word is still composing waits for it, then sends it once
      await page.evaluate(() => {
        const g = document.querySelector('#ddGuess');
        g.dispatchEvent(new CompositionEvent('compositionstart'));
        g.value = 'kite';
        document.querySelector('#ddForm').requestSubmit();
      });
      assert.strictEqual(await page.evaluate(() => sent.length), 0, 'waits while composing');
      await page.evaluate(() => document.querySelector('#ddGuess').dispatchEvent(new CompositionEvent('compositionend', { data: 'kite' })));
      await page.waitForTimeout(400);
      assert.deepStrictEqual(await page.evaluate(() => sent), [['guess', { text: 'kite' }]], 'the swiped word is sent once');
      // in Chime in first a swiped word rings the chime (its keys arrive as Unidentified)
      await render(page, () => { state.doodle.mode = 'chime'; state.doodle.chime = null; sent.length = 0; document.querySelector('#ddForm').hidden = false; });
      await page.evaluate(() => { const g = document.querySelector('#ddGuess'); g.value = 'kite'; g.dispatchEvent(new InputEvent('input', { inputType: 'insertText', data: 'kite' })); });
      assert.deepStrictEqual(await page.evaluate(() => sent.at(-1)), ['chime', {}], 'a swiped word chimes in');
      await page.evaluate(() => UI.doodle.unmount());
      await context.close();
      console.log('ok phone: stacked, swipe keyboard sends after composing and chimes in');
    }
    // Responsive layouts keep the picture and controls within the viewport, including crowded races.
    for (const viewport of [{width: 320, height: 568}, {width: 390, height: 844},
      {width: 844, height: 390}, {width: 768, height: 1024}, {width: 1024, height: 768}, {width: 1440, height: 900}]) {
      const { context, page } = await setup(browser, { viewport });
      for (const race of [false, true]) {
        await render(page, `() => { state.doodle.board_race = ${race ? RACE : 'null'}; }`);
        assert(await page.locator('#ddLeft').isVisible(), 'time remains visible at each viewport');
        if (race) assert(await page.locator('#ddMove').isVisible(), 'move die remains visible at each viewport');
        await page.waitForTimeout(250);
        const layout = await page.evaluate(() => {
          const rect = id => document.querySelector(id).getBoundingClientRect();
          const paper = rect('.dd-paper'), form = rect('#ddForm'), input = rect('#ddGuess'), button = rect('#ddSend');
          return { overflow: document.documentElement.scrollWidth > innerWidth + 1,
            paperWidth: paper.width, paperLeft: paper.left, paperRight: paper.right,
            formWidth: form.width, inputWidth: input.width, buttonWidth: button.width,
            separated: input.right <= button.left + 1 || input.bottom <= button.top + 1 };
        });
        assert(!layout.overflow && layout.paperLeft >= -1 && layout.paperRight <= viewport.width + 1 &&
          layout.paperWidth > 0 && layout.formWidth > 0 && layout.inputWidth > 0 && layout.buttonWidth >= 44 && layout.separated,
          `responsive ${JSON.stringify(viewport)} race=${race}: ${JSON.stringify(layout)}`);
        // Underscore and revealed hints stay on one line with no horizontal clipping, even for the longest answers.
        for (const hint of ['M_______ ___ ______', 'F___ ____________', '____________', 'Y_-__']) {
          await render(page, `() => { state.doodle.stage = 'draw'; state.doodle.hint = ${JSON.stringify(hint)}; }`);
          const hCheck = await page.evaluate(() => {
            const box = document.querySelector('#ddHint'), spans = [...box.querySelectorAll('span')];
            const tops = spans.map((s) => s.offsetTop);
            const r = box.getBoundingClientRect(), first = spans[0]?.getBoundingClientRect(), last = spans.at(-1)?.getBoundingClientRect();
            return {
              count: spans.length,
              singleLine: tops.length ? Math.max(...tops) - Math.min(...tops) < 2 : true,
              fits: !first || (first.left >= r.left - 1 && last.right <= r.right + 1),
              overflow: document.documentElement.scrollWidth > innerWidth + 1,
              label: box.getAttribute('aria-label') || '',
              punct: box.querySelectorAll('span.punct').length,
            };
          });
          assert(hCheck.count === hint.length && hCheck.singleLine && hCheck.fits && !hCheck.overflow && hCheck.label.length > 0,
            `single-line hint ${JSON.stringify(hint)} at ${JSON.stringify(viewport)} race=${race}: ${JSON.stringify(hCheck)}`);
          if (hint.includes('-')) assert.strictEqual(hCheck.punct, 1, 'hyphen renders as punctuation separator');
        }
        // Reveal ribbon never clips long answers on narrow screens.
        await render(page, `() => { state.doodle.stage = 'reveal'; state.doodle.answer = 'macaroni and cheese'; state.doodle.hint = 'MACARONI AND CHEESE'; state.doodle.standings = []; state.doodle.solvers = []; }`);
        const rCheck = await page.evaluate(() => {
          const ribEl = document.querySelector('#ddRibbon'), rib = ribEl.getBoundingClientRect();
          const box = document.querySelector('#ddHint'), spans = [...box.querySelectorAll('span')];
          const tops = spans.map((s) => s.offsetTop);
          return {
            ribFits: rib.left >= -1 && rib.right <= innerWidth + 1 && ribEl.scrollWidth <= ribEl.clientWidth + 2,
            singleLine: Math.max(...tops) - Math.min(...tops) < 2,
            overflow: document.documentElement.scrollWidth > innerWidth + 1,
          };
        });
        assert(rCheck.ribFits && rCheck.singleLine && !rCheck.overflow, `reveal fit at ${JSON.stringify(viewport)} race=${race}: ${JSON.stringify(rCheck)}`);
        await render(page, `() => { state.doodle.stage = 'draw'; state.doodle.hint = '_____'; }`);
      }
      await page.evaluate(() => UI.doodle.unmount());
      await context.close();
    }
    console.log('ok responsive classic and race layouts, single-line hints, and reveal ribbons from narrow phones to desktop');
  } finally { await browser.close(); }
})().catch((e) => { console.error(e); process.exit(1); });
