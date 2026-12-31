// Core client: session, connection, lobby, game shell, log, chat, scoreboard, replays.
// Each game registers a UI module in window.UI (see static/games/*.js):
//   mount(main, side)   build the game's DOM once
//   render(S, ctx)      update it from the latest state
//   turnText?(S)        override the top-bar text (e.g. simultaneous games)
//   logButton?(entry)   optional button to attach to a log entry
//   unmount?()          stop loops / listeners when the game screen goes away
const $ = (s) => document.querySelector(s);
const REACTIONS = ['😂', '😱', '🤔', '😏', '🔥', '👀', '🙈', '🎉'];
const TAUNTS = ['Nice! 👏', 'Nooo! 💀', 'Rematch! ⚔️', 'Lucky! 🍀', 'GG! 🤝', 'Panic! 🚨'];
const QUICK_CHAT = ['gg', 'nice! 👏', 'hmm… 🤔', 'your turn 😴', 'rematch? 🔁', 'no way 😱'];
// the games and their groups come from the server's registry (games/__init__.py), by way of /games/list.js
const { games: CATALOG, categories: CATEGORIES } = window.GAME_CATALOG;
// games whose icon is drawn art (static/icons/<id>.svg, wired up in style.css) rather than only an emoji
const GAME_ART = new Set(['rubiks']);
const SOLO_GAMES = CATALOG.map((g) => [g.id, `${g.icon} ${g.name}`]);
const SOLO_BOTS = Object.fromEntries(CATALOG.map((g) => [g.id, g.soloBots]));
const MODE_DESC = {
  duel: 'Duel: each of you hides a face. Questions are answered automatically and truthfully. A wrong accusation loses.',
  manhunt: 'Manhunt: everyone hunts the same hidden culprit. Your question is public, but only you hear the answer. Guess wrong and you become a ghost 👻.',
};
const PREFS = [
  ['sound', '🔊 Sound effects', true],
  ['moves', '🎵 Move sounds (pieces, cards, dice)', true],
  ['vibrate', '📳 Vibrate (your turn, hits)', true],
  ['motion', '✨ Animations', true],
  ['bubbles', '💬 Chat pop-ups', true],
  ['tips', '💡 First-time tips for each game', true],
  ['askRestart', '🔁 Ask before restarting a game', true],
];

// Torchworn's id used to be 'shattered': carry over what this device kept under it
(() => {
  for (const k of ['gn.profile', 'favGames', 'recentGames', 'hiddenGames', 'feedbackGames', 'unmask.soloGame']) {
    try {
      const was = localStorage.getItem(k);
      if (was?.includes('"shattered')) localStorage.setItem(k, was.replaceAll('"shattered"', '"torchworn"').replaceAll('"shattered:', '"torchworn:'));
    } catch {}
  }
  for (const k of ['seen:', 'focus:']) {
    const was = load(k + 'shattered');
    if (was != null) { store(k + 'torchworn', was); store(k + 'shattered', null); }
  }
})();

let session = load('unmask.session');
let prefs = { ...Object.fromEntries(PREFS.map(([k, , d]) => [k, d])), ...(load('unmask.prefs') || {}) };
let S = null;               // latest server state
let stateAt = 0;            // when S arrived (for the countdown)
let es = null;
let mounted = null;          // game id whose UI is mounted
let overFoldedAt = -1;       // S.gameNo of the results the player folded
let mountedNo = null;       // which game of the room it was mounted for: a rematch gets a fresh UI (#53)
let lastTurn = null;
let lastLogId = 0;
let lastChatId = null;
let unread = 0;
const seenReactions = new Set();
let firstState = true;
let lastBeat = 0;           // last time the server said anything (state or heartbeat)
let retryDelay = 1000;      // reconnect backoff
let retryTimer = null;
const HEARTBEAT_TIMEOUT = 25000;
let replay = null;          // { frames, i, timer } while watching a replay

// ---------- utils
function load(k) { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } }
function store(k, v) { try { v == null ? localStorage.removeItem(k) : localStorage.setItem(k, JSON.stringify(v)); } catch {} }
// a short message; with an action ({ label, run }) it gets a button (e.g. "↶ Undo") and stays up longer
function toast(msg, action = null) {
  const t = $('#toast'); t.textContent = msg; t.hidden = false;
  if (action) {
    const b = el('button', 'toast-btn', action.label);
    b.onclick = () => { t.hidden = true; action.run(); };
    t.append(' ', b);
  }
  clearTimeout(toast.t); toast.t = setTimeout(() => (t.hidden = true), action ? 5000 : 2800);
}
function parseRetryAfter(header) {
  if (!header) return 0;
  const trimmed = header.trim();
  if (/^\d+$/.test(trimmed)) return Math.max(0, parseInt(trimmed, 10));
  const at = Date.parse(trimmed);
  return Number.isFinite(at) ? Math.max(0, Math.ceil((at - Date.now()) / 1000)) : 0;
}
async function api(path, body) {
  let r;
  try {
    r = await fetch(path, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
  } catch {
    throw Object.assign(new Error("Can't reach the server."), { network: true });
  }
  const j = await r.json().catch(() => ({ error: 'Bad response' }));
  // 5xx from a proxy or a restarting server is worth retrying; a bug in the game (j.bug) isn't
  if (!r.ok) {
    const retryAfter = r.status === 429 ? parseRetryAfter(r.headers.get('Retry-After')) : 0;
    throw Object.assign(new Error(j.error || 'Request failed'), {
      network: r.status >= 500 && !j.bug,
      status: r.status,
      retryAfter,
    });
  }
  return j;
}
const newId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 10);
const sleep = (ms) => new Promise((res) => setTimeout(res, ms));
// Every action carries an id; the server applies each id once, so network retries are safe.
// The button that was just pressed shows it's working (after a short delay, so fast replies don't flicker)
// and shakes if the server turns the move down.
let pressed = null, pressedAt = 0;
document.addEventListener('click', (e) => { pressed = e.target.closest?.('button'); pressedAt = performance.now(); }, true);
async function act(type, extra = {}) {
  const body = { ...session, type, ...extra, aid: newId() };
  const btn = performance.now() - pressedAt < 80 ? pressed : null;
  const busy = btn && setTimeout(() => btn.isConnected && btn.classList.add('busy'), 220);
  const settle = () => { clearTimeout(busy); btn?.classList.remove('busy'); };
  for (let attempt = 0; ; attempt++) {
    try { const r = await api('/api/action', body); settle(); return r; }
    catch (e) {
      if (e.network && attempt < 4) { await sleep(500 * 2 ** attempt); continue; }
      settle();
      if (btn?.isConnected && motionOK()) { btn.classList.remove('shake'); void btn.offsetWidth; btn.classList.add('shake'); }
      toast(e.message); throw e;
    }
  }
}
const quiet = (p) => p.catch(() => {});
// Real-time input: fire-and-forget, one request in flight. Positions (mallets) coalesce, so only the
// newest pending one is sent; inputs sent with keep = true (turns) are all delivered, in order. now = true
// doesn't wait its turn at all: for input that numbers itself, so a late or repeated arrival does no harm.
const input = (() => {
  let busy = false, queue = [];
  const post = (data) => fetch('/api/input', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ...session, ...data }) }).catch(() => {});
  const send = (data, keep = false, now = false) => {
    if (now) { post(data); return; }
    if (busy) { queue = keep ? [...queue, { data, keep }] : [...queue.filter((q) => q.keep), { data, keep }]; return; }
    busy = true;
    post(data).finally(() => { busy = false; const next = queue.shift(); if (next) send(next.data, next.keep); });
  };
  return send;
})();
// Phone Back button: while a dialog or the results banner is open, one extra history entry stands guard,
// so Back closes the newest overlay instead of leaving the app (#81).
const backNav = { stack: [], guard: 'off' };  // guard: off | on | leaving (a history.back() not yet popped)
function backOpen(close) {
  backNav.stack.push(close);
  if (backNav.guard === 'off') try { history.pushState({ gnOverlay: 1 }, ''); backNav.guard = 'on'; } catch {}
}
function backClosed(close) {
  const i = backNav.stack.lastIndexOf(close);
  if (i >= 0) backNav.stack.splice(i, 1);
  if (!backNav.stack.length && backNav.guard === 'on') { backNav.guard = 'leaving'; history.back(); }
}
addEventListener('popstate', () => {
  const was = backNav.guard;
  backNav.guard = 'off';
  if (was === 'on') backNav.stack.pop()?.();
  if (backNav.stack.length) try { history.pushState({ gnOverlay: 1 }, ''); backNav.guard = 'on'; } catch {}
});
// In-app dialog: resolves true (OK) or false (Cancel, ✕, Escape, Back, tap outside).
function ask(text, { ok = 'OK', cancel = 'Cancel', danger = false, title = '', body = null, focusCancel = false } = {}) {
  ask.close?.(false);  // a newer question replaces an unanswered one
  return new Promise((resolve) => {
    const m = $('#modal');
    $('#modalTitle').textContent = title; $('#modalTitle').hidden = !title;
    $('#modalText').textContent = text; $('#modalText').hidden = !text;
    $('#modalBody').innerHTML = ''; if (body) $('#modalBody').append(body);
    $('#modalOk').textContent = ok; $('#modalOk').className = danger ? 'danger' : 'primary'; $('#modalOk').disabled = false;
    $('#modalCancel').textContent = cancel || ''; $('#modalCancel').hidden = !cancel;
    const before = document.activeElement;
    const key = (e) => {
      if (e.key === 'Escape') return done(false);
      if (e.key !== 'Tab') return;  // Tab cycles inside the dialog
      const f = [...m.querySelectorAll('button, input, select, textarea, [tabindex]')].filter((x) => !x.disabled && x.offsetParent !== null);
      if (!f.length) return;
      const i = f.indexOf(document.activeElement);
      if (e.shiftKey && i <= 0) { e.preventDefault(); f.at(-1).focus(); } else if (!e.shiftKey && i === f.length - 1) { e.preventDefault(); f[0].focus(); }
    };
    const back = () => done(false);
    const done = (v) => {
      m.hidden = true; ask.close = null; backClosed(back);
      document.removeEventListener('keydown', key);
      if (before?.isConnected && document.contains(before)) try { before.focus({ preventScroll: true }); } catch {}
      resolve(v);
    };
    ask.close = done;
    document.addEventListener('keydown', key);
    $('#modalOk').onclick = () => done(true);
    $('#modalCancel').onclick = () => done(false);
    $('#modalX').onclick = () => done(false);
    m.onclick = (e) => { if (e.target === m) done(false); };
    m.hidden = false; backOpen(back);
    $('#modalBody').parentElement.scrollTop = 0;
    $(focusCancel && cancel ? '#modalCancel' : '#modalOk').focus();
  });
}
function showHelp(id = S?.gameId) {
  const g = gameInfo(id);
  const body = el('div', 'help-body'), extra = el('div', 'help-extra');   // (#338) a wide screen puts the extras beside the rules
  const ul = el('ul', 'rules help-rules');
  for (const line of g.howto || []) ul.append(el('li', '', line));
  const badges = Object.entries(g.badges || {});
  if (badges.length) {
    const mine = S?.players?.find((p) => p.id === S.me?.id)?.badges || {};
    const bl = el('ul', 'rules badge-list');
    for (const [k, [emo, name, how]] of badges) {
      const li = el('li', mine[`${g.id}:${k}`] ? 'got' : '', `${emo} ${name}: ${how}`);
      bl.append(li);
    }
    extra.append(el('h4', '', '🏅 Badges'), bl);
  }
  // (#478) reading the rules mid-game against bots pauses it (holdGame does nothing where pausing isn't allowed)
  const release = id === S?.gameId ? holdGame() : async () => {};
  let handedOff = false;
  const report = el('button', 'ghost-btn', `🐞 Something wrong with ${g.name}? Tell us`);
  report.onclick = () => { handedOff = true; reportDialog('bug').finally(release); };
  extra.append(report);
  body.append(ul, extra);
  // which variant this table is playing: the settings changed from the defaults, above the rules
  if (S?.settings && S.gameId === g.id) {
    const changed = (g.settings || []).filter((f) => !isDefault(f));
    const box = el('div', 'help-settings');
    box.append(el('h4', '', '⚙️ Settings in play'));
    if (!changed.length) box.append(el('p', 'hint left', 'Standard rules: every setting is at its default.'));
    else {
      const sl = el('ul', 'rules');
      for (const f of changed) sl.append(el('li', '', `${f.label}: ${f.options.find(([v]) => sameVal(v, S.settings[f.key]))?.[1] ?? S.settings[f.key]}`));
      box.append(sl);
    }
    body.prepend(box);
    if (S.phase === 'playing') seenTip(g.id);
  }
  ask(g.blurb, { title: `${g.icon} How to play ${g.name}`, body, ok: 'Got it', cancel: '' }).then(() => { if (!handedOff) release(); });
}

