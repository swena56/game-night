// Quick Draw: tense reflex showdown — wait for the flash, tap first, don't jump the gun!
UI.quickdraw = (() => {
  let S, ctx, prevStage = '', prevRound = 0, keyFn = null, goSeen = 0, fakeTimer = 0, fakeShown = '';
  const $ = (id) => document.getElementById(id);

  function mount(main, side) {
    main.innerHTML = `<div class="qd">
      <div class="qd-head"><span id="qdRound" class="qd-round"></span><span id="qdNote" class="qd-note"></span></div>
      <button id="qdPad" class="qd-pad" type="button">
        <span id="qdEmoji" class="qd-emoji">🤠</span>
        <span id="qdPrompt" class="qd-prompt">GET READY…</span>
        <span id="qdSub" class="qd-sub">Tap here or press Space when it flashes ⚡ DRAW!</span>
      </button>
      <div id="qdRoster" class="qd-roster"></div>
      <p id="qdWhy" class="hint qd-why" aria-live="polite" hidden></p>
      <div id="qdRecords" class="qd-records"></div>
    </div>`;
    side.innerHTML = `<div class="panel"><h3>How it works</h3><ul class="rules">
      <li>🤫 Hold your nerve during the standoff — tapping early is a <b>💥 misfire</b>.</li>
      <li>⚡ The instant the pad flashes <b>DRAW!</b>, tap or press <b>Space</b>!</li>
      <li>🐢 The slowest valid draw (or anyone who misfires) loses a ❤️ life.</li>
      <li>🌵 Last sheriff standing wins the showdown!</li>
    </ul></div>
    <div class="panel"><details id="qdPractice"><summary>🎓 Practice standoff (no lives, no records)</summary>
      <p class="hint left">Tap the target when it says DRAW. Tap while it says "Wait…" and that's a misfire, like a real round. Nothing is sent or scored.</p>
      <button id="qdPBtn" type="button" class="qd-ptarget">▶ Start</button>
      <p id="qdPSay" class="hint left" aria-live="polite"></p></details></div>`;
    // #2382 a local practice standoff: a random wait, then DRAW!, timed here only
    let pState = 'idle', pGo = 0, pTimer = 0;
    const pBtn = $('qdPBtn'), pSay = (t) => { $('qdPSay').textContent = t; };
    pBtn.onclick = () => {
      if (pState === 'wait') { clearTimeout(pTimer); pState = 'idle'; pBtn.textContent = '▶ Try again'; pBtn.className = 'qd-ptarget bad'; return pSay('💥 Misfire! You tapped before DRAW. In a real round that costs a ❤️ life.'); }
      if (pState === 'go') { const ms = Math.round(performance.now() - pGo); pState = 'idle'; pBtn.textContent = '▶ Try again'; pBtn.className = 'qd-ptarget'; return pSay(`⚡ ${ms} ms. ${ms < 250 ? 'Lightning fast!' : ms < 400 ? 'A solid draw.' : 'A bit slow: in a real round the slowest valid draw loses a ❤️.'}`); }
      pState = 'wait'; pBtn.textContent = '🤫 Wait…'; pBtn.className = 'qd-ptarget wait'; pSay('Hold steady…');
      pTimer = setTimeout(() => { pState = 'go'; pGo = performance.now(); pBtn.textContent = '⚡ DRAW!'; pBtn.className = 'qd-ptarget go'; pSay('DRAW!'); }, 1500 + Math.random() * 2500);
    };
    $('qdPad').onclick = fire;
    keyFn = (e) => {
      if (e.code !== 'Space' && e.key !== 'Enter') return;
      if (e.target?.matches?.('input, textarea, select, [contenteditable]')) return;
      if (S?.phase !== 'playing') return;
      e.preventDefault();
      fire();
    };
    document.addEventListener('keydown', keyFn);
  }

  function fire() {
    if (!S || S.phase !== 'playing' || S.me.spectator || S.me.eliminated) return;
    const g = S.quickdraw;
    if (!g || g.stage === 'reveal') return;
    if (g.times?.[S.me.id] !== undefined || g.misfires?.includes(S.me.id)) return;
    if (g.stage === 'wait') {
      ctx.sfx('wrong');
      ctx.buzz([60, 30, 80]);
      ctx.shake?.('hard');
    } else {
      ctx.sfx('good');
      ctx.buzz(25);
    }
    ctx.quiet(ctx.act('draw', g.stage === 'go' && goSeen ? { ms: Math.round(performance.now() - goSeen) } : {}));
  }

  function render(s, c) {
    S = s; ctx = c;
    const g = s.quickdraw;
    if (!g) return;
    if (g.round !== prevRound) { prevRound = g.round; prevStage = ''; fakeShown = ''; clearTimeout(fakeTimer); fakeTimer = 0; }
    // the fake-out shows on time even though no update arrives for it
    if (g.stage === 'wait' && g.fakeSoon && g.fakeIn != null && !fakeTimer && !fakeShown) {
      const text = g.fakeSoon, round = g.round;
      fakeTimer = setTimeout(() => { fakeTimer = 0; if (S?.quickdraw?.round === round && S.quickdraw.stage === 'wait') { fakeShown = text; ctx.sfx('tick'); ctx.rerender(); } }, g.fakeIn * 1000);
    }
    if (g.stage !== 'wait') { clearTimeout(fakeTimer); fakeTimer = 0; fakeShown = ''; }
    const fakeText = g.fakeText || fakeShown;
    if (g.stage !== prevStage) {
      if (g.stage === 'go') { goSeen = performance.now(); ctx.sfx('pop'); ctx.buzz(35); }
      else if (g.stage === 'reveal') {
        if (g.roundWinner === s.me.id) ctx.sfx('rise', g.round);
        else if (g.losers?.includes(s.me.id)) { ctx.sfx('bad'); ctx.shake?.('soft'); }
      }
      prevStage = g.stage;
    }

    $('qdRound').textContent = `Round ${g.round}`;
    $('qdNote').textContent = g.lastNote || '';

    const pad = $('qdPad'), emo = $('qdEmoji'), prompt = $('qdPrompt'), sub = $('qdSub');
    const meOut = (g.lives?.[s.me.id] ?? 0) <= 0 || s.me.spectator;
    const meMisfired = g.misfires?.includes(s.me.id);
    const meTime = g.times?.[s.me.id];

    pad.className = 'qd-pad ' + g.stage + (fakeText ? ' fake' : '') + (meMisfired ? ' misfired' : '') + (meTime != null ? ' drawn' : '');
    pad.disabled = meOut || g.stage === 'reveal' || meMisfired || meTime !== undefined;

    if (meOut) {
      emo.textContent = s.me.spectator ? '👁' : '💀';
      prompt.textContent = s.me.spectator ? 'WATCHING' : 'ELIMINATED';
      sub.textContent = 'Cheering from the sidelines!';
    } else if (meMisfired) {
      emo.textContent = '💥';
      prompt.textContent = 'MISFIRE!';
      sub.textContent = 'You jumped the gun — -1 ❤️';
    } else if (g.stage === 'wait') {
      emo.textContent = fakeText ? '👀' : '🤫';
      prompt.textContent = fakeText || 'WAIT FOR IT…';
      sub.textContent = 'Hands steady… do not tap yet!';
    } else if (g.stage === 'go') {
      if (meTime != null) {
        emo.textContent = '⚡';
        prompt.textContent = `${meTime} ms!`;
        sub.textContent = 'Waiting for the rest of the table…';
      } else {
        emo.textContent = '⚡';
        prompt.textContent = 'DRAW!';
        sub.textContent = 'TAP NOW!';
      }
    } else {
      const w = ctx.player(g.roundWinner);
      emo.textContent = g.roundWinner === s.me.id ? '🏆' : '🤠';
      prompt.textContent = g.roundWinner ? `${w?.name || 'Winner'} takes Round ${g.round}!` : 'No valid draws!';
      sub.textContent = 'Next round starting…';
    }

    const roster = $('qdRoster');
    roster.innerHTML = '';
    for (const pid of g.order || []) {
      const p = ctx.player(pid);
      if (!p) continue;
      const lives = g.lives?.[pid] ?? 0;
      const card = ctx.el('div', 'qd-card' + (pid === s.me.id ? ' me' : '') + (lives <= 0 ? ' out' : '') + (g.roundWinner === pid && g.stage === 'reveal' ? ' win' : ''));
      const top = ctx.el('div', 'qd-card-top');
      top.append(ctx.mark(pid), ctx.el('span', 'qd-name', p.name));
      const hearts = ctx.el('div', 'qd-hearts', lives > 0 ? '❤️'.repeat(lives) : '💀 Out');
      let statusTxt = 'Ready';
      if (lives <= 0 && g.stage !== 'reveal') statusTxt = 'Eliminated';
      else if (g.misfires?.includes(pid)) statusTxt = '💥 Misfire';
      else if (g.times?.[pid] != null) statusTxt = `⚡ ${g.times[pid]} ms`;
      else if (pid in (g.times || {})) statusTxt = '⏰ Too slow';
      else if (g.stage === 'go') statusTxt = 'Waiting…';
      const st = ctx.el('div', 'qd-status', statusTxt);
      const best = g.best?.[pid];
      const bestEl = best != null ? ctx.el('div', 'qd-best', `Best: ${best} ms`) : null;
      card.append(top, hearts, st);
      if (bestEl) card.append(bestEl);
      roster.append(card);
    }
    // #2383 the round in words: every draw time or misfire, the slowest valid draw, and each life lost and why
    const why = $('qdWhy');
    why.hidden = g.stage !== 'reveal';
    if (g.stage === 'reveal') {
      const nm = (pid) => ctx.player(pid)?.name ?? '?';
      const valid = Object.entries(g.times || {}).filter(([, ms]) => ms != null).sort((a, b) => a[1] - b[1]);
      const lose = new Set(g.losers || []);
      const parts = valid.map(([pid, ms], k) => `${nm(pid)} ${ms} ms${k === 0 ? ' (fastest)' : k === valid.length - 1 && valid.length > 1 ? ' (slowest valid)' : ''}${lose.has(pid) ? ' → −1 ❤️ for the slowest draw' : ''}`);
      for (const pid of g.misfires || []) parts.push(`${nm(pid)} misfired${lose.has(pid) ? ' → −1 ❤️' : ''}`);
      for (const [pid, ms] of Object.entries(g.times || {})) if (ms == null && !(g.misfires || []).includes(pid)) parts.push(`${nm(pid)} never drew${lose.has(pid) ? ' → −1 ❤️' : ''}`);
      const note = (g.misfires || []).length && valid.length > 1 ? ' With a misfire this round, the slowest valid draw keeps their life.' : '';
      why.textContent = `Round ${g.round}: ${parts.join(' · ') || 'nobody drew'}.${!lose.size ? ' Nobody loses a life.' : ''}${note}`;
    }
    const recs = $('qdRecords');
    recs.innerHTML = '';
    if (s.phase === 'over' && g.newPb != null) recs.append(ctx.el('div', 'qd-pb', `⚡ New personal best: ${g.newPb} ms`));
    if (g.record) recs.append(ctx.el('div', 'qd-rec', `Fastest draw tonight: ${g.record.name}, ${g.record.ms} ms`));
  }

  function unmount() {
    clearTimeout(fakeTimer); fakeTimer = 0; fakeShown = '';
    if (keyFn) document.removeEventListener('keydown', keyFn);
    keyFn = null;
  }

  return { mount, render, turnText: (s) => s.quickdraw?.stage === 'go' ? '⚡ DRAW!' : '🤠 Hold steady…', unmount };
})();
