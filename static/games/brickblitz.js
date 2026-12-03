// Brick Blitz (#546): each browser runs its own brick-breaker field (same levels for everyone, from the server) and
// reports score, level and bricks left; rivals' progress comes back on the fast channel. 3D with three.js, a flat
// canvas when WebGL is missing.
UI.brickblitz = (() => {
  const FW = 10, FH = 16, PAD_Y = 1.1, PAD_H = 0.34, BALL_R = 0.2, BRICK_W = 0.94, BRICK_H = 0.46;
  const PAD_W = 2.3, SPEED = { chill: 7.2, normal: 8.8, fast: 10.6 };
  const POWER = { wide: ['↔️', 'WIDE PADDLE', 10], multi: ['🔮', 'MULTI-BALL', 0], fire: ['🔥', 'FIREBALL', 7], slow: ['🐢', 'SLOW BALL', 8] };
  const DROP_COLOR = { wide: 0x7dffb0, multi: 0xc58bff, fire: 0xff7a2a, slow: 0x5fd0ff };   // a falling gift shows which it is
  const PRANK = { shrink: '🤏 Tiny paddle', fog: '🌫️ Fog', rush: '⚡ Fast ball' };
  const COLORS = { 1: 0x3ec9ff, 2: 0xff5fa2, 3: 0xffa53a, s: 0x8b93a6, g: 0xffd54a, x: 0xb06bff };
  const css = (n) => '#' + n.toString(16).padStart(6, '0');
  const $ = (id) => document.getElementById(id);

  let S, ctx, stage, F = null, raf = 0, lastT = 0, gl = null, flat = null, three = '?', seenEv = 0, startAt = 0, endAt = 0;
  let keys = { l: false, r: false }, tickSec = -1, pointerX = null, sentAt = 0, sentKey = '', keyHandler = null, keyUp = null, mountId = 0, finalSent = false;

  // ----- the field (your own game)
  function newField(z) {
    return { level: 1, score: 0, chain: 0, bestChain: 0, left: 0, bricks: [], balls: [], drops: [], parts: [],
      px: 0, fx: {}, respawn: 0, speed: SPEED[z.speed] || SPEED.normal, levels: z.levels, done: false };
  }
  function loadLevel(f, n) {
    f.level = n;
    const rows = f.levels[n - 1] || f.levels.at(-1);
    f.bricks = [];
    rows.forEach((row, r) => [...row].forEach((ch, c) => {
      if (ch === '.') return;
      const kind = ch === '#' ? 's' : ch === 'g' ? 'g' : ch === 'x' ? 'x' : 'n';
      f.bricks.push({ r, c, x: c - FW / 2 + 0.5, y: FH - 1.3 - r * 0.58, hp: kind === 'n' ? +ch : kind === 's' ? Infinity : 1, hp0: kind === 'n' ? +ch : 1, kind, alive: true, mesh: null });
    }));
    f.left = f.bricks.filter((b) => b.kind !== 's').length;
    f.balls = [{ x: f.px, y: PAD_Y + 0.4, vx: 0, vy: 0, stuck: true }];
    f.drops = [];
    gl?.build(f);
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
      const s = ballSpeed(F), a = (Math.random() - 0.5) * 0.5;
      Object.assign(b, { stuck: false, vx: s * Math.sin(a), vy: s * Math.cos(a) });
    }
  }

  function step(f, dt) {
    // paddle: follows the finger or mouse, or slides with the keys
    const half = padW(f) / 2;
    if (pointerX != null) f.px += Math.max(-30 * dt, Math.min(30 * dt, pointerX - f.px));
    if (keys.l) f.px -= 13 * dt;
    if (keys.r) f.px += 13 * dt;
    f.px = Math.max(-FW / 2 + half, Math.min(FW / 2 - half, f.px));
    if (f.respawn && now() >= f.respawn) { f.respawn = 0; f.balls = [{ x: f.px, y: PAD_Y + 0.4, vx: 0, vy: 0, stuck: true }]; }
    const s = ballSpeed(f), fire = active(f, 'fire');
    for (const b of f.balls) {
      if (b.stuck) { b.x = f.px; b.y = PAD_Y + PAD_H / 2 + BALL_R + 0.02; continue; }
      const sp = Math.hypot(b.vx, b.vy) || 1;  // keep the speed the effects ask for
      b.vx *= s / sp; b.vy *= s / sp;
      if (Math.abs(b.vy) < 0.28 * s) { b.vy = Math.sign(b.vy || 1) * 0.28 * s; b.vx = Math.sign(b.vx || 1) * Math.sqrt(s * s - b.vy * b.vy); }
      b.x += b.vx * dt; b.y += b.vy * dt;
      if (b.x < -FW / 2 + BALL_R) { b.x = -FW / 2 + BALL_R; b.vx = Math.abs(b.vx); }
      if (b.x > FW / 2 - BALL_R) { b.x = FW / 2 - BALL_R; b.vx = -Math.abs(b.vx); }
      if (b.y > FH - BALL_R) { b.y = FH - BALL_R; b.vy = -Math.abs(b.vy); }
      // paddle: where it lands sets the angle, up to 62° either side
      if (b.vy < 0 && b.y - BALL_R <= PAD_Y + PAD_H / 2 && b.y > PAD_Y - PAD_H && Math.abs(b.x - f.px) <= half + BALL_R) {
        const k = Math.max(-1, Math.min(1, (b.x - f.px) / half)), a = k * 1.08;
        b.vx = s * Math.sin(a); b.vy = s * Math.cos(a); b.y = PAD_Y + PAD_H / 2 + BALL_R;
        f.chain = 0; ctx.sfx('puck'); gl?.bump();
      }
      // bricks: one per substep
      for (const br of f.bricks) {
        if (!br.alive) continue;
        const dx = b.x - br.x, dy = b.y - br.y;
        const ox = BRICK_W / 2 + BALL_R - Math.abs(dx), oy = BRICK_H / 2 + BALL_R - Math.abs(dy);
        if (ox <= 0 || oy <= 0) continue;
        if (!(fire && br.kind !== 's')) {
          if (ox < oy) { b.vx = Math.sign(dx || 1) * Math.abs(b.vx); b.x += Math.sign(dx || 1) * ox; }
          else { b.vy = Math.sign(dy || 1) * Math.abs(b.vy); b.y += Math.sign(dy || 1) * oy; }
        }
        hitBrick(f, br, fire);
        break;
      }
    }
    // a ball that falls past the paddle is gone; the last one costs 50 points and the chain
    const before = f.balls.length;
    f.balls = f.balls.filter((b) => b.y > -0.6);
    if (before && !f.balls.length && !f.respawn) {
      f.score = Math.max(0, f.score - 50); f.chain = 0; f.respawn = now() + 1.1;
      ctx.sfx('wrong'); banner('−50 · ball lost', 'bad');
      ctx.quiet(ctx.act('miss'));
    }
    for (const d of f.drops) {
      d.y -= 3.2 * dt;
      if (d.y <= PAD_Y + 0.3 && d.y >= PAD_Y - 0.4 && Math.abs(d.x - f.px) <= half + 0.3) { d.got = true; power(f, d.kind); }
    }
    f.drops = f.drops.filter((d) => !d.got && d.y > -0.5);
    for (const p of f.parts) { p.t += dt; p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; p.vz -= 18 * dt; }
    f.parts = f.parts.filter((p) => p.t < 0.7);
    if (f.left <= 0) clearLevel(f);
  }

  function hitBrick(f, br, fire) {
    if (br.kind === 's') { ctx.sfx('lock'); return; }
    br.hp = fire ? 0 : br.hp - 1;
    if (br.hp > 0) { f.score += 5; ctx.sfx('tick'); gl?.tint(br); return; }
    br.alive = false; f.left--; f.chain++; f.bestChain = Math.max(f.bestChain, f.chain);
    const gain = pts(f.level, f.chain); f.score += gain;
    ctx.sfx(f.chain >= 6 ? 'rise' : 'pop', Math.min(f.chain, 12));
    burst(f, br);
    gl?.kill(br);
    if (f.chain === 8 || f.chain === 15) banner(`🔗 ${f.chain}-brick chain! ×${Math.min(3, 1 + 0.25 * f.chain).toFixed(1)}`, 'gold');
    if (br.kind === 'g') { const kinds = Object.keys(POWER); f.drops.push({ x: br.x, y: br.y, kind: kinds[Math.floor(Math.random() * kinds.length)] }); }
    if (br.kind === 'x' && S.brickblitz.pranks) { ctx.quiet(ctx.act('prank')); banner('🃏 Prank sent!', 'cool'); }
  }

  function burst(f, br) {
    const color = br.kind === 'n' ? COLORS[br.hp0] : COLORS[br.kind];
    for (let i = 0; i < 8; i++) f.parts.push({ x: br.x, y: br.y, z: 0.3, vx: (Math.random() - 0.5) * 6, vy: (Math.random() - 0.5) * 6, vz: 3 + Math.random() * 4, t: 0, color });
    if (f.parts.length > 90) f.parts.splice(0, f.parts.length - 90);
  }

  function power(f, kind) {
    const [icon, label, secs] = POWER[kind];
    if (kind === 'multi') {
      const src = f.balls.find((b) => !b.stuck) || f.balls[0];
      if (src) for (const a of [-0.5, 0.5]) f.balls.push({ x: src.x, y: Math.max(src.y, PAD_Y + 0.5), vx: ballSpeed(f) * Math.sin(a), vy: ballSpeed(f) * Math.cos(a), stuck: false });
    } else f.fx[kind] = now() + secs;
    ctx.sfx('pickup'); banner(`${icon} ${label}`, 'good');
  }

  function clearLevel(f) {
    const bonus = 150 * f.level;
    f.score += bonus; f.chain = 0;
    ctx.sfx('fanfare'); banner(`🧱 Level ${f.level} clear! +${bonus}`, 'gold');
    if (f.level === f.levels.length) {
      f.done = true; f.balls = []; f.drops = [];
      banner('🏆 All levels cleared!', 'gold');
    } else loadLevel(f, f.level + 1);
    sync(true);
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
    const brickGeo = new T.BoxGeometry(BRICK_W, 0.5, BRICK_H);
    const edgeGeo = new T.EdgesGeometry(brickGeo);
    const edgeMat = new T.LineBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.38 });
    const mats = {};
    const mat = (key) => mats[key] ||= (key === 's'
      ? new T.MeshStandardMaterial({ color: COLORS.s, metalness: 0.85, roughness: 0.28 })
      : new T.MeshStandardMaterial({ color: COLORS[key], emissive: COLORS[key], emissiveIntensity: key === 'g' || key === 'x' ? 0.55 : 0.18, roughness: 0.4, metalness: 0.1 }));
    const bricks = new T.Group(); scene.add(bricks);
    const paddle = new T.Mesh(new T.BoxGeometry(1, 0.42, PAD_H), new T.MeshStandardMaterial({ color: 0xe8f4ff, emissive: 0x58c7ff, emissiveIntensity: 0.35, metalness: 0.3, roughness: 0.3 }));
    paddle.castShadow = true; scene.add(paddle);
    const ballGeo = new T.SphereGeometry(BALL_R, 20, 14);
    const ballMat = new T.MeshStandardMaterial({ color: 0xffffff, emissive: 0xfff2c0, emissiveIntensity: 0.9 });
    const fireMat = new T.MeshStandardMaterial({ color: 0xffa040, emissive: 0xff5a10, emissiveIntensity: 1.2 });
    const balls = []; const ballGroup = new T.Group(); scene.add(ballGroup);
    const dropGeo = new T.OctahedronGeometry(0.28);
    const dropMats = {};
    const dropMat = (kind) => dropMats[kind] ||= new T.MeshStandardMaterial({ color: DROP_COLOR[kind] || 0xffe066, emissive: DROP_COLOR[kind] || 0xffb300, emissiveIntensity: 0.8 });
    const drops = []; const dropGroup = new T.Group(); scene.add(dropGroup);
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
      const corners = [-FW / 2 - 0.42, FW / 2 + 0.42].flatMap(x =>
        [-1.1, FH + 0.3].flatMap(y => [0, 0.6].map(z => at(x, y, z))));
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
      build(f) {
        bricks.clear();
        for (const br of f.bricks) {
          const m = new T.Mesh(brickGeo, mat(br.kind === 'n' ? Math.min(3, br.hp) : br.kind));
          m.position.copy(at(br.x, br.y, 0.25)); m.castShadow = true; m.receiveShadow = true;
          const edge = new T.LineSegments(edgeGeo, edgeMat); m.add(edge);
          br.mesh = m; bricks.add(m);
        }
        world.relight();
      },
      tint(br) { if (br.mesh) br.mesh.material = mat(Math.min(3, br.hp)); },
      kill(br) { if (br.mesh) { bricks.remove(br.mesh); br.mesh = null; } GL3.shake(camera, 0.12); },
      bump() { bumpT = 0.12; },
      draw(f, dt) {
        const w = padW(f);
        bumpT = Math.max(0, bumpT - dt);
        paddle.scale.set(w, 1, 1); paddle.position.copy(at(f.px, PAD_Y, 0.21 - bumpT));
        const padColor = active(f, 'shrink') ? 0xff5050 : active(f, 'wide') ? 0x7dffb0 : 0x58c7ff;
        paddle.material.emissive.setHex(padColor); padGlow.color.setHex(padColor); padGlow.position.copy(at(f.px, PAD_Y, 0.8));
        pool(balls, ballGroup, () => new T.Mesh(ballGeo, ballMat), f.balls.length);
        const fire = active(f, 'fire');
        f.balls.forEach((b, i) => { balls[i].position.copy(at(b.x, b.y, BALL_R + 0.05)); balls[i].material = fire ? fireMat : ballMat; });
        if (f.balls[0]) glow.position.copy(at(f.balls[0].x, f.balls[0].y, 0.8));
        pool(drops, dropGroup, () => new T.Mesh(dropGeo, dropMat('wide')), f.drops.length);
        f.drops.forEach((d, i) => { drops[i].material = dropMat(d.kind); drops[i].position.copy(at(d.x, d.y, 0.4)); drops[i].rotation.y += dt * 4; });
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
      dispose() {
        ro.disconnect(); world.dispose(); edgeGeo.dispose(); edgeMat.dispose(); capMat.dispose(); drain.material.dispose();
        scene.traverse((m) => { m.geometry?.dispose(); });
        Object.values(mats).concat(Object.values(partMats), Object.values(dropMats)).forEach((m) => m.dispose());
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
        for (const br of f.bricks) {
          if (!br.alive) continue;
          const color = css(br.kind === 'n' ? COLORS[Math.min(3, br.hp)] : COLORS[br.kind]);
          g.fillStyle = color; g.shadowColor = color; g.shadowBlur = 9 * dpr;
          g.fillRect(X(br.x - BRICK_W / 2), Y(br.y + BRICK_H / 2), BRICK_W * k, BRICK_H * k); g.shadowBlur = 0;
        }
        const pw = padW(f);
        g.fillStyle = '#e8f4ff'; g.fillRect(X(f.px - pw / 2), Y(PAD_Y + PAD_H / 2), pw * k, PAD_H * k);
        g.fillStyle = active(f, 'fire') ? '#ff8a30' : '#fff';
        for (const b of f.balls) { g.beginPath(); g.arc(X(b.x), Y(b.y), BALL_R * k, 0, 7); g.fill(); }
        g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `${Math.round(0.34 * k)}px sans-serif`;
        for (const d of f.drops) {
          g.fillStyle = css(DROP_COLOR[d.kind] || 0xffd54a); g.beginPath(); g.arc(X(d.x), Y(d.y), 0.3 * k, 0, 7); g.fill();
          g.fillText(POWER[d.kind]?.[0] || '🎁', X(d.x), Y(d.y));
        }
        for (const p of f.parts) { g.fillStyle = css(p.color); g.globalAlpha = 1 - p.t / 0.7; g.fillRect(X(p.x), Y(p.y), 0.14 * k, 0.14 * k); }
        g.globalAlpha = 1;
      },
      dispose() { c.remove(); },
    };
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
    if (playing()) {
      const n = Math.max(1, Math.ceil(dt / (1 / 240)));
      for (let i = 0; i < n && !F.done; i++) step(F, dt / n);
      sync(false);
    } else {
      if (!finalSent && S?.brickblitz?.playing && t >= endAt) { sync(true); finalSent = true; }
      if (F.parts.length) for (const p of F.parts) p.t += dt;
    }
    gl.draw(F, dt);
    hud();
  }

  function hud() {
    const z = S?.brickblitz; if (!z) return;
    const ms = performance.now();
    const left = Math.max(0, (endAt - Math.max(ms, startAt)) / 1000), cd = (startAt - ms) / 1000;
    $('bbTime').textContent = `⏱ ${Math.floor(left / 60)}:${String(Math.floor(left % 60)).padStart(2, '0')}`;
    $('bbTime').classList.toggle('hurry', left < 15 && left > 0);
    if (F) {
      $('bbScore').textContent = F.score.toLocaleString();
      const mult = Math.min(3, 1 + 0.25 * F.chain);
      const goal = S.brickblitz?.goal, race = goal ? ` · 🏁 ${Math.min(goal, F.level - (S.brickblitz.start || 1) + (F.done && F.left === 0 ? 1 : 0))}/${goal}` : '';
      $('bbLevel').textContent = F.done && F.left === 0 ? 'All levels cleared!' : `Level ${F.level} · ${F.left} left${race}${F.chain >= 2 ? ` · 🔗 ×${+mult.toFixed(2)}` : ''}`;
    }
    const sec = Math.ceil(left);
    if (z.playing && sec !== tickSec) { if (sec <= 5 && sec > 0 && tickSec > sec) ctx.sfx('tick'); tickSec = sec; }
    const count = $('bbCount');
    count.hidden = !(cd > -0.6 && z.playing);
    if (!count.hidden) count.textContent = cd > 0 ? String(Math.ceil(cd)) : 'GO!';
    const stuck = z.playing && F?.balls.some((b) => b.stuck) && cd <= 0 && left > 0;
    const tap = $('bbTap'), watching = !z.playing && S.phase === 'playing';
    tap.hidden = !stuck && !watching;
    const tapText = watching ? '👀 Watching: the race list shows everyone' : 'Tap to launch';
    if (tap.textContent !== tapText) tap.textContent = tapText;
    $('bbFog').classList.toggle('on', !!F && active(F, 'fog'));
    const fx = $('bbFx'); const list = F ? Object.keys(F.fx).filter((k) => active(F, k)) : [];
    const txt = list.map((k) => (POWER[k]?.[0] || PRANK[k]?.split(' ')[0]) + ' ' + Math.ceil(F.fx[k] - now())).join('  ');
    if (fx.textContent !== txt) fx.textContent = txt;
  }

  function renderRivals(board) {
    const box = $('bbRivals');
    if (!box || !board) return;
    box.innerHTML = '';
    const liveBoard = board.map((b) => b.id === S.me?.id && F ? { ...b, score: F.score, level: F.level, left: F.left } : b);
    const top = Math.max(1, ...liveBoard.map((b) => b.score));
    liveBoard.sort((a, b) => b.score - a.score).forEach((b, i) => {
      const p = ctx.player(b.id);
      const mine = b.id === S.me?.id && F ? { score: F.score, level: F.level, left: F.left } : null;
      const score = mine ? mine.score : b.score;
      const row = ctx.el('div', 'bb-rival' + (b.id === S.me?.id ? ' me' : ''));
      const dot = ctx.el('span', 'bb-dot'); dot.style.background = p?.color || '#888';
      const bar = ctx.el('span', 'bb-bar'); const fill = ctx.el('i'); fill.style.width = `${Math.min(100, (100 * score) / top)}%`; fill.style.background = p?.color || '#888'; bar.append(fill);
      row.append(ctx.el('span', 'bb-rank', `${i + 1}`), dot, ctx.el('span', 'bb-name', p?.name || 'Player'), bar,
        ctx.el('span', 'bb-pts', score.toLocaleString()), ctx.el('span', 'bb-lv', `L${mine ? mine.level : b.level}`));
      box.append(row);
    });
  }

  // ----- mount / render
  function mount(main, side) {
    const thisMount = ++mountId;
    cancelAnimationFrame(raf); raf = 0; lastT = 0; F = null; gl = null; three = '?'; seenEv = -1; sentAt = 0; sentKey = ''; finalSent = false; pointerX = null; tickSec = -1; keys = { l: false, r: false };
    main.innerHTML = `<div class="bb-wrap"><div class="bb-hud"><div class="bb-score"><small>SCORE</small><b id="bbScore">0</b></div><div class="bb-status"><span id="bbLevel">Level 1</span><span id="bbFx" class="bb-fx"></span></div><div class="bb-clock"><small>TIME LEFT</small><span id="bbTime" class="bb-time"></span></div></div>
      <div class="bb-stage" id="bbStage" aria-label="Brick Blitz field: drag to move the paddle, tap to launch">
        <div id="bbFog" class="bb-fog"></div><div id="bbBanners" class="bb-banners" aria-live="polite"></div>
        <div id="bbCount" class="bb-count" hidden></div><div id="bbTap" class="bb-tap" hidden>Tap to launch</div></div></div>`;
    side.innerHTML = `<div class="panel bb-panel"><h3>🏁 The race</h3><div id="bbRivals" class="bb-rivals"></div>
      <div class="bb-guide"><strong>HOW TO PLAY</strong><p>Move your paddle with your mouse, touch, or ← →. Tap or press Space to launch.</p><p><span>GOLD</span> Catch falling power-ups<br><span>PURPLE</span> Send a prank<br><span>STEEL</span> Unbreakable — leave it!</p><p>Keep the ball in play for bigger chain bonuses. A lost ball costs 50 points.</p></div></div>`;
    stage = $('bbStage');
    const toX = (e) => {
      const r = stage.getBoundingClientRect();
      // The flat field is letterboxed; map to its actual width, not the canvas width.
      if (gl?.inputX) return gl.inputX(e.clientX, e.clientY);
      const width = Math.min(r.width / (FW + 0.6), r.height / (FH + 0.6)) * FW;
      return (e.clientX - r.left - r.width / 2) * FW / width;
    };
    stage.addEventListener('pointerdown', (e) => { pointerX = toX(e); stage.setPointerCapture?.(e.pointerId); launch(); });
    stage.addEventListener('pointermove', (e) => { if (e.pointerType === 'mouse' || e.buttons) pointerX = toX(e); });
    keyHandler = (e) => {
      if (e.target.closest?.('input, textarea')) return;
      if (e.key === 'ArrowLeft' || e.key === 'a') { keys.l = true; pointerX = null; e.preventDefault(); }
      else if (e.key === 'ArrowRight' || e.key === 'd') { keys.r = true; pointerX = null; e.preventDefault(); }
      else if (e.key === ' ' || e.key === 'ArrowUp') { launch(); e.preventDefault(); }
    };
    keyUp = (e) => { if (e.key === 'ArrowLeft' || e.key === 'a') keys.l = false; if (e.key === 'ArrowRight' || e.key === 'd') keys.r = false; };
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
      F.fx[e.kind] = now() + e.secs;
      ctx.sfx('alarm'); banner(`🃏 ${e.from}: ${PRANK[e.kind] || 'Prank'}!`, 'bad');
    }
    renderRivals(z.board);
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

  return { mount, render, fast, unmount, turnText, focus: true };
})();
