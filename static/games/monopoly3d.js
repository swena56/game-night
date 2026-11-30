// Interactive Three.js 3D tabletop for Monopoly.
// Renders the mahogany-framed 40-space board, sculpted metallic tokens, 3D houses & hotels,
// physics-tumbled 3D dice, and luminous stepping/landing glow effects on board positions.
window.Monopoly3D = (() => {
  const GROUP_COLORS = {
    brown: '#8b553f',
    lightblue: '#72c8ea',
    pink: '#d96ca2',
    orange: '#ef9633',
    red: '#d6403a',
    yellow: '#f0cc42',
    green: '#339958',
    blue: '#2d58b8',
    rail: '#3d4650',
    utility: '#8e999e',
  };
  const SEAT_COLORS = ['#e85b58', '#42a4d8', '#e5b544', '#8d69c9', '#4caf82', '#e67fa6'];
  const TOKEN_NAMES = ['Top Hat', 'Roadster', 'Battleship', 'Scottie', 'Thimble', 'Crown'];

  // Classic board dimensions: 4 corners (1.6x1.6) + 9 streets per side (1.0x1.6) = 12.2x12.2 playfield
  const W = 1.0;
  const D = 1.6;
  const CORNER_C = 5.3; // 6.1 - 0.8

  function tileTransform(i) {
    if (i === 0) return { x: CORNER_C, z: CORNER_C, ry: 0, w: D, d: D, corner: true, side: 0 };
    if (i < 10) return { x: 5 - i, z: CORNER_C, ry: 0, w: W, d: D, corner: false, side: 0 };
    if (i === 10) return { x: -CORNER_C, z: CORNER_C, ry: 0, w: D, d: D, corner: true, side: 1 };
    if (i < 20) return { x: -CORNER_C, z: 15 - i, ry: -Math.PI / 2, w: W, d: D, corner: false, side: 1 };
    if (i === 20) return { x: -CORNER_C, z: -CORNER_C, ry: 0, w: D, d: D, corner: true, side: 2 };
    if (i < 30) return { x: i - 25, z: -CORNER_C, ry: Math.PI, w: W, d: D, corner: false, side: 2 };
    if (i === 30) return { x: CORNER_C, z: -CORNER_C, ry: 0, w: D, d: D, corner: true, side: 3 };
    return { x: CORNER_C, z: i - 35, ry: Math.PI / 2, w: W, d: D, corner: false, side: 3 };
  }

  // Convert local offset (lx, lz) on tile i into world (x, z)
  function tileWorldPoint(i, lx, lz) {
    const t = tileTransform(i);
    const c = Math.cos(t.ry), s = Math.sin(t.ry);
    return {
      x: t.x + lx * c + lz * s,
      z: t.z - lx * s + lz * c,
    };
  }

  // Compute seat offset on a tile so multiple tokens never collide; handles Jail vs Just Visiting
  function seatWorldPoint(pos, seat, inJail, occupants, occIndex) {
    if (pos === 10) {
      if (inJail) {
        // Inside the orange Jail cell (inner top-right quadrant of corner 10)
        const cols = 2, r = Math.floor(occIndex / cols), c = occIndex % cols;
        return { x: -CORNER_C + 0.05 + c * 0.36, z: CORNER_C - 0.34 + r * 0.34 };
      }
      // Just Visiting walkway along the outer left & bottom edges of corner 10
      const visiting = [
        [-0.56, -0.45], [-0.56, 0.0], [-0.56, 0.45],
        [-0.15, 0.56], [0.25, 0.56], [0.56, 0.56],
      ];
      const [vx, vz] = visiting[occIndex % visiting.length];
      return { x: -CORNER_C + vx, z: CORNER_C + vz };
    }
    const t = tileTransform(pos);
    if (t.corner) {
      const n = Math.max(1, occupants);
      if (n === 1) return { x: t.x, z: t.z };
      const ang = (occIndex / n) * Math.PI * 2 + Math.PI / 4;
      const rad = 0.36;
      return { x: t.x + Math.cos(ang) * rad, z: t.z + Math.sin(ang) * rad };
    }
    // Street space: stand in the lower/outer open zone clear of the color band & buildings
    const slots = [
      [0, 0.24],
      [-0.24, 0.22], [0.24, 0.22],
      [-0.24, 0.52], [0.24, 0.52],
      [0, 0.54],
    ];
    const idx = occupants === 1 ? 0 : (occIndex % (slots.length - 1)) + 1;
    const [lx, lz] = slots[idx] || [0, 0.28];
    return tileWorldPoint(pos, lx, lz);
  }

  function roundedBoxGeo(T, size, radius, segs = 5) {
    const geo = new T.BoxGeometry(size, size, size, segs, segs, segs);
    const pos = geo.attributes.position;
    const norm = geo.attributes.normal;
    const half = size / 2;
    const core = half - radius;
    const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i);
      const cx = clamp(x, -core, core);
      const cy = clamp(y, -core, core);
      const cz = clamp(z, -core, core);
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

  function makeCanvasTex(T, w, h, draw, track, anisotropy = 2) {
    const c = document.createElement('canvas');
    c.width = w; c.height = h;
    const g = c.getContext('2d');
    draw(g, w, h);
    const tex = new T.CanvasTexture(c);
    tex.anisotropy = anisotropy;
    if (track) track.push(tex);
    return tex;
  }

  function wrapLines(g, text, maxW, maxLines = 3) {
    const words = String(text).split(/\s+/);
    const lines = [];
    let cur = '';
    for (const w of words) {
      const test = cur ? cur + ' ' + w : w;
      if (g.measureText(test).width <= maxW || !cur) {
        cur = test;
      } else {
        lines.push(cur);
        cur = w;
      }
    }
    if (cur) lines.push(cur);
    return lines.slice(0, maxLines);
  }

  function paintTileTexture(T, sp, i, track, aniso = 4, texScale = 1) {
    const corner = i % 10 === 0;
    const lw = corner ? 384 : 288;
    const lh = 384;
    const cw = Math.round(lw * texScale);
    const ch = Math.round(lh * texScale);
    return makeCanvasTex(T, cw, ch, (g) => {
      g.save();
      if (texScale !== 1) g.scale(texScale, texScale);
      const w = lw, h = lh;
      // Crisp bright ivory parchment for high-contrast readability at any 3D angle
      const grad = g.createLinearGradient(0, 0, w, h);
      grad.addColorStop(0, corner ? '#e0f0d5' : '#fbf6e7');
      grad.addColorStop(1, corner ? '#cae0bd' : '#eee5ca');
      g.fillStyle = grad;
      g.fillRect(0, 0, w, h);

      // Bold dark-ink frame border so every space separates cleanly
      g.strokeStyle = '#1b3127';
      g.lineWidth = 9;
      g.strokeRect(4.5, 4.5, w - 9, h - 9);

      if (i === 0) {
        // GO corner
        g.save();
        g.translate(w / 2, h / 2);
        g.rotate(-Math.PI / 4);
        g.fillStyle = '#173226';
        g.font = '900 28px system-ui, sans-serif';
        g.textAlign = 'center';
        g.fillText('COLLECT $200', 0, -80);
        g.fillStyle = '#c82d27';
        g.font = '900 112px Georgia, serif';
        g.fillText('GO', 0, 22);
        // Classic bold arrow
        g.fillStyle = '#c82d27';
        g.fillRect(-84, 54, 126, 24);
        g.beginPath();
        g.moveTo(42, 32); g.lineTo(96, 66); g.lineTo(42, 100); g.closePath();
        g.fill();
        g.restore();
        return;
      }
      if (i === 10) {
        // Jail / Just Visiting corner: orange cell in upper-right
        g.fillStyle = '#eb842e';
        g.fillRect(w * 0.3, 9, w * 0.7 - 9, h * 0.7 - 9);
        g.strokeStyle = '#1b3127';
        g.lineWidth = 7;
        g.strokeRect(w * 0.3, 9, w * 0.7 - 9, h * 0.7 - 9);
        // Cell window bars
        g.save();
        g.translate(w * 0.65, h * 0.35);
        g.rotate(-Math.PI / 4);
        g.fillStyle = '#fcf8ea';
        g.fillRect(-66, -66, 132, 132);
        g.strokeStyle = '#17231f';
        g.lineWidth = 9;
        g.strokeRect(-66, -66, 132, 132);
        for (let b = -33; b <= 33; b += 33) {
          g.beginPath(); g.moveTo(b, -66); g.lineTo(b, 66); g.stroke();
        }
        g.fillStyle = '#162920';
        g.font = '900 34px system-ui, sans-serif';
        g.textAlign = 'center';
        g.fillText('IN JAIL', 0, 102);
        g.restore();
        // Just visiting labels
        g.fillStyle = '#183227';
        g.font = '900 32px system-ui, sans-serif';
        g.textAlign = 'center';
        g.fillText('VISITING', w * 0.62, h - 34);
        g.save();
        g.translate(52, h * 0.42);
        g.rotate(Math.PI / 2);
        g.fillText('JUST', 0, 0);
        g.restore();
        return;
      }
      if (i === 20) {
        // Free Parking
        g.save();
        g.translate(w / 2, h / 2);
        g.rotate(Math.PI / 4);
        g.fillStyle = '#c82d27';
        g.font = '900 44px Georgia, serif';
        g.textAlign = 'center';
        g.fillText('FREE', 0, -72);
        g.fillText('PARKING', 0, 98);
        // Star emblem
        g.fillStyle = '#d99a1e';
        g.beginPath();
        for (let k = 0; k < 10; k++) {
          const r = k % 2 === 0 ? 52 : 23;
          const a = (k * Math.PI) / 5 - Math.PI / 2;
          if (k === 0) g.moveTo(Math.cos(a) * r, Math.sin(a) * r + 6);
          else g.lineTo(Math.cos(a) * r, Math.sin(a) * r + 6);
        }
        g.closePath(); g.fill();
        g.strokeStyle = '#7a520a'; g.lineWidth = 4; g.stroke();
        g.restore();
        return;
      }
      if (i === 30) {
        // Go to Jail
        g.save();
        g.translate(w / 2, h / 2);
        g.rotate(-3 * Math.PI / 4);
        g.fillStyle = '#183227';
        g.font = '900 44px Georgia, serif';
        g.textAlign = 'center';
        g.fillText('GO TO', 0, -70);
        g.fillText('JAIL', 0, 98);
        g.fillStyle = '#25589c';
        g.beginPath();
        g.arc(0, 8, 46, 0, Math.PI * 2);
        g.fill();
        g.fillStyle = '#ffe58f';
        g.font = '900 52px system-ui, sans-serif';
        g.fillText('↘', 0, 26);
        g.restore();
        return;
      }

      // Street / Special space
      const hasColorBand = sp.group && sp.group !== 'rail' && sp.group !== 'utility';
      const bandH = 84;
      if (hasColorBand) {
        g.fillStyle = GROUP_COLORS[sp.group] || '#666';
        g.fillRect(9, 9, w - 18, bandH);
        const bg = g.createLinearGradient(0, 9, 0, 9 + bandH);
        bg.addColorStop(0, 'rgba(255,255,255,0.26)');
        bg.addColorStop(0.5, 'rgba(255,255,255,0)');
        bg.addColorStop(1, 'rgba(0,0,0,0.18)');
        g.fillStyle = bg;
        g.fillRect(9, 9, w - 18, bandH);
        g.strokeStyle = '#1b3127';
        g.lineWidth = 6;
        g.beginPath(); g.moveTo(9, 9 + bandH); g.lineTo(w - 9, 9 + bandH); g.stroke();
      }

      // High-contrast Property Name (auto-sized so long names stay big & legible)
      g.fillStyle = '#102119';
      g.textAlign = 'center';
      let fontSize = 36;
      let lines = [];
      for (; fontSize >= 28; fontSize -= 2) {
        g.font = `900 ${fontSize}px system-ui, -apple-system, sans-serif`;
        lines = wrapLines(g, sp.name.toUpperCase(), w - 28, 3);
        const tooWide = lines.some((ln) => g.measureText(ln).width > w - 24);
        if (!tooWide) break;
      }
      const lineStep = fontSize + 6;
      const nameY = hasColorBand ? 140 : 66;
      lines.forEach((line, idx) => g.fillText(line, w / 2, nameY + idx * lineStep));

      // Center artwork for non-colored spaces
      if (!hasColorBand) {
        g.save();
        g.translate(w / 2, 224);
        if (sp.group === 'rail') {
          g.fillStyle = '#1c282e';
          g.fillRect(-52, -22, 104, 42);
          g.fillRect(-42, -48, 36, 26);
          g.fillRect(20, -40, 22, 22);
          g.fillStyle = '#deb74e';
          g.beginPath();
          g.arc(-30, 28, 13, 0, Math.PI * 2);
          g.arc(0, 28, 13, 0, Math.PI * 2);
          g.arc(30, 28, 13, 0, Math.PI * 2);
          g.fill();
        } else if (i === 12) {
          // Electric Company bulb
          g.fillStyle = '#f5c733';
          g.beginPath(); g.arc(0, -12, 36, 0, Math.PI * 2); g.fill();
          g.strokeStyle = '#9e7210'; g.lineWidth = 4; g.stroke();
          g.fillStyle = '#3c4d54';
          g.fillRect(-18, 22, 36, 20);
        } else if (i === 28) {
          // Water Works droplet
          g.fillStyle = '#2d8ecc';
          g.beginPath();
          g.moveTo(0, -48);
          g.quadraticCurveTo(42, 6, 33, 27);
          g.arc(0, 24, 33, 0.1, Math.PI - 0.1);
          g.quadraticCurveTo(-42, 6, 0, -48);
          g.fill();
        } else if (i === 7 || i === 22 || i === 36) {
          // Chance ?
          g.fillStyle = i === 22 ? '#c9332b' : '#d67418';
          g.font = '900 132px Georgia, serif';
          g.fillText('?', 0, 40);
        } else if (i === 2 || i === 17 || i === 33) {
          // Community Chest
          g.fillStyle = '#247391';
          g.fillRect(-46, -28, 92, 64);
          g.fillStyle = '#ecc048';
          g.fillRect(-46, -6, 92, 12);
          g.fillRect(-10, -16, 20, 32);
        } else if (i === 4 || i === 38) {
          // Tax diamond
          g.fillStyle = '#425869';
          g.beginPath();
          g.moveTo(0, -42); g.lineTo(40, 0); g.lineTo(0, 42); g.lineTo(-40, 0); g.closePath();
          g.fill();
          g.strokeStyle = '#d4a63c'; g.lineWidth = 6; g.stroke();
        }
        g.restore();
      }

      // Bold Price / Tax footer pill for effortless reading
      const footer = sp.price ? `$${sp.price}` : i === 4 ? 'PAY $200' : i === 38 ? 'PAY $100' : '';
      if (footer) {
        g.fillStyle = 'rgba(26, 52, 40, 0.08)';
        g.fillRect(22, h - 72, w - 44, 48);
        g.fillStyle = '#132a20';
        g.font = '900 34px system-ui, sans-serif';
        g.fillText(footer, w / 2, h - 36);
      }
      g.restore();
    }, track, aniso);
  }

  function paintCenterTexture(T, track) {
    return makeCanvasTex(T, 1024, 1024, (g, w, h) => {
      // Rich sage-mint felt gradient
      const gr = g.createRadialGradient(w * 0.5, h * 0.45, 40, w * 0.5, h * 0.5, w * 0.68);
      gr.addColorStop(0, '#cce2c4');
      gr.addColorStop(0.58, '#a9cfb0');
      gr.addColorStop(1, '#84b296');
      g.fillStyle = gr;
      g.fillRect(0, 0, w, h);

      // Subtle linen weave texture
      g.strokeStyle = 'rgba(255,255,255,0.12)';
      g.lineWidth = 2;
      for (let p = 0; p < w; p += 16) {
        g.beginPath(); g.moveTo(p, 0); g.lineTo(p, h); g.stroke();
        g.beginPath(); g.moveTo(0, p); g.lineTo(w, p); g.stroke();
      }

      // Decorative double frame border
      g.strokeStyle = '#2b473a';
      g.lineWidth = 10;
      g.strokeRect(20, 20, w - 40, h - 40);
      g.strokeStyle = '#c8a458';
      g.lineWidth = 4;
      g.strokeRect(38, 38, w - 76, h - 76);

      // Corner ornaments
      const corners = [[62, 62], [w - 62, 62], [62, h - 62], [w - 62, h - 62]];
      g.fillStyle = '#c8a458';
      for (const [cx, cy] of corners) {
        g.beginPath();
        g.moveTo(cx, cy - 14); g.lineTo(cx + 14, cy); g.lineTo(cx, cy + 14); g.lineTo(cx - 14, cy);
        g.closePath(); g.fill();
      }

      // Iconic tilted MONOPOLY banner in the middle
      g.save();
      g.translate(w / 2, h / 2);
      g.rotate(-Math.PI / 4);

      // Shadow under plaque
      g.fillStyle = 'rgba(18, 42, 32, 0.25)';
      g.fillRect(-298, -72, 608, 152);

      // Outer gold & dark rim
      g.fillStyle = '#243c30';
      g.fillRect(-308, -82, 616, 156);
      g.fillStyle = '#f8eccd';
      g.fillRect(-300, -74, 600, 140);

      // Classic crimson banner fill
      const bg = g.createLinearGradient(0, -64, 0, 56);
      bg.addColorStop(0, '#cf3d38');
      bg.addColorStop(1, '#9f2622');
      g.fillStyle = bg;
      g.fillRect(-290, -64, 580, 120);

      // Typography
      g.fillStyle = '#274537';
      g.font = '900 22px system-ui, sans-serif';
      g.textAlign = 'center';
      g.letterSpacing = '6px';
      g.fillText('THE CLASSIC GAME OF', 0, -104);
      g.fillText('BUY  ·  BUILD  ·  WIN', 0, 114);

      g.fillStyle = '#ffffff';
      g.shadowColor = 'rgba(0,0,0,0.35)';
      g.shadowBlur = 6;
      g.shadowOffsetY = 4;
      g.font = '900 84px Georgia, serif';
      g.fillText('MONOPOLY', 0, 26);
      g.restore();

      // Dotted deck placement outlines
      const drawDeckSlot = (x, y, label, accent) => {
        g.save();
        g.translate(x, y);
        g.rotate(-Math.PI / 4);
        g.strokeStyle = accent;
        g.lineWidth = 4;
        g.setLineDash([12, 8]);
        g.strokeRect(-118, -76, 236, 152);
        g.setLineDash([]);
        g.fillStyle = 'rgba(35, 62, 50, 0.35)';
        g.font = '800 18px system-ui, sans-serif';
        g.textAlign = 'center';
        g.fillText(label, 0, 6);
        g.restore();
      };
      drawDeckSlot(w * 0.25, h * 0.25, 'CHANCE', '#c4762e');
      drawDeckSlot(w * 0.75, h * 0.75, 'COMMUNITY CHEST', '#357485');
    }, track);
  }

  function paintWoodTexture(T, track) {
    return makeCanvasTex(T, 512, 512, (g, w, h) => {
      const gr = g.createLinearGradient(0, 0, w, h);
      gr.addColorStop(0, '#5a3622');
      gr.addColorStop(0.5, '#462616');
      gr.addColorStop(1, '#391d10');
      g.fillStyle = gr;
      g.fillRect(0, 0, w, h);
      for (let i = 0; i < 90; i++) {
        g.strokeStyle = i % 2 ? 'rgba(130, 76, 42, 0.14)' : 'rgba(20, 8, 4, 0.18)';
        g.lineWidth = 1 + (i % 4);
        g.beginPath();
        const y = (i / 90) * h;
        g.moveTo(0, y);
        g.bezierCurveTo(w * 0.3, y + Math.sin(i) * 8, w * 0.7, y - Math.cos(i) * 8, w, y);
        g.stroke();
      }
    }, track);
  }

  function paintDeckTexture(T, kind, track) {
    return makeCanvasTex(T, 256, 176, (g, w, h) => {
      const gr = g.createLinearGradient(0, 0, w, h);
      if (kind === 'chance') {
        gr.addColorStop(0, '#e8a83e');
        gr.addColorStop(1, '#c46427');
      } else {
        gr.addColorStop(0, '#4ca3b8');
        gr.addColorStop(1, '#28667a');
      }
      g.fillStyle = gr;
      g.fillRect(0, 0, w, h);
      g.strokeStyle = '#fbf2d8';
      g.lineWidth = 8;
      g.strokeRect(8, 8, w - 16, h - 16);
      g.strokeStyle = 'rgba(255,255,255,0.55)';
      g.lineWidth = 2;
      g.strokeRect(18, 18, w - 36, h - 36);
      g.fillStyle = '#fff9e8';
      g.textAlign = 'center';
      g.font = '900 72px Georgia, serif';
      g.fillText(kind === 'chance' ? '?' : '✉', w / 2, 98);
      g.font = '800 18px system-ui, sans-serif';
      g.fillText(kind === 'chance' ? 'CHANCE' : 'COMMUNITY CHEST', w / 2, 142);
    }, track);
  }

  function paintDieFaceTexture(T, n, track) {
    return makeCanvasTex(T, 128, 128, (g, w, h) => {
      // Warm pearlescent ivory face
      const gr = g.createRadialGradient(w * 0.42, h * 0.38, 10, w / 2, h / 2, w * 0.75);
      gr.addColorStop(0, '#fffdf6');
      gr.addColorStop(0.75, '#f2e8d0');
      gr.addColorStop(1, '#dfd1b0');
      g.fillStyle = gr;
      g.fillRect(0, 0, w, h);

      // Subtle inner bevel ring
      g.strokeStyle = 'rgba(180, 155, 105, 0.25)';
      g.lineWidth = 5;
      g.strokeRect(8, 8, w - 16, h - 16);

      const coords = {
        1: [[64, 64]],
        2: [[36, 36], [92, 92]],
        3: [[36, 36], [64, 64], [92, 92]],
        4: [[36, 36], [92, 36], [36, 92], [92, 92]],
        5: [[36, 36], [92, 36], [64, 64], [36, 92], [92, 92]],
        6: [[36, 32], [92, 32], [36, 64], [92, 64], [36, 96], [92, 96]],
      }[n];
      for (const [px, py] of coords) {
        const r = n === 1 ? 16 : 12;
        // Recessed shadow ring
        g.fillStyle = 'rgba(255,255,255,0.65)';
        g.beginPath(); g.arc(px + 1.5, py + 2, r + 1, 0, Math.PI * 2); g.fill();
        // Pip dot (ruby crimson for 1, deep obsidian navy for 2-6)
        const pg = g.createRadialGradient(px - 3, py - 3, 2, px, py, r);
        if (n === 1) {
          pg.addColorStop(0, '#e3483f');
          pg.addColorStop(1, '#9c1e19');
        } else {
          pg.addColorStop(0, '#2e3c47');
          pg.addColorStop(1, '#11181e');
        }
        g.fillStyle = pg;
        g.beginPath(); g.arc(px, py, r, 0, Math.PI * 2); g.fill();
      }
    }, track);
  }

  function paintHotelWindowsTex(T, track) {
    return makeCanvasTex(T, 128, 128, (g, w, h) => {
      g.fillStyle = '#cf342e';
      g.fillRect(0, 0, w, h);
      // Warm lit golden Art Deco windows
      for (let row = 0; row < 3; row++) {
        for (let col = 0; col < 4; col++) {
          const x = 14 + col * 27;
          const y = 16 + row * 34;
          g.fillStyle = '#ffe99b';
          g.fillRect(x, y, 16, 20);
          g.strokeStyle = '#7a1916';
          g.lineWidth = 2;
          g.strokeRect(x, y, 16, 20);
        }
      }
    }, track);
  }

  function paintHouseFrontTex(T, track) {
    return makeCanvasTex(T, 128, 128, (g, w, h) => {
      g.fillStyle = '#1ea85a';
      g.fillRect(0, 0, w, h);
      // Two warm glowing cottage windows + door
      g.fillStyle = '#fff0aa';
      g.fillRect(16, 28, 30, 34);
      g.fillRect(82, 28, 30, 34);
      g.strokeStyle = '#0e5c2f';
      g.lineWidth = 4;
      g.strokeRect(16, 28, 30, 34);
      g.strokeRect(82, 28, 30, 34);
      // Door
      g.fillStyle = '#146937';
      g.fillRect(52, 62, 24, 62);
      g.fillStyle = '#f5d26b';
      g.beginPath(); g.arc(70, 94, 3.5, 0, Math.PI * 2); g.fill();
    }, track);
  }

  // Sculpted gleaming chrome 3D tokens for seats 0..5
  function buildTokenMesh(T, seat, colorHex, trackGeo, trackMat) {
    const group = new T.Group();
    const keepG = (g) => { trackGeo.push(g); return g; };
    const keepM = (m) => { trackMat.push(m); return m; };

    const metal = keepM(new T.MeshStandardMaterial({
      color: 0xf7fbff, metalness: 0.96, roughness: 0.08,
    }));
    const darkMetal = keepM(new T.MeshStandardMaterial({
      color: 0x26313a, metalness: 0.85, roughness: 0.2,
    }));
    const gold = keepM(new T.MeshStandardMaterial({
      color: 0xffd768, metalness: 0.94, roughness: 0.12,
    }));
    const accent = keepM(new T.MeshStandardMaterial({
      color: colorHex, metalness: 0.35, roughness: 0.22,
      emissive: colorHex, emissiveIntensity: 0.2,
    }));

    // Glossy seat-colored metallic coin pedestal so player identity stands out crisply
    const base = new T.Mesh(keepG(new T.CylinderGeometry(0.25, 0.27, 0.065, 24)), accent);
    base.position.y = 0.032; base.castShadow = true; base.receiveShadow = true;
    const baseRim = new T.Mesh(keepG(new T.TorusGeometry(0.26, 0.02, 10, 28)), gold);
    baseRim.rotation.x = Math.PI / 2; baseRim.position.y = 0.064;
    group.add(base, baseRim);

    const fig = new T.Group();
    fig.position.y = 0.06;
    group.add(fig);

    const add = (geo, mat, x, y, z, rx = 0, ry = 0, rz = 0) => {
      const m = new T.Mesh(keepG(geo), mat);
      m.position.set(x, y, z);
      m.rotation.set(rx, ry, rz);
      m.castShadow = true;
      fig.add(m);
      return m;
    };

    const kind = seat % 6;
    if (kind === 0) {
      // Classic Top Hat
      add(new T.CylinderGeometry(0.22, 0.22, 0.035, 24), metal, 0, 0.02, 0);
      add(new T.TorusGeometry(0.21, 0.018, 8, 24), metal, 0, 0.035, 0, Math.PI / 2);
      add(new T.CylinderGeometry(0.165, 0.13, 0.34, 24), metal, 0, 0.2, 0);
      add(new T.CylinderGeometry(0.142, 0.136, 0.075, 24), accent, 0, 0.09, 0);
      add(new T.TorusGeometry(0.165, 0.014, 8, 24), gold, 0, 0.365, 0, Math.PI / 2);
    } else if (kind === 1) {
      // Vintage Roadster Race Car
      add(new T.BoxGeometry(0.42, 0.1, 0.2), metal, 0, 0.1, 0);
      add(new T.CylinderGeometry(0.08, 0.1, 0.22, 14), metal, 0.14, 0.12, 0, 0, 0, Math.PI / 2);
      add(new T.BoxGeometry(0.16, 0.1, 0.17), accent, -0.04, 0.18, 0);
      add(new T.BoxGeometry(0.02, 0.09, 0.16), gold, 0.05, 0.22, 0, 0, 0, -0.35);
      for (const wx of [-0.14, 0.14]) {
        for (const wz of [-0.11, 0.11]) {
          add(new T.CylinderGeometry(0.065, 0.065, 0.04, 16), darkMetal, wx, 0.065, wz, Math.PI / 2);
          add(new T.CylinderGeometry(0.03, 0.03, 0.044, 12), gold, wx, 0.065, wz, Math.PI / 2);
        }
      }
    } else if (kind === 2) {
      // Classic Battleship
      const hull = new T.Shape();
      hull.moveTo(-0.24, -0.07);
      hull.lineTo(0.12, -0.085);
      hull.lineTo(0.26, 0);
      hull.lineTo(0.12, 0.085);
      hull.lineTo(-0.24, 0.07);
      hull.closePath();
      const hg = new T.ExtrudeGeometry(hull, { depth: 0.1, bevelEnabled: true, bevelThickness: 0.015, bevelSize: 0.012, bevelSegments: 2 });
      hg.rotateX(-Math.PI / 2);
      add(hg, metal, 0, 0.015, 0);
      add(new T.BoxGeometry(0.14, 0.12, 0.1), metal, -0.02, 0.17, 0);
      add(new T.BoxGeometry(0.08, 0.09, 0.08), accent, -0.01, 0.27, 0);
      add(new T.CylinderGeometry(0.022, 0.026, 0.14, 10), darkMetal, -0.08, 0.26, 0, 0, 0, 0.15);
      // Forward gun turret
      add(new T.CylinderGeometry(0.038, 0.045, 0.05, 12), gold, 0.11, 0.14, 0);
      add(new T.CylinderGeometry(0.008, 0.008, 0.11, 8), darkMetal, 0.16, 0.15, 0, 0, 0, -Math.PI / 2.2);
    } else if (kind === 3) {
      // Scottie Dog
      add(new T.BoxGeometry(0.28, 0.15, 0.12), metal, -0.02, 0.16, 0);
      // 4 legs
      for (const lx of [-0.11, 0.08]) {
        for (const lz of [-0.04, 0.04]) {
          add(new T.CylinderGeometry(0.024, 0.022, 0.12, 10), metal, lx, 0.06, lz);
        }
      }
      // Head, snout, collar, perky ears & tail
      add(new T.BoxGeometry(0.11, 0.12, 0.11), metal, 0.12, 0.28, 0);
      add(new T.BoxGeometry(0.11, 0.075, 0.085), metal, 0.19, 0.26, 0);
      add(new T.BoxGeometry(0.05, 0.03, 0.13), accent, 0.09, 0.21, 0);
      add(new T.ConeGeometry(0.026, 0.075, 4), metal, 0.11, 0.37, -0.035);
      add(new T.ConeGeometry(0.026, 0.075, 4), metal, 0.11, 0.37, 0.035);
      add(new T.ConeGeometry(0.026, 0.11, 8), metal, -0.16, 0.26, 0, 0, 0, 0.35);
    } else if (kind === 4) {
      // Classic Thimble / Chalice
      add(new T.CylinderGeometry(0.11, 0.16, 0.34, 24), metal, 0, 0.18, 0);
      add(new T.SphereGeometry(0.11, 20, 12, 0, Math.PI * 2, 0, Math.PI / 2), metal, 0, 0.35, 0);
      add(new T.TorusGeometry(0.162, 0.022, 10, 24), gold, 0, 0.025, 0, Math.PI / 2);
      add(new T.TorusGeometry(0.145, 0.014, 8, 24), accent, 0, 0.12, 0, Math.PI / 2);
      add(new T.TorusGeometry(0.126, 0.012, 8, 24), gold, 0, 0.24, 0, Math.PI / 2);
    } else {
      // Royal Crown
      add(new T.CylinderGeometry(0.19, 0.145, 0.22, 24), gold, 0, 0.12, 0);
      add(new T.SphereGeometry(0.145, 18, 12, 0, Math.PI * 2, 0, Math.PI / 2), accent, 0, 0.18, 0);
      add(new T.TorusGeometry(0.15, 0.02, 8, 24), metal, 0, 0.03, 0, Math.PI / 2);
      for (let k = 0; k < 5; k++) {
        const a = (k / 5) * Math.PI * 2;
        const px = Math.cos(a) * 0.175, pz = Math.sin(a) * 0.175;
        add(new T.ConeGeometry(0.038, 0.1, 6), gold, px, 0.27, pz);
        add(new T.SphereGeometry(0.022, 10, 10), metal, px, 0.33, pz);
      }
      add(new T.SphereGeometry(0.036, 12, 12), gold, 0, 0.35, 0);
    }

    return group;
  }

  function create(stage, spaces, { onSelect, onHover, onRollClick, onStep, onLost, onManualCamera }) {
    const T = window.THREE;
    if (!T) return null;
    const renderer = GL3.renderer({ alpha: true, antialias: true }, { onLost, idleFullResolution: false });
    if (!renderer) return null;
    renderer.domElement.className = 'mp3d-canvas';
    renderer.domElement.setAttribute('aria-label', '3D Monopoly board');
    stage.append(renderer.domElement);

    const scene = new T.Scene();
    const perspectiveCamera = new T.PerspectiveCamera(36, 1, 0.1, 140);
    const orthoCamera = new T.OrthographicCamera(-8, 8, 8, -8, 0.1, 140);
    let camera = perspectiveCamera;
    const gfx = window.gfxLevel?.() || 'high';
    const tileTexScale = gfx === 'low' ? 0.65 : 1;
    const maxAniso = gfx === 'low' ? 1 : Math.min(gfx === 'medium' ? 4 : 8, renderer.capabilities?.getMaxAnisotropy?.() || 4);
    const stg = GL3.stage(renderer, scene, {
      exposure: 1.04,
      still: true,
      hemi: [0xfff8ec, 0x183830, 0.72],
      key: { i: 0.98, pos: [-9, 18, 11], area: 10.5, near: 2, far: 45 },
      env: { walls: 0x16312d, lamp: 0xfff4dd, glow: 3.1, accent: 0xebca70, floor: 0x102723 },
    });

    // Subtle warm fill light from opposite side so shadows stay soft & rich
    const rimLight = new T.DirectionalLight(0xffe4b2, 0.3);
    rimLight.position.set(11, 10, -10);
    scene.add(rimLight);

    // Dynamic glowing point light that follows moving pieces & illuminates landing tiles!
    const stepLight = new T.PointLight(0xffd97d, 0, 5.8, 1.6);
    stepLight.position.set(0, 1.5, 0);
    scene.add(stepLight);

    const trackGeo = [];
    const trackMat = [];
    const trackTex = [];
    const keepG = (g) => { trackGeo.push(g); return g; };
    const keepM = (m) => { trackMat.push(m); return m; };

    // Shared glow radial texture for halos, sparkles & ambient pools
    const glowTex = makeCanvasTex(T, 128, 128, (g, w, h) => {
      const gr = g.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2);
      gr.addColorStop(0, 'rgba(255,255,255,1)');
      gr.addColorStop(0.28, 'rgba(255,255,255,0.72)');
      gr.addColorStop(0.62, 'rgba(255,255,255,0.18)');
      gr.addColorStop(1, 'rgba(255,255,255,0)');
      g.fillStyle = gr;
      g.fillRect(0, 0, w, h);
    }, trackTex);

    const beamTex = makeCanvasTex(T, 32, 128, (g, w, h) => {
      const gr = g.createLinearGradient(0, 0, 0, h);
      gr.addColorStop(0, 'rgba(255,255,255,0)');
      gr.addColorStop(0.55, 'rgba(255,255,255,0.22)');
      gr.addColorStop(1, 'rgba(255,255,255,0.85)');
      g.fillStyle = gr;
      g.fillRect(0, 0, w, h);
    }, trackTex);

    // Transparent shadow-catcher plane so the rich CSS velvet backdrop shines around the floating 3D mahogany board
    const tableFloor = new T.Mesh(
      keepG(new T.PlaneGeometry(24, 24)),
      keepM(new T.ShadowMaterial({ opacity: 0.42 }))
    );
    tableFloor.rotation.x = -Math.PI / 2;
    tableFloor.position.y = -0.58;
    tableFloor.receiveShadow = true;
    scene.add(tableFloor);

    // Soft warm emerald-gold halo underneath the board plinth
    const underGlow = new T.Mesh(
      keepG(new T.PlaneGeometry(18.5, 18.5)),
      keepM(new T.MeshBasicMaterial({
        map: glowTex, color: 0x3ec99b, transparent: true, opacity: 0.22,
        blending: T.AdditiveBlending, depthWrite: false,
      }))
    );
    underGlow.rotation.x = -Math.PI / 2;
    underGlow.position.y = -0.57;
    scene.add(underGlow);

    // ---------- Board plinth: rich mahogany wood + brushed brass trim ----------
    const woodTex = paintWoodTexture(T, trackTex);
    const woodMat = keepM(new T.MeshStandardMaterial({ map: woodTex, roughness: 0.44, metalness: 0.12 }));
    const goldTrimMat = keepM(new T.MeshStandardMaterial({ color: 0xd9b35c, roughness: 0.26, metalness: 0.82 }));
    const boardGroup = new T.Group();
    scene.add(boardGroup);

    // Main mahogany slab
    const plinth = new T.Mesh(keepG(new T.BoxGeometry(13.3, 0.48, 13.3)), woodMat);
    plinth.position.y = -0.32;
    plinth.castShadow = true; plinth.receiveShadow = true;
    boardGroup.add(plinth);

    // Stepped wooden pedestal base
    const subBase = new T.Mesh(keepG(new T.BoxGeometry(13.7, 0.14, 13.7)), woodMat);
    subBase.position.y = -0.51;
    subBase.receiveShadow = true;
    boardGroup.add(subBase);

    // Raised wooden border lip + brushed gold inlay strips around the perimeter
    const rimSides = [
      [0, -0.05, 6.45, 13.3, 0.14, 0.4],
      [0, -0.05, -6.45, 13.3, 0.14, 0.4],
      [6.45, -0.05, 0, 0.4, 0.14, 12.5],
      [-6.45, -0.05, 0, 0.4, 0.14, 12.5],
    ];
    for (const [x, y, z, rw, rh, rd] of rimSides) {
      const m = new T.Mesh(keepG(new T.BoxGeometry(rw, rh, rd)), woodMat);
      m.position.set(x, y, z); m.castShadow = true; m.receiveShadow = true;
      boardGroup.add(m);
    }
    const brassSides = [
      [0, 0.025, 6.23, 12.52, 0.02, 0.055],
      [0, 0.025, -6.23, 12.52, 0.02, 0.055],
      [6.23, 0.025, 0, 0.055, 0.02, 12.52],
      [-6.23, 0.025, 0, 0.055, 0.02, 12.52],
    ];
    for (const [x, y, z, bw, bh, bd] of brassSides) {
      const m = new T.Mesh(keepG(new T.BoxGeometry(bw, bh, bd)), goldTrimMat);
      m.position.set(x, y, z);
      boardGroup.add(m);
    }
    // Corner brass bosses
    for (const cx of [-6.45, 6.45]) {
      for (const cz of [-6.45, 6.45]) {
        const cap = new T.Mesh(keepG(new T.BoxGeometry(0.46, 0.17, 0.46)), goldTrimMat);
        cap.position.set(cx, -0.04, cz); cap.castShadow = true;
        boardGroup.add(cap);
      }
    }

    // ---------- Center Courtyard + 3D Stacked Card Decks ----------
    const centerTex = paintCenterTexture(T, trackTex);
    const centerPlane = new T.Mesh(
      keepG(new T.BoxGeometry(9.0, 0.08, 9.0)),
      keepM(new T.MeshStandardMaterial({ map: centerTex, roughness: 0.68, metalness: 0.04 }))
    );
    centerPlane.position.y = -0.04;
    centerPlane.receiveShadow = true;
    boardGroup.add(centerPlane);

    // 3D Chance & Community Chest stacked decks + animated drawn card
    const deckMats = {};
    const cardEdgeMat = keepM(new T.MeshStandardMaterial({ color: 0xf4ecd4, roughness: 0.72 }));
    const cardGeo = keepG(new T.BoxGeometry(1.84, 0.024, 1.21));

    function addCardDeck(kind, x, z) {
      const deck = new T.Group();
      deck.position.set(x, 0.0, z);
      deck.rotation.y = Math.PI / 4;
      const topTex = paintDeckTexture(T, kind, trackTex);
      const topMat = keepM(new T.MeshStandardMaterial({ map: topTex, roughness: 0.42, metalness: 0.08 }));
      deckMats[kind] = topMat;
      const stack = new T.Mesh(
        keepG(new T.BoxGeometry(1.85, 0.19, 1.22)),
        [cardEdgeMat, cardEdgeMat, topMat, cardEdgeMat, cardEdgeMat, cardEdgeMat]
      );
      stack.position.y = 0.095;
      stack.castShadow = true; stack.receiveShadow = true;
      deck.add(stack);
      // Slight angled top card resting organically on top of the deck
      const topCard = new T.Mesh(
        cardGeo,
        [cardEdgeMat, cardEdgeMat, topMat, cardEdgeMat, cardEdgeMat, cardEdgeMat]
      );
      topCard.position.set(0.02, 0.199, -0.015);
      topCard.rotation.y = 0.035;
      topCard.castShadow = true;
      deck.add(topCard);
      boardGroup.add(deck);
    }
    addCardDeck('chance', -2.25, -2.25);
    addCardDeck('chest', 2.25, 2.25);

    let cardAnim = null;
    function paintCardFaceTex(kind, text) {
      const c = document.createElement('canvas');
      c.width = 320; c.height = 210;
      const g = c.getContext('2d');
      g.fillStyle = '#fff9ea';
      g.fillRect(0, 0, 320, 210);
      g.strokeStyle = kind === 'chance' ? '#d47c28' : '#2f7a91';
      g.lineWidth = 10;
      g.strokeRect(10, 10, 300, 190);
      g.fillStyle = kind === 'chance' ? '#c85c1b' : '#24667a';
      g.font = '900 20px Georgia, serif';
      g.textAlign = 'center';
      g.fillText(kind === 'chance' ? 'CHANCE' : 'COMMUNITY CHEST', 160, 46);
      g.fillStyle = '#1e322a';
      g.font = '700 18px system-ui, sans-serif';
      const lines = wrapLines(g, text || '', 264, 4);
      const startY = 104 - ((lines.length - 1) * 12);
      lines.forEach((ln, idx) => g.fillText(ln, 160, startY + idx * 25));
      const tex = new T.CanvasTexture(c);
      tex.anisotropy = 2;
      return tex;
    }

    function drawCard3D(kind, text) {
      if (cardAnim) {
        boardGroup.remove(cardAnim.mesh);
        cardAnim.faceMat.dispose();
        cardAnim.faceTex.dispose();
        cardAnim = null;
      }
      const isChance = kind === 'chance';
      const sx = isChance ? -2.25 : 2.25;
      const sz = isChance ? -2.25 : 2.25;
      const faceTex = paintCardFaceTex(kind, text);
      const faceMat = new T.MeshStandardMaterial({ map: faceTex, roughness: 0.38, metalness: 0.05 });
      const backMat = deckMats[isChance ? 'chance' : 'chest'] || cardEdgeMat;
      // BoxGeometry: +Y (2) is back initially facing up; -Y (3) is face revealed when flipped 180°
      const mesh = new T.Mesh(cardGeo, [cardEdgeMat, cardEdgeMat, backMat, faceMat, cardEdgeMat, cardEdgeMat]);
      mesh.rotation.order = 'YXZ';
      mesh.position.set(sx, 0.22, sz);
      mesh.rotation.set(0, Math.PI / 4, 0);
      mesh.castShadow = true;
      boardGroup.add(mesh);
      spawnSparks(sx, sz, isChance ? 0xffb84d : 0x52c7e0, 14);
      cardAnim = {
        mesh, faceMat, faceTex, sx, sz,
        start: performance.now(),
        dur: 2600,
      };
      needShadow = true;
      dirty = true;
      kick();
    }

    // ---------- 3D Jail Cell Iron Bars on Tile 10 ----------
    {
      const barMat = keepM(new T.MeshStandardMaterial({ color: 0x263136, metalness: 0.85, roughness: 0.3 }));
      const barGeo = keepG(new T.CylinderGeometry(0.015, 0.015, 0.38, 8));
      const jailGroup = new T.Group();
      // Orange cell spans local x in [-0.32, +0.76], z in [-0.76, +0.32] on corner tile 10
      jailGroup.position.set(-CORNER_C, 0, CORNER_C);
      for (let k = 0; k < 5; k++) {
        const b1 = new T.Mesh(barGeo, barMat);
        b1.position.set(-0.32, 0.19, -0.72 + k * 0.25); b1.castShadow = true;
        jailGroup.add(b1);
        const b2 = new T.Mesh(barGeo, barMat);
        b2.position.set(-0.32 + k * 0.25, 0.19, 0.28); b2.castShadow = true;
        jailGroup.add(b2);
      }
      const rail1 = new T.Mesh(keepG(new T.BoxGeometry(0.028, 0.028, 1.04)), barMat);
      rail1.position.set(-0.32, 0.37, -0.22);
      const rail2 = new T.Mesh(keepG(new T.BoxGeometry(1.04, 0.028, 0.028)), barMat);
      rail2.position.set(0.18, 0.37, 0.28);
      jailGroup.add(rail1, rail2);
      boardGroup.add(jailGroup);
    }

    // ---------- 40 Interactive 3D Board Tiles + Glow Effects ----------
    const tileMeshes = [];
    const tileRecords = [];
    const tileSideMat = keepM(new T.MeshStandardMaterial({ color: 0x3b4d42, roughness: 0.75 }));
    const ownerBaseGeo = keepG(new T.BoxGeometry(0.86, 0.045, 0.1));
    const mortgageBadgeMat = keepM(new T.MeshStandardMaterial({ color: 0xb02822, roughness: 0.4, metalness: 0.2 }));

    function makeFrameGeo(w, d, thick) {
      const s = new T.Shape();
      const hw = w / 2, hd = d / 2;
      s.moveTo(-hw, -hd); s.lineTo(hw, -hd); s.lineTo(hw, hd); s.lineTo(-hw, hd); s.closePath();
      const hole = new T.Path();
      const iw = hw - thick, id = hd - thick;
      hole.moveTo(-iw, -id); hole.lineTo(-iw, id); hole.lineTo(iw, id); hole.lineTo(iw, -id); hole.closePath();
      s.holes.push(hole);
      const g = new T.ShapeGeometry(s);
      g.rotateX(-Math.PI / 2);
      return keepG(g);
    }

    const streetFrameGeo = makeFrameGeo(W - 0.02, D - 0.02, 0.085);
    const cornerFrameGeo = makeFrameGeo(D - 0.02, D - 0.02, 0.095);
    const streetRippleGeo = makeFrameGeo(W * 0.92, D * 0.92, 0.06);
    const cornerRippleGeo = makeFrameGeo(D * 0.92, D * 0.92, 0.07);
    const streetSheenGeo = keepG(new T.PlaneGeometry(W - 0.04, D - 0.04));
    streetSheenGeo.rotateX(-Math.PI / 2);
    const cornerSheenGeo = keepG(new T.PlaneGeometry(D - 0.04, D - 0.04));
    cornerSheenGeo.rotateX(-Math.PI / 2);
    const beamGeo = keepG(new T.CylinderGeometry(0.46, 0.56, 1.55, 24, 1, true));

    for (let i = 0; i < 40; i++) {
      const sp = spaces[i];
      const t = tileTransform(i);
      const holder = new T.Group();
      holder.position.set(t.x, 0, t.z);
      holder.rotation.y = t.ry;
      boardGroup.add(holder);

      const tex = paintTileTexture(T, sp, i, trackTex, maxAniso, tileTexScale);
      const topMat = keepM(new T.MeshStandardMaterial({
        map: tex, roughness: 0.58, metalness: 0.03,
        emissive: new T.Color(0x000000), emissiveIntensity: 0,
      }));
      const slab = new T.Mesh(
        keepG(new T.BoxGeometry(t.w - 0.016, 0.09, t.d - 0.016)),
        [tileSideMat, tileSideMat, topMat, tileSideMat, tileSideMat, tileSideMat]
      );
      slab.position.y = -0.045;
      slab.receiveShadow = true;
      slab.userData.tileIndex = i;
      holder.add(slab);
      tileMeshes.push(slab);

      // Subtle 3D raised color bar on street properties for tactile depth
      if (!t.corner && sp.group && sp.group !== 'rail' && sp.group !== 'utility') {
        const bar = new T.Mesh(
          keepG(new T.BoxGeometry(t.w - 0.06, 0.026, 0.31)),
          keepM(new T.MeshStandardMaterial({
            color: GROUP_COLORS[sp.group], roughness: 0.32, metalness: 0.12,
          }))
        );
        bar.position.set(0, 0.012, -t.d / 2 + 0.185);
        bar.receiveShadow = true;
        holder.add(bar);
      }

      // Ownership gem/plaque bar along the outer edge of owned properties
      const ownerBarMat = keepM(new T.MeshStandardMaterial({
        color: 0xffffff, roughness: 0.25, metalness: 0.45,
        emissive: new T.Color(0x000000), emissiveIntensity: 0.25,
      }));
      const ownerBar = new T.Mesh(ownerBaseGeo, ownerBarMat);
      ownerBar.position.set(0, 0.022, t.d / 2 - 0.08);
      ownerBar.visible = false;
      ownerBar.castShadow = true;
      holder.add(ownerBar);

      const ownerFrameMat = keepM(new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.8, depthWrite: false }));
      const ownerFrame = new T.Mesh(t.corner ? cornerFrameGeo : streetFrameGeo, ownerFrameMat);
      ownerFrame.position.y = 0.028;
      ownerFrame.visible = false;
      holder.add(ownerFrame);

      // Mortgaged indicator strip
      const mortgageBar = new T.Mesh(keepG(new T.BoxGeometry(t.w * 0.72, 0.032, 0.14)), mortgageBadgeMat);
      mortgageBar.position.set(0, 0.02, 0.18);
      mortgageBar.rotation.y = 0.25;
      mortgageBar.visible = false;
      holder.add(mortgageBar);

      // --- Visual Glow Layers for stepping, landing, selection, and hover ---
      // Normal-blended saturated surface tint + luminous frame so vibrant glow colors POP over parchment tiles!
      const sheenMat = keepM(new T.MeshBasicMaterial({
        color: 0xffd15c, transparent: true, opacity: 0,
        depthWrite: false,
      }));
      const sheen = new T.Mesh(t.corner ? cornerSheenGeo : streetSheenGeo, sheenMat);
      sheen.position.y = 0.028;
      sheen.visible = false;
      holder.add(sheen);

      const frameMat = keepM(new T.MeshBasicMaterial({
        color: 0xffd15c, transparent: true, opacity: 0,
        depthWrite: false,
      }));
      const frame = new T.Mesh(t.corner ? cornerFrameGeo : streetFrameGeo, frameMat);
      frame.position.y = 0.034;
      frame.visible = false;
      holder.add(frame);

      const haloMat = keepM(new T.SpriteMaterial({
        map: glowTex, color: 0xffdf80, transparent: true, opacity: 0,
        blending: T.AdditiveBlending, depthWrite: false,
      }));
      const halo = new T.Sprite(haloMat);
      halo.position.set(0, 0.34, 0);
      halo.scale.setScalar(t.corner ? 2.8 : 2.2);
      halo.visible = false;
      holder.add(halo);

      const rippleMat = keepM(new T.MeshBasicMaterial({
        color: 0xffdf80, transparent: true, opacity: 0,
        depthWrite: false,
      }));
      const ripple = new T.Mesh(t.corner ? cornerRippleGeo : streetRippleGeo, rippleMat);
      ripple.position.y = 0.045;
      ripple.visible = false;
      holder.add(ripple);

      const beamMat = keepM(new T.MeshBasicMaterial({
        map: beamTex, color: 0xffdf80, transparent: true, opacity: 0,
        blending: T.AdditiveBlending, depthWrite: false, side: T.DoubleSide,
      }));
      const beam = new T.Mesh(beamGeo, beamMat);
      beam.position.y = 0.85;
      beam.visible = false;
      holder.add(beam);

      // Container for 3D houses / hotels on this property
      const buildingsGroup = new T.Group();
      holder.add(buildingsGroup);

      tileRecords.push({
        i, holder, slab, topMat, ownerBar, ownerBarMat, ownerFrame, ownerFrameMat, mortgageBar,
        sheen, sheenMat, frame, frameMat, halo, haloMat, ripple, rippleMat, beam, beamMat,
        buildingsGroup, buildingCount: 0,
        glow: 0, glowColor: new T.Color(0xffd76b), rippleT: 1, beamGlow: 0,
      });
    }

    // ---------- Shared 3D House & Hotel Templates ----------
    const houseFrontTex = paintHouseFrontTex(T, trackTex);
    const hotelWinTex = paintHotelWindowsTex(T, trackTex);
    const houseWallMat = keepM(new T.MeshStandardMaterial({ color: 0x1ea85a, roughness: 0.34, metalness: 0.06 }));
    const houseFrontMat = keepM(new T.MeshStandardMaterial({ map: houseFrontTex, roughness: 0.34, metalness: 0.06 }));
    const houseRoofMat = keepM(new T.MeshStandardMaterial({ color: 0x12733b, roughness: 0.42, metalness: 0.08 }));
    const houseChimneyMat = keepM(new T.MeshStandardMaterial({ color: 0x8f392c, roughness: 0.6 }));
    const hotelWallMat = keepM(new T.MeshStandardMaterial({ color: 0xd93832, roughness: 0.28, metalness: 0.14 }));
    const hotelFrontMat = keepM(new T.MeshStandardMaterial({ map: hotelWinTex, roughness: 0.28, metalness: 0.14 }));
    const hotelRoofMat = keepM(new T.MeshStandardMaterial({ color: 0x8e1e1a, roughness: 0.36, metalness: 0.2 }));

    // Pitched triangular gable roof geometry
    const roofShape = new T.Shape();
    roofShape.moveTo(-0.115, 0); roofShape.lineTo(0.115, 0); roofShape.lineTo(0, 0.115); roofShape.closePath();
    const houseRoofGeo = keepG(new T.ExtrudeGeometry(roofShape, { depth: 0.21, bevelEnabled: false }));
    houseRoofGeo.translate(0, 0, -0.105);
    const houseBodyGeo = keepG(new T.BoxGeometry(0.19, 0.16, 0.18));
    const houseChimGeo = keepG(new T.BoxGeometry(0.04, 0.09, 0.04));

    const hotelBodyGeo = keepG(new T.BoxGeometry(0.46, 0.34, 0.26));
    const hotelCrownGeo = keepG(new T.BoxGeometry(0.38, 0.09, 0.21));
    const hotelTopGeo = keepG(new T.BoxGeometry(0.5, 0.032, 0.29));
    const hotelAwningGeo = keepG(new T.BoxGeometry(0.18, 0.03, 0.08));

    function makeHouseMesh() {
      const g = new T.Group();
      const body = new T.Mesh(houseBodyGeo, [houseWallMat, houseWallMat, houseWallMat, houseWallMat, houseFrontMat, houseFrontMat]);
      body.position.y = 0.08; body.castShadow = true; body.receiveShadow = true;
      const roof = new T.Mesh(houseRoofGeo, houseRoofMat);
      roof.position.y = 0.155; roof.castShadow = true;
      const chim = new T.Mesh(houseChimGeo, houseChimneyMat);
      chim.position.set(0.055, 0.23, -0.03); chim.castShadow = true;
      g.add(body, roof, chim);
      return g;
    }

    function makeHotelMesh() {
      const g = new T.Group();
      const body = new T.Mesh(hotelBodyGeo, [hotelFrontMat, hotelFrontMat, hotelRoofMat, hotelWallMat, hotelFrontMat, hotelFrontMat]);
      body.position.y = 0.17; body.castShadow = true; body.receiveShadow = true;
      const cornice = new T.Mesh(hotelTopGeo, goldTrimMat);
      cornice.position.y = 0.35; cornice.castShadow = true;
      const crown = new T.Mesh(hotelCrownGeo, hotelRoofMat);
      crown.position.y = 0.41; crown.castShadow = true;
      const awning = new T.Mesh(hotelAwningGeo, goldTrimMat);
      awning.position.set(0, 0.09, 0.16);
      g.add(body, cornice, crown, awning);
      return g;
    }

    // Pop-in animations for newly constructed houses/hotels
    const popAnims = [];

    function syncTileBuildings(rec, count, animate) {
      if (rec.buildingCount === count) return;
      const prev = rec.buildingCount;
      rec.buildingCount = count;
      while (rec.buildingsGroup.children.length) {
        rec.buildingsGroup.remove(rec.buildingsGroup.children[0]);
      }
      if (!count) return;
      const zBand = -D / 2 + 0.185;
      if (count >= 5) {
        const hotel = makeHotelMesh();
        hotel.position.set(0, 0.025, zBand);
        rec.buildingsGroup.add(hotel);
        if (animate && count > prev) {
          hotel.scale.setScalar(0.05);
          popAnims.push({ mesh: hotel, start: performance.now(), dur: 460 });
          triggerTileGlow(rec.i, 0xffd166, 1.15, true);
        }
      } else {
        const spacing = 0.22;
        const startX = -((count - 1) * spacing) / 2;
        for (let k = 0; k < count; k++) {
          const h = makeHouseMesh();
          h.position.set(startX + k * spacing, 0.025, zBand);
          rec.buildingsGroup.add(h);
          if (animate && k >= prev) {
            h.scale.setScalar(0.05);
            popAnims.push({ mesh: h, start: performance.now() + (k - prev) * 80, dur: 380 });
          }
        }
        if (animate && count > prev) {
          triggerTileGlow(rec.i, 0x4be08a, 1.0, true);
        }
      }
    }

    // ---------- 3D Tumbling Ivory Dice in Center Courtyard ----------
    const diceGeo = keepG(roundedBoxGeo(T, 0.68, 0.1, 5));
    // BoxGeometry material order: +X(3), -X(4), +Y(1), -Y(6), +Z(2), -Z(5)
    const dieFaceMats = [3, 4, 1, 6, 2, 5].map((n) => keepM(new T.MeshStandardMaterial({
      map: paintDieFaceTexture(T, n, trackTex),
      roughness: 0.22, metalness: 0.06,
    })));
    const FACE_ROT = {
      1: [0, 0],
      2: [-Math.PI / 2, 0],
      3: [0, Math.PI / 2],
      4: [0, -Math.PI / 2],
      5: [Math.PI / 2, 0],
      6: [Math.PI, 0],
    };

    const diceMeshes = [];
    const diceStates = [
      { x: -0.62, z: 1.55, spinY: 0.25, val: 1 },
      { x: 0.62, z: 1.48, spinY: -0.35, val: 1 },
    ];
    for (let d = 0; d < 2; d++) {
      const m = new T.Mesh(diceGeo, dieFaceMats);
      m.rotation.order = 'YXZ';
      m.castShadow = true; m.receiveShadow = true;
      m.userData.isDie = true;
      const st = diceStates[d];
      const [rx, rz] = FACE_ROT[st.val];
      m.position.set(st.x, 0.34, st.z);
      m.rotation.set(rx, st.spinY, rz);
      boardGroup.add(m);
      diceMeshes.push(m);
    }
    let diceAnim = null;

    function rollDice3D(values) {
      const now = performance.now();
      const targets = [
        { x: -0.58 + (Math.random() - 0.5) * 0.45, z: 1.45 + (Math.random() - 0.5) * 0.55 },
        { x: 0.58 + (Math.random() - 0.5) * 0.45, z: 1.42 + (Math.random() - 0.5) * 0.55 },
      ];
      diceAnim = {
        start: now,
        dur: 760,
        items: values.slice(0, 2).map((val, idx) => {
          const v = Math.max(1, Math.min(6, val || 1));
          const [tx, tz] = FACE_ROT[v];
          const mesh = diceMeshes[idx];
          const spinEnd = (Math.random() - 0.5) * 1.1;
          const sx = mesh.position.x, sz = mesh.position.z;
          return {
            mesh,
            sx: sx + (idx === 0 ? -1.4 : 1.4),
            sz: sz + 1.5,
            ex: targets[idx].x,
            ez: targets[idx].z,
            rx0: tx + Math.PI * 2 * (2 + idx) + (Math.random() - 0.5) * 2,
            rz0: tz + Math.PI * 2 * (2 + (1 - idx)) + (Math.random() - 0.5) * 2,
            ry0: spinEnd + (idx === 0 ? 4.2 : -4.6),
            rx1: tx, rz1: tz, ry1: spinEnd,
            sparked: false,
          };
        }),
      };
      kick();
    }

    function setDiceInstant(values) {
      if (!values || values.length < 2) return;
      diceAnim = null;
      values.slice(0, 2).forEach((val, idx) => {
        const v = Math.max(1, Math.min(6, val || 1));
        const [rx, rz] = FACE_ROT[v];
        diceMeshes[idx].position.y = 0.34;
        diceMeshes[idx].rotation.set(rx, diceStates[idx].spinY, rz);
      });
      dirty = true;
      kick();
    }

    // ---------- Floating Glow Sparks & 3D Gold Coin Stream Pool ----------
    const sparks = [];
    const coins = [];
    const coinGeo = keepG(new T.CylinderGeometry(0.13, 0.13, 0.038, 16));
    const coinMat = keepM(new T.MeshStandardMaterial({
      color: 0xffd75e, metalness: 0.94, roughness: 0.14,
      emissive: 0x8f5b00, emissiveIntensity: 0.22,
    }));

    function triggerCoinStream(fromId, toId, count = 7) {
      const fromTok = fromId ? tokens.get(fromId) : null;
      const toTok = toId ? tokens.get(toId) : null;
      const sx = fromTok ? fromTok.group.position.x : 0;
      const sz = fromTok ? fromTok.group.position.z : 0;
      const ex = toTok ? toTok.group.position.x : 0;
      const ez = toTok ? toTok.group.position.z : 0;
      const now = performance.now();
      for (let k = 0; k < count; k++) {
        const mesh = new T.Mesh(coinGeo, coinMat);
        mesh.position.set(sx, 0.35, sz);
        mesh.castShadow = true;
        mesh.visible = false;
        boardGroup.add(mesh);
        coins.push({
          mesh,
          start: now + k * 65,
          dur: 640,
          sx: sx + (Math.random() - 0.5) * 0.25,
          sz: sz + (Math.random() - 0.5) * 0.25,
          ex: ex + (Math.random() - 0.5) * 0.25,
          ez: ez + (Math.random() - 0.5) * 0.25,
          arcH: 1.8 + Math.random() * 0.9,
          spin: (Math.random() > 0.5 ? 1 : -1) * (9 + Math.random() * 5),
        });
      }
      kick();
    }

    function triggerRentBurst(tileIndex, ownerColor = 0xffd15c) {
      triggerTileGlow(tileIndex, ownerColor, 1.35, true);
      const t = tileTransform(tileIndex);
      spawnSparks(t.x, t.z, 0xffe066, 16);
    }

    function triggerPurchaseCelebration(tileIndex, ownerColor = 0x4be08a) {
      triggerTileGlow(tileIndex, ownerColor, 1.15, true);
      const t = tileTransform(tileIndex);
      spawnSparks(t.x, t.z, ownerColor, 12);
    }

    function spawnSparks(wx, wz, colorHex, count = 8) {
      for (let k = 0; k < count; k++) {
        const mat = new T.SpriteMaterial({
          map: glowTex, color: colorHex, transparent: true, opacity: 0.95,
          blending: T.AdditiveBlending, depthWrite: false,
        });
        const sp = new T.Sprite(mat);
        const ang = Math.random() * Math.PI * 2;
        const rad = 0.1 + Math.random() * 0.35;
        sp.position.set(wx + Math.cos(ang) * rad, 0.12 + Math.random() * 0.15, wz + Math.sin(ang) * rad);
        sp.scale.setScalar(0.18 + Math.random() * 0.22);
        boardGroup.add(sp);
        sparks.push({
          sprite: sp, mat,
          vx: Math.cos(ang) * (0.28 + Math.random() * 0.5),
          vy: 0.75 + Math.random() * 0.95,
          vz: Math.sin(ang) * (0.28 + Math.random() * 0.5),
          age: 0,
          life: 0.45 + Math.random() * 0.38,
        });
      }
      kick();
    }

    // ---------- Trigger Tile Glow on Step / Land ----------
    function triggerTileGlow(tileIndex, colorHex = 0xffd76b, intensity = 1.0, isLanding = false) {
      const rec = tileRecords[tileIndex];
      if (!rec) return;
      rec.glow = Math.max(rec.glow, intensity);
      rec.glowColor.set(colorHex);
      rec.rippleT = 0;
      if (isLanding) {
        rec.beamGlow = 0.45;
        const t = tileTransform(tileIndex);
        spawnSparks(t.x, t.z, colorHex, 14);
        spawnSparks(t.x, t.z, 0xfff0aa, 8);
      } else {
        const t = tileTransform(tileIndex);
        spawnSparks(t.x, t.z, colorHex, 5);
      }
      kick();
    }

    // ---------- 3D Tokens, Player Nameplate Badges & Turn Beacon ----------
    const tokens = new Map(); // playerId -> { seat, group, pos, inJail, anim, color, label, labelSprite, labelTex, labelMat }
    const turnAuraMat = keepM(new T.MeshBasicMaterial({
      map: glowTex, color: 0xffd76b, transparent: true, opacity: 0.48,
      blending: T.AdditiveBlending, depthWrite: false,
    }));
    const turnAura = new T.Mesh(keepG(new T.PlaneGeometry(0.95, 0.95)), turnAuraMat);
    turnAura.rotation.x = -Math.PI / 2;
    turnAura.position.y = 0.036;
    turnAura.visible = false;
    boardGroup.add(turnAura);

    // Floating golden diamond pointer above the active player's piece (#513)
    const turnPointerMat = keepM(new T.MeshStandardMaterial({
      color: 0xffdc6b, metalness: 0.88, roughness: 0.16,
      emissive: 0xd99b18, emissiveIntensity: 0.45,
    }));
    const turnPointer = new T.Mesh(keepG(new T.OctahedronGeometry(0.14, 0)), turnPointerMat);
    turnPointer.scale.set(0.85, 1.35, 0.85);
    turnPointer.visible = false;
    boardGroup.add(turnPointer);

    function makeNameplateSprite(name, colorHex) {
      const c = document.createElement('canvas');
      c.width = 256; c.height = 72;
      const g = c.getContext('2d');
      const label = String(name || '').trim().slice(0, 11) || 'Player';
      g.font = '800 32px system-ui, -apple-system, sans-serif';
      const tw = Math.min(180, g.measureText(label).width);
      const pw = Math.max(106, tw + 64);
      const px = (256 - pw) / 2;
      // Frosted dark emerald pill with seat-colored border & dot
      g.fillStyle = 'rgba(11, 29, 25, 0.9)';
      g.beginPath();
      g.roundRect(px, 10, pw, 52, 26);
      g.fill();
      g.strokeStyle = colorHex;
      g.lineWidth = 4;
      g.stroke();
      g.fillStyle = colorHex;
      g.beginPath();
      g.arc(px + 26, 36, 10, 0, Math.PI * 2);
      g.fill();
      g.fillStyle = '#fffaf0';
      g.textAlign = 'left';
      g.textBaseline = 'middle';
      g.fillText(label, px + 44, 37, 178);
      const tex = new T.CanvasTexture(c);
      tex.anisotropy = 2;
      const mat = new T.SpriteMaterial({ map: tex, transparent: true, depthTest: false, depthWrite: false });
      const sp = new T.Sprite(mat);
      sp.position.set(0, 0.72, 0);
      sp.scale.set(1.12, 0.315, 1);
      sp.renderOrder = 20;
      return { sp, tex, mat };
    }

    let selectedTile = 0;
    let landedTile = -1;
    let hoveredTile = -1;
    let currentTurnId = null;

    function layoutRestingTokens(state) {
      // Group players by (position, inJail) so co-located pieces fan out neatly
      const buckets = new Map();
      state.seats.forEach((id) => {
        const p = state.players[id];
        if (!p) return;
        const key = `${p.position}:${p.jail ? 1 : 0}`;
        if (!buckets.has(key)) buckets.set(key, []);
        buckets.get(key).push(id);
      });
      return buckets;
    }

    function sync(state, opts = {}) {
      currentTurnId = opts.turnId || null;
      selectedTile = opts.selected ?? selectedTile;
      landedTile = state.move ? state.move.to : -1;
      const namesMap = opts.names || {};

      // 1. Update ownership, mortgages, and 3D buildings on all 40 tiles
      for (let i = 0; i < 40; i++) {
        const sp = state.spaces[i];
        const rec = tileRecords[i];
        const ownerSeat = sp.owner ? state.seats.indexOf(sp.owner) : -1;
        if (ownerSeat >= 0) {
          const seatCol = SEAT_COLORS[ownerSeat % SEAT_COLORS.length];
          rec.ownerBar.visible = true;
          rec.ownerFrame.visible = true;
          rec.ownerFrameMat.color.set(seatCol);
          rec.ownerBarMat.color.set(seatCol);
          rec.ownerBarMat.emissive.set(seatCol);
        } else {
          rec.ownerBar.visible = false;
          rec.ownerFrame.visible = false;
        }
        rec.mortgageBar.visible = !!sp.mortgaged;
        rec.topMat.color.setHex(sp.mortgaged ? 0xa5a096 : 0xffffff);
        syncTileBuildings(rec, sp.buildings || 0, !opts.initial);
      }

      // 2. Dice roll or instant placement
      if (opts.newRoll) {
        rollDice3D(state.dice);
      } else if (opts.initial) {
        setDiceInstant(state.dice);
      }

      // 3. Create / update 3D tokens and animate hopping along path
      const buckets = layoutRestingTokens(state);
      const activeIds = new Set(state.seats);
      for (const [id, tok] of tokens) {
        if (!activeIds.has(id)) {
          boardGroup.remove(tok.group);
          if (tok.labelTex) tok.labelTex.dispose();
          if (tok.labelMat) tok.labelMat.dispose();
          tokens.delete(id);
        }
      }

      state.seats.forEach((id, seat) => {
        const p = state.players[id];
        if (!p) return;
        const colorHex = SEAT_COLORS[seat % SEAT_COLORS.length];
        const pname = namesMap[id] || '';
        let tok = tokens.get(id);
        const key = `${p.position}:${p.jail ? 1 : 0}`;
        const bucket = buckets.get(key) || [id];
        const occIdx = Math.max(0, bucket.indexOf(id));
        const restPt = seatWorldPoint(p.position, seat, !!p.jail, bucket.length, occIdx);

        if (!tok) {
          const group = buildTokenMesh(T, seat, colorHex, trackGeo, trackMat);
          group.position.set(restPt.x, 0.01, restPt.z);
          boardGroup.add(group);
          tok = { seat, group, pos: p.position, inJail: !!p.jail, color: colorHex, anim: null, label: '', labelSprite: null, labelTex: null, labelMat: null };
          tokens.set(id, tok);
        }

        // Crisp floating 3D player nameplate badge above each chrome piece (#507)
        if (pname && tok.label !== pname) {
          if (tok.labelSprite) {
            tok.group.remove(tok.labelSprite);
            tok.labelTex?.dispose();
            tok.labelMat?.dispose();
          }
          const badge = makeNameplateSprite(pname, colorHex);
          tok.group.add(badge.sp);
          tok.label = pname;
          tok.labelSprite = badge.sp;
          tok.labelTex = badge.tex;
          tok.labelMat = badge.mat;
        }

        // Hide bankrupt players
        tok.group.visible = !p.out;

        if (opts.newRoll && state.move && state.move.player === id && !opts.initial && !window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) {
          // Anchor explicitly at move.from so the piece NEVER flickers at destination before animating (#510)
          const startTile = typeof state.move.from === 'number' ? state.move.from : tok.pos;
          if (tok.pos !== startTile) {
            const startPt = seatWorldPoint(startTile, seat, false, 1, 0);
            tok.group.position.set(startPt.x, 0.01, startPt.z);
          }
          // Build exact hop sequence across every tile stepped on
          const path = state.move.path || [{ from: startTile, to: p.position, jump: false }];
          const hops = [];
          for (const seg of path) {
            const dist = (seg.to - seg.from + 40) % 40;
            if (seg.jump || dist > 12) {
              hops.push({ tile: seg.to, jump: true });
            } else {
              for (let k = 1; k <= dist; k++) {
                hops.push({ tile: (seg.from + k) % 40, jump: false });
              }
            }
          }
          if (hops.length) {
            const startDelay = 420; // let dice tumble and hit the board first!
            const waypoints = hops.map((h, idx) => {
              const isLast = idx === hops.length - 1;
              const pt = isLast
                ? restPt
                : seatWorldPoint(h.tile, seat, false, 1, 0);
              return { x: pt.x, z: pt.z, tile: h.tile, jump: h.jump, isLast };
            });
            tok.anim = {
              startTime: performance.now() + startDelay,
              stepDur: 165,
              fromX: tok.group.position.x,
              fromZ: tok.group.position.z,
              stepIndex: -1,
              waypoints,
              litSteps: new Set(),
            };
          } else {
            tok.group.position.set(restPt.x, 0.01, restPt.z);
            triggerTileGlow(p.position, colorHex, 1.0, true);
          }
          tok.pos = p.position;
          tok.inJail = !!p.jail;
        } else if (!tok.anim) {
          tok.group.position.set(restPt.x, 0.01, restPt.z);
          tok.pos = p.position;
          tok.inJail = !!p.jail;
        }
      });

      // Turn aura & beacon color + intelligent camera choreography (#511)
      const prevTurn = prevTurnId;
      const turnSeat = state.seats.indexOf(currentTurnId);
      if (turnSeat >= 0) {
        const seatCol = SEAT_COLORS[turnSeat % SEAT_COLORS.length];
        turnAuraMat.color.set(seatCol);
        turnPointerMat.emissive.set(seatCol);
      }

      if (opts.newRoll && !opts.initial) {
        if (followCam && !overheadMode && !manualHold) {
          const moverId = state.move?.player || currentTurnId;
          const mover = moverId ? tokens.get(moverId) : null;
          if (mover?.anim) {
            // Brief crisp framing on the tumbling dice before smoothly tracking the hopping piece
            const firstTile = mover.anim.waypoints[0]?.tile ?? mover.pos;
            const startYaw = sideOverviewYaw(firstTile);
            animateCameraTo({
              yaw: startYaw,
              pitch: 1.02,
              dist: 13.8,
              tx: Math.sin(startYaw) * 0.65,
              tz: Math.cos(startYaw) * 0.65,
            }, 340);
          } else if (mover) {
            animateCameraTo(tileShowcasePose(mover.pos, 11.4), 480);
          }
        }
      } else if (currentTurnId && currentTurnId !== prevTurn && state.stage === 'roll') {
        if (followCam && !overheadMode && !manualHold) {
          const nextTok = tokens.get(currentTurnId);
          if (nextTok) {
            // Point the camera smoothly onto the active player's game piece on their turn (#511)
            const pose = turnFocusPose(nextTok.pos);
            if (opts.initial) {
              // Start from clean board view and gently glide toward the active piece
              animateCameraTo(pose, 650);
            } else {
              animateCameraTo(pose, 620);
            }
          }
        }
      }
      prevTurnId = currentTurnId;

      dirty = true;
      needShadow = true;
      kick();
    }

    function setSelected(idx) {
      selectedTile = idx;
      dirty = true;
      kick();
    }

    // ---------- Intelligent Orbit Camera: Side-Aware Framing, Auto-Track & Focus ----------
    const HOME = { yaw: 0.0, pitch: 1.08, dist: 15.8, tx: 0, tz: 0.92 };
    const TOP_3D = { yaw: 0.0, pitch: 1.49, dist: 20.8, tx: 0, tz: 0.1 };
    let yaw = HOME.yaw, pitch = HOME.pitch, dist = HOME.dist, tx = HOME.tx, tz = HOME.tz;
    let camLerp = null, followCam = true, overheadMode = false, manualHold = false, prevTurnId = null;
    const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

    function angleDelta(from, to) {
      let d = (to - from) % (Math.PI * 2);
      if (d > Math.PI) d -= Math.PI * 2;
      if (d < -Math.PI) d += Math.PI * 2;
      return d;
    }

    // Natural reading angle so every board side & corner is upright and legible
    function tileViewYaw(i) {
      if (i === 0) return 0.22;
      if (i < 10) return 0;
      if (i === 10) return -Math.PI / 4;
      if (i < 20) return -Math.PI / 2;
      if (i === 20) return -3 * Math.PI / 4;
      if (i < 30) return Math.PI;
      if (i === 30) return 3 * Math.PI / 4;
      return Math.PI / 2;
    }

    function sideOverviewYaw(i) {
      if (i < 10) return 0;
      if (i < 20) return -Math.PI / 2;
      if (i < 30) return Math.PI;
      return Math.PI / 2;
    }

    function turnFocusPose(i) {
      const t = tileTransform(i);
      const y = tileViewYaw(i);
      return {
        yaw: y,
        pitch: 1.01,
        dist: 13.4,
        tx: clamp(t.x * 0.52, -3.5, 3.5),
        tz: clamp(t.z * 0.52, -3.5, 3.5),
      };
    }

    function tileShowcasePose(i, targetDist = 11.2) {
      const t = tileTransform(i);
      return {
        yaw: tileViewYaw(i),
        pitch: 0.96,
        dist: targetDist,
        tx: clamp(t.x * 0.72, -4.4, 4.4),
        tz: clamp(t.z * 0.72, -4.4, 4.4),
      };
    }

    function placeCamera() {
      pitch = clamp(pitch, 0.36, 1.52);
      dist = clamp(dist, 8.8, 31);
      tx = clamp(tx, -5.8, 5.8);
      tz = clamp(tz, -5.8, 5.8);
      if (camera === orthoCamera) {
        const aspect = (stage.clientWidth || 400) / (stage.clientHeight || 400);
        const halfHeight = dist * Math.tan(22 * Math.PI / 180) / Math.min(aspect, 1);
        camera.left = -halfHeight * aspect; camera.right = halfHeight * aspect;
        camera.top = halfHeight; camera.bottom = -halfHeight;
        camera.updateProjectionMatrix();
      }
      camera.position.set(
        tx + Math.sin(yaw) * dist * Math.cos(pitch),
        dist * Math.sin(pitch),
        tz + Math.cos(yaw) * dist * Math.cos(pitch)
      );
      camera.lookAt(tx, 0.0, tz);
    }

    function animateCameraTo(target, dur = 500) {
      const toYaw = target.yaw !== undefined ? yaw + angleDelta(yaw, target.yaw) : yaw;
      if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) {
        camLerp = null;
        yaw = toYaw; pitch = target.pitch ?? pitch; dist = target.dist ?? dist;
        tx = target.tx ?? tx; tz = target.tz ?? tz;
        dirty = true; kick();
        return;
      }
      camLerp = {
        start: performance.now(), dur,
        from: { yaw, pitch, dist, tx, tz },
        to: {
          yaw: toYaw,
          pitch: target.pitch ?? pitch,
          dist: target.dist ?? dist,
          tx: target.tx ?? tx,
          tz: target.tz ?? tz,
        },
      };
      kick();
    }

    function setOrthographic(on) {
      camera = on ? orthoCamera : perspectiveCamera;
      overheadMode = !!on;
      manualHold = true;
      resize();
      animateCameraTo(on ? TOP_3D : HOME, 480);
    }
    function resetCamera() {
      overheadMode = false;
      manualHold = false;
      animateCameraTo(HOME, 480);
    }
    function setOverhead(on) {
      overheadMode = !!on;
      manualHold = false;
      animateCameraTo(overheadMode ? TOP_3D : HOME, 480);
    }
    function setFollow(on) {
      followCam = !!on;
      manualHold = false;
      if (followCam) {
        overheadMode = false;
        if (currentTurnId) focusPlayer(currentTurnId, 12.2);
      }
    }
    function focusTile(tileIdx, targetDist = 11.4) {
      if (tileIdx < 0 || tileIdx >= 40) return;
      overheadMode = false;
      manualHold = false;
      triggerTileGlow(tileIdx, 0xffd76b, 0.95, false);
      animateCameraTo(tileShowcasePose(tileIdx, targetDist), 520);
    }
    function focusPlayer(playerId, targetDist = 11.6) {
      const tok = tokens.get(playerId);
      if (!tok || !tok.group.visible) return;
      overheadMode = false;
      manualHold = false;
      triggerTileGlow(tok.pos, tok.color, 1.15, false);
      animateCameraTo(tileShowcasePose(tok.pos, targetDist), 520);
    }
    function getCameraState() {
      return { yaw, pitch, dist, tx, tz, followCam, overheadMode, manualHold, projection: camera === orthoCamera ? 'orthographic' : 'perspective' };
    }

    const projVec = new T.Vector3();
    function projectWorld(wx, wy, wz) {
      placeCamera();
      camera.updateMatrixWorld();
      projVec.set(wx, wy, wz).project(camera);
      return {
        x: (projVec.x + 1) * 0.5,
        y: (1 - projVec.y) * 0.5,
        visible: projVec.z >= -1 && projVec.z <= 1,
      };
    }
    function projectTile(i) {
      const t = tileTransform(i);
      return projectWorld(t.x, 0.75, t.z);
    }
    function projectPlayer(playerId) {
      const tok = tokens.get(playerId);
      if (!tok) return { x: 0.5, y: 0.45, visible: true };
      return projectWorld(tok.group.position.x, tok.group.position.y + 0.85, tok.group.position.z);
    }

    function manualCamera() {
      if (followCam) onManualCamera?.();
      manualHold = true;
    }
    function pan(dx, dy) {
      manualCamera();
      camLerp = null;
      manualHold = true;
      const k = (dist / (stage.clientHeight || 420)) * 0.95;
      tx -= (Math.cos(yaw) * dx + Math.sin(yaw) * dy) * k;
      tz -= (-Math.sin(yaw) * dx + Math.cos(yaw) * dy) * k;
      dirty = true; kick();
    }
    function zoom(factor) {
      manualCamera();
      camLerp = null;
      manualHold = true;
      dist *= factor;
      dirty = true; kick();
    }

    function resize() {
      const w = stage.clientWidth || 400;
      const h = stage.clientHeight || 400;
      renderer.setSize(w, h, false);
      perspectiveCamera.aspect = w / h;
      // Keep the entire 3D board comfortably framed even on narrower mobile screens
      perspectiveCamera.fov = Math.max(36, (2 * Math.atan(Math.tan((22 * Math.PI) / 180) / Math.min(perspectiveCamera.aspect, 1.15)) * 180) / Math.PI);
      perspectiveCamera.updateProjectionMatrix();
      placeCamera();
      dirty = true;
      kick();
    }

    // ---------- Pointer Input: Orbit, Pan, Zoom, Hover & Click Picking ----------
    const ray = new T.Raycaster();
    const ptr = new T.Vector2();
    const touches = new Map();
    let down = null, pinch = null, lastTap = 0;
    const el = renderer.domElement;
    el.style.touchAction = 'none';

    const mid = () => {
      const [a, b] = [...touches.values()];
      return { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2, d: Math.hypot(a.x - b.x, a.y - b.y) || 1 };
    };

    function pickAt(clientX, clientY) {
      const rect = el.getBoundingClientRect();
      if (!rect.width || !rect.height) return null;
      ptr.set(((clientX - rect.left) / rect.width) * 2 - 1, -((clientY - rect.top) / rect.height) * 2 + 1);
      ray.setFromCamera(ptr, camera);
      const dieHits = ray.intersectObjects(diceMeshes, false);
      if (dieHits.length) return { type: 'die' };
      const tileHits = ray.intersectObjects(tileMeshes, false);
      if (tileHits.length) return { type: 'tile', index: tileHits[0].object.userData.tileIndex };
      return null;
    }

    const onPointerDown = (e) => {
      touches.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (touches.size === 2) { down = null; pinch = mid(); return; }
      down = {
        x: e.clientX, y: e.clientY, lx: e.clientX, ly: e.clientY,
        moved: false, pan: e.button === 2 || e.shiftKey,
      };
    };

    const onPointerMove = (e) => {
      if (touches.has(e.pointerId)) touches.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (pinch && touches.size === 2) {
        const m = mid();
        zoom(pinch.d / m.d);
        pan(m.x - pinch.x, m.y - pinch.y);
        pinch = m;
        return;
      }
      if (down) {
        if (Math.hypot(e.clientX - down.x, e.clientY - down.y) > 7) down.moved = true;
        if (!down.moved) return;
        const dx = e.clientX - down.lx, dy = e.clientY - down.ly;
        down.lx = e.clientX; down.ly = e.clientY;
        if (down.pan) return pan(dx, dy);
        manualCamera();
        camLerp = null;
        manualHold = true;
        yaw -= dx / 170;
        pitch += dy / 210;
        dirty = true; kick();
        return;
      }
      if (e.pointerType === 'mouse') {
        const hit = pickAt(e.clientX, e.clientY);
        const nextHover = hit?.type === 'tile' ? hit.index : -1;
        el.style.cursor = hit ? 'pointer' : 'grab';
        if (nextHover !== hoveredTile) {
          hoveredTile = nextHover;
          onHover?.(nextHover);
          dirty = true; kick();
        }
      }
    };

    const lift = (e) => {
      touches.delete(e.pointerId);
      if (touches.size < 2) pinch = null;
    };

    const onPointerUp = (e) => {
      lift(e);
      const d = down; down = null;
      if (!d || d.moved || d.pan) return;
      const now = performance.now();
      const hit = pickAt(e.clientX, e.clientY);
      if (!hit) {
        if (now - lastTap < 320) resetCamera();
        lastTap = now;
        return;
      }
      lastTap = 0;
      if (hit.type === 'die') {
        onRollClick?.();
      } else if (hit.type === 'tile') {
        selectedTile = hit.index;
        triggerTileGlow(hit.index, 0xffd76b, 0.55, false);
        onSelect?.(hit.index);
        dirty = true; kick();
      }
    };

    const onPointerCancel = (e) => { lift(e); down = null; };
    const onPointerLeave = () => { if (hoveredTile !== -1) { hoveredTile = -1; onHover?.(-1); dirty = true; kick(); } };
    const onContextMenu = (e) => e.preventDefault();
    const onWheel = (e) => {
      e.preventDefault();
      zoom(Math.exp(e.deltaY * (e.deltaMode ? 0.05 : 0.0014)));
    };

    el.addEventListener('pointerdown', onPointerDown);
    el.addEventListener('pointermove', onPointerMove);
    el.addEventListener('pointerup', onPointerUp);
    el.addEventListener('pointercancel', onPointerCancel);
    el.addEventListener('pointerleave', onPointerLeave);
    el.addEventListener('contextmenu', onContextMenu);
    el.addEventListener('wheel', onWheel, { passive: false });

    const ro = new ResizeObserver(resize);
    ro.observe(stage);

    // ---------- Animation Loop ----------
    let raf = 0, idleTimer = 0, dirty = true, needShadow = true, lastTime = performance.now();
    const tmpCol = new T.Color();

    function frameLoop(now) {
      raf = 0;
      if (stage.hidden || !stage.isConnected) return;
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;
      let keepGoing = false;
      let activeMotion = false;

      // 1. Camera interpolation
      if (camLerp) {
        const t = Math.min(1, (now - camLerp.start) / camLerp.dur);
        const e = 1 - Math.pow(1 - t, 3);
        yaw = camLerp.from.yaw + (camLerp.to.yaw - camLerp.from.yaw) * e;
        pitch = camLerp.from.pitch + (camLerp.to.pitch - camLerp.from.pitch) * e;
        dist = camLerp.from.dist + (camLerp.to.dist - camLerp.from.dist) * e;
        tx = camLerp.from.tx + (camLerp.to.tx - camLerp.from.tx) * e;
        tz = camLerp.from.tz + (camLerp.to.tz - camLerp.from.tz) * e;
        if (t >= 1) camLerp = null;
        dirty = true; keepGoing = true; activeMotion = true;
      }

      // 2. 3D Dice tumble & bounce physics
      if (diceAnim) {
        const t = Math.min(1, (now - diceAnim.start) / diceAnim.dur);
        const ease = 1 - Math.pow(1 - t, 2.5);
        // Parabolic arcs with two crisp damped bounces on the board surface
        let yLift = 0;
        if (t < 0.56) {
          const u = t / 0.56;
          yLift = Math.sin(u * Math.PI) * 2.55;
        } else if (t < 0.82) {
          const u = (t - 0.56) / 0.26;
          yLift = Math.sin(u * Math.PI) * 0.72;
        } else {
          const u = (t - 0.82) / 0.18;
          yLift = Math.sin(u * Math.PI) * 0.2;
        }
        for (const it of diceAnim.items) {
          it.mesh.position.set(
            it.sx + (it.ex - it.sx) * ease,
            0.34 + yLift,
            it.sz + (it.ez - it.sz) * ease
          );
          const rotEase = 1 - Math.pow(1 - t, 3.2);
          it.mesh.rotation.set(
            it.rx0 + (it.rx1 - it.rx0) * rotEase,
            it.ry0 + (it.ry1 - it.ry0) * rotEase,
            it.rz0 + (it.rz1 - it.rz0) * rotEase
          );
          if (t >= 0.56 && !it.sparked) {
            it.sparked = true;
            spawnSparks(it.ex, it.ez, 0xffe69a, 7);
          }
        }
        if (t >= 1) diceAnim = null;
        dirty = true; needShadow = true; keepGoing = true; activeMotion = true;
      }

      // 3. Token step-by-step hopping & step glow wave!
      let activeLightPos = null;
      let activeLightCol = 0xffd97d;
      let activeLightPow = 0;

      for (const [id, tok] of tokens) {
        if (tok.anim) {
          keepGoing = true;
          activeMotion = true;
          dirty = true;
          needShadow = true;
          const a = tok.anim;
          if (now >= a.startTime) {
            const elapsed = now - a.startTime;
            const idx = Math.floor(elapsed / a.stepDur);
            if (idx >= a.waypoints.length) {
              const last = a.waypoints[a.waypoints.length - 1];
              tok.group.position.set(last.x, 0.01, last.z);
              if (!a.litSteps.has(a.waypoints.length - 1)) {
                a.litSteps.add(a.waypoints.length - 1);
                triggerTileGlow(last.tile, tok.color, 1.45, true);
                onStep?.(last.tile, a.waypoints.length - 1, true);
              }
              if (followCam && !overheadMode && !manualHold) {
                animateCameraTo(tileShowcasePose(last.tile, 11.4), 520);
              }
              tok.anim = null;
            } else {
              const prevX = idx === 0 ? a.fromX : a.waypoints[idx - 1].x;
              const prevZ = idx === 0 ? a.fromZ : a.waypoints[idx - 1].z;
              const wp = a.waypoints[idx];
              const u = Math.min(1, (elapsed - idx * a.stepDur) / a.stepDur);
              const smoothU = u * u * (3 - 2 * u);
              const lift = Math.sin(u * Math.PI) * (wp.jump ? 1.55 : 0.65);
              const px = prevX + (wp.x - prevX) * smoothU;
              const pz = prevZ + (wp.z - prevZ) * smoothU;
              tok.group.position.set(px, 0.01 + lift, pz);
              // Face travel direction slightly
              if (Math.hypot(wp.x - prevX, wp.z - prevZ) > 0.05) {
                tok.group.rotation.y = Math.atan2(wp.x - prevX, wp.z - prevZ);
              }
              // Ignite the board position the moment the piece steps onto it!
              if (u >= 0.55 && !a.litSteps.has(idx)) {
                a.litSteps.add(idx);
                triggerTileGlow(wp.tile, tok.color, wp.isLast ? 1.45 : 1.15, wp.isLast);
                onStep?.(wp.tile, idx, wp.isLast);
              }
              activeLightPos = tok.group.position;
              activeLightCol = tok.color;
              activeLightPow = 1.4;
              if (followCam && !overheadMode && !manualHold) {
                camLerp = null;
                const ahead = a.waypoints[Math.min(idx + 1, a.waypoints.length - 1)] || wp;
                const wantYaw = tileViewYaw(ahead.tile);
                const wantTx = clamp(px * 0.72, -4.4, 4.4);
                const wantTz = clamp(pz * 0.72, -4.4, 4.4);
                const posK = 1 - Math.exp(-5.2 * dt);
                const rotK = 1 - Math.exp(-4.6 * dt);
                const zoomK = 1 - Math.exp(-3.4 * dt);
                tx += (wantTx - tx) * posK;
                tz += (wantTz - tz) * posK;
                yaw += angleDelta(yaw, wantYaw) * rotK;
                pitch += (0.96 - pitch) * rotK;
                dist += (12.4 - dist) * zoomK;
              }
            }
          }
        }
      }

      // Active turn token gentle pulse aura + floating golden diamond pointer (#513)
      const turnTok = currentTurnId ? tokens.get(currentTurnId) : null;
      if (turnTok && turnTok.group.visible) {
        turnAura.visible = true;
        const pulse = 0.96 + Math.sin(now * 0.004) * 0.14;
        turnAura.position.set(turnTok.group.position.x, 0.036, turnTok.group.position.z);
        turnAura.scale.setScalar(pulse);
        turnAuraMat.opacity = 0.36 + Math.sin(now * 0.004) * 0.14;

        turnPointer.visible = true;
        turnPointer.position.set(
          turnTok.group.position.x,
          turnTok.group.position.y + 1.08 + Math.sin(now * 0.0055) * 0.1,
          turnTok.group.position.z
        );
        turnPointer.rotation.y = now * 0.0022;

        if (!activeLightPos) {
          activeLightPos = turnTok.group.position;
          activeLightCol = turnTok.color;
          activeLightPow = 0.55 + Math.sin(now * 0.004) * 0.18;
        }
        keepGoing = true;
      } else {
        turnAura.visible = false;
        turnPointer.visible = false;
      }

      // Smoothly move dynamic point light
      if (activeLightPos) {
        stepLight.color.set(activeLightCol);
        stepLight.position.set(activeLightPos.x, activeLightPos.y + 1.15, activeLightPos.z);
        stepLight.intensity += (activeLightPow - stepLight.intensity) * Math.min(1, dt * 12);
      } else if (stepLight.intensity > 0.01) {
        stepLight.intensity = Math.max(0, stepLight.intensity - dt * 3);
        keepGoing = true; activeMotion = true; dirty = true;
      }

      // 4. Update tile glows, ripples, landing beams, selection & hover rings (balanced so text stays crisp #505)
      const pulseSoft = 0.72 + Math.sin(now * 0.0045) * 0.28;
      for (const rec of tileRecords) {
        const isSel = rec.i === selectedTile;
        const isLand = rec.i === landedTile;
        const isHov = rec.i === hoveredTile;

        if (rec.glow > 0) {
          rec.glow = Math.max(0, rec.glow - dt * 0.65);
          keepGoing = true; activeMotion = true; dirty = true;
        }
        if (rec.beamGlow > 0) {
          rec.beamGlow = Math.max(0, rec.beamGlow - dt * 0.65);
          keepGoing = true; activeMotion = true; dirty = true;
        }
        if (rec.rippleT < 1) {
          rec.rippleT = Math.min(1, rec.rippleT + dt * 1.55);
          rec.ripple.visible = true;
          const sc = 0.78 + rec.rippleT * 0.62;
          rec.ripple.scale.set(sc, 1, sc);
          rec.ripple.position.y = 0.045 + rec.rippleT * 0.22;
          rec.rippleMat.color.copy(rec.glowColor);
          rec.rippleMat.opacity = (1 - rec.rippleT) * 0.78;
          keepGoing = true; activeMotion = true; dirty = true;
        } else {
          rec.ripple.visible = false;
        }

        // Combined tile glow intensity (crisp rim frame + gentle surface tint so parchment text never washes out)
        const steady = isSel ? 0.56 * pulseSoft : isLand ? 0.38 * pulseSoft : isHov ? 0.3 : 0;
        const total = Math.max(rec.glow, steady);

        if (total > 0.01) {
          if (rec.glow >= steady) {
            tmpCol.copy(rec.glowColor);
          } else if (isSel) {
            tmpCol.set(0xffc93c);
          } else if (isLand) {
            tmpCol.set(0x3be89e);
          } else {
            tmpCol.set(0xffe699);
          }
          rec.topMat.emissive.copy(tmpCol);
          rec.topMat.emissiveIntensity = Math.min(0.24, total * 0.18);

          rec.sheen.visible = true;
          rec.sheenMat.color.copy(tmpCol);
          rec.sheenMat.opacity = Math.min(0.16, total * 0.13);

          rec.frame.visible = true;
          rec.frameMat.color.copy(tmpCol);
          rec.frameMat.opacity = Math.min(0.92, total * 0.88);

          rec.halo.visible = rec.glow > 0.06 || isLand;
          rec.haloMat.color.copy(tmpCol);
          rec.haloMat.opacity = Math.min(0.28, rec.glow * 0.22 + (isLand ? 0.09 * pulseSoft : 0));
          rec.halo.scale.setScalar((rec.i % 10 === 0 ? 2.0 : 1.65) * (0.9 + rec.glow * 0.25));
        } else {
          rec.topMat.emissiveIntensity = 0;
          rec.sheen.visible = false;
          rec.frame.visible = false;
          rec.halo.visible = false;
        }

        if (rec.beamGlow > 0.01) {
          rec.beam.visible = true;
          rec.beamMat.color.copy(rec.glowColor);
          rec.beamMat.opacity = rec.beamGlow * 0.34;
          rec.beam.scale.set(1 + (1 - rec.beamGlow) * 0.24, 0.75 + rec.beamGlow * 0.45, 1 + (1 - rec.beamGlow) * 0.24);
        } else {
          rec.beam.visible = false;
        }
      }

      // 5. Pop-in animations for newly built 3D houses & hotels
      for (let i = popAnims.length - 1; i >= 0; i--) {
        const p = popAnims[i];
        if (now < p.start) { keepGoing = true; continue; }
        const t = Math.min(1, (now - p.start) / p.dur);
        const s = t >= 1 ? 1 : 1 - Math.pow(2, -9 * t) * Math.cos(t * Math.PI * 2.5);
        p.mesh.scale.setScalar(Math.max(0.05, s));
        dirty = true; needShadow = true; keepGoing = true; activeMotion = true;
        if (t >= 1) popAnims.splice(i, 1);
      }

      // 6. Floating glow sparks & 3D rent/payment coin stream (#497, #517)
      for (let i = sparks.length - 1; i >= 0; i--) {
        const sp = sparks[i];
        sp.age += dt;
        const u = sp.age / sp.life;
        if (u >= 1) {
          boardGroup.remove(sp.sprite);
          sp.mat.dispose();
          sparks.splice(i, 1);
          continue;
        }
        sp.sprite.position.x += sp.vx * dt;
        sp.sprite.position.y += sp.vy * dt;
        sp.sprite.position.z += sp.vz * dt;
        sp.vy *= Math.pow(0.25, dt);
        sp.mat.opacity = (1 - u) * 0.85;
        dirty = true; keepGoing = true; activeMotion = true;
      }

      for (let i = coins.length - 1; i >= 0; i--) {
        const cn = coins[i];
        if (now < cn.start) { keepGoing = true; continue; }
        cn.mesh.visible = true;
        const u = Math.min(1, (now - cn.start) / cn.dur);
        const smooth = u * u * (3 - 2 * u);
        cn.mesh.position.set(
          cn.sx + (cn.ex - cn.sx) * smooth,
          0.32 + Math.sin(u * Math.PI) * cn.arcH,
          cn.sz + (cn.ez - cn.sz) * smooth
        );
        cn.mesh.rotation.set(u * cn.spin, u * cn.spin * 0.6, Math.PI / 2);
        dirty = true; keepGoing = true; activeMotion = true;
        if (u >= 1) {
          boardGroup.remove(cn.mesh);
          spawnSparks(cn.ex, cn.ez, 0xffe066, 3);
          coins.splice(i, 1);
        }
      }

      // 6.5 Animated 3D Chance / Community Chest card lift & flip toward active viewer (#512)
      if (cardAnim) {
        const t = Math.min(1, (now - cardAnim.start) / cardAnim.dur);
        const m = cardAnim.mesh;
        const faceYaw = yaw;
        const hoverX = tx * 0.55;
        const hoverZ = tz * 0.55;
        if (t < 0.28) {
          const u = t / 0.28;
          const e = 1 - Math.pow(1 - u, 3);
          m.position.set(
            cardAnim.sx + (hoverX - cardAnim.sx) * e,
            0.22 + e * 3.15,
            cardAnim.sz + (hoverZ - cardAnim.sz) * e
          );
          m.rotation.set(e * Math.PI * 0.72, Math.PI / 4 + angleDelta(Math.PI / 4, faceYaw) * e, 0);
          m.scale.setScalar(1 + e * 0.52);
        } else if (t < 0.84) {
          const bob = Math.sin((t - 0.28) * Math.PI * 3.5) * 0.08;
          m.position.set(hoverX, 3.37 + bob, hoverZ);
          m.rotation.set(Math.PI * 0.72, faceYaw + Math.sin((t - 0.28) * 3) * 0.06, 0);
          m.scale.setScalar(1.52);
        } else {
          const u = (t - 0.84) / 0.16;
          m.position.set(hoverX, 3.37 - u * 1.4, hoverZ);
          m.scale.setScalar(Math.max(0.01, 1.52 * (1 - u)));
        }
        dirty = true; needShadow = true; keepGoing = true; activeMotion = true;
        if (t >= 1) {
          boardGroup.remove(m);
          cardAnim.faceMat.dispose();
          cardAnim.faceTex.dispose();
          cardAnim = null;
        }
      }

      let renderMs = 0;
      if (dirty || keepGoing) {
        const t0 = performance.now();
        placeCamera();
        if (needShadow) { stg.relight(); needShadow = false; }
        if (activeMotion) renderer.render(scene, camera);
        else renderer.renderStill(scene, camera);
        dirty = false;
        renderMs = performance.now() - t0;
      }
      if (activeMotion) {
        if (renderMs > 40 && !idleTimer) {
          // On software/low-end WebGL, yield briefly so pointer & UI events stay responsive
          idleTimer = setTimeout(() => { idleTimer = 0; kick(); }, 28);
        } else {
          kick();
        }
      } else if (keepGoing && !idleTimer) {
        idleTimer = setTimeout(() => { idleTimer = 0; kick(); }, 180);
      }
    }

    function kick() {
      if (idleTimer) { clearTimeout(idleTimer); idleTimer = 0; }
      if (!raf) raf = requestAnimationFrame(frameLoop);
    }

    resize();

    function dispose() {
      if (raf) cancelAnimationFrame(raf);
      if (idleTimer) clearTimeout(idleTimer);
      raf = 0; idleTimer = 0;
      ro.disconnect();
      el.removeEventListener('pointerdown', onPointerDown);
      el.removeEventListener('pointermove', onPointerMove);
      el.removeEventListener('pointerup', onPointerUp);
      el.removeEventListener('pointercancel', onPointerCancel);
      el.removeEventListener('pointerleave', onPointerLeave);
      el.removeEventListener('contextmenu', onContextMenu);
      el.removeEventListener('wheel', onWheel);
      for (const sp of sparks) { boardGroup.remove(sp.sprite); sp.mat.dispose(); }
      sparks.length = 0;
      for (const cn of coins) { boardGroup.remove(cn.mesh); }
      coins.length = 0;
      for (const [, tok] of tokens) {
        if (tok.labelTex) tok.labelTex.dispose();
        if (tok.labelMat) tok.labelMat.dispose();
      }
      if (cardAnim) { boardGroup.remove(cardAnim.mesh); cardAnim.faceMat.dispose(); cardAnim.faceTex.dispose(); cardAnim = null; }
      for (const g of trackGeo) g.dispose();
      for (const m of trackMat) m.dispose();
      for (const tx of trackTex) tx.dispose();
      stg.dispose?.();
      renderer.dispose();
      el.remove();
    }

    return {
      sync,
      setSelected,
      resetCamera,
      setOverhead,
      setOrthographic,
      setFollow,
      focusPlayer,
      focusTile,
      getCameraState,
      drawCard3D,
      projectTile,
      projectPlayer,
      triggerTileGlow,
      triggerCoinStream,
      triggerRentBurst,
      triggerPurchaseCelebration,
      resize,
      dispose,
      TOKEN_NAMES,
    };
  }

  return { create, TOKEN_NAMES, SEAT_COLORS };
})();
