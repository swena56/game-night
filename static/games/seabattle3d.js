// The 3D sea for UI.seabattle, drawn with three.js: both seas lie side by side on one stretch of open water
// (oceankit.js), a square is one unit, rows run towards the camera. seabattle.js owns the game: it hands over what
// each sea shows now (sync), starts each volley (launch) and says when it lands (impact); taps come back as squares.
// A wide window shows both seas; an upright one looks at one of them and swings across (focus).
const SeaBattle3D = (() => {
  const GAP = 1.5, DECK = 0.1;                       // water between the seas; the height squares are tapped at
  const WAVES = [[0, 6.5, 0.034], [0.7, 3.4, 0.02], [-0.8, 1.9, 0.011], [1.4, 1.05, 0.006], [-0.3, 0.6, 0.0035]];
  const TINT = { aim: 0xffb000, inbound: 0xff5a3c, last: 0xffe066, sunk: 0xc2253a, scan: 0x7fe3ff, rivalScan: 0xb07bff };

  // ---------- ship models: simple solids merged into one coloured geometry per half, so a hull can break in two
  function kit(T) {
    const halves = [{ p: [], n: [], c: [] }, { p: [], n: [], c: [] }];
    const col = new T.Color(), m = new T.Matrix4();
    function add(g, color, half) {
      const flat = g.index ? g.toNonIndexed() : g, P = flat.attributes.position, Nn = flat.attributes.normal, h = halves[half];
      col.set(color);
      for (let i = 0; i < P.count; i++) { h.p.push(P.getX(i), P.getY(i), P.getZ(i)); h.n.push(Nn.getX(i), Nn.getY(i), Nn.getZ(i)); h.c.push(col.r, col.g, col.b); }
      if (flat !== g) flat.dispose();
      g.dispose();
    }
    const at = (g, x, y, z, color, rot) => { if (rot) g.applyMatrix4(m.makeRotationFromEuler(new T.Euler(...rot))); g.translate(x, y, z); add(g, color, x < 0 ? 0 : 1); };
    // a box; one that spans the middle is cut there
    const box = (x, y, z, w, h, d, color) => {
      const x0 = x - w / 2, x1 = x + w / 2;
      if (x0 < -0.01 && x1 > 0.01) { box(x0 / 2, y, z, -x0, h, d, color); box(x1 / 2, y, z, x1, h, d, color); return; }
      at(new T.BoxGeometry(w, h, d), x, y, z, color);
    };
    const cyl = (x, y, z, r, h, color, o = {}) => at(new T.CylinderGeometry(o.top ?? r, r, h, o.seg ?? 12), x, y, z, color, o.rot);
    const ball = (x, y, z, r, color) => at(new T.SphereGeometry(r, 12, 8), x, y, z, color);
    // a hull seen from above: pointed bow at -x, rounded stern, two extruded halves; flare < 1 narrows it at the waterline
    const hull = (L, w, h, y, color, { bow = 0.6, blunt = 0.12, scale = 1 } = {}) => {
      const a = -L / 2, b = L / 2, W = w / 2 * scale;
      const front = new T.Shape(), back = new T.Shape();
      front.moveTo(0, -W); front.lineTo(a + bow, -W); front.quadraticCurveTo(a + bow * 0.35, -W * 0.8, a, 0);
      front.quadraticCurveTo(a + bow * 0.35, W * 0.8, a + bow, W); front.lineTo(0, W); front.closePath();
      back.moveTo(0, W); back.lineTo(b - blunt, W); back.quadraticCurveTo(b, W, b, W * 0.4); back.lineTo(b, -W * 0.4);
      back.quadraticCurveTo(b, -W, b - blunt, -W); back.lineTo(0, -W); back.closePath();
      [front, back].forEach((shape, k) => {
        const g = new T.ExtrudeGeometry(shape, { depth: h, bevelEnabled: false, curveSegments: 8 });
        g.rotateX(-Math.PI / 2); g.translate(0, y, 0); add(g, color, k);
      });
    };
    const turret = (x, y, z, s, facing, color, barrels = 2) => {   // facing -1 the bow, 1 the stern
      at(new T.CylinderGeometry(0.09 * s, 0.105 * s, 0.08 * s, 10), x, y + 0.04 * s, z, color);
      for (let k = 0; k < barrels; k++) at(new T.CylinderGeometry(0.014 * s, 0.017 * s, 0.24 * s, 6), x + facing * 0.17 * s, y + 0.055 * s, z + (k - (barrels - 1) / 2) * 0.05 * s, 0x3c444d, [0, 0, Math.PI / 2]);
    };
    const build = () => halves.map((h) => {
      const g = new T.BufferGeometry();
      g.setAttribute('position', new T.Float32BufferAttribute(h.p, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(h.n, 3));
      g.setAttribute('color', new T.Float32BufferAttribute(h.c, 3));
      return g;
    });
    return { box, cyl, ball, hull, turret, build };
  }

  const GREY = 0x8d99a6, LIGHT = 0xaab4bf, DARK = 0x5a6570, WOOD = 0x9a7b55, BLACK = 0x2a3037, GLASS = 0x24445c;
  // every kind of ship, L squares long, with its owner's colour round the waterline
  const MODELS = {
    Carrier(k, L, own) {
      k.hull(L - 0.24, 0.5, 0.22, -0.06, GREY, { bow: 0.8 }); k.hull(L - 0.22, 0.51, 0.05, 0.02, own, { bow: 0.8 });
      k.box(0, 0.2, 0, L - 0.42, 0.07, 0.7, DARK);                                       // the flight deck
      k.box(0.05, 0.239, 0.04, L - 0.8, 0.006, 0.025, 0xf1f3f5);
      for (let x = -L / 2 + 0.6; x < L / 2 - 0.5; x += 0.5) k.box(x, 0.239, -0.12, 0.2, 0.006, 0.02, 0xffd43b);
      k.box(0.45, 0.33, -0.27, 0.62, 0.2, 0.13, LIGHT); k.box(0.4, 0.47, -0.27, 0.34, 0.1, 0.11, GREY); k.box(0.31, 0.47, -0.27, 0.17, 0.035, 0.12, GLASS);
      k.cyl(0.6, 0.6, -0.27, 0.05, 0.18, BLACK); k.cyl(0.36, 0.64, -0.27, 0.01, 0.28, BLACK, { seg: 5 });
      for (const [x, z] of [[-1.6, 0.18], [-1.15, 0.2], [1.3, 0.17], [1.75, 0.17], [1.75, -0.16]]) {    // parked aircraft
        k.box(x, 0.268, z, 0.24, 0.035, 0.04, 0xdfe5ea); k.box(x - 0.02, 0.275, z, 0.07, 0.012, 0.26, 0xc9d2da); k.box(x + 0.1, 0.29, z, 0.04, 0.05, 0.012, own);
      }
    },
    Battleship(k, L, own) {
      k.hull(L - 0.22, 0.54, 0.25, -0.06, GREY, { bow: 1 }); k.hull(L - 0.2, 0.55, 0.05, 0.02, own, { bow: 1 }); k.hull(L - 0.34, 0.46, 0.012, 0.19, WOOD, { bow: 0.95 });
      k.box(0.1, 0.27, 0, 1.25, 0.14, 0.32, LIGHT); k.box(-0.18, 0.41, 0, 0.42, 0.16, 0.24, GREY); k.box(-0.36, 0.43, 0, 0.08, 0.04, 0.22, GLASS); k.box(-0.18, 0.55, 0, 0.22, 0.14, 0.16, LIGHT);
      k.cyl(0.24, 0.47, 0, 0.09, 0.28, BLACK, { top: 0.075 }); k.cyl(0.52, 0.45, 0, 0.08, 0.24, BLACK, { top: 0.065 }); k.cyl(-0.12, 0.75, 0, 0.012, 0.34, BLACK, { seg: 5 });
      k.turret(-1.22, 0.2, 0, 1.35, -1, LIGHT, 3); k.turret(-0.84, 0.27, 0, 1.35, -1, LIGHT, 3); k.turret(1.12, 0.2, 0, 1.35, 1, LIGHT, 3);
      for (const z of [-0.2, 0.2]) for (const x of [-0.1, 0.25, 0.6]) k.turret(x, 0.2, z, 0.55, x < 0 ? -1 : 1, DARK, 2);
    },
    Cruiser(k, L, own) {
      k.hull(L - 0.24, 0.42, 0.22, -0.06, GREY, { bow: 0.85 }); k.hull(L - 0.22, 0.43, 0.045, 0.02, own, { bow: 0.85 });
      k.box(0.05, 0.23, 0, 0.9, 0.13, 0.26, LIGHT); k.box(-0.2, 0.36, 0, 0.3, 0.14, 0.2, GREY); k.box(-0.33, 0.38, 0, 0.06, 0.035, 0.19, GLASS);
      k.cyl(0.1, 0.39, 0, 0.065, 0.22, BLACK, { top: 0.055 }); k.cyl(0.33, 0.37, 0, 0.06, 0.19, BLACK, { top: 0.05 }); k.cyl(-0.17, 0.55, 0, 0.01, 0.28, BLACK, { seg: 5 });
      k.turret(-0.82, 0.17, 0, 1.1, -1, LIGHT, 2); k.turret(0.8, 0.17, 0, 1.1, 1, LIGHT, 2);
    },
    Submarine(k, L, own) {
      const R = 0.17, H = (L - 0.3) / 2 - R;
      for (const s of [-1, 1]) { k.cyl(s * H / 2, 0.02, 0, R, H, 0x3d4852, { rot: [0, 0, Math.PI / 2], seg: 18 }); k.ball(s * H, 0.02, 0, R, 0x3d4852); }
      k.box(0, 0.185, 0, L - 0.9, 0.02, 0.12, BLACK);
      k.box(-0.12, 0.29, 0, 0.42, 0.2, 0.12, 0x4a5661); k.box(-0.12, 0.33, 0, 0.44, 0.04, 0.125, own); k.box(-0.18, 0.31, 0, 0.1, 0.015, 0.38, 0x3d4852);
      k.cyl(-0.05, 0.48, 0, 0.012, 0.22, BLACK, { seg: 6 }); k.box(-0.08, 0.59, 0, 0.07, 0.02, 0.02, BLACK);
      k.box(H + 0.08, 0.05, 0, 0.12, 0.02, 0.46, 0x3d4852); k.box(H + 0.08, 0.12, 0, 0.12, 0.26, 0.025, 0x3d4852);
    },
    Destroyer(k, L, own) {
      k.hull(L - 0.24, 0.34, 0.19, -0.06, GREY, { bow: 0.75 }); k.hull(L - 0.22, 0.35, 0.04, 0.02, own, { bow: 0.75 });
      k.box(-0.08, 0.2, 0, 0.44, 0.13, 0.22, LIGHT); k.box(-0.18, 0.31, 0, 0.2, 0.09, 0.17, GREY); k.box(-0.265, 0.32, 0, 0.04, 0.03, 0.16, GLASS);
      k.cyl(0.1, 0.33, 0, 0.055, 0.18, BLACK, { top: 0.045 }); k.cyl(-0.14, 0.46, 0, 0.009, 0.24, BLACK, { seg: 5 });
      k.turret(-0.52, 0.13, 0, 0.85, -1, LIGHT, 1); k.turret(0.45, 0.13, 0, 0.85, 1, LIGHT, 1);
      k.cyl(0.7, 0.16, 0.07, 0.035, 0.06, BLACK); k.cyl(0.7, 0.16, -0.07, 0.035, 0.06, BLACK);
    },
    Frigate(k, L, own) {
      k.hull(L - 0.26, 0.38, 0.2, -0.06, LIGHT, { bow: 0.9 }); k.hull(L - 0.24, 0.39, 0.045, 0.02, own, { bow: 0.9 });
      k.box(-0.15, 0.22, 0, 0.7, 0.15, 0.28, GREY); k.box(-0.3, 0.35, 0, 0.32, 0.11, 0.22, LIGHT); k.box(-0.46, 0.36, 0, 0.05, 0.035, 0.21, GLASS);
      k.cyl(-0.2, 0.52, 0, 0.05, 0.24, GREY, { top: 0.015, seg: 6 }); k.ball(-0.2, 0.66, 0, 0.045, 0xf1f3f5); k.cyl(0.1, 0.34, 0, 0.06, 0.12, BLACK, { seg: 8 });
      k.turret(-0.88, 0.15, 0, 0.9, -1, DARK, 1);
      k.cyl(0.88, 0.148, 0, 0.17, 0.012, DARK, { seg: 24 }); k.box(0.88, 0.157, 0, 0.16, 0.004, 0.025, 0xf1f3f5);   // the helicopter pad
    },
  };

  function create(stage, on) {
    const T = window.THREE;
    const renderer = GL3.renderer({ antialias: true }, { onLost: () => on.lost(), cap: Math.min(2.5, Math.max(1.5, window.devicePixelRatio || 1)) });
    if (!renderer) return null;
    const canvas = renderer.domElement;
    canvas.className = 'sb-canvas'; canvas.setAttribute('aria-hidden', 'true');
    stage.append(canvas);
    const scene = new T.Scene(), camera = new T.PerspectiveCamera(24, 1, 0.5, 400);
    const stg = GL3.stage(renderer, scene, {
      exposure: 1.05, hemi: [0xdff0ff, 0x1d4058, 0.75],
      key: { color: 0xfff0d6, i: 1.25, pos: [-9, 18, -7], area: 16, near: 2, far: 50, map: 2048 }, sky: false,
    });
    const low = stg.low, still = () => (typeof motionOK === 'function' ? !motionOK() : false);
    const trash = [], keep = (x) => { trash.push(x); return x; };   // geometries, materials and textures to free
    let n = 0, state = null, focusOn = 'enemy', both = false, raf = 0, dead = false;

    const originX = (side) => (side === 'enemy' ? -(n + GAP) / 2 : (n + GAP) / 2) - n / 2;   // the left edge of a sea
    const X = (side, c) => originX(side) + c + 0.5, Z = (r) => r - n / 2 + 0.5;
    const spot = (side, i) => [X(side, i % n), Z(Math.floor(i / n))];

    // ---------- the water
    const water = keep(OceanKit.waterMaterial(T, { nw: low ? 3 : 5, disp: 0, spec: low ? 260 : 600, gain: 6 }));
    const waves = OceanKit.waveSet(-0.6, low ? 3 : 5, WAVES);
    water.setWaves(waves);
    water.uniforms.uDeep.value.set(0x0a4c70); water.uniforms.uShal.value.set(0x2793ad); water.uniforms.uSun.value.set(-0.62, 0.55, -0.56).normalize();   // low enough that its glare falls outside the boards
    water.uniforms.uSunC.value.multiplyScalar(0.35);
    const ocean = new T.Mesh(keep(new T.PlaneGeometry(160, 160)), water); ocean.rotation.x = -Math.PI / 2; scene.add(ocean);
    let clock = 0;
    const swell = (x, z) => OceanKit.waveAt(waves, x, z, clock);
    if (!low) {   // ship shadows on the water (the wave shader takes none itself)
      const shade = new T.Mesh(keep(new T.PlaneGeometry(60, 40)), keep(new T.ShadowMaterial({ opacity: 0.32 })));
      shade.rotation.x = -Math.PI / 2; shade.position.y = 0.012; shade.receiveShadow = true; scene.add(shade);
    }

    // ---------- the charts: grid lines, letters and numbers painted once per size on a sheet over each sea
    const charts = {};
    function chart(side) {
      const px = low ? 72 : 104, M = 0.8, W = Math.round((n + 2 * M) * px), cv = document.createElement('canvas');
      cv.width = cv.height = W;
      const g = cv.getContext('2d'), o = M * px, B = n * px;
      g.fillStyle = side === 'enemy' ? 'rgba(4,26,48,.40)' : 'rgba(6,46,66,.26)'; g.fillRect(o, o, B, B);
      for (let i = 0; i <= n; i++) {
        const p = o + i * px, edge = i === 0 || i === n;
        g.strokeStyle = edge ? 'rgba(255,255,255,.85)' : 'rgba(214,240,255,.34)'; g.lineWidth = edge ? 4 : 2;
        g.beginPath(); g.moveTo(p, o); g.lineTo(p, o + B); g.moveTo(o, p); g.lineTo(o + B, p); g.stroke();
      }
      g.font = `800 ${Math.round(px * 0.44)}px system-ui, sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle';
      g.lineWidth = 6; g.strokeStyle = 'rgba(2,20,34,.85)'; g.fillStyle = '#eaf6ff';
      const label = (t, x, y) => { g.strokeText(t, x, y); g.fillText(t, x, y); };
      for (let i = 0; i < n; i++) { label(String(i + 1), o + (i + 0.5) * px, o * 0.52); label('ABCDEFGHIJKL'[i], o * 0.5, o + (i + 0.5) * px); }
      const tex = new T.CanvasTexture(cv); tex.encoding = T.sRGBEncoding; tex.anisotropy = low ? 2 : 8;
      const mesh = new T.Mesh(new T.PlaneGeometry(n + 2 * M, n + 2 * M), new T.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false, toneMapped: false }));
      mesh.rotation.x = -Math.PI / 2; mesh.position.set(originX(side) + n / 2, 0.02, 0); mesh.renderOrder = 1;
      return mesh;
    }
    const scrap = (m) => { if (!m) return; scene.remove(m); m.geometry?.dispose(); m.material?.map?.dispose(); m.material?.dispose(); };

    // coloured squares: scans, the aim, squares under fire and the last volley
    const quad = keep(new T.PlaneGeometry(0.94, 0.94).rotateX(-Math.PI / 2));
    const tintMat = keep(new T.MeshBasicMaterial({ transparent: true, opacity: 0.4, depthWrite: false, toneMapped: false }));
    const TMAX = 420, tints = new T.InstancedMesh(quad, tintMat, TMAX); tints.renderOrder = 2; tints.frustumCulled = false; scene.add(tints);
    const M4 = new T.Matrix4(), Q = new T.Quaternion(), V1 = new T.Vector3(), VS = new T.Vector3(1, 1, 1), E3 = new T.Euler(), COL = new T.Color();
    tints.setColorAt(0, COL.set(0xffffff)); tints.count = 0;   // the colours are allocated for the count at the first one
    // outlines: the aim and the last volley, which a wash of colour alone leaves murky on blue water
    const rim = new T.Shape([[-0.49, -0.49], [0.49, -0.49], [0.49, 0.49], [-0.49, 0.49]].map(([x, y]) => new T.Vector2(x, y)));
    rim.holes.push(new T.Path([[-0.42, -0.42], [-0.42, 0.42], [0.42, 0.42], [0.42, -0.42]].map(([x, y]) => new T.Vector2(x, y))));
    const rims = new T.InstancedMesh(keep(new T.ShapeGeometry(rim).rotateX(-Math.PI / 2)), keep(new T.MeshBasicMaterial({ transparent: true, depthWrite: false, toneMapped: false })), 80);
    rims.setColorAt(0, COL.set(0xffffff)); rims.count = 0; rims.renderOrder = 3; rims.frustumCulled = false; scene.add(rims);
    let aimCells = [], aimKind = null;
    function paintTints() {
      if (!state) return;
      let k = 0, j = 0;
      const line = (side, i, color) => { if (j >= 80) return; const [x, z] = spot(side, i); rims.setMatrixAt(j, M4.makeTranslation(x, 0.04, z)); rims.setColorAt(j++, COL.set(color)); };
      const put = (side, i, color, y) => { if (k >= TMAX) return; const [x, z] = spot(side, i); tints.setMatrixAt(k, M4.makeTranslation(x, y, z)); tints.setColorAt(k++, COL.set(color)); };
      for (const side of ['enemy', 'mine']) {
        for (const i of state[side].areas.keys()) put(side, i, side === 'enemy' ? TINT.scan : TINT.rivalScan, 0.024);
        for (const [i, v] of state[side].shots) if (v === 'sunk') put(side, i, TINT.sunk, 0.03);
        for (const i of state.last?.[side] || []) line(side, i, TINT.last);
      }
      for (const i of aimCells) { put('enemy', i, TINT.aim, 0.034); line('enemy', i, TINT.aim); }
      for (const { side, cells } of fire) for (const i of cells) { put(side, i, TINT.inbound, 0.036); line(side, i, TINT.inbound); }
      rims.count = j; rims.instanceMatrix.needsUpdate = true; rims.instanceColor.needsUpdate = true;
      tints.count = k; tints.instanceMatrix.needsUpdate = true; tints.instanceColor.needsUpdate = true;
    }

    // ---------- marks: a white ring floats on a miss, a burning red buoy (or a fire on deck) marks a hit
    const ringMat = keep(new T.MeshStandardMaterial({ color: 0xffffff, roughness: 0.5, emissive: 0x9fb4c0, emissiveIntensity: 0.35 }));
    const misses = new T.InstancedMesh(keep(new T.TorusGeometry(0.2, 0.05, 8, 24).rotateX(Math.PI / 2)), ringMat, 300);
    const pegMat = keep(new T.MeshStandardMaterial({ color: 0xd62839, roughness: 0.45, emissive: 0x5a0a12, emissiveIntensity: 0.6 }));
    const pegs = new T.InstancedMesh(keep(new T.SphereGeometry(0.2, 16, 10)), pegMat, 60);
    // the same flame as the flat board's, always facing the camera
    const flameTex = (() => {
      const cv = document.createElement('canvas'); cv.width = cv.height = 96;
      const g = cv.getContext('2d'); g.scale(4, 4);
      const p = (d, c) => { g.fillStyle = c; g.fill(new Path2D(d)); };
      const outer = 'M13 1c1 5 7 7 7 14a8 8 0 0 1-16 0c0-4 2-6 4-8 0 2 1 3 2 3 2-2 3-5 3-9z';
      g.strokeStyle = 'rgba(90,10,0,.75)'; g.lineWidth = 1.6; g.stroke(new Path2D(outer));
      p(outer, '#ff5a1f'); p('M12.500 11c.5 3 3.500 3.500 3.500 6.500a4 4 0 0 1-8 0c0-2 1-3 2-4 0 1 .6 1.500 1.200 1.500 1-1 1.300-2.500 1.300-4z', '#ffe066');
      const t = keep(new T.CanvasTexture(cv)); t.encoding = T.sRGBEncoding; return t;
    })();
    const flameMat = keep(new T.SpriteMaterial({ map: flameTex, transparent: true, depthTest: false, toneMapped: false })), flames = [];
    for (const m of [misses, pegs]) { m.count = 0; m.frustumCulled = false; scene.add(m); }
    pegs.castShadow = !low;
    let missList = [], fires = [];
    function placeMarks() {
      missList = []; fires = [];
      for (const side of ['enemy', 'mine']) {
        const deck = new Map(state[side].ships.filter((s) => s.cells).flatMap((s) => s.cells.map(([r, c]) => [r * n + c, s])));
        for (const [i, v] of state[side].shots) {
          const [x, z] = spot(side, i);
          if (v === 'miss') missList.push([x, z]);
          else if (v === 'hit') fires.push({ x, z, buoy: !deck.has(i), y: deck.has(i) ? 0.2 : 0.16, k: (i * 37) % 11 });
        }
      }
    }
    function drawMarks() {
      misses.count = Math.min(300, missList.length);
      for (let k = 0; k < misses.count; k++) { const [x, z] = missList[k], w = swell(x, z); misses.setMatrixAt(k, M4.compose(V1.set(x, 0.05 + w.h, z), Q.setFromEuler(E3.set(w.gz, 0, -w.gx)), VS.set(1, 1, 1))); }
      misses.instanceMatrix.needsUpdate = true;
      let p = 0; const f = Math.min(60, fires.length);
      for (let k = 0; k < f; k++) {
        const u = fires[k], w = swell(u.x, u.z).h, j = still() ? 1 : 1 + 0.1 * Math.sin(clock * 11 + u.k) + 0.06 * Math.sin(clock * 23 + u.k * 3);
        if (u.buoy) pegs.setMatrixAt(p++, M4.compose(V1.set(u.x, 0.06 + w, u.z), Q.identity(), VS.set(1, 1, 1)));
        const fl = flames[k] ||= (() => { const q = new T.Sprite(flameMat); q.center.set(0.5, 0.2); q.renderOrder = 4; scene.add(q); return q; })();
        fl.visible = true; fl.position.set(u.x, u.y + w, u.z); fl.scale.set(0.74, 0.8 * j, 1);
      }
      for (let k = f; k < flames.length; k++) flames[k].visible = false;
      pegs.count = p; pegs.instanceMatrix.needsUpdate = true;
    }

    // ---------- numbers over the water: what a scan or a flight counted
    const tagTex = new Map(), tagSprites = [];
    function tagMat(text) {
      if (!tagTex.has(text)) {
        const cv = document.createElement('canvas'); cv.width = cv.height = 128;
        const g = cv.getContext('2d');
        g.fillStyle = 'rgba(5,32,52,.86)'; g.strokeStyle = '#8fe6ff'; g.lineWidth = 7; g.beginPath(); g.arc(64, 64, 54, 0, 7); g.fill(); g.stroke();
        g.fillStyle = '#fff'; g.font = `800 ${text.length > 2 ? 44 : text.length > 1 ? 54 : 74}px system-ui, sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, 64, 69);
        const tex = new T.CanvasTexture(cv); tex.encoding = T.sRGBEncoding;
        tagTex.set(text, new T.SpriteMaterial({ map: tex, transparent: true, depthTest: false, toneMapped: false }));
      }
      return tagTex.get(text);
    }
    function placeTags() {
      let k = 0;
      for (const side of ['enemy', 'mine']) for (const [i, text] of state[side].tags) {
        if (state[side].shots.has(i) && !text.startsWith('✈')) continue;
        const s = tagSprites[k] ||= (() => { const q = new T.Sprite(); q.renderOrder = 6; q.scale.set(0.72, 0.72, 1); scene.add(q); return q; })();
        const [x, z] = spot(side, i); s.material = tagMat(text); s.position.set(x, 0.3, z); s.visible = true; k++;
      }
      for (; k < tagSprites.length; k++) tagSprites[k].visible = false;
    }

    // ---------- the fleets
    const hullMat = keep(new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.55, metalness: 0.25 }));
    const wreckMat = keep(new T.MeshStandardMaterial({ vertexColors: true, color: 0x9a7f74, roughness: 0.95, metalness: 0.05 }));
    const pickMat = keep(new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.5, metalness: 0.2, emissive: 0xffb000, emissiveIntensity: 0.28 }));
    const geos = new Map(), fleet = new Map();   // models by kind and colour; ships by side and name
    function model(kind, size, own) {
      const key = `${kind}${size}${own}`;
      if (!geos.has(key)) { const k = kit(T); (MODELS[kind] || MODELS.Cruiser)(k, size, own); geos.set(key, k.build().map(keep)); }
      return geos.get(key);
    }
    function syncShips(side) {
      const live = new Set();
      state[side].ships.forEach((s) => {
        if (!s.cells?.length) return;
        const key = side + s.name, now = state.sank?.side === side && state.sank.names.includes(s.name), a = s.cells[0], b = s.cells[s.cells.length - 1], across = a[0] === b[0];
        const x = (X(side, a[1]) + X(side, b[1])) / 2, z = (Z(a[0]) + Z(b[0])) / 2, yaw = across ? 0 : -Math.PI / 2;
        live.add(key);
        let f = fleet.get(key);
        if (!f) {
          const root = new T.Group(), halves = model(s.name, s.cells.length, state.colours[side]).map((g) => { const m = new T.Mesh(g, hullMat); m.castShadow = !low; root.add(m); return m; });
          root.scale.set(1, 1.25, 1.28);   // a little broad for their length, so they read at phone size
          f = { root, halves, x, z, yaw, tx: x, tz: z, tyaw: yaw, sunk: s.sunk && !now ? 1 : 0, sinking: 0, seed: (key.length * 7 + s.cells.length * 3) % 13, size: s.cells.length, side };
          scene.add(root); fleet.set(key, f);
        }
        if (f.tx !== x || f.tz !== z || f.tyaw !== yaw) { f.tx = x; f.tz = z; f.tyaw = yaw; if (still()) { f.x = x; f.z = z; f.yaw = yaw; } }
        if (s.sunk && !f.sunk && !f.sinking) { if (still()) f.sunk = 1; else f.sinking = 0.0001; }
        if (!s.sunk) f.sunk = f.sinking = 0;
        f.picked = !!s.picked;
      });
      for (const [key, f] of fleet) if (f.side === side && !live.has(key)) { scene.remove(f.root); fleet.delete(key); }
    }
    const ease = (t) => t * t * (3 - 2 * t);
    function drawShips(dt) {
      const k = 1 - Math.exp(-dt * 16);
      for (const f of fleet.values()) {
        f.x += (f.tx - f.x) * k; f.z += (f.tz - f.z) * k; f.yaw += (f.tyaw - f.yaw) * k;
        if (f.sinking) {
          f.sinking = Math.min(1, f.sinking + dt / 2.4);
          if (Math.random() < dt * 14) puff(f.x + (Math.random() - 0.5) * f.size * (f.yaw ? 0.2 : 0.8), 0.15, f.z + (Math.random() - 0.5) * f.size * (f.yaw ? 0.8 : 0.2), 1, 'bubble');
          if (f.sinking >= 1) { f.sunk = 1; f.sinking = 0; }
        } else if (f.sunk && !low && !still() && Math.random() < dt * 0.9) puff(f.x, 0.15, f.z, 1, 'smoke');
        const d = f.sunk ? 1 : f.sinking ? ease(f.sinking) : 0, w = swell(f.x, f.z), rock = still() ? 0 : 1 - d * 0.8;
        // going down: she lists, breaks in the middle, and both ends settle with their decks awash
        const heave = d ? Math.sin(Math.min(1, d * 1.6) * Math.PI) * 0.16 : 0;
        f.root.position.set(f.x, w.h * rock - 0.07 * d + heave * 0.4, f.z);
        f.root.rotation.set(0, f.yaw, 0); f.root.rotateX((0.26 * (f.seed % 2 ? 1 : -1)) * d + (w.gz * 0.7 + 0.03 * Math.sin(clock * 1.1 + f.seed)) * rock); f.root.rotateZ((-w.gx * 0.5 + 0.012 * Math.sin(clock * 0.9 + f.seed)) * rock);
        const mat = d > 0.45 ? wreckMat : f.picked ? pickMat : hullMat;
        f.halves.forEach((m, h) => { m.material = mat; m.rotation.z = (h ? -1 : 1) * (0.3 * d + heave * 2) / f.size; m.position.set((h ? 1 : -1) * 0.06 * d, -0.02 * d, 0); m.rotation.x = (h ? 0.12 : -0.09) * d; m.rotation.y = (h ? 0.05 : -0.04) * d; });
      }
    }

    // ---------- particles: one pool of soft round points for spray, fire, smoke and wakes
    const PMAX = low ? 260 : 700, P = [];
    const pGeo = keep(new T.BufferGeometry()), pPos = new Float32Array(PMAX * 3), pCol = new Float32Array(PMAX * 4), pSize = new Float32Array(PMAX);
    pGeo.setAttribute('position', new T.BufferAttribute(pPos, 3)); pGeo.setAttribute('tone', new T.BufferAttribute(pCol, 4)); pGeo.setAttribute('size', new T.BufferAttribute(pSize, 1));
    const pMat = keep(new T.ShaderMaterial({
      transparent: true, depthWrite: false, uniforms: { uH: { value: 500 } },
      vertexShader: 'attribute vec4 tone; attribute float size; uniform float uH; varying vec4 vT; void main() { vT = tone; vec4 mv = modelViewMatrix * vec4(position, 1.0); gl_Position = projectionMatrix * mv; gl_PointSize = size * uH / -mv.z; }',
      fragmentShader: 'varying vec4 vT; void main() { float d = length(gl_PointCoord - 0.5) * 2.0; gl_FragColor = vec4(vT.rgb, vT.a * (1.0 - smoothstep(0.35, 1.0, d))); }',
    }));
    const cloud = new T.Points(pGeo, pMat); cloud.frustumCulled = false; cloud.renderOrder = 5; scene.add(cloud);
    const R = (a, b) => a + Math.random() * (b - a);
    const KINDS = {   // speed out, speed up, gravity, life, size, growth, colours, opacity
      spray: () => ({ v: R(0.2, 1.1), up: R(1.8, 4.6), g: 8.5, life: R(0.5, 1), s: R(0.09, 0.2), grow: 0.1, c: [0.9, 0.97, 1], a: 0.9 }),
      foam: () => ({ v: R(0.3, 0.9), up: 0, g: 0, life: R(0.5, 1.1), s: R(0.14, 0.3), grow: 0.35, c: [0.92, 0.98, 1], a: 0.5 }),
      fire: () => ({ v: R(0.4, 2.2), up: R(0.6, 2.8), g: 1.5, life: R(0.25, 0.6), s: R(0.22, 0.5), grow: -0.2, c: Math.random() < 0.4 ? [1, 0.92, 0.55] : [1, 0.5, 0.1], a: 1 }),
      ember: () => ({ v: R(1, 3.4), up: R(1.6, 4.4), g: 8, life: R(0.5, 1), s: R(0.05, 0.1), grow: 0, c: [1, 0.7, 0.25], a: 1 }),
      smoke: () => ({ v: R(0.05, 0.4), up: R(0.4, 1.1), g: -0.1, life: R(0.9, 2), s: R(0.2, 0.42), grow: 0.5, c: [0.16, 0.16, 0.18], a: 0.42 }),
      bubble: () => ({ v: R(0.05, 0.4), up: R(0.1, 0.6), g: 1, life: R(0.4, 0.9), s: R(0.1, 0.24), grow: 0.2, c: [0.85, 0.96, 1], a: 0.7 }),
      trail: () => ({ v: 0.03, up: 0.05, g: 0, life: R(0.2, 0.42), s: R(0.07, 0.13), grow: 0.25, c: [0.95, 0.95, 0.95], a: 0.4 }),
    };
    function puff(x, y, z, count, kind) {
      if (still()) return;
      for (let k = 0; k < (low ? Math.ceil(count / 2) : count) && P.length < PMAX; k++) {
        const o = KINDS[kind](), a = Math.random() * 6.283;
        P.push({ x, y, z, vx: Math.cos(a) * o.v, vy: o.up, vz: Math.sin(a) * o.v, t: 0, ...o });
      }
    }
    function drawParticles(dt) {
      for (let k = P.length - 1; k >= 0; k--) {
        const p = P[k]; p.t += dt;
        if (p.t >= p.life || p.y < -0.05) { P[k] = P[P.length - 1]; P.pop(); continue; }
        p.vy -= p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt;
      }
      P.forEach((p, k) => {
        const u = p.t / p.life;
        pPos.set([p.x, p.y, p.z], k * 3); pCol.set([...p.c, p.a * (1 - u * u)], k * 4); pSize[k] = Math.max(0.01, p.s + p.grow * u);
      });
      pGeo.setDrawRange(0, P.length);
      for (const a of ['position', 'tone', 'size']) pGeo.attributes[a].needsUpdate = true;
    }

    // ---------- things in flight. Each: { t, secs, tick(u, dt), end() }, removed when done
    let flights = [], fire = [];
    const fly = (secs, tick, end, delay = 0) => { flights.push({ t: -delay, secs, tick, end }); };
    const shellGeo = keep(new T.SphereGeometry(0.15, 14, 10)), shellMat = keep(new T.MeshStandardMaterial({ color: 0x2b2f36, roughness: 0.35, metalness: 0.7 }));
    const add = (m) => { scene.add(m); return m; };
    // a shell from somewhere believable: a ship of the firing fleet when we may see it, else over the rival's horizon
    function muzzle(side) {
      if (side === 'enemy') { const guns = [...fleet.values()].filter((f) => f.side === 'mine' && !f.sunk && !f.sinking); if (guns.length) { const g = guns[Math.floor(Math.random() * guns.length)]; return [g.x, 0.4, g.z]; } }
      return [X(side === 'enemy' ? 'mine' : 'enemy', n / 2 - 0.5) + R(-2, 2), 0.6, -n * 0.75];
    }
    function shell(from, x, z, secs, delay) {
      const m = new T.Mesh(shellGeo, shellMat); m.visible = false; m.castShadow = !low;
      const high = 2.2 + Math.hypot(x - from[0], z - from[2]) * 0.18;
      let started = false;
      fly(secs - delay, (u) => {
        if (!started) { started = true; m.visible = true; puff(from[0], from[1], from[2], 8, 'fire'); puff(from[0], from[1], from[2], 5, 'smoke'); }
        m.position.set(from[0] + (x - from[0]) * u, from[1] * (1 - u) + 4 * high * u * (1 - u), from[2] + (z - from[2]) * u);
        puff(m.position.x, m.position.y, m.position.z, 1, 'trail');
      }, () => scene.remove(m), delay);
      add(m);
    }
    function plane(side, v, secs) {
      const g = new T.Group(), body = keep(new T.MeshStandardMaterial({ color: 0xe9eef2, roughness: 0.5 })), mark = keep(new T.MeshStandardMaterial({ color: state.colours[side === 'enemy' ? 'mine' : 'enemy'], roughness: 0.5 }));
      const b = (w, h, d, x, y, z, m) => { const q = new T.Mesh(keep(new T.BoxGeometry(w, h, d)), m); q.position.set(x, y, z); q.castShadow = !low; g.add(q); return q; };
      b(0.95, 0.15, 0.15, 0, 0, 0, body); b(0.26, 0.035, 1.35, 0.08, 0.06, 0, body); b(0.15, 0.03, 0.48, -0.42, 0.04, 0, body); b(0.17, 0.22, 0.03, -0.42, 0.13, 0, mark);
      b(0.265, 0.04, 0.16, 0.08, 0.062, 0.5, mark); b(0.265, 0.04, 0.16, 0.08, 0.062, -0.5, mark); b(0.2, 0.09, 0.1, 0.12, 0.11, 0, mark);
      const prop = b(0.02, 0.42, 0.05, 0.5, 0, 0, shellMat), across = v.dir === 'h', cx = originX(side) + n / 2;
      if (!across) g.rotation.y = Math.PI / 2;   // up the column, away from the camera
      fly(secs, (u, dt) => {
        const d = (u - 0.5) * (n + 7);
        g.position.set(across ? cx + d : X(side, v.i), 1.5 + 0.12 * Math.sin(u * 9), across ? Z(v.i) : -d); g.rotation.x = across ? 0.08 * Math.sin(u * 7) : 0; prop.rotation.x += dt * 40;
      }, () => scene.remove(g));
      add(g);
    }
    function sweep(side, r, c, secs) {   // sonar: rings spreading over the 3×3
      for (let k = 0; k < 3; k++) {
        const mat = new T.MeshBasicMaterial({ color: 0x8fe9ff, transparent: true, opacity: 0, depthWrite: false, toneMapped: false }), geo = new T.RingGeometry(0.9, 1, 56).rotateX(-Math.PI / 2), m = new T.Mesh(geo, mat);
        m.position.set(X(side, c), 0.06, Z(r)); m.renderOrder = 4;
        fly(secs * 0.62, (u) => { m.scale.setScalar(0.1 + 1.6 * u); mat.opacity = 0.95 * (1 - u); }, () => { scene.remove(m); mat.dispose(); geo.dispose(); }, k * secs * 0.19);
        add(m);
      }
    }
    function torpedo(side, cells, secs) {
      const pts = cells.map(([r, c]) => [X(side, c), Z(r)]), a = pts[0], b = pts[pts.length - 1], across = a[1] === b[1];
      const from = across ? [originX(side) - 1.2, a[1]] : [a[0], n / 2 + 1.2], to = across ? [b[0], b[1]] : [a[0], a[1]];
      const m = new T.Mesh(keep(new T.CylinderGeometry(0.07, 0.07, 0.6, 10)), shellMat); m.rotation.z = across ? Math.PI / 2 : 0; m.rotation.x = across ? 0 : Math.PI / 2;
      fly(secs, (u) => { const e = u * u * 0.35 + u * 0.65; m.position.set(from[0] + (to[0] - from[0]) * e, 0.0, from[1] + (to[1] - from[1]) * e); puff(m.position.x, 0.04, m.position.z, 2, 'foam'); }, () => scene.remove(m));
      add(m);
    }
    function launch(v, side, secs) {
      const cells = v.cells.map(([r, c]) => r * n + c);
      if (cells.length) { fire = [{ side, cells }]; paintTints(); }
      if (still()) return;
      if (v.kind === 'shot') { const [x, z] = spot(side, cells[0]); shell(muzzle(side), x, z, secs, 0); }
      else if (v.kind === 'broadside') { const m = muzzle(side); cells.forEach((i, k) => { const [x, z] = spot(side, i); shell([m[0] + (k - 1.5) * 0.25, m[1], m[2]], x, z, secs, k * 0.06); }); }
      else if (v.kind === 'torpedo' && cells.length) torpedo(side, v.cells, secs);
      else if (v.kind === 'sonar') sweep(side, v.r, v.c, secs);
      else if (v.kind === 'scout') plane(side, v, secs);
      wake();
    }
    function impact(v, side) {
      fire = []; paintTints();
      for (const [r, c, res] of v.cells) {
        const x = X(side, c), z = Z(r);
        if (res === 'miss') { puff(x, 0.05, z, 26, 'spray'); puff(x, 0.04, z, 9, 'foam'); }
        else { puff(x, 0.25, z, 22, 'fire'); puff(x, 0.25, z, 14, 'ember'); puff(x, 0.3, z, 10, 'smoke'); GL3.shake(camera, res === 'sunk' ? 0.5 : 0.3); }
      }
      if (v.sunk) for (const f of fleet.values()) if (f.side === side && f.sinking && f.sinking < 0.05)
        for (let k = 0; k < f.size; k++) { const d = k - (f.size - 1) / 2; fly(0.01, () => {}, () => { const x = f.x + (f.yaw ? 0 : d), z = f.z + (f.yaw ? d : 0); puff(x, 0.25, z, 12, 'fire'); puff(x, 0.3, z, 7, 'smoke'); puff(x, 0.05, z, 6, 'spray'); }, 0.12 + 0.14 * k); }
      wake();
    }

    // corner buoys in each player's colour, bobbing
    const buoys = [], buoyGeo = keep(new T.CylinderGeometry(0.05, 0.2, 0.42, 12)), buoyMats = {};
    function placeBuoys() {
      for (const side of ['enemy', 'mine']) {
        buoyMats[side] ||= keep(new T.MeshStandardMaterial({ roughness: 0.45 }));
        for (const [x, z] of [[0, 0], [n, 0], [0, n], [n, n]]) { const m = new T.Mesh(buoyGeo, buoyMats[side]); m.castShadow = !low; m.userData.at = [originX(side) + x, z - n / 2]; scene.add(m); buoys.push(m); }
      }
    }

    // ---------- the camera: far enough back to frame one sea, or both
    const views = {}, cam = { x: 0, y: 20, z: 10, tx: 0, tz: 0 }, probe = new T.PerspectiveCamera(24, 1, 0.5, 400);
    function frameView(what) {
      const tilt = (both ? 72 : 73) * Math.PI / 180, x0 = what === 'mine' ? originX('mine') : originX('enemy'), x1 = (what === 'enemy' ? originX('enemy') : originX('mine')) + n;
      const cx = (x0 + x1) / 2 - 0.2, h = n / 2, corners = [[x0 - 0.62, -h - 0.72], [x1 + 0.22, -h - 0.72], [x0 - 0.62, h + 0.25], [x1 + 0.22, h + 0.25]];
      probe.aspect = camera.aspect; probe.updateProjectionMatrix();
      let lo = 8, hi = 170, tz = 0;
      for (let k = 0; k < 26; k++) {
        const d = (lo + hi) / 2;
        let top, bottom, wide;
        for (let j = 0; j < 4; j++) {   // slide the target until the sea sits in the middle
          probe.position.set(cx, d * Math.sin(tilt), tz + d * Math.cos(tilt)); probe.lookAt(cx, 0, tz); probe.updateMatrixWorld();
          top = -9; bottom = 9; wide = 0;
          for (const [x, z] of corners) { V1.set(x, 0, z).project(probe); top = Math.max(top, V1.y); bottom = Math.min(bottom, V1.y); wide = Math.max(wide, Math.abs(V1.x)); }
          tz -= (top + bottom) / 2 * d * Math.tan(probe.fov * Math.PI / 360) / Math.sin(tilt);
        }
        if (Math.max(wide, top, -bottom) > 0.985) lo = d; else hi = d;
      }
      return { x: cx, y: hi * Math.sin(tilt), z: tz + hi * Math.cos(tilt), tx: cx, tz };
    }
    function resize() {
      const w = stage.clientWidth, h = stage.clientHeight;
      if (!w || !h || !n) return;
      renderer.setSize(w, h, false);
      canvas.style.width = '100%'; canvas.style.height = '100%';
      camera.aspect = w / h; camera.updateProjectionMatrix();
      both = isWide() && !state?.placing;
      pMat.uniforms.uH.value = canvas.height / (2 * Math.tan(camera.fov * Math.PI / 360));
      for (const k of ['enemy', 'mine', 'both']) views[k] = frameView(k);
      Object.assign(cam, views[both ? 'both' : focusOn]);
      wake();
    }
    // both seas only where their squares stay big enough to tap (a phone on its side shows one)
    const isWide = () => stage.clientWidth / Math.max(1, stage.clientHeight) > 1.45 && stage.clientWidth / (2 * (n || 10) + 4) > 27;
    function focus(side) { focusOn = side; if (still() && views[side]) Object.assign(cam, views[both ? 'both' : side]); wake(); }
    const ro = new ResizeObserver(() => { if (!dead) resize(); });
    ro.observe(stage);

    // ---------- taps and drags: the square under the pointer
    const ray = new T.Raycaster(), plane0 = new T.Plane(new T.Vector3(0, 1, 0), -DECK), ndc = new T.Vector2(), hit = new T.Vector3();
    function pickAt(e) {
      const b = canvas.getBoundingClientRect();
      ndc.set((e.clientX - b.left) / b.width * 2 - 1, 1 - (e.clientY - b.top) / b.height * 2);
      ray.setFromCamera(ndc, camera);
      if (!ray.ray.intersectPlane(plane0, hit)) return null;
      const side = hit.x < 0 ? 'enemy' : 'mine', c = Math.floor(hit.x - originX(side)), r = Math.floor(hit.z + n / 2);
      return r >= 0 && c >= 0 && r < n && c < n ? { side, i: r * n + c } : null;
    }
    let press = null;
    canvas.addEventListener('pointerdown', (e) => {
      if (press) return;
      const p = pickAt(e);
      press = { id: e.pointerId, p, x: e.clientX, y: e.clientY, drag: !!p && !!on.down(p.side, p.i, e.pointerType) };
      if (press.drag) try { canvas.setPointerCapture(e.pointerId); } catch {}
    });
    canvas.addEventListener('pointermove', (e) => {
      const p = pickAt(e);
      if (press?.drag && press.id === e.pointerId) { if (p) on.drag(p.side, p.i); return; }
      if (e.pointerType === 'mouse') { on.hover(p?.side, p ? p.i : -1); canvas.style.cursor = p ? (p.side === 'enemy' ? 'crosshair' : state?.placing ? 'grab' : 'default') : 'default'; }
    });
    const release = (e) => {
      if (!press || press.id !== e.pointerId) return;
      const was = press; press = null; on.up();
      if (e.type === 'pointercancel') return;
      const p = pickAt(e), moved = Math.hypot(e.clientX - was.x, e.clientY - was.y) > 14;
      if (was.p && p && (was.drag || !moved)) on.tap(p.side, p.i, e.pointerType);
    };
    canvas.addEventListener('pointerup', release); canvas.addEventListener('pointercancel', release);
    canvas.addEventListener('pointerleave', (e) => { if (e.pointerType === 'mouse' && !press) on.hover(null, -1); });

    // ---------- the loop: full speed while something moves, fewer frames for the swell alone
    let last = 0, busyTill = 0;
    const wake = (ms = 700) => { busyTill = Math.max(busyTill, performance.now() + ms); };
    function frame(now) {
      raf = requestAnimationFrame(frame);
      if (!state || !stage.clientWidth) return;
      const busy = now < busyTill || flights.length || P.length || [...fleet.values()].some((f) => f.sinking), gap = busy ? 0 : still() ? 500 : low ? 66 : 32;
      if (now - last < gap - 4) return;
      const real = Math.min(0.3, (now - last) / 1000 || 0.016), dt = Math.min(0.05, real); last = now;   // the camera and shells keep to the clock on a slow device
      if (!still()) clock += dt;
      water.uniforms.uT.value = clock;
      for (const f of [...flights]) { f.t += real; if (f.t >= 0 && f.t < f.secs) f.tick(f.t / f.secs, dt); if (f.t >= f.secs) { flights.splice(flights.indexOf(f), 1); f.end?.(); } }
      drawShips(dt); drawMarks(); drawParticles(dt);
      for (const m of buoys) { const [x, z] = m.userData.at, w = swell(x, z); m.position.set(x, 0.12 + w.h, z); m.rotation.set(w.gz * 1.6, 0, -w.gx * 1.6); }
      tintMat.opacity = still() || !(aimCells.length || fire.length) ? 0.4 : 0.42 + 0.1 * Math.sin(now / 130);
      const want = views[both ? 'both' : focusOn];
      if (want) {
        const k = still() ? 1 : 1 - Math.exp(-real * 8);
        let far = 0;
        for (const a of ['x', 'y', 'z', 'tx', 'tz']) { cam[a] += (want[a] - cam[a]) * k; far = Math.max(far, Math.abs(want[a] - cam[a])); }
        if (far > 0.01) wake(100);
      }
      camera.position.set(cam.x, cam.y, cam.z); camera.lookAt(cam.tx, 0, cam.tz); GL3.tickShake(camera, dt);
      if (busy) renderer.render(scene, camera); else renderer.renderStill(scene, camera);
    }

    function sync(s) {
      const first = !state, was = state, resized = n !== s.n;
      state = s;
      if (resized) {
        n = s.n;
        for (const f of fleet.values()) scene.remove(f.root);
        fleet.clear();
        for (const side of ['enemy', 'mine']) { scrap(charts[side]); scene.add(charts[side] = chart(side)); }
        for (const m of buoys.splice(0)) scene.remove(m);
        placeBuoys();
      }
      for (const side of ['enemy', 'mine']) buoyMats[side].color.set(s.colours[side]);
      charts.enemy.visible = !s.placing; for (const m of buoys) m.visible = !s.placing || m.material !== buoyMats.enemy;
      syncShips('enemy'); syncShips('mine'); placeMarks(); placeTags(); paintTints();
      if (first || resized || was.placing !== s.placing) resize();
      wake();
    }
    function aim(cells, kind) { if (cells.join() === aimCells.join() && kind === aimKind) return; aimCells = cells; aimKind = kind; paintTints(); wake(300); }
    function dispose() {
      if (dead) return;
      dead = true; cancelAnimationFrame(raf); ro.disconnect();
      for (const c of Object.values(charts)) scrap(c);
      for (const m of tagTex.values()) { m.map.dispose(); m.dispose(); }
      scene.traverse((m) => { if (m.isInstancedMesh) m.dispose?.(); });
      for (const x of trash) x.dispose();
      stg.dispose(); renderer.dispose(); canvas.remove();
    }
    // where a square is on the page (the browser tests tap there)
    function point(side, i) {
      const [x, z] = spot(side, i), b = canvas.getBoundingClientRect();
      V1.set(x, DECK, z).project(camera);
      return { x: b.left + (V1.x + 1) / 2 * b.width, y: b.top + (1 - V1.y) / 2 * b.height };
    }
    raf = requestAnimationFrame(frame);
    return { sync, aim, launch, impact, focus, resize, dispose, point, wide: isWide, canvas, get fleet() { return fleet; }, info: () => ({ calls: renderer.info.render.calls, tris: renderer.info.render.triangles, geos: renderer.info.memory.geometries, tex: renderer.info.memory.textures, low, both, focusOn, settled: ['x', 'y', 'z', 'tz'].every((a) => Math.abs((views[both ? 'both' : focusOn]?.[a] ?? 1e9) - cam[a]) < 0.05) }) };
  }

  return { create };
})();
