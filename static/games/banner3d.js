// 3D field for UI.banner (Hidden Banner), drawn with three.js. It mirrors the flat board, which stays the source of
// truth (as Chess3D does): sync() copies each flat square's highlight classes onto a 3D tile, and a tap on a tile or a
// piece maps back to the same square index.
// Every kind has its own little model (dragon, giant, mounted knight, captain, guard, sapper, scout, assassin, snare,
// banner) on a plinth in its side's colour, with a rank badge over it. Every hidden enemy is the same cloaked figure,
// so a shape never gives a rank away. Fights play out on the board: the attacker charges, sparks fly, the loser topples.
const Banner3D = (() => {
  const GRASS = 0x6a9a50, GRASS2 = 0x5c8a45;
  const MARK = { sel: 0x2b8a3e, target: 0xffe066, hit: 0xff7a2e, last: 0xf2d38a, can: 0x9be07a, peek: 0x9b7bff, zone: 0x86b46e };

  function create(stage, onSquare, onLost) {
    const T = window.THREE;
    const renderer = GL3.renderer({ antialias: true }, { onLost, cap: Math.min(3, Math.max(1.5, window.devicePixelRatio || 1)) });
    if (!renderer) return null;
    stage.append(renderer.domElement);
    const scene = new T.Scene(), camera = new T.PerspectiveCamera(38, 1, 0.1, 400);
    const stg = GL3.stage(renderer, scene, {
      exposure: 1.05, still: true, hemi: [0xfff1dc, 0x2c3a24, 0.6],
      key: { i: 1.15, pos: [-8, 13, 7], area: 9, near: 1, far: 45, map: 2048 },
      sky: { top: 0x3b6fb0, horizon: 0xc9dcef, bottom: 0x7d9a6a, band: 0.12 }, fog: [0x9fb89a, 28, 70],
    });
    const low = stg.low;
    const rimLight = new T.DirectionalLight(0xbcd7ff, 0.55); rimLight.position.set(6, 6, -10); scene.add(rimLight);   // a cool light from behind outlines the pieces
    const fill = new T.DirectionalLight(0xffe2c0, 0.25); fill.position.set(8, 4, 8); scene.add(fill);

    // ---------- materials
    const mats = new Map();
    const mat = (color, o = {}) => {
      const key = String(color) + JSON.stringify(o);
      if (!mats.has(key)) mats.set(key, new T.MeshStandardMaterial({ color: new T.Color(color), roughness: 0.6, ...o }));
      return mats.get(key);
    };
    const M = {
      steel: mat('#b8c0c8', { metalness: 0.75, roughness: 0.3 }), gold: mat('#e6b53c', { metalness: 0.8, roughness: 0.3 }),
      wood: mat('#7a5230', { roughness: 0.8 }), skin: mat('#e4c19a'), dark: mat('#2a2630', { roughness: 0.85 }),
      stone: mat('#8f8b80', { roughness: 0.95 }), stone2: mat('#77736a', { roughness: 0.95 }), horse: mat('#6b4a32', { roughness: 0.7 }),
      cloak: mat('#2e2a38', { roughness: 0.9 }), leaf: mat('#3f7a3a', { roughness: 0.9 }), leaf2: mat('#4d8c3f', { roughness: 0.9 }),
      bark: mat('#5b4129', { roughness: 0.9 }), white: mat('#f4efe4'),
    };
    const side = (c) => mat(c, { roughness: 0.5 });
    const sideDark = (c) => { const k = 'd' + c; if (!mats.has(k)) { const m = new T.MeshStandardMaterial({ color: new T.Color(c).multiplyScalar(0.55), roughness: 0.6 }); mats.set(k, m); } return mats.get(k); };

    // ---------- shared geometry
    const G = {
      plinth: new T.LatheGeometry([[0, 0], [0.4, 0], [0.41, 0.03], [0.39, 0.06], [0.36, 0.08], [0.35, 0.11], [0, 0.11]].map(([x, y]) => new T.Vector2(x, y)), 40), rim: new T.TorusGeometry(0.37, 0.022, 8, 48),
      leg: new T.CylinderGeometry(0.055, 0.06, 0.26, 10), torso: new T.CylinderGeometry(0.11, 0.15, 0.32, 14),
      head: new T.SphereGeometry(0.095, 18, 12), helm: new T.SphereGeometry(0.105, 18, 10, 0, Math.PI * 2, 0, Math.PI / 2),
      arm: new T.CylinderGeometry(0.035, 0.035, 0.26, 8), ball: new T.SphereGeometry(0.05, 10, 8),
      robe: new T.ConeGeometry(0.22, 0.6, 20, 1, true), hood: new T.ConeGeometry(0.13, 0.26, 16),
    };
    const parts = [];   // one-off geometries made per model, disposed with the scene
    const geo = (g) => { parts.push(g); return g; };
    const mesh = (g, m, x = 0, y = 0, z = 0) => { const o = new T.Mesh(g, m); o.position.set(x, y, z); o.castShadow = true; return o; };

    // ---------- the field
    let rows = 0;
    const tiles = [], field = new T.Group(); scene.add(field);
    const tileGeo = new T.BoxGeometry(0.96, 0.1, 0.96);
    // a mottled grass texture, tinted per tile by the material colour
    const grassTex = (() => {
      const cv = document.createElement('canvas'); cv.width = cv.height = 128;
      const g = cv.getContext('2d');
      if (!g) return null;
      g.fillStyle = '#d8d8d8'; g.fillRect(0, 0, 128, 128);
      for (let k = 0; k < 900; k++) {
        const v = 170 + Math.floor(Math.random() * 85);
        g.fillStyle = `rgb(${v},${v},${v})`;
        const x = Math.random() * 128, y = Math.random() * 128;
        g.fillRect(x, y, 1 + Math.random() * 2, 2 + Math.random() * 4);
      }
      g.strokeStyle = 'rgba(0,0,0,.18)'; g.lineWidth = 3; g.strokeRect(1.5, 1.5, 125, 125);
      const t = new T.CanvasTexture(cv);
      t.anisotropy = renderer.capabilities.getMaxAnisotropy?.() || 1;
      return t;
    })();
    let cols = 8;
    function buildField(h, squares, w = 8) {
      if (rows === h && cols === w) return;
      rows = h; cols = w;
      requestAnimationFrame(resize);   // the home view fits the field
      tiles.forEach((t) => t.material.dispose()); marks.forEach((m) => m.material.dispose());   // #1490 a rebuilt field frees the old per-square materials
      field.clear(); tiles.length = 0;
      const voidAt = (i) => squares[i]?.classList.contains('void');
      const W2 = w / 2, H2 = h / 2;
      // a wide meadow, a moat of still water round the plateau, and the earth plateau with stone kerbs
      const meadow = new T.Mesh(geo(new T.CircleGeometry(70, 56)), mat('#6f9358', { roughness: 1 }));
      meadow.rotation.x = -Math.PI / 2; meadow.position.y = -0.46; meadow.receiveShadow = true; field.add(meadow);
      const water = new T.Mesh(geo(new T.PlaneGeometry(w + 3.4, h + 3.4)), mat('#3d7fa8', { roughness: 0.08, metalness: 0.35, transparent: true, opacity: 0.88 }));
      water.rotation.x = -Math.PI / 2; water.position.y = -0.4; water.receiveShadow = true; field.add(water);
      const bank = mesh(geo(new T.BoxGeometry(w + 4.6, 0.12, h + 4.6)), mat('#8a7553', { roughness: 1 }), 0, -0.47, 0); bank.receiveShadow = true; field.add(bank);
      const earth = mat('#6b4a2e', { roughness: 0.95 });
      // the plateau follows the field's shape (a cross when the corners are cut off)
      const strips = [];
      for (let r = 0; r < h; r++) {
        let c0 = -1;
        for (let c = 0; c <= w; c++) {
          const on = c < w && !voidAt(r * w + c);
          if (on && c0 < 0) c0 = c;
          if (!on && c0 >= 0) { strips.push([r, c0, c - 1]); c0 = -1; }
        }
      }
      for (const [r, c0, c1] of strips) {
        const len = c1 - c0 + 1, cx = (c0 + c1) / 2 - (w - 1) / 2, z = r - (h - 1) / 2;
        const slab = mesh(geo(new T.BoxGeometry(len + 0.5, 0.5, 1.02)), earth, cx, -0.28, z); slab.receiveShadow = true; field.add(slab);
      }
      // stone kerbs along every outside edge of the field
      for (let i = 0; i < h * w; i++) {
        if (voidAt(i)) continue;
        const r = Math.floor(i / w), c = i % w;
        for (const [dr, dc] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
          const rr = r + dr, cc = c + dc;
          if (rr >= 0 && rr < h && cc >= 0 && cc < w && !voidAt(rr * w + cc)) continue;
          const x = c - (w - 1) / 2 + dc * 0.6, z = r - (h - 1) / 2 + dr * 0.6;
          const k = mesh(geo(new T.BoxGeometry(dc ? 0.22 : 1.0, 0.16 + ((i + dr * 3 + dc) % 3) * 0.04, dc ? 1.0 : 0.22)), (i + dr + dc) % 2 ? M.stone : M.stone2, x, 0.0, z);
          k.receiveShadow = true; field.add(k);
        }
      }
      for (let i = 0; i < h * w; i++) {
        const r = Math.floor(i / w), c = i % w;
        const tint = new T.Color((r + c) % 2 ? GRASS2 : GRASS).offsetHSL(((i * 7919) % 13 - 6) * 0.003, 0, ((i * 104729) % 11 - 5) * 0.006);
        const t = new T.Mesh(tileGeo, new T.MeshStandardMaterial({ color: tint, roughness: 0.95, map: grassTex }));
        t.userData.base = tint.getHex();
        t.position.set(c - (w - 1) / 2, -0.05, r - (h - 1) / 2); t.receiveShadow = true; t.userData.i = i;
        t.visible = !voidAt(i);
        field.add(t); tiles.push(t);
      }
      // the ruined keep: broken walls, a standing column and rubble
      squares.forEach((q, i) => {
        if (!q.classList.contains('ruin')) return;
        const p = tiles[i].position, n = (i * 37) % 7;
        const wall = mesh(geo(new T.BoxGeometry(0.92, 0.35 + n * 0.12, 0.92)), n % 2 ? M.stone : M.stone2, p.x, 0.15 + n * 0.06, p.z);
        wall.receiveShadow = true; field.add(wall);
        for (let k = 0; k < 3; k++) {
          const b = mesh(geo(new T.BoxGeometry(0.18, 0.12, 0.14)), M.stone, p.x + ((k * 29 + i) % 5 - 2) * 0.17, 0.42 + n * 0.12, p.z + ((k * 17 + i) % 5 - 2) * 0.17);
          b.rotation.y = k + i; field.add(b);
        }
        const col = mesh(geo(new T.CylinderGeometry(0.12, 0.14, 0.6 + (n % 3) * 0.35, 14)), M.white, p.x + 0.26, 0.55 + n * 0.1, p.z - 0.26);
        field.add(col);
        const vine = mesh(geo(new T.TorusGeometry(0.15, 0.03, 6, 14)), M.leaf2, p.x + 0.26, 0.45, p.z - 0.26); vine.rotation.x = Math.PI / 2; field.add(vine);
        // #719: moss on the broken stones and a crenellated top edge, so a ruin never looks like open ground
        const moss = mesh(geo(new T.CylinderGeometry(0.3, 0.34, 0.04, 10)), mat('#4e6b34', { roughness: 1 }), p.x - 0.12, 0.33 + n * 0.12 + 0.02, p.z + 0.1);
        moss.scale.set(1, 1, 0.7); field.add(moss);
        for (let k = 0; k < 3; k++) field.add(mesh(geo(new T.BoxGeometry(0.2, 0.14, 0.2)), M.stone2, p.x - 0.3 + k * 0.3, 0.38 + n * 0.12, p.z - 0.36));
      });
      // trees, rocks, grass tufts and flowers round the moat (fixed places, so the scene is the same each time)
      const trunk = geo(new T.CylinderGeometry(0.08, 0.12, 0.6, 8)), crown = geo(new T.ConeGeometry(0.55, 1.3, 10)), crown2 = geo(new T.IcosahedronGeometry(0.55, 1));
      const rock = geo(new T.DodecahedronGeometry(0.35, 0));
      const clearX = W2 + 2.6, clearZ = H2 + 2.6;
      for (let k = 0; k < (low ? 26 : 56); k++) {
        const a = k * 2.399, rad = Math.max(W2, H2) + 3 + ((k * 53) % 13) * 0.9;
        const x = Math.cos(a) * rad, z = Math.sin(a) * rad * 1.08;
        if (Math.abs(x) < clearX && Math.abs(z) < clearZ) continue;
        const t = new T.Group();
        t.add(mesh(trunk, M.bark, 0, 0.3, 0));
        t.add(mesh(k % 3 ? crown : crown2, k % 2 ? M.leaf : M.leaf2, 0, k % 3 ? 1.1 : 1.0, 0));
        if (k % 3) t.add(mesh(geo(new T.ConeGeometry(0.42, 0.9, 10)), k % 2 ? M.leaf2 : M.leaf, 0, 1.6, 0));
        const s = 0.8 + ((k * 31) % 7) * 0.14;
        t.scale.set(s, s, s); t.position.set(x, -0.46, z); t.rotation.y = k; field.add(t);
        if (k % 4 === 0) { const r = mesh(rock, M.stone2, x + 0.9, -0.36, z - 0.6); r.rotation.set(k, k * 2, 0); field.add(r); }
      }
      if (!low) {
        const tuft = geo(new T.ConeGeometry(0.05, 0.22, 4)), petal = geo(new T.SphereGeometry(0.05, 6, 4));
        const tufts = new T.InstancedMesh(tuft, M.leaf2, 400), blooms = new T.InstancedMesh(petal, mat('#ffffff', { roughness: 0.7 }), 120);
        const m4 = new T.Matrix4(), col = new T.Color();
        let n = 0, f = 0;
        for (let k = 0; n < 400 || f < 120; k++) {
          const x = Math.sin(k * 12.9898) * 43758.5453 % 1 * 30, z = Math.sin(k * 78.233) * 12345.678 % 1 * 30;
          if (Math.abs(x) < clearX - 0.4 && Math.abs(z) < clearZ - 0.4) continue;
          if (n < 400) { m4.makeRotationY(k); m4.setPosition(x, -0.35, z); tufts.setMatrixAt(n++, m4); }
          else if (f < 120) { m4.makeTranslation(x, -0.4, z); blooms.setMatrixAt(f, m4); blooms.setColorAt?.(f, col.setHSL(((k * 37) % 100) / 100, 0.7, 0.65)); f++; }
          if (k > 4000) break;
        }
        tufts.count = n; blooms.count = f;
        field.add(tufts, blooms);
      }
      // far hills and a few clouds
      const hill = geo(new T.SphereGeometry(1, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2));
      for (let k = 0; k < 10; k++) {
        const a = (k / 10) * Math.PI * 2 + 0.3, d = 52 + (k % 3) * 6;
        const m = mesh(hill, k % 2 ? mat('#7c9a6a', { roughness: 1 }) : mat('#6d8c5f', { roughness: 1 }), Math.cos(a) * d, -0.5, Math.sin(a) * d);
        m.scale.set(10 + (k % 4) * 4, 4 + (k % 3) * 3, 8 + (k % 5) * 2); m.castShadow = false; field.add(m);
      }
      const puff = geo(new T.SphereGeometry(1, 12, 8)), cloud = new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.85, fog: false });
      for (let k = 0; k < 7; k++) {
        const g = new T.Group(), a = k * 0.9 + 0.5, d = 30 + (k % 3) * 10;
        for (let j = 0; j < 4; j++) { const p = new T.Mesh(puff, cloud); p.position.set(j * 1.6 - 2.4, (j % 2) * 0.6, (j % 3) * 0.5); p.scale.setScalar(1.2 + (j % 2) * 0.7); g.add(p); }
        g.position.set(Math.cos(a) * d, 14 + (k % 3) * 3, Math.sin(a) * d - 10); g.scale.setScalar(1.4); field.add(g);
      }
      // markers: a glowing ring on each square a selected piece can reach (they pulse while shown)
      marks.length = 0;
      const ringG = geo(new T.RingGeometry(0.2, 0.32, 32));
      for (let i = 0; i < h * w; i++) {
        const m = new T.Mesh(ringG, new T.MeshBasicMaterial({ color: 0xffe066, transparent: true, opacity: 0.9, depthWrite: false }));
        m.rotation.x = -Math.PI / 2; m.position.set(tiles[i].position.x, 0.02, tiles[i].position.z); m.visible = false; m.renderOrder = 2;
        field.add(m); marks.push(m);
      }
    }
    const marks = [];

    // ---------- the pieces
    function person(o) {   // legs, body, arms, head; o.body: the tunic material
      const g = new T.Group();
      g.add(mesh(G.leg, M.dark, -0.06, 0.23, 0), mesh(G.leg, M.dark, 0.06, 0.23, 0));
      const t = mesh(G.torso, o.body, 0, 0.52, 0); g.add(t);
      const la = mesh(G.arm, o.body, -0.17, 0.53, 0), ra = mesh(G.arm, o.body, 0.17, 0.53, 0);
      la.rotation.z = 0.25; ra.rotation.z = -0.25; g.add(la, ra);
      g.add(mesh(G.head, M.skin, 0, 0.78, 0));
      return g;
    }
    const KIND = {
      G(c) {   // guard: helmet and a big round shield
        const g = person({ body: side(c) });
        g.add(mesh(G.helm, M.steel, 0, 0.8, 0));
        const sh = mesh(geo(new T.CylinderGeometry(0.17, 0.17, 0.04, 24)), side(c), 0, 0.5, 0.16); sh.rotation.x = Math.PI / 2; g.add(sh);
        g.add(mesh(geo(new T.CylinderGeometry(0.05, 0.05, 0.05, 12)), M.steel, 0, 0.5, 0.19).rotateX(Math.PI / 2));
        return g;
      },
      P(c) {   // captain: plumed helmet, cape, raised sword
        const g = person({ body: side(c) });
        g.add(mesh(G.helm, M.gold, 0, 0.8, 0), mesh(G.ball, mat('#e0313f'), 0, 0.93, 0));
        const cape = mesh(geo(new T.ConeGeometry(0.2, 0.5, 16, 1, true, Math.PI * 0.6, Math.PI * 0.8)), sideDark(c), 0, 0.48, 0); g.add(cape);
        const sword = mesh(geo(new T.BoxGeometry(0.03, 0.42, 0.015)), M.steel, 0.24, 0.8, 0.02); sword.rotation.z = -0.3; g.add(sword);
        return g;
      },
      M(c) {   // sapper: cap and a pickaxe on the shoulder
        const g = person({ body: side(c) });
        g.add(mesh(G.helm, M.wood, 0, 0.8, 0));
        const pick = new T.Group();
        pick.add(mesh(geo(new T.CylinderGeometry(0.018, 0.018, 0.5, 6)), M.wood, 0, 0, 0));
        const head = mesh(geo(new T.TorusGeometry(0.13, 0.022, 6, 12, Math.PI)), M.steel, 0, 0.24, 0); pick.add(head);
        pick.position.set(0.2, 0.72, -0.04); pick.rotation.z = -0.6; g.add(pick);
        return g;
      },
      C(c) {   // scout: slim, hooded, a bow
        const g = person({ body: side(c) });
        g.scale.set(0.9, 1, 0.9);
        g.add(mesh(G.hood, sideDark(c), 0, 0.88, 0));
        const bow = mesh(geo(new T.TorusGeometry(0.2, 0.015, 6, 20, Math.PI)), M.wood, -0.2, 0.55, 0.05); bow.rotation.z = Math.PI / 2; g.add(bow);
        return g;
      },
      A(c) {   // assassin: dark robe and hood, a dagger
        const g = new T.Group();
        g.add(mesh(G.robe, M.cloak, 0, 0.4, 0), mesh(geo(new T.TorusGeometry(0.14, 0.03, 6, 20)), side(c), 0, 0.5, 0).rotateX(Math.PI / 2));
        g.add(mesh(G.head, M.skin, 0, 0.76, 0), mesh(geo(new T.ConeGeometry(0.12, 0.3, 14)), M.cloak, 0, 0.86, 0));
        const d = mesh(geo(new T.ConeGeometry(0.025, 0.22, 6)), M.steel, 0.17, 0.48, 0.08); d.rotation.x = 0.9; g.add(d);
        return g;
      },
      K(c) {   // knight: a horse in the side's colours, a rider with a lance
        const g = new T.Group();
        const body = mesh(geo(T.CapsuleGeometry ? new T.CapsuleGeometry(0.13, 0.32, 6, 12) : new T.CylinderGeometry(0.13, 0.13, 0.5, 12)), M.horse, 0, 0.36, 0);
        body.rotation.x = Math.PI / 2; g.add(body);
        for (const [x, z] of [[-0.08, 0.16], [0.08, 0.16], [-0.08, -0.16], [0.08, -0.16]]) g.add(mesh(G.leg, M.horse, x, 0.14, z));
        const neck = mesh(geo(new T.CylinderGeometry(0.06, 0.09, 0.28, 10)), M.horse, 0, 0.5, 0.22); neck.rotation.x = 0.6; g.add(neck);
        const head = mesh(geo(new T.BoxGeometry(0.1, 0.1, 0.22)), M.horse, 0, 0.62, 0.32); head.rotation.x = 0.3; g.add(head);
        g.add(mesh(geo(new T.BoxGeometry(0.3, 0.1, 0.36)), side(c), 0, 0.42, 0));   // caparison
        const rider = person({ body: side(c) }); rider.add(mesh(G.helm, M.steel, 0, 0.8, 0));
        rider.scale.setScalar(0.62); rider.position.set(0, 0.3, -0.02); g.add(rider);
        const lance = mesh(geo(new T.ConeGeometry(0.03, 0.7, 8)), M.wood, 0.14, 0.62, 0.2); lance.rotation.x = 1.25; g.add(lance);
        return g;
      },
      T(c) {   // giant: a hulking stone figure with a club
        const g = new T.Group();
        g.add(mesh(geo(new T.BoxGeometry(0.1, 0.3, 0.12)), M.stone2, -0.09, 0.2, 0), mesh(geo(new T.BoxGeometry(0.1, 0.3, 0.12)), M.stone2, 0.09, 0.2, 0));
        g.add(mesh(geo(new T.BoxGeometry(0.38, 0.4, 0.24)), M.stone, 0, 0.56, 0));
        g.add(mesh(geo(new T.BoxGeometry(0.36, 0.08, 0.26)), side(c), 0, 0.42, 0));   // a belt in the side's colour
        g.add(mesh(geo(new T.BoxGeometry(0.18, 0.17, 0.18)), M.stone, 0, 0.86, 0.02));
        const la = mesh(geo(new T.BoxGeometry(0.1, 0.36, 0.1)), M.stone2, -0.25, 0.5, 0); la.rotation.z = 0.15; g.add(la);
        const club = mesh(geo(new T.CylinderGeometry(0.07, 0.03, 0.5, 8)), M.wood, 0.28, 0.62, 0.05); club.rotation.z = -0.5; g.add(club);
        g.scale.setScalar(1.12);
        return g;
      },
      D(c) {   // dragon: scaled body, long neck, horned head, wings, tail
        const g = new T.Group(), skin = side(c), belly = sideDark(c);
        const body = mesh(geo(new T.SphereGeometry(0.2, 18, 12)), skin, 0, 0.34, -0.02); body.scale.set(1, 0.85, 1.35); g.add(body);
        for (const [x, z] of [[-0.12, 0.12], [0.12, 0.12], [-0.12, -0.14], [0.12, -0.14]]) g.add(mesh(G.leg, belly, x, 0.13, z));
        const neck = mesh(geo(new T.CylinderGeometry(0.06, 0.1, 0.36, 10)), skin, 0, 0.56, 0.17); neck.rotation.x = 0.55; g.add(neck);
        const head = mesh(geo(new T.BoxGeometry(0.14, 0.12, 0.24)), skin, 0, 0.74, 0.3); g.add(head);
        for (const x of [-0.04, 0.04]) { const h = mesh(geo(new T.ConeGeometry(0.02, 0.12, 6)), M.white, x, 0.84, 0.24); h.rotation.x = -0.5; g.add(h); }
        const eye = geo(new T.SphereGeometry(0.022, 8, 6)), eyeMat = mat('#ffd23f', { emissive: '#ff9a00', emissiveIntensity: 0.8 });
        for (const x of [-0.05, 0.05]) g.add(mesh(eye, eyeMat, x, 0.77, 0.4));
        const wing = new T.Shape(); wing.moveTo(0, 0); wing.lineTo(0.48, 0.3); wing.lineTo(0.4, 0.05); wing.lineTo(0.3, 0.1); wing.lineTo(0.22, -0.05); wing.lineTo(0.12, 0.02); wing.lineTo(0, -0.1);
        const wg = geo(new T.ShapeGeometry(wing)), wm = mat(new T.Color(c).getStyle(), { side: T.DoubleSide, roughness: 0.7, transparent: true, opacity: 0.92 });
        for (const s of [-1, 1]) {
          const w = mesh(wg, wm, s * 0.08, 0.46, -0.04); w.rotation.set(-0.3, s > 0 ? -0.35 : Math.PI + 0.35, s * 0.15); w.name = s > 0 ? 'wingR' : 'wingL'; g.add(w);
        }
        const tail = mesh(geo(new T.ConeGeometry(0.07, 0.42, 10)), skin, 0, 0.22, -0.36); tail.rotation.x = -1.9; g.add(tail);
        g.scale.setScalar(1.12);
        return g;
      },
      S(c) {   // snare: an iron ring of spikes with open jaws
        const g = new T.Group();
        g.add(mesh(geo(new T.CylinderGeometry(0.26, 0.28, 0.05, 20)), M.dark, 0, 0.12, 0));
        const spike = geo(new T.ConeGeometry(0.035, 0.18, 6));
        for (let k = 0; k < 10; k++) { const a = (k / 10) * Math.PI * 2; g.add(mesh(spike, M.steel, Math.cos(a) * 0.22, 0.22, Math.sin(a) * 0.22)); }
        for (const s of [-1, 1]) { const j = mesh(geo(new T.TorusGeometry(0.16, 0.025, 6, 16, Math.PI)), M.steel, 0, 0.16, 0); j.rotation.set(s * 0.7, 0, 0); g.add(j); }
        g.add(mesh(geo(new T.TorusGeometry(0.27, 0.02, 6, 24)), side(c), 0, 0.15, 0).rotateX(Math.PI / 2));
        return g;
      },
      B(c) {   // banner: a pole with a waving flag in the side's colour, a gold finial
        const g = new T.Group();
        g.add(mesh(geo(new T.CylinderGeometry(0.025, 0.03, 1.1, 8)), M.wood, -0.12, 0.6, 0), mesh(G.ball, M.gold, -0.12, 1.17, 0));
        const flagGeo = geo(new T.PlaneGeometry(0.46, 0.3, 10, 1)), pa = flagGeo.attributes.position;
        for (let k = 0; k < pa.count; k++) { const x = pa.getX(k); pa.setZ(k, Math.sin((x + 0.23) * 9) * 0.04 * (x + 0.23) * 3); }
        flagGeo.computeVertexNormals();
        const flag = mesh(flagGeo, mat(new T.Color(c).getStyle(), { side: T.DoubleSide, roughness: 0.8 }), 0.12, 0.98, 0);
        flag.name = 'flag'; g.add(flag);   // #722: it ripples while idle
        g.add(mesh(geo(new T.CylinderGeometry(0.12, 0.16, 0.12, 12)), M.stone, -0.12, 0.12, 0));
        return g;
      },
    };
    function shrouded(c) {   // every hidden enemy: the same cloaked figure, a sash in its side's colour
      const g = new T.Group();
      const sash = mesh(geo(new T.TorusGeometry(0.17, 0.028, 6, 22)), side(c), 0, 0.36, 0); sash.rotation.x = Math.PI / 2 - 0.25; g.add(sash);
      g.add(mesh(G.robe, M.cloak, 0, 0.42, 0), mesh(geo(new T.SphereGeometry(0.11, 14, 10)), M.cloak, 0, 0.76, 0), mesh(G.hood, M.cloak, 0, 0.88, -0.02));
      g.add(mesh(geo(new T.SphereGeometry(0.06, 10, 8)), mat('#0c0a10'), 0, 0.75, 0.06));
      return g;
    }
    // badges: rank (or ❔) on a disc that always faces the camera
    const badgeCache = new Map();
    function badge(text, color, dim) {
      const key = `${text}|${color}|${dim}`;
      if (!badgeCache.has(key)) {
        const cv = document.createElement('canvas'); cv.width = cv.height = 128;
        const g = cv.getContext('2d');
        let m = null;
        if (g) {
          g.scale(2, 2);
          g.beginPath(); g.arc(32, 32, 28, 0, Math.PI * 2);
          g.fillStyle = dim ? '#2b2733' : '#fbf6ea'; g.fill(); g.lineWidth = 6; g.strokeStyle = color; g.stroke();
          g.fillStyle = dim ? '#d9d2ff' : '#1d1a22'; g.font = `bold ${text.length > 1 ? 30 : 36}px sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle';
          g.fillText(text, 32, 34);
          m = new T.SpriteMaterial({ map: new T.CanvasTexture(cv), depthWrite: false });
        }
        badgeCache.set(key, m);
      }
      const m = badgeCache.get(key);
      if (!m) return null;
      const s = new T.Sprite(m); s.scale.set(0.3, 0.3, 1);
      return s;
    }
    const RANK = { D: '8', T: '7', K: '6', P: '5', G: '4', M: '3', C: '2', A: '1', S: '🪤', B: '🚩' };
    // #723: each kind (in each colour) is built once; pieces are clones sharing its geometry and materials
    const models = new Map();
    function modelFor(kind, color) {
      const key = `${kind || '?'}|${color}`;
      if (!models.has(key)) models.set(key, kind ? KIND[kind](color) : shrouded(color));
      return models.get(key).clone(true);
    }
    function piece(p, facing) {
      const g = new T.Group();
      const plinth = mesh(G.plinth, mat(p.color, { roughness: 0.35, metalness: 0.25 }), 0, 0, 0); g.add(plinth);
      const rim = new T.Mesh(G.rim, M.gold); rim.rotation.x = Math.PI / 2; rim.position.y = 0.1; g.add(rim);
      const model = modelFor(p.kind, p.color);
      model.position.y = 0.1; model.rotation.y = facing; g.add(model);
      const top = p.kind === 'B' ? 1.45 : p.kind === 'D' || p.kind === 'T' ? 1.25 : p.kind === 'S' ? 0.6 : 1.18;
      const b = p.kind ? (p.kind === 'S' || p.kind === 'B' ? null : badge(RANK[p.kind], p.color, false)) : badge('?', p.color, true);
      if (b) { b.position.y = top; g.add(b); }
      if (p.peek) {
        const r = new T.Mesh(G.rim, mat('#9b7bff', { emissive: '#6b4bff', emissiveIntensity: 0.8 })); r.rotation.x = Math.PI / 2; r.position.y = 0.14; r.scale.setScalar(1.12); g.add(r);
        const eye = badge('🔭', '#9b7bff', true);   // #727: a floating spyglass over a piece only you have looked at
        if (eye) { eye.position.set(0.28, top + 0.1, 0); eye.scale.setScalar(0.24); g.add(eye); }
      } else if (p.far) {   // #1485 a scout deduced from a long run (never revealed): a dash badge, not a plain scout
        const dash = badge('💨', p.color, true);
        if (dash) { dash.position.set(0.28, top + 0.08, 0); dash.scale.setScalar(0.22); g.add(dash); }
      } else if (!p.kind && p.moved) {   // #726: a hidden enemy that has moved (so it isn't a snare or the banner)
        const foot = badge('👣', p.color, true);
        if (foot) { foot.position.set(0.28, top + 0.08, 0); foot.scale.setScalar(0.22); g.add(foot); }
      }
      g.userData.model = model;
      return g;
    }

    // ---------- camera: orbit round the field
    const HOME = { yaw: 0, pitch: 1.0, dist: 13, tx: 0, tz: 1.0 };
    let { yaw, pitch, dist, tx, tz } = HOME, raf = 0, dirty = true, lastT = 0, lightDirty = true;
    const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
    function place() {
      pitch = clamp(pitch, 0.3, 1.45); dist = clamp(dist, 5, 28);
      tx = clamp(tx, -4.5, 4.5); tz = clamp(tz, -6, 6);
      camera.position.set(tx + Math.sin(yaw) * dist * Math.cos(pitch), dist * Math.sin(pitch), tz + Math.cos(yaw) * dist * Math.cos(pitch));
      camera.lookAt(tx, 0, tz - 0.6);
      stg.follow(camera);
    }
    const redraw = () => { dirty = true; lightDirty = true; kick(); };
    function reset() { ({ yaw, pitch, dist, tx, tz } = HOME); zoomTo = dist; redraw(); }
    // zoom eases towards its target, so a pinch's uneven touch events still give a smooth zoom
    let zoomTo = dist;
    const zoom = (f) => { zoomTo = clamp(zoomTo * f, 5, 28); kick(); };
    function pan(dx, dy) {
      const k = (dist / (stage.clientHeight || 300)) * 0.9;
      tx -= (Math.cos(yaw) * dx + Math.sin(yaw) * dy) * k;
      tz -= (-Math.sin(yaw) * dx + Math.cos(yaw) * dy) * k;
      redraw();
    }
    function resize() {
      const w = stage.clientWidth || 300, h = stage.clientHeight || 300;
      renderer.setSize(w, h, false); camera.aspect = w / h;
      camera.fov = Math.max(36, (2 * Math.atan(Math.tan((24 * Math.PI) / 180) / camera.aspect) * 180) / Math.PI);
      camera.updateProjectionMatrix();
      // the home view fits the field's width (9 units with the kerbs) or its depth, whichever is tighter
      const hf = Math.tan((camera.fov * Math.PI) / 360), wf = hf * camera.aspect;
      const fit = Math.max((cols / 2 + 1.4) / wf, ((rows || 10) / 2 + 1.1) * 0.9 / hf);
      const was = HOME.dist; HOME.dist = Math.min(24, Math.max(8, fit));
      if (Math.abs(dist - was) < 0.01) dist = zoomTo = HOME.dist;
      redraw();
    }

    // ---------- animations: each {start, dur, step(t), done()}; the loop runs only while one is going
    let anims = [], waving = [];
    const fx = new T.Group(); scene.add(fx);
    function frameLoop(now) {
      raf = 0;
      const dt = lastT ? Math.min(0.05, (now - lastT) / 1000) : 0.016;
      lastT = now;
      const zooming = Math.abs(dist - zoomTo) > 0.004;
      if (zooming) { dist += (zoomTo - dist) * Math.min(1, dt * 16); if (Math.abs(dist - zoomTo) <= 0.004) dist = zoomTo; dirty = true; }
      if (anims.length) {
        anims = anims.filter((a) => {
          const t = Math.max(0, Math.min(1, (now - a.start) / a.dur));
          if (now >= a.start) a.step(t);
          if (t >= 1) { a.done?.(); return false; }
          return true;
        });
        dirty = true; lightDirty = true;
      }
      const shaking = camera.userData.shake;
      const pulsing = marks.some((m) => m.visible) || pieces.children.some((g) => g.userData.sel);
      if (pulsing && !low) {   // markers breathe and a selected piece bobs, at about 30 fps
        const k = 0.5 + 0.5 * Math.sin(now / 260);
        marks.forEach((m) => { if (m.visible) { m.material.opacity = 0.45 + 0.5 * k; m.scale.setScalar(0.9 + 0.2 * k); } });
        pieces.children.forEach((g) => { if (g.userData.sel && !anims.length) g.position.y = 0.12 + 0.06 * k; });
        if (now - (frameLoop.lastPulse || 0) > 33) { frameLoop.lastPulse = now; dirty = true; }
      }
      // #722: flags ripple and dragons beat their wings while idle (not on low graphics), at ~20 fps
      let idle = false;
      if (!low && !document.hidden) {
        const t = now / 1000;
        for (const o of waving) {   // #1482 only the flags and wings, found once per sync
          if (o.name === 'flag') { idle = true; o.rotation.y = 0.18 * Math.sin(t * 2.6 + o.id); o.scale.x = 1 + 0.04 * Math.sin(t * 5.1 + o.id); }
          else if (o.name === 'wingR' || o.name === 'wingL') { idle = true; const s = o.name === 'wingR' ? 1 : -1; o.rotation.z = s * (0.15 + 0.12 * Math.sin(t * 2.2 + (o.parent?.id || 0))); }
        }
        if (idle && now - (frameLoop.lastIdle || 0) > 50) { frameLoop.lastIdle = now; dirty = true; }
      }
      if (dirty || shaking) {
        place(); GL3.tickShake(camera, dt);
        if (lightDirty) { stg.relight(); lightDirty = false; }
        if (anims.length || camera.userData.shake || idle) renderer.render(scene, camera); else renderer.renderStill(scene, camera);   // still: full resolution
        dirty = false;
      }
      if (anims.length || camera.userData.shake || (pulsing && !low) || idle || Math.abs(dist - zoomTo) > 0.004) kick(); else lastT = 0;
    }
    const kick = () => { if (!raf) raf = requestAnimationFrame(frameLoop); };
    const ease = (t) => 1 - (1 - t) ** 3;
    function topple(g, at, dir = 1, heading = 0) {   // fall over (away from the blow), sink and fade away
      g.rotation.order = 'YXZ'; g.rotation.y = heading;
      g.userData.model.rotation.y -= heading;
      const own = [];
      g.traverse((m) => { if (m.material && !m.isSprite) { m.material = m.material.clone(); m.material.transparent = true; own.push(m.material); } });
      anims.push({ start: at, dur: 650, step(t) {
        g.rotation.x = dir * ease(t) * 1.45; g.position.y = -0.35 * t * t;
        g.traverse((m) => { if (m.material) m.material.opacity = 1 - t * t; });
      }, done() { g.parent?.remove(g); own.forEach((m) => m.dispose()); } });
    }
    // #1483 the effects share their geometry (made once); each burst still has its own fading material
    const fxGeo = new Map();
    const fxG = (key, make) => { if (!fxGeo.has(key)) fxGeo.set(key, make()); return fxGeo.get(key); };
    function dust(x, z) {
      if (low) return;
      const g1 = fxG('dust', () => new T.SphereGeometry(0.07, 8, 6)), mt = new T.MeshBasicMaterial({ color: 0xcdbb98, transparent: true, opacity: 0.6, depthWrite: false });
      const puffs = [];
      for (let k = 0; k < 7; k++) { const p = new T.Mesh(g1, mt); const a = (k / 7) * Math.PI * 2; p.userData.d = [Math.cos(a), Math.sin(a)]; p.position.set(x, 0.05, z); fx.add(p); puffs.push(p); }
      anims.push({ start: performance.now(), dur: 450, step(k) {
        puffs.forEach((p) => { p.position.set(x + p.userData.d[0] * 0.38 * ease(k), 0.05 + 0.12 * k, z + p.userData.d[1] * 0.38 * ease(k)); p.scale.setScalar(1 + k * 1.6); });
        mt.opacity = 0.6 * (1 - k);
      }, done() { puffs.forEach((p) => fx.remove(p)); mt.dispose(); } });
    }
    // #1493 two steel jaws spring up and slam shut on the square, flash, then sink away
    function snap(x, z, at) {
      const steel = new T.MeshStandardMaterial({ color: 0xc9d2dc, metalness: 0.9, roughness: 0.25, emissive: 0x334455, transparent: true });
      const jawG = fxG('jaw', () => new T.TorusGeometry(0.32, 0.035, 6, 18, Math.PI));
      const jaws = [1, -1].map((sgn) => { const j = new T.Mesh(jawG, steel); j.position.set(x, 0.06, z); j.rotation.set(sgn * 1.3, 0, 0); j.visible = false; fx.add(j); return [j, sgn]; });
      anims.push({ start: at, dur: 900, step(k) {
        const shut = Math.min(1, k / 0.18), bite = shut >= 1 ? 1 : ease(shut);
        jaws.forEach(([j, sgn]) => { j.visible = true; j.rotation.x = sgn * 1.3 * (1 - bite); j.position.y = 0.06 + (k > 0.6 ? -0.1 * (k - 0.6) / 0.4 : 0); });
        steel.emissiveIntensity = k < 0.3 ? 2.2 * (1 - k / 0.3) + 0.3 : 0.3;
        steel.opacity = k > 0.6 ? 1 - (k - 0.6) / 0.4 : 1;
        if (shut >= 1 && !jaws.shook) { jaws.shook = true; GL3.shake?.(camera, 0.08); }
      }, done() { jaws.forEach(([j]) => fx.remove(j)); steel.dispose(); } });
    }
    const pieceKind = (g) => g?.userData?.sig?.split('|')[0] || null;   // the kind a pooled piece shows (null when hidden)
    function dashTrail(f, t, start, dur, color) {
      if (low) return;
      const n = Math.max(3, Math.round(Math.hypot(t.x - f.x, t.z - f.z) * 2.2));
      const g1 = fxG('trail', () => new T.CircleGeometry(0.22, 16).rotateX(-Math.PI / 2));
      const mt = new T.MeshBasicMaterial({ color: new T.Color(color || '#ffffff'), transparent: true, opacity: 0, depthWrite: false });
      const marks = [];
      for (let k = 0; k < n; k++) { const m = new T.Mesh(g1, mt.clone()); m.position.set(f.x + (t.x - f.x) * (k / n), 0.03, f.z + (t.z - f.z) * (k / n)); m.scale.setScalar(0.6 + 0.4 * (k / n)); fx.add(m); marks.push(m); }
      anims.push({ start, dur: dur + 600, step(u) {
        const head = Math.min(1, u * (dur + 600) / dur);
        marks.forEach((m, k) => { const at = k / n, age = head - at; m.material.opacity = age < 0 ? 0 : Math.max(0, 0.55 - age * 0.9); });
      }, done() { marks.forEach((m) => { fx.remove(m); m.material.dispose(); }); mt.dispose(); } });
    }
    function slash(at, start) {
      const g1 = fxG('slash', () => new T.PlaneGeometry(1.4, 0.07)), mts = [0xff2d55, 0x9b5bff].map((c) => new T.MeshBasicMaterial({ color: c, transparent: true, side: T.DoubleSide, depthWrite: false }));
      const cuts = mts.map((m, k) => { const c = new T.Mesh(g1, m); c.position.set(at.x, 0.75, at.z); c.rotation.set(0, 0.6, k ? -0.7 : 0.7); c.scale.x = 0.01; fx.add(c); return c; });
      anims.push({ start, dur: 520, step(u) { cuts.forEach((c, k) => { c.scale.x = Math.min(1, u * 3 - k * 0.3); c.material.opacity = 1 - u * u; }); },
        done() { cuts.forEach((c) => fx.remove(c)); mts.forEach((m) => m.dispose()); } });
    }
    const CONFETTI = [0xff595e, 0xffca3a, 0x8ac926, 0x1982c4, 0x6a4c93, 0xffffff];
    function sparks(x, z, at, big, confetti) {
      if (low && !big) return;
      const n = confetti ? 60 : big ? 26 : 14, geo1 = confetti ? fxG('confetti', () => new T.BoxGeometry(0.07, 0.012, 0.05)) : fxG('spark', () => new T.BoxGeometry(0.05, 0.05, 0.05));
      const mt = new T.MeshBasicMaterial({ color: big ? 0xff8a3d : 0xffe28a, transparent: true });
      const cmats = confetti ? CONFETTI.map((c) => new T.MeshBasicMaterial({ color: c, transparent: true, side: T.DoubleSide })) : [];
      const bits = [];
      for (let k = 0; k < n; k++) {
        const b = new T.Mesh(geo1, confetti ? cmats[k % cmats.length] : mt); b.position.set(x, 0.55, z); b.visible = false;
        b.userData.v = [(Math.random() - 0.5) * 3.2, 1.5 + Math.random() * 2.4, (Math.random() - 0.5) * 3.2];
        fx.add(b); bits.push(b);
      }
      const flash = new T.PointLight(big ? 0xff7a2e : 0xffe0a0, 0, 4); flash.position.set(x, 0.8, z); fx.add(flash);
      anims.push({ start: at, dur: confetti ? 1600 : 700, step(t) {
        flash.intensity = (1 - t) * (big ? 6 : 3.5);
        bits.forEach((b) => { b.visible = true; const s = t * 0.7, v = b.userData.v; b.position.set(x + v[0] * s, 0.55 + v[1] * s - 4.9 * s * s, z + v[2] * s); b.rotation.x += 0.3; });
        mt.opacity = 1 - t; cmats.forEach((m) => { m.opacity = 1 - t * t; });
      }, done() { bits.forEach((b) => fx.remove(b)); fx.remove(flash); mt.dispose(); cmats.forEach((m) => m.dispose()); } });
      setTimeout(() => GL3.shake(camera, big ? 0.32 : 0.2), Math.max(0, at - performance.now()));
    }

    // ---------- input: tap picks a square; drag turns (a mouse also tilts), right/shift-drag pans, pinch/wheel zooms
    const ray = new T.Raycaster(), ptr = new T.Vector2(), touches = new Map();
    let down = null, pinch = null;
    const el = renderer.domElement;
    el.style.touchAction = 'none';   // every touch on the field is ours: a pinch is never taken for a page scroll or zoom
    for (const ev of ['gesturestart', 'gesturechange']) el.addEventListener(ev, (e) => e.preventDefault());   // iOS page zoom
    const mid = () => { const [a, b] = [...touches.values()]; return { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2, d: Math.hypot(a.x - b.x, a.y - b.y) || 1 }; };
    el.addEventListener('pointerdown', (e) => {
      touches.set(e.pointerId, { x: e.clientX, y: e.clientY });
      try { el.setPointerCapture(e.pointerId); } catch {}   // a finger sliding off the field doesn't end the gesture
      if (touches.size >= 2) { down = null; pinch = mid(); return; }
      down = { x: e.clientX, y: e.clientY, lx: e.clientX, ly: e.clientY, moved: false, pan: e.button === 2 || e.shiftKey, tilt: true };
    });
    el.addEventListener('pointermove', (e) => {
      if (!touches.has(e.pointerId)) return;
      touches.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (pinch) {
        if (touches.size < 2) return;
        const m = mid();
        zoom(pinch.d / m.d);
        pan(m.x - pinch.x, m.y - pinch.y);
        pinch = m;
        return;
      }
      if (!down) return;
      if (Math.hypot(e.clientX - down.x, e.clientY - down.y) > 8) down.moved = true;
      if (!down.moved) return;
      const dx = e.clientX - down.lx, dy = e.clientY - down.ly;
      down.lx = e.clientX; down.ly = e.clientY;
      if (down.pan) return pan(dx, dy);
      yaw -= dx / 180;
      if (down.tilt) pitch += dy / 220;
      redraw();
    });
    let pinched = false;
    const lift = (e) => {
      touches.delete(e.pointerId);
      if (pinch) pinched = true;
      pinch = touches.size >= 2 ? mid() : null;
      if (!touches.size) setTimeout(() => { pinched = false; }, 0);
    };
    el.addEventListener('pointercancel', (e) => { lift(e); down = null; });
    el.addEventListener('pointerleave', (e) => {
      if (!el.hasPointerCapture(e.pointerId)) { lift(e); down = null; }
    });
    el.addEventListener('contextmenu', (e) => e.preventDefault());
    el.addEventListener('wheel', (e) => { e.preventDefault(); zoom(Math.exp(e.deltaY * (e.deltaMode ? 0.05 : 0.0015))); }, { passive: false });
    el.addEventListener('pointerup', (e) => {
      const was = pinched;
      lift(e);
      const d = down; down = null;
      if (!d || d.moved || d.pan || was) return;
      const rect = el.getBoundingClientRect();
      ptr.set(((e.clientX - rect.left) / rect.width) * 2 - 1, -((e.clientY - rect.top) / rect.height) * 2 + 1);
      ray.setFromCamera(ptr, camera);
      const hit = ray.intersectObjects([...tiles.filter((t) => t.visible), ...pieces.children], true)[0];
      let o = hit?.object;
      while (o && o.userData.i == null) o = o.parent;
      if (o) onSquare(o.userData.i);
    });
    el.addEventListener('dblclick', reset);
    const pad = document.createElement('div');
    pad.className = 'hb-pad';
    for (const [label, title, fn] of [['⟲', 'Turn left', () => { yaw += Math.PI / 8; redraw(); }], ['⟳', 'Turn right', () => { yaw -= Math.PI / 8; redraw(); }],
      ['⤒', 'More top-down', () => { pitch += 0.15; redraw(); }], ['⤓', 'Tilt down', () => { pitch -= 0.15; redraw(); }],
      ['＋', 'Zoom in', () => zoom(0.85)], ['－', 'Zoom out', () => zoom(1 / 0.85)], ['⌂', 'Reset the view (or double-tap)', reset]]) {
      const b = document.createElement('button');
      b.type = 'button'; b.textContent = label; b.title = title; b.setAttribute('aria-label', title);
      b.onclick = fn;
      pad.append(b);
    }
    // #725: the pad folds away to one button (remembered), and keys drive the camera: Q/E turn, +/- zoom, R reset
    const fold = document.createElement('button');
    fold.type = 'button'; fold.className = 'hb-pad-fold'; fold.title = 'Show or hide the camera buttons';
    const setFold = (on) => { pad.classList.toggle('folded', on); fold.textContent = on ? '🎥' : '✕'; fold.setAttribute('aria-expanded', String(!on)); try { localStorage.setItem('hb.padFolded', on ? '1' : '0'); } catch {} };
    fold.onclick = () => setFold(!pad.classList.contains('folded'));
    pad.prepend(fold);
    let folded = false; try { folded = localStorage.getItem('hb.padFolded') === '1'; } catch {}
    setFold(folded);
    const keys = (e) => {
      if (!el.isConnected || e.ctrlKey || e.metaKey || e.altKey || e.target.closest?.('input, textarea, select')) return;
      const k = e.key.toLowerCase();
      if (k === 'q') { yaw += Math.PI / 8; redraw(); }
      else if (k === 'e') { yaw -= Math.PI / 8; redraw(); }
      else if (k === '+' || k === '=') zoom(0.85);
      else if (k === '-' || k === '_') zoom(1 / 0.85);
      else if (k === 'r') reset();
      else return;
      e.preventDefault();
    };
    addEventListener('keydown', keys);
    stage.append(pad);
    const pieces = new T.Group(); scene.add(pieces);
    const pool = new Map();   // #721: piece id → its 3D group
    let lastSquares = [], hoverI = null;
    // #718: a mouse over a piece that can move (or a square it can go to) lifts and lights it
    el.addEventListener('pointermove', (e) => {
      if (e.pointerType !== 'mouse' || down || pinch) return;
      const rect = el.getBoundingClientRect();
      ptr.set(((e.clientX - rect.left) / rect.width) * 2 - 1, -((e.clientY - rect.top) / rect.height) * 2 + 1);
      ray.setFromCamera(ptr, camera);
      let o = ray.intersectObjects([...tiles.filter((t) => t.visible), ...pieces.children], true)[0]?.object;
      while (o && o.userData.i == null) o = o.parent;
      const i = o?.userData.i ?? null, cl = i != null ? lastSquares[i]?.classList : null;
      const next = cl && (cl.contains('can') || cl.contains('target') || cl.contains('peekable')) ? i : null;
      el.style.cursor = next != null ? 'pointer' : '';
      if (next === hoverI) return;
      if (hoverI != null) { const tl = tiles[hoverI]; tl?.material.emissive?.setHex(tl.userData.hoverWas ?? 0); }
      hoverI = next;
      document.dispatchEvent(new CustomEvent('hbhover', { detail: i }));   // #1494 the panel says how a fight here goes
      if (hoverI != null) { const tl = tiles[hoverI]; if (tl) { tl.userData.hoverWas = tl.material.emissive?.getHex() ?? 0; tl.material.emissive?.setHex(0x3a3410); } }
      redraw();
    });
    const ro = window.ResizeObserver ? new ResizeObserver(resize) : null;
    ro?.observe(stage);
    resize();

    /** list: [{i, color, kind (null when hidden), own, peek, id}]; squares: the flat board's squares (display order);
     *  move: the newest move to act out, {from, to, id, fight, a, d, aColor, dColor} in display indices, or null */
    function sync(list, squares, h, move, w = 8) {
      buildField(h, squares, w);
      lastSquares = squares;
      const now = performance.now();
      const pos = (i) => tiles[i].position;
      const byId = new Map();
      // #721: a piece keeps its 3D group from turn to turn (by id) unless what it shows changed; leftovers and
      // last turn's stand-ins go
      const keep = new Set();
      for (const p of list) {
        const sel = !!squares[p.i]?.classList.contains('sel');
        const sig = `${p.kind}|${p.color}|${p.peek}|${p.moved}|${p.own}|${sel}|${p.far}`;
        let g = p.id != null ? pool.get(p.id) : null;
        if (!g || g.userData.sig !== sig || g.parent !== pieces) {
          if (g) pieces.remove(g);
          g = piece(p, p.own ? Math.PI + 0.35 : 0.35);
          g.userData.sig = sig;
          if (sel) {
            g.userData.sel = true;
            const glow = new T.Mesh(G.rim, mat('#7dffa0', { emissive: '#3dff7a', emissiveIntensity: 1.2 })); glow.rotation.x = Math.PI / 2; glow.position.y = 0.13;
            glow.scale.setScalar(low ? 1.3 : 1.15); g.add(glow);   // #718: no bobbing on low graphics, so a bigger ring
            if (low) g.position.y = 0.12;
          }
          pieces.add(g);
          if (p.id != null) pool.set(p.id, g);
        }
        const t = pos(p.i);
        if (!g.userData.marching) {   // #1484 a packet arriving mid-march doesn't snap the piece to its square
          g.position.set(t.x, g.userData.sel && low ? 0.12 : 0, t.z);
          g.userData.model.rotation.set(0, p.own ? Math.PI + 0.35 : 0.35, 0); g.userData.model.scale.set(1, 1, 1);
        }
        g.userData.i = p.i;
        keep.add(g);
        if (p.id != null) byId.set(p.id, g);
      }
      for (const g of [...pieces.children]) if (!keep.has(g)) pieces.remove(g);
      for (const [id, g] of pool) if (!keep.has(g)) pool.delete(id);
      waving = [];
      pieces.traverse((o) => { if (o.name === 'flag' || o.name === 'wingR' || o.name === 'wingL') waving.push(o); });
      if (move && move.from !== move.to && tiles[move.from] && tiles[move.to]) {
        const f = pos(move.from), t = pos(move.to);
        const span = Math.hypot(t.x - f.x, t.z - f.z), dur = 360 + 150 * Math.min(span, 6);
        const heading = Math.atan2(t.x - f.x, t.z - f.z);
        const ghost = (kind, color, at, own) => { const g = piece({ kind, color, own }, own ? Math.PI + 0.35 : 0.35); g.position.set(at.x, 0, at.z); pieces.add(g); return g; };
        // march: hop square by square towards `to` (stop < 1 halts short, for a charge that fails), turned to face
        // the way it goes, leaning in when it attacks; a squash and a puff of dust where it lands
        const march = (g, stop, attack, then) => {
          const model = g.userData.model, face = model.rotation.y, hops = Math.max(1, Math.round(span * stop));
          model.rotation.order = 'YXZ';
          g.userData.marching = true;
          anims.push({ start: now, dur, step(k) {
            const e = ease(k) * stop, ph = Math.min(1, k * 1.04);
            g.position.set(f.x + (t.x - f.x) * e, (attack ? 0.32 : 0.22) * Math.abs(Math.sin(Math.PI * hops * ph)), f.z + (t.z - f.z) * e);
            model.rotation.y = heading;
            model.rotation.x = attack ? 0.45 * Math.sin(Math.PI * Math.min(1, k * 1.2)) : 0.12 * Math.sin(Math.PI * 2 * hops * ph);
            const land = k > 0.86 ? Math.sin(((k - 0.86) / 0.14) * Math.PI) : 0;
            model.scale.set(1 + 0.12 * land, 1 - 0.16 * land, 1 + 0.12 * land);
          }, done() {
            g.userData.marching = false;
            model.rotation.x = 0; model.scale.set(1, 1, 1);
            anims.push({ start: performance.now(), dur: 260, step(k) { model.rotation.y = heading + (face - heading) * ease(k); } });
            if (stop >= 1) dust(g.position.x, g.position.z);
            then?.();
          } });
        };
        const mover = byId.get(move.id);
        // #724: a scout running several squares leaves a fading dash trail behind it
        if (span > 1.5 && (move.a === 'C' || pieceKind(mover) === 'C')) dashTrail(f, t, now, dur, move.aColor || '#ffffff');
        // …and an assassin felling a dragon gets its own crimson-violet slash
        if (move.fight === 'win' && move.a === 'A' && move.d === 'D') slash(t, now + dur * 0.78);
        if (!move.fight) {
          if (mover) { mover.position.set(f.x, 0, f.z); march(mover, 1, false); }
        } else {
          const big = move.d === 'S' || move.d === 'B' || move.a === 'D' || move.d === 'D';
          const hitAt = now + dur * 0.78;
          const recoil = (g, at) => anims.push({ start: at, dur: 160, step(k) {   // knocked back a step by the blow
            const b = 0.18 * Math.sin(Math.PI * k);
            g.position.x = t.x + Math.sin(heading) * b; g.position.z = t.z + Math.cos(heading) * b;
          } });
          if (move.fight === 'win') {
            const dg = ghost(move.d, move.dColor, t, move.dOwn);
            if (mover) { mover.position.set(f.x, 0, f.z); march(mover, 1, true); }
            recoil(dg, hitAt - 40);
            sparks(t.x, t.z, hitAt, big, move.d === 'B');
            topple(dg, hitAt + 120, 1, heading);
          } else {
            const ag = ghost(move.a, move.aColor, f, move.aOwn);
            march(ag, 0.62, true);
            const defender = byId.size ? [...pieces.children].find((g) => g.userData.i === move.to) : null;
            if (defender && move.fight === 'lose') recoil(defender, hitAt - 40);
            const hx = f.x + (t.x - f.x) * 0.8, hz = f.z + (t.z - f.z) * 0.8;
            sparks(hx, hz, hitAt, big || move.d === 'S');
            if (move.d === 'S' && move.fight === 'lose') snap(t.x, t.z, hitAt - 60);   // #1493 the snare's jaws bite
            topple(ag, hitAt + 90, -1, heading);
            if (move.fight === 'tie') topple(ghost(move.d, move.dColor, t, move.dOwn), hitAt + 90, 1, heading);
          }
          // #646: briefly zoom to the fight square, hold through the reveal, then ease back
          if (move.fightCam && !low) {
            const saved = { tx, tz, zoomTo, pitch };
            const gx = clamp(t.x * 0.85, -4.5, 4.5), gz = clamp(t.z * 0.85 + 0.4, -6, 6);
            const gZoom = Math.min(saved.zoomTo, 8.2), gPitch = clamp(saved.pitch, 0.72, 1.05);
            const total = dur + 1400, inEnd = 420 / total, outStart = (dur + 900) / total;
            anims.push({ start: now, dur: total, step(k) {
              if (down || pinch) return;
              const u = k < inEnd ? ease(k / inEnd) : k > outStart ? 1 - ease((k - outStart) / (1 - outStart)) : 1;
              tx = saved.tx + (gx - saved.tx) * u;
              tz = saved.tz + (gz - saved.tz) * u;
              zoomTo = saved.zoomTo + (gZoom - saved.zoomTo) * u;
              pitch = saved.pitch + (gPitch - saved.pitch) * u;
              place();
            } });
          }
        }
      }
      squares.forEach((q, i) => {
        const cl = q.classList;
        const m = tiles[i]?.material;
        if (!m) return;
        m.color.setHex(cl.contains('ruin') ? 0x4a463d : tiles[i].userData.base);
        // #1491 with the spyglass out, every enemy you could peek at gets a cyan ring too
        if (marks[i]) { marks[i].visible = cl.contains('target') || cl.contains('peekable'); marks[i].material.color.setHex(cl.contains('peekable') ? 0x5ee0ff : cl.contains('hit') ? 0xff7a2e : 0xffe066); }
        m.emissive?.setHex(0);
        const mark = cl.contains('sel') ? MARK.sel : cl.contains('hit') ? MARK.hit : cl.contains('target') ? MARK.target
          : cl.contains('peekable') ? MARK.peek : cl.contains('last') ? MARK.last : cl.contains('can') ? MARK.can : cl.contains('mine-zone') ? MARK.zone : null;
        if (mark != null) {
          const soft = cl.contains('can') || cl.contains('mine-zone') || cl.contains('last');
          m.color.lerp(new T.Color(mark), soft ? 0.4 : 0.75);
          if (!soft) m.emissive?.setHex(mark).multiplyScalar(0.25);
        }
      });
      // #720: setting up, the camera leans in over your own deployment zone; when battle starts it pulls back
      const zone = squares.map((q, i) => (q.classList.contains('mine-zone') ? i : -1)).filter((i) => i >= 0 && tiles[i]);
      if (zone.length && !setupFramed) {
        setupFramed = true;
        const cx = zone.reduce((a, i) => a + tiles[i].position.x, 0) / zone.length, cz = zone.reduce((a, i) => a + tiles[i].position.z, 0) / zone.length;
        tx = cx * 0.85; tz = cz * 0.85 + 0.6; zoomTo = HOME.dist * 0.74;
      } else if (!zone.length && setupFramed) {
        setupFramed = false;
        ({ yaw, pitch, tx, tz } = HOME); zoomTo = HOME.dist;
      }
      redraw();
    }
    let setupFramed = false;

    function dispose() {
      cancelAnimationFrame(raf); ro?.disconnect();
      tiles.forEach((t) => t.material.dispose()); grassTex?.dispose(); parts.forEach((g) => g.dispose()); Object.values(G).forEach((g) => g.dispose()); tileGeo.dispose();
      mats.forEach((m) => m.dispose());
      badgeCache.forEach((m) => { m?.map?.dispose(); m?.dispose(); });
      marks.forEach((m) => m.material.dispose()); fxGeo.forEach((g) => g.dispose()); fxGeo.clear(); models.clear(); pool.clear?.(); waving = [];   // #1497
      removeEventListener('keydown', keys);
      stg.dispose(); renderer.dispose(); el.remove(); pad.remove();
    }
    // #1496 a glowing strip on the kerb along your own home edge, so a turned camera still shows which side is yours
    let homeStrip = null, homeKey = '';
    function home(side, color) {
      const key = `${side}|${color}|${rows}|${cols}`;
      if (key === homeKey || !rows) return;
      homeKey = key;
      if (homeStrip) { field.remove(homeStrip); homeStrip.geometry.dispose(); homeStrip.material.dispose(); homeStrip = null; }
      if (!side) return;
      const across = side === 'N' || side === 'S', len = (across ? cols : rows) + 0.4;
      homeStrip = new T.Mesh(new T.BoxGeometry(across ? len : 0.12, 0.06, across ? 0.12 : len),
        new T.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: 0.9, roughness: 0.4 }));
      const off = 0.86;
      homeStrip.position.set(side === 'W' ? -(cols - 1) / 2 - off : side === 'E' ? (cols - 1) / 2 + off : 0, 0.13,
        side === 'N' ? -(rows - 1) / 2 - off : side === 'S' ? (rows - 1) / 2 + off : 0);
      field.add(homeStrip); dirty = true; kick();
    }
    return { sync, dispose, home };
  }
  return { create };
})();
