// the game picker (lobby, home-screen sheet, game-over "More games…"), the lobby and its scoreboard.
// Part of the shell, split out of app.js: a plain script loaded before app.js, sharing its globals
// (S, $, el, act, prefs, …), which exist by the time anything here is called.
// ---------- the game picker (#67, #98), shared by the lobby, the home screen's sheet and the game-over "More games…"
const PICKER_SORTS = [['type', '📂 Type'], ['az', '🔤 A–Z'], ['recent', '🕘 Recent'], ['most', '🔥 Most played'], ['untried', '✨ Untried']];
let familyOrder = {};  // category -> its families in order, from /api/games
let catalog = null;    // the slim catalogue, for screens without a room (the home screen)
function fallbackCatalog() {
  const bundled = window.GAME_CATALOG;
  if (!Object.keys(familyOrder).length && bundled?.families) familyOrder = bundled.families;
  if (bundled?.games?.length) return bundled.games.map((g) => ({ category: '', family: '', min: 1, max: 6, settings: [], ...g }));   // #2533: settings too, the lobby lists them
  return SOLO_GAMES.map(([id, label]) => ({ id, icon: label.split(' ')[0], name: label.replace(/^\S+ /, ''), category: '', family: '', min: 1, max: 6, settings: [] }));
}
function loadCatalog() {
  if (catalog) return Promise.resolve(catalog);
  const bundled = window.GAME_CATALOG;
  if (bundled?.games?.length) {
    if (bundled.families) familyOrder = bundled.families;
    return Promise.resolve((catalog = bundled.games.map((g) => ({ category: '', family: '', min: 1, max: 6, ...g }))));
  }
  return fetch('/api/games')
    .then((r) => { if (!r.ok) throw new Error(r.status); return r.json(); })
    .then((d) => { familyOrder = d.families || {}; return (catalog = d.games); })
    .catch(() => (catalog = fallbackCatalog()));
}
const playersText = (g) => (g.min === g.max ? `${g.min} players` : `${g.min}–${g.max} players`);
// Curated configurations: estimates describe these exact settings, which the host can apply in one tap.
// needsBot: the idea only works with a bot along (co-op waves), so it's hidden when the room is full and has none.
const GROUP_IDEAS = [
  { id: 'tictactoe', time: 'short', style: 'competitive', note: 'Classic, one game · usually a few minutes' },
  { id: 'trivia', time: 'short', style: 'competitive', settings: { questions: 10, secs: 15 }, note: '10 questions, 15 seconds each · roughly 5 minutes' },
  { id: 'snowball', time: 'short', style: 'competitive', settings: { mode: 'fight', time: 120 }, note: 'Snowball fight, 2-minute length' },
  { id: 'snowball', time: 'short', style: 'coop', needsBot: true, settings: { mode: 'waves', time: 90 }, note: 'Co-op snow creatures, 90-second length · 3 waves, about 4½ minutes; add a bot' },
  { id: 'snowball', time: 'long', style: 'coop', needsBot: true, settings: { mode: 'waves', time: 180 }, note: 'Co-op snow creatures, 3-minute length · 3 waves, up to 9 minutes; add a bot' },
  { id: 'spire', time: 'long', style: 'competitive', settings: { mode: 'marathon' }, note: 'Marathon · 5 minutes, goals and no knock-outs' },
  { id: 'spire', time: 'any', style: 'coop', settings: { mode: 'coop' }, note: 'Co-op · work together to clear rings; length varies' },
  { id: 'marble', time: 'long', style: 'competitive', settings: { rounds: 5, limit: 90 }, note: '5 boards · up to 90 seconds per board, plus breaks' },
];
function groupIdeas(games, seated, time, style, hidden, available, hasBot = false) {
  const seen = new Set(), byId = new Map(games.map(g => [g.id, g]));
  return GROUP_IDEAS.flatMap((idea) => {
    const g = byId.get(idea.id);
    if (!g || seen.has(g.id) || hidden.includes(g.id) || !available(g) || seated < g.min || seated > g.max
      || (idea.needsBot && !hasBot && seated >= g.max)
      || (time !== 'any' && idea.time !== time) || (style !== 'any' && idea.style !== style)) return [];
    seen.add(g.id);
    return [{ game: g, note: idea.note, settings: idea.settings || null }];
  });
}
// the host's "Use these settings": switch game first (a switch resets the settings), then apply the idea's options
async function applyGroupIdea(game, settings) {
  try {
    if (S.gameId !== game.id) { pickedGame = game.id; await act('settings', { settings: { game: game.id } }); }
    if (settings) await act('settings', { settings });
    toast(`${game.icon} ${game.name} is set up: ready when you are.`);
  } catch {}  // act() already showed why
}
function renderGroupIdeas(seated) {
  const time = $('#recommendTime'), style = $('#recommendStyle'), box = $('#recommendGames');
  const focused = document.activeElement?.closest?.('#recommendGames button');
  const focusKey = focused && `${focused.dataset.game}:${focused.dataset.role}`;
  const host = S.host === S.me.id;
  const ideas = groupIdeas(S.games, seated, time.value, style.value, hiddenGames(), gameAvailable, S.players.some(p => p.bot && !p.spectator));
  const signature = JSON.stringify([host, ideas.map(({ game, note }) => [game.id, game.name, game.icon, note])]);
  if (box.dataset.signature === signature) return;
  box.dataset.signature = signature;
  box.replaceChildren();
  if (!ideas.length) { box.append(el('p', 'hint left', 'No suggestions match this group and those preferences. Try another choice or browse the library.')); return; }
  for (const { game, note, settings } of ideas) {
    const row = el('div', 'recommend-game');
    const button = el('button', 'chip-btn', `${game.icon} ${game.name}`);
    button.type = 'button';
    button.dataset.game = game.id; button.dataset.role = 'pick';
    button.onclick = () => chooseLobbyGame(game.id);
    row.append(button, el('span', 'hint left', note));
    if (host) {
      const use = el('button', 'chip-btn recommend-apply', '✓ Set it up');
      use.type = 'button';
      use.dataset.game = game.id; use.dataset.role = 'apply';
      use.setAttribute('aria-label', `Use these settings: ${game.name}, ${note}`);
      use.onclick = () => applyGroupIdea(game, settings);
      row.append(use);
    }
    box.append(row);
  }
  if (focusKey) box.querySelector(`[data-game="${focusKey.split(':')[0]}"][data-role="${focusKey.split(':')[1]}"]`)?.focus({ preventScroll: true });
}
// what kind of game a tile is, from its category (#189): card games sit on a playing card, dice games on a die,
// word games on a letter tile (style.css .game-tile[data-cat]); the name is read out for screen readers
const TILE_KINDS = { cards: 'card game', dice: 'dice game', words: 'word game' };
// In a room the host's level controls access; at home use this device's level.
function gameAvailable(g) {
  const inRoom = typeof S !== 'undefined' && S?.me && document.querySelector('#home')?.hidden;
  if (inRoom ? S.hostAdmin : window.gnAdmin) return true;  // a signed-in admin sees every game
  const unlocked = inRoom ? (S.hostUnlockedGames || []) : Profile.unlockedGames();
  if (unlocked.includes(g.id)) return true;
  const levels = inRoom ? (S.hostCategoryLevels || {}) : Profile.categoryLevels();
  return (levels[g.category] || 1) >= (g.unlockLevel || 1);
}
// other names people search for
const ALSO_CALLED = { holdem: 'poker', twentyone: 'blackjack 21', klondike: 'patience', dropfour: 'connect four 4 in a row', oware: 'mancala', liars: 'perudo', reversi: 'othello', seabattle: 'battleships', lastcard: 'crazy eights', tictactoe: 'noughts and crosses', cheat: 'bluff', morris: 'mills', yacht: 'yatzy' };
const gameMatches = (g, query) => !query || [g.name, g.category, g.family, ALSO_CALLED[g.id]].some((s) => (s || '').toLowerCase().includes(query));
// what opens a locked game
const lockLabel = (g) => `${(CATEGORIES.find(([c]) => c === g.category)?.[1] || g.category).replace(/^\S+ /, '')} level ${g.unlockLevel}`;
function lockedTile(g, say) {
  const b = el('button', 'game-tile nofit locked');
  b.type = 'button';
  b.dataset.cat = g.category; b.dataset.locked = g.id;
  b.append(iconEl(g), el('b', '', g.name), el('small', '', `🔒 Lv ${g.unlockLevel}`));
  b.setAttribute('aria-label', `${g.name}, locked: opens at ${lockLabel(g)}`);
  const guest = S?.me && document.querySelector('#home')?.hidden && S.host !== S.me.id;
  b.onclick = () => say(guest ? `${g.name} opens when the host reaches ${lockLabel(g)}.` : `${g.name} opens at ${lockLabel(g)}. Play more of these games, or send feedback on a game to open one.`);
  return b;
}
// a game's icon: its emoji, or drawn art where an emoji doesn't fit the game (#2537 Rubik's cube); the emoji stays as text for screen readers
function iconEl(g) {
  const i = el('span', 'gicon', g.icon);
  if (GAME_ART.has(g.id)) i.dataset.art = g.id;
  return i;
}
// one game tile: icon, name, players (or why it doesn't fit), this device's ★ stars or a "new" tag
function gameTile(g, seated, current, newTags = Profile.showNew()) {
  const fit = !seated ? '' : seated < g.min ? `needs ${g.min}+` : seated > g.max ? `max ${g.max}` : '';
  const b = el('button', 'game-tile' + (g.id === current ? ' on' : '') + (fit ? ' nofit' : ''));
  if (g.category) b.dataset.cat = g.category;  // the tint and icon shape follow the game, in every group and sort
  // a long single word (Safecracker) gets a slightly smaller name on phones instead of breaking mid-word (#191)
  b.append(iconEl(g), el('b', /[^\s-]{9,}/.test(g.name) ? 'long' : '', g.name), el('small', '', fit || playersText(g)));
  if (TILE_KINDS[g.category]) b.append(el('span', 'sr-only', TILE_KINDS[g.category]));
  const st = Profile.stars(g.id);
  if (st) b.append(el('span', 'tile-stars', Profile.starText(st)));
  else if (newTags && !Profile.tried(g.id)) b.append(el('span', 'tile-new', 'new'));
  const personalBest = Profile.bestLabel(g.id);
  if (personalBest) b.append(el('small', 'tile-best', `Best ${personalBest}`));
  b.setAttribute('aria-pressed', g.id === current);
  b.dataset.game = g.id;
  return b;
}
// 🙈 games this device keeps out of the lists (the picker, the game-over suggestions). Searching still finds
// them, the current game stays in place (dimmed), and the picker's "🙈 N hidden" row shows or restores them.
const hiddenGames = () => load('hiddenGames') || [];
const isHidden = (id) => hiddenGames().includes(id);
function toggleHidden(id) {
  const h = hiddenGames(), next = h.includes(id) ? h.filter((g) => g !== id) : [...h, id];
  store('hiddenGames', next.length ? next : null);
}
let showHidden = false;  // the picker's hidden group is open (this visit only)
// the sort chips, and (sorted by type) a row of category chips that jump to their group
function renderPickerBar(bar, pick, redraw) {
  const sort = load('pickerSort') || 'type';
  bar.innerHTML = '';
  const sorts = el('div', 'picker-sorts');
  sorts.setAttribute('role', 'group'); sorts.setAttribute('aria-label', 'Sort the games');
  for (const [key, label] of PICKER_SORTS) {
    const c = el('button', 'chip-btn', label);
    c.setAttribute('aria-pressed', key === sort);
    c.onclick = () => { store('pickerSort', key === 'type' ? null : key); redraw(); };
    sorts.append(c);
  }
  // tiles or a one-per-line list (#315), remembered on this device
  const list = el('button', 'chip-btn', '☰ List');
  list.title = 'Show the games as a list instead of tiles';
  list.setAttribute('aria-pressed', load('pickerView') === 'list');
  list.onclick = () => { store('pickerView', load('pickerView') === 'list' ? null : 'list'); redraw(); };
  sorts.prepend(list);
  bar.append(sorts);
  if (sort !== 'type' || load('pickerKind')) return;  // only card games showing (#189): nothing to jump between
  const jump = el('div', 'picker-jump');
  for (const [cat, label] of CATEGORIES) {
    const c = el('button', 'chip-btn', label.split(' ')[0]);
    c.title = c.ariaLabel = 'Jump to ' + label.replace(/^\S+ /, '');
    c.onclick = () => pick.querySelector(`.picker-cat[data-cat="${cat}"]`)?.scrollIntoView?.({ behavior: 'smooth', block: 'start' });
    jump.append(c);
  }
  bar.append(jump);
}
// the 💬 chip shows only the games you haven't left feedback on yet
function feedbackChip(btn) {
  const on = !!load('pickerFeedback');
  btn.textContent = '💬 Needs feedback'; btn.setAttribute('aria-pressed', on);
}
const toggleFeedback = () => store('pickerFeedback', load('pickerFeedback') ? null : 'none');
// Surprise choices follow the active filters, but never include hidden, current or ill-fitting games.
function surpriseGames(games, seated, current, query = '') {
  query = query.trim().toLowerCase();
  const hidden = hiddenGames(), kind = load('pickerKind');
  const fed = load('feedbackGames') || [], fedFilter = load('pickerFeedback');
  return games.filter((g) => gameAvailable(g) && g.id !== current && !hidden.includes(g.id)
    && (!seated || (seated >= g.min && seated <= g.max))
    && gameMatches(g, query)
    && (!kind || g.category === kind) && (!fedFilter || !fed.includes(g.id)));
}
function chooseLobbyGame(id) {
  if (S.host === S.me.id && id === S.gameId && wideLobby?.matches) return;
  if (S.host === S.me.id && id === S.gameId) { pickerFolded = true; renderLobby(); $('#gameChosen').scrollIntoView?.({ behavior: 'smooth', block: 'start' }); }
  else if (S.host === S.me.id) { pickedGame = id; quiet(act('settings', { settings: { game: id } })); }
  else quiet(act('wish', { game: id }));
}
function surpriseLobbyGame() {
  const seated = S.players.filter((p) => !p.spectator).length;
  const candidates = surpriseGames(S.games, seated, S.gameId, $('#pickerFind').value)
    .filter((g) => S.host === S.me.id || g.id !== S.players.find((p) => p.id === S.me.id)?.wish);
  if (!candidates.length) { toast('No surprise game fits. Try changing the filters or player count.'); return; }
  const game = candidates[Math.floor(Math.random() * candidates.length)];
  chooseLobbyGame(game.id);
  toast(S.host === S.me.id ? `Surprise: ${game.name}!` : `Asked for ${game.name}!`);
}
// fills `pick` with the games in groups; tile(b, g) wires each tile (clicks, wishes)
function renderPickerGrid(pick, opts) {
  let { games, seated = 0, current = null, query = '', onlyFits = false, kind = load('pickerKind'), tile, redraw } = opts;
  redraw ||= () => renderPickerGrid(pick, opts);
  pick.innerHTML = '';
  pick.classList.toggle('as-list', load('pickerView') === 'list');
  query = query.trim().toLowerCase();
  const locked = games.filter((g) => !gameAvailable(g));
  games = games.filter(gameAvailable);
  const hidden = hiddenGames();
  // 🙈 hidden games leave every group, unless you're searching or it's the game picked right now
  const hide = (g) => hidden.includes(g.id) && !query && g.id !== current;
  const sort = load('pickerSort') || 'type';
  const fits = (g) => !seated || (seated >= g.min && seated <= g.max);
  const fed = load('feedbackGames') || [], fedFilter = load('pickerFeedback');  // 'given' | 'none' | null
  const shown = games.filter((g) => !hide(g) && gameMatches(g, query)
    && (!onlyFits || fits(g) || g.id === current) && (!kind || g.category === kind || g.id === current)
    && (!fedFilter || !fed.includes(g.id) || g.id === current));
  const byId = (ids) => ids.map((id) => shown.find((g) => g.id === id)).filter(Boolean);
  const newTags = Profile.showNew();
  const groups = [];  // [label, games, category, sub-header?]
  if (sort === 'type') {
    if (!query) groups.push(['⭐ Favourites', byId(load('favGames') || [])], ['🕘 Played lately', byId(load('recentGames') || [])]);
    for (const [cat, label] of CATEGORIES) {
      const list = shown.filter((g) => g.category === cat);
      const fams = [...new Set([...(familyOrder[cat] || []), ...list.map((g) => g.family).filter(Boolean)])];
      if (!fams.length || query) { groups.push([label, list, cat]); continue; }
      groups.push([label, [], cat]);  // the category's header, then a small one per family
      for (const f of fams) groups.push([f, list.filter((g) => g.family === f), cat, true]);
      groups.push(['Other', list.filter((g) => !g.family), cat, true]);
    }
  } else {
    const recent = load('recentGames') || [];
    const key = {
      az: (a, b) => a.name.localeCompare(b.name),
      recent: (a, b) => ((recent.indexOf(a.id) + 1 || 99) - (recent.indexOf(b.id) + 1 || 99))
        || Profile.lastAt(b.id).localeCompare(Profile.lastAt(a.id)) || a.name.localeCompare(b.name),
      most: (a, b) => Profile.played(b.id) - Profile.played(a.id) || a.name.localeCompare(b.name),
      untried: (a, b) => Profile.tried(a.id) - Profile.tried(b.id) || Profile.stars(a.id) - Profile.stars(b.id) || a.name.localeCompare(b.name),
    }[sort] || ((a, b) => a.name.localeCompare(b.name));
    groups.push([`${PICKER_SORTS.find(([k]) => k === sort)?.[1] || ''} · ${shown.length} games`, [...shown].sort(key), '', false, true]);
  }
  const hiddenList = games.filter(hide);
  if (showHidden && hiddenList.length) groups.push([`🙈 Hidden · ${hiddenList.length}`, hiddenList, '', false, true]);
  // locked games stay out of the way until you search for one
  const lockedHits = query ? locked.filter((g) => gameMatches(g, query) && (!kind || g.category === kind)) : [];
  if (!shown.length && !lockedHits.length) {
    const empty = el('div', 'empty-filter');
    empty.append(el('p', 'hint', fedFilter ? 'No games needing feedback match the active filters.' : query ? `No game matches “${query}”.` : kind ? `No ${TILE_KINDS[kind] || kind} fits this many players.` : 'No game fits this many players.'));
    const clearBtn = el('button', 'ghost', 'Clear filters');
    clearBtn.type = 'button';
    clearBtn.onclick = () => {
      store('pickerKind', null); store('pickerFeedback', null); store('pickerFits', false); showHidden = false;
      if (typeof opts.onClearFilters === 'function') opts.onClearFilters();
      else renderPickerGrid(pick, { ...opts, query: '', onlyFits: false, kind: null });
    };
    empty.append(clearBtn);
    pick.append(empty);
  }
  for (const [label, list, cat, sub, flat] of groups) {
    // games that fit the players here come first in each group (a flat sort keeps its own order)
    const gs = flat ? list : [...list].sort((a, b) => fits(b) - fits(a));
    if (!gs.length && !(cat && !sub && groups.some(([, l, c, s]) => s && c === cat && l.length))) continue;
    const head = el('div', sub ? 'picker-cat picker-sub' : 'picker-cat', label);
    head.setAttribute('role', 'heading');
    head.setAttribute('aria-level', sub ? '5' : '4');
    if (cat && !sub) {
      head.dataset.cat = cat;
      const inRoom = typeof S !== 'undefined' && S?.me && document.querySelector('#home')?.hidden;
      const info = Profile.categoryInfo(cat), lvl = inRoom ? (S.hostCategoryLevels?.[cat] || 1) : info.lvl;
      const progress = !inRoom || S.host === S.me.id ? ` · ${info.into}/${info.need || 'MAX'} XP` : " · host's progress";
      const more = locked.filter((g) => g.category === cat).length;
      head.textContent += ` · Lv ${lvl}${progress}${more ? ` · 🔒 ${more} to open` : ''}`;
    }
    pick.append(head);
    if (!gs.length) continue;
    const group = el('div', 'picker-group');
    group.dataset.count = gs.length;
    group.dataset.cat = cat || '';
    pick.append(group);
    for (const g of gs) {
      const b = gameTile(g, seated, current, newTags); tile?.(b, g); group.append(b);
      if (!hidden.includes(g.id)) continue;
      b.classList.add('is-hidden');
      // a hidden tile can be put back in the list from its 👁️ corner
      const back = el('span', 'tile-unhide', '👁️');
      back.title = back.ariaLabel = `Show ${g.name} in the list again`;
      back.setAttribute('role', 'button');
      back.tabIndex = 0;
      back.onclick = (e) => { e.stopPropagation(); toggleHidden(g.id); redraw(); };
      back.onkeydown = (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); e.stopPropagation(); toggleHidden(g.id); redraw(); } };
      b.append(back);
    }
  }
  if (lockedHits.length) {
    const head = el('div', 'picker-cat', '🔒 Not open yet');
    head.setAttribute('role', 'heading'); head.setAttribute('aria-level', '4');
    const group = el('div', 'picker-group');
    group.dataset.count = lockedHits.length;
    const why = el('p', 'hint locked-why');  // in the picker itself: a toast would sit behind the dialog
    why.setAttribute('role', 'status');
    group.append(...lockedHits.map((g) => lockedTile(g, (text) => { why.textContent = text; })));
    group.firstChild.click();  // the first game's answer stands there from the start
    pick.append(head, group, why);
  }
  // the row that shows, hides again or restores the hidden games
  if (hidden.length && !query) {
    const row = el('div', 'picker-hidden');
    const n = hiddenList.length;  // the picked game stays in place, so it isn't counted
    const tog = el('button', 'chip-btn', showHidden ? `🙈 Hide the ${n} hidden again` : `🙈 ${n} hidden · show`);
    tog.setAttribute('aria-pressed', showHidden);
    tog.onclick = () => { showHidden = !showHidden; redraw(); };
    const all = el('button', 'chip-btn', '👁️ Unhide all');
    all.onclick = () => { store('hiddenGames', null); showHidden = false; redraw(); };
    row.append(tog, all);
    if (n) pick.append(row);
  }
  fitPicker(pick);
}
// the picker in a dialog, for the home screen and the game-over panel: resolves with a game id, or null
async function pickGameSheet({ title = '🎮 Choose a game', current = null, seated = 0 } = {}) {
  let games = S?.games?.length ? S.games : null;
  if (!games) {
    try { games = await loadCatalog(); } catch { games = fallbackCatalog(); }
  }
  const body = el('div', 'picker-sheet');
  const find = el('input'); find.type = 'search'; find.placeholder = '🔎 Find a game'; find.autocomplete = 'off';
  find.setAttribute('aria-label', 'Find a game');
  const cards = el('button', 'chip-btn kind-chip', '🃏 Cards');
  cards.title = 'Show only card games';
  cards.onclick = () => { store('pickerKind', load('pickerKind') === 'cards' ? null : 'cards'); draw(); };
  const fedBtn = el('button', 'chip-btn', '');
  fedBtn.title = 'Show only games you have not left feedback on';
  fedBtn.onclick = () => { toggleFeedback(); draw(); };
  const surprise = el('button', 'chip-btn', '🎲 Surprise me');
  surprise.type = 'button';
  surprise.title = 'Pick a random game matching these filters';
  const surpriseStatus = el('p', 'hint picker-surprise-status');
  surpriseStatus.setAttribute('role', 'status');
  surprise.onclick = () => {
    const soloIds = new Set(SOLO_GAMES.map(([id]) => id));
    const candidates = surpriseGames(games, seated, current, find.value)
      .filter((game) => seated || soloIds.has(game.id));
    if (!candidates.length) {
      surpriseStatus.textContent = 'No surprise game matches. Try changing the filters.';
      return;
    }
    chosen = candidates[Math.floor(Math.random() * candidates.length)].id;
    ask.close?.(true);
  };
  const tools = el('div', 'picker-tools');
  tools.append(find, cards, fedBtn, surprise);
  const bar = el('div', 'picker-bar'), pick = el('div', 'picker');
  body.append(tools, surpriseStatus, bar, pick);
  let chosen = null;
  const draw = () => {
    surpriseStatus.textContent = '';
    cards.setAttribute('aria-pressed', load('pickerKind') === 'cards');
    feedbackChip(fedBtn);
    renderPickerBar(bar, pick, draw);
    renderPickerGrid(pick, {
      games, seated, current, query: find.value, redraw: draw,
      onClearFilters: () => { find.value = ''; draw(); },
      tile: (b, g) => { b.onclick = () => { chosen = g.id; ask.close?.(true); }; },
    });
  };
  find.oninput = draw;
  pick.addEventListener('keydown', (e) => {
    const dir = ARROWS[e.key], cur = document.activeElement;
    if (!dir || !cur?.classList.contains('game-tile')) return;
    e.preventDefault();
    stepPicker(cur, dir);
  });
  $('#modal').classList.add('sheet');
  const shown = ask('', { title, ok: 'Close', cancel: '', body });
  draw();
  requestAnimationFrame(() => { fitPicker(pick); pick.querySelector('.game-tile.on')?.scrollIntoView?.({ block: 'center' }); find.focus(); });
  await shown;
  $('#modal').classList.remove('sheet');
  return chosen;
}
let pickedGame = null;  // the game this host just tapped, scrolled to once the server confirms it
let pickerFolded = false;  // the host has picked: the picker folds away until 🔄 Change game (or the next lobby visit)
// (#343) on a large screen the game library has its own column, so it never folds (the same width as style.css's)
const wideLobby = window.matchMedia?.('(min-width: 1000px)');
wideLobby?.addEventListener?.('change', () => { if (S?.phase === 'lobby') renderLobby(); });
const unfoldPicker = () => { if (!pickerFolded) return false; pickerFolded = false; renderLobby(); return true; };
// seats a game is best with: the solo bot count plus you, within the game's limits
const KEY_CLASH_RULES = {
  duel: { min: 2, max: 2, goal: 'Knock out your rival.', timeout: 'Health, then damage dealt.', powers: true },
  lms: { min: 2, max: 6, goal: 'Be the last fighter standing.', timeout: 'Survival, then health, then damage dealt.', powers: true },
  siege: { min: 2, max: 6, goal: 'Send armies and be the last castle standing.', timeout: 'Survival, then castle health, then damage dealt.', powers: true },
  survival: { min: 1, max: 6, goal: 'Survive waves and defeat as many enemies as you can.', timeout: 'Survival, then enemies defeated, then health.', powers: true },
  boss: { min: 1, max: 6, goal: 'Be first to defeat your boss.', timeout: 'Boss defeated, then damage dealt, survival and health.', powers: true },
  hyper: { min: 1, max: 6, goal: 'Be first to cross the finish line.', timeout: 'Furthest distance.' },
  tug: { min: 2, max: 6, goal: 'Pull the rope across your team’s line.', timeout: 'The team ahead wins. A nearly centered rope is a draw.' },
  race: { min: 1, max: 6, goal: 'Type the most letters after subtracting errors.', timeout: 'Net letters, then fewest errors.' },
};

