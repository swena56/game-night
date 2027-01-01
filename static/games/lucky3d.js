// The Lucky Letters studio (three.js): one room behind the whole game. The prize wheel in its lit ring, the wall with an
// alcove for the wheel and a portal for the puzzle board, a mirror floor, spotlights that follow the show.
//
// This file only draws. lucky.js owns the rules of motion (where the wheel is, when it stops) and says what's going on:
// layout() where things are on the page, mood() what the lights should do, cue() that something just happened.
// The camera looks straight in, and at the wheel's depth 100 px on the page are one unit, so what's painted here sits
// exactly round the board and the podiums, which are ordinary page elements. Nothing is lit by lights: metal is
// painted light (matcaps) and spotlights are layers of light, which looks the same on every device and costs little.
const Lucky3D = (() => {
  const TAU = Math.PI * 2, PX = 100, EYE = 15, BACK = 6.5, BULBS = 32, RING = 1.21;   // the ring's outer edge, in wheel radii
  const PEG = 0.966, HANG = RING + 0.035, FRONT = 1.3;                                              // where the pegs are, and where the flapper hangs
  const A = LuckyArt;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const smooth = (a, b, v) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
  const canvas = (w, h = w) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };

  // ---------- painted light: what a ball of this stuff looks like. Every normal picks its shade from here.
  function matcap(T, base, deep, shine, warm) {
    const c = canvas(128), g = c.getContext('2d');
    const spot = (x, y, r, a, b) => { const q = g.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, a); q.addColorStop(1, b); g.fillStyle = q; g.fillRect(0, 0, 128, 128); };
    g.fillStyle = deep; g.fillRect(0, 0, 128, 128);
    spot(62, 60, 66, base, base + '00');
    g.fillStyle = '#00000038'; g.fillRect(0, 70, 128, 13);          // the dark horizon that makes metal look like metal
    spot(44, 34, 38, shine, shine + '00'); spot(40, 28, 13, '#ffffff', '#ffffff00');
    spot(84, 106, 34, warm, warm.slice(0, 7) + '00');
    return new T.CanvasTexture(c);
  }
  const glow = (T, stops, s = 128) => {
    const c = canvas(s), g = c.getContext('2d'), q = g.createRadialGradient(s / 2, s / 2, 0, s / 2, s / 2, s / 2);
    for (const [at, col] of stops) q.addColorStop(at, col);
    g.fillStyle = q; g.fillRect(0, 0, s, s);
    return new T.CanvasTexture(c);
  };

  // ---------- the wall, painted where the wheel and the board are (z: the layout, in page px; the canvas starts at x0, y0)
  function paintWall(c, k, z, set, x0, y0) {
    const g = c.getContext('2d'), W = c.width / k, H = c.height / k, { wheel: w, board: b } = z;
    g.setTransform(k, 0, 0, k, -x0 * k, -y0 * k);
    const bg = g.createLinearGradient(0, y0, 0, y0 + H);
    bg.addColorStop(0, set.top); bg.addColorStop(0.5, A.mix(set.mid, set.top, 0.35)); bg.addColorStop(1, set.low);
    g.fillStyle = bg; g.fillRect(x0, y0, W, H);
    const pool = (x, y, r, col) => { const q = g.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, col); q.addColorStop(1, col.slice(0, 7) + '00'); g.fillStyle = q; g.fillRect(x0, y0, W, H); };
    pool(w.x, w.y, w.r * 2.3, set.mid + 'ff'); pool(b.x + b.w / 2, b.y + b.h / 2, Math.max(b.w, b.h) * 0.85, set.mid + 'd0');
    if (set.scene) scenery(g, set, x0, y0, W, H, z);
    else {   // light fins, floor to ceiling
      const step = z.land ? 26 : 19;
      for (let x = Math.floor(x0 / step) * step; x < x0 + W; x += step) {
        const near = Math.max(1 - Math.abs(x - w.x) / (w.r * 2.4), z.land ? 1 - Math.abs(x - b.x - b.w / 2) / (b.w * 0.8) : 0, 0.12);
        const f = g.createLinearGradient(0, y0, 0, y0 + H);
        f.addColorStop(0, set.fin + '00'); f.addColorStop(0.45, set.fin + Math.round(30 + 60 * near).toString(16).padStart(2, '0')); f.addColorStop(1, set.fin + '10');
        g.fillStyle = '#04021488'; g.fillRect(x, y0, 5, H);
        g.fillStyle = f; g.fillRect(x + 5, y0, 2, H);
        const s = g.createLinearGradient(x + 7, 0, x + step, 0); s.addColorStop(0, '#ffffff0b'); s.addColorStop(1, '#00000024');
        g.fillStyle = s; g.fillRect(x + 7, y0, step - 7, H);
      }
    }
    if (z.land) for (const x of z.columns) column(g, x, y0, H, set, z);
    // the alcove: rings stepping back into the wall, dark inside so the wheel stands out
    const rr = w.r * 1.2;
    const lip = (r, wide, a, bb) => { const q = g.createLinearGradient(w.x - r, w.y - r, w.x + r, w.y + r); q.addColorStop(0, a); q.addColorStop(0.5, bb); q.addColorStop(1, a); g.strokeStyle = q; g.lineWidth = wide; g.beginPath(); g.arc(w.x, w.y, r, 0, TAU); g.stroke(); };
    lip(rr + 21, 20, A.mix(set.mid, '#ffffff', 0.18), A.mix(set.low, '#000000', 0.2)); lip(rr + 32, 2.5, set.edge, A.mix(set.edge, '#3a1c00', 0.55));
    lip(rr + 6, 11, A.mix(set.top, '#000000', 0.25), A.mix(set.mid, '#000000', 0.25)); lip(rr + 11.5, 2, A.mix(set.edge, '#3a1c00', 0.35), set.edge);
    const hole = g.createRadialGradient(w.x, w.y, rr * 0.55, w.x, w.y, rr);
    hole.addColorStop(0, A.mix(set.mid, '#000000', 0.45)); hole.addColorStop(1, A.mix(set.top, '#000000', 0.45));
    g.fillStyle = hole; g.beginPath(); g.arc(w.x, w.y, rr, 0, TAU); g.fill();
    if (z.land) {   // the board's portal: three frames, one inside the other
      const box = (o, r) => { g.beginPath(); round(g, b.x - o, b.y - o, b.w + o * 2, b.h + o * 2, r); };
      const f = z.frame / 25; box(25 * f, 22 * f); g.fillStyle = A.mix(set.low, '#000000', 0.35); g.fill(); g.strokeStyle = A.mix(set.edge, '#3a1c00', 0.3); g.lineWidth = 2; g.stroke();
      box(17 * f, 17 * f); g.fillStyle = A.mix(set.mid, '#000000', 0.38); g.fill(); g.strokeStyle = '#ffffff1c'; g.lineWidth = 1.5; g.stroke();
      box(8 * f, 13 * f); g.fillStyle = A.mix(set.top, '#000000', 0.4); g.fill();
    }
    // darker up in the rig and down at the skirting
    const v = g.createLinearGradient(0, y0, 0, y0 + H); v.addColorStop(0, '#02010ccc'); v.addColorStop(0.2, '#02010c22'); v.addColorStop(0.82, '#02010c00'); v.addColorStop(1, '#02010c99');
    g.fillStyle = v; g.fillRect(x0, y0, W, H);
  }
  function round(g, x, y, w, h, r) { g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }
  function column(g, x, y0, H, set, z) {
    const w = z.colw, q = g.createLinearGradient(x - w / 2, 0, x + w / 2, 0);
    q.addColorStop(0, A.mix(set.low, '#000000', 0.45)); q.addColorStop(0.3, A.mix(set.mid, '#ffffff', 0.2)); q.addColorStop(0.55, set.mid); q.addColorStop(1, A.mix(set.low, '#000000', 0.55));
    g.fillStyle = '#02010c66'; g.fillRect(x - w / 2 - 9, y0, w + 18, H);
    g.fillStyle = q; g.fillRect(x - w / 2, y0, w, H);
    g.fillStyle = '#05021a'; g.fillRect(x - 4, y0, 8, H);
    const gold = g.createLinearGradient(x - w / 2, 0, x + w / 2, 0); gold.addColorStop(0, '#6d3f0a'); gold.addColorStop(0.35, set.edge); gold.addColorStop(1, '#6d3f0a');
    g.fillStyle = gold; for (const y of [0.3, 0.33, 0.9, 0.93]) g.fillRect(x - w / 2 - 3, y0 + H * y, w + 6, 4);
  }
  // what's outside the studio window in the other sets
  function scenery(g, set, x0, y0, W, H, z) {
    let seed = 7; const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
    if (set.scene === 'sun') {
      const x = z.wheel.x, y = z.wheel.y, s = g.createLinearGradient(0, y0, 0, y0 + H);
      s.addColorStop(0, '#2b1150'); s.addColorStop(0.45, '#c4427c'); s.addColorStop(0.72, '#ff9a5c'); s.addColorStop(0.74, '#5d2a73'); s.addColorStop(1, '#2a0f45');
      g.fillStyle = s; g.fillRect(x0, y0, W, H);
      g.fillStyle = '#ffe3a3'; g.globalAlpha = 0.5; g.beginPath(); g.arc(x, y, z.wheel.r * 1.65, 0, TAU); g.fill(); g.globalAlpha = 1;
      for (let i = 0; i < 26; i++) { g.fillStyle = `rgba(255,214,150,${0.05 + rnd() * 0.2})`; const yy = y0 + H * (0.75 + rnd() * 0.22), ww = 30 + rnd() * 150; g.fillRect(x0 + rnd() * W, yy, ww, 1.6); }
    } else if (set.scene === 'city') {
      for (const [far, col] of [[0.62, '#101c4a'], [0.75, '#080f2c']]) for (let x = x0; x < x0 + W;) {
        const ww = 22 + rnd() * 46, h = H * (0.18 + rnd() * 0.36) * (far < 0.7 ? 1.25 : 1), top = y0 + H - h;
        g.fillStyle = col; g.fillRect(x, top, ww, h);
        for (let wy = top + 6; wy < y0 + H - 6; wy += 9) for (let wx = x + 4; wx < x + ww - 5; wx += 8) if (rnd() < 0.24) { g.fillStyle = rnd() < 0.75 ? '#ffd98a99' : '#9fd0ff88'; g.fillRect(wx, wy, 3.4, 4.6); }
        x += ww + rnd() * 6;
      }
      for (let i = 0; i < 70; i++) { g.fillStyle = `rgba(255,255,255,${0.15 + rnd() * 0.5})`; g.fillRect(x0 + rnd() * W, y0 + rnd() * H * 0.4, 1.4, 1.4); }
    } else if (set.scene === 'stars') {
      for (let i = 0; i < 240; i++) { const s = rnd() < 0.06 ? 2.4 : 1.2; g.fillStyle = `rgba(${rnd() < 0.3 ? '180,200,255' : '255,255,255'},${0.2 + rnd() * 0.7})`; g.fillRect(x0 + rnd() * W, y0 + rnd() * H, s, s); }
      const px = z.land ? z.board.x + z.board.w * 0.82 : x0 + W * 0.86, py = y0 + H * 0.2, r = Math.min(W, H) * 0.17, q = g.createRadialGradient(px - r * 0.4, py - r * 0.4, 0, px, py, r);
      q.addColorStop(0, '#ffd9a8'); q.addColorStop(0.5, '#c86b8f'); q.addColorStop(1, '#2c1550'); g.fillStyle = q; g.beginPath(); g.arc(px, py, r, 0, TAU); g.fill();
      g.strokeStyle = '#ffd9a877'; g.lineWidth = 5; g.beginPath(); g.ellipse(px, py, r * 1.7, r * 0.34, -0.35, 0, TAU); g.stroke();
    } else {   // snow, fir trees and northern lights
      for (let b = 0; b < 5; b++) { const q = g.createLinearGradient(0, y0, 0, y0 + H * 0.7); q.addColorStop(0, '#7dffd800'); q.addColorStop(0.5, b % 2 ? '#8fd6ff30' : '#7dffd82c'); q.addColorStop(1, '#7dffd800'); g.fillStyle = q; g.save(); g.translate(x0 + (b + 0.5) * W / 5, 0); g.transform(1, 0, -0.25 + rnd() * 0.5, 1, 0, 0); g.fillRect(-W * 0.07, y0, W * 0.14, H * 0.7); g.restore(); }
      for (const [col, s] of [['#0f3a55', 1], ['#0a2a40', 1.4]]) for (let x = x0 - 20; x < x0 + W + 20; x += 34 * s) { const h = (60 + rnd() * 60) * s, y = y0 + H; g.fillStyle = col; for (let t = 0; t < 3; t++) { g.beginPath(); g.moveTo(x, y - h - 4); g.lineTo(x - (13 + t * 7) * s, y - h * (0.66 - t * 0.3)); g.lineTo(x + (13 + t * 7) * s, y - h * (0.66 - t * 0.3)); g.fill(); } }
      for (let i = 0; i < 150; i++) { g.fillStyle = `rgba(255,255,255,${0.2 + rnd() * 0.6})`; g.beginPath(); g.arc(x0 + rnd() * W, y0 + rnd() * H, 0.8 + rnd() * 1.4, 0, TAU); g.fill(); }
    }
  }
  // an upright screen: the front of the stage, from the contestants' feet down. The board hangs on it.
  function paintFront(c, k, z, set) {
    const g = c.getContext('2d'), W = c.width / k, H = c.height / k, b = z.board, by = b.y - z.floor;
    g.setTransform(k, 0, 0, k, 0, 0);
    const bg = g.createLinearGradient(0, 0, 0, H);
    bg.addColorStop(0, A.mix(set.mid, set.low, 0.35)); bg.addColorStop(0.3, A.mix(set.low, set.top, 0.3)); bg.addColorStop(1, A.mix(set.top, '#000000', 0.35));
    g.fillStyle = bg; g.fillRect(0, 0, W, H);
    for (let x = W / 2 % 39; x < W; x += 39) { g.fillStyle = '#00000030'; g.fillRect(x, 0, 2, H); g.fillStyle = '#ffffff0a'; g.fillRect(x + 2, 0, 1, H); }
    const lip = g.createLinearGradient(0, 0, W, 0); lip.addColorStop(0, '#7a4a12'); lip.addColorStop(0.5, set.edge); lip.addColorStop(1, '#7a4a12');
    g.fillStyle = lip; g.fillRect(0, 0, W, 3); g.fillStyle = '#00000066'; g.fillRect(0, 3, W, 5);
    g.fillStyle = A.mix(set.top, '#000000', 0.45); g.beginPath(); round(g, b.x - 7, by - 7, b.w + 14, b.h + 14, 16); g.fill();
  }
  // the light in the wall: white, so its colour can change. Rings round the wheel; tubes round the board and in the columns
  function paintRingLight(c, k, r) {
    const g = c.getContext('2d'), C = c.width / 2 / k;
    g.setTransform(k, 0, 0, k, 0, 0); g.clearRect(0, 0, C * 2, C * 2);
    const q = g.createRadialGradient(C, C, r * 1.02, C, C, C); q.addColorStop(0, '#ffffff66'); q.addColorStop(0.3, '#ffffff26'); q.addColorStop(1, '#ffffff00');
    g.fillStyle = q; g.fillRect(0, 0, C * 2, C * 2);
    g.shadowColor = '#fff'; g.shadowBlur = 16 * k; g.strokeStyle = '#ffffff'; g.lineWidth = 3.2;
    g.beginPath(); g.arc(C, C, r * 1.2 + 16.5, 0, TAU); g.stroke(); g.shadowBlur = 0;
  }
  function paintBoardLight(c, k, z, m, x0, y0) {
    const g = c.getContext('2d'), b = z.board, W = c.width / k, H = c.height / k;
    g.setTransform(k, 0, 0, k, -x0 * k, -y0 * k); g.clearRect(x0, y0, W, H);
    const cx = b.x + b.w / 2, cy = b.y + b.h / 2;
    g.save(); g.translate(cx, cy); g.scale((b.w / 2 + m) / 100, (b.h / 2 + m) / 100);
    const q = g.createRadialGradient(0, 0, 40, 0, 0, 100); q.addColorStop(0, '#ffffffb0'); q.addColorStop(0.6, '#ffffff4a'); q.addColorStop(1, '#ffffff00');
    g.fillStyle = q; g.fillRect(-100, -100, 200, 200); g.restore();
    g.shadowColor = '#fff'; g.shadowBlur = 14 * k; g.strokeStyle = '#fff'; g.lineWidth = 3;
    const o = z.land ? z.frame * 0.52 : 4; g.beginPath(); round(g, b.x - o, b.y - o, b.w + o * 2, b.h + o * 2, 14); g.stroke(); g.shadowBlur = 0;
  }

  /** o: { wedges, wheel (a theme of LuckyArt.WHEELS), set (of LuckyArt.STAGES), font, onLost } → null without WebGL */
  function create(holder, o) {
    const T = window.THREE;
    if (!T || !canvas(2).getContext('2d')) return null;
    const area = Math.max(1, holder.clientWidth * holder.clientHeight), dpr = window.devicePixelRatio || 1;
    const cap = Math.max(1, Math.min(dpr, 2, Math.sqrt(3.6e6 / area)));   // a big screen doesn't need every pixel of itself
    const renderer = GL3.renderer({ alpha: false }, { onLost: o.onLost, cap });
    if (!renderer) return null;
    const scene = new T.Scene(), camera = new T.PerspectiveCamera(30, 1, 0.5, 60);
    const stg = GL3.stage(renderer, scene, { exposure: 'none', hemi: false, key: false, env: false }), low = stg.low;
    let theme = o.wheel, set = o.set, wedges = o.wedges, slice = TAU / wedges.length, z = null, draws = 0;
    holder.prepend(renderer.domElement);
    const c0 = new T.Color(), c1 = new T.Color(), m4 = new T.Matrix4(), rot = new T.Matrix4();
    const add = (parent, geo, mat, x = 0, y = 0, zz = 0) => { const m = new T.Mesh(geo, mat); m.position.set(x, y, zz); parent.add(m); return m; };
    const flat = (map, more) => new T.MeshBasicMaterial({ map, transparent: true, depthWrite: false, ...more });
    const shine = (map, color, opacity = 1) => flat(map, { color, opacity, blending: T.AdditiveBlending });
    const plane = new T.PlaneGeometry(1, 1);
    const X = (px) => (px - z.w / 2) / PX, Y = (py) => (z.h / 2 - py) / PX;
    // a page rectangle at another depth: seen from the camera it covers the same pixels
    const put = (m, x, y, w, h, depth) => { const s = (EYE - depth) / EYE, ax = camera.position.x, ay = camera.position.y; m.position.set(ax + (X(x + w / 2) - ax) * s, ay + (Y(y + h / 2) - ay) * s, depth); m.scale.set((w / PX) * s, (h / PX) * s, 1); };

    // -- the room
    const wallTex = new T.CanvasTexture(canvas(8)), ringTex = new T.CanvasTexture(canvas(8)), boardTex = new T.CanvasTexture(canvas(8));
    for (const t of [wallTex, ringTex, boardTex]) { t.generateMipmaps = false; t.minFilter = T.LinearFilter; }
    const wallMat = new T.MeshBasicMaterial({ map: wallTex }), ringMat = shine(ringTex, '#ffcf6b'), boardMat = shine(boardTex, '#b07cff');
    const wall = add(scene, plane, wallMat), ringLight = add(scene, plane, ringMat), boardLight = add(scene, plane, boardMat);
    const frontTex = new T.CanvasTexture(canvas(8)), frontMat = new T.MeshBasicMaterial({ map: frontTex }), front = add(scene, plane, frontMat);
    frontTex.generateMipmaps = false; frontTex.minFilter = T.LinearFilter; front.renderOrder = 2; boardLight.renderOrder = 3;
    const mirror = low ? null : new T.Group();
    if (mirror) { scene.add(mirror); mirror.scale.y = -1; for (const m of [wall, ringLight, boardLight]) mirror.add(m.clone()); }
    const floorC = canvas(256), floorTex = new T.CanvasTexture(floorC);
    const paintFloor = () => {
      const g = floorC.getContext('2d'), q = g.createLinearGradient(0, 0, 0, 256);
      q.addColorStop(0, A.mix(set.floor, set.mid, 0.55)); q.addColorStop(0.3, A.mix(set.floor, set.mid, 0.2)); q.addColorStop(1, A.mix(set.floor, '#000000', 0.35));
      g.fillStyle = q; g.fillRect(0, 0, 256, 256);
      g.fillStyle = set.edge + '14'; for (let i = 0; i <= 256; i += 16) { g.fillRect(i, 0, 1, 256); g.fillRect(0, i, 256, 1); }
      floorTex.needsUpdate = true;
    };
    paintFloor();
    const floorMat = new T.MeshBasicMaterial({ map: floorTex, transparent: !low, opacity: low ? 1 : 0.76 });
    const floor = add(scene, new T.PlaneGeometry(1, 1), floorMat); floor.rotation.x = -Math.PI / 2;
    // who's on stage: a pool of light on the floor under each podium
    const poolTex = glow(T, [[0, '#ffffff'], [0.35, '#ffffff90'], [1, '#ffffff00']]);
    const pools = [];
    // -- spotlights: a cone of light each, hung in the rig above
    const coneC = canvas(64, 256);
    { const g = coneC.getContext('2d'); for (let y = 0; y < 256; y++) { const w = 2.5 + y * 0.115, a = 0.62 * (1 - y / 256) ** 1.15 + 0.05 * (1 - y / 256), q = g.createLinearGradient(32 - w, 0, 32 + w, 0); q.addColorStop(0, '#ffffff00'); q.addColorStop(0.5, `rgba(255,255,255,${a})`); q.addColorStop(1, '#ffffff00'); g.fillStyle = q; g.fillRect(32 - w, y, w * 2, 1); } }
    const coneTex = new T.CanvasTexture(coneC), cone = new T.PlaneGeometry(1, 1); cone.translate(0, -0.5, 0);
    const beams = Array.from({ length: low ? 3 : 6 }, (_, i) => {
      const mat = shine(coneTex, '#ffffff', 0), m = add(scene, cone, mat), lens = add(scene, plane, shine(poolTex, '#ffffff', 0));
      return { m, mat, lens, i, on: true, x: 0, y: 0, tx: 0, ty: 0, a: 0, ta: 0, col: new T.Color('#ffffff'), tcol: new T.Color('#ffffff') };
    });
    // dust in the light
    let dust = null;
    if (!low) {
      const p = new Float32Array(48 * 3); for (let i = 0; i < 48; i++) { p[i * 3] = Math.random() - 0.5; p[i * 3 + 1] = Math.random() - 0.5; p[i * 3 + 2] = -Math.random() * 3; }
      const geo = new T.BufferGeometry(); geo.setAttribute('position', new T.BufferAttribute(p, 3));
      dust = new T.Points(geo, new T.PointsMaterial({ map: poolTex, size: 0.075, color: '#ffe9c4', transparent: true, opacity: 0.35, depthWrite: false, blending: T.AdditiveBlending })); scene.add(dust);
    }

    // -- metal and enamel
    const goldCap = matcap(T, '#dc9c33', '#3a1c04', '#ffefb0', '#ffcf7a99'), chromeCap = matcap(T, '#c5cce0', '#262a44', '#ffffff', '#c9b6ff99'), redCap = matcap(T, '#e0263f', '#3d0412', '#ff9aa6', '#ff704f88');
    const cap2 = (map, color = '#ffffff') => new T.MeshMatcapMaterial({ matcap: map, color });
    const enamelCap = matcap(T, '#6a5aa8', '#0c0822', '#cbbcff', '#8f7bff66');
    const gold = cap2(goldCap), chrome = cap2(chromeCap), red = cap2(redCap), enamel = cap2(enamelCap, theme.ring);
    const lathe = (pts, seg = low ? 64 : 128) => { if (pts[0][0] < pts.at(-1)[0]) pts.reverse(); const geo = new T.LatheGeometry(pts.map(([r, h]) => new T.Vector2(r, h)), seg); geo.rotateX(Math.PI / 2); return geo; };

    // -- the wheel. Everything here is in wheel radii; `rig` puts it in its place
    const rig = new T.Group(); scene.add(rig);
    for (const s of [-1, 1]) {   // the legs
      const leg = add(rig, new T.BoxGeometry(0.13, 1.7, 0.1), cap2(enamelCap, '#b9a7ff'), s * 1.02, -1.35, -0.16); leg.rotation.z = s * 0.3;
      const trim = add(rig, new T.BoxGeometry(0.022, 1.7, 0.02), gold, s * 1.02, -1.35, -0.1); trim.rotation.z = s * 0.3;
    }
    add(rig, lathe([[1.0, -0.06], [1.0, 0.05], [1.018, 0.078], [1.036, 0.07], [1.046, 0.035]]), gold);
    add(rig, lathe([[1.044, 0.036], [1.105, 0.024], [1.166, 0.036]]), enamel);
    add(rig, lathe([[1.164, 0.035], [1.176, 0.076], [1.195, 0.084], [RING, 0.05], [RING, -0.12], [1.12, -0.14]]), gold);
    // the bulbs stand still in the ring, so their light can run round it
    const bulbMat = new T.MeshBasicMaterial(), bulbs = new T.InstancedMesh(new T.SphereGeometry(0.026, 10, 8), bulbMat, BULBS), spots = [];
    for (let i = 0; i < BULBS; i++) {
      const a = Math.PI / 2 - ((i + 0.5) * TAU) / BULBS, x = Math.cos(a) * 1.105, y = Math.sin(a) * 1.105;
      bulbs.setMatrixAt(i, m4.makeTranslation(x, y, 0.045)); bulbs.setColorAt(i, c0.set('#ffffff')); spots.push(x, y, 0.07);
    }
    rig.add(bulbs);
    let halos = null;
    if (!low) {
      const geo = new T.BufferGeometry();
      geo.setAttribute('position', new T.Float32BufferAttribute(spots, 3)); geo.setAttribute('color', new T.Float32BufferAttribute(new Float32Array(BULBS * 3), 3));
      halos = new T.Points(geo, new T.PointsMaterial({ map: poolTex, size: 0.3, vertexColors: true, transparent: true, depthWrite: false, blending: T.AdditiveBlending })); rig.add(halos);
    }
    const spinner = new T.Group(); rig.add(spinner);
    const size = low ? 1024 : 2048, faceC = canvas(size), blurC = canvas(low ? 256 : 512), faceTex = new T.CanvasTexture(faceC), blurTex = new T.CanvasTexture(blurC);
    faceTex.anisotropy = low ? 2 : Math.min(8, renderer.capabilities.getMaxAnisotropy());
    const disc = new T.CircleGeometry(1.001, low ? 64 : 128);
    const faceMat = new T.MeshBasicMaterial({ map: faceTex }); add(spinner, disc, faceMat, 0, 0, 0.01);
    const blurMat = flat(blurTex, { opacity: 0 }), blur = add(spinner, disc, blurMat, 0, 0, 0.014);
    // the wedge it stopped on stays lit and the others step back
    const dimMat = new T.MeshBasicMaterial({ color: '#04020f', transparent: true, opacity: 0, depthWrite: false }), litMat = new T.MeshBasicMaterial({ color: '#ffe9a8', transparent: true, opacity: 0, depthWrite: false, blending: T.AdditiveBlending });
    const dim = add(spinner, new T.CircleGeometry(1, 8), dimMat, 0, 0, 0.018), lit = add(spinner, new T.CircleGeometry(1, 8), litMat, 0, 0, 0.02);
    const bars = new T.InstancedMesh(new T.BoxGeometry(0.013, 0.7, 0.022), gold, 24), pegs = new T.InstancedMesh(new T.CylinderGeometry(0.014, 0.019, 0.075, 10), chrome, 24);
    spinner.add(bars, pegs);
    const paint = () => {
      slice = TAU / wedges.length;
      A.paintFace(faceC, wedges, theme, o.font); faceTex.needsUpdate = true;
      A.paintBlur(blurC, faceC, wedges.length); blurTex.needsUpdate = true;
      dim.geometry.dispose(); lit.geometry.dispose();
      lit.geometry = new T.CircleGeometry(0.998, 14, Math.PI / 2 - slice / 2, slice); dim.geometry = new T.CircleGeometry(0.998, 80, Math.PI / 2 + slice / 2, TAU - slice);
      bars.count = pegs.count = wedges.length;
      for (let i = 0; i < wedges.length; i++) {
        rot.makeRotationZ(-i * slice);
        bars.setMatrixAt(i, m4.makeTranslation(0, 0.645, 0.022).premultiply(rot));
        pegs.setMatrixAt(i, m4.makeRotationX(Math.PI / 2).setPosition(0, PEG, 0.05).premultiply(rot));
      }
      bars.instanceMatrix.needsUpdate = pegs.instanceMatrix.needsUpdate = true;
    };
    add(spinner, lathe([[0.335, 0.012], [0.325, 0.045], [0.3, 0.05], [0.285, 0.036], [0.25, 0.04], [0.235, 0.09], [0.2, 0.105], [0.0, 0.105]], 64), gold);
    // the light on the lacquer stays where it is while the wheel turns under it
    const glossC = canvas(256);
    { const g = glossC.getContext('2d'), sh = g.createRadialGradient(108, 100, 40, 128, 128, 128); sh.addColorStop(0, '#00000000'); sh.addColorStop(0.72, '#00000010'); sh.addColorStop(1, '#04021c8a');
      g.beginPath(); g.arc(128, 128, 128, 0, TAU); g.clip(); g.fillStyle = sh; g.fillRect(0, 0, 256, 256);
      for (const [x, y, r, a] of [[80, 60, 92, 0.3], [70, 44, 42, 0.2], [186, 214, 60, 0.12]]) { const q = g.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, `rgba(255,255,255,${a})`); q.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = q; g.fillRect(0, 0, 256, 256); }
      g.globalCompositeOperation = 'lighter'; g.strokeStyle = '#ffffff30'; g.lineWidth = 10; g.beginPath(); g.arc(128, 128, 117, -2.7, -1.75); g.stroke(); }
    add(rig, new T.CircleGeometry(1, 64), flat(new T.CanvasTexture(glossC)), 0, 0, 0.028);
    // the jewel stays upright
    const hubC = canvas(256), hubTex = new T.CanvasTexture(hubC), paintHub = () => { A.paintHub(hubC, theme); hubTex.needsUpdate = true; };
    paintHub();
    const gemMat = new T.MeshBasicMaterial({ color: '#ffcf6b' });
    add(rig, new T.TorusGeometry(0.172, 0.016, 10, 48), gemMat, 0, 0, 0.112);
    add(rig, new T.CircleGeometry(0.165, 48), new T.MeshBasicMaterial({ map: hubTex }), 0, 0, 0.112);
    // the flapper: hung from a gold block on the ring, its tip between the pegs
    const shade = add(rig, plane, flat(poolTex, { color: '#02010c', opacity: 0.5 }), 0.03, 1.0, 0.03); shade.scale.set(0.22, 0.4, 1);
    const flap = new T.Group(); flap.position.set(0, HANG, 0.105); rig.add(flap);
    const sh = new T.Shape(); sh.moveTo(-0.062, 0.02); sh.lineTo(0.062, 0.02); sh.bezierCurveTo(0.07, -0.09, 0.03, -0.2, 0.011, -0.292); sh.quadraticCurveTo(0, -0.31, -0.011, -0.292); sh.bezierCurveTo(-0.03, -0.2, -0.07, -0.09, -0.062, 0.02);
    add(flap, new T.ExtrudeGeometry(sh, { depth: 0.022, bevelEnabled: true, bevelSize: 0.009, bevelThickness: 0.009, bevelSegments: 2, curveSegments: 10 }), red);
    add(flap, new T.BoxGeometry(0.012, 0.18, 0.012), gold, 0, -0.1, 0.036);
    const block = add(rig, new T.BoxGeometry(0.25, 0.085, 0.09), gold, 0, HANG + 0.03, 0.09); block.renderOrder = 1;
    const pin = add(rig, new T.CylinderGeometry(0.034, 0.034, 0.06, 20), chrome, 0, HANG + 0.005, 0.15); pin.rotation.x = Math.PI / 2;
    paint();

    // ---------- where everything is. z: { w, h, wheel: {x, y, r}, board: {x, y, w, h}, pods: [{x, y, w, color}], floor,
    // axis (the eye level), rig (the lamps' height), land, columns: [x], colw }, all in page px
    function layout(next) {
      z = next;
      renderer.setSize(z.w, z.h, false);
      const full = 2 * Math.max(z.axis, z.h - z.axis);
      camera.fov = (Math.atan(full / 2 / PX / EYE) * 360) / Math.PI; camera.aspect = z.w / full;
      camera.position.set(0, Y(z.axis), EYE); camera.setViewOffset(z.w, full, 0, full / 2 - z.axis, z.w, z.h);
      const m = 24, base = z.axis + (z.floor - z.axis) * (EYE / (EYE + BACK)), x0 = -m, y0 = -m, W = z.w + m * 2, H = Math.max(40, base - y0);
      const k = Math.min(low ? 0.6 : 1, 1400 / W), keep = `${set.name}|${JSON.stringify([z.w, Math.round(H), z.wheel, z.board, z.columns, z.frame])}`;
      if (keep !== wall.userData.keep) {   // painted once for a size, not every time something moves
        wall.userData.keep = keep;
        const fit = (tex, w, h) => { const c = tex.image; c.width = Math.max(2, Math.round(w)); c.height = Math.max(2, Math.round(h)); tex.dispose(); tex.needsUpdate = true; return c; };
        paintWall(fit(wallTex, W * k, H * k), k, z, set, x0, y0);
        const R = z.wheel.r * 1.85, rk = Math.min(1, 512 / (R * 2)); paintRingLight(fit(ringTex, R * 2 * rk, R * 2 * rk), rk, z.wheel.r);
        const bm = z.land ? 90 : 46, b = z.board, bk = Math.min(0.8, 700 / (b.w + bm * 2)); paintBoardLight(fit(boardTex, (b.w + bm * 2) * bk, (b.h + bm * 2) * bk), bk, z, bm, b.x - bm, b.y - bm);
        put(ringLight, z.wheel.x - R, z.wheel.y - R, R * 2, R * 2, -BACK + 0.02); put(boardLight, b.x - bm, b.y - bm, b.w + bm * 2, b.h + bm * 2, z.land ? -BACK + 0.03 : FRONT + 0.02);
        front.visible = !z.land;
        if (!z.land) { const fh = z.h - z.floor + 4; paintFront(fit(frontTex, z.w, fh), 1, z, set); put(front, 0, z.floor, z.w, fh, FRONT); }
      }
      put(wall, x0, y0, W, H, -BACK);
      const fy = Y(z.floor);
      const near = z.land ? 13 : FRONT;   // on an upright screen the stage ends at its front panel
      floor.scale.set((z.w / PX) * 1.6 + 2, BACK + near, 1); floor.position.set(0, fy, (near - BACK) / 2); if (mirror) mirror.visible = z.land; floorMat.transparent = z.land && !low; floorMat.opacity = floorMat.transparent ? 0.76 : 1;
      floorTex.wrapS = floorTex.wrapT = T.ClampToEdgeWrapping;
      if (mirror) { mirror.position.y = 2 * fy; [wall, ringLight, boardLight].forEach((from, i) => { const to = mirror.children[i]; to.position.copy(from.position); to.scale.copy(from.scale); }); }
      beams.forEach((b, i) => {
        const n = beams.length, px = z.w * ((i + 0.5) / n); b.x = X(px); b.y = Y(z.rig);
        b.lens.position.set(b.x, b.y, -1.1); b.lens.scale.setScalar(z.land ? 0.62 : 0.4);
        if (!b.set) { b.set = true; b.tx = b.x * 0.8; b.ty = fy; b.cx = b.tx; b.cy = b.ty; }
      });
      if (dust) { dust.scale.set(z.w / PX * 1.1, z.h / PX, 1); dust.position.y = 0; }
      while (pools.length < z.pods.length) { const p = add(scene, plane, shine(poolTex, '#ffffff', 0)); p.rotation.x = -Math.PI / 2; pools.push(p); }
      pools.forEach((p, i) => { const d = z.pods[i]; p.visible = !!d; if (!d) return; p.position.set(X(d.x + d.w / 2), fy + 0.01, 0.6); p.scale.set((d.w / PX) * 1.5, 2.6, 1); p.material.color.set(d.color); });
    }

    // ---------- what the lights are doing. A mood is how the room looks while something lasts; a cue is a moment on top.
    // room: how bright the wall is · ring / board: the light round the wheel / the board · aim: what each beam is for
    const MOODS = {
      open: { room: 0.95, ring: 0.6, board: 0.5, aim: ['roam', 'roam', 'roam'], beam: 0.3 },
      turn: { room: 0.88, ring: 0.8, board: 0.4, aim: ['who', 'wheel', 'roam'], beam: 0.36 },
      wheel: { room: 0.55, ring: 1, board: 0.16, aim: ['wheel', 'wheel', 'who'], beam: 0.42 },
      letter: { room: 0.8, ring: 0.5, board: 0.85, aim: ['who', 'board', 'wheel'], beam: 0.34 },
      solve: { room: 0.32, ring: 0.1, board: 0.8, aim: ['who', 'board', 'off'], beam: 0.5 },
      toss: { room: 0.62, ring: 0.2, board: 1, aim: ['board', 'roam', 'roam'], beam: 0.34 },
      final: { room: 0.34, ring: 0.14, board: 1, aim: ['board', 'board', 'roam'], beam: 0.34 },
      win: { room: 1.1, ring: 0.9, board: 0.9, aim: ['who', 'roam', 'roam'], beam: 0.42 },
      dark: { room: 0.5, ring: 0.25, board: 0.5, aim: ['roam', 'off', 'off'], beam: 0.2 },
    };
    const CUES = { bust: 1.7, miss: 0.7, hit: 0.5, pulse: 0.7, jackpot: 2.4, solve: 3.4, open: 2.8 };
    let mood = { ...MOODS.open, name: 'open', who: null, hue: null }, cues = [];
    const live = { room: 0.2, ring: 0, board: 0, lit: 0, dim: 0, lean: 0, red: 0 };
    const ringCol = new T.Color('#ffcf6b'), boardCol = new T.Color('#b07cff'), ringTo = new T.Color(), boardTo = new T.Color();
    const setMood = (name, data = {}) => { mood = { ...(MOODS[name] || MOODS.open), name, ...data }; };
    const cue = (kind, data = {}) => { if (CUES[kind]) cues.push({ kind, t: 0, len: CUES[kind], ...data }); };

    function spotOn(what, b, now, move) {
      const fy = Y(z.floor);
      if (what === 'wheel') return [X(z.wheel.x) + (b.i % 2 ? 0.35 : -0.35), Y(z.wheel.y) - 0.3];
      if (what === 'board' && z.land) return [X(z.board.x + z.board.w * (0.3 + 0.4 * (b.i % 2))), Y(z.board.y + z.board.h * 0.8)];
      if (what === 'who') { const p = z.pods.find((d) => d.id === mood.who); if (p) return [X(p.x + p.w / 2), Y(p.y + p.h * 0.6)]; }
      const k = move ? Math.sin(now / 3100 + b.i * 1.7) : 0;
      return [b.x * 0.9 + k * 0.9, fy];
    }

    /** s: { angle, flap (radians), speed (rad/s), near (0…1: about to stop), lit (a wedge's index, or null), motion } → true
        while something here is still moving, so the caller keeps the full frame rate */
    function frame(now, dt, s) {
      if (!z) return false;
      const move = s.motion, ease = (rate) => (move ? 1 - Math.exp(-rate * dt) : 1);
      let busy = false;
      const toward = (key, to, rate) => { const d = to - live[key]; if (Math.abs(d) < 0.004) { live[key] = to; return; } live[key] += d * ease(rate); busy = true; };
      let red_ = 0, gild = 0, hit = 0, sweep = 0, open = 1;
      for (const c of cues) {
        c.t += dt; const u = c.t / c.len, out = 1 - smooth(0.45, 1, u);
        if (c.kind === 'bust') red_ = Math.max(red_, out);
        else if (c.kind === 'miss') red_ = Math.max(red_, out * 0.4);
        else if (c.kind === 'hit') hit = Math.max(hit, 1 - u);
        else if (c.kind === 'pulse') gild = Math.max(gild, 0.6 * out);
        else if (c.kind === 'jackpot') { gild = Math.max(gild, out); sweep = Math.max(sweep, out * 0.6); }
        else if (c.kind === 'solve') { gild = Math.max(gild, 0.8 * out); sweep = Math.max(sweep, out); }
        else if (c.kind === 'open') { open = Math.min(open, smooth(0, 0.7, u)); sweep = Math.max(sweep, 1 - smooth(0.6, 1, u)); }
      }
      cues = cues.filter((c) => c.t < c.len); if (cues.length) busy = true;
      const last = cues.at(-1);
      toward('room', mood.room * (1 - 0.72 * red_) * (0.35 + 0.65 * open) + 0.16 * gild, 5); toward('red', red_, 14);
      toward('ring', Math.max(mood.ring * (1 - red_ * 0.6), gild) * open, 6); toward('board', Math.min(1.35, mood.board * (1 - red_ * 0.7) + hit * 0.5 + gild * 0.3) * open, hit ? 18 : 6);
      toward('lit', s.lit != null ? 1 : 0, 9); toward('dim', s.lit != null ? 1 : 0, 6); toward('lean', move ? s.near : 0, s.near ? 3.2 : 4.5);

      // the wall takes the mood's brightness, and turns red with a bust
      const warm = live.red; wallMat.color.setRGB(live.room * (1 + 0.35 * warm), live.room * (1 - 0.62 * warm), live.room * (1 - 0.5 * warm));
      const L = set.lights;
      ringTo.set(warm > 0.05 ? '#ff2a4a' : last?.color || mood.hue || L[0]); boardTo.set(warm > 0.05 ? '#ff2a4a' : last?.kind === 'solve' || last?.kind === 'jackpot' ? L[Math.floor(now / 260) % L.length] : mood.name === 'solve' ? L[3] : mood.name === 'final' ? L[2] : L[1]);
      ringCol.lerp(ringTo, ease(7)); boardCol.lerp(boardTo, ease(7));
      const breathe = move ? 0.94 + 0.06 * Math.sin(now / 900) : 1;
      ringMat.color.copy(ringCol).multiplyScalar(live.ring * breathe); boardMat.color.copy(boardCol).multiplyScalar(live.board * breathe * 0.85);
      floorMat.color.setScalar(clamp(live.room * 1.05, 0.25, 1.1)); frontMat.color.setRGB(clamp(live.room + 0.12, 0.35, 1.05) * (1 + 0.25 * warm), clamp(live.room + 0.12, 0.35, 1.05) * (1 - 0.5 * warm), clamp(live.room + 0.12, 0.35, 1.05) * (1 - 0.4 * warm));

      beams.forEach((b, i) => {
        const what = sweep > 0.05 ? 'sweep' : mood.aim[i % mood.aim.length] || 'off';
        let [x, y] = what === 'sweep' ? [b.x * 0.5 + Math.sin(now / 420 + i * 1.3) * (z.w / PX) * 0.42, Y(z.floor)] : spotOn(what, b, now, move);
        const on = what === 'off' ? 0 : what === 'sweep' ? 0.5 * sweep + 0.12 : what === 'who' ? mood.beam * 1.25 : what === 'roam' ? mood.beam * 0.6 : mood.beam;
        b.cx += (x - b.cx) * ease(what === 'sweep' ? 9 : 4.5); b.cy += (y - b.cy) * ease(6);
        const a = on * (1 - 0.8 * warm) * open; if (Math.abs(a - b.a) > 0.004) { b.a += (a - b.a) * ease(6); busy = true; }
        if (what !== 'roam' && Math.hypot(x - b.cx, y - b.cy) > 0.02) busy = true;
        b.tcol.set(warm > 0.3 ? '#ff4058' : what === 'who' ? mood.color || '#ffffff' : what === 'sweep' ? L[i % L.length] : i % 2 ? L[1] : L[0]);
        if (what === 'who') b.tcol.lerp(c0.set('#ffffff'), 0.55);
        b.col.lerp(b.tcol, ease(6));
        const dx = b.cx - b.x, dy = b.cy - b.y, len = Math.hypot(dx, dy) * 1.14;
        b.m.position.set(b.x, b.y, -1.2); b.m.rotation.z = Math.atan2(dx, -dy); b.m.scale.set(len * 0.62, len, 1);
        b.mat.color.copy(b.col); b.mat.opacity = b.a; b.lens.material.color.copy(b.col); b.lens.material.opacity = Math.min(1, b.a * 2.2);
        b.m.visible = b.lens.visible = b.a > 0.01;
      });
      pools.forEach((p, i) => { const d = z.pods[i]; if (d) p.material.opacity = (d.id === mood.who ? 0.95 : 0.3) * clamp(live.room + 0.25, 0.3, 1) * open; });
      if (dust) { if (move) dust.rotation.z = Math.sin(now / 9000) * 0.06; if (move) dust.position.x = Math.sin(now / 7000) * 0.3; dust.material.opacity = 0.16 + 0.2 * live.room; }

      // the wheel: it leans in while it's about to stop, held at the pointer
      const scale = (z.wheel.r / PX) * (1 + (z.land ? 0.2 : 0.28) * live.lean) * 1, topY = Y(z.wheel.y) + (z.wheel.r / PX) * HANG;
      rig.scale.setScalar(scale); rig.position.set(X(z.wheel.x), topY - scale * HANG, 0);
      spinner.rotation.z = -s.angle; flap.rotation.z = s.flap;
      const fast = move ? smooth(4, 10, Math.abs(s.speed)) : 0;
      blurMat.opacity = fast; blur.visible = fast > 0.01; bars.visible = fast < 0.55; pegs.visible = fast < 0.85;
      if (s.lit != null) { lit.rotation.z = dim.rotation.z = -(s.lit + 0.5) * slice; }
      const beat = move && s.fresh < 1.3 ? 0.5 + 0.5 * Math.cos(s.fresh * 14.5) : 0.35;
      litMat.opacity = live.lit * (0.1 + 0.34 * beat * (s.fresh < 1.3 ? 1 : 0.3)); dimMat.opacity = live.dim * 0.5; lit.visible = dim.visible = live.lit > 0.01;
      const face = clamp(0.62 + 0.42 * live.room + 0.1 * live.ring, 0.5, 1); faceMat.color.setRGB(face, face * (1 - 0.35 * warm), face * (1 - 0.3 * warm));
      gemMat.color.set(mood.color || '#ffcf6b');

      // the bulbs: a slow walk, a chase while it turns, closing in on the pointer before it stops
      const step = Math.floor(now / (sweep || gild > 0.3 ? 95 : Math.abs(s.speed) > 0.4 ? 62 : 380)), g = halos?.geometry.attributes.color;
      c0.set(theme.bulbs[0]); c1.set(theme.bulbs[1]);
      for (let i = 0; i < BULBS; i++) {
        const from = Math.min(i + 0.5, BULBS - i - 0.5) / (BULBS / 2);   // 0 under the pointer … 1 at the bottom
        let on;
        if (!move) on = i % 2 ? 0.5 : 0.9;
        else if (warm > 0.05) on = 0.05 + 0.5 * smooth(0.55, 0, warm) * (from > warm ? 1 : 0);
        else if (sweep || gild > 0.3) on = (i + step) % 2 ? 1 : 0.18;
        else if (s.near > 0.02) on = from < 1.05 - s.near ? 0.95 : 0.14 + 0.3 * (1 - s.near);
        else if (s.lit != null) on = from < 0.17 ? 1 : 0.32;
        else on = (i + step) % 4 === 0 ? 1 : Math.abs(s.speed) > 0.4 ? 0.22 : 0.42;
        const tint = warm > 0.05 ? c1.set('#ff3b55') : i % 2 ? c1.set(theme.bulbs[1]) : c0;
        c0.set(theme.bulbs[0]);
        bulbs.instanceColor.setXYZ(i, tint.r * on, tint.g * on, tint.b * on); g?.setXYZ(i, tint.r * on * on, tint.g * on * on, tint.b * on * on);
      }
      bulbs.instanceColor.needsUpdate = true; if (g) g.needsUpdate = true;
      if (s.still) renderer.renderStill(scene, camera); else renderer.render(scene, camera);
      draws++;
      return busy;
    }

    function dispose() {
      const seen = new Set();
      const drop = (x) => { if (x && !seen.has(x)) { seen.add(x); x.map?.dispose?.(); x.matcap?.dispose?.(); x.dispose?.(); } };
      scene.traverse((m) => { drop(m.geometry); [].concat(m.material || []).forEach(drop); if (m.isInstancedMesh) m.dispose(); });
      stg.dispose(); renderer.dispose(); renderer.domElement.remove();
    }
    return {
      layout, frame, mood: setMood, cue, dispose, renderer, low,
      setWedges(list) { wedges = list; paint(); },
      setWheel(next) { theme = next; enamel.color.set(theme.ring); paint(); paintHub(); },
      setStage(next) { set = next; paintFloor(); if (wall.userData) wall.userData.keep = ''; if (z) layout(z); },
      repaint: paint, draws: () => draws, info: () => renderer.info.render,
    };
  }
  return { create, RING, HANG };
})();
