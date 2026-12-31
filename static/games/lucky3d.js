// The game-show studio of UI.lucky (three.js): the prize wheel on its stand, a ring of bulbs, spotlights and a
// mirror floor. lucky.js owns the rules of motion (where the wheel is, when it stops) and calls frame() with it;
// this file only draws. Without WebGL lucky.js draws its flat SVG wheel instead.
const Lucky3D = (() => {
  const R = 5, FLOOR = -6.35, BULBS = 38, TAU = Math.PI * 2;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const smooth = (a, b, v) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };

  // ---------- the painted face: iconic broadcast Wheel-of-Fortune craft (stacked cash numerals + crisp radial labels)
  function paintFace(g, size, wedges, o) {
    const C = size / 2, k = size / 2048, slice = TAU / wedges.length;
    const topCash = Math.max(0, ...wedges.map((x) => (typeof x.value === 'number' ? x.value : 0)));
    g.clearRect(0, 0, size, size);
    wedges.forEach((w, i) => {
      const mid = -Math.PI / 2 + (i + 0.5) * slice, a0 = mid - slice / 2, a1 = mid + slice / 2, col = o.colorOf(w, i);
      let ink = o.inkOf(col);
      g.save();
      g.beginPath(); g.moveTo(C, C); g.arc(C, C, C, a0, a1); g.closePath(); g.clip();
      // base fill
      g.fillStyle = col; g.fillRect(0, 0, size, size);
      g.translate(C, C); g.rotate(mid + Math.PI / 2);   // now -y points out through the middle of this wedge
      // curated luxury gradients for special & top-dollar wedges
      if (w.value === 'bankrupt' || w.value === 'bust') {
        const bg = g.createLinearGradient(0, -C, 0, -C * 0.2);
        bg.addColorStop(0, '#1e192b'); bg.addColorStop(0.55, '#0e0b16'); bg.addColorStop(1, '#050408');
        g.fillStyle = bg; g.fillRect(-C, -C, C * 2, C);
        ink = '#f8f5ff';
      } else if (w.value === 'vacation') {
        const vg = g.createLinearGradient(0, -C, 0, -C * 0.24);
        vg.addColorStop(0, '#f59e0b'); vg.addColorStop(0.38, '#14b8a6'); vg.addColorStop(0.85, '#0284c7'); vg.addColorStop(1, '#0c4a6e');
        g.fillStyle = vg; g.fillRect(-C, -C, C * 2, C);
        ink = '#ffffff';
      } else if (w.value === 'jackpot') {
        const jg = g.createLinearGradient(0, -C, 0, -C * 0.24);
        jg.addColorStop(0, '#fff3b0'); jg.addColorStop(0.45, '#f59e0b'); jg.addColorStop(1, '#92400e');
        g.fillStyle = jg; g.fillRect(-C, -C, C * 2, C);
        for (let b = -7; b < 8; b++) { g.fillStyle = b % 2 ? '#ffffff55' : '#b4530928'; g.save(); g.translate(0, -C * 0.62); g.rotate(0.55); g.fillRect(-C, b * 64 * k, C * 2, 22 * k); g.restore(); }
        ink = '#1a1004';
      } else if (w.value === 'freespin' || w.value === 'freeplay') {
        const fg = g.createLinearGradient(0, -C, 0, -C * 0.24);
        fg.addColorStop(0, '#34d399'); fg.addColorStop(0.55, '#059669'); fg.addColorStop(1, '#064e3b');
        g.fillStyle = fg; g.fillRect(-C, -C, C * 2, C);
        ink = '#ffffff';
      } else if (w.value === 'mystery') {
        const mg = g.createLinearGradient(0, -C, 0, -C * 0.24);
        mg.addColorStop(0, '#6366f1'); mg.addColorStop(0.55, '#3730a3'); mg.addColorStop(1, '#1e1b4b');
        g.fillStyle = mg; g.fillRect(-C, -C, C * 2, C);
        ink = '#ffffff';
      } else if (typeof w.value === 'number' && (w.value === topCash || w.value >= 1000)) {
        for (let b = -7; b < 8; b += 2) { g.fillStyle = w.value === topCash ? '#ffffff44' : '#ffffff22'; g.save(); g.translate(0, -C * 0.64); g.rotate(0.52); g.fillRect(-C, b * 74 * k, C * 2, 24 * k); g.restore(); }
      }
      // satin studio lacquer shading: luminous outer rim, deep velvet toward hub
      const sh = g.createRadialGradient(0, 0, C * 0.16, 0, 0, C);
      sh.addColorStop(0, '#00000099'); sh.addColorStop(0.36, '#00000038'); sh.addColorStop(0.76, '#ffffff14'); sh.addColorStop(0.92, '#ffffff28'); sh.addColorStop(1, '#00000030');
      g.fillStyle = sh; g.fillRect(-C, -C, C * 2, C);
      // outer trim arc: crisp metallic pinstripe on every wedge, bold accent on special wedges
      const arcA0 = -Math.PI / 2 - slice / 2, arcA1 = -Math.PI / 2 + slice / 2;
      if (w.value === 'bankrupt' || w.value === 'bust') {
        g.strokeStyle = '#ef476f'; g.lineWidth = 14 * k; g.beginPath(); g.arc(0, 0, C * 0.968, arcA0, arcA1); g.stroke();
        g.strokeStyle = '#ffe8ad88'; g.lineWidth = 3 * k; g.beginPath(); g.arc(0, 0, C * 0.942, arcA0, arcA1); g.stroke();
      } else if (w.value === 'vacation' || w.value === 'jackpot' || w.value === 'freespin' || w.value === 'freeplay' || w.value === topCash) {
        g.strokeStyle = '#fff1c1cc'; g.lineWidth = 11 * k; g.beginPath(); g.arc(0, 0, C * 0.968, arcA0, arcA1); g.stroke();
      } else {
        g.strokeStyle = '#ffffff44'; g.lineWidth = 4 * k; g.beginPath(); g.arc(0, 0, C * 0.955, arcA0, arcA1); g.stroke();
      }
      g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
      if (typeof w.value === 'number') {
        // stacked Wheel-of-Fortune numerals: huge, crisp, zero horizontal squishing (tuned for 24 slots)
        const digits = String(w.value);
        const n = digits.length, px = (n <= 3 ? 114 : 92) * k, step = (n <= 3 ? 0.14 : 0.114) * C;
        const startR = n <= 3 ? 0.855 : 0.87;
        g.font = `800 ${px}px ${o.font}`;
        g.save();
        g.shadowColor = ink === '#fff' || ink === '#ffffff' ? 'rgba(0,0,0,0.62)' : 'rgba(255,255,255,0.4)';
        g.shadowBlur = 10 * k; g.shadowOffsetY = 4 * k;
        g.lineWidth = px * 0.12; g.strokeStyle = ink === '#fff' || ink === '#ffffff' ? '#00000099' : '#ffffff88';
        for (let d = 0; d < n; d++) {
          const y = -(startR - d * step) * C;
          g.strokeText(digits[d], 0, y); g.fillStyle = ink; g.fillText(digits[d], 0, y);
        }
        g.restore();
      } else if (w.value === 'bankrupt' || w.value === 'bust') {
        // classic Wheel of Fortune BANKRUPT: no skull, bold white-silver text reading from the outer rim inward
        g.save();
        g.translate(0, -0.61 * C); g.rotate(Math.PI / 2);
        let px = 76 * k;
        g.font = `800 ${px}px ${o.font}`;
        const label = 'BANKRUPT', maxW = 0.62 * C, wide = g.measureText(label).width;
        if (wide > maxW) { px = (px * maxW) / wide; g.font = `800 ${px}px ${o.font}`; }
        g.shadowColor = 'rgba(0,0,0,0.85)'; g.shadowBlur = 10 * k;
        g.lineWidth = px * 0.1; g.strokeStyle = '#000000cc';
        g.strokeText(label, 0, 0); g.fillStyle = '#ffffff'; g.fillText(label, 0, 0);
        g.restore();
      } else {
        // icon near the rim + bold radial lettering reading from the outer rim inward
        const [icon, ...rest] = String(w.label).split(' '), label = rest.join(' ') || icon;
        if (rest.length) { g.font = `${80 * k}px ${o.font}`; g.fillStyle = ink; g.fillText(icon, 0, -0.88 * C); }
        g.save();
        g.translate(0, -(rest.length ? 0.56 : 0.61) * C); g.rotate(Math.PI / 2);
        let px = 66 * k;
        g.font = `800 ${px}px ${o.font}`;
        const maxW = (rest.length ? 0.45 : 0.6) * C, wide = g.measureText(label).width;
        if (wide > maxW) { px = (px * maxW) / wide; g.font = `800 ${px}px ${o.font}`; }
        g.shadowColor = ink === '#1a1004' || ink === '#111' ? 'rgba(255,255,255,0.35)' : 'rgba(0,0,0,0.7)';
        g.shadowBlur = 8 * k; g.shadowOffsetX = 2 * k;
        g.lineWidth = px * 0.14; g.strokeStyle = ink === '#1a1004' || ink === '#111' ? '#ffffff88' : '#000000aa';
        g.strokeText(label, 0, 0); g.fillStyle = ink; g.fillText(label, 0, 0);
        g.restore();
      }
      g.restore();
      // sleek beveled brushed-gold divider between wedges
      g.strokeStyle = '#00000066'; g.lineWidth = 10 * k; g.beginPath(); g.moveTo(C, C); g.lineTo(C + Math.cos(a0) * C, C + Math.sin(a0) * C); g.stroke();
      g.strokeStyle = o.line; g.lineWidth = 5.5 * k; g.beginPath(); g.moveTo(C, C); g.lineTo(C + Math.cos(a0) * C, C + Math.sin(a0) * C); g.stroke();
    });
    // ornate center medallion backing + starburst ring around the hub
    const med = g.createRadialGradient(C, C, 0, C, C, C * 0.27);
    med.addColorStop(0, '#2a1d54'); med.addColorStop(0.75, '#130c29'); med.addColorStop(1, '#0b0718');
    g.fillStyle = med; g.beginPath(); g.arc(C, C, C * 0.265, 0, TAU); g.fill();
    g.strokeStyle = o.line; g.lineWidth = 10 * k; g.beginPath(); g.arc(C, C, C * 0.265, 0, TAU); g.stroke();
    g.strokeStyle = '#ffffff44'; g.lineWidth = 3 * k; g.beginPath(); g.arc(C, C, C * 0.242, 0, TAU); g.stroke();
    // subtle 12-point golden compass burst behind the 3D hub
    g.save(); g.translate(C, C); g.fillStyle = o.line + '55';
    for (let s = 0; s < 12; s++) {
      g.rotate(TAU / 12);
      g.beginPath(); g.moveTo(0, -C * 0.235); g.lineTo(10 * k, -C * 0.14); g.lineTo(-10 * k, -C * 0.14); g.closePath(); g.fill();
    }
    g.restore();
  }

  const glowTex = (T, stops) => {
    const c = document.createElement('canvas'); c.width = c.height = 128;
    const g = c.getContext('2d'), rg = g.createRadialGradient(64, 64, 0, 64, 64, 64);
    for (const [at, col] of stops) rg.addColorStop(at, col);
    g.fillStyle = rg; g.fillRect(0, 0, 128, 128);
    return new T.CanvasTexture(c);
  };

  /** o: { wedges, look (the theme), paint: { colorOf, inkOf, font }, onLost } → null when WebGL is missing */
  function create(stageEl, o) {
    const T = window.THREE;
    const probe = document.createElement('canvas').getContext('2d');
    if (!T || !probe) return null;
    const renderer = GL3.renderer({ alpha: true }, { onLost: o.onLost });
    if (!renderer) return null;
    const scene = new T.Scene(), camera = new T.PerspectiveCamera(32, 1, 0.1, 120);
    const stg = GL3.stage(renderer, scene, { exposure: 1.1, hemi: [0xffffff, 0x2a1c4a, 0.62], key: false, env: true });
    const low = stg.low;
    let look = o.look, draws = 0;
    stageEl.prepend(renderer.domElement);
    const std = (color, metalness, roughness, more) => new T.MeshStandardMaterial({ color, metalness, roughness, ...more });
    const add = (parent, geo, mat, x = 0, y = 0, z = 0) => { const m = new T.Mesh(geo, mat); m.position.set(x, y, z); parent.add(m); return m; };

    // -- lights
    const key = new T.SpotLight(0xfff3dd, 1.15, 70, Math.PI / 5, 0.45); key.position.set(5, 11, 17); scene.add(key);
    const mood = new T.PointLight(0xff2244, 0, 30, 1.5); mood.position.set(0, 1, 7); scene.add(mood);      // red on a bust, gold on a win
    const turnLight = new T.PointLight(0xffd166, 0, 18, 1.6); turnLight.position.set(0, 0, 4); scene.add(turnLight);  // whose spin it is

    // -- the set
    const backC = document.createElement('canvas'); backC.width = 512; backC.height = 256;
    const backTex = new T.CanvasTexture(backC);
    const paintBack = () => {
      const g = backC.getContext('2d'), rg = g.createRadialGradient(256, 118, 12, 256, 118, 300);
      rg.addColorStop(0, look.back[0]); rg.addColorStop(0.52, look.back[1]); rg.addColorStop(1, '#04020a');
      g.fillStyle = rg; g.fillRect(0, 0, 512, 256);
      // concentric broadcast studio arches behind the wheel
      for (const rr of [96, 148, 206]) {
        g.strokeStyle = look.bulbs[0] + '18'; g.lineWidth = 2; g.beginPath(); g.arc(256, 128, rr, 0, TAU); g.stroke();
      }
      for (let x = 8; x < 512; x += 24) {   // light columns on the back wall
        const lg = g.createLinearGradient(0, 0, 0, 256); lg.addColorStop(0, 'transparent'); lg.addColorStop(0.45, look.bulbs[(x >> 3) % 2] + '48'); lg.addColorStop(1, 'transparent');
        g.fillStyle = lg; g.fillRect(x, 0, 3, 256);
      }
      // horizontal horizon accent band
      const hg = g.createLinearGradient(0, 170, 0, 212);
      hg.addColorStop(0, 'transparent'); hg.addColorStop(0.5, look.bulbs[1] + '26'); hg.addColorStop(1, 'transparent');
      g.fillStyle = hg; g.fillRect(0, 170, 512, 42);
      backTex.needsUpdate = true;
    };
    paintBack();
    add(scene, new T.PlaneGeometry(64, 32), new T.MeshBasicMaterial({ map: backTex, toneMapped: false }), 0, 1, -9);
    const steel = std(0x4a4468, 0.8, 0.35);
    for (const y of [8.6, 9.5]) add(scene, new T.BoxGeometry(34, 0.16, 0.16), steel, 0, y, -4);
    const lampGeo = new T.CylinderGeometry(0.3, 0.45, 0.8, 16), beams = [];
    let beamTex = null;
    if (!low) {
      const c = document.createElement('canvas'); c.width = 64; c.height = 256;
      const g = c.getContext('2d');
      for (let y = 0; y < 256; y++) {   // narrow at the lamp, wide and faint at the floor
        const w = 5 + y * 0.105, lg = g.createLinearGradient(32 - w, 0, 32 + w, 0), a = 0.55 * (1 - y / 256) ** 1.3;
        lg.addColorStop(0, 'rgba(255,255,255,0)'); lg.addColorStop(0.5, `rgba(255,255,255,${a})`); lg.addColorStop(1, 'rgba(255,255,255,0)');
        g.fillStyle = lg; g.fillRect(32 - w, y, w * 2, 1);
      }
      beamTex = new T.CanvasTexture(c);
    }
    [-10.5, -5.5, 5.5, 10.5].forEach((x, i) => {
      const lamp = new T.Group(); lamp.position.set(x, 8.7, -3.6); scene.add(lamp);
      add(lamp, lampGeo, steel);
      if (beamTex) {
        const geo = new T.PlaneGeometry(6, 19); geo.translate(0, -9.5, 0);
        const b = add(lamp, geo, new T.MeshBasicMaterial({ map: beamTex, color: look.bulbs[i % 2], transparent: true, opacity: 0.42, blending: T.AdditiveBlending, depthWrite: false, side: T.DoubleSide, toneMapped: false }));
        beams.push({ lamp, mat: b.material, aim: x * 0.055, i });
      }
      lamp.rotation.z = -x * 0.055;
    });
    // the stand: two legs and a foot, behind the wheel
    const wood = std(0x1f1738, 0.38, 0.36), gold = std(0xf5c85c, 0.88, 0.22);
    for (const s of [-1, 1]) { const leg = add(scene, new T.BoxGeometry(0.7, 7.4, 0.5), wood, s * 1.75, -3.1, -0.75); leg.rotation.z = s * 0.42; }
    add(scene, new T.BoxGeometry(9.2, 0.5, 2.6), wood, 0, FLOOR + 0.25, -0.5);
    add(scene, new T.BoxGeometry(9.24, 0.09, 2.64), gold, 0, FLOOR + 0.52, -0.5);

    // -- the wheel
    const wheel = new T.Group(); scene.add(wheel);
    const size = low ? 1024 : 2048, faceC = document.createElement('canvas'); faceC.width = faceC.height = size;
    const faceTex = new T.CanvasTexture(faceC); faceTex.anisotropy = low ? 2 : Math.min(8, renderer.capabilities.getMaxAnisotropy());
    const paint = () => { paintFace(faceC.getContext('2d'), size, wedges, { ...o.paint, line: look.line }); faceTex.needsUpdate = true; };
    let wedges = o.wedges;
    paint();
    const faceMat = std(0xffffff, 0.08, low ? 0.6 : 0.3, { map: faceTex });
    add(wheel, new T.CircleGeometry(R, 96), faceMat, 0, 0, 0.31);
    const drum = add(wheel, new T.CylinderGeometry(R + 0.72, R + 0.6, 0.55, 96), std(0x1c1433, 0.4, 0.35)); drum.rotation.x = Math.PI / 2;
    add(wheel, new T.TorusGeometry(R + 0.04, 0.13, 14, 120), gold, 0, 0, 0.33);
    add(wheel, new T.TorusGeometry(R + 0.24, 0.055, 10, 120), gold, 0, 0, 0.31);
    add(wheel, new T.TorusGeometry(R + 0.72, 0.13, 14, 120), gold, 0, 0, 0.22);
    // pegs between the wedges, metallic peg caps, and the bulbs: one draw call each
    const m4 = new T.Matrix4(), turn = new T.Matrix4().makeRotationX(Math.PI / 2), col = new T.Color();
    const pegs = new T.InstancedMesh(new T.CylinderGeometry(0.085, 0.1, 0.5, 12), std(0xf4f0ff, 0.85, 0.18), wedges.length);
    const pegCaps = new T.InstancedMesh(new T.SphereGeometry(0.11, 10, 8), gold, wedges.length);
    for (let i = 0; i < wedges.length; i++) {
      const a = Math.PI / 2 - (i * TAU) / wedges.length, px = Math.cos(a) * 4.8, py = Math.sin(a) * 4.8;
      pegs.setMatrixAt(i, m4.makeTranslation(px, py, 0.55).multiply(turn));
      pegCaps.setMatrixAt(i, m4.makeTranslation(px, py, 0.8));
    }
    wheel.add(pegs); wheel.add(pegCaps);
    const bulbs = new T.InstancedMesh(new T.SphereGeometry(0.135, 12, 10), new T.MeshBasicMaterial({ toneMapped: false }), BULBS), spots = [];
    for (let i = 0; i < BULBS; i++) {
      const a = Math.PI / 2 - (i * TAU) / BULBS, x = Math.cos(a) * (R + 0.39), y = Math.sin(a) * (R + 0.39);
      bulbs.setMatrixAt(i, m4.makeTranslation(x, y, 0.36)); bulbs.setColorAt(i, col.set(look.bulbs[0]));
      spots.push(x, y, 0.5);
    }
    wheel.add(bulbs);
    let glows = null;
    if (!low) {
      const geo = new T.BufferGeometry();
      geo.setAttribute('position', new T.Float32BufferAttribute(spots, 3));
      geo.setAttribute('color', new T.Float32BufferAttribute(new Float32Array(BULBS * 3), 3));
      glows = new T.Points(geo, new T.PointsMaterial({ size: 1.02, map: glowTex(T, [[0, '#fff7dcbb'], [0.3, '#ffe3a044'], [1, '#ffe3a000']]), vertexColors: true, transparent: true, blending: T.AdditiveBlending, depthWrite: false, toneMapped: false }));
      wheel.add(glows);
    }
    const hub = add(wheel, new T.CylinderGeometry(0.95, 1.12, 0.42, 48), gold, 0, 0, 0.5); hub.rotation.x = Math.PI / 2;
    const hubRingMat = std(0xffd166, 0.5, 0.22, { emissive: 0xffd166, emissiveIntensity: 0.45 });
    add(wheel, new T.TorusGeometry(0.82, 0.065, 12, 48), hubRingMat, 0, 0, 0.72);
    const cap = add(wheel, new T.SphereGeometry(0.7, 32, 16, 0, TAU, 0, Math.PI / 2), std(0xffd166, 0.48, 0.22), 0, 0, 0.66); cap.rotation.x = Math.PI / 2; cap.scale.y = 0.58;
    const star = add(wheel, new T.OctahedronGeometry(0.32, 0), std(0xfff4c2, 0.92, 0.12), 0, 0, 1.02); star.scale.set(1, 1, 0.35);
    // focused warm stage spotlight pool right over the top winning wedge
    const topSpot = add(scene, new T.PlaneGeometry(5.6, 5.6), new T.MeshBasicMaterial({ map: glowTex(T, [[0, '#fff7dc88'], [0.45, '#ffd16633'], [1, '#ffd16600']]), transparent: true, opacity: 0.35, blending: T.AdditiveBlending, depthWrite: false, toneMapped: false }), 0, R * 0.72, 0.42);
    // floating stage dust motes in the spotlight beams (skipped on Low)
    let motes = null, motePos = null, moteData = null;
    if (!low) {
      const M = 44;
      motePos = new Float32Array(M * 3); moteData = [];
      for (let i = 0; i < M; i++) {
        const mx = (Math.random() - 0.5) * 20, my = -4 + Math.random() * 12, mz = -3.5 + Math.random() * 5;
        motePos[i * 3] = mx; motePos[i * 3 + 1] = my; motePos[i * 3 + 2] = mz;
        moteData.push({ x0: mx, y0: my, sp: 0.22 + Math.random() * 0.35, ph: Math.random() * TAU });
      }
      const mGeo = new T.BufferGeometry(); mGeo.setAttribute('position', new T.BufferAttribute(motePos, 3));
      motes = new T.Points(mGeo, new T.PointsMaterial({ size: 0.42, map: glowTex(T, [[0, '#fff7d6cc'], [0.4, '#ffd16655'], [1, '#ffd16600']]), transparent: true, opacity: 0.48, blending: T.AdditiveBlending, depthWrite: false, toneMapped: false }));
      scene.add(motes);
    }
    // the glow behind the wheel takes the colour of the wedge it stopped on
    const halo = add(scene, new T.PlaneGeometry(19, 19), new T.MeshBasicMaterial({ map: glowTex(T, [[0, '#ffffff'], [0.55, '#ffffffcc'], [0.62, '#ffffff66'], [1, '#ffffff00']]), color: look.bulbs[0], transparent: true, opacity: 0.5, blending: T.AdditiveBlending, depthWrite: false, toneMapped: false }), 0, 0, -0.95);
    // the mirror floor: the wheel again, upside down, under a dark sheet of glass
    let mirror = null;
    if (!low) {
      const flip = new T.Group(); flip.scale.y = -1; flip.position.y = FLOOR * 2; scene.add(flip);
      mirror = wheel.clone(); flip.add(mirror);
      mirror.children[wheel.children.indexOf(bulbs)].instanceColor = bulbs.instanceColor;   // the same bulbs light up below
    }
    const floor = add(scene, new T.PlaneGeometry(64, 26), std(0x0d0820, 0.5, 0.3, { transparent: !low, opacity: low ? 1 : 0.7 }), 0, FLOOR, 4); floor.rotation.x = -Math.PI / 2;
    const floorRingMat = new T.MeshBasicMaterial({ color: look.bulbs[0], transparent: true, opacity: 0.42, blending: T.AdditiveBlending, depthWrite: false, toneMapped: false });
    const floorRing = add(scene, new T.RingGeometry(4.4, 4.95, 64), floorRingMat, 0, FLOOR + 0.03, -0.35); floorRing.rotation.x = -Math.PI / 2;
    // the flapper hangs from a sculpted gold crown bracket with a refined indicator jewel
    const mount = add(scene, new T.CylinderGeometry(0.36, 0.48, 0.42, 24), gold, 0, R + 1.15, 0.74); mount.rotation.x = Math.PI / 2;
    add(scene, new T.TorusGeometry(0.38, 0.06, 12, 28), gold, 0, R + 1.15, 0.96);
    const ledMat = new T.MeshBasicMaterial({ color: 0xffe8ad, toneMapped: false });
    add(scene, new T.SphereGeometry(0.14, 14, 12), ledMat, 0, R + 1.15, 1.04);
    const pointer = new T.Group(); pointer.position.set(0, R + 1.12, 0.95); scene.add(pointer);
    const sh = new T.Shape(); sh.moveTo(-0.42, 0.12); sh.quadraticCurveTo(0, 0.42, 0.42, 0.12); sh.quadraticCurveTo(0.34, -0.7, 0, -1.42); sh.quadraticCurveTo(-0.34, -0.7, -0.42, 0.12);
    add(pointer, new T.ExtrudeGeometry(sh, { depth: 0.16, bevelEnabled: true, bevelSize: 0.05, bevelThickness: 0.05, bevelSegments: 2 }), std(0xff3b5f, 0.15, 0.3, { emissive: 0x5a0818 }));
    const pin = add(pointer, new T.CylinderGeometry(0.17, 0.17, 0.5, 20), gold, 0, 0.02, 0.1); pin.rotation.x = Math.PI / 2;

    // -- the camera: a wide, low stage shows the top of the wheel big (that's where it's read); a tall one shows it all
    const view = { h: 13.6, cy: 0, near: 0 };
    function resize() {
      const w = stageEl.clientWidth, h = stageEl.clientHeight;
      if (!w || !h) return;
      renderer.setSize(w, h, false); camera.aspect = w / h;
      view.h = Math.max(13.9 + (8.8 - 13.9) * smooth(1.15, 1.9, camera.aspect), 12.2 / camera.aspect);
      view.cy = 6.75 - view.h / 2;
      camera.updateProjectionMatrix();
    }
    const place = (shakeX = 0) => {
      const z = view.near, h = view.h * (1 - 0.34 * z), cy = view.cy + (6.55 - h / 2 - view.cy) * z;
      const dist = h / 2 / Math.tan((camera.fov * Math.PI) / 360);
      camera.position.set(shakeX, cy + 0.8, dist); camera.lookAt(0, cy, 0);
    };

    // -- moments: { kind, t } counts up in seconds
    let fx = null, red = 0, win = 0, cool = 0, haloHue = '', hubHue = '', pegFlash = 0;
    const FX = { bust: 1.5, win: 1.6, solve: 3, cool: 1.2 };
    const event = (kind) => { if (FX[kind]) fx = { kind, t: 0 }; };

    const c0 = new T.Color(), c1 = new T.Color();
    function lightBulbs(now, s) {
      c0.set(look.bulbs[0]); c1.set(look.bulbs[1]);
      const flash = fx && fx.kind !== 'bust', gc = glows?.geometry.attributes.color;
      const step = Math.floor(now / (flash ? 105 : s.spinning ? 62 : 420));
      const suspense = s.spinning && s.near > 0.3;
      for (let i = 0; i < BULBS; i++) {
        let on;
        if (!s.motion) on = i % 2 ? 0.55 : 1;
        else if (fx?.kind === 'bust') on = 0.06 + 0.5 * smooth(0.9, 1.5, fx.t);
        else if (flash) on = (i + step) % 2 ? 1 : 0.16;
        else if (suspense) {
          const dist = Math.min(i, BULBS - i);
          on = (dist + step) % 4 === 0 ? 1 : 0.28 + 0.32 * Math.max(0, 1 - dist / 8);
        } else on = (i + step) % 3 ? 0.35 : 1;
        col.copy(i % 2 ? c1 : c0).multiplyScalar(on);
        bulbs.setColorAt(i, col);
        if (gc) gc.setXYZ(i, col.r * on, col.g * on, col.b * on);
      }
      bulbs.instanceColor.needsUpdate = true; if (gc) gc.needsUpdate = true;
    }

    /** s: { angle, tilt, spinning, near (0…1: how close the camera should be), hue, spinner, motion, still }.
        Returns true while something here is still moving, so the caller keeps the full frame rate. */
    function frame(now, dt, s) {
      wheel.rotation.z = -s.angle; if (mirror) mirror.rotation.z = -s.angle;
      pointer.rotation.z = s.tilt;
      if (fx) { fx.t += dt; if (fx.t > FX[fx.kind]) fx = null; }
      const near = s.motion ? s.near : 0, was = view.near;
      view.near += (near - view.near) * Math.min(1, dt * 5); if (Math.abs(near - view.near) < 0.002) view.near = near;
      const bust = fx?.kind === 'bust' ? 1 - smooth(0.8, 1.5, fx.t) : 0, won = fx && (fx.kind === 'win' || fx.kind === 'solve') ? 1 - smooth(1, FX[fx.kind], fx.t) : 0;
      const cl = fx?.kind === 'cool' ? 1 - smooth(0.5, 1.2, fx.t) : 0;
      red += (bust - red) * Math.min(1, dt * 9); win += (won - win) * Math.min(1, dt * 9); cool += (cl - cool) * Math.min(1, dt * 9);
      const stakeBoost = s.stake > 1 ? 0.08 * Math.min(2, s.stake - 1) : 0;
      renderer.toneMappingExposure = 1.1 * (1 - 0.5 * red) + 0.18 * win + 0.08 * cool + stakeBoost;
      mood.color.set(red > Math.max(win, cool) ? '#ff2244' : cool > win ? '#00d4ff' : '#ffd166'); mood.intensity = red * 5 + win * 1.8 + cool * 2.2;
      const hue = s.hue || look.bulbs[0];
      if (haloHue !== hue) { halo.material.color.set(hue); floorRingMat.color.set(hue); haloHue = hue; }
      halo.material.opacity = 0.34 + stakeBoost + 0.25 * win + 0.14 * cool - 0.2 * red;
      floorRingMat.opacity = (0.34 + stakeBoost + 0.32 * win + 0.18 * cool) * (1 - 0.7 * red);
      topSpot.material.opacity = (0.28 + 0.42 * view.near + 0.28 * win) * (1 - 0.8 * red);
      const hh = s.spinner || '#ffd166';
      if (hubHue !== hh) { cap.material.color.set(hh); hubRingMat.color.set(hh); hubRingMat.emissive.set(hh); turnLight.color.set(hh); hubHue = hh; }
      hubRingMat.emissiveIntensity = s.spinner ? 0.75 + 0.25 * Math.sin(now / 180) : 0.35;
      turnLight.intensity = s.spinner ? 1.15 : 0;
      // top pointer indicator jewel flashes on peg clicks and takes the winning wedge color when stopped
      if (s.pegHit) pegFlash = 1; else pegFlash = Math.max(0, pegFlash - dt * 7);
      if (pegFlash > 0.05) ledMat.color.set('#ffffff');
      else if (red > 0.1) ledMat.color.set('#ff3b5f');
      else ledMat.color.set(hue);
      const sweep = fx?.kind === 'solve' && s.motion;
      for (const b of beams) {
        const sway = !s.motion ? 0 : sweep ? Math.sin(fx.t * 5 + b.i * 1.6) * 0.42 * won : Math.sin(now / 2600 + b.i * 1.9) * 0.07;
        b.lamp.rotation.z = -b.aim + sway; b.mat.opacity = (0.34 + stakeBoost + 0.35 * win + 0.15 * cool) * (1 - 0.85 * red);
      }
      if (motes && s.motion) {
        const ts = now / 1000, boost = (s.spinning ? 0.45 : 0) + win * 1.1;
        for (let i = 0; i < moteData.length; i++) {
          const m = moteData[i];
          motePos[i * 3] = m.x0 + Math.sin(ts * (m.sp + boost * 0.4) + m.ph) * (0.65 + boost * 0.35);
          motePos[i * 3 + 1] = -4 + ((m.y0 + 4 + ts * (0.28 + boost) * m.sp) % 12);
        }
        motes.geometry.attributes.position.needsUpdate = true;
        motes.material.opacity = (0.38 + 0.48 * win + (s.spinning ? 0.12 : 0)) * (1 - 0.7 * red);
      }
      lightBulbs(now, s);
      const shakeX = s.motion && fx?.kind === 'bust' && fx.t < 0.38 ? Math.sin(fx.t * 68) * 0.18 * (1 - fx.t / 0.38) : 0;
      place(shakeX);
      if (s.still) renderer.renderStill(scene, camera); else renderer.render(scene, camera);
      draws++;
      return !!fx || red > 0.01 || win > 0.01 || cool > 0.01 || pegFlash > 0.05 || view.near !== was;
    }

    // where the wheel's middle is on the page, for turning it by hand
    const mid = new T.Vector3();
    function centre() {
      const r = renderer.domElement.getBoundingClientRect(); mid.set(0, 0, 0.3).project(camera);
      return [r.left + ((mid.x + 1) / 2) * r.width, r.top + ((1 - mid.y) / 2) * r.height];
    }

    function dispose() {
      const seen = new Set();
      scene.traverse((m) => {
        for (const x of [m.geometry, ...[].concat(m.material || [])]) if (x && !seen.has(x)) { seen.add(x); x.map?.dispose?.(); x.dispose?.(); }
        if (m.isInstancedMesh) m.dispose();
      });
      stg.dispose(); renderer.dispose(); renderer.domElement.remove();
    }
    resize();
    return {
      frame, resize, centre, event, dispose, renderer, low,
      setWedges(list) { wedges = list; paint(); },
      setLook(next) { look = next; paint(); paintBack(); haloHue = ''; beams.forEach((b) => b.mat.color.set(look.bulbs[b.i % 2])); },
      repaint: paint,
      draws: () => draws,
    };
  }
  return { create };
})();
