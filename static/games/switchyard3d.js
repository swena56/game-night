// Switchyard Scramble in 3D (#1358): the same 5×5 yard the flat view draws, tilted 25° with soft shadows (#1359).
// The board snapshot is the only source of truth; this file only draws it. Trains glide for most of a beat, scaled
// to board.beatLength so 2× and fast rush waves stay in step (#1360). dispose() frees every mesh, material and
// texture it made (#2096).
window.Switchyard3D = (() => {
  const S = 10;                                      // one cell
  const DEPOT_COLORS = ['#ffae74', '#72e6c2', '#f7dc71', '#c6adff'];
  const SYMBOLS = ['●', '◆', '▲', '■'];
  const THETA = { S: 0, E: Math.PI / 2, N: Math.PI, W: -Math.PI / 2 };   // local +z → that direction
  const DELTA = { N: [0, -1], E: [1, 0], S: [0, 1], W: [-1, 0] };
  const OPPOSITE = { N: 'S', E: 'W', S: 'N', W: 'E' };
  const TILT = 25 * Math.PI / 180;

  function create(T, layer, { onLost } = {}) {
    const renderer = GL3.renderer({ alpha: true, powerPreference: 'default' },
      { cap: Math.min(window.devicePixelRatio || 1, 1.75), onLost });
    if (!renderer) return null;
    const scene = new T.Scene();
    const camera = new T.OrthographicCamera(-1, 1, 1, -1, 1, 600);
    camera.position.set(0, 220 * Math.cos(TILT), 220 * Math.sin(TILT) + 3);
    camera.lookAt(0, 0, 3);
    const lights = GL3.stage(renderer, scene, { env: false, exposure: 1.05,
      hemi: [0xe2f2ff, 0x1f2d29, 0.95], key: { pos: [-35, 90, 45], i: 1.15, shadow: true, area: 48, near: 10, far: 260, map: 1024 } });
    renderer.domElement.setAttribute('aria-hidden', 'true');
    layer.append(renderer.domElement);

    const geoms = [];
    const g = (geo) => { geoms.push(geo); return geo; };
    const box = g(new T.BoxGeometry(1, 1, 1));
    const cone = g(new T.ConeGeometry(0.5, 1, 10));
    const cyl = g(new T.CylinderGeometry(0.5, 0.5, 1, 14));
    const ball = g(new T.SphereGeometry(0.5, 14, 10));
    const rockGeo = g(new T.DodecahedronGeometry(1, 0));
    const ring = g(new T.RingGeometry(3.7, 4.5, 40));
    const plane = g(new T.PlaneGeometry(1, 1));
    const materials = new Map();
    const textures = [];
    const raycaster = new T.Raycaster();
    const floor = new T.Plane(new T.Vector3(0, 1, 0), -0.5);

    function mat(color, o = {}) {
      const key = JSON.stringify([color, o]);
      if (!materials.has(key)) {
        const M = o.basic ? T.MeshBasicMaterial : T.MeshStandardMaterial;
        const m = new M({ color, ...(o.basic ? {} : { roughness: o.rough ?? 0.75, metalness: o.metal ?? 0.05 }),
          ...(o.emissive ? { emissive: o.emissive, emissiveIntensity: o.ei ?? 0.6 } : {}),
          ...(o.opacity != null ? { transparent: true, opacity: o.opacity, depthWrite: false } : {}) });
        materials.set(key, m);
      }
      return materials.get(key);
    }
    function labelMat(key, draw) {
      if (materials.has(key)) return materials.get(key);
      const c = document.createElement('canvas');
      c.width = c.height = 128;
      draw(c.getContext('2d'));
      const tex = new T.CanvasTexture(c);
      textures.push(tex);
      const m = new T.MeshBasicMaterial({ map: tex, transparent: true });
      materials.set(key, m);
      return m;
    }
    const symbolMat = (i, face = '#19323b') => labelMat(`sym${i}${face}`, (ctx) => {
      ctx.fillStyle = face;
      ctx.beginPath(); ctx.roundRect ? ctx.roundRect(6, 6, 116, 116, 22) : ctx.rect(6, 6, 116, 116); ctx.fill();
      ctx.lineWidth = 10; ctx.strokeStyle = DEPOT_COLORS[i]; ctx.stroke();
      ctx.font = 'bold 84px system-ui, sans-serif'; ctx.fillStyle = DEPOT_COLORS[i];
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(SYMBOLS[i], 64, 68);
    });
    const shapesMat = (shapes) => labelMat(`shapes${shapes.join('')}`, (ctx) => {
      ctx.fillStyle = '#1d2f36'; ctx.fillRect(0, 24, 128, 80);
      ctx.strokeStyle = '#f7dc71'; ctx.lineWidth = 6; ctx.strokeRect(3, 27, 122, 74);
      ctx.font = 'bold 40px system-ui, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      if (!shapes.length) { ctx.fillStyle = '#8aa'; ctx.fillText('∅', 64, 66); return; }
      const w = 128 / (shapes.length + 1);
      shapes.forEach((s, i) => { ctx.fillStyle = DEPOT_COLORS[s]; ctx.fillText(SYMBOLS[s], w * (i + 1), 66); });
    });

    function block(parent, material, x, y, z, w, h, d, o = {}) {
      const m = new T.Mesh(o.geo || box, material);
      m.position.set(x, y, z);
      m.scale.set(w, h, d);
      if (o.ry) m.rotation.y = o.ry;
      m.castShadow = o.cast !== false;
      m.receiveShadow = true;
      parent.add(m);
      return m;
    }
    const at = (x, y) => [(x - 2) * S, (y - 2) * S];

    // ---- the fixed yard: ground, pads, depots
    const ground = new T.Group(), entriesG = new T.Group(), tiles = new T.Group(), marks = new T.Group();
    const stock = new T.Group(), ghostsG = new T.Group(), fx = new T.Group();
    scene.add(ground, entriesG, tiles, marks, stock, ghostsG, fx);
    block(ground, mat('#1a2a28'), 0, -1.2, 4, 74, 1, 86, { cast: false });
    block(ground, mat('#263a35', { rough: 0.95 }), 0, -0.35, 0, 52, 0.7, 52, { cast: false });
    for (let y = 0; y < 5; y++) for (let x = 0; x < 5; x++) {
      const [cx, cz] = at(x, y);
      block(ground, mat((x + y) % 2 ? '#2f4943' : '#33504a', { rough: 0.9 }), cx, 0.1, cz, 9.3, 0.4, 9.3, { cast: false });
    }
    for (const [col, depot] of [[0, 0], [1, 1], [3, 2], [4, 3]]) {
      const [cx] = at(col, 5);
      block(ground, mat('#22343a'), cx, 0.4, 31, 8.6, 1.4, 8, {});
      block(ground, mat(DEPOT_COLORS[depot], { emissive: DEPOT_COLORS[depot], ei: 0.25 }), cx, 1.3, 31, 8.6, 0.5, 8, {});
      const sign = new T.Mesh(plane, symbolMat(depot));
      sign.rotation.x = -Math.PI / 2;
      sign.scale.set(6, 6, 1);
      sign.position.set(cx, 1.65, 31);
      ground.add(sign);
      // a buffer stop at the back
      block(ground, mat('#56331f'), cx, 1.6, 35, 6, 2.2, 0.8, {});
    }

    let width = 0, height = 0, frame = 0, tilesKey = '', entriesKey = '', marksKey = '';
    const cars = new Map(), ghostCars = new Map(), lamps = new Map(), bursts = [];
    let lastBoard = null, lastSkin = '';

    function fit() {
      const w = layer.clientWidth, h = layer.clientHeight;
      if (!w || !h) return false;
      if (w === width && h === height) return true;
      width = w; height = h;
      const aspect = w / h;
      const needW = 64, needH = 74 * Math.cos(TILT) + 6;
      const halfH = Math.max(needH / 2, needW / 2 / aspect);
      Object.assign(camera, { left: -halfH * aspect, right: halfH * aspect, top: halfH, bottom: -halfH });
      camera.updateProjectionMatrix();
      renderer.setSize(w, h, false);
      return true;
    }

    // ---- tiles
    function rails(parent, d, o = {}) {
      const seg = new T.Group();
      seg.rotation.y = THETA[d];
      const steel = mat(o.dim ? '#56656a' : '#c9d3d6', { metal: 0.6, rough: 0.35 });
      block(seg, mat('#4a4c45', { rough: 1 }), 0, 0.55, 2.5, 3.8, 0.4, 5, { cast: false });
      for (const z of [0.9, 2.5, 4.1]) block(seg, mat('#6b5442'), 0, 0.8, z, 4.4, 0.3, 0.7, { cast: false });
      for (const side of [-1.1, 1.1]) block(seg, steel, side, 1.05, 2.5, 0.35, 0.45, 5);
      if (o.tint) block(seg, mat(o.tint, { basic: true, opacity: 0.55 }), 0, 0.95, 2.5, 1.2, 0.08, 4.6, { cast: false });
      if (o.arrow) {
        const a = new T.Mesh(cone, mat(o.dead ? '#ff5d5d' : o.dim ? '#7d9399' : '#f1fbfd', { basic: !o.dead, emissive: o.dead ? '#ff3b3b' : undefined }));
        a.rotation.x = Math.PI / 2;
        a.scale.set(1.8, 2.1, 1.8);
        a.position.set(0, 1.6, 3.6);
        seg.add(a);
      }
      if (o.dead) block(seg, mat('#e8463c', { emissive: '#ff3b3b', ei: 0.5 }), 0, 1.4, 4.55, 3.4, 1.5, 0.7);
      parent.add(seg);
      return seg;
    }

    function buildTiles(board, map) {
      for (const c of [...tiles.children]) tiles.remove(c);
      lamps.clear();
      const dead = (x, y, d) => {
        const nx = x + DELTA[d][0], ny = y + DELTA[d][1];
        if (ny === 5 && d === 'S' && [0, 1, 3, 4].includes(nx)) return false;
        if (nx < 0 || nx > 4 || ny < 0 || ny > 4) return true;
        const t = map.get(`${nx},${ny}`);
        return !t || t.kind === 'rock';
      };
      const exits = (t) => (!t || t.kind === 'rock' ? [] : t.kind === 'bridge' ? ['N', 'E', 'S', 'W'] : t.branch ? [t.dir, t.branch] : [t.dir]);
      for (const tile of board.cells) {
        const [cx, cz] = at(tile.x, tile.y);
        const grp = new T.Group();
        grp.position.set(cx, 0, cz);
        tiles.add(grp);
        if (tile.kind === 'rock') {
          const r = new T.Mesh(rockGeo, mat('#6f6a63', { rough: 1 }));
          const k = (tile.x * 7 + tile.y * 13) % 10;
          r.scale.set(3.6 + k * 0.05, 2.6 + (k % 3) * 0.3, 3.4);
          r.rotation.set(k * 0.3, k * 0.7, k * 0.2);
          r.position.y = 2;
          r.castShadow = r.receiveShadow = true;
          grp.add(r);
          continue;
        }
        const outs = exits(tile);
        // the half-rails trains arrive on, from neighbours that feed this cell
        for (const d of ['N', 'E', 'S', 'W']) {
          if (outs.includes(d) && tile.kind !== 'bridge') continue;
          const n = map.get(`${tile.x + DELTA[d][0]},${tile.y + DELTA[d][1]}`);
          const entry = d === 'N' && board.entries.some(([ex, ey]) => ex === tile.x && ey === tile.y);
          if ((n && n.kind !== 'bridge' && exits(n).includes(OPPOSITE[d])) || entry) {
            if (tile.kind !== 'bridge') rails(grp, d, {});
          }
        }
        if (tile.kind === 'bridge') {
          rails(grp, 'N', { arrow: false }); rails(grp, 'S', { arrow: false });
          const deck = new T.Group(); deck.position.y = 2.6; grp.add(deck);
          block(deck, mat('#5b7480'), 0, 0, 0, 10, 0.6, 4.6);
          for (const side of [-1.1, 1.1]) block(deck, mat('#d7e2e5', { metal: 0.6, rough: 0.35 }), 0, 0.5, side, 10, 0.4, 0.35);
          for (const [px, pz] of [[-4.2, -2], [4.2, -2], [-4.2, 2], [4.2, 2]]) block(grp, mat('#42535a'), px, 1.2, pz, 0.8, 2.4, 0.8);
          for (const d of ['E', 'W']) {
            if (dead(tile.x, tile.y, d) && map.get(`${tile.x + DELTA[OPPOSITE[d]][0]},${tile.y + DELTA[OPPOSITE[d]][1]}`)) {
              block(deck, mat('#e8463c', { emissive: '#ff3b3b', ei: 0.5 }), DELTA[d][0] * 4.6, 0.9, 0, 0.7, 1.4, 3.4);
            }
          }
          continue;
        }
        const branchLive = tile.kind === 'sorter' || tile.kind === 'splitter' || tile.state === 1;
        rails(grp, tile.dir, { arrow: true, dim: tile.kind === 'switch' && tile.state === 1, dead: dead(tile.x, tile.y, tile.dir) });
        if (tile.branch) {
          rails(grp, tile.branch, { arrow: true, dim: !branchLive, dead: dead(tile.x, tile.y, tile.branch),
            tint: tile.kind === 'sorter' ? '#f7dc71' : undefined });
        }
        if (tile.kind === 'signal') {
          const post = new T.Group(); post.rotation.y = THETA[tile.dir]; grp.add(post);
          block(post, mat('#2c3438'), 3.2, 2.4, 1.2, 0.6, 4.8, 0.6, { geo: cyl });
          block(post, mat('#1a2024'), 3.2, 5, 1.2, 1.6, 2, 1.2);
          const lamp = block(post, mat('#46ff9a', { emissive: '#46ff9a', ei: 1 }), 3.2, 5, 1.85, 1, 1, 0.3, { geo: ball, cast: false });
          lamps.set(`${tile.x},${tile.y}`, lamp);
        } else if (tile.kind === 'switch') {
          const lever = new T.Group(); lever.position.set(-3.4, 1, -3.4); grp.add(lever);
          block(lever, mat('#3b4a50'), 0, 0, 0, 2, 0.8, 2);
          const arm = block(lever, mat('#97f9df', { emissive: '#3bd1a8', ei: 0.4 }), 0, 1.4, 0, 0.45, 3, 0.45);
          arm.rotation.z = tile.state === 1 ? -0.6 : 0.6;
        } else if (tile.kind === 'splitter') {
          const gem = new T.Mesh(cone, mat('#72e6c2', { emissive: '#2bb894', ei: 0.4 }));
          gem.scale.set(2.2, 1.8, 2.2); gem.position.y = 2.3; gem.castShadow = true;
          const next = tile.state === 1 ? tile.branch : tile.dir;
          gem.rotation.set(Math.PI / 2, 0, 0);
          const pivot = new T.Group(); pivot.rotation.y = THETA[next]; pivot.add(gem); grp.add(pivot);
          block(grp, mat('#2b4a48'), 0, 1.2, 0, 2.6, 1.2, 2.6, { geo: cyl });
        } else if (tile.kind === 'sorter') {
          for (const side of [-3.8, 3.8]) block(grp, mat('#45555c'), side, 2.6, -3.6, 0.5, 5.2, 0.5);
          block(grp, mat('#45555c'), 0, 5.2, -3.6, 8.2, 0.5, 0.5);
          const sign = new T.Mesh(plane, shapesMat(tile.shapes || []));
          sign.scale.set(7.4, 7.4, 1);
          sign.position.set(0, 5.4, -3.2);
          sign.rotation.x = -TILT;
          grp.add(sign);
        }
      }
    }

    function buildEntries(board) {
      for (const c of [...entriesG.children]) entriesG.remove(c);
      for (const [ex] of board.entries) {
        const [cx] = at(ex, 0);
        block(entriesG, mat('#2d3e44'), cx - 4.2, 3, -28, 1.4, 6, 3);
        block(entriesG, mat('#2d3e44'), cx + 4.2, 3, -28, 1.4, 6, 3);
        block(entriesG, mat('#3e545b'), cx, 6.3, -28, 10, 1.2, 3.4);
        block(entriesG, mat('#97f9df', { emissive: '#97f9df', ei: 0.9 }), cx, 5.4, -26.6, 6.6, 0.4, 0.3, { cast: false });
        block(entriesG, mat('#0b1416', { basic: true }), cx, 2.6, -28.6, 7, 5.2, 0.4, { cast: false });
        const r = rails(entriesG, 'S', {});
        r.position.set(cx, 0, -30);
        r.scale.z = 1;
      }
    }

    function buildMarks(o) {
      for (const c of [...marks.children]) marks.remove(c);
      const put = (x, y, color, opacity = 0.85, scale = 1) => {
        const [cx, cz] = at(x, y);
        const m = new T.Mesh(ring, mat(color, { basic: true, opacity }));
        m.rotation.x = -Math.PI / 2;
        m.position.set(cx, 0.45, cz);
        m.scale.setScalar(scale);
        marks.add(m);
      };
      for (const k of o.loops || []) { const [x, y] = k.split(',').map(Number); put(x, y, '#ffb347', 0.7, 0.95); }
      for (const p of o.pings || []) put(p.x, p.y, p.color, 0.8, 0.88);
      for (const k of o.warn || []) { const [x, y] = k.split(',').map(Number); put(x, y, '#ff4d4d', 0.95, 1.05); }
      for (const [x, y] of o.next || []) {
        const [cx, cz] = at(x, y);
        const r = new T.Mesh(rockGeo, mat('#b9b2a6', { basic: true, opacity: 0.28 }));
        r.scale.set(3.4, 2.4, 3.2); r.position.set(cx, 2, cz);
        marks.add(r);
      }
      if (o.selected) put(o.selected.x, o.selected.y, '#ffe7a4', 1, 1.08);
      if (o.work) {
        // #2194.7: a striped barrier and a little crew hut on the closed tile (a dashed ring the beat before)
        const [cx, cz] = at(o.work.x, o.work.y);
        if (o.work.active) {
          for (const dz of [-3.2, 3.2]) {
            block(marks, mat('#ffcf3a', { emissive: '#ffb000', ei: 0.35 }), cx, 2.4, cz + dz, 8.6, 1, 0.6);
            block(marks, mat('#1d1d1d'), cx, 2.4, cz + dz, 2, 1.02, 0.62);
          }
          block(marks, mat('#ff8a2a'), cx + 2.6, 1.6, cz, 1.4, 3.2, 1.4, { geo: cone });
          block(marks, mat('#ff8a2a'), cx - 2.6, 1.6, cz, 1.4, 3.2, 1.4, { geo: cone });
        } else put(o.work.x, o.work.y, '#ffcf3a', 0.9, 1.02);
      }
    }

    // ---- trains
    function car(target, skin, ghost = false) {
      const model = new T.Group();
      const body = (color) => (ghost ? mat(color, { basic: true, opacity: 0.4 }) : mat(color, { rough: 0.5, metal: 0.15 }));
      const cast = !ghost;
      if (skin === 'locos') {
        block(model, body('#19323b'), 0, 1.6, 0, 4.6, 1.2, 7.4, { cast });
        block(model, body(DEPOT_COLORS[target]), 0, 3.1, -0.6, 4.2, 2.2, 5.6, { cast });
        block(model, body('#2a3d45'), 0, 4.7, -1.8, 3.8, 1.4, 2.6, { cast });
        const nose = new T.Mesh(cone, body(DEPOT_COLORS[target]));
        nose.rotation.x = Math.PI / 2; nose.scale.set(3.8, 2.6, 2.4); nose.position.set(0, 2.6, 3.6); nose.castShadow = cast;
        model.add(nose);
      } else {
        block(model, body('#182b34'), 0, 1.5, 0, 6, 1.6, 6, { cast, geo: cyl });
        block(model, body(DEPOT_COLORS[target]), 0, 2.5, 0, 5.4, 0.6, 5.4, { cast, geo: cyl });
        const nose = new T.Mesh(cone, body(DEPOT_COLORS[target]));
        nose.rotation.x = Math.PI / 2; nose.scale.set(2, 2.2, 1.4); nose.position.set(0, 2.2, 3.6); nose.castShadow = cast;
        model.add(nose);
      }
      let lamp = null, star = null;
      if (!ghost) {
        const placard = new T.Mesh(plane, symbolMat(target));
        placard.rotation.x = -Math.PI / 2;
        placard.scale.set(3.6, 3.6, 1);
        placard.position.y = skin === 'locos' ? 4.3 : 2.85;
        const flat = new T.Group(); flat.add(placard); model.add(flat);
        lamp = block(model, mat('#ff3b3b', { emissive: '#ff2020', ei: 1.2 }), 0, 6.2, 0, 1.4, 1.4, 1.4, { geo: ball, cast: false });
        star = block(model, mat('#ffd34d', { emissive: '#ffb800', ei: 0.9 }), 0, 1.1, 0, 6.8, 0.5, 6.8, { geo: cyl, cast: false });
        model.userData.flat = flat;
      }
      return { model, lamp, star };
    }

    function headTo(c, dir) {
      if (!dir) return;
      c.model.rotation.y = THETA[dir];
      if (c.model.userData.flat) c.model.userData.flat.rotation.y = -THETA[dir];   // the shape stays upright
    }

    function glideFor(board) { return Math.max(120, Math.min(900, (board.beatLength || 1) * 700)); }

    function syncTrains(board, o) {
      if (o.skin !== lastSkin) {
        for (const c of cars.values()) stock.remove(c.model);
        cars.clear();
        lastSkin = o.skin;
      }
      const live = new Set();
      const now = performance.now(), dur = glideFor(board);
      for (const t of board.trains) {
        live.add(t.id);
        const [cx, cz] = at(t.x, t.y);
        let c = cars.get(t.id);
        if (!c) {
          c = car(t.target, o.skin);
          stock.add(c.model);
          cars.set(t.id, c);
          c.model.position.set(cx, 0, o.animate ? cz - S : cz);
          c.cell = null;
        }
        if (c.cell !== `${t.x},${t.y}`) {
          c.cell = `${t.x},${t.y}`;
          c.move = o.animate ? { from: c.model.position.clone(), to: new T.Vector3(cx, 0, cz), t0: now, dur } : null;
          if (!o.animate) c.model.position.set(cx, 0, cz);
          const dx = cx - c.model.position.x, dz = cz - c.model.position.z;
          if (Math.abs(dx) + Math.abs(dz) > 0.1) headTo(c, Math.abs(dx) > Math.abs(dz) ? (dx > 0 ? 'E' : 'W') : (dz > 0 ? 'S' : 'N'));
        }
        if (!c.move) headTo(c, o.headings?.get(t.id));
        c.lamp.visible = !!t.held;
        c.star.visible = !!t.express;
      }
      for (const [id, c] of cars) {
        if (live.has(id)) continue;
        const ev = (board.events || []).find((e) => e.id === id);
        if (o.animate && ev && ev.correct && !c.leaving) {
          const [dx] = at(ev.x, 5);
          c.leaving = true;
          headTo(c, 'S');
          c.move = { from: c.model.position.clone(), to: new T.Vector3(dx, 1.2, 31), t0: now, dur, remove: true };
        } else if (!c.leaving) {
          stock.remove(c.model);
          cars.delete(id);
        }
      }
    }

    function ghosts(list) {
      const live = new Set();
      const now = performance.now();
      for (const [id, target, x, y] of list || []) {
        live.add(id);
        let c = ghostCars.get(id);
        const [cx, cz] = at(x, y);
        if (!c) { c = car(target, lastSkin || 'tokens', true); ghostsG.add(c.model); ghostCars.set(id, c); c.model.position.set(cx, 0, cz - S); }
        c.move = { from: c.model.position.clone(), to: new T.Vector3(cx, 0, cz), t0: now, dur: 240 };
      }
      for (const [id, c] of ghostCars) if (!live.has(id)) { ghostsG.remove(c.model); ghostCars.delete(id); }
      kick();
    }

    function burst(x, y, ok) {
      if (x == null || y == null) return;
      const [cx, cz] = y >= 5 ? [at(x, 5)[0], 31] : at(x, y);
      const m = new T.Mesh(ring, new T.MeshBasicMaterial({ color: ok ? '#72e6c2' : '#ff4d4d', transparent: true, opacity: 0.95, depthWrite: false }));
      m.rotation.x = -Math.PI / 2;
      m.position.set(cx, 2, cz);
      fx.add(m);
      bursts.push({ m, t0: performance.now() });
      kick();
    }

    // ---- frame loop: only while something moves
    function paint() {
      frame = 0;
      const now = performance.now();
      let busy = false;
      for (const group of [cars, ghostCars]) {
        for (const [id, c] of group) {
          if (!c.move) continue;
          const k = Math.min(1, (now - c.move.t0) / c.move.dur);
          const e = 1 - (1 - k) ** 2;
          c.model.position.lerpVectors(c.move.from, c.move.to, e);
          if (k >= 1) {
            if (c.move.remove) { stock.remove(c.model); group.delete(id); }
            c.move = null;
          } else busy = true;
        }
      }
      for (let i = bursts.length - 1; i >= 0; i--) {
        const b = bursts[i], k = (now - b.t0) / 650;
        if (k >= 1) { fx.remove(b.m); b.m.material.dispose(); bursts.splice(i, 1); continue; }
        b.m.scale.setScalar(1 + k * 0.9);
        b.m.material.opacity = 0.95 * (1 - k);
        busy = true;
      }
      if (busy) { renderer.render(scene, camera); frame = requestAnimationFrame(paint); }
      else renderer.renderStill(scene, camera);
    }
    function kick() { if (!frame) frame = requestAnimationFrame(paint); }

    function render(board, o = {}) {
      if (!fit()) return;
      lastBoard = board;
      const map = new Map(board.cells.map((c) => [`${c.x},${c.y}`, c]));
      const tk = JSON.stringify([board.cells, board.entries]);
      if (tk !== tilesKey) { tilesKey = tk; buildTiles(board, map); }
      const ek = JSON.stringify(board.entries);
      if (ek !== entriesKey) { entriesKey = ek; buildEntries(board); }
      const mk = JSON.stringify([o.selected, [...(o.warn || [])], [...(o.loops || [])], o.pings, o.next, o.work]);
      if (mk !== marksKey) { marksKey = mk; buildMarks(o); }
      for (const [key, lamp] of lamps) {
        const red = board.trains.some((t) => t.held && `${t.x},${t.y}` === key);
        lamp.material = red ? mat('#ff3b3b', { emissive: '#ff2020', ei: 1.2 }) : mat('#46ff9a', { emissive: '#46ff9a', ei: 1 });
      }
      const headings = new Map();
      for (const t of board.trains) {
        const tile = map.get(`${t.x},${t.y}`);
        if (!tile || tile.kind === 'rock') continue;
        headings.set(t.id, tile.kind === 'bridge' ? OPPOSITE[t.from] : tile.kind === 'sorter' ? ((tile.shapes || []).includes(t.target) ? tile.branch : tile.dir)
          : (tile.kind === 'splitter' || tile.kind === 'switch') ? (tile.state === 1 ? tile.branch : tile.dir) : tile.dir);
      }
      syncTrains(board, { ...o, headings });
      cancelAnimationFrame(frame);
      frame = 0;
      paint();
    }

    function cellAt(clientX, clientY) {
      const r = renderer.domElement.getBoundingClientRect();
      if (!r.width) return null;
      camera.updateMatrixWorld();
      raycaster.setFromCamera({ x: ((clientX - r.left) / r.width) * 2 - 1, y: -((clientY - r.top) / r.height) * 2 + 1 }, camera);
      const p = new T.Vector3();
      if (!raycaster.ray.intersectPlane(floor, p)) return null;
      const x = Math.floor(p.x / S + 2.5), y = Math.floor(p.z / S + 2.5);
      return x >= 0 && x < 5 && y >= 0 && y < 5 ? [x, y] : null;
    }

    function cellPoint(x, y) {
      const [cx, cz] = at(x, y);
      camera.updateMatrixWorld();
      const v = new T.Vector3(cx, 0.5, cz).project(camera);
      return { left: (v.x + 1) / 2 * width, top: (1 - v.y) / 2 * height };
    }

    function dispose() {
      cancelAnimationFrame(frame);
      for (const b of bursts) b.m.material.dispose();
      bursts.length = 0;
      for (const grp of [ground, entriesG, tiles, marks, stock, ghostsG, fx]) {
        while (grp.children.length) grp.remove(grp.children[0]);
        scene.remove(grp);
      }
      cars.clear();
      ghostCars.clear();
      lamps.clear();
      lights.dispose();
      for (const geo of geoms) geo.dispose();
      for (const m of materials.values()) m.dispose();
      for (const t of textures) t.dispose();
      materials.clear();
      renderer.dispose();
      renderer.domElement.remove();
      lastBoard = null;
    }

    return { render, cellAt, cellPoint, ghosts, burst, dispose, get board() { return lastBoard; } };
  }

  return { create };
})();
