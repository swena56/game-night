// Croquet 3D Renderer: realistic outdoor estate lawn, PBR equipment, instanced vegetation,
// mallet swing animation, world-space indicators, and 5-mode smooth camera controller.
window.Croquet3D = (() => {
  const BALL_R = 0.046;
  const POST_R = 0.006;      // 1.2 cm authentic steel wicket upright (matches physics)
  const WICKET_HALF = 0.075;
  const WICKET_H = 0.30;
  const STAKE_R = 0.020;
  const STAKE_H = 0.62;
  const MAX_SPEED = 9.2;
  const SURFACE_ROLL = { club: 0.92, backyard: 1.28, lush: 1.68 };

  // ---------- Procedural PBR Textures ----------

  function makeGrassTextures(width, length) {
    const T = window.THREE;
    // 1. Crisp seamless tiled grass-blade micro-texture (repeats every ~1.5m so close-up turf looks rich & organic)
    const ts = 512;
    const c = document.createElement('canvas');
    c.width = ts; c.height = ts;
    const g = c.getContext('2d');
    g.fillStyle = '#477639';
    g.fillRect(0, 0, ts, ts);

    let seed = 1337;
    const rand = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };

    // Soft organic turf mottling patches
    for (let p = 0; p < 160; p++) {
      const px = rand() * ts, py = rand() * ts, pr = 14 + rand() * 38;
      const grad = g.createRadialGradient(px, py, 2, px, py, pr);
      const warm = rand() > 0.5;
      grad.addColorStop(0, warm ? 'rgba(98,136,64,0.14)' : 'rgba(42,74,32,0.14)');
      grad.addColorStop(1, 'rgba(0,0,0,0)');
      g.fillStyle = grad;
      g.fillRect(px - pr, py - pr, pr * 2, pr * 2);
    }

    // Fine directional mowed grass blades (wrapping cleanly)
    for (let k = 0; k < 24000; k++) {
      const x = rand() * ts, y = rand() * ts;
      const v = rand();
      g.fillStyle = v > 0.72
        ? 'rgba(136,174,88,0.28)'
        : v > 0.36
          ? 'rgba(56,96,42,0.26)'
          : 'rgba(34,62,25,0.24)';
      const bw = 1 + rand() * 1.1;
      const bh = 3 + rand() * 5;
      g.fillRect(x, y, bw, bh);
    }

    const map = new T.CanvasTexture(c);
    map.wrapS = map.wrapT = T.RepeatWrapping;
    map.repeat.set(Math.max(4, width / 1.5), Math.max(4, length / 1.5));
    map.anisotropy = 8;

    // 2. Matching crisp turf bump texture
    const bc = document.createElement('canvas');
    bc.width = 512; bc.height = 512;
    const bg = bc.getContext('2d');
    bg.fillStyle = '#808080';
    bg.fillRect(0, 0, 512, 512);
    for (let k = 0; k < 26000; k++) {
      const x = rand() * 512, y = rand() * 512;
      const lum = Math.floor(82 + rand() * 96);
      bg.fillStyle = `rgb(${lum},${lum},${lum})`;
      bg.fillRect(x, y, 1.5, 3.5);
    }
    const bump = new T.CanvasTexture(bc);
    bump.wrapS = bump.wrapT = T.RepeatWrapping;
    bump.repeat.set(Math.max(4, width / 1.5), Math.max(4, length / 1.5));

    // 3. Court-wide alternating mowing stripes + subtle cross-cut sheen overlay
    const sc = document.createElement('canvas');
    sc.width = 1024; sc.height = 1024;
    const sg = sc.getContext('2d');
    sg.clearRect(0, 0, 1024, 1024);
    const stripes = 14;
    const sw = 1024 / stripes;
    for (let i = 0; i < stripes; i++) {
      sg.fillStyle = i % 2 === 0 ? 'rgba(225,245,195,0.095)' : 'rgba(18,38,14,0.105)';
      sg.fillRect(i * sw, 0, sw + 1, 1024);
    }
    const rows = 18;
    const rh = 1024 / rows;
    for (let j = 0; j < rows; j++) {
      sg.fillStyle = j % 2 === 0 ? 'rgba(235,248,210,0.035)' : 'rgba(16,34,12,0.04)';
      sg.fillRect(0, j * rh, 1024, rh);
    }
    const stripeMap = new T.CanvasTexture(sc);
    stripeMap.anisotropy = 8;

    return { map, bump, stripeMap };
  }

  function makeBallTextures(hex) {
    const T = window.THREE;
    const cw = 512, ch = 256;
    const c = document.createElement('canvas');
    c.width = cw; c.height = ch;
    const g = c.getContext('2d');

    // Rich lacquered croquet ball base
    g.fillStyle = hex;
    g.fillRect(0, 0, cw, ch);

    // Subtle satin lacquer sheen & micro-grain variation
    g.fillStyle = 'rgba(255,255,255,0.05)';
    for (let y = 0; y < ch; y += 4) g.fillRect(0, y, cw, 1);

    // Authentic triple milled equator grip grooves (shaded darker inside grooves)
    const grooves = [ch * 0.42, ch * 0.50, ch * 0.58];
    for (const gy of grooves) {
      g.fillStyle = 'rgba(0,0,0,0.28)';
      g.fillRect(0, gy - 2, cw, 3.5);
      g.fillStyle = 'rgba(255,255,255,0.14)';
      g.fillRect(0, gy + 1.5, cw, 1.5);
    }

    // Classic tournament inlaid ivory/gold polar accent rings (makes spin & rolling vividly visible!)
    g.fillStyle = 'rgba(248,244,230,0.74)';
    g.fillRect(0, ch * 0.16, cw, 4);
    g.fillRect(0, ch * 0.84 - 4, cw, 4);
    g.fillStyle = 'rgba(218,186,102,0.58)';
    g.fillRect(0, ch * 0.16 + 5, cw, 2);
    g.fillRect(0, ch * 0.84 - 7, cw, 2);

    // Subtle opposing meridian crown dots so straight-line rolling rotation is always unmistakable
    g.fillStyle = 'rgba(248,244,230,0.42)';
    for (const mx of [cw * 0.25, cw * 0.75]) {
      g.beginPath();
      g.arc(mx, ch * 0.30, 7, 0, Math.PI * 2);
      g.fill();
      g.beginPath();
      g.arc(mx, ch * 0.70, 7, 0, Math.PI * 2);
      g.fill();
    }

    const map = new T.CanvasTexture(c);
    map.anisotropy = 4;

    // Matching milled groove bump map
    const bc = document.createElement('canvas');
    bc.width = 256; bc.height = 128;
    const bg = bc.getContext('2d');
    bg.fillStyle = '#808080';
    bg.fillRect(0, 0, 256, 128);
    for (let y = 14; y < 114; y += 5) {
      bg.fillStyle = '#6c6c6c';
      bg.fillRect(0, y, 256, 1.5);
    }
    for (const gy of [54, 64, 74]) {
      bg.fillStyle = '#383838';
      bg.fillRect(0, gy - 1.5, 256, 3);
      bg.fillStyle = '#b0b0b0';
      bg.fillRect(0, gy + 1.5, 256, 1.5);
    }
    const bump = new T.CanvasTexture(bc);
    return { map, bump };
  }

  function makeGripTexture() {
    const T = window.THREE;
    const c = document.createElement('canvas');
    c.width = 128; c.height = 256;
    const g = c.getContext('2d');
    g.fillStyle = '#261d19';
    g.fillRect(0, 0, 128, 256);
    // Spiral leather wrap seams
    g.strokeStyle = '#140e0b';
    g.lineWidth = 3;
    for (let y = -128; y < 384; y += 22) {
      g.beginPath();
      g.moveTo(0, y);
      g.lineTo(128, y + 36);
      g.stroke();
      g.strokeStyle = 'rgba(130,96,74,0.22)';
      g.lineWidth = 1.5;
      g.beginPath();
      g.moveTo(0, y + 3);
      g.lineTo(128, y + 39);
      g.stroke();
      g.strokeStyle = '#140e0b';
      g.lineWidth = 3;
    }
    const tex = new T.CanvasTexture(c);
    tex.wrapS = tex.wrapT = T.RepeatWrapping;
    return tex;
  }

  function makeStakeTexture() {
    const T = window.THREE;
    const c = document.createElement('canvas');
    c.width = 128; c.height = 512;
    const g = c.getContext('2d');
    // Cream painted wood base
    g.fillStyle = '#ece6d8';
    g.fillRect(0, 0, 128, 512);
    // Traditional 6-color play-order bands near the top
    const bands = ['#2255a4', '#c4302b', '#232629', '#d9a726', '#2d7a47', '#d46a24'];
    const bandH = 38;
    const topPad = 48;
    bands.forEach((col, i) => {
      g.fillStyle = col;
      g.fillRect(0, topPad + i * bandH, 128, bandH - 3);
    });
    // Subtle wood grain lines
    g.fillStyle = 'rgba(40,30,20,0.06)';
    for (let x = 0; x < 128; x += 4) g.fillRect(x, 0, 1, 512);
    const tex = new T.CanvasTexture(c);
    tex.anisotropy = 4;
    return tex;
  }

  function makeContactShadowTexture() {
    const T = window.THREE;
    const c = document.createElement('canvas');
    c.width = 128; c.height = 128;
    const g = c.getContext('2d');
    const grad = g.createRadialGradient(64, 64, 6, 64, 64, 60);
    grad.addColorStop(0, 'rgba(10, 20, 8, 0.52)');
    grad.addColorStop(0.55, 'rgba(10, 20, 8, 0.22)');
    grad.addColorStop(1, 'rgba(10, 20, 8, 0.0)');
    g.fillStyle = grad;
    g.fillRect(0, 0, 128, 128);
    const tex = new T.CanvasTexture(c);
    return tex;
  }

  function makePoisonAuraTexture() {
    const T = window.THREE;
    const c = document.createElement('canvas');
    c.width = 128; c.height = 128;
    const g = c.getContext('2d');
    const grad = g.createRadialGradient(64, 64, 16, 64, 64, 62);
    grad.addColorStop(0.0, 'rgba(34, 224, 102, 0.0)');
    grad.addColorStop(0.45, 'rgba(42, 232, 108, 0.38)');
    grad.addColorStop(0.72, 'rgba(57, 245, 118, 0.65)');
    grad.addColorStop(0.88, 'rgba(24, 180, 78, 0.25)');
    grad.addColorStop(1.0, 'rgba(18, 140, 60, 0.0)');
    g.fillStyle = grad;
    g.fillRect(0, 0, 128, 128);
    return new T.CanvasTexture(c);
  }

  function makeWoodTexture(baseHex, grainHex) {
    const T = window.THREE;
    const c = document.createElement('canvas');
    c.width = 256; c.height = 256;
    const g = c.getContext('2d');
    g.fillStyle = baseHex;
    g.fillRect(0, 0, 256, 256);
    g.fillStyle = grainHex;
    for (let y = 0; y < 256; y += 2) {
      const wave = Math.sin(y * 0.19) * 0.07 + Math.sin(y * 0.07) * 0.05;
      g.globalAlpha = Math.max(0.03, 0.09 + wave);
      g.fillRect(0, y, 256, 1.4);
    }
    // Subtle dark hardwood pores & cathedral figure
    g.strokeStyle = grainHex;
    g.globalAlpha = 0.11;
    g.lineWidth = 1.2;
    for (let k = 0; k < 10; k++) {
      const cy = k * 26 + 10;
      g.beginPath();
      for (let x = 0; x <= 256; x += 16) {
        const yy = cy + Math.sin((x / 256) * Math.PI * 2 + k) * 5;
        if (x === 0) g.moveTo(x, yy);
        else g.lineTo(x, yy);
      }
      g.stroke();
    }
    g.globalAlpha = 1;
    const tex = new T.CanvasTexture(c);
    tex.wrapS = tex.wrapT = T.RepeatWrapping;
    return tex;
  }

  // ---------- Scene Builder ----------

  function create(container, course, opts = {}) {
    const T = window.THREE;
    const low = window.gfxLevel?.() === 'low';
    const renderer = GL3.renderer({ alpha: false }, { onLost: opts.onLost });
    if (!renderer) return null;

    renderer.outputEncoding = T.sRGBEncoding;
    renderer.toneMapping = T.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.06;
    renderer.shadowMap.enabled = !low;
    renderer.shadowMap.type = T.PCFSoftShadowMap;

    const canvas = renderer.domElement;
    canvas.className = 'cq-canvas';
    container.append(canvas);

    const scene = new T.Scene();
    scene.background = new T.Color('#b9d6ea');
    scene.fog = new T.FogExp2('#c4dceb', 0.0085);

    const camera = new T.PerspectiveCamera(44, 1, 0.08, 180);

    // Sky dome with warm afternoon horizon gradient
    const skyGeo = new T.SphereGeometry(110, 24, 16);
    const skyCanvas = document.createElement('canvas');
    skyCanvas.width = 32; skyCanvas.height = 256;
    const sg = skyCanvas.getContext('2d');
    const sgrad = sg.createLinearGradient(0, 0, 0, 256);
    sgrad.addColorStop(0.0, '#4a7eb8');
    sgrad.addColorStop(0.45, '#8cb8de');
    sgrad.addColorStop(0.72, '#d9e7ec');
    sgrad.addColorStop(0.86, '#efe6d5');
    sgrad.addColorStop(1.0, '#9db48b');
    sg.fillStyle = sgrad;
    sg.fillRect(0, 0, 32, 256);
    const skyTex = new T.CanvasTexture(skyCanvas);
    const skyMat = new T.MeshBasicMaterial({ map: skyTex, side: T.BackSide, fog: false, depthWrite: false });
    const skyMesh = new T.Mesh(skyGeo, skyMat);
    scene.add(skyMesh);

    // Natural outdoor lighting
    const hemi = new T.HemisphereLight('#cfe6ff', '#4b6637', 0.72);
    scene.add(hemi);

    const sun = new T.DirectionalLight('#fff5e0', 1.25);
    sun.position.set(16, 24, 14);
    if (!low) {
      sun.castShadow = true;
      sun.shadow.mapSize.set(2048, 2048);
      sun.shadow.camera.near = 4;
      sun.shadow.camera.far = 70;
      const d = Math.max(course.width, course.length) * 0.72;
      sun.shadow.camera.left = -d;
      sun.shadow.camera.right = d;
      sun.shadow.camera.top = d;
      sun.shadow.camera.bottom = -d;
      sun.shadow.bias = -0.00015;
      sun.shadow.normalBias = 0.004;
    }
    scene.add(sun);

    // Subtle cool sky rim fill from opposite side
    const fill = new T.DirectionalLight('#c8dff5', 0.28);
    fill.position.set(-14, 10, -16);
    scene.add(fill);

    // Track disposable resources
    const disposables = [skyGeo, skyMat, skyTex];
    const track = (x) => { if (x) disposables.push(x); return x; };

    // ---------- Estate Lawn & Court Surface ----------
    const W = course.width;
    const L = course.length;
    const { map: grassMap, bump: grassBump, stripeMap } = makeGrassTextures(W, L);
    track(grassMap); track(grassBump); track(stripeMap);
    const shadowTex = track(makeContactShadowTexture());
    const stakeTex = track(makeStakeTexture());

    // Extended surrounding estate meadow with subtle rolling terrain outside the flat court
    const outerGeo = track(new T.PlaneGeometry(140, 140, low ? 12 : 36, low ? 12 : 36));
    if (!low) {
      const pos = outerGeo.attributes.position;
      const flatX = W * 0.5 + 5.2;
      const flatZ = L * 0.5 + 5.4;
      for (let i = 0; i < pos.count; i++) {
        const vx = pos.getX(i);
        const vy = pos.getY(i); // maps to -z after -PI/2 X rotation
        const vz = -vy;
        const dx = Math.max(0, Math.abs(vx) - flatX);
        const dz = Math.max(0, Math.abs(vz) - flatZ);
        const dist = Math.hypot(dx, dz);
        if (dist > 0.1) {
          const blend = Math.min(1, dist / 14.0);
          const hill = (Math.sin(vx * 0.11 + 0.6) * Math.cos(vz * 0.09) * 0.55
            + Math.sin((vx + vz) * 0.06) * 0.35) * blend * blend;
          pos.setZ(i, hill);
        }
      }
      outerGeo.computeVertexNormals();
    }
    const outerMat = track(new T.MeshStandardMaterial({
      color: '#3a5d2d', roughness: 0.95, metalness: 0.0,
    }));
    const outerMesh = new T.Mesh(outerGeo, outerMat);
    outerMesh.rotation.x = -Math.PI / 2;
    outerMesh.position.y = -0.015;
    outerMesh.receiveShadow = !low;
    scene.add(outerMesh);

    // Slightly darker outer rough apron around court (textured turf)
    const apronGeo = track(new T.PlaneGeometry(W + 3.2, L + 3.2));
    const apronMat = track(new T.MeshStandardMaterial({
      map: grassMap, color: '#9ab090', roughness: 0.94, metalness: 0.0, bumpMap: grassBump, bumpScale: 0.014,
    }));
    const apronMesh = new T.Mesh(apronGeo, apronMat);
    apronMesh.rotation.x = -Math.PI / 2;
    apronMesh.position.y = -0.005;
    apronMesh.receiveShadow = !low;
    scene.add(apronMesh);

    // Finely mowed playing court (crisp tiled grass blades + layered mowing-stripe sheen)
    const courtGeo = track(new T.PlaneGeometry(W, L));
    const courtMat = track(new T.MeshStandardMaterial({
      map: grassMap, bumpMap: grassBump, bumpScale: 0.010,
      roughness: 0.86, metalness: 0.0,
    }));
    const courtMesh = new T.Mesh(courtGeo, courtMat);
    courtMesh.rotation.x = -Math.PI / 2;
    courtMesh.receiveShadow = !low;
    scene.add(courtMesh);

    // One court-wide overlay keeps the mowing pattern visible even when a
    // phone downsamples the fine grass texture to a uniform green.
    {
      const stripeGeo = track(new T.PlaneGeometry(W, L));
      const stripeMat = track(new T.MeshBasicMaterial({
        map: stripeMap, transparent: true, depthWrite: false,
      }));
      const stripeMesh = new T.Mesh(stripeGeo, stripeMat);
      stripeMesh.rotation.x = -Math.PI / 2;
      stripeMesh.position.y = 0.0015;
      scene.add(stripeMesh);
    }

    // Crisp white chalk boundary lines
    const lineMat = track(new T.MeshBasicMaterial({ color: '#eef1e6', transparent: true, opacity: 0.72 }));
    const lw = 0.032;
    const makeBorderBar = (bw, bl, bx, bz) => {
      const g = track(new T.PlaneGeometry(bw, bl));
      const m = new T.Mesh(g, lineMat);
      m.rotation.x = -Math.PI / 2;
      m.position.set(bx, 0.003, bz);
      scene.add(m);
    };
    makeBorderBar(W + lw, lw, 0, -L / 2);
    makeBorderBar(W + lw, lw, 0, L / 2);
    makeBorderBar(lw, L, -W / 2, 0);
    makeBorderBar(lw, L, W / 2, 0);

    // Subtle 4 white corner pegs with fluttering lawn pennants
    const pegGeo = track(new T.CylinderGeometry(0.011, 0.011, 0.34, 10));
    const pegMat = track(new T.MeshStandardMaterial({ color: '#f3f2ec', roughness: 0.45 }));
    const flagShape = new T.Shape();
    flagShape.moveTo(0, 0);
    flagShape.lineTo(0.14, -0.035);
    flagShape.lineTo(0, -0.075);
    flagShape.closePath();
    const flagGeo = track(new T.ShapeGeometry(flagShape));
    const flagMat = track(new T.MeshStandardMaterial({
      color: '#f7f5ee', roughness: 0.72, side: T.DoubleSide,
    }));
    const cornerFlags = [];
    for (const sx of [-1, 1]) {
      for (const sz of [-1, 1]) {
        const peg = new T.Mesh(pegGeo, pegMat);
        peg.position.set(sx * (W / 2), 0.17, sz * (L / 2));
        peg.castShadow = !low;
        scene.add(peg);
        const flag = new T.Mesh(flagGeo, flagMat);
        flag.position.set(sx * (W / 2), 0.33, sz * (L / 2));
        scene.add(flag);
        cornerFlags.push({ mesh: flag, phase: (sx + sz * 2) * 1.1 });
      }
    }

    // ---------- Authentic Slender Painted-Metal Wickets with Crown Bands & Contact Shadows ----------
    const wicketMat = track(new T.MeshStandardMaterial({
      color: '#f4f5ef', roughness: 0.27, metalness: 0.36,
    }));
    const collarMat = track(new T.MeshStandardMaterial({
      color: '#273038', roughness: 0.38, metalness: 0.65,
    }));
    const crownBlueMat = track(new T.MeshStandardMaterial({ color: '#1f539c', roughness: 0.28, metalness: 0.26 }));
    const crownRedMat = track(new T.MeshStandardMaterial({ color: '#b82c28', roughness: 0.28, metalness: 0.26 }));
    const crownSlateMat = track(new T.MeshStandardMaterial({ color: '#2f4538', roughness: 0.30, metalness: 0.28 }));
    const socketShadowMat = track(new T.MeshBasicMaterial({
      map: shadowTex, transparent: true, opacity: 0.56, depthWrite: false,
    }));
    const groundCastMat = track(new T.MeshBasicMaterial({
      color: '#0e1d0b', transparent: true, opacity: 0.25, depthWrite: false, side: T.DoubleSide,
    }));
    const socketShadowGeo = track(new T.PlaneGeometry(0.075, 0.075));
    const collarGeo = track(new T.CylinderGeometry(0.0095, 0.0115, 0.016, 12));

    // Rounded-top tubular steel arch matching authentic croquet wicket proportions (r = 0.0065m ~ POST_R = 0.006m)
    const archPts = [];
    const span = WICKET_HALF + POST_R;
    const legH = WICKET_H - span;
    archPts.push(new T.Vector3(-span, -0.015, 0));
    archPts.push(new T.Vector3(-span, legH, 0));
    for (let i = 1; i <= 16; i++) {
      const a = Math.PI - (i / 16) * Math.PI;
      archPts.push(new T.Vector3(Math.cos(a) * span, legH + Math.sin(a) * span, 0));
    }
    archPts.push(new T.Vector3(span, -0.015, 0));
    const archCurve = new T.CatmullRomCurve3(archPts);
    const wicketTubeGeo = track(new T.TubeGeometry(archCurve, low ? 18 : 36, 0.0065, low ? 8 : 12, false));
    const distantHoopGeo = track(new T.TubeGeometry(archCurve, 18, 0.019, 8, false));

    // Subtle painted crown accent sleeve along top of arch
    const crownPts = [];
    for (let i = 5; i <= 11; i++) {
      const a = Math.PI - (i / 16) * Math.PI;
      crownPts.push(new T.Vector3(Math.cos(a) * span, legH + Math.sin(a) * span, 0));
    }
    const crownCurve = new T.CatmullRomCurve3(crownPts);
    const crownGeo = track(new T.TubeGeometry(crownCurve, 14, 0.0072, 10, false));

    // Sun-aligned flat ground shadow for each hoop, only on Low graphics (real shadow maps
    // draw it otherwise). Built per wicket in its local frame so it always falls away from
    // the sun, whichever way the hoop faces.
    const sunDirX = -16 / 24, sunDirZ = -14 / 24;
    const castShadowGeoFor = (yaw) => {
      const c = Math.cos(yaw), s = Math.sin(yaw);
      // world sun offset → hoop-local (inverse of the group's Y rotation)
      const lx = c * sunDirX - s * sunDirZ, lz = s * sunDirX + c * sunDirZ;
      const pts = archPts.map((pt) => new T.Vector3(
        pt.x + Math.max(0, pt.y) * lx, 0.0035, pt.z + Math.max(0, pt.y) * lz,
      ));
      return track(new T.TubeGeometry(new T.CatmullRomCurve3(pts), 20, 0.0075, 6, false));
    };
    const castShadowGeos = new Map();

    // Crown colours: blue on the first hoop, red on the hoop at the far turn (the last before
    // the turning stake, or the final hoop on a course without one), slate elsewhere.
    const seqW = (course.sequence || []).filter((st) => st.kind === 'wicket');
    const firstHoop = seqW[0]?.id;
    const turnIdx = (course.sequence || []).findIndex((st) => st.kind === 'stake');
    const turnHoop = turnIdx > 0 ? course.sequence[turnIdx - 1]?.id : seqW[seqW.length - 1]?.id;

    const wicketMeshes = new Map();
    const wicketPostsWorld = []; // exact post colliders for accurate trajectory preview raycasting
    course.wickets.forEach((w) => {
      const grp = new T.Group();
      grp.position.set(w.x, 0, w.z);
      const yaw = Math.atan2(w.nx, w.nz);
      grp.rotation.y = yaw;

      const tx = -w.nz, tz = w.nx;
      wicketPostsWorld.push({ x: w.x - tx * span, z: w.z - tz * span, id: w.id });
      wicketPostsWorld.push({ x: w.x + tx * span, z: w.z + tz * span, id: w.id });

      const arch = new T.Mesh(wicketTubeGeo, wicketMat);
      arch.castShadow = !low;
      arch.receiveShadow = !low;
      grp.add(arch);

      const cMat = w.id === firstHoop ? crownBlueMat : w.id === turnHoop ? crownRedMat : crownSlateMat;
      const crown = new T.Mesh(crownGeo, cMat);
      grp.add(crown);

      if (low) {
        const key = yaw.toFixed(3);
        if (!castShadowGeos.has(key)) castShadowGeos.set(key, castShadowGeoFor(yaw));
        const castSh = new T.Mesh(castShadowGeos.get(key), groundCastMat);
        castSh.scale.set(1, 0.05, 1);
        castSh.position.y = 0.003;
        grp.add(castSh);
      }

      for (const s of [-1, 1]) {
        const col = new T.Mesh(collarGeo, collarMat);
        col.position.set(s * span, 0.008, 0);
        grp.add(col);
        const sh = new T.Mesh(socketShadowGeo, socketShadowMat);
        sh.rotation.x = -Math.PI / 2;
        sh.position.set(s * span, 0.004, 0);
        grp.add(sh);
      }
      scene.add(grp);
      wicketMeshes.set(w.id, { grp, arch });
    });

    // ---------- Refined Painted Wooden Stakes (Distinct Home vs Turning Stake) ----------
    const stakeGeo = track(new T.CylinderGeometry(STAKE_R * 0.88, STAKE_R, STAKE_H, 18));
    const stakeMat = track(new T.MeshStandardMaterial({
      map: stakeTex, roughness: 0.44, metalness: 0.05,
    }));
    const stakeBaseGeo = track(new T.CylinderGeometry(STAKE_R * 1.15, STAKE_R * 1.28, 0.028, 16));
    const stakeNeckGeo = track(new T.CylinderGeometry(STAKE_R * 0.96, STAKE_R * 0.92, 0.022, 16));
    const capGeo = track(new T.SphereGeometry(STAKE_R * 1.12, 16, 12));
    const homeCapMat = track(new T.MeshStandardMaterial({ color: '#d4af58', roughness: 0.24, metalness: 0.78 }));
    const turnCapMat = track(new T.MeshStandardMaterial({ color: '#cfd6dc', roughness: 0.28, metalness: 0.72 }));
    const stakeShadowGeo = track(new T.PlaneGeometry(0.18, 0.18));

    for (const st of course.stakes) {
      const isHome = st.id === 'stake_s' || st.id === 'stake_c';
      const grp = new T.Group();
      grp.position.set(st.x, 0, st.z);
      const post = new T.Mesh(stakeGeo, stakeMat);
      post.position.y = STAKE_H * 0.5;
      post.castShadow = !low;
      post.receiveShadow = !low;
      grp.add(post);
      const baseCol = new T.Mesh(stakeBaseGeo, collarMat);
      baseCol.position.y = 0.014;
      grp.add(baseCol);
      const neck = new T.Mesh(stakeNeckGeo, isHome ? homeCapMat : turnCapMat);
      neck.position.y = STAKE_H - 0.004;
      grp.add(neck);
      const cap = new T.Mesh(capGeo, isHome ? homeCapMat : turnCapMat);
      cap.position.y = STAKE_H + STAKE_R * 0.45;
      cap.castShadow = !low;
      grp.add(cap);
      const sh = new T.Mesh(stakeShadowGeo, socketShadowMat);
      sh.rotation.x = -Math.PI / 2;
      sh.position.y = 0.004;
      grp.add(sh);
      scene.add(grp);
    }

    // ---------- Landscaped Surroundings (Hedges, Instanced Trees & Flower Beds) ----------
    const windNodes = [];
    const buildLandscape = () => {
      // Manicured boxwood hedges outside apron (never blocking court views)
      const hedgeMat = track(new T.MeshStandardMaterial({
        color: '#2e5226', roughness: 0.92, metalness: 0.0, bumpMap: grassBump, bumpScale: 0.03,
      }));
      const hx = W * 0.5 + 3.6;
      const hz = L * 0.5 + 3.8;
      const hedgeH = 1.05, hedgeT = 0.9;
      const addHedge = (bw, bl, x, z) => {
        const g = track(new T.BoxGeometry(bw, hedgeH, bl));
        const m = new T.Mesh(g, hedgeMat);
        m.position.set(x, hedgeH * 0.5, z);
        m.castShadow = !low;
        m.receiveShadow = !low;
        scene.add(m);
      };
      addHedge(hx * 2 + hedgeT, hedgeT, 0, -hz);
      addHedge(hx * 2 + hedgeT, hedgeT, 0, hz);
      addHedge(hedgeT, hz * 2 - hedgeT, -hx, 0);
      addHedge(hedgeT, hz * 2 - hedgeT, hx, 0);

      // Low stone garden curbing inside hedges
      const curbMat = track(new T.MeshStandardMaterial({ color: '#b7b3a6', roughness: 0.85 }));
      const addCurb = (bw, bl, x, z) => {
        const g = track(new T.BoxGeometry(bw, 0.14, bl));
        const m = new T.Mesh(g, curbMat);
        m.position.set(x, 0.07, z);
        m.receiveShadow = !low;
        scene.add(m);
      };
      addCurb(hx * 2 - 0.8, 0.22, 0, -(hz - 0.55));
      addCurb(hx * 2 - 0.8, 0.22, 0, (hz - 0.55));
      addCurb(0.22, hz * 2 - 1.2, -(hx - 0.55), 0);
      addCurb(0.22, hz * 2 - 1.2, (hx - 0.55), 0);

      // Instanced ornamental flower clusters along the stone border
      const flowerCount = low ? 48 : 110;
      const flowerGeo = track(new T.DodecahedronGeometry(0.14, 0));
      const flowerMat = track(new T.MeshStandardMaterial({ roughness: 0.82 }));
      const flowers = new T.InstancedMesh(flowerGeo, flowerMat, flowerCount);
      const dummy = new T.Object3D();
      const fColors = [new T.Color('#d8d4e8'), new T.Color('#c9b3d6'), new T.Color('#e8d5d0'), new T.Color('#f0ece1')];
      let seed = 4201;
      const rnd = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
      for (let i = 0; i < flowerCount; i++) {
        const side = i % 4;
        let fx, fz;
        if (side === 0) { fx = (rnd() * 2 - 1) * (hx - 1.2); fz = -(hz - 0.95); }
        else if (side === 1) { fx = (rnd() * 2 - 1) * (hx - 1.2); fz = (hz - 0.95); }
        else if (side === 2) { fx = -(hx - 0.95); fz = (rnd() * 2 - 1) * (hz - 1.2); }
        else { fx = (hx - 0.95); fz = (rnd() * 2 - 1) * (hz - 1.2); }
        dummy.position.set(fx, 0.14 + rnd() * 0.12, fz);
        const s = 0.75 + rnd() * 0.85;
        dummy.scale.set(s * 1.2, s * 0.8, s * 1.2);
        dummy.rotation.y = rnd() * Math.PI * 2;
        dummy.updateMatrix();
        flowers.setMatrixAt(i, dummy.matrix);
        flowers.setColorAt(i, fColors[i % fColors.length]);
      }
      flowers.instanceMatrix.needsUpdate = true;
      if (flowers.instanceColor) flowers.instanceColor.needsUpdate = true;
      scene.add(flowers);

      // Instanced Estate Trees well outside the hedges (ring around property)
      const treePositions = [];
      const nTrees = low ? 18 : 34;
      for (let i = 0; i < nTrees; i++) {
        const ang = (i / nTrees) * Math.PI * 2 + (rnd() - 0.5) * 0.14;
        const radX = hx + 5.5 + rnd() * 14.0;
        const radZ = hz + 5.5 + rnd() * 14.0;
        const tx = Math.cos(ang) * radX;
        const tz = Math.sin(ang) * radZ;
        const sc = 0.85 + rnd() * 0.75;
        treePositions.push({ x: tx, z: tz, sc, phase: rnd() * Math.PI * 2 });
      }

      const trunkGeo = track(new T.CylinderGeometry(0.18, 0.30, 3.2, 8));
      const trunkMat = track(new T.MeshStandardMaterial({ color: '#5c4632', roughness: 0.95 }));
      const trunks = new T.InstancedMesh(trunkGeo, trunkMat, treePositions.length);
      trunks.castShadow = !low;

      const crownGeo = track(new T.IcosahedronGeometry(1.9, 1));
      const crownMat = track(new T.MeshStandardMaterial({ roughness: 0.88 }));
      const crowns = new T.InstancedMesh(crownGeo, crownMat, treePositions.length * 2);
      crowns.castShadow = !low;

      const leafPalette = [new T.Color('#355e2d'), new T.Color('#426e35'), new T.Color('#2d5227'), new T.Color('#4f783b')];

      treePositions.forEach((tp, idx) => {
        dummy.position.set(tp.x, 1.5 * tp.sc, tp.z);
        dummy.scale.set(tp.sc, tp.sc, tp.sc);
        dummy.rotation.set(0, tp.phase, 0);
        dummy.updateMatrix();
        trunks.setMatrixAt(idx, dummy.matrix);

        // Lower fuller canopy
        dummy.position.set(tp.x, 3.5 * tp.sc, tp.z);
        dummy.scale.set(tp.sc * 1.15, tp.sc * 0.92, tp.sc * 1.15);
        dummy.updateMatrix();
        crowns.setMatrixAt(idx * 2, dummy.matrix);
        crowns.setColorAt(idx * 2, leafPalette[idx % leafPalette.length]);

        // Upper offset canopy
        dummy.position.set(tp.x + 0.45 * tp.sc, 4.6 * tp.sc, tp.z - 0.35 * tp.sc);
        dummy.scale.set(tp.sc * 0.82, tp.sc * 0.78, tp.sc * 0.82);
        dummy.updateMatrix();
        crowns.setMatrixAt(idx * 2 + 1, dummy.matrix);
        crowns.setColorAt(idx * 2 + 1, leafPalette[(idx + 1) % leafPalette.length]);
      });
      trunks.instanceMatrix.needsUpdate = true;
      crowns.instanceMatrix.needsUpdate = true;
      if (crowns.instanceColor) crowns.instanceColor.needsUpdate = true;
      scene.add(trunks);
      scene.add(crowns);
      windNodes.push({ crowns, treePositions });
    };
    buildLandscape();

    // ---------- Detailed Wooden Mallet (Walnut Head, Brass Ferrules, Sight Line, Leather Grip) (#2542) ----------
    const malletRoot = new T.Group();
    const malletPivot = new T.Group();
    const SHAFT_LEN = 0.84;
    malletPivot.position.set(0, SHAFT_LEN, 0);
    malletRoot.add(malletPivot);

    const headTex = track(makeWoodTexture('#6b3c20', '#381a0a'));
    const shaftTex = track(makeWoodTexture('#d2b07d', '#9e7a48'));
    const gripTex = track(makeGripTexture());
    const headMat = track(new T.MeshStandardMaterial({
      map: headTex, bumpMap: headTex, bumpScale: 0.003, roughness: 0.36, metalness: 0.06,
    }));
    const brassMat = track(new T.MeshStandardMaterial({ color: '#d8b45c', roughness: 0.22, metalness: 0.86 }));
    const ebonyMat = track(new T.MeshStandardMaterial({ color: '#1f1b18', roughness: 0.38, metalness: 0.12 }));
    const sightMat = track(new T.MeshBasicMaterial({ color: '#f6f4ec' }));
    const shaftMat = track(new T.MeshStandardMaterial({
      map: shaftTex, bumpMap: shaftTex, bumpScale: 0.002, roughness: 0.48, metalness: 0.03,
    }));
    const gripMat = track(new T.MeshStandardMaterial({
      map: gripTex, bumpMap: gripTex, bumpScale: 0.004, roughness: 0.78, metalness: 0.04,
    }));

    const headY = -SHAFT_LEN + BALL_R;
    // Turned hardwood head oriented along local +X (swing direction)
    const headGeo = track(new T.CylinderGeometry(0.0285, 0.0285, 0.215, 24));
    const headMesh = new T.Mesh(headGeo, headMat);
    headMesh.rotation.z = Math.PI / 2;
    headMesh.position.set(0, headY, 0);
    headMesh.castShadow = !low;
    malletPivot.add(headMesh);

    // Polished brass end-ferrules + recessed ebony strike-face inlays
    const capRingGeo = track(new T.CylinderGeometry(0.0298, 0.0298, 0.018, 24));
    const faceInlayGeo = track(new T.CylinderGeometry(0.0265, 0.0265, 0.005, 24));
    for (const side of [-1, 1]) {
      const cr = new T.Mesh(capRingGeo, brassMat);
      cr.rotation.z = Math.PI / 2;
      cr.position.set(side * 0.098, headY, 0);
      malletPivot.add(cr);
      const face = new T.Mesh(faceInlayGeo, ebonyMat);
      face.rotation.z = Math.PI / 2;
      face.position.set(side * 0.108, headY, 0);
      malletPivot.add(face);
    }

    // Ivory keyline keeps each player's stripe legible against the dark wood.
    const sightGeo = track(new T.BoxGeometry(0.17, 0.0025, 0.013));
    const sightMesh = new T.Mesh(sightGeo, sightMat);
    sightMesh.position.set(0, headY + 0.029, 0);
    malletPivot.add(sightMesh);
    const stripeMat = track(new T.MeshBasicMaterial());
    const stripe = new T.Mesh(track(new T.BoxGeometry(0.17, 0.003, 0.008)), stripeMat);
    stripe.position.set(0, headY + 0.030, 0);
    malletPivot.add(stripe);
    // Matching band on the shaft remains visible from directly behind the ball.
    const band = new T.Mesh(track(new T.CylinderGeometry(0.015, 0.015, 0.042, 16)), stripeMat);
    band.position.set(0, headY + 0.105, 0);
    malletPivot.add(band);

    // Brass hosel / neck collar joining shaft to head
    const hoselGeo = track(new T.CylinderGeometry(0.016, 0.021, 0.036, 16));
    const hoselMesh = new T.Mesh(hoselGeo, brassMat);
    hoselMesh.position.set(0, headY + 0.034, 0);
    malletPivot.add(hoselMesh);

    // Tapered ash shaft
    const shaftGeo = track(new T.CylinderGeometry(0.0125, 0.0145, SHAFT_LEN - 0.04, 16));
    const shaftMesh = new T.Mesh(shaftGeo, shaftMat);
    shaftMesh.position.set(0, -(SHAFT_LEN - 0.04) * 0.5, 0);
    shaftMesh.castShadow = !low;
    malletPivot.add(shaftMesh);

    // Spiral-stitched leather grip + brass pommel cap at top
    const gripGeo = track(new T.CylinderGeometry(0.0155, 0.0145, 0.24, 16));
    const gripMesh = new T.Mesh(gripGeo, gripMat);
    gripMesh.position.set(0, -0.11, 0);
    malletPivot.add(gripMesh);

    const pommelGeo = track(new T.SphereGeometry(0.016, 14, 10));
    const pommelMesh = new T.Mesh(pommelGeo, brassMat);
    pommelMesh.position.set(0, 0.01, 0);
    malletPivot.add(pommelMesh);

    // Subtle ground contact shadow beneath mallet head
    const malletShadowGeo = track(new T.PlaneGeometry(0.26, 0.10));
    const malletShadow = new T.Mesh(malletShadowGeo, socketShadowMat);
    malletShadow.rotation.x = -Math.PI / 2;
    malletShadow.position.set(0, 0.004, 0);
    malletRoot.add(malletShadow);

    malletRoot.visible = false;
    scene.add(malletRoot);

    // ---------- World-Space Indicators ----------
    // 1. Active ball ground ring
    const ringGeo = track(new T.RingGeometry(BALL_R * 1.45, BALL_R * 1.95, 32));
    const ringMat = track(new T.MeshBasicMaterial({
      color: '#f5e19a', transparent: true, opacity: 0.78, side: T.DoubleSide, depthWrite: false,
    }));
    const activeRing = new T.Mesh(ringGeo, ringMat);
    activeRing.rotation.x = -Math.PI / 2;
    activeRing.position.y = 0.006;
    activeRing.visible = false;
    scene.add(activeRing);

    // 2. Next required wicket indicator (subtle golden directional chevron floating above opening)
    const targetGroup = new T.Group();
    const chevShape = new T.Shape();
    chevShape.moveTo(0, 0.12);
    chevShape.lineTo(0.085, -0.05);
    chevShape.lineTo(0.035, -0.05);
    chevShape.lineTo(0.035, -0.13);
    chevShape.lineTo(-0.035, -0.13);
    chevShape.lineTo(-0.035, -0.05);
    chevShape.lineTo(-0.085, -0.05);
    chevShape.closePath();
    const chevGeo = track(new T.ShapeGeometry(chevShape));
    const chevMat = track(new T.MeshBasicMaterial({
      color: '#f7d56b', transparent: true, opacity: 0.88, side: T.DoubleSide, depthWrite: false,
    }));
    const chevMesh = new T.Mesh(chevGeo, chevMat);
    chevMesh.rotation.x = -Math.PI / 2;
    chevMesh.position.y = WICKET_H + 0.14;
    targetGroup.add(chevMesh);

    // Subtle ground highlight + directional entry-to-exit arrow beneath next wicket
    const wicketGlowGeo = track(new T.RingGeometry(0.10, 0.145, 28));
    const wicketGlowMat = track(new T.MeshBasicMaterial({
      color: '#f7d56b', transparent: true, opacity: 0.42, side: T.DoubleSide, depthWrite: false,
    }));
    const wicketGlow = new T.Mesh(wicketGlowGeo, wicketGlowMat);
    wicketGlow.rotation.x = -Math.PI / 2;
    wicketGlow.position.y = 0.006;
    targetGroup.add(wicketGlow);

    const groundChevMat = track(new T.MeshBasicMaterial({
      color: '#f7d56b', transparent: true, opacity: 0.55, side: T.DoubleSide, depthWrite: false,
    }));
    const groundChev = new T.Mesh(chevGeo, groundChevMat);
    groundChev.rotation.x = -Math.PI / 2;
    groundChev.scale.set(0.85, 0.85, 1);
    groundChev.position.y = 0.007;
    targetGroup.add(groundChev);

    targetGroup.visible = false;
    scene.add(targetGroup);

    // 3. Projected Aiming Line + Collision Ghost Ball
    const aimPts = new Float32Array(2 * 3);
    const aimGeo = track(new T.BufferGeometry());
    aimGeo.setAttribute('position', new T.BufferAttribute(aimPts, 3));
    const aimMat = track(new T.LineBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.65 }));
    const aimLine = new T.Line(aimGeo, aimMat);
    aimLine.visible = false;
    scene.add(aimLine);

    // Deflection hint line when aiming at another ball
    const deflPts = new Float32Array(2 * 3);
    const deflGeo = track(new T.BufferGeometry());
    deflGeo.setAttribute('position', new T.BufferAttribute(deflPts, 3));
    const deflMat = track(new T.LineBasicMaterial({ color: '#f7d56b', transparent: true, opacity: 0.65 }));
    const deflLine = new T.Line(deflGeo, deflMat);
    deflLine.visible = false;
    scene.add(deflLine);

    const ghostGeo = track(new T.SphereGeometry(BALL_R, 18, 14));
    const ghostMat = track(new T.MeshBasicMaterial({
      color: '#ffffff', transparent: true, opacity: 0.28, wireframe: false, depthWrite: false,
    }));
    const ghostBall = new T.Mesh(ghostGeo, ghostMat);
    ghostBall.visible = false;
    scene.add(ghostBall);

    // Subtle ground power reticle at end of projected aim ray
    const retGeo = track(new T.RingGeometry(0.06, 0.095, 24));
    const retMat = track(new T.MeshBasicMaterial({
      color: '#ffffff', transparent: true, opacity: 0.45, side: T.DoubleSide, depthWrite: false,
    }));
    const aimReticle = new T.Mesh(retGeo, retMat);
    aimReticle.rotation.x = -Math.PI / 2;
    aimReticle.position.y = 0.008;
    aimReticle.visible = false;
    scene.add(aimReticle);

    // Restrained golden expanding halo for wicket/stake score feedback
    const pulseGeo = track(new T.RingGeometry(0.14, 0.21, 32));
    const pulseMat = track(new T.MeshBasicMaterial({
      color: '#f7d56b', transparent: true, opacity: 0.0, side: T.DoubleSide, depthWrite: false,
    }));
    const scorePulse = new T.Mesh(pulseGeo, pulseMat);
    scorePulse.rotation.x = -Math.PI / 2;
    scorePulse.position.y = 0.01;
    scorePulse.visible = false;
    scene.add(scorePulse);
    let scorePulseT = 0;

    function triggerWicketPulse(x, z) {
      scorePulse.position.set(x, 0.01, z);
      scorePulse.visible = true;
      scorePulseT = 0.001;
    }

    // Poison activation emerald pulse & rising motes + restrained elimination ring
    const poisonWaveGeo = track(new T.RingGeometry(0.08, 0.15, 36));
    const poisonWaveMat = track(new T.MeshBasicMaterial({
      color: '#39e86c', transparent: true, opacity: 0.0, side: T.DoubleSide, depthWrite: false,
    }));
    const poisonWave = new T.Mesh(poisonWaveGeo, poisonWaveMat);
    poisonWave.rotation.x = -Math.PI / 2;
    poisonWave.position.y = 0.012;
    poisonWave.visible = false;
    scene.add(poisonWave);
    let poisonWaveT = 0;

    const elimWaveGeo = track(new T.RingGeometry(0.06, 0.12, 32));
    const elimWaveMat = track(new T.MeshBasicMaterial({
      color: '#e65548', transparent: true, opacity: 0.0, side: T.DoubleSide, depthWrite: false,
    }));
    const elimWave = new T.Mesh(elimWaveGeo, elimWaveMat);
    elimWave.rotation.x = -Math.PI / 2;
    elimWave.position.y = 0.013;
    elimWave.visible = false;
    scene.add(elimWave);
    let elimWaveT = 0;

    const activeElimAnims = new Map(); // ballId -> { t: 0..1, x, z }

    function triggerPoisonActivate(x, z) {
      poisonWave.position.set(x, 0.012, z);
      poisonWave.visible = true;
      poisonWaveT = 0.001;
    }

    function triggerElimination(ballId, x, z) {
      elimWave.position.set(x, 0.013, z);
      elimWave.visible = true;
      elimWaveT = 0.001;
      const entry = ballMap.get(ballId);
      if (entry) {
        activeElimAnims.set(ballId, { t: 0.001, x, z });
      }
    }

    // 4. Croquet placement ring (shown around roqueted ball)
    const croquetRingGeo = track(new T.RingGeometry(BALL_R * 2.0, BALL_R * 2.35, 36));
    const croquetRingMat = track(new T.MeshBasicMaterial({
      color: '#6ce8b2', transparent: true, opacity: 0.72, side: T.DoubleSide, depthWrite: false,
    }));
    const croquetRing = new T.Mesh(croquetRingGeo, croquetRingMat);
    croquetRing.rotation.x = -Math.PI / 2;
    croquetRing.position.y = 0.007;
    croquetRing.visible = false;
    scene.add(croquetRing);

    // 5. Croquet placement preview: ghost of the striker where it will be set + drive line
    const cqGhostMat = track(new T.MeshBasicMaterial({
      color: '#bff5dc', transparent: true, opacity: 0.45, depthWrite: false,
    }));
    const cqGhost = new T.Mesh(track(new T.SphereGeometry(BALL_R, 18, 14)), cqGhostMat);
    cqGhost.visible = false;
    scene.add(cqGhost);
    const cqLinePts = new Float32Array(2 * 3);
    const cqLineGeo = track(new T.BufferGeometry());
    cqLineGeo.setAttribute('position', new T.BufferAttribute(cqLinePts, 3));
    const cqLineMat = track(new T.LineBasicMaterial({ color: '#6ce8b2', transparent: true, opacity: 0.8 }));
    const cqLine = new T.Line(cqLineGeo, cqLineMat);
    cqLine.visible = false;
    scene.add(cqLine);

    // ---------- Detailed Tournament Croquet Balls + Poison Ground Aura ----------
    const ballGeo = track(new T.SphereGeometry(BALL_R, low ? 20 : 36, low ? 14 : 26));
    const ballShadowGeo = track(new T.PlaneGeometry(BALL_R * 2.8, BALL_R * 2.8));
    const poisonAuraTex = track(makePoisonAuraTexture());
    const poisonAuraGeo = track(new T.PlaneGeometry(BALL_R * 5.2, BALL_R * 5.2));
    const poisonOuterRingGeo = track(new T.RingGeometry(BALL_R * 1.55, BALL_R * 1.92, 32));
    const ballMap = new Map();

    function ensureBalls(ballsData) {
      for (const b of ballsData) {
        if (!ballMap.has(b.id)) {
          const { map: bMap, bump: bBump } = makeBallTextures(b.hex);
          track(bMap); track(bBump);
          const mat = track(new T.MeshStandardMaterial({
            map: bMap,
            bumpMap: bBump,
            bumpScale: 0.0036,
            roughness: 0.22,
            metalness: 0.08,
            transparent: true,
            opacity: 1.0,
          }));
          const mesh = new T.Mesh(ballGeo, mat);
          mesh.castShadow = !low;
          mesh.receiveShadow = !low;
          scene.add(mesh);

          const sh = new T.Mesh(ballShadowGeo, socketShadowMat);
          sh.rotation.x = -Math.PI / 2;
          sh.position.y = 0.005;
          scene.add(sh);

          // Subtle pulsing toxic-emerald ground aura for Poison balls (original ball color is preserved!)
          const pGrp = new T.Group();
          const pGlowMat = track(new T.MeshBasicMaterial({
            map: poisonAuraTex, transparent: true, opacity: 0.72, depthWrite: false,
          }));
          const pGlow = new T.Mesh(poisonAuraGeo, pGlowMat);
          pGlow.rotation.x = -Math.PI / 2;
          pGlow.position.y = 0.0065;
          pGrp.add(pGlow);
          const pRingMat = track(new T.MeshBasicMaterial({
            color: '#39e86c', transparent: true, opacity: 0.76, side: T.DoubleSide, depthWrite: false,
          }));
          const pRing = new T.Mesh(poisonOuterRingGeo, pRingMat);
          pRing.rotation.x = -Math.PI / 2;
          pRing.position.y = 0.0075;
          pGrp.add(pRing);
          pGrp.visible = false;
          scene.add(pGrp);

          ballMap.set(b.id, {
            mesh, mat, shadow: sh, poisonGrp: pGrp, pGlowMat, pRingMat,
            x: b.x, z: b.z, visible: true, poison: !!b.poison,
          });
        }
        const entry = ballMap.get(b.id);
        entry.poison = !!b.poison;
        const animatingElim = activeElimAnims.has(b.id);
        const vis = b.visible;
        if (!animatingElim) {
          entry.mesh.visible = vis;
          entry.shadow.visible = vis;
          entry.mesh.scale.set(1, 1, 1);
          entry.mat.opacity = 1.0;
        }
        entry.poisonGrp.visible = vis && !!b.poison;
        entry.visible = vis;
      }
    }

    const _rollAxis = new T.Vector3();
    const _rollQuat = new T.Quaternion();

    function setBallPos(id, x, z, vx = 0, vz = 0, dt = 0) {
      const entry = ballMap.get(id);
      if (!entry) return;
      const dx = x - entry.x;
      const dz = z - entry.z;
      entry.x = x;
      entry.z = z;
      if (!activeElimAnims.has(id)) {
        entry.mesh.position.set(x, BALL_R, z);
      }
      entry.shadow.position.set(x, 0.005, z);
      entry.poisonGrp.position.set(x, 0, z);
      const dist = Math.hypot(dx, dz);
      // Only roll the ball's texture during playback; placements and syncs teleport it
      if (dt > 0 && dist > 1e-5 && dist < 0.6) {
        // Pure rolling quaternion around axis perpendicular to travel
        _rollAxis.set(dz / dist, 0, -dx / dist);
        _rollQuat.setFromAxisAngle(_rollAxis, dist / BALL_R);
        entry.mesh.quaternion.premultiply(_rollQuat);
      }
    }

    // ---------- Multi-Mode Camera Controller (Orientation & Aspect Adaptive) ----------
    let camMode = 'shot'; // 'shot' | 'overview' | 'tactical' | 'follow' | 'free'
    let viewAspect = 1.6;
    const camPos = new T.Vector3(0, 4.5, L * 0.55);
    const camLook = new T.Vector3(0, 0, 0);
    const wantPos = new T.Vector3();
    const wantLook = new T.Vector3();
    let camInit = false;

    // Free camera spherical coordinates
    const freeState = { yaw: 0.45, pitch: 0.58, dist: Math.max(W, L) * 0.72, tx: 0, tz: 0 };

    function setCameraMode(mode) {
      camMode = mode;
    }

    function orbitFree(dyaw, dpitch) {
      freeState.yaw += dyaw;
      freeState.pitch = Math.max(0.14, Math.min(1.48, freeState.pitch + dpitch));
    }

    function zoomFree(delta) {
      freeState.dist = Math.max(2.2, Math.min(38, freeState.dist * (1 + delta)));
    }

    function panFree(dx, dz) {
      const cy = Math.cos(freeState.yaw), sy = Math.sin(freeState.yaw);
      freeState.tx = Math.max(-W * 0.65, Math.min(W * 0.65, freeState.tx + (dx * cy - dz * sy)));
      freeState.tz = Math.max(-L * 0.65, Math.min(L * 0.65, freeState.tz + (dx * sy + dz * cy)));
    }

    function updateCamera(dt, state) {
      const { activeBall, aimAngle, followBall, followVel } = state;
      const bx = activeBall ? activeBall.x : 0;
      const bz = activeBall ? activeBall.z : 0;
      const portrait = viewAspect < 0.92;
      const tanHalfV = Math.tan((camera.fov * Math.PI) / 360);
      const tanHalfH = tanHalfV * Math.max(0.45, viewAspect);

      if (camMode === 'shot') {
        const ux = Math.cos(aimAngle), uz = Math.sin(aimAngle);
        const back = portrait ? 2.85 : 2.35;
        const height = portrait ? 1.05 : 0.88;
        wantPos.set(bx - ux * back, height, bz - uz * back);
        wantLook.set(bx + ux * 2.8, portrait ? 0.04 : 0.14, bz + uz * 2.8);
      } else if (camMode === 'overview') {
        // Fit full court width and length cleanly in both portrait & landscape
        const needH = Math.max((L * 0.54) / tanHalfV, (W * 0.64) / tanHalfH);
        const yH = Math.max(8.5, Math.min(28, needH * 0.72));
        const zOff = L * (portrait ? 0.66 : 0.72);
        wantPos.set(0, yH, zOff);
        wantLook.set(0, 0, portrait ? -0.4 : 0.4);
      } else if (camMode === 'tactical') {
        // Top-down view: compute exact altitude so entire court fits with margin
        const padW = W * 1.16;
        const padL = L * 1.14;
        const alt = Math.max((padL * 0.5) / tanHalfV, (padW * 0.5) / tanHalfH);
        wantPos.set(0, Math.max(12, Math.min(48, alt)), 0.01);
        wantLook.set(0, 0, 0);
      } else if (camMode === 'follow' && followBall) {
        const fx = followBall.x, fz = followBall.z;
        const vx = followVel ? followVel.x : Math.cos(aimAngle);
        const vz = followVel ? followVel.z : Math.sin(aimAngle);
        const spd = Math.hypot(vx, vz);
        const dirX = spd > 0.25 ? vx / spd : Math.cos(aimAngle);
        const dirZ = spd > 0.25 ? vz / spd : Math.sin(aimAngle);
        const dist = portrait ? 3.6 : 3.1;
        wantPos.set(fx - dirX * dist, portrait ? 1.75 : 1.55, fz - dirZ * dist);
        wantLook.set(fx + dirX * 1.5, 0.08, fz + dirZ * 1.5);
      } else {
        // Free orbit camera
        const cp = Math.cos(freeState.pitch), sp = Math.sin(freeState.pitch);
        wantPos.set(
          freeState.tx + Math.sin(freeState.yaw) * cp * freeState.dist,
          Math.max(0.45, sp * freeState.dist),
          freeState.tz + Math.cos(freeState.yaw) * cp * freeState.dist,
        );
        wantLook.set(freeState.tx, 0.08, freeState.tz);
      }

      // Prevent camera from clipping through ground, hoops, stakes, or outer perimeter
      wantPos.y = Math.max(0.30, wantPos.y);
      wantPos.x = Math.max(-(W * 0.5 + 16), Math.min(W * 0.5 + 16, wantPos.x));
      wantPos.z = Math.max(-(L * 0.5 + 16), Math.min(L * 0.5 + 16, wantPos.z));
      for (const w of course.wickets) {
        const dW = Math.hypot(wantPos.x - w.x, wantPos.z - w.z);
        if (dW < 0.42 && wantPos.y < WICKET_H + 0.24) {
          wantPos.y = WICKET_H + 0.24;
        }
      }
      for (const st of course.stakes) {
        const dS = Math.hypot(wantPos.x - st.x, wantPos.z - st.z);
        if (dS < 0.38 && wantPos.y < STAKE_H + 0.24) {
          wantPos.y = STAKE_H + 0.24;
        }
      }

      if (!camInit) {
        camPos.copy(wantPos);
        camLook.copy(wantLook);
        camInit = true;
      } else {
        const k = 1 - Math.exp(-7.5 * Math.min(dt, 0.05));
        camPos.lerp(wantPos, k);
        camLook.lerp(wantLook, k);
      }
      // Also guard interpolated position against ground/equipment clipping during transitions
      camPos.y = Math.max(0.28, camPos.y);
      camera.position.copy(camPos);
      camera.lookAt(camLook);
    }

    // ---------- Mallet & Aiming Visuals ----------
    function updateAimAndMallet(state, timeSec) {
      const {
        showAim, activeBall, aimAngle, power, swingPhase, swingT,
        ballsList, nextTarget, croquetTarget,
      } = state;

      // Widen distant, subpixel hoops in overview without changing their
      // centres or collision preview. Keep the true profile for close shots.
      for (const { grp, arch } of wicketMeshes.values()) {
        arch.geometry = camera.position.distanceToSquared(grp.position) > 100 ? distantHoopGeo : wicketTubeGeo;
      }

      // Active ball ring (rides the rolling striker during playback)
      const ringBall = state.ringBall || activeBall;
      if (ringBall && ringBall.visible !== false) {
        activeRing.visible = true;
        activeRing.position.set(ringBall.x, 0.006, ringBall.z);
        const pulse = 1.0 + 0.08 * Math.sin(timeSec * 3.5);
        activeRing.scale.set(pulse, pulse, 1);
      } else {
        activeRing.visible = false;
      }

      // Next required wicket / stake indicator
      if (nextTarget) {
        let tx = 0, tz = 0, isStake = nextTarget.kind === 'stake';
        if (!isStake) {
          const w = course.wickets.find((wk) => wk.id === nextTarget.id);
          if (w) { tx = w.x; tz = w.z; }
        } else {
          const st = course.stakes.find((s) => s.id === nextTarget.id);
          if (st) { tx = st.x; tz = st.z; }
        }
        targetGroup.visible = true;
        targetGroup.position.set(tx, 0, tz);
        const dir = nextTarget.dir || [0, -1];
        // Rotate chevron so its tip (+y in shape -> -z after -pi/2 X rot) points along (dir[0], dir[1])
        // Shape +y maps to world (-sin θz, -cos θz) after the -π/2 X tilt; solve for dir
        const yaw = Math.atan2(-dir[0], -dir[1]);
        chevMesh.rotation.z = yaw;
        chevMesh.position.y = (isStake ? STAKE_H + 0.16 : WICKET_H + 0.14) + Math.sin(timeSec * 3.2) * 0.025;
        groundChev.visible = !isStake;
        groundChev.rotation.z = yaw;
        groundChevMat.opacity = 0.42 + 0.22 * Math.sin(timeSec * 3.4);
      } else {
        targetGroup.visible = false;
      }

      // Croquet placement ring + preview of where the striker will be set
      if (croquetTarget) {
        croquetRing.visible = true;
        croquetRing.position.set(croquetTarget.x, 0.007, croquetTarget.z);
      } else {
        croquetRing.visible = false;
      }
      const cqp = state.croquetPreview;
      if (croquetTarget && cqp) {
        cqGhost.visible = true;
        cqGhost.position.set(cqp.x, BALL_R, cqp.z);
        cqGhostMat.opacity = 0.38 + 0.12 * Math.sin(timeSec * 4.0);
        const dx = croquetTarget.x - cqp.x, dz = croquetTarget.z - cqp.z;
        const dn = Math.hypot(dx, dz) || 1;
        const a = cqLineGeo.attributes.position;
        a.setXYZ(0, croquetTarget.x, 0.02, croquetTarget.z);
        a.setXYZ(1, croquetTarget.x + (dx / dn) * 2.5, 0.02, croquetTarget.z + (dz / dn) * 2.5);
        a.needsUpdate = true;
        cqLine.visible = true;
      } else {
        cqGhost.visible = false;
        cqLine.visible = false;
      }

      // Mallet positioning & swing animation
      if (activeBall && (showAim || swingPhase !== 'idle')) {
        stripeMat.color.set(activeBall.hex);
        malletRoot.visible = true;
        const ux = Math.cos(aimAngle), uz = Math.sin(aimAngle);
        // Place mallet head just behind the ball along aim line
        const backOff = BALL_R + 0.115;
        malletRoot.position.set(activeBall.x - ux * backOff, 0, activeBall.z - uz * backOff);
        malletRoot.rotation.y = -aimAngle;

        let swingAngle = 0;
        if (swingPhase === 'charge') {
          // Draw back smoothly proportional to power
          swingAngle = -0.10 - power * 0.72;
        } else if (swingPhase === 'strike') {
          // Rapid forward pendulum swing through impact into follow-through
          const back = -0.10 - power * 0.72;
          const follow = 0.20 + power * 0.48;
          if (swingT < 0.45) {
            const u = swingT / 0.45;
            swingAngle = back + (0.04 - back) * (u * u);
          } else {
            const u = (swingT - 0.45) / 0.55;
            swingAngle = 0.04 + (follow - 0.04) * (1 - (1 - u) * (1 - u));
          }
        } else {
          // Gentle idle breathing behind ball
          swingAngle = -0.05 + Math.sin(timeSec * 2.2) * 0.015;
        }
        malletPivot.rotation.z = swingAngle;
        // Shift mallet ground shadow subtly along pendulum arc
        malletShadow.position.x = Math.sin(swingAngle) * 0.35;
      } else {
        malletRoot.visible = false;
      }

      // Physics-accurate projected aiming line + collision ghost ball preview (balls, wicket posts & stakes)
      if (showAim && activeBall) {
        const ux = Math.cos(aimAngle), uz = Math.sin(aimAngle);
        const effPwr = Math.max(0.05, Math.min(1.0, power || 0.25));
        // Measured flat-lawn roll distance from the server tables; formula only as a fallback
        let physRollDist = state.rollDistance ? state.rollDistance(effPwr) : null;
        if (physRollDist == null) {
          const rollDec = SURFACE_ROLL[state.surface] || SURFACE_ROLL.backyard;
          const v0 = MAX_SPEED * (0.10 + 0.90 * Math.pow(effPwr, 1.18));
          physRollDist = (v0 * v0) / (2.0 * rollDec) * 0.6;
        }
        const maxLen = Math.max(0.3, Math.min(Math.max(W, L) * 1.2, physRollDist));
        let hitDist = maxLen;
        let hitBall = null;
        let hitObstacle = false;

        // 1. Raycast against other active balls
        for (const ob of ballsList || []) {
          if (ob.id === activeBall.id || ob.staked || ob.eliminated || ob.inPlay === false || ob.visible === false) continue;
          const ocx = ob.x - activeBall.x;
          const ocz = ob.z - activeBall.z;
          const proj = ocx * ux + ocz * uz;
          if (proj <= 0 || proj > hitDist) continue;
          const perp2 = ocx * ocx + ocz * ocz - proj * proj;
          const rad = 2 * BALL_R;
          if (perp2 < rad * rad) {
            const dHit = proj - Math.sqrt(rad * rad - perp2);
            if (dHit > 0.01 && dHit < hitDist) {
              hitDist = dHit;
              hitBall = ob;
              hitObstacle = false;
            }
          }
        }

        // 2. Raycast against slender steel wicket posts (exact physics POST_R)
        for (const wp of wicketPostsWorld) {
          const ocx = wp.x - activeBall.x;
          const ocz = wp.z - activeBall.z;
          const proj = ocx * ux + ocz * uz;
          if (proj <= 0 || proj > hitDist) continue;
          const perp2 = ocx * ocx + ocz * ocz - proj * proj;
          const rad = BALL_R + POST_R;
          if (perp2 < rad * rad) {
            const dHit = proj - Math.sqrt(rad * rad - perp2);
            if (dHit > 0.01 && dHit < hitDist) {
              hitDist = dHit;
              hitBall = null;
              hitObstacle = true;
            }
          }
        }

        // 3. Raycast against stakes (exact physics STAKE_R)
        for (const st of course.stakes) {
          const ocx = st.x - activeBall.x;
          const ocz = st.z - activeBall.z;
          const proj = ocx * ux + ocz * uz;
          if (proj <= 0 || proj > hitDist) continue;
          const perp2 = ocx * ocx + ocz * ocz - proj * proj;
          const rad = BALL_R + STAKE_R;
          if (perp2 < rad * rad) {
            const dHit = proj - Math.sqrt(rad * rad - perp2);
            if (dHit > 0.01 && dHit < hitDist) {
              hitDist = dHit;
              hitBall = null;
              hitObstacle = true;
            }
          }
        }

        const posAttr = aimGeo.attributes.position;
        const endX = activeBall.x + ux * hitDist;
        const endZ = activeBall.z + uz * hitDist;
        posAttr.setXYZ(0, activeBall.x + ux * (BALL_R + 0.02), 0.02, activeBall.z + uz * (BALL_R + 0.02));
        posAttr.setXYZ(1, endX, 0.02, endZ);
        posAttr.needsUpdate = true;
        const poisonContact = !!(hitBall && (activeBall.poison || hitBall.poison));
        aimMat.color.set(poisonContact ? '#45f07a' : '#ffffff');
        aimLine.visible = true;

        aimReticle.position.set(endX, 0.008, endZ);
        aimReticle.visible = !hitBall && !hitObstacle;

        if (hitBall) {
          const gx = endX;
          const gz = endZ;
          ghostBall.position.set(gx, BALL_R, gz);
          ghostMat.color.set(poisonContact ? '#45f07a' : '#ffffff');
          ghostBall.visible = true;

          // Show target ball deflection vector
          const nx = hitBall.x - gx, nz = hitBall.z - gz;
          const nd = Math.hypot(nx, nz) || 1;
          const dAttr = deflGeo.attributes.position;
          dAttr.setXYZ(0, hitBall.x, 0.022, hitBall.z);
          dAttr.setXYZ(1, hitBall.x + (nx / nd) * 1.4, 0.022, hitBall.z + (nz / nd) * 1.4);
          dAttr.needsUpdate = true;
          deflMat.color.set(poisonContact ? '#45f07a' : '#f7d56b');
          deflLine.visible = true;
        } else if (hitObstacle) {
          ghostBall.position.set(endX, BALL_R, endZ);
          ghostMat.color.set('#f5c97a');
          ghostBall.visible = true;
          deflLine.visible = false;
        } else {
          ghostBall.visible = false;
          deflLine.visible = false;
        }
      } else {
        aimLine.visible = false;
        aimReticle.visible = false;
        ghostBall.visible = false;
        deflLine.visible = false;
      }
    }

    // ---------- Raycasting ground plane (for Practice ball placement & mouse drag) ----------
    const raycaster = new T.Raycaster();
    const pointerNDC = new T.Vector2();
    const groundPlane = new T.Plane(new T.Vector3(0, 1, 0), 0);
    const hitPoint = new T.Vector3();

    function pickGround(clientX, clientY) {
      const rect = canvas.getBoundingClientRect();
      if (!rect.width || !rect.height) return null;
      pointerNDC.x = ((clientX - rect.left) / rect.width) * 2 - 1;
      pointerNDC.y = -((clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointerNDC, camera);
      if (raycaster.ray.intersectPlane(groundPlane, hitPoint)) {
        return { x: hitPoint.x, z: hitPoint.z };
      }
      return null;
    }

    // ---------- Wind, Poison Aura Pulse, Score/Elimination FX & Render ----------
    const _windDummy = new T.Object3D();
    function tickWind(dt, timeSec) {
      // Organic multi-harmonic corner pennant flutter
      for (const cf of cornerFlags) {
        cf.mesh.rotation.y = Math.sin(timeSec * 2.4 + cf.phase) * 0.22 + Math.sin(timeSec * 5.3 + cf.phase * 1.7) * 0.06;
      }
      // Subtle pulsing green aura beneath Poison balls
      for (const entry of ballMap.values()) {
        if (entry.poisonGrp.visible) {
          const p = 0.5 + 0.5 * Math.sin(timeSec * 3.8 + entry.x * 1.3);
          const sc = 0.94 + p * 0.16;
          entry.poisonGrp.scale.set(sc, 1, sc);
          entry.pGlowMat.opacity = 0.52 + p * 0.28;
          entry.pRingMat.opacity = 0.58 + p * 0.34;
        }
      }
      // Restrained ball elimination dissolve animation
      if (activeElimAnims.size > 0) {
        for (const [bid, anim] of activeElimAnims.entries()) {
          anim.t += dt * 1.85;
          const entry = ballMap.get(bid);
          if (!entry || anim.t >= 1.0) {
            if (entry) {
              entry.mesh.visible = false;
              entry.shadow.visible = false;
              entry.poisonGrp.visible = false;
              entry.mesh.scale.set(1, 1, 1);
              entry.mat.opacity = 1.0;
            }
            activeElimAnims.delete(bid);
          } else {
            const u = anim.t;
            const sc = Math.max(0.08, 1.0 - u * 0.78);
            entry.mesh.visible = true;
            entry.mesh.scale.set(sc, sc, sc);
            entry.mesh.position.set(anim.x, BALL_R + u * 0.16, anim.z);
            entry.mat.opacity = Math.max(0, 1.0 - u);
            entry.shadow.visible = u < 0.65;
            entry.poisonGrp.visible = false;
          }
        }
      }
      // Subtle golden score halo pulse
      if (scorePulseT > 0) {
        scorePulseT += dt * 1.35;
        if (scorePulseT >= 1.0) {
          scorePulseT = 0;
          scorePulse.visible = false;
        } else {
          const s = 1.0 + scorePulseT * 2.8;
          scorePulse.scale.set(s, s, 1);
          pulseMat.opacity = (1.0 - scorePulseT) * 0.72;
        }
      }
      // Poison activation expanding emerald shockwave
      if (poisonWaveT > 0) {
        poisonWaveT += dt * 1.15;
        if (poisonWaveT >= 1.0) {
          poisonWaveT = 0;
          poisonWave.visible = false;
        } else {
          const s = 1.0 + poisonWaveT * 5.2;
          poisonWave.scale.set(s, s, 1);
          poisonWaveMat.opacity = (1.0 - poisonWaveT) * 0.85;
        }
      }
      // Elimination ring pulse
      if (elimWaveT > 0) {
        elimWaveT += dt * 1.45;
        if (elimWaveT >= 1.0) {
          elimWaveT = 0;
          elimWave.visible = false;
        } else {
          const s = 1.0 + elimWaveT * 3.8;
          elimWave.scale.set(s, s, 1);
          elimWaveMat.opacity = (1.0 - elimWaveT) * 0.80;
        }
      }
      if (low || !windNodes.length) return;
      const { crowns, treePositions } = windNodes[0];
      for (let idx = 0; idx < treePositions.length; idx++) {
        const tp = treePositions[idx];
        const sway = Math.sin(timeSec * 0.85 + tp.phase) * 0.09 * tp.sc;
        const sway2 = Math.sin(timeSec * 1.15 + tp.phase + 1.1) * 0.11 * tp.sc;
        // Lower canopy
        _windDummy.position.set(tp.x + sway, 3.5 * tp.sc, tp.z + sway * 0.5);
        _windDummy.scale.set(tp.sc * 1.15, tp.sc * 0.92, tp.sc * 1.15);
        _windDummy.rotation.set(0, tp.phase, sway * 0.08);
        _windDummy.updateMatrix();
        crowns.setMatrixAt(idx * 2, _windDummy.matrix);
        // Upper canopy (gently out of phase)
        _windDummy.position.set(tp.x + 0.45 * tp.sc + sway2, 4.6 * tp.sc, tp.z - 0.35 * tp.sc + sway2 * 0.4);
        _windDummy.scale.set(tp.sc * 0.82, tp.sc * 0.78, tp.sc * 0.82);
        _windDummy.rotation.set(0, tp.phase, sway2 * 0.10);
        _windDummy.updateMatrix();
        crowns.setMatrixAt(idx * 2 + 1, _windDummy.matrix);
      }
      crowns.instanceMatrix.needsUpdate = true;
    }

    function resize() {
      const w = container.clientWidth || 640;
      const h = container.clientHeight || 420;
      viewAspect = w / Math.max(1, h);
      camera.aspect = viewAspect;
      // Dynamically adapt vertical FOV for portrait vs ultrawide screens
      if (viewAspect < 0.85) {
        camera.fov = Math.min(60, 44 + (0.85 - viewAspect) * 38);
      } else if (viewAspect > 1.9) {
        camera.fov = Math.max(39, 44 - (viewAspect - 1.9) * 5);
      } else {
        camera.fov = 44;
      }
      camera.updateProjectionMatrix();
      renderer.setSize(w, h, false);
    }

    function renderFrame(dt, timeSec, state) {
      updateCamera(dt, state);
      updateAimAndMallet(state, timeSec);
      tickWind(dt, timeSec);
      renderer.render(scene, camera);
    }

    function dispose() {
      for (const d of disposables) {
        try { d.dispose?.(); } catch {}
      }
      renderer.dispose();
      canvas.remove();
    }

    resize();

    return {
      canvas,
      ensureBalls,
      setBallPos,
      setCameraMode,
      getCameraMode: () => camMode,
      orbitFree,
      zoomFree,
      panFree,
      pickGround,
      triggerWicketPulse,
      triggerPoisonActivate,
      triggerElimination,
      resize,
      renderFrame,
      dispose,
    };
  }

  return { create };
})();
