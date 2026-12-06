// Fib Finder: write a fake answer, then pick the real one.
UI.fibfinder = (() => {
  let S, ctx, lastRound = 0, revealed = '', hideTruthUntil = 0;
  const $ = (id) => document.getElementById(id);
  const playing = () => S.phase === 'playing' && !S.me.spectator && !S.me.eliminated;

  function mount(main, side) {
    lastRound = 0; revealed = '';
    main.innerHTML = `<div class="fb">
      <div class="fb-head"><span id="fbRound"></span><span id="fbFinal" class="fb-final" hidden>🔥 Double points</span></div>
      <div id="fbFact" class="fb-fact"></div>
      <form id="fbForm" class="fb-form" autocomplete="off" hidden>
        <div class="row"><input id="fbFib" maxlength="40" autocapitalize="off" autocorrect="off" spellcheck="false" placeholder="A fake answer that sounds true" enterkeyhint="send">
        <button class="primary">Submit</button></div>
        <p id="fbMine" class="hint left"></p>
      </form>
      <div id="fbOptions" class="fb-options"></div>
      <div id="fbCard" class="fb-card" hidden></div>
      <details id="fbMath" class="fb-math" hidden open><summary>🧮 This round's points</summary><ul></ul></details>
      <p id="fbWaiting" class="hint"></p>
    </div>`;
    side.innerHTML = `<div class="panel"><h3>Scoring</h3><ul class="rules">
      <li>🔍 Pick the truth: <b>+3</b></li>
      <li>🤥 Each player fooled by your fib: <b>+2</b></li>
      <li>🏠 House fibs are added so there are always enough answers.</li>
      <li>🔥 The last fact counts double.</li>
      <li>📖 After the picks, a fact card explains the truth.</li></ul></div>`;
    $('fbForm').onsubmit = (e) => {
      e.preventDefault();
      const text = $('fbFib').value.trim();
      if (!text) return;
      ctx.quiet(ctx.act('fib', { text }).then(() => { $('fbFib').value = ''; }));
    };
  }

  function factLine(f) {
    const box = $('fbFact'); box.innerHTML = '';
    const [before, after = ''] = f.fact.split('____');
    const truth = performance.now() < hideTruthUntil ? null : f.reveal?.find((o) => o.truth)?.text;
    box.append(before, ctx.el('span', truth ? 'fb-blank filled' : 'fb-blank', truth ?? '?'), after);
  }

  // 📖 the fact card: why the truth is true, and where to read more (the server sends it only at the reveal)
  function paintCard(f) {
    const box = $('fbCard');
    const card = f.card;
    const show = !!(card && card.context) && performance.now() >= hideTruthUntil;
    box.hidden = !show;
    if (!show) { box.dataset.key = ''; return; }
    const key = card.fact + card.truth;
    if (box.dataset.key === key) return;
    box.dataset.key = key; box.innerHTML = '';
    box.append(ctx.el('b', 'fb-card-h', `📖 Why it's “${card.truth}”`), ctx.el('p', '', card.context));
    if (card.source) box.append(ctx.el('small', 'fb-card-src', `Source: ${card.source}`));
  }

  // #2326 the round's arithmetic per player (sent only after everyone has voted)
  function paintMath(f) {
    const box = $('fbMath'); if (!box) return;
    const show = !!f.math && performance.now() >= hideTruthUntil;
    box.hidden = !show;
    if (!show) return;
    const key = JSON.stringify(f.math); if (box.dataset.key === key) return; box.dataset.key = key;
    const rows = Object.entries(f.math).map(([pid, items]) => ctx.el('li', '', `${pid === S.me.id ? 'You' : ctx.player(pid)?.name ?? '?'}: ${items.join(' · ')}`));
    box.querySelector('ul').replaceChildren(...(rows.length ? rows : [ctx.el('li', '', 'Nobody scored this round.')]));
  }

  function render(s, c) {
    S = s; ctx = c;
    const f = S.fibfinder;
    paintMath(f);
    if (f.round !== lastRound) { lastRound = f.round; $('fbFib').value = ''; }
    $('fbRound').textContent = `Fact ${f.round} of ${f.rounds}`;
    $('fbFinal').hidden = !f.final;
    factLine(f);

    const writing = f.stage === 'write' && playing();
    $('fbForm').hidden = !writing;
    $('fbMine').textContent = f.mine ? `✅ Your fib: “${f.mine}”. You can change it until everyone's in.` : 'Make it believable. If you type the real answer, you\'ll be asked for another.';

    const box = $('fbOptions');
    if (f.stage === 'pick') {
      // Rebuild only when the answers change; otherwise update in place, so a tap that lands while
      // bots are picking isn't lost to a replaced button.
      const key = JSON.stringify([f.options, f.mineIdx]);
      if (box.dataset.key !== key) {
        box.innerHTML = ''; box.dataset.key = key;
        f.options.forEach((text, i) => {
          const b = ctx.el('button', 'fb-opt', text);
          if (f.mineIdx.includes(i)) b.append(ctx.el('small', '', ' (your fib)'));
          b.setAttribute('aria-label', `Answer ${i + 1} of ${f.options.length}: ${text}`);
          // #2327 from the keyboard: the first Enter selects, the second confirms (a tap still picks at once)
          b.onclick = (e) => {
            if (e.detail === 0 && !b.classList.contains('armed')) {
              for (const o of box.querySelectorAll('.fb-opt.armed')) o.classList.remove('armed');
              b.classList.add('armed'); b.setAttribute('aria-label', `Answer ${i + 1}: ${text}. Selected: press Enter again to pick it`);
              return;
            }
            ctx.quiet(ctx.act('pick', { i, sure: !!$('fbSure')?.checked }));
          };
          box.append(b);
        });
        // ✌️ double down: +5 for the truth, −2 if fooled; toggling after a pick re-sends the pick
        const sure = ctx.el('label', 'fb-sure');
        const cb = ctx.el('input'); cb.type = 'checkbox'; cb.id = 'fbSure'; cb.checked = !!f.mySure;
        cb.onchange = () => { if (S.fibfinder.myPick != null) ctx.quiet(ctx.act('pick', { i: S.fibfinder.myPick, sure: cb.checked })); };
        sure.append(cb, ctx.el('span', '', ' ✌️ Sure of it? +5 if right, −2 if fooled'));
        box.append(sure);
        // #2327 larger type for the answers, kept on this device
        const big = ctx.el('label', 'fb-sure'), bc = ctx.el('input'); bc.type = 'checkbox';
        try { bc.checked = localStorage.getItem('fibfinder.big') === '1'; } catch {}
        box.classList.toggle('fb-big', bc.checked);
        bc.onchange = () => { box.classList.toggle('fb-big', bc.checked); try { localStorage.setItem('fibfinder.big', bc.checked ? '1' : '0'); } catch {} };
        big.append(bc, ctx.el('span', '', ' 🔠 Larger answers'));
        box.append(big);
      }
      [...box.querySelectorAll('.fb-opt')].forEach((b, i) => {
        b.classList.toggle('on', f.myPick === i);
        b.disabled = f.mineIdx.includes(i) || !playing();
      });
      const sureBox = $('fbSure'); if (sureBox) { sureBox.disabled = !playing(); if (document.activeElement !== sureBox) sureBox.checked = !!f.mySure; }
    } else if (f.reveal) {
      // the reveal plays out fib by fib, who fell for each, and the truth comes last
      const rk = `${f.round}`;
      if (revealed === rk) { paintCard(f); return paintWaiting(f); }
      const staged = revealed !== '' || box.dataset.key !== '';
      revealed = rk;
      box.innerHTML = ''; box.dataset.key = '';
      const order = [...f.reveal].sort((a, b) => (a.truth - b.truth) || (a.pickers.length - b.pickers.length));
      const cards = [];
      for (const o of order) {
        const card = ctx.el('div', `fb-res${o.truth ? ' truth' : ''}`);
        card.append(ctx.el('b', '', o.text));
        const by = o.truth ? '✅ The truth' : o.house ? '🏠 House fib'
          : `🤥 ${o.authors.map((id) => ctx.player(id)?.name ?? '?').join(' & ')}`;
        card.append(ctx.el('small', '', by));
        const row = ctx.el('div', 'reveal-row');
        for (const pid of o.pickers) {
          const p = ctx.player(pid);
          const sure = (f.sure || []).includes(pid);  // ✌️ doubled down on this answer
          const tag = ctx.el('span', 'reveal-tag', (p?.name ?? '?') + (sure ? ' ✌️' : ''));
          tag.style.borderColor = p?.color ?? '#777';
          if (sure) tag.title = o.truth ? 'Doubled down: +5' : 'Doubled down: −2';
          row.append(tag);
        }
        card.append(row);
        if (!o.truth && o.authors.length && o.pickers.length) card.dataset.fooled = `+${2 * o.pickers.length * (f.final ? 2 : 1)}`;
        // 🎭 a fib every other player fell for
        const others = S.players.filter((p) => !p.spectator && !o.authors.includes(p.id)).length;
        if (!o.truth && o.authors.length && others >= 2 && o.pickers.length >= others) { card.dataset.all = '1'; card.classList.add('all'); }
        box.append(card);
        cards.push(card);
      }
      if (staged && motionOK()) {
        cards.forEach((c2) => c2.classList.add('hidden-card'));
        hideTruthUntil = performance.now() + (cards.length - 1) * 900;
        Kit.reveal(cards, 900, (c2) => {
          c2.classList.remove('hidden-card'); c2.classList.add('flip-in');
          if (c2.dataset.fooled) Kit.flyText(c2, `🤥 ${c2.dataset.fooled}`, 'gold');
          if (c2.dataset.all) { Kit.stamp(c2, 'Fooled everyone!', 'gold', 1300); ctx.sfx('tag'); }
          if (c2.classList.contains('truth')) { ctx.sfx('fanfare'); hideTruthUntil = 0; factLine(S.fibfinder); paintCard(S.fibfinder); paintMath(S.fibfinder); }
        }, { sound: 'flip' });
        factLine(f);  // the blank stays a mystery until the truth card turns
      }
    } else {
      revealed = '';
      box.innerHTML = ''; box.dataset.key = '';
    }
    paintCard(f);
    paintWaiting(f);
  }
  function paintWaiting(f) {
    const waiting = f.waiting.map((id) => ctx.player(id)?.name).filter(Boolean);
    $('fbWaiting').textContent = S.phase === 'playing' && waiting.length ? `Waiting for: ${waiting.join(', ')}` : '';
  }

  function turnText(s) {
    const f = s.fibfinder;
    if (s.phase !== 'playing') return null;
    if (f.stage === 'write') return f.mine ? '✍️ Fib in. Waiting…' : '✍️ Write a fib!';
    if (f.stage === 'pick') return f.myPick != null ? '🔍 Waiting for picks…' : '🔍 Which one is true?';
    return '✅ The truth is out';
  }
  const myMove = (s) => s.phase === 'playing' && !s.me.spectator && !s.me.eliminated
    && ((s.fibfinder.stage === 'write' && !s.fibfinder.mine) || (s.fibfinder.stage === 'pick' && s.fibfinder.myPick == null));

  return { mount, render, turnText, myMove };
})();
