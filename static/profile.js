// 🏆 My record: a lifetime record kept on this device only (localStorage "gn.profile"), across rooms and
// evenings: games played and won per game, a personal best score, ★ bot-ladder stars (win alone against
// Easy, Normal, Hard bots), every 🏅 badge ever earned, and milestones for trying different games.
// The room scoreboard still resets each evening.
// ✨ XP and levels: every finished game adds XP (p.xp, the lifetime total); levels 1–50 open UNLOCKS (avatar frames,
// titles, avatar emoji packs, card backs). The record is mirrored on the server under this device's id
// (localStorage "gn.dev" = { id, key }), so clearing the browser doesn't lose it (sync, below).
// Uses load/store/el/ask/toast from app.js (loaded after this file; only called once the page is up).
const Profile = (() => {
  const KEY = 'gn.profile', LEVELS = ['easy', 'normal', 'hard'], LEVEL_NAME = ['Easy', 'Normal', 'Hard'];
  const today = () => new Date().toLocaleDateString('en-CA');
  // a new record starts from the games this device already shows under "Played lately" (tried, not counted)
  const fresh = () => ({ since: today(), badges: {}, seen: [], snap: {}, xp: 0, lvl: 1,
    games: Object.fromEntries((load('recentGames') || []).map((id) => [id, { played: 0, wins: 0, tried: true }])) });
  const get = () => { const p = load(KEY); return p && p.games ? migrate(p) : fresh(); };

  // ---------- XP and levels
  // need(n) XP from level n to n+1: about 45 games to level 10, about 900 to level 50
  const MAX_LVL = 50, need = (n) => 60 + 20 * n;
  function levelOf(xp) {
    let lvl = 1, into = Math.max(0, Math.floor(xp || 0));
    while (lvl < MAX_LVL && into >= need(lvl)) { into -= need(lvl); lvl++; }
    return { lvl, into, need: lvl < MAX_LVL ? need(lvl) : 0, xp: Math.floor(xp || 0) };
  }
  const categoryLevels = (p = get()) => Object.fromEntries((globalThis.GAME_CATALOG?.categories || []).map(([cat]) => [cat, levelOf(p.categoryXp?.[cat] || 0).lvl]));
  function gainCategory(p, cat, amount) {
    if (!cat || !amount) return [];
    const totals = p.categoryXp ||= {}, before = levelOf(totals[cat] || 0).lvl;
    totals[cat] = (totals[cat] || 0) + amount;
    const after = levelOf(totals[cat]).lvl;
    if (after === before) return [];
    const name = globalThis.GAME_CATALOG?.categories?.find(([id]) => id === cat)?.[1] || cat;
    const opened = (globalThis.GAME_CATALOG?.games || []).filter((g) => g.category === cat && g.unlockLevel > before && g.unlockLevel <= after);
    return [`🆙 ${name} level ${after}!${opened.length ? ' 🔓 ' + opened.map((g) => g.name).join(', ') : ''}`];
  }
  const categoryInfo = (cat, p = get()) => levelOf(p.categoryXp?.[cat] || 0);
  const xpFor = (lvl) => { let t = 0; for (let n = 1; n < Math.min(lvl, MAX_LVL); n++) t += need(n); return t; };
  const XP = { finish: 10, win: 15, star: 20, best: 15, badge: 10, firstBadge: 25, firstPlay: 30, milestone: 50, long: 5 };
  const BOT_MULT = [1, 1.5, 2];
  // [level, kind, id, label]: what each level opens. server.py LOOK_FRAMES / LOOK_TITLES mirror the frames and titles.
  const UNLOCKS = [
    [2, 'title', 'rookie', 'Rookie'], [3, 'frame', 'bronze', 'Bronze frame'], [4, 'pack', 'animals', 'Animals+ icons'],
    [5, 'title', 'regular', 'Regular'], [6, 'frame', 'silver', 'Silver frame'], [7, 'back', 'sunset', 'Sunset card back'],
    [8, 'title', 'shark', 'Card Shark'], [9, 'pack', 'food', 'Food icons'], [10, 'frame', 'gold', 'Gold frame'],
    [12, 'title', 'devil', 'Dice Devil'], [14, 'pack', 'space', 'Space icons'], [15, 'frame', 'frost', 'Frost frame'],
    [16, 'back', 'galaxy', 'Galaxy card back'], [18, 'title', 'owl', 'Night Owl'], [20, 'frame', 'ember', 'Ember frame'],
    [22, 'pack', 'fantasy', 'Fantasy icons'], [25, 'title', 'veteran', 'Veteran'], [28, 'back', 'royal', 'Royal card back'],
    [30, 'frame', 'rainbow', 'Rainbow frame'], [35, 'title', 'champion', 'Champion'], [40, 'frame', 'crown', 'Crown frame'],
    [50, 'frame', 'legend', 'Legend frame'], [50, 'title', 'legend', 'Legend of the Night'],
  ];
  const KIND_ICON = { frame: '🖼️', title: '🏷️', pack: '🙂', back: '🂠' };
  // avatar emoji packs for the icon picker (all Emoji 12 or older: old Android phones draw them)
  const PACKS = {
    animals: ['🦓', '🦒', '🦘', '🦙', '🦛', '🦜', '🦚', '🦩', '🦥', '🦦', '🦨', '🦡', '🐘', '🐊', '🐆', '🦌', '🦀', '🐌', '🐞', '🦂'],
    food: ['🍩', '🍪', '🧁', '🍰', '🍦', '🍉', '🍓', '🍒', '🍍', '🥑', '🌮', '🌯', '🍔', '🍟', '🍣', '🥟', '🥨', '🧇', '🧀', '🍿'],
    space: ['🪐', '🌍', '🌌', '☄️', '🛸', '🛰️', '👽', '🌠', '🌞', '🌛', '🔭', '👨‍🚀', '🌑', '🌟', '💫', '🌈'],
    fantasy: ['🧙', '🧚', '🧛', '🧜', '🧝', '🧞', '🧟', '🐉', '🔮', '🗡️', '🛡️', '🏰', '👑', '💎', '🦸', '🦹', '🧿', '🏹', '📜', '⚔️'],
  };
  const unlockAt = (kind, id) => UNLOCKS.find((u) => u[1] === kind && u[2] === id)?.[0] ?? 1;
  const level = (p = get()) => levelOf(p.xp).lvl;
  const unlocked = (kind, id, p = get()) => level(p) >= unlockAt(kind, id);
  const titleName = (id) => UNLOCKS.find((u) => u[1] === 'title' && u[2] === id)?.[3] || '';
  const lockText = (kind, id) => `🔒 Lv ${unlockAt(kind, id)}`;
  // what shows at the table: the frame and title picked (undefined = the newest unlocked one, '' = none)
  function look(p = get()) {
    const lvl = level(p), pick = (kind) => {
      const want = p.look?.[kind];
      if (want === '') return null;
      if (want && lvl >= unlockAt(kind, want)) return want;
      return UNLOCKS.filter((u) => u[1] === kind && u[0] <= lvl).at(-1)?.[2] || null;
    };
    return { lvl, frame: pick('frame'), title: pick('title') };
  }
  // existing records get the XP their history is worth, once, so nobody starts back at level 1
  function migrate(p) {
    if (typeof p.xp === 'number') return p;
    let xp = 0;
    for (const g of Object.values(p.games || {})) {
      if (!g.played) continue;
      xp += XP.firstPlay + g.played * XP.finish + (g.wins || 0) * XP.win + (g.stars || 0) * XP.star;
    }
    for (const b of Object.values(p.badges || {})) xp += XP.firstBadge + Math.max(0, (b.n || 1) - 1) * XP.badge;
    const n = Object.values(p.games || {}).filter((g) => g.played || g.tried).length;
    xp += MILESTONES().filter(([m]) => n >= m).length * XP.milestone;
    p.xp = xp; p.lvl = levelOf(xp).lvl;
    p.unl = UNLOCKS.filter((u) => u[0] <= p.lvl).map((u) => u[1] + ':' + u[2]);  // no toasts for what you already had
    return p;
  }
  // add XP lines to the record; returns the unlocks a level-up opened
  function gain(p, lines) {
    const add = lines.reduce((s, [, x]) => s + x, 0), was = levelOf(p.xp).lvl;
    p.xp = (p.xp || 0) + add;
    p.lvl = levelOf(p.xp).lvl;
    const ups = UNLOCKS.filter((u) => u[0] > was && u[0] <= p.lvl && !(p.unl || []).includes(u[1] + ':' + u[2]));
    if (ups.length) p.unl = [...(p.unl || []), ...ups.map((u) => u[1] + ':' + u[2])];
    return ups;
  }
  const label = (gid) => (SOLO_GAMES.find(([id]) => id === gid) || [gid, gid])[1];
  const starText = (n) => '★'.repeat(n) + '☆'.repeat(3 - n);
  const stars = (gid, p = get()) => p.games[gid]?.stars || 0;
  const tried = (gid, p = get()) => !!(p.games[gid]?.played || p.games[gid]?.tried);
  const triedCount = (p = get()) => Object.values(p.games).filter((g) => g.played || g.tried).length;
  const fmt = (n) => (typeof n === 'number' ? (Number.isInteger(n) ? n.toLocaleString() : n.toFixed(1)) : '');
  const MILESTONES = () => [[5, '🧭', 'Explorer'], [15, '🗺️', 'Globetrotter'], [30, '🌍', 'World tour'], [SOLO_GAMES.length, '👑', 'Played them all']];

  // ---------- Daily Nightly Quests
  const QUEST_POOL = [
    { id: 'play2', icon: '🎮', label: 'Play 2 different games', target: 2, xp: 30 },
    { id: 'win1', icon: '🏆', label: 'Win a game', target: 1, xp: 30 },
    { id: 'party1', icon: '🎉', label: 'Play a Party or Action game', target: 1, xp: 25 },
    { id: 'cards1', icon: '🃏', label: 'Play a Cards or Dice game', target: 1, xp: 25 },
    { id: 'react3', icon: '💬', label: 'Send 3 reactions or taunts', target: 3, xp: 20 },
    { id: 'streak2', icon: '🔥', label: 'Win 2 games in a row', target: 2, xp: 40 },
    { id: 'finish3', icon: '⚡', label: 'Finish 3 games tonight', target: 3, xp: 35 },
  ];
  function todaysQuests() {
    const d = today();
    let h = 0;
    for (let i = 0; i < d.length; i++) h = (h * 31 + d.charCodeAt(i)) >>> 0;
    const pool = [...QUEST_POOL], picked = [];
    while (picked.length < 3 && pool.length) {
      picked.push(pool.splice(h % pool.length, 1)[0]);
      h = (h * 1664525 + 1013904223) >>> 0;
    }
    return picked;
  }
  function ensureDQ(p) {
    const d = today();
    if (!p.dq || p.dq.date !== d) p.dq = { date: d, prog: {}, done: {}, games: [] };
    return p.dq;
  }
  function advanceQuests(p, updates, lines = null) {
    const dq = ensureDQ(p), qs = todaysQuests(), news = [];
    for (const q of qs) {
      if (dq.done[q.id] || !(q.id in updates)) continue;
      const val = Math.min(q.target, updates[q.id](dq.prog[q.id] || 0));
      dq.prog[q.id] = val;
      if (val >= q.target) {
        dq.done[q.id] = true;
        if (lines) lines.push([`🎯 ${q.label}`, q.xp]);
        else news.push(...upNews(gain(p, [[`🎯 ${q.label}`, q.xp]])));
        news.push(`🎯 Quest complete: ${q.label} (+${q.xp} XP)`);
      }
    }
    return news;
  }
  // ---------- 📅 Daily three: three games a day on their own daily seed (UTC, the same as the games' seeds), the
  // same pick for everyone who has them open. Finishing all three keeps a day streak going.
  const utcDay = (t = Date.now()) => new Date(t).toISOString().slice(0, 10);
  const dayBefore = (d) => utcDay(Date.parse(d + 'T12:00:00Z') - 864e5);
  const DAILY_XP = 60;
  const dayHash = (s) => { let h = 2166136261; for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619) >>> 0; return h; };
  function pickDaily(day, p, catalog = globalThis.GAME_CATALOG?.games || []) {
    const open = (g) => g.daily && (globalThis.gnAdmin || unlockedGames(p).includes(g.id) || categoryInfo(g.category, p).lvl >= (g.unlockLevel || 1));
    const pool = catalog.filter(open).sort((a, b) => dayHash(day + a.id) - dayHash(day + b.id) || (a.id < b.id ? -1 : 1));
    const picks = [];
    for (const g of pool) if (picks.length < 3 && !picks.some((x) => x.category === g.category)) picks.push(g);
    for (const g of pool) if (picks.length < 3 && !picks.includes(g)) picks.push(g);  // fewer than three categories open
    return picks.map((g) => g.id);
  }
  // today's pick is kept once made, so a game unlocked during the day doesn't swap the list under you
  function ensureDaily(p, day = utcDay()) {
    const d = p.daily ||= { streak: 0, best: 0, lastFull: '' };
    if (d.date !== day || !d.games?.length) Object.assign(d, { date: day, games: pickDaily(day, p), done: [] });
    return d;
  }
  // the streak counts while yesterday (or today) was finished; after a missed day it shows as 0
  const dailyStreak = (d, day = utcDay()) => d.lastFull === day || d.lastFull === dayBefore(day) ? d.streak || 0 : 0;
  // the room's settings put this game on its daily seed
  const dailyOn = (S) => {
    const want = (globalThis.GAME_CATALOG?.games || []).find((g) => g.id === S?.gameId)?.daily;
    return !!want && Object.entries(want).every(([k, v]) => S.settings?.[k] === v);
  };
  function advanceDaily(p, gid, on, lines) {
    if (!on) return [];
    const d = ensureDaily(p);
    if (!d.games.includes(gid) || d.done.includes(gid)) return [];
    d.done.push(gid);
    if (d.done.length < d.games.length) return [`📅 Daily three: ${d.done.length}/${d.games.length} today`];
    d.streak = dailyStreak(d) + 1;
    d.best = Math.max(d.best || 0, d.streak);
    d.lastFull = d.date;
    lines.push([`📅 Daily three done${d.streak > 1 ? ` · 🔥 ${d.streak} days` : ''}`, DAILY_XP]);
    return [`📅 Daily three complete!${d.streak > 1 ? ` 🔥 ${d.streak}-day streak` : ' Come back tomorrow for three more.'}`];
  }
  function daily() {
    const p = get(), before = JSON.stringify(p.daily || null), d = ensureDaily(p);
    if (JSON.stringify(d) !== before) store(KEY, p);
    const next = d.games.find((id) => !d.done.includes(id)) || null;
    return { date: d.date, games: [...d.games], done: [...d.done], next, streak: dailyStreak(d), best: d.best || 0 };
  }
  function onReaction() {
    const p = get();
    const news = advanceQuests(p, { react3: (v) => v + 1 });
    store(KEY, p);
    if (news.length) sync(300);
    return news;
  }

  // Called with every new state. Records each finished game once (by room + finish time) and counts badges
  // earned since the last state. Returns lines worth telling the player (a new star, best or milestone).
  function onState(S) {
    if (!S?.me || !S.players) return [];
    const p = get(), news = [];
    let dirty = false, synced = false;
    // 🏅 badges: the room counts them per evening, so add whatever grew since this room's last snapshot
    const mine = S.players.find((x) => x.id === S.me.id)?.badges || {};
    const snap = p.snap[S.code] || {}, badgeXp = [];
    for (const [k, n] of Object.entries(mine)) {
      if (n <= (snap[k] || 0)) continue;
      const [gid, key] = k.split(':'), b = S.games?.find((g) => g.id === gid)?.badges?.[key];
      const rec = p.badges[k] ||= { n: 0, emo: b?.[0] || '🏅', name: b?.[1] || key, how: b?.[2] || '' };
      const more = n - (snap[k] || 0);
      badgeXp.push([`${rec.emo} ${rec.name}` + (rec.n ? '' : ' (first!)'), (rec.n ? 0 : XP.firstBadge - XP.badge) + more * XP.badge]);
      const cat = globalThis.GAME_CATALOG?.games?.find((g) => g.id === gid)?.category;
      const badgeAmount = badgeXp.at(-1)[1];
      const lastKey = S.history?.length && `${S.code}:${S.history.at(-1).at}`;
      if (S.phase === 'over' && p.last?.key === lastKey) news.push(...gainCategory(p, cat, badgeAmount));
      else if (cat) { const pending = p.pendingCategoryXp ||= {}; pending[cat] = (pending[cat] || 0) + badgeAmount; }
      rec.n += more;
      dirty = synced = true;
    }
    // badge XP joins the next results card (or this one, when the badge lands after the finish)
    if (badgeXp.length) {
      const last0 = S.history?.at(-1), key0 = last0 && `${S.code}:${last0.at}`;
      news.push(...upNews(gain(p, badgeXp)));
      if (S.phase === 'over' && p.last?.key === key0) { p.last.lines.push(...badgeXp); p.last.to = p.xp; }
      else { p.pend = [...(p.pend || []), ...badgeXp].slice(-12); p.pendXp = (p.pendXp || 0) + badgeXp.reduce((s, [, x]) => s + x, 0); }
    }
    if (JSON.stringify(mine) !== JSON.stringify(snap)) {
      p.snap[S.code] = mine;  // also follows a scoreboard reset down to zero
      const codes = Object.keys(p.snap); if (codes.length > 6) delete p.snap[codes[0]];
      dirty = true;
    }
    const last = S.history?.at(-1);
    const key = last && `${S.code}:${last.at}`;
    if (S.phase === 'over' && last && !p.seen.includes(key)) {
      p.seen = [...p.seen, key].slice(-40);
      dirty = true;
      const me = last.players.find((x) => x.id === S.me.id);
      if (me) { news.push(...record(p, last, me, key, dailyOn(S) && last.game === S.gameId)); synced = true; }
    }
    if (dirty) store(KEY, p);
    if (synced) sync();
    return news;
  }
  const upNews = (ups) => ups.map((u) => `🆙 Level ${u[0]}! 🔓 ${u[3]}`);

  const lowerRecord = (kind) => ['lowPoints', 'strokes', 'time'].includes(kind);
  const winRecord = (kind) => kind === 'wins' || kind === 'crew';
  const recordValue = (value, kind) => kind === 'time' ? `${(value / 1000).toFixed(3)} s` :
    `${Number.isInteger(value) ? fmt(value) : value.toLocaleString(undefined, { maximumFractionDigits: 3 })} ${kind === 'strokes' ? (value === 1 ? 'stroke' : 'strokes') : 'pts'}`;
  const recentValue = (b) => winRecord(b.kind) ? b.recent.reduce((sum, row) => sum + row[2], 0) :
    (lowerRecord(b.kind) ? Math.min : Math.max)(...b.recent.map((row) => row[2]));

  function recordBenchmark(p, last, me, key) {
    const rules = last.record;
    if (!rules || rules.kind === 'progress' || me.bot) return null;
    const { kind } = rules;
    const wins = winRecord(kind);
    const value = wins ? Number(me.won) : me.recordScore;
    if (!Number.isFinite(value)) return null;
    const records = p.benchmarks ||= {};
    const b = records[rules.key] ||= { game: last.game, label: rules.label, kind, recent: [] };
    if (b.recent.some(([id]) => id === key)) return null;
    const previous = b.recent.length ? recentValue(b) : null;
    const best = b.best;
    b.recent = [...b.recent, [key, last.at, value]].sort((a, b) => a[1] - b[1] || (a[0] < b[0] ? -1 : 1)).slice(-5);
    const current = wins ? recentValue(b) : value;
    const improves = (target) => target == null || (lowerRecord(kind) ? current < target : current > target);
    const newBest = (!wins || b.recent.length === 5) && improves(best);
    if (newBest) b.best = current;
    const card = rules.daily && Array.isArray(me.recordHoles) ? me.recordHoles : null;
    const bestHoles = b.bestHoles;
    const holeDeltas = card && Array.isArray(bestHoles) && bestHoles.length === card.length
      ? card.map((value, i) => value - bestHoles[i]) : null;
    if (card && (newBest || (!holeDeltas && value === best))) b.bestHoles = card.slice();
    const keys = Object.keys(records);
    if (keys.length > 256) {
      keys.sort((a, b) => records[a].recent.at(-1)[1] - records[b].recent.at(-1)[1] || a.localeCompare(b));
      delete records[keys[0]];
    }
    if (wins) {
      const target = b.best ?? current;
      const possible = b.recent.slice(-4).reduce((sum, row) => sum + row[2], 0) + 1;
      const result = `${current} ${kind === 'crew' ? 'crew wins' : 'wins'} in your last ${b.recent.length}`;
      const goal = b.recent.length < 5 ? 'Play toward your first five-game record.' :
        possible > target ? 'Win the next round for a new five-game best.' :
        possible === target ? 'Win the next round to match your five-game best.' :
        possible > current ? 'Win the next round to improve your recent record.' : `Your five-game best is ${target}.`;
      return { text: `${result}. ${goal}` };
    }
    const next = recentValue(b);
    const gap = previous == null ? '' : recordValue(Math.abs(value - previous), kind);
    const result = previous == null ? 'First mark' : newBest && best != null ? 'New all-time best' :
      value === previous ? 'Matched your recent best' : improves(previous) ? 'New recent best' :
      `${gap} ${lowerRecord(kind) ? 'over' : 'short of'} your recent best`;
    const verb = kind === 'lowPoints' && next === 0 ? 'match' : 'beat';
    return { text: `${result}. Next round, ${verb} ${recordValue(next, kind)}.`, reward: newBest && best != null, holeDeltas };
  }

  function replayGoal(S) {
    const last = S.history?.at(-1);
    const key = last && `${S.code}:${last.at}`;
    const result = get().last;
    return result?.key === key ? result?.goal || '' : '';
  }

  function dailyDeltas(S) {
    const last = S.history?.at(-1);
    const result = get().last;
    return last?.record?.daily && result?.key === `${S.code}:${last.at}` ? result.holeDeltas : null;
  }

  // ♟ Elo for chess (#25): bots have fixed ratings, people bring their own; a quicker K for the first 20 games
  const ELO_START = 1000, ELO_BOT = { easy: 700, normal: 1100, hard: 1500 };
  function rateChess(g, last, me) {
    const foe = last.players.find((x) => x.id !== me.id);
    if (last.players.length !== 2 || !foe || last.low) return null;
    const data = g.data ||= {}, mine = data.elo ?? ELO_START, rated = data.eloGames || 0;
    const theirs = foe.bot ? ELO_BOT[foe.bot] ?? ELO_START : foe.elo ?? ELO_START;
    const score = me.won ? 1 : foe.won ? 0 : 0.5;
    const next = Math.max(100, Math.round(mine + (rated < 20 ? 40 : 20) * (score - 1 / (1 + 10 ** ((theirs - mine) / 400)))));
    Object.assign(data, { elo: next, eloGames: rated + 1 });
    return `♟ Elo ${next} (${next >= mine ? '+' : '−'}${Math.abs(next - mine)} against ${theirs})`;
  }
  const chessElo = () => get().games.chess?.data?.elo ?? ELO_START;

  function record(p, last, me, key = '', isDaily = false) {
    const news = [], gid = last.game, name = `${last.icon} ${last.name}`;
    const before = triedCount(p);
    const g = p.games[gid] ||= { played: 0, wins: 0 };
    // ✨ the XP this game earns, line by line, for the results card
    const lines = [['Finished', XP.finish]];
    if (!g.played) lines.push(['🆕 First play', XP.firstPlay]);
    g.played++; g.lastAt = today();
    const rating = gid === 'chess' ? rateChess(g, last, me) : null;
    if (rating) news.push(rating);
    const humans = last.players.filter((x) => !x.bot), bots = last.players.filter((x) => x.bot);
    if (me.won) {
      g.wins++;
      const weakest = bots.length ? Math.min(...bots.map((x) => Math.max(0, LEVELS.indexOf(x.bot)))) : -1;
      const mult = (weakest >= 0 ? BOT_MULT[weakest] : 1) * (humans.length > 1 ? 1.5 : 1);
      const vs = [weakest >= 0 ? `vs ${LEVEL_NAME[weakest]}` : '', humans.length > 1 ? 'vs people' : ''].filter(Boolean).join(' & ');
      lines.push([`🏆 Win${vs ? ' ' + vs : ''}${mult !== 1 ? ` ×${mult}` : ''}`, Math.round(XP.win * mult)]);
    }
    // personal best: which way is better comes from the game, or from who won (the winner holds the top
    // score, or the bottom one as in Hearts)
    if (!last.record && !last.recordExcluded && typeof me.score === 'number') {
      const scores = last.players.map((x) => x.score).filter((v) => typeof v === 'number');
      const won = last.players.find((x) => x.won);
      if (last.low) g.low = true;
      else if (won && typeof won.score === 'number' && scores.length > 1 && Math.min(...scores) !== Math.max(...scores)) g.low = won.score === Math.min(...scores);
      const better = g.best == null || (g.low ? me.score < g.best : me.score > g.best);
      if (better && g.best != null) { news.push(`📈 Personal best at ${name}: ${fmt(me.score)} (was ${fmt(g.best)})`); lines.push(['📈 Personal best', XP.best]); }
      if (better) g.best = me.score;
    }
    const benchmark = recordBenchmark(p, last, me, key);
    if (benchmark?.reward) lines.push(['📈 Personal best', XP.best]);
    // ★ bot ladder: a win as the only person at the table earns the star for the weakest bot level there
    if (me.won && humans.length === 1 && bots.length) {
      const lvl = Math.min(...bots.map((x) => Math.max(0, LEVELS.indexOf(x.bot))));
      if (lvl + 1 > (g.stars || 0)) {
        const n = lvl + 1 - (g.stars || 0);
        lines.push([`${'★'.repeat(n)} New star${n > 1 ? 's' : ''}`, n * XP.star]);
        g.stars = lvl + 1;
        news.push(`${starText(g.stars)} ${name}: you beat ${LEVEL_NAME[lvl]} bots!` + (lvl < 2 ? ` Try ${LEVEL_NAME[lvl + 1]} next.` : ' Top of the ladder.'));
      }
    }
    const categoryAmount = lines.reduce((sum, [, amount]) => sum + amount, 0) + (last.secs >= 180 ? XP.long : 0);
    const now = triedCount(p);
    if (now > before) {
      const m = MILESTONES().find(([n]) => n === now);
      if (m) { news.push(`${m[1]} ${m[2]}: you've played ${now} different games!`); lines.push([`${m[1]} ${m[2]}`, XP.milestone]); }
    }
    if (last.secs >= 180) lines.push(['⏳ A long game', XP.long]);
    const cat = (globalThis.GAME_CATALOG?.games?.find((x) => x.id === gid) || {}).category;
    const pendingCategory = p.pendingCategoryXp?.[cat] || 0;
    if (p.pendingCategoryXp) delete p.pendingCategoryXp[cat];
    news.push(...gainCategory(p, cat, categoryAmount + pendingCategory));
    const dq = ensureDQ(p);
    if (!dq.games.includes(gid)) dq.games.push(gid);
    const qUpd = {
      play2: () => dq.games.length,
      finish3: (v) => v + 1,
      streak2: (v) => (me.won ? v + 1 : 0),
    };
    if (me.won) qUpd.win1 = (v) => v + 1;
    if (cat === 'party' || cat === 'action') qUpd.party1 = (v) => v + 1;
    if (cat === 'cards' || cat === 'dice') qUpd.cards1 = (v) => v + 1;
    news.push(...advanceQuests(p, qUpd, lines));
    news.push(...advanceDaily(p, gid, isDaily, lines));
    // badges earned during play (already counted in p.xp) go on this card too
    const pend = p.pend || [], pendXp = p.pendXp || 0;
    delete p.pend; delete p.pendXp;
    const from = (p.xp || 0) - pendXp;
    news.push(...upNews(gain(p, lines)));
    p.last = { key, game: gid, from, to: p.xp, lines: [...lines, ...pend], goal: benchmark?.text,
      holeDeltas: benchmark?.holeDeltas ?? undefined };
    return news;
  }

  // ---------- the server mirror: data/profiles/<id>.json, written only with this device's key
  function dev() {
    let d = load('gn.dev');
    if (d?.id && d?.key) return d;
    const bytes = new Uint8Array(26);
    try { crypto.getRandomValues(bytes); } catch { for (let i = 0; i < bytes.length; i++) bytes[i] = (Math.random() * 256) | 0; }
    const hex = [...bytes.slice(0, 8)].map((b) => b.toString(16).padStart(2, '0')).join('');
    const ab = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_';
    d = { id: hex, key: [...bytes.slice(2, 26)].map((b) => ab[b & 63]).join('') };
    store('gn.dev', d);
    return d;
  }
  let syncT = 0, onSynced = null;
  // send the record (debounced); the server keeps the larger of each count and the union of the lists, and the answer
  // replaces the local copy unless something changed meanwhile (then the next sync catches up). Offline: nothing lost.
  function sync(delay = 1500) {
    if (typeof location === 'undefined' || typeof fetch !== 'function') return;
    clearTimeout(syncT);
    syncT = setTimeout(async () => {
      const d = dev(), sent = localStorage.getItem(KEY), was = level();
      try {
        const r = await fetch('/api/profile/put', { method: 'POST', headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ id: d.id, key: d.key, profile: get() }) });
        const j = await r.json();
        if (!r.ok || !j.profile?.games) return;
        if (localStorage.getItem(KEY) !== sent) { sync(); return; }
        store(KEY, j.profile);
        if (level() !== was || sent == null || sent !== JSON.stringify(j.profile)) onSynced?.();
      } catch {}
    }, delay);
  }

  // ---------- ✨ the XP card on the results screen: the bar fills from the old total to the new one, line by line
  let card = null;
  function xpCard(S) {
    const last = S.history?.at(-1), p = get();
    if (!last || !p.last || p.last.key !== `${S.code}:${last.at}`) return null;
    const stamp = `${p.last.key}:${p.last.to}`;
    if (card?.stamp === stamp) return card.node;
    const { from, to, lines } = p.last;
    const box = el('div', 'xp-card'), head = el('div', 'xp-head'), lvlB = el('b', 'xp-lvl'), gainB = el('span', 'xp-gain', `+${to - from} XP`);
    head.append(lvlB, gainB);
    const bar = el('div', 'xp-bar'), fill = el('i'); bar.append(fill);
    const sub = el('small', 'xp-sub'), list = el('ul', 'xp-lines'), up = el('div', 'xp-up');
    up.hidden = true;
    up.addEventListener('animationend', () => { up.style.animation = 'none'; });  // renderOver re-inserts the card: pop once
    box.append(head, bar, sub, list, up);
    const show = (xp) => {
      const L = levelOf(xp);
      lvlB.textContent = `Lv ${L.lvl}`;
      fill.style.width = L.need ? `${(100 * L.into) / L.need}%` : '100%';
      sub.textContent = L.need ? `${L.into} / ${L.need} XP to Lv ${L.lvl + 1}` : 'Top level!';
      return L.lvl;
    };
    const ups = UNLOCKS.filter((u) => u[0] > levelOf(from).lvl && u[0] <= levelOf(to).lvl);
    const reveal = () => {
      const L = levelOf(to);
      up.hidden = !ups.length && L.lvl === levelOf(from).lvl;
      up.textContent = `🆙 Level ${L.lvl}!` + (ups.length ? ' 🔓 ' + ups.map((u) => u[3]).join(', ') : '');
    };
    const rows = lines.map(([t, x]) => { const li = el('li'); li.append(el('span', '', t), el('b', '', `+${x}`)); list.append(li); return li; });
    const motion = typeof motionOK === 'function' ? motionOK() : true;
    if (!motion || typeof requestAnimationFrame !== 'function') {
      show(to); rows.forEach((r) => r.classList.add('in')); reveal();
    } else {
      show(from);
      rows.forEach((r, k) => setTimeout(() => { r.classList.add('in'); if (typeof sfx === 'function') sfx('rise', k * 2); }, 250 + k * 180));
      const t0 = performance.now() + 250, dur = 1200;
      let lvlNow = levelOf(from).lvl;
      const step = (now) => {
        const k = Math.min(1, Math.max(0, (now - t0) / dur)), e = 1 - (1 - k) ** 3;
        const l = show(from + (to - from) * e);
        if (l > lvlNow) { lvlNow = l; levelUp(box, bar); }
        if (k < 1) requestAnimationFrame(step); else { show(to); reveal(); }
      };
      requestAnimationFrame(step);
    }
    card = { stamp, node: box };
    return box;
  }
  // a level-up on the card: the bar flashes and a burst of confetti flies from it (Fx2D on a canvas over the card)
  function levelUp(box, bar) {
    bar.classList.remove('flash'); void bar.offsetWidth; bar.classList.add('flash');
    if (typeof sfx === 'function') sfx('fanfare');
    if (typeof Fx2D === 'undefined' || typeof motionOK === 'function' && !motionOK()) return;
    const cv = el('canvas', 'xp-fx'), w = box.clientWidth || 300, h = 140;
    box.append(cv);
    const r = Fx2D.fit(cv, w, h), fx = Fx2D.create({ cap: 160 }), g = cv.getContext('2d');
    if (!g) { cv.remove(); return; }
    fx.burst(w * r * 0.5, h * r * 0.55, 60, { colors: ['#ffb703', '#ef476f', '#06d6a0', '#8ecae6', '#cc5de8', '#fff'], speed: [120 * r, 380 * r], gravity: 700 * r, size: 6 * r, up: 160 * r });
    fx.ring(w * r * 0.5, h * r * 0.55, { r0: 10 * r, r1: 120 * r, color: '#ffd166', width: 4 * r, life: 0.6 });
    let t = performance.now();
    const loop = (now) => {
      const live = fx.step(Math.min(0.05, (now - t) / 1000)); t = now;
      g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, cv.width, cv.height);
      fx.begin(g); fx.draw(g); fx.end(g);
      if (live && cv.isConnected) requestAnimationFrame(loop); else cv.remove();
    };
    requestAnimationFrame(loop);
  }

  // ---------- the level bar (record sheet header, home screen line)
  function levelBar(p = get(), compact = false) {
    const L = levelOf(p.xp), lk = look(p), box = el('div', compact ? 'lvl-line' : 'lvl-head');
    const badge = el('span', 'lvl-badge', `Lv ${L.lvl}`);
    const txt = el('span', 'lvl-txt');
    txt.append(el('b', '', titleName(lk.title) || (compact ? 'Your level' : 'Level ' + L.lvl)),
      el('small', '', L.need ? `${L.need - L.into} XP to Lv ${L.lvl + 1}` : `${L.xp.toLocaleString()} XP · top level`));
    const bar = el('div', 'xp-bar'), fill = el('i'); fill.style.width = L.need ? `${(100 * L.into) / L.need}%` : '100%'; bar.append(fill);
    txt.append(bar);
    box.append(badge, txt);
    return box;
  }
  // the home screen's compact level line (opens the record)
  function homeLine(btn) {
    if (!btn) return;
    const p = get(), dq = ensureDQ(p), qs = todaysQuests();
    const doneN = qs.filter((q) => dq.done[q.id]).length;
    const pill = el('span', 'dq-pill' + (doneN === qs.length ? ' all' : ''), `🎯 ${doneN}/${qs.length}`);
    btn.replaceChildren(levelBar(p, true), pill);
    btn.title = 'Your level, XP, and nightly quests: open 🏆 My record';
  }
  const setLook = (kind, id) => { const p = get(); p.look = { ...(p.look || {}), [kind]: id }; store(KEY, p); sync(); onLook?.(); };
  let onLook = null;

  // a line for the results card: where you stand on this game's bot ladder (solo tables only)
  function overLine(S) {
    const last = S.history?.at(-1);
    if (!last || !last.players.some((x) => x.id === S.me.id)) return '';
    const humans = last.players.filter((x) => !x.bot);
    if (humans.length !== 1 || humans.length === last.players.length) return '';
    const n = stars(last.game);
    return n >= 3 ? `${starText(3)} ladder complete` : `${starText(n)} — beat ${LEVEL_NAME[n]} bots for the next star`;
  }

  function questBox(p) {
    const dq = ensureDQ(p), qs = todaysQuests();
    const wrap = el('div', 'dq-box');
    const doneN = qs.filter((q) => dq.done[q.id]).length;
    wrap.append(el('h4', '', `🎯 Tonight's Quests (${doneN}/${qs.length})`));
    for (const q of qs) {
      const cur = Math.min(q.target, dq.done[q.id] ? q.target : (dq.prog[q.id] || 0));
      const row = el('div', 'dq-row' + (dq.done[q.id] ? ' done' : ''));
      const left = el('span', 'dq-label', `${q.icon} ${q.label}`);
      const right = el('span', 'dq-prog', dq.done[q.id] ? `✓ +${q.xp} XP` : `${cur}/${q.target} · +${q.xp} XP`);
      row.append(left, right);
      wrap.append(row);
    }
    const d = ensureDaily(p), n = dailyStreak(d);
    const names = d.games.map((id) => { const g = globalThis.GAME_CATALOG?.games?.find((x) => x.id === id); return g ? `${g.icon} ${g.name}` : id; });
    const row = el('div', 'dq-row' + (d.done.length >= d.games.length && d.games.length ? ' done' : ''));
    row.append(el('span', 'dq-label', `📅 Daily three: ${names.join(', ')}`),
      el('span', 'dq-prog', `${d.done.length}/${d.games.length} · 🔥 ${n} day${n === 1 ? '' : 's'}${d.best ? ` (best ${d.best})` : ''} · +${DAILY_XP} XP`));
    wrap.append(row);
    return wrap;
  }
  // the 🏆 My record dialog; `pick(gid)` (home screen only) lets a "not tried yet" chip choose that game
  function show(pick = null) {
    const p = get(), games = Object.entries(p.games).filter(([, g]) => g.played), triedN = triedCount(p);
    const played = games.reduce((s, [, g]) => s + g.played, 0), wins = games.reduce((s, [, g]) => s + g.wins, 0);
    const starSum = games.reduce((s, [, g]) => s + (g.stars || 0), 0);
    const body = el('div', 'record');
    body.append(levelBar(p), questBox(p), unlockTrack(p), lookPickers(p), iconPicker());
    const stat = (big, small) => { const d = el('div', 'rec-stat'); d.append(el('b', '', big), el('small', '', small)); return d; };
    const head = el('div', 'rec-stats');
    head.append(stat(played, 'games'), stat(played ? Math.round((100 * wins) / played) + '%' : '–', `won (${wins})`),
      stat(`${triedN}/${SOLO_GAMES.length}`, 'tried'), stat(`${starSum}★`, `of ${SOLO_GAMES.length * 3}`));
    body.append(head);
    const ms = el('div', 'rec-miles');
    for (const [n, emo, nm] of MILESTONES()) {
      const s = el('span', triedN >= n ? 'got' : '', `${emo} ${nm}`);
      s.title = `Play ${n} different games`;
      ms.append(s);
    }
    body.append(ms);
    const badges = Object.values(p.badges);
    if (badges.length) {
      const shelf = el('div', 'rec-badges');
      for (const b of badges) { const s = el('span', '', b.emo + (b.n > 1 ? `×${b.n}` : '')); s.title = `${b.name}: ${b.how}`; shelf.append(s); }
      body.append(el('h4', '', `🏅 Badges (${badges.length})`), shelf);
    }
    if (games.length) {
      const t = el('table', 'rec-table');
      const hr = el('tr'); for (const h of ['', 'Bots', 'Played', 'Won', 'Historical best']) hr.append(el('th', '', h));
      t.append(hr);
      for (const [gid, g] of games.sort((a, b) => b[1].played - a[1].played)) {
        const tr = el('tr');
        tr.append(el('td', '', label(gid)), el('td', 'rec-stars', starText(g.stars || 0)), el('td', '', g.played), el('td', '', g.wins),
          el('td', '', g.best != null ? fmt(g.best) : ''));
        if (g.data?.elo) tr.lastChild.append(el('div', 'hint', `♟ Elo ${g.data.elo}`));
        const lv = g.data?.levels && Object.values(g.data.levels).reduce((a, b) => a + b, 0);
        if (lv) tr.lastChild.append(el('div', 'hint', `🎯 ${lv}★`));
        t.append(tr);
      }
      body.append(el('h4', '', '🎮 By game'), t);
    } else body.append(el('p', 'hint', 'Finish a game and it shows up here. Win alone against bots to earn ★ stars: Easy, Normal, then Hard.'));
    const benchmarks = Object.values(p.benchmarks || {}).sort((a, b) => b.recent.at(-1)[1] - a.recent.at(-1)[1]);
    if (benchmarks.length) {
      const table = el('table', 'rec-table');
      const head = el('tr');
      for (const heading of ['Game and rules', 'Recent', 'All-time best']) head.append(el('th', '', heading));
      table.append(head);
      for (const b of benchmarks) {
        const row = el('tr'), game = el('td', '', label(b.game));
        const wins = winRecord(b.kind);
        game.append(el('div', 'hint', b.label));
        const recent = wins ? `${recentValue(b)} wins in ${b.recent.length}` : recordValue(recentValue(b), b.kind);
        const best = b.best == null ? '—' : wins ? `${b.best} wins in 5` : recordValue(b.best, b.kind);
        row.append(game, el('td', '', recent), el('td', '', best));
        table.append(row);
      }
      body.append(el('h4', '', 'Personal benchmarks'), table);
    }
    const fresh = SOLO_GAMES.filter(([id]) => !tried(id, p));
    if (fresh.length) {
      body.append(el('h4', '', `🆕 Not tried yet (${fresh.length})`));
      const row = el('div', 'rec-fresh');
      for (const [id, lab] of fresh) {
        const b = el(pick ? 'button' : 'span', 'chip-btn', lab);
        if (pick) b.onclick = () => { ask.close?.(false); pick(id); };
        row.append(b);
      }
      body.append(row);
    }
    const recBox = el('div', 'rec-backup');
    recBox.append(el('h4', '', '💾 Backup & recovery'));
    const recRow = el('div', 'rec-backup-row');
    const expBtn = el('button', 'ghost', '⬇️ Export record');
    expBtn.type = 'button';
    expBtn.onclick = () => {
      const payload = {
        v: 1, exportedAt: new Date().toISOString(), profile: get(), dev: dev(),
        prefs: load('unmask.prefs'), favGames: load('favGames'), icon: load('gn.icon'), name: load('unmask.name'),
      };
      const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
      const a = Object.assign(document.createElement('a'), { href: URL.createObjectURL(blob), download: `game-night-record-${today()}.json` });
      a.click(); URL.revokeObjectURL(a.href);
      toast('Record backup downloaded.');
    };
    const impInput = Object.assign(document.createElement('input'), { type: 'file', accept: 'application/json', hidden: true });
    const impBtn = el('button', 'ghost', '⬆️ Restore record');
    impBtn.type = 'button';
    impBtn.onclick = () => impInput.click();
    impInput.onchange = async () => {
      const file = impInput.files?.[0]; impInput.value = '';
      if (!file) return;
      try {
        const data = JSON.parse(await file.text());
        if (!data?.profile || typeof data.profile.games !== 'object') throw new Error('Invalid backup file.');
        const rp = migrate(data.profile), gCount = Object.values(rp.games || {}).filter((g) => g.played).length;
        const wrap = el('div');
        wrap.append(el('p', '', `Restore record from ${rp.since || 'backup'} (Lv ${level(rp)}, ${gCount} games played, ${Object.keys(rp.badges || {}).length} badges)? This replaces the current device record.`));
        const incPrefs = Object.assign(document.createElement('input'), { type: 'checkbox', checked: true });
        const lab = el('label', 'row-check'); lab.append(incPrefs, ' Also restore preferences, favourites, name & icon');
        wrap.append(lab);
        if (!await ask('', { title: 'Restore record', body: wrap, ok: 'Restore' })) return;
        store(KEY, rp);
        if (data.dev?.id && data.dev?.key) store('gn.dev', data.dev);
        if (incPrefs.checked) {
          if (data.prefs) { store('unmask.prefs', data.prefs); if (typeof prefs !== 'undefined') Object.assign(prefs, data.prefs); if (typeof applyPrefs === 'function') applyPrefs(); }
          if (Array.isArray(data.favGames)) store('favGames', data.favGames);
          if (data.icon !== undefined) store('gn.icon', data.icon);
          if (data.name) store('unmask.name', data.name);
        }
        sync(0);
        toast('Record restored.');
        ask.close?.(false);
        show(pick);
      } catch (err) { toast(err.message || 'Could not read backup file.'); }
    };
    recRow.append(expBtn, impBtn, impInput);
    recBox.append(recRow);
    body.append(recBox);
    body.append(el('p', 'hint', `Kept since ${p.since}, on this device and backed up on the server (device ${dev().id.slice(0, 6)}).`));
    return ask('', { title: '🏆 My record', body, ok: 'Close', cancel: '' });
  }

  // #144 pick your icon: Auto (the face your name gives you), a page of generated faces (🎲 for another page) or an
  // emoji. Kept on this device; app.js sends it to every room you're in.
  const EMOJI = ['🦊', '🐼', '🐸', '🐙', '🦁', '🐯', '🐨', '🐵', '🦄', '🐲', '🐧', '🦉', '🐢', '🦖', '🐝', '🦋', '🐳', '🦈', '🐺', '🐱',
    '🐶', '🐰', '🦝', '🦔', '🍄', '🌵', '🌻', '🍀', '🔥', '⭐', '🌙', '⚡', '🎸', '🎲', '🚀', '👾', '🤖', '👻', '🎃', '🍕'];
  let facePage = 0;
  function iconPicker() {
    const box = el('div', 'icon-box'), cur = load('gn.icon') || '';
    box.append(el('h4', '', '🙂 Your icon'));
    const grid = el('div', 'icon-pick');
    const pickBtn = (val, fill, title) => {
      const b = el('button', val === cur ? 'on' : ''); b.type = 'button'; b.title = title;
      if (typeof fill === 'string') b.textContent = fill; else b.append(fill);
      b.onclick = () => {
        store('gn.icon', val || null);
        grid.querySelectorAll('button').forEach((x) => x.classList.remove('on')); b.classList.add('on');
        if (typeof S !== 'undefined' && S) { iconSentAt = 0; syncIcon(S); }
      };
      return b;
    };
    const auto = pickBtn('', 'Auto', 'The face your name gives you'); auto.classList.add('auto'); grid.append(auto);
    const faces = el('span'); faces.style.display = 'contents';
    const fillFaces = () => {
      faces.innerHTML = '';
      for (let k = 0; k < 12; k++) {
        const val = `f:${facePage * 12 + k}`, f = el('span'); f.innerHTML = faceSVG(avatarFace(val));
        faces.append(pickBtn(val, f.firstChild, 'A face'));
      }
    };
    if (typeof faceSVG === 'function') { fillFaces(); grid.append(faces); }
    const more = el('button', 'auto', '🎲'); more.type = 'button'; more.title = 'More faces';
    more.onclick = () => { facePage = (facePage + 1) % 800; fillFaces(); };
    grid.append(more);
    for (const e of EMOJI) grid.append(pickBtn(e, e, 'Use ' + e));
    box.append(grid);
    // ✨ the packs levels unlock; locked ones show greyed with the level that opens them
    for (const [id, list] of Object.entries(PACKS)) {
      const open = unlocked('pack', id), name = UNLOCKS.find((u) => u[1] === 'pack' && u[2] === id)[3];
      const h = el('div', 'pack-head' + (open ? '' : ' locked'), open ? name : `${name} · ${lockText('pack', id)}`);
      const g2 = el('div', 'icon-pick' + (open ? '' : ' locked'));
      for (const e of list) {
        const b = pickBtn(e, e, open ? 'Use ' + e : `Opens at level ${unlockAt('pack', id)}`);
        if (!open) { b.disabled = true; b.onclick = null; }
        g2.append(b);
      }
      box.append(h, g2);
    }
    return box;
  }
  // the next unlocks, in a strip under the level bar
  function unlockTrack(p) {
    const lvl = level(p), next = UNLOCKS.filter((u) => u[0] > lvl).slice(0, 5);
    const row = el('div', 'unlock-track');
    if (!next.length) { row.append(el('span', 'ut-item got', '👑 Everything unlocked')); return row; }
    for (const [n, kind, , name] of next) {
      const it = el('span', 'ut-item');
      it.append(el('i', '', KIND_ICON[kind]), el('b', '', name), el('small', '', `🔒 Lv ${n}`));
      row.append(it);
    }
    return row;
  }
  // pick your frame, title and card back (locked ones greyed with the level that opens them)
  function lookPickers(p) {
    const box = el('div', 'look-pick'), lk = look(p);
    const picker = (kind, label, cur, onPick, noneLabel = 'None') => {
      const lab = el('label', '', label), sel = el('select');
      if (noneLabel) sel.append(Object.assign(el('option', '', noneLabel), { value: '' }));
      for (const [n, k, id, name] of UNLOCKS) {
        if (k !== kind) continue;
        const o = Object.assign(el('option', '', n > level(p) ? `${name} · 🔒 Lv ${n}` : name), { value: id });
        o.disabled = n > level(p); sel.append(o);
      }
      sel.value = cur || '';
      sel.onchange = () => onPick(sel.value);
      lab.append(sel); box.append(lab);
    };
    picker('frame', '🖼️ Frame', lk.frame, (v) => setLook('frame', v));
    picker('title', '🏷️ Title', lk.title, (v) => setLook('title', v));
    if (typeof prefs !== 'undefined') {
      const base = typeof CARD_BACKS !== 'undefined' ? CARD_BACKS.filter(([k]) => !UNLOCKS.some((u) => u[2] === k && u[1] === 'back')) : [];
      const lab = el('label', '', '🂠 Card back'), sel = el('select');
      for (const [k, name] of base) sel.append(Object.assign(el('option', '', name), { value: k }));
      for (const [n, k, id, name] of UNLOCKS) {
        if (k !== 'back') continue;
        const o = Object.assign(el('option', '', n > level(p) ? `${name} · 🔒 Lv ${n}` : name), { value: id }); o.disabled = n > level(p); sel.append(o);
      }
      sel.value = prefs.cardBack || 'blue';
      sel.onchange = () => { prefs.cardBack = sel.value; store('unmask.prefs', prefs); if (typeof applyPrefs === 'function') applyPrefs(); };
      lab.append(sel); box.append(lab);
    }
    return box;
  }

  // a random game not tried yet, else one with the fewest stars
  const unlockedGames = (p = get()) => Array.isArray(p.unlockedGames) ? p.unlockedGames : [];
  function unlockNextGame(preferGameId = '') {
    const p = get(), games = globalThis.GAME_CATALOG?.games || [];
    const have = new Set(unlockedGames(p));
    const locked = games.filter((g) => !have.has(g.id) && categoryInfo(g.category, p).lvl < (g.unlockLevel || 1));
    if (!locked.length) return null;
    const preferCat = games.find((g) => g.id === preferGameId)?.category;
    locked.sort((a, b) => Number((b.category === preferCat)) - Number((a.category === preferCat)) || (a.unlockLevel || 1) - (b.unlockLevel || 1));
    const pick = locked[0];
    p.unlockedGames = [...have, pick.id];
    store(KEY, p);
    sync(300);
    return pick;
  }
  function suggest() {
    const p = get(), ids = SOLO_GAMES.map(([id]) => id).filter((id) => { const g = globalThis.GAME_CATALOG?.games?.find((x) => x.id === id); return !g || globalThis.gnAdmin || unlockedGames(p).includes(id) || categoryInfo(g.category, p).lvl >= (g.unlockLevel || 1); });
    const fresh = ids.filter((id) => !tried(id, p));
    const pool = fresh.length ? fresh : ids.filter((id) => stars(id, p) === Math.min(...ids.map((i) => stars(i, p))));
    return pool[Math.floor(Math.random() * pool.length)];
  }

  // "new" tags only mean something once a few games have been tried
  const showNew = () => triedCount() >= 3;
  // per-game extras a game keeps on this device (Prism Pop: 🎯 level stars, XP, board theme)
  const best = (gid, rules) => rules ? get().benchmarks?.[rules.key]?.best ?? null : get().games[gid]?.best ?? null;
  const bestLabel = (gid, rules) => {
    const profile = get();
    const benchmark = rules ? profile.benchmarks?.[rules.key] : null;
    if (benchmark?.best != null) return recordValue(benchmark.best, benchmark.kind);
    const gameBest = profile.games?.[gid]?.best;
    return gameBest == null ? '' : recordValue(gameBest, profile.games?.[gid]?.low ? 'lowPoints' : 'points');
  };
  const gameData = (gid) => ({ ...(get().games[gid]?.data || {}) });
  function saveGameData(gid, data) { const p = get(); (p.games[gid] ||= { played: 0, wins: 0 }).data = data; store(KEY, p); }
  function saveLessonProgress(progress) {
    const p = get();
    (p.games.keyclash ||= { played: 0, wins: 0 }).data = {
      ...(p.games.keyclash.data || {}), lessons: progress,
    };
    store(KEY, p);
    sync(300);
  }

  // for the picker's sorts (#98): how often, and when last, this device finished a game
  const played = (gid) => get().games[gid]?.played || 0;
  const lastAt = (gid) => get().games[gid]?.lastAt || '';

  return { daily, dailyOn, pickDaily, chessElo, onState, onReaction, replayGoal, dailyDeltas, formatBenchmark: recordValue, overLine, show, suggest, stars, tried, starText, showNew, best, bestLabel, gameData, saveGameData, played, lastAt,
    xpCard, homeLine, iconPicker, look, level, levelOf, xpFor, categoryLevels, categoryInfo, unlockedGames, unlockNextGame, unlocked, unlockAt, titleName, lockText, sync, dev, migrate, UNLOCKS, PACKS,
    saveLessonProgress,
    set onSynced(f) { onSynced = f; }, set onLook(f) { onLook = f; } };
})();
