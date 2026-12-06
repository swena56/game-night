// Interactive Three.js 3D tabletop for Backgammon.
// Renders a luxury walnut-and-brass folding case, inlaid emerald felt points, turned concave
// ivory & obsidian checkers (with physical multi-tier stacking), tumbling 3D dice,
// a 3D doubling cube, and luminous glow effects on legal moves, selections, and landings.
window.Backgammon3D = (() => {
  // Board coordinate system:
  // Playfield spans X in [-6.8, +6.8], Z in [-4.5, +4.5]
  // Left half (6 points): X in [-6.35, -0.55] (width 5.8, each point ~0.96)
  // Center bar: X in [-0.55, +0.55] (width 1.1)
  // Right half (6 points): X in [+0.55, +6.35] (width 5.8)
  // Bear-off tray: X in [+6.75, +7.65] (width 0.9)
  const PT_W = 0.95;
  const PT_L = 3.65;
  const HALF_Z = 4.35;

  // Map displayed point v (1..24, where bottom-right=1..6, bottom-left=7..12, top-left=13..18, top-right=19..24)
  function dispPointPos(v) {
    let x, top;
    if (v >= 1 && v <= 6) {
      // Bottom right: 6 (near bar) -> 1 (right edge)
      x = 0.58 + (6 - v + 0.5) * PT_W;
      top = false;
    } else if (v >= 7 && v <= 12) {
      // Bottom left: 12 (left edge) -> 7 (near bar)
      x = -0.58 - (v - 6 - 0.5) * PT_W;
      top = false;
    } else if (v >= 13 && v <= 18) {
      // Top left: 13 (left edge) -> 18 (near bar)
      x = -0.58 - (19 - v - 0.5) * PT_W;
      top = true;
    } else {
      // Top right: 19 (near bar) -> 24 (right edge)
      x = 0.58 + (v - 19 + 0.5) * PT_W;
      top = true;
    }
    return { x, zBase: top ? -HALF_Z : HALF_Z, dir: top ? 1 : -1, top };
  }

  function checkerSlotPos(v, k) {
    const p = dispPointPos(v);
    const tier = Math.floor(k / 5);
    const row = k % 5;
    const step = 0.78;
    const offset = 0.44 + row * step - tier * 0.14;
    return {
      x: p.x,
      y: 0.08 + tier * 0.165,
      z: p.zBase + p.dir * offset,
    };
  }

  function barSlotPos(isTop, k) {
    const dir = isTop ? -1 : 1;
    const row = k % 4;
    const tier = Math.floor(k / 4);
    return {
      x: 0,
      y: 0.25 + tier * 0.165,
      z: dir * (1.25 + row * 0.72),
    };
  }

  function traySlotPos(isTop, k) {
    const dir = isTop ? -1 : 1;
    return {
      x: 7.22,
      y: 0.34,
      z: dir * (0.48 + k * 0.24),
    };
  }

  function roundedBoxGeo(T, size, radius, segs = 5) {
    const geo = new T.BoxGeometry(size, size, size, segs, segs, segs);
    const pos = geo.attributes.position;
    const norm = geo.attributes.normal;
    const half = size / 2;
    const core = half - radius;
    const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i);
      const cx = clamp(x, -core, core), cy = clamp(y, -core, core), cz = clamp(z, -core, core);
      const dx = x - cx, dy = y - cy, dz = z - cz;
      const len = Math.hypot(dx, dy, dz);
      if (len > 1e-6) {
        const nx = dx / len, ny = dy / len, nz = dz / len;
        pos.setXYZ(i, cx + nx * radius, cy + ny * radius, cz + nz * radius);
        norm.setXYZ(i, nx, ny, nz);
      }
    }
    pos.needsUpdate = true;
    norm.needsUpdate = true;
    return geo;
  }

  function makeCanvasTex(T, w, h, draw, track) {
    const c = document.createElement('canvas');
    c.width = w; c.height = h;
    const g = c.getContext('2d');
    draw(g, w, h);
    const tex = new T.CanvasTexture(c);
    tex.anisotropy = 4;
    if (track) track.push(tex);
    return tex;
  }

  function paintWoodTex(T, track) {
    return makeCanvasTex(T, 512, 512, (g, w, h) => {
      const gr = g.createLinearGradient(0, 0, w, h);
      gr.addColorStop(0, '#5a351f');
      gr.addColorStop(0.5, '#422312');
      gr.addColorStop(1, '#31180b');
      g.fillStyle = gr;
      g.fillRect(0, 0, w, h);
      for (let i = 0; i < 80; i++) {
        g.strokeStyle = i % 2 ? 'rgba(135, 82, 46, 0.14)' : 'rgba(18, 7, 3, 0.18)';
        g.lineWidth = 1 + (i % 4);
        const y = (i / 80) * h;
        g.beginPath();
        g.moveTo(0, y);
        g.bezierCurveTo(w * 0.35, y + Math.sin(i) * 7, w * 0.65, y - Math.cos(i) * 7, w, y);
        g.stroke();
      }
    }, track);
  }

  function paintFeltTex(T, track) {
    return makeCanvasTex(T, 512, 512, (g, w, h) => {
      const gr = g.createRadialGradient(w / 2, h / 2, 20, w / 2, h / 2, w * 0.65);
      gr.addColorStop(0, '#166f46');
      gr.addColorStop(0.65, '#0f5534');
      gr.addColorStop(1, '#0a3d24');
      g.fillStyle = gr;
      g.fillRect(0, 0, w, h);
      // Fine baize grain
      g.fillStyle = 'rgba(255,255,255,0.03)';
      for (let k = 0; k < 2200; k++) {
        g.fillRect((k * 73) % w, (k * 137) % h, 2, 2);
      }
    }, track);
  }

  function paintDieTex(T, n, dark, track) {
    return makeCanvasTex(T, 128, 128, (g, w, h) => {
      const gr = g.createRadialGradient(w * 0.4, h * 0.38, 10, w / 2, h / 2, w * 0.72);
      if (dark) {
        gr.addColorStop(0, '#3a424d');
        gr.addColorStop(0.7, '#20262d');
        gr.addColorStop(1, '#12161b');
      } else {
        gr.addColorStop(0, '#fffdf6');
        gr.addColorStop(0.75, '#f0e5cc');
        gr.addColorStop(1, '#d8c8a6');
      }
      g.fillStyle = gr;
      g.fillRect(0, 0, w, h);

      const coords = {
        1: [[64, 64]],
        2: [[36, 36], [92, 92]],
        3: [[36, 36], [64, 64], [92, 92]],
        4: [[36, 36], [92, 36], [36, 92], [92, 92]],
        5: [[36, 36], [92, 36], [64, 64], [36, 92], [92, 92]],
        6: [[36, 32], [92, 32], [36, 64], [92, 64], [36, 96], [92, 96]],
      }[n];
      for (const [px, py] of coords) {
        const r = n === 1 ? 15 : 11.5;
        g.fillStyle = dark ? (n === 1 ? '#f0c966' : '#f6f1e3') : (n === 1 ? '#c7342e' : '#1b262e');
        g.beginPath(); g.arc(px, py, r, 0, Math.PI * 2); g.fill();
      }
    }, track);
  }

  function paintCubeFaceTex(T, num, track) {
    return makeCanvasTex(T, 128, 128, (g, w, h) => {
      const gr = g.createRadialGradient(w * 0.4, h * 0.35, 10, w / 2, h / 2, w * 0.75);
      gr.addColorStop(0, '#fffaf0');
      gr.addColorStop(1, '#decba2');
      g.fillStyle = gr;
      g.fillRect(0, 0, w, h);
      g.strokeStyle = '#c59b43';
      g.lineWidth = 6;
      g.strokeRect(8, 8, w - 16, h - 16);
      g.fillStyle = '#24180c';
      g.font = '900 58px Georgia, serif';
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      g.fillText(String(num), w / 2, h / 2 + 3);
    }, track);
  }

  function create(stage, { onTap, onRollClick, onCubeClick, onLost }) {
    const T = window.THREE;
    if (!T) return null;
    const renderer = GL3.renderer({ alpha: true, antialias: true }, { onLost, idleFullResolution: false });
    if (!renderer) return null;
    renderer.domElement.className = 'bg3d-canvas';
    renderer.domElement.setAttribute('aria-label', '3D Backgammon board');
    stage.append(renderer.domElement);

    const scene = new T.Scene();
    const camera = new T.PerspectiveCamera(35, 1, 0.1, 120);
    const stg = GL3.stage(renderer, scene, {
      exposure: 0.98,
      still: true,
      hemi: [0xfff4df, 0x0f261c, 0.58],
      key: { i: 0.96, pos: [-7, 16, 10], area: 11, near: 2, far: 45 },
      env: { walls: 0x16241f, lamp: 0xfff0d4, glow: 2.2, accent: 0xd8b158, floor: 0x0d1b15 },
    });

    const rimLight = new T.DirectionalLight(0xffdca2, 0.25);
    rimLight.position.set(10, 8, -9);
    scene.add(rimLight);

    const glowLight = new T.PointLight(0xffd76b, 0, 5.5, 1.7);
    glowLight.position.set(0, 1.5, 0);
    scene.add(glowLight);

    const trackGeo = [], trackMat = [], trackTex = [];
    const keepG = (g) => { trackGeo.push(g); return g; };
    const keepM = (m) => { trackMat.push(m); return m; };

    const glowTex = makeCanvasTex(T, 128, 128, (g, w, h) => {
      const gr = g.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2);
      gr.addColorStop(0, 'rgba(255,255,255,1)');
      gr.addColorStop(0.32, 'rgba(255,255,255,0.68)');
      gr.addColorStop(1, 'rgba(255,255,255,0)');
      g.fillStyle = gr; g.fillRect(0, 0, w, h);
    }, trackTex);

    // Shadow catcher plane
    const shadowCatch = new T.Mesh(
      keepG(new T.PlaneGeometry(26, 18)),
      keepM(new T.ShadowMaterial({ opacity: 0.42 }))
    );
    shadowCatch.rotation.x = -Math.PI / 2;
    shadowCatch.position.y = -0.46;
    shadowCatch.receiveShadow = true;
    scene.add(shadowCatch);

    const boardGroup = new T.Group();
    boardGroup.position.x = -0.45; // center the case + bear-off tray visually
    scene.add(boardGroup);

    const woodMat = keepM(new T.MeshStandardMaterial({ map: paintWoodTex(T, trackTex), roughness: 0.42, metalness: 0.1 }));
    const feltMat = keepM(new T.MeshStandardMaterial({ map: paintFeltTex(T, trackTex), roughness: 0.88, metalness: 0.02 }));
    const brassMat = keepM(new T.MeshStandardMaterial({ color: 0xdfb65e, roughness: 0.25, metalness: 0.85 }));
    const trayBedMat = keepM(new T.MeshStandardMaterial({ color: 0x1e1109, roughness: 0.8 }));

    // ---------- Wooden Case Base, Felt Beds, Raised Perimeter Rails, Center Bar & Bear-Off Tray ----------
    const caseBase = new T.Mesh(keepG(new T.BoxGeometry(15.8, 0.42, 9.7)), woodMat);
    caseBase.position.set(0.55, -0.24, 0);
    caseBase.castShadow = true; caseBase.receiveShadow = true;
    boardGroup.add(caseBase);

    // Left & right emerald felt halves
    for (const hx of [-3.46, 3.46]) {
      const felt = new T.Mesh(keepG(new T.BoxGeometry(5.82, 0.06, 8.76)), feltMat);
      felt.position.set(hx, -0.03, 0);
      felt.receiveShadow = true;
      boardGroup.add(felt);
    }

    // Outer wooden walls (raised luxury box edges)
    const rails = [
      [0.55, 0.16, -4.64, 15.8, 0.42, 0.44],
      [0.55, 0.16, 4.64, 15.8, 0.42, 0.44],
      [-6.58, 0.16, 0, 0.44, 0.42, 8.88],
      [6.58, 0.16, 0, 0.36, 0.42, 8.88], // divider before bear-off tray
      [7.88, 0.16, 0, 0.44, 0.42, 8.88], // outer right wall of tray
    ];
    for (const [rx, ry, rz, rw, rh, rd] of rails) {
      const m = new T.Mesh(keepG(new T.BoxGeometry(rw, rh, rd)), woodMat);
      m.position.set(rx, ry, rz); m.castShadow = true; m.receiveShadow = true;
      boardGroup.add(m);
    }

    // Center raised wooden bar + brass folding hinges
    const centerBar = new T.Mesh(keepG(new T.BoxGeometry(1.08, 0.34, 8.9)), woodMat);
    centerBar.position.set(0, 0.05, 0);
    centerBar.castShadow = true; centerBar.receiveShadow = true;
    centerBar.userData.hit = { type: 'bar' };
    boardGroup.add(centerBar);

    for (const hz of [-4.64, 4.64]) {
      const hinge = new T.Mesh(keepG(new T.BoxGeometry(0.95, 0.06, 0.24)), brassMat);
      hinge.position.set(0, 0.39, hz);
      boardGroup.add(hinge);
    }
    // Brass corner clasps
    for (const cx of [-6.58, 7.88]) {
      for (const cz of [-4.64, 4.64]) {
        const cap = new T.Mesh(keepG(new T.BoxGeometry(0.48, 0.44, 0.48)), brassMat);
        cap.position.set(cx, 0.16, cz);
        boardGroup.add(cap);
      }
    }

    // Bear-off tray sunken wells (top = opponent, bottom = player)
    const trayDivider = new T.Mesh(keepG(new T.BoxGeometry(0.94, 0.32, 0.24)), woodMat);
    trayDivider.position.set(7.22, 0.1, 0);
    boardGroup.add(trayDivider);

    const trayWellBottom = new T.Mesh(keepG(new T.BoxGeometry(0.92, 0.06, 4.18)), trayBedMat);
    trayWellBottom.position.set(7.22, -0.02, 2.22);
    trayWellBottom.receiveShadow = true;
    trayWellBottom.userData.hit = { type: 'off' };
    boardGroup.add(trayWellBottom);

    const trayWellTop = new T.Mesh(keepG(new T.BoxGeometry(0.92, 0.06, 4.18)), trayBedMat);
    trayWellTop.position.set(7.22, -0.02, -2.22);
    trayWellTop.receiveShadow = true;
    boardGroup.add(trayWellTop);

    // Bear-off destination glow frame
    const trayGlowMat = keepM(new T.MeshBasicMaterial({ color: 0x3ef2a1, transparent: true, opacity: 0, depthWrite: false }));
    const trayGlow = new T.Mesh(keepG(new T.PlaneGeometry(0.86, 4.05)), trayGlowMat);
    trayGlow.rotation.x = -Math.PI / 2;
    trayGlow.position.set(7.22, 0.03, 2.22);
    trayGlow.visible = false;
    boardGroup.add(trayGlow);

    // Bar glow highlight for bar entry
    const barGlowMat = keepM(new T.MeshBasicMaterial({ color: 0xffcf4d, transparent: true, opacity: 0, depthWrite: false }));
    const barGlow = new T.Mesh(keepG(new T.PlaneGeometry(0.96, 3.8)), barGlowMat);
    barGlow.rotation.x = -Math.PI / 2;
    barGlow.position.set(0, 0.24, 2.3);
    barGlow.visible = false;
    boardGroup.add(barGlow);

    // #705: brass notches every five checkers along both halves of the bear-off tray
    const notchGeo = keepG(new T.BoxGeometry(0.5, 0.02, 0.035));
    for (const dir of [-1, 1]) for (const k of [4, 9, 14]) {
      const n = new T.Mesh(notchGeo, brassMat);
      n.position.set(7.22, 0.2, dir * (0.48 + (k + 0.5) * 0.24));
      boardGroup.add(n);
    }
    // …and a count of the checkers borne off, at the far end of each half
    const offLabels = [-1, 1].map((dir) => {
      const c = document.createElement('canvas'); c.width = 96; c.height = 48;
      const tex = new T.CanvasTexture(c); trackTex.push(tex);
      const spr = new T.Sprite(keepM(new T.SpriteMaterial({ map: tex, transparent: true, depthTest: false })));
      spr.scale.set(0.9, 0.45, 1); spr.renderOrder = 20; spr.visible = false;
      spr.position.set(7.22, 0.75, dir * 4.25);
      spr.userData.paint = (n, total = 15) => {
        const g = c.getContext('2d'); g.clearRect(0, 0, 96, 48);
        g.fillStyle = '#1e1109d9'; g.beginPath(); g.roundRect?.(4, 4, 88, 40, 12); g.fill();
        g.fillStyle = n >= total ? '#7dffb0' : '#ffe9a8'; g.font = 'bold 26px system-ui'; g.textAlign = 'center'; g.textBaseline = 'middle';
        g.fillText(`${n}/${total}`, 48, 26); tex.needsUpdate = true;
      };
      boardGroup.add(spr);
      return spr;
    });

    // ---------- 24 Inlaid Tapered Triangular Points + Glow Layers ----------
    // #707: a fine leather grain on the inlaid points (a light texture, tinted by each colour)
    const grainTex = makeCanvasTex(T, 128, 256, (g, w, h) => {
      g.fillStyle = '#fff'; g.fillRect(0, 0, w, h);
      let seed = 7; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
      for (let n = 0; n < 900; n++) { g.fillStyle = `rgba(0,0,0,${0.025 + rnd() * 0.05})`; g.fillRect(rnd() * w, rnd() * h, 1 + rnd() * 2, 4 + rnd() * 18); }
      for (let n = 0; n < 500; n++) { g.fillStyle = `rgba(255,255,255,${0.05 + rnd() * 0.08})`; g.fillRect(rnd() * w, rnd() * h, 1, 2 + rnd() * 6); }
    }, trackTex);
    grainTex.wrapS = grainTex.wrapT = T.RepeatWrapping; grainTex.repeat.set(1.6, 0.45);
    const creamTriMat = keepM(new T.MeshStandardMaterial({ color: 0xe6d2a4, map: grainTex, roughness: 0.62, metalness: 0.04 }));
    const crimsonTriMat = keepM(new T.MeshStandardMaterial({ color: 0xa4272c, map: grainTex, roughness: 0.58, metalness: 0.06 }));

    function makeTriGeo(w, l) {
      const s = new T.Shape();
      s.moveTo(-w / 2, 0);
      s.lineTo(w / 2, 0);
      s.lineTo(0, l);
      s.closePath();
      const g = new T.ShapeGeometry(s);
      g.rotateX(-Math.PI / 2);
      return keepG(g);
    }
    // Note: rotateX(-PI/2) maps local +Y to -Z! So tip points toward -Z (upward from bottom edge)
    const triGeo = makeTriGeo(PT_W * 0.88, PT_L);
    const triGlowGeo = makeTriGeo(PT_W * 0.94, PT_L + 0.14);
    const hitGeo = keepG(new T.PlaneGeometry(PT_W, PT_L + 0.55));
    hitGeo.rotateX(-Math.PI / 2);
    const hitInvisibleMat = keepM(new T.MeshBasicMaterial({ visible: false }));
    const destDotGeo = keepG(new T.RingGeometry(0.16, 0.29, 24));
    destDotGeo.rotateX(-Math.PI / 2);

    const hitTargets = [centerBar, trayWellBottom];
    const pointRecs = []; // indexed by displayed v = 1..24 (array index 0..23)

    // #698: point numbers 1-24 painted on the top and bottom rails (the viewer's own numbering, like the 2D board)
    const numGeo = keepG(new T.PlaneGeometry(0.42, 0.3));
    numGeo.rotateX(-Math.PI / 2);
    for (let v = 1; v <= 24; v++) {
      const p = dispPointPos(v);
      const tex = makeCanvasTex(T, 64, 46, (g, w, h) => {
        g.clearRect(0, 0, w, h);
        g.font = 'bold 32px Georgia, serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
        g.fillStyle = '#2a170b'; g.fillText(String(v), w / 2 + 1, h / 2 + 2);
        g.fillStyle = '#f3dca6'; g.fillText(String(v), w / 2, h / 2);
      }, trackTex);
      const num = new T.Mesh(numGeo, keepM(new T.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false })));
      num.position.set(p.x, 0.375, p.top ? -4.64 : 4.64);
      boardGroup.add(num);
    }

    for (let v = 1; v <= 24; v++) {
      const p = dispPointPos(v);
      const holder = new T.Group();
      holder.position.set(p.x, 0, p.zBase);
      // If top (dir = +1), rotate 180° around Y so triangle tip points toward +Z (inward!)
      holder.rotation.y = p.top ? Math.PI : 0;
      boardGroup.add(holder);

      const tri = new T.Mesh(triGeo, v % 2 ? creamTriMat : crimsonTriMat);
      tri.position.y = 0.005;
      tri.receiveShadow = true;
      holder.add(tri);

      const hitPlane = new T.Mesh(hitGeo, hitInvisibleMat);
      hitPlane.position.set(0, 0.04, -(PT_L + 0.4) / 2);
      hitPlane.userData.hit = { type: 'point', v };
      holder.add(hitPlane);
      hitTargets.push(hitPlane);

      // Luminous triangle glow overlay
      const glowMat = keepM(new T.MeshBasicMaterial({ color: 0x3ef2a1, transparent: true, opacity: 0, depthWrite: false }));
      const glowMesh = new T.Mesh(triGlowGeo, glowMat);
      glowMesh.position.y = 0.015;
      glowMesh.visible = false;
      holder.add(glowMesh);

      // Pulsing beacon ring near the tip of legal destination points
      const beaconMat = keepM(new T.MeshBasicMaterial({ color: 0x45f5a6, transparent: true, opacity: 0, depthWrite: false }));
      const beacon = new T.Mesh(destDotGeo, beaconMat);
      beacon.position.set(0, 0.024, -(PT_L - 0.15));
      beacon.visible = false;
      holder.add(beacon);

      // Soft additive bloom halo when a checker lands here
      const haloMat = keepM(new T.SpriteMaterial({
        map: glowTex, color: 0xffd76b, transparent: true, opacity: 0,
        blending: T.AdditiveBlending, depthWrite: false,
      }));
      const halo = new T.Sprite(haloMat);
      halo.position.set(0, 0.35, -1.6);
      halo.scale.setScalar(2.4);
      halo.visible = false;
      holder.add(halo);

      pointRecs.push({
        v, holder, glowMesh, glowMat, beacon, beaconMat, halo, haloMat,
        flash: 0, flashColor: new T.Color(0xffd76b),
        isSel: false, isDest: false, isSrc: false, isLast: false,
      });
    }

    // ---------- 3D Turned Concave Checkers (15 Ivory + 15 Obsidian) ----------
    // Lathe profile for a genuine hand-turned concave-dish backgammon checker!
    const ckPts = [
      new T.Vector2(0.0, 0.0),
      new T.Vector2(0.37, 0.0),
      new T.Vector2(0.39, 0.03),
      new T.Vector2(0.39, 0.13),
      new T.Vector2(0.36, 0.165),
      new T.Vector2(0.28, 0.165),
      new T.Vector2(0.18, 0.125),
      new T.Vector2(0.0, 0.115),
    ];
    const checkerGeo = keepG(new T.LatheGeometry(ckPts, 28));
    // #707: turned rings along the lathe profile: concentric bands of light and shade on each checker's face
    const latheTex = makeCanvasTex(T, 8, 256, (g, w, h) => {
      for (let y = 0; y < h; y++) {
        const v = y / h, band = 0.9 + 0.1 * Math.sin(v * Math.PI * 22) * (0.6 + 0.4 * Math.sin(v * 7));
        const c = Math.round(255 * Math.min(1, band));
        g.fillStyle = `rgb(${c},${c},${c})`; g.fillRect(0, y, w, 1);
      }
    }, trackTex);
    const whiteCkMat = keepM(new T.MeshStandardMaterial({ color: 0xf4ebd6, map: latheTex, roughness: 0.22, metalness: 0.08 }));
    const blackCkMat = keepM(new T.MeshStandardMaterial({ color: 0x2a3038, map: latheTex, roughness: 0.24, metalness: 0.22 }));
    const checkerRimW = keepM(new T.MeshStandardMaterial({ color: 0xd8c398, roughness: 0.3, metalness: 0.15 }));
    const checkerRimB = keepM(new T.MeshStandardMaterial({ color: 0x525d6a, roughness: 0.3, metalness: 0.35 }));

    const checkersGroup = new T.Group();
    boardGroup.add(checkersGroup);
    const pool = { w: [], b: [] };
    for (const col of ['w', 'b']) {
      for (let k = 0; k < 15; k++) {
        const m = new T.Mesh(checkerGeo, col === 'w' ? whiteCkMat : blackCkMat);
        m.castShadow = true; m.receiveShadow = true;
        const ring = new T.Mesh(keepG(new T.TorusGeometry(0.33, 0.012, 8, 24)), col === 'w' ? checkerRimW : checkerRimB);
        ring.rotation.x = Math.PI / 2; ring.position.y = 0.162;
        m.add(ring);
        m.visible = false;
        checkersGroup.add(m);
        pool[col].push({ mesh: m, key: null, anim: null });
      }
    }

    // ---------- 3D Tumbling Dice & 3D Doubling Cube ----------
    const diceGeo = keepG(roundedBoxGeo(T, 0.62, 0.09, 5));
    const dieMatsW = [3, 4, 1, 6, 2, 5].map((n) => keepM(new T.MeshStandardMaterial({ map: paintDieTex(T, n, false, trackTex), roughness: 0.22, metalness: 0.06 })));
    const dieMatsB = [3, 4, 1, 6, 2, 5].map((n) => keepM(new T.MeshStandardMaterial({ map: paintDieTex(T, n, true, trackTex), roughness: 0.25, metalness: 0.16 })));
    const FACE_ROT = {
      1: [0, 0], 2: [-Math.PI / 2, 0], 3: [0, Math.PI / 2],
      4: [0, -Math.PI / 2], 5: [Math.PI / 2, 0], 6: [Math.PI, 0],
    };

    // #1459 a see-through checker that follows the pointer while you drag one
    const ghostMat = keepM(new T.MeshStandardMaterial({ color: 0xffffff, transparent: true, opacity: 0.55, depthWrite: false, roughness: 0.4 }));
    const dragGhost = new T.Mesh(checkerGeo, ghostMat); dragGhost.visible = false; dragGhost.renderOrder = 15; boardGroup.add(dragGhost);
    const dragPlane = new T.Plane(new T.Vector3(0, 1, 0), -0.5), dragHit = new T.Vector3();
    const diceMeshes = [];
    for (let d = 0; d < 4; d++) {   // #701: four dice, so doubles show all four moves
      const m = new T.Mesh(diceGeo, dieMatsW);
      m.rotation.order = 'YXZ';
      m.castShadow = true; m.receiveShadow = true;
      m.userData.hit = { type: 'die' };
      m.visible = false;
      boardGroup.add(m);
      diceMeshes.push(m);
      hitTargets.push(m);
    }
    let diceAnim = null;

    // 3D Doubling Cube on the Center Bar: +X(4), -X(16), +Y(64), -Y(32), +Z(2), -Z(8)
    const cubeGeo = keepG(roundedBoxGeo(T, 0.72, 0.08, 4));
    const cubeMats = [4, 16, 64, 32, 2, 8].map((n) => keepM(new T.MeshStandardMaterial({ map: paintCubeFaceTex(T, n, trackTex), roughness: 0.28, metalness: 0.12 })));
    const CUBE_ROT = {
      64: [0, 0], 1: [0, 0], 32: [Math.PI, 0],
      2: [-Math.PI / 2, 0], 8: [Math.PI / 2, 0],
      4: [0, Math.PI / 2], 16: [0, -Math.PI / 2],
    };
    const doublingCube = new T.Mesh(cubeGeo, cubeMats);
    doublingCube.rotation.order = 'YXZ';
    doublingCube.castShadow = true; doublingCube.receiveShadow = true;
    doublingCube.position.set(0, 0.58, 0);
    doublingCube.userData.hit = { type: 'cube' };
    boardGroup.add(doublingCube);
    // #702: a gold ring pulses round the cube's foot while you may double
    const cubeGlowGeo = keepG(new T.RingGeometry(0.5, 0.78, 40)); cubeGlowGeo.rotateX(-Math.PI / 2);
    const cubeGlowMat = keepM(new T.MeshBasicMaterial({ color: 0xffcf40, transparent: true, opacity: 0, depthWrite: false }));
    const cubeGlow = new T.Mesh(cubeGlowGeo, cubeGlowMat); cubeGlow.visible = false; boardGroup.add(cubeGlow);

    // Floating sparks
    const sparks = [];
    function spawnSparks(wx, wy, wz, colorHex, count = 10) {
      for (let k = 0; k < count; k++) {
        const mat = new T.SpriteMaterial({
          map: glowTex, color: colorHex, transparent: true, opacity: 0.92,
          blending: T.AdditiveBlending, depthWrite: false,
        });
        const sp = new T.Sprite(mat);
        const a = Math.random() * Math.PI * 2;
        sp.position.set(wx + Math.cos(a) * 0.25, wy + 0.1, wz + Math.sin(a) * 0.25);
        sp.scale.setScalar(0.2 + Math.random() * 0.2);
        boardGroup.add(sp);
        sparks.push({
          sprite: sp, mat,
          vx: Math.cos(a) * (0.35 + Math.random() * 0.5),
          vy: 0.8 + Math.random() * 0.9,
          vz: Math.sin(a) * (0.35 + Math.random() * 0.5),
          age: 0, life: 0.45 + Math.random() * 0.35,
        });
      }
      kick();
    }

    let currentView = 'w', curSel = null, hoverExtra = null;
    let lastPositions = new Map(); // `${col}:${idx}` -> {x,y,z}
    let lastRollSig = '';
    // #699: a little number sprite over any stack of six or more, so tiers don't hide the count
    const badges = new Map();
    function badgeFor(v) {
      if (badges.has(v)) return badges.get(v);
      const c = document.createElement('canvas'); c.width = c.height = 64;
      const tex = new T.CanvasTexture(c); trackTex.push(tex);
      const spr = new T.Sprite(keepM(new T.SpriteMaterial({ map: tex, depthTest: false, transparent: true })));
      spr.scale.set(0.5, 0.5, 1); spr.renderOrder = 20;
      spr.userData.paint = (n, col) => {
        const g = c.getContext('2d'); g.clearRect(0, 0, 64, 64);
        g.fillStyle = col === 'w' ? '#f4ebd6' : '#20252b'; g.strokeStyle = '#ffcf4d'; g.lineWidth = 5;
        g.beginPath(); g.arc(32, 32, 27, 0, 7); g.fill(); g.stroke();
        g.fillStyle = col === 'w' ? '#20252b' : '#f4ebd6'; g.font = 'bold 30px system-ui'; g.textAlign = 'center'; g.textBaseline = 'middle';
        g.fillText(String(n), 32, 34); tex.needsUpdate = true;
      };
      boardGroup.add(spr); badges.set(v, spr);
      return spr;
    }

    function sync(g, opts = {}) {
      currentView = opts.view || g.me || 'w';   // #716: the page may flip the board
      const myColor = currentView;
      const oppColor = myColor === 'w' ? 'b' : 'w';
      const toDisp = (realPt) => (currentView === 'w' ? realPt : 25 - realPt);
      const toReal = (dispPt) => (currentView === 'w' ? dispPt : 25 - dispPt);

      const sel = opts.sel;
      curSel = sel == null ? null : String(sel);
      const sources = opts.sources || new Set();
      const dests = opts.dests || new Set();
      const lastSet = opts.last || new Set();

      // 1. Update point highlight flags
      for (const rec of pointRecs) {
        const real = toReal(rec.v);
        const key = String(real);
        rec.isSel = String(sel) === key;
        rec.isDest = dests.has(key);
        rec.isSrc = sources.has(key) && sel == null;
        rec.isLast = lastSet.has(key);
        rec.isPlan = !!opts.plan?.has(key);   // #711
      }

      // Bear-off & bar glows
      trayGlow.visible = dests.has('off');
      barGlow.visible = String(sel) === 'bar' || (sources.has('bar') && sel == null);
      barGlowMat.color.set(String(sel) === 'bar' ? 0xffd15c : 0xffaa33);

      // 2. Place all 30 turned 3D checkers cleanly
      const placed = { w: [], b: [] };
      badges.forEach((b) => { b.visible = false; });   // #699: count badges on tall stacks
      for (let i = 1; i <= 24; i++) {
        const n = g.points[i - 1];
        if (!n) continue;
        const col = n > 0 ? 'w' : 'b';
        const cnt = Math.abs(n);
        const v = toDisp(i);
        const isSelPt = String(sel) === String(i);
        if (cnt >= 6) {
          const top = checkerSlotPos(v, cnt - 1), b = badgeFor(v);
          b.position.set(top.x, top.y + 0.55, top.z); b.visible = true;
          if (b.userData.n !== cnt || b.userData.col !== col) { b.userData.n = cnt; b.userData.col = col; b.userData.paint(cnt, col); }   // #1460
        }
        for (let k = 0; k < cnt; k++) {
          const p = checkerSlotPos(v, k);
          // Slightly lift the top checker of the selected point!
          const lift = isSelPt && k === cnt - 1 ? 0.16 : 0;
          placed[col].push({
            x: p.x, y: p.y + lift, z: p.z,
            rx: 0, rz: 0,
            hit: { type: 'point', v },
            key: `pt-${i}-${k}`,
          });
        }
      }
      // Bar checkers
      for (const col of ['w', 'b']) {
        const isTop = col === oppColor;
        const cnt = g.bar[col] || 0;
        if (cnt >= 5) {   // #1464 stacked tiers on the bar hide the count: badge it like a tall point
          const top = barSlotPos(isTop, cnt - 1), b = badgeFor(`bar-${col}`);
          b.position.set(top.x + 0.42, top.y + 0.45, top.z); b.visible = true;
          if (b.userData.n !== cnt || b.userData.col !== col) { b.userData.n = cnt; b.userData.col = col; b.userData.paint(cnt, col); }
        }
        for (let k = 0; k < cnt; k++) {
          const p = barSlotPos(isTop, k);
          const lift = col === myColor && String(sel) === 'bar' && k === cnt - 1 ? 0.16 : 0;
          placed[col].push({
            x: p.x, y: p.y + lift, z: p.z,
            rx: 0, rz: 0,
            hit: col === myColor ? { type: 'bar' } : null,
            key: `bar-${col}-${k}`,
          });
        }
      }
      // Borne-off checkers stacked neatly on edge in the wooden side tray!
      for (const col of ['w', 'b']) {
        const isTop = col === oppColor;
        const cnt = g.off[col] || 0;
        const lab = offLabels[isTop ? 0 : 1];
        lab.visible = cnt > 0;
        if (cnt > 0 && lab.userData.n !== cnt) { lab.userData.n = cnt; lab.userData.paint(cnt, g.total || 15); }
        for (let k = 0; k < cnt; k++) {
          const p = traySlotPos(isTop, k);
          placed[col].push({
            x: p.x, y: p.y, z: p.z,
            rx: Math.PI / 2, rz: 0,
            hit: col === myColor && dests.has('off') ? { type: 'off' } : null,
            key: `off-${col}-${k}`,
          });
        }
      }

      // Match newly moved checker for smooth parabolic glide + landing glow flash
      const mv = opts.animateMove ? (g.moves.length ? g.moves : g.last).at(-1) : null;
      let moveDestDisp = -1;
      if (mv && String(mv[1]) !== 'off') {
        moveDestDisp = toDisp(+mv[1]);
        const rec = pointRecs[moveDestDisp - 1];
        if (rec) {
          rec.flash = 1.25;
          rec.flashColor.set(opts.wasHit ? 0xff5a5f : 0xffd76b);
          const pt = dispPointPos(moveDestDisp);
          spawnSparks(pt.x, 0.25, pt.zBase + pt.dir * 1.4, opts.wasHit ? 0xff5a5f : 0xffdf7a, opts.wasHit ? 14 : 9);
        }
        if (opts.wasHit) {   // #1473 and where the hit blot lands: the bar flares too
          const hitCol = g.turn === 'w' ? 'b' : 'w', n = Math.max(1, g.bar[hitCol] || 1), bp = barSlotPos(hitCol === oppColor, n - 1);
          spawnSparks(bp.x, bp.y + 0.1, bp.z, 0xff5a5f, 12);
        }
      } else if (mv && String(mv[1]) === 'off') {
        spawnSparks(7.22, 0.45, 2.0, 0x45f5a6, 12);
      }

      // Sync checker pool meshes
      const nextPositions = new Map();
      for (const col of ['w', 'b']) {
        // #706: each checker keeps its own mesh: meshes stay with the place they were in, and only the ones whose
        // place changed (the moved checker, a hit blot) fly, from where they really were
        const loc = (key) => key.slice(0, key.lastIndexOf('-')), kOf = (key) => +key.slice(key.lastIndexOf('-') + 1);
        const items = new Array(15).fill(null), left = [...placed[col]];
        const freeSlots = [];
        const bySlotPrev = [...Array(15).keys()].map((k) => ({ k, prev: lastPositions.get(`${col}:${k}`) }))
          .sort((a, b) => (a.prev?.key ? kOf(a.prev.key) : 99) - (b.prev?.key ? kOf(b.prev.key) : 99));
        for (const { k, prev } of bySlotPrev) {
          const j = prev?.key ? left.findIndex((t) => t && loc(t.key) === loc(prev.key)) : -1;
          if (j >= 0) { items[k] = left[j]; left[j] = null; } else freeSlots.push(k);
        }
        const rest = left.filter(Boolean);
        freeSlots.sort((a, b) => a - b).forEach((k, n) => { items[k] = rest[n] || null; });
        for (let k = 0; k < 15; k++) {
          const slot = pool[col][k];
          const target = items[k];
          if (!target) {
            slot.mesh.visible = false;
            continue;
          }
          slot.mesh.visible = true;
          slot.mesh.userData.hit = target.hit;
          const prev = lastPositions.get(`${col}:${k}`);
          const movedDist = prev ? Math.hypot(target.x - prev.x, target.z - prev.z) : 0;
          if (opts.animateMove && prev && movedDist > 0.35) {
            slot.anim = {
              start: performance.now(), dur: 320,
              sx: prev.x, sy: prev.y, sz: prev.z,
              ex: target.x, ey: target.y, ez: target.z,
              erx: target.rx, erz: target.rz,
            };
          } else {
            slot.anim = null;
            slot.mesh.position.set(target.x, target.y, target.z);
            slot.mesh.rotation.set(target.rx, 0, target.rz);
          }
          nextPositions.set(`${col}:${k}`, { x: target.x, y: target.y, z: target.z, key: target.key });
        }
      }
      lastPositions = nextPositions;

      // 3. Update 3D Doubling Cube
      doublingCube.visible = !!g.cubeOn && !g.crawford;
      if (doublingCube.visible) {
        const val = g.cube === 1 ? 64 : g.cube;
        const [rx, rz] = CUBE_ROT[val] || [0, 0];
        doublingCube.rotation.set(rx, 0, rz);
        // #1461 the owner's bar stack reaches z ±3.41 with four checkers: then the cube sits right at the rail
        const ownerBar = g.owner ? g.bar[g.owner] || 0 : 0;
        const cubeZ = !g.owner ? 0 : (g.owner === myColor ? 1 : -1) * (ownerBar >= 4 ? 4.02 : 3.55);
        doublingCube.position.set(0, 0.58, cubeZ);
      }
      cubeGlow.visible = doublingCube.visible && !!g.canDouble;
      if (cubeGlow.visible) cubeGlow.position.set(0, 0.24, doublingCube.position.z);

      // 4. Update 3D Dice in the felt half!
      const rolled = g.rolled || [];
      const rollSig = `${g.turn}|${rolled.join(',')}|${g.last?.length || 0}`;
      const isFreshRoll = rolled.length >= 2 && ((opts.freshRoll && rollSig !== lastRollSig) || (lastRollSig && rollSig !== lastRollSig && !g.moves.length));   // #713: the opening roll tumbles too
      lastRollSig = rollSig;

      const darkDice = g.turn === 'b';
      const leftRem = [...(g.dice || [])];
      if (rolled.length >= 2) {
        const sideX = g.turn === myColor ? 3.35 : -3.35;
        const nDice = Math.min(4, rolled.length);
        const DX0 = [-0.58, 0.58, -0.58, 0.58], DZ = [0.16, -0.18, 0.98, -1.0];
        // #1465 slide the dice along the half until they're clear of any checker (tall stacks reach the middle)
        const all = [...placed.w, ...placed.b];
        const clear = (x, z) => all.every((c) => Math.hypot(c.x - x, c.z - z) > 0.62);
        let shift = 0;
        for (const sh of [0, -0.45, 0.45, -0.9, 0.9, -1.35, 1.35]) { if (DZ.slice(0, Math.min(4, rolled.length)).every((z, d) => clear(sideX + DX0[d] + sh, z))) { shift = sh; break; } }
        const DX = DX0.map((x) => x + shift);
        diceMeshes.forEach((m, d) => { if (d >= nDice) m.visible = false; });
        for (let d = 0; d < nDice; d++) {
          const val = Math.max(1, Math.min(6, rolled[d] || 1));
          const used = !leftRem.includes(val);
          if (!used) leftRem.splice(leftRem.indexOf(val), 1);
          const m = diceMeshes[d];
          m.visible = true;
          m.material = darkDice ? dieMatsB : dieMatsW;
          m.scale.setScalar(used ? 0.84 : 1.0);
          if (!isFreshRoll && !diceAnim) {
            const [rx, rz] = FACE_ROT[val];
            m.position.set(sideX + DX[d], 0.32, DZ[d]);
            m.rotation.set(rx, d % 2 ? -0.3 : 0.22, rz);
          }
        }
        if (isFreshRoll) {
          const now = performance.now();
          diceAnim = {
            start: now, dur: 650,
            items: [...Array(nDice).keys()].map((d) => {
              const val = Math.max(1, Math.min(6, rolled[d] || 1));
              const [tx, tz] = FACE_ROT[val];
              const ex = sideX + DX[d] + (Math.random() - 0.5) * 0.25;
              const ez = DZ[d] + (Math.random() - 0.5) * 0.3;
              const spin = (Math.random() - 0.5) * 0.8;
              return {
                mesh: diceMeshes[d],
                sx: ex + (g.turn === myColor ? 1.8 : -1.8),
                sz: ez + (g.turn === myColor ? 1.6 : -1.6),
                ex, ez,
                rx0: tx + Math.PI * 4, rz0: tz + Math.PI * 4, ry0: spin + (d === 0 ? 4 : -4),
                rx1: tx, rz1: tz, ry1: spin, sparked: false,
              };
            }),
          };
        }
      } else {
        diceMeshes.forEach((m) => { m.visible = false; });
        diceAnim = null;
      }

      dirty = true;
      needShadow = true;
      kick();
    }

    // ---------- Orbit Camera ----------
    const HOME = { yaw: 0.0, pitch: 0.86, dist: 17.6, tx: 0, tz: 0.1 };
    const TOP_3D = { yaw: 0.0, pitch: 1.5, dist: 18.6, tx: 0, tz: 0 };
    let yaw = HOME.yaw, pitch = HOME.pitch, dist = HOME.dist, tx = HOME.tx, tz = HOME.tz;
    let camLerp = null, zoomTo = null;   // #703: wheel zoom eases toward zoomTo
    // #703: move the look-at point across the table, in screen directions (right = camera right, up = away)
    function pan(dxPx, dyPx) {
      const k = dist / Math.max(300, stage.clientHeight || 300) * 1.6;
      tx += (-Math.cos(yaw) * dxPx - Math.sin(yaw) * dyPx) * k;
      tz += (Math.sin(yaw) * dxPx - Math.cos(yaw) * dyPx) * k;
      camLerp = null; dirty = true; kick();
    }
    const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

    function placeCamera() {
      pitch = clamp(pitch, 0.38, 1.52);
      dist = clamp(dist, 9.0, 26);
      tx = clamp(tx, -5, 5);
      tz = clamp(tz, -4, 4);
      camera.position.set(
        tx + Math.sin(yaw) * dist * Math.cos(pitch),
        dist * Math.sin(pitch),
        tz + Math.cos(yaw) * dist * Math.cos(pitch)
      );
      camera.lookAt(tx, 0, tz);
    }

    function animateCameraTo(target, dur = 420) {
      camLerp = { start: performance.now(), dur, from: { yaw, pitch, dist, tx, tz }, to: { ...target } };
      kick();
    }
    let userMoved = false, overheadNow = false;
    const resetCamera = () => { userMoved = false; overheadNow = false; animateCameraTo(HOME); };
    const setOverhead = (on) => { userMoved = false; overheadNow = on; animateCameraTo(on ? TOP_3D : HOME); };

    function resize() {
      const w = stage.clientWidth || 400;
      const h = stage.clientHeight || 300;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.fov = Math.max(35, (2 * Math.atan(Math.tan((20 * Math.PI) / 180) / Math.min(camera.aspect, 1.35)) * 180) / Math.PI);
      camera.updateProjectionMatrix();
      // #704: back off far enough that the whole case, bear-off tray included, fits a narrow portrait screen
      const halfH = Math.atan(Math.tan(camera.fov * Math.PI / 360) * camera.aspect);
      const fit = Math.min(26, 8.9 / Math.tan(halfH));
      HOME.dist = Math.max(17.6, fit); TOP_3D.dist = Math.max(18.6, fit * 1.04);
      if (!userMoved && !camLerp) dist = overheadNow ? TOP_3D.dist : HOME.dist;
      dirty = true;
      kick();
    }

    // ---------- Pointer Input & Raycasting ----------
    const ray = new T.Raycaster();
    const ptr = new T.Vector2();
    const touches = new Map();
    let down = null, pinch = null, lastTap = 0;
    const el = renderer.domElement;
    el.style.touchAction = 'none';

    const mid = () => {
      const [a, b] = [...touches.values()];
      return { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2, d: Math.hypot(a.x - b.x, a.y - b.y) || 1 };
    };

    function pickAt(clientX, clientY) {
      const rect = el.getBoundingClientRect();
      if (!rect.width || !rect.height) return null;
      ptr.set(((clientX - rect.left) / rect.width) * 2 - 1, -((clientY - rect.top) / rect.height) * 2 + 1);
      ray.setFromCamera(ptr, camera);
      const visibleCheckers = [...pool.w, ...pool.b].filter((s) => s.mesh.visible && s.mesh.userData.hit).map((s) => s.mesh);
      const ckHits = ray.intersectObjects(visibleCheckers, false);
      if (ckHits.length) return ckHits[0].object.userData.hit;
      if (doublingCube.visible && ray.intersectObject(doublingCube, false).length) return doublingCube.userData.hit;   // #657
      const hits = ray.intersectObjects(hitTargets, false);
      if (hits.length) return hits[0].object.userData.hit;
      return null;
    }

    const onPointerDown = (e) => {
      touches.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (touches.size === 2) { down = null; pinch = mid(); return; }
      down = { x: e.clientX, y: e.clientY, lx: e.clientX, ly: e.clientY, moved: false, pan: e.button === 2 || e.shiftKey };
      // #700: pressing on a checker that can move starts a drag of that checker (empty felt still orbits)
      const h = down.pan ? null : pickAt(e.clientX, e.clientY);
      if (h?.type === 'point' && pointRecs[h.v - 1]?.isSrc) down.drag = { real: toRealV(h.v) };
      else if (h?.type === 'bar' && barGlow.visible) down.drag = { real: 'bar' };
    };
    const toRealV = (v) => (currentView === 'w' ? v : 25 - v);
    function setHover(v) {
      for (const rec of pointRecs) rec.isHover = rec.v === v;
      dirty = true; kick();
    }
    const hoverTarget = (h) => (h?.type === 'point' && (pointRecs[h.v - 1]?.isSrc || pointRecs[h.v - 1]?.isDest || down?.drag) ? h.v : null);
    const onPointerMove = (e) => {
      if (touches.has(e.pointerId)) touches.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (pinch && touches.size === 2) {
        const m = mid();
        dist *= pinch.d / m.d;
        pan(m.x - pinch.x, m.y - pinch.y);   // #703: two fingers also drag the table
        userMoved = true;
        pinch = m; dirty = true; kick();
        return;
      }
      if (down) {
        if (Math.hypot(e.clientX - down.x, e.clientY - down.y) > 7) down.moved = true;
        if (!down.moved) return;
        if (down.drag) {   // dragging a checker: the point under it lights up
          el.style.cursor = 'grabbing';
          setHover(hoverTarget(pickAt(e.clientX, e.clientY)));
          if (ray.ray.intersectPlane(dragPlane, dragHit)) {   // (pickAt just aimed the ray at the pointer)
            boardGroup.worldToLocal(dragHit);
            ghostMat.color.set(currentView === 'w' ? 0xf4ebd6 : 0x30353b);
            dragGhost.position.set(dragHit.x, 0.5, dragHit.z); dragGhost.visible = true;
          }
          return;
        }
        const dx = e.clientX - down.lx, dy = e.clientY - down.ly;
        down.lx = e.clientX; down.ly = e.clientY;
        camLerp = null;
        userMoved = true;
        if (down.pan) { pan(dx, dy); return; }   // #703: right-drag or Shift-drag pans
        yaw -= dx / 180; pitch += dy / 220;
        dirty = true; kick();
      } else if (e.pointerType === 'mouse') {
        const h = pickAt(e.clientX, e.clientY);
        el.style.cursor = h ? 'pointer' : 'grab';
        // #1477 the bar and the bear-off tray brighten under the mouse when they're in play
        const ex = h?.type === 'bar' && barGlow.visible ? 'bar' : h?.type === 'off' && trayGlow.visible ? 'off' : null;
        if (ex !== hoverExtra) { hoverExtra = ex; dirty = true; kick(); }
        const v = hoverTarget(h);   // #700: a mouse over a checker that can move, or a place it can go, lights it
        if (pointRecs.some((r) => r.isHover !== (r.v === v))) setHover(v);
      }
    };
    const lift = (e) => { touches.delete(e.pointerId); if (touches.size < 2) pinch = null; };
    const onPointerUp = (e) => {
      lift(e);
      const d = down; down = null;
      if (dragGhost.visible) { dragGhost.visible = false; dirty = true; kick(); }
      if (d?.drag && d.moved) {   // #700: drop the dragged checker: pick it, then the place it was dropped
        setHover(null); el.style.cursor = 'grab';
        const t = pickAt(e.clientX, e.clientY);
        const to = t?.type === 'point' ? toRealV(t.v) : t?.type === 'off' ? 'off' : null;
        // #1458 a checker that was already picked would be un-picked by tapping it again: only pick it if it isn't
        if (to != null && String(to) !== String(d.real)) { if (curSel !== String(d.real)) onTap?.(d.real); onTap?.(to); }
        return;
      }
      if (!d || d.moved) return;
      const now = performance.now();
      const hit = pickAt(e.clientX, e.clientY);
      if (!hit) {
        if (now - lastTap < 320) resetCamera();
        lastTap = now;
        return;
      }
      lastTap = 0;
      if (hit.type === 'die') onRollClick?.();
      else if (hit.type === 'cube') onCubeClick?.();
      else if (hit.type === 'bar') onTap?.('bar');
      else if (hit.type === 'off') onTap?.('off');
      else if (hit.type === 'point') {
        const real = currentView === 'w' ? hit.v : 25 - hit.v;
        onTap?.(real);
      }
    };
    const onPointerCancel = (e) => { lift(e); down = null; if (dragGhost.visible) { dragGhost.visible = false; dirty = true; kick(); } };
    const onContextMenu = (e) => e.preventDefault();
    const onWheel = (e) => { e.preventDefault(); camLerp = null; userMoved = true; zoomTo = Math.max(9, Math.min(26, (zoomTo ?? dist) * Math.exp(e.deltaY * (e.deltaMode ? 0.05 : 0.0014)))); dirty = true; kick(); };

    el.addEventListener('pointerdown', onPointerDown);
    el.addEventListener('pointermove', onPointerMove);
    el.addEventListener('pointerup', onPointerUp);
    el.addEventListener('pointercancel', onPointerCancel);
    el.addEventListener('contextmenu', onContextMenu);
    el.addEventListener('wheel', onWheel, { passive: false });

    const ro = new ResizeObserver(resize);
    ro.observe(stage);

    // ---------- Animation Loop ----------
    let raf = 0, idleTimer = 0, dirty = true, needShadow = true, lastTime = performance.now();

    function frameLoop(now) {
      raf = 0;
      if (stage.hidden || !stage.isConnected) return;
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;
      let keepGoing = false, activeMotion = false;

      if (zoomTo != null) {   // #703: ease toward the wheel's zoom
        dist += (zoomTo - dist) * 0.22;
        if (Math.abs(zoomTo - dist) < 0.01) { dist = zoomTo; zoomTo = null; }
        dirty = true; keepGoing = true;
      }
      if (camLerp) {
        zoomTo = null;
        const t = Math.min(1, (now - camLerp.start) / camLerp.dur);
        const e = 1 - Math.pow(1 - t, 3);
        yaw = camLerp.from.yaw + (camLerp.to.yaw - camLerp.from.yaw) * e;
        pitch = camLerp.from.pitch + (camLerp.to.pitch - camLerp.from.pitch) * e;
        dist = camLerp.from.dist + (camLerp.to.dist - camLerp.from.dist) * e;
        tx = camLerp.from.tx + (camLerp.to.tx - camLerp.from.tx) * e;
        tz = camLerp.from.tz + (camLerp.to.tz - camLerp.from.tz) * e;
        if (t >= 1) camLerp = null;
        dirty = true; keepGoing = true; activeMotion = true;
      }

      if (diceAnim) {
        const t = Math.min(1, (now - diceAnim.start) / diceAnim.dur);
        const ease = 1 - Math.pow(1 - t, 2.6);
        let yLift = 0;
        if (t < 0.58) yLift = Math.sin((t / 0.58) * Math.PI) * 2.1;
        else if (t < 0.84) yLift = Math.sin(((t - 0.58) / 0.26) * Math.PI) * 0.55;
        else yLift = Math.sin(((t - 0.84) / 0.16) * Math.PI) * 0.16;
        for (const it of diceAnim.items) {
          it.mesh.position.set(it.sx + (it.ex - it.sx) * ease, 0.32 + yLift, it.sz + (it.ez - it.sz) * ease);
          const re = 1 - Math.pow(1 - t, 3.1);
          it.mesh.rotation.set(it.rx0 + (it.rx1 - it.rx0) * re, it.ry0 + (it.ry1 - it.ry0) * re, it.rz0 + (it.rz1 - it.rz0) * re);
          if (t >= 0.58 && !it.sparked) { it.sparked = true; spawnSparks(it.ex, 0.3, it.ez, 0xffe494, 6); }
        }
        if (t >= 1) diceAnim = null;
        dirty = true; needShadow = true; keepGoing = true; activeMotion = true;
      }

      // Checker gliding arcs
      for (const col of ['w', 'b']) {
        for (const slot of pool[col]) {
          if (!slot.anim) continue;
          const a = slot.anim;
          const t = Math.min(1, (now - a.start) / a.dur);
          const e = 1 - Math.pow(1 - t, 3);
          const lift = Math.sin(t * Math.PI) * 1.15;
          slot.mesh.position.set(a.sx + (a.ex - a.sx) * e, a.sy + (a.ey - a.sy) * e + lift, a.sz + (a.ez - a.sz) * e);
          slot.mesh.rotation.set(a.erx * e, 0, a.erz * e);
          if (t >= 1) slot.anim = null;
          dirty = true; needShadow = true; keepGoing = true; activeMotion = true;
        }
      }

      // Point glows, destination beacons, landing flashes & dynamic light
      const pulse = 0.65 + Math.sin(now * 0.0055) * 0.35;
      if (cubeGlow.visible) { cubeGlowMat.opacity = 0.25 + 0.45 * pulse; const k = 1 + 0.08 * pulse; cubeGlow.scale.set(k, 1, k); keepGoing = true; }
      let lightPow = 0, lightX = 0, lightZ = 0, lightCol = 0xffd76b;

      for (const rec of pointRecs) {
        if (rec.flash > 0) {
          rec.flash = Math.max(0, rec.flash - dt * 1.1);
          activeMotion = true; keepGoing = true; dirty = true;
        }
        const showGlow = rec.flash > 0.02 || rec.isSel || rec.isDest || rec.isSrc || rec.isLast || rec.isHover || rec.isPlan;
        if (showGlow) {
          rec.glowMesh.visible = true;
          if (rec.flash > 0.05) {
            rec.glowMat.color.copy(rec.flashColor);
            rec.glowMat.opacity = Math.min(0.65, rec.flash * 0.5);
            const pt = dispPointPos(rec.v);
            lightX = pt.x - 0.45; lightZ = pt.zBase + pt.dir * 1.4;
            lightCol = rec.flashColor.getHex();
            lightPow = Math.max(lightPow, rec.flash * 2.2);
          } else if (rec.isPlan) {
            rec.glowMat.color.set(0x5ad7ff);
            rec.glowMat.opacity = 0.42 * pulse;
            keepGoing = true;
          } else if (rec.isHover) {
            rec.glowMat.color.set(0xffffff);
            rec.glowMat.opacity = 0.42;
          } else if (rec.isSel) {
            rec.glowMat.color.set(0xffcf40);
            rec.glowMat.opacity = 0.44 * pulse;
            keepGoing = true;
          } else if (rec.isDest) {
            rec.glowMat.color.set(0x3ef2a1);
            rec.glowMat.opacity = 0.38 * pulse;
            keepGoing = true;
          } else if (rec.isSrc) {
            rec.glowMat.color.set(0xffd250);
            rec.glowMat.opacity = 0.34 * pulse;
            keepGoing = true;
          } else {
            rec.glowMat.color.set(0xfff1b8);
            rec.glowMat.opacity = 0.16;
          }
        } else {
          rec.glowMesh.visible = false;
        }

        rec.beacon.visible = rec.isDest;
        if (rec.isDest) {
          rec.beaconMat.opacity = 0.55 + 0.45 * pulse;
          rec.beacon.scale.setScalar(0.88 + 0.24 * pulse);
          keepGoing = true;
        }
        rec.halo.visible = rec.flash > 0.04;
        if (rec.halo.visible) {
          rec.haloMat.color.copy(rec.flashColor);
          rec.haloMat.opacity = Math.min(0.85, rec.flash * 0.72);
        }
      }

      if (trayGlow.visible) { trayGlowMat.opacity = 0.28 + 0.24 * pulse + (hoverExtra === 'off' ? 0.25 : 0); keepGoing = true; }
      if (barGlow.visible) { barGlowMat.opacity = 0.28 + 0.22 * pulse + (hoverExtra === 'bar' ? 0.25 : 0); keepGoing = true; }

      if (lightPow > 0.01) {
        glowLight.color.setHex(lightCol);
        glowLight.position.set(lightX, 1.35, lightZ);
        glowLight.intensity = lightPow;
      } else {
        glowLight.intensity = 0;
      }

      // Sparks
      for (let i = sparks.length - 1; i >= 0; i--) {
        const sp = sparks[i];
        sp.age += dt;
        const u = sp.age / sp.life;
        if (u >= 1) { boardGroup.remove(sp.sprite); sp.mat.dispose(); sparks.splice(i, 1); continue; }
        sp.sprite.position.x += sp.vx * dt;
        sp.sprite.position.y += sp.vy * dt;
        sp.sprite.position.z += sp.vz * dt;
        sp.vy *= Math.pow(0.25, dt);
        sp.mat.opacity = (1 - u) * 0.92;
        dirty = true; keepGoing = true; activeMotion = true;
      }

      if (dirty || keepGoing) {
        placeCamera();
        if (needShadow) { stg.relight(); needShadow = false; }
        if (activeMotion) renderer.render(scene, camera);
        else renderer.renderStill(scene, camera);
        dirty = false;
      }
      if (activeMotion) kick();
      else if (keepGoing && !idleTimer) idleTimer = setTimeout(() => { idleTimer = 0; kick(); }, 40);   // #1466 ~25 fps glow pulse (was 7)
    }

    function kick() {
      if (idleTimer) { clearTimeout(idleTimer); idleTimer = 0; }
      if (!raf) raf = requestAnimationFrame(frameLoop);
    }

    resize();

    function dispose() {
      if (raf) cancelAnimationFrame(raf);
      if (idleTimer) clearTimeout(idleTimer);
      raf = 0; idleTimer = 0;
      ro.disconnect();
      el.removeEventListener('pointerdown', onPointerDown);
      el.removeEventListener('pointermove', onPointerMove);
      el.removeEventListener('pointerup', onPointerUp);
      el.removeEventListener('pointercancel', onPointerCancel);
      el.removeEventListener('contextmenu', onContextMenu);
      el.removeEventListener('wheel', onWheel);
      for (const sp of sparks) { boardGroup.remove(sp.sprite); sp.mat.dispose(); }
      sparks.length = 0;
      for (const g of trackGeo) g.dispose();
      for (const m of trackMat) m.dispose();
      for (const tx of trackTex) tx.dispose();
      stg.dispose?.();
      renderer.dispose();
      el.remove();
    }

    return { sync, resetCamera, setOverhead, resize, dispose };
  }

  return { create };
})();
