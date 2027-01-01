// The host of Lucky Letters: Lou Vowell, a drawn character with a caption under the wheel; the title sequence; the card
// that opens a round; and what the computer contestants mutter at their podiums. All of it plays on top of the game and
// never holds it up: nothing here can be pressed by accident, and a spin or a tap clears it away.
// Lines are picked by the event's number, so everyone at the table reads the same one, and none comes back for a while.
const LuckyHost = (() => {
  let intro = null, cards = 0, root = null, box = null, hush = 0, lastAt = 0, titleTill = 0, timers = [], recent = [];
  const later = (ms, fn) => { const t = setTimeout(fn, ms); timers.push(t); return t; };
  const opts = { on: true, voice: false };
  try { Object.assign(opts, JSON.parse(localStorage.getItem('lk.host') || '{}')); } catch {}
  const save = () => { try { localStorage.setItem('lk.host', JSON.stringify(opts)); } catch {} };
  const num = (n) => Number(n || 0).toLocaleString(), list = (a) => (a.length < 2 ? a.join('') : `${a.slice(0, -1).join(', ')} and ${a.at(-1)}`);

  // Lou: a silver quiff, a violet dinner jacket, a gold bow tie and never without the microphone
  const LOU = `<svg viewBox="0 0 100 100" aria-hidden="true"><path d="M6 102c1-20 18-29 44-29s43 9 44 29Z" fill="#6a2fd6"/><path d="M38 74l12 26 12-26-12-5Z" fill="#fff"/><path d="M38 73 25 78l19 24h6ZM62 73l13 5-19 24h-6Z" fill="#4a1fa3"/>
    <path d="M50 79l-12-6v13ZM50 79l12-6v13Z" fill="#ffd166"/><circle cx="50" cy="79.500" r="3" fill="#c98a24"/><path d="M42 58h16v13q-8 7-16 0Z" fill="#b87a50"/><path d="M29 40c0-17 9-25 21-25s21 8 21 25c0 16-9 27-21 27S29 56 29 40Z" fill="#d99b6c"/>
    <circle cx="28.500" cy="44" r="4.500" fill="#d99b6c"/><circle cx="71.500" cy="44" r="4.500" fill="#d99b6c"/><path d="M26 39c-4-20 8-33 27-33 14 0 26 7 24 20-1 5-3 9-4 13-2-9-7-13-15-13-10 0-17-5-22 1-4 4-7 7-10 12Z" fill="#e9ecf7"/><path d="M37 14c9-7 25-6 34 4-9-5-22-6-34-4Z" fill="#b9c2e0"/>
    <g class="lou-eyes"><ellipse cx="41" cy="42" rx="2.800" ry="3.600" fill="#1d1233"/><ellipse cx="59" cy="42" rx="2.800" ry="3.600" fill="#1d1233"/><circle cx="42" cy="40.800" r="1" fill="#fff"/><circle cx="60" cy="40.800" r="1" fill="#fff"/></g>
    <path d="M36 35q5-4 10-1M54 34q5-3 10 1" fill="none" stroke="#9aa3c4" stroke-width="2.400" stroke-linecap="round"/><path d="M50 43q3 6-1 8" fill="none" stroke="#b87a50" stroke-width="1.800" stroke-linecap="round"/><path class="lou-mouth" d="M41 55q9 4 18 0-2 8-9 8t-9-8Z" fill="#7a1734"/><path d="M43 56q7 2.500 14 0l-1 2q-6 2-12 0Z" fill="#fff"/>
    <g class="lou-mic"><rect x="77" y="74" width="7" height="24" rx="3" fill="#20164a"/><circle cx="80.500" cy="70" r="7.500" fill="#cdd3e8"/><path d="M73 71h15v3H73Z" fill="#ffd166"/></g></svg>`;

  // ---------- what Lou says. {p} the contestant, {n} an amount, {c} the category, {o} the other one, {x} a letter
  const LINES = {
    welcome: ['Welcome to Lucky Letters! At the podiums tonight: {all}.', 'Good evening! Please welcome {all}!', 'It\'s show time! Our contestants: {all}.', 'Hello and welcome! {all}, take your places.'],
    tossup: ['Hands on the buzzers. The category is {c}.', 'Solve it and the first spin is yours: {c}.', 'We start with a Toss-Up. Think {c}.'],
    classic: ['The category is {c}. The wheel is yours, {p}.', '{c} it is. Over to you, {p}.', '{p} starts us off. We\'re looking for something in {c}.', 'A fresh board, and the category is {c}.'],
    jackpot: ['There\'s a pot on the table, and it only goes up. {c}!', 'The longer you play, the fatter the pot. The category: {c}.', 'Jackpot time! Whoever solves this one takes the lot.'],
    mystery: ['Mystery wedges are on the wheel. How are your nerves?', 'Some wedges have a secret tonight. The category is {c}.'],
    speed: ['One spin for the value, then it\'s all letters. Keep up!', 'Quick now! One letter each, and vowels are on the house.'],
    prize: ['Solve this and you go home with {prize}!', 'On the table tonight: {prize}.', 'Somebody is about to win {prize}. The category is {c}.'],
    stakes: ['Big money, and two Bankrupts. Mind where you land!', 'High stakes! This wheel gives with one hand and takes with the other.'],
    race: ['No wheel this time. The board fills itself in, and the prize is falling!', 'The clock is running, and it costs money. First one in!'],
    bonus: ['One player, one wheel, one last puzzle. Good luck, {p}!', 'The stage is all yours, {p}. Spin for the big prize!', 'You\'ve won the show, {p}. Now for the cherry on top.'],
    vote: ['Your turn to choose: which category next?', 'What are we in the mood for? Cast your votes.'],
    buzz: ['{p} is in! What is it?', '{p}, we need an answer.', 'That was quick! {p}?'],
    late: ['Oh, {p}… the words were right there.', 'Time! That happens to the best of us, {p}.'],
    nobody: ['That one beat everybody. A tricky board!', 'Nobody saw that one coming.', 'The board wins that round.'],
    bust: ['Ouch! {n} gone, just like that.', 'The wheel giveth, and the wheel taketh away {n}.', 'Oh no, {p}! That stings.', 'And there goes {n}.'],
    bust0: ['Bankrupt! At least there was nothing to lose.', 'Bankrupt, but {p} had empty pockets anyway.', 'Lucky, in a way: the bank was empty.'],
    busttrip: ['Bankrupt! And there goes the vacation.', 'Unpack the suitcase, {p}. The vacation card is gone.'],
    nearbust: ['Too close for comfort! Bankrupt was one peg away.', 'Did you see that, {p}? Right next door to Bankrupt.', 'Phew! That peg just saved {p}.'],
    nearjackpot: ['Oh! One peg from the Jackpot.', 'So close! The Jackpot was right next door, {p}.'],
    neartop: ['{n} was one peg away! Never mind, {p}.', 'Ooh, so near to the {n}!'],
    skip: ['Skip! Hold that thought, {p}.', 'A Skip. Bad luck, {p}.'],
    jackpotwedge: ['The Jackpot wedge! One right letter wins {n}…', 'It\'s on the Jackpot! Deep breath, {p}.'],
    jackpotwin: ['THE JACKPOT! {p} takes {n}!', 'Would you believe it? {n} for {p}!', 'That\'s the big one! Well played, {p}.'],
    trip: ['{p} picks up a vacation card. Solve it and start packing!', 'Get the suitcase out, {p}. Now you only have to solve it.'],
    ticket: ['A Free Spin for {p}! A letter first, and then the wheel again.', 'Call a letter, {p}. Right or wrong, you spin again.'],
    saved: ['And that\'s what the ticket is for!', 'Saved! {p} stays at the wheel.'],
    many: ['{x}, {k} of them! What a call.', '{x} comes up {k} times! The board loves {p}.', 'Look at that: {k} {x}\'s!'],
    hot: ['Three in a row! {p} is on fire.', '{p} can\'t miss tonight.'],
    miss: ['No {x}, I\'m afraid.', 'There\'s no {x} up there.', 'Not a single {x}, {p}.', 'A good idea, but no {x}.'],
    again: ['{x} has been called already, {p}. Eyes on the board!'],
    mysterywin: ['The mystery pays {n}! {p} can breathe again.', 'Nerves of steel! {n} for {p}.'],
    mysterylose: ['And the mystery bites. Oh dear.', 'That\'s why they call it a mystery.'],
    mysterytake: ['Sensible! {p} takes the sure thing.', 'A bird in the hand. {n} for {p}.'],
    attempt: ['{p} wants to solve! Quiet, please.', 'Is this it? {p} is going for it…', 'Shh… {p} thinks this is the one.'],
    wrong: ['Not this time, {p}.', 'So close! Or maybe not. The puzzle is still open.', 'A brave try. That isn\'t it.'],
    solve: ['That\'s it! {p} solves it for {n}.', 'Correct! {n} for {p}.', '{p} has it! {n} in the bank.', 'Yes! The board is complete, and {p} is {n} richer.', 'Beautifully done, {p}. {n}!'],
    solvetoss: ['{p} is first! {n}, and the first spin.', 'Fast fingers! {n} and the wheel go to {p}.'],
    solvemind: ['With half the board dark! Are you reading my cards, {p}?', 'How did you see that, {p}? Mind-reading pays extra.'],
    solverun: ['That\'s {k} in a row for {p}. Can anyone stop this?', '{k} puzzles running! {p} is on a roll.'],
    solveback: ['Bankrupt one minute, a winner the next. What a comeback, {p}!', 'From nothing to {n}. Never count {p} out!'],
    solvebig: ['{n} in a single puzzle! That\'s one for the scrapbook.', 'Somebody call the bank: {n} for {p}!'],
    solveprize: ['{p} wins {prize}! And {n} all told.', 'Congratulations, {p}: {prize} is yours!'],
    final: ['Final Wager! How sure are you?'],
    grand: ['The Grand Finale! One answer each, and the sooner the better.', 'Everybody plays this one. The category is {c}.'],
    wager: ['One last puzzle, and you decide what it\'s worth.', 'How well do you know {c}? Put your money where your mouth is.'],
    answers: ['The pens are down. Here\'s who had it.', 'Let\'s see what you wrote…'],
    results: ['{p} wins the show! And we\'re not finished yet…', 'Tonight\'s winner is {p}! One puzzle left to play for.'],
    bonusprize: ['{n} on the line. Three consonants and a vowel, please.', 'You\'re playing for {n}, {p}. Three consonants and a vowel.'],
    bonuswild: ['{n} on the line. Three consonants, a vowel, and one more letter for the Wild!', 'You\'re playing for {n}, {p}. That Wild gives you an extra letter.'],
    bonusletters: ['Thirty seconds. Talk to me!', 'Thirty seconds on the clock. Go!'],
    bonuswon: ['UNBELIEVABLE! {p} wins {n}!', '{p} did it! {n}! What a finish!'],
    bonuslost: ['Not this time. But {p} is still tonight\'s winner.', 'That was a mean one. {p} still wins the show!'],
    over: ['That\'s our show! {p} wins. Good night, everybody!', 'What a night! Congratulations, {p}. See you next time!', '{p} takes the crown. Thanks for playing!'],
    teamwin: ['Congratulations, {p}! You win as a team. Good night, everybody!'],
    teambonus: ['{p} plays the Bonus Round for the winning team!'],
    overback: ['From last place to first! {p} wins it in the final puzzle!'],
    overtie: ['A tie! We\'ll have to do this again.', 'Nothing between them! What a finish.'],
  };
  function line(key, seed, v = {}) {
    const all = LINES[key]; if (!all) return '';
    const fits = all.filter((t) => [...t.matchAll(/\{(\w+)\}/g)].every(([, k]) => v[k] != null && v[k] !== '')), fresh = fits.filter((t) => !recent.includes(t)), from = fresh.length ? fresh : fits;
    if (!from.length) return '';
    const t = from[(seed * 7919) % from.length]; recent = [...recent, t].slice(-40);
    return t.replace(/\{(\w+)\}/g, (_, k) => v[k]);
  }
  // say something: the important lines cut in, the others wait their turn or stay unsaid
  function say(text, { ms = 0, weight = 1 } = {}) {
    if (!text || !box || !opts.on) return;
    const t = performance.now();
    if (weight < 2 && t - lastAt < 3200) return;
    lastAt = t; clearTimeout(hush);
    box.querySelector('span').textContent = text; box.hidden = false;
    box.classList.remove('in'); void box.offsetWidth; box.classList.add('in');
    hush = setTimeout(quiet, ms || Math.min(5200, 1700 + text.length * 42));
    if (opts.voice) speak(text);
  }
  function quiet() { if (box) { box.classList.remove('in'); box.hidden = true; } }
  // read aloud, if the device has a voice of its own (one that needs the internet would send the words away)
  const voices = () => { try { return speechSynthesis.getVoices().filter((v) => v.localService && /^en/i.test(v.lang)); } catch { return []; } };
  function speak(text) {
    const v = voices(); if (!v.length || !Snd.on() || !(LuckySound.mix.fx > 0)) return;
    try { speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(text); u.voice = v.find((x) => /GB/i.test(x.lang)) || v[0]; u.rate = 1.08; u.volume = LuckySound.mix.fx; speechSynthesis.speak(u); } catch {}
  }

  // ---------- an event, as Lou sees it
  function event(e, c) {
    const { L, name } = c, p = e.p != null && !Array.isArray(e.p) ? name(e.p) : '', seed = e.id + (L.gameNo || 0) * 31, v = { p, n: e.n ? num(e.n) : '', c: L.category, x: e.ch, o: e.of ? name(e.of) : '', prize: L.prize?.[2] || '' };
    const go = (key, o) => say(line(key, seed, { ...v, ...o }), o);
    mutter(e, c, seed);
    if (['spin', 'letter', 'miss', 'buzz'].includes(e.k)) clearCard(); else if (e.k === 'reveal') { titleTill = 0; root?.querySelector('.lk-title')?.remove(); }   // letters are turning: nothing may cover the board
    if (L.mode === 'classic' && !['solve', 'over', 'bust'].includes(e.k)) return;   // the original game has a quieter host
    switch (e.k) {
      case 'show': return go('welcome', { all: list(L.seats.map((id) => (L.cast?.[id] ? `${name(id)} ${L.cast[id][0].replace(/^The/, 'the')}` : name(id)))), weight: 3, ms: 3300 });
      case 'vote': return go('vote', { weight: 2 });
      case 'round': { const id = e.kind === 'bonus' ? L.bonus?.p : e.first ?? c.S.turn; quiet(); intro = () => go(LINES[e.kind] ? e.kind : 'classic', { p: id ? name(id) : '', weight: 2 }); return; }   // said when the round's card has gone
      case 'buzz': return go('buzz', { weight: 2, ms: 1700 });
      case 'late': return go('late', { weight: 2 });
      case 'nobody': return go('nobody', { weight: 3 });
      case 'land': return e.w === 'jackpot' ? go('jackpotwedge', { n: num(L.jackpot), weight: 2 }) : undefined;
      case 'bust': return go(e.trip ? 'busttrip' : e.n ? 'bust' : 'bust0', { weight: 3 });
      case 'skip': return go('skip');
      case 'ticket': return go('ticket');
      case 'saved': return go('saved', { weight: 2 });
      case 'letter':
        if (e.jackpot) return go('jackpotwin', { n: num(e.gain), weight: 3 });
        if (e.trip) return go('trip', { weight: 2 });
        return e.n >= 3 && !['wild', 'peek'].includes(e.how) ? go('many', { k: ['', '', '', 'three', 'four', 'five', 'six', 'seven'][e.n] || e.n, weight: 2 }) : undefined;
      case 'hot': return go('hot', { weight: 2 });
      case 'miss': return e.again ? go('again', { weight: 2 }) : seed % 3 === 0 ? go('miss') : undefined;
      case 'mystery': return go(`mystery${e.step}`, { weight: 2 });
      case 'attempt': return go('attempt', { weight: 2, ms: 2400 });
      case 'wrong': return go('wrong', { weight: 2 });
      case 'solve': {
        const o = { weight: 3, ms: 4200, k: e.run }, prize = e.prizes?.length ? (L.prize?.[2] || L.trips?.[e.p]?.[1]) : '';
        return go(e.kind === 'tossup' ? 'solvetoss' : e.back ? 'solveback' : prize ? 'solveprize' : e.run >= 2 ? 'solverun' : e.mind ? 'solvemind' : e.n >= 4000 ? 'solvebig' : 'solve', prize ? { ...o, prize } : o);
      }
      case 'final': return go('final', { weight: 2 });
      case 'grand': return go('answers', { weight: 3 });
      case 'results': return go(L.bonus?.team ? 'teambonus' : 'results', { weight: 3, ms: 3600 });
      case 'bonus': return go(e.step === 'prize' && L.bonus?.need?.[2] ? 'bonuswild' : `bonus${e.step}`, { weight: 3, ms: e.step === 'letters' ? 1800 : 0 });
      case 'over': { const ids = [e.p].flat().filter(Boolean); const [at, end] = c.signOff || [1200, 6200]; return later(at, () => go(ids.length > 1 ? 'teamwin' : ids.length ? (e.back ? 'overback' : 'over') : 'overtie', { p: list(ids.map(name)), weight: 3, ms: Math.max(1800, end - at - 200) })); }
    }
  }

  // ---------- the computer contestants, each in their own way. Seldom, and only about what everyone can see
  const TALK = {
    Robo: { spin: ['Odds: acceptable.', 'Calculating… spin.'], hit: ['As predicted.', 'Statistically sound.'], miss: ['Recalculating.', 'An outlier.'], bust: ['Improbable. Yet here we are.', 'Does not compute.'], solve: ['Q.E.D.', '100% certain.'], lose: ['Noted for next time.'] },
    Beep: { spin: ['Full power!', 'Big money or bust!'], hit: ['Woo-hoo!', 'Too easy!'], miss: ['Worth it.', 'No regrets!'], bust: ['Again! Again!', 'Ha! What a ride.'], solve: ['Never in doubt!', 'BOOM!'], lose: ['I was about to say that!'] },
    Sprocket: { spin: ['Let\'s see how this works.', 'A little oil on that axle…'], hit: ['It fits!', 'Click. Lovely.'], miss: ['Back to the workbench.', 'Wrong screw.'], bust: ['I can fix that.', 'Something came loose.'], solve: ['All the pieces fit!', 'Built it myself.'], lose: ['Fine craftsmanship, that.'] },
    Nova: { spin: ['Watch this!', 'Cameras on me, please.'], hit: ['Naturally.', 'You may applaud.'], miss: ['The light was in my eyes.', 'Edit that out.'], bust: ['We\'ll do another take.', 'My agent will hear of this.'], solve: ['Autographs later!', 'And that\'s a star turn.'], lose: ['Beginner\'s luck.'] },
    Bolt: { spin: ['Go go go!', 'No time to lose.'], hit: ['Next!', 'Quick and clean.'], miss: ['Too hasty.', 'Whoops. Next!'], bust: ['Fast in, fast out.', 'Didn\'t see that wall.'], solve: ['New record!', 'Done. What\'s next?'], lose: ['I blinked!'] },
    Pixel: { spin: ['If I must…', 'I read about wheels once.'], hit: ['Chapter and verse.', 'I knew I\'d read that.'], miss: ['Hm. Different edition.', 'I must look that up.'], bust: ['Plot twist.', 'A sad chapter.'], solve: ['The end!', 'A classic.'], lose: ['A fine story, well told.'] },
  };
  function mutter(e, { L, bubble, name, quick }, seed) {
    if (quick || L.mode === 'classic') return;
    const kind = { spin: 'spin', miss: 'miss', bust: 'bust', solve: 'solve', letter: 'hit' }[e.k]; if (!kind) return;
    const chance = { spin: 4, letter: 4, miss: 3, bust: 1, solve: 1 }[e.k];
    const tell = (id, k) => { const t = L.cast?.[id] && TALK[name(id)]?.[k]; if (t) bubble(id, t[seed % t.length]); };
    if (seed % chance === 0) tell(e.p, kind);
    if (e.k === 'solve') { const rival = L.seats.filter((id) => id !== e.p && L.cast?.[id])[seed % 2]; if (rival) later(1300, () => tell(rival, 'lose')); }
  }

  // ---------- the title sequence, and the card that opens a round
  const calm = () => !motionOK();
  function show(html, cls, ms) {
    if (!root) return null;
    const n = el('div', cls + (calm() ? ' still' : '')); n.innerHTML = html; root.append(n);
    later(ms, () => { n.classList.add('out'); later(calm() ? 0 : 260, () => n.remove()); });
    return n;
  }
  function title(quick) { const ms = quick ? 900 : 1900; titleTill = performance.now() + ms; show(LuckyArt.logo({ animated: !calm() }), 'lk-title', ms); }
  let cardTimer = 0;
  function clearCard() { clearTimeout(cardTimer); titleTill = 0; root?.querySelectorAll('.lk-title, .lk-rcard').forEach((n) => n.remove()); }
  const GLYPH = { tossup: 'buzz', classic: 'cash', jackpot: 'pot', mystery: 'mystery', speed: 'fast', prize: 'gift', stakes: 'boost', race: 'fast', grand: 'crown', wager: 'cash', bonus: 'trophy' };
  function card(r, quick) {
    const wait = Math.max(0, titleTill - performance.now() - 100), ms = quick ? 1100 : r.kind === 'tossup' ? 1500 : 2300, say_ = intro; intro = null;
    const mine = (cards += 1); if (say_) later(wait + ms + (calm() ? 60 : 320), () => { if (mine === cards) say_(); });   // unless the next round is here already
    cardTimer = later(wait, () => {
      root?.querySelectorAll('.lk-rcard').forEach((n) => n.remove());
      const n = show(`${LuckyArt.svgOf(GLYPH[r.kind] || 'cash')}<div><small></small><b></b><span></span></div>`, 'lk-rcard', ms); if (!n) return;
      n.querySelector('small').textContent = r.kind === 'tossup' ? 'First things first' : r.kind === 'bonus' ? 'For the winner' : r.kind === 'grand' || r.kind === 'wager' ? 'The last puzzle' : `Puzzle ${r.n} of ${r.of}`; n.querySelector('b').textContent = r.mode === 'classic' && r.kind === 'classic' ? 'Spin and solve' : r.name; n.querySelector('span').textContent = r.mode === 'classic' ? `The category is ${r.category}.` : r.rule;
    });
  }

  return {
    mount(r, b) { root = r; box = b; recent = []; lastAt = 0; titleTill = 0; box.innerHTML = `<i class="lk-lou">${LOU}</i><p><b>Lou Vowell</b><span></span></p>`; box.title = 'Tap to hush'; box.onclick = quiet; },
    unmount() { timers.forEach(clearTimeout); timers = []; intro = null; clearTimeout(hush); try { speechSynthesis.cancel(); } catch {} root = box = null; },
    event, say, near: (kind, seed, v) => say(line(`near${kind}`, seed, v), { weight: 2, ms: 2400 }), title, card, clearCard, opts, lines: LINES, talk: TALK, face: LOU, canSpeak: () => voices().length > 0,
    set(k, v) { opts[k] = !!v; save(); if (k === 'on' && !v) quiet(); if (k === 'voice' && !v) { try { speechSynthesis.cancel(); } catch {} } },
  };
})();