function keyClashRules(mode, secs) {
  const rule = KEY_CLASH_RULES[mode] ?? KEY_CLASH_RULES.duel;
  const goal = !secs && mode === 'race' ? 'Be first to type 400 correct letters.' : rule.goal;
  const overtime = {
    duel: 'Hits get stronger', lms: 'Hits get stronger', siege: 'Hits get stronger and castles stop blocking armies',
    boss: 'Typed attacks get stronger', tug: 'Pulls get stronger and the line moves closer',
  }[mode];
  const limit = secs ? '' : `15-minute cutoff. ${overtime ? overtime + ' after 2 minutes. ' : ''}`;
  return { ...rule, goal, details: `${limit}At the deadline: ${rule.timeout} ${rule.powers ? 'Shield, Strike and Heal are available.' : 'No power words.'}` };
}

const recSeats = (g) => Math.min(g.max, Math.max(g.min, (SOLO_BOTS[g.id] ?? 1) + 1));
const sameVal = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const BASIC_SETTINGS = 6;
const foldOpen = {};  // which settings folders the player opened, kept across lobby redraws
function foldGroup(id, title) {
  const box = el('details', 'settings-fold'), sum = el('summary', '', title), inner = el('div', 'settings-fold-body');
  box.dataset.fold = id; box.open = !!foldOpen[id];
  box.ontoggle = () => { foldOpen[id] = box.open; };
  box.append(sum, inner);
  return { box, inner, count: el('span', 'hint', '') };
}
const isDefault = (f, settings = S.settings) => f.default === undefined || sameVal(settings[f.key], f.default);

