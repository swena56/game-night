// The game-show studio of UI.lucky (three.js): the prize wheel on its stand, a ring of bulbs, spotlights and a
// mirror floor. lucky.js owns the rules of motion (where the wheel is, when it stops) and calls frame() with it;
// this file only draws. Without WebGL lucky.js draws its flat SVG wheel instead.
const Lucky3D = (() => {
  const R = 5, FLOOR = -6.35, BULBS = 38, TAU = Math.PI * 2;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const smooth = (a, b, v) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };

  // ---------- the painted face: words sit upright at the top of the wheel, where the pointer is
  function paintFace(g, size, wedges, o) {
    const C = size / 2, k = size / 2048, slice = TAU / wedges.length;
    g.clearRect(0, 0, size, size);
    wedges.forEach((w, i) => {
      const mid = -Math.PI / 2 + (i + 0.5) * slice, a0 = mid - slice / 2, a1 = mid + slice / 2, col = o.colorOf(w, i), ink = o.inkOf(col);
      g.save();
      g.beginPath(); g.moveTo(C, C); g.arc(C, C, C, a0, a1); g.closePath(); g.clip();
      g.fillStyle = col; g.fillRect(0, 0, size, size);
      // lacquer: deeper toward the hub, a lighter band near the rim
      const sh = g.createRadialGradient(C, C, 0, C, C, C);
      sh.addColorStop(0, '#000a'); sh.addColorStop(0.45, '#0004'); sh.addColorStop(0.8, '#fff1'); sh.addColorStop(0.93, '#fff3'); sh.addColorStop(1, '#0003');
      g.fillStyle = sh; g.fillRect(0, 0, size, size);
      g.translate(C, C); g.rotate(mid + Math.PI / 2);   // now -y points out through the middle of this wedge
      if (w.value === 'jackpot') {   // foil: slanted bands of light
        for (let b = -8; b < 9; b++) { g.fillStyle = b % 2 ? '#fff6' : '#c77d0044'; g.save(); g.translate(0, -C * 0.6); g.rotate(0.6); g.fillRect(-C, b * 74 * k, C * 2, 30 * k); g.restore(); }
      } else if (w.value === 'bust') {
        g.strokeStyle = '#ef476f'; g.lineWidth = 14 * k; g.beginPath(); g.arc(0, 0, C * 0.965, -Math.PI / 2 - slice / 2, -Math.PI / 2 + slice / 2); g.stroke();
      }
      // Twin pinstripes and a diamond at the foot of each wedge.
      g.strokeStyle = '#fff8'; g.lineWidth = 5 * k;
      for (const radius of [0.31, 0.69, 0.976]) {
        g.beginPath(); g.arc(0, 0, C * radius, -Math.PI / 2 - slice / 2, -Math.PI / 2 + slice / 2); g.stroke();
      }
      g.save(); g.translate(0, -0.48 * C); g.scale(0.65, 1.6); g.rotate(Math.PI / 4);
      g.fillStyle = '#fff6'; g.fillRect(-36 * k, -36 * k, 72 * k, 72 * k); g.restore();
      g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
      const word = (text, r, px, room) => {
        g.font = `800 ${px * k}px ${o.font}`;
        const wide = g.measureText(text).width, max = room * k;
        if (wide > max) g.font = `800 ${(px * k * max) / wide}px ${o.font}`;
        g.lineWidth = px * 0.13 * k; g.strokeStyle = ink === '#fff' ? '#0007' : '#fff6';
        g.strokeText(text, 0, -r * C); g.fillStyle = ink; g.fillText(text, 0, -r * C);
      };
      if (typeof w.value === 'number') word(String(w.value), 0.84, 156, 252);
      else {
        const [icon, ...rest] = String(w.label).split(' ');
        g.font = `${116 * k}px ${o.font}`; g.fillStyle = ink; g.fillText(icon, 0, -0.88 * C);
        word(rest.join(' '), 0.765, 78, 226);
      }
      g.restore();
      // the gold divider
      g.strokeStyle = o.line; g.lineWidth = 7 * k; g.beginPath(); g.moveTo(C, C); g.lineTo(C + Math.cos(a0) * C, C + Math.sin(a0) * C); g.stroke();
    });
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
      const g = backC.getContext('2d'), rg = g.createRadialGradient(256, 120, 10, 256, 120, 290);
      rg.addColorStop(0, look.back[0]); rg.addColorStop(0.55, look.back[1]); rg.addColorStop(1, '#05030c');
      g.fillStyle = rg; g.fillRect(0, 0, 512, 256);
      for (let x = 8; x < 512; x += 24) {   // light strips on the back wall
        const lg = g.createLinearGradient(0, 0, 0, 256); lg.addColorStop(0, 'transparent'); lg.addColorStop(0.5, look.bulbs[(x >> 3) % 2] + '40'); lg.addColorStop(1, 'transparent');
        g.fillStyle = lg; g.fillRect(x, 0, 3, 256);
      }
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
    const wood = std(0x2a2148, 0.35, 0.4), gold = std(0xffd56d, 0.78, 0.21);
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
    const drum = add(wheel, new T.CylinderGeometry(R + 0.72, R + 0.6, 0.55, 96), std(0x29244a, 0.65, 0.24)); drum.rotation.x = Math.PI / 2;
    add(wheel, new T.TorusGeometry(R + 0.04, 0.13, 14, 120), gold, 0, 0, 0.33);
    add(wheel, new T.TorusGeometry(R + 0.72, 0.13, 14, 120), gold, 0, 0, 0.22);
    // pegs between the wedges, and the bulbs: one draw call each
    const m4 = new T.Matrix4(), turn = new T.Matrix4().makeRotationX(Math.PI / 2), col = new T.Color();
    const pegs = new T.InstancedMesh(new T.CylinderGeometry(0.085, 0.1, 0.5, 12), std(0xf4f0ff, 0.8, 0.2), wedges.length);
    for (let i = 0; i < wedges.length; i++) {
      const a = Math.PI / 2 - (i * TAU) / wedges.length;
      pegs.setMatrixAt(i, m4.makeTranslation(Math.cos(a) * 4.8, Math.sin(a) * 4.8, 0.55).multiply(turn));
    }
    wheel.add(pegs);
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
      glows = new T.Points(geo, new T.PointsMaterial({ size: 1.15, map: glowTex(T, [[0, '#ffffffcc'], [0.25, '#ffffff55'], [1, '#ffffff00']]), vertexColors: true, transparent: true, blending: T.AdditiveBlending, depthWrite: false, toneMapped: false }));
      wheel.add(glows);
    }
    const hub = add(wheel, new T.CylinderGeometry(0.95, 1.1, 0.4, 48), gold, 0, 0, 0.5); hub.rotation.x = Math.PI / 2;
    const cap = add(wheel, new T.SphereGeometry(0.72, 32, 16, 0, TAU, 0, Math.PI / 2), std(0xffd166, 0.45, 0.25), 0, 0, 0.66); cap.rotation.x = Math.PI / 2; cap.scale.y = 0.6;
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
    // the flapper hangs from a gold bracket, its tip between the pegs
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
    const place = () => {
      const z = view.near, h = view.h * (1 - 0.34 * z), cy = view.cy + (6.55 - h / 2 - view.cy) * z;
      const dist = h / 2 / Math.tan((camera.fov * Math.PI) / 360);
      camera.position.set(0, cy + 0.8, dist); camera.lookAt(0, cy, 0);
    };

    // -- moments: { kind, t } counts up in seconds
    let fx = null, red = 0, win = 0, haloHue = '', hubHue = '';
    const FX = { bust: 1.5, win: 1.6, solve: 3 };
    const event = (kind) => { if (FX[kind]) fx = { kind, t: 0 }; };

    const c0 = new T.Color(), c1 = new T.Color();
    function lightBulbs(now, s) {
      c0.set(look.bulbs[0]); c1.set(look.bulbs[1]);
      const flash = fx && fx.kind !== 'bust', gc = glows?.geometry.attributes.color;
      const step = Math.floor(now / (flash ? 110 : s.spinning ? 70 : 420));
      for (let i = 0; i < BULBS; i++) {
        let on;
        if (!s.motion) on = i % 2 ? 0.55 : 1;
        else if (fx?.kind === 'bust') on = 0.06 + 0.5 * smooth(0.9, 1.5, fx.t);
        else if (flash) on = (i + step) % 2 ? 1 : 0.15;
        else on = (i + step) % 3 ? 0.35 : 1;
        col.copy(i % 2 ? c1 : c0).multiplyScalar(on);
        if (!s.spinning && s.hue && Math.cos(i * TAU / BULBS + s.angle) > 0.965) {
          col.set('#fff0a0').multiplyScalar(1.65);
          on = 1;
        }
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
      const bust = fx?.kind === 'bust' ? 1 - smooth(0.8, 1.5, fx.t) : 0, won = fx && fx.kind !== 'bust' ? 1 - smooth(1, FX[fx.kind], fx.t) : 0;
      red += (bust - red) * Math.min(1, dt * 9); win += (won - win) * Math.min(1, dt * 9);
      renderer.toneMappingExposure = 1.1 * (1 - 0.5 * red) + 0.18 * win;
      mood.color.set(red > win ? '#ff2244' : '#ffd166'); mood.intensity = red * 5 + win * 1.6;
      const hue = s.hue || look.bulbs[0];
      if (haloHue !== hue) { halo.material.color.set(hue); haloHue = hue; }
      halo.material.opacity = 0.32 + 0.25 * win - 0.2 * red;
      const hh = s.spinner || '#ffd166';
      if (hubHue !== hh) { cap.material.color.set(hh); turnLight.color.set(hh); hubHue = hh; }
      turnLight.intensity = s.spinner ? 1.1 : 0;
      const sweep = fx?.kind === 'solve' && s.motion;
      for (const b of beams) {
        const sway = !s.motion ? 0 : sweep ? Math.sin(fx.t * 5 + b.i * 1.6) * 0.42 * won : Math.sin(now / 2600 + b.i * 1.9) * 0.07;
        b.lamp.rotation.z = -b.aim + sway; b.mat.opacity = (0.34 + 0.35 * win) * (1 - 0.85 * red);
      }
      lightBulbs(now, s);
      place();
      if (s.still) renderer.renderStill(scene, camera); else renderer.render(scene, camera);
      draws++;
      return !!fx || red > 0.01 || win > 0.01 || view.near !== was;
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
