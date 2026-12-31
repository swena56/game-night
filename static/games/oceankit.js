// OceanKit: the open-water shader Regatta was built with (#176), shared with Sea Battle: a sum of wind-driven waves
// with a fresnel sky, sun glint, crest foam and gusts, and the same waves on the page so that boats ride them.
//   const mat = OceanKit.waterMaterial(THREE, { nw: 5, disp: 2, spec: 700, gain: 1 });   nw waves, the first disp move the
//     mesh; gain scales the height the crest colour and foam are judged by (a small sea has small waves)
//   const ws = OceanKit.waveSet(windTo, 5, waves?); mat.setWaves(ws); mat.uniforms.uT.value = seconds;
//   OceanKit.waveAt(ws, x, z, t) → { h, gx, gz }
// Two extras, both off unless asked for: ripples: N keeps N rings of disturbed water (mat.ripple(x, z, strength) starts
// one at the shader's own time, OceanKit.rippleAt(mat, x, z) is its height and slope there), each with churned foam in
// the middle; detail: true adds a fine moving chop, faded out between the two distances in uFine.
const OceanKit = (() => {
  // Each wave: [angle off the downwind direction, wavelength m, height m]; the first DISP also move the mesh (High).
  const WAVES = [[0, 26, 0.3], [0.55, 17, 0.18], [-0.7, 9.5, 0.07], [1.3, 6, 0.04], [-0.25, 3.6, 0.02]];
  function waveSet(windTo, n, waves = WAVES) {
    return waves.slice(0, n).map(([off, L, A], k) => {
      const a = windTo + off, kk = 2 * Math.PI / L;
      // course y is world -z: a wave travelling along course angle a moves along world (cos a, -sin a)
      return { dx: Math.cos(a), dz: -Math.sin(a), k: kk, A, w: Math.sqrt(9.8 * kk), ph: k * 1.7 };
    });
  }
  // height and slope (world x, z) at a world point
  function waveAt(ws, x, z, t) {
    let h = 0, gx = 0, gz = 0;
    for (const w of ws) { const th = w.k * (w.dx * x + w.dz * z) - w.w * t + w.ph, c = Math.cos(th); h += w.A * Math.sin(th); gx += w.A * w.k * w.dx * c; gz += w.A * w.k * w.dz * c; }
    return { h, gx, gz };
  }
  const NOISE = `
        float nHash(vec2 q) { q = fract(q * vec2(0.1031, 0.1030)); q += dot(q, q.yx + 33.33); return fract((q.x + q.y) * q.x * 7.13); }
        float vNoise(vec2 q) { vec2 i = floor(q), f = fract(q); f = f * f * (3.0 - 2.0 * f);
          return mix(mix(nHash(i), nHash(i + vec2(1.0, 0.0)), f.x), mix(nHash(i + vec2(0.0, 1.0)), nHash(i + vec2(1.0, 1.0)), f.x), f.y); }`;
  const DETAIL = `{   // two layers of chop sliding over each other
            float fine = 1.0 - smoothstep(uFine.x, uFine.y, dist);
            if (fine > 0.0) { vec2 a = p * 2.6 + vec2(0.5, 0.32) * uT, b = p.yx * 5.3 - vec2(0.42, 0.66) * uT; float e = 0.12, na = vNoise(a), nb = vNoise(b);
              g += fine * (0.085 * vec2(vNoise(a + vec2(e, 0.0)) - na, vNoise(a + vec2(0.0, e)) - na) + 0.06 * vec2(vNoise(b + vec2(0.0, e)) - nb, vNoise(b + vec2(e, 0.0)) - nb)) / e; }
          }`;
  // a ring runs out at 1.5 a second and dies away; the middle churns white, then breaks up into patches
  const RIPPLES = (N) => `float churn = 0.0;
          for (int i = 0; i < ${N}; i++) {
            vec4 q = uRip[i]; float age = uT - q.z;
            if (q.w <= 0.0 || age < 0.0 || age > 5.0) continue;
            vec2 d = p - q.xy; float r = length(d) + 0.0001;
            if (r > 9.0) continue;
            float w = (r - 1.5 * age) / (0.32 + 0.4 * age), env = q.w * exp(-w * w - age * 0.75), ph = 7.0 * (r - 1.5 * age);
            g += d / r * env * cos(ph) * 0.8; h += env * sin(ph) * 0.05;
            float R = q.w * (0.3 + 0.8 * (1.0 - exp(-age * 2.4))), nz = 0.5 * vNoise(p * 5.0 + q.xy + uT * 0.25) + 0.3 * vNoise(p * 12.0 - uT * 0.4) + 0.2 * vNoise(p * 26.0);
            churn += (1.0 - smoothstep(R * 0.3, R * 1.25, r + (nz - 0.5) * 0.7)) * smoothstep(age * 0.13, age * 0.13 + 0.5, nz) * 1.7 * exp(-age * 0.5);
            churn += env * exp(-age * 1.1) * smoothstep(-0.2, 1.0, sin(ph)) * smoothstep(0.3, 0.8, nz) * 0.8;   // white along the crests
          }`;
  function rippleAt(mat, x, z) {
    const out = { h: 0, gx: 0, gz: 0 }, t = mat.uniforms.uT.value;
    for (const q of mat.uniforms.uRip?.value || []) {
      const age = t - q.z, dx = x - q.x, dz = z - q.y, r = Math.hypot(dx, dz) + 0.0001;
      if (q.w <= 0 || age < 0 || age > 5 || r > 9) continue;
      const w = (r - 1.5 * age) / (0.32 + 0.4 * age), env = q.w * Math.exp(-w * w - age * 0.75), ph = 3 * (r - 1.5 * age);   // a longer wave than is drawn: hulls don't jitter
      out.h += env * Math.sin(ph) * 0.07; out.gx += dx / r * env * Math.cos(ph) * 0.2; out.gz += dz / r * env * Math.cos(ph) * 0.2;
    }
    return out;
  }
  function waterMaterial(T, o) {
    const RIP = o.ripples || 0, NW = o.nw, DISP = o.disp, gain = (o.gain ?? 1).toFixed(3);
    const u = {
      uT: { value: 0 }, uW: { value: [] }, uW2: { value: [] },
      uSun: { value: new T.Vector3(-0.35, 0.5, -0.79).normalize() }, uSunC: { value: new T.Color(0xfff1d6) },
      uSkyTop: { value: new T.Color(0x3a8ae0) }, uSkyHor: { value: new T.Color(0xcfe6fa) },
      uDeep: { value: new T.Color(0x0b344c) }, uShal: { value: new T.Color(0x237c88) },
      uFogC: { value: new T.Color(0xcfe6fa) }, uFog: { value: new T.Vector2(140, 520) },
      uGust: { value: Array.from({ length: 6 }, () => new T.Vector3()) },
      ...(RIP ? { uRip: { value: Array.from({ length: RIP }, () => new T.Vector4(0, 0, -99, 0)) } } : {}),
      ...(o.detail ? { uFine: { value: new T.Vector2(60, 140) } } : {}),
    };
    for (let k = 0; k < NW; k++) { u.uW.value.push(new T.Vector4()); u.uW2.value.push(new T.Vector3()); }
    const wave = `uniform float uT; uniform vec4 uW[${NW}]; uniform vec3 uW2[${NW}];`;
    const mat = new T.ShaderMaterial({
      uniforms: u, defines: { NW, DISP },
      vertexShader: `${wave}
        varying vec3 vWorld; varying vec2 vXZ; varying float vH;
        void main() {
          vec4 wp = modelMatrix * vec4(position, 1.0);
          vec2 p = wp.xz; vec3 d = vec3(0.0);
          #if DISP > 0
          for (int i = 0; i < DISP; i++) {
            vec4 w = uW[i]; float th = w.z * dot(w.xy, p) - uW2[i].x * uT + uW2[i].z;
            d.xz += uW2[i].y * w.w * w.xy * cos(th); d.y += w.w * sin(th);
          }
          #endif
          vXZ = p; vH = d.y; wp.xyz += d; vWorld = wp.xyz;
          gl_Position = projectionMatrix * viewMatrix * wp;
        }`,
      fragmentShader: `${wave}
        uniform vec3 uSun, uSunC, uSkyTop, uSkyHor, uDeep, uShal, uFogC; uniform vec2 uFog; uniform vec3 uGust[6];
        varying vec3 vWorld; varying vec2 vXZ; varying float vH;
        ${RIP || o.detail ? NOISE : ''}
        ${RIP ? `uniform vec4 uRip[${RIP}];` : ''}
        ${o.detail ? 'uniform vec2 uFine;' : ''}
        void main() {
          vec2 p = vXZ, g = vec2(0.0); float h = 0.0;
          for (int i = 0; i < NW; i++) {
            vec4 w = uW[i]; float th = w.z * dot(w.xy, p) - uW2[i].x * uT + uW2[i].z;
            g += w.w * w.z * w.xy * cos(th); h += w.w * sin(th);
          }
          // gusts: cat's paws, darker water with a fine fast ripple
          float gu = 0.0;
          for (int i = 0; i < 6; i++) { vec3 G = uGust[i]; if (G.z > 0.0) gu = max(gu, 1.0 - smoothstep(G.z * 0.6, G.z, distance(p, G.xy))); }
          if (gu > 0.0) g += gu * 0.14 * vec2(cos(2.3 * p.x + 1.1 * p.y - 6.0 * uT), sin(2.7 * p.y - 0.8 * p.x - 7.0 * uT));
          vec3 V = cameraPosition - vWorld; float dist = length(V); V /= dist;
          ${o.detail ? DETAIL : ''}
          ${RIP ? RIPPLES(RIP) : ''}
          vec3 N = normalize(vec3(-g.x, 1.0, -g.y));
          N = normalize(mix(N, vec3(0.0, 1.0, 0.0), smoothstep(60.0, 380.0, dist) * 0.75));   // calm far off (no sparkle)
          float ndv = max(dot(N, V), 0.0);
          float F = 0.02 + 0.98 * pow(1.0 - ndv, 5.0);
          vec3 R = reflect(-V, N); R.y = abs(R.y);
          vec3 sky = mix(uSkyHor, uSkyTop, pow(clamp(R.y, 0.0, 1.0), 0.55));
          float crest = clamp((h + vH) * ${gain} * 1.4 + 0.45, 0.0, 1.0);
          vec3 water = mix(uDeep, uShal, crest * 0.6) * (1.0 - 0.3 * gu);
          water *= 0.55 + 0.6 * max(dot(N, uSun), 0.0);
          vec3 col = mix(water, sky, F * 0.9);
          float rs = max(dot(R, uSun), 0.0);
          col += uSunC * (pow(rs, ${o.spec}.0) * 5.0 + pow(rs, 24.0) * 0.08);
          float foam = smoothstep(0.4, 0.56, h * ${gain}) * clamp(0.5 + 0.5 * sin(p.x * 2.3 + uT * 1.3) * sin(p.y * 1.9 - uT) + 0.3 * sin(p.x * 5.1 - p.y * 4.3), 0.0, 1.0);
          col = mix(col, vec3(0.86, 0.92, 0.95), foam * 0.4 * (1.0 - smoothstep(60.0, 220.0, dist)));
          ${RIP ? 'col = mix(col, vec3(1.15, 1.45, 1.55), clamp(churn, 0.0, 0.92));' : ''}
          col = mix(col, uFogC, smoothstep(uFog.x, uFog.y, dist));
          gl_FragColor = vec4(col, 1.0);
          #include <tonemapping_fragment>
          #include <encodings_fragment>
        }`,
    });
    mat.setWaves = (ws) => ws.forEach((w, k) => { u.uW.value[k].set(w.dx, w.dz, w.k, w.A); u.uW2.value[k].set(w.w, k < DISP ? 0.35 / (w.k * w.A) / DISP : 0, w.ph); });
    let nextRip = 0;
    if (RIP) mat.ripple = (x, z, strength = 1, delay = 0) => u.uRip.value[nextRip++ % RIP].set(x, z, u.uT.value + delay, strength);
    return mat;
  }
  return { waveSet, waveAt, rippleAt, waterMaterial };
})();