// ---------- bug reports & suggestions
const logHasEntries = () => $('#log').childElementCount > 0;
function show(id) {
  if (id === 'game' && document.body.dataset.screen !== 'game' && document.scrollingElement) document.scrollingElement.scrollTop = 0;  // the lobby may have scrolled (#72)
  for (const s of ['loading', 'home', 'lobby', 'game', 'bingoTools']) $('#' + s).hidden = s !== id;
  if (id !== 'bingoTools') closeUtils();
  if (id !== 'bingoTools' && $('#bingoTools').childElementCount) UI.bingotools?.close();
  guardLobbyBack(id === 'lobby');
  guardGameBack(id === 'game');
  if (id !== 'game') { document.body.classList.remove('focus', 'land', 'side-open', 'side-keep'); delete document.body.dataset.land; closeMenu(); closeSheets(); }
  document.body.dataset.screen = id;
  if (id === 'game') applyLand();
  if (id !== 'loading') clearTimeout(show.slow);
  $('#fabs').hidden = id === 'home' || id === 'bingoTools';
  if (id === 'home') { $('#chatPanel').hidden = true; document.title = 'Game Night'; if (typeof fillSoloGames === 'function') fillSoloGames(); }
}
// Back in the lobby goes home. Alone (or with bots) it leaves at once; with other people in the room it asks first.
let lobbyGuarded = false;
function guardLobbyBack(on) {
  if (on === lobbyGuarded) return;
  lobbyGuarded = on;
  if (on) backOpen(onLobbyBack); else backClosed(onLobbyBack);
}
function onLobbyBack() {
  setTimeout(async () => {  // after the popstate handler is done, so a dialog gets its own history entry
    if (!S?.players.some((p) => p.id !== S.me.id && !p.bot)) return act('leave').catch(() => {}).then(leaveLocal);
    if (await leave()) return;
    lobbyGuarded = false;  // stayed: guard the lobby again
    guardLobbyBack(!$('#lobby').hidden);
  });
}
// Back in a game (#28 #29): after a warning, the game ends for the lobby (the host) or you leave (anyone
// else). Behind the results the host goes straight to the lobby.
let gameGuarded = false;
function guardGameBack(on) {
  if (on === gameGuarded) return;
  gameGuarded = on;
  if (on) backOpen(onGameBack); else backClosed(onGameBack);
}
function onGameBack() {
  gameGuarded = false;  // the guard is used up; it goes back on if we stay in the game
  setTimeout(async () => {
    if (S?.phase === 'over' && S.host === S.me.id) await backFromResults();
    else await $('#quitBtn').onclick();
    if (!$('#game').hidden) guardGameBack(true);
  });
}
// the host's Back on the results is the 🏠 Lobby button; ending a playlist asks first
async function backFromResults() {
  if (S?.playlist && !await ask('Leave these results for the lobby? This ends the playlist.', { ok: '🏠 Lobby' })) return;
  $('#lobbyBtn').click();
}
function el(tag, cls, text) { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
const player = (id) => S.players.find((p) => p.id === id);
// every player colour has its own shape, so who's who never rests on colour alone
const SHAPES = { '#4dabf7': '●', '#ff922b': '▲', '#ff6b6b': '■', '#20c997': '◆', '#fcc419': '★', '#cc5de8': '✚', '#f06595': '⬟', '#51cf66': '⬢' };
// after a game draws, its player-coloured dots become that colour's shape too
function shapeDots(root) {
  for (const d of root.querySelectorAll('.dot:not(.shaped), .mini-disc:not(.shaped)')) {
    const m = /^rgb\((\d+), (\d+), (\d+)\)$/.exec(d.style.backgroundColor || '');
    const hex = m && '#' + m.slice(1).map((x) => (+x).toString(16).padStart(2, '0')).join('');
    if (!hex || !SHAPES[hex] || d.textContent) continue;
    d.classList.add('shaped'); d.textContent = SHAPES[hex]; d.style.color = hex;
  }
}
// a small face for each player (by name), cached since the SVG is the same every time
const avatarCache = new Map();
function avatar(p) {
  const a = el('span', 'avatar');
  if (p?.icon && !p.icon.startsWith('f:')) {   // #144 an emoji icon on a disc in the player's colour
    a.classList.add('avatar-emoji'); a.textContent = p.icon; a.style.setProperty('--ac', p.color || '#888');
  } else if (typeof faceSVG === 'function' && p?.name) {
    const key = p.icon || p.name.replace(/^🤖\s*/, '');
    if (!avatarCache.has(key)) avatarCache.set(key, faceSVG(avatarFace(key)));
    a.innerHTML = avatarCache.get(key);
  }
  a.setAttribute('aria-hidden', 'true');
  return a;
}
// ✨ the avatar with the player's level look: a frame ring (unlocked by level) and a small Lv pip
function lookAvatar(p) {
  const a = avatar(p), lk = p?.look;
  if (!lk || p.bot || (!lk.frame && !(lk.lvl > 1))) return a;
  const w = el('span', 'av-frame' + (lk.frame ? ' fr-' + lk.frame : ''));
  w.append(a);
  if (lk.lvl > 1) w.append(el('span', 'lv-pip', String(lk.lvl)));
  return w;
}
const lookTitle = (p) => (p?.look && !p.bot ? [p.look.lvl > 1 ? `Lv ${p.look.lvl}` : '', Profile.titleName(p.look.title)].filter(Boolean).join(' · ') : '');
function mark(p, online = true) {
  const m = el('span', 'pmark', SHAPES[p?.color] ?? '●');
  m.style.color = online ? p?.color ?? '#777' : '#555';
  m.setAttribute('aria-hidden', 'true');
  return m;
}
const gameInfo = (id = S.gameId) => S.games.find((g) => g.id === id);

// ---------- connection
let cachedGameInfo = null;
let gameInfoPromise = null;
function loadGameInfo() {
  if (cachedGameInfo) return Promise.resolve(cachedGameInfo);
  if (!gameInfoPromise) {
    // no-cache: ask whether it changed. A list kept from before an update can lack the very game this room plays
    gameInfoPromise = fetch('/api/games/info', { cache: 'no-cache' })
      .then((r) => { if (!r.ok) throw new Error(r.status); return r.json(); })
      .then((d) => (cachedGameInfo = d.games || []))
      .catch(() => { gameInfoPromise = null; return null; });
  }
  return gameInfoPromise;
}
function enter(res) { session = res; store('unmask.session', res); store('unmask.name', $('#name').value.trim()); loadGameInfo(); connect(); }
function connect() {
  if (es) es.close();
  clearTimeout(retryTimer);
  // a reconnect mounts the game afresh: unmount the old UI first, or its render loop keeps running
  // beside the new one (doubled frames, errors against a cleared #arena)
  if (!replay) unmountUI();
  loadGameInfo();
  firstState = true; lastLogId = 0; lastBeat = performance.now();
  if (!S) showLoading();
  const source = es = new EventSource('/api/events?' + new URLSearchParams(session));
  source.onopen = () => { retryDelay = 1000; };
  source.onmessage = (e) => {
    beat(); Probe.packet();
    try { onState(JSON.parse(e.data)); }
    catch (err) { noteError(err?.message || err, 'sse:state'); }
  };
  source.addEventListener('ping', beat);
  source.addEventListener('fast', (e) => {
    beat(); Probe.packet();
    if (!mounted || replay) return;
    try { UI[mounted]?.fast?.(JSON.parse(e.data)); }
    catch (err) { noteError(err?.message || err, 'sse:fast'); }
  });
  source.addEventListener('gone', () => {
    if (es !== source) return;
    source.close();
    leaveLocal();
    toast('This room has closed.');
  });
  source.onerror = () => {
    if (es !== source) return;
    if (!replay) UI[mounted]?.disconnect?.();
    setBanner(true);
    // CONNECTING = the browser is already retrying. CLOSED = it gave up (e.g. the server
    // answered with an error), so check whether our seat still exists before giving up too.
    if (source.readyState === EventSource.CLOSED && es === source) verifySeat();
  };
}
function showLoading() {
  show('loading');
  $('#loadingSlow').hidden = true;
  show.slow = setTimeout(() => { $('#loadingSlow').hidden = false; }, 8000);
}
$('#loadingRetry').onclick = () => { if (session) connect(); };
$('#loadingHome').onclick = () => leaveLocal();

function beat() { lastBeat = performance.now(); setBanner(false); }
function setBanner(down, message = '📡 Connection lost — reconnecting automatically…') {
  if (!down) { clearTimeout(setBanner.t); setBanner.t = null; $('#connBanner').hidden = true; return; }
  const banner = $('#connBanner');
  banner.textContent = message;
  if (!banner.hidden || setBanner.t) return;
  setBanner.t = setTimeout(() => { setBanner.t = null; banner.hidden = false; }, 1500);  // ignore blips
}
async function verifySeat() {
  const seat = session;
  if (!seat) return;
  try {
    await api('/api/status', seat);
    if (session === seat) reconnectSoon(); // seat is fine: the stream just broke
  } catch (e) {
    if (session !== seat) return;
    if (!seatGone(e)) return reconnectSoon(); // unreachable, busy (429) or a proxy page: keep trying
    leaveLocal(); toast(`${e.message} Your seat is gone.`);
  }
}
// Only the server's own answer ends a seat: a 429, a 5xx or a proxy's HTML page says nothing about it.
const SEAT_ERRORS = new Set(['Room not found.', 'Not in this room.']);
function seatGone(e) { return !e.network && e.status === 400 && SEAT_ERRORS.has(e.message); }
function reconnectSoon() {
  clearTimeout(retryTimer);
  const jittered = Math.round(retryDelay * (0.75 + Math.random() * 0.5));
  setBanner(true, `📡 Connection lost — retrying in about ${Math.max(1, Math.ceil(jittered / 1000))} seconds…`);
  retryTimer = setTimeout(() => session && connect(), jittered);
  retryDelay = Math.min(retryDelay * 2, 15000);
}
function checkLiveness() {
  if (session && es && performance.now() - lastBeat > HEARTBEAT_TIMEOUT) { setBanner(true); connect(); }
}
// Reconnect only when the stream is actually down: connect() remounts the game, so a healthy stream is left alone.
function streamHealthy() {
  return !!es && es.readyState === EventSource.OPEN && performance.now() - lastBeat <= HEARTBEAT_TIMEOUT;
}
function reconnectIfDown() { if (session && !streamHealthy()) connect(); }
setInterval(checkLiveness, 5000);
// Presence heartbeat: tells the server this page is alive (it can't see dead connections).
async function presence() {
  const seat = session;
  if (!seat || document.hidden) return;
  try { await api('/api/status', seat); }
  catch (e) { if (seatGone(e) && session === seat) { leaveLocal(); toast(`${e.message} Your seat is gone.`); } }
}
setInterval(presence, 10000);
// Phones freeze background tabs and change networks: re-check as soon as we're back.
// One page-lifecycle listener: each part of the shell registers onVisibility(fn), called with visible = true/false.
const visibilityHandlers = [];
function onVisibility(fn) { visibilityHandlers.push(fn); }
document.addEventListener('visibilitychange', () => {
  const visible = !document.hidden;
  for (const fn of visibilityHandlers) {
    try { fn(visible); } catch (err) { noteError(err?.message || err, 'visibility'); }
  }
});
onVisibility((visible) => { if (visible) { presence(); checkLiveness(); } });
// ⏸ the only human in a game against bots switched away: pause it for them after a few seconds (#119). (A phone
// may freeze the page first: the server pauses it too once it hears nothing for a while.)
let awayTimer = 0;
onVisibility((visible) => {
  clearTimeout(awayTimer);
  if (visible) return;
  awayTimer = setTimeout(() => {
    if (document.hidden && session && S?.phase === 'playing' && S.canPause && !S.paused) {
      fetch('/api/action', { method: 'POST', keepalive: true, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ...session, type: 'autopause' }) }).catch(() => {});
    }
  }, 4000);
});
addEventListener('online', reconnectIfDown);
addEventListener('beforeunload', (e) => {
  if (S?.phase === 'playing' && !S.me.spectator && !S.me.eliminated) { e.preventDefault(); e.returnValue = ''; }  // desktop: confirm leaving
});
// ---------- game screens load on demand: the page opens with the shell only, and each game's script arrives
// the first time that game is picked or shown (it used to be 50+ scripts, ~1 MB, before the first screen).
// the 40 games drawn by the shared card table (games/cardtable.js + .css), loaded before the game's own one-line script
const CARDTABLE_GAMES = 'whist piquet skat truc bridge bezique pinochle belote mao eleusis canasta fivehundred ecarte pitch sixtysix ninetynine war spite cassino oldmaid gofish bigtwo ranter blitz briscola nertz ratscrew palace fantan germanwhist gin scopa gops euchre ohhell spades kowhist spoons president cheat'.split(' ');
const UI_EXTRA = { pinball: ['pinballart'], ...Object.fromEntries(CARDTABLE_GAMES.map((g) => [g, ['cardtable']])), billiards: ['billiards3d'], midway: ['midwayball'], basketball: ['midwayball', 'midway'], chess: ['chess3d'], banner: ['banner3d', 'bannertrain'], switchyard: ['switchyard3d'], monopoly: ['monopoly3d'], backgammon: ['backgammon3d'], bingo: ['bingokit'], bingotools: ['bingokit'], snake: ['riders'], rubiks: ['rubiks-tutorial'], croquet: ['croquet3d'], lucky: ['luckyart', 'lucky3d', 'luckysound', 'luckyhost', 'luckymore'], regatta: ['oceankit'], seabattle: ['oceankit', 'seabattle3d'] };  // helpers a game's screen needs first
const UI_ESM = new Set(['torchworn']);  // games shipped as native ES modules with lazy chunks
const uiLoads = {};
// each game's own CSS (static/games/<file>.css, split out of style.css) arrives with its script. A missing file
// (a game with no rules of its own) or a slow one never holds the game up: the board just draws unstyled for a moment.
const GAME_CSS = new Set(window.GAME_CSS || []);
const cssLoads = {};
function needCSS(f) {
  if (!GAME_CSS.has(f)) return Promise.resolve();
  return (cssLoads[f] ??= new Promise((ok) => {
    const ln = document.createElement('link');
    ln.rel = 'stylesheet'; ln.href = `/games/${f}.css`;
    ln.onload = ok; ln.onerror = () => { ln.remove(); delete cssLoads[f]; ok(); };
    setTimeout(ok, 4000);
    document.head.append(ln);
  }));
}
function needUI(id) {
  if (!id) return Promise.resolve();
  const files = [...(UI_EXTRA[id] || []), id];
  const css = Promise.all(files.map(needCSS));
  if (UI[id]) return css;
  return (uiLoads[id] ??= Promise.all([css, ...files.map((f) => UI_ESM.has(f) ? import(`/games/${f}.js`) : new Promise((ok, fail) => {
    const sc = document.createElement('script');
    sc.src = `/games/${f}.js`;
    sc.async = false;  // run in order: a 3D helper before the game that uses it
    sc.onload = ok;
    sc.onerror = () => { sc.remove(); fail(new Error(f)); };
    document.head.append(sc);
  }))]).then(() => { if (!UI[id]) throw new Error(id); }).catch((e) => { delete uiLoads[id]; throw e; }));
}
// what the lobby is about to play: fetch it while people get ready, so Start is instant
const prefetchUI = (id) => setTimeout(() => needUI(id).catch(() => {}), 400);

let overDelayTimer = 0, overDelayKey = null, lastGamePhase = null;
function clearOverDelay() { clearTimeout(overDelayTimer); overDelayTimer = 0; }
function revealOverBanner() {
  clearOverDelay();
  if (!S || replay || S.phase !== 'over') return;
  const wasHidden = $('#overBanner').hidden;
  $('#overBanner').hidden = false;
  syncOverBack();
  renderOver();
  if (wasHidden) [$('#playNextBtn'), $('#rematchBtn'), $('#readyBtn'), $('#lobbyBtn')].find((b) => !b.hidden && !b.disabled)?.focus({ preventScroll: true });
}

function unmountUI() {
  clearOverDelay();
  overDelayKey = null;
  lastGamePhase = null;
  if (mounted) UI[mounted]?.unmount?.();
  if (mounted === "holdem") setSideOpen(false);
  mounted = null;
  clearHelpHint(); dropTip();
}
function leaveLocal() {
  clearTimeout(retryTimer); setBanner(false); stopReplay(false); unmountUI();
  if (es) es.close(); es = null; session = null; S = null; lastChatId = null; unread = 0; renderChat.key = null;
  syncWakeLock();
  $('#overBanner').hidden = true; syncOverBack();
  store('unmask.session', null); history.replaceState(null, '', '/'); show('home');
}

