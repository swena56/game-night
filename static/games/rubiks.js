// Rubik's Cube: realistic 3D Three.js speedcube with live swipe-to-turn slices and free 360° trackball rotation.
UI.rubiks = (() => {
  let S = null, ctx = null, v = null, clk = null;
  let stageEl = null, rootEl = null;
  let threeReady = 'loading'; // 'loading' | 'ok' | 'no'
  let view3d = null, flatEl = null;
  let orbitMode = false;
  let tutorialMode = false;
  let tutSession = null;
  let demoTimer = 0;
  let autoStartedTutorial = false;
  let seenSeq = -1, seenRound = -1, seenDone = false;
  let inFlight = 0, sendChain = Promise.resolve();
  let animQueue = [];
  let timerRaf = 0, baseElapsed = 0, baseAt = 0;

  const $ = (id) => document.getElementById(id);

  // WCA standard speedcube colors (tuned for ACES filmic tone mapping)
  const STICKER_HEX = [
    0xf2f4f8, // 0: White  (U)
    0xffd500, // 1: Yellow (D)
    0x009b48, // 2: Green  (F)
    0x0051ba, // 3: Blue   (B)
    0xc41e3a, // 4: Red    (R)
    0xff6600, // 5: Orange (L)
  ];
  const STICKER_CSS = ['#f2f4f8', '#ffd500', '#009b48', '#0051ba', '#c41e3a', '#ff6600'];
  const FACE_NORMALS = {
    U: [0, 1, 0], D: [0, -1, 0],
    F: [0, 0, 1], B: [0, 0, -1],
    R: [1, 0, 0], L: [-1, 0, 0],
  };
  const NORMAL_KEY = {
    '0,1,0': 'U', '0,-1,0': 'D',
    '0,0,1': 'F', '0,0,-1': 'B',
    '1,0,0': 'R', '-1,0,0': 'L',
  };
  const AXIS_IDX = { x: 0, y: 1, z: 2 };
  const CUBE_SCALES = { 2: 1.22, 3: 1.0, 4: 0.76, 5: 0.62, 6: 0.525, 7: 0.455 };

  function coordsFor(n) {
    const out = [];
    if (n % 2 === 1) {
      const half = (n - 1) >> 1;
      for (let i = -half; i <= half; i++) out.push(i);
    } else {
      for (let i = -(n - 1); i <= n - 1; i += 2) out.push(i);
    }
    return out;
  }

  function maxCoord(n) {
    return n % 2 === 1 ? ((n - 1) >> 1) : (n - 1);
  }

  // ---------- Synthesized tactile speedcube click-clack audio ----------
  let audioCtx = null;
  function playClack(kind = 'turn') {
    try {
      if (window.sfxMuted?.() || localStorage.getItem('gn.mute') === '1') return;
    } catch {}
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      if (!audioCtx) audioCtx = new AC();
      if (audioCtx.state === 'suspended') audioCtx.resume().catch(() => {});
      const now = audioCtx.currentTime;
      // Short filtered noise burst for the plastic tile snap
      const len = Math.floor(audioCtx.sampleRate * 0.032);
      const buf = audioCtx.createBuffer(1, len, audioCtx.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < len; i++) {
        const env = Math.exp(-i / (len * 0.22));
        data[i] = (Math.random() * 2 - 1) * env;
      }
      const src = audioCtx.createBufferSource();
      src.buffer = buf;
      const bp = audioCtx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.value = kind === 'hint' ? 1800 : kind === 'undo' ? 1150 : 1450 + Math.random() * 260;
      bp.Q.value = 2.4;
      const g = audioCtx.createGain();
      g.gain.setValueAtTime(0.18, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.034);
      src.connect(bp); bp.connect(g); g.connect(audioCtx.destination);
      src.start(now);

      // Subtle low plastic thock
      const osc = audioCtx.createOscillator();
      osc.type = 'triangle';
      const f0 = kind === 'undo' ? 230 : 280 + Math.random() * 45;
      osc.frequency.setValueAtTime(f0, now);
      osc.frequency.exponentialRampToValueAtTime(95, now + 0.028);
      const og = audioCtx.createGain();
      og.gain.setValueAtTime(0.09, now);
      og.gain.exponentialRampToValueAtTime(0.001, now + 0.03);
      osc.connect(og); og.connect(audioCtx.destination);
      osc.start(now); osc.stop(now + 0.032);
    } catch {}
  }

  // ---------- Exact integer cube math (mirrors games/rubiks.py) ----------
  function rotVec(vec, axis, dir) {
    const [x, y, z] = vec;
    if (axis === 'x') return dir === 1 ? [x, -z, y] : [x, z, -y];
    if (axis === 'y') return dir === 1 ? [z, y, -x] : [-z, y, x];
    return dir === 1 ? [-y, x, z] : [y, -x, z];
  }

  function applyMoveLocal(cubies, axis, layer, dir) {
    const idx = AXIS_IDX[axis];
    for (const c of cubies) {
      if (c.p[idx] !== layer) continue;
      c.p = rotVec(c.p, axis, dir);
      const ns = {};
      for (const [fk, col] of Object.entries(c.s)) {
        const nn = rotVec(FACE_NORMALS[fk], axis, dir);
        ns[NORMAL_KEY[nn.join(',')]] = col;
      }
      c.s = ns;
    }
  }

  const live = () => !!(S?.phase === 'playing' && v?.stage === 'play' && v.playing && !v.done && !v.banked && ctx?.act);
  const canTwist = () => (tutorialMode ? !!(tutSession && !tutSession.snapshot().done && !demoTimer) : live());

  function fmtTime(sec) {
    const s = Math.max(0, sec);
    const m = Math.floor(s / 60);
    const rem = s - m * 60;
    const whole = Math.floor(rem);
    const tenths = Math.floor((rem - whole) * 10);
    return `${m}:${String(whole).padStart(2, '0')}.${tenths}`;
  }

  // ---------- Procedural textures & geometries for realistic speedcube ----------
  function makePlasticBumpTexture(T) {
    const c = document.createElement('canvas');
    c.width = 128; c.height = 128;
    const g = c.getContext('2d');
    const img = g.createImageData(128, 128);
    for (let i = 0; i < img.data.length; i += 4) {
      const n = 122 + ((Math.random() * 14) | 0);
      img.data[i] = img.data[i + 1] = img.data[i + 2] = n;
      img.data[i + 3] = 255;
    }
    g.putImageData(img, 0, 0);
    const tex = new T.CanvasTexture(c);
    tex.encoding = T.LinearEncoding;
    tex.wrapS = tex.wrapT = T.RepeatWrapping;
    tex.repeat.set(2, 2);
    return tex;
  }

  function makeCenterEmblemTexture(T) {
    const c = document.createElement('canvas');
    c.width = 256; c.height = 256;
    const g = c.getContext('2d');
    g.fillStyle = '#f2f4f8';
    g.fillRect(0, 0, 256, 256);
    // Subtle minimalist geometric cube emblem in the center of the White center cap
    g.save();
    g.translate(128, 128);
    g.strokeStyle = 'rgba(28, 36, 56, 0.22)';
    g.lineWidth = 6;
    g.lineJoin = 'round';
    const r = 42;
    g.beginPath();
    for (let k = 0; k < 6; k++) {
      const a = -Math.PI / 2 + k * Math.PI / 3;
      const x = Math.cos(a) * r, y = Math.sin(a) * r;
      if (k === 0) g.moveTo(x, y); else g.lineTo(x, y);
    }
    g.closePath();
    g.stroke();
    g.beginPath();
    g.moveTo(0, 0); g.lineTo(0, r);
    g.moveTo(0, 0); g.lineTo(Math.cos(-Math.PI / 6) * r, Math.sin(-Math.PI / 6) * r);
    g.moveTo(0, 0); g.lineTo(Math.cos(-5 * Math.PI / 6) * r, Math.sin(-5 * Math.PI / 6) * r);
    g.stroke();
    g.restore();
    return new T.CanvasTexture(c);
  }

  function makeRoundedBoxGeo(T, size, radius, segs) {
    const geo = new T.BoxGeometry(size, size, size, segs, segs, segs);
    const pos = geo.attributes.position;
    const norm = geo.attributes.normal;
    const h = size / 2 - radius;
    const clamp = (x) => Math.max(-h, Math.min(h, x));
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i);
      const cx = clamp(x), cy = clamp(y), cz = clamp(z);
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

  function makeStickerGeo(T, w, r, depth) {
    const hw = w / 2;
    const s = new T.Shape();
    s.moveTo(-hw + r, -hw);
    s.lineTo(hw - r, -hw);
    s.quadraticCurveTo(hw, -hw, hw, -hw + r);
    s.lineTo(hw, hw - r);
    s.quadraticCurveTo(hw, hw, hw - r, hw);
    s.lineTo(-hw + r, hw);
    s.quadraticCurveTo(-hw, hw, -hw, hw - r);
    s.lineTo(-hw, -hw + r);
    s.quadraticCurveTo(-hw, -hw, -hw + r, -hw);
    const geo = new T.ExtrudeGeometry(s, {
      depth,
      bevelEnabled: true,
      bevelThickness: 0.012,
      bevelSize: 0.012,
      bevelSegments: 2,
      curveSegments: 6,
    });
    // Normalize UVs to [0, 1] across the sticker face so center emblem maps cleanly
    const uv = geo.attributes.uv;
    const pos = geo.attributes.position;
    const inv = 1 / (w + 0.024);
    for (let i = 0; i < pos.count; i++) {
      uv.setXY(i, pos.getX(i) * inv + 0.5, pos.getY(i) * inv + 0.5);
    }
    uv.needsUpdate = true;
    return geo;
  }

  function makeContactShadowTexture(T) {
    const c = document.createElement('canvas');
    c.width = 256; c.height = 256;
    const g = c.getContext('2d');
    const gr = g.createRadialGradient(128, 128, 10, 128, 128, 124);
    gr.addColorStop(0, 'rgba(0, 0, 0, 0.55)');
    gr.addColorStop(0.55, 'rgba(0, 0, 0, 0.24)');
    gr.addColorStop(1, 'rgba(0, 0, 0, 0)');
    g.fillStyle = gr;
    g.fillRect(0, 0, 256, 256);
    const tex = new T.CanvasTexture(c);
    tex.encoding = T.LinearEncoding;
    return tex;
  }

  // ---------- 3D Three.js Scene & Interactive Controller ----------
  function build3D() {
    const T = window.THREE;
    if (!T || !stageEl || !stageEl.isConnected) return null;

    const renderer = GL3.renderer({ alpha: true, antialias: true }, {
      onLost: () => { destroy3D(); ensureView(); },
    });
    if (!renderer) return null;

    const scene = new T.Scene();
    const low = GL3.level() === 'low';
    const stg = GL3.stage(renderer, scene, {
      exposure: 1.04,
      hemi: [0xdbe8ff, 0x262a3d, 0.88],
      key: { color: 0xfff8ee, i: 0.96, pos: [6, 11, 9], shadow: !low, area: 5.5, near: 2, far: 30, map: 1024 },
      env: { walls: 0x22273a, lamp: 0xfff8ef, glow: 2.0, accent: 0x5280ff, floor: 0x161926 },
    });

    // Secondary cool rim light & gentle under-fill so every face stays vibrant in any 360° orientation
    const rimLight = new T.DirectionalLight(0xa8c8ff, 0.58);
    rimLight.position.set(-8, -3, -7);
    scene.add(rimLight);
    const frontFill = new T.DirectionalLight(0xffffff, 0.34);
    frontFill.position.set(-4, 4, 10);
    scene.add(frontFill);

    const camera = new T.PerspectiveCamera(35, 1, 0.1, 100);
    camera.position.set(0, 0.05, 9.2);
    camera.lookAt(0, 0, 0);

    // Subtle floating studio contact shadow below the cube
    const shadowTex = makeContactShadowTexture(T);
    const shadowPlane = new T.Mesh(
      new T.PlaneGeometry(5.6, 5.6),
      new T.MeshBasicMaterial({ map: shadowTex, transparent: true, depthWrite: false, opacity: 0.72 })
    );
    shadowPlane.rotation.x = -Math.PI / 2;
    shadowPlane.position.y = -2.65;
    scene.add(shadowPlane);

    // Soft PCF shadow catcher plane right on top of the contact shadow
    let shadowCatcher = null;
    if (!low) {
      shadowCatcher = new T.Mesh(
        new T.PlaneGeometry(8, 8),
        new T.ShadowMaterial({ opacity: 0.28 })
      );
      shadowCatcher.rotation.x = -Math.PI / 2;
      shadowCatcher.position.y = -2.64;
      shadowCatcher.receiveShadow = true;
      scene.add(shadowCatcher);
    }

    // Shared geometries & physically-based materials
    const bumpTex = makePlasticBumpTexture(T);
    const emblemTex = makeCenterEmblemTexture(T);
    const cubieGeo = makeRoundedBoxGeo(T, 0.96, 0.088, low ? 2 : 3);
    const stickerGeo = makeStickerGeo(T, 0.78, 0.105, 0.016);

    const bodyMat = low
      ? new T.MeshStandardMaterial({ color: 0x161920, roughness: 0.38, metalness: 0.1 })
      : new T.MeshPhysicalMaterial({
          color: 0x14171d,
          roughness: 0.34,
          metalness: 0.08,
          clearcoat: 0.4,
          clearcoatRoughness: 0.28,
          bumpMap: bumpTex,
          bumpScale: 0.0025,
          envMapIntensity: 1.15,
        });

    const stickerMats = STICKER_HEX.map((hex) => low
      ? new T.MeshStandardMaterial({ color: hex, roughness: 0.24, metalness: 0.04 })
      : new T.MeshPhysicalMaterial({
          color: hex,
          roughness: 0.2,
          metalness: 0.02,
          clearcoat: 0.82,
          clearcoatRoughness: 0.16,
          bumpMap: bumpTex,
          bumpScale: 0.0014,
          envMapIntensity: 0.92,
        }));

    const whiteEmblemMat = low
      ? new T.MeshStandardMaterial({ map: emblemTex, roughness: 0.24, metalness: 0.04 })
      : new T.MeshPhysicalMaterial({
          map: emblemTex,
          roughness: 0.2,
          metalness: 0.02,
          clearcoat: 0.82,
          clearcoatRoughness: 0.16,
          bumpMap: bumpTex,
          bumpScale: 0.0014,
          envMapIntensity: 0.92,
        });

    // Muted sticker materials for unfocused pieces during interactive tutorial lessons
    const dimStickerMats = STICKER_HEX.map((hex) => {
      const c = new T.Color(hex).lerp(new T.Color(0x232734), 0.76);
      return new T.MeshStandardMaterial({ color: c, roughness: 0.52, metalness: 0.05 });
    });

    // Glowing 3D directional arrow for tutorial move guidance (lives inside cubeRoot so it tracks 360° rotations!)
    function makeArrowGeo() {
      const s = new T.Shape();
      s.moveTo(-0.52, -0.11);
      s.lineTo(0.08, -0.11);
      s.lineTo(0.08, -0.28);
      s.lineTo(0.56, 0);
      s.lineTo(0.08, 0.28);
      s.lineTo(0.08, 0.11);
      s.lineTo(-0.52, 0.11);
      s.closePath();
      return new T.ExtrudeGeometry(s, {
        depth: 0.06,
        bevelEnabled: true,
        bevelThickness: 0.02,
        bevelSize: 0.02,
        bevelSegments: 2,
      });
    }
    const arrowGeo = makeArrowGeo();
    const arrowMat = new T.MeshStandardMaterial({
      color: 0x5ce8ff,
      emissive: 0x19b5ff,
      emissiveIntensity: 0.9,
      roughness: 0.22,
      metalness: 0.1,
    });
    const moveArrowGroup = new T.Group();
    const arrowMesh = new T.Mesh(arrowGeo, arrowMat);
    arrowMesh.position.z = -0.03;
    moveArrowGroup.add(arrowMesh);
    moveArrowGroup.visible = false;
    const arrowMeta = { basePos: new T.Vector3(), pulseDir: new T.Vector3() };

    const coreMat = new T.MeshStandardMaterial({ color: 0x0a0b0f, roughness: 0.8, metalness: 0.1 });

    // Root group rotated freely in 360° via quaternion trackball
    const cubeRoot = new T.Group();
    const homeQuat = new T.Quaternion().setFromEuler(new T.Euler(0.46, -0.62, 0, 'YXZ'));
    cubeRoot.quaternion.copy(homeQuat);
    scene.add(cubeRoot);

    const pivotGroup = new T.Group();
    cubeRoot.add(pivotGroup);
    cubeRoot.add(moveArrowGroup);

    function setMoveGuide(mv) {
      if (!mv) {
        moveArrowGroup.visible = false;
        return;
      }
      const { axis, layer, dir } = mv;
      moveArrowGroup.rotation.set(0, 0, 0);
      const off = 1.72;
      if (axis === 'y') {
        arrowMeta.basePos.set(0, layer * spacing, off);
        arrowMeta.pulseDir.set(dir, 0, 0);
        moveArrowGroup.rotation.z = dir === 1 ? 0 : Math.PI;
      } else if (axis === 'x') {
        arrowMeta.basePos.set(layer * spacing, 0, off);
        arrowMeta.pulseDir.set(0, -dir, 0);
        moveArrowGroup.rotation.z = dir === 1 ? -Math.PI / 2 : Math.PI / 2;
      } else {
        arrowMeta.basePos.set(0, off, layer * spacing);
        arrowMeta.pulseDir.set(-dir, 0, 0);
        moveArrowGroup.rotation.x = -Math.PI / 2;
        moveArrowGroup.rotation.z = dir === 1 ? Math.PI : 0;
      }
      moveArrowGroup.position.copy(arrowMeta.basePos);
      moveArrowGroup.visible = true;
    }

    let coreMesh = null;
    let cubieMeshes = [];
    let builtN = 0;
    let spacing = 1.0;

    // Orient a sticker mesh on one of the 6 faces of a cubie
    function orientSticker(mesh, fk) {
      const off = 0.478;
      if (fk === 'F') { mesh.position.set(0, 0, off); }
      else if (fk === 'B') { mesh.position.set(0, 0, -off); mesh.rotation.y = Math.PI; }
      else if (fk === 'R') { mesh.position.set(off, 0, 0); mesh.rotation.y = Math.PI / 2; }
      else if (fk === 'L') { mesh.position.set(-off, 0, 0); mesh.rotation.y = -Math.PI / 2; }
      else if (fk === 'U') { mesh.position.set(0, off, 0); mesh.rotation.x = -Math.PI / 2; }
      else if (fk === 'D') { mesh.position.set(0, -off, 0); mesh.rotation.x = Math.PI / 2; }
    }

    function rebuildCubeMeshes(n, cubiesData, focusFn = null) {
      // Clear previous cubies
      for (const m of cubieMeshes) {
        if (m.parent) m.parent.remove(m);
      }
      cubieMeshes = [];
      if (coreMesh) {
        cubeRoot.remove(coreMesh);
        coreMesh.geometry.dispose();
        coreMesh = null;
      }
      builtN = n;
      spacing = n === 2 ? 0.505 : (n % 2 === 0 ? 0.5025 : 1.005);
      const scale = CUBE_SCALES[n] || (3.15 / (n * 1.005));
      cubeRoot.scale.setScalar(scale);

      const coreRadius = n === 2 ? 0.68 : n * 0.42;
      coreMesh = new T.Mesh(new T.SphereGeometry(coreRadius, 24, 18), coreMat);
      cubeRoot.add(coreMesh);

      const isOdd = n % 2 === 1;
      const castShadows = !low && n <= 5;
      for (const c of cubiesData) {
        const g = new T.Group();
        const body = new T.Mesh(cubieGeo, bodyMat);
        body.castShadow = castShadows;
        body.receiveShadow = false;
        body.userData.cubieGroup = g;
        g.add(body);

        const focused = !focusFn || !!focusFn(c.s);
        const zeroAxes = (c.p[0] === 0 ? 1 : 0) + (c.p[1] === 0 ? 1 : 0) + (c.p[2] === 0 ? 1 : 0);
        const isWhiteCenter = isOdd && zeroAxes === 2 && Object.keys(c.s).length === 1 && Object.values(c.s)[0] === 0;
        for (const [fk, col] of Object.entries(c.s)) {
          const mat = !focused ? dimStickerMats[col] : ((isWhiteCenter && col === 0) ? whiteEmblemMat : stickerMats[col]);
          const st = new T.Mesh(stickerGeo, mat);
          orientSticker(st, fk);
          st.userData.cubieGroup = g;
          st.userData.faceKey = fk;
          g.add(st);
        }
        g.position.set(c.p[0] * spacing, c.p[1] * spacing, c.p[2] * spacing);
        g.userData.pos = [...c.p];
        g.userData.stickers = { ...c.s };
        cubeRoot.add(g);
        cubieMeshes.push(g);
      }
    }

    // Sync cube visual state to authoritative cubies array (used on round start, reset, tutorial, or reconciliation)
    function syncFromData(n, cubiesData, focusFn = null) {
      if (!cubiesData) return;
      activeAnim = null;
      animQueue = [];
      cancelActiveSliceDrag();
      detachPivot();
      rebuildCubeMeshes(n, cubiesData, focusFn);
    }

    function attachSlice(axis, layer) {
      detachPivot();
      const idx = AXIS_IDX[axis];
      pivotGroup.rotation.set(0, 0, 0);
      pivotGroup.position.set(0, 0, 0);
      for (const m of cubieMeshes) {
        if (m.userData.pos[idx] === layer) {
          pivotGroup.add(m);
        }
      }
    }

    function detachPivot() {
      while (pivotGroup.children.length > 0) {
        cubeRoot.add(pivotGroup.children[0]);
      }
      pivotGroup.rotation.set(0, 0, 0);
    }

    // Snap cubies after a completed 90° turn (updates integer positions, sticker normals, and cleans floating-point drift)
    function commitSliceTurn(axis, layer, dir) {
      const idx = AXIS_IDX[axis];
      const q = new T.Quaternion().setFromAxisAngle(
        new T.Vector3(axis === 'x' ? 1 : 0, axis === 'y' ? 1 : 0, axis === 'z' ? 1 : 0),
        dir * (Math.PI / 2)
      );
      while (pivotGroup.children.length > 0) {
        const m = pivotGroup.children[0];
        cubeRoot.add(m);
        m.userData.pos = rotVec(m.userData.pos, axis, dir);
        const ns = {};
        for (const [fk, col] of Object.entries(m.userData.stickers)) {
          const nn = rotVec(FACE_NORMALS[fk], axis, dir);
          ns[NORMAL_KEY[nn.join(',')]] = col;
        }
        m.userData.stickers = ns;
        m.position.set(
          m.userData.pos[0] * spacing,
          m.userData.pos[1] * spacing,
          m.userData.pos[2] * spacing
        );
        m.quaternion.premultiply(q);
        // Orthogonalize quaternion cleanly to nearest 90° to prevent any floating-point accumulation
        const mat = new T.Matrix4().makeRotationFromQuaternion(m.quaternion);
        const e = mat.elements;
        for (let i = 0; i < 16; i++) {
          if (i === 12 || i === 13 || i === 14) continue;
          e[i] = Math.round(e[i]);
        }
        m.quaternion.setFromRotationMatrix(mat);
      }
      pivotGroup.rotation.set(0, 0, 0);
    }

    // ---------- Smooth Animation State ----------
    let activeAnim = null; // { axis, layer, dir, startAngle, targetAngle, startAt, dur, commit, onDone }
    let homeSlerp = null;  // { from, to, startAt, dur }
    let orbitVelX = 0, orbitVelY = 0, orbitVelZ = 0;
    let victorySpin = 0;

    function startSliceAnim(axis, layer, dir, fromAngle = 0, dur = 0.16, commit = true, onDone = null) {
      attachSlice(axis, layer);
      pivotGroup.rotation[axis] = fromAngle;
      activeAnim = {
        axis, layer, dir,
        startAngle: fromAngle,
        targetAngle: commit ? dir * (Math.PI / 2) : 0,
        startAt: performance.now(),
        dur,
        commit,
        onDone,
      };
    }

    function enqueueServerAnim(axis, layer, dir, kind) {
      animQueue.push({ axis, layer, dir, kind });
      pumpAnimQueue();
    }

    function pumpAnimQueue() {
      if (activeAnim || drag.mode === 'slice-active' || animQueue.length === 0) return;
      const next = animQueue.shift();
      playClack(next.kind || 'turn');
      startSliceAnim(next.axis, next.layer, next.dir, 0, 0.16, true, () => {
        pumpAnimQueue();
      });
    }

    function resetCameraView() {
      orbitVelX = 0; orbitVelY = 0; orbitVelZ = 0;
      homeSlerp = {
        from: cubeRoot.quaternion.clone(),
        to: homeQuat.clone(),
        startAt: performance.now(),
        dur: 0.34,
      };
    }

    function nudgeCubeRotation(dx, dy, dz = 0) {
      orbitVelX = 0; orbitVelY = 0; orbitVelZ = 0; homeSlerp = null;
      const qY = new T.Quaternion().setFromAxisAngle(new T.Vector3(0, 1, 0), dx);
      const qX = new T.Quaternion().setFromAxisAngle(new T.Vector3(1, 0, 0), dy);
      cubeRoot.quaternion.premultiply(qY).premultiply(qX);
      if (dz) {
        const qZ = new T.Quaternion().setFromAxisAngle(new T.Vector3(0, 0, 1), dz);
        cubeRoot.quaternion.premultiply(qZ);
      }
      cubeRoot.quaternion.normalize();
    }

    // ---------- Pointer / Touch Swipe & Free 360° Trackball Input ----------
    const raycaster = new T.Raycaster();
    const activePointers = new Map();
    let lastBgTapAt = 0;
    const drag = {
      mode: 'none', // 'none' | 'orbit' | 'slice-pending' | 'slice-active'
      pointerId: null,
      startX: 0, startY: 0,
      lastX: 0, lastY: 0,
      lastAngle: null,
      lastT: 0,
      velProj: 0,
      hitPos: null,
      hitNormal: null,
      t1: null, t2: null,
      screenT1: null, screenT2: null,
      pxPerUnit1: 120, pxPerUnit2: 120,
      axis: null, layer: 0, baseSign: 1,
      lockedScreenT: null, lockedPxPerUnit: 120,
      angle: 0,
    };

    const canvas = renderer.domElement;
    stageEl.innerHTML = '';
    stageEl.append(canvas);

    function clientToNDC(clientX, clientY) {
      const rect = canvas.getBoundingClientRect();
      return {
        x: ((clientX - rect.left) / rect.width) * 2 - 1,
        y: -((clientY - rect.top) / rect.height) * 2 + 1,
        rect,
      };
    }

    function projectWorldToPx(worldPt, rect) {
      const p = worldPt.clone().project(camera);
      return {
        x: (p.x * 0.5 + 0.5) * rect.width,
        y: (-p.y * 0.5 + 0.5) * rect.height,
      };
    }

    function pickCubie(clientX, clientY) {
      const { x, y, rect } = clientToNDC(clientX, clientY);
      raycaster.setFromCamera(new T.Vector2(x, y), camera);
      const hits = raycaster.intersectObjects(cubieMeshes, true);
      if (!hits.length) return null;
      const hit = hits[0];
      const grp = hit.object.userData.cubieGroup;
      if (!grp || !grp.userData.pos) return null;

      // Determine exact cube-local face normal from hit point relative to cubie center
      const localPt = cubeRoot.worldToLocal(hit.point.clone());
      const pos = grp.userData.pos;
      const rx = localPt.x - pos[0] * spacing;
      const ry = localPt.y - pos[1] * spacing;
      const rz = localPt.z - pos[2] * spacing;
      const ax = Math.abs(rx), ay = Math.abs(ry), az = Math.abs(rz);
      let normal;
      if (ax >= ay && ax >= az) normal = [Math.sign(rx) || 1, 0, 0];
      else if (ay >= ax && ay >= az) normal = [0, Math.sign(ry) || 1, 0];
      else normal = [0, 0, Math.sign(rz) || 1];

      // Two orthogonal cube-local tangent axes perpendicular to `normal`
      const tangents = [];
      if (normal[0] === 0) tangents.push([1, 0, 0]);
      if (normal[1] === 0) tangents.push([0, 1, 0]);
      if (normal[2] === 0) tangents.push([0, 0, 1]);
      const [t1, t2] = tangents;

      const p0 = projectWorldToPx(hit.point, rect);
      const w1 = cubeRoot.localToWorld(localPt.clone().add(new T.Vector3(t1[0], t1[1], t1[2])));
      const w2 = cubeRoot.localToWorld(localPt.clone().add(new T.Vector3(t2[0], t2[1], t2[2])));
      const p1 = projectWorldToPx(w1, rect);
      const p2 = projectWorldToPx(w2, rect);

      const v1x = p1.x - p0.x, v1y = p1.y - p0.y, len1 = Math.hypot(v1x, v1y) || 1;
      const v2x = p2.x - p0.x, v2y = p2.y - p0.y, len2 = Math.hypot(v2x, v2y) || 1;

      return {
        pos: [...pos],
        normal,
        t1, t2,
        screenT1: [v1x / len1, v1y / len1],
        screenT2: [v2x / len2, v2y / len2],
        pxPerUnit1: len1,
        pxPerUnit2: len2,
      };
    }

    function crossInt(a, b) {
      return [
        a[1] * b[2] - a[2] * b[1],
        a[2] * b[0] - a[0] * b[2],
        a[0] * b[1] - a[1] * b[0],
      ];
    }

    function cancelActiveSliceDrag() {
      if (drag.mode === 'slice-active') {
        detachPivot();
      }
      drag.mode = 'none';
      drag.pointerId = null;
      stageEl.classList.remove('dragging');
    }

    function onContextMenu(e) { e.preventDefault(); }

    function twoFingerMetrics() {
      const pts = [...activePointers.values()];
      const cx = (pts[0].x + pts[1].x) / 2;
      const cy = (pts[0].y + pts[1].y) / 2;
      const ang = Math.atan2(pts[1].y - pts[0].y, pts[1].x - pts[0].x);
      return { cx, cy, ang };
    }

    function onTouchBlock(e) {
      if (e.touches.length >= 2 || e.cancelable) e.preventDefault();
    }

    function onWheel(e) {
      e.preventDefault();
      homeSlerp = null;
      orbitVelX = 0; orbitVelY = 0; orbitVelZ = 0;
      const sens = 0.0045;
      if (e.ctrlKey || e.altKey) {
        const rz = -e.deltaY * sens;
        const qZ = new T.Quaternion().setFromAxisAngle(new T.Vector3(0, 0, 1), rz);
        cubeRoot.quaternion.premultiply(qZ).normalize();
      } else {
        const rx = -e.deltaX * sens;
        const ry = -e.deltaY * sens;
        const qY = new T.Quaternion().setFromAxisAngle(new T.Vector3(0, 1, 0), rx);
        const qX = new T.Quaternion().setFromAxisAngle(new T.Vector3(1, 0, 0), ry);
        cubeRoot.quaternion.premultiply(qY).premultiply(qX).normalize();
      }
    }

    function onPointerDown(e) {
      if (e.button > 2) return;
      try { canvas.setPointerCapture?.(e.pointerId); } catch {}
      activePointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
      homeSlerp = null;
      orbitVelX = 0; orbitVelY = 0; orbitVelZ = 0;

      // Two-finger touch switches immediately into free 360° cube rotation (pan X/Y + twist Z)
      if (activePointers.size >= 2) {
        if (drag.mode === 'slice-active') detachPivot();
        const { cx, cy, ang } = twoFingerMetrics();
        drag.mode = 'orbit';
        drag.pointerId = null;
        drag.lastX = cx;
        drag.lastY = cy;
        drag.lastAngle = ang;
        drag.lastT = performance.now();
        stageEl.classList.add('dragging');
        return;
      }

      const forceOrbit = e.button === 2 || e.button === 1 || e.shiftKey || orbitMode || !canTwist() || !!activeAnim;
      const pick = forceOrbit ? null : pickCubie(e.clientX, e.clientY);

      if (!pick) {
        const now = performance.now();
        if (!forceOrbit && e.button === 0 && now - lastBgTapAt < 320) {
          lastBgTapAt = 0;
          resetCameraView();
          return;
        }
        lastBgTapAt = now;
        drag.mode = 'orbit';
        drag.pointerId = e.pointerId;
        drag.startX = drag.lastX = e.clientX;
        drag.startY = drag.lastY = e.clientY;
        drag.lastT = now;
        stageEl.classList.add('dragging');
        return;
      }

      drag.mode = 'slice-pending';
      drag.pointerId = e.pointerId;
      drag.startX = drag.lastX = e.clientX;
      drag.startY = drag.lastY = e.clientY;
      drag.lastT = performance.now();
      drag.velProj = 0;
      drag.hitPos = pick.pos;
      drag.hitNormal = pick.normal;
      drag.t1 = pick.t1;
      drag.t2 = pick.t2;
      drag.screenT1 = pick.screenT1;
      drag.screenT2 = pick.screenT2;
      drag.pxPerUnit1 = pick.pxPerUnit1;
      drag.pxPerUnit2 = pick.pxPerUnit2;
      drag.angle = 0;
      stageEl.classList.add('dragging');
    }

    function onPointerMove(e) {
      if (!activePointers.has(e.pointerId)) return;
      activePointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
      const now = performance.now();
      const dt = Math.max(1, now - drag.lastT);

      if (drag.mode === 'orbit') {
        let cx = e.clientX, cy = e.clientY, dAng = 0;
        if (activePointers.size >= 2) {
          const m = twoFingerMetrics();
          cx = m.cx;
          cy = m.cy;
          if (drag.lastAngle != null) {
            dAng = m.ang - drag.lastAngle;
            if (dAng > Math.PI) dAng -= Math.PI * 2;
            else if (dAng < -Math.PI) dAng += Math.PI * 2;
          }
          drag.lastAngle = m.ang;
        } else if (drag.pointerId !== e.pointerId) {
          return;
        }
        const dx = cx - drag.lastX;
        const dy = cy - drag.lastY;
        drag.lastX = cx;
        drag.lastY = cy;
        drag.lastT = now;
        const sens = 0.0072;
        const rx = dx * sens;
        const ry = dy * sens;
        const rz = -dAng;
        const qY = new T.Quaternion().setFromAxisAngle(new T.Vector3(0, 1, 0), rx);
        const qX = new T.Quaternion().setFromAxisAngle(new T.Vector3(1, 0, 0), ry);
        cubeRoot.quaternion.premultiply(qY).premultiply(qX);
        if (rz) {
          const qZ = new T.Quaternion().setFromAxisAngle(new T.Vector3(0, 0, 1), rz);
          cubeRoot.quaternion.premultiply(qZ);
        }
        cubeRoot.quaternion.normalize();
        // Smooth angular velocity for silky coasting inertia
        orbitVelX = orbitVelX * 0.45 + (rx / (dt / 1000)) * 0.55;
        orbitVelY = orbitVelY * 0.45 + (ry / (dt / 1000)) * 0.55;
        orbitVelZ = orbitVelZ * 0.45 + (rz / (dt / 1000)) * 0.55;
        return;
      }

      if (drag.pointerId !== e.pointerId) return;

      if (drag.mode === 'slice-pending') {
        const dx = e.clientX - drag.startX;
        const dy = e.clientY - drag.startY;
        if (Math.hypot(dx, dy) < 7) return;

        const p1 = dx * drag.screenT1[0] + dy * drag.screenT1[1];
        const p2 = dx * drag.screenT2[0] + dy * drag.screenT2[1];
        let Tvec, screenT, pxPerUnit;
        if (Math.abs(p1) >= Math.abs(p2)) {
          Tvec = drag.t1;
          screenT = drag.screenT1;
          pxPerUnit = drag.pxPerUnit1;
        } else {
          Tvec = drag.t2;
          screenT = drag.screenT2;
          pxPerUnit = drag.pxPerUnit2;
        }

        // Rotation vector = N × T (right-hand rule: positive angle along rotVec moves face normal toward T)
        const rotVec = crossInt(drag.hitNormal, Tvec);
        let axis = 'x', baseSign = 1;
        if (rotVec[0] !== 0) { axis = 'x'; baseSign = Math.sign(rotVec[0]); }
        else if (rotVec[1] !== 0) { axis = 'y'; baseSign = Math.sign(rotVec[1]); }
        else { axis = 'z'; baseSign = Math.sign(rotVec[2]); }

        drag.axis = axis;
        drag.layer = drag.hitPos[AXIS_IDX[axis]];
        drag.baseSign = baseSign;
        drag.lockedScreenT = screenT;
        drag.lockedPxPerUnit = Math.max(48, pxPerUnit);
        drag.mode = 'slice-active';
        attachSlice(drag.axis, drag.layer);
      }

      if (drag.mode === 'slice-active') {
        const totalDx = e.clientX - drag.startX;
        const totalDy = e.clientY - drag.startY;
        const stepDx = e.clientX - drag.lastX;
        const stepDy = e.clientY - drag.lastY;
        drag.lastX = e.clientX;
        drag.lastY = e.clientY;
        drag.lastT = now;

        const proj = totalDx * drag.lockedScreenT[0] + totalDy * drag.lockedScreenT[1];
        const stepProj = stepDx * drag.lockedScreenT[0] + stepDy * drag.lockedScreenT[1];
        drag.velProj = drag.velProj * 0.4 + (stepProj / dt) * 0.6;

        // Normalize finger travel across cube sizes so 4x4..7x7 feel just as steady as 3x3
        const sizeGain = Math.max(1, (builtN || 3) / 3);
        const rawAngle = (proj / (drag.lockedPxPerUnit * sizeGain * 1.05)) * drag.baseSign;
        const lim = Math.PI / 2 + 0.16;
        drag.angle = Math.max(-lim, Math.min(lim, rawAngle));
        pivotGroup.rotation[drag.axis] = drag.angle;
      }
    }

    function onPointerUp(e) {
      activePointers.delete(e.pointerId);
      if (drag.mode === 'orbit') {
        if (activePointers.size < 2) drag.lastAngle = null;
        if (activePointers.size === 0) {
          drag.mode = 'none';
          drag.pointerId = null;
          stageEl.classList.remove('dragging');
        }
        return;
      }
      if (drag.pointerId !== e.pointerId) return;

      if (drag.mode === 'slice-active') {
        const ang = drag.angle;
        const flickSign = Math.sign(drag.velProj * drag.baseSign);
        const fastFlick = Math.abs(drag.velProj) >= 0.42 && Math.abs(ang) >= 0.08 && flickSign === Math.sign(ang);
        const shouldCommit = Math.abs(ang) >= 0.22 || fastFlick;
        const axis = drag.axis, layer = drag.layer;
        drag.mode = 'none';
        drag.pointerId = null;
        stageEl.classList.remove('dragging');

        if (shouldCommit && canTwist()) {
          const dir = Math.sign(ang) || 1;
          playClack('turn');
          const remain = Math.abs(dir * (Math.PI / 2) - ang);
          const dur = Math.max(0.06, Math.min(0.14, remain / 11));
          startSliceAnim(axis, layer, dir, ang, dur, true, () => {
            pumpAnimQueue();
          });
          queueTurn(axis, layer, dir);
        } else {
          startSliceAnim(axis, layer, 1, ang, 0.11, false, () => {
            pumpAnimQueue();
          });
        }
        return;
      }

      drag.mode = 'none';
      drag.pointerId = null;
      stageEl.classList.remove('dragging');
    }

    canvas.addEventListener('contextmenu', onContextMenu);
    canvas.addEventListener('touchstart', onTouchBlock, { passive: false });
    canvas.addEventListener('touchmove', onTouchBlock, { passive: false });
    canvas.addEventListener('wheel', onWheel, { passive: false });
    canvas.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);
    window.addEventListener('pointercancel', onPointerUp);

    // Resize handling
    function resize() {
      if (!stageEl || !stageEl.isConnected) return;
      const w = Math.max(120, stageEl.clientWidth);
      const h = Math.max(120, stageEl.clientHeight);
      camera.aspect = w / h;
      // Fit the cube comfortably in both portrait and landscape viewports with breathing room
      const narrow = w < h ? h / w : 1;
      camera.position.z = 8.9 + Math.min(2.8, (narrow - 1) * 2.4);
      camera.updateProjectionMatrix();
      renderer.setSize(w, h, false);
    }
    const ro = new ResizeObserver(resize);
    ro.observe(stageEl);
    resize();

    // Render loop
    let raf = 0, lastFrame = performance.now();
    function frame(now) {
      raf = requestAnimationFrame(frame);
      const dt = Math.min(0.05, (now - lastFrame) / 1000);
      lastFrame = now;

      // Active slice animation (smooth cubic ease-out, wall-clock timed)
      if (activeAnim) {
        const t = Math.min(1, (now - activeAnim.startAt) / (activeAnim.dur * 1000));
        const ease = 1 - Math.pow(1 - t, 3);
        const ang = activeAnim.startAngle + (activeAnim.targetAngle - activeAnim.startAngle) * ease;
        pivotGroup.rotation[activeAnim.axis] = ang;
        if (t >= 1) {
          const done = activeAnim;
          activeAnim = null;
          if (done.commit) commitSliceTurn(done.axis, done.layer, done.dir);
          else detachPivot();
          done.onDone?.();
        }
      }

      // Smooth home view slerp (wall-clock timed)
      if (homeSlerp) {
        const t = Math.min(1, (now - homeSlerp.startAt) / (homeSlerp.dur * 1000));
        const ease = 1 - Math.pow(1 - t, 3);
        cubeRoot.quaternion.copy(homeSlerp.from).slerp(homeSlerp.to, ease);
        if (t >= 1) homeSlerp = null;
      }

      // Free 360° trackball inertia (X/Y tumble + Z two-finger roll)
      if (drag.mode !== 'orbit' && !homeSlerp && (Math.abs(orbitVelX) > 0.005 || Math.abs(orbitVelY) > 0.005 || Math.abs(orbitVelZ) > 0.005)) {
        const qY = new T.Quaternion().setFromAxisAngle(new T.Vector3(0, 1, 0), orbitVelX * dt);
        const qX = new T.Quaternion().setFromAxisAngle(new T.Vector3(1, 0, 0), orbitVelY * dt);
        cubeRoot.quaternion.premultiply(qY).premultiply(qX);
        if (Math.abs(orbitVelZ) > 0.005) {
          const qZ = new T.Quaternion().setFromAxisAngle(new T.Vector3(0, 0, 1), orbitVelZ * dt);
          cubeRoot.quaternion.premultiply(qZ);
        }
        cubeRoot.quaternion.normalize();
        const damp = Math.exp(-dt * 6.5);
        orbitVelX *= damp;
        orbitVelY *= damp;
        orbitVelZ *= damp;
      }

      // Gentle victory spin when solved
      if (victorySpin > 0) {
        const qY = new T.Quaternion().setFromAxisAngle(new T.Vector3(0, 1, 0), dt * 0.85);
        cubeRoot.quaternion.premultiply(qY).normalize();
        victorySpin = Math.max(0, victorySpin - dt);
      }

      // Pulse 3D tutorial guide arrow along its swipe direction
      if (moveArrowGroup.visible) {
        const pulse = Math.sin(now * 0.0065) * 0.14;
        moveArrowGroup.position.copy(arrowMeta.basePos).addScaledVector(arrowMeta.pulseDir, pulse);
      }

      // Subtle floating hover bob
      cubeRoot.position.y = Math.sin(now * 0.0018) * 0.055;
      renderer.render(scene, camera);
    }
    raf = requestAnimationFrame(frame);

    // Expose lightweight read-only debug/test state
    window.__rubiksState = () => ({
      n: builtN,
      cubies: cubieMeshes.length,
      orbitMode,
      tutorialMode,
      hasMoveArrow: moveArrowGroup.visible,
      animating: !!activeAnim,
      quat: [cubeRoot.quaternion.x, cubeRoot.quaternion.y, cubeRoot.quaternion.z, cubeRoot.quaternion.w],
    });

    function dispose() {
      cancelAnimationFrame(raf);
      ro.disconnect();
      canvas.removeEventListener('contextmenu', onContextMenu);
      canvas.removeEventListener('touchstart', onTouchBlock);
      canvas.removeEventListener('touchmove', onTouchBlock);
      canvas.removeEventListener('wheel', onWheel);
      canvas.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      window.removeEventListener('pointercancel', onPointerUp);
      cubieGeo.dispose();
      stickerGeo.dispose();
      bodyMat.dispose();
      stickerMats.forEach((m) => m.dispose());
      dimStickerMats.forEach((m) => m.dispose());
      arrowGeo.dispose();
      arrowMat.dispose();
      whiteEmblemMat.dispose();
      coreMat.dispose();
      bumpTex.dispose();
      emblemTex.dispose();
      shadowTex.dispose();
      shadowPlane.geometry.dispose();
      shadowPlane.material.dispose();
      if (shadowCatcher) { shadowCatcher.geometry.dispose(); shadowCatcher.material.dispose(); }
      if (coreMesh) coreMesh.geometry.dispose();
      stg.dispose();
      renderer.dispose();
      canvas.remove();
      delete window.__rubiksState;
    }

    return {
      syncFromData,
      setMoveGuide,
      enqueueServerAnim,
      resetCameraView,
      nudgeCubeRotation,
      triggerVictory: () => { victorySpin = 4.0; },
      getN: () => builtN,
      isBusy: () => !!activeAnim || drag.mode === 'slice-active' || animQueue.length > 0,
      cancelActiveSliceDrag,
      dispose,
    };
  }

  function destroy3D() {
    if (view3d) { view3d.dispose(); view3d = null; }
  }

  // ---------- 2D Unfolded Net Fallback (only if WebGL is unavailable) ----------
  function renderFlat() {
    if (!stageEl || !v) return;
    if (!flatEl) {
      flatEl = document.createElement('div');
      flatEl.className = 'rk-flat';
      stageEl.append(flatEl);
    }
    const n = v.n || 2;
    const coords = coordsFor(n);
    const mc = maxCoord(n);
    const rev = [...coords].reverse();
    // Extract face grids from cubies
    const grid = { U: [], D: [], F: [], B: [], R: [], L: [] };
    const byPos = new Map();
    for (const c of v.cubies || []) byPos.set(c.p.join(','), c.s);
    const get = (x, y, z, fk) => byPos.get(`${x},${y},${z}`)?.[fk] ?? 0;

    for (const z of coords) for (const x of coords) grid.U.push(get(x, mc, z, 'U'));
    for (const z of rev) for (const x of coords) grid.D.push(get(x, -mc, z, 'D'));
    for (const y of rev) for (const x of coords) grid.F.push(get(x, y, mc, 'F'));
    for (const y of rev) for (const x of rev) grid.B.push(get(x, y, -mc, 'B'));
    for (const y of rev) for (const z of rev) grid.R.push(get(mc, y, z, 'R'));
    for (const y of rev) for (const z of coords) grid.L.push(get(-mc, y, z, 'L'));

    const stSize = n >= 7 ? 11 : n >= 6 ? 13 : n >= 5 ? 15 : n >= 4 ? 18 : 24;
    const faceHtml = (fk, col, row) => {
      const cells = grid[fk].map((c) => `<span class="rk-sticker" style="background:${STICKER_CSS[c]}"></span>`).join('');
      return `<div class="rk-face" style="grid-column:${col};grid-row:${row};grid-template-columns:repeat(${n},1fr)">${cells}</div>`;
    };
    const moves = [
      ['U', 'y', mc, -1], ["U'", 'y', mc, 1],
      ['D', 'y', -mc, 1], ["D'", 'y', -mc, -1],
      ['F', 'z', mc, -1], ["F'", 'z', mc, 1],
      ['B', 'z', -mc, 1], ["B'", 'z', -mc, -1],
      ['R', 'x', mc, -1], ["R'", 'x', mc, 1],
      ['L', 'x', -mc, 1], ["L'", 'x', -mc, -1],
    ];
    flatEl.innerHTML = `<div class="rk-net" style="--rk-st:${stSize}px">
      ${faceHtml('U', 2, 1)}${faceHtml('L', 1, 2)}${faceHtml('F', 2, 2)}${faceHtml('R', 3, 2)}${faceHtml('B', 4, 2)}${faceHtml('D', 2, 3)}
    </div>
    <div class="rk-flat-btns">${moves.map(([lbl, ax, lay, d]) => `<button type="button" data-mv="${ax},${lay},${d}">${lbl}</button>`).join('')}</div>`;
    flatEl.querySelectorAll('button[data-mv]').forEach((b) => {
      b.onclick = () => {
        const [ax, lay, d] = b.dataset.mv.split(',');
        queueTurn(ax, +lay, +d);
      };
    });
  }

  function ensureView() {
    if (!stageEl || !stageEl.isConnected) return;
    if (view3d) return;
    if (threeReady === 'ok' && window.THREE) {
      GL3.revive(stageEl, {
        build: () => {
          view3d = build3D();
          if (view3d) {
            if (tutorialMode && tutSession) syncTutorialCube(true);
            else if (v?.cubies) { view3d.setMoveGuide(null); view3d.syncFromData(v.n, v.cubies); }
          }
          return !!view3d;
        },
        flat: () => { renderFlat(); },
        unflat: () => { flatEl = null; },
      });
    } else if (threeReady === 'no') {
      renderFlat();
    }
  }

  // ---------- Interactive Tutorial Controller ----------
  function stopDemo() {
    if (demoTimer) {
      clearTimeout(demoTimer);
      demoTimer = 0;
    }
  }

  function syncTutorialCube(resetAngle = false) {
    if (!tutSession) return;
    const snap = tutSession.snapshot();
    const focusFn = snap.focusEnabled ? snap.lesson.focusPiece : null;
    if (view3d) {
      animQueue = [];
      view3d.syncFromData(3, snap.cubies, focusFn);
      view3d.setMoveGuide(snap.nextMove);
      if (resetAngle) view3d.resetCameraView();
    } else if (flatEl) {
      renderFlat();
    }
    updateHud();
  }

  function enterTutorial(lessonIndex = null) {
    if (!window.RubiksTutorial) {
      ctx?.toast?.('Tutorial module not loaded.');
      return;
    }
    stopDemo();
    tutorialMode = true;
    if (!tutSession) tutSession = window.RubiksTutorial.createSession();
    if (lessonIndex != null) tutSession.loadLesson(lessonIndex);
    syncTutorialCube(true);
  }

  function exitTutorial() {
    stopDemo();
    tutorialMode = false;
    if (view3d) {
      animQueue = [];
      view3d.setMoveGuide(null);
      if (v?.cubies) view3d.syncFromData(v.n, v.cubies);
    } else if (flatEl) {
      renderFlat();
    }
    updateHud();
  }

  function handleTutorialTurn(axis, layer, dir) {
    if (!tutSession) return;
    const res = tutSession.applyTurn(axis, layer, dir);
    if (view3d) view3d.setMoveGuide(res.snap.nextMove);
    if (res.status === 'completed') {
      ctx?.confetti?.();
      ctx?.sfx?.('fanfare');
      view3d?.triggerVictory();
    } else if (res.status === 'wrong') {
      ctx?.sfx?.('tick');
    }
    updateHud();
  }

  function stepTutorialOnce() {
    if (!tutorialMode || !tutSession || demoTimer) return;
    const snap = tutSession.snapshot();
    if (snap.done) return;
    if (snap.wrongMoves > 0) {
      tutorialUndo();
      return;
    }
    const mv = snap.nextMove;
    if (!mv) return;
    if (view3d) view3d.enqueueServerAnim(mv.axis, mv.layer, mv.dir, 'hint');
    handleTutorialTurn(mv.axis, mv.layer, mv.dir);
  }

  function tutorialUndo() {
    if (!tutorialMode || !tutSession) return;
    stopDemo();
    const u = tutSession.undo();
    if (!u) return;
    if (view3d) {
      view3d.enqueueServerAnim(u.axis, u.layer, u.dir, 'undo');
      view3d.setMoveGuide(u.snap.nextMove);
    }
    updateHud();
  }

  function runTutorialDemo() {
    if (!tutorialMode || !tutSession) return;
    if (demoTimer) {
      stopDemo();
      updateHud();
      return;
    }
    tutSession.reset();
    syncTutorialCube(true);
    const snap0 = tutSession.snapshot();
    const seq = snap0.steps.slice();
    let i = 0;
    function tick() {
      if (!tutorialMode || !tutSession) { demoTimer = 0; return; }
      if (i >= seq.length) {
        demoTimer = setTimeout(() => {
          demoTimer = 0;
          if (!tutorialMode || !tutSession) return;
          tutSession.reset();
          syncTutorialCube(false);
          showHintBadge('👆 Now try it yourself!');
        }, 900);
        updateHud();
        return;
      }
      const mv = seq[i++];
      if (view3d) {
        view3d.setMoveGuide(mv);
        view3d.enqueueServerAnim(mv.axis, mv.layer, mv.dir, 'hint');
      }
      // Advance visual feedback without marking lesson completed during demo
      const nextMv = seq[i] || null;
      if (view3d && nextMv) {
        setTimeout(() => { if (demoTimer && view3d) view3d.setMoveGuide(nextMv); }, 260);
      }
      demoTimer = setTimeout(tick, 620);
    }
    demoTimer = setTimeout(tick, 320);
    updateHud();
  }

  // ---------- Server Action Queue ----------
  function queueTurn(axis, layer, dir) {
    if (tutorialMode) {
      handleTutorialTurn(axis, layer, dir);
      return;
    }
    if (!live()) return;
    inFlight++;
    // Optimistically update local move counter display immediately
    if (v) {
      v.moves = (v.moves || 0) + 1;
      v.canUndo = true;
      updateHud();
    }
    sendChain = sendChain.then(() =>
      ctx.act('turn', { axis, layer, dir }).catch((err) => {
        ctx?.toast?.(err?.message || 'Move could not be applied.');
        if (view3d && v?.cubies) view3d.syncFromData(v.n, v.cubies);
      }).finally(() => {
        inFlight = Math.max(0, inFlight - 1);
      })
    );
  }

  function sendSimple(type) {
    if (!live()) return;
    // Prevent unbounded request pile-up when rapidly tapping Hint or Undo
    if ((type === 'hint' || type === 'undo') && inFlight >= 3) return;
    inFlight++;
    sendChain = sendChain.then(() => {
      if (!live()) return;
      return ctx.act(type, {}).catch((err) => {
        if (live()) ctx?.toast?.(err?.message || 'Not right now.');
      });
    }).finally(() => {
      inFlight = Math.max(0, inFlight - 1);
    });
  }

  // ---------- Keyboard Controls ----------
  function onKey(e) {
    if (!v || e.ctrlKey || e.metaKey || e.altKey || e.target?.closest?.('input, textarea, select, [contenteditable]')) return;
    const k = e.key;
    if (k === ' ') {
      e.preventDefault();
      view3d?.resetCameraView();
      return;
    }
    if (k === 'ArrowLeft') { e.preventDefault(); view3d?.nudgeCubeRotation(-0.35, 0); return; }
    if (k === 'ArrowRight') { e.preventDefault(); view3d?.nudgeCubeRotation(0.35, 0); return; }
    if (k === 'ArrowUp') { e.preventDefault(); view3d?.nudgeCubeRotation(0, -0.35); return; }
    if (k === 'ArrowDown') { e.preventDefault(); view3d?.nudgeCubeRotation(0, 0.35); return; }

    if (!canTwist()) return;
    const low = k.toLowerCase();
    if (low === 'z') {
      e.preventDefault();
      if (e.repeat) return;
      if (tutorialMode) tutorialUndo();
      else sendSimple('undo');
      return;
    }
    if (low === 'h') {
      e.preventDefault();
      if (e.repeat) return;
      if (tutorialMode) stepTutorialOnce();
      else sendSimple('hint');
      return;
    }

    // Standard Singmaster face keys (Shift = counter-clockwise prime ')
    const prime = e.shiftKey;
    const n = tutorialMode ? 3 : (v.n || 2);
    const mc = maxCoord(n);
    const map = {
      u: ['y', mc, prime ? 1 : -1],
      d: ['y', -mc, prime ? -1 : 1],
      f: ['z', mc, prime ? 1 : -1],
      b: ['z', -mc, prime ? -1 : 1],
      r: ['x', mc, prime ? 1 : -1],
      l: ['x', -mc, prime ? -1 : 1],
    };
    if (n % 2 === 1) {
      map.m = ['x', 0, prime ? -1 : 1];
      map.e = ['y', 0, prime ? -1 : 1];
      map.s = ['z', 0, prime ? 1 : -1];
    }
    const mv = map[low];
    if (mv) {
      e.preventDefault();
      const [axis, layer, dir] = mv;
      if (view3d) view3d.enqueueServerAnim(axis, layer, dir, 'turn');
      queueTurn(axis, layer, dir);
    }
  }

  // ---------- HUD & Side Panel ----------
  function showHintBadge(text) {
    const el = $('rkHintBadge');
    if (!el) return;
    el.textContent = text;
    el.hidden = false;
    clearTimeout(el._t);
    el._t = setTimeout(() => { if (el.isConnected) el.hidden = true; }, 2200);
  }

  function updateHud() {
    if (!v) return;
    const tutCard = $('rkTutCard');
    const playCtrls = $('rkPlayControls');
    const tutCtrls = $('rkTutControls');
    const playSide = $('rkSidePlay');
    const tutSide = $('rkSideTut');

    if (tutorialMode && tutSession) {
      const snap = tutSession.snapshot();
      if (tutCard) tutCard.hidden = false;
      if (playCtrls) playCtrls.hidden = true;
      if (tutCtrls) tutCtrls.hidden = false;
      if (playSide) playSide.hidden = true;
      if (tutSide) tutSide.hidden = false;

      const roundEl = $('rkRound');
      if (roundEl) roundEl.textContent = `🎓 Tutorial ${snap.index + 1}/${snap.total}`;
      const movesEl = $('rkMoves');
      if (movesEl) movesEl.textContent = `${snap.stepIndex}/${snap.steps.length} steps`;
      const progEl = $('rkProg');
      if (progEl) {
        progEl.textContent = snap.done ? '✓ Mastered' : `${snap.completedCount}/${snap.total} done`;
        progEl.classList.toggle('solved', snap.done);
      }

      const badge = $('rkTutBadge');
      if (badge) badge.textContent = snap.lesson.badge;
      const title = $('rkTutTitle');
      if (title) title.textContent = snap.lesson.title;
      const summary = $('rkTutSummary');
      if (summary) summary.textContent = snap.lesson.summary;

      const fb = $('rkTutFeedback');
      if (fb) {
        fb.textContent = snap.feedback;
        fb.className = `rk-tut-feedback ${snap.feedbackTone}`;
      }

      const strip = $('rkAlgStrip');
      if (strip) {
        strip.innerHTML = snap.steps.map((st, i) => {
          const cls = i < snap.stepIndex ? 'done' : (i === snap.stepIndex && !snap.done && snap.wrongMoves === 0 ? 'cur' : '');
          return `<span class="rk-alg-tok ${cls}">${st.token}</span>`;
        }).join('');
      }

      const prevBtn = $('rkTutPrev');
      const nextBtn = $('rkTutNext');
      const stepBtn = $('rkTutStep');
      const demoBtn = $('rkTutDemo');
      const undoBtn = $('rkTutUndo');
      const focusBtn = $('rkTutFocus');
      if (prevBtn) prevBtn.disabled = snap.index <= 0;
      if (nextBtn) nextBtn.disabled = snap.index >= snap.total - 1;
      if (stepBtn) stepBtn.disabled = snap.done || !!demoTimer;
      if (demoBtn) {
        demoBtn.textContent = demoTimer ? '⏹ Stop Demo' : '🎬 Demo';
        demoBtn.classList.toggle('active', !!demoTimer);
      }
      if (undoBtn) undoBtn.disabled = !snap.canUndo || !!demoTimer;
      if (focusBtn) {
        focusBtn.classList.toggle('active', snap.focusEnabled);
        focusBtn.setAttribute('aria-pressed', String(snap.focusEnabled));
      }

      const banner = $('rkSolved');
      if (banner) {
        if (snap.done) {
          banner.hidden = false;
          banner.textContent = snap.index < snap.total - 1
            ? `✅ ${snap.lesson.title} Complete!`
            : '🏆 All 7 Lessons Complete — You Solved the Cube!';
        } else {
          banner.hidden = true;
        }
      }

      const mapEl = $('rkRoadmap');
      if (mapEl) {
        mapEl.innerHTML = snap.lessons.map((l, i) =>
          `<button type="button" class="rk-lesson-btn${l.active ? ' active' : ''}${l.done ? ' done' : ''}" data-li="${i}">`
          + `<span>${l.num}. ${l.short}</span><span class="rk-lesson-st">${l.done ? '✓' : l.active ? '▶' : ''}</span></button>`
        ).join('');
        mapEl.querySelectorAll('button[data-li]').forEach((b) => {
          b.onclick = () => {
            stopDemo();
            tutSession.loadLesson(+b.dataset.li);
            syncTutorialCube(true);
          };
        });
      }
      const progNote = $('rkTutProgNote');
      if (progNote) progNote.textContent = `${snap.completedCount} of ${snap.total} lessons mastered`;
      return;
    }

    if (tutCard) tutCard.hidden = true;
    if (playCtrls) playCtrls.hidden = false;
    if (tutCtrls) tutCtrls.hidden = true;
    if (playSide) playSide.hidden = false;
    if (tutSide) tutSide.hidden = true;

    const roundEl = $('rkRound');
    if (roundEl) {
      roundEl.textContent = v.rounds > 1 ? `Cube ${v.round}/${v.rounds} · ${v.n}×${v.n}` : `${v.n}×${v.n} Cube`;
    }
    const movesEl = $('rkMoves');
    const mvCount = v.moves || 0;
    if (movesEl) movesEl.textContent = `${mvCount} ${mvCount === 1 ? 'move' : 'moves'}`;

    const meRival = (v.rivals || []).find((r) => r.id === S?.me?.id);
    const progEl = $('rkProg');
    if (progEl && meRival) {
      const pct = v.done ? 100 : Math.round((meRival.prog[0] / Math.max(1, meRival.prog[1])) * 100);
      progEl.textContent = v.done ? '✓ Solved' : `${pct}%`;
      progEl.classList.toggle('solved', !!v.done);
    }

    const canAct = live();
    const undoBtn = $('rkUndo');
    const hintBtn = $('rkHint');
    const resetBtn = $('rkReset');
    const bankBtn = $('rkBank');
    const orbitBtn = $('rkOrbit');
    if (undoBtn) undoBtn.disabled = !canAct || !v.canUndo;
    if (hintBtn) hintBtn.disabled = !canAct;
    if (resetBtn) resetBtn.disabled = !canAct || !v.canUndo;
    if (bankBtn) bankBtn.disabled = !canAct;
    if (orbitBtn) {
      orbitBtn.classList.toggle('active', orbitMode);
      orbitBtn.setAttribute('aria-pressed', String(orbitMode));
    }

    const banner = $('rkSolved');
    if (banner) {
      if (v.done) {
        banner.hidden = false;
        banner.textContent = `🎉 Cube Solved in ${v.moves} ${v.moves === 1 ? 'move' : 'moves'}!`;
      } else if (v.stage === 'reveal') {
        banner.hidden = false;
        banner.textContent = v.round < v.rounds ? 'Next scramble coming up…' : 'Round complete!';
      } else {
        banner.hidden = true;
      }
    }

    // Rivals list in side panel
    const rac = $('rkRacers');
    if (rac && v.rivals) {
      rac.innerHTML = v.rivals.map((r) => {
        const p = S?.players?.find((q) => q.id === r.id);
        const pct = Math.round((r.prog[0] / Math.max(1, r.prog[1])) * 100);
        const st = r.done != null ? `🏁 ${r.done}s` : r.banked ? '🏳️' : `${pct}%`;
        const gain = v.gained ? ` <b>+${v.gained[r.id] || 0}</b>` : '';
        return `<div class="pt-racer"><span>${ctx?.esc ? ctx.esc(p?.name || 'Player') : (p?.name || 'Player')}</span><span>${st}${gain}</span></div>`
          + `<div class="dd-bar"><span style="width:${r.done != null ? 100 : pct}%"></span></div>`;
      }).join('');
    }
  }

  function tickElapsed() {
    timerRaf = requestAnimationFrame(tickElapsed);
    const el = $('rkElapsed');
    if (!el || !v) return;
    if (v.stage === 'play' && !v.done && !v.banked && S?.phase === 'playing') {
      const cur = baseElapsed + (performance.now() - baseAt) / 1000;
      el.textContent = `⏱ ${fmtTime(cur)}`;
    } else if (v.done) {
      const meR = (v.rivals || []).find((r) => r.id === S?.me?.id);
      if (meR && meR.done != null) el.textContent = `⏱ ${fmtTime(meR.done)}`;
    }
  }

  // ---------- Game Night UI Lifecycle ----------
  function mount(main, side) {
    orbitMode = false;
    tutorialMode = false;
    autoStartedTutorial = false;
    stopDemo();
    seenSeq = -1; seenRound = -1; seenDone = false;
    inFlight = 0; sendChain = Promise.resolve();
    animQueue = [];
    flatEl = null;

    main.innerHTML = `<div class="rk" id="rkRoot">
      <div class="rk-top">
        <div class="rk-stats">
          <span class="rk-pill" id="rkRound">2×2 Cube</span>
          <span class="rk-pill" id="rkElapsed">⏱ 0:00.0</span>
          <span class="rk-pill" id="rkMoves">0 moves</span>
          <span class="rk-pill" id="rkProg">0%</span>
        </div>
        <b id="rkClock" class="pt-clock"></b>
      </div>
      <div class="dd-bar" id="rkBarWrap" style="width:100%;max-width:780px" hidden><span id="rkBar"></span></div>
      <div class="rk-stage-wrap">
        <div class="rk-stage" id="rkStage" aria-label="Interactive 3D Rubik's Cube"></div>
        <div class="rk-hint-badge" id="rkHintBadge" hidden></div>
        <div class="rk-solved-banner" id="rkSolved" hidden></div>
      </div>
      <div class="rk-tut-card" id="rkTutCard" hidden>
        <div class="rk-tut-head">
          <div class="rk-tut-title"><span class="rk-tut-badge" id="rkTutBadge">Step 1 of 7</span><span id="rkTutTitle"></span></div>
          <div class="rk-alg-strip" id="rkAlgStrip" aria-label="Algorithm steps"></div>
        </div>
        <div class="rk-tut-summary" id="rkTutSummary"></div>
        <div class="rk-tut-feedback" id="rkTutFeedback"></div>
      </div>
      <div class="rk-controls" id="rkPlayControls">
        <button type="button" id="rkUndo" title="Undo last twist (Z)">↩ Undo</button>
        <button type="button" id="rkHint" title="Perform the next solving step (-2 pts, H)">💡 Hint</button>
        <button type="button" id="rkOrbit" title="Toggle spin-anywhere mode to rotate the whole cube freely" aria-pressed="false">🌐 Spin</button>
        <button type="button" id="rkCenter" title="Reset viewing angle (Space)">🎯 Center</button>
        <button type="button" id="rkLearn" title="Open interactive 7-step 3D Rubik's Cube tutorial">🎓 Learn</button>
        <button type="button" id="rkReset" title="Reset cube to the starting scramble">↺ Reset</button>
        <button type="button" id="rkBank" title="Finish this cube early">🏳️ Done</button>
      </div>
      <div class="rk-controls" id="rkTutControls" hidden>
        <button type="button" id="rkTutPrev" title="Previous lesson">◀ Prev</button>
        <button type="button" id="rkTutStep" title="Perform the next move (H)">▶ Step</button>
        <button type="button" id="rkTutDemo" title="Watch an animated demo of this lesson">🎬 Demo</button>
        <button type="button" id="rkTutUndo" title="Undo last twist (Z)">↩ Undo</button>
        <button type="button" id="rkTutReplay" title="Restart this lesson drill">↻ Replay</button>
        <button type="button" id="rkTutFocus" title="Dim unrelated pieces so target pieces stand out" aria-pressed="true">👁 Focus</button>
        <button type="button" id="rkTutNext" title="Next lesson">Next ▶</button>
        <button type="button" id="rkTutExit" title="Return to your live cube">✕ Play</button>
      </div>
      <div class="rk-guide">Swipe any sticker to twist a slice · Drag outside, right-drag, or use 2 fingers to rotate cube 360°</div>
    </div>`;

    side.innerHTML = `<div class="panel" id="rkSidePlay">
      <h3>🧩 Solvers</h3>
      <div id="rkRacers"></div>
      <p class="hint left">Everyone gets the same scramble. Swipe stickers to twist slices; drag the background, right-drag, or use two fingers to tumble the cube in any direction.</p>
      <div class="rk-keys">
        <div class="rk-key-item"><span class="rk-kbd">U D F B R L</span> Twist</div>
        <div class="rk-key-item"><span class="rk-kbd">Shift</span> Reverse (')</div>
        <div class="rk-key-item"><span class="rk-kbd">← ↑ ↓ →</span> Rotate cube</div>
        <div class="rk-key-item"><span class="rk-kbd">Space</span> Center view</div>
        <div class="rk-key-item"><span class="rk-kbd">Z</span> Undo</div>
        <div class="rk-key-item"><span class="rk-kbd">H</span> Hint</div>
      </div>
    </div>
    <div class="panel" id="rkSideTut" hidden>
      <h3>🎓 7-Step Beginner's Guide</h3>
      <p class="hint left" id="rkTutProgNote">0 of 7 lessons mastered</p>
      <div class="rk-roadmap" id="rkRoadmap"></div>
      <p class="hint left" style="margin-top:8px">Follow the glowing 3D arrow on the cube, or tap <b>▶ Step</b> / <b>🎬 Demo</b> to watch each algorithm in action.</p>
    </div>`;

    rootEl = $('rkRoot');
    stageEl = $('rkStage');

    $('rkUndo').onclick = () => sendSimple('undo');
    $('rkHint').onclick = () => sendSimple('hint');
    $('rkOrbit').onclick = () => {
      orbitMode = !orbitMode;
      updateHud();
      showHintBadge(orbitMode ? '🌐 Spin mode: drag anywhere to rotate cube' : '✋ Twist mode: swipe stickers to turn slices');
    };
    $('rkCenter').onclick = () => view3d?.resetCameraView();
    $('rkLearn').onclick = () => enterTutorial();
    $('rkReset').onclick = async () => {
      if (!live()) return;
      if (await ctx.ask('Reset the cube back to the starting scramble?', { ok: '↺ Reset' })) {
        sendSimple('reset');
      }
    };
    $('rkBank').onclick = async () => {
      if (!live()) return;
      if (await ctx.ask('Call it a day on this cube? You keep your progress points.', { ok: '🏳️ Done' })) {
        sendSimple('bank');
      }
    };

    $('rkTutPrev').onclick = () => { stopDemo(); tutSession?.prevLesson(); syncTutorialCube(true); };
    $('rkTutNext').onclick = () => { stopDemo(); tutSession?.nextLesson(); syncTutorialCube(true); };
    $('rkTutStep').onclick = () => stepTutorialOnce();
    $('rkTutDemo').onclick = () => runTutorialDemo();
    $('rkTutUndo').onclick = () => tutorialUndo();
    $('rkTutReplay').onclick = () => { stopDemo(); tutSession?.reset(); syncTutorialCube(true); };
    $('rkTutFocus').onclick = () => { tutSession?.toggleFocus(); syncTutorialCube(false); };
    $('rkTutExit').onclick = () => exitTutorial();

    window.addEventListener('keydown', onKey);
    clk = Kit.clock($('rkBar'), $('rkClock'), { warn: 30, beep: live, sfx: (k) => ctx?.sfx?.(k) });
    timerRaf = requestAnimationFrame(tickElapsed);

    threeReady = window.THREE ? 'ok' : 'loading';
    GL3.load().then(() => {
      threeReady = 'ok';
      if (stageEl?.isConnected) ensureView();
    }).catch(() => {
      threeReady = 'no';
      if (stageEl?.isConnected) ensureView();
    });
    if (threeReady === 'ok') ensureView();
  }

  function unmount() {
    stopDemo();
    cancelAnimationFrame(timerRaf);
    clk?.stop();
    window.removeEventListener('keydown', onKey);
    destroy3D();
    stageEl = null;
    rootEl = null;
    flatEl = null;
    v = null;
  }

  function render(state, c) {
    S = state;
    ctx = c;
    v = S.rubiks;
    if (!v) return;

    const showClock = !!(v.clock || v.stage === 'reveal');
    clk?.set({
      left: v.left,
      secs: v.secs,
      on: S.phase === 'playing' && !S.paused && showClock,
      hide: !showClock,
    });

    baseElapsed = v.elapsed || 0;
    baseAt = performance.now();

    ensureView();

    if (v.mode === 'tutorial' && !autoStartedTutorial && window.RubiksTutorial) {
      autoStartedTutorial = true;
      enterTutorial();
      return;
    }

    if (tutorialMode) {
      updateHud();
      return;
    }

    const newRound = v.round !== seenRound;
    if (newRound) {
      seenRound = v.round;
      seenSeq = v.seq;
      seenDone = !!v.done;
      animQueue = [];
      if (view3d) view3d.syncFromData(v.n, v.cubies);
      else if (flatEl) renderFlat();
    } else if (v.seq !== seenSeq) {
      const seqDelta = v.seq - seenSeq;
      const last = v.last;
      seenSeq = v.seq;
      const sizeMismatch = !!(view3d && view3d.getN() !== v.n);
      if (last?.kind === 'reset' || sizeMismatch || seqDelta > 1 || seqDelta < 0) {
        animQueue = [];
        if (last?.kind === 'hint') showHintBadge(`💡 Hint: ${last.label || 'Next move'}`);
        if (view3d) view3d.syncFromData(v.n, v.cubies);
      } else if (last?.kind === 'hint') {
        showHintBadge(`💡 Hint: ${last.label || 'Next move'}`);
        if (view3d) view3d.enqueueServerAnim(last.axis, last.layer, last.dir, 'hint');
      } else if (last?.kind === 'undo') {
        if (view3d) view3d.enqueueServerAnim(last.axis, last.layer, last.dir, 'undo');
      } else if (inFlight === 0 && view3d && !view3d.isBusy()) {
        // Reconcile cleanly if server updated without a local optimistic drag (e.g. spectator or reconnect)
        view3d.syncFromData(v.n, v.cubies);
      }
      if (flatEl) renderFlat();
    }

    if (v.done && !seenDone) {
      seenDone = true;
      ctx.confetti?.();
      ctx.sfx?.('fanfare');
      view3d?.triggerVictory();
    }

    updateHud();
  }

  return { mount, unmount, render, focus: true };
})();