// arrow keys move between game tiles by where they sit on screen, across categories (#37)
const ARROWS = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] };
function stepPicker(cur, dir) {
  const mid = (r) => [r.left + r.width / 2, r.top + r.height / 2];
  const [x0, y0] = mid(cur.getBoundingClientRect());
  let best = null, bestScore = Infinity;
  for (const t of document.querySelectorAll('#gamePicker .game-tile')) {
    if (t === cur) continue;
    const [x, y] = mid(t.getBoundingClientRect());
    const along = (x - x0) * dir[0] + (y - y0) * dir[1], across = Math.abs((x - x0) * dir[1] + (y - y0) * dir[0]);
    if (along < 4) continue;
    const score = along + across * 3;
    if (score < bestScore) { best = t; bestScore = score; }
  }
  best?.focus();
  best?.scrollIntoView?.({ block: 'nearest' });
  return best;
}

const playlistRequest = () => ({
  gameNo: S.gameNo, revision: S.playlistRevision, index: S.playlist?.index ?? null,
});

function renderPlaylistGames(list, games, index = null, edit = null) {
  list.replaceChildren();
  games.forEach((id, i) => {
    const g = gameInfo(id), item = el('li');
    const label = el('span', '', `${g.icon} ${g.name}`);
    if (i === index) item.setAttribute('aria-current', 'step');
    item.append(label);
    if (edit) {
      const row = el('div', 'playlist-edit');
      for (const [text, action, to] of [['↑', 'Move up', i - 1], ['↓', 'Move down', i + 1], ['✕', 'Remove', null]]) {
        const btn = el('button', 'chip-btn', text);
        btn.setAttribute('aria-label', `${action}: game ${i + 1}, ${g.name}`);
        btn.disabled = to === -1 || to === games.length;
        btn.onclick = () => {
          const reordered = [...games];
          const [game] = reordered.splice(i, 1);
          if (to !== null) reordered.splice(to, 0, game);
          edit(reordered);
        };
        row.append(btn);
      }
      item.append(row);
    }
    list.append(item);
  });
}