// #144 the icon picked on this device goes to every room you're in (and again whenever you change it)
let iconSentAt = 0;
function syncIcon(s) {
  const want = load('gn.icon') || null, mine = s.players?.find((p) => p.id === s.me?.id);
  if (!mine || (mine.icon || null) === want || Date.now() - iconSentAt < 5000) return;
  iconSentAt = Date.now();
  quiet(act('icon', { icon: want || '' }));
}
// ♟ and the chess rating, so a game between two people is rated against the right number (#25)
let eloSentAt = 0;
function syncElo(s) {
  const mine = s.players?.find((p) => p.id === s.me?.id), want = Profile.chessElo();
  if (!mine || s.gameId !== 'chess' || mine.elo === want || Date.now() - eloSentAt < 5000) return;
  eloSentAt = Date.now();
  quiet(act('elo', { elo: want }));
}
// ✨ and the level look (level, frame, title): on joining, on a level-up and whenever a new one is picked
let lookSentAt = 0;
function syncLook(s, force = false) {
  const mine = s?.players?.find((p) => p.id === s.me?.id);
  if (!mine) return;
  const want = Profile.look(), have = mine.look || {};
  if (have.lvl === want.lvl && (have.frame || null) === want.frame && (have.title || null) === want.title) return;
  if (!force && Date.now() - lookSentAt < 5000) return;
  lookSentAt = Date.now();
  quiet(act('look', want));
}
Profile.onLook = () => { if (S) syncLook(S, true); };
Profile.onSynced = () => { if (S) { syncLook(S, true); quiet(act('category_progress', { levels: Profile.categoryLevels(), unlockedGames: Profile.unlockedGames() })); } if (!$('#home').hidden) { Profile.homeLine($('#homeLevel')); paintHomeIcon(); } };
function onState(s) {
  const prev = S;
  if (!s.games?.length) {
    if (cachedGameInfo?.length) s.games = cachedGameInfo;
    else if (prev?.games?.length) s.games = prev.games;
    else {
      s.games = fallbackCatalog();
      loadGameInfo().then((games) => {
        if (games?.length && S && (!S.games?.length || S.games[0]?.howto === undefined)) {
          S.games = games;
          if (S.phase === 'lobby' && !$('#lobby').hidden) renderLobby();
        }
      });
    }
  }
  S = s; stateAt = performance.now();
  syncWakeLock();
  syncIcon(s); syncLook(s); syncElo(s);
  const currentParams = new URLSearchParams(location.search);
  const roomParams = new URLSearchParams({ room: s.code });
  for (const flag of ['axeDebug', 'snakeProfile']) {
    if (currentParams.get(flag) === '1') roomParams.set(flag, '1');
  }
  if (currentParams.has('probe')) roomParams.set('probe', currentParams.get('probe') || '1');  // 🔬 the probe (shell/probe.js)
  history.replaceState(null, '', '?' + roomParams);
  if (s.phase === 'playing' && prev?.phase !== 'playing' && s.gameId) {  // "Played lately" in the lobby (#67), this device only
    store('recentGames', [s.gameId, ...(load('recentGames') || []).filter((g) => g !== s.gameId)].slice(0, 6));
  }
  const news = Profile.onState(s);  // 🏆 lifetime record on this device: a new ★, personal best or milestone
  const mineLevels = s.players.find((p) => p.id === s.me.id)?.categoryLevels || {};
  const levels = Profile.categoryLevels();
  const unlockedGames = Profile.unlockedGames();
  if (Object.entries(levels).some(([cat, lvl]) => (mineLevels[cat] || 1) !== lvl)) quiet(act('category_progress', { levels, unlockedGames }));
  if (news.length) setTimeout(() => toast(news.join(' · ')), 1500);
  if (news.some((n) => n.startsWith('🆙'))) syncLook(s, true);  // a level-up shows at the table straight away
  if (prev && prev.phase === 'playing' && s.phase === 'over' && !firstState) {
    const last = s.history.at(-1);
    const won = s.winner === s.me.id || last?.teamWinnerIds?.includes(s.me.id);
    blip(isDraw(last) ? 'draw' : won ? 'win' : 'lose');
    if (won) {
      confetti();
      const meP = player(s.me.id);
      if (meP?.streak >= 2) {
        showStreakBanner(meP.streak);
        shakeScreen('soft');
      }
    }
  }
  if (!replay) {
    if (s.phase === 'lobby') { if (prev?.phase !== 'lobby') pickerFolded = false; show('lobby'); renderLobby(); unmountUI(); prefetchUI(s.gameId); }
    else { show('game'); renderGame(); }
  }
  renderReactions();
  renderChat();
  firstState = false;
}

// ---------- lobby
// Each category gets as few rows as fit, then the columns that fill those rows most evenly
// (8 games on a 4-wide screen: 4 + 4; 6 games: 3 + 3, never 4 + 2).
function fitPicker(pick = $('#gamePicker')) {
  const width = pick.clientWidth;
  const tile = window.matchMedia?.('(max-width: 600px)').matches ? 78 : 104;  // phones get compact tiles (style.css)
  const most = width ? Math.max(2, Math.floor((width + 8) / tile)) : 4;
  // every group gets the same columns, so every tile in the picker is the same size (#191)
  const columns = pick.classList.contains('as-list') ? Math.max(1, Math.floor(width / 260)) : most;
  for (const g of pick.querySelectorAll('.picker-group')) g.style.gridTemplateColumns = `repeat(${columns}, minmax(0, 1fr))`;
}

