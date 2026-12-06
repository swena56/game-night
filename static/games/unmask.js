UI.unmask = (() => {
  let S, ctx, boardKey = '', accuseMode = false, populated = false, seenNotes = null, sizer = null, seenPhase = null;
  // face size, as faces per row: − adds a column, + takes one away, pinching picks a count; remembered on
  // this device. (#60: it used to scale the drawn card width, which the grid stretches back out, so − got stuck.)
  // Until the player picks, phones fit every face on one screen with the Ask panel just under it.
  const MIN_COLS = 2, MAX_COLS = 10;
  let chosenCols = null, shownCols = 0;
  try { const c = +localStorage.getItem('unmask.cols'); if (c) chosenCols = Math.min(MAX_COLS, Math.max(MIN_COLS, c)); } catch {}
  const zoom = 92;  // the width a card aims for while the columns are automatic
  const $ = (s) => document.querySelector(s);

  const holds = (f, qid) => { const [a, v] = qid.split(':'); return v === 'any' ? f[a] !== 'none' : f[a] === v; };
  const evaluate = (f, q) => { const a = holds(f, q.a); if (!q.op) return a; const b = holds(f, q.b); return q.op === 'and' ? a && b : a || b; };
  const misfits = (c) => S.board.filter((f) => !S.me.flipped.includes(f.id) && evaluate(f, c.q) !== c.ans).map((f) => f.id);

  function mount(main, side) {
    boardKey = ''; accuseMode = false; populated = false; seenNotes = null;
    main.innerHTML = `<div class="zoom-bar"><span>🔍</span><button id="zoomOut" aria-label="Smaller faces">−</button>
      <button id="zoomIn" aria-label="Bigger faces">+</button><small id="zoomInfo">or pinch the board</small></div>
      <div id="umLineup" class="um-lineup" aria-label="Faces still up"></div><div id="umBubble" class="um-bubble" hidden></div><div id="board" class="board"></div>`;
    $('#zoomOut').onclick = () => setCols((shownCols || 4) + 1);
    $('#zoomIn').onclick = () => setCols((shownCols || 4) - 1);
    pinchable($('#board'));
    sizer?.disconnect(); sizer = new ResizeObserver(fitColumns); sizer.observe($('#board'));
    side.innerHTML = `
      <div id="identity" class="panel identity"></div>
      <div id="askPanel" class="panel">
        <h3>Ask a question</h3>
        <select id="qa"></select>
        <label id="comboRow" class="check" hidden><input type="checkbox" id="useCombo"> 🔗 Use Combo card</label>
        <div id="comboFields" class="row" hidden>
          <select id="qop"><option value="and">AND</option><option value="or">OR</option></select>
          <select id="qb"></select>
        </div>
        <p id="qPreview" class="preview"></p>
        <div class="row">
          <button id="askBtn" class="primary">Ask</button>
          <button id="accuseBtn" class="danger">🎯 Accuse…</button>
        </div>
        <div id="cards" class="cards"></div>
        <details id="umCompare" class="um-compare"><summary>🔍 Compare two faces</summary>
          <div class="row"><select id="umCmpA" aria-label="First face"></select><select id="umCmpB" aria-label="Second face"></select></div>
          <table id="umCmpT"></table></details>
      </div>
      <div class="panel"><h3>🗒️ Your clues</h3><div id="umNotes" class="um-notes"></div></div>
      <div id="umRecapPanel" class="panel um-recap" hidden><h3>🔎 Round deduction recap</h3><div id="umRecap"></div></div>`;
    for (const id of ['#qa', '#qb', '#qop']) $(id).onchange = updatePreview;
    $('#useCombo').onchange = () => { $('#comboFields').hidden = !$('#useCombo').checked; updatePreview(); };
    $('#askBtn').onclick = () => { ctx.quiet(ctx.act('ask', { q: currentQuestion() })); $('#useCombo').checked = false; };
    $('#accuseBtn').onclick = () => { accuseMode = !accuseMode; ctx.rerender(); if (accuseMode) ctx.toast('Tap the face you think it is.'); };
  }

  function setCols(n) {
    const most = Math.min(MAX_COLS, Math.max(MIN_COLS, $('#board')?.children.length || MAX_COLS));
    chosenCols = Math.min(most, Math.max(MIN_COLS, Math.round(n)));
    fitColumns();
    try { localStorage.setItem('unmask.cols', String(chosenCols)); localStorage.removeItem('unmask.zoom'); } catch {}
  }
  const phone = () => window.matchMedia?.('(max-width: 860px)').matches;
  // the fewest columns that fit all the faces in the room above the Ask panel (a card is about its width + the name tall)
  function autoColumns(b, n, gap) {
    const room = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--stage-h')) || innerHeight - 180;
    const avail = Math.max(260, room - 40 - 170);  // the zoom bar above, the question picker below
    for (let c = 3; c <= 8; c++) {
      const w = (b.clientWidth - gap * (c - 1)) / c, rows = Math.ceil(n / c);
      if (rows * (w + 24) + gap * (rows - 1) <= avail) return c;
    }
    return 8;
  }
  // as many columns as fit, but (#13) prefer a count that fills the last row: 24 faces as 6×4, not 7+7+7+3
  function fitColumns() {
    const b = $('#board'); if (!b) return;
    const n = b.children.length, gap = 10;
    if (chosenCols) return showCols(b, Math.min(chosenCols, Math.max(MIN_COLS, n)));
    const fit = phone() && n;
    const max = fit ? autoColumns(b, n, gap) : Math.max(1, Math.floor((b.clientWidth + gap) / (zoom + gap)));
    let cols = max;
    // fitted: one more column if that fills the last row (fewer would no longer fit)
    if (fit && n % max && !(n % (max + 1)) && max < 8) cols = max + 1;
    else if (n > max && !fit) {
      let best = -1;
      for (let c = max; c >= Math.max(1, Math.ceil(max * 0.7)); c--) {
        const score = n % c === 0 ? 1 : (n % c) / c;
        if (score > best) { best = score; cols = c; }
      }
    }
    showCols(b, cols);
  }
  function showCols(b, cols) {
    shownCols = cols;
    b.style.gridTemplateColumns = `repeat(${cols}, minmax(0, 1fr))`;
    b.style.setProperty('--card', `${Math.round((b.clientWidth - 10 * (cols - 1)) / cols) || zoom}px`);  // the 🎭 back scales with it
    const info = $('#zoomInfo');
    if (info) info.textContent = `${cols} a row${chosenCols ? '' : ' · pinch or − +'}`;
    $('#zoomOut') && ($('#zoomOut').disabled = cols >= Math.min(MAX_COLS, b.children.length || MAX_COLS));
    $('#zoomIn') && ($('#zoomIn').disabled = cols <= MIN_COLS);
  }

  function pinchable(board) {
    const pts = new Map();
    let from = null;
    const spread = () => { const [a, b] = [...pts.values()]; return Math.hypot(a.x - b.x, a.y - b.y); };
    board.addEventListener('pointerdown', (e) => {
      pts.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (pts.size === 2) from = { d: spread(), cols: shownCols || 4 };
    });
    board.addEventListener('pointermove', (e) => {
      if (!pts.has(e.pointerId)) return;
      pts.set(e.pointerId, { x: e.clientX, y: e.clientY });
      // spreading the fingers makes faces bigger: fewer of them a row
      if (pts.size === 2 && from?.d > 10) { const c = Math.round(from.cols * from.d / spread()); if (c !== shownCols) setCols(c); }
    });
    const lift = (e) => { pts.delete(e.pointerId); if (pts.size < 2) from = null; };
    for (const t of ['pointerup', 'pointercancel', 'pointerleave']) board.addEventListener(t, lift);
  }

  function render(s, c) {
    S = s; ctx = c;
    if (!ctx.myTurn) accuseMode = false;
    renderBoard();
    if (S.phase === 'over' && seenPhase === 'playing') {
      const u = document.querySelector('#board .card.unmasked');
      u?.scrollIntoView?.({ block: 'center', behavior: motionOK() ? 'smooth' : 'auto' });
      ctx.sfx(S.winner === S.me.id ? 'fanfare' : 'thud');
      const up = S.board.length - S.me.flipped.length, bold = S.winner === S.me.id && up * 3 >= S.board.length;
      Kit.callout(bold ? '🎲 Bold guess!' : S.winner === S.me.id ? '🎭 Unmasked!' : '🎭 Revealed', S.winner === S.me.id ? 'gold' : 'cool');
    }
    seenPhase = S.phase;
    renderIdentity();
    renderAsk();
    renderNotes();
    renderRecap();
  }

  function renderRecap() {
    const panel = $('#umRecapPanel'), box = $('#umRecap');
    if (!panel || !box) return;
    const rows = S.phase === 'over' ? S.recap : null;
    panel.hidden = !rows;
    if (!rows) return;
    box.innerHTML = '';
    if (!rows.length) { box.append(ctx.el('p', 'hint left', 'No questions were asked this round.')); return; }
    rows.forEach((row, i) => {
      const item = ctx.el('div', 'um-recap-row');
      const asker = ctx.player(row.asker)?.name ?? 'A player';
      item.append(ctx.el('b', '', `${i + 1}. ${asker}: “${row.text}”`),
        ctx.el('span', row.answer ? 'yes' : 'no', row.answer ? 'YES' : 'NO'));
      item.append(ctx.el('small', '', row.eliminated.length
        ? `Ruled out ${row.eliminated.join(', ')}` : 'Ruled out no faces'));
      box.append(item);
    });
  }

  // every answer you've had, and how many faces each one ruled out
  function renderNotes() {
    const box = $('#umNotes'), n = S.me?.notes; if (!box || !n) return;
    const fresh = seenNotes != null && n.rows.length > seenNotes;
    seenNotes = n.rows.length;
    // a new answer (#14): say it plainly, with a one-tap flip of the faces it rules out
    if (fresh && S.phase === 'playing') {
      const [text, ans, , q] = n.rows[n.rows.length - 1];
      const ids = q ? misfits({ q, ans }) : [];
      bubble(text, ans);
      ctx.toast(`“${text}” → ${ans ? 'YES ✅' : 'NO ❌'}`,
        ids.length ? { label: `Flip the ${ids.length} that don't fit`, run: () => flip(ids, true, true) } : null);
    }
    box.innerHTML = '';
    if (!n.rows.length) { box.append(ctx.el('p', 'hint left', 'Your answers collect here, with how many faces each one ruled out.')); return; }
    const best = Math.max(...n.rows.map((r) => r[2]));
    n.rows.forEach(([text, ans, out], k) => {
      const row = ctx.el('div', 'um-note' + (out && out === best ? ' best' : '') + (fresh && k === n.rows.length - 1 ? ' new' : ''));
      row.append(ctx.el('span', 'q', `${k + 1}. ${text}`), ctx.el('b', ans ? 'yes' : 'no', ans ? 'YES' : 'NO'),
        ctx.el('small', '', out ? `−${out}` : '±0'));
      box.append(row);
    });
    box.append(ctx.el('p', 'hint left', `${n.left} face${n.left === 1 ? '' : 's'} still fit${n.left === 1 ? 's' : ''} everything you know.`));
  }

  // the latest question, said out loud above the board, with the answer stamped on it
  let bubbleTimer = null;
  function bubble(text, ans) {
    const b = $('#umBubble'); if (!b) return;
    b.innerHTML = '';
    b.append(ctx.el('span', 'q', `“${text[0].toUpperCase() + text.slice(1).replace(/\?*$/, '?')}”`), ctx.el('b', ans ? 'yes' : 'no', ans ? 'YES' : 'NO'));
    b.hidden = false;
    b.classList.remove('pop'); void b.offsetWidth; b.classList.add('pop');
    ctx.sfx(ans ? 'right' : 'wrong');
    clearTimeout(bubbleTimer);
    bubbleTimer = setTimeout(() => { b.hidden = true; }, 3200);
  }

  // the line-up: a small portrait of every face you haven't flipped, shrinking as you rule them out
  let lineupKey = '';
  function renderLineup() {
    const box = $('#umLineup'); if (!box) return;
    const up = S.board.filter((f) => !S.me.flipped.includes(f.id));
    const key = up.map((f) => f.id).join() + S.phase;
    if (key === lineupKey) return;
    const before = Kit.snap(box);
    lineupKey = key;
    box.hidden = S.phase !== 'playing' || S.me.ghost;
    box.innerHTML = '';
    box.append(ctx.el('b', 'n', String(up.length)));
    for (const f of up) {
      const m = ctx.el('span', 'um-mini'); m.dataset.k = f.id; m.title = f.name;
      m.innerHTML = faceSVG(f);
      box.append(m);
    }
    Kit.glide(box, before, 300);
  }

  function renderBoard() {
    const board = $('#board');
    const key = S.code + S.board.map((f) => f.name).join();
    if (key !== boardKey) {
      boardKey = key; board.innerHTML = '';
      for (const f of S.board) {
        const b = ctx.el('button', 'card'); b.dataset.id = f.id;
        b.innerHTML = faceSVG(f);
        // gender is an askable trait, so it's marked plainly too (#62)
        const nm = ctx.el('span', 'nm', f.name);
        nm.prepend(ctx.el('i', 'g ' + f.gender, f.gender === 'woman' ? '♀' : '♂'));
        b.append(nm);
        b.onclick = () => onCardClick(f.id);
        board.append(b);
      }
      fitColumns();
    }
    const flipped = new Set(S.me.flipped);
    const badges = {};
    if (S.reveal) {
      if (S.reveal.culprit != null) badges[S.reveal.culprit] = ['Culprit'];
      for (const [pid, face] of Object.entries(S.reveal.secrets))
        if (pid !== S.me.id) (badges[face] ||= []).push(ctx.player(pid)?.name ?? '?');
    }
    for (const c of board.children) {
      const id = +c.dataset.id;
      if (c.classList.contains('down') !== flipped.has(id) && populated) c.classList.add('turning');
      c.classList.toggle('down', flipped.has(id));
      c.classList.toggle('mine', S.me.secret === id);
      if (badges[id]) c.dataset.badge = badges[id].join(' & '); else delete c.dataset.badge;
      // the unmasking: the face everyone was after zooms up under a spotlight, once
      const target = S.reveal?.culprit ?? (S.phase === 'over' ? Object.entries(S.reveal?.secrets || {}).find(([pid]) => pid !== S.me.id)?.[1] : null);
      c.classList.toggle('unmasked', S.phase === 'over' && id === target);
    }
    board.classList.toggle('accusing', accuseMode);
    if (board.querySelector('.turning')) { ctx.sfx('flip'); setTimeout(() => board.querySelectorAll('.turning').forEach((c) => c.classList.remove('turning')), 500); }
    renderLineup();
  }

  function renderIdentity() {
    const box = $('#identity'); box.innerHTML = '';
    const me = S.me;
    let face = null, text;
    if (me.secret != null) { face = S.board[me.secret]; text = `You are <b>${face.name}</b>. Don't let them unmask you!`; }
    else if (me.ghost && S.reveal?.culprit != null) { face = S.board[S.reveal.culprit]; text = `👻 Ghost view: the culprit is <b>${face.name}</b>. Shh!`; }
    else if (me.ghost) text = '👻 You are watching. Secrets are marked on the board.';
    else text = '🕵️ Find the culprit before everyone else.';
    if (face) { const m = ctx.el('div', 'mini'); m.innerHTML = faceSVG(face); box.append(m); }
    const t = ctx.el('div'); t.innerHTML = text; box.append(t); // names come from the server's fixed list
  }

  function renderAsk() {
    const panel = $('#askPanel');
    panel.hidden = S.phase !== 'playing' || S.me.ghost;
    if (panel.hidden) return;
    if (!populated) {
      for (const sel of [$('#qa'), $('#qb')]) {
        const groups = {};
        for (const q of S.catalog) {
          const g = (groups[q.group] ||= ctx.el('optgroup'));
          g.label = q.group;
          const o = ctx.el('option', '', q.text[0].toUpperCase() + q.text.slice(1)); o.value = q.id; g.append(o);
        }
        sel.append(...Object.values(groups));
      }
      $('#qb').selectedIndex = 6;
      populated = true;
    }
    const hasCombo = S.me.cards.some((c) => c.id === 'combo');
    $('#comboRow').hidden = !hasCombo;
    if (!hasCombo) $('#useCombo').checked = false;
    $('#comboFields').hidden = !$('#useCombo').checked;
    updatePreview();
    $('#askBtn').disabled = !ctx.myTurn;
    const acc = $('#accuseBtn');
    acc.disabled = !ctx.myTurn;
    acc.classList.toggle('on', accuseMode);
    acc.textContent = accuseMode ? 'Cancel accusation' : '🎯 Accuse…';

    const cards = $('#cards'); cards.innerHTML = '';
    for (const c of S.me.cards) {
      const d = ctx.el('div', 'pcard');
      const t = ctx.el('div', 'txt'); t.append(ctx.el('b', '', `${c.icon} ${c.name}`), c.desc);
      d.append(t);
      if (c.id !== 'combo') {
        const b = ctx.el('button', '', 'Use'); b.disabled = !ctx.myTurn;
        b.onclick = () => ctx.quiet(ctx.act('card', { card: c.id }));
        d.append(b);
      }
      cards.append(d);
    }
  }

  function currentQuestion() {
    const q = { a: $('#qa').value };
    if ($('#useCombo').checked) { q.op = $('#qop').value; q.b = $('#qb').value; }
    return q;
  }

  // #2313 two of your upright faces side by side, every trait in words (no colour needed); nothing secret shown
  const TRAITS = [['gender', 'Gender'], ['hair_color', 'Hair colour'], ['hair_style', 'Hair style'], ['eye_color', 'Eyes'], ['glasses', 'Glasses'],
    ['hat', 'Hat'], ['facial_hair', 'Facial hair'], ['earrings', 'Earrings'], ['expression', 'Expression'], ['shirt', 'Shirt']];
  function compare() {
    const box = $('#umCompare'); if (!box || !S?.board) return;
    const up = S.board.filter((f) => !S.me?.flipped?.includes(f.id));
    const key = up.map((f) => f.id).join();
    for (const [id, k] of [['#umCmpA', 0], ['#umCmpB', 1]]) {
      const sel = $(id);
      if (sel.dataset.key !== key) {
        const was = sel.value;
        sel.dataset.key = key;
        sel.replaceChildren(...up.map((f) => { const o = document.createElement('option'); o.value = f.id; o.textContent = f.name; return o; }));
        sel.value = up.some((f) => String(f.id) === was) ? was : String(up[Math.min(k, up.length - 1)]?.id ?? '');
        sel.onchange = compare;
      }
    }
    const a = S.board.find((f) => String(f.id) === $('#umCmpA').value), b = S.board.find((f) => String(f.id) === $('#umCmpB').value);
    const t = $('#umCmpT'); t.replaceChildren();
    if (!a || !b) return;
    const row = (cells, tag = 'td') => { const tr = document.createElement('tr'); for (const c of cells) { const e = document.createElement(tag); e.textContent = c; tr.append(e); } return tr; };
    t.append(row(['', a.name, b.name], 'th'));
    for (const [k, label] of TRAITS) {
      const tr = row([label, String(a[k] ?? '–').replace('_', ' '), String(b[k] ?? '–').replace('_', ' ')]);
      if (a[k] !== b[k]) tr.className = 'diff';
      t.append(tr);
    }
  }

  function updatePreview() {
    compare();
    if (!S?.catalog) return;
    const txt = (id) => S.catalog.find((c) => c.id === id)?.text ?? '';
    const q = currentQuestion();
    let t = txt(q.a); if (q.op) t += ` ${q.op.toUpperCase()} ${txt(q.b)}`;
    // #2312 on your own board only: how many still-upright faces each answer would leave standing
    const up = (S.board || []).filter((f) => !S.me?.flipped?.includes(f.id));
    const yes = q.a ? up.filter((f) => evaluate(f, q)).length : 0;
    $('#qPreview').textContent = t ? `“${t[0].toUpperCase() + t.slice(1)}?” · YES keeps ${yes} of your ${up.length} faces, NO keeps ${up.length - yes}` : '';
  }

  function flip(ids, down, undoable = false) {
    const changed = ids.filter((id) => S.me.flipped.includes(id) !== down);
    S.me.flipped = down ? [...new Set([...S.me.flipped, ...ids])] : S.me.flipped.filter((x) => !ids.includes(x));
    ctx.rerender();
    ctx.quiet(ctx.act('flip', { ids, down }));
    // flipping a batch at once is easy to regret: offer to put exactly those faces back
    if (undoable && changed.length > 1) ctx.toast(`Flipped ${changed.length} faces.`, { label: '↶ Undo', run: () => flip(changed, !down) });
  }

  function onCardClick(id) {
    if (!S || S.phase !== 'playing') return;
    if (accuseMode) {
      const f = S.board[id];
      const warn = S.settings.mode === 'duel' ? 'A wrong guess loses the game.' : 'A wrong guess knocks you out.';
      accuseMode = false; ctx.rerender();
      ctx.ask(`Accuse ${f.name}? ${warn}`, { ok: '🎯 Accuse', danger: true })
        .then((yes) => yes && ctx.quiet(ctx.act('accuse', { face: id })));
      return;
    }
    if (S.me.ghost) return;
    flip([id], !S.me.flipped.includes(id));
  }

  function logButton(e) {
    if (!(e.check && e.helper === S.me.id && S.phase === 'playing')) return null;
    const ids = misfits(e.check);
    if (!ids.length) return null;
    const b = ctx.el('button', '', `Flip the ${ids.length} that don't fit`);
    b.onclick = () => flip(ids, true, true);
    return b;
  }

  return { mount, render, logButton };
})();