function renderLobbyPlaylist(host, seated) {
  const games = S.playlist?.games || [];
  const request = playlistRequest();
  const save = (lineup) => quiet(act('set_playlist', { ...request, games: lineup }));
  const add = async () => {
    const id = await pickGameSheet({ title: 'Add a game to the playlist', seated });
    if (id) save([...games, id]);
  };
  $('#lobbyPlaylist').hidden = !games.length;
  // Keep playlist creation hidden while allowing existing playlists to continue.
  $('#addPlaylistGame').hidden = !host || games.length >= 8;
  $('#addPlaylistGame').onclick = add;
  $('#playlistBlock').textContent = S.playlist?.blocked || '';
  renderPlaylistGames($('#playlistGames'), games, null, host ? save : null);
  const start = $('#startPlaylistBtn');
  start.hidden = !host;
  start.disabled = !!S.playlist?.blocked;
  start.onclick = () => quiet(act('start_playlist', request));
  if (games.length) $('#startBtn').hidden = true;
}

function updateCourseCodeButton(form) {
  const input = form.querySelector('input');
  form.querySelector('button').disabled = input.disabled || Boolean(form.dataset.saving)
    || input.value.trim().toLowerCase() === input.dataset.saved.toLowerCase();
}

function makeCourseCodeForm(roomCode, deal = false) {
  const form = el('form', deal ? 'solitaire-deal-code putt-course-code' : 'putt-course-code');
  form.dataset.room = roomCode;
  const input = el('input');
  input.id = deal ? 'solitaireDealCode' : 'puttCourseCode';
  input.placeholder = deal ? (S.gameId === 'freecell' ? 'Random deal · e.g. F1-123456' : 'Random deal · e.g. K1-1-123456') : 'Random course';
  form.dataset.game = S.gameId;
  input.maxLength = 48;
  input.spellcheck = false;
  input.autocomplete = 'off';
  input.setAttribute('autocapitalize', 'off');
  const label = el('label', '', deal ? `Replay a ${S.gameId === 'freecell' ? 'FreeCell' : 'Solitaire'} deal (first deal)` : 'Course code');
  label.htmlFor = input.id;
  const apply = el('button', 'ghost-btn', 'Apply');
  apply.type = 'submit';
  const status = el('p', 'hint');
  status.id = deal ? 'solitaireDealCodeStatus' : 'puttCourseCodeStatus';
  status.setAttribute('role', 'status');
  status.hidden = true;
  input.setAttribute('aria-describedby', status.id);
  const controls = el('div', 'putt-course-controls');
  controls.append(input, apply);
  form.append(label, controls, status);
  const clearStatus = () => {
    status.hidden = true;
    status.textContent = '';
    input.removeAttribute('aria-invalid');
  };
  input.oninput = () => {
    clearStatus();
    updateCourseCodeButton(form);
  };
  form.onsubmit = async (event) => {
    event.preventDefault();
    if (apply.disabled) return;
    const value = input.value.trim();
    clearStatus();
    form.dataset.saving = '1';
    updateCourseCodeButton(form);
    try {
      await act('settings', { settings: { [deal ? 'deal_code' : 'course_code']: value } });
    } catch (error) {
      if (input.value.trim() !== value) return;
      status.textContent = error.message;
      status.hidden = false;
      if (!error.network) input.setAttribute('aria-invalid', 'true');
    } finally {
      delete form.dataset.saving;
      updateCourseCodeButton(form);
    }
  };
  return form;
}