// the picker's wiring; its code is in shell/lobby.js
const lobbyHeader = $('#lobby .room-header');
if (window.ResizeObserver) new ResizeObserver(() => {
  $('#lobby').style.setProperty('--lobby-header-h', `${lobbyHeader.offsetHeight}px`);
}).observe(lobbyHeader);
// the pinned game bar fades the text scrolling under it, and on a phone both bars slim down, but only while it is
// pinned. Judged from a marker where the bar would sit unpinned: the slimmer header moves the bar itself, and judging
// by the bar would flip it back and forth.
const chosenSticky = $('#lobby .chosen-sticky'), chosenMark = $('#lobby .chosen-mark');
let stuckFrame = 0;
const markStuck = () => { stuckFrame = 0;
  if ($('#lobby').hidden) return;
  const scroller = chosenSticky.closest('.lobby-side');
  const own = scroller && getComputedStyle(scroller).overflowY === 'auto';
  const line = own ? scroller.getBoundingClientRect().top - 1 : 40;
  chosenSticky.classList.toggle('stuck', chosenSticky.offsetHeight > 0 && chosenMark.getBoundingClientRect().top < line);
};
document.addEventListener('scroll', () => { stuckFrame ||= requestAnimationFrame(markStuck); }, { capture: true, passive: true });
loadCatalog().then(() => { if (S?.phase === 'lobby' && !$('#lobby').hidden) renderLobby(); }).catch(() => {});
window.addEventListener('resize', () => { if (!$('#lobby').hidden) fitPicker(); for (const p of document.querySelectorAll('.picker-sheet .picker')) fitPicker(p); });
$('#pickerFind').oninput = () => S && renderLobby();
// the ideas are announced only when the player changes these (not every time someone joins and the lobby redraws)
for (const id of ['recommendTime', 'recommendStyle']) $(`#${id}`).onchange = () => {
  if (!S) return;
  renderLobby();
  const n = $('#recommendGames').querySelectorAll('.recommend-game').length;
  $('#recommendStatus').textContent = n ? `${n} idea${n === 1 ? '' : 's'} for your group.` : 'No ideas match these choices.';
};
$('#pickerFits').onclick = () => { store('pickerFits', !load('pickerFits') || null); renderLobby(); };
$('#pickerSurprise').onclick = () => S && surpriseLobbyGame();
// A local deck gives the table something to talk about while everyone joins.
const icebreakerQuestions = [
  'What game would you be ridiculously good at in a movie montage?',
  'What is your most questionable game-night snack?',
  'If your game-night strategy had a dramatic name, what would it be?',
  'Which fictional character would you want on your team?',
  'What tiny, useless superpower would you choose?',
  'What is the funniest house rule you could add to a game?',
  'If you had a victory dance, what would it look like?',
  'Which animal would be the most chaotic board game opponent?',
  'What song should play when you make a spectacular comeback?',
  'Would you rather win by a mile or by one glorious point?',
  'What everyday task deserves its own championship?',
  'What would your wrestler entrance name be?',
];
let icebreakerDeck = [], lastIcebreaker = -1;
$('#icebreakerBtn').onclick = () => {
  if (!icebreakerDeck.length) {
    icebreakerDeck = icebreakerQuestions.map((_, i) => i);
    for (let i = icebreakerDeck.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [icebreakerDeck[i], icebreakerDeck[j]] = [icebreakerDeck[j], icebreakerDeck[i]];
    }
    if (icebreakerDeck.at(-1) === lastIcebreaker) [icebreakerDeck[0], icebreakerDeck[icebreakerDeck.length - 1]] = [icebreakerDeck[icebreakerDeck.length - 1], icebreakerDeck[0]];
  }
  lastIcebreaker = icebreakerDeck.pop();
  $('#icebreakerPrompt').textContent = icebreakerQuestions[lastIcebreaker];
  $('#icebreakerBtn').textContent = '🎲 Another question';
};
const pickerCards = $('#pickerCards');
const pickerFeedback = $('#pickerFeedback');
if (pickerFeedback) pickerFeedback.onclick = () => { toggleFeedback(); renderLobby(); };
if (pickerCards) pickerCards.onclick = () => { store('pickerKind', load('pickerKind') === 'cards' ? null : 'cards'); renderLobby(); };
$('#gamePicker').addEventListener('keydown', (e) => {
  const dir = ARROWS[e.key], cur = document.activeElement;
  if (!dir || !cur?.classList.contains('game-tile')) return;
  e.preventDefault();
  stepPicker(cur, dir);
});
// ...and anywhere in the lobby, so arrows work straight away after a game (#55): they start from the
// chosen game. Not while typing, or with chat, settings, the menu or a dialog open; never in a game view.
document.addEventListener('keydown', (e) => {
  const dir = ARROWS[e.key];
  if (!dir || e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
  if (!S || S.phase !== 'lobby' || replay || $('#lobby').hidden) return;
  if (!$('#modal').hidden || !$('#chatPanel').hidden || !$('#prefsPanel').hidden || !$('#gameMenu').hidden) return;
  const a = document.activeElement;
  if (a?.closest?.('#gamePicker:not(.folded)') || a?.matches?.('input, textarea, select, [contenteditable]:not([contenteditable="false"])')) return;
  e.preventDefault();
  unfoldPicker();
  const cur = $('#gamePicker .game-tile.on') || $('#gamePicker .game-tile');
  if (!cur) return;
  if (!stepPicker(cur, dir)) { cur.focus(); cur.scrollIntoView?.({ block: 'nearest' }); }
});

// ---------- game shell
// Updates that only carry chat, reactions or the clock don't redraw the game: rebuilding buttons between a
// phone's touch and its click loses the tap (bots chat a lot). `force` (ctx.rerender) always redraws.
let renderedKey = null;
const renderKey = (view, readOnly) => JSON.stringify(view, (k, v) => (k === 'chat' || k === 'reactions' || k === 'timeLeft' || k === 'cueAge' ? undefined : v)) + readOnly;
// ---------- first-time help: a tip card the first time a game opens on this device, and a nudge
// towards ❓ when a turn sits idle. Neither blocks the board, so they suit real-time games too.
const helpHint = { timer: null, on: false, used: false };
function showTip(view) {
  $('#tipCard')?.remove();
  const g = gameInfo(view.gameId);
  if (!g || !prefs.tips || load('seen:' + g.id) || view.me.spectator || view.phase !== 'playing') return;
  const compact = g.category === 'action';  // real-time: one short card so the arena stays big
  const card = el('div', 'tip-card' + (compact ? ' compact' : ''));
  card.id = 'tipCard'; card.dataset.game = g.id; card.setAttribute('role', 'note');
  const head = el('div', 'tip-head');
  card.append(el('span', 'tip-icon', g.icon));
  head.append(el('b', '', `New to ${g.name}?`), el('p', '', g.blurb));
  // (an action game can still ask for a line or two of how-to: tip_lines on the server, #150)
  const lines = g.tipLines ?? (compact ? 0 : 2);
  if (lines && g.howto?.length) {
    const ul = el('ul');
    for (const line of g.howto.slice(0, lines)) ul.append(el('li', '', line));
    head.append(ul);
  }
  const btns = el('div', 'tip-btns');
  const rules = el('button', '', '❓ All rules');
  rules.onclick = () => showHelp(g.id);
  const ok = el('button', 'primary', 'Got it');
  ok.onclick = () => seenTip(g.id);
  btns.append(rules, ok); card.append(head, btns);
  $('#game .layout > main').prepend(card);
  $('#helpBtn').classList.add('nudge');
  restage();
}
function seenTip(id) {
  if (id && $('#tipCard')?.dataset.game === id) store('seen:' + id, 1);
  dropTip();
}
function dropTip() {
  $('#helpBtn').classList.remove('nudge');
  if (!$('#tipCard')) return;
  $('#tipCard').remove();
  restage();
}
// the arena moved: games that size themselves to the screen measure again
const restage = () => { measureStage(); requestAnimationFrame(() => dispatchEvent(new Event('resize'))); };
function clearHelpHint() { clearTimeout(helpHint.timer); helpHint.timer = null; helpHint.on = false; }

function showRenderFallback(arena, err) {
  noteError(err?.message || err, `ui:${S?.gameId || 'unknown'}`);
  unmountUI();
  arena.innerHTML = ''; $('#sideGame').innerHTML = '';
  const box = el('div', 'ui-loading', 'This screen hit a snag. ');
  const retry = el('button', 'ghost-btn', '↻ Retry');
  retry.onclick = () => { box.remove(); if (S) renderGame(S, false, true); };
  const bug = el('button', 'ghost-btn', '🐛 Report bug');
  bug.onclick = () => reportDialog('bug');
  box.append(retry, ' ', bug);
  arena.append(box);
}
function renderGame(view = S, readOnly = false, force = false) {
  const ui = UI[view.gameId];
  if (!ui) {  // its script is still on the way: a placeholder now, the real screen as soon as it lands
    if (mounted) unmountUI();
    const arena = $('#arena');
    if (!arena.querySelector('.ui-loading')) {
      arena.innerHTML = ''; $('#sideGame').innerHTML = '';
      arena.append(el('div', 'ui-loading', `${gameInfo(view.gameId)?.icon ?? '🎲'} Loading…`));
    }
    needUI(view.gameId).then(() => {
      if (replay) showFrame();
      else if (S && S.phase !== 'lobby' && S.gameId === view.gameId) renderGame(S, false, true);
    }, () => {
      const box = arena.querySelector('.ui-loading');
      if (!box) return;
      box.textContent = "Couldn't load this game. ";
      const again = el('button', 'ghost-btn', 'Try again');
      again.onclick = () => { box.remove(); renderGame(S, false, true); };
      box.append(again);
    });
    return;
  }
  const ending = view.host === view.me.id && view.phase === 'playing';
  $('#quitLabel').textContent = ending ? 'End game' : 'Leave game';
  $('#quitBtn').firstChild.textContent = ending ? '🏠' : '🚪';
  if (mounted !== view.gameId || (!readOnly && mountedNo !== view.gameNo)) {
    unmountUI();
    $('#arena').innerHTML = ''; $('#sideGame').innerHTML = '';
    try { ui.mount($('#arena'), $('#sideGame')); }
    catch (err) { showRenderFallback($('#arena'), err); return; }
    mounted = view.gameId; mountedNo = view.gameNo;
    renderedKey = null;  // a fresh mount always draws
    clearHelpHint(); helpHint.used = false;
    if (readOnly || ui.compactLog) dropTip(); else showTip(view);
  }
  if (!readOnly && view.phase !== 'playing' && $('#tipCard')) seenTip(view.gameId);
  const me = view.me, playing = view.phase === 'playing', myTurn = !readOnly && playing && view.turn === me.id;
  applyFocus(view);
  // spectators can sit in mid-game where the game allows it (Hold'em next hand, party games right away)
  const info = gameInfo(view.gameId), seatedNow = view.players.filter((p) => !p.spectator).length;
  const canJoin = !readOnly && playing && me.spectator && info?.lateJoin && seatedNow < Math.min(6, info.max);
  $('#joinInBtn').hidden = !canJoin;
  if (canJoin) $('#joinInBtn').textContent = `🙋 Join in${view.gameId === 'holdem' ? ' from the next hand' : ''}`;
  const gc = $('#gameCode'), gcKey = `${view.gameId} ${S.code}`;
  if (gc.dataset.key !== gcKey) {   // icon + room code, with the game's name under it (#92)
    gc.dataset.key = gcKey;
    gc.innerHTML = '<span class="gc-top"><span class="gc-icon"></span> <span class="gc-code"></span></span><small class="gc-name"></small>';
    gc.querySelector('.gc-icon').textContent = info.icon;
    if (GAME_ART.has(view.gameId)) gc.querySelector('.gc-icon').dataset.art = view.gameId;
    gc.querySelector('.gc-code').textContent = S.code;
    gc.querySelector('.gc-name').textContent = info.name;
    gc.title = `${info.name} · room ${S.code}`;
  }

  const tt = $('#turnText');
  const custom = readOnly ? null : ui.turnText?.(view);
  const turnName = view.players.find((p) => p.id === view.turn)?.name ?? '…';
  tt.textContent = readOnly ? `▶ Replay — ${playing ? `${turnName}'s turn` : 'final position'}`
    : custom ?? (!playing ? 'Game over' : myTurn ? '✨ Your turn!' : `${turnName}'s turn`);
  tt.classList.toggle('mine', myTurn || (!readOnly && !!ui.myMove?.(view)));
  if (!myTurn) clearHelpHint();
  if (helpHint.on) tt.append(el('span', 'help-hint', ' · tap ❓ for help'));
  if (!readOnly) {
    // a turn that sits idle for a while: once a game, point at ❓ (turn-based games only)
    if (myTurn && lastTurn !== me.id && !helpHint.used && prefs.tips && info?.category !== 'action') {
      clearTimeout(helpHint.timer);
      helpHint.timer = setTimeout(() => {
        if (!S || S.phase !== 'playing' || S.turn !== S.me.id || replay || mounted !== S.gameId) return;
        helpHint.on = helpHint.used = true;
        $('#turnText').append(el('span', 'help-hint', ' · tap ❓ for help'));
      }, 25000);
    }
    if (myTurn && lastTurn !== me.id && !firstState) {
      blip('turn');
      flashTurn();
      if (prefs.vibrate) navigator.vibrate?.(120);
    }
    const gname = gameInfo(view.gameId ?? S.gameId)?.name;
    document.title = (myTurn ? '🔔 Your turn — ' : '') + (gname ? gname + ' — ' : '') + 'Game Night';
    lastTurn = view.turn;
  }

  // the chips only change when something they show does (not on every chat line or clock tick)
  const chips = $('#players');
  const chipKey = JSON.stringify([view.turn, me.id, view.players.map((p) => [p.id, p.name, p.color, p.online, p.meta, p.points, p.played, p.streak, p.spectator, p.eliminated, p.standin, p.away, p.look])]);
  if (chipKey !== chips.dataset.key) {
    chips.dataset.key = chipKey; chips.innerHTML = '';
    for (const p of view.players) {
      const c = el('div', 'chip' + (p.id === view.turn ? ' turn-now' : '') + (p.eliminated ? ' out' : '') + (p.id === me.id ? ' me' : ''));
      const lt = lookTitle(p);
      c.title = p.name + (lt ? ` · ${lt}` : ''); c.style.setProperty('--pc', p.color || '#888');
      c.append(lookAvatar(p), mark(p, p.online), el('b', '', p.name));
      const bits = [p.spectator ? '👁 watching' : p.meta, p.played || p.points ? '⭐' + p.points : '', p.streak > 1 ? '🔥' + p.streak : '', p.eliminated ? '👻' : '',
        p.standin ? '🤖 autopilot' : p.away ? '📡 away' : ''].filter(Boolean);
      if (bits.length) c.append(el('span', 'meta', bits.join(' · ')));
      chips.append(c);
    }
  }

  measureStage();
  const key = renderKey(view, readOnly);
  if (!force && key === renderedKey && mounted === view.gameId) return;
  renderedKey = key;
  const lookup = (id) => view.players.find((p) => p.id === id);
  const readOnlyAct = () => { toast('This is a replay.'); return Promise.reject(new Error('replay')); };
  kitMuted = readOnly;
  // the player's first move (or real-time input) means they've got going: the tip card goes
  // (a drag-on-the-board game sets keepTip: removing the card moves and resizes the board, here in mid-move, #327)
  const moved = () => { if (!$('#tipCard')) return; if (ui.keepTip) store('seen:' + view.gameId, 1); else seenTip(view.gameId); };
  const actTip = (...a) => act(...a).then((r) => { moved(); return r; });
  const inputTip = (...a) => { moved(); return input(...a); };
  try {
    ui.render(view, { readOnly, act: readOnly ? readOnlyAct : actTip, input: readOnly ? () => {} : inputTip, quiet, toast, el, ask, player: lookup, mark: (id) => mark(lookup(id)), myTurn,
      peek: readOnly ? null : (extra) => api('/api/peek', { ...session, ...extra }),
      logAxeDebug: readOnly ? null : (extra) => api('/api/axe-debug', { ...session, ...extra }),
      confetti: readOnly ? () => {} : confetti, sfx: readOnly ? () => {} : sfx, buzz: readOnly ? () => {} : buzz, shake: readOnly ? () => {} : shakeScreen, showOver: revealOverBanner, rerender: () => (replay ? showFrame() : renderGame(S, false, true)) });
  } catch (err) { showRenderFallback($('#arena'), err); return; }
  if (view.phase !== 'playing') notifySwUpdate();
  shapeDots($('#arena')); shapeDots($('#sideGame'));
  renderLog(ui, view);

  // ⏸ pause (#119): only offered to the one human in a game against bots
  renderRestart(view, readOnly);
  $('#pauseBtn').hidden = readOnly || !view.canPause || view.paused;
  $('#pauseBtn').title = view.paused ? 'Resume game' : 'Pause game';
  $('#pauseBtn').ariaLabel = view.paused ? 'Resume game' : 'Pause game';
  const cover = $('#pausedCover'), paused = !readOnly && view.phase === 'playing' && !!view.paused;
  if (cover.hidden === paused) { cover.hidden = !paused; if (paused) $('#resumeBtn').hidden = !view.canPause; }
  const prevPhase = lastGamePhase;
  lastGamePhase = view.phase;
  if (readOnly || view.phase !== 'over') {
    clearOverDelay();
    overDelayKey = null;
    $('#overBanner').hidden = true;
    syncOverBack();
  } else {
    const keyOver = `${view.gameId}:${view.history?.length ?? 0}:${view.winner ?? ''}`;
    // deferOver: game presents its own end-game modal first and calls ctx.showOver() when ready
    if (ui.deferOver) {
      if (overDelayKey !== keyOver) {
        overDelayKey = keyOver;
        clearOverDelay();
        $('#overBanner').hidden = true;
        syncOverBack();
      } else if (!$('#overBanner').hidden) {
        renderOver();
      }
    } else {
      // overDelay: ms to hold the card back, or a function the game answers from its own animation (billiards #46)
      const wantDelay = typeof ui.overDelay === 'function' ? ui.overDelay(view) : ui.overDelay;
      const delayMs = wantDelay && prevPhase === 'playing' && !window.matchMedia?.('(prefers-reduced-motion: reduce)').matches && !document.body.classList.contains('calm') ? wantDelay : 0;
      if (delayMs > 0 && overDelayKey !== keyOver) {
        overDelayKey = keyOver;
        $('#overBanner').hidden = true;
        syncOverBack();
        clearOverDelay();
        overDelayTimer = setTimeout(revealOverBanner, delayMs);
      } else if (!overDelayTimer) {
        overDelayKey = keyOver;
        revealOverBanner();
      }
    }
  }
}

// "📈 Room record": the winner's score is the best this game has seen in the room tonight (higher is
// better for games that report scores; a first game of its kind isn't a record)
function renderLog(ui, view) {
  const newestId = view.log.at(-1)?.id ?? 0;
  // Fast games push many updates; only rebuild when the log (or a log button) can have changed.
  if (newestId === lastLogId && !ui.logButton && logHasEntries()) return;
  const box = $('#log'); box.innerHTML = '';
  const pauseNote = (e) => /^(?:⏸ |▶ .* resumed\.$)/.test(e.text);
  const latestPause = ui.compactLog ? view.log.filter(pauseNote).at(-1) : null;
  for (const e of view.log) {
    if (latestPause && e !== latestPause && pauseNote(e)) continue;
    const row = el('div', 'entry ' + e.kind, e.text);
    const b = replay ? null : ui.logButton?.(e);
    if (b) row.append(b);
    box.append(row);
  }
  $('#logLast').textContent = $('#dockLast').textContent = view.log.at(-1)?.text ?? '';
  if (newestId !== lastLogId) {
    box.scrollTop = box.scrollHeight;
    // a sound for the new move, unless the game plays its own or it's the first state / a replay
    const fresh = lastLogId && !replay && !firstState ? view.log.filter((e) => e.id > lastLogId) : [];
    const mine = fresh.find((e) => e.kind === 'badge' && e.text.startsWith(`🏅 ${S.me.name} earned`));
    if (mine) { sfx('fanfare'); toast(mine.text.replace(`${S.me.name} earned`, 'You earned')); }
    // ✨ moments (room.moment on the server): a callout across the screen, the newest one if several landed at once
    const moment = fresh.filter((e) => e.kind === 'moment').at(-1);
    if (moment && !ui.compactLog && typeof Kit !== 'undefined') Kit.callout(moment.text, moment.tone || 'gold', {
      ms: 1700,
      sound: moment.sound || null,
      placement: ui.calloutPlacement?.(view) || ((view.gameId === 'midway' && view.midway?.kind === 'hoops') || view.gameId === 'basketball' ? 'edge' : ''),
    });
    const e = view.log.at(-1);
    if (e && lastLogId && !replay && !firstState && view.phase === 'playing' && !ui.ownSounds) {
      const cat = gameInfo(view.gameId)?.category;
      const sad = /nobody|never|bust|💀|timed? out|ran out|gave up|forfeit/i.test(e.text);
      if (cat !== 'action' && e.kind !== 'moment') sfx(e.kind === 'big' ? (sad ? 'bad' : 'good') : /captur|takes|jump|hit|sunk|bust|farkle/i.test(e.text) && cat !== 'words' ? 'capture' : CATEGORY_SFX[cat]);
    }
    lastLogId = newestId;
  }
}

// ---------- replays
async function startReplay() {
  try {
    const { frames, dropped = 0 } = await api('/api/replay', session);
    if (frames.length < 2) return toast('No replay for that game.');
    replay = { frames, dropped, i: 0, timer: null };
    $('#rpSlider').max = frames.length - 1;
    $('#replayBar').hidden = false;
    document.body.classList.add('replaying');
    show('game');
    unmountUI();
    showFrame();
    $('#rpPlay').click();  // it plays straight away; ⏸ or the slider stops it
  } catch (e) { toast(e.message); }
}
function showFrame(seek = false) {
  const f = replay.frames[replay.i];
  const prev = replay.frames[replay.i - 1];
  $('#rpSlider').value = replay.i;
  // Some games don't log every move: then say whose turn it is rather than repeating an old line.
  const fresh = !prev || f.log.at(-1)?.id !== prev.log.at(-1)?.id;
  const turnName = f.players.find((p) => p.id === f.turn)?.name;
  const caption = fresh || !turnName ? f.log.at(-1)?.text ?? '' : `${turnName} to move`;
  const off = replay.dropped || 0;
  const tag = off ? ` (latest ${replay.frames.length}, ${off} earlier trimmed)` : '';
  $('#replayCaption').textContent = `Move ${replay.i + off} / ${replay.frames.length - 1 + off}${tag} — ${caption}`;
  const reset = seek && mounted === f.gameId && UI[f.gameId]?.resetReplay;
  if (reset) reset();
  renderGame(f, true, Boolean(reset));
}
function stepReplay(to, seek = false) {
  if (!replay) return;
  replay.i = Math.max(0, Math.min(replay.frames.length - 1, to));
  showFrame(seek);
  if (replay.i === replay.frames.length - 1) pauseReplay();
}
function pauseReplay() { if (replay) { clearInterval(replay.timer); replay.timer = null; $('#rpPlay').textContent = '▶'; $('#rpPlay').ariaLabel = 'Play'; } }
function stopReplay(rerender = true) {
  if (!replay) return;
  pauseReplay(); replay = null; unmountUI();
  $('#replayBar').hidden = true;
  document.body.classList.remove('replaying');
  if (rerender && S) onState(S);
}

// ---------- chat
function renderChat() {
  const chatKey = `${S.chat.length}:${S.chat.at(-1)?.id}:${S.phase}`;
  if (chatKey === renderChat.key) return;
  renderChat.key = chatKey;
  const list = $('#chatList');
  const fresh = S.chat.filter((m) => lastChatId == null || m.id > lastChatId);
  const atBottom = list.scrollHeight - list.scrollTop - list.clientHeight < 40;
  list.innerHTML = '';
  for (const m of S.chat) {
    const row = el('div', 'msg' + (m.pid === S.me.id ? ' mine' : '') + (m.ghost ? ' ghost' : ''));
    const who = el('b'); who.style.color = m.color;
    const sender = player(m.pid);
    if (sender) who.append(avatar(sender));   // #195 the sender's icon beside the name
    who.append((m.ghost ? '👻 ' : '') + m.name);
    row.append(who, el('span', '', m.text));
    list.append(row);
  }
  if (atBottom || fresh.some((m) => m.pid === S.me.id)) list.scrollTop = list.scrollHeight;
  const inbound = fresh.filter((m) => m.pid !== S.me.id);
  if (lastChatId != null && inbound.length) {
    if ($('#chatPanel').hidden) {
      unread += inbound.length;
      const m = inbound.at(-1);
      if (prefs.bubbles) {
        const b = $('#chatBubble'); b.textContent = `${m.name}: ${m.text}`; b.hidden = false;
        clearTimeout(renderChat.t); renderChat.t = setTimeout(() => (b.hidden = true), 3500);
      }
    }
    blip('chat');
  }
  lastChatId = S.chat.at(-1)?.id ?? lastChatId ?? 0;
  setBadge();
  const ghostOnly = S.phase === 'playing' && S.me.ghost && S.settings.ghost_chat === 'private';
  $('#chatNote').textContent = ghostOnly ? '👻 only ghosts & spectators see your messages' : '';
}
function sendChat(text) {
  if (!text.trim()) return;
  quiet(act('chat', { text }));
}

// ---------- reactions
let hypeTimes = [], lastHypeAt = 0;
function renderReactions() {
  for (const r of S.reactions) {
    if (seenReactions.has(r.id)) continue;
    seenReactions.add(r.id);
    if (firstState) continue;
    if (r.pid === S.me?.id) {
      const questNews = Profile.onReaction?.();
      if (questNews?.length) setTimeout(() => toast(questNews.join(' · ')), 350);
    }
    sfx('react', r.emoji);
    if (!prefs.motion) continue;
    const isTaunt = r.taunt || TAUNTS.includes(r.emoji);
    const who = player(r.pid);
    const f = el('div', 'floater' + (isTaunt ? ' floater-taunt' : ''), r.emoji);
    f.style.left = (isTaunt ? 12 + Math.random() * 58 : 10 + Math.random() * 80) + '%';
    if (isTaunt && who?.color) f.style.setProperty('--pcol', who.color);
    f.append(el('small', '', who?.name ?? ''));
    $('#floaters').append(f);
    setTimeout(() => f.remove(), 2700);
    // Hype meter: 3+ reactions within 4s builds a combo; x5 pops confetti!
    const now = Date.now();
    hypeTimes = hypeTimes.filter((t) => now - t < 4000);
    hypeTimes.push(now);
    if (hypeTimes.length >= 3 && now - lastHypeAt > 1200) {
      lastHypeAt = now;
      const n = hypeTimes.length;
      const h = el('div', 'hype-pop', n >= 5 ? `🎉 PARTY HYPE x${n}!` : `🔥 HYPE x${n}!`);
      $('#floaters').append(h);
      setTimeout(() => h.remove(), 1700);
      if (n >= 5) {
        confetti(32);
        sfx('fanfare');
        shakeScreen('soft');
        hypeTimes = [];
      }
    }
  }
}

// ---------- board helpers for game modules
/** Animate a freshly rendered piece sliding in from dr/dc squares away (board may be shown flipped). */
function slideFrom(piece, dr, dc, flipped) {
  const s = flipped ? -1 : 1;
  piece.style.setProperty('--dx', dc * s);
  piece.style.setProperty('--dy', dr * s);
  piece.classList.add('slide');
}

// ---------- celebrations (skipped when animations are off)
const motionOK = () => prefs.motion && !window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
function flashTurn() {
  if (!motionOK()) return;
  let g = $('#turnGlow');
  if (!g) { g = el('div', 'turn-glow'); g.id = 'turnGlow'; document.body.append(g); }
  g.classList.remove('on'); void g.offsetWidth; g.classList.add('on');  // restart the animation
}
// The shared results card between rounds: everyone's gain this round, running total and rank, with
// ▲/▼ for places moved. `rows` come from Game.standings() on the server. Fills `box` (emptied first).
// `lower`: fewer points is better (Shut the Box), so gains aren't coloured as good news.
function standingsCard(box, rows, { title = '', note = '', unit = '', fmt = (v) => v.toLocaleString(), lower = false } = {}) {
  box.innerHTML = '';
  box.hidden = !rows?.length;
  if (!rows?.length) return;
  box.classList.add('st-card');
  if (title) box.append(el('h4', 'st-title', title));
  const medal = ['🥇', '🥈', '🥉'];
  for (const r of rows) {
    const p = S.players.find((x) => x.id === r.id);
    const row = el('div', 'st-row' + (r.id === S.me.id ? ' me' : ''));
    const name = el('span', 'st-name', p?.name ?? 'left');
    name.prepend(mark(p));
    const moved = r.was - r.rank;  // positive: climbed
    row.append(el('span', 'st-rank', medal[r.rank - 1] ?? `${r.rank}.`), name,
      el('span', 'st-gain' + (lower ? '' : r.gain > 0 ? ' up' : r.gain < 0 ? ' down' : ''), r.gain ? `${r.gain > 0 ? '+' : '−'}${fmt(Math.abs(r.gain))}` : '·'),
      el('b', 'st-total', `${fmt(r.total)}${unit}`),
      el('span', 'st-move' + (moved > 0 ? ' up' : moved < 0 ? ' down' : ''), moved > 0 ? `▲${moved}` : moved < 0 ? `▼${-moved}` : ''));
    box.append(row);
  }
  if (note) box.append(el('p', 'hint st-note', note));
}

// A device-local top-5 table for solo play. `box` holds an <ol>; `id` names this game (recorded once, when
// `over`), `lower` means fewer is better (Shut the Box), `fmt` turns a score into text.
function soloBest(box, key, id, score, over, { lower = false, fmt = String } = {}) {
  let best = [];
  try { best = JSON.parse(localStorage.getItem(key)) || []; } catch {}
  let fresh = null;
  if (over && !best.some((b) => b.id === id)) {
    fresh = { id, score, date: new Date().toLocaleDateString('en-CA') };
    best = [...best, fresh].sort((a, b) => (lower ? a.score - b.score : b.score - a.score)).slice(0, 5);
    try { localStorage.setItem(key, JSON.stringify(best)); } catch {}
  }
  const list = box.querySelector('ol');
  box.hidden = !best.length;
  list.innerHTML = '';
  for (const b of best) {
    const li = el('li', b === fresh || (over && b.id === id) ? 'now' : '', `${fmt(b.score)} `);
    li.append(el('small', '', b.date));
    list.append(li);
  }
}

// Take-back buttons for a game's `undo` view ({asker, can}, from games/undo.py): "↶ Undo my move", or
// Allow / Refuse when the rival asked. Fills `box` (emptied first); nothing for spectators or after the game.
function undoRow(box, undo, S, ctx, playing) {
  box.innerHTML = '';
  if (!undo || S.phase !== 'playing' || !playing) return;
  if (undo.asker && undo.asker !== S.me.id) {
    const yes = el('button', 'primary', '↶ Allow undo'); yes.onclick = () => quiet(ctx.act('undo_yes'));
    const no = el('button', '', 'Refuse'); no.onclick = () => quiet(ctx.act('undo_no'));
    box.append(yes, no);
  } else {
    const b = el('button', '', undo.asker ? 'Undo asked…' : '↶ Undo my move');
    b.disabled = !!undo.asker || !undo.can; b.onclick = () => quiet(ctx.act('undo_ask'));
    box.append(b);
  }
}
// arrow keys move focus around a board of buttons laid out `cols` wide (Enter/Space then press the
// focused square); squares that can't be pressed right now are skipped over
function gridKeys(box, cols) {
  box.dataset.cols = cols;
  if (box.dataset.keys) return;
  box.dataset.keys = '1';
  box.addEventListener('keydown', (e) => {
    const n = +box.dataset.cols;
    const step = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -n, ArrowDown: n }[e.key];
    if (!step) return;
    const kids = [...box.children], i = kids.indexOf(document.activeElement);
    if (i < 0) return;
    e.preventDefault();
    for (let j = i + step; j >= 0 && j < kids.length; j += step) {
      if (Math.abs(step) === 1 && Math.floor(j / n) !== Math.floor(i / n)) break;  // stay on the row
      if (!kids[j].disabled) return kids[j].focus();
    }
  });
}
// a short vibration for game events (hits, crashes), if the player allows it; games call it directly
function buzz(pattern) { if (prefs.vibrate) try { navigator.vibrate?.(pattern); } catch {} }
const fmtNum = (n) => (typeof n === 'number' ? n.toLocaleString() : n);
function shakeScreen(level = 'soft') {
  if (!motionOK()) return;
  const cls = level === 'hard' ? 'screen-shake-hard' : 'screen-shake';
  document.body.classList.remove('screen-shake', 'screen-shake-hard');
  void document.body.offsetWidth;
  document.body.classList.add(cls);
  setTimeout(() => document.body.classList.remove(cls), 420);
}
function showStreakBanner(n) {
  if (!motionOK()) return;
  const b = el('div', 'streak-banner', `🔥 ${n} WIN STREAK!`);
  $('#floaters').append(b);
  setTimeout(() => b.remove(), 2400);
}
function confetti(count) {
  if (!motionOK()) return;
  const colors = ['#ffb703', '#ef476f', '#06d6a0', '#8ecae6', '#cc5de8', '#fff'];
  const total = count ?? (gfxLevel() === 'low' ? 28 : 76);
  for (let i = 0; i < total; i++) {
    const c = el('div', 'confetti' + (i % 3 === 0 ? ' round' : ''));
    const cannon = i < total * 0.35;
    if (cannon) {
      const leftSide = i % 2 === 0;
      c.style.left = (leftSide ? 4 + Math.random() * 8 : 88 + Math.random() * 8) + '%';
      c.style.top = (55 + Math.random() * 20) + '%';
      c.style.setProperty('--x', (leftSide ? 1 : -1) * (12 + Math.random() * 28) + 'vw');
    } else {
      c.style.left = Math.random() * 100 + '%';
      c.style.setProperty('--x', (Math.random() - 0.5) * 30 + 'vw');
    }
    c.style.background = colors[i % colors.length];
    c.style.setProperty('--r', (Math.random() - 0.5) * 1440 + 'deg');
    c.style.setProperty('--t', 1.8 + Math.random() * 1.6 + 's');
    c.style.animationDelay = Math.random() * 0.35 + 's';
    $('#floaters').append(c);
    setTimeout(() => c.remove(), 4000);
  }
}

