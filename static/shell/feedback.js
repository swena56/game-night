// Client error ring buffer and bug/suggestion reporting dialog.
const recentErrors = [];
function noteError(message, where) {
  if (/ResizeObserver loop/.test(String(message))) return;   // harmless browser noise, not a bug (#138)
  recentErrors.push({ message: String(message).slice(0, 200), where, at: new Date().toISOString() });
  if (recentErrors.length > 5) recentErrors.shift();
}
addEventListener('error', (e) => noteError(e.message, `${(e.filename || '').split('/').pop()}:${e.lineno || '?'}`));
addEventListener('unhandledrejection', (e) => noteError(e.reason?.message || e.reason, 'promise'));

function reportContext() {
  const ctx = {
    screen: `${innerWidth}×${innerHeight}`, userAgent: navigator.userAgent.slice(0, 200),
    view: replay ? 'replay' : ['home', 'lobby', 'game'].find((id) => !$('#' + id).hidden),
    errors: recentErrors,
  };
  if (S) {  // never the seat token or player id
    Object.assign(ctx, {
      room: S.code, game: S.gameId, phase: S.phase, settings: S.settings, players: S.players.length,
      bots: S.players.filter((p) => p.bot).map((p) => p.bot),
      me: { spectator: S.me.spectator, eliminated: S.me.eliminated, myTurn: S.turn === S.me.id },
      recentLog: S.log.slice(-5).map((e) => e.text),
    });
  }
  return ctx;
}

// ⏸ writing a report takes a while, so a game that can be paused (one human, against bots) waits for it. The
// returned function lets it run again, and does nothing if the game was already paused before.
function holdGame() {
  if (!(S?.phase === 'playing' && S.canPause && !S.paused && !replay)) return async () => {};
  const seat = session, held = act('pause').then(() => true, () => false);
  return async () => { if (await held && session === seat) quiet(act('resume')); };
}

// Unsent text survives closing the dialog (backdrop, Cancel, Esc, even a reload) and comes back the next time it
// opens; a report the server accepts clears it.
const DRAFT_KEY = 'feedbackDraft';
const saveDraft = (text, kind) => store(DRAFT_KEY, text.trim() ? { text, kind } : null);

async function reportDialog(kind = 'bug') {
  const release = holdGame();
  const saved = load(DRAFT_KEY);
  const draft = typeof saved?.text === 'string' ? saved.text : '';
  if (draft && (saved.kind === 'bug' || saved.kind === 'idea')) kind = saved.kind;
  try { await reportForm(kind, { draft }); } finally { release(); }
}

function formatRetryWait(secs) {
  const s = Math.max(0, Math.ceil(secs));
  if (s < 60) return `${s}s`;
  const m = Math.floor(s / 60), rem = s % 60;
  return rem ? `${m}m ${rem}s` : `${m}m`;
}

function newFeedbackRequestId() {
  try {
    const bytes = new Uint8Array(16);
    globalThis.crypto.getRandomValues(bytes);
    return Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
  } catch { return null; } // older browsers still send feedback without retry deduplication
}

