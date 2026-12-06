// Odd One Out: your secret word, the table's clues, then a vote.
UI.oddone = (() => {
  let S, ctx, shownVotes = '', seenWord = null, seenClues = -1, hide = false, confirmingClue = false, sentClueRound = null;
  const $ = (id) => document.getElementById(id);
  const playing = () => S.phase === 'playing' && !S.me.spectator && !S.me.eliminated;

  function mount(main, side) {
    confirmingClue = false; sentClueRound = null;
    main.innerHTML = `<div class="oo">
      <div id="ooCard" class="oo-card"><small id="ooLabel">Your secret word</small><b id="ooWord"></b><span id="ooRound" class="oo-round"></span>
        <button id="ooHide" class="oo-hide" type="button" aria-label="Hide my word">🙈</button></div>
      <!-- the clues stay put under the word; what you do now (clue, vote, result) comes after them (#18) -->
      <div class="panel"><h3>Clues</h3><div id="ooClues"></div></div>
      <form id="ooClueForm" class="row oo-form" autocomplete="off" hidden>
        <input id="ooClue" maxlength="20" placeholder="One-word clue" autocapitalize="off" autocorrect="off" spellcheck="false" enterkeyhint="send">
        <button class="primary">Give clue</button>
      </form>
      <p id="ooClueWaiting" class="hint" hidden>Clue sent. Waiting for the next player…</p>
      <form id="ooGuessForm" class="oo-form panel" autocomplete="off" hidden>
        <p>🎯 You were caught! Your word was the odd one. What was everyone else's word?</p>
        <div class="row"><input id="ooGuess" maxlength="30" placeholder="Their word" autocapitalize="off" spellcheck="false" enterkeyhint="send">
        <button class="primary">Guess</button></div>
      </form>
      <div id="ooDefensePanel" class="panel oo-defense" hidden><h3>🛡️ Final defense</h3><p id="ooDefenseStatus" class="hint"></p>
        <form id="ooDefenseForm" class="row oo-form" autocomplete="off" hidden>
          <input id="ooDefense" maxlength="20" placeholder="One-word final clue" autocapitalize="off" autocorrect="off" spellcheck="false" enterkeyhint="send">
          <button class="primary">Give clue</button>
        </form><button id="ooPassDefense" type="button" hidden>Pass</button></div>
      <div id="ooVote" class="panel" hidden><h3>Who has the odd word?</h3><div id="ooVoteBtns" class="oo-votes"></div><p id="ooWaiting" class="hint"></p></div>
      <div id="ooResult" class="panel oo-result" hidden></div>
    </div>`;
    side.innerHTML = `<div class="panel"><h3>How it works</h3><ul class="rules">
      <li>Everyone has the same word, <b>except one player</b>, who has a similar one and doesn't know it.</li>
      <li>💬 Give one-word clues. Too vague looks suspicious; too obvious helps the odd one.</li>
      <li>🗳️ Vote for the odd one: <b>+2</b> each if they're caught (+1 if they escape).</li>
      <li>🛡️ The most-voted player may give one final clue or pass before the reveal.</li>
      <li>🏃 An odd one who escapes gets <b>+4</b>. Caught? Guess the real word for <b>+3</b>.</li></ul></div>`;
    const send = (form, input, type) => {
      $(form).onsubmit = (e) => {
        e.preventDefault();
        const text = $(input).value.trim();
        if (!text) return;
        ctx.quiet(ctx.act(type, { text }).then(() => { $(input).value = ''; }));
      };
    };
    // 🙈 cover the word so nobody reads it over your shoulder (remembered on this device); tap the card to peek
    seenWord = null; seenClues = -1;
    try { hide = localStorage.getItem('oddone.hide') === '1'; } catch {}
    $('ooHide').onclick = (e) => { e.stopPropagation(); hide = !hide; try { localStorage.setItem('oddone.hide', hide ? '1' : '0'); } catch {} paintCard(); };
    $('ooCard').addEventListener('pointerdown', () => { if (hide) $('ooCard').classList.add('peek'); });
    for (const ev of ['pointerup', 'pointerleave', 'pointercancel']) $('ooCard').addEventListener(ev, () => $('ooCard').classList.remove('peek'));
    $('ooClueForm').onsubmit = async (e) => {
      e.preventDefault();
      const input = $('ooClue'), text = input.value.trim();
      if (!text || confirmingClue) return;
      const round = S.oddone.round, room = S.code, game = S.gameNo, clues = S.oddone.clues.length;
      confirmingClue = true;
      try {
        const ok = await ctx.ask(`Give this clue: “${text}”?`, { ok: 'Give clue' });
        if (!ok || !playing() || S.code !== room || S.gameNo !== game || S.oddone.round !== round ||
            S.oddone.stage !== 'clue' || !ctx.myTurn || S.oddone.clues.length !== clues) return;
        await ctx.act('clue', { text });
        if (input.value.trim() === text) input.value = '';
        sentClueRound = round;
        ctx.rerender();
      } catch (error) { ctx.toast(error?.message || 'Could not send clue.'); }
      finally { confirmingClue = false; }
    };
    send('ooGuessForm', 'ooGuess', 'guess');
    $('ooDefenseForm').onsubmit = (e) => {
      e.preventDefault();
      const text = $('ooDefense').value.trim(); if (!text) return;
      ctx.quiet(ctx.act('defend', { text }).then(() => { $('ooDefense').value = ''; }));
    };
    $('ooPassDefense').onclick = () => ctx.quiet(ctx.act('pass_defense'));
  }

  function paintCard() {
    const card = $('ooCard'), mine = !!S?.oddone?.word;
    card.classList.toggle('covered', hide && mine);
    $('ooHide').hidden = !mine;
    $('ooHide').textContent = hide ? '👁' : '🙈';
    $('ooHide').title = hide ? 'Show my word' : 'Hide my word (hold the card to peek)';
  }

  function dot(p) { const d = ctx.el('span', 'mini-disc'); d.style.background = p?.color ?? '#888'; return d; }

  function render(s, c) {
    S = s; ctx = c;
    const g = S.oddone;
    const watching = !g.word;
    $('ooLabel').textContent = watching ? 'Watching. The words are' : 'Your secret word';
    $('ooWord').textContent = watching ? (g.common ? `${g.common} · ${g.oddWord}` : '🤫') : g.word === '🫥' ? "🫥 You're the blank: bluff!" : g.word.toUpperCase();
    $('ooRound').textContent = `Round ${g.round} of ${g.rounds}`;
    // a new word: the card turns over to show it
    const wk = `${g.round}:${g.word}`;
    if (seenWord !== null && wk !== seenWord && g.word && motionOK()) {
      const card = $('ooCard'); card.classList.remove('flip'); void card.offsetWidth; card.classList.add('flip'); ctx.sfx('flip');
    }
    seenWord = wk;
    paintCard();

    $('ooClueForm').hidden = !(g.stage === 'clue' && ctx.myTurn);
    $('ooClueWaiting').hidden = !(g.stage === 'clue' && !ctx.myTurn && sentClueRound === g.round);
    $('ooGuessForm').hidden = !(g.stage === 'guess' && ctx.myTurn);
    const defensePanel = $('ooDefensePanel');
    defensePanel.hidden = !(g.stage === 'defense' || g.stage === 'defense_reveal');
    if (!defensePanel.hidden) {
      const defender = ctx.player(g.defender)?.name ?? 'The accused player';
      $('ooDefenseStatus').textContent = g.stage === 'defense_reveal'
        ? (g.defense === 'passed' ? `${defender} passed. The reveal is next.` : `${defender}'s clue: ${g.defense}`)
        : `${defender} may give one optional final clue or pass.`;
      $('ooDefenseForm').hidden = !(g.stage === 'defense' && ctx.myTurn);
      $('ooPassDefense').hidden = !(g.stage === 'defense' && ctx.myTurn);
    }

    // clues, grouped by player in speaking order
    const box = $('ooClues'); box.innerHTML = '';
    const showClueWords = g.stage === 'reveal' && g.common;
    const byPlayer = {};
    for (const [pid, text] of g.clues) (byPlayer[pid] ||= []).push(text);
    for (const pid of g.order) {
      const p = ctx.player(pid);
      const row = ctx.el('div', 'oo-clue-row');
      if (g.stage === 'clue' && S.turn === pid) row.classList.add('now');
      if (g.odd === pid) row.classList.add('odd');
      row.append(dot(p), ctx.el('b', '', p?.name ?? '?'));
      if (showClueWords) {
        const word = pid === g.odd ? g.oddWord : g.common;
        row.append(ctx.el('span', 'oo-clue-word', word === '🫥' ? '🫥 No word' : `“${word}”`));
      }
      for (const t of byPlayer[pid] || []) row.append(ctx.el('span', 'oo-clue', t));
      if (g.stage === 'clue' && S.turn === pid) row.append(ctx.el('span', 'oo-clue pending', '…'));
      box.append(row);
    }
    // the newest clue pops in like a speech bubble
    if (seenClues >= 0 && g.clues.length > seenClues) {
      const [pid] = g.clues[g.clues.length - 1];
      const bubbles = box.children[g.order.indexOf(pid)]?.querySelectorAll('.oo-clue:not(.pending)');
      const last = bubbles?.[bubbles.length - 1];
      if (last) { last.classList.add('said'); ctx.sfx('pop'); }
    }
    seenClues = g.clues.length;

    // voting
    const voting = g.stage === 'vote';
    $('ooVote').hidden = !voting;
    if (voting) {
      // Update the buttons in place: rebuilding them on every update (bots chat and vote constantly)
      // replaced a button between a phone's touch and its click, so taps were lost.
      const btns = $('ooVoteBtns');
      const want = g.order.filter((pid) => { const p = ctx.player(pid); return p && pid !== S.me.id && !p.eliminated; });
      for (const b of [...btns.children]) if (!want.includes(b.dataset.pid)) b.remove();
      want.forEach((pid, i) => {
        let b = [...btns.children].find((x) => x.dataset.pid === pid);
        if (!b) {
          const p = ctx.player(pid);
          b = ctx.el('button', 'oo-vote');
          b.dataset.pid = pid;
          b.append(dot(p), p.name);
          b.onclick = () => ctx.quiet(ctx.act('vote', { target: pid }));
        }
        if (btns.children[i] !== b) btns.insertBefore(b, btns.children[i] || null);
        b.classList.toggle('on', g.myVote === pid);
        b.disabled = !playing();
      });
      const waiting = g.waiting.map((id) => ctx.player(id)?.name).filter(Boolean);
      $('ooWaiting').textContent = waiting.length ? `Waiting for: ${waiting.join(', ')}` : '';
    }

    // result
    const res = $('ooResult');
    res.hidden = !(g.stage === 'reveal' || g.stage === 'guess') || !g.result;
    if (!res.hidden) {
      res.innerHTML = '';
      const odd = ctx.player(g.odd);
      res.append(ctx.el('h3', '', g.result.caught ? '🎯 Caught!' : '🏃 The odd one escaped!'));
      const who = ctx.el('p', 'oo-who');
      who.append(dot(odd), `${odd?.name ?? '?'} had “${g.oddWord}”`);
      res.append(who);
      if (g.common) res.append(ctx.el('p', '', `Everyone else had “${g.common}”.`));
      if (g.result.guess) res.append(ctx.el('p', '', g.result.guessed ? `💡 They guessed “${g.result.guess}”. Correct, +3!` : `❌ They guessed “${g.result.guess}”.`));
      if (g.result.defender != null && g.result.defense) {
        const defender = ctx.player(g.result.defender)?.name ?? 'The accused player';
        res.append(ctx.el('p', 'oo-defense-result', g.result.defense === 'passed'
          ? `🛡️ ${defender} passed on a final clue.` : `🛡️ ${defender}'s final clue was “${g.result.defense}”.`));
      }
      // who voted for whom: a row per suspect, most votes first, the voters' dots popping in one by one
      // (animated the first time this result is shown)
      const by = {};
      for (const [from, to] of Object.entries(g.votes || {})) (by[to] ||= []).push(from);
      const key = `${g.odd}|${g.oddWord}|${JSON.stringify(g.votes)}`, fresh = key !== shownVotes;
      shownVotes = key;
      const tally = ctx.el('div', 'oo-tally');
      let k = 0;
      for (const [to, froms] of Object.entries(by).sort((a, b) => b[1].length - a[1].length)) {
        const row = ctx.el('div', 'oo-trow' + (to === g.odd ? ' odd' : ''));
        const name = ctx.el('span', 'oo-tname'); name.append(dot(ctx.player(to)), ctx.player(to)?.name ?? '?');
        const voters = ctx.el('span', 'oo-voters');
        for (const from of froms) {
          const v = ctx.el('span', 'oo-voter', ctx.player(from)?.name ?? '?');
          v.style.borderColor = ctx.player(from)?.color ?? '#777';
          if (fresh) v.style.animationDelay = `${0.35 * k++}s`; else v.style.animation = 'none';
          voters.append(v);
        }
        row.append(name, ctx.el('b', 'oo-count', `${froms.length}`), voters);
        tally.append(row);
      }
      res.append(tally);
      // #2258 the round's points, each with its reason (none: say so)
      if (g.result.gains) {
        const pts = ctx.el('div', 'oo-gains');
        pts.append(ctx.el('b', '', 'Points this round'));
        if (!g.result.gains.length) pts.append(ctx.el('p', 'hint left', 'Nobody scored this round.'));
        for (const [pid, n, why] of g.result.gains) pts.append(ctx.el('p', 'hint left', `+${n} ${pid === S.me?.id ? 'You' : ctx.player(pid)?.name ?? '?'}: ${why}`));
        if (g.stage === 'guess') pts.append(ctx.el('p', 'hint left', 'The odd one can still score +3 by guessing the real word.'));
        res.append(pts);
      }
      // suspense: the votes pop in first, with a drum roll, and only then is the odd one unmasked
      if (fresh && motionOK() && k) {
        const wait = 0.35 * k + 0.6;
        for (const el of [res.querySelector('h3'), ...res.querySelectorAll('p')]) { el.classList.add('oo-suspense'); el.style.animationDelay = `${wait}s`; }
        for (let t = 0; t < wait * 1000 - 150; t += 110) setTimeout(() => ctx.sfx('tickfast'), t);
        setTimeout(() => {
          Kit.callout(g.result.caught ? '🎯 Caught!' : '🏃 Escaped!', g.result.caught ? 'good' : 'bad');
          ctx.sfx(g.result.caught ? 'fanfare' : 'whoosh');
          const row = [...res.querySelectorAll('.oo-clue-row, .oo-trow.odd')];
          row.forEach((r2) => r2.classList.add('spot'));
        }, wait * 1000);
      }
    }
  }

  function turnText(s) {
    const g = s.oddone;
    if (s.phase !== 'playing') return null;
    const name = (id) => s.players.find((p) => p.id === id)?.name ?? '?';
    if (g.stage === 'clue') return s.turn === s.me.id ? '💬 Your clue!' : `💬 ${name(s.turn)} is thinking of a clue…`;
    if (g.stage === 'vote') return g.myVote || !g.word ? '🗳️ Waiting for votes…' : '🗳️ Vote for the odd one!';
    if (g.stage === 'guess') return s.turn === s.me.id ? '🎯 Guess the real word!' : `🎯 ${name(s.turn)} is guessing the real word…`;
    if (g.stage === 'defense') return s.turn === s.me.id ? '🛡️ Give one final clue or pass.' : `🛡️ ${name(g.defender)} is giving a final clue…`;
    if (g.stage === 'defense_reveal') return '🛡️ Final clue revealed. The result is next.';
    return `🕵️ ${name(g.odd)} was the odd one`;
  }
  const myMove = (s) => s.phase === 'playing' && s.oddone.stage === 'vote' && !s.oddone.myVote && !!s.oddone.word && !s.me.eliminated;

  return { mount, render, turnText, myMove };
})();