// ---------- wiring
// nobody has to think of a name first (#316): a new device gets Player1234, kept until the player changes it.
// Their record is filed under the device, not the name, so renaming loses nothing.
function ensureName() {
  if ($('#name').value.trim()) return;
  const name = load('unmask.name') || 'Player' + (1000 + Math.floor(Math.random() * 9000));
  $('#name').value = name; store('unmask.name', name);
}
// #326 your icon beside your name; tapping it picks another (the same picker as in My record)
function paintHomeIcon() {
  $('#homeIcon').replaceChildren(avatar({ name: $('#name').value.trim() || 'Player', icon: load('gn.icon') || '', color: '#5a6b80' }));
}
$('#homeIcon').onclick = () => {
  const box = Profile.iconPicker();
  box.addEventListener('click', paintHomeIcon);
  ask('', { body: box, ok: 'Done', cancel: '' }).then(paintHomeIcon);
};
$('#name').addEventListener('input', paintHomeIcon);
$('#name').value = '';
ensureName();
paintHomeIcon();
$('#name').addEventListener('change', () => { ensureName(); paintHomeIcon(); });  // a cleared box gets the saved name back
$('#name').onfocus = () => /^Player\d{4}$/.test($('#name').value) && $('#name').select();  // typing replaces a made-up name
// solo choices carry this device's ★ bot-ladder stars, and "new" for games never finished here
function fillSoloGames() {
  const sel = $('#soloGame'), was = sel.value, newTags = Profile.showNew();
  sel.innerHTML = '';
  for (const [id, label] of SOLO_GAMES) {
    const st = Profile.stars(id);
    const o = el('option', '', label + (st ? '  ' + Profile.starText(st) : newTags && !Profile.tried(id) ? '  · new' : ''));
    o.value = id; sel.append(o);
  }
  const wanted = was || load('unmask.soloGame') || 'unmask';
  const choice = CATALOG.find((g) => g.id === wanted);
  sel.value = choice && gameAvailable(choice) ? wanted : (CATALOG.find((g) => gameAvailable(g))?.id || 'unmask');
  showSoloPick();
  $('#gameCount').textContent = SOLO_GAMES.length;
  Profile.homeLine($('#homeLevel'));
  renderDailyThree();
  renderHomeShelf();
}
// (#344) a wide screen has room for a shelf of games under the home cards: your favourites and the ones you played lately,
// then a different handful of the rest each day. Tapping one chooses it for solo play.
const wideHome = window.matchMedia?.('(min-width: 1000px)');
async function renderHomeShelf() {
  if (!wideHome?.matches) return;
  let games;
  try { games = await loadCatalog(); } catch { return; }  // the cards still work without it
  if ($('#home').hidden) return;  // columns can't be counted while hidden; coming home draws it again
  const day = Math.floor(Date.now() / 864e5);
  const mix = (id) => [...id].reduce((h, c) => (h * 31 + c.charCodeAt(0)) % 100003, day);
  const mine = [...(load('favGames') || []), ...(load('recentGames') || [])];
  const ids = [...new Set([...mine, ...games.map((g) => g.id).sort((a, b) => mix(a) - mix(b))])].filter((id) => !isHidden(id));
  const list = ids.map((id) => games.find((g) => g.id === id)).filter((g) => g && gameAvailable(g) && SOLO_GAMES.some(([s]) => s === g.id));
  const grid = $('#homeTiles'), current = $('#soloGame').value;
  const tile = (g) => {
    const b = gameTile(g, 0, current);
    b.onclick = () => { pickSolo(g.id); for (const t of grid.children) { const on = t === b; t.classList.toggle('on', on); t.setAttribute('aria-pressed', on); } };
    return b;
  };
  grid.replaceChildren(...list.slice(0, 40).map(tile));
  // keep to whole rows: two on a tall window, one otherwise
  const columns = getComputedStyle(grid).gridTemplateColumns.split(' ').length;
  for (const extra of [...grid.children].slice(columns * (window.innerHeight >= 880 ? 2 : 1))) extra.remove();
}
let shelfTimer = 0;
window.addEventListener('resize', () => { clearTimeout(shelfTimer); shelfTimer = setTimeout(() => { if (!$('#home').hidden) renderHomeShelf(); }, 200); });
$('#homeAllBtn').onclick = async () => { const id = await pickGameSheet({ current: $('#soloGame').value }); if (id) pickSolo(id); };
// the home screen's game button opens the full picker (#98); the hidden select keeps the value
function showSoloPick() {
  const o = $('#soloGame').selectedOptions[0], b = $('#soloPick');
  if (!o || !b) return;
  $('#soloLevel').hidden = SOLO_BOTS[o.value] === 0;
  b.innerHTML = '';
  const [icon, ...name] = o.textContent.split(' ');
  b.append(el('span', 'gicon', icon), el('b', '', name.join(' ').replace(/ {2}.*/, '').trim()), el('small', '', '▾ Choose'));
}
fillSoloGames();
const pickSolo = (id) => { $('#soloGame').value = id; store('unmask.soloGame', id); showSoloPick(); renderHomeShelf(); $('#soloPick').focus(); };
$('#soloPick').onclick = async () => { const id = await pickGameSheet({ current: $('#soloGame').value }); if (id) pickSolo(id); };
$('#newGameBtn').onclick = () => { const id = Profile.suggest(); pickSolo(id); toast(`How about ${$('#soloGame').selectedOptions[0].textContent.replace(/ {2}.*/, '')}?`); };
$('#recordBtn').onclick = () => Profile.show(pickSolo).then(() => { Profile.homeLine($('#homeLevel')); paintHomeIcon(); });
$('#homeLevel').onclick = () => $('#recordBtn').click();
Profile.sync(300);  // ✨ back up (and on a cleared browser, bring back) the lifetime record
// 🧰 Utilities: the tools that are not games, in a box over the home screen. ✕, Escape, a tap outside or Back closes it.
let utilsBefore = null;
function utilsFocusables() {
  return [...$('#utils').querySelectorAll('button, a[href], input, select, textarea, [tabindex]:not([tabindex="-1"])')]
    .filter((x) => !x.disabled && x.offsetParent !== null);
}
function onUtilsKey(e) {
  if ($('#utils').hidden || !$('#modal').hidden) return;
  if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); closeUtils(); return; }
  if (e.key !== 'Tab') return;
  const f = utilsFocusables();
  if (!f.length) return;
  const i = f.indexOf(document.activeElement);
  if (i < 0) { e.preventDefault(); (e.shiftKey ? f.at(-1) : f[0]).focus(); }
  else if (e.shiftKey && i === 0) { e.preventDefault(); f.at(-1).focus(); }
  else if (!e.shiftKey && i === f.length - 1) { e.preventDefault(); f[0].focus(); }
}
function onUtilsBack() {
  $('#utils').hidden = true;
  document.removeEventListener('keydown', onUtilsKey);
  const target = utilsBefore?.isConnected && document.contains(utilsBefore) ? utilsBefore : $('#utilsBtn');
  utilsBefore = null;
  if (target && target.offsetParent !== null) try { target.focus({ preventScroll: true }); } catch {}
}
function closeUtils() { if (!$('#utils').hidden) { onUtilsBack(); backClosed(onUtilsBack); } }
function openUtils() {
  utilsBefore = document.activeElement;
  $('#utils').hidden = false;
  document.addEventListener('keydown', onUtilsKey);
  backOpen(onUtilsBack);
  $('#bingoToolsBtn').focus();
}
// Close the box, then load the page. Closing steps back over the box's history entry, so wait for that to land first:
// a page load started before it would be cancelled.
function leaveUtils(url) {
  closeUtils();
  if (backNav.guard === 'leaving') addEventListener('popstate', () => { location.href = url; }, { once: true });
  else location.href = url;
}
$('#utilsBtn').onclick = openUtils;
$('#utilsX').onclick = closeUtils;
$('#utils').onclick = (e) => { if (e.target === e.currentTarget) closeUtils(); };
// the feedback inbox only opens on the device running the server, so only that device gets the link
const isLocalhost = () => ['localhost', '127.0.0.1', '[::1]'].includes(location.hostname);
$('#feedbackInboxLink').addEventListener('click', (e) => {
  const url = e.currentTarget.getAttribute('href');
  if (!url || e.ctrlKey || e.metaKey || e.shiftKey) return;  // locked (it only says why), or opened in another tab
  e.preventDefault();
  leaveUtils(url);
});
$('#feedbackInboxLink').hidden = !isLocalhost();
// 🔵 Bingo tools: a local-only screen (no room); Back returns to Utilities
$('#bingoToolsBtn').onclick = () => needUI('bingotools').then(() => {
  let open = true;
  const toUtils = () => { show('home'); $('#utils').hidden = false; document.addEventListener('keydown', onUtilsKey); $('#bingoToolsBtn').focus(); };  // its Back entry is still on the stack
  const onBack = () => { if (!open) return; open = false; toUtils(); };
  show('bingoTools');
  document.removeEventListener('keydown', onUtilsKey);
  $('#utils').hidden = true;
  backOpen(onBack);
  UI.bingotools.open($('#bingoTools'), { toast, sfx, confetti, ask, back: () => { if (!open) return; open = false; backClosed(onBack); toUtils(); } });
}).catch(() => toast('The Bingo tools did not load: check the connection.'));
$('#lobbyRecordBtn').onclick = () => Profile.show();
async function withBusy(btn, fn) {
  if (btn?.disabled) return;
  if (btn) btn.disabled = true;
  try { return await fn(); } finally { if (btn) btn.disabled = false; }
}
$('#createBtn').onclick = () => withBusy($('#createBtn'), () => api('/api/create', { name: $('#name').value, categoryLevels: Profile.categoryLevels(), unlockedGames: Profile.unlockedGames() }).then(enter).catch((e) => toast(e.message)));
let publicRoomData = [];
let publicRoomTimer = null, publicRoomRequest = 0, publicRoomPendingRender = false;
function renderPublicRooms() {
  const list = $('#publicRoomList');
  // Keep a focused Join/Watch button in place until the player leaves the list.
  if (list.contains(document.activeElement)) { publicRoomPendingRender = true; return; }
  publicRoomPendingRender = false;
  const query = $('#publicRoomSearch').value.trim().toLowerCase();
  const rooms = publicRoomData.filter((room) => `${room.game} ${room.host}`.toLowerCase().includes(query));
  list.replaceChildren();
  const count = $('#publicRoomCount');
  if (count) count.textContent = publicRoomData.length ? `(${publicRoomData.length} open)` : '';
  if (!rooms.length) { list.append(el('p', 'hint', query ? 'No rooms match your search.' : 'No public rooms are available right now.')); return; }
  for (const room of rooms) {
    const row = el('div', 'public-room-row');
    const info = el('div');
    const phase = room.phase === 'playing' ? 'Playing now' : room.phase === 'over' ? 'Game over' : 'In the lobby';
    const cap = room.max ? `/${room.max}` : '';
    info.append(el('b', '', `${room.icon} ${room.game}`), el('div', 'hint', `Hosted by ${room.host} · ${room.players}${cap} at the table · ${phase}`));
    const join = el('button', '', room.spectator ? 'Watch' : 'Join'); join.type = 'button';
    if (room.spectator) join.title = 'Join as a spectator';
    join.onclick = async () => {
      join.disabled = true;
      try { enter(await api('/api/join-public', { name: $('#name').value, code: room.code })); }
      catch (error) { toast(error.message); join.disabled = false; }
    };
    row.append(info, join); list.append(row);
  }
}
async function refreshPublicRooms({ quiet = false } = {}) {
  const request = ++publicRoomRequest;
  if (!quiet && !$('#publicRoomList').contains(document.activeElement)) $('#publicRoomList').replaceChildren(el('p', 'hint', 'Looking for rooms…'));
  try {
    const response = await fetch('/api/public-rooms', { cache: 'no-store' });
    if (!response.ok) throw new Error();
    const rooms = (await response.json()).rooms;
    if (request !== publicRoomRequest) return;
    if (quiet && JSON.stringify(rooms) === JSON.stringify(publicRoomData)) return;
    publicRoomData = rooms;
    renderPublicRooms();
  } catch {
    if (!quiet && request === publicRoomRequest && !$('#publicRoomList').contains(document.activeElement)) $('#publicRoomList').replaceChildren(el('p', 'hint', 'Could not load rooms. Try refreshing.'));
  }
}
function schedulePublicRooms() {
  clearTimeout(publicRoomTimer);
  publicRoomTimer = null;
  if (!$('#publicRooms').open || document.hidden) return;
  publicRoomTimer = setTimeout(() => {
    if (!$('#home').hidden) refreshPublicRooms({ quiet: true });
    schedulePublicRooms();
  }, 15000);
}
$('#publicRooms').ontoggle = () => {
  if ($('#publicRooms').open && !document.hidden) refreshPublicRooms();
  else publicRoomRequest++;
  schedulePublicRooms();
};
onVisibility(() => {
  if (document.hidden) publicRoomRequest++;
  else if ($('#publicRooms').open && !$('#home').hidden) refreshPublicRooms({ quiet: true });
  schedulePublicRooms();
});
$('#publicRoomList').addEventListener('focusout', () => {
  setTimeout(() => { if (publicRoomPendingRender) renderPublicRooms(); }, 0);
});
$('#publicRoomRefresh').onclick = () => refreshPublicRooms();
$('#publicRoomSearch').oninput = renderPublicRooms;
// Play solo starts at once; Options first stops in the lobby (bots seated) to change settings before Start.
function solo(startNow) {
  const game = $('#soloGame').value;
  store('unmask.soloGame', game);
  return startSolo(game, { startNow });
}
// a room of your own with the game's usual bots; `settings` (📅 a daily seed) go in before the bots sit down
async function startSolo(game, { startNow = true, settings = null, bots = SOLO_BOTS[game] ?? 1 } = {}) {
  const btns = [$('#soloBtn'), $('#soloSetupBtn'), ...document.querySelectorAll('#dailyThree button')];
  if (btns.some((b) => b?.disabled)) return;
  btns.forEach((b) => { if (b) b.disabled = true; });
  try {
    enter(await api('/api/create', { name: $('#name').value, game, categoryLevels: Profile.categoryLevels(), unlockedGames: Profile.unlockedGames() }));
    if (settings) await act('settings', { settings });
    for (let i = 0; i < bots; i++) await act('add_bot', { level: $('#soloLevel').value });
    if (startNow) await act('start');
    else scrollToSettings(bots);
  } catch (e) { toast(e.message); }
  finally { btns.forEach((b) => { if (b) b.disabled = false; }); }
}
// 📅 Daily three (Profile.daily): today's three games on their daily seed, with the day streak
function playDaily(id) {
  const g = CATALOG.find((x) => x.id === id);
  if (!g?.daily) return;
  return startSolo(id, { settings: g.daily, bots: g.dailyBots ?? SOLO_BOTS[id] ?? 1 });
}
function renderDailyThree() {
  const box = $('#dailyThree');
  if (!box) return;
  const d = Profile.daily(), games = d.games.map((id) => CATALOG.find((g) => g.id === id)).filter(Boolean);
  box.hidden = !games.length;
  if (!games.length) return;
  const all = d.done.length >= games.length;
  $('#dailyStreak').textContent = d.streak ? `🔥 ${d.streak} day${d.streak > 1 ? 's' : ''}` : `${d.done.length}/${games.length}`;
  $('#dailyStreak').className = 'dq-pill' + (all ? ' all' : '');
  $('#dailyNote').textContent = all ? 'All three done: new games tomorrow (UTC).' : d.streak ? 'Finish all three to keep the streak.' : 'Three games on today\'s seed: finish all three to start a streak.';
  $('#dailyTiles').replaceChildren(...games.map((g) => {
    const done = d.done.includes(g.id);
    const b = el('button', 'daily-tile' + (done ? ' done' : '') + (g.id === d.next ? ' next' : ''));
    b.type = 'button';
    b.append(el('span', 'gicon', g.icon), el('b', '', g.name), el('small', '', done ? '✓ Done' : g.id === d.next ? '▶ Play' : 'Play'));
    b.setAttribute('aria-label', `${g.name}, today's daily${done ? ', done: play again' : ''}`);
    b.onclick = () => playDaily(g.id);
    return b;
  }));
}
// the lobby arrives over the event stream: wait until it shows every bot (the player list sits above the settings)
function scrollToSettings(bots, tries = 40) {
  if (S?.phase === 'lobby' && !$('#lobby').hidden && S.players.length > bots) {
    requestAnimationFrame(() => $('.settings-head').scrollIntoView?.({ behavior: 'smooth', block: 'start' }));
  } else if (tries) setTimeout(() => scrollToSettings(bots, tries - 1), 100);
}
$('#pinballEditorBtn').onclick = () => leaveUtils('/pinball-editor.html');
$('#lobbyEditorBtn').onclick = () => { location.href = '/pinball-editor.html'; };
// the button shows unless the server has the table editor switched off (GAME_NIGHT_EDITOR=0)
fetch('/api/dev').then((r) => r.json()).then((d) => { window.gnEditor = !!d.editor; window.gnAdmin = !!d.admin; if (d.admin && typeof renderHomeShelf === 'function') renderHomeShelf(); $('#pinballEditorBtn').hidden = !d.editor; inboxLink(d.inbox); }).catch(() => {});
// on another device the server says whether this one may have the feedback admin (a development server, never production)
function inboxLink(state) {
  const a = $('#feedbackInboxLink');
  if (isLocalhost() || !state) return;
  a.hidden = false;
  if (state === 'open') { a.href = '/admin.html'; a.title = 'Bug reports and ideas from players (asks for the admin password)'; return; }
  a.removeAttribute('href');
  a.setAttribute('role', 'button');
  a.tabIndex = 0;
  a.textContent = '🔒 Feedback inbox: set an admin password first';
  a.onclick = () => toast('On the server, run: python3 -m games.admin_auth');
  a.onkeydown = (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); a.click(); } };
}
$('#soloBtn').onclick = () => solo(true);
$('#soloSetupBtn').onclick = () => solo(false);
$('#addBotBtn').onclick = () => quiet(act('add_bot', { level: $('#botLevel').value }));
$('#fillBtn').onclick = async () => {
  const need = recSeats(gameInfo()) - S.players.filter((p) => !p.spectator).length;
  try { for (let i = 0; i < need; i++) await act('add_bot', { level: $('#botLevel').value }); } catch {}
};
$('#defaultsBtn').onclick = () => quiet((async () => {
  if ((S.gameId === 'klondike' || S.gameId === 'freecell') && S.settings.deal_code) await act('settings', { settings: { deal_code: '' } });
  await act('settings', { settings: Object.fromEntries(gameInfo().settings.map((f) => [f.key, f.default])) });
})());
$('#botLevel').onchange = () => S && renderLobby();
$('#joinBtn').onclick = () => withBusy($('#joinBtn'), () => api('/api/join', { name: $('#name').value, code: $('#code').value.trim() }).then(enter).catch((e) => toast(e.message)));
$('#code').addEventListener('keydown', (e) => e.key === 'Enter' && $('#joinBtn').click());
// rename yourself or pick a colour (between games); colours other players have are greyed out
async function editProfile() {
  const me = S.players.find((p) => p.id === S.me.id);
  const body = el('div', 'profile');
  const input = el('input'); input.value = me.name; input.maxLength = 16; input.autocomplete = 'nickname';
  const swatches = el('div', 'swatches');
  let color = me.color;
  for (const c of S.palette || []) {
    const taken = S.players.some((p) => p.id !== me.id && p.color === c);
    const b = el('button', 'swatch' + (c === color ? ' on' : ''));
    b.style.background = c; b.disabled = taken;
    b.setAttribute('aria-label', taken ? 'colour taken' : 'pick this colour');
    b.onclick = () => { color = c; for (const x of swatches.children) x.classList.toggle('on', x === b); };
    swatches.append(b);
  }
  body.append(input, swatches);
  if (!(await ask('', { title: '✏️ You', body, ok: 'Save' }))) return;
  if (input.value.trim() === me.name && color === me.color) return;
  quiet(act('profile', { name: input.value, color }).then(() => { store('unmask.name', input.value.trim()); $('#name').value = input.value.trim(); }));
}

