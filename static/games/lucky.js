// Lucky Letters: a three.js prize wheel (SVG fallback without WebGL) and a phrase board.
// The server picks where the wheel stops; every client animates the same spin to it.
UI.lucky = (() => {
  let S, ctx, gfx = null, raf = 0, resizeObs = null, keyHandler = null, lastRound = null, stealShown = null, lastRoundScores = null, turnWasMine = null;
  let rest = 0, anim = null, seenSpin = 0, prevBoard = '', cheered = 0, prevBank = null, prevTotal = null, flipAt = {};
  // ideas #918–#937: pending flip sounds (cancelled on unmount / new round), the pointer's swing
  let flipTimers = [], ptr = { a: 0, v: 0 }, lastFrame = 0;
  const clearFlips = () => { flipTimers.forEach(clearTimeout); flipTimers = []; };
  let N = 16, SLICE = (Math.PI * 2) / N;
  // #2161.19 wheel themes, unlocked on this device by solving and winning
  const THEMES = {
    classic: { name: '🎡 Classic', colors: ['#e63946', '#f4a261', '#2a9d8f', '#264653', '#e9c46a', '#8338ec', '#3a86ff', '#06d6a0'], need: null },
    neon: { name: '🌈 Neon', colors: ['#ff2a6d', '#05d9e8', '#d1f7ff', '#7700ff', '#01ff89', '#ff9f1c', '#ff00e4', '#3d5afe'], need: ['solves', 3] },
    candy: { name: '🍬 Candy', colors: ['#ffafcc', '#bde0fe', '#cdb4db', '#ffc8dd', '#a2d2ff', '#f9dcc4', '#caffbf', '#fdffb6'], need: ['solves', 8] },
    gold: { name: '🏆 Gold', colors: ['#b8860b', '#3b2a12', '#daa520', '#5a3e1b', '#ffd700', '#8b5a2b', '#f0c040', '#2c1e0e'], need: ['wins', 2] },
  };
  const lkStats = () => { try { return JSON.parse(localStorage.getItem('lk.stats') || '{}'); } catch { return {}; } };
  const themeOK = (k) => { const n = THEMES[k]?.need; return !n || (lkStats()[n[0]] || 0) >= n[1]; };
  let theme = (() => { try { const t = localStorage.getItem('lk.theme'); return THEMES[t] && themeOK(t) ? t : 'classic'; } catch { return 'classic'; } })();
  let COLORS = THEMES[theme].colors;
  const SPECIAL = { bust: '#111111', skip: '#6c757d', wild: '#9b5de5', steal: '#f77f00', jackpot: '#ffd60a', vowel: '#00b4d8', peek: '#4cc9f0', mystery: '#560bad', buzz: '#ef476f' };
  const GUIDE = { number: 'Call a consonant: that much for each one on the board.', bust: '💀 Lose this round\'s bank and your turn.', skip: '⛔ Your turn ends.', wild: '🎁 A free letter turns over and pays 250 each.',
    steal: '🦊 Call right: 300 a letter and take 500 from the leader.', jackpot: '⚡ Call right to win the whole jackpot.', vowel: '✨ Call a vowel (100 each).', peek: '🔍 A letter turns over, no cash; spin again or solve.',
    mystery: '❓ Call right: a coin flip, +1,500 or −500.', buzz: '🔔 Everyone may solve for 6 s, one guess each.' };
  let seenStats = '', replaySpin = null, prevStage = '';
  const CONS = 'BCDFGHJKLMNPQRSTVWXYZ', VOW = 'AEIOU', MIND_READER = 500;   // #1663 (the server's MIND_READER)
  const $ = (id) => document.getElementById(id);
  const colorOf = (w, i) => SPECIAL[w.value] || COLORS[i % COLORS.length];
  const setN = (wedges) => { if (wedges?.length && wedges.length !== N) { N = wedges.length; SLICE = (Math.PI * 2) / N; } };
  // dark text on the light wedges (yellow, sand, mint, orange, cyan, jackpot), white on the rest (#74)
  const inkOf = (hex) => {
    const lin = (i) => { const c = parseInt(hex.slice(i, i + 2), 16) / 255; return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; };
    return 0.2126 * lin(1) + 0.7152 * lin(3) + 0.0722 * lin(5) > 0.3 ? '#111' : '#fff';
  };
  const textOf = (w) => (typeof w.value === 'number' ? String(w.value) : w.label);
  const num = (n) => Number(n || 0).toLocaleString();

  // ---------- where to stop: same answer on every client
  function targetAngle(spin, from) {
    const jitter = ((((spin.id * 9301 + 49297) % 233280) / 233280) - 0.5) * SLICE * 0.7;
    const centre = (spin.wedge + 0.5) * SLICE + jitter;               // clockwise from the top
    const need = (((-centre - from) % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2);
    return from + spin.turns * Math.PI * 2 + need;
  }
  const ease = (t) => 1 - (1 - t) ** 3;

  function currentAngle(now) {
    if (!anim) return rest;
    const t = Math.min(1, (now - anim.start) / anim.dur);
    if (t >= 1) { rest = anim.to % (Math.PI * 2); anim = null; return rest; }
    return anim.from + (anim.to - anim.from) * ease(t);
  }

  // ---------- three.js wheel
  function wheelTexture(T, wedges) {
    const c = document.createElement('canvas'); c.width = c.height = 1024;
    const g = c.getContext('2d');
    if (!g) return null;
    const R = 512;
    wedges.forEach((w, i) => {
      const a0 = -Math.PI / 2 + i * SLICE, a1 = a0 + SLICE;
      g.beginPath(); g.moveTo(R, R); g.arc(R, R, R, a0, a1); g.closePath();
      g.fillStyle = colorOf(w, i); g.fill();
      g.strokeStyle = '#ffffffaa'; g.lineWidth = 4; g.stroke();
      g.save(); g.translate(R, R); g.rotate(a0 + SLICE / 2);
      g.fillStyle = inkOf(colorOf(w, i));
      g.font = 'bold 50px system-ui, sans-serif'; g.textAlign = 'right'; g.textBaseline = 'middle';
      g.fillText(textOf(w), R - 34, 0);
      g.restore();
    });
    const tex = new T.CanvasTexture(c);
    tex.anisotropy = 4;
    tex.colorSpace = T.SRGBColorSpace;   // #919: the wedge colours as painted
    return tex;
  }

  function initThree() {
    const T = window.THREE, stage = $('lkStage');
    const renderer = GL3.renderer({ alpha: true }, { onLost: () => {
      if (!gfx || gfx.renderer !== renderer) return;
      gfx.stg?.dispose(); renderer.dispose(); renderer.domElement.remove(); gfx = null;
      if (stage.isConnected) { initThree(); resize(); }
    } });
    if (!renderer) return;
    const tex = wheelTexture(T, S.lucky.wedges);
    if (!tex) { renderer.dispose(); return; }
    stage.prepend(renderer.domElement);
    const scene = new T.Scene(), camera = new T.PerspectiveCamera(38, 1, 0.1, 100);
    camera.position.set(0, -1.2, 15); camera.lookAt(0, 0.2, 0);
    const stg = GL3.stage(renderer, scene, { exposure: 1.1, hemi: [0xffffff, 0x5a4630, 0.6], key: false, env: true });  // the room shows in the gold rim (#919)
    const key = new T.SpotLight(0xffffff, 1.0, 60, Math.PI / 5, 0.4); key.position.set(4, 8, 14); scene.add(key);
    const wheel = new T.Group(); scene.add(wheel);
    const face = new T.Mesh(new T.CircleGeometry(5, 96), new T.MeshStandardMaterial({ map: tex, roughness: 0.55 }));
    face.position.z = 0.31; wheel.add(face);
    const body = new T.Mesh(new T.CylinderGeometry(5, 5, 0.6, 96), new T.MeshStandardMaterial({ color: 0x3b2a12, metalness: 0.3 }));
    body.rotation.x = Math.PI / 2; wheel.add(body);
    const rim = new T.Mesh(new T.TorusGeometry(5.05, 0.18, 16, 120), new T.MeshStandardMaterial({ color: 0xffd166, metalness: 0.8, roughness: 0.25 }));
    rim.position.z = 0.32; wheel.add(rim);
    // #1666: a halo behind the wheel takes the colour of the wedge that was landed on, so the result sits in its glow
    const halo = new T.Mesh(new T.TorusGeometry(5.5, 0.32, 16, 120), new T.MeshBasicMaterial({ color: 0xffd166, transparent: true, opacity: 0.55, toneMapped: false, depthWrite: false }));
    halo.position.z = -0.25; wheel.add(halo);
    const pegGeo = new T.CylinderGeometry(0.09, 0.09, 0.45, 12), pegMat = new T.MeshStandardMaterial({ color: 0xffffff, metalness: 0.6 });
    for (let i = 0; i < N; i++) {
      const a = Math.PI / 2 - i * SLICE, peg = new T.Mesh(pegGeo, pegMat);
      peg.rotation.x = Math.PI / 2; peg.position.set(Math.cos(a) * 4.75, Math.sin(a) * 4.75, 0.55); wheel.add(peg);
    }
    const hub = new T.Mesh(new T.CylinderGeometry(0.75, 0.75, 0.5, 48), new T.MeshStandardMaterial({ color: 0xffd166, metalness: 0.8, roughness: 0.3 }));
    hub.rotation.x = Math.PI / 2; hub.position.z = 0.5; wheel.add(hub);
    // #1676: the hub takes the spinning player's colour while their wheel is turning
    const pointer = new T.Mesh(new T.ConeGeometry(0.45, 1.1, 24), new T.MeshStandardMaterial({ color: 0xef476f, metalness: 0.3 }));
    pointer.rotation.z = Math.PI; pointer.position.set(0, 5.45, 0.8); scene.add(pointer);
    gfx = { renderer, scene, camera, wheel, pointer, stg, halo, hub };
    $('lkSvg').hidden = true;
    resize();
  }

  // ---------- SVG fallback wheel
  function buildSvg(wedges) {
    const r = 100, parts = [];
    wedges.forEach((w, i) => {
      const a0 = -Math.PI / 2 + i * SLICE, a1 = a0 + SLICE;
      const p = (a) => `${r + r * Math.cos(a)},${r + r * Math.sin(a)}`;
      parts.push(`<path d="M${r},${r} L${p(a0)} A${r},${r} 0 0,1 ${p(a1)} Z" fill="${colorOf(w, i)}" stroke="#fff8"/>`);
      const mid = (a0 + SLICE / 2) * 180 / Math.PI;
      // #925: a long label gets smaller type (and a tighter run) so it stays inside its slice
      const label = textOf(w), fs = Math.max(5.5, Math.min(9, 58 / Math.max(1, [...label].length)));
      parts.push(`<text x="${r * 1.9}" y="${r}" transform="rotate(${mid} ${r} ${r})" text-anchor="end" dominant-baseline="middle"
        font-size="${fs.toFixed(1)}" font-weight="700" fill="${inkOf(colorOf(w, i))}"${[...label].length > 6 ? ' textLength="62" lengthAdjust="spacingAndGlyphs"' : ''}>${label}</text>`);
    });
    return `<svg viewBox="0 0 200 200" class="lk-wheel"><g id="lkSvgWheel">${parts.join('')}</g>
      <circle cx="100" cy="100" r="14" fill="#ffd166"/></svg><div class="lk-pointer" id="lkSvgPtr">▼</div>`;
  }

  function resize() {
    const stage = $('lkStage'); if (!stage || !gfx) return;
    const w = stage.clientWidth, h = stage.clientHeight;
    gfx.renderer.setSize(w, h); gfx.camera.aspect = w / h;
    // Back the camera off until the whole wheel (rim ±5.3, pointer up to 6) fits with a margin, at any aspect.
    const t = Math.tan((gfx.camera.fov * Math.PI) / 360), dist = Math.max(6.4 / t, 5.8 / (t * (w / h || 1)));
    gfx.camera.position.set(0, -1.0, dist); gfx.camera.lookAt(0, 0.35, 0);
    gfx.camera.updateProjectionMatrix();
  }

  // the letter clock (#63): a bar that empties while a letter is due, for everyone at the table
  let clockFrom = 0, clockLeft = null;
  function tickClock(now) {
    const bar = $('lkClock'), L = S?.lucky;
    // #926: the bar runs whenever a turn clock is running: calling a letter, or spinning / solving
    const due = L && S.phase === 'playing' && (L.stage === 'letter' || L.stage === 'vowel' || L.stage === 'spin') && clockLeft != null && L.clock;
    if (!bar) return;
    bar.hidden = !due;
    if (!due) return;
    const left = Math.max(0, clockLeft - (now - clockFrom) / 1000), fill = bar.firstElementChild;
    fill.firstElementChild.style.width = `${(left / L.clock) * 100}%`;
    fill.classList.toggle('last', left < 5);
    const span = L.stage === 'spin' ? Math.max(L.clock, clockLeft) : L.clock;
    fill.firstElementChild.style.width = `${(left / span) * 100}%`;
    bar.lastElementChild.textContent = L.stage === 'spin' ? `⏱️ ${Math.ceil(left)}s to spin, buy or solve` : `⏱️ ${Math.ceil(left)}s to call a letter`;
  }

  function tick(now) {
    raf = requestAnimationFrame(tick);
    tickClock(now);
    const dt = Math.min(0.05, lastFrame ? (now - lastFrame) / 1000 : 0.016); lastFrame = now;
    const endAt = anim ? anim.start + anim.dur : 0;
    const spinning = !!anim, a = currentAngle(now);
    // a ratchet click each time a peg passes the pointer, and the wedge's own sound where it stops
    const peg = Math.floor(a / SLICE);
    const pegPassed = anim && peg !== lastPeg && lastPeg != null;
    if (pegPassed) ctx?.sfx?.('tick');
    lastPeg = peg;
    // #923: a spin that ended while the tab was hidden lands quietly (no stale bust or jackpot cue later)
    if (spinning && !anim && now - endAt < 800) landSound();
    if (gfx) {
      gfx.wheel.rotation.z = -a;
      // #920: the pointer is a damped pendulum: each peg kicks it, a spring brings it back
      if (pegPassed) ptr.v += 7 * Math.min(1, (anim ? (anim.to - anim.from) / anim.dur * 60 : 0.3));
      ptr.v += (-90 * ptr.a - 7 * ptr.v) * dt; ptr.a = Math.max(-0.15, Math.min(0.6, ptr.a + ptr.v * dt));
      gfx.pointer.rotation.z = Math.PI + ptr.a;
      // #1666: the halo follows the wedge last landed on (or the one under the pointer while it turns)
      const L = S?.lucky, wi = anim ? null : L?.spin?.wedge, hue = wi != null && L?.wedges?.[wi] != null ? colorOf(L.wedges[wi], wi) : null;
      if (hue && gfx.halo && gfx.haloHue !== hue) { gfx.halo.material.color.set(hue); gfx.haloHue = hue; }
      // #1676: whose spin it is: the hub takes that player's colour during the wheel stage
      const spinner = L?.stage === 'wheel' && L.spin?.by ? ctx.player?.(L.spin.by)?.color : null, hubHue = spinner || '#ffd166';
      if (gfx.hub && gfx.hubHue !== hubHue) { gfx.hub.material.color.set(hubHue); gfx.hubHue = hubHue; }
      gfx.renderer.render(gfx.scene, gfx.camera);
    } else {
      const g = $('lkSvgWheel');
      if (g) g.setAttribute('transform', `rotate(${(a * 180) / Math.PI} 100 100)`);
      // #1671: the 2D pointer flicks with each peg, like the 3D one (a spring back to rest)
      const pt = $('lkSvgPtr');
      if (pt) { ptr.v += (-90 * ptr.a - 7 * ptr.v) * dt; if (pegPassed) ptr.v += 7 * Math.min(1, (anim ? (anim.to - anim.from) / anim.dur * 60 : 0.3)); ptr.a = Math.max(-0.15, Math.min(0.6, ptr.a + ptr.v * dt)); pt.style.transform = `translateX(-50%) rotate(${ptr.a * 180 / Math.PI}deg)`; }
    }
  }

  let lastPeg = null;
  function landSound() {
    const L = S?.lucky, w = L?.spin && L.wedges[L.spin.wedge];
    if (!w) return;
    const v = w.value;
    if (v === 'bust') { ctx.sfx('wrong'); Kit.callout('💀 BUST', 'bad', { ms: 1100 }); }
    else if (v === 'jackpot') { ctx.sfx('fanfare'); Kit.callout('⚡ JACKPOT', 'gold'); }
    else if (v === 'steal') { ctx.sfx('whoosh'); Kit.callout('🦊 Steal!', 'gold', { ms: 1100 }); }
    else if (v === 'skip') { ctx.sfx('thud'); Kit.callout('⛔ SKIP', 'bad', { ms: 900 }); }
    else if (v === 'wild') { ctx.sfx('power'); Kit.callout('🎁 WILD', 'gold', { ms: 1100 }); }      // #922
    else if (v === 'vowel') { ctx.sfx('tag'); Kit.callout('✨ VOWEL', 'info', { ms: 900 }); }
    else if (v === 'peek') { ctx.sfx('flip'); Kit.callout('🔍 PEEK', 'info', { ms: 900 }); }
    else if (v === 'mystery') { ctx.sfx('power'); Kit.callout('❓ MYSTERY', 'gold', { ms: 1100 }); }
    else if (v === 'buzz') { ctx.sfx('fanfare'); Kit.callout('🔔 BUZZ: anyone can solve!', 'gold', { ms: 1400 }); }
    else {
      ctx.sfx('place');  // a cash wedge is only a chance: a neutral clack, the chime waits for a right letter
      const stage = document.getElementById('lkStage');
      if (stage && typeof v === 'number') Kit.stamp(stage, `💰 ${num(v)}`, 'gold', 900);  // the value it landed on
    }
  }
  // the game plays its own sounds (ownSounds), so the turn's outcome gets one clear cue here
  let heard = null;
  function outcomeSound() {
    const e = S.log?.at(-1);
    if (!e || e.id === heard) return;
    const first = heard == null; heard = e.id;
    if (first || ctx.peek == null) return;
    if (/🔮/.test(e.text)) { ctx.sfx('win'); Kit.callout('🔮 MIND READER', 'gold', { ms: 1400 }); }   // #922
    else if (/^(❌|🙅|🔁|⏰)/.test(e.text)) ctx.sfx('bad');
    else if (/^✅/.test(e.text)) ctx.sfx('good');
    // #1664: the wheel's special results each get their own cue
    else if (/^⚡/.test(e.text)) ctx.sfx('fanfare');   // jackpot
    else if (/^🦊/.test(e.text)) ctx.sfx('whoosh');   // steal
    else if (/^💀/.test(e.text)) ctx.sfx('thud');     // bust
  }

  // ---------- mount / render
  function mount(main, side) {
    rest = 0; anim = null; seenSpin = 0; prevBoard = ''; cheered = 0; prevBank = null; prevTotal = null; flipAt = {};
    main.innerHTML = `<div class="lucky">
      <div id="lkStage" class="lk-stage"><div id="lkSvg"></div><div id="lkResult" class="lk-result"></div><div id="lkStand" class="st-float" hidden></div>
        <details class="lk-legend"><summary>ⓘ Wedge rules</summary><ul>
          <li><b>Points</b>: each letter you call pays the wedge's value (250 to 900)</li>
          <li><b>🎁 Wild</b>: a free letter is revealed for you</li>
          <li><b>🦊 Steal</b>: call a letter right and take 500 from the leader</li>
          <li><b>⚡ Jackpot</b>: a correct letter wins the pot</li>
          <li><b>✨ Vowel</b>: 100 per vowel; the only way to call a vowel</li>
        </ul></details></div>
      <div class="lk-cat" id="lkCat"></div>
      <div id="lkBoard" class="lk-board"></div>
      <div id="lkKeys" class="lk-keys lk-keys-main"></div>
      <div id="lkWarn" class="lk-warn" hidden></div>
      <div id="lkVote" class="lk-vote" hidden></div>
      <div id="lkFinal" class="lk-final" hidden></div>
    </div>`;
    side.innerHTML = `<div class="panel">
      <div id="lkStatus" class="seat-row"></div>
      <div id="lkJackpot" class="hint left"></div>
      <div id="lkMind" class="lk-mind" hidden></div>
      <div class="lk-actions">
        <div id="lkClock" class="lk-clock" hidden><div class="dd-bar"><span></span></div><small></small></div>
        <button id="lkSpin" class="primary big">🎡 SPIN</button>
        <button id="lkBuy" class="lk-buy" hidden></button>
        <div id="lkRisk" class="row" hidden><button id="lkRiskGo" class="primary">🎲 Risk it</button><button id="lkRiskNo">Pass</button></div>
        <form id="lkSolveForm" class="row"><input id="lkSolve" placeholder="Solve the puzzle…" autocomplete="off"><button disabled>Solve</button></form>
        <small id="lkFit" class="lk-fit" aria-live="polite"></small>
      </div>
      <table id="lkScores" class="scores"></table>
      <div id="lkEnd" class="lk-end"></div>
      <details id="lkArchive" class="lk-archive" hidden><summary></summary><div id="lkArcList"></div></details>
      <details class="lk-more"><summary>🎡 Wheel guide &amp; practice</summary><div id="lkGuide"></div><button id="lkPractice">🎡 Practice spin</button><p id="lkPracticeOut" class="hint left"></p><div id="lkThemes" class="lk-themes"></div></details>
      <details class="lk-more" id="lkDaily"><summary>📅 Daily puzzle</summary><div id="lkDailyBox"></div></details>
      <details class="lk-more"><summary>📝 Add a room puzzle</summary><p class="hint left">Type a phrase for the others to solve: it stays hidden (even from this screen) and turns up in the next game. You can't solve your own.</p>
        <form id="lkCustomForm" class="row"><input id="lkCustom" type="password" autocomplete="off" placeholder="Your phrase…" maxlength="40"><button>Add</button></form><small id="lkCustomN" class="hint left"></small></details></div>`;
    arcKey = '';
    $('lkSpin').onclick = () => ctx.quiet(ctx.act('spin'));
    $('lkBuy').onclick = () => ctx.quiet(ctx.act('buy'));
    $('lkRiskGo').onclick = () => ctx.quiet(ctx.act('risk'));
    $('lkRiskNo').onclick = () => ctx.quiet(ctx.act('pass'));
    $('lkPractice').onclick = practiceSpin;
    $('lkCustomForm').onsubmit = (e) => { e.preventDefault(); const v = $('lkCustom').value.trim(); if (!v) return; ctx.act('custom', { phrase: v }).then(() => { $('lkCustom').value = ''; ctx.toast('📝 Added: it shows up in the next game.'); }).catch((err) => ctx.toast(err?.message || String(err))); };
    seenStats = ''; replaySpin = null; prevStage = ''; dailyKey = ''; guideKey = '';
    $('lkSolveForm').onsubmit = (e) => {
      e.preventDefault();
      const guess = $('lkSolve').value.trim();
      if (!guess) return;
      // #671: a guess with the wrong word lengths can't be right: say so instead of losing the turn
      const want = shape(S.lucky.stage === 'final' ? S.lucky.final?.mask : S.lucky.board), got = shape(guess);
      if (want !== got) return ctx.toast(`The puzzle's words have ${want.replaceAll(' ', '·')} letters; yours have ${got.replaceAll(' ', '·') || 'none'}.`);
      ctx.act(S.lucky.stage === 'final' ? 'final' : 'solve', { guess }).then(() => { $('lkSolve').value = ''; const sb = $('lkSolveForm')?.querySelector('button'); if (sb) sb.disabled = true; $('lkFit').textContent = ''; }).catch((err) => ctx.toast(err?.message || String(err)));   // #933: a repeat says so
    };
    $('lkSolve').oninput = () => {
      const want = shape(S.lucky.board), got = shape($('lkSolve').value);
      $('lkFit').textContent = !got ? '' : want === got ? '✓ The word lengths fit' : `Letters per word: ${got.replaceAll(' ', '·')} (needs ${want.replaceAll(' ', '·')})`;
      $('lkFit').classList.toggle('ok', !!got && want === got);
      // #1677: the Solve button waits until the word lengths fit, so a wrong-length guess isn't sent at all
      const btn = $('lkSolveForm').querySelector('button'); if (btn) btn.disabled = !(got && want === got);
    };
    // #671: type a letter to call it when a letter is due
    keyHandler = (e) => {
      const L = S?.lucky;
      if (!L || e.ctrlKey || e.metaKey || e.altKey || e.repeat || e.target.closest?.('input, textarea, select')) return;
      // #1660: Space spins on your turn (not when a button has focus: that press belongs to the button)
      if (e.code === 'Space' && L.stage === 'spin' && S.turn === S.me?.id && !e.target.closest?.('button, a, summary')) {
        e.preventDefault(); ctx.quiet(ctx.act('spin')); return;
      }
      const ch = e.key.length === 1 ? e.key.toUpperCase() : '';
      if (!/^[A-Z]$/.test(ch) || S.turn !== S.me?.id || !(L.stage === 'letter' || L.stage === 'vowel')) return;
      if (!(L.stage === 'vowel' ? VOW : CONS).includes(ch)) return ctx.toast(L.stage === 'vowel' ? 'Call a vowel: A E I O U.' : 'Call a consonant.');
      if (L.called.includes(ch)) return ctx.toast(`${ch} has been called.`);
      e.preventDefault();
      ctx.quiet(ctx.act('letter', { letter: ch }));
    };
    addEventListener('keydown', keyHandler);
    resizeObs = window.ResizeObserver ? new ResizeObserver(resize) : null;
    resizeObs?.observe($('lkStage'));
    raf = requestAnimationFrame(tick);
  }

  // letters per word, e.g. "4 5 3", for the solve check (#671)
  const shape = (text) => String(text || '').toUpperCase().replace(/[-\u2013]/g, ' ').split(/\s+/).map((w) => w.replace(/[^A-Z_]/g, '').length).filter(Boolean).join(' ');

  function unmount() {
    if (keyHandler) removeEventListener('keydown', keyHandler);
    keyHandler = null;
    cancelAnimationFrame(raf);
    resizeObs?.disconnect();
    clearFlips();
    // #918: free the wheel's meshes, materials and textures too
    if (gfx) {
      const seen = new Set();
      gfx.scene.traverse((o) => { for (const x of [o.geometry, ...[].concat(o.material || [])]) if (x && !seen.has(x)) { seen.add(x); x.map?.dispose?.(); x.dispose?.(); } });
      gfx.stg?.dispose(); gfx.renderer.dispose(); gfx.renderer.domElement?.remove(); gfx = null;
    }
  }

  function render(s, c) {
    S = s; ctx = c;
    const L = S.lucky;
    setN(L.wedges);
    if (!$('lkSvg').innerHTML) {
      $('lkSvg').innerHTML = buildSvg(L.wedges);
      GL3.load().then(initThree).catch(() => {});
    }
    // start (or join) the spin animation when the server reports a new spin
    if (L.spin && L.spin.id !== seenSpin) {
      seenSpin = L.spin.id;
      const now = performance.now();
      const from = currentAngle(now);
      const dur = L.spin.secs * 1000;
      if (L.spin.left > 0) anim = { from, to: targetAngle(L.spin, from), start: now - (dur - L.spin.left * 1000), dur };
      else { rest = targetAngle(L.spin, from) % (Math.PI * 2); anim = null; }
      $('lkResult').textContent = '';
    }
    standingsCard($('lkStand'), L.standings, { title: `After puzzle ${L.round} of ${L.rounds}`, fmt: num });
    if (L.stage === 'solved' && L.last) {
      // #931: how it adds up
      const res = $('lkResult'); res.replaceChildren(ctx.el('b', '', `🎉 ${L.last.by} +${num(L.last.won)}`));
      if (L.last.parts?.length > 1) { const ul = ctx.el('div', 'lk-parts'); for (const [label, n] of L.last.parts) ul.append(ctx.el('small', '', `${label} ${n >= 0 ? '+' : ''}${num(n)}`)); res.append(ul); }
      if (cheered !== L.round) { cheered = L.round; ctx.confetti?.(); }
    } else if (L.stage !== 'wheel' && L.spin && L.wedge != null) {
      const w = L.wedges[L.spin.wedge];
      $('lkResult').textContent = L.stage === 'spin' && typeof w.value === 'number' ? '' : textOf(w);
    }

    // #1665: a new round starts with a clean solve box (no half-typed guess or stale length hint)
    if (lastRound !== L.round) { lastRound = L.round; if ($('lkSolve')) $('lkSolve').value = ''; if ($('lkFit')) $('lkFit').textContent = ''; const sb = $('lkSolveForm')?.querySelector('button'); if (sb) sb.disabled = true; }
    // board: new letters flip in
    outcomeSound();
    $('lkCat').textContent = L.stage === 'vote' ? `Round ${L.round}/${L.rounds} · 🗳 vote for the category` : L.final ? `🏁 Final · ${L.final.category}` : `Round ${L.round}/${L.rounds} · ${L.category}${L.speed ? ' · ⚡ SPEED' : ''}${L.streak?.n >= 2 ? ` · 🔥 ${ctx.player(L.streak.by)?.name ?? ''} ×${L.streak.n}` : ''}`;
    const board = $('lkBoard'); board.innerHTML = '';
    // newly found letters turn over one after another, each with a click, like a host turning tiles
    let k = 0, turned = 0;
    const now = performance.now();
    if (L.board.length !== prevBoard.length) { flipAt = {}; clearFlips(); }
    const solving = L.stage === 'solved' || S.phase !== 'playing';
    const shownBoard = L.final?.mask || (L.stage === 'vote' ? '' : L.board);
    for (const word of shownBoard.split(' ').filter(Boolean)) {
      const wEl = ctx.el('div', 'lk-word');
      for (const ch of word) {
        const shown = ch !== '_';
        const fresh = shown && prevBoard && prevBoard[k] === '_';
        if (fresh && motionOK()) {
          const at = turned++ * (solving ? 0.06 : 0.32);
          flipAt[k] = now + at * 1000;
          if (!solving) flipTimers.push(setTimeout(() => ctx.sfx('flip'), at * 1000));
        }
        // a tile still turning (its flip may have been scheduled a render or two ago) carries on where it was
        const turning = shown && flipAt[k] != null && flipAt[k] + 500 > now;
        const t = ctx.el('span', 'lk-tile' + (shown ? ' on' : '') + (turning ? ' flip' : '') + (shown && L.wild && ch === L.wild ? ' wild' : ''), shown ? ch : '');
        if (turning) t.style.animationDelay = (flipAt[k] - now) / 1000 + 's';
        wEl.append(t); k++;
      }
      board.append(wEl); k++;
    }
    prevBoard = L.board;
    // money won this turn floats up off the board
    if (prevBank && S.turn) {
      const gain = (L.bank[S.turn] ?? 0) - (prevBank[S.turn] ?? 0);
      // #1658: tracked like the flips, so a new puzzle or leaving the game drops a pending popup
      if (gain > 0) flipTimers.push(setTimeout(() => Kit.flyText(board, `+${num(gain)}`, 'gold'), Math.min(turned, 6) * 320));
    }

    const mine = ctx.myTurn, stage = L.stage;
    const turnName = ctx.player(S.turn)?.name ?? '';
    $('lkStatus').textContent = S.phase !== 'playing' ? `Answer: ${L.board}`
      : stage === 'vote' ? '🗳 Vote for the next category'
      : stage === 'speed' ? `⚡ Speed round: solve now for ${num(L.speed?.value)}${L.speed?.locked?.includes(S.me?.id) ? ' (you had your guess)' : ''}`
      : stage === 'buzz' ? `🔔 BUZZ! Anyone can solve${L.buzzLocked?.includes(S.me?.id) ? ' (you had your guess)' : ''}`
      : stage === 'risk' ? (mine ? `🎲 You're behind: pay ${num(L.risk)} for one more spin?` : `🎲 ${turnName} may risk ${num(L.risk)} for another spin…`)
      : stage === 'wager' ? '🏁 Place your wager'
      : stage === 'final' ? '🏁 One guess at the final puzzle'
      : stage === 'solved' ? `🎉 ${L.last?.by ?? ''} solved it! Next puzzle coming up…`
      : stage === 'wheel' ? `🎡 ${turnName} is spinning…`
      : !mine ? `${turnName}'s turn`
      : stage === 'letter' ? `Call a consonant — ${num(L.value)} each${L.wedge === 'jackpot' ? ` + ⚡ ${num(L.jackpot)}` : L.wedge === 'steal' ? ' + 🦊 steal' : ''}`
      : stage === 'vowel' ? (L.wedge === 'bought' ? 'Call your vowel 💰' : 'Call a vowel ✨') : 'Spin the wheel or solve!';
    // #1663: the Mind Reader bonus, live: on while half the letters or more are still blank
    const blanks = [...String(L.board || '')].filter((ch) => ch === '_').length, shown = [...String(L.board || '')].filter((ch) => /[A-Z]/.test(ch)).length;
    const mindOn = blanks > 0 && blanks * 2 >= blanks + shown && !L.final?.mask;
    $('lkMind').hidden = !mindOn;
    $('lkMind').textContent = `🔮 Mind Reader active: ${blanks} of ${blanks + shown} letters hidden, solve for +${MIND_READER}`;
    $('lkJackpot').textContent = `⚡ Jackpot: ${num(L.jackpot)} · grows +${num(L.jackpotStep || 100)} every spin that misses it, back to ${num(L.jackpotBase || 1000)} once won`;   // #932
    const warn = $('lkWarn'), wt = S.phase === 'playing' && L.vowelsOnly && L.stage !== 'solved' ? `🔤 Only vowels are hidden: ${L.buy ? `buy one (${num(L.buy)}), ` : ''}land on ✨ VOWEL, or solve!` : '';
    if (warn.textContent !== wt) { warn.textContent = wt; warn.hidden = !wt; }   // #936
    clockFrom = performance.now(); clockLeft = S.timeLeft ?? null;
    $('lkSpin').hidden = !(mine && stage === 'spin');
    // #1674: when the turn comes round to you, a soft chime and a pulse on the spin button
    const turnNow = !!mine;
    if (turnNow && !turnWasMine && turnWasMine !== null) { ctx.sfx('place'); $('lkSpin').classList.remove('lk-cue'); void $('lkSpin').offsetWidth; $('lkSpin').classList.add('lk-cue'); }
    turnWasMine = turnNow;
    $('lkSpin').disabled = L.consLeft === false;
    $('lkSpin').textContent = L.consLeft === false ? '🎡 No consonants left: solve!' : '🎡 SPIN';
    const buy = $('lkBuy'), bank = L.bank[S.me.id] ?? 0, vowelsLeft = [...VOW].some((v) => !L.called.includes(v));
    buy.hidden = !(mine && stage === 'spin' && L.buy);
    buy.disabled = bank < (L.buy ?? 0) || !vowelsLeft;
    buy.textContent = !vowelsLeft ? '💰 No vowels left' : `💰 Buy a vowel (${num(L.buy)})`;
    buy.title = bank < (L.buy ?? 0) ? `You need ${num(L.buy)} in this round's bank.` : '';
    const openSolve = (stage === 'speed' && !L.speed?.locked?.includes(S.me?.id)) || (stage === 'buzz' && !L.buzzLocked?.includes(S.me?.id))
      || (stage === 'final' && !L.final?.guessed?.includes(S.me?.id));
    $('lkSolveForm').hidden = !((mine && stage === 'spin') || (openSolve && L.seats.includes(S.me?.id))) || !!L.author;
    $('lkSolve').placeholder = L.author ? 'You wrote this one!' : stage === 'final' ? 'Your one final guess…' : 'Solve the puzzle…';
    $('lkRisk').hidden = !(mine && stage === 'risk');
    if (!$('lkRisk').hidden) $('lkRiskGo').textContent = `🎲 Risk ${num(L.risk)}`;
    vote(L); finalPanel(L); endCard(L); guide(L); daily(L); stats(L);
    $('lkCustomN').textContent = L.custom ? `${L.custom} room puzzle${L.custom > 1 ? 's' : ''} waiting.` : '';
    const keys = $('lkKeys'); keys.innerHTML = '';
    if (mine && (stage === 'letter' || stage === 'vowel')) {
      for (const ch of stage === 'vowel' ? VOW : CONS) {
        const b = ctx.el('button', 'lk-key', ch);
        b.disabled = L.called.includes(ch);
        b.onclick = () => ctx.quiet(ctx.act('letter', { letter: ch }));
        keys.append(b);
      }
    } else if (S.phase === 'playing') {
      // #2161.8 the consonants still to call, always on show (big enough to read across the table)
      const left = [...CONS].filter((ch) => !L.called.includes(ch));
      keys.append(ctx.el('div', 'lk-left-h', `Consonants left (${left.length})`));
      for (const ch of CONS) keys.append(ctx.el('span', 'lk-key passive' + (L.called.includes(ch) ? ' gone' : ''), ch));
      // #1661: the vowels too, read-only, so waiting players and spectators can track the whole alphabet
      keys.append(ctx.el('div', 'lk-left-h', `Vowels left (${[...VOW].filter((ch) => !L.called.includes(ch)).length})`));
      for (const ch of VOW) keys.append(ctx.el('span', 'lk-key passive' + (L.called.includes(ch) ? ' gone' : ''), ch));
    }
    const table = $('lkScores'); table.innerHTML = '';
    const newRoundNow = lastRoundScores !== L.round; lastRoundScores = L.round;
    const lastLog = S.log?.at(-1), stealNew = !!lastLog && /stole \d/.test(lastLog.text || '') && lastLog.id !== stealShown;
    if (stealNew) { stealShown = lastLog.id; setTimeout(() => table.querySelectorAll('.lk-loss,.lk-gain').forEach((r) => r.classList.remove('lk-loss', 'lk-gain')), 1600); }
    const head = ctx.el('tr'); head.append(ctx.el('th', '', 'Player'), ctx.el('th', '', 'Round'), ctx.el('th', '', 'Total'));
    table.append(head);
    for (const pid of L.seats) {
      const p = ctx.player(pid); if (!p) continue;
      const tr = ctx.el('tr', pid === S.turn ? 'now' : '');
      const n = ctx.el('td', '', `${L.teams ? ['🅰', '🅱', '🅲'][L.teams[pid]] + ' ' : ''}${p.name}`); n.style.color = p.color;
      const bankTd = ctx.el('td', '', num(L.bank[pid])), totalTd = ctx.el('td', '', num(L.total[pid]));
      // #1673: a new round resets the banks to 0: show that as a plain reset, not a countdown that looks like a bust
      const newRound = newRoundNow;
      if (prevBank && prevBank[pid] !== L.bank[pid] && !(newRound && L.bank[pid] === 0)) Kit.tally(bankTd, prevBank[pid] ?? 0, L.bank[pid] ?? 0, 700);
      if (prevTotal && prevTotal[pid] !== L.total[pid]) Kit.tally(totalTd, prevTotal[pid] ?? 0, L.total[pid] ?? 0, 900);
      tr.append(n, bankTd, totalTd);
      // #1672: a Steal flashes the victim's loss and the thief's gain in the table
      if (stealNew && prevTotal && prevTotal[pid] > L.total[pid]) tr.classList.add('lk-loss');
      if (stealNew && prevBank && prevBank[pid] < L.bank[pid] && (prevTotal?.[pid] ?? 0) <= L.total[pid]) tr.classList.add('lk-gain');
      table.append(tr);
    }
    if (L.teams) {
      const tt = {};
      for (const pid of L.seats) tt[L.teams[pid]] = (tt[L.teams[pid]] || 0) + (L.total[pid] || 0);
      const tr = ctx.el('tr', 'lk-teamrow'); tr.append(ctx.el('td', '', '👥 Teams'), ctx.el('td', '', ''), ctx.el('td', '', Object.entries(tt).map(([t, v]) => `${['🅰', '🅱', '🅲'][t]} ${num(v)}`).join(' · ')));
      table.append(tr);
    }
    prevBank = { ...L.bank }; prevTotal = { ...L.total };
    archive(L);
  }

  // #2161.1 the category vote
  function vote(L) {
    const box = $('lkVote'); box.hidden = L.stage !== 'vote' || !L.vote;
    if (box.hidden) return;
    box.innerHTML = '';
    box.append(ctx.el('b', '', '🗳 Next category:'));
    const mineV = L.vote.votes[S.me?.id];
    for (const c of L.vote.opts) {
      const n = Object.values(L.vote.votes).filter((v) => v === c).length;
      const b = ctx.el('button', 'lk-vbtn' + (mineV === c ? ' on' : ''), `${c}${n ? ` · ${n}` : ''}`);
      b.disabled = !L.seats.includes(S.me?.id);
      b.onclick = () => ctx.quiet(ctx.act('vote', { category: c }));
      box.append(b);
    }
  }
  // #2161.16 the final wager
  function finalPanel(L) {
    const box = $('lkFinal'), F = L.final; box.hidden = !F || S.phase !== 'playing';
    if (box.hidden) return;
    const me = S.me?.id, key = `${F.stage}:${F.wagered.length}:${F.guessed.length}:${F.mine}`;
    if (box.dataset.k === key) return; box.dataset.k = key; box.innerHTML = '';
    if (F.stage === 'wager') {
      const max = Math.max(0, L.total[me] || 0);
      box.append(ctx.el('b', '', `🏁 Wager on “${F.category}” (0 – ${num(max)})`));
      if (F.wagered.includes(me)) { box.append(ctx.el('p', 'hint', `Wagered ${num(F.mine)}. Waiting for the others…`)); return; }
      const inp = ctx.el('input'); inp.type = 'range'; inp.min = 0; inp.max = max; inp.step = 50; inp.value = Math.round(max / 2 / 50) * 50;
      const out = ctx.el('span', '', num(inp.value)); inp.oninput = () => { out.textContent = num(inp.value); };
      const go = ctx.el('button', 'primary', 'Lock it in'); go.onclick = () => ctx.quiet(ctx.act('wager', { amount: +inp.value }));
      box.append(inp, out, go);
    } else box.append(ctx.el('p', 'hint', F.guessed.includes(me) ? 'Guess in: waiting for the others…' : `RSTLNE are shown. One guess (wager ${num(F.mine || 0)}).`));
  }
  // #2161.14 the fact, #2161.20 report, #2161.18 the deciding spin
  function endCard(L) {
    const box = $('lkEnd'), show = (L.stage === 'solved' || S.phase !== 'playing') && (L.last || L.deciding);
    const key = show ? `${L.round}:${S.phase}:${L.last?.answer}` : '';
    if (box.dataset.k === key) return; box.dataset.k = key; box.innerHTML = '';
    if (!show) return;
    if (L.fact && L.last?.answer) box.append(ctx.el('p', 'lk-fact', `💡 ${L.fact}`));
    if (L.last?.answer) {
      const rep = ctx.el('button', 'btn small', '🚩 Report this phrase');
      rep.title = 'Unclear, misspelt or could be read two ways? Tell us.';
      rep.onclick = () => {
        rep.disabled = true;
        (window.api ? window.api : api)('/api/feedback', { kind: 'bug', text: `Lucky Letters: the phrase “${L.last.answer}” (${L.last.category}) is ambiguous or wrong.`, name: S.me?.name || '', context: { game: 'lucky', phrase: L.last.answer, category: L.last.category } })
          .then(() => ctx.toast('🚩 Thanks: reported.')).catch((e) => { rep.disabled = false; ctx.toast(e?.message || String(e)); });
      };
      box.append(rep);
    }
    if (S.phase !== 'playing' && L.deciding) {
      const d = L.deciding, w = L.wedges[d.wedge];
      const b = ctx.el('button', 'btn small', `🎬 Replay the deciding spin`);
      b.title = `${d.name}: ${textOf(w)}${d.letter ? `, ${d.n} × ${d.letter}` : ''} = +${num(d.gain)}`;
      b.onclick = () => {
        const now = performance.now(), from = currentAngle(now);
        anim = { from, to: targetAngle({ id: d.id, wedge: d.wedge, turns: d.turns }, from), start: now, dur: 4000 };
        setTimeout(() => Kit.callout(`🎬 ${d.name}: ${textOf(w)}${d.letter ? ` · ${d.n}×${d.letter}` : ''} → +${num(d.gain)}`, 'gold', { ms: 2600 }), 4000);
      };
      box.append(ctx.el('p', 'hint left', `🎬 The deciding spin: ${d.name} landed ${textOf(w)} for +${num(d.gain)}.`), b);
    }
  }
  // #2161.6 the wheel guide and a practice spin, #2161.19 themes
  let guideKey = '';
  function guide(L) {
    const key = L.wedges.map((w) => w.value).join(',') + theme + JSON.stringify(lkStats());
    if (key === guideKey) return; guideKey = key;
    const box = $('lkGuide'); box.innerHTML = '';
    const seen = new Set();
    L.wedges.forEach((w, i) => {
      const k = typeof w.value === 'number' ? 'number' : w.value; if (seen.has(k)) return; seen.add(k);
      const row = ctx.el('div', 'lk-grow'), sw = ctx.el('i'); sw.style.background = colorOf(w, i);
      row.append(sw, ctx.el('b', '', k === 'number' ? '💰 Cash' : w.label), ctx.el('small', '', GUIDE[k] || ''));
      box.append(row);
    });
    const th = $('lkThemes'); th.innerHTML = ''; th.append(ctx.el('b', '', 'Wheel theme: '));
    for (const [k, t] of Object.entries(THEMES)) {
      const ok = themeOK(k), b = ctx.el('button', 'btn small' + (k === theme ? ' on' : ''), ok ? t.name : `🔒 ${t.name}`);
      b.disabled = !ok; b.title = ok ? '' : `Unlock: ${t.need[1]} ${t.need[0]}`;
      b.onclick = () => { theme = k; COLORS = t.colors; try { localStorage.setItem('lk.theme', k); } catch {} rebuildWheel(); guideKey = ''; guide(S.lucky); };
      th.append(b);
    }
  }
  function rebuildWheel() {
    const L = S.lucky;
    $('lkSvg').innerHTML = buildSvg(L.wedges); $('lkSvg').hidden = !!gfx;
    if (gfx) { const tex = wheelTexture(window.THREE, L.wedges); gfx.wheel.children.forEach((m) => { if (m.material?.map) { m.material.map.dispose(); m.material.map = tex; m.material.needsUpdate = true; } }); }
  }
  function practiceSpin() {
    const L = S?.lucky; if (!L || anim) return;
    const idx = Math.floor(Math.random() * L.wedges.length), w = L.wedges[idx], now = performance.now(), from = currentAngle(now);
    anim = { from, to: targetAngle({ id: Math.floor(Math.random() * 1e6), wedge: idx, turns: 3 }, from), start: now, dur: 3000 };
    $('lkPracticeOut').textContent = '…';
    setTimeout(() => { $('lkPracticeOut').textContent = `Practice: ${typeof w.value === 'number' ? `💰 ${num(w.value)}` : w.label}. ${GUIDE[typeof w.value === 'number' ? 'number' : w.value] || ''}`; }, 3000);
  }
  // #2161.17 the daily puzzle (the same one for everybody today; the result you share gives nothing away)
  let dailyKey = '';
  function daily(L) {
    const D = L.daily; if (!D) return;
    const key = JSON.stringify(D); if (key === dailyKey) return; dailyKey = key;
    const box = $('lkDailyBox'); box.innerHTML = '';
    box.append(ctx.el('small', '', `${D.day} · ${D.category} · RSTLNE shown · 3 tries`));
    const b = ctx.el('div', 'lk-board lk-mini');
    for (const word of (D.answer || D.mask).split(' ')) { const wEl = ctx.el('div', 'lk-word'); for (const ch of word) wEl.append(ctx.el('span', 'lk-tile' + (ch !== '_' ? ' on' : ''), ch === '_' ? '' : ch)); b.append(wEl); }
    box.append(b);
    if (D.answer) {
      const share = `🔡 Lucky Letters daily ${D.day}: ${D.ok ? `✅ in ${D.tries} ${D.tries === 1 ? 'try' : 'tries'}` : '❌ not today'} ${'🟨'.repeat(D.tries - (D.ok ? 1 : 0))}${D.ok ? '🟩' : ''}`;
      const c = ctx.el('button', 'btn small', '📋 Copy result (no spoilers)');
      c.onclick = () => navigator.clipboard?.writeText(share).then(() => ctx.toast('Copied!'), () => ctx.toast(share));
      box.append(ctx.el('p', '', share), c);
      return;
    }
    const f = ctx.el('form', 'row'), inp = ctx.el('input'); inp.placeholder = `Your guess (${3 - D.tries} left)`; inp.autocomplete = 'off';
    f.append(inp, ctx.el('button', '', 'Guess'));
    f.onsubmit = (e) => { e.preventDefault(); if (!inp.value.trim()) return; ctx.act('daily', { guess: inp.value }).catch((err) => ctx.toast(err?.message || String(err))); };
    box.append(f);
  }
  // counts for the theme unlocks
  function stats(L) {
    if (S.phase === 'playing' && L.stage !== 'solved') return;
    const me = S.me?.name, k = `${L.gameNo}:${L.round}:${S.phase}`;
    if (!me || k === seenStats) return;
    seenStats = k;
    const st = lkStats();
    if (L.last?.by === me && L.stage === 'solved') st.solves = (st.solves || 0) + 1;
    if (S.phase !== 'playing' && S.winner === S.me?.id) st.wins = (st.wins || 0) + 1;
    try { localStorage.setItem('lk.stats', JSON.stringify(st)); } catch {}
  }

  // 📚 the puzzle archive: solved phrases only (the server leaves out the one on the board), newest first
  let arcKey = '';
  function archive(L) {
    const box = $('lkArchive'), list = L.archive || [];
    box.hidden = !list.length;
    const key = `${list.length}:${list[list.length - 1]?.answer ?? ''}:${S.phase}`;
    if (key === arcKey) return;
    if (arcKey === '' || S.phase !== 'playing') box.open = S.phase !== 'playing';  // open itself at the end
    arcKey = key;
    box.querySelector('summary').textContent = `📚 Puzzle archive (${list.length})`;
    const out = $('lkArcList'); out.innerHTML = '';
    const groups = [['This game', list.filter((e) => e.game === L.gameNo)], ['Earlier games', list.filter((e) => e.game !== L.gameNo)]];
    for (const [title, items] of groups) {
      if (!items.length) continue;
      if (groups[1][1].length) out.append(ctx.el('div', 'lk-arc-h', title));
      for (const e of [...items].reverse()) {
        const row = ctx.el('div', 'lk-arc');
        row.append(ctx.el('small', '', `${e.game === L.gameNo ? `Puzzle ${e.round}/${e.rounds} · ` : ''}${e.category}`), ctx.el('b', '', e.answer));
        const who = ctx.el('span', 'lk-arc-by', `${e.by} +${num(e.won)}${e.mind ? ' 🔮' : ''}`);
        if (e.color) who.style.color = e.color;
        row.append(who);
        out.append(row);
      }
    }
  }

  const turnText = (s) => s.phase !== 'playing' ? null
    : s.lucky.stage === 'wheel' ? '🎡 Spinning…' : s.lucky.stage === 'solved' ? '🎉 Solved!' : null;
  const ownTimer = (s) => s.lucky.stage === 'solved';  // the reveal pause isn't anyone's turn clock
  return { mount, render, unmount, turnText, ownTimer, ownSounds: true, _test: { gfx: () => gfx, flips: () => flipTimers.length } };
})();
