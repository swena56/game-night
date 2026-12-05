// Shadow Forge: 3D silhouette sculpting in three.js (via GL3) with an interactive 2D fallback.
// Place glowing voxels inside an N×N×N crystal cage so Front, Side, and Top spotlights cast
// the exact target shadows on the Back, Left, and Floor walls simultaneously.
UI.shadowforge = (() => {
  let S, ctx, V, clk = null, busy = false;
  let gl = null, flat = null, raf = 0, ro = null, keyFn = null;
  let activeY = 0, roundKey = '', seenDone = false, showSol = false;
  let wallDone = { front: false, side: false, top: false };
  const LAYER_HEX = [0xf5c04e, 0xf2785c, 0xc77dff, 0x4cc9f0, 0x52e5a8];
  const LAYER_CSS = ['#f5c04e', '#f2785c', '#c77dff', '#4cc9f0', '#52e5a8'];
  const $ = (id) => document.getElementById(id);
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

  const coords = (idx, n) => [idx % n, Math.floor(idx / (n * n)), Math.floor(idx / n) % n];
  const vidx = (x, y, z, n) => y * n * n + z * n + x;

  function project(voxels, n) {
    const mk = () => Array.from({ length: n }, () => new Uint8Array(n));
    const front = mk(), side = mk(), top = mk();
    for (const i of voxels) {
      const [x, y, z] = coords(i, n);
      front[y][x] = 1;
      side[y][z] = 1;
      top[z][x] = 1;
    }
    return { front, side, top };
  }

  function isSpill(idx, targets, n) {
    const [x, y, z] = coords(idx, n);
    return !(targets.front[y][x] && targets.side[y][z] && targets.top[z][x]);
  }

  function wallStats(targets, cur, n) {
    const out = {};
    for (const w of ['front', 'side', 'top']) {
      let matched = 0, total = 0, spills = 0;
      for (let r = 0; r < n; r++) {
        for (let c = 0; c < n; c++) {
          if (targets[w][r][c]) {
            total++;
            if (cur[w][r][c]) matched++;
          } else if (cur[w][r][c]) {
            spills++;
          }
        }
      }
      out[w] = { matched, total, spills, ok: matched === total && spills === 0 };
    }
    return out;
  }

  const live = () => S?.phase === 'playing' && V?.stage === 'play' && V.playing && !V.done && !V.banked && !!ctx?.act;
  const shownVoxels = () => (V?.stage === 'reveal' && showSol && V.solution ? V.solution : (V?.voxels || []));

  function send(type, extra = {}) {
    if (!live() || busy) return;
    busy = true;
    ctx.act(type, extra).catch((err) => ctx.toast(err?.message || 'Not right now.')).finally(() => { busy = false; });
  }

  function setLayer(y) {
    if (!V) return;
    const ny = clamp(y, 0, V.n - 1);
    if (ny === activeY) return;
    activeY = ny;
    ctx?.sfx?.('tick');
    syncLayers();
    gl?.setLayer(activeY);
    flat?.draw();
  }

  // ---------- Three.js scene
  function buildGL(stage) {
    const T = window.THREE;
    if (!T) return null;
    const renderer = GL3.renderer({ antialias: true }, {
      onLost: () => {
        destroyGL();
        GL3.revive(stage, {
          build: () => { gl = buildGL(stage); if (gl && V) gl.sync(V, shownVoxels(), activeY); return gl; },
          flat: () => { flat = buildFlat(stage); flat.draw(); },
          unflat: () => { flat = null; },
        });
      },
    });
    if (!renderer) return null;
    stage.append(renderer.domElement);

    const scene = new T.Scene();
    const camera = new T.PerspectiveCamera(38, 1, 0.1, 600);
    const stg = GL3.stage(renderer, scene, {
      exposure: 1.08,
      hemi: [0xe8ecff, 0x16192c, 0.65],
      key: { i: 1.05, pos: [7, 12, 9], area: 8, near: 1, far: 40, map: 1024 },
      sky: { top: 0x070916, horizon: 0x182040, bottom: 0x0a0d1a, band: 0.18, stars: 160 },
      fog: [0x0a0d1a, 24, 60],
    });
    const rim = new T.DirectionalLight(0x88b8ff, 0.45);
    rim.position.set(-8, 6, -9);
    scene.add(rim);

    const root = new T.Group();
    scene.add(root);

    // Camera orbit state (target + smooth lerp)
    const cam = { yaw: 0.78, pitch: 0.60, dist: 10.5, tyaw: 0.78, tpitch: 0.60, tdist: 10.5 };
    const presets = (n) => ({
      '3d': { yaw: 0.78, pitch: 0.58, dist: n * 2.55 },
      front: { yaw: 0.0, pitch: 0.08, dist: n * 2.35 },
      side: { yaw: Math.PI / 2, pitch: 0.08, dist: n * 2.35 },
      top: { yaw: 0.0, pitch: 1.46, dist: n * 2.45 },
    });

    // Shared geometries & materials
    const parts = [];
    const trackG = (g) => { parts.push(g); return g; };
    const mats = [];
    const trackM = (m) => { mats.push(m); return m; };

    const voxGeo = trackG(new T.BoxGeometry(0.84, 0.84, 0.84));
    const voxEdgeGeo = trackG(new T.EdgesGeometry(voxGeo));
    const padGeo = trackG(new T.PlaneGeometry(0.88, 0.88));
    const tileGeo = trackG(new T.BoxGeometry(0.90, 0.90, 0.06));
    const ringGeo = trackG(new T.RingGeometry(0.32, 0.44, 24));

    const layerMats = LAYER_HEX.map((c) => trackM(new T.MeshStandardMaterial({
      color: c, roughness: 0.25, metalness: 0.18, emissive: c, emissiveIntensity: 0.18,
    })));
    const spillEdgeMat = trackM(new T.LineBasicMaterial({ color: 0xff4d6d }));
    const okEdgeMat = trackM(new T.LineBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.28 }));
    const ghostOkMat = trackM(new T.MeshStandardMaterial({
      color: 0x52e5a8, emissive: 0x52e5a8, emissiveIntensity: 0.35, transparent: true, opacity: 0.42, depthWrite: false,
    }));
    const ghostBadMat = trackM(new T.MeshStandardMaterial({
      color: 0xff4d6d, emissive: 0xff4d6d, emissiveIntensity: 0.45, transparent: true, opacity: 0.48, depthWrite: false,
    }));

    // Tile materials by state
    const M_TILE = {
      empty: trackM(new T.MeshStandardMaterial({ color: 0x1a2038, roughness: 0.85, metalness: 0.1 })),
      target: trackM(new T.MeshStandardMaterial({ color: 0x3b2c1a, emissive: 0xf5b841, emissiveIntensity: 0.48, roughness: 0.5 })),
      match: trackM(new T.MeshStandardMaterial({ color: 0x163832, emissive: 0x38d9a9, emissiveIntensity: 0.58, roughness: 0.35 })),
      spill: trackM(new T.MeshStandardMaterial({ color: 0x4a1624, emissive: 0xff4d6d, emissiveIntensity: 0.72, roughness: 0.35 })),
    };

    const crossMatOk = trackM(new T.MeshBasicMaterial({ color: 0x66f0c8, side: T.DoubleSide, transparent: true, opacity: 0.9 }));
    const crossMatBad = trackM(new T.MeshBasicMaterial({ color: 0xff4d6d, side: T.DoubleSide, transparent: true, opacity: 0.95 }));

    let builtN = 0;
    const wallMeshes = { front: [], side: [], top: [] };
    const lamps = { front: null, side: null, top: null };
    const padMeshes = [];
    const planeGroup = new T.Group();
    const voxelGroup = new T.Group();
    const voxelMap = new Map(); // idx -> { mesh, edge, targetScale, spill }

    const ghost = new T.Mesh(voxGeo, ghostOkMat);
    ghost.visible = false;
    const crossF = new T.Mesh(ringGeo, crossMatOk); crossF.visible = false;
    const crossS = new T.Mesh(ringGeo, crossMatOk); crossS.rotation.y = Math.PI / 2; crossS.visible = false;
    const crossT = new T.Mesh(ringGeo, crossMatOk); crossT.rotation.x = -Math.PI / 2; crossT.visible = false;

    function buildCage(n) {
      builtN = n;
      root.clear();
      planeGroup.clear();
      voxelGroup.clear();
      voxelMap.clear();
      wallMeshes.front.length = wallMeshes.side.length = wallMeshes.top.length = 0;
      padMeshes.length = 0;

      const half = (n - 1) / 2;
      const wallOff = half + 0.58;

      // Outer wireframe cage
      const cage = new T.LineSegments(
        trackG(new T.EdgesGeometry(new T.BoxGeometry(n, n, n))),
        trackM(new T.LineBasicMaterial({ color: 0x6a7bb8, transparent: true, opacity: 0.45 }))
      );
      root.add(cage);

      // Backing plates for the 3 walls
      const plateMat = trackM(new T.MeshStandardMaterial({ color: 0x101426, roughness: 0.9, metalness: 0.15 }));
      const plateGeo = trackG(new T.BoxGeometry(n + 0.24, n + 0.24, 0.08));
      const pF = new T.Mesh(plateGeo, plateMat); pF.position.set(0, 0, -wallOff - 0.05); root.add(pF);
      const pS = new T.Mesh(plateGeo, plateMat); pS.rotation.y = Math.PI / 2; pS.position.set(-wallOff - 0.05, 0, 0); root.add(pS);
      const pT = new T.Mesh(plateGeo, plateMat); pT.rotation.x = -Math.PI / 2; pT.position.set(0, -wallOff - 0.05, 0); root.add(pT);

      // Wall tiles
      for (let r = 0; r < n; r++) {
        wallMeshes.front[r] = [];
        wallMeshes.side[r] = [];
        wallMeshes.top[r] = [];
        for (let c = 0; c < n; c++) {
          // Front wall: [y=r][x=c] at z = -wallOff
          const tf = new T.Mesh(tileGeo, M_TILE.empty);
          tf.position.set(c - half, r - half, -wallOff);
          root.add(tf);
          wallMeshes.front[r][c] = tf;

          // Side wall: [y=r][z=c] at x = -wallOff
          const ts = new T.Mesh(tileGeo, M_TILE.empty);
          ts.rotation.y = Math.PI / 2;
          ts.position.set(-wallOff, r - half, c - half);
          root.add(ts);
          wallMeshes.side[r][c] = ts;

          // Floor (Top): [z=r][x=c] at y = -wallOff
          const tt = new T.Mesh(tileGeo, M_TILE.empty);
          tt.rotation.x = -Math.PI / 2;
          tt.position.set(c - half, -wallOff, r - half);
          root.add(tt);
          wallMeshes.top[r][c] = tt;
        }
      }

      // Three spotlight fixtures + soft volumetric light cones
      const makeLamp = (pos, look, axis) => {
        const g = new T.Group();
        const body = new T.Mesh(
          trackG(new T.CylinderGeometry(0.18, 0.30, 0.36, 16)),
          trackM(new T.MeshStandardMaterial({ color: 0x2b3252, metalness: 0.7, roughness: 0.3 }))
        );
        const bulbMat = trackM(new T.MeshBasicMaterial({ color: 0xffd166 }));
        const bulb = new T.Mesh(trackG(new T.SphereGeometry(0.16, 12, 10)), bulbMat);
        bulb.position.y = -0.18;
        const coneMat = trackM(new T.MeshBasicMaterial({
          color: 0xffd166, transparent: true, opacity: 0.06, side: T.DoubleSide, depthWrite: false, blending: T.AdditiveBlending,
        }));
        const cone = new T.Mesh(trackG(new T.ConeGeometry(n * 0.56, n + 1.4, 24, 1, true)), coneMat);
        cone.position.y = -(n + 1.4) / 2 - 0.18;
        g.add(body, bulb, cone);
        g.position.set(...pos);
        // Orient -Y of lamp group toward look target
        const dir = new T.Vector3(...look).sub(g.position).normalize();
        g.quaternion.setFromUnitVectors(new T.Vector3(0, -1, 0), dir);
        root.add(g);
        lamps[axis] = { bulbMat, coneMat };
      };
      const distL = half + 2.25;
      makeLamp([0, 0, distL], [0, 0, 0], 'front');
      makeLamp([distL, 0, 0], [0, 0, 0], 'side');
      makeLamp([0, distL, 0], [0, 0, 0], 'top');

      // Active horizontal sculpting layer plane
      const frame = new T.LineSegments(
        trackG(new T.EdgesGeometry(new T.BoxGeometry(n + 0.08, 0.04, n + 0.08))),
        trackM(new T.LineBasicMaterial({ color: 0x74c0fc, transparent: true, opacity: 0.85 }))
      );
      planeGroup.add(frame);
      const padMat = trackM(new T.MeshBasicMaterial({
        color: 0x74c0fc, transparent: true, opacity: 0.10, side: T.DoubleSide, depthWrite: false,
      }));
      for (let z = 0; z < n; z++) {
        for (let x = 0; x < n; x++) {
          const pad = new T.Mesh(padGeo, padMat);
          pad.rotation.x = -Math.PI / 2;
          pad.position.set(x - half, 0, z - half);
          pad.userData = { pad: true, x, z };
          planeGroup.add(pad);
          padMeshes.push(pad);
        }
      }
      root.add(planeGroup, voxelGroup, ghost, crossF, crossS, crossT);

      const p0 = presets(n)['3d'];
      Object.assign(cam, { yaw: p0.yaw, pitch: p0.pitch, dist: p0.dist, tyaw: p0.yaw, tpitch: p0.pitch, tdist: p0.dist });
    }

    function setLayerPos(y) {
      if (!builtN) return;
      const half = (builtN - 1) / 2;
      planeGroup.position.y = y - half - 0.42;
      planeGroup.visible = live();
    }

    function sync(v, voxels, y) {
      if (builtN !== v.n) buildCage(v.n);
      const n = v.n, half = (n - 1) / 2;
      setLayerPos(y);

      const cur = project(voxels, n);
      const stats = wallStats(v.targets, cur, n);
      for (const w of ['front', 'side', 'top']) {
        for (let r = 0; r < n; r++) {
          for (let c = 0; c < n; c++) {
            const t = v.targets[w][r][c], h = cur[w][r][c];
            wallMeshes[w][r][c].material = t ? (h ? M_TILE.match : M_TILE.target) : (h ? M_TILE.spill : M_TILE.empty);
          }
        }
        const col = stats[w].ok ? 0x38d9a9 : (stats[w].spills ? 0xff4d6d : 0xffd166);
        lamps[w]?.bulbMat.color.setHex(col);
        lamps[w]?.coneMat.color.setHex(col);
        if (lamps[w]) lamps[w].coneMat.opacity = stats[w].ok ? 0.11 : 0.055;
      }

      // Reconcile voxel meshes
      const want = new Set(voxels);
      for (const [idx, rec] of voxelMap) {
        if (!want.has(idx)) {
          voxelGroup.remove(rec.mesh);
          voxelMap.delete(idx);
        }
      }
      for (const idx of want) {
        const spill = isSpill(idx, v.targets, n);
        let rec = voxelMap.get(idx);
        if (!rec) {
          const [x, vy, z] = coords(idx, n);
          const mesh = new T.Mesh(voxGeo, layerMats[vy % layerMats.length]);
          mesh.position.set(x - half, vy - half, z - half);
          mesh.scale.setScalar(0.01);
          mesh.castShadow = true;
          mesh.receiveShadow = true;
          mesh.userData = { voxel: true, idx, y: vy };
          const edge = new T.LineSegments(voxEdgeGeo, spill ? spillEdgeMat : okEdgeMat);
          edge.scale.setScalar(1.015);
          mesh.add(edge);
          voxelGroup.add(mesh);
          rec = { mesh, edge, s: 0.01, spill };
          voxelMap.set(idx, rec);
        } else {
          rec.spill = spill;
          rec.edge.material = spill ? spillEdgeMat : okEdgeMat;
        }
      }
    }

    // Raycasting & pointer interaction
    const ray = new T.Raycaster();
    const ndc = new T.Vector2();
    let drag = null, hover = null;

    function pickAt(clientX, clientY) {
      if (!builtN || !V) return null;
      const rect = renderer.domElement.getBoundingClientRect();
      if (!rect.width || !rect.height) return null;
      ndc.x = ((clientX - rect.left) / rect.width) * 2 - 1;
      ndc.y = -((clientY - rect.top) / rect.height) * 2 + 1;
      ray.setFromCamera(ndc, camera);

      const voxMeshes = [...voxelMap.values()].map((r) => r.mesh);
      const hitVox = ray.intersectObjects(voxMeshes, false);
      const hitActiveVox = hitVox.find((h) => h.object.userData.y === activeY);
      if (hitActiveVox) return { kind: 'voxel', idx: hitActiveVox.object.userData.idx };

      const hitPad = ray.intersectObjects(padMeshes, false)[0];
      if (hitPad) {
        const { x, z } = hitPad.object.userData;
        const idx = vidx(x, activeY, z, builtN);
        if (voxelMap.has(idx)) return { kind: 'voxel', idx };
        return { kind: 'pad', x, y: activeY, z, idx };
      }

      if (hitVox[0]) return { kind: 'voxel', idx: hitVox[0].object.userData.idx };
      return null;
    }

    function updateHover(hit) {
      hover = hit;
      if (!hit || hit.kind !== 'pad' || !live() || !V) {
        ghost.visible = crossF.visible = crossS.visible = crossT.visible = false;
        renderer.domElement.style.cursor = hit && live() ? 'pointer' : (drag ? 'grabbing' : 'grab');
        return;
      }
      const n = V.n, half = (n - 1) / 2, wallOff = half + 0.54;
      const bad = isSpill(hit.idx, V.targets, n);
      ghost.visible = true;
      ghost.material = bad ? ghostBadMat : ghostOkMat;
      ghost.position.set(hit.x - half, hit.y - half, hit.z - half);

      const cm = bad ? crossMatBad : crossMatOk;
      crossF.material = crossS.material = crossT.material = cm;
      crossF.position.set(hit.x - half, hit.y - half, -wallOff); crossF.visible = true;
      crossS.position.set(-wallOff, hit.y - half, hit.z - half); crossS.visible = true;
      crossT.position.set(hit.x - half, -wallOff, hit.z - half); crossT.visible = true;
      renderer.domElement.style.cursor = 'pointer';
    }

    const dom = renderer.domElement;
    dom.style.touchAction = 'none';
    dom.addEventListener('pointerdown', (e) => {
      try { dom.setPointerCapture(e.pointerId); } catch {}
      drag = { id: e.pointerId, x: e.clientX, y: e.clientY, x0: e.clientX, y0: e.clientY, moved: 0 };
    });
    dom.addEventListener('pointermove', (e) => {
      if (drag && drag.id === e.pointerId) {
        const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
        drag.moved += Math.hypot(dx, dy);
        drag.x = e.clientX; drag.y = e.clientY;
        if (drag.moved > 5) {
          cam.tyaw -= dx * 0.008;
          cam.tpitch = clamp(cam.tpitch + dy * 0.007, 0.06, 1.48);
          updateHover(null);
        }
      } else if (e.pointerType === 'mouse') {
        updateHover(pickAt(e.clientX, e.clientY));
      }
    });
    dom.addEventListener('pointerup', (e) => {
      if (!drag || drag.id !== e.pointerId) return;
      const wasTap = drag.moved < 8;
      drag = null;
      if (wasTap && live()) {
        const hit = pickAt(e.clientX, e.clientY);
        if (hit) {
          const removing = hit.kind === 'voxel';
          const bad = !removing && isSpill(hit.idx, V.targets, V.n);
          ctx?.sfx?.(removing ? 'tick' : (bad ? 'buzz' : 'pop'));
          if (bad) GL3.shake(camera, 0.08);
          send('toggle', { idx: hit.idx });
          updateHover(null);
        }
      }
    });
    dom.addEventListener('pointerleave', () => updateHover(null));
    dom.addEventListener('wheel', (e) => {
      e.preventDefault();
      if (e.shiftKey && V) {
        setLayer(activeY + (e.deltaY < 0 ? 1 : -1));
      } else {
        const n = builtN || 4;
        cam.tdist = clamp(cam.tdist * (1 + e.deltaY * 0.001), n * 1.6, n * 4.2);
      }
    }, { passive: false });

    function resize() {
      const w = stage.clientWidth || 400, h = stage.clientHeight || 360;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
    }
    ro = new ResizeObserver(resize);
    ro.observe(stage);
    resize();

    let last = performance.now();
    function frame(now) {
      raf = requestAnimationFrame(frame);
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;

      // Smooth camera orbit
      const k = 1 - Math.exp(-12 * dt);
      cam.yaw += (cam.tyaw - cam.yaw) * k;
      cam.pitch += (cam.tpitch - cam.pitch) * k;
      cam.dist += (cam.tdist - cam.dist) * k;
      const cp = Math.cos(cam.pitch);
      camera.position.set(
        cam.dist * cp * Math.sin(cam.yaw),
        cam.dist * Math.sin(cam.pitch),
        cam.dist * cp * Math.cos(cam.yaw)
      );
      camera.lookAt(0, 0, 0);
      GL3.tickShake(camera, dt);
      stg.follow(camera);

      // Animate voxel pop-in & spill pulse
      const pulse = 0.5 + 0.5 * Math.sin(now * 0.01);
      for (const rec of voxelMap.values()) {
        if (rec.s < 1) {
          rec.s = Math.min(1, rec.s + dt * 7.5);
          const ease = 1 - Math.pow(1 - rec.s, 3);
          rec.mesh.scale.setScalar(ease);
        }
        if (rec.spill) rec.edge.scale.setScalar(1.015 + 0.035 * pulse);
      }
      if (ghost.visible) {
        ghost.scale.setScalar(0.92 + 0.04 * Math.sin(now * 0.008));
      }

      renderer.render(scene, camera);
    }
    raf = requestAnimationFrame(frame);

    return {
      sync,
      setLayer: setLayerPos,
      preset: (name) => {
        const p = presets(builtN || 4)[name];
        if (p) Object.assign(cam, { tyaw: p.yaw, tpitch: p.pitch, tdist: p.dist });
      },
      shake: (amt) => GL3.shake(camera, amt),
      dispose: () => {
        cancelAnimationFrame(raf);
        ro?.disconnect(); ro = null;
        stg.dispose();
        parts.forEach((g) => g.dispose());
        mats.forEach((m) => m.dispose());
        renderer.dispose();
        dom.remove();
      },
    };
  }

  function destroyGL() {
    if (gl) { gl.dispose(); gl = null; }
  }

  // ---------- 2D fallback (GL3.revive)
  function buildFlat(stage) {
    const wrap = document.createElement('div');
    wrap.className = 'sf-flat';
    stage.append(wrap);

    function draw() {
      if (!V) return;
      const n = V.n, voxels = shownVoxels(), cur = project(voxels, n);
      const set = new Set(voxels);
      const wallHtml = (key, label) => {
        let cells = '';
        for (let r = n - 1; r >= 0; r--) {
          const rowIdx = key === 'top' ? (n - 1 - r) : r;
          for (let c = 0; c < n; c++) {
            const t = V.targets[key][rowIdx][c], h = cur[key][rowIdx][c];
            const cls = t ? (h ? 'match' : 'target') : (h ? 'spill' : '');
            cells += `<i class="sf-fc ${cls}"></i>`;
          }
        }
        return `<div class="sf-fw"><small>${label}</small><div class="sf-fg" style="--n:${n}">${cells}</div></div>`;
      };
      let layerCells = '';
      for (let z = 0; z < n; z++) {
        for (let x = 0; x < n; x++) {
          const idx = vidx(x, activeY, z, n);
          const on = set.has(idx);
          const bad = on && isSpill(idx, V.targets, n);
          layerCells += `<button type="button" class="sf-flc ${on ? 'on' : ''} ${bad ? 'spill' : ''}" data-i="${idx}" style="${on ? `background:${LAYER_CSS[activeY % LAYER_CSS.length]}` : ''}" aria-label="Cell ${x + 1},${z + 1}"></button>`;
        }
      }
      wrap.innerHTML = `<div class="sf-fstrip">${wallHtml('front', 'Front')}${wallHtml('side', 'Side')}${wallHtml('top', 'Top')}</div>
        <div class="sf-flayer"><small>Layer L${activeY + 1} (tap to place/carve)</small><div class="sf-fg sf-fg-edit" style="--n:${n}">${layerCells}</div></div>`;
    }

    wrap.addEventListener('click', (e) => {
      const b = e.target.closest('button[data-i]');
      if (b && live()) send('toggle', { idx: +b.dataset.i });
    });

    return { draw, remove: () => wrap.remove() };
  }

  // ---------- UI helpers
  function syncLayers() {
    const dock = $('sfLayers');
    if (!dock || !V) return;
    const voxels = shownVoxels();
    const counts = new Array(V.n).fill(0);
    for (const i of voxels) counts[coords(i, V.n)[1]]++;
    let html = '';
    for (let y = V.n - 1; y >= 0; y--) {
      const on = y === activeY;
      html += `<button type="button" class="sf-lbtn ${on ? 'on' : ''}" data-y="${y}" aria-pressed="${on}" style="--lc:${LAYER_CSS[y % LAYER_CSS.length]}"><span>L${y + 1}</span><small>${counts[y] || ''}</small></button>`;
    }
    dock.innerHTML = html;
  }

  function syncHud() {
    if (!V) return;
    const voxels = shownVoxels();
    const cur = project(voxels, V.n);
    const st = wallStats(V.targets, cur, V.n);

    // Chime when a wall newly locks in
    if (live()) {
      for (const w of ['front', 'side', 'top']) {
        if (st[w].ok && !wallDone[w]) ctx?.sfx?.('tag');
        wallDone[w] = st[w].ok;
      }
    }

    $('sfRound').textContent = `🔦 Sculpture ${V.round}/${V.rounds}`;
    const parText = V.strict ? `${voxels.length}/${V.par} max` : `${voxels.length} / ${V.par} par`;
    $('sfPar').textContent = parText;
    $('sfPar').className = 'sf-par' + (voxels.length <= V.par ? ' ok' : ' over');

    const pill = (w, lbl) => {
      const s = st[w];
      const cls = s.ok ? 'ok' : (s.spills ? 'bad' : '');
      const txt = s.ok ? `${lbl} ✓` : (s.spills ? `${lbl} !${s.spills}` : `${lbl} ${s.matched}/${s.total}`);
      return `<span class="sf-pill ${cls}">${txt}</span>`;
    };
    $('sfWalls').innerHTML = pill('front', 'Front') + pill('side', 'Side') + pill('top', 'Top');

    $('sfHint').hidden = !V.hintsOk;
    $('sfHint').disabled = !live();
    $('sfClear').disabled = !live() || !voxels.length;
    $('sfBank').disabled = !live();

    // Reveal overlay
    const rev = $('sfReveal');
    if (V.stage === 'reveal') {
      rev.hidden = false;
      $('sfRevTitle').textContent = `Sculpture ${V.round} complete! (Par: ${V.par} blocks)`;
      $('sfSolToggle').textContent = showSol ? '👁 View my sculpture' : '✨ View par solution';
      const rows = (V.rivals || []).slice().sort((a, b) => (V.gained?.[b.id] ?? 0) - (V.gained?.[a.id] ?? 0));
      $('sfRevList').innerHTML = rows.map((r) => {
        const p = ctx.player(r.id);
        const g = V.gained?.[r.id] ?? 0;
        const badge = r.done != null ? `🏁 ${r.done}s` : (r.banked ? '🏳️' : '⏱');
        return `<div class="sf-rrow"><span class="sf-dot" style="background:${p?.color || '#ccc'}"></span><b>${p?.name || '?'}</b><span>${badge}</span><b class="sf-gain">+${g}</b></div>`;
      }).join('');
    } else {
      rev.hidden = true;
    }

    // Sidebar rivals
    const racers = $('sfRacers');
    if (racers) {
      racers.innerHTML = (V.rivals || []).map((r) => {
        const p = ctx.player(r.id);
        const [d, t] = r.prog || [0, 1];
        const pct = Math.round(100 * d / Math.max(1, t));
        const tag = r.done != null ? `🏁 ${r.done}s` : (r.banked ? '🏳️' : `${pct}%`);
        return `<div class="sf-racer"><div class="sf-rhead"><span class="sf-dot" style="background:${p?.color || '#ccc'}"></span><b>${p?.name || '?'}</b><span class="sf-rtag">${tag}</span><span class="sf-rpts">${r.score} pts</span></div><div class="sf-rbar"><i style="width:${pct}%;background:${p?.color || '#74c0fc'}"></i></div></div>`;
      }).join('');
    }
  }

  function mount(main, side) {
    gl = null; flat = null; V = null; busy = false; activeY = 0; roundKey = ''; seenDone = false; showSol = false;
    wallDone = { front: false, side: false, top: false };
    main.innerHTML = `<div class="sf">
      <div class="pt-head"><span id="sfRound"></span><span id="sfPar" class="sf-par"></span><b id="sfClock" class="pt-clock"></b></div>
      <div class="dd-bar"><span id="sfBar"></span></div>
      <div class="sf-stage" id="sfStage">
        <div class="sf-walls" id="sfWalls"></div>
        <div class="sf-cam" id="sfCam" aria-label="Camera views">
          <button type="button" data-c="3d" title="Isometric 3D view (1)">🧊 3D</button>
          <button type="button" data-c="front" title="Front wall (2)">Front</button>
          <button type="button" data-c="side" title="Side wall (3)">Side</button>
          <button type="button" data-c="top" title="Top wall (4)">Top</button>
        </div>
        <div class="sf-layers" id="sfLayers" aria-label="Height layers"></div>
        <div class="sf-reveal" id="sfReveal" hidden>
          <h3 id="sfRevTitle"></h3>
          <div id="sfRevList" class="sf-rlist"></div>
          <button type="button" id="sfSolToggle" class="sf-sol-btn">✨ View par solution</button>
        </div>
      </div>
      <div class="sf-tools">
        <button type="button" id="sfHint" title="Fix a spill or reveal 1 block (−2 pts, H)">💡 Hint</button>
        <button type="button" id="sfClear" title="Clear all placed blocks">🗑 Clear</button>
        <button type="button" id="sfBank" title="Stop here and keep current progress points">🏳️ Done</button>
      </div>
      <p class="hint sf-tip">Tap a glowing cell on the active layer to place · tap any block to carve · drag to orbit · W/S changes layer</p>
    </div>`;

    side.innerHTML = `<div class="panel"><h3>🔦 Sculptors</h3><div id="sfRacers"></div>
      <p class="hint left">Match all 3 shadow walls with zero crimson spills. Solve at or under Par with no hints for <b>+4 ✨</b>.</p></div>`;

    const stage = $('sfStage');
    Kit.fit(stage);

    $('sfCam').addEventListener('click', (e) => {
      const b = e.target.closest('button[data-c]');
      if (b) { ctx?.sfx?.('tick'); gl?.preset(b.dataset.c); }
    });
    $('sfLayers').addEventListener('click', (e) => {
      const b = e.target.closest('button[data-y]');
      if (b) setLayer(+b.dataset.y);
    });
    $('sfHint').onclick = () => send('hint');
    $('sfClear').onclick = () => send('clear');
    $('sfBank').onclick = async () => {
      if (!live()) return;
      if (await ctx.ask('Call it a day on this sculpture? You keep your current progress points.', { ok: '🏳️ Done' })) send('bank');
    };
    $('sfSolToggle').onclick = () => {
      showSol = !showSol;
      ctx?.sfx?.('tick');
      syncLayers();
      syncHud();
      if (V) gl?.sync(V, shownVoxels(), activeY);
      flat?.draw();
    };

    keyFn = (e) => {
      if (!V || e.ctrlKey || e.metaKey || e.altKey || e.target.closest?.('input, textarea, select, [contenteditable]')) return;
      const k = e.key.toLowerCase();
      if (k === 'w' || e.key === 'ArrowUp') { e.preventDefault(); setLayer(activeY + 1); }
      else if (k === 's' || e.key === 'ArrowDown') { e.preventDefault(); setLayer(activeY - 1); }
      else if (k === '1') gl?.preset('3d');
      else if (k === '2') gl?.preset('front');
      else if (k === '3') gl?.preset('side');
      else if (k === '4') gl?.preset('top');
      else if (k === 'h' && live() && V.hintsOk) send('hint');
    };
    window.addEventListener('keydown', keyFn);

    clk = Kit.clock($('sfBar'), $('sfClock'), { warn: 20, beep: live, sfx: (k) => ctx?.sfx?.(k) });

    GL3.load().then(() => {
      if (!stage.isConnected) return;
      GL3.revive(stage, {
        build: () => { gl = buildGL(stage); if (gl && V) gl.sync(V, shownVoxels(), activeY); return gl; },
        flat: () => { flat = buildFlat(stage); flat.draw(); },
        unflat: () => { flat = null; },
      });
    }).catch(() => {
      if (stage.isConnected && !flat) { flat = buildFlat(stage); flat.draw(); }
    });
  }

  function render(state, c) {
    S = state; ctx = c;
    V = state.shadowforge;
    if (!V) return;

    const rk = `${V.round}:${V.n}:${V.stage}`;
    if (rk !== roundKey) {
      const newRound = !roundKey.startsWith(`${V.round}:`);
      roundKey = rk;
      if (newRound) {
        activeY = 0;
        seenDone = false;
        showSol = false;
        wallDone = { front: false, side: false, top: false };
      } else if (V.stage === 'reveal' && !V.done) {
        showSol = true;
      }
    }

    if (V.done && !seenDone) {
      seenDone = true;
      gl?.shake(0.08);
      ctx?.sfx?.('fanfare');
    }

    const timed = S.phase === 'playing' && !S.paused;
    clk?.set({ left: V.left, secs: V.secs, on: timed && (V.stage === 'reveal' || V.clock !== false), hide: V.stage === 'play' && V.clock === false });
    syncLayers();
    syncHud();
    gl?.sync(V, shownVoxels(), activeY);
    flat?.draw();
  }

  function unmount() {
    clk?.stop(); clk = null;
    if (keyFn) { window.removeEventListener('keydown', keyFn); keyFn = null; }
    destroyGL();
    flat?.remove(); flat = null;
  }

  const turnText = (s) => {
    const x = s.shadowforge;
    if (s.phase !== 'playing' || !x) return null;
    return x.stage === 'reveal' ? '🔦 Sculpture over' : !x.playing ? '🔦 Watching' : x.done ? '🏁 Solved — waiting' : x.banked ? '🏳️ Waiting' : '🔦 Sculpt!';
  };
  const myMove = (s) => s.phase === 'playing' && s.shadowforge?.stage === 'play' && s.shadowforge.playing && !s.shadowforge.done && !s.shadowforge.banked;

  return { mount, render, unmount, turnText, myMove, ownTimer: () => true };
})();