// the invite: a QR code to scan across the table, plus the link to copy or share. A host on the server's
// own device (localhost) gets the Wi-Fi address instead, since "localhost" means nothing on a friend's phone.
$('#shareBtn').onclick = () => {
  const local = isLocalhost();
  const url = `${local && S.lan ? S.lan : location.origin}/?room=${S.code}`;
  const body = el('div', 'invite');
  const qr = QR.qrSvg(url);
  if (qr) { qr.classList.add('invite-qr'); qr.setAttribute('role', 'img'); qr.setAttribute('aria-label', 'QR code for the invite link'); body.append(qr); }
  const input = el('input'); input.value = url; input.readOnly = true;
  input.onfocus = () => input.select();
  const row = el('div', 'row');
  const copy = el('button', '', '📋 Copy link');
  copy.onclick = async () => {
    try { await navigator.clipboard.writeText(url); toast('Invite link copied!'); } catch { input.focus(); input.select(); toast('Select the link and copy it.'); }
  };
  row.append(copy);
  if (navigator.share) {
    const share = el('button', '', '📤 Share…');
    share.onclick = () => navigator.share({ title: 'Join my Game Night room', url }).catch(() => {});
    row.append(share);
  }
  body.append(input, row);
  ask('Friends on the same Wi-Fi can scan this or open the link.', { title: `Room ${S.code}`, body, ok: 'Done', cancel: '' });
};
$('#startBtn').onclick = () => quiet(act('start'));
$('#rematchBtn').onclick = () => quiet(act('rematch'));
$('#playPickBtn').onclick = () => { if (overPick) quiet(act('next_vote', { game: overPick.game })); };
$('#playVoteBtn').onclick = () => quiet(act('play_vote'));
$('#readyBtn').onclick = () => quiet(act('ready'));
$('#replayBtn').onclick = startReplay;
$('#lobbyReplayBtn').onclick = startReplay;
$('#resetScoresBtn').onclick = async () =>
  (await ask('Reset the scoreboard and match history for everyone?', { ok: 'Reset', danger: true })) && quiet(act('reset_scores'));
