// 3D chessboard for UI.chess, drawn with three.js. It mirrors the 2D board (which stays the source of
// truth for selection, targets and promotion): sync() copies the 2D squares' highlight classes onto
// 3D tiles, and taps are mapped back to the same square index. Drag to turn and tilt, right-drag to pan, wheel or pinch to zoom (#40).
const Chess3D = (() => {
  const LIGHT = 0xc89f6e, DARK = 0x74492b;  // darker than the flat board, so the ivory pieces stand out (#26)
  const MARK = { sel: 0x2b8a3e, check: 0xef476f, last: 0xffe066, capture: 0xe8590c, premove: 0x4dabf7, hill: 0xe0b040 };

  /** opts: { canDrag(i) → bool, onDrop(from, to) } for dragging a piece (#806) */
  function create(stage, onSquare, onLost, opts = {}) {
    const T = window.THREE;
    const renderer = GL3.renderer({ alpha: true }, { onLost });
    if (!renderer) return null;
    stage.append(renderer.domElement);

    const scene = new T.Scene(), camera = new T.PerspectiveCamera(36, 1, 0.1, 100);
    // on-demand: shadows are redrawn only on frames where a piece moved (#803), not while the camera turns
    const stg = GL3.stage(renderer, scene, { exposure: 1.0, still: true, hemi: [0xfff4e0, 0x302040, 0.5], key: { i: 0.95, pos: [-9, 7, 3], area: 6, near: 1, far: 30 } });

    // board: frame + 64 tiles (tile index = 2D board's display index: row 0 is the far side)
    const frame = new T.Mesh(new T.BoxGeometry(9, 0.4, 9), new T.MeshStandardMaterial({ color: 0x5b3a1e, roughness: 0.6 }));
    frame.position.y = -0.21; frame.receiveShadow = true; scene.add(frame);
    const tileGeo = new T.BoxGeometry(1, 0.06, 1), tiles = [];
    for (let i = 0; i < 64; i++) {
      const r = Math.floor(i / 8), c = i % 8;
      const tile = new T.Mesh(tileGeo, new T.MeshStandardMaterial({ color: (r + c) % 2 ? DARK : LIGHT, roughness: 0.7 }));
      tile.position.set(c - 3.5, -0.03, r - 3.5); tile.receiveShadow = true; tile.userData.i = i;
      scene.add(tile); tiles.push(tile);
    }
    const dotGeo = new T.CylinderGeometry(0.14, 0.14, 0.02, 24), dotMat = new T.MeshBasicMaterial({ color: MARK.sel, transparent: true, opacity: 0.75 });
    const dots = tiles.map((t) => { const d = new T.Mesh(dotGeo, dotMat); d.position.set(t.position.x, 0.01, t.position.z); d.visible = false; scene.add(d); return d; });
    // #800: a ring round a piece that can be taken, readable from a low camera too
    const ringGeo = new T.TorusGeometry(0.42, 0.035, 8, 40), ringMat = new T.MeshBasicMaterial({ color: MARK.capture });
    const rings = tiles.map((t) => { const g = new T.Mesh(ringGeo, ringMat); g.rotation.x = -Math.PI / 2; g.position.set(t.position.x, 0.02, t.position.z); g.visible = false; scene.add(g); return g; });

    // #798: a–h and 1–8 on all four sides of the frame, the near side the right way up
    const texes = {};
    const labelTex = (ch) => texes[ch] ||= (() => {
      const c = document.createElement('canvas'); c.width = c.height = 64;
      const g = c.getContext('2d'); g.fillStyle = '#f3dfbf'; g.font = 'bold 44px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(ch, 32, 34);
      const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; return t;
    })();
    const labelGeo = new T.PlaneGeometry(0.36, 0.36), labelMats = {};
    const labelMat = (ch) => labelMats[ch] ||= new T.MeshBasicMaterial({ map: labelTex(ch), transparent: true, depthWrite: false });
    const labels = new T.Group(); scene.add(labels);
    let labelSide = null;
    function buildLabels(bottom) {
      if (labelSide === bottom) return;
      labelSide = bottom; labels.clear();
      const file = (c) => (bottom === 'b' ? 'hgfedcba' : 'abcdefgh')[c], rank = (r) => String(bottom === 'b' ? r + 1 : 8 - r);
      const put = (ch, x, z, turn) => { const m = new T.Mesh(labelGeo, labelMat(ch)); m.rotation.set(-Math.PI / 2, 0, turn); m.position.set(x, 0.002, z); labels.add(m); };
      for (let k = 0; k < 8; k++) {
        put(file(k), k - 3.5, 4.25, 0); put(file(k), k - 3.5, -4.25, Math.PI);
        put(rank(k), -4.25, k - 3.5, 0); put(rank(k), 4.25, k - 3.5, Math.PI);
      }
    }

    // pieces: shared geometry per kind, two materials
    const mats = {
      w: new T.MeshStandardMaterial({ color: 0xd8c39c, roughness: 0.5, metalness: 0.05 }),  // ivory, not white, so its shading shows (#307)
      b: new T.MeshStandardMaterial({ color: 0x24201c, roughness: 0.3, metalness: 0.2 }),
    };
    const kinds = buildKinds(T);
    // a dark rim round each white piece: the same shape, a little fatter, drawn inside-out
    const rim = new T.MeshBasicMaterial({ color: 0x2a170a, side: T.BackSide });
    const warmRim = new T.MeshBasicMaterial({ color: 0x9a6a3a, side: T.BackSide });  // #1541 a warm edge on the black pieces, so their outline reads on dark squares
    const pieces = new T.Group(); scene.add(pieces);
    // #1547 the last move as a flat arrow on the board (the 2D board draws its own over the squares)
    const arrowMat = new T.MeshBasicMaterial({ color: 0x7dffa0, transparent: true, opacity: 0.8, depthWrite: false });
    const arrowG = new T.Group(), arrowShaft = new T.Mesh(new T.BoxGeometry(0.12, 0.02, 1), arrowMat), arrowHead = new T.Mesh(new T.ConeGeometry(0.24, 0.42, 14), arrowMat);
    arrowHead.rotation.x = Math.PI / 2; arrowG.add(arrowShaft, arrowHead); arrowG.visible = false; arrowG.renderOrder = 2; scene.add(arrowG);
    // #1548 a red halo under a checked king, breathing while the check stands
    const haloMat = new T.MeshBasicMaterial({ color: 0xff3b3b, transparent: true, opacity: 0.7, depthWrite: false });
    const haloGeo = new T.RingGeometry(0.4, 0.56, 40), halo = new T.Mesh(haloGeo, haloMat);
    halo.rotation.x = -Math.PI / 2; halo.renderOrder = 1; halo.visible = false; scene.add(halo);
    function setArrow(from, to) {
      if (from == null || to == null || from === to || !tiles[from] || !tiles[to]) { arrowG.visible = false; return; }
      const a = tiles[from].position, b = tiles[to].position, dx = b.x - a.x, dz = b.z - a.z, L = Math.hypot(dx, dz);
      arrowG.position.set(a.x, 0.04, a.z); arrowG.rotation.y = Math.atan2(dx, dz);
      arrowShaft.scale.z = Math.max(0.05, L - 0.42); arrowShaft.position.z = (L - 0.42) / 2;
      arrowHead.position.z = L - 0.21; arrowG.visible = true;
    }
    function makePiece(color, kind) {
      const g = new T.Group();
      for (const geo of kinds[kind]) {
        const m = new T.Mesh(geo, mats[color]); m.castShadow = true; g.add(m);
        if (color === 'w') {
          geo.boundingBox || geo.computeBoundingBox();
          const c = geo.boundingBox.getCenter(new T.Vector3()), o = new T.Mesh(geo, rim), k = 1.11;
          o.scale.set(k, 1.03, k); o.position.set(c.x * (1 - k), c.y * -0.03, c.z * (1 - k)); o.raycast = () => {}; g.add(o);  // #1540 visual only: taps go to the square beneath
        } else {
          geo.boundingBox || geo.computeBoundingBox();
          const c = geo.boundingBox.getCenter(new T.Vector3()), o = new T.Mesh(geo, warmRim), k = 1.04;
          o.scale.set(k, 1.02, k); o.position.set(c.x * (1 - k), c.y * -0.02, c.z * (1 - k)); o.raycast = () => {}; g.add(o);
        }
      }
      g.userData.key = color + kind;
      return g;
    }

    // an orbit camera (#40): yaw turns round the board, pitch tilts, dist zooms, (tx, tz) pans
    const HOME = { yaw: 0, pitch: 0.95, dist: 13.5, tx: 0, tz: 0 };
    let { yaw, pitch, dist, tx, tz } = HOME, raf = 0, dirty = true, shadows = true;
    let anims = [];   // {mesh, from, to, lift, start, dur} slides, and {mesh, fade, start, delay, dur} captured pieces
    const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
    function place() {
      pitch = clamp(pitch, 0.3, 1.5); dist = clamp(dist, 6, 22);
      tx = clamp(tx, -4.5, 4.5); tz = clamp(tz, -4.5, 4.5);
      const ox = tx, oz = tz;  // #1543 the orbit turns about the pan centre, not a point nudged toward the viewer
      camera.position.set(ox + Math.sin(yaw) * dist * Math.cos(pitch), -0.4 + dist * Math.sin(pitch), oz + Math.cos(yaw) * dist * Math.cos(pitch));
      camera.lookAt(ox, -0.4, oz);
    }
    const redraw = () => { dirty = true; kick(); };
    const restage = () => { shadows = true; redraw(); };
    function reset() { ({ yaw, pitch, dist, tx, tz } = HOME); redraw(); }
    function pan(dx, dy) {  // screen pixels → board units, in the camera's frame
      const k = (dist / (stage.clientHeight || 300)) * 0.9;
      tx -= (Math.cos(yaw) * dx + Math.sin(yaw) * dy) * k;
      tz -= (-Math.sin(yaw) * dx + Math.cos(yaw) * dy) * k;
      redraw();
    }
    const zoom = (f) => { dist *= f; redraw(); };
    function resize() {
      const w = stage.clientWidth || 300, h = stage.clientHeight || 300;
      renderer.setSize(w, h, false); camera.aspect = w / h;
      // the board's near edge needs ~49° across, so narrow stages get a taller field of view
      camera.fov = Math.max(38, (2 * Math.atan(Math.tan((24.5 * Math.PI) / 180) / camera.aspect) * 180) / Math.PI);
      camera.updateProjectionMatrix(); restage();
    }
    function frameLoop(now) {
      raf = 0;
      if (anims.length) {
        anims = anims.filter((a) => {
          const t = Math.min(1, Math.max(0, (now - a.start - (a.delay || 0)) / a.dur)), e = 1 - (1 - t) ** 3;
          if (a.fade) {   // #802: the captured piece sinks and fades once the capturer is nearly there
            a.mesh.position.y = -0.35 * e; a.mesh.scale.setScalar(1 - 0.35 * e);
            a.mesh.traverse((o) => { if (o.material?.transparent) o.material.opacity = 1 - e; });
            if (t >= 1) { pieces.remove(a.mesh); a.mesh.traverse((o) => { if (o.material?.userData?.own) o.material.dispose(); }); }
          } else {
            const lift = a.lift * Math.sin(Math.PI * Math.max(0, Math.min(1, t)));  // #1542 never below the board
            a.mesh.position.set(a.from.x + (a.to.x - a.from.x) * e, Math.max(0, lift), a.from.z + (a.to.z - a.from.z) * e);
          }
          return t < 1;
        });
        shadows = true; dirty = true;
      }
      if (halo.visible) { haloMat.opacity = 0.45 + 0.35 * Math.sin(now / 180); dirty = true; }
      if (dirty) { place(); if (shadows) { stg.relight(); shadows = false; } renderer.render(scene, camera); dirty = false; }
      if (anims.length || halo.visible) kick();
    }
    const kick = () => { if (!raf) raf = requestAnimationFrame(frameLoop); };

    // input: a tap picks a square. Drag turns the board (a mouse also tilts it); right-drag or shift-drag
    // pans; the wheel or a pinch zooms, and two fingers pan; double-tap resets the view.
    const ray = new T.Raycaster(), ptr = new T.Vector2(), ground = new T.Plane(new T.Vector3(0, 1, 0), 0), hitPt = new T.Vector3();
    const touches = new Map();  // pointerId → {x, y}
    let down = null, pinch = null;
    const el = renderer.domElement;
    el.style.touchAction = 'none';  // #804: one finger turns and tilts the board on a phone too
    const mid = () => { const [a, b] = [...touches.values()]; return { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2, d: Math.hypot(a.x - b.x, a.y - b.y) || 1 }; };
    const aim = (e) => { const rect = el.getBoundingClientRect(); ptr.set(((e.clientX - rect.left) / rect.width) * 2 - 1, -((e.clientY - rect.top) / rect.height) * 2 + 1); ray.setFromCamera(ptr, camera); };
    const pickIndex = (e) => {
      aim(e);
      const hit = ray.intersectObjects([...tiles, ...pieces.children], true)[0];
      let o = hit?.object;
      while (o && o.userData.i == null) o = o.parent;
      return o ? o.userData.i : null;
    };
    const squareAt = (e) => {   // the square under the pointer on the board's plane (a dragged piece is in the way of a ray pick)
      aim(e);
      if (!ray.ray.intersectPlane(ground, hitPt)) return null;
      const c = Math.round(hitPt.x + 3.5), r = Math.round(hitPt.z + 3.5);
      return c >= 0 && c < 8 && r >= 0 && r < 8 ? r * 8 + c : null;
    };
    el.addEventListener('pointerdown', (e) => {
      touches.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (touches.size === 2) { down = null; pinch = mid(); return; }
      const i = e.button === 0 && !e.shiftKey ? pickIndex(e) : null;
      const grab = i != null && opts.canDrag?.(i) ? pieces.children.find((g) => g.userData.i === i) : null;
      down = { x: e.clientX, y: e.clientY, lx: e.clientX, ly: e.clientY, moved: false, from: grab ? i : null, grab,
        pan: e.button === 2 || e.shiftKey, tilt: true };
    });
    el.addEventListener('pointermove', (e) => {
      if (touches.has(e.pointerId)) touches.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (pinch && touches.size === 2) {
        const m = mid();
        zoom(pinch.d / m.d); pan(m.x - pinch.x, m.y - pinch.y);
        pinch = m; return;
      }
      if (!down) return;
      if (Math.hypot(e.clientX - down.x, e.clientY - down.y) > 8) down.moved = true;
      if (!down.moved) return;
      const dx = e.clientX - down.lx, dy = e.clientY - down.ly;
      down.lx = e.clientX; down.ly = e.clientY;
      if (down.grab) {   // #806: carry the piece over the board
        aim(e);
        if (ray.ray.intersectPlane(ground, hitPt)) { down.grab.position.set(clamp(hitPt.x, -4, 4), 0.35, clamp(hitPt.z, -4, 4)); restage(); }
        return;
      }
      if (down.pan) return pan(dx, dy);
      yaw -= dx / 180;
      if (down.tilt) pitch += dy / 220;
      redraw();
    });
    const lift = (e) => { touches.delete(e.pointerId); if (touches.size < 2) pinch = null; };
    const drop = () => { if (down?.grab) { const t = tiles[down.from].position; down.grab.position.set(t.x, 0, t.z); restage(); } };
    el.addEventListener('pointercancel', (e) => { lift(e); drop(); down = null; });
    el.addEventListener('contextmenu', (e) => e.preventDefault());
    el.addEventListener('wheel', (e) => { e.preventDefault(); zoom(Math.exp(e.deltaY * (e.deltaMode ? 0.05 : 0.0015))); }, { passive: false });
    el.addEventListener('pointerup', (e) => {
      lift(e);
      const d = down; down = null;
      if (!d) return;
      if (e.button === 2 && !d.moved) { opts.onCancel?.(); return; }   // #817: right-click cancels a selection or premove
      if (d.grab && d.moved) {
        const to = squareAt(e);
        drop();
        if (to != null && to !== d.from) opts.onDrop?.(d.from, to);
        return;
      }
      if (d.moved || d.pan) return;
      const i = pickIndex(e);
      if (i != null) onSquare(i);
    });
    el.addEventListener('pointerleave', (e) => { lift(e); drop(); down = null; });
    el.addEventListener('dblclick', reset);
    // view buttons, for anyone who doesn't guess the gestures
    const pad = document.createElement('div');
    pad.className = 'c3-pad';
    const turnL = () => { yaw += Math.PI / 8; redraw(); }, turnR = () => { yaw -= Math.PI / 8; redraw(); };
    const tiltU = () => { pitch += 0.15; redraw(); }, tiltD = () => { pitch -= 0.15; redraw(); };
    for (const [label, title, fn] of [['⟲', 'Turn left (Q)', turnL], ['⟳', 'Turn right (E)', turnR],
      ['⤒', 'Tilt up, more top-down (W)', tiltU], ['⤓', 'Tilt down (S)', tiltD],
      ['＋', 'Zoom in (+)', () => zoom(0.85)], ['－', 'Zoom out (−)', () => zoom(1 / 0.85)], ['⌂', 'Reset the view (0)', reset]]) {
      const b = document.createElement('button');
      b.type = 'button'; b.textContent = label; b.title = label === '⌂' ? title + ' (or double-tap the board)' : title;
      b.setAttribute('aria-label', title);
      b.onclick = fn;
      pad.append(b);
    }
    stage.append(pad);
    // #816: the same from the keyboard
    function key(k) {
      const f = { q: turnL, e: turnR, w: tiltU, s: tiltD, '+': () => zoom(0.85), '=': () => zoom(0.85), '-': () => zoom(1 / 0.85), '0': reset }[k];
      if (f) f();
      return !!f;
    }
    const ro = window.ResizeObserver ? new ResizeObserver(resize) : null;
    ro?.observe(stage);
    resize();

    /** pieces: [{i, color, kind}], squares: the 2D board's square elements, slide: {from, to} display indices or null.
     *  Meshes are kept between calls (#801): a piece that stays put is untouched, one that moved slides (the castling
     *  rook with its king), and a captured one fades out under the capturer (#802). */
    function sync(list, squares, bottom, slide, arrow) {
      setArrow(arrow?.from, arrow?.to);
      const ck = squares.findIndex((sq) => sq.classList.contains('check'));
      halo.visible = ck >= 0 && !!tiles[ck];
      if (halo.visible) halo.position.set(tiles[ck].position.x, 0.035, tiles[ck].position.z);
      buildLabels(bottom);
      const old = new Map(pieces.children.filter((g) => !g.userData.dying).map((g) => [g.userData.i, g]));
      const next = new Map(list.map((p) => [p.i, p]));
      const keep = new Set();
      // pieces that stay on their square
      for (const [i, p] of next) { const g = old.get(i); if (g && g.userData.key === p.color + p.kind) { keep.add(g); next.delete(i); old.delete(i); } }
      const now = performance.now();
      const pending = [...old.values()];   // meshes whose square changed: movers or captured
      // the slide the 2D board names first, then any other piece that left a square for a new one (castling's rook)
      const claim = (to, p, preferFrom) => {
        let k = preferFrom != null ? pending.findIndex((g) => g.userData.i === preferFrom && g.userData.key === p.color + p.kind) : -1;
        if (k < 0) k = pending.findIndex((g) => g.userData.key === p.color + p.kind);
        if (k < 0 && slide && slide.to === to) k = pending.findIndex((g) => g.userData.i === slide.from);   // a promotion: the pawn walks there
        return k >= 0 ? pending.splice(k, 1)[0] : null;
      };
      const moves = [];
      const order = [...next.entries()].sort(([a], [b]) => (slide && a === slide.to ? -1 : slide && b === slide.to ? 1 : 0));
      for (const [i, p] of order) {
        let g = slide || pending.length ? claim(i, p, slide && slide.to === i ? slide.from : null) : null;
        const t = tiles[i].position;
        if (g && g.userData.key !== p.color + p.kind) { pieces.remove(g); g = null; }   // promoted: a new piece
        if (g) {
          const f = tiles[g.userData.i].position;
          // #1542 the slide starts at its square's height: no stale height from an earlier lift, no frame below the board
          if (slide) { g.position.set(f.x, 0, f.z); moves.push({ mesh: g, from: { x: f.x, z: f.z }, to: { x: t.x, z: t.z }, lift: p.kind === 'N' ? 0.9 : 0.25, start: now, dur: 380 }); }
          else g.position.set(t.x, 0, t.z);
        } else {
          g = makePiece(p.color, p.kind); g.position.set(t.x, 0, t.z); pieces.add(g);
          if (slide && slide.to === i && slide.from != null) {   // promoted piece: slide from the pawn's square
            const f = tiles[slide.from].position;
            moves.push({ mesh: g, from: { x: f.x, z: f.z }, to: { x: t.x, z: t.z }, lift: 0.25, start: now, dur: 380 });
            g.position.set(f.x, 0, f.z);
          }
        }
        g.userData.i = i;
        g.rotation.y = p.kind === 'N' && p.color !== bottom ? Math.PI : 0;  // knights face the enemy
        keep.add(g);
      }
      // what's left lost its square: captured. Fade it (with its own see-through materials) as the capturer lands.
      for (const g of pending) {
        if (!slide) { pieces.remove(g); continue; }
        g.userData.dying = true; g.userData.i = -1;
        g.traverse((o) => { if (o.isMesh) { const m = o.material.clone(); m.transparent = true; m.userData.own = true; o.material = m; } });
        anims.push({ mesh: g, fade: true, start: now, delay: 240, dur: 320 });
      }
      for (const g of [...pieces.children]) if (!keep.has(g) && !g.userData.dying) pieces.remove(g);
      if (!slide) anims = anims.filter((a) => a.fade);
      const moving = new Set(moves.map((m) => m.mesh));
      anims = anims.filter((a) => !moving.has(a.mesh));
      anims.push(...moves);
      squares.forEach((sq, i) => {
        const cl = sq.classList, base = (Math.floor(i / 8) + (i % 8)) % 2 ? DARK : LIGHT;
        const mark = cl.contains('check') ? MARK.check : cl.contains('sel') ? MARK.sel : cl.contains('premove') ? MARK.premove
          : cl.contains('capture') ? MARK.capture : cl.contains('last') ? MARK.last : cl.contains('hill') ? MARK.hill : null;
        const mat = tiles[i].material;
        mat.color.setHex(base);
        if (mark != null) mat.color.lerp(new T.Color(mark), mark === MARK.hill ? 0.32 : cl.contains('last') && !cl.contains('sel') ? 0.45 : 0.7);
        dots[i].visible = cl.contains('target');
        rings[i].visible = cl.contains('capture');
      });
      restage();
    }

    function dispose() {
      cancelAnimationFrame(raf); ro?.disconnect();
      // #805: everything this board made: frame, tiles and their 64 materials, marks, labels, piece shapes, faded copies
      const seen = new Set(), free = (x) => { if (x && !seen.has(x)) { seen.add(x); x.dispose(); } };
      scene.traverse((o) => { free(o.geometry); [].concat(o.material || []).forEach(free); });
      Object.values(kinds).flat().forEach(free);
      [tileGeo, dotGeo, dotMat, ringGeo, ringMat, labelGeo, rim, warmRim, arrowMat, arrowShaft.geometry, arrowHead.geometry, haloMat, haloGeo, mats.w, mats.b, ...Object.values(labelMats), ...Object.values(texes)].forEach(free);
      stg.dispose(); renderer.dispose(); el.remove(); pad.remove();
    }
    return { sync, dispose, key };
  }

  // Lathe profiles (radius, height) for each piece, plus a few extra parts.
  function buildKinds(T) {
    const lathe = (pts) => new T.LatheGeometry(pts.map(([x, y]) => new T.Vector2(x, y)), 40);
    const at = (geo, x, y, z) => { geo.translate(x, y, z); return geo; };
    const base = (r) => [[0, 0], [r, 0], [r, 0.06], [r - 0.06, 0.1], [r - 0.11, 0.15]];
    const kinds = {
      P: [lathe([...base(0.3), [0.12, 0.3], [0.1, 0.36], [0.17, 0.38], [0.17, 0.41], [0, 0.42]]), at(new T.SphereGeometry(0.13, 24, 16), 0, 0.52, 0)],
      R: [lathe([...base(0.32), [0.19, 0.5], [0.25, 0.53], [0.25, 0.7], [0.15, 0.7], [0.15, 0.64], [0, 0.64]])],
      B: [lathe([...base(0.3), [0.11, 0.5], [0.18, 0.53], [0.18, 0.56], [0, 0.58]]),
        at(new T.SphereGeometry(0.14, 24, 16).scale(1, 1.45, 1), 0, 0.74, 0), at(new T.SphereGeometry(0.045, 12, 8), 0, 0.97, 0)],
      Q: [lathe([...base(0.33), [0.12, 0.6], [0.2, 0.64], [0.2, 0.67], [0.13, 0.7], [0.21, 0.86], [0, 0.84]]),
        at(new T.SphereGeometry(0.075, 16, 12), 0, 0.92, 0)],
      K: [lathe([...base(0.34), [0.13, 0.65], [0.21, 0.69], [0.21, 0.72], [0.14, 0.75], [0.19, 0.9], [0, 0.9]]),
        at(new T.BoxGeometry(0.07, 0.26, 0.07), 0, 1.03, 0), at(new T.BoxGeometry(0.19, 0.07, 0.07), 0, 1.06, 0)],
      N: [lathe([...base(0.31), [0.18, 0.2], [0, 0.21]])],
    };
    for (let k = 0; k < 4; k++) {  // rook battlements
      const a = (k * Math.PI) / 2 + Math.PI / 4;
      kinds.R.push(at(new T.BoxGeometry(0.1, 0.09, 0.1), Math.cos(a) * 0.2, 0.745, Math.sin(a) * 0.2));
    }
    for (let k = 0; k < 8; k++) {  // queen crown
      const a = (k * Math.PI) / 4;
      kinds.Q.push(at(new T.SphereGeometry(0.035, 10, 8), Math.cos(a) * 0.2, 0.87, Math.sin(a) * 0.2));
    }
    // knight head: a horse profile extruded sideways, nose pointing to -z (away from its owner)
    const s = new T.Shape();
    [[-0.2, 0.18], [0.14, 0.18], [0.1, 0.4], [0.27, 0.52], [0.3, 0.63], [0.12, 0.8], [-0.02, 0.86], [-0.05, 0.95],
      [-0.11, 0.85], [-0.2, 0.72], [-0.23, 0.45]].forEach(([x, y], i) => (i ? s.lineTo(x, y) : s.moveTo(x, y)));
    const head = new T.ExtrudeGeometry(s, { depth: 0.16, bevelEnabled: true, bevelThickness: 0.03, bevelSize: 0.03, bevelSegments: 2 });
    head.translate(0, 0, -0.08); head.rotateY(Math.PI / 2);
    kinds.N.push(head);
    return kinds;
  }

  return { create };
})();
