// OceanKit: the open-water shader Regatta was built with (#176), shared with Sea Battle: a sum of wind-driven waves
// with a fresnel sky, sun glint, crest foam and gusts, and the same waves on the page so that boats ride them.
//   const mat = OceanKit.waterMaterial(THREE, { nw: 5, disp: 2, spec: 700, gain: 1 });   nw waves, the first disp move the
//     mesh; gain scales the height the crest colour and foam are judged by (a small sea has small waves)
//   const ws = OceanKit.waveSet(windTo, 5, waves?); mat.setWaves(ws); mat.uniforms.uT.value = seconds;
//   OceanKit.waveAt(ws, x, z, t) → { h, gx, gz }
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
  function waterMaterial(T, o) {
    const NW = o.nw, DISP = o.disp, gain = (o.gain ?? 1).toFixed(3);
    const u = {
      uT: { value: 0 }, uW: { value: [] }, uW2: { value: [] },
      uSun: { value: new T.Vector3(-0.35, 0.5, -0.79).normalize() }, uSunC: { value: new T.Color(0xfff1d6) },
      uSkyTop: { value: new T.Color(0x3a8ae0) }, uSkyHor: { value: new T.Color(0xcfe6fa) },
      uDeep: { value: new T.Color(0x0b344c) }, uShal: { value: new T.Color(0x237c88) },
      uFogC: { value: new T.Color(0xcfe6fa) }, uFog: { value: new T.Vector2(140, 520) },
      uGust: { value: Array.from({ length: 6 }, () => new T.Vector3()) },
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
          col = mix(col, uFogC, smoothstep(uFog.x, uFog.y, dist));
          gl_FragColor = vec4(col, 1.0);
          #include <tonemapping_fragment>
          #include <encodings_fragment>
        }`,
    });
    mat.setWaves = (ws) => ws.forEach((w, k) => { u.uW.value[k].set(w.dx, w.dz, w.k, w.A); u.uW2.value[k].set(w.w, k < DISP ? 0.35 / (w.k * w.A) / DISP : 0, w.ph); });
    return mat;
  }
  return { waveSet, waveAt, waterMaterial };
})();