const leave = async () => {
  const playing = S?.phase === 'playing' && !S.me.spectator && !S.me.eliminated;
  const ok = await ask(playing ? 'Leave this room? You will forfeit the current game and lose 2 ⭐ for walking out.' : 'Leave this room?', { ok: 'Leave', danger: playing });
  if (ok) act('leave').catch(() => {}).then(leaveLocal);
  return ok;
};
$('#helpBtn').onclick = () => showHelp();
$('#joinInBtn').onclick = () => quiet(act('join_game'));
// The game-over banner folds to one line so the final board stays in view (remembered on this device).
// Enter/Space on a results button belongs to that button, not to a game's own key handler (Light Riders boosts on Enter)
addEventListener('keydown', (e) => {
  if ((e.key === 'Enter' || e.key === ' ') && e.target?.closest?.('#overBanner')) e.stopPropagation();
}, true);
const setOverFold = (on) => { overFoldedAt = on ? S.gameNo : -1; renderOver(); };
$('#overFold').onclick = (e) => { e.stopPropagation(); setOverFold(overFoldedAt !== S.gameNo); };
// folded, the whole result line is the button that opens it again
$('#overBanner .over-head').onclick = (e) => { if ($('#overBanner').classList.contains('folded') && !e.target.closest('button')) setOverFold(false); };
// Phones: fold the log into a one-line ticker so game controls sit right under the board.
const compact = window.matchMedia?.('(max-width: 860px)');
function setLogOpen(open) {
  $('#log').hidden = !open;
  $('#logToggle').setAttribute('aria-expanded', open);
  $('#logToggle').classList.toggle('open', open);
}
setLogOpen(!compact?.matches);
// (in the phone sheet the header closes the sheet instead)
$('#logToggle').onclick = () => (logSheet() ? setLogSheet(false) : setLogOpen($('#log').hidden));
$('#leaveBtn').onclick = leave;
// In a game, the host ends it and goes back to the lobby (#52); everyone else leaves the room.
$('#quitBtn').onclick = async () => {
  if (S?.host !== S?.me.id || S?.phase !== 'playing') return leave();
  let instead = false;
  const other = el('button', 'ghost-btn', 'Leave the room instead');
  other.onclick = () => { instead = true; ask.close?.(false); };
  const others = S.players.some((p) => p.id !== S.me.id && !p.bot);
  const prompt = S.playlist ? 'End this game and the playlist? Points from completed games carry over.'
    : others ? 'End this game for everyone and go back to the lobby? Nobody gains or loses points.'
      : 'End this game and go back to the lobby?';
  const ok = await ask(prompt, { ok: '🏠 Back to lobby', body: other });
  if (ok) quiet(act('end_game'));
  else if (instead) leave();
};
for (const e of REACTIONS) {
  const b = el('button', '', e); b.onclick = () => quiet(act('react', { emoji: e }));
  b.setAttribute('aria-label', 'React ' + e);
  const d = b.cloneNode(true); d.onclick = () => { quiet(act('react', { emoji: e })); setReactOpen(false); };
  $('#reactBar').append(b); $('#dockReactBar').append(d);
}
const tauntRow = el('div', 'react-taunts');
const dockTauntRow = el('div', 'react-taunts');
for (const t of TAUNTS) {
  const b = el('button', 'taunt-btn', t); b.onclick = () => quiet(act('react', { emoji: t }));
  b.setAttribute('aria-label', 'Taunt ' + t);
  const d = b.cloneNode(true); d.onclick = () => { quiet(act('react', { emoji: t })); setReactOpen(false); };
  tauntRow.append(b); dockTauntRow.append(d);
}
$('#reactBar').after(tauntRow);
$('#dockReactBar').append(dockTauntRow);
// replay controls
// (a late tap after the replay closed does nothing)
function seekReplay(to) {
  pauseReplay();
  stepReplay(to, true);
}
$('#rpFirst').onclick = () => seekReplay(0);
$('#rpPrev').onclick = () => { if (replay) seekReplay(replay.i - 1); };
$('#rpNext').onclick = () => { if (!replay) return; pauseReplay(); stepReplay(replay.i + 1); };
$('#rpLast').onclick = () => seekReplay(Infinity);
$('#rpSlider').oninput = () => seekReplay(+$('#rpSlider').value);
$('#rpPlay').onclick = () => {
  if (!replay) return;
  if (replay.timer) return pauseReplay();
  if (replay.i >= replay.frames.length - 1) stepReplay(0, true);
  $('#rpPlay').textContent = '⏸'; $('#rpPlay').ariaLabel = 'Pause';
  replay.timer = setInterval(() => stepReplay(replay.i + 1), 1200);
};
$('#rpExit').onclick = () => stopReplay();
// chat + prefs drawers
$('#chatBtn').onclick = () => {
  const open = $('#chatPanel').hidden;
  $('#chatPanel').hidden = !open; $('#prefsPanel').hidden = true;
  if (open) { unread = 0; setBadge(); $('#chatBubble').hidden = true; $('#chatList').scrollTop = 1e9; $('#chatInput').focus(); }
};
$('#chatClose').onclick = () => { $('#chatPanel').hidden = true; drawerOpener('chatPanel')?.focus({ preventScroll: true }); };
$('#chatBubble').onclick = () => $('#chatBtn').click();
$('#chatForm').onsubmit = (e) => { e.preventDefault(); sendChat($('#chatInput').value); $('#chatInput').value = ''; };
for (const q of QUICK_CHAT) { const b = el('button', '', q); b.type = 'button'; b.onclick = () => sendChat(q); $('#quickChat').append(b); }
$('#prefsBtn').onclick = () => {
  renderPrefs(); $('#prefsPanel').hidden = !$('#prefsPanel').hidden; $('#chatPanel').hidden = true;
  if (!$('#prefsPanel').hidden) $('#prefsClose').focus({ preventScroll: true });
};
$('#homePrefsBtn').onclick = () => $('#prefsBtn').click();
$('#prefsClose').onclick = () => { $('#prefsPanel').hidden = true; drawerOpener('prefsPanel')?.focus({ preventScroll: true }); };
function setBadge() {
  for (const b of [$('#chatBadge'), $('#dockBadge')]) { b.hidden = !unread; b.textContent = unread; }
  $('#chatBtn').ariaLabel = unread ? `Chat, ${unread} unread` : 'Chat';
  $('#menuBtn').classList.toggle('unread', !!unread);  // where chat lives when the dock is hidden
}