// 📝 Lucky Letters: a pack of your own phrases, typed in here, or a friend's pack code. The list stays on this device; the
// code is the same list wrapped up, so whoever pastes it doesn't read the answers (read_pack in games/lucky.py)
const packCode = (text) => 'LL1-' + btoa(String.fromCharCode(...new TextEncoder().encode([...text.trim()].reverse().join('')))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
function makePackForm(roomCode) {
  const form = el('form', 'putt-course-code lucky-pack'), label = el('label', '', 'Your own puzzles'), text = el('textarea'), row = el('div', 'putt-course-controls');
  const use = el('button', '', 'Use these'), copy = el('button', 'ghost-btn', 'Copy pack code'), status = el('p', 'hint');
  form.dataset.room = roomCode; text.id = 'luckyPack'; label.htmlFor = text.id; text.rows = 6; text.maxLength = 12000; text.spellcheck = false; text.value = load('lk.pack') || '';
  text.placeholder = 'At least 5 phrases, one on each line.\nA line ending in a colon names the category:\n\nFamily jokes:\nGRANDPA IS SNORING AGAIN\nWHO ATE THE LAST COOKIE';
  use.type = 'submit'; copy.type = 'button'; status.id = 'luckyPackStatus'; status.setAttribute('role', 'status'); text.setAttribute('aria-describedby', status.id);
  row.append(use, copy); form.append(label, text, row, status);
  text.oninput = () => { store('lk.pack', text.value); form.dataset.error = ''; text.removeAttribute('aria-invalid'); syncPackForm(form); };
  copy.onclick = () => { const code = text.value.trim().startsWith('LL1-') ? text.value.trim() : packCode(text.value); navigator.clipboard?.writeText(code).then(() => toast('Copied. Paste it into this box in another room: nobody sees the answers.'), () => { text.value = code; text.select(); }); };
  form.onsubmit = async (event) => {
    event.preventDefault();
    if (use.disabled) return;
    form.dataset.saving = '1'; form.dataset.error = ''; syncPackForm(form);
    try { await act('settings', { settings: { lucky_pack: text.value } }); } catch (error) { form.dataset.error = error.message; if (!error.network) text.setAttribute('aria-invalid', 'true'); }
    delete form.dataset.saving; syncPackForm(form);
  };
  return form;
}
function syncPackForm(form) {
  const host = S.host === S.me.id, P = S.luckyPack, text = form.querySelector('textarea'), [use, copy] = form.querySelectorAll('button'), has = !!text.value.trim();
  text.hidden = use.parentElement.hidden = !host; use.disabled = !has || !!form.dataset.saving; copy.disabled = !has;
  const who = P && (P.by === S.me.id ? 'You wrote them, so you can spin and call letters, but only the others can solve.' : P.by ? `${P.who} wrote them and can't solve; everybody else can.` : 'Nobody here has seen the answers.');
  const say = form.dataset.error || (P ? `✓ ${P.n} puzzles are in (${P.cats.join(', ')}). ${who}` : host ? 'Until a pack is in, the show uses the whole library.' : 'The host is putting a pack together.');
  const status = form.querySelector('p'); if (status.textContent !== say) status.textContent = say;
}

function renderLobby() {
  const host = S.host === S.me.id;
  $('#lobbyGuide').hidden = !host || (load('recentGames') || []).length > 0;
  const info = gameInfo();
  $('#lobbyCode').textContent = S.code;
  const publicBtn = $('#roomPublicBtn');
  publicBtn.hidden = !host;
  publicBtn.setAttribute('aria-pressed', !!S.public);
  publicBtn.textContent = '🌐 Public room';
  publicBtn.onclick = () => quiet(act('set_public', { on: !S.public }));
  $('#roomPublicNote').textContent = S.public
    ? (S.settings.locked ? 'Locked rooms are hidden from the directory.' : 'Listed on this server, including during games.')
    : (host ? 'Only people with the invite can find this room. Tap to list it publicly.' : 'This room is private.');

  const pick = $('#gamePicker');
  const focused = document.activeElement?.closest?.('#gamePicker .game-tile')?.dataset.game;  // keep keyboard focus across redraws (#37)
  const seated = S.players.filter((p) => !p.spectator).length;
  renderGroupIdeas(seated);
  // organising (#67, #98): favourites and lately played on top, families inside Cards and Dice, sorts, a name filter, "fits us"
  const onlyFits = !!load('pickerFits');
  $('#pickerFits').setAttribute('aria-pressed', onlyFits);
  $('#pickerFits').textContent = `👥 Fits ${seated}`;
  $('#pickerCards')?.setAttribute('aria-pressed', load('pickerKind') === 'cards');
  if ($('#pickerFeedback')) feedbackChip($('#pickerFeedback'));
  renderPickerBar($('#pickerBar'), pick, () => renderLobby());
  renderPickerGrid(pick, {
    games: S.games, seated, current: S.gameId, query: $('#pickerFind').value, onlyFits, redraw: () => renderLobby(),
    onClearFilters: () => { $('#pickerFind').value = ''; renderLobby(); },
    tile: (b, g) => {
      const wishers = S.players.filter((p) => p.wish === g.id);
      if (S.me && wishers.some((p) => p.id === S.me.id)) b.classList.add('wished');
      // players ask the host for games; the host sees who asked (#70)
      if (wishers.length) {
        const w = el('span', 'wishes', `🙏${wishers.length > 1 ? ' ' + wishers.length : ''}`);
        w.title = 'Asked for by ' + wishers.map((p) => p.name).join(', ');
        b.append(w);
      }
      b.title = host ? '' : g.id === S.gameId ? 'The host picked this game' : 'Ask the host for this game (tap again to take it back)';
      b.onclick = () => chooseLobbyGame(g.id);
    },
  });
  if (focused && !pickerFolded) pick.querySelector(`[data-game="${focused}"]`)?.focus({ preventScroll: true });
  // the chosen game sits above its rules and settings; after the host picks one, bring it into view (#38, #39)
  const chosen = $('#gameChosen'); chosen.innerHTML = '';
  chosen.append(iconEl(info), el('b', '', info.name));
  const favs = load('favGames') || [], fav = favs.includes(S.gameId);
  const star = el('button', 'ghost-btn fav-btn' + (fav ? ' on' : ''), fav ? '★' : '☆');
  star.title = star.ariaLabel = fav ? 'Remove from your favourites' : 'Add to your favourites (kept on this device)';
  star.setAttribute('aria-pressed', fav);
  star.onclick = () => { store('favGames', fav ? favs.filter((g) => g !== S.gameId) : [S.gameId, ...favs]); renderLobby(); };
  chosen.append(star);
  // 🙈 keep this game out of the lists on this device (the picker can show it again)
  const hid = isHidden(S.gameId);
  const eye = el('button', 'ghost-btn hide-btn' + (hid ? ' on' : ''), hid ? '👁️' : '🙈');
  eye.title = eye.ariaLabel = hid ? 'Show this game in the list again' : 'Hide this game from the list (on this device)';
  eye.setAttribute('aria-pressed', hid);
  eye.onclick = () => { toggleHidden(S.gameId); renderLobby(); };
  star.after(eye);
  const course = S.gameId === 'archery' && (info.settings || []).find((f) => f.key === 'course');
  const selectedCourse = course && (S.settings.course ?? course.default);
  const darts = course && selectedCourse !== 'archery';
  const courseName = course?.options?.find(([id]) => id === selectedCourse)?.[1] ?? info.name;
  $('#settingsHead').textContent = `${courseName} settings`;
  document.title = `${info.name} — Game Night`;
  if (pickedGame && pickedGame === S.gameId) {
    pickedGame = null; pickerFolded = host;
    requestAnimationFrame(() => chosen.scrollIntoView?.({ behavior: 'smooth', block: wideLobby?.matches ? 'nearest' : 'start' }));
  }
  // folded: the chosen game heads the lobby with a way back to the full list
  if (!host || wideLobby?.matches) pickerFolded = false;
  $('#pickerTools').classList.toggle('folded', pickerFolded); $('#pickerBar').classList.toggle('folded', pickerFolded); pick.classList.toggle('folded', pickerFolded);
  chosen.classList.toggle('folded', pickerFolded);
  if (pickerFolded) {
    const change = el('button', 'change-game');
    change.append(el('span', 'cg-icon', '🔄'), el('span', 'cg-text', ' Change game'));
    change.title = 'Show all the games again'; change.ariaLabel = 'Change game';
    change.onclick = () => { unfoldPicker(); pick.querySelector(`[data-game="${S.gameId}"]`)?.focus({ preventScroll: true }); };
    eye.after(change);
    if (focused || document.activeElement?.closest?.('#gamePicker')) change.focus({ preventScroll: true });  // keyboard users land on it
  }
  $('#gameDesc').textContent = (course && !darts ? 'Read the wind and aim at apples, balloons, and a swinging target.' : info.blurb) + (S.gameId === 'unmask' ? ' ' + MODE_DESC[S.settings.mode] : '');
  // a game's settingNotes (#412): the line for each chosen setting value, e.g. Key Clash's mode goal and win rule
  const notes = Object.entries(info.settingNotes || {}).map(([k, by]) => by[String(S.settings[k] ?? info.settings?.find((x) => x.key === k)?.default)]).filter(Boolean);
  if (notes.length) $('#gameDesc').textContent += ' ' + notes.join(' ');
  const family = CATEGORIES.find(([cat]) => cat === info.category)?.[1];
  $('#gameMeta').replaceChildren(...[family, `👥 ${playersText(info)}`].filter(Boolean).map((t) => el('span', 'meta-chip', t)));
  $('#howto').innerHTML = '';
  for (const line of info.howto || []) $('#howto').append(el('li', '', line));

  $('#playerCount').textContent = ` (${S.players.length})`;
  const ul = $('#lobbyPlayers'); ul.innerHTML = '';
  for (const p of S.players) {
    const li = el('li');
    const lt = lookTitle(p);
    // one row per player: who they are on the left, what you can do on the right (✕ always at the edge)
    const who = el('span', 'p-who');
    const line = el('span', 'p-name', p.name + (p.id === S.me.id ? ' (you)' : ''));
    if (p.id === S.host) line.append(el('span', 'p-host', ' 👑'));
    who.append(line);
    const sub = [];
    if (lt) sub.push(el('small', 'look-title', lt));
    if (p.bot) sub.push(el('span', 'hint', `${p.bot} bot`));
    if (p.spectator) sub.push(el('span', 'hint', p.watching ? '👁 watching' : 'spectating'));
    if (p.wish) sub.push(el('span', 'hint', '🙏 ' + (gameInfo(p.wish)?.name || p.wish)));
    if (p.played || p.points) sub.push(el('span', 'hint', `⭐ ${p.points}${p.wins ? ` · 🏆 ${p.wins}` : ''}`));
    if (p.away) sub.push(el('span', 'hint', '📡 away'));
    if (sub.length) { const s2 = el('span', 'p-sub'); s2.append(...sub); who.append(s2); }
    li.append(lookAvatar(p), mark(p, p.online), who);
    const acts = el('span', 'p-actions');
    if (p.id === S.me.id && !p.bot && S.phase === 'lobby') {  // sit out or take a seat (#71)
      const w = el('button', 'ghost-btn watch-btn', p.spectator ? '🙋 Play' : '👁 Watch');
      w.title = p.spectator ? 'Take a seat in the next game' : 'Sit out and watch the next games';
      w.onclick = () => quiet(act('watch', { on: !p.spectator }));
      acts.append(w);
    }
    if (p.id === S.me.id && S.phase !== 'playing') {
      const edit = el('button', 'ghost-btn', '✏️');
      edit.title = edit.ariaLabel = 'Change your name or colour';
      edit.onclick = editProfile;
      acts.append(edit);
    }
    if (host && p.id !== S.me.id) {
      const x = el('button', 'ghost-btn', '✕');
      x.title = x.ariaLabel = p.bot ? 'Remove bot' : 'Remove player';
      x.onclick = async () => p.bot ? quiet(act('remove_bot', { bot: p.id }))
        : (await ask(`Remove ${p.name} from the room?`, { ok: 'Remove', danger: true })) && quiet(act('kick', { player: p.id }));
      acts.append(x);
    }
    if (acts.childElementCount) li.append(acts);
    ul.append(li);
  }

  const box = $('#settingsBox');
  const daily = S.gameId === 'putt' && S.settings.course === 'daily';
  const previousForm = box.querySelector('form.putt-course-code:not(.lucky-pack)');
  const dealGame = S.gameId === 'klondike' || S.gameId === 'freecell';   // #2290 FreeCell has deal codes too
  const wantsForm = (S.gameId === 'putt' && !daily) || dealGame;
  const rightForm = dealGame ? previousForm?.classList.contains('solitaire-deal-code') && previousForm.dataset.game === S.gameId : !previousForm?.classList.contains('solitaire-deal-code');
  const courseForm = wantsForm && rightForm && previousForm?.dataset.room === S.code ? previousForm : null;
  const oldPack = box.querySelector('form.lucky-pack'), wantsPack = S.gameId === 'lucky' && S.settings.pack === 'custom';
  const packForm = !wantsPack ? null : oldPack?.dataset.room === S.code ? oldPack : makePackForm(S.code);
  for (const child of [...box.children]) if (child !== courseForm && child !== packForm) child.remove();
  const fields = document.createDocumentFragment();
  // (phone lobby) the first few game settings and anything changed show; the rest fold into "More options", and the
  // room's own settings into "Room options", so Start isn't a long scroll away
  const more = foldGroup('more', '⚙️ More options'), roomBox = foldGroup('room', '🏠 Room options');
  let shown = 0;
  const roomKeys = new Set(S.roomSettings.map((f) => f.key));
  for (const f of [...(info.settings || []), ...(S.roomSettings || [])]) {
    if (darts && ['ends', 'wind'].includes(f.key)) continue;
    if (S.gameId === 'putt' && f.key === 'drill' && S.settings.course !== 'practice') continue;
    // a setting that only applies under some values of another (Torchworn's per-mode options)
    if (f.when && !Object.entries(f.when).every(([k, vals]) => vals.some((v) => sameVal(v, S.settings[k] ?? info.settings.find((x) => x.key === k)?.default)))) continue;
    if (daily && ['holes', 'strokes', 'contact', 'longshot', 'timer'].includes(f.key)) continue;
    const label = f.key === 'timer' && S.gameId === 'heist' ? 'Night timer' : f.label;
    const lab = el('label', '', label);
    lab.dataset.key = f.key;
    const sel = el('select');
    for (const [v, l] of f.options) { const o = el('option', '', l); o.value = JSON.stringify(v); sel.append(o); }
    sel.value = JSON.stringify(S.settings[f.key]);
    sel.disabled = !host;
    // judged on every option, so the layout doesn't jump when the choice changes
    if (f.options.some(([, l]) => [...String(l)].length > 23)) lab.classList.add('wide');
    sel.onchange = () => quiet(act('settings', { settings: { [f.key]: JSON.parse(sel.value) } }));
    if (!isDefault(f)) { lab.classList.add('changed'); lab.title = 'Changed from the default (' + (f.options.find(([v]) => sameVal(v, f.default))?.[1] ?? '?') + ')'; }
    lab.append(sel);
    const target = wideLobby?.matches ? fields : roomKeys.has(f.key) ? roomBox.inner
      : (shown < BASIC_SETTINGS || !isDefault(f) || f.key === 'mode') ? fields : more.inner;
    if (target === fields) shown++;
    target.append(lab);
    if (S.gameId === 'keyclash' && f.key === 'lesson') {
      fields.append(el('p', 'kc-lobby-rules', 'Everyone types the selected lesson words in each round. Mixed words keeps the regular stream.'));
    }
    if (S.gameId === 'keyclash' && f.key === 'mode') {
      const rules = keyClashRules(S.settings.mode, S.settings.secs);
      const seats = rules.min === rules.max ? rules.min : `${rules.min}–${rules.max}`;
      fields.append(el('p', 'kc-lobby-rules', `${seats} players. ${rules.goal} ${rules.details}`));
    }
  }
  if (S.gameId === 'keyclash') {
    const practice = el('button', 'ghost-btn kc-lobby-practice', 'Solo typing practice');
    practice.onclick = () => quiet(needUI('keyclash').then(() => UI.keyclash.openPractice()));
    fields.append(practice);
  }
  if (S.keyclashTeams) {
    const choices = S.settings.tug_teams ?? {};
    const names = ['🔴 Red', '🔵 Blue'];
    const teams = Object.values(S.keyclashTeams);
    const setup = el('fieldset', 'kc-team-setup');
    setup.append(el('legend', '', names.map((name, side) => `${name} (${teams.filter((t) => t === side).length})`).join(' vs ')));
    for (const player of S.players.filter((p) => !p.spectator)) {
      const label = el('label', '', player.name);
      const select = el('select');
      const team = S.keyclashTeams[player.id];
      select.add(new Option(`Auto (${names[team]})`, ''));
      names.forEach((name, side) => select.add(new Option(name, side)));
      select.value = choices[player.id] ?? '';
      select.disabled = !host;
      select.onchange = () => quiet(act('settings', { settings: { tug_team: {
        id: player.id, side: select.value === '' ? null : Number(select.value),
      } } }));
      label.append(select);
      setup.append(label);
    }
    fields.append(setup);
  }
  if (S.gameId === 'putt' && S.puttCourseInfo) {
    const ci = S.puttCourseInfo;
    const timerNote = ci.timeoutLabel ? ` · Timer expiry: ${ci.timeoutLabel}` : '';
    fields.append(el('p', 'hint putt-course-info',
      `Difficulty: ${ci.difficulty} · Likely strokes: ${ci.estStrokes} (Par ${ci.par})${timerNote} · ${ci.summary}`));
  }
  if (daily) {
    const mode = S.settings.preview ? 'Preview-assisted' : 'Competitive';
    fields.append(el('p', 'hint putt-course-code',
      `Daily ${S.puttDaily?.date ?? ''} UTC · ${mode} · 3 mixed holes · 8-stroke limit · No timer or Long Shot discount`));
  }
  for (const g of [more, roomBox]) if (g.inner.childElementCount) {
    g.count.textContent = ` (${g.inner.querySelectorAll('select').length})`;
    g.box.querySelector('summary').append(g.count); fields.append(g.box);
  }
  if (packForm) {   // right under the choice it belongs to. The form itself never moves: someone may be typing in it
    const all = [...fields.children], cut = all.findIndex((n) => n.dataset.key === 'pack' || n.querySelector('[data-key="pack"]')) + 1 || all.length;
    if (packForm.parentElement !== box) box.append(packForm);
    packForm.before(...all.slice(0, cut)); packForm.after(...all.slice(cut)); syncPackForm(packForm);
  } else box.insertBefore(fields, courseForm);
  if (wantsForm) {
    const deal = dealGame;
    const form = courseForm ?? makeCourseCodeForm(S.code, deal);
    const input = form.querySelector('input'), apply = form.querySelector('button');
    const saved = S.settings[deal ? 'deal_code' : 'course_code'] ?? '', previous = input.dataset.saved ?? '';
    if (!host || input.value === previous ||
        (saved !== previous && input.value.trim().toLowerCase() === saved.toLowerCase())) {
      if (input.value !== saved) input.value = saved;
    }
    input.dataset.saved = saved;
    input.disabled = !host;
    apply.hidden = !host;
    updateCourseCodeButton(form);
    if (!courseForm) box.append(form);
  }
  $('#defaultsBtn').hidden = !host || ((info.settings || []).every((f) => isDefault(f)) && !(dealGame && S.settings.deal_code));
  $('#lobbyEditorBtn').hidden = !(S.gameId === 'pinball' && window.gnEditor);
  // table size: a Start that says what's missing, and one tap to seat the right number of bots
  const drill = S.gameId === 'putt' && S.settings.course === 'practice' && S.settings.drill && S.settings.drill !== 'full';
  const limits = daily || drill ? { min: 1, max: 1 }
    : S.gameId === 'keyclash' ? keyClashRules(S.settings.mode, S.settings.secs) : info;
  const rec = recSeats({ ...info, min: limits.min, max: limits.max });
  const short = seated < limits.min, over = seated > limits.max;
  const emptySide = !!S.keyclashTeams && new Set(Object.values(S.keyclashTeams)).size < 2;
  const humanOnly = S.gameId === "switchyard";
  const hasBots = humanOnly && S.players.some((p) => !p.spectator && p.bot);
  const fill = $('#fillBtn');
  fill.hidden = !host || humanOnly || seated >= rec || seated >= 6;
  fill.textContent = `🤖 Fill to ${rec} players`;
  fill.title = `Add ${rec - seated} computer player${rec - seated > 1 ? 's' : ''} (${$('#botLevel').selectedOptions[0]?.textContent || 'Normal'})`;
  fill.classList.toggle('nudge', short);
  $('#startBtn').hidden = !host; $('#waitHost').hidden = host; $('#botRow').hidden = !host || humanOnly;
  const chosenInfo = gameInfo(S.gameId);
  $('#startBtn').textContent = !chosenInfo ? 'Start game'
    : hasBots ? "Remove computer players to start"
    : short ? `▶ Start — needs ${limits.min === limits.max ? limits.min : limits.min + '+'} players`
    : over ? `▶ Start — ${limits.max} players at most`
    : emptySide ? 'Seat a typist on each team' : '';
  if (chosenInfo && !$('#startBtn').textContent) {  // the name may be cut short on a phone; the icon and Start never are
    $('#startBtn').append(`▶ Start ${chosenInfo.icon} `, el('span', 'start-name', chosenInfo.name));
  }
  $('#startBtn').ariaLabel = chosenInfo ? $('#startBtn').textContent : null;
  $('#startBtn').classList.toggle('blocked', short || over || hasBots || emptySide);
  $('#startBtn').disabled = hasBots || ((daily || drill) && over) || (S.gameId === 'keyclash' && (short || over || emptySide));
  renderLobbyPlaylist(host, seated);
  $('#lobbyReplayBtn').hidden = !S.hasReplay;
  renderScores(host);
}

// a player's 🏅 badges this evening as a row of emoji (×n when earned more than once), named on hover
function badgeShelf(p) {
  const td = el('td', 'badge-shelf');
  for (const [k, n] of Object.entries(p.badges || {})) {
    const [gid, key] = k.split(':'), g = gameInfo(gid), b = g?.badges?.[key];
    if (!b) continue;
    const s = el('span', '', b[0] + (n > 1 ? `×${n}` : ''));
    s.title = `${b[1]} (${g.icon} ${g.name}): ${b[2]}`;
    td.append(s);
  }
  return td;
}

function renderScoreTable(board, played) {
  if (played.length) {
    const games = [...new Set(played.flatMap((p) => Object.keys(p.byGame)))];
    const t = el('table', 'scores');
    const head = el('tr');
    head.append(el('th', '', 'Player'), el('th', '', '⭐'), el('th', '', '🏆'), el('th', '', 'Played'), el('th', '', '🔥 Best'), el('th', '', '🏅'),
      ...games.map((g) => el('th', '', gameInfo(g)?.icon ?? g)));
    t.append(head);
    const ranked = [...played].sort((a, b) => b.points - a.points || b.wins - a.wins || a.played - b.played);
    const top = Math.max(1, ...ranked.map((p) => p.points));
    ranked.forEach((p, rank) => {
      const tr = el('tr');
      const name = el('td', '', (p.points > 0 ? ['🥇 ', '🥈 ', '🥉 '][rank] || '' : '') + p.name); name.style.color = p.color;
      const pts = el('td', 'pts', String(p.points));
      if (p.points > 0) { const bar = el('i', 'pts-bar'); bar.style.setProperty('--w', `${Math.round((100 * p.points) / top)}%`); bar.style.background = p.color; pts.append(bar); }
      if (p.quits) pts.title = `${p.quits} walk-out${p.quits > 1 ? 's' : ''} (${p.quits * -2} ⭐)`;
      tr.append(name, pts, el('td', '', p.wins), el('td', '', p.played),
        el('td', '', p.best + (p.streak > 1 ? ` (now ${p.streak})` : '')), badgeShelf(p),
        ...games.map((g) => el('td', '', p.byGame[g] || '')));
      t.append(tr);
    });
    board.append(t);
  }
}

function renderScores(host) {
  const played = S.players.filter((p) => p.played || p.points);
  $('#scoreSection').hidden = !played.length && !S.history.length;
  const board = $('#scoreboard');
  const roomBestsOpen = board.querySelector('details.room-bests')?.open;
  board.innerHTML = '';
  renderScoreTable(board, played);
  const records = Object.values(S.roomRecords || {});
  if (records.length) {
    const details = el('details', 'room-bests'), list = el('ul');
    details.open = !!roomBestsOpen;
    details.append(el('summary', '', 'Room bests'), list);
    for (const record of records.sort((a, b) => b.at - a.at)) {
      const row = el('li', '', `${gameInfo(record.game)?.name || record.game} · ${player(record.id)?.name || record.name} · ${Profile.formatBenchmark(record.value, record.kind)}`);
      row.append(el('div', 'hint', record.label));
      list.append(row);
    }
    board.append(details);
  }
  const hist = $('#history'); hist.innerHTML = '';
  for (const h of [...S.history].reverse()) {
    const li = el('li');
    li.append(el('b', '', `${h.icon} ${h.name}`), ` — ${h.winner ? '🏆 ' + h.winner : 'no winner'}`);
    const scored = h.players.filter((x) => x.score != null);
    if (scored.length) li.append(el('div', 'hint left', scored.map((x) => `${x.name} ${fmtNum(x.score)}`).join(' · ')));
    hist.append(li);
  }
  $('#resetScoresBtn').hidden = !host;
}