async function reportForm(kind, retry = {}) {
  const {
    draft = '', includeDetails = true, endorsed = false,
    game = S && gameInfo(), gameContext = game ? reportContext() : null,
    errorMsg = '', retryAt = 0,
  } = retry;
  const body = el('div', 'report');
  let statusNotice = null;
  if (errorMsg || retryAt > Date.now()) {
    statusNotice = el('p', 'hint left', errorMsg);
    statusNotice.setAttribute('role', 'status');
    statusNotice.style.color = 'var(--danger)';
  }
  const kinds = el('div', 'seg');
  for (const [value, label] of [['bug', '🐞 Bug'], ['idea', '💡 Suggestion']]) {
    const lab = el('label', 'seg-opt');
    const r = el('input'); r.type = 'radio'; r.name = 'reportKind'; r.value = value; r.checked = value === kind;
    lab.append(r, label); kinds.append(lab);
  }
  const text = el('textarea'); text.id = 'reportText'; text.maxLength = 2000; text.rows = 5; text.value = draft;
  const placeholder = () => (body.querySelector('input[name=reportKind]:checked').value === 'bug'
    ? 'What happened, and what did you expect? Which game?' : 'What would make Game Night more fun?');
  const textLabel = el('label', '', 'Describe your feedback'); textLabel.htmlFor = 'reportText';
  const count = el('p', 'hint left'); count.id = 'reportCount';
  text.setAttribute('aria-describedby', 'reportPrompt reportCount');
  const prompt = el('p', 'hint left'); prompt.id = 'reportPrompt';
  const updateTextHelp = () => {
    prompt.textContent = body.querySelector('input[name=reportKind]:checked').value === 'bug'
      ? 'Describe what happened, what you expected, and how to reproduce it.'
      : 'Describe your idea and how it would make the game more fun.';
    count.textContent = `${text.value.length} / 2000 characters`;
  };
  const kindNow = () => body.querySelector('input[name=reportKind]:checked').value;
  text.oninput = () => { updateTextHelp(); saveDraft(text.value, kindNow()); };
  const details = el('label', 'check');
  const include = el('input'); include.type = 'checkbox'; include.checked = includeDetails; include.id = 'reportDetails';
  details.append(include, 'Include technical details');
  const peek = el('button', 'ghost-btn', 'What’s included?'); peek.type = 'button';
  const pre = el('pre', 'report-pre'); pre.hidden = true;
  const perfect = el('input'); perfect.type = 'checkbox'; perfect.id = 'reportPerfect'; perfect.checked = endorsed;
  const context = () => perfect.checked ? gameContext : reportContext();
  const baseGameId = () => (perfect.checked ? game?.id : S?.gameId) || null;
  const payloadContext = () => {
    if (include.checked) return context();
    const id = baseGameId();
    return id ? { game: id } : {};
  };
  peek.onclick = () => { pre.textContent = JSON.stringify(payloadContext(), null, 2); pre.hidden = !pre.hidden; };
  include.onchange = () => { if (!pre.hidden) pre.textContent = JSON.stringify(payloadContext(), null, 2); };
  const perfectRow = el('label', 'check'); perfectRow.append(perfect, `👍 ${game?.name || 'This game'} is perfect, nothing to fix`);
  perfectRow.hidden = !game;
  perfect.onchange = () => {
    text.disabled = perfect.checked; kinds.hidden = perfect.checked;
    if (!pre.hidden) pre.textContent = JSON.stringify(payloadContext(), null, 2);
  };
  perfect.onchange();
  if (statusNotice) body.append(statusNotice);
  body.append(kinds, perfectRow, textLabel, prompt, text, count, details,
    el('p', 'hint left', 'Technical details can include game settings, recent game events, browser information and recent errors.'), peek, pre,
    el('p', 'hint left', 'Sent to whoever runs this Game Night server, along with your name.'));
  kinds.onchange = () => { text.placeholder = placeholder(); updateTextHelp(); saveDraft(text.value, kindNow()); };
  text.placeholder = placeholder(); updateTextHelp();
  // (#251) on a touch screen, leave the box unfocused: focus set by a timer often comes without the keyboard, and a tap
  // on an already-focused box may not bring it up. The player's own tap does.
  if (!matchMedia('(pointer: coarse)').matches) setTimeout(() => (perfect.checked ? perfect : text).focus(), 50);

  const askPromise = ask('', { title: 'Report a bug or suggest an idea', body, ok: 'Send' });
  let retryTimer = 0;
  if (retryAt > Date.now() && statusNotice) {
    const okBtn = $('#modalOk');
    const atTime = new Date(retryAt).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
    const tick = () => {
      const rem = Math.ceil((retryAt - Date.now()) / 1000);
      if (rem > 0) {
        statusNotice.textContent = `Too many reports sent. Try again in ${formatRetryWait(rem)} (at ${atTime}).`;
        okBtn.disabled = true;
        okBtn.textContent = `Send (${formatRetryWait(rem)})`;
      } else {
        clearInterval(retryTimer);
        retryTimer = 0;
        statusNotice.textContent = 'You can try sending again now.';
        statusNotice.style.color = 'var(--ok)';
        okBtn.disabled = false;
        okBtn.textContent = 'Send';
      }
    };
    tick();
    retryTimer = setInterval(tick, 1000);
  }
  const confirmed = await askPromise;
  if (retryTimer) clearInterval(retryTimer);
  if (!confirmed) return;
  const selected = body.querySelector('input[name=reportKind]:checked').value;
  const chosen = perfect.checked ? 'idea' : selected;
  const note = perfect.checked ? `👍 Perfect as is: ${game.name}` : text.value;
  const submittedName = S?.me.name || $('#name').value;
  const submittedContext = payloadContext();
  const fingerprint = JSON.stringify([chosen, note.trim(), submittedName, submittedContext]);
  const requestId = retry.sentFingerprint && retry.sentFingerprint === fingerprint
    ? retry.requestId : newFeedbackRequestId();
  const reopen = (extra = {}) => reportForm(selected, {
    draft: text.value, includeDetails: include.checked, endorsed: perfect.checked, game, gameContext,
    requestId, sentFingerprint: fingerprint, ...extra,
  });
  if (note.trim().length < 5) {
    toast('Please describe it in a few words.');
    return reopen({ errorMsg: 'Please describe it in a few words.' });
  }
  const gameId = baseGameId();
  let res;
  try {
    res = await api('/api/feedback', {
      kind: chosen, text: note, name: submittedName,
      context: submittedContext, ...(requestId && { request_id: requestId }),
    });
  } catch (e) {
    const retryAfter = e.retryAfter || 0;
    const nextRetryAt = retryAfter > 0 ? Date.now() + retryAfter * 1000 : 0;
    const msg = retryAfter > 0
      ? `Too many reports sent. Try again in ${formatRetryWait(retryAfter)}.`
      : e.message;
    toast(msg);
    return reopen({ errorMsg: msg, retryAt: nextRetryAt });
  }
  store(DRAFT_KEY, null);
  // The server accepted the report. Local progress is optional and must not
  // make a successful submission look like a failed one that needs resending.
  let unlocked = null;
  try {
    if (gameId) store('feedbackGames', [...new Set([...(load('feedbackGames') || []), gameId])]);
    unlocked = Profile.unlockNextGame(gameId);
    if (unlocked) {
      if (S) quiet(act('category_progress', { levels: Profile.categoryLevels(), unlockedGames: Profile.unlockedGames() }));
      if (typeof fillSoloGames === 'function') fillSoloGames();
    }
    if (S?.phase === 'lobby' && !$('#lobby').hidden) renderLobby();
  } catch (e) {
    console.warn('Feedback was sent, but local progress could not be updated.', e);
  }
  const baseMsg = `Thanks! ${perfect.checked ? 'Your thumbs-up' : chosen === 'bug' ? 'Bug report' : 'Suggestion'} #${res.id} sent.`;
  toast(unlocked ? `${baseMsg} 🔓 Unlocked ${unlocked.icon} ${unlocked.name}!` : baseMsg);
}