// ---------- the in-game menu (⋯), the phone dock and its sheets
function closeMenu() { $('#gameMenu').hidden = true; $('#menuBtn').ariaExpanded = 'false'; }
$('#menuBtn').onclick = () => {
  const open = $('#gameMenu').hidden;
  closeSheets();
  $('#gameMenu').hidden = !open; $('#menuBtn').ariaExpanded = String(open);
  if (open) $('#gameMenu button:not([hidden])')?.focus({ preventScroll: true });
};
// a menu item does its thing and the menu closes
$('#gameMenu').addEventListener('click', (e) => { if (e.target.closest('button')) closeMenu(); });
$('#gameMenu').addEventListener('keydown', (e) => {
  const items = [...$('#gameMenu').querySelectorAll('button:not([hidden])')], i = items.indexOf(document.activeElement);
  const step = { ArrowDown: 1, ArrowUp: -1 }[e.key];
  if (step) { e.preventDefault(); items[(i + step + items.length) % items.length]?.focus(); }
});
$('#menuChat').onclick = () => $('#chatBtn').click();
$('#menuPrefs').onclick = () => $('#prefsBtn').click();
$('#pauseBtn').onclick = () => act(S?.paused ? 'resume' : 'pause');
$('#resumeBtn').onclick = () => act('resume');
// tapping outside the card resumes too (#273)
$('#pausedCover').onclick = (e) => { if (e.target === e.currentTarget && !$('#resumeBtn').hidden) act('resume'); };
// 🔁 restart (#17): alone with bots it just asks "sure?"; with other people, every one of them has to agree. The
// question can be told not to come back (#298; ⚙️ My settings turns it on again): the others' agreement stays.
$('#restartBtn').onclick = async () => {
  closeMenu();
  if (prefs.askRestart) {
    const others = S.restartNeeds.length > 1, game = S.gameNo;
    const remember = el('label', 'check'), box = el('input');
    box.type = 'checkbox'; box.id = 'restartRemember';
    remember.append(box, 'Don’t ask me again');
    if (!await ask(others ? 'Ask everyone to restart this game? It starts over once all players agree.'
      : 'Restart this game from the beginning? Nobody gains or loses points.', { ok: others ? '🔁 Ask' : '🔁 Restart', body: remember })) return;
    if (box.checked) {  // remembered only when the answer was yes
      prefs.askRestart = false; store('unmask.prefs', prefs);
      toast('Restart won’t ask again. ⚙️ My settings can turn the question back on.');
    }
    if (S?.gameNo !== game) return;  // that game ended while the question was up
  }
  quiet(act('restart', { agree: true }));
};
$('#restartYes').onclick = () => quiet(act('restart', { agree: true }));
$('#restartNo').onclick = () => quiet(act('restart', { agree: false }));
function renderRestart(view, readOnly) {
  const needs = view.restartNeeds || [], agreed = view.restart || [], me = view.me.id;
  const seated = !readOnly && view.phase === 'playing' && needs.includes(me);
  $('#restartBtn').hidden = !seated || agreed.includes(me);
  const open = seated && agreed.length > 0;
  $('#restartBar').hidden = !open;
  if (!open) return;
  const mine = agreed.includes(me);
  const asker = view.players.find((p) => p.id === agreed[0])?.name || 'A player';
  $('#restartText').textContent = `${mine ? 'Waiting for the others' : asker + ' wants to restart'} (${agreed.length}/${needs.length} agree)`;
  $('#restartYes').hidden = mine;
  $('#restartNo').textContent = mine ? 'Cancel' : 'No';
}
function setReactOpen(open) { $('#dockReactBar').hidden = !open; $('#dockReact').ariaExpanded = String(open); }
$('#dockReact').onclick = () => setReactOpen($('#dockReactBar').hidden);
// phones: the log is a sheet that slides up from the dock (opened at full length)
const logSheet = () => document.body.classList.contains('log-open');
function setLogSheet(open) {
  document.body.classList.toggle('log-open', open);
  if (open) { setLogOpen(true); $('#log').scrollTop = 1e9; }
}
$('#dockLog').onclick = () => setLogSheet(!logSheet());
$('#dockChat').onclick = () => $('#chatBtn').click();
function closeSheets() {
  $('#chatPanel').hidden = true; $('#prefsPanel').hidden = true;
  setLogSheet(false); setReactOpen(false); setSideOpen(false);
}
// a tap anywhere outside an open sheet, menu or the settings drawer (or Escape) closes it; its own buttons still toggle it
document.addEventListener('pointerdown', (e) => {
  const t = e.target;
  if (!$('#gameMenu').hidden && !t.closest?.('#gameMenu, #menuBtn')) closeMenu();
  if (!$('#dockReactBar').hidden && !t.closest?.('#dock')) setReactOpen(false);
  if (logSheet() && !t.closest?.('.log-panel, #dockLog, #modal')) setLogSheet(false);
  if (sideOpen() && !t.closest?.('#game .layout > aside, #sideBtn, #modal, .drawer, #gameMenu, #menuBtn')) setSideOpen(false);
  // #36 the chat stays open while you play round it: only its ✕ (or Escape) closes it. Settings still close on a tap outside.
  if ($('#prefsPanel').hidden) return;
  if (t.closest?.('.drawer, #fabs, #homePrefsBtn, #dockChat, #gameMenu, #menuBtn, #chatBubble, #modal, [data-keep-drawer]')) return;
  $('#prefsPanel').hidden = true;
}, true);
document.addEventListener('keydown', (e) => {
  if (e.key !== 'Escape' || !$('#modal').hidden) return;
  if (!$('#gameMenu').hidden) { closeMenu(); $('#menuBtn').focus(); return; }
  const drawer = document.activeElement?.closest?.('#chatPanel, #prefsPanel');
  closeSheets();
  if (drawer) drawerOpener(drawer.id)?.focus({ preventScroll: true });  // keyboard users land back where they were
});
// the visible button that opens a drawer (the home screen has its own ⚙️)
function drawerOpener(id) {
  if (id === 'chatPanel') return $('#chatBtn');
  return [$('#homePrefsBtn'), $('#prefsBtn')].find((b) => b && b.offsetParent !== null) || null;
}
$('#reportBtn').onclick = () => { $('#prefsPanel').hidden = true; reportDialog('bug'); };
// (#352) F2 reports a bug from any screen, mid-game too: reportDialog pauses a game that can be paused (against bots
// only; with other people it plays on). F2, because games and their typing boxes want the letters, Space and Shift.
addEventListener('keydown', (e) => {
  if (e.key !== 'F2' || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
  e.preventDefault(); e.stopPropagation();
  if (e.repeat) return;
  if (!$('#modal').hidden) {  // F2 again closes the report dialog (its draft is kept); any other dialog is left be
    if ($('#modalBody #reportText')) ask.close?.(false);
    return;
  }
  closeMenu(); closeSheets(); $('#prefsPanel').hidden = true;
  reportDialog('bug');
}, true);
// (#357) P pauses and resumes. Only where the ⏸ button works (a game against bots with nobody else playing), and not
// where P is something else: while typing, in a dialog, or in the games that take letters from the keyboard.
const LETTER_KEY_GAMES = ['sudoku', 'garden', 'gridhunt', 'keyclash', 'lucky'];
addEventListener('keydown', (e) => {
  if (e.key?.toLowerCase() !== 'p' || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
  if (S?.phase !== 'playing' || !S.canPause || replay || $('#game').hidden || !$('#modal').hidden || LETTER_KEY_GAMES.includes(S.gameId)) return;
  if (e.target?.matches?.('input:not([type=checkbox]), textarea, select, [contenteditable]:not([contenteditable="false"])')) return;
  e.preventDefault(); e.stopPropagation();
  if (!e.repeat) quiet(act(S.paused ? 'resume' : 'pause'));
}, true);
applyPrefs();

// ---------- full screen, and fitting the screen when the on-screen keyboard opens
// Focus mode hides the player chips, log and floating buttons so the board gets the whole screen.
// Real-time games (UI module `focus: true`) start in it; each game remembers the player's choice.
const focusOn = (gameId) => load('focus:' + gameId) ?? !!UI[gameId]?.focus;
function applyFocus(view = S) {
  const on = !!view && view.phase === 'playing' && !replay && focusOn(view.gameId);
  document.body.classList.toggle('focus', on);
  $('#focusBtn').ariaPressed = String(on);
  measureStage();
}
$('#focusBtn').onclick = () => {
  if (!S) return;
  store('focus:' + S.gameId, !focusOn(S.gameId));
  if (S.phase !== 'playing') toast(focusOn(S.gameId) ? 'Bigger board turns on when the game starts.' : 'Bigger board off.');
  applyFocus();
};
const FULL_ENTER_ICON = '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/></svg>';
const FULL_EXIT_ICON = '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M9 4v5H4M15 4v5h5M9 20v-5H4M15 20v-5h5"/></svg>';
if (document.fullscreenEnabled && document.documentElement.requestFullscreen) {
  $('#fullBtn').hidden = false;
  $('#fullBtn').onclick = () => (document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen({ navigationUI: 'hide' })).catch(() => {});
  // SVG icons: the ⛶ / 🗗 glyphs are missing from many Android fonts and showed as boxes
  const fullIcon = () => {
    const on = !!document.fullscreenElement;
    const b = $('#fullBtn'), say = on ? 'Exit full screen' : 'Full screen';
    b.innerHTML = on ? FULL_EXIT_ICON : FULL_ENTER_ICON;
    b.title = say; b.ariaLabel = say; b.ariaPressed = String(on);
  };
  document.addEventListener('fullscreenchange', fullIcon);
  fullIcon();
}
// --app-h is the height actually visible (minus browser bars and the keyboard); boards size against it.
// While typing on a phone, chrome around the game hides so the board and the input both stay in view.
// (#635) a pinch-zoomed page shrinks the visual viewport by the zoom: measuring it then resized the board on every
// step of the pinch, so the page jumped. While zoomed in, keep the layout measured at normal zoom.
const pinchZoomed = () => (window.visualViewport?.scale || 1) > 1.01;
function fitViewport() {
  if (pinchZoomed()) return;
  const vv = window.visualViewport, h = vv ? vv.height : innerHeight;
  document.documentElement.style.setProperty('--app-h', `${Math.round(h)}px`);
  const typing = !!document.activeElement?.matches?.('#arena input, #arena textarea');
  // the chat sheet is fixed to the bottom: lift it above the on-screen keyboard
  const kbH = vv ? Math.max(0, Math.round(innerHeight - vv.height - vv.offsetTop)) : 0;
  document.documentElement.style.setProperty('--kb', `${kbH}px`);
  document.body.classList.toggle('chat-typing', kbH > 60 && !!document.activeElement?.matches?.('#chatInput'));
  const kb = typing && (!vv || innerHeight - vv.height > 120 || matchMedia('(pointer: coarse)').matches);
  document.body.classList.toggle('kb-open', kb);
  measureStage();
  if (kb && vv) requestAnimationFrame(() => { window.scrollTo(0, 0); document.activeElement?.scrollIntoView?.({ block: 'nearest' }); });
}
// --stage-w / --stage-h: the room a board has below the chips and above the dock when the page is at
// the top; games size against it (style.css "fit-stage") instead of guessing the chrome's height.
// Landscape (any window wider than tall): the game gets the whole width. The side panel (scores, log, reactions)
// leaves the grid and slides in over the right edge from the topbar's panel button; data-land="side" marks a phone
// on its side, where height is short too. Games fit their stage to the room left (Kit.fit).
const sideOpen = () => document.body.classList.contains('side-open');
function setSideOpen(on) {
  on = !!on && (document.body.classList.contains('land') || !!document.querySelector('#arena .he'));
  document.body.classList.toggle('side-open', on);
  $('#sideBtn').ariaExpanded = String(on);
}
$('#sideBtn').onclick = () => setSideOpen(!sideOpen());
// Games whose side panel holds their play controls (Play/Pass, Spin, Confirm, Ready…) keep it as a column beside
// the board in landscape too; only the rest get the slide-over sheet.
const SIDE_CONTROLS = new Set(['banner', 'billiards', 'checkers', 'chess', 'dropfour', 'go', 'hedgerow', 'lastcard', 'realm', 'seabattle', 'unmask', 'wordsmith']);
function applyLand() {
  const b = document.body, land = !$('#game').hidden && innerWidth > innerHeight && innerWidth >= 560;
  const keep = land && SIDE_CONTROLS.has(S?.gameId);
  b.classList.toggle('side-keep', keep);
  if (keep && sideOpen()) setSideOpen(false);
  if (b.classList.contains('land') !== land) { b.classList.toggle('land', land); if (!land && !document.querySelector('#arena .he')) setSideOpen(false); }
  const side = land && (window.visualViewport?.height || innerHeight) < 560;
  if (side) b.dataset.land = 'side'; else delete b.dataset.land;
}
function measureStage() {
  const a = $('#arena');
  applyLand();
  if (!a || $('#game').hidden || pinchZoomed()) return;
  const vv = window.visualViewport, h = vv ? vv.height : innerHeight;
  const dock = $('#dock'), dockH = dock && getComputedStyle(dock).display !== 'none' ? dock.offsetHeight : 0;
  const top = a.getBoundingClientRect().top + scrollY;
  const root = document.documentElement.style;
  root.setProperty('--stage-w', `${Math.round(a.clientWidth)}px`);
  root.setProperty('--dock-h', `${dockH}px`);
  root.setProperty('--bar-h', `${Math.round($('#game .topbar').offsetHeight)}px`);  // for controls that stick under it
  root.setProperty('--stage-h', `${Math.max(200, Math.round(h - top - dockH - 8))}px`);
  root.setProperty('--stage-top', `${Math.round(top)}px`);
  fitRoom();
}
// Landscape: boards sized on --room (style.css) often have clocks, hands or buttons above and below them, so a board
// as tall as --stage-h ran the game off the bottom of the window. fitRoom() measures where the game's content ends,
// takes the overflow off the room (--room-fit) and checks the game shrank with it; a game that doesn't size on --room
// gets its room back. Upright windows keep --stage-h, and the page scrolls as before.
var roomFitting = false, roomFitH = -1;  // var: measureStage can run before these lines do
function fitRoom() {
  const a = $('#arena'), root = document.documentElement.style;
  if (roomFitting || !roomContentH) return;  // not yet set up (startup)
  if (!a || !document.body.classList.contains('land') || $('#game').hidden) { root.removeProperty('--room-fit'); roomFitH = -1; if (a && colsSplit) autoCols(a, 0); return; }
  roomFitting = true;
  try {
    const vh = window.visualViewport?.height || innerHeight;
    const dk = $('#dock'), dockH = dk && getComputedStyle(dk).display !== 'none' ? dk.offsetHeight : 0;
    const base = Math.max(200, Math.round(vh - a.getBoundingClientRect().top - scrollY - dockH - 8));
    // where the game's content ends (its own children, so a min-height on the arena doesn't count), page coordinates
    const over = () => {
      let bottom = 0;
      for (const c of a.children) {
        const cs = getComputedStyle(c);
        if (cs.position === 'fixed' || cs.position === 'absolute' || cs.display === 'none') continue;
        bottom = Math.max(bottom, c.getBoundingClientRect().bottom + (parseFloat(cs.marginBottom) || 0));
      }
      return Math.round(bottom + scrollY - (scrollY + vh - dockH - 6));
    };
    root.setProperty('--room-fit', `${base}px`);
    autoCols(a, base);
    const o1 = over();
    if (o1 > 2) {
      let room = Math.max(120, base - o1);
      root.setProperty('--room-fit', `${room}px`);
      const o2 = over();
      if (o2 > o1 - Math.min(8, (base - room) / 3)) root.setProperty('--room-fit', `${base}px`);  // the game ignores --room
      else if (o2 > 2 && room > 120) root.setProperty('--room-fit', `${Math.max(120, room - o2)}px`);  // not quite 1:1
    }
    roomFitH = roomContentH();
    const top = a.firstElementChild;
    if (roomRO && top !== roomWatched) { if (roomWatched) roomRO.unobserve(roomWatched); if (top) roomRO.observe(top); roomWatched = top; }
  } finally { roomFitting = false; }
}
// Landscape: a square-ish board with the game's scores, notes or buttons above or below it came out small, the height
// being short. Like Kit.fit's .fit-cols (style.css), the board's branch goes on the left at
// full height and the game's other blocks stack in a column on its right. Games that fit their own stage (Kit.fit),
// or whose biggest box isn't board-shaped (a wide card table), keep their layout; NO_AUTO_COLS opts a game out.
const NO_AUTO_COLS = new Set(['cribbage', 'fuse', 'heist', 'holdem', 'lantern', 'lucky', 'mia', 'oddone', 'rummy', 'safecracker', 'seabattle', 'speed', 'trivia', 'yacht']);  // their own CSS lays out a phone on its side
var colsSplit = null, colsMain = null, colsStage = null, colsPrevW = '';
function autoCols(a, room) {
  const side = document.body.classList.contains('land'), top = a;  // any landscape window; the arena itself: some games add a toggle beside their root
  const clear = () => { colsSplit?.classList.remove('fit-cols', 'auto-cols'); colsSplit?.style.removeProperty('--fit-h'); colsMain?.classList.remove('fit-main', 'fit-center'); if (colsMain) colsMain.style.width = colsPrevW; colsSplit?.classList.remove('auto-wide'); colsSplit = colsMain = colsStage = null; };
  if (!side || !top || NO_AUTO_COLS.has(S?.gameId) || !top.firstElementChild || top.querySelector('.fit-cols:not(.auto-cols), .fit-land, :scope > * > .ya-tray, :scope > :is(.ct, .hh)')) return clear();  // Kit.fit games, dice games and card tables have their own
  // an explicit width (not a max-width), so centring it can't shrink a board of empty cells to nothing
  // measured each time: a canvas the game sizes in JS can still be settling when the columns go on
  const capMain = () => {
    const sr = colsStage.getBoundingClientRect(), shape = sr.width > 20 && sr.height > 20 ? sr.height / sr.width : 1;
    const extra = Math.max(0, colsMain.getBoundingClientRect().height - sr.height);
    colsMain.style.width = `min(100%, ${Math.max(150, Math.round((room - extra) / Math.min(1.7, Math.max(0.6, shape))))}px)`;
  };
  if (colsSplit && colsSplit.isConnected && top.contains(colsSplit) && colsMain?.parentElement === colsSplit && colsStage?.isConnected) { colsSplit.style.setProperty('--fit-h', `${room}px`); capMain(); return; }
  clear();
  // the board: the biggest visible canvas, svg or board/grid/stage box
  let stage = null, area = 0;
  for (const e of top.querySelectorAll('canvas, svg, [class*="board"], [class*="grid"], [class*="stage"], [class*="Stage"], [class*="-table"], .ut-big')) {
    if (e.closest('[hidden], .over, .tip-card, dialog, .modal')) continue;
    const r = e.getBoundingClientRect();
    if (r.width < 120 || r.height < 120) continue;
    if (r.width * r.height > area) { stage = e; area = r.width * r.height; }
  }
  if (!stage) return;
  const r = stage.getBoundingClientRect(), shape = r.height / r.width;
  if (shape < 0.6 || shape > 1.7) return;   // a wide table or a tall tower: not a board for the left column
  // split at the first level below the game's root with more than the board's branch in it (Kit.fit's rule)
  let split = top, main = null;
  while (split && split !== stage) {
    main = [...split.children].find((c) => c.contains(stage)) || null;
    if (!main || split.childElementCount > 1 || main === stage) break;
    split = main;
  }
  if (!main || split === stage || split.childElementCount < 2) return;
  // only worth it when the rest really take height from the board
  const rest = [...split.children].filter((c) => c !== main && c.offsetHeight > 0);
  if (rest.reduce((n, c) => n + c.offsetHeight, 0) < 36) return;
  colsSplit = split; colsMain = main; colsPrevW = main.style.width;   // the game's own inline width comes back with clear()
  split.classList.add('fit-cols', 'auto-cols'); main.classList.add('fit-main');
  split.classList.toggle('auto-wide', split !== a);   // the game's own width cap (sized for one column) is lifted
  split.style.setProperty('--fit-h', `${room}px`);
  // the board as tall as the room: its branch no wider than that height allows (a board at width: 100% of a wide column
  // would run under the window's bottom)
  colsStage = stage;
  capMain();
  main.classList.add('fit-center');   // the board sits in the middle of its side
}
// the game's content changes height (a board drawn, a hand dealt, a row of buttons shown): fit the room again
var roomContentH = () => [...($('#arena')?.children || [])].reduce((n, c) => n + c.offsetHeight, 0);
var roomRO = window.ResizeObserver ? new ResizeObserver(() => { if (roomContentH() !== roomFitH) requestAnimationFrame(fitRoom); }) : null;
var roomWatched = null;
if (window.ResizeObserver) new ResizeObserver(() => measureStage()).observe($('#players'));
addEventListener('resize', () => requestAnimationFrame(measureStage));
window.visualViewport?.addEventListener('resize', fitViewport);
window.visualViewport?.addEventListener('scroll', () => { if (document.body.classList.contains('chat-typing')) fitViewport(); });
addEventListener('resize', fitViewport);
document.addEventListener('focusin', fitViewport);
document.addEventListener('focusout', () => setTimeout(fitViewport, 50));
fitViewport();

setInterval(() => {
  const t = $('#timer');
  if (!S || replay || S.timeLeft == null || S.phase !== 'playing' || UI[S.gameId]?.ownTimer?.(S)) { t.textContent = ''; return; }
  const left = Math.max(0, S.timeLeft - (performance.now() - stateAt) / 1000);
  t.textContent = '⏱ ' + Math.ceil(left) + 's';
  t.classList.toggle('urgent', left < 10);
}, 250);

// keep the screen on while a game is being played (browsers allow this on HTTPS and localhost only)
let wakeLock = null, wakeBusy = false;
async function keepAwake(on) {
  if (wakeBusy || on === !!wakeLock) return;
  wakeBusy = true;
  try {
    if (on) {
      wakeLock = await navigator.wakeLock.request('screen');
      wakeLock.addEventListener('release', () => { wakeLock = null; });  // the browser drops it when the tab is hidden
    } else {
      const lock = wakeLock; wakeLock = null;
      await lock.release();
    }
  } catch { wakeLock = null; }
  wakeBusy = false;
}
const syncWakeLock = () => keepAwake(!!S && !replay && S.phase === 'playing' && !document.hidden && !!navigator.wakeLock);
onVisibility(syncWakeLock);

// installable app: the service worker keeps a copy of the app shell (HTTPS and localhost only)
let swUpdateReady = false;
function notifySwUpdate() {
  if (!swUpdateReady || S?.phase === 'playing') return;
  swUpdateReady = false;
  toast('✨ Update ready', { label: '↻ Reload', run: () => location.reload() });
}
if ('serviceWorker' in navigator && window.isSecureContext) {
  navigator.serviceWorker.register('/sw.js').then((reg) => {
    reg.addEventListener('updatefound', () => {
      const worker = reg.installing;
      if (!worker) return;
      worker.addEventListener('statechange', () => {
        if (worker.state === 'installed' && navigator.serviceWorker.controller) {
          swUpdateReady = true;
          notifySwUpdate();
        }
      });
    });
  }).catch(() => {});
}

const roomParam = (new URLSearchParams(location.search).get('room') || '').toUpperCase();
const puttCourseParam = (new URLSearchParams(location.search).get('putt') || '').trim();
if (roomParam) $('#code').value = roomParam;
if (puttCourseParam && !roomParam) {
  const cleanUrl = new URL(location.href);
  cleanUrl.searchParams.delete('putt');
  history.replaceState(history.state, '', cleanUrl.pathname + cleanUrl.search + cleanUrl.hash);
  api('/api/create', { name: $('#name').value, game: 'putt', categoryLevels: Profile.categoryLevels(), unlockedGames: Profile.unlockedGames(), course_code: puttCourseParam })
    .then(enter)
    .catch((e) => { show('home'); toast(e.message); });
} else if (session && (!roomParam || roomParam === session.code)) connect();
else if (location.hash === '#utils') { history.replaceState(history.state, '', location.pathname + location.search); show('home'); openUtils(); }
else show('home');
