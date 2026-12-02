// 3D field for UI.banner (Hidden Banner), drawn with three.js. Like Chess3D it mirrors the flat board, which stays
// the source of truth: sync() copies each flat square's highlight classes onto a 3D tile, and a tap on a tile or a
// piece is mapped back to the same square index. Pieces are hooded figures on a coloured plinth; hidden ones show a
// cloak and a ❔, seen ones carry their emblem and rank on a floating disc. Drag to turn, pinch or scroll to zoom.
const Banner3D = (() => {
  const GRASS = 0x5f8f4a, GRASS2 = 0x547f41;
  const MARK = { sel: 0x2b8a3e, target: 0xffe066, hit: 0xe8590c, last: 0xf2d38a, can: 0x8fd36b, peek: 0x9b7bff, zone: 0x7fa86a };

  function create(stage, onSquare, onLost) {
    const T = window.THREE;
    const renderer = GL3.renderer({ alpha: true }, { onLost });
    if (!renderer) return null;
    stage.append(renderer.domElement);
    const scene = new T.Scene(), camera = new T.PerspectiveCamera(38, 1, 0.1, 120);
    const stg = GL3.stage(renderer, scene, { exposure: 1.0, still: true, hemi: [0xfff4e0, 0x2a3020, 0.55], key: { i: 1.0, pos: [-7, 11, 6], area: 8, near: 1, far: 40 } });

    let rows = 0, tiles = [], ruinGroup = null, frame = null;
    const tileGeo = new T.BoxGeometry(0.97, 0.12, 0.97);
    const pieces = new T.Group(); scene.add(pieces);
    const ringGeo = new T.TorusGeometry(0.33, 0.035, 8, 32);

    function buildField(h) {
      if (rows === h) return;
      rows = h;
      tiles.forEach((t) => { scene.remove(t); t.material.dispose(); });
      if (frame) scene.remove(frame);
      if (ruinGroup) scene.remove(ruinGroup);
      tiles = [];
      frame = new T.Mesh(new T.BoxGeometry(8.8, 0.3, h + 0.8), new T.MeshStandardMaterial({ color: 0x4a3524, roughness: 0.8 }));
      frame.position.y = -0.2; frame.receiveShadow = true; scene.add(frame);
      for (let i = 0; i < h * 8; i++) {
        const r = Math.floor(i / 8), c = i % 8;
        const t = new T.Mesh(tileGeo, new T.MeshStandardMaterial({ color: (r + c) % 2 ? GRASS2 : GRASS, roughness: 0.95 }));
        t.position.set(c - 3.5, -0.06, r - (h - 1) / 2); t.receiveShadow = true; t.userData.i = i;
        scene.add(t); tiles.push(t);
      }
      ruinGroup = new T.Group(); scene.add(ruinGroup);
    }

    // a hooded figure: plinth, robe (cone), head; the robe and plinth wear the side's colour
    const plinthGeo = new T.CylinderGeometry(0.34, 0.38, 0.12, 28);
    const robeGeo = new T.ConeGeometry(0.26, 0.62, 24);
    const headGeo = new T.SphereGeometry(0.13, 20, 14);
    const hoodGeo = new T.ConeGeometry(0.17, 0.3, 20);
    const discGeo = new T.CircleGeometry(0.3, 32);
    const mats = new Map(), texCache = new Map();
    const mat = (color, o = {}) => {
      const key = color + JSON.stringify(o);
      if (!mats.has(key)) mats.set(key, new T.MeshStandardMaterial({ color: new T.Color(color), roughness: 0.55, ...o }));
      return mats.get(key);
    };
    const cloak = new T.MeshStandardMaterial({ color: 0x2b2733, roughness: 0.9 });
    const skin = new T.MeshStandardMaterial({ color: 0xe8c9a0, roughness: 0.7 });
    const ringMat = new T.MeshBasicMaterial({ color: 0xffffff });
    function emblem(emoji, rank, color, hidden) {
      const key = `${emoji}|${rank}|${color}|${hidden}`;
      if (texCache.has(key)) return texCache.get(key);
      const cv = document.createElement('canvas'); cv.width = cv.height = 128;
      const g = cv.getContext('2d');
      let m = null;
      if (g) {
        g.fillStyle = hidden ? '#2b2733' : '#fbf6ea'; g.beginPath(); g.arc(64, 64, 60, 0, Math.PI * 2); g.fill();
        g.lineWidth = 8; g.strokeStyle = color; g.stroke();
        g.font = `${rank ? 58 : 70}px "Noto Color Emoji", "Apple Color Emoji", "Segoe UI Emoji", sans-serif`;
        g.textAlign = 'center'; g.textBaseline = 'middle';
        g.fillText(emoji, 64, rank ? 54 : 66);
        if (rank) { g.font = 'bold 34px sans-serif'; g.fillStyle = '#222'; g.fillText(rank, 64, 104); }
        const tex = new T.CanvasTexture(cv);
        m = new T.MeshBasicMaterial({ map: tex, transparent: true });
      }
      texCache.set(key, m);
      return m;
    }

    function figure(p) {
      const g = new T.Group();
      const base = new T.Mesh(plinthGeo, mat(p.color, { metalness: 0.2 })); base.position.y = 0.06; base.castShadow = true; g.add(base);
      const robe = new T.Mesh(robeGeo, p.hidden && !p.own ? cloak : mat(p.color)); robe.position.y = 0.43; robe.castShadow = true; g.add(robe);
      const head = new T.Mesh(headGeo, p.hidden && !p.own ? cloak : skin); head.position.y = 0.8; head.castShadow = true; g.add(head);
      const hood = new T.Mesh(hoodGeo, p.hidden && !p.own ? cloak : mat(p.color)); hood.position.y = 0.95; g.add(hood);
      const em = emblem(p.emoji, p.rank, p.color, p.hidden && p.emoji === '❔');
      if (em) {
        const disc = new T.Mesh(discGeo, em);
        disc.position.y = 1.38; disc.userData.face = true; g.add(disc);
      }
      if (p.peek) { const ring = new T.Mesh(ringGeo, ringMat); ring.rotation.x = -Math.PI / 2; ring.position.y = 0.14; g.add(ring); }
      return g;
    }

    // orbit camera, as Chess3D
    const HOME = { yaw: 0, pitch: 0.95, dist: 15, tx: 0, tz: 0.4 };
    let { yaw, pitch, dist, tx, tz } = HOME, raf = 0, anim = null, dirty = true;
    const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
    function place() {
      pitch = clamp(pitch, 0.35, 1.5); dist = clamp(dist, 6, 26);
      tx = clamp(tx, -4.5, 4.5); tz = clamp(tz, -5.5, 5.5);
      camera.position.set(tx + Math.sin(yaw) * dist * Math.cos(pitch), dist * Math.sin(pitch), tz + Math.cos(yaw) * dist * Math.cos(pitch));
      camera.lookAt(tx, 0, tz);
      // the emblem discs face the camera
      for (const g of pieces.children) for (const m of g.children) if (m.userData.face) m.quaternion.copy(camera.quaternion);
    }
    const redraw = () => { dirty = true; kick(); };
    function reset() { ({ yaw, pitch, dist, tx, tz } = HOME); redraw(); }
    const zoom = (f) => { dist *= f; redraw(); };
    function resize() {
      const w = stage.clientWidth || 300, h = stage.clientHeight || 300;
      renderer.setSize(w, h, false); camera.aspect = w / h;
      camera.fov = Math.max(38, (2 * Math.atan(Math.tan((25 * Math.PI) / 180) / camera.aspect) * 180) / Math.PI);
      camera.updateProjectionMatrix(); dirty = true; kick();
    }
    function frameLoop(now) {
      raf = 0;
      if (anim) {
        const t = Math.min(1, (now - anim.start) / anim.dur), e = 1 - (1 - t) ** 3;
        anim.mesh.position.set(anim.from.x + (anim.to.x - anim.from.x) * e, 0.35 * Math.sin(Math.PI * t), anim.from.z + (anim.to.z - anim.from.z) * e);
        if (t >= 1) anim = null;
        dirty = true;
      }
      if (dirty) { place(); stg.relight(); renderer.render(scene, camera); dirty = false; }
      if (anim) kick();
    }
    const kick = () => { if (!raf) raf = requestAnimationFrame(frameLoop); };

    const ray = new T.Raycaster(), ptr = new T.Vector2(), touches = new Map();
    let down = null, pinch = null;
    const el = renderer.domElement;
    el.style.touchAction = 'pan-y';
    const mid = () => { const [a, b] = [...touches.values()]; return { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2, d: Math.hypot(a.x - b.x, a.y - b.y) || 1 }; };
    el.addEventListener('pointerdown', (e) => {
      touches.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (touches.size === 2) { down = null; pinch = mid(); return; }
      down = { x: e.clientX, y: e.clientY, lx: e.clientX, ly: e.clientY, moved: false, tilt: e.pointerType === 'mouse' };
    });
    el.addEventListener('pointermove', (e) => {
      if (touches.has(e.pointerId)) touches.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (pinch && touches.size === 2) { const m = mid(); zoom(pinch.d / m.d); pinch = m; return; }
      if (!down) return;
      if (Math.hypot(e.clientX - down.x, e.clientY - down.y) > 8) down.moved = true;
      if (!down.moved) return;
      const dx = e.clientX - down.lx, dy = e.clientY - down.ly;
      down.lx = e.clientX; down.ly = e.clientY;
      yaw -= dx / 180;
      if (down.tilt) pitch += dy / 220;
      redraw();
    });
    const lift = (e) => { touches.delete(e.pointerId); if (touches.size < 2) pinch = null; };
    el.addEventListener('pointercancel', (e) => { lift(e); down = null; });
    el.addEventListener('pointerleave', (e) => { lift(e); down = null; });
    el.addEventListener('wheel', (e) => { e.preventDefault(); zoom(Math.exp(e.deltaY * (e.deltaMode ? 0.05 : 0.0015))); }, { passive: false });
    el.addEventListener('pointerup', (e) => {
      lift(e);
      const d = down; down = null;
      if (!d || d.moved) return;
      const rect = el.getBoundingClientRect();
      ptr.set(((e.clientX - rect.left) / rect.width) * 2 - 1, -((e.clientY - rect.top) / rect.height) * 2 + 1);
      ray.setFromCamera(ptr, camera);
      const hit = ray.intersectObjects([...tiles, ...pieces.children], true)[0];
      let o = hit?.object;
      while (o && o.userData.i == null) o = o.parent;
      if (o) onSquare(o.userData.i);
    });
    el.addEventListener('dblclick', reset);
    const pad = document.createElement('div');
    pad.className = 'hb-pad';
    for (const [label, title, fn] of [['⟲', 'Turn left', () => { yaw += Math.PI / 8; redraw(); }], ['⟳', 'Turn right', () => { yaw -= Math.PI / 8; redraw(); }],
      ['⤒', 'More top-down', () => { pitch += 0.15; redraw(); }], ['⤓', 'Tilt down', () => { pitch -= 0.15; redraw(); }],
      ['＋', 'Zoom in', () => zoom(0.85)], ['－', 'Zoom out', () => zoom(1 / 0.85)], ['⌂', 'Reset the view', reset]]) {
      const b = document.createElement('button');
      b.type = 'button'; b.textContent = label; b.title = title; b.setAttribute('aria-label', title);
      b.onclick = fn;
      pad.append(b);
    }
    stage.append(pad);
    const ro = window.ResizeObserver ? new ResizeObserver(resize) : null;
    ro?.observe(stage);
    resize();

    function ruins(squares) {
      ruinGroup.clear();
      const stone = mat('#8d8a80', { roughness: 0.95 }), dark = mat('#6e6b62', { roughness: 0.95 });
      squares.forEach((q, i) => {
        if (!q.classList.contains('ruin')) return;
        const t = tiles[i].position;
        const blk = new T.Mesh(new T.BoxGeometry(0.9, 0.25 + ((i * 37) % 5) * 0.08, 0.9), i % 2 ? stone : dark);
        blk.position.set(t.x, 0.12, t.z); blk.castShadow = blk.receiveShadow = true; ruinGroup.add(blk);
        const col = new T.Mesh(new T.CylinderGeometry(0.13, 0.15, 0.5 + ((i * 13) % 4) * 0.25, 12), stone);
        col.position.set(t.x + ((i % 3) - 1) * 0.22, 0.45, t.z + 0.18); col.castShadow = true; ruinGroup.add(col);
      });
    }

    /** list: [{i, color, emoji, rank, hidden, own, peek, id}]; squares: the flat board's squares; slide: {from, to, id} */
    function sync(list, squares, h, slide) {
      buildField(h);
      if (!ruinGroup.children.length) ruins(squares);
      pieces.clear();
      for (const p of list) {
        const g = figure(p), t = tiles[p.i].position;
        g.position.set(t.x, 0, t.z); g.userData.i = p.i;
        pieces.add(g);
        if (slide && slide.to === p.i && p.id === slide.id && slide.from !== slide.to) {
          const f = tiles[slide.from].position;
          anim = { mesh: g, from: { x: f.x, z: f.z }, to: { x: t.x, z: t.z }, start: performance.now(), dur: 420 };
          g.position.set(f.x, 0, f.z);
        }
      }
      squares.forEach((q, i) => {
        const cl = q.classList, r = Math.floor(i / 8), c = i % 8;
        const m = tiles[i].material;
        m.color.setHex(cl.contains('ruin') ? 0x6b6658 : (r + c) % 2 ? GRASS2 : GRASS);
        const mark = cl.contains('sel') ? MARK.sel : cl.contains('hit') ? MARK.hit : cl.contains('target') ? MARK.target
          : cl.contains('peekable') ? MARK.peek : cl.contains('last') ? MARK.last : cl.contains('can') ? MARK.can : cl.contains('mine-zone') ? MARK.zone : null;
        if (mark != null) m.color.lerp(new T.Color(mark), cl.contains('can') || cl.contains('mine-zone') || cl.contains('last') ? 0.35 : 0.7);
      });
      dirty = true; kick();
    }

    function dispose() {
      cancelAnimationFrame(raf); ro?.disconnect();
      texCache.forEach((m) => { m?.map?.dispose(); m?.dispose(); });
      stg.dispose(); renderer.dispose(); el.remove(); pad.remove();
    }
    return { sync, dispose };
  }
  return { create };
})();
