// Hidden Banner training (#544 follow-up): animated lessons on a small board, played frame by frame on a loop, and a
// page of recommended strategy. BannerTrain.open(ctx, kinds) shows it as a dialog over the game.
const BannerTrain = (() => {
  const BLUE = '#4dabf7', ORANGE = '#f08c00';
  // A lesson: a small board (rows × cols, ruins), its pieces {id: [row, col, kind, side (0 you, 1 enemy), hidden]},
  // and frames. Each frame: say (caption), and any of m [id, row, col] (move), rev id (show it), x id (it falls),
  // clash [attacker, defender], hl [[r, c], …] (squares to light), peek id, ms (how long it holds).
  const LESSONS = [
    {
      title: '🚩 The goal', rows: 5, cols: 5,
      pieces: { a: [4, 2, 'B', 0], b: [3, 2, 'G', 0], c: [0, 1, '?', 1, 1], d: [0, 2, 'B', 1, 1], e: [0, 3, '?', 1, 1], f: [1, 2, 'C', 1, 1] },
      frames: [
        { say: 'Two armies, set up face-down. You see your own pieces; the enemy only sees their backs.', ms: 2600 },
        { say: 'Somewhere over there is the enemy 🚩 banner. Take it and you win.', hl: [[0, 1], [0, 2], [0, 3], [1, 2]], ms: 2400 },
        { say: 'March towards it…', m: ['b', 2, 2], hl: [[2, 2]], ms: 1100 },
        { say: 'Moving onto an enemy starts a fight. Both pieces are shown.', m: ['b', 1, 2], clash: ['b', 'f'], rev: 'f', ms: 1500 },
        { say: 'Your 🛡️ guard (4) beats the 🏹 scout (2) that stood there.', x: 'f', ms: 1400 },
        { say: 'Then on to the hidden piece behind it…', m: ['b', 0, 2], clash: ['b', 'd'], rev: 'd', ms: 1500 },
        { say: '🚩 The banner falls. Victory!', x: 'd', win: true, ms: 2600 },
      ],
    },
    {
      title: '👣 Moving', rows: 5, cols: 5, ruins: [[2, 2]],
      pieces: { g: [4, 1, 'G', 0], s: [4, 3, 'C', 0], b: [4, 4, 'B', 0], t: [4, 0, 'S', 0] },
      frames: [
        { say: 'On your turn, move one piece one square: forwards, backwards or sideways. No diagonals.', hl: [[3, 1], [4, 2]], ms: 2600 },
        { say: 'One step…', m: ['g', 3, 1], ms: 1000 },
        { say: 'and another.', m: ['g', 3, 0], ms: 1000 },
        { say: '🏹 Scouts are different: they run any distance in a straight line.', hl: [[3, 3], [2, 3], [1, 3], [0, 3]], ms: 2200 },
        { say: 'Whoosh!', m: ['s', 0, 3], ms: 1200 },
        { say: 'The ruined keep in the middle of the field blocks everyone.', hl: [[2, 2]], ms: 2200 },
        { say: '🚩 Banners and 🪤 snares never move. Plan where they go before the battle.', hl: [[4, 4], [4, 0]], ms: 2800 },
        { say: 'One more rule: a piece can\'t shuttle between the same two squares a fourth time in a row.', ms: 2800 },
      ],
    },
    {
      title: '⚔️ Fights', rows: 4, cols: 5,
      pieces: { k: [3, 0, 'K', 0], p: [3, 2, 'P', 0], g: [3, 4, 'G', 0], e1: [1, 0, 'G', 1, 1], e2: [1, 2, 'T', 1, 1], e3: [1, 4, 'G', 1, 1] },
      frames: [
        { say: 'Ranks run from 🐉 dragon (8) down to 🗡️ assassin (1). The higher rank wins.', ms: 2600 },
        { say: 'Your 🐴 knight (6) attacks…', m: ['k', 2, 0], ms: 900 },
        { say: '…a 🛡️ guard (4). The guard falls.', m: ['k', 1, 0], clash: ['k', 'e1'], rev: 'e1', ms: 1400 },
        { x: 'e1', ms: 900 },
        { say: 'Your 🎖️ captain (5) attacks…', m: ['p', 2, 2], ms: 900 },
        { say: '…a 🗿 giant (7)! The attacker falls this time.', m: ['p', 1, 2], clash: ['p', 'e2'], rev: 'e2', ms: 1400 },
        { x: 'p', back: ['p', 2, 2], ms: 1200 },
        { say: 'Equal ranks? Both fall.', m: ['g', 2, 4], ms: 900 },
        { m: ['g', 1, 4], clash: ['g', 'e3'], rev: 'e3', ms: 1300 },
        { say: 'Every fight shows both pieces to both players, so the rest of the game, everyone knows them.', x: ['g', 'e3'], ms: 2800 },
      ],
    },
    {
      title: '🗡️ Special pieces', rows: 4, cols: 5,
      pieces: { a: [3, 0, 'A', 0], d: [1, 0, 'D', 1], k: [3, 2, 'K', 0], s: [1, 2, 'S', 1, 1], m: [3, 4, 'M', 0], s2: [1, 4, 'S', 1] },
      frames: [
        { say: 'The 🗡️ assassin is the weakest piece, but if she strikes first, she slays the 🐉 dragon.', ms: 2800 },
        { m: ['a', 2, 0], ms: 800 },
        { say: 'Strike!', m: ['a', 1, 0], clash: ['a', 'd'], ms: 1300 },
        { say: 'The dragon falls. (If the dragon attacks her instead, she loses.)', x: 'd', ms: 2400 },
        { say: 'A hidden piece that has never moved might be a 🪤 snare…', hl: [[1, 2]], ms: 2200 },
        { m: ['k', 2, 2], ms: 800 },
        { say: 'Snap! A snare beats every attacker…', m: ['k', 1, 2], clash: ['k', 's'], rev: 's', ms: 1400 },
        { x: 'k', back: ['k', 2, 2], ms: 1000 },
        { say: '…except a ⛏️ sapper, who clears it.', m: ['m', 2, 4], ms: 900 },
        { m: ['m', 1, 4], clash: ['m', 's2'], ms: 1300 },
        { say: 'Snares often guard the banner, so keep a sapper or two alive for the end.', x: 's2', ms: 2800 },
      ],
    },
    {
      title: '🔭 Clues', rows: 4, cols: 5,
      pieces: { e1: [0, 1, 'P', 1, 1], e2: [0, 3, 'C', 1, 1], e3: [0, 0, 'K', 1, 1], me: [3, 2, 'D', 0] },
      frames: [
        { say: 'Watch how hidden pieces behave. They give themselves away.', ms: 2200 },
        { say: 'This one moved: it gets 👣. So it can\'t be a banner or a snare.', m: ['e1', 1, 1], foot: 'e1', ms: 2600 },
        { say: 'This one ran several squares: only scouts do that. It\'s a 🏹 scout.', m: ['e2', 3, 3], rev: 'e2', ms: 2800 },
        { say: 'The 🔭 spyglass (one use) lets you look at one hidden piece. Only you see it.', peek: 'e3', ms: 2800 },
        { say: 'The side panel lists what the enemy still has. Count what has fallen to narrow it down.', ms: 2800 },
      ],
    },
  ];
  const STRATEGY = [
    ['🚩', 'Hide the banner in your back row, with snares beside it or in front of it. A corner needs fewer guards.'],
    ['🎭', 'Bluff: a snare out in the open, or a weak piece that never moves, looks just like a guarded banner.'],
    ['🏹', 'Put a few scouts in the front row. They are cheap, and running into the enemy shows you what is there.'],
    ['🔍', 'Probe with scouts and guards, not with your dragon or giant. Every fight shows your piece, and an unknown piece might be a snare.'],
    ['🐉', 'Keep big pieces hidden as long as you can. Once your dragon is known, the enemy assassin will hunt it.'],
    ['🗡️', 'Keep your assassin close behind your front line. When the enemy dragon shows itself, strike first.'],
    ['⛏️', 'Don\'t throw away your sappers. You will need them to get through the snares round the enemy banner.'],
    ['👣', 'Enemy pieces that never move are likely snares or the banner. Pieces that move can be attacked by something you know is stronger.'],
    ['🛡️', 'Leave a defender near your banner. A lone scout that slips through can win the game.'],
    ['🔭', 'Save the spyglass for a hidden piece next to one of your big pieces: knowing whether to run or fight is worth it.'],
  ];

  function open(ctx, kinds, { onClose } = {}) {
    document.getElementById('hbTrain')?.remove();
    const K = (k) => kinds[k] || [0, 'Hidden', '❔'];
    const box = document.createElement('div');
    box.id = 'hbTrain'; box.className = 'hb-train'; box.setAttribute('role', 'dialog'); box.setAttribute('aria-modal', 'true'); box.setAttribute('aria-label', 'Hidden Banner training');
    box.innerHTML = `<div class="hb-tcard">
      <div class="hb-ttabs" role="tablist"><button type="button" data-tab="learn" class="on">🎓 How to play</button><button type="button" data-tab="plan">🧭 Strategy</button>
        <button type="button" class="hb-tx" aria-label="Close training">✕</button></div>
      <div class="hb-tlearn"><h3 class="hb-ttitle"></h3><div class="hb-tboard"></div><p class="hb-tsay" aria-live="polite"></p>
        <div class="hb-tnav"><button type="button" class="hb-tprev">◀ Back</button><div class="hb-tdots"></div><button type="button" class="hb-tnext primary">Next ▶</button></div></div>
      <div class="hb-tplan" hidden><ol class="hb-tstrat"></ol></div></div>`;
    document.body.append(box);
    const q = (s) => box.querySelector(s);
    const ol = q('.hb-tstrat');
    for (const [icon, text] of STRATEGY) { const li = document.createElement('li'); li.append(ctx.el('span', 'hb-ticon', icon), ctx.el('span', '', text)); ol.append(li); }
    let lesson = 0, frame = 0, timer = 0, pieces = {};
    const dots = q('.hb-tdots');
    LESSONS.forEach((L, i) => { const d = document.createElement('button'); d.type = 'button'; d.setAttribute('aria-label', L.title); d.onclick = () => start(i); dots.append(d); });

    function tok(id) {
      const [r, c, k, sideN, hidden] = pieces[id];
      const L = LESSONS[lesson];
      let el = q(`.hb-tboard [data-id="${id}"]`);
      if (!el) {
        el = document.createElement('div'); el.dataset.id = id; el.className = 'hb-tp';
        q('.hb-tboard').append(el);
      }
      el.style.left = `${(c / L.cols) * 100}%`; el.style.top = `${(r / L.rows) * 100}%`;
      el.style.width = `${100 / L.cols}%`; el.style.height = `${100 / L.rows}%`;
      el.innerHTML = '';
      const t = ctx.el('span', 'hb-tok ' + (sideN ? 'foe' : 'own') + (hidden ? ' hidden' : ''));
      t.style.setProperty('--c', sideN ? ORANGE : BLUE);
      const kind = hidden ? null : k;
      t.append(ctx.el('span', 'hb-em', kind && kind !== '?' ? K(kind)[2] : '❔'));
      if (kind && K(kind)[0]) t.append(ctx.el('span', 'hb-rk', String(K(kind)[0])));
      if (pieces[id].foot) t.append(ctx.el('span', 'hb-badge', '👣'));
      if (pieces[id].peek) t.append(ctx.el('span', 'hb-badge', '🔭'));
      el.append(t);
      return el;
    }
    function start(i) {
      clearTimeout(timer);
      lesson = (i + LESSONS.length) % LESSONS.length; frame = 0;
      const L = LESSONS[lesson];
      q('.hb-ttitle').textContent = `${lesson + 1}/${LESSONS.length} · ${L.title}`;
      const board = q('.hb-tboard');
      board.innerHTML = '';
      board.style.aspectRatio = `${L.cols} / ${L.rows}`;
      for (let r = 0; r < L.rows; r++) for (let c = 0; c < L.cols; c++) {
        const sq = document.createElement('div');
        sq.className = 'hb-tsq' + ((r + c) % 2 ? ' alt' : '') + ((L.ruins || []).some(([a, b]) => a === r && b === c) ? ' ruin' : '');
        sq.dataset.rc = `${r},${c}`;
        sq.style.left = `${(c / L.cols) * 100}%`; sq.style.top = `${(r / L.rows) * 100}%`; sq.style.width = `${100 / L.cols}%`; sq.style.height = `${100 / L.rows}%`;
        board.append(sq);
      }
      pieces = {};
      for (const [id, p] of Object.entries(L.pieces)) { pieces[id] = [...p]; tok(id); }
      [...dots.children].forEach((d, k) => d.classList.toggle('on', k === lesson));
      q('.hb-tnext').textContent = lesson === LESSONS.length - 1 ? 'Strategy ▶' : 'Next ▶';
      step();
    }
    function step() {
      const L = LESSONS[lesson], f = L.frames[frame];
      if (!f) { timer = setTimeout(() => start(lesson), 600); return; }   // loop the lesson
      box.querySelectorAll('.hb-tsq.lit').forEach((s) => s.classList.remove('lit'));
      box.querySelectorAll('.hb-tp.clash').forEach((s) => s.classList.remove('clash'));
      for (const [r, c] of f.hl || []) box.querySelector(`.hb-tsq[data-rc="${r},${c}"]`)?.classList.add('lit');
      if (f.say) q('.hb-tsay').textContent = f.say;
      if (f.m) { const [id, r, c] = f.m; pieces[id][0] = r; pieces[id][1] = c; tok(id); ctx.sfx?.('place'); }
      if (f.foot) { pieces[f.foot].foot = true; tok(f.foot); }
      if (f.peek) { pieces[f.peek][4] = 0; pieces[f.peek].peek = true; tok(f.peek).classList.add('peeked'); ctx.sfx?.('pop'); }
      if (f.rev) setTimeout(() => { if (pieces[f.rev]) { pieces[f.rev][4] = 0; tok(f.rev); } }, 350);
      if (f.clash) {
        setTimeout(() => { f.clash.forEach((id) => box.querySelector(`.hb-tp[data-id="${id}"]`)?.classList.add('clash')); ctx.sfx?.('capture'); }, 320);
      }
      for (const id of [].concat(f.x || [])) {
        const el = box.querySelector(`.hb-tp[data-id="${id}"]`);
        if (f.back && f.back[0] === id) { el.style.left = `${(f.back[2] / L.cols) * 100}%`; el.style.top = `${(f.back[1] / L.rows) * 100}%`; }
        el?.classList.add('fall');
        delete pieces[id];
        setTimeout(() => el?.remove(), 700);
      }
      if (f.win) { ctx.sfx?.('fanfare'); q('.hb-tboard').classList.add('won'); setTimeout(() => q('.hb-tboard')?.classList.remove('won'), 2000); }
      frame++;
      timer = setTimeout(step, f.ms || 1200);
    }
    const tab = (name) => {
      box.querySelectorAll('.hb-ttabs [data-tab]').forEach((b) => b.classList.toggle('on', b.dataset.tab === name));
      q('.hb-tlearn').hidden = name !== 'learn'; q('.hb-tplan').hidden = name !== 'plan';
      if (name === 'learn') start(lesson); else clearTimeout(timer);
    };
    box.querySelectorAll('.hb-ttabs [data-tab]').forEach((b) => { b.onclick = () => tab(b.dataset.tab); });
    q('.hb-tprev').onclick = () => start(lesson - 1);
    q('.hb-tnext').onclick = () => (lesson === LESSONS.length - 1 ? tab('plan') : start(lesson + 1));
    const close = () => { clearTimeout(timer); box.remove(); document.removeEventListener('keydown', onKey); onClose?.(); };
    const onKey = (e) => { if (e.key === 'Escape') close(); };
    document.addEventListener('keydown', onKey);
    q('.hb-tx').onclick = close;
    box.addEventListener('click', (e) => { if (e.target === box) close(); });
    start(0);
    q('.hb-tnext').focus();
    return { close };
  }
  return { open, LESSONS, STRATEGY };
})();
