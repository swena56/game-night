import * as THREE from 'three';

/**
 * Ground sigils under actors: thin engraved-looking rings with a soft glow and a few notches, in place of the thick
 * solid rings (they read as arcade selection circles). Drawn white on a canvas and tinted by the material colour, so
 * callers can still `material.color.setHex(...)` for status colours. One texture per style, shared.
 */
export type SigilStyle = 'status' | 'ally' | 'elite' | 'boss' | 'upgrade' | 'target' | 'rune' | 'glow';

const cache = new Map<SigilStyle, THREE.CanvasTexture>();

function draw(style: SigilStyle): THREE.CanvasTexture | null {
  if (typeof document === 'undefined') return null;
  const S = 256;
  const c = document.createElement('canvas');
  c.width = c.height = S;
  const g = c.getContext('2d');
  if (!g) return null;
  const cx = S / 2;
  const R = S * 0.4; // main ring radius; the margin is for the glow
  g.strokeStyle = '#fff';
  g.fillStyle = '#fff';
  g.lineCap = 'round';
  g.shadowColor = 'rgba(255,255,255,0.9)';
  g.shadowBlur = 7;

  const arc = (r: number, w: number, a0: number, a1: number, alpha = 1): void => {
    g.globalAlpha = alpha;
    g.lineWidth = w;
    g.beginPath();
    g.arc(cx, cx, r, a0, a1);
    g.stroke();
  };
  const tick = (r0: number, r1: number, a: number, w: number, alpha = 1): void => {
    g.globalAlpha = alpha;
    g.lineWidth = w;
    g.beginPath();
    g.moveTo(cx + Math.cos(a) * r0, cx + Math.sin(a) * r0);
    g.lineTo(cx + Math.cos(a) * r1, cx + Math.sin(a) * r1);
    g.stroke();
  };
  const diamond = (r: number, a: number, s: number): void => {
    g.globalAlpha = 1;
    const x = cx + Math.cos(a) * r;
    const y = cx + Math.sin(a) * r;
    g.beginPath();
    g.moveTo(x + Math.cos(a) * s, y + Math.sin(a) * s);
    g.lineTo(x + Math.cos(a + Math.PI / 2) * s * 0.6, y + Math.sin(a + Math.PI / 2) * s * 0.6);
    g.lineTo(x - Math.cos(a) * s, y - Math.sin(a) * s);
    g.lineTo(x - Math.cos(a + Math.PI / 2) * s * 0.6, y - Math.sin(a + Math.PI / 2) * s * 0.6);
    g.closePath();
    g.fill();
  };

  // a faint pool of light inside every sigil grounds the figure without a hard disc
  g.shadowBlur = 0;
  const pool = g.createRadialGradient(cx, cx, 0, cx, cx, R);
  pool.addColorStop(0, 'rgba(255,255,255,0.0)');
  pool.addColorStop(0.7, 'rgba(255,255,255,0.05)');
  pool.addColorStop(1, 'rgba(255,255,255,0.16)');
  g.fillStyle = pool;
  g.beginPath();
  g.arc(cx, cx, R, 0, Math.PI * 2);
  g.fill();
  g.fillStyle = '#fff';
  g.shadowBlur = 7;

  const TAU = Math.PI * 2;
  if (style === 'glow') {
    // a soft pool of light for the floor under a spell or a level-up: no lines at all
    g.clearRect(0, 0, S, S);
    g.shadowBlur = 0;
    const lg = g.createRadialGradient(cx, cx, 0, cx, cx, S / 2);
    lg.addColorStop(0, 'rgba(255,255,255,0.95)');
    lg.addColorStop(0.25, 'rgba(255,255,255,0.55)');
    lg.addColorStop(0.6, 'rgba(255,255,255,0.14)');
    lg.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = lg;
    g.fillRect(0, 0, S, S);
  } else if (style === 'rune') {
    // a ritual circle: double ring, a band of carved glyphs, a seven-point star inside
    arc(R, 3, 0, TAU);
    arc(R * 0.9, 1.6, 0, TAU, 0.75);
    arc(R * 0.62, 2, 0, TAU, 0.85);
    const glyphs = 14;
    for (let i = 0; i < glyphs; i++) {
      const a = (i / glyphs) * TAU;
      const r = R * 0.76;
      const x = cx + Math.cos(a) * r;
      const y = cx + Math.sin(a) * r;
      const k = (i * 7 + 3) % 5;
      g.save();
      g.translate(x, y);
      g.rotate(a + Math.PI / 2);
      g.globalAlpha = 0.95;
      g.lineWidth = 2;
      g.beginPath();
      // simple carved strokes: a stave with one of five branch patterns
      g.moveTo(0, -7);
      g.lineTo(0, 7);
      if (k === 0) { g.moveTo(0, -7); g.lineTo(5, -2); }
      if (k === 1) { g.moveTo(0, -3); g.lineTo(-5, -7); g.moveTo(0, 1); g.lineTo(5, -3); }
      if (k === 2) { g.moveTo(-5, -4); g.lineTo(5, 4); }
      if (k === 3) { g.moveTo(0, -7); g.lineTo(5, -3); g.lineTo(0, 1); }
      if (k === 4) { g.moveTo(-5, 0); g.lineTo(0, -5); g.lineTo(5, 0); }
      g.stroke();
      g.restore();
    }
    g.globalAlpha = 0.7;
    g.lineWidth = 1.6;
    g.beginPath();
    for (let i = 0; i <= 7; i++) {
      const a = ((i * 3) % 7) / 7 * TAU - Math.PI / 2;
      const x = cx + Math.cos(a) * R * 0.6;
      const y = cx + Math.sin(a) * R * 0.6;
      if (i === 0) g.moveTo(x, y);
      else g.lineTo(x, y);
    }
    g.stroke();
    for (let i = 0; i < 4; i++) diamond(R + 9, (i / 4) * TAU + Math.PI / 4, 6);
  } else if (style === 'status') {
    // three arcs with gaps: reads as a condition, not a selection
    for (let i = 0; i < 3; i++) arc(R, 4, (i / 3) * TAU + 0.22, ((i + 1) / 3) * TAU - 0.22);
  } else if (style === 'ally') {
    arc(R, 3.5, 0, TAU);
    arc(R * 0.84, 1.5, 0, TAU, 0.45);
    for (let i = 0; i < 4; i++) tick(R + 3, R + 13, (i / 4) * TAU + Math.PI / 4, 3);
  } else if (style === 'elite') {
    arc(R, 3, 0, TAU);
    arc(R * 0.86, 1.5, 0, TAU, 0.6);
    for (let i = 0; i < 8; i++) tick(R * 0.86, R, (i / 8) * TAU, 2, 0.8);
    for (let i = 0; i < 4; i++) diamond(R + 8, (i / 4) * TAU, 7);
  } else if (style === 'boss') {
    arc(R, 3.5, 0, TAU);
    arc(R * 0.82, 2, 0, TAU, 0.7);
    for (let i = 0; i < 24; i++) tick(R * 0.84, R * (i % 3 === 0 ? 0.98 : 0.92), (i / 24) * TAU, i % 3 === 0 ? 2.5 : 1.5, 0.85);
  } else if (style === 'upgrade') {
    for (let i = 0; i < 18; i++) arc(R, 3, (i / 18) * TAU, (i / 18) * TAU + 0.18, 0.9);
  } else {
    // target: four corner brackets
    for (let i = 0; i < 4; i++) {
      const a = (i / 4) * TAU + Math.PI / 4;
      arc(R, 4, a - 0.32, a + 0.32);
    }
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}

function texture(style: SigilStyle): THREE.CanvasTexture | null {
  let t = cache.get(style) ?? null;
  if (!t) {
    try {
      t = draw(style);
    } catch {
      t = null; // a stub canvas (tests, very old browsers): fall back to the plain ring
    }
    if (t) cache.set(style, t);
  }
  return t;
}

/** The soft white light-pool texture (shared, never disposed), for additive glows; null without a canvas. */
export function glowTexture(): THREE.CanvasTexture | null {
  return texture('glow');
}

/**
 * A flat sigil of outer radius `radius` (the drawn ring sits at that radius). Lay it flat with rotation.x = -PI/2
 * like the ring meshes it replaces. Falls back to a thin RingGeometry where there is no canvas (tests).
 */
export function sigilDecal(style: SigilStyle, colorHex: number | THREE.Color, radius: number, opacity = 0.8): THREE.Mesh {
  const tex = texture(style);
  const color = colorHex instanceof THREE.Color ? colorHex.clone() : new THREE.Color(colorHex);
  if (!tex) {
    return new THREE.Mesh(
      new THREE.RingGeometry(radius * 0.9, radius, 24),
      new THREE.MeshBasicMaterial({ color, side: THREE.DoubleSide, transparent: true, opacity, depthWrite: false })
    );
  }
  const size = (radius / 0.4) * 1.0;
  const mat = new THREE.MeshBasicMaterial({
    color,
    map: tex,
    side: THREE.DoubleSide,
    transparent: true,
    opacity,
    depthWrite: false,
    polygonOffset: true,
    polygonOffsetFactor: -1,
  });
  // disposeObject() leaves textures alone, so the shared sigil texture outlives any one actor
  return new THREE.Mesh(new THREE.PlaneGeometry(size, size), mat);
}

/**
 * Tile marks (Phase 3 tactical indicators): square, chiselled-looking marks that sit in a floor tile instead of
 * bright translucent squares. Drawn white and tinted by the material colour; one shared texture per style.
 * - danger: thin inset border, faint diagonal hatching and notched corners (a foe can reach this tile)
 * - hover: four small corner brackets (the tile under the pointer)
 * - aoe: dashed border over a faint wash (an ability's area)
 * - aim: a small diamond pip (a step on an aim line)
 */
export type TileMarkStyle = 'danger' | 'hover' | 'aoe' | 'aim';

const tileCache = new Map<TileMarkStyle, THREE.CanvasTexture>();

function drawTile(style: TileMarkStyle): THREE.CanvasTexture | null {
  if (typeof document === 'undefined') return null;
  const S = 128;
  const c = document.createElement('canvas');
  c.width = c.height = S;
  const g = c.getContext('2d');
  if (!g) return null;
  g.strokeStyle = '#fff';
  g.fillStyle = '#fff';
  g.lineCap = 'square';
  const m = 10; // inset from the tile edge so neighbouring marks don't merge into a slab
  if (style === 'danger') {
    // hatching clipped to the inset square, faint, so the stone still reads through
    g.save();
    g.beginPath();
    g.rect(m, m, S - 2 * m, S - 2 * m);
    g.clip();
    g.globalAlpha = 0.28;
    g.lineWidth = 3;
    for (let k = -S; k < S * 2; k += 16) {
      g.beginPath();
      g.moveTo(k, 0);
      g.lineTo(k - S, S);
      g.stroke();
    }
    g.restore();
    g.globalAlpha = 0.55;
    g.lineWidth = 2;
    g.strokeRect(m, m, S - 2 * m, S - 2 * m);
    // heavier notched corners
    g.globalAlpha = 1;
    g.lineWidth = 5;
    const L = 20;
    for (const [x, y, sx, sy] of [[m, m, 1, 1], [S - m, m, -1, 1], [m, S - m, 1, -1], [S - m, S - m, -1, -1]] as const) {
      g.beginPath();
      g.moveTo(x + sx * L, y);
      g.lineTo(x, y);
      g.lineTo(x, y + sy * L);
      g.stroke();
    }
  } else if (style === 'hover') {
    g.lineWidth = 4;
    const L = 22;
    for (const [x, y, sx, sy] of [[m, m, 1, 1], [S - m, m, -1, 1], [m, S - m, 1, -1], [S - m, S - m, -1, -1]] as const) {
      g.beginPath();
      g.moveTo(x + sx * L, y);
      g.lineTo(x, y);
      g.lineTo(x, y + sy * L);
      g.stroke();
    }
  } else if (style === 'aoe') {
    g.globalAlpha = 0.14;
    g.fillRect(m, m, S - 2 * m, S - 2 * m);
    g.globalAlpha = 0.85;
    g.lineWidth = 3;
    g.setLineDash([10, 8]);
    g.strokeRect(m, m, S - 2 * m, S - 2 * m);
  } else {
    g.globalAlpha = 1;
    g.beginPath();
    g.moveTo(S / 2, S / 2 - 14);
    g.lineTo(S / 2 + 10, S / 2);
    g.lineTo(S / 2, S / 2 + 14);
    g.lineTo(S / 2 - 10, S / 2);
    g.closePath();
    g.fill();
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}

/** A flat tile mark `size` tiles across. Lay flat with rotation.x = -PI/2. Plain square fallback without a canvas. */
export function tileMark(style: TileMarkStyle, colorHex: number, size = 1, opacity = 0.7): THREE.Mesh {
  let tex = tileCache.get(style) ?? null;
  if (!tex) {
    try {
      tex = drawTile(style);
    } catch {
      tex = null;
    }
    if (tex) tileCache.set(style, tex);
  }
  const mat = new THREE.MeshBasicMaterial({
    color: new THREE.Color(colorHex),
    map: tex ?? undefined,
    side: THREE.DoubleSide,
    transparent: true,
    opacity: tex ? opacity : opacity * 0.4,
    depthWrite: false,
    polygonOffset: true,
    polygonOffsetFactor: -1,
  });
  return new THREE.Mesh(new THREE.PlaneGeometry(size, size), mat);
}
