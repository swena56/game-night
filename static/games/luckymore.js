// Everything around the show in Lucky Letters: the sheet (rules, looks, sound and host, trophies), the side panel (the
// daily puzzle, your own phrases, solved puzzles), and the report when a show is over.
// Looks are only looks: they open by playing, never by paying, and change nothing in the game. What you've done is kept
// with your record (Profile.gameData('lucky')); badges are the app's own, checked by the server.
const LuckyMore = (() => {
  const A = LuckyArt, num = (n) => Number(n || 0).toLocaleString(), $ = (id) => document.getElementById(id);
  const plain = (name) => String(name || '').replace(/^🤖\s*/, ''), plural = (n, one, many = one + 's') => `${num(n)} ${n === 1 ? one : many}`;
  const btn = (text, cls, fn, title) => { const b = el('button', cls, text); b.type = 'button'; b.onclick = fn; if (title) b.title = title; return b; };
  // facts the server sends once with the game's description: rounds {key: [name, rule]}, prizes {id: [picture, name, value]}, trips {id: [picture, name, value, a line about it]}
  const info = () => { try { return gameInfo('lucky') || {}; } catch { return {}; } };
  const kind = (k) => info().kinds?.[k] || [k, ''];
  let side = null, sheet = null, api = null, tab = 'guide', from = null, S = null, ctx = null, fresh = [];

  // ---------- what this player has done, and what that opens
  const COUNT = { shows: 'show', solves: 'puzzle solved', wins: 'win', winnings: 'won in all', toss: 'Toss-Up won', right: 'right letter', bonus: 'Bonus Round won', prizes: 'prize won', dailies: 'daily puzzle' };
  const MANY = { shows: 'shows', wins: 'wins', right: 'right letters', dailies: 'daily puzzles', solves: 'puzzles solved', toss: 'Toss-Ups won', bonus: 'Bonus Rounds won', prizes: 'prizes won' };
  // look -> what opens it: [count, how many]. The first of each kind is there from the start
  const NEED = {
    wheel: { classic: null, neon: ['solves', 3], candy: ['solves', 8], gold: ['wins', 2], ocean: ['dailies', 3], retro: ['shows', 10] },
    stage: { studio: null, skyline: ['shows', 3], sunset: ['winnings', 50000], space: ['toss', 5], gala: ['solves', 25] },
    podium: { classic: null, chrome: ['right', 40], neon: ['toss', 2], candy: ['prizes', 3], royal: ['wins', 5] },
    ring: { none: null, bulbs: ['shows', 1], stars: ['solves', 5], laurel: ['wins', 1], crown: ['bonus', 1] },
  };
  const KIND = { wheel: 'Wheel', stage: 'Stage', podium: 'Your podium', ring: 'Around your face' };
  const NAMES = { podium: { classic: 'Studio', chrome: 'Chrome', neon: 'Neon', candy: 'Candy stripe', royal: 'Royal' }, ring: { none: 'Nothing', bulbs: 'Marquee bulbs', stars: 'Stars', laurel: 'Laurel wreath', crown: 'Crown' } };
  const nameOf = (kind, id) => (kind === 'wheel' ? A.WHEELS : kind === 'stage' ? A.STAGES : null)?.[id]?.name ?? NAMES[kind]?.[id] ?? id;
  let memo = null;
  function data() {
    if (memo) return memo;
    let d = {}; try { d = Profile.gameData('lucky'); } catch {}
    d = { counts: {}, best: {}, prizes: {}, trips: {}, daily: {}, seen: [], look: {}, ...d };
    if (!d.moved) {   // the first version kept a theme and three counts of its own
      try { const o = JSON.parse(localStorage.getItem('lk.stats') || '{}'); for (const k of ['solves', 'wins', 'flicks']) if (o[k] > (d.counts[k] || 0)) d.counts[k] = o[k]; const t = localStorage.getItem('lk.theme'); if (t && A.WHEELS[t] && !d.look.wheel) d.look.wheel = t; } catch {}
      d.moved = 1;
    }
    return (memo = d);
  }
  const save = () => { try { Profile.saveGameData('lucky', data()); } catch {} };
  const open_ = (kind, id) => { const n = NEED[kind]?.[id]; return n === null || (n && (data().counts[n[0]] || 0) >= n[1]); };
  function look() {
    const l = data().look, out = {};
    for (const kind in NEED) { const first = Object.keys(NEED[kind])[0]; out[kind] = l[kind] && open_(kind, l[kind]) ? l[kind] : first; }
    return out;
  }
  const askFor = ([key, n]) => { const has = Math.min(n, data().counts[key] || 0); return [`${num(has)} / ${num(n)}`, key === 'winnings' ? `${num(n)} won in all` : `${num(n)} ${n === 1 ? COUNT[key] : MANY[key]}`, has / n]; };
  function count(key, n = 1) { const c = data().counts; c[key] = (c[key] || 0) + n; save(); }

  // a finished show, once: this device may see its end again after a reconnect
  function book(s) {
    const L = s.lucky, R = L.report, me = s.me?.id, st = R?.stats?.[me]; if (!R || !L.seats.includes(me)) return;
    const d = data(), key = `${s.code}:${L.gameNo}:${R.played?.[0]?.answer || ''}`; if (d.seen.includes(key)) return;
    d.seen = [...d.seen, key].slice(-12);
    const had = new Set(Object.entries(NEED).flatMap(([k, ids]) => Object.keys(ids).filter((id) => open_(k, id)).map((id) => `${k}:${id}`))), c = d.counts, add = (k, n) => { if (n) c[k] = (c[k] || 0) + n; };
    const won = L.total?.[me] || 0, last = s.history?.at?.(-1), win = s.winner === me || !!last?.teamWinnerIds?.includes(me);
    add('shows', 1); add('wins', win ? 1 : 0); add('winnings', won);
    for (const k of ['solves', 'toss', 'right', 'calls', 'spins', 'busts', 'minds', 'locks', 'vowels']) add(k, st?.[k]);
    if (L.bonus?.p === me && L.bonus.won) add('bonus', 1);
    for (const id of st?.prizes || []) { const trip = id.startsWith('trip:'), box = trip ? d.trips : d.prizes, id_ = id.replace('trip:', ''); box[id_] = (box[id_] || 0) + 1; add('prizes', 1); }
    fresh = [];
    const best = (k, n, text) => { if (n > (d.best[k] || 0)) { if (d.best[k]) fresh.push(['trophy', `New best ${text}: ${num(n)}`]); d.best[k] = n; } };
    best('show', won, 'show'); best('puzzle', st?.best_round || 0, 'puzzle'); best('call', st?.best_call || 0, 'single letter');
    d.run = win ? (d.run || 0) + 1 : 0; if (d.run > 1) best('run', d.run, 'winning run');
    for (const kind in NEED) for (const id in NEED[kind]) if (open_(kind, id) && !had.has(`${kind}:${id}`)) fresh.push(['look', kind, id]);
    save();
  }

  // ---------- the sheet
  const TABS = [['guide', 'info', 'Rules'], ['look', 'brush', 'Style'], ['sound', 'music', 'Sound & host'], ['trophies', 'trophy', 'Trophies']];
  function open(t) {
    if (!sheet) return;
    if (!sheet.hidden && tab === t) return close();
    if (sheet.hidden) from = document.activeElement;
    tab = t; draw(); sheet.hidden = false; sheet.querySelector(`[data-tab="${t}"]`)?.focus({ preventScroll: true });
  }
  function close() { if (!sheet || sheet.hidden) return; sheet.hidden = true; if (from?.isConnected) from.focus({ preventScroll: true }); }
  function draw() {
    sheet.innerHTML = '';
    const head = el('div', 'lk-sheet-h'), nav = el('div', 'lk-tabs'), body = el('div', 'lk-sheet-b'); nav.setAttribute('role', 'tablist');
    for (const [id, icon, name] of TABS) { const b = btn('', '', () => { if (tab !== id) { tab = id; draw(); sheet.querySelector(`[data-tab="${id}"]`).focus(); } }); b.dataset.tab = id; b.setAttribute('role', 'tab'); b.setAttribute('aria-selected', String(id === tab)); b.append(A.icon(icon), el('span', '', name)); nav.append(b); }
    nav.onkeydown = (e) => { const step = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (!step) return; e.preventDefault(); e.stopPropagation(); const i = TABS.findIndex(([id]) => id === tab); tab = TABS[(i + step + TABS.length) % TABS.length][0]; draw(); sheet.querySelector(`[data-tab="${tab}"]`).focus(); };
    const x = btn('✕', 'lk-x', close); x.setAttribute('aria-label', 'Close');
    head.append(nav, x); body.setAttribute('role', 'tabpanel'); sheet.append(head, body);
    ({ guide, look: looks, sound, trophies })[tab](body);
  }
  const h = (text) => el('h3', '', text);

  // the rules of this very show: its rounds, the wedges that are on the wheel now, and what pays
  function wedgeText(v, L) {
    const [win, lose, safe] = L.mystery || [];
    return { number: L.stakes > 1 || L.stake > 1 ? `Call a consonant: this much for each one on the board. Cash pays ×${L.stake} in this puzzle.` : 'Call a consonant: this much for each one on the board.',
      bust: 'Your round bank is gone, with any vacation card, and so is your turn.', skip: 'Your turn ends. The bank stays yours.', wild: `A letter turns over by itself, and pays 250 each. You keep the wheel.${L.rundown?.parts?.includes('bonus') ? ' Win the show and you add one more letter in the Bonus Round.' : ''}`,
      jackpot: `Call right and the jackpot is yours: ${num(L.jackpot)} now. It grows until somebody wins it.`, vowel: 'Call a vowel for nothing. It pays 100 each.', peek: 'A letter turns over. No cash, but you keep the wheel.',
      mystery: `Call right, then take ${num(safe)} or open it: ${num(win)} more, or ${lose == null ? 'your whole round bank is gone' : `${num(lose)} less`}.`, free: 'Call a letter for 500 each, then spin again, right or wrong. After a right one you keep the ticket: it saves your turn once.',
      trip: 'Call right for 500 a letter and a vacation card worth 1,550 to 2,500. Solve this puzzle and it is yours.', boost: 'Call right for 300 a letter, and 750 more goes into the pot.' }[v] || '';
  }
  function guide(box) {
    const L = S?.lucky; if (!L) return;
    if (L.rundown?.parts?.length && L.mode === 'show') {
      box.append(h('Tonight\'s show')); const ol = el('ol', 'lk-tonight');
      L.rundown.parts.forEach((k, i) => { const [name, rule] = kind(k); const li = el('li', i < L.rundown.at ? 'done' : i === L.rundown.at ? 'at' : ''); li.append(el('b', '', name), el('span', '', rule)); ol.append(li); });
      box.append(ol);
    }
    box.append(h('On the wheel now'));
    const practice = btn('Practise a spin', 'lk-btn', () => {
      const i = Math.floor(Math.random() * L.wedges.length), w = L.wedges[i], v = typeof w.value === 'number' ? 'number' : w.value;
      if (!api.turn({ id: Math.floor(Math.random() * 1e6), wedge: i, turns: 3 }, 3, () => ctx?.toast(`Practice: ${v === 'number' ? num(w.value) : A.wordOf(w)}. ${wedgeText(v, L)}`))) return ctx?.toast('The wheel is busy: try again in a moment.');
      close();
    }, 'Turns the wheel on your screen only'); practice.id = 'lkPractice';
    const list = el('div', 'lk-wedges'), seen = {};
    L.wedges.forEach((w, i) => { const v = typeof w.value === 'number' ? 'number' : w.value; (seen[v] ||= { w, i, n: 0, lo: w.value, hi: w.value }).n++; if (v === 'number') { seen[v].lo = Math.min(seen[v].lo, w.value); seen[v].hi = Math.max(seen[v].hi, w.value); } });
    for (const [v, x] of Object.entries(seen)) {
      const row = el('div', 'lk-wedge'), sw = A.icon(v === 'number' ? 'cash' : v); sw.style.background = v === 'number' ? '#1769d8' : A.SPECIAL[v]?.color; sw.style.color = v === 'number' ? '#fff' : A.SPECIAL[v]?.mark;
      row.append(sw, el('b', '', v === 'number' ? `${num(x.lo)} to ${num(x.hi)}` : A.wordOf(x.w)), el('small', '', `${x.n} of ${L.wedges.length}`), el('span', '', wedgeText(v, L))); list.append(row);
    }
    box.append(list, practice, h('What pays'));
    const N = L.nums || {}, ul = el('dl', 'lk-pays');
    for (const [a, b] of [['Solving', `your round bank, and at least ${num(L.solveMin)}`], N.mind && ['Mind reader: half the letters still hidden', `+${num(N.mind)}`], N.hot && ['On fire: three right letters in one turn', `+${num(N.hot)}`], N.pure && ['No vowel bought in the whole puzzle', `+${num(N.pure)}`],
      N.streak && ['Every puzzle after your first in a row', `+${num(N.streak)}`], L.pick?.points && ['Predicting the next right letter while you wait', `+${num(L.pick.points)}, up to ${num(L.pick.cap)}`], L.mode === 'show' && ['Locking in the answer while you wait', '+250 to +750'], L.buy && ['A vowel', `−${num(L.buy)} from your round bank`]].filter(Boolean)) ul.append(el('dt', '', a), el('dd', '', b));
    box.append(ul, h('Solving'), el('p', 'lk-small', 'Tap a blank to start there. The gold tile is where your next letter goes. Tap a filled tile to change it. If you locked in a guess earlier, Solve lets you review it before you send it.'),
      h('Keys'), el('p', 'lk-small', 'Space spins or buzzes. B buys a vowel and S opens Solve. Enter opens or submits your answer. Esc goes back. Move with the arrow keys, jump to the first or last blank with Home or End, and clear a tile with Delete.'));
  }

  // looks: what you wear at the table, and how the studio looks on this screen
  function sample(kind, id) {
    const s = el('i', `lk-sw lk-sw-${kind}`);
    if (kind === 'wheel') { const c = A.WHEELS[id].colors, step = 360 / 16; s.style.background = `radial-gradient(circle, ${A.WHEELS[id].line} 16%, #0000 17%), conic-gradient(${Array.from({ length: 16 }, (_, i) => `${c[i % c.length]} ${i * step}deg ${(i + 1) * step}deg`).join(',')})`; s.style.borderColor = A.WHEELS[id].bulbs[1]; }
    if (kind === 'stage') { const t = A.STAGES[id]; s.style.background = `linear-gradient(${t.edge}, ${t.edge}) 0 74% / 100% 2px no-repeat, radial-gradient(circle at 50% 74%, ${t.lights[1]}88, #0000 45%), linear-gradient(${t.top}, ${t.mid} 74%, ${t.floor} 75%)`; }
    if (kind === 'podium') { s.className += ' lk-pod'; s.dataset.podium = id; s.style.setProperty('--pc', S?.players?.find((p) => p.id === S.me?.id)?.color || '#8f7bff'); const l = el('i', 'lk-lectern'); l.append(el('b', 'lk-pb', '900')); s.append(l); }
    if (kind === 'ring') { const f = el('i', 'lk-face'); f.append(el('span'), ringArt(id)); s.append(f); }
    return s;
  }
  function looks(box) {
    const now = look();
    for (const kind in NEED) {
      const row = el('div', 'lk-looks'); row.setAttribute('role', 'group'); row.ariaLabel = KIND[kind]; box.append(h(KIND[kind]), row);
      for (const id in NEED[kind]) {
        const ok = open_(kind, id), b = btn('', `lk-look${ok ? '' : ' locked'}`, () => {
          if (!ok) { LuckySound.cue('no'); return ctx?.toast(`${nameOf(kind, id)} opens at ${askFor(NEED[kind][id])[1]}.`); }
          data().look[kind] = id; save(); LuckySound.cue('lock');
          if (kind === 'wheel' || kind === 'stage') api.relook(); else { const l = look(); api.style({ podium: l.podium, ring: l.ring }); }
          draw(); [...sheet.querySelectorAll('.lk-look')].find((x) => x.dataset.id === `${kind}:${id}`)?.focus({ preventScroll: true });
        });
        b.dataset.id = `${kind}:${id}`; b.setAttribute('aria-pressed', String(now[kind] === id)); b.append(sample(kind, id), el('b', '', nameOf(kind, id)));
        if (!ok) { const [has, text, part] = askFor(NEED[kind][id]); const lock = A.icon('lock'), bar = el('i', 'lk-bar'); bar.style.setProperty('--v', part); b.append(lock, el('small', '', text), bar); b.title = `${has}: ${text}`; }
        row.append(b);
      }
    }
    box.append(el('p', 'lk-small', 'Looks open by playing. They never change the odds or the money. Your picture, name and colour come from your player card in the lobby.'));
  }

  // three volumes, the host, and where the rest of the settings live
  function sound(box) {
    const slide = (key, name, icon, play) => {
      const l = el('label', 'lk-vol'), inp = el('input'), out = el('output', '', `${Math.round(LuckySound.mix[key] * 100)}`); inp.type = 'range'; inp.min = 0; inp.max = 100; inp.step = 5; inp.value = Math.round(LuckySound.mix[key] * 100);
      inp.oninput = () => { LuckySound.set(key, inp.value / 100); out.textContent = inp.value; }; inp.onchange = play; l.append(A.icon(icon), el('span', '', name), inp, out); return l;
    };
    const flip = (name, text, on, fn) => { const b = btn('', 'lk-switch', () => { const v = b.getAttribute('aria-checked') !== 'true'; b.setAttribute('aria-checked', String(v)); fn(v); }); b.setAttribute('role', 'switch'); b.setAttribute('aria-checked', String(!!on)); b.append(el('b', '', name), el('small', '', text), el('i')); return b; };
    box.append(h('Volume'));
    if (!prefs.sound) box.append(el('p', 'lk-small', 'Sound is off for the whole app. Turn it on in the ⚙️ settings to hear any of this.'));
    else if (!prefs.moves) box.append(el('p', 'lk-small', 'Game sounds are off for the whole app. Turn them on in the ⚙️ settings to hear any of this.'));
    box.append(slide('music', 'Band', 'music'), slide('fx', 'Wheel and effects', 'fx', () => LuckySound.cue('found', { i: 3, n: 5 })), slide('crowd', 'Audience', 'crowd', () => LuckySound.crowd('clap', 2)), h('Host'));
    const L = S?.lucky, mine = S?.me?.id;
    const who = el('div', 'lk-meet'), face = el('i', 'lk-lou'); face.innerHTML = LuckyHost.face; who.append(face, el('p', '', 'Lou Vowell runs the show: who\'s up, what just happened, and now and then a joke. Tap the caption to hush him for a moment.')); box.append(who);
    box.append(flip('Commentary', 'Captions under the wheel', LuckyHost.opts.on, (v) => LuckyHost.set('on', v)));
    if (LuckyHost.canSpeak()) box.append(flip('Read it aloud', 'With a voice this device already has', LuckyHost.opts.voice, (v) => LuckyHost.set('voice', v)));
    if (L?.seats.includes(mine) && S.phase === 'playing') box.append(h('Pace'), flip('Faster', 'Computer players and pauses speed up once everyone has this on', L.fast?.includes(mine), (v) => ctx.act('fast', { on: v }).catch(() => {})));
    box.append(el('p', 'lk-small', 'Graphics quality and reduced motion are in the ⚙️ settings. The show\'s pace (quick, show, cinematic) is a room setting in the lobby.'));
  }

  // what you've won, how you've done, and the best shows this room has seen
  function trophies(box) {
    const d = data(), c = d.counts, grid = (rows) => { const g = el('div', 'lk-nums'); for (const [n, text] of rows) { const x = el('div'); x.append(el('b', '', n), el('span', '', text)); g.append(x); } return g; };
    box.append(h('Your record'), grid([[num(c.shows), 'shows'], [num(c.wins), 'won'], [num(c.winnings), 'winnings'], [num(c.solves), 'puzzles solved'], [num(d.best.show), 'best show'], [num(d.best.puzzle), 'best puzzle'], [num(d.best.call), 'best single letter'], [c.calls ? `${Math.round((c.right || 0) / c.calls * 100)}%` : '0%', 'letters right']]));
    const got = (() => { try { return load('gn.profile')?.badges || {}; } catch { return {}; } })(), all = Object.entries(info().badges || {}), n = all.filter(([k]) => got[`lucky:${k}`]).length;
    if (all.length) {
      box.append(h(`Badges (${n} of ${all.length})`)); const g = el('div', 'lk-badges');
      for (const [k, [emo, name, how]] of all) { const has = got[`lucky:${k}`], x = el('div', has ? 'got' : ''); x.append(el('i', '', emo), el('b', '', name + (has?.n > 1 ? ` ×${has.n}` : '')), el('span', '', how)); g.append(x); }
      box.append(g);
    }
    const shelf = [...Object.entries(d.prizes), ...Object.entries(d.trips)], P = info().prizes || {}, T = info().trips || {};
    box.append(h('Prize shelf'));
    if (!shelf.length) box.append(el('p', 'lk-small', 'Empty for now. Solve a Prize Puzzle and what you win stays here.'));
    else { const g = el('div', 'lk-shelf'); for (const [id, k] of shelf) { const p = P[id] || T[id.replace('trip:', '')], x = el('span', '', Array.isArray(p) ? p[0] : '🏝️'); x.title = Array.isArray(p) ? p[1] : p || id; x.append(el('small', '', (Array.isArray(p) ? p[1] : p || id).replace(/^(a|an|the) /, '') + (k > 1 ? ` ×${k}` : ''))); g.append(x); } box.append(g); }
    const best = (S?.history || []).filter((r) => r.game === 'lucky').flatMap((r) => r.players.filter((p) => p.score != null).map((p) => [p.name, p.score])).sort((a, b) => b[1] - a[1]).slice(0, 5);
    if (best.length) { box.append(h('Best shows in this room')); const ol = el('ol', 'lk-tops'); for (const [name, score] of best) { const li = el('li'); li.append(el('span', '', name), el('b', '', num(score))); ol.append(li); } box.append(ol); }
  }

  // ---------- drawn round a face: bulbs, stars, laurel, crown (podiums in lucky.js use it too)
  function ringArt(id) {
    const n = el('i', 'lk-ringd'); if (!id || id === 'none') return n;
    const at = (i, k, r) => { const a = -Math.PI / 2 + (i * A.TAU) / k; return [50 + Math.cos(a) * r, 50 + Math.sin(a) * r]; };
    let art = '';
    if (id === 'bulbs') art = Array.from({ length: 16 }, (_, i) => { const [x, y] = at(i, 16, 45); return `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="3.600" fill="${i % 2 ? '#fff3c4' : '#ffb02e'}"/>`; }).join('');
    if (id === 'stars') art = Array.from({ length: 7 }, (_, i) => { const [x, y] = at(i - 3, 14, 44); return `<path d="${A.star(x, y, i === 3 ? 9 : 6.5, i === 3 ? 4 : 2.8)}" fill="#ffd166" stroke="#7a4a12" stroke-width="1"/>`; }).join('');
    if (id === 'laurel') art = [-1, 1].map((s) => Array.from({ length: 7 }, (_, i) => { const a = Math.PI / 2 - s * (0.35 + i * 0.34), x = 50 + Math.cos(a) * 43, y = 50 + Math.sin(a) * 43; return `<ellipse cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" rx="8" ry="3.600" transform="rotate(${((a * 180) / Math.PI + 90 - s * 24).toFixed(0)} ${x.toFixed(1)} ${y.toFixed(1)})" fill="${i % 2 ? '#ffd166' : '#e0a034'}"/>`; }).join('')).join('');
    if (id === 'crown') art = '<path d="M26 17 22 -9l16 11 12-17 12 17 16-11-4 26q-24-9-48 0Z" fill="#ffd166" stroke="#7a4a12" stroke-width="1.600"/><circle cx="50" cy="5" r="3" fill="#e2213f"/><circle cx="35" cy="8" r="2.200" fill="#4fd8ff"/><circle cx="65" cy="8" r="2.200" fill="#4fd8ff"/>';
    n.innerHTML = `<svg viewBox="0 0 100 100" overflow="visible" aria-hidden="true">${art}</svg>`; return n;
  }

  // ---------- the side panel
  function mount(aside, box, a) {
    side = aside; sheet = box; api = a; memo = null; arcKey = dailyKey = endKey = null;
    side.innerHTML = `<div id="lkEnd" class="lk-end"></div>
      <details class="lk-more" id="lkDaily"><summary>📅 Daily puzzle</summary><div id="lkDailyBox"></div></details>
      <details id="lkArchive" class="lk-more" hidden><summary></summary><div id="lkArcList"></div></details>
      <details class="lk-more" id="lkCustomBox"><summary>📝 Slip in your own phrase</summary><p class="hint left">It turns up in a later puzzle of this room. You can play along, but you can't solve that one.</p>
        <form id="lkCustomForm" class="row"><input id="lkCustom" type="password" autocomplete="off" aria-label="Your phrase" placeholder="Your phrase…" maxlength="40"><button>Add</button></form><small id="lkCustomN" class="hint left"></small></details>`;
    $('lkCustomForm').onsubmit = (e) => { e.preventDefault(); const v = $('lkCustom').value.trim(); if (!v) return; ctx.act('custom', { phrase: v }).then(() => { $('lkCustom').value = ''; ctx.toast('Added: it shows up in a later puzzle.'); }).catch((err) => ctx.toast(err?.message || String(err))); };
    sheet.addEventListener('pointerdown', (e) => e.stopPropagation());
  }
  function unmount() { close(); side = sheet = api = S = ctx = null; memo = null; }
  let worn = '';
  function render(s, c) {
    S = s; ctx = c; const L = S.lucky; if (!side) return;
    // what you wear goes with you to every table
    const me = S.me?.id, l = look(), mine = L.styles?.[me], k = `${S.code}:${l.podium}:${l.ring}`;
    if (S.phase === 'playing' && L.seats.includes(me) && !S.me?.spectator && worn !== k) { worn = k; if ((mine?.podium || 'classic') !== l.podium || (mine?.ring || 'none') !== l.ring) api.style({ podium: l.podium, ring: l.ring }); }
    if (S.phase !== 'playing') book(S);
    end(L); archive(L); daily(L);
    const n = $('lkCustomN'), text = L.custom ? `${plural(L.custom, 'phrase')} waiting.` : ''; if (n && n.textContent !== text) n.textContent = text;
    $('lkCustomBox').hidden = S.phase !== 'playing' || !L.seats.includes(me);
    if (!sheet.hidden && tab === 'guide') { const key = `${L.round}:${L.kind}:${S.phase}`; if (sheet.dataset.k !== key) { sheet.dataset.k = key; draw(); } }
  }
  // after a puzzle: report the phrase; after the show: the spin that decided it, once more
  let endKey = null;
  function end(L) {
    const over = S.phase !== 'playing', on = (L.stage === 'solved' || over) && (L.last || L.deciding), key = on ? `${L.gameNo}:${L.round}:${S.phase}:${L.last?.answer}` : ''; if (endKey === key) return; endKey = key;
    const box = $('lkEnd'); box.innerHTML = ''; if (!on) return;
    if (over && L.deciding) {
      const d = L.deciding, was = d.label ?? '', w = d.letter ? `${d.n} × ${d.letter}` : '';
      const play = () => api.turn({ id: d.id, wedge: d.wedge, turns: d.turns }, 4, () => Kit.callout(`${plain(d.name)}: ${was}${w ? ` · ${w}` : ''} → +${num(d.gain)}`, 'gold', { ms: 2600 }));
      box.append(el('p', 'hint left', `🎬 The spin that decided it: ${plain(d.name)}, ${was}${w ? `, ${w}` : ''}, +${num(d.gain)}.`), btn('Watch it again', 'btn small', play));
    }
    if (L.last?.answer) {
      const b = btn('🚩 Report this phrase', 'btn small', () => {
        b.disabled = true;
        (window.api || globalThis.api)('/api/feedback', { kind: 'bug', text: `Lucky Letters: the phrase “${L.last.answer}” (${L.last.category}) is ambiguous or wrong.`, name: S.me?.name || '', context: { game: 'lucky', phrase: L.last.answer, category: L.last.category } })
          .then(() => ctx.toast('🚩 Thanks: reported.')).catch((e) => { b.disabled = false; ctx.toast(e?.message || String(e)); });
      }, `“${L.last.answer}”: unclear, misspelt or could be read two ways?`);
      box.append(b);
    }
  }
  let arcKey = null;
  function archive(L) {
    const box = $('lkArchive'), list = L.archive || []; box.hidden = !list.length;
    const key = `${list.length}:${list.at(-1)?.answer ?? ''}:${S.phase}`; if (key === arcKey) return; arcKey = key;
    box.querySelector('summary').textContent = `📚 Solved puzzles (${list.length})`;
    const out = $('lkArcList'); out.innerHTML = '';
    const groups = [['This show', list.filter((e) => e.game === L.gameNo)], ['Earlier shows', list.filter((e) => e.game !== L.gameNo)]];
    for (const [title, items] of groups) {
      if (!items.length) continue; if (groups[1][1].length) out.append(el('div', 'lk-arc-h', title));
      for (const e of [...items].reverse()) {
        const row = el('div', 'lk-arc'), who = el('span', 'lk-arc-by', `${plain(e.by)} +${num(e.won)}${e.grand || e.wager ? ' total' : ''}${e.mind ? ' 🔮' : ''}`); if (e.color) who.style.color = e.color;
        row.append(el('small', '', `${e.bonus ? 'Bonus Round · ' : e.grand ? 'Grand Finale · ' : e.wager ? 'Final Wager · ' : e.round ? `Puzzle ${e.round} of ${e.rounds} · ` : 'Toss-Up · '}${e.category}`), el('b', '', e.answer), who); out.append(row);
      }
    }
  }
  // the same puzzle for everybody today; the result you share gives nothing away
  let dailyKey = null;
  function daily(L) {
    const D = L.daily; $('lkDaily').hidden = !D; if (!D) return;
    const key = JSON.stringify(D); if (key === dailyKey) return; dailyKey = key;
    const d = data(); if (D.answer && d.daily.day !== D.day) {
      const run = D.ok && d.daily.ok && (new Date(D.day) - new Date(d.daily.day)) / 864e5 === 1 ? (d.daily.run || 1) + 1 : D.ok ? 1 : 0;
      d.daily = { day: D.day, ok: !!D.ok, run }; if (D.ok) d.counts.dailies = (d.counts.dailies || 0) + 1; save();
    }
    const box = $('lkDailyBox'); box.innerHTML = '';
    box.append(el('small', 'hint left', `${D.day} · ${D.category} · R S T L N E shown · 3 tries`));
    const b = el('div', 'lk-mini'); for (const word of (D.answer || D.mask).split(' ')) { const w = el('span'); for (const ch of word) w.append(el('i', ch === '_' ? '' : 'on', ch === '_' ? '' : ch)); b.append(w); } box.append(b);
    if (D.answer) {
      const share = `🔡 Lucky Letters daily ${D.day}: ${D.ok ? `✅ in ${plural(D.tries, 'try', 'tries')}` : '❌ not today'} ${'🟨'.repeat(Math.max(0, D.tries - (D.ok ? 1 : 0)))}${D.ok ? '🟩' : ''}`;
      box.append(el('p', '', share + (d.daily.run > 1 ? ` · ${d.daily.run} days running` : '')), btn('📋 Copy result (no spoilers)', 'btn small', () => navigator.clipboard?.writeText(share).then(() => ctx.toast('Copied!'), () => ctx.toast(share)))); return;
    }
    const f = el('form', 'row'), inp = el('input'); inp.placeholder = `Your guess (${3 - D.tries} left)`; inp.autocomplete = 'off'; inp.ariaLabel = 'Your guess at the daily puzzle'; f.append(inp, el('button', '', 'Guess'));
    f.onsubmit = (e) => { e.preventDefault(); if (inp.value.trim()) ctx.act('daily', { guess: inp.value }).catch((err) => ctx.toast(err?.message || String(err))); }; box.append(f);
  }

  // ---------- the report, on the card at the end of a show (static/shell/over.js)
  function results(L, s) {
    const box = el('section', 'lk-summary'), R = L.report || {}, who = (id) => plain(s?.players?.find((p) => p.id === id)?.name ?? 'Guest'), col = (id) => s?.players?.find((p) => p.id === id)?.color || '#8f7bff', T = R.stats || {}, ids = (L.seats || []).filter((id) => T[id]);
    if (L.results?.length) {
      const finale = R.played?.find((p) => p.kind === 'grand' || p.kind === 'wager');
      box.append(el('small', '', finale?.kind === 'wager' ? 'FINAL WAGER' : 'GRAND FINALE'), el('strong', '', finale?.answer || L.board));
      for (const rank of L.standings || []) {
        const row = L.results.find((x) => x.id === rank.id); if (!row) continue;
        const correct = row.correct ?? finale?.by?.includes(row.id) ?? row.won > 0;
        const line = el('div', `lk-finish${correct ? ' ok' : ''}`), move = rank.was - rank.rank;
        line.append(el('b', '', plain(row.name)), el('span', '', correct ? '✓ Correct' : row.guess || 'No answer'), el('b', '', `${row.won ? (row.won > 0 ? '+' : '−') + num(Math.abs(row.won)) : '0'}${move ? ' ' + (move > 0 ? '▲' : '▼') + Math.abs(move) : ''}`)); box.append(line);
      }
    }
    const B = L.bonus, phrase = R.played?.find((p) => p.kind === 'bonus')?.answer || L.board; if (B?.won != null && B.p) box.append(el('small', '', 'BONUS ROUND'), el('p', 'lk-lead', B.won ? `${who(B.p)} won ${num(B.prize)} with “${phrase}”.` : `“${phrase}” got away from ${who(B.p)}, with ${num(B.prize)} on the line.`));
    if (B?.right?.length) box.append(el('p', 'lk-lead', `Solved from the sidelines · ${B.right.map(who).join(', ')}`));
    if (ids.length) {
      const t = el('table', 'lk-report'), head = el('tr'); for (const x of ['', 'Letters', 'Best call', 'Best puzzle', 'Solved', 'Bankrupts']) head.append(el('th', '', x)); t.append(head);
      for (const id of ids) { const x = T[id], tr = el('tr', id === s?.me?.id ? 'me' : ''), n = el('th', '', who(id)); n.style.setProperty('--pc', col(id)); tr.append(n); for (const v of [x.calls ? `${x.right || 0}/${x.calls}` : 0, num(x.best_call), num(x.best_round), x.solves || 0, x.busts || 0]) tr.append(el('td', v && v !== '0' ? '' : 'none', v && v !== '0' ? String(v) : '–')); t.append(tr); }
      box.append(el('small', '', 'THE SHOW IN NUMBERS'), t);
      // a word for everybody who earned one
      const top = (f, min) => { const l = ids.map((id) => [id, f(T[id])]).filter(([, v]) => v >= min).sort((a, b) => b[1] - a[1]); return l.length && (l.length < 2 || l[0][1] > l[1][1]) ? l[0] : null; }, notes = [];
      const say = (x, text) => { if (x) notes.push(`${text(x[1])}: ${who(x[0])}`); };
      if (R.back) notes.push(`From last place to first · ${(R.winners || [s?.winner]).map(who).join(' & ')}`);
      say(top((x) => (x.calls >= 4 ? x.right / x.calls : 0), 0.7), (v) => `Sharpest ear, ${Math.round(v * 100)}% right`); say(top((x) => x.toss || 0, 1), (v) => `Fastest on the buzzer, ${v}`); say(top((x) => x.minds || 0, 1), () => 'Mind reader'); say(top((x) => x.locks || 0, 1), (v) => `Had it locked in, ${v}`);
      say(top((x) => x.busts || 0, 2), (v) => `Unluckiest at the wheel, ${v} Bankrupts`);
      const H = L.highlights || {}, sum = (o) => Object.entries(o || {}).filter(([, v]) => v).sort((a, b) => b[1] - a[1])[0]; say(sum(H.picks), (v) => `Best predictions, +${num(v)}`); say(sum(H.hot), (v) => `Hottest hand, +${num(v)}`);
      if (notes.length) { const ul = el('ul', 'lk-notes'); for (const n of notes.slice(0, 5)) { const li = el('li'); li.append(A.icon('trophy'), el('span', '', n)); ul.append(li); } box.append(ul); }
    }
    if (R.played?.length) {
      const d = el('details', 'lk-played'), sm = el('summary', '', `Tonight's ${plural(R.played.length, 'puzzle')}`); d.append(sm);
      for (const p of R.played) { const row = el('div'); row.append(el('small', '', `${kind(p.kind)[0]} · ${p.category}`), el('b', '', p.answer), el('span', '', p.by?.length ? `${p.by.map(who).join(', ')} +${num(p.won)}` : 'Nobody')); d.append(row); }
      box.append(d);
    }
    const won = fresh.filter((f) => f[0] === 'look');
    if (won.length) {   // what this show opened: a row to try on
      const row = el('div', 'lk-newlooks');
      for (const [, kind, id] of won) { const b = btn('', 'lk-look', () => { const fold = $('overFold'); if (fold?.ariaExpanded === 'true') fold.click(); if (tab !== 'look' || sheet?.hidden) open('look'); }, `${nameOf(kind, id)} (${KIND[kind].replace('Your p', 'p').toLowerCase()}): try it on`); b.append(sample(kind, id), el('b', '', nameOf(kind, id))); row.append(b); }
      box.append(el('small', '', won.length > 1 ? 'NEW LOOKS FOR YOU' : 'A NEW LOOK FOR YOU'), row);
    }
    for (const [icon, text] of fresh.filter((f) => f[0] !== 'look')) { const n = el('p', 'lk-new'); n.append(A.icon(icon), el('span', '', text)); box.append(n); }
    return box;
  }

  return { wheel: () => A.WHEELS[look().wheel], stage: () => A.STAGES[look().stage], look, count, counts: () => data().counts, data, open, close, mount, unmount, render, results, ring: ringArt, kind, NEED, isOpen: () => !!sheet && !sheet.hidden };
})();
