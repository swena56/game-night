// Brick Blitz (#546): each browser runs its own brick-breaker field (same levels for everyone, from the server) and
// reports score, level and bricks left; rivals' progress comes back on the fast channel. 3D with three.js, a flat
// canvas when WebGL is missing.
UI.brickblitz = (() => {
  const FW = 10, FH = 16, PAD_Y = 1.1, PAD_H = 0.34, BALL_R = 0.2, BRICK_W = 0.94, BRICK_H = 0.46;
  const PAD_W = 2.3, SPEED = { chill: 7.2, normal: 8.8, fast: 10.6 };
  const POWER = { wide: ['↔️', 'WIDE PADDLE', 10], multi: ['🔮', 'MULTI-BALL', 0], fire: ['🔥', 'FIREBALL', 7], slow: ['🐢', 'SLOW BALL', 8], shield: ['🛡️', 'SHIELD', 0],
    magnet: ['🧲', 'MAGNET: catches one ball', 0], pierce: ['🗡️', 'PIERCING BALL (5 bricks)', 0], net: ['🥅', 'SAFETY NET: saves one ball', 0] };
  const DROP_COLOR = { wide: 0x7dffb0, multi: 0xc58bff, fire: 0xff7a2a, slow: 0x5fd0ff, shield: 0x72d8ff, magnet: 0xff4a6a, pierce: 0xe0e0ff, net: 0x9aff5a };
  // #2162: portals on levels 3, 7, 11; a bonus target low on the field from level 2; a shifting row on levels 3, 6, 9…
  const PORTALS = [[-3.2, 6.6], [3.2, 9.6]], TARGET_Y = PAD_Y + 3.3, SHIFT_EVERY = 3.2, SHIFT_WARN = 0.9;
  const portalsOn = (n) => n % 4 === 3, targetOn = (n) => n >= 2, shiftOn = (n) => n % 3 === 0 && n % 5 !== 0;   // a falling gift shows which it is
  const PRANK = { shrink: '🤏 Tiny paddle', fog: '🌫️ Fog', rush: '⚡ Fast ball' };
  const COLORS = { 1: 0x3ec9ff, 2: 0xff5fa2, 3: 0xffa53a, s: 0x8b93a6, g: 0xffd54a, x: 0xb06bff, r: 0x2ee59d, w: 0x00e5c8, b: 0xff3355, t: 0xfff07a };
  const css = (n) => '#' + n.toString(16).padStart(6, '0');
  const $ = (id) => document.getElementById(id);

  let S, ctx, stage, F = null, raf = 0, lastT = 0, gl = null, flat = null, three = '?', seenEv = 0, startAt = 0, endAt = 0;
  let keys = { l: false, r: false }, tickSec = -1, pointerX = null, sentAt = 0, sentKey = '', keyHandler = null, keyUp = null, mountId = 0, finalSent = false;
  let press = null, warned = {}, rankTxt = '', finaleShown = false, pending = [], choiceTimer = 0, bestShown = false;
  const lsGet = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } };
  const lsSet = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} };
  const AIM_MAX = 0.45, STUCK_SECS = 8, FINALE_SECS = 20;
  // #782: while the ball waits on the paddle an arrow sweeps side to side; the launch goes where it points
  const aimAngle = () => AIM_MAX * Math.sin(now() * 2.2);
  const inFinale = () => playing() && (endAt - performance.now()) / 1000 <= (S?.brickblitz?.finaleSecs || FINALE_SECS);

  // ----- the field (your own game)
  function newField(z) {
    return { level: 1, score: 0, chain: 0, bestChain: 0, left: 0, bricks: [], balls: [], drops: [], parts: [],
      px: 0, fx: {}, shield: !!z.me?.shield, respawn: 0, speed: SPEED[z.speed] || SPEED.normal, levels: z.levels, levelNames: z.levelNames || [], done: false,
      levelsB: z.levelsB, namesB: z.namesB, pick: {}, magnet: 0, pierce: 0, net: false, mirror: !!z.mirror, practice: z.mode === 'practice', bossHp: z.bossHp || 6, portalCool: 0, pops: [] };
  }
  let cardTimer = 0;
  function showLevelCard(f, n) {
    const card = $('bbLevelCard');
    if (!card) return;
    const title = f.levelNames?.[n - 1] || '';
    const boss = n % 5 === 0;
    const note = boss ? (n === 5 ? 'Sliding steel · 2× bonus' : n === 10 ? 'Regrowing bricks · 2× bonus' : 'Sliding steel + regrowth · 2× bonus') : '';
    card.className = `bb-levelcard${boss ? ' boss' : ''}`;
    card.innerHTML = `<div class="bb-lctitle">${boss ? '👑 ' : ''}Level ${n}${title ? ` · ${title}` : ''}</div>${note ? `<div class="bb-lcnote">${note}</div>` : ''}`;
    card.hidden = false;
    clearTimeout(cardTimer);
    cardTimer = setTimeout(() => { if ($('bbLevelCard')) $('bbLevelCard').hidden = true; }, 1900);
  }
  function loadLevel(f, n) {
    f.level = n;
    const rows = (f.pick[n] === 'b' && f.levelsB?.[n - 1]) || f.levels[n - 1] || f.levels.at(-1);
    f.bricks = [];
    rows.forEach((row, r) => [...row].forEach((ch, c) => {
      if (ch === '.') return;
      const kind = ch === '#' ? 's' : ch === 'g' ? 'g' : ch === 'x' ? 'x' : ch === 'r' ? 'r' : ch === 'w' ? 'w' : ch === 'b' ? 'b' : 'n';
      const x = c - FW / 2 + 0.5;
      const hp = kind === 'n' ? +ch : kind === 's' || kind === 'w' ? Infinity : kind === 'b' ? f.bossHp : 1;
      f.bricks.push({ r, c, x, baseX: x, slide: (n === 5 || n === 15) && kind === 's' && r === 3, shift: shiftOn(n) && r === 1 && kind !== 's',
        y: FH - 1.3 - r * 0.58, hp, hp0: kind === 'n' ? +ch : kind === 'b' ? f.bossHp : 1,
        kind, alive: true, regrowAt: 0, regrown: false, mesh: null });
    }));
    // #2162.9 a bonus target low on the field: risky to chase, not needed to clear
    if (targetOn(n)) f.bricks.push({ r: -1, c: -1, x: 0, baseX: 0, y: TARGET_Y, hp: 1, hp0: 1, kind: 't', alive: true, regrowAt: 0, mesh: null, target: true });
    f.left = f.bricks.filter((b) => !['s', 'w', 't'].includes(b.kind)).length;
    f.balls = [{ x: f.px, y: PAD_Y + 0.4, vx: 0, vy: 0, stuck: true }];
    f.drops = [];
    f.respawn = 0;   // #1518 a ball lost as the level cleared mustn't replace the new level's ball 1.1 s later
    f.colorBroken = {};
    f.enterAt = performance.now();   // #1537 the rows drop in, top row first
    gl?.build(f);
    showLevelCard(f, n);
  }
  const now = () => performance.now() / 1000;
  const active = (f, k) => (f.fx[k] || 0) > now();
  const padW = (f) => PAD_W * (active(f, 'wide') ? 1.5 : 1) * (active(f, 'shrink') ? 0.6 : 1);
  const ballSpeed = (f) => f.speed * (1 + 0.035 * (f.level - 1)) * (active(f, 'slow') ? 0.7 : 1) * (active(f, 'rush') ? 1.35 : 1);
  const pts = (level, chain) => Math.round(10 * level * Math.min(3, 1 + 0.25 * chain));
  const playing = () => S?.brickblitz?.playing && F && !F.done && performance.now() >= startAt && performance.now() < endAt;

  function launch() {
    if (!playing()) return;
    for (const b of F.balls) if (b.stuck) {
      const s = ballSpeed(F), a = b.held != null ? Math.max(-1, Math.min(1, b.held / (padW(F) / 2))) * 1.0 : aimAngle();
      Object.assign(b, { stuck: false, vx: s * Math.sin(a), vy: s * Math.cos(a), since: 0, held: null });
    }
  }

  function movePaddle(f, dt) {
    // paddle: follows the finger or mouse, or slides with the keys
    const half = padW(f) / 2;
    if (pointerX != null) f.px += Math.max(-30 * dt, Math.min(30 * dt, pointerX - f.px));
    if (keys.l) f.px -= 13 * dt;
    if (keys.r) f.px += 13 * dt;
    f.px = Math.max(-FW / 2 + half, Math.min(FW / 2 - half, f.px));
    for (const b of f.balls) if (b.stuck) { b.x = f.px + (b.held || 0); b.y = PAD_Y + PAD_H / 2 + BALL_R + 0.02; }
    return half;
  }

  // #2162.1 a shifting row: it waits, blinks, then steps one column (back and forth)
  const shiftWarn = (t) => { const u = (t % SHIFT_EVERY) / SHIFT_EVERY; return u > 0.85 - SHIFT_WARN / SHIFT_EVERY && u < 0.85 && Math.floor(t * 8) % 2 === 0; };
  function step(f, dt) {
    const half = movePaddle(f, dt);
    const tNow = now();
    for (const br of f.bricks) {
      if (br.shift && br.alive) { const k = Math.floor(tNow / SHIFT_EVERY), u = (tNow % SHIFT_EVERY) / SHIFT_EVERY, st = k + Math.max(0, (u - 0.85) / 0.15); br.x = (((br.baseX + FW / 2 - 0.5 + st) % FW) + FW) % FW - FW / 2 + 0.5; br.warn = shiftWarn(tNow); }
      if (br.target) br.x = Math.sin(tNow * 0.7) * (FW / 2 - 1.2);
      if (br.slide && br.alive) br.x = br.baseX + Math.sin(tNow * 1.1) * 1.25;
      else if (!br.alive && br.regrowAt && tNow >= br.regrowAt) {
        br.regrowAt = 0; br.regrown = true; br.alive = true; br.hp = 1; f.left++;
        gl?.revive(br); ctx.sfx('pickup'); banner('🌱 Boss brick regrew!', 'cool');
      }
    }
    if (f.respawn && tNow >= f.respawn) { f.respawn = 0; f.balls = [{ x: f.px, y: PAD_Y + 0.4, vx: 0, vy: 0, stuck: true }]; }
    const s = ballSpeed(f), fire = active(f, 'fire'), ghost = active(f, 'ghost');
    f.portalCool = Math.max(0, f.portalCool - dt);
    for (const b of f.balls) {
      if (b.stuck) { b.x = f.px + (b.held || 0); b.y = PAD_Y + PAD_H / 2 + BALL_R + 0.02; continue; }
      const sp = Math.hypot(b.vx, b.vy) || 1;  // keep the speed the effects ask for
      b.vx *= s / sp; b.vy *= s / sp;
      if (Math.abs(b.vy) < 0.28 * s) { b.vy = Math.sign(b.vy || 1) * 0.28 * s; b.vx = Math.sign(b.vx || 1) * Math.sqrt(s * s - b.vy * b.vy); }
      // #788: a ball that has gone 8 s without the paddle or a broken brick (stuck over steel) gets nudged down
      b.since = (b.since || 0) + dt;
      if (b.since > STUCK_SECS) { b.since = STUCK_SECS - 3; b.vy = -Math.abs(b.vy); b.vx += (Math.random() - 0.5) * 0.5 * s; }
      b.x += b.vx * dt; b.y += b.vy * dt;
      // #1536 shallow rail-to-rail bouncing: each wall hit in a row without anything else steepens the ball
      const wallHit = b.x < -FW / 2 + BALL_R || b.x > FW / 2 - BALL_R;
      if (b.x < -FW / 2 + BALL_R) { b.x = -FW / 2 + BALL_R; b.vx = Math.abs(b.vx); }
      if (b.x > FW / 2 - BALL_R) { b.x = FW / 2 - BALL_R; b.vx = -Math.abs(b.vx); }
      if (wallHit) {
        b.walls = (b.walls || 0) + 1;
        if (b.walls >= 2 && Math.abs(b.vy) < 0.5 * s) { const vy = Math.sign(b.vy || 1) * Math.min(0.6, 0.32 + 0.08 * b.walls) * s; b.vy = vy; b.vx = Math.sign(b.vx) * Math.sqrt(s * s - vy * vy); }
      }
      if (b.y > FH - BALL_R) { b.y = FH - BALL_R; b.vy = -Math.abs(b.vy); }
      // #2162.12 portals: in one, out of the other, same speed and heading
      if (portalsOn(f.level) && !f.portalCool) for (let i = 0; i < 2; i++) {
        const [px, py] = PORTALS[i];
        if (Math.hypot(b.x - px, b.y - py) < 0.42) { const [qx, qy] = PORTALS[1 - i]; b.x = qx + Math.sign(b.vx || 1) * 0.5; b.y = qy + Math.sign(b.vy || 1) * 0.5; f.portalCool = 0.5; ctx.sfx('whoosh'); break; }
      }
      // paddle: where it lands sets the angle, up to 62° either side (#2162.17 and the mirrored twin)
      for (const cx of f.mirror ? [f.px, -f.px] : [f.px]) {
        if (b.vy < 0 && b.y - BALL_R <= PAD_Y + PAD_H / 2 && b.y > PAD_Y - PAD_H && Math.abs(b.x - cx) <= half + BALL_R) {
          const k = Math.max(-1, Math.min(1, (b.x - cx) / half)), a = k * 1.08;
          b.vx = s * Math.sin(a); b.vy = s * Math.cos(a); b.y = PAD_Y + PAD_H / 2 + BALL_R; b.since = 0; b.walls = 0;
          // #795: the paddle's note climbs with the chain you bring back and with a faster ball
          ctx.sfx('bbpad', Math.min(1, f.chain / 12 + Math.max(0, s / f.speed - 1) * 1.5));
          f.chain = 0; gl?.bump();
          // #2162.2 the magnet catches it: tap to send it off again, aimed by where it sits
          if (f.magnet > 0 && cx === f.px) { f.magnet--; Object.assign(b, { stuck: true, held: Math.max(-half, Math.min(half, b.x - f.px)), vx: 0, vy: 0 }); banner('🧲 Caught! Tap to launch', 'cool'); }
          break;
        }
      }
      // #2162.11 the safety net under the paddle saves one ball
      if (f.net && b.vy < 0 && b.y < PAD_Y - 0.75) { f.net = false; b.vy = Math.abs(b.vy); b.y = PAD_Y - 0.75; ctx.sfx('lock'); banner('🥅 Saved by the net!', 'good'); }
      // #789: every brick the ball touches this substep: two side by side bounce it as one flat face
      const hits = [];
      for (const br of f.bricks) {
        if (!br.alive) continue;
        const dx = b.x - br.x, dy = b.y - br.y;
        const ox = BRICK_W / 2 + BALL_R - Math.abs(dx), oy = BRICK_H / 2 + BALL_R - Math.abs(dy);
        if (ox > 0 && oy > 0) hits.push({ br, dx, dy, ox, oy });
      }
      if (hits.length) {
        // #2162.3 a piercing ball goes straight through what it breaks; #2162.4 switched-off steel lets it pass
        let solid = fire || f.pierce > 0 ? hits.filter((h) => h.br.kind === 's' || h.br.kind === 'w') : hits;
        if (ghost) solid = solid.filter((h) => h.br.kind !== 's');
        if (solid.length) {
          const h0 = solid.reduce((m, h) => (h.ox * h.oy > m.ox * m.oy ? h : m));
          const row = solid.length > 1 && solid.every((h) => h.br.r === h0.br.r), col = solid.length > 1 && solid.every((h) => h.br.c === h0.br.c);
          const flipY = row || (!col && h0.oy <= h0.ox), flipX = col || (!row && h0.ox < h0.oy) || (solid.length > 1 && !row && !col);
          if (flipX) { b.vx = Math.sign(h0.dx || 1) * Math.abs(b.vx); b.x += Math.sign(h0.dx || 1) * Math.min(...solid.map((h) => h.ox)); }
          if (flipY) { b.vy = Math.sign(h0.dy || 1) * Math.abs(b.vy); b.y += Math.sign(h0.dy || 1) * Math.min(...solid.map((h) => h.oy)); }
        }
        for (const h of hits) if (h.br.alive) hitBrick(f, h.br, fire, b);
      }
    }
    // a ball that falls past the paddle is gone; the last one costs 50 points and the chain
    const before = f.balls.length;
    f.balls = f.balls.filter((b) => b.y > -0.6);
    if (before && !f.balls.length && !f.respawn) {
      f.chain = 0; f.respawn = now() + 1.1;
      if (f.practice) { ctx.sfx('thud'); banner('🧪 Practice: a fresh ball', 'cool'); }
      else { f.score = Math.max(0, f.score - 50); ctx.sfx('wrong'); banner('−50 · ball lost', 'bad'); ctx.quiet(ctx.act('miss')); }
    }
    for (const d of f.drops) {
      d.y -= 3.2 * dt;
      if (d.y <= PAD_Y + 0.3 && d.y >= PAD_Y - 0.4 && Math.abs(d.x - f.px) <= half + 0.3) { d.got = true; power(f, d.kind); }
    }
    // #2162.13 pranks land after a short countdown; #2162.14 a long chain going at that moment deflects it
    for (const pr of pending) if (!pr.done && tNow >= pr.at) {
      pr.done = true;
      if (f.chain >= 5) { ctx.sfx('good'); banner(`🪃 Your ${f.chain}-chain deflects ${pr.from}'s prank!`, 'good'); ctx.quiet(ctx.act('deflect')); }
      else { f.fx[pr.kind] = tNow + pr.secs; ctx.sfx('alarm'); banner(`🃏 ${PRANK[pr.kind] || 'Prank'}!`, 'bad'); }
    }
    pending = pending.filter((pr) => !pr.done);
    for (const p of f.pops) p.t += dt;
    f.pops = f.pops.filter((p) => p.t < 0.9);
    f.drops = f.drops.filter((d) => !d.got && d.y > -0.5);
    for (const p of f.parts) { p.t += dt; p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; p.vz -= 18 * dt; }
    f.parts = f.parts.filter((p) => p.t < 0.7);
    if (f.left <= 0) clearLevel(f);
  }

  function hitBrick(f, br, fire, ball) {
    if (br.kind === 's') { if (!active(f, 'ghost')) ctx.sfx('lock'); return; }
    if (br.kind === 'w') { f.fx.ghost = now() + 6; ctx.sfx('power'); banner('🔌 Switch! Steel off for 6 s', 'cool'); gl?.tint(br); return; }
    if (br.kind === 'b') {
      // #2162.15 the boss core: its glowing weak point (sliding along it) takes three hits' worth
      const weak = ball && Math.abs(ball.x - (br.x + weakX())) < 0.2;
      br.hp = fire ? br.hp - 2 : br.hp - (weak ? 3 : 1);
      if (weak) { banner('💥 Weak point!', 'gold'); ctx.sfx('rise', 8); }
      if (br.hp > 0) { f.score += weak ? 30 : 5; ctx.sfx('tick'); gl?.tint(br); return; }
    } else {
      // #1522 burning or piercing straight through a 2- or 3-hit brick still earns the hits it skipped
      if ((fire || f.pierce > 0) && br.hp > 1 && Number.isFinite(br.hp)) f.score += 5 * (br.hp - 1);
      br.hp = fire || f.pierce > 0 ? 0 : br.hp - 1;
    }
    if (br.hp > 0) { f.score += 5; ctx.sfx('tick'); gl?.tint(br); return; }
    if (ball) ball.since = 0;
    br.alive = false;
    if (f.pierce > 0) { f.pierce--; if (!f.pierce) banner('🗡️ Piercing ball worn out', 'cool'); }
    if (br.target) {
      const g2 = 60 * f.level * (inFinale() ? 2 : 1); f.score += g2; ctx.sfx('fanfare'); banner(`🎯 Target! +${g2}`, 'gold'); burst(f, br); gl?.kill(br); popAt(f, br, `🎯 +${g2}`, '#fff07a');
      return;
    }
    f.left--; f.chain++; f.bestChain = Math.max(f.bestChain, f.chain);
    if (br.kind === 'r' && !br.regrown && !fire && f.left > 0) br.regrowAt = now() + 4.5;
    const multi = f.balls.filter((b) => !b.stuck).length >= 2;
    // #1524 the slow ball pays +25% per brick, so the slower pace is a trade, not a penalty
    const gain = Math.round(pts(f.level, f.chain) * (active(f, 'slow') ? 1.25 : 1)) * (inFinale() ? 2 : 1) + (multi ? 5 * f.level : 0); f.score += gain;
    // #2162.16 a multiball chain sounds (and pops) its own way
    // #1534 one brick sound per 45 ms: a fireball clearing a row in one frame would otherwise clip
    const tS = performance.now(), loud = tS - (f.sfxAt || 0) > 45;
    if (loud) f.sfxAt = tS;
    if (multi) { if (loud) ctx.sfx('pickup'); popAt(f, br, `🔮+${gain}`, '#c58bff'); }
    else if (loud) ctx.sfx(f.chain >= 6 ? 'rise' : 'pop', Math.min(f.chain, 12));
    // #2162.5 the last brick of a colour group, broken in a chain of 3+: a colour bonus
    if (br.kind === 'n') {
      const grp = br.hp0, rest = f.bricks.some((o) => o.alive && o.kind === 'n' && o.hp0 === grp);
      if (!rest && f.chain >= 3 && !f.colorBroken[grp]) { f.colorBroken[grp] = true; const cb = 100 * f.level; f.score += cb; banner(`🎨 Colour cleared! +${cb}`, 'gold'); }
    }
    burst(f, br);
    gl?.kill(br);
    if (f.chain === 8 || f.chain === 15) banner(`🔗 ${f.chain}-brick chain! ×${Math.min(3, 1 + 0.25 * f.chain).toFixed(1)}`, 'gold');
    if (br.kind === 'g') { const kinds = Object.keys(POWER); f.drops.push({ x: br.x, y: br.y, kind: kinds[Math.floor(Math.random() * kinds.length)] }); }
    if (br.kind === 'x' && S.brickblitz.pranks) { ctx.quiet(ctx.act('prank', { level: f.level })); banner('🃏 Prank sent!', 'cool'); }
  }

  function burst(f, br) {
    const color = br.kind === 'n' ? COLORS[br.hp0] : COLORS[br.kind];
    for (let i = 0; i < 8; i++) f.parts.push({ x: br.x, y: br.y, z: 0.3, vx: (Math.random() - 0.5) * 6, vy: (Math.random() - 0.5) * 6, vz: 3 + Math.random() * 4, t: 0, color });
    if (f.parts.length > 90) f.parts.splice(0, f.parts.length - 90);
  }

  function popAt(f, br, text, color) { f.pops.push({ x: br.x, y: br.y, text, color, t: 0 }); if (f.pops.length > 8) f.pops.shift(); }
  const weakX = () => Math.sin(now() * 1.6) * 0.32;
  function power(f, kind) {
    const [icon, label, secs] = POWER[kind];
    if (kind === 'magnet') { f.magnet = 1; ctx.sfx('pickup'); banner(`${icon} ${label}`, 'good'); return; }
    if (kind === 'pierce') { f.pierce = 5; ctx.sfx('pickup'); banner(`${icon} ${label}`, 'good'); return; }
    if (kind === 'net') { f.net = true; ctx.sfx('pickup'); banner(`${icon} ${label}`, 'good'); return; }
    if (kind === 'multi') {
      // #1521 a ball still held on the paddle goes too, so the extra balls aren't flying while it sits there
      for (const b of f.balls) if (b.stuck) { const sp = ballSpeed(f); b.stuck = false; b.held = 0; b.vx = 0; b.vy = sp; b.since = 0; }
      const src = f.balls.find((b) => !b.stuck) || f.balls[0];
      if (src) for (const a of [-0.5, 0.5]) f.balls.push({ x: src.x, y: Math.max(src.y, PAD_Y + 0.5), vx: ballSpeed(f) * Math.sin(a), vy: ballSpeed(f) * Math.cos(a), stuck: false });
    } else if (kind === 'shield') {
      f.shield = true;
      ctx.quiet(ctx.act('shield'));
    } else f.fx[kind] = now() + secs;
    ctx.sfx('pickup'); banner(`${icon} ${label}`, 'good');
  }

  function clearLevel(f) {
    const boss = f.level % 5 === 0, bonus = 150 * f.level * (boss ? 2 : 1);
    const title = f.levelNames?.[f.level - 1];
    f.score += bonus; f.chain = 0;
    ctx.sfx('fanfare');
    banner(boss ? `👑 Boss Level ${f.level}${title ? ` · ${title}` : ''} clear! +${bonus}` : `🧱 Level ${f.level}${title ? ` · ${title}` : ''} clear! +${bonus}`, 'gold');
    if (f.level === f.levels.length) {
      f.done = true; f.balls = []; f.drops = [];
      banner('🏆 All levels cleared!', 'gold');
    } else { loadLevel(f, f.level + 1); choice(f); }
    sync(true);
  }

  // #2162.8 / .18 between levels: pick the next layout (A or B, the same two for everyone) and a short upgrade
  const UPS = ['wide', 'slow', 'fire', 'magnet', 'pierce', 'net'];
  function choice(f) {
    const box = $('bbChoice'); if (!box) return;
    const n = f.level, nameA = f.levelNames?.[n - 1] || 'A', nameB = f.namesB?.[n - 1] || 'B', canB = f.levelsB && f.levelsB[n - 1] && f.levelsB[n - 1].join() !== f.levels[n - 1].join();
    const ups = UPS.slice().sort(() => Math.random() - 0.5).slice(0, 2);
    box.innerHTML = '';
    if (canB) {
      box.append(ctx.el('b', '', `Level ${n}: pick a layout`));
      for (const [k, nm] of [['a', nameA], ['b', nameB]]) {
        const b = ctx.el('button', 'bb-cbtn' + (k === 'a' ? ' on' : ''), `${k.toUpperCase()} · ${nm}`);
        b.onclick = () => { if (f.level !== n) return; f.pick[n] = k; if (k === 'b') { loadLevel(f, n); ctx.quiet(ctx.act('layout', { level: n, pick: 'b' })); } box.querySelectorAll('.bb-cbtn').forEach((x) => x.classList.toggle('on', x === b)); };
        box.append(b);
      }
    }
    box.append(ctx.el('b', '', 'Pick an upgrade'));
    for (const k of ups) {
      const b = ctx.el('button', 'bb-ubtn', `${POWER[k][0]} ${POWER[k][1].split(':')[0]}`);
      b.onclick = () => { power(f, k); box.hidden = true; };
      box.append(b);
    }
    box.hidden = false;
    clearTimeout(choiceTimer);
    choiceTimer = setTimeout(() => { if ($('bbChoice')) $('bbChoice').hidden = true; }, 6000);
  }

  function sync(force) {
    if (!F || !S?.brickblitz?.playing) return;
    const key = `${F.score}.${F.level}.${F.left}`;
    const t = performance.now();
    if (key === sentKey || (!force && t - sentAt < 120)) return;
    sentKey = key; sentAt = t;
    ctx.quiet(ctx.act('progress', { score: F.score, level: F.level, left: F.left, chain: F.bestChain }));
  }

  function banner(text, tone) {
    const box = $('bbBanners');
    if (!box) return;
    const b = ctx.el('div', `bb-banner ${tone || ''}`, text);
    box.append(b);
    setTimeout(() => b.remove(), 1600);
  }

  // ----- 3D
  function make3d() {
    const T = window.THREE;
    const renderer = GL3.renderer({ antialias: true }, { cap: 1.6, onLost: () => revive() });
    if (!renderer) return null;
    const scene = new T.Scene();
    scene.background = new T.Color(0x0b0a1e);
    const camera = new T.PerspectiveCamera(44, 1, 0.1, 120);
    const world = GL3.stage(renderer, scene, { exposure: 1.15, key: { pos: [-6, 22, 8], area: 14 }, hemi: [0xbfd4ff, 0x1a1030, 0.85] });
    renderer.domElement.className = 'bb-canvas';
    stage.prepend(renderer.domElement);
    const at = (x, y, z = 0) => new T.Vector3(x, z, -y);
    // the table: a dark floor with a faint grid, glowing side rails and a back wall
    const floor = new T.Mesh(new T.PlaneGeometry(FW + 1.2, FH + 2), new T.MeshStandardMaterial({ color: 0x15132e, roughness: 0.85 }));
    floor.rotation.x = -Math.PI / 2; floor.position.copy(at(0, FH / 2 - 0.5, -0.02)); floor.receiveShadow = true; scene.add(floor);
    const grid = new T.GridHelper(FH + 2, FH + 2, 0x3a3170, 0x231f4a);
    grid.scale.x = (FW + 1.2) / (FH + 2); grid.position.copy(at(0, FH / 2 - 0.5, -0.01)); scene.add(grid);
    const railMat = new T.MeshStandardMaterial({ color: 0x8b7aff, emissive: 0x5643ed, emissiveIntensity: 0.9, metalness: 0.4, roughness: 0.35 });
    // #632: thicker rails with a bright top strip, so the field's edges read clearly on a phone
    const capMat = new T.MeshBasicMaterial({ color: 0xd9d2ff });
    for (const sx of [-1, 1]) {
      const rail = new T.Mesh(new T.BoxGeometry(0.42, 0.55, FH + 1.6), railMat); rail.position.copy(at(sx * (FW / 2 + 0.21), FH / 2 - 0.3, 0.27)); rail.castShadow = true; scene.add(rail);
      const cap = new T.Mesh(new T.BoxGeometry(0.16, 0.04, FH + 1.6), capMat); cap.position.copy(at(sx * (FW / 2 + 0.21), FH / 2 - 0.3, 0.56)); scene.add(cap);
    }
    const back = new T.Mesh(new T.BoxGeometry(FW + 0.84, 0.6, 0.36), railMat); back.position.copy(at(0, FH + 0.18, 0.3)); scene.add(back);
    const backCap = new T.Mesh(new T.BoxGeometry(FW + 0.84, 0.04, 0.12), capMat); backCap.position.copy(at(0, FH + 0.18, 0.61)); scene.add(backCap);
    // the open end below the paddle: a faint red line where a ball is lost
    const drain = new T.Mesh(new T.PlaneGeometry(FW, 0.08), new T.MeshBasicMaterial({ color: 0xff5a6a, transparent: true, opacity: 0.55 }));
    drain.rotation.x = -Math.PI / 2; drain.position.copy(at(0, -0.9, 0.005)); scene.add(drain);
    // #785: the fog prank hazes the far end of the field inside the scene (fog distances eased, never switched off,
    // so no shader rebuilds)
    scene.fog = new T.Fog(0x8f8ac0, 900, 901);
    let fogNear = 900, fogFar = 901;
    // emoji drawn on a canvas: brick emblems and drop labels (#778, #780)
    const texes = {};
    const emojiTex = (ch) => texes[ch] ||= (() => {
      const c = document.createElement('canvas'); c.width = c.height = 128;
      const g2 = c.getContext('2d'); g2.textAlign = 'center'; g2.textBaseline = 'middle'; g2.font = '96px sans-serif';
      g2.fillText(ch, 64, 70);
      const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; return t;
    })();
    // #779: cracks on a damaged tough brick, drawn once: light and heavy
    const crackTex = (heavy) => texes['crack' + heavy] ||= (() => {
      const c = document.createElement('canvas'); c.width = 128; c.height = 64;
      const g2 = c.getContext('2d'); g2.strokeStyle = 'rgba(20,10,30,0.85)'; g2.lineWidth = heavy ? 4 : 3; g2.lineCap = 'round';
      const lines = heavy ? [[64, 32, 20, 8, 6, 22], [64, 32, 104, 10, 122, 20], [64, 32, 44, 58], [64, 32, 92, 56, 110, 60]] : [[60, 30, 30, 14, 14, 20], [60, 30, 92, 46]];
      for (const l of lines) { g2.beginPath(); g2.moveTo(l[0], l[1]); for (let i = 2; i < l.length; i += 2) g2.lineTo(l[i], l[i + 1]); g2.stroke(); }
      const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; return t;
    })();
    const decalGeo = new T.PlaneGeometry(BRICK_W * 0.92, BRICK_H * 0.92);
    const emblemGeo = new T.PlaneGeometry(0.44, 0.44);
    const decalMats = {};
    const decalMat = (key, tex) => decalMats[key] ||= new T.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false });
    const ribbonMat = new T.MeshStandardMaterial({ color: 0xfff6d0, emissive: 0xffe08a, emissiveIntensity: 0.4, roughness: 0.4 });
    const hornMat = new T.MeshStandardMaterial({ color: 0x2a1240, emissive: 0x7b2cff, emissiveIntensity: 0.5, roughness: 0.5 });
    const ribbonX = new T.BoxGeometry(BRICK_W + 0.02, 0.06, 0.09), ribbonZ = new T.BoxGeometry(0.11, 0.06, BRICK_H + 0.02);
    const hornGeo = new T.ConeGeometry(0.07, 0.2, 8);
    const flashMat = new T.MeshStandardMaterial({ color: 0xffffff, emissive: 0xffffff, emissiveIntensity: 0.9 });
    const brickGeo = new T.BoxGeometry(BRICK_W, 0.5, BRICK_H);
    const edgeGeo = new T.EdgesGeometry(brickGeo);
    const edgeMat = new T.LineBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.38 });
    const mats = {};
    const mat = (key) => mats[key] ||= (key === 's'
      ? new T.MeshStandardMaterial({ color: COLORS.s, metalness: 0.85, roughness: 0.28 })
      : new T.MeshStandardMaterial({ color: COLORS[key], emissive: COLORS[key], emissiveIntensity: key === 'g' || key === 'x' ? 0.55 : 0.18, roughness: 0.4, metalness: 0.1 }));
    const bricks = new T.Group(); scene.add(bricks);
    const portals = [0x3aa0ff, 0xff8a2a].map((c) => { const m = new T.Mesh(new T.TorusGeometry(0.42, 0.07, 10, 28), new T.MeshBasicMaterial({ color: c })); m.rotation.x = -Math.PI / 2; m.visible = false; scene.add(m); return m; });
    const net = new T.Mesh(new T.BoxGeometry(FW, 0.06, 0.08), new T.MeshBasicMaterial({ color: 0x9aff5a, transparent: true, opacity: 0.7 }));
    net.position.copy(at(0, PAD_Y - 0.75, 0.15)); net.visible = false; scene.add(net);
    const twin = new T.Mesh(new T.BoxGeometry(1, 0.42, PAD_H), new T.MeshStandardMaterial({ color: 0xffe8f4, emissive: 0xff58c7, emissiveIntensity: 0.35 })); twin.visible = false; scene.add(twin);
    const paddle = new T.Mesh(new T.BoxGeometry(1, 0.42, PAD_H), new T.MeshStandardMaterial({ color: 0xe8f4ff, emissive: 0x58c7ff, emissiveIntensity: 0.35, metalness: 0.3, roughness: 0.3 }));
    paddle.castShadow = true; scene.add(paddle);
    // #784: rounded glowing end caps: the steep-angle zones of the paddle
    const capGeo = new T.CylinderGeometry(PAD_H / 2 + 0.02, PAD_H / 2 + 0.02, 0.24, 16);
    const endMat = new T.MeshStandardMaterial({ color: 0xffd9a0, emissive: 0xff8a2a, emissiveIntensity: 0.8, roughness: 0.35 });
    const ends = [-1, 1].map(() => { const m = new T.Mesh(capGeo, endMat); m.castShadow = true; scene.add(m); return m; });
    const shieldMat = new T.MeshBasicMaterial({ color: 0x72d8ff, transparent: true, opacity: 0.28, depthWrite: false });
    const shieldMesh = new T.Mesh(new T.SphereGeometry(0.62, 20, 12), shieldMat);
    shieldMesh.visible = false; scene.add(shieldMesh);
    // #782: the launch arrow
    const arrowMat = new T.MeshBasicMaterial({ color: 0xfff2a8, transparent: true, opacity: 0.85, depthWrite: false });
    const arrow = new T.Group();
    { const shaft = new T.Mesh(new T.BoxGeometry(0.07, 0.03, 1.5), arrowMat); shaft.position.z = -0.95; arrow.add(shaft);
      const head = new T.Mesh(new T.ConeGeometry(0.16, 0.34, 12), arrowMat); head.rotation.x = -Math.PI / 2; head.position.z = -1.85; arrow.add(head); }
    arrow.visible = false; scene.add(arrow);
    const ballGeo = new T.SphereGeometry(BALL_R, 20, 14);
    const ballMat = new T.MeshStandardMaterial({ color: 0xffffff, emissive: 0xfff2c0, emissiveIntensity: 0.9 });
    const fireMat = new T.MeshStandardMaterial({ color: 0xffa040, emissive: 0xff5a10, emissiveIntensity: 1.2 });
    const pierceMat = new T.MeshStandardMaterial({ color: 0xe0e8ff, emissive: 0x8090ff, emissiveIntensity: 1.0, metalness: 0.8, roughness: 0.2 });
    const balls = []; const ballGroup = new T.Group(); scene.add(ballGroup);
    // #781: a short fading trail behind each ball (sparks when it's a fireball); #785: a crackling ring on a rushed ball
    const trailMat = new T.MeshBasicMaterial({ color: 0xdff4ff, transparent: true, opacity: 0.3, depthWrite: false });
    const sparkMat = new T.MeshBasicMaterial({ color: 0xff8a30, transparent: true, opacity: 0.55, depthWrite: false });
    const trails = []; const trailGroup = new T.Group(); scene.add(trailGroup);
    const auraGeo = new T.TorusGeometry(BALL_R * 1.6, 0.03, 6, 20);
    const auraMat = new T.MeshBasicMaterial({ color: 0x7fe7ff, transparent: true, opacity: 0.9, depthWrite: false });
    const auras = []; const auraGroup = new T.Group(); scene.add(auraGroup);
    const TRAIL = 6;
    const dropGeo = new T.OctahedronGeometry(0.28);
    const dropMats = {};
    const dropMat = (kind) => dropMats[kind] ||= new T.MeshStandardMaterial({ color: DROP_COLOR[kind] || 0xffe066, emissive: DROP_COLOR[kind] || 0xffb300, emissiveIntensity: 0.8 });
    const drops = []; const dropGroup = new T.Group(); scene.add(dropGroup);
    const spriteMats = {};
    const spriteMat = (kind) => spriteMats[kind] ||= new T.SpriteMaterial({ map: emojiTex(POWER[kind]?.[0] || '🎁'), depthTest: false, transparent: true });
    const punching = new Set();
    let shakeAt = 0;
    const partGeo = new T.BoxGeometry(0.14, 0.14, 0.14);
    const partMats = {};
    const parts = []; const partGroup = new T.Group(); scene.add(partGroup);
    const glow = new T.PointLight(0x9fd8ff, 1.1, 7); scene.add(glow);
    const padGlow = new T.PointLight(0x58c7ff, 1.4, 5); scene.add(padGlow);
    let bumpT = 0;
    const eye = new T.Vector3(), target = new T.Vector3(0, 0, -FH / 2);
    const ray = new T.Raycaster(), pointer = new T.Vector2(), hit = new T.Vector3();
    const fieldPlane = new T.Plane(new T.Vector3(0, 1, 0), -0.21);
    const pool = (list, group, make, n) => { while (list.length < n) { const m = make(); list.push(m); group.add(m); } list.forEach((m, i) => { m.visible = i < n; }); return list; };
    function resize() {
      const w = stage.clientWidth || 1, h = stage.clientHeight || 1;
      renderer.setSize(w, h, false); camera.aspect = w / h;
      camera.updateProjectionMatrix();
      // Fit the raised rails as well as the playfield, including on narrow screens.
      // #1535 on a touch screen leave a strip under the paddle for the thumb, so it doesn't cover the ball
      const gutter = matchMedia?.('(pointer: coarse)')?.matches ? -2.8 : -1.1;
      const corners = [-FW / 2 - 0.42, FW / 2 + 0.42].flatMap(x =>
        [gutter, FH + 0.3].flatMap(y => [0, 0.6].map(z => at(x, y, z))));
      // a tall phone stage looks down more steeply, so the far end isn't squeezed into a thin strip (#632)
      const lean = 11.2 * Math.min(1, Math.max(0.32, (camera.aspect - 0.45) / 0.6));
      let scale = 1;
      for (let i = 0; i < 80; i++, scale *= 1.05) {
        eye.set(0, 12.5 * scale, -FH / 2 + lean * scale);
        camera.position.copy(eye); camera.lookAt(target); camera.updateMatrixWorld();
        if (corners.every(p => { const v = p.clone().project(camera); return Math.abs(v.x) <= 0.94 && Math.abs(v.y) <= 0.94 && v.z < 1; })) break;
      }
    }
    const ro = new ResizeObserver(resize); ro.observe(stage); resize();
    return {
      inputX(clientX, clientY) {
        const r = renderer.domElement.getBoundingClientRect();
        pointer.set((clientX - r.left) / r.width * 2 - 1, 1 - (clientY - r.top) / r.height * 2);
        ray.setFromCamera(pointer, camera);
        return ray.ray.intersectPlane(fieldPlane, hit) ? hit.x : 0;
      },
      addBrick(br) {
        const m = new T.Mesh(brickGeo, mat(br.kind === 'n' ? Math.min(3, br.hp) : br.kind));
        m.position.copy(at(br.x, br.y, 0.25)); m.castShadow = true; m.receiveShadow = true;
        const edge = new T.LineSegments(edgeGeo, edgeMat); m.add(edge);
        // #778: gift and prank bricks look different, not just in colour: a ribbon and 🎁, or horns and 🃏
        if (br.kind === 'w' || br.kind === 'b' || br.kind === 't') {
          const em = new T.Mesh(emblemGeo, decalMat(br.kind, emojiTex(br.kind === 'w' ? '🔌' : br.kind === 'b' ? '👁️' : '🎯')));
          em.rotation.x = -Math.PI / 2; em.position.y = 0.3; m.add(em);
          if (br.kind === 'b') { const wk = new T.Mesh(new T.SphereGeometry(0.11, 12, 8), new T.MeshBasicMaterial({ color: 0xfff27a })); wk.position.set(0, 0.32, 0.12); m.add(wk); m.userData.weak = wk; }
        }
        if (br.kind === 'g' || br.kind === 'x') {
          const em = new T.Mesh(emblemGeo, decalMat(br.kind, emojiTex(br.kind === 'g' ? '🎁' : '🃏')));
          em.rotation.x = -Math.PI / 2; em.position.y = 0.3; m.add(em);
          if (br.kind === 'g') { const a = new T.Mesh(ribbonX, ribbonMat), b2 = new T.Mesh(ribbonZ, ribbonMat); a.position.y = b2.position.y = 0.25; m.add(a, b2); }
          else for (const sx of [-0.34, 0.34]) { const h = new T.Mesh(hornGeo, hornMat); h.position.set(sx, 0.33, 0); h.rotation.z = -sx * 0.9; m.add(h); }
        }
        br.mesh = m; bricks.add(m);
      },
      build(f) {
        bricks.clear();
        for (const br of f.bricks) this.addBrick(br);
        world.relight();
      },
      revive(br) {
        if (!br.mesh) this.addBrick(br);
      },
      tint(br) {
        if (!br.mesh) return;
        br.mesh.material = mat(Math.min(3, br.hp));
        // #779: a white flash, a little punch and cracks that grow with the damage
        br.punch = 0.16; punching.add(br);
        const dmg = br.hp0 - br.hp;
        if (dmg > 0) {
          let crack = br.mesh.userData.crack;
          if (!crack) { crack = new T.Mesh(decalGeo, decalMat('c1', crackTex(0))); crack.rotation.x = -Math.PI / 2; crack.position.y = 0.256; br.mesh.add(crack); br.mesh.userData.crack = crack; }
          crack.material = dmg >= 2 ? decalMat('c2', crackTex(1)) : decalMat('c1', crackTex(0));
        }
      },
      kill(br) {
        if (br.mesh) { bricks.remove(br.mesh); br.mesh = null; }
        punching.delete(br);
        // #787: one shake per burst of breaks, a touch stronger on a long chain, never a continuous rattle
        const t = performance.now();
        if (t - shakeAt > 260) { shakeAt = t; GL3.shake(camera, Math.min(0.17, 0.1 + 0.005 * (F?.chain || 0))); }
      },
      bump() { bumpT = 0.12; },
      draw(f, dt) {
        for (const br of f.bricks) if ((br.slide || br.shift || br.target) && br.alive && br.mesh) { br.mesh.position.x = br.x; if (br.shift) br.mesh.position.y = br.warn ? 0.45 : 0.25; }
        // #1537 a new level's bricks drop in, row by row from the top, over about half a second
        const sinceIn = f.enterAt ? performance.now() - f.enterAt : 1e9;
        if (sinceIn < 700 && window.motionOK?.() !== false) for (const br of f.bricks) if (br.mesh && br.alive) {
          const u = Math.min(1, Math.max(0, (sinceIn - Math.max(0, br.r) * 45) / 200)), e = 1 - (1 - u) * (1 - u);
          br.mesh.position.y = 0.25 + 3 * (1 - e);
        }
        for (const br of f.bricks) if (br.kind === 'b' && br.mesh?.userData.weak) br.mesh.userData.weak.position.x = weakX();
        // #2162.4 switched-off steel goes see-through
        const sm = mat('s'), gh = active(f, 'ghost'); if (sm.transparent !== gh) { sm.transparent = gh; sm.needsUpdate = true; } sm.opacity = gh ? 0.22 : 1;
        // #2162.12 portals, #2162.11 the net, #2162.17 the twin paddle
        portals.forEach((m, i) => { m.visible = portalsOn(f.level); m.position.copy(at(PORTALS[i][0], PORTALS[i][1], 0.25)); m.rotation.z += dt * 3 * (i ? -1 : 1); });
        net.visible = !!f.net;
        twin.visible = !!f.mirror; if (f.mirror) { twin.scale.set(padW(f), 1, 1); twin.position.copy(at(-f.px, PAD_Y, 0.21)); }
        paddle.material.emissiveIntensity = f.magnet ? 0.9 : 0.35;
        const w = padW(f);
        bumpT = Math.max(0, bumpT - dt);
        paddle.scale.set(w, 1, 1); paddle.position.copy(at(f.px, PAD_Y, 0.21 - bumpT));
        const padColor = active(f, 'shrink') && active(f, 'wide') ? 0xffd23f : active(f, 'shrink') ? 0xff5050 : active(f, 'wide') ? 0x7dffb0 : 0x58c7ff;   // #1523 both: amber
        paddle.material.emissive.setHex(padColor); padGlow.color.setHex(padColor); padGlow.position.copy(at(f.px, PAD_Y, 0.8));
        ends.forEach((m, i) => { m.rotation.z = Math.PI / 2; m.position.copy(at(f.px + (i ? 1 : -1) * (w / 2 - 0.1), PAD_Y, 0.21 - bumpT)); });
        shieldMesh.visible = !!f.shield;
        if (f.shield) {
          const pulse = 1 + 0.04 * Math.sin(now() * 5);
          shieldMesh.scale.set((w / 2 + 0.22) * pulse / 0.62, 0.72 * pulse / 0.62, 0.9 * pulse / 0.62);
          shieldMesh.position.copy(at(f.px, PAD_Y, 0.24 - bumpT));
        }
        const stuck = S?.brickblitz?.playing && !f.done && f.balls.find((b) => b.stuck);
        arrow.visible = !!stuck;
        if (stuck) { arrow.position.copy(at(stuck.x, stuck.y, 0.3)); arrow.rotation.y = -aimAngle(); }
        pool(balls, ballGroup, () => { const m = new T.Mesh(ballGeo, ballMat); m.castShadow = true; return m; }, f.balls.length);
        const fire = active(f, 'fire'), rush = active(f, 'rush');
        f.balls.forEach((b, i) => { balls[i].position.copy(at(b.x, b.y, BALL_R + 0.05)); balls[i].material = fire ? fireMat : f.pierce > 0 ? pierceMat : ballMat; });
        let nt = 0;
        for (const b of f.balls) {
          const tr = b.trail ||= [];
          if (!b.stuck) { tr.unshift([b.x, b.y]); if (tr.length > TRAIL) tr.length = TRAIL; } else tr.length = 0;
          nt += Math.max(0, tr.length - 1);
        }
        pool(trails, trailGroup, () => new T.Mesh(ballGeo, trailMat), nt);
        let ti = 0;
        for (const b of f.balls) for (let j = 1; j < (b.trail?.length || 0); j++, ti++) {
          const m = trails[ti], [x, y] = b.trail[j];
          m.material = fire ? sparkMat : trailMat;
          m.position.copy(at(x + (fire ? (Math.random() - 0.5) * 0.12 : 0), y, BALL_R + 0.05)); m.scale.setScalar(1 - j / (TRAIL + 1));
        }
        pool(auras, auraGroup, () => new T.Mesh(auraGeo, auraMat), rush ? f.balls.length : 0);
        if (rush) f.balls.forEach((b, i) => { const m = auras[i]; m.position.copy(at(b.x, b.y, BALL_R + 0.05)); m.rotation.set(Math.random() * 3, Math.random() * 3, 0); m.scale.setScalar(0.9 + Math.random() * 0.3); });
        auraMat.opacity = 0.6 + Math.random() * 0.4;
        for (const br of punching) {
          br.punch -= dt;
          if (!br.mesh || br.punch <= 0) { if (br.mesh) { br.mesh.scale.setScalar(1); br.mesh.material = mat(Math.min(3, br.hp)); } punching.delete(br); continue; }
          br.mesh.scale.setScalar(1 + 0.9 * br.punch * (br.punch > 0.08 ? 1 : 0.5));
          br.mesh.material = br.punch > 0.1 ? flashMat : mat(Math.min(3, br.hp));
        }
        // fog: haze over the far half of the field while the prank lasts (#785)
        const fogOn = active(f, 'fog');
        const dMid = camera.position.distanceTo(at(0, FH * 0.42)), dTop = camera.position.distanceTo(at(0, FH));
        const k = 1 - Math.exp(-dt * 4);
        fogNear += ((fogOn ? dMid : 900) - fogNear) * k; fogFar += ((fogOn ? dTop + 0.5 : 901) - fogFar) * k;
        scene.fog.near = fogNear; scene.fog.far = Math.max(fogNear + 0.5, fogFar);
        // #1532 no ball in play (waiting for the respawn): the light rests over the paddle, dimmed
        if (f.balls[0]) { glow.position.copy(at(f.balls[0].x, f.balls[0].y, 0.8)); glow.intensity = glow.userData.i0 ?? (glow.userData.i0 = glow.intensity); }
        else { glow.position.copy(at(f.px, PAD_Y + 0.4, 0.8)); glow.intensity = (glow.userData.i0 ?? (glow.userData.i0 = glow.intensity)) * 0.3; }
        pool(drops, dropGroup, () => {
          const m = new T.Mesh(dropGeo, dropMat('wide'));
          const sp = new T.Sprite(spriteMat('wide')); sp.scale.setScalar(0.6); sp.position.y = 0.55; m.add(sp); m.userData.sp = sp;   // #780: says which power-up
          return m;
        }, f.drops.length);
        f.drops.forEach((d, i) => {
          if (drops[i].userData.for !== d) { drops[i].userData.for = d; drops[i].rotation.set(0, 0, 0); d.t0 ??= performance.now(); }   // #1533 a reused drop starts square
          drops[i].material = dropMat(d.kind); drops[i].userData.sp.material = spriteMat(d.kind);
          drops[i].position.copy(at(d.x, d.y, 0.4 + 0.12 * Math.sin((performance.now() - d.t0) / 160))); drops[i].rotation.y += dt * 4;
        });;
        pool(parts, partGroup, () => new T.Mesh(partGeo), f.parts.length);
        f.parts.forEach((p, i) => {
          const m = parts[i];
          m.material = partMats[p.color] ||= new T.MeshStandardMaterial({ color: p.color, emissive: p.color, emissiveIntensity: 0.6 });
          m.position.copy(at(p.x, p.y, Math.max(0.07, p.z))); m.rotation.x += dt * 9; m.scale.setScalar(1 - p.t / 0.8);
        });
        camera.position.copy(eye);
        GL3.tickShake(camera, dt);
        renderer.render(scene, camera);
      },
      fog3d: true,
      toScreen(x, y) { const v = at(x, y, 0.4).project(camera); return [(v.x + 1) / 2 * stage.clientWidth, (1 - v.y) / 2 * stage.clientHeight]; },
      dispose() {
        ro.disconnect(); world.dispose(); edgeGeo.dispose(); edgeMat.dispose(); capMat.dispose(); drain.material.dispose();
        // #786: every geometry and material the scene holds (floor, grid, rails, paddle, balls...), the pooled and
        // cached ones that may be detached right now, and the canvas textures
        const seen = new Set();
        const free = (m) => { if (m && !seen.has(m)) { seen.add(m); m.dispose(); } };
        scene.traverse((o) => { free(o.geometry); [].concat(o.material || []).forEach(free); });
        Object.values(mats).concat(Object.values(partMats), Object.values(dropMats), Object.values(decalMats), Object.values(spriteMats),
          [railMat, ballMat, fireMat, trailMat, sparkMat, auraMat, ribbonMat, hornMat, flashMat, endMat, arrowMat, paddle.material]).forEach(free);
        [brickGeo, ballGeo, dropGeo, partGeo, decalGeo, emblemGeo, ribbonX, ribbonZ, hornGeo, capGeo, auraGeo].forEach(free);
        Object.values(texes).forEach(free);
        renderer.dispose(); renderer.domElement.remove();
      },
    };
  }

  // ----- flat fallback: the field from above
  function makeFlat() {
    const c = document.createElement('canvas'); c.className = 'bb-canvas';
    stage.prepend(c);
    const g = c.getContext('2d');
    if (!g) return { build() {}, tint() {}, kill() {}, bump() {}, draw() {}, dispose() { c.remove(); } };
    return {
      build() {}, tint() {}, kill() {}, bump() {},
      draw(f) {
        const dpr = Math.min(2, devicePixelRatio || 1), w = stage.clientWidth, h = stage.clientHeight;
        if (c.width !== Math.round(w * dpr) || c.height !== Math.round(h * dpr)) { c.width = Math.round(w * dpr); c.height = Math.round(h * dpr); }
        const k = Math.min(w / (FW + 0.6), h / (FH + 0.6)) * dpr, ox = c.width / 2, oy = c.height / 2 + (FH / 2) * k;
        const X = (x) => ox + x * k, Y = (y) => oy - y * k;
        g.fillStyle = '#0b0a1e'; g.fillRect(0, 0, c.width, c.height);
        g.fillStyle = '#15132e'; g.fillRect(X(-FW / 2), Y(FH), FW * k, FH * k);
        // #794: rails on three sides, the drain line, and bricks that say what they are
        g.fillStyle = '#8b7aff';
        g.fillRect(X(-FW / 2) - 0.22 * k, Y(FH) - 0.22 * k, 0.22 * k, (FH + 0.22 + 1.1) * k);
        g.fillRect(X(FW / 2), Y(FH) - 0.22 * k, 0.22 * k, (FH + 0.22 + 1.1) * k);
        g.fillRect(X(-FW / 2) - 0.22 * k, Y(FH) - 0.22 * k, (FW + 0.44) * k, 0.22 * k);
        g.strokeStyle = 'rgba(255,90,106,.7)'; g.lineWidth = 2 * dpr; g.setLineDash([6 * dpr, 5 * dpr]);
        g.beginPath(); g.moveTo(X(-FW / 2), Y(-0.9)); g.lineTo(X(FW / 2), Y(-0.9)); g.stroke(); g.setLineDash([]);
        g.textAlign = 'center'; g.textBaseline = 'middle';
        for (const br of f.bricks) {
          if (!br.alive) continue;
          const color = css(br.kind === 'n' ? COLORS[Math.min(3, br.hp)] : COLORS[br.kind]);
          const bx = X(br.x - BRICK_W / 2), by = Y(br.y + BRICK_H / 2), bw = BRICK_W * k, bh = BRICK_H * k;
          g.fillStyle = color; g.shadowColor = color; g.shadowBlur = 9 * dpr;
          g.fillRect(bx, by, bw, bh); g.shadowBlur = 0;
          if (br.kind === 's') {   // steel: hatched
            g.save(); g.beginPath(); g.rect(bx, by, bw, bh); g.clip(); g.strokeStyle = 'rgba(255,255,255,.35)'; g.lineWidth = 1.5 * dpr;
            for (let x = -bh; x < bw; x += 7 * dpr) { g.beginPath(); g.moveTo(bx + x, by + bh); g.lineTo(bx + x + bh, by); g.stroke(); }
            g.restore();
          } else if (['g', 'x', 'r', 'w', 'b', 't'].includes(br.kind)) {
            g.font = `${Math.round(bh * 0.8)}px sans-serif`; g.fillText({ g: '🎁', x: '🃏', r: '🌱', w: '🔌', b: '👁️', t: '🎯' }[br.kind], bx + bw / 2, by + bh / 2 + 1);
            if (br.kind === 'b') { g.fillStyle = '#fff27a'; g.beginPath(); g.arc(X(br.x + weakX()), by + bh * 0.2, 0.1 * k, 0, 7); g.fill(); }
          } else if (br.hp > 1 || br.hp0 > 1) {
            g.fillStyle = 'rgba(10,8,30,.75)'; g.font = `bold ${Math.round(bh * 0.7)}px sans-serif`; g.fillText(String(br.hp), bx + bw / 2, by + bh / 2 + 1);
          }
        }
        const pw = padW(f);
        if (portalsOn(f.level)) PORTALS.forEach(([px, py], i) => { g.strokeStyle = i ? '#ff8a2a' : '#3aa0ff'; g.lineWidth = 3 * dpr; g.beginPath(); g.arc(X(px), Y(py), 0.42 * k, 0, 7); g.stroke(); });
        if (f.net) { g.fillStyle = '#9aff5a'; g.fillRect(X(-FW / 2), Y(PAD_Y - 0.75), FW * k, 2 * dpr); }
        if (f.mirror) { g.fillStyle = '#ffb8e0'; g.fillRect(X(-f.px - pw / 2), Y(PAD_Y + PAD_H / 2), pw * k, PAD_H * k); }
        g.fillStyle = f.magnet ? '#ff9aae' : '#e8f4ff'; g.fillRect(X(f.px - pw / 2), Y(PAD_Y + PAD_H / 2), pw * k, PAD_H * k);
        g.fillStyle = '#ff8a2a';   // the steep-angle ends
        g.fillRect(X(f.px - pw / 2), Y(PAD_Y + PAD_H / 2), 0.2 * k, PAD_H * k); g.fillRect(X(f.px + pw / 2) - 0.2 * k, Y(PAD_Y + PAD_H / 2), 0.2 * k, PAD_H * k);
        if (f.shield) {
          g.save(); g.strokeStyle = 'rgba(114, 216, 255, 0.9)'; g.fillStyle = 'rgba(114, 216, 255, 0.16)'; g.lineWidth = 2.5 * dpr;
          g.beginPath(); g.ellipse(X(f.px), Y(PAD_Y), (pw / 2 + 0.22) * k, (PAD_H + 0.22) * k, 0, 0, 7); g.fill(); g.stroke(); g.restore();
        }
        const stuck = S?.brickblitz?.playing && !f.done && f.balls.find((b) => b.stuck);
        if (stuck) {   // #782: the launch arrow
          const a = aimAngle(), x1 = X(stuck.x + Math.sin(a) * 1.9), y1 = Y(stuck.y + Math.cos(a) * 1.9);
          g.strokeStyle = '#fff2a8'; g.lineWidth = 3 * dpr; g.beginPath(); g.moveTo(X(stuck.x), Y(stuck.y)); g.lineTo(x1, y1); g.stroke();
          g.beginPath(); g.arc(x1, y1, 4 * dpr, 0, 7); g.fillStyle = '#fff2a8'; g.fill();
        }
        g.fillStyle = active(f, 'fire') ? '#ff8a30' : '#fff';
        for (const b of f.balls) { g.beginPath(); g.arc(X(b.x), Y(b.y), BALL_R * k, 0, 7); g.fill(); }
        g.font = `${Math.round(0.34 * k)}px sans-serif`;
        for (const d of f.drops) {
          g.fillStyle = css(DROP_COLOR[d.kind] || 0xffd54a); g.beginPath(); g.arc(X(d.x), Y(d.y), 0.3 * k, 0, 7); g.fill();
          g.fillText(POWER[d.kind]?.[0] || '🎁', X(d.x), Y(d.y));
        }
        for (const p of f.parts) { g.fillStyle = css(p.color); g.globalAlpha = 1 - p.t / 0.7; g.fillRect(X(p.x), Y(p.y), 0.14 * k, 0.14 * k); }
        g.globalAlpha = 1;
      },
      toScreen(x, y) { const w = stage.clientWidth, h = stage.clientHeight, k = Math.min(w / (FW + 0.6), h / (FH + 0.6)); return [w / 2 + x * k, h / 2 + (FH / 2) * k - y * k]; },
      dispose() { c.remove(); },
    };
  }

  // #2162.6 a ball heading out past the paddle: a red marker where it will cross; #2162.16 score pops
  function overlays(f) {
    const dz = $('bbDanger'); if (!dz || !gl?.toScreen) return;
    let hit = null;
    const half = padW(f) / 2;
    for (const b of f.balls) {
      if (b.stuck || b.vy >= 0) continue;
      const tt = (b.y - PAD_Y) / -b.vy; if (tt > 0.9 || tt < 0) continue;
      let x = b.x + b.vx * tt; const L = FW / 2 - BALL_R; while (x > L || x < -L) x = x > L ? 2 * L - x : -2 * L - x;
      const safe = Math.abs(x - f.px) <= half + BALL_R || (f.mirror && Math.abs(x + f.px) <= half + BALL_R) || f.net;
      if (!safe) hit = x;
    }
    dz.hidden = hit == null;
    if (hit != null) { const [sx, sy] = gl.toScreen(hit, PAD_Y - 0.4); dz.style.transform = `translate(${sx.toFixed(0)}px, ${sy.toFixed(0)}px) translate(-50%, -50%)`; }
    const box = $('bbPops');
    while (box.children.length > f.pops.length) box.lastChild.remove();
    while (box.children.length < f.pops.length) box.append(ctx.el('div', 'bb-pop'));
    f.pops.forEach((p, i) => { const el = box.children[i], [sx, sy] = gl.toScreen(p.x, p.y); if (el.textContent !== p.text) el.textContent = p.text; el.style.color = p.color; el.style.opacity = String(1 - p.t / 0.9); el.style.transform = `translate(${sx.toFixed(0)}px, ${(sy - 40 * p.t).toFixed(0)}px) translate(-50%, -50%)`; });
  }

  function revive() {
    if (!stage?.isConnected) return;
    GL3.revive(stage, {
      build: () => { gl?.dispose(); gl = null; const v = make3d(); if (v) { gl = v; if (F) gl.build(F); } return v; },
      flat: () => { gl = makeFlat(); },
      unflat: () => {},
    });
  }

  // ----- the frame loop
  function frame(t) {
    raf = requestAnimationFrame(frame);
    const dt = Math.min(0.05, (t - (lastT || t)) / 1000); lastT = t;
    if (!F || !gl) return;
    // #1526 a paused room: the match clock and the ball stand still here too
    if (S?.paused) { const ms = dt * 1000; startAt += ms; endAt += ms; gl.draw(F, 0); hud(); return; }
    if (playing()) {
      const n = Math.max(1, Math.ceil(dt / (1 / 240)));
      for (let i = 0; i < n && !F.done; i++) step(F, dt / n);
      sync(false);
    } else {
      if (S?.brickblitz?.playing && !F.done && t < startAt) movePaddle(F, dt);   // #790: line up before GO!
      if (!finalSent && S?.brickblitz?.playing && t >= endAt) { sync(true); finalSent = true; }
      if (F.parts.length) for (const p of F.parts) p.t += dt;
    }
    gl.draw(F, dt);
    overlays(F);
    hud();
  }

  function hud() {
    const z = S?.brickblitz; if (!z) return;
    const ms = performance.now();
    const left = Math.max(0, (endAt - Math.max(ms, startAt)) / 1000), cd = (startAt - ms) / 1000;
    $('bbTime').textContent = `⏱ ${Math.floor(left / 60)}:${String(Math.floor(left % 60)).padStart(2, '0')}`;
    const finale = inFinale();
    $('bbTime').classList.toggle('hurry', left < 15 && left > 0);
    stage?.classList.toggle('finale', finale);
    if (finale && !finaleShown) {
      finaleShown = true; ctx.sfx('alarm');
      const boardRows = (z.board || []).map((b) => ({ id: b.id, score: b.id === S.me?.id && F ? F.score : b.score })).sort((a, b) => b.score - a.score);
      const leader = boardRows[0] ? ctx.player(boardRows[0].id) : null;
      banner(leader ? `⚡ BLITZ FINALE · 2× points! Leader: ${leader.name}` : '⚡ BLITZ FINALE · 2× brick points!', 'gold');
    }
    if (F) {
      $('bbScore').textContent = F.score.toLocaleString();
      const mult = Math.min(3, 1 + 0.25 * F.chain);
      const title = F.levelNames?.[F.level - 1];
      const goal = S.brickblitz?.goal, race = goal ? ` · 🏁 ${Math.min(goal, F.level - (S.brickblitz.start || 1) + (F.done && F.left === 0 ? 1 : 0))}/${goal}` : '';
      $('bbLevel').textContent = F.done && F.left === 0 ? 'All levels cleared!' : `${F.level % 5 === 0 ? '👑 ' : ''}Level ${F.level}${title ? ` · ${title}` : ''} · ${F.left} left${race}${finale ? ' · ⚡ 2×' : ''}${F.chain >= 2 ? ` · 🔗 ×${+mult.toFixed(2)}` : ''}`;
    }
    const sec = Math.ceil(left);
    if (z.playing && sec !== tickSec) { if (sec <= 5 && sec > 0 && tickSec > sec) ctx.sfx('tick'); tickSec = sec; }
    const count = $('bbCount');
    count.hidden = !(cd > -0.6 && z.playing);
    if (!count.hidden) count.textContent = cd > 0 ? String(Math.ceil(cd)) : 'GO!';
    const stuck = z.playing && F?.balls.some((b) => b.stuck) && cd <= 0 && left > 0;
    const tap = $('bbTap'), watching = !z.playing && S.phase === 'playing';
    tap.hidden = !stuck && !watching;
    const tapText = watching ? '👀 Watching the race' : 'Tap to launch along the arrow';
    if (tap.textContent !== tapText) tap.textContent = tapText;
    $('bbFog').classList.toggle('on', !!F && active(F, 'fog') && !gl?.fog3d);
    // #795: a timed power-up about to run out beeps once
    if (F && z.playing) for (const k of ['wide', 'fire', 'slow']) {
      const rest = (F.fx[k] || 0) - now();
      if (rest > 0 && rest <= 2 && warned[k] !== F.fx[k]) { warned[k] = F.fx[k]; ctx.sfx('bbwarn'); banner(`${POWER[k][0]} ending…`, 'cool'); }
    }
    // #791: where you stand, on the HUD (the race list is below the field on a phone)
    const rk = $('bbRank');
    let rt = '';
    if (z.playing && F && (z.board || []).length > 1) {
      const rows = z.board.map((b) => ({ id: b.id, score: b.id === S.me?.id ? F.score : b.score })).sort((a, b) => b.score - a.score);
      const i = rows.findIndex((r) => r.id === S.me?.id);
      if (i >= 0) {
        const ord = ['1st', '2nd', '3rd'][i] || `${i + 1}th`;
        const gap = i === 0 ? rows[0].score - rows[1].score : (finale ? rows[0].score : rows[i - 1].score) - rows[i].score;
        rt = i === 0 ? `🥇 ${ord} · +${gap.toLocaleString()}` : `${ord} · −${gap.toLocaleString()}${finale && i > 1 ? ' to 1st' : ''}`;
      }
    }
    if (rt !== rankTxt) { rankTxt = rt; rk.textContent = rt; rk.hidden = !rt; rk.classList.toggle('lead', rt.startsWith('🥇')); }
    const watch = $('bbWatch'), showWatch = (!z.playing && S.phase === 'playing') || (z.playing && !!F?.done && F.left === 0 && performance.now() < endAt);
    if (watch.hidden === showWatch) { watch.hidden = !showWatch; if (showWatch) renderWatch(z.board || []); }
    const fx = $('bbFx'); const list = F ? Object.keys(F.fx).filter((k) => active(F, k)) : [];
    const pills = list.map((k) => (POWER[k]?.[0] || PRANK[k]?.split(' ')[0]) + ' ' + Math.ceil(F.fx[k] - now()));
    if (F?.shield) pills.unshift('🛡️ Shield');
    if (F?.magnet) pills.push('🧲'); if (F?.pierce) pills.push(`🗡️${F.pierce}`); if (F?.net) pills.push('🥅');
    for (const pr of pending) pills.push(`⚠️ ${PRANK[pr.kind]?.split(' ')[0] || '🃏'} in ${Math.max(0, pr.at - now()).toFixed(1)}`);
    if (z.mode === 'practice') pills.push('🧪 Practice');
    if (z.day) pills.push(`📅 ${z.day}`);
    const co = $('bbCoop');
    if (co) { co.hidden = !z.coop; if (z.coop) { const pct = Math.min(100, 100 * z.coop.broken / z.coop.target); co.innerHTML = `<b>🤝 Shared wall</b> <span>${z.coop.broken} / ${z.coop.target}</span><i style="width:${pct.toFixed(0)}%"></i>`; } }
    const txt = pills.join('  ');
    if (fx.textContent !== txt) fx.textContent = txt;
  }

  function renderRivals(board) {
    const box = $('bbRivals');
    if (!box || !board) return;
    renderWatch(board);
    box.innerHTML = '';
    const liveBoard = board.map((b) => b.id === S.me?.id && F ? { ...b, score: F.score, level: F.level, left: F.left } : b);
    const top = Math.max(1, ...liveBoard.map((b) => b.score));
    // #1525 a Level Race ranks by levels cleared first (then bricks left, then score)
    const race = S.brickblitz.goal > 0;
    liveBoard.sort((a, b) => race ? (b.level - a.level) || ((a.left ?? 0) - (b.left ?? 0)) || (b.score - a.score) : b.score - a.score).forEach((b, i) => {
      const p = ctx.player(b.id);
      const mine = b.id === S.me?.id && F ? { score: F.score, level: F.level, left: F.left } : null;
      const score = mine ? mine.score : b.score;
      const row = ctx.el('div', 'bb-rival' + (b.id === S.me?.id ? ' me' : ''));
      const dot = ctx.el('span', 'bb-dot'); dot.style.background = p?.color || '#888';
      const bar = ctx.el('span', 'bb-bar'); const fill = ctx.el('i'); fill.style.width = `${Math.min(100, (100 * score) / top)}%`; fill.style.background = p?.color || '#888'; bar.append(fill);
      row.append(ctx.el('span', 'bb-rank', `${i + 1}`), dot, ctx.el('span', 'bb-name', p?.name || 'Player'), bar,
        ctx.el('span', 'bb-pts', score.toLocaleString()), ctx.el('span', 'bb-lv', `L${mine ? mine.level : b.level}`));
      if (S.phase !== 'playing' && b.chain != null) row.append(ctx.el('small', 'bb-stats', `🔗 best chain ${b.chain} · 💥 ${b.misses || 0} lost · 🧱 ${b.cleared || 0} cleared`));   // #796
      box.append(row);
    });
  }

  // #797: watching (or done with every level): the race, live, over the field
  function renderWatch(board) {
    const box = $('bbWatch');
    if (!box || box.hidden) return;
    const rows = board.map((b) => (b.id === S.me?.id && F ? { ...b, score: F.score, level: F.level, left: F.left } : b)).sort((a, b) => b.score - a.score);
    box.innerHTML = '<h4>🏁 Live race</h4>' + rows.map((b, i) => {
      const p = ctx.player(b.id), of = b.of || 1, pct = b.done ? 100 : Math.round(100 * (1 - (b.left || 0) / of));
      const name = String(p?.name || 'Player').replace(/[&<>"']/g, (ch) => `&#${ch.charCodeAt(0)};`);
      return `<div class="bb-wrow"><b>${i + 1}</b><i style="background:${p?.color || '#888'}"></i><span>${name}</span><em>${b.score.toLocaleString()}</em><small>${b.done ? '🏆 all clear' : `L${b.level} · ${pct}%`}</small><span class="bb-wbar"><i style="width:${pct}%;background:${p?.color || '#888'}"></i></span></div>`;
    }).join('');
  }

  // ----- mount / render
  function mount(main, side) {
    const thisMount = ++mountId;
    cancelAnimationFrame(raf); raf = 0; lastT = 0; F = null; gl = null; three = '?'; seenEv = -1; sentAt = 0; sentKey = ''; finalSent = false; pointerX = null; tickSec = -1; keys = { l: false, r: false };
    clearTimeout(cardTimer);
    press = null; warned = {}; rankTxt = ''; finaleShown = false; pending = []; bestShown = false; clearTimeout(choiceTimer);
    main.innerHTML = `<div class="bb-wrap"><div class="bb-hud"><div class="bb-score"><small>SCORE</small><b id="bbScore">0</b></div><div class="bb-status"><span id="bbLevel">Level 1</span><span id="bbRank" class="bb-rankbadge" hidden></span><span id="bbFx" class="bb-fx"></span></div><div class="bb-clock"><small>TIME LEFT</small><span id="bbTime" class="bb-time"></span></div></div>
      <div class="bb-stage" id="bbStage" aria-label="Brick Blitz field: drag to move the paddle, tap to launch">
        <div id="bbFog" class="bb-fog"></div><div id="bbBanners" class="bb-banners" aria-live="polite"></div>
        <div id="bbLevelCard" class="bb-levelcard" hidden></div><div id="bbChoice" class="bb-choice" hidden></div>
        <div id="bbDanger" class="bb-danger" hidden>⚠</div><div id="bbPops" class="bb-pops"></div>
        <div id="bbCount" class="bb-count" hidden></div><div id="bbTap" class="bb-tap" hidden>Tap to launch</div><div id="bbWatch" class="bb-watch" hidden></div></div></div>`;
    side.innerHTML = `<div class="panel bb-panel"><div id="bbCoop" class="bb-coop" hidden></div><h3>🏁 The race</h3><div id="bbRivals" class="bb-rivals"></div><div id="bbBest" class="hint left"></div>
      <div class="bb-guide"><strong>HOW TO PLAY</strong><p>Move your paddle with your mouse, touch, or ← →. The arrow sweeps while the ball waits: tap (lift your finger without dragging) or press Space to launch along it.</p><p><span>GOLD</span> Catch falling power-ups<br><span>PURPLE</span> Send a prank<br><span>STEEL</span> Unbreakable — leave it!</p><p>Keep the ball in play for bigger chain bonuses. A lost ball costs 50 points.</p></div></div>`;
    stage = $('bbStage');
    Kit.fit(stage);  // landscape: the stage takes the window's height
    const toX = (e) => {
      const r = stage.getBoundingClientRect();
      // The flat field is letterboxed; map to its actual width, not the canvas width.
      if (gl?.inputX) return gl.inputX(e.clientX, e.clientY);
      const width = Math.min(r.width / (FW + 0.6), r.height / (FH + 0.6)) * FW;
      return (e.clientX - r.left - r.width / 2) * FW / width;
    };
    // #783: putting a finger down only moves the paddle; lifting it without a drag (a tap) launches
    stage.addEventListener('pointerdown', (e) => { pointerX = toX(e); stage.setPointerCapture?.(e.pointerId); press = { x: e.clientX, y: e.clientY, t: performance.now() }; });
    stage.addEventListener('pointerup', (e) => {
      const p = press; press = null;
      if (p && Math.hypot(e.clientX - p.x, e.clientY - p.y) < 14 && performance.now() - p.t < 350) launch();
    });
    stage.addEventListener('pointercancel', (e) => { press = null; if (e.pointerType !== 'mouse') pointerX = null; });
    // #1519 a lifted finger stops steering, so the arrow keys aren't fought by its last position
    stage.addEventListener('pointerup', (e) => { if (e.pointerType !== 'mouse') pointerX = null; });
    stage.addEventListener('pointermove', (e) => { if (e.pointerType === 'mouse' || e.buttons) pointerX = toX(e); });
    keyHandler = (e) => {
      if (e.target.closest?.('input, textarea')) return;
      if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') { keys.l = true; pointerX = null; e.preventDefault(); }   // #1520 A/D whatever the case
      else if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') { keys.r = true; pointerX = null; e.preventDefault(); }
      else if (e.key === ' ' || e.key === 'ArrowUp') { launch(); e.preventDefault(); }
    };
    keyUp = (e) => { if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') keys.l = false; if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') keys.r = false; };
    addEventListener('keydown', keyHandler); addEventListener('keyup', keyUp);
    GL3.load().then(() => { three = 'ok'; }).catch(() => { three = 'no'; }).finally(() => {
      if (thisMount !== mountId || !stage?.isConnected) return;
      if (three === 'ok') revive(); else gl = makeFlat();
      if (F) gl?.build(F);
    });
    raf = requestAnimationFrame(frame);
  }

  function render(state, context) {
    S = state; ctx = context;
    const z = S.brickblitz;
    if (!z) return;
    startAt = performance.now() + z.startIn * 1000;
    endAt = performance.now() + z.left * 1000;
    if (!F) {
      F = newField(z);
      loadLevel(F, z.me?.level || 1);
      if (z.me) F.score = z.me.score;
      if (!z.playing) F.done = true;
    }
    if (S.phase !== 'playing') F.done = true;
    // pranks aimed at you (only new ones: a reload doesn't replay old pranks)
    const evs = z.events || [];
    if (seenEv < 0) seenEv = Math.max(0, ...evs.map((e) => e.id));
    for (const e of evs) {
      if (e.id <= seenEv) continue;
      seenEv = e.id;
      if (e.kind === 'blocked') {
        F.shield = false;
        ctx.sfx('lock'); banner(`🛡️ Shield blocked ${e.from}'s prank!`, 'good');
      } else {
        pending.push({ kind: e.kind, secs: e.secs, from: e.from, at: now() + 2 });
        ctx.sfx('bbwarn'); banner(`⚠️ ${e.from}'s prank lands in 2… keep a 5-chain going to deflect it!`, 'bad');
      }
    }
    renderRivals(z.board);
    recap();
  }

  // #2162.19 your best chain, against your personal best (and today's daily best)
  function recap() {
    const z = S?.brickblitz, el = $('bbBest');
    if (!el || !F || !z?.playing || S.phase === 'playing' || bestShown) return;
    bestShown = true;
    const pb = lsGet('bb.bestChain', 0), mine = F.bestChain;
    if (mine > pb) lsSet('bb.bestChain', mine);
    let txt = `🔗 Your best chain: ${mine}${mine > pb ? ` · 🎉 new personal best (was ${pb})` : ` · personal best ${pb}`}`;
    if (z.day) { const d = lsGet('bb.daily', {}); const best = d[z.day] || 0; if (F.score > best) { d[z.day] = F.score; lsSet('bb.daily', { [z.day]: F.score }); } txt += ` · 📅 ${z.day}: ${F.score.toLocaleString()}${F.score > best && best ? ' (your best today!)' : best ? ` (best ${best.toLocaleString()})` : ''}`; }
    el.textContent = txt;
  }

  function fast(data) {
    if (data.blitz && S?.brickblitz) { S.brickblitz.board = data.blitz; renderRivals(data.blitz); }
  }

  function unmount() {
    mountId++;
    cancelAnimationFrame(raf); raf = 0;
    removeEventListener('keydown', keyHandler); removeEventListener('keyup', keyUp);
    gl?.dispose(); gl = null; F = null;
  }

  const turnText = (s) => s.phase !== 'playing' || !s.brickblitz ? null
    : !s.brickblitz.playing ? '🧱 Watching the race'
      : s.brickblitz.startIn > 0 ? '🧱 Get ready…' : '🧱 Smash those bricks!';

  return { mount, render, fast, unmount, turnText, focus: true, _test: { field: () => F, power: (k) => power(F, k), launch, hit: (br, ball) => hitBrick(F, br, false, ball), step: (dt) => step(F, dt) } };
})();
