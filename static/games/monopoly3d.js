// Interactive Three.js 3D tabletop for Monopoly.
// Renders the mahogany-framed 40-space board, sculpted metallic tokens, 3D houses & hotels,
// physics-tumbled 3D dice, and luminous stepping/landing glow effects on board positions.
window.Monopoly3D = (() => {
  const GROUP_COLORS = {
    brown: '#8a3c16',
    lightblue: '#22a9e8',
    pink: '#dc2686',
    orange: '#f0670a',
    red: '#dc1e1e',
    yellow: '#f2be0a',
    green: '#0e9642',
    blue: '#1647d1',
    rail: '#1f2b36',
    utility: '#536c7a',
  };
  const usd = (n) => Number(n || 0).toLocaleString('en-US');
  const SEAT_COLORS = ['#eb2f2f', '#1592eb', '#eba60a', '#933ce6', '#12b568', '#eb3b8c'];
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
    // Street space: stand in the lower/outer open zone clear of the color band, buildings & street name
    const slots = [
      [0, 0.38],
      [-0.24, 0.34], [0.24, 0.34],
      [-0.24, 0.56], [0.24, 0.56],
      [0, 0.58],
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

  function paintTileTexture(T, sp, i, track, aniso = 8, texScale = 1) {
    const corner = i % 10 === 0;
    const lw = corner ? 512 : 384;
    const lh = 512;
    const cw = Math.round(lw * texScale);
    const ch = Math.round(lh * texScale);
    return makeCanvasTex(T, cw, ch, (g) => {
      g.save();
      if (texScale !== 1) g.scale(texScale, texScale);
      const w = lw, h = lh;
      // Rich warm matte parchment & fresh sage corners (no blown-out white glare)
      const grad = g.createLinearGradient(0, 0, w, h);
      grad.addColorStop(0, corner ? '#ccebc2' : '#f7f1dd');
      grad.addColorStop(1, corner ? '#a8d69c' : '#e8dec0');
      g.fillStyle = grad;
      g.fillRect(0, 0, w, h);

      // Bold crisp ink border separating every tile
      g.strokeStyle = '#0e1f18';
      g.lineWidth = 12;
      g.strokeRect(6, 6, w - 12, h - 12);

      if (i === 0) {
        // GO corner
        g.save();
        g.translate(w / 2, h / 2);
        g.rotate(-Math.PI / 4);
        g.fillStyle = '#0b1e16';
        g.font = '900 38px system-ui, sans-serif';
        g.textAlign = 'center';
        g.fillText('COLLECT $200', 0, -106);
        g.fillStyle = '#cc1b1b';
        g.font = '900 152px Georgia, serif';
        g.fillText('GO', 0, 30);
        // Classic bold arrow
        g.fillStyle = '#cc1b1b';
        g.fillRect(-114, 72, 168, 32);
        g.beginPath();
        g.moveTo(54, 42); g.lineTo(128, 88); g.lineTo(54, 134); g.closePath();
        g.fill();
        g.restore();
        return;
      }
      if (i === 10) {
        // Jail / Just Visiting corner: rich tangerine cell in upper-right
        g.fillStyle = '#f06b12';
        g.fillRect(w * 0.3, 12, w * 0.7 - 12, h * 0.7 - 12);
        g.strokeStyle = '#0e1f18';
        g.lineWidth = 9;
        g.strokeRect(w * 0.3, 12, w * 0.7 - 12, h * 0.7 - 12);
        // Cell window bars
        g.save();
        g.translate(w * 0.65, h * 0.35);
        g.rotate(-Math.PI / 4);
        g.fillStyle = '#f7f1dd';
        g.fillRect(-88, -88, 176, 176);
        g.strokeStyle = '#0c1814';
        g.lineWidth = 12;
        g.strokeRect(-88, -88, 176, 176);
        for (let b = -44; b <= 44; b += 44) {
          g.beginPath(); g.moveTo(b, -88); g.lineTo(b, 88); g.stroke();
        }
        g.fillStyle = '#0b1c14';
        g.font = '900 46px system-ui, sans-serif';
        g.textAlign = 'center';
        g.fillText('IN JAIL', 0, 136);
        g.restore();
        // Just visiting labels
        g.fillStyle = '#0b1e16';
        g.font = '900 44px system-ui, sans-serif';
        g.textAlign = 'center';
        g.fillText('VISITING', w * 0.62, h - 44);
        g.save();
        g.translate(68, h * 0.42);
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
        g.fillStyle = '#cc1b1b';
        g.font = '900 60px Georgia, serif';
        g.textAlign = 'center';
        g.fillText('FREE', 0, -96);
        g.fillText('PARKING', 0, 132);
        // High-contrast golden star emblem
        g.fillStyle = '#f0a500';
        g.beginPath();
        for (let k = 0; k < 10; k++) {
          const r = k % 2 === 0 ? 70 : 32;
          const a = (k * Math.PI) / 5 - Math.PI / 2;
          if (k === 0) g.moveTo(Math.cos(a) * r, Math.sin(a) * r + 8);
          else g.lineTo(Math.cos(a) * r, Math.sin(a) * r + 8);
        }
        g.closePath(); g.fill();
        g.strokeStyle = '#6b3e00'; g.lineWidth = 7; g.stroke();
        g.restore();
        return;
      }
      if (i === 30) {
        // Go to Jail
        g.save();
        g.translate(w / 2, h / 2);
        g.rotate(-3 * Math.PI / 4);
        g.fillStyle = '#0b1e16';
        g.font = '900 60px Georgia, serif';
        g.textAlign = 'center';
        g.fillText('GO TO', 0, -94);
        g.fillText('JAIL', 0, 132);
        g.fillStyle = '#164fc2';
        g.beginPath();
        g.arc(0, 10, 62, 0, Math.PI * 2);
        g.fill();
        g.strokeStyle = '#0b1e16'; g.lineWidth = 6; g.stroke();
        g.fillStyle = '#ffd93d';
        g.font = '900 72px system-ui, sans-serif';
        g.fillText('↘', 0, 34);
        g.restore();
        return;
      }

      // Street / Special space
      const hasColorBand = sp.group && sp.group !== 'rail' && sp.group !== 'utility';
      const bandH = 110;
      if (hasColorBand) {
        g.fillStyle = GROUP_COLORS[sp.group] || '#666';
        g.fillRect(12, 12, w - 24, bandH);
        const bg = g.createLinearGradient(0, 12, 0, 12 + bandH);
        bg.addColorStop(0, 'rgba(255,255,255,0.16)');
        bg.addColorStop(0.5, 'rgba(255,255,255,0)');
        bg.addColorStop(1, 'rgba(0,0,0,0.18)');
        g.fillStyle = bg;
        g.fillRect(12, 12, w - 24, bandH);
        g.strokeStyle = '#0e1f18';
        g.lineWidth = 8;
        g.beginPath(); g.moveTo(12, 12 + bandH); g.lineTo(w - 12, 12 + bandH); g.stroke();
      }

      // Crisp bold dark-ink Property Name (large & high-contrast for effortless reading at board distance)
      g.fillStyle = '#07140e';
      g.textAlign = 'center';
      let fontSize = 54;
      let lines = [];
      for (; fontSize >= 38; fontSize -= 2) {
        g.font = `900 ${fontSize}px system-ui, -apple-system, sans-serif`;
        lines = wrapLines(g, sp.name.toUpperCase(), w - 34, 3);
        const tooWide = lines.some((ln) => g.measureText(ln).width > w - 30);
        if (!tooWide) break;
      }
      const lineStep = fontSize + 8;
      const nameY = hasColorBand ? 186 : 86;
      lines.forEach((line, idx) => g.fillText(line, w / 2, nameY + idx * lineStep));

      // Center artwork for non-colored spaces
      if (!hasColorBand) {
        g.save();
        g.translate(w / 2, 296);
        if (sp.group === 'rail') {
          g.fillStyle = '#131d24';
          g.fillRect(-70, -28, 140, 56);
          g.fillRect(-56, -64, 48, 36);
          g.fillRect(26, -54, 30, 30);
          g.fillStyle = '#e0aa22';
          g.beginPath();
          g.arc(-40, 38, 18, 0, Math.PI * 2);
          g.arc(0, 38, 18, 0, Math.PI * 2);
          g.arc(40, 38, 18, 0, Math.PI * 2);
          g.fill();
        } else if (i === 12) {
          // Electric Company bulb
          g.fillStyle = '#f5bd00';
          g.beginPath(); g.arc(0, -16, 48, 0, Math.PI * 2); g.fill();
          g.strokeStyle = '#7a4d00'; g.lineWidth = 6; g.stroke();
          g.fillStyle = '#1f2d36';
          g.fillRect(-24, 30, 48, 26);
        } else if (i === 28) {
          // Water Works droplet
          g.fillStyle = '#1284cc';
          g.beginPath();
          g.moveTo(0, -64);
          g.quadraticCurveTo(56, 8, 44, 36);
          g.arc(0, 32, 44, 0.1, Math.PI - 0.1);
          g.quadraticCurveTo(-56, 8, 0, -64);
          g.fill();
          g.strokeStyle = '#094a78'; g.lineWidth = 5; g.stroke();
        } else if (i === 7 || i === 22 || i === 36) {
          // Chance ?
          g.fillStyle = i === 22 ? '#d61c1c' : '#e66000';
          g.font = '900 180px Georgia, serif';
          g.fillText('?', 0, 56);
        } else if (i === 2 || i === 17 || i === 33) {
          // Community Chest
          g.fillStyle = '#126e9e';
          g.fillRect(-62, -38, 124, 86);
          g.strokeStyle = '#093c59'; g.lineWidth = 6; g.strokeRect(-62, -38, 124, 86);
          g.fillStyle = '#f2b818';
          g.fillRect(-62, -8, 124, 16);
          g.fillRect(-14, -22, 28, 44);
        } else if (i === 4 || i === 38) {
          // Tax diamond
          g.fillStyle = '#203c54';
          g.beginPath();
          g.moveTo(0, -56); g.lineTo(54, 0); g.lineTo(0, 56); g.lineTo(-54, 0); g.closePath();
          g.fill();
          g.strokeStyle = '#e0a614'; g.lineWidth = 8; g.stroke();
        }
        g.restore();
      }

      // Bold Price / Tax footer pill raised clear of the outer ownership bar for effortless reading
      const footer = sp.price ? `$${usd(sp.price)}` : i === 4 ? 'PAY $200' : i === 38 ? 'PAY $100' : '';
      if (footer) {
        g.fillStyle = 'rgba(14, 38, 28, 0.15)';
        g.fillRect(24, h - 104, w - 48, 62);
        g.fillStyle = '#07140e';
        g.font = '900 48px system-ui, sans-serif';
        g.fillText(footer, w / 2, h - 57);
      }
      g.restore();
    }, track, aniso);
  }

  function paintCenterTexture(T, track) {
    return makeCanvasTex(T, 1024, 1024, (g, w, h) => {
      // Deep lush classic emerald tabletop felt (rich & crisp, never bleached white)
      const gr = g.createRadialGradient(w * 0.5, h * 0.45, 40, w * 0.5, h * 0.5, w * 0.7);
      gr.addColorStop(0, '#78c9a1');
      gr.addColorStop(0.55, '#47a379');
      gr.addColorStop(1, '#297a58');
      g.fillStyle = gr;
      g.fillRect(0, 0, w, h);

      // Subtle linen weave texture
      g.strokeStyle = 'rgba(255,255,255,0.08)';
      g.lineWidth = 2;
      for (let p = 0; p < w; p += 16) {
        g.beginPath(); g.moveTo(p, 0); g.lineTo(p, h); g.stroke();
        g.beginPath(); g.moveTo(0, p); g.lineTo(w, p); g.stroke();
      }

      // Decorative double frame border
      g.strokeStyle = '#102920';
      g.lineWidth = 12;
      g.strokeRect(20, 20, w - 40, h - 40);
      g.strokeStyle = '#e5b232';
      g.lineWidth = 5;
      g.strokeRect(38, 38, w - 76, h - 76);

      // Corner ornaments
      const corners = [[62, 62], [w - 62, 62], [62, h - 62], [w - 62, h - 62]];
      g.fillStyle = '#e5b232';
      for (const [cx, cy] of corners) {
        g.beginPath();
        g.moveTo(cx, cy - 16); g.lineTo(cx + 16, cy); g.lineTo(cx, cy + 16); g.lineTo(cx - 16, cy);
        g.closePath(); g.fill();
      }

      // Iconic tilted MONOPOLY banner in the middle
      g.save();
      g.translate(w / 2, h / 2);
      g.rotate(-Math.PI / 4);

      // Shadow under plaque
      g.fillStyle = 'rgba(8, 26, 18, 0.36)';
      g.fillRect(-298, -72, 608, 152);

      // Outer gold & dark rim
      g.fillStyle = '#10261d';
      g.fillRect(-308, -82, 616, 156);
      g.fillStyle = '#fae7b6';
      g.fillRect(-300, -74, 600, 140);

      // Deep ruby crimson banner fill
      const bg = g.createLinearGradient(0, -64, 0, 56);
      bg.addColorStop(0, '#d61c1c');
      bg.addColorStop(1, '#990e12');
      g.fillStyle = bg;
      g.fillRect(-290, -64, 580, 120);

      // Typography
      g.fillStyle = '#0d261b';
      g.font = '900 23px system-ui, sans-serif';
      g.textAlign = 'center';
      g.letterSpacing = '6px';
      g.fillText('THE CLASSIC GAME OF', 0, -104);
      g.fillText('BUY  ·  BUILD  ·  WIN', 0, 114);

      g.fillStyle = '#ffffff';
      g.shadowColor = 'rgba(0,0,0,0.45)';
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
        g.fillStyle = 'rgba(12, 34, 24, 0.6)';
        g.font = '800 18px system-ui, sans-serif';
        g.textAlign = 'center';
        g.fillText(label, 0, 6);
        g.restore();
      };
      drawDeckSlot(w * 0.25, h * 0.25, 'CHANCE', '#f2b824');
      drawDeckSlot(w * 0.75, h * 0.75, 'COMMUNITY CHEST', '#b8e8ff');
    }, track);
  }

  function paintWoodTexture(T, track) {
    return makeCanvasTex(T, 512, 512, (g, w, h) => {
      const gr = g.createLinearGradient(0, 0, w, h);
      gr.addColorStop(0, '#4a2312');
      gr.addColorStop(0.5, '#35170b');
      gr.addColorStop(1, '#240e06');
      g.fillStyle = gr;
      g.fillRect(0, 0, w, h);
      for (let i = 0; i < 90; i++) {
        g.strokeStyle = i % 2 ? 'rgba(120, 62, 28, 0.18)' : 'rgba(12, 4, 2, 0.24)';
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
        gr.addColorStop(0, '#f28705');
        gr.addColorStop(1, '#c43e00');
      } else {
        gr.addColorStop(0, '#1392cf');
        gr.addColorStop(1, '#0b4b7a');
      }
      g.fillStyle = gr;
      g.fillRect(0, 0, w, h);
      g.strokeStyle = '#fff5d6';
      g.lineWidth = 8;
      g.strokeRect(8, 8, w - 16, h - 16);
      g.strokeStyle = 'rgba(255,255,255,0.6)';
      g.lineWidth = 2;
      g.strokeRect(18, 18, w - 36, h - 36);
      g.fillStyle = '#fffdf4';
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
      g.fillStyle = '#e82626';
      g.fillRect(0, 0, w, h);
      // Warm lit golden Art Deco windows
      for (let row = 0; row < 3; row++) {
        for (let col = 0; col < 4; col++) {
          const x = 14 + col * 27;
          const y = 16 + row * 34;
          g.fillStyle = '#ffef9e';
          g.fillRect(x, y, 16, 20);
          g.strokeStyle = '#7a1310';
          g.lineWidth = 2;
          g.strokeRect(x, y, 16, 20);
        }
      }
    }, track);
  }

  function paintHouseFrontTex(T, track) {
    return makeCanvasTex(T, 128, 128, (g, w, h) => {
      g.fillStyle = '#18c964';
      g.fillRect(0, 0, w, h);
      // Two warm glowing cottage windows + door
      g.fillStyle = '#fff3ad';
      g.fillRect(16, 28, 30, 34);
      g.fillRect(82, 28, 30, 34);
      g.strokeStyle = '#0a6330';
      g.lineWidth = 4;
      g.strokeRect(16, 28, 30, 34);
      g.strokeRect(82, 28, 30, 34);
      // Door
      g.fillStyle = '#0e783a';
      g.fillRect(52, 62, 24, 62);
      g.fillStyle = '#ffdb66';
      g.beginPath(); g.arc(70, 94, 3.5, 0, Math.PI * 2); g.fill();
    }, track);
  }

  // Sculpted gleaming chrome 3D tokens for seats 0..5
  function buildTokenMesh(T, seat, colorHex, trackGeo, trackMat) {
    const group = new T.Group();
    const keepG = (g) => { trackGeo.push(g); return g; };
    const keepM = (m) => { trackMat.push(m); return m; };

    const metal = keepM(new T.MeshStandardMaterial({
      color: 0xf7fbff, metalness: 0.96, roughness: 0.08, envMapIntensity: 1.4,
    }));
    const satinMetal = keepM(new T.MeshStandardMaterial({
      color: 0xdbe5ee, metalness: 0.88, roughness: 0.22, envMapIntensity: 1.25,
    }));
    const darkMetal = keepM(new T.MeshStandardMaterial({
      color: 0x222c34, metalness: 0.82, roughness: 0.24, envMapIntensity: 1.15,
    }));
    const gold = keepM(new T.MeshStandardMaterial({
      color: 0xffd768, metalness: 0.92, roughness: 0.14, envMapIntensity: 1.35,
    }));
    const ruby = keepM(new T.MeshStandardMaterial({
      color: 0xe6293c, metalness: 0.3, roughness: 0.14, emissive: 0x6b0b16, emissiveIntensity: 0.3,
    }));
    const accent = keepM(new T.MeshStandardMaterial({
      color: colorHex, metalness: 0.35, roughness: 0.24, envMapIntensity: 0.95,
      emissive: colorHex, emissiveIntensity: 0.2,
    }));

    // Stepped glossy seat-colored metallic coin pedestal with double brass bezel (#530)
    const body = new T.Group();
    body.scale.setScalar(1.26);
    group.add(body);

    const base = new T.Mesh(keepG(new T.CylinderGeometry(0.245, 0.275, 0.058, 18)), accent);
    base.position.y = 0.029; base.castShadow = true; base.receiveShadow = true;
    const baseStep = new T.Mesh(keepG(new T.CylinderGeometry(0.215, 0.232, 0.022, 18)), satinMetal);
    baseStep.position.y = 0.066;
    const baseRim = new T.Mesh(keepG(new T.TorusGeometry(0.26, 0.018, 6, 18)), gold);
    baseRim.rotation.x = Math.PI / 2; baseRim.position.y = 0.058;
    const innerRim = new T.Mesh(keepG(new T.TorusGeometry(0.215, 0.01, 5, 18)), gold);
    innerRim.rotation.x = Math.PI / 2; innerRim.position.y = 0.077;
    body.add(base, baseStep, baseRim, innerRim);

    const fig = new T.Group();
    fig.position.y = 0.078;
    body.add(fig);

    const add = (geo, mat, x, y, z, rx = 0, ry = 0, rz = 0, shadow = false) => {
      const m = new T.Mesh(keepG(geo), mat);
      m.position.set(x, y, z);
      m.rotation.set(rx, ry, rz);
      m.castShadow = shadow;
      fig.add(m);
      return m;
    };

    const kind = seat % 6;
    if (kind === 0) {
      // Detailed Classic Top Hat: curled brim, concave tapered crown, silk ribbon with brass buckle & gold plume
      add(new T.CylinderGeometry(0.225, 0.232, 0.028, 18), metal, 0, 0.016, 0, 0, 0, 0, true);
      add(new T.TorusGeometry(0.222, 0.02, 6, 18), metal, 0, 0.03, 0, Math.PI / 2);
      add(new T.TorusGeometry(0.226, 0.008, 5, 18), gold, 0, 0.038, 0, Math.PI / 2);
      add(new T.CylinderGeometry(0.132, 0.145, 0.16, 18), metal, 0, 0.11, 0, 0, 0, 0, true);
      add(new T.CylinderGeometry(0.172, 0.132, 0.20, 18), metal, 0, 0.28, 0, 0, 0, 0, true);
      add(new T.TorusGeometry(0.168, 0.014, 6, 18), gold, 0, 0.38, 0, Math.PI / 2);
      add(new T.CylinderGeometry(0.142, 0.146, 0.075, 18), accent, 0, 0.076, 0);
      add(new T.BoxGeometry(0.062, 0.056, 0.022), gold, 0, 0.076, 0.142);
      add(new T.BoxGeometry(0.036, 0.032, 0.026), accent, 0, 0.076, 0.143);
      add(new T.ConeGeometry(0.028, 0.16, 6), gold, 0.135, 0.18, 0.05, 0.15, 0, -0.32);
    } else if (kind === 1) {
      // Detailed Vintage Grand Prix Roadster: torpedo body, radiator grille, headlights, cockpit, exhaust & spoked wheels
      add(new T.BoxGeometry(0.42, 0.095, 0.19), metal, 0, 0.105, 0, 0, 0, 0, true);
      add(new T.CylinderGeometry(0.078, 0.095, 0.22, 12), metal, 0.15, 0.118, 0, 0, 0, Math.PI / 2, true);
      add(new T.CylinderGeometry(0.072, 0.072, 0.024, 12), gold, 0.26, 0.118, 0, 0, 0, Math.PI / 2);
      add(new T.SphereGeometry(0.034, 8, 8), satinMetal, -0.21, 0.12, 0);
      add(new T.BoxGeometry(0.17, 0.085, 0.165), accent, -0.05, 0.175, 0, 0, 0, 0, true);
      add(new T.CylinderGeometry(0.055, 0.055, 0.04, 10), darkMetal, -0.04, 0.195, 0);
      add(new T.TorusGeometry(0.032, 0.007, 5, 10), gold, 0.03, 0.225, 0, 0.4, Math.PI / 2, 0);
      add(new T.BoxGeometry(0.018, 0.085, 0.155), gold, 0.055, 0.225, 0, 0, 0, -0.35);
      add(new T.CylinderGeometry(0.024, 0.022, 0.036, 8), gold, 0.22, 0.135, -0.085, 0, 0, Math.PI / 2);
      add(new T.CylinderGeometry(0.024, 0.022, 0.036, 8), gold, 0.22, 0.135, 0.085, 0, 0, Math.PI / 2);
      add(new T.CylinderGeometry(0.014, 0.014, 0.30, 6), satinMetal, -0.02, 0.09, 0.105, 0, 0, Math.PI / 2);
      for (const wx of [-0.145, 0.145]) {
        for (const wz of [-0.115, 0.115]) {
          add(new T.CylinderGeometry(0.068, 0.068, 0.042, 12), darkMetal, wx, 0.068, wz, Math.PI / 2);
          add(new T.CylinderGeometry(0.028, 0.028, 0.048, 8), gold, wx, 0.068, wz, Math.PI / 2);
        }
      }
    } else if (kind === 2) {
      // Detailed Classic Battleship: flared armored hull, waterline stripe, twin-barrel fore & aft turrets, bridge, mast & stacks
      const hull = new T.Shape();
      hull.moveTo(-0.25, -0.072);
      hull.lineTo(0.11, -0.09);
      hull.lineTo(0.275, 0);
      hull.lineTo(0.11, 0.09);
      hull.lineTo(-0.25, 0.072);
      hull.closePath();
      const hg = new T.ExtrudeGeometry(hull, { depth: 0.105, bevelEnabled: true, bevelThickness: 0.014, bevelSize: 0.012, bevelSegments: 1 });
      hg.rotateX(-Math.PI / 2);
      add(hg, metal, 0, 0.018, 0, 0, 0, 0, true);
      add(new T.BoxGeometry(0.36, 0.022, 0.175), accent, -0.04, 0.024, 0);
      add(new T.BoxGeometry(0.16, 0.095, 0.11), satinMetal, -0.01, 0.16, 0, 0, 0, 0, true);
      add(new T.BoxGeometry(0.095, 0.085, 0.09), accent, 0.0, 0.245, 0, 0, 0, 0, true);
      add(new T.BoxGeometry(0.06, 0.045, 0.06), gold, 0.01, 0.305, 0);
      add(new T.CylinderGeometry(0.008, 0.012, 0.14, 6), gold, 0.01, 0.38, 0);
      add(new T.BoxGeometry(0.01, 0.01, 0.10), gold, 0.01, 0.40, 0);
      for (const sx of [-0.075, -0.125]) {
        add(new T.CylinderGeometry(0.022, 0.025, 0.13, 8), satinMetal, sx, 0.23, 0, 0, 0, 0.12);
        add(new T.CylinderGeometry(0.024, 0.024, 0.026, 8), darkMetal, sx - 0.006, 0.29, 0, 0, 0, 0.12);
      }
      for (const [tx, dir] of [[0.125, 1], [-0.185, -1]]) {
        add(new T.CylinderGeometry(0.036, 0.042, 0.046, 10), gold, tx, 0.145, 0);
        add(new T.CylinderGeometry(0.007, 0.007, 0.11, 6), darkMetal, tx + dir * 0.05, 0.155, -0.014, 0, 0, -dir * Math.PI / 2.15);
        add(new T.CylinderGeometry(0.007, 0.007, 0.11, 6), darkMetal, tx + dir * 0.05, 0.155, 0.014, 0, 0, -dir * Math.PI / 2.15);
      }
    } else if (kind === 3) {
      // Detailed Scottie Dog: sculpted torso, 4 legs, snout, shiny nose, eyes, collar with gold tag, perky ears & tail
      add(new T.BoxGeometry(0.28, 0.145, 0.125), metal, -0.02, 0.165, 0, 0, 0, 0, true);
      add(new T.SphereGeometry(0.074, 10, 8), satinMetal, 0.08, 0.175, 0);
      add(new T.SphereGeometry(0.068, 10, 8), satinMetal, -0.12, 0.165, 0);
      for (const lx of [-0.11, 0.08]) {
        for (const lz of [-0.044, 0.044]) {
          add(new T.CylinderGeometry(0.025, 0.023, 0.125, 8), metal, lx, 0.065, lz);
        }
      }
      add(new T.BoxGeometry(0.115, 0.12, 0.115), metal, 0.12, 0.285, 0, 0, 0, 0, true);
      add(new T.BoxGeometry(0.115, 0.08, 0.09), satinMetal, 0.195, 0.265, 0);
      add(new T.SphereGeometry(0.022, 6, 6), darkMetal, 0.252, 0.285, 0);
      add(new T.SphereGeometry(0.013, 6, 6), darkMetal, 0.172, 0.315, -0.042);
      add(new T.SphereGeometry(0.013, 6, 6), darkMetal, 0.172, 0.315, 0.042);
      add(new T.BoxGeometry(0.052, 0.036, 0.135), accent, 0.09, 0.215, 0);
      add(new T.CylinderGeometry(0.022, 0.022, 0.008, 8), gold, 0.13, 0.185, 0, Math.PI / 2, 0, Math.PI / 2);
      add(new T.ConeGeometry(0.028, 0.085, 4), metal, 0.115, 0.382, -0.038);
      add(new T.ConeGeometry(0.028, 0.085, 4), metal, 0.115, 0.382, 0.038);
      add(new T.ConeGeometry(0.028, 0.125, 6), metal, -0.165, 0.27, 0, 0, 0, 0.32);
    } else if (kind === 4) {
      // Detailed Classic Sewing Thimble: tapered fluted body, beaded rim, gold filigree rings & embossed dimple dome
      add(new T.CylinderGeometry(0.112, 0.162, 0.33, 18), metal, 0, 0.175, 0, 0, 0, 0, true);
      add(new T.SphereGeometry(0.112, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2), satinMetal, 0, 0.34, 0, 0, 0, 0, true);
      add(new T.TorusGeometry(0.164, 0.022, 6, 18), gold, 0, 0.024, 0, Math.PI / 2);
      add(new T.TorusGeometry(0.148, 0.016, 6, 18), accent, 0, 0.095, 0, Math.PI / 2);
      add(new T.TorusGeometry(0.134, 0.012, 5, 18), gold, 0, 0.17, 0, Math.PI / 2);
      add(new T.TorusGeometry(0.122, 0.01, 5, 18), gold, 0, 0.255, 0, Math.PI / 2);
      for (let k = 0; k < 6; k++) {
        const a = (k / 6) * Math.PI * 2;
        add(new T.SphereGeometry(0.016, 6, 6), gold, Math.cos(a) * 0.122, 0.295, Math.sin(a) * 0.122);
      }
      add(new T.SphereGeometry(0.024, 8, 8), gold, 0, 0.455, 0);
    } else {
      // Detailed Sovereign Royal Crown: jeweled gold circlet, velvet cap, 6 arched prongs with ruby/chrome gems & sovereign orb/cross
      add(new T.CylinderGeometry(0.195, 0.148, 0.19, 18), gold, 0, 0.105, 0, 0, 0, 0, true);
      add(new T.SphereGeometry(0.148, 14, 10, 0, Math.PI * 2, 0, Math.PI / 2), accent, 0, 0.16, 0, 0, 0, 0, true);
      add(new T.TorusGeometry(0.152, 0.02, 6, 18), metal, 0, 0.028, 0, Math.PI / 2);
      add(new T.TorusGeometry(0.184, 0.014, 5, 18), gold, 0, 0.185, 0, Math.PI / 2);
      for (let k = 0; k < 6; k++) {
        const a = (k / 6) * Math.PI * 2;
        const px = Math.cos(a) * 0.18, pz = Math.sin(a) * 0.18;
        add(new T.ConeGeometry(0.034, 0.105, 5), gold, px, 0.245, pz);
        add(new T.SphereGeometry(0.022, 7, 7), k % 2 ? metal : ruby, px, 0.305, pz);
      }
      add(new T.SphereGeometry(0.036, 8, 8), gold, 0, 0.335, 0);
      add(new T.BoxGeometry(0.016, 0.062, 0.016), gold, 0, 0.395, 0);
      add(new T.BoxGeometry(0.044, 0.016, 0.016), gold, 0, 0.404, 0);
    }

    return group;
  }

  function create(stage, spaces, { onSelect, onHold, onPlayerSelect, onHover, onRollClick, onStep, onLost, onManualCamera }) {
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
    const tileTexScale = gfx === 'low' ? 0.72 : 1.25;
    const maxAniso = gfx === 'low' ? 2 : Math.min(gfx === 'medium' ? 8 : 16, renderer.capabilities?.getMaxAnisotropy?.() || 8);
    const stg = GL3.stage(renderer, scene, {
      exposure: 0.9,
      still: true,
      hemi: [0xfffbf2, 0x162922, 0.38],
      key: { color: 0xffffff, i: 0.78, pos: [-7, 22, 9], area: 12.5, near: 2, far: 45 },
      env: { walls: 0x152724, lamp: 0xffffff, glow: 2.2, accent: 0xf0c85a, floor: 0x0e1d1b },
    });

    // Gentle opposite fill light so all four sides stay crisp without washing out dark ink
    const rimLight = new T.DirectionalLight(0xfff0d8, 0.22);
    rimLight.position.set(11, 14, -11);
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

    // Soft dark ground contact shadow texture so hopping tokens show unmistakable height above the board
    const shadowTex = makeCanvasTex(T, 128, 128, (g, w, h) => {
      const gr = g.createRadialGradient(w / 2, h / 2, 4, w / 2, h / 2, w / 2);
      gr.addColorStop(0, 'rgba(5, 16, 12, 0.72)');
      gr.addColorStop(0.55, 'rgba(5, 16, 12, 0.36)');
      gr.addColorStop(1, 'rgba(5, 16, 12, 0)');
      g.fillStyle = gr;
      g.fillRect(0, 0, w, h);
    }, trackTex);
    const shadowDiscGeo = keepG(new T.PlaneGeometry(0.84, 0.84));
    shadowDiscGeo.rotateX(-Math.PI / 2);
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

    // ---------- Board plinth: rich matte mahogany wood + brushed brass trim ----------
    const woodTex = paintWoodTexture(T, trackTex);
    const woodMat = keepM(new T.MeshStandardMaterial({ map: woodTex, roughness: 0.78, metalness: 0.04, envMapIntensity: 0.12 }));
    const goldTrimMat = keepM(new T.MeshStandardMaterial({ color: 0xd9b35c, roughness: 0.48, metalness: 0.58, envMapIntensity: 0.65 }));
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
    // A small brass gateway on the outer rim marks GO without covering its tile.
    const goGate = new T.Group();
    const gatePostGeo = keepG(new T.BoxGeometry(0.055, 0.30, 0.07));
    for (const x of [-0.35, 0.35]) {
      const post = new T.Mesh(gatePostGeo, goldTrimMat);
      post.position.set(x, 0.15, 0); post.castShadow = true; goGate.add(post);
    }
    const gateTop = new T.Mesh(keepG(new T.BoxGeometry(0.76, 0.07, 0.07)), goldTrimMat);
    gateTop.position.y = 0.32; gateTop.castShadow = true; goGate.add(gateTop);
    const goTile = tileTransform(0);
    goGate.position.set(goTile.x, 0.03, 6.26);
    boardGroup.add(goGate);

    // ---------- Center Courtyard + 3D Stacked Card Decks ----------
    const centerTex = paintCenterTexture(T, trackTex);
    const centerPlane = new T.Mesh(
      keepG(new T.BoxGeometry(9.0, 0.08, 9.0)),
      keepM(new T.MeshStandardMaterial({ map: centerTex, roughness: 0.97, metalness: 0.0, envMapIntensity: 0.03 }))
    );
    centerPlane.position.y = -0.04;
    centerPlane.receiveShadow = true;
    boardGroup.add(centerPlane);

    // 3D Chance & Community Chest stacked decks + animated drawn card
    const deckMats = {};
    const cardEdgeMat = keepM(new T.MeshStandardMaterial({ color: 0xefe5c8, roughness: 0.92, metalness: 0.0, envMapIntensity: 0.05 }));
    const cardGeo = keepG(new T.BoxGeometry(1.84, 0.024, 1.21));
    const deckPedestalGeo = keepG(new T.BoxGeometry(2.04, 0.055, 1.41));

    function addCardDeck(kind, x, z) {
      const deck = new T.Group();
      deck.position.set(x, 0.0, z);
      deck.rotation.y = Math.PI / 4;
      const pedestal = new T.Mesh(deckPedestalGeo, goldTrimMat);
      pedestal.position.y = 0.027;
      pedestal.receiveShadow = true;
      deck.add(pedestal);
      const topTex = paintDeckTexture(T, kind, trackTex);
      const topMat = keepM(new T.MeshStandardMaterial({ map: topTex, roughness: 0.9, metalness: 0.0, envMapIntensity: 0.05 }));
      deckMats[kind] = topMat;
      const stack = new T.Mesh(
        keepG(new T.BoxGeometry(1.85, 0.19, 1.22)),
        [cardEdgeMat, cardEdgeMat, topMat, cardEdgeMat, cardEdgeMat, cardEdgeMat]
      );
      stack.position.y = 0.15;
      stack.castShadow = true; stack.receiveShadow = true;
      deck.add(stack);
      // Slight angled top card resting organically on top of the deck
      const topCard = new T.Mesh(
        cardGeo,
        [cardEdgeMat, cardEdgeMat, topMat, cardEdgeMat, cardEdgeMat, cardEdgeMat]
      );
      topCard.position.set(0.02, 0.254, -0.015);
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
      const faceMat = new T.MeshStandardMaterial({ map: faceTex, roughness: 0.88, metalness: 0.0, envMapIntensity: 0.06 });
      const backMat = deckMats[isChance ? 'chance' : 'chest'] || cardEdgeMat;
      // BoxGeometry: +Y (2) is back initially facing up; -Y (3) is face revealed when flipped 180°
      const mesh = new T.Mesh(cardGeo, [cardEdgeMat, cardEdgeMat, backMat, faceMat, cardEdgeMat, cardEdgeMat]);
      mesh.userData.drawnCard = true;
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
    const ownerBaseGeo = keepG(new T.BoxGeometry(0.86, 0.032, 0.07));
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
        map: tex, roughness: 0.96, metalness: 0.0, envMapIntensity: 0.03,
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

      // Subtle 3D raised color bar on street properties for tactile depth & rich matte enamel colour
      if (!t.corner && sp.group && sp.group !== 'rail' && sp.group !== 'utility') {
        const bar = new T.Mesh(
          keepG(new T.BoxGeometry(t.w - 0.06, 0.026, 0.31)),
          keepM(new T.MeshStandardMaterial({
            color: GROUP_COLORS[sp.group], roughness: 0.74, metalness: 0.0, envMapIntensity: 0.08,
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
      ownerBar.position.set(0, 0.018, t.d / 2 - 0.045);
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
      mortgageBar.position.set(0, 0.23, 0.18);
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
    const houseWallMat = keepM(new T.MeshStandardMaterial({ color: 0x12b053, roughness: 0.58, metalness: 0.02, envMapIntensity: 0.14 }));
    const houseFrontMat = keepM(new T.MeshStandardMaterial({ map: houseFrontTex, roughness: 0.58, metalness: 0.02, envMapIntensity: 0.14 }));
    const houseRoofMat = keepM(new T.MeshStandardMaterial({ color: 0x0a7838, roughness: 0.62, metalness: 0.02, envMapIntensity: 0.14 }));
    const houseChimneyMat = keepM(new T.MeshStandardMaterial({ color: 0x8f3024, roughness: 0.72, metalness: 0.0, envMapIntensity: 0.1 }));
    const hotelWallMat = keepM(new T.MeshStandardMaterial({ color: 0xde1f1f, roughness: 0.52, metalness: 0.04, envMapIntensity: 0.16 }));
    const hotelFrontMat = keepM(new T.MeshStandardMaterial({ map: hotelWinTex, roughness: 0.52, metalness: 0.04, envMapIntensity: 0.16 }));
    const hotelRoofMat = keepM(new T.MeshStandardMaterial({ color: 0x961212, roughness: 0.58, metalness: 0.06, envMapIntensity: 0.16 }));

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
    const popAnims = [], sellAnims = [];

    function syncTileBuildings(rec, count, animate) {
      if (rec.buildingCount === count) return;
      const prev = rec.buildingCount;
      rec.buildingCount = count;
      const oldBuildings = [...rec.buildingsGroup.children];
      for (let i = popAnims.length - 1; i >= 0; i--) if (oldBuildings.includes(popAnims[i].mesh)) popAnims.splice(i, 1);
      while (rec.buildingsGroup.children.length) {
        rec.buildingsGroup.remove(rec.buildingsGroup.children[0]);
      }
      if (animate && count < prev) {
        const sold = prev >= 5 ? oldBuildings : oldBuildings.slice(count);
        for (const mesh of sold) {
          rec.holder.add(mesh);
          sellAnims.push({ mesh, start: performance.now(), dur: 360, scale: mesh.scale.x });
        }
      }
      if (!count) return;
      const zBand = -D / 2 + 0.185;
      if (count >= 5) {
        const hotel = makeHotelMesh();
        hotel.userData.buildingTile = rec.i;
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
          h.userData.buildingTile = rec.i;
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
      roughness: 0.52, metalness: 0.0, envMapIntensity: 0.18,
    })));
    const FACE_ROT = {
      1: [0, 0],
      2: [-Math.PI / 2, 0],
      3: [0, Math.PI / 2],
      4: [0, -Math.PI / 2],
      5: [Math.PI / 2, 0],
      6: [Math.PI, 0],
    };

    const DIE_HALF = 0.34;
    const DIE_RADIUS = 0.10;
    const DIE_CORE = DIE_HALF - DIE_RADIUS;
    const DIE_FACE_NORMALS = [
      [3, new T.Vector3(1, 0, 0)],
      [4, new T.Vector3(-1, 0, 0)],
      [1, new T.Vector3(0, 1, 0)],
      [6, new T.Vector3(0, -1, 0)],
      [2, new T.Vector3(0, 0, 1)],
      [5, new T.Vector3(0, 0, -1)],
    ];
    const tmpDieVec = new T.Vector3();
    const tmpDieQuat = new T.Quaternion();
    const tmpDieQuat2 = new T.Quaternion();

    function dieSupportY(q) {
      // Exact minimum-Y support height of the rotated rounded cube so edges/corners roll over the felt without clipping
      const x = q.x, y = q.y, z = q.z, w = q.w;
      const r10 = 2 * (x * y + z * w);
      const r11 = 1 - 2 * (x * x + z * z);
      const r12 = 2 * (y * z - x * w);
      return DIE_CORE * (Math.abs(r10) + Math.abs(r11) + Math.abs(r12)) + DIE_RADIUS;
    }

    function dieTopFace(q) {
      let best = 1, bestY = -2;
      for (const [face, n] of DIE_FACE_NORMALS) {
        tmpDieVec.copy(n).applyQuaternion(q);
        if (tmpDieVec.y > bestY) { bestY = tmpDieVec.y; best = face; }
      }
      return best;
    }

    const diceMeshes = [];
    const diceStates = [
      { x: -0.62, z: 1.38, spinY: 0.25, val: 1 },
      { x: 0.62, z: 1.12, spinY: -0.35, val: 1 },
    ];
    for (let d = 0; d < 2; d++) {
      const m = new T.Mesh(diceGeo, dieFaceMats);
      m.rotation.order = 'YXZ';
      m.castShadow = true; m.receiveShadow = true;
      m.userData.isDie = true;
      const st = diceStates[d];
      const [rx, rz] = FACE_ROT[st.val];
      m.position.set(st.x, DIE_HALF, st.z);
      m.quaternion.setFromEuler(new T.Euler(rx, st.spinY, rz, 'YXZ'));
      boardGroup.add(m);
      diceMeshes.push(m);
    }
    let diceAnim = null;

    function rollDice3D(values) {
      const now = performance.now();
      // Pick well-separated landing points inside the open center felt (clear of Chance & Community Chest stacks)
      const t0 = { x: -0.58 + (Math.random() - 0.5) * 0.48, z: 1.25 + (Math.random() - 0.5) * 0.52 };
      const t1 = { x: 0.68 + (Math.random() - 0.5) * 0.48, z: 0.72 + (Math.random() - 0.5) * 0.56 };
      if (Math.hypot(t1.x - t0.x, t1.z - t0.z) < 1.22) {
        t1.x = t0.x + 1.26;
      }
      const targets = [t0, t1];
      // Launch across the open emerald diagonal (bottom-left -> center) so dice genuinely throw, bounce & roll (#526)
      const starts = [
        { x: -2.85 + (Math.random() - 0.5) * 0.35, z: 2.55 + (Math.random() - 0.5) * 0.35 },
        { x: -1.75 + (Math.random() - 0.5) * 0.35, z: 3.15 + (Math.random() - 0.5) * 0.35 },
      ];
      diceAnim = {
        items: values.slice(0, 2).map((val, idx) => {
          const v = Math.max(1, Math.min(6, val || 1));
          const [tx, tz] = FACE_ROT[v];
          const mesh = diceMeshes[idx];
          const spinEnd = (Math.random() - 0.5) * 1.4;
          diceStates[idx].spinY = spinEnd;
          diceStates[idx].val = v;
          const qEnd = new T.Quaternion().setFromEuler(new T.Euler(tx, spinEnd, tz, 'YXZ'));

          const sx = starts[idx].x, sz = starts[idx].z;
          const ex = targets[idx].x, ez = targets[idx].z;
          const dx = ex - sx, dz = ez - sz;
          const len = Math.hypot(dx, dz) || 1;
          // Slight lateral deflection after the first bounce for organic tabletop scatter
          const sideSign = idx === 0 ? -1 : 1;
          const deflect = (0.28 + Math.random() * 0.22) * sideSign;
          const mx = sx + dx * 0.56 + (-dz / len) * deflect;
          const mz = sz + dz * 0.56 + (dx / len) * deflect;

          // Final roll direction into the landing spot -> horizontal roll axis perpendicular to motion
          const rdx = ex - mx, rdz = ez - mz;
          const rLen = Math.hypot(rdx, rdz) || 1;
          const rollAxis = new T.Vector3(rdz / rLen, 0, -rdx / rLen).normalize();
          const wobbleAxis = new T.Vector3(rdx / rLen, 0, rdz / rLen).normalize();
          // Ground roll-over phase (Phase 3): 1.25–1.65 half-turns across edges/faces on the felt
          const rollAngle3 = (1.25 + Math.random() * 0.4) * Math.PI;
          const qAtBounce2 = new T.Quaternion().setFromAxisAngle(rollAxis, -rollAngle3).multiply(qEnd);

          // First bounce tumble (Phase 2): oblique axis with yaw spin
          const tumbleAxis2 = new T.Vector3(
            rollAxis.x + (Math.random() - 0.5) * 0.55,
            (idx === 0 ? 0.42 : -0.46) + (Math.random() - 0.5) * 0.2,
            rollAxis.z + (Math.random() - 0.5) * 0.55
          ).normalize();
          const angle2 = (1.7 + Math.random() * 0.55) * Math.PI;
          const qAtBounce1 = new T.Quaternion().setFromAxisAngle(tumbleAxis2, -angle2).multiply(qAtBounce2);

          // Initial airborne throw tumble (Phase 1): fast multi-axis spin
          const tumbleAxis1 = new T.Vector3(
            rollAxis.x + (Math.random() - 0.5) * 0.9,
            (idx === 0 ? -0.65 : 0.68) + (Math.random() - 0.5) * 0.3,
            rollAxis.z + (Math.random() - 0.5) * 0.9
          ).normalize();
          const angle1 = (2.8 + Math.random() * 0.9) * Math.PI;

          return {
            mesh,
            start: now + idx * 55,
            dur: 940 + idx * 45,
            sx, sz, mx, mz, ex, ez,
            peak1: 1.95 + Math.random() * 0.32,
            peak2: 0.58 + Math.random() * 0.14,
            peak3: 0.16 + Math.random() * 0.05,
            rollAxis, wobbleAxis, tumbleAxis1, tumbleAxis2,
            rollAngle3, angle2, angle1,
            qEnd, qAtBounce2, qAtBounce1,
            sparked1: false,
            sparked2: false,
            done: false,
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
        diceStates[idx].val = v;
        diceMeshes[idx].position.y = DIE_HALF;
        diceMeshes[idx].quaternion.setFromEuler(new T.Euler(rx, diceStates[idx].spinY, rz, 'YXZ'));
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

    // ---------- 3D Victory Crown & Golden Spotlight for End-Game Celebration (#531) ----------
    const victoryGroup = new T.Group();
    victoryGroup.visible = false;
    const vicGoldMat = keepM(new T.MeshStandardMaterial({
      color: 0xffdf68, metalness: 0.9, roughness: 0.16,
      emissive: 0xd69614, emissiveIntensity: 0.45,
    }));
    const vicBeamMat = keepM(new T.MeshBasicMaterial({
      map: beamTex, color: 0xffe27a, transparent: true, opacity: 0.52,
      blending: T.AdditiveBlending, depthWrite: false, side: T.DoubleSide,
    }));
    const vicRingMat = keepM(new T.MeshBasicMaterial({
      color: 0xffdf68, transparent: true, opacity: 0.85, depthWrite: false,
    }));
    const vicBeam = new T.Mesh(keepG(new T.CylinderGeometry(0.55, 0.95, 3.6, 28, 1, true)), vicBeamMat);
    vicBeam.position.y = 1.8;
    const vicRing = new T.Mesh(keepG(new T.RingGeometry(0.56, 0.72, 32)), vicRingMat);
    vicRing.rotation.x = -Math.PI / 2;
    vicRing.position.y = 0.045;
    const vicCrown = new T.Group();
    vicCrown.position.y = 1.52;
    const vicBand = new T.Mesh(keepG(new T.CylinderGeometry(0.32, 0.25, 0.22, 24)), vicGoldMat);
    vicCrown.add(vicBand);
    for (let k = 0; k < 6; k++) {
      const a = (k / 6) * Math.PI * 2;
      const tip = new T.Mesh(keepG(new T.ConeGeometry(0.065, 0.16, 6)), vicGoldMat);
      tip.position.set(Math.cos(a) * 0.28, 0.17, Math.sin(a) * 0.28);
      vicCrown.add(tip);
    }
    victoryGroup.add(vicBeam, vicRing, vicCrown);
    boardGroup.add(victoryGroup);
    let victoryState = null;

    function triggerWinCelebration(winnerId, ownedIndices = []) {
      const tok = winnerId ? tokens.get(winnerId) : null;
      if (!tok) return;
      const wx = tok.group.position.x, wz = tok.group.position.z;
      victoryGroup.visible = true;
      victoryGroup.position.set(wx, 0, wz);
      victoryState = { winnerId, start: performance.now(), lastBurst: 0, wx, wz };
      // Light up winner's token tile & sweep golden celebratory glow across all properties they conquered (#531)
      triggerTileGlow(tok.pos, 0xffd15c, 1.5, true);
      ownedIndices.forEach((idx, k) => {
        setTimeout(() => {
          if (victoryState) triggerTileGlow(idx, 0xffdf68, 1.25, k < 4);
        }, Math.min(1800, k * 90));
      });
      spawnSparks(wx, wz, 0xffd75e, 28);
      spawnSparks(wx, wz, tok.color, 20);
      triggerCoinStream(null, winnerId, 14);
      // Showcase the victorious player's piece prominently on the board
      ensurePerspective();
      overheadMode = false;
      animateCameraTo(tileCloseupPose(tok.pos, 10.2), 680);
      dirty = true;
      kick();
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
      sp.position.set(0, 0.96, 0);
      sp.scale.set(1.04, 0.29, 1);
      sp.renderOrder = 20;
      return { sp, tex, mat };
    }

    let selectedTile = 0;
    let landedTile = -1;
    let hoveredTile = -1;
    let currentTurnId = null;
    let lastAnimatedMoveId = null;
    let pendingTurnFocusId = null;
    let lastStage = null;
    let lastAuctionProp = null;
    let showOwners = false;
    const groupHighlight = new Set();
    const whiteColor = new T.Color(0xffffff);
    const ownerTintColor = new T.Color();

    function isReducedMotion() {
      return !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches || document.body.classList.contains('calm');
    }

    function anyTokenAnimating() {
      for (const [, tok] of tokens) if (tok.anim) return true;
      return false;
    }

    function buildHopWaypoints(path, seat, restPt) {
      const hops = [];
      for (const seg of path) {
        const fwd = (seg.to - seg.from + 40) % 40;
        const back = (seg.from - seg.to + 40) % 40;
        if (fwd === 0 && !seg.jump) continue;
        if (seg.jump && back > 0 && back <= 4) {
          // "Go back three spaces" hops cleanly backward property-by-property
          for (let k = 1; k <= back; k++) {
            hops.push({ tile: (seg.from - k + 40) % 40, jump: false });
          }
        } else if (seg.jump || fwd > 12) {
          hops.push({ tile: seg.to, jump: true });
        } else {
          for (let k = 1; k <= fwd; k++) {
            hops.push({ tile: (seg.from + k) % 40, jump: false });
          }
        }
      }
      return hops.map((h, idx) => {
        const isLast = idx === hops.length - 1;
        const pt = isLast ? restPt : seatWorldPoint(h.tile, seat, false, 1, 0);
        return { x: pt.x, z: pt.z, tile: h.tile, jump: h.jump, isLast };
      });
    }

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

    let shadowStateKey = null, lastState = null;
    function sync(state, opts = {}) {
      lastState = state;
      // Only changes to shadow-casting geometry need a new shadow map; UI-only
      // renders and selection updates can reuse the existing map.
      const nextShadowKey = JSON.stringify([
        state.seats.map((id) => [id, state.players[id]?.position, state.players[id]?.jail, state.players[id]?.out]),
        state.spaces.map((sp) => [sp.owner, sp.mortgaged, sp.buildings]),
        state.dice,
      ]);
      if (nextShadowKey !== shadowStateKey || opts.newRoll) needShadow = true;
      shadowStateKey = nextShadowKey;
      currentTurnId = opts.turnId || null;
      selectedTile = opts.selected ?? selectedTile;
      landedTile = state.move ? state.move.to : -1;
      const namesMap = opts.names || {};
      const reduced = isReducedMotion();
      const moveId = state.move?.id;
      const moveMatchesRoll = moveId == null || state.rollId == null || moveId === state.rollId;
      const isFreshMove = !opts.initial && !!state.move && moveMatchesRoll && (
        !!opts.newRoll || (moveId != null && moveId !== lastAnimatedMoveId)
      );
      if (opts.initial) {
        lastAnimatedMoveId = moveId ?? null;
      }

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
          rec.ownerFrameMat.opacity = showOwners ? 1.0 : 0.8;
          rec.ownerBarMat.color.set(seatCol);
          rec.ownerBarMat.emissive.set(seatCol);
          rec.ownerBarMat.emissiveIntensity = showOwners ? 0.85 : 0.25;
        } else {
          rec.ownerBar.visible = false;
          rec.ownerFrame.visible = false;
        }
        rec.mortgageBar.visible = !!sp.mortgaged;
        if (showOwners && ownerSeat >= 0) {
          ownerTintColor.set(SEAT_COLORS[ownerSeat % SEAT_COLORS.length]);
          rec.topMat.color.copy(whiteColor).lerp(ownerTintColor, sp.mortgaged ? 0.26 : 0.42);
        } else {
          rec.topMat.color.setHex(sp.mortgaged ? 0xa5a096 : 0xffffff);
        }
        syncTileBuildings(rec, sp.buildings || 0, !opts.initial && !reduced);
      }

      // 2. Dice roll or instant placement
      if (opts.newRoll && !reduced) {
        rollDice3D(state.dice);
      } else if (opts.initial || opts.newRoll) {
        setDiceInstant(state.dice);
      }

      // 3. Create / update 3D tokens and animate hopping along path (#510, #523)
      const buckets = layoutRestingTokens(state);
      const activeIds = new Set(state.seats);
      for (const [id, tok] of tokens) {
        if (!activeIds.has(id)) {
          boardGroup.remove(tok.group);
          if (tok.shadow) boardGroup.remove(tok.shadow);
          if (tok.shadowMat) tok.shadowMat.dispose();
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
          const shadowMat = new T.MeshBasicMaterial({ map: shadowTex, transparent: true, opacity: 0.58, depthWrite: false });
          const shadow = new T.Mesh(shadowDiscGeo, shadowMat);
          shadow.position.set(restPt.x, 0.026, restPt.z);
          boardGroup.add(shadow);
          tok = { seat, group, shadow, shadowMat, pos: p.position, inJail: !!p.jail, color: colorHex, anim: null, label: '', labelSprite: null, labelTex: null, labelMat: null };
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

        if (tok.labelSprite) {
          tok.labelSprite.position.y = 0.96 + (bucket.length > 1 ? (occIdx % 3) * 0.28 : 0);
        }

        // Hide bankrupt players
        tok.group.visible = !p.out;
        if (tok.shadow) tok.shadow.visible = !p.out;

        // Always animate property-to-property hopping so piece movement along the board is always unmistakable
        if (isFreshMove && state.move.player === id) {
          // Anchor explicitly at move.from so the piece NEVER flickers at destination or launches mid-air (#510, #523)
          const startTile = typeof state.move.from === 'number' ? state.move.from : tok.pos;
          if (tok.anim || tok.pos !== startTile) {
            const startPt = seatWorldPoint(startTile, seat, !!tok.inJail, 1, 0);
            tok.group.position.set(startPt.x, 0.01, startPt.z);
            if (tok.shadow) tok.shadow.position.set(startPt.x, 0.026, startPt.z);
            tok.group.rotation.x = 0;
            tok.group.rotation.z = 0;
          }
          const path = state.move.path || [{ from: startTile, to: p.position, jump: false }];
          const waypoints = buildHopWaypoints(path, seat, restPt);
          if (waypoints.length) {
            const startDelay = reduced ? 60 : 680; // let dice roll, bounce & tumble onto their numbers first (#526)
            const stepDur = waypoints.length > 8 ? 190 : 230;
            tok.anim = {
              startTime: performance.now() + startDelay,
              stepDur,
              fromX: tok.group.position.x,
              fromZ: tok.group.position.z,
              stepIndex: -1,
              waypoints,
              litSteps: new Set(),
            };
          } else {
            tok.anim = null;
            tok.group.position.set(restPt.x, 0.01, restPt.z);
            if (tok.shadow) tok.shadow.position.set(restPt.x, 0.026, restPt.z);
            tok.group.scale.set(1, 1, 1);
            triggerTileGlow(p.position, colorHex, 1.0, true);
          }
          tok.pos = p.position;
          tok.inJail = !!p.jail;
        } else if (!opts.initial && !tok.anim && tok.pos !== p.position) {
          // Fallback animation if a token changed position outside a matched rollId
          const waypoints = buildHopWaypoints([{ from: tok.pos, to: p.position, jump: false }], seat, restPt);
          if (waypoints.length) {
            const stepDur = waypoints.length > 8 ? 190 : 230;
            tok.anim = {
              startTime: performance.now(),
              stepDur,
              fromX: tok.group.position.x,
              fromZ: tok.group.position.z,
              stepIndex: -1,
              waypoints,
              litSteps: new Set(),
            };
          } else {
            tok.group.position.set(restPt.x, 0.01, restPt.z);
            if (tok.shadow) tok.shadow.position.set(restPt.x, 0.026, restPt.z);
            tok.group.scale.set(1, 1, 1);
          }
          tok.pos = p.position;
          tok.inJail = !!p.jail;
        } else if (!tok.anim) {
          tok.group.position.set(restPt.x, 0.01, restPt.z);
          if (tok.shadow) {
            tok.shadow.position.set(restPt.x, 0.026, restPt.z);
            tok.shadow.scale.setScalar(1);
            tok.shadowMat.opacity = 0.58;
          }
          tok.group.rotation.x = 0;
          tok.group.rotation.z = 0;
          tok.group.scale.set(1, 1, 1);
          tok.pos = p.position;
          tok.inJail = !!p.jail;
        }
      });

      if (isFreshMove && moveId != null) {
        lastAnimatedMoveId = moveId;
      }

      // Turn aura & beacon color + calm, readability-first camera choreography
      const prevTurn = prevTurnId;
      const prevStage = lastStage;
      const prevAuctionProp = lastAuctionProp;
      lastStage = state.stage || null;
      lastAuctionProp = state.auction ? state.auction.property : null;
      const turnSeat = state.seats.indexOf(currentTurnId);
      if (turnSeat >= 0) {
        const seatCol = SEAT_COLORS[turnSeat % SEAT_COLORS.length];
        turnAuraMat.color.set(seatCol);
        turnPointerMat.emissive.set(seatCol);
      }

      if (state.stage === 'auction' && state.auction && state.auction.property != null &&
          (prevStage !== 'auction' || prevAuctionProp !== state.auction.property)) {
        if (followCam && !overheadMode && !manualHold) {
          animateCameraTo(tileCloseupPose(state.auction.property, 10.8), 520);
        }
      } else if ((opts.newRoll || isFreshMove) && !opts.initial) {
        pendingTurnFocusId = null;
        if (followCam && !overheadMode && !manualHold) {
          const moverId = (isFreshMove ? state.move?.player : null) || currentTurnId;
          const mover = moverId ? tokens.get(moverId) : null;
          if (mover?.anim) {
            // Keep camera calm & side-aligned during the dice tumble so the board stays steady until hopping starts
            const firstTile = mover.anim.waypoints[0]?.tile ?? mover.pos;
            const startYaw = sideOverviewYaw(firstTile);
            if (Math.abs(angleDelta(yaw, startYaw)) > 0.25 || dist < 15.5) {
              animateCameraTo({
                yaw: startYaw,
                pitch: 1.06,
                dist: 18.0,
                tx: Math.sin(startYaw) * 0.45,
                tz: Math.cos(startYaw) * 0.45,
              }, 380);
            }
          } else if (mover) {
            const pose = (state.stage === 'buy' || state.stage === 'auction')
              ? tileCloseupPose(mover.pos, 10.6)
              : landingContextPose(mover.pos);
            animateCameraTo(pose, 480);
          }
        }
      } else if (currentTurnId && currentTurnId !== prevTurn && state.stage === 'roll') {
        if (followCam && !overheadMode && !manualHold) {
          if (anyTokenAnimating()) {
            pendingTurnFocusId = currentTurnId;
          } else {
            const nextTok = tokens.get(currentTurnId);
            if (nextTok) {
              animateCameraTo(turnFocusPose(nextTok.pos), opts.initial ? 600 : 560);
            }
          }
        }
      }
      prevTurnId = currentTurnId;

      dirty = true;
      kick();
    }

    function setSelected(idx) {
      selectedTile = idx;
      dirty = true;
      kick();
    }

    function setGroupHighlight(indices) {
      groupHighlight.clear();
      if (indices) {
        for (const idx of indices) groupHighlight.add(idx);
      }
      dirty = true;
      kick();
    }

    function setShowOwners(on) {
      showOwners = !!on;
      if (lastState) {
        for (let i = 0; i < 40; i++) {
          const sp = lastState.spaces[i];
          const rec = tileRecords[i];
          const ownerSeat = sp?.owner ? lastState.seats.indexOf(sp.owner) : -1;
          if (ownerSeat >= 0) {
            const seatCol = SEAT_COLORS[ownerSeat % SEAT_COLORS.length];
            rec.ownerFrameMat.opacity = showOwners ? 1.0 : 0.8;
            rec.ownerBarMat.emissiveIntensity = showOwners ? 0.85 : 0.25;
            if (showOwners) {
              ownerTintColor.set(seatCol);
              rec.topMat.color.copy(whiteColor).lerp(ownerTintColor, sp.mortgaged ? 0.26 : 0.42);
            } else {
              rec.topMat.color.setHex(sp.mortgaged ? 0xa5a096 : 0xffffff);
            }
          } else {
            rec.topMat.color.setHex(sp?.mortgaged ? 0xa5a096 : 0xffffff);
          }
        }
      }
      dirty = true;
      kick();
    }

    // ---------- Intelligent Orbit Camera: Readable Close-Ups, Cursor Zoom & Map Pan ----------
    const HOME = { yaw: 0.0, pitch: 1.10, dist: 19.6, tx: 0, tz: 0.22 };
    const TOP_3D = { yaw: 0.0, pitch: 1.49, dist: 20.0, tx: 0, tz: 0.0 };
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
      const y = sideOverviewYaw(i);
      return {
        yaw: y,
        pitch: 1.06,
        dist: 18.2,
        tx: clamp(t.x * 0.28, -2.0, 2.0),
        tz: clamp(t.z * 0.28, -2.0, 2.0),
      };
    }

    function tileCloseupPose(i, targetDist = 9.2) {
      const t = tileTransform(i);
      return {
        yaw: tileViewYaw(i),
        pitch: 0.88,
        dist: targetDist,
        tx: clamp(t.x * 0.82, -4.7, 4.7),
        tz: clamp(t.z * 0.82, -4.7, 4.7),
      };
    }

    function landingContextPose(i) {
      const t = tileTransform(i);
      return {
        yaw: tileViewYaw(i),
        pitch: 1.00,
        dist: 13.6,
        tx: clamp(t.x * 0.56, -3.4, 3.4),
        tz: clamp(t.z * 0.56, -3.4, 3.4),
      };
    }

    function placeCamera() {
      pitch = clamp(pitch, 0.36, 1.52);
      dist = clamp(dist, 7.2, 33);
      tx = clamp(tx, -5.8, 5.8);
      tz = clamp(tz, -5.8, 5.8);
      if (camera === orthoCamera) {
        const aspect = (stage.clientWidth || 400) / (stage.clientHeight || 400);
        // Match perspective 36° FOV (18° half-angle) so Top-Down fills the stage cleanly without shrinking (#527)
        const halfHeight = dist * Math.tan(18 * Math.PI / 180) / Math.min(aspect, 1);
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
      if (isReducedMotion()) {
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

    function rotateBy(dYaw, dPitch = 0) {
      manualCamera();
      if (dPitch) overheadMode = false;
      const baseYaw = camLerp ? camLerp.to.yaw : yaw;
      const basePitch = camLerp ? camLerp.to.pitch : pitch;
      const nextYaw = baseYaw + dYaw;
      const nextPitch = clamp(basePitch + dPitch, 0.42, 1.5);
      if (isReducedMotion()) {
        camLerp = null;
        yaw = nextYaw;
        pitch = nextPitch;
        dirty = true; kick();
        return;
      }
      camLerp = {
        start: performance.now(),
        dur: 170,
        from: { yaw, pitch, dist, tx, tz },
        to: { yaw: nextYaw, pitch: nextPitch, dist, tx, tz },
      };
      dirty = true; kick();
    }

    // Snap smoothly to the next cardinal 90° board side and emphasize its row of properties (#534)
    function rotateSide(dir) {
      manualCamera();
      const step = Math.PI / 2;
      const baseYaw = camLerp ? camLerp.to.yaw : yaw;
      const targetYaw = Math.round(baseYaw / step) * step + (dir >= 0 ? step : -step);
      if (camera === orthoCamera) {
        animateCameraTo({ yaw: targetYaw }, 280);
      } else {
        const curDist = camLerp ? camLerp.to.dist : dist;
        animateCameraTo({
          yaw: targetYaw,
          pitch: 0.96,
          dist: Math.min(curDist, 14.8),
          tx: Math.sin(targetYaw) * 2.15,
          tz: Math.cos(targetYaw) * 2.15,
        }, 320);
      }
    }

    function zoomBy(factor) {
      manualCamera();
      const baseDist = camLerp ? camLerp.to.dist : dist;
      const nextDist = clamp(baseDist * factor, 5.0, 33);
      const nextTx = factor > 1 && nextDist > 16 ? tx * 0.72 : tx;
      const nextTz = factor > 1 && nextDist > 16 ? tz * 0.72 : tz;
      animateCameraTo({ dist: nextDist, tx: nextTx, tz: nextTz }, 200);
    }

    function ensurePerspective() {
      if (camera === orthoCamera) {
        camera = perspectiveCamera;
        resize();
      }
    }
    function setOrthographic(on) {
      camera = on ? orthoCamera : perspectiveCamera;
      overheadMode = !!on;
      manualHold = true;
      resize();
      animateCameraTo(on ? { ...TOP_3D, yaw: Math.round(yaw / (Math.PI / 2)) * (Math.PI / 2) } : HOME, 420);
    }
    function resetCamera() {
      ensurePerspective();
      overheadMode = false;
      manualHold = false;
      animateCameraTo(HOME, 440);
    }
    function setOverhead(on) {
      if (!on) ensurePerspective();
      overheadMode = !!on;
      manualHold = false;
      animateCameraTo(overheadMode ? TOP_3D : HOME, 440);
    }
    function setFollow(on) {
      followCam = !!on;
      manualHold = false;
      if (followCam) {
        ensurePerspective();
        overheadMode = false;
        if (currentTurnId) {
          const tok = tokens.get(currentTurnId);
          if (tok) animateCameraTo(turnFocusPose(tok.pos), 460);
        }
      }
    }
    function focusTile(tileIdx, targetDist = 7.4) {
      if (tileIdx < 0 || tileIdx >= 40) return;
      ensurePerspective();
      overheadMode = false;
      manualHold = false;
      triggerTileGlow(tileIdx, 0xffd76b, 0.95, false);
      animateCameraTo(tileCloseupPose(tileIdx, targetDist), 480);
    }
    function focusPlayer(playerId, targetDist = 7.2) {
      const tok = tokens.get(playerId);
      if (!tok || !tok.group.visible) return;
      ensurePerspective();
      overheadMode = false;
      manualHold = false;
      triggerTileGlow(tok.pos, tok.color, 1.15, false);
      animateCameraTo(tileCloseupPose(tok.pos, targetDist), 480);
    }
    function getCameraState() {
      return { yaw, pitch, dist, tx, tz, followCam, overheadMode, manualHold, projection: camera === orthoCamera ? 'orthographic' : 'perspective' };
    }
    function getDiceState() {
      return diceMeshes.map((m) => ({
        animating: !!diceAnim,
        x: m.position.x,
        y: m.position.y,
        z: m.position.z,
        supportY: dieSupportY(m.quaternion),
        topFace: dieTopFace(m.quaternion),
        qx: m.quaternion.x,
        qy: m.quaternion.y,
        qz: m.quaternion.z,
        qw: m.quaternion.w,
      }));
    }
    function getTokenState(playerId) {
      const tok = tokens.get(playerId);
      if (!tok) return null;
      return {
        pos: tok.pos,
        x: tok.group.position.x,
        y: tok.group.position.y,
        z: tok.group.position.z,
        yaw: tok.group.rotation.y,
        animating: !!tok.anim,
      };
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

    const groundPlane = new T.Plane(new T.Vector3(0, 1, 0), 0);
    const groundHit = new T.Vector3();

    function boardPointAt(clientX, clientY) {
      const rect = el.getBoundingClientRect();
      if (!rect.width || !rect.height) return null;
      placeCamera();
      camera.updateMatrixWorld();
      ptr.set(((clientX - rect.left) / rect.width) * 2 - 1, -((clientY - rect.top) / rect.height) * 2 + 1);
      ray.setFromCamera(ptr, camera);
      return ray.ray.intersectPlane(groundPlane, groundHit) ? { x: groundHit.x, z: groundHit.z } : null;
    }

    function manualCamera() {
      if (followCam) onManualCamera?.();
      manualHold = true;
    }
    function pan(dx, dy) {
      manualCamera();
      camLerp = null;
      manualHold = true;
      const h = stage.clientHeight || 420;
      let k;
      if (camera === orthoCamera) {
        const aspect = (stage.clientWidth || 400) / h;
        const halfHeight = dist * Math.tan(18 * Math.PI / 180) / Math.min(aspect, 1);
        k = (2 * halfHeight) / h;
      } else {
        k = (dist / h) * 0.95;
      }
      tx -= (Math.cos(yaw) * dx + Math.sin(yaw) * dy) * k;
      tz -= (-Math.sin(yaw) * dx + Math.cos(yaw) * dy) * k;
      dirty = true; kick();
    }
    function zoom(factor, clientX, clientY) {
      manualCamera();
      camLerp = null;
      manualHold = true;
      const prevDist = dist;
      dist = clamp(dist * factor, 7.2, 33);
      if (factor < 1 && clientX != null && clientY != null) {
        // Cursor-anchored zoom: pull camera focus toward the property under the pointer
        const pt = boardPointAt(clientX, clientY);
        if (pt && Math.abs(pt.x) <= 6.8 && Math.abs(pt.z) <= 6.8) {
          const pull = clamp((1 - dist / prevDist) * 0.95, 0, 0.35);
          tx += (pt.x - tx) * pull;
          tz += (pt.z - tz) * pull;
        }
      } else if (factor > 1 && dist > 16) {
        // Gently re-center toward full board as the player zooms back out
        const recenter = clamp((dist - 16) / 14, 0, 0.25);
        tx *= (1 - recenter);
        tz *= (1 - recenter);
      }
      dirty = true; kick();
    }

    function resize() {
      const w = stage.clientWidth || 400;
      const h = stage.clientHeight || 400;
      renderer.setSize(w, h, false);
      perspectiveCamera.aspect = w / h;
      // Keep the entire 3D board big and legible even on narrow portrait phones (#532)
      perspectiveCamera.fov = Math.max(36, (2 * Math.atan(Math.tan((18.8 * Math.PI) / 180) / Math.min(perspectiveCamera.aspect, 1.05)) * 180) / Math.PI);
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
      const hits = [];
      for (const hit of ray.intersectObjects(diceMeshes, false)) hits.push({ distance: hit.distance, type: 'die' });
      for (const [id, tok] of tokens) {
        if (!tok.group.visible) continue;
        for (const hit of ray.intersectObject(tok.group, true)) {
          if (hit.object.isMesh && hit.object.visible) hits.push({ distance: hit.distance, type: 'player', id });
        }
      }
      for (const hit of ray.intersectObjects(tileMeshes, false)) hits.push({ distance: hit.distance, type: 'tile', index: hit.object.userData.tileIndex });
      return hits.sort((a, b) => a.distance - b.distance)[0] || null;
    }

    let holdTimer = 0;
    const cancelHold = () => { clearTimeout(holdTimer); holdTimer = 0; };
    const onPointerDown = (e) => {
      cancelHold();
      touches.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (touches.size === 2) { down = null; pinch = mid(); return; }
      down = {
        x: e.clientX, y: e.clientY, lx: e.clientX, ly: e.clientY,
        moved: false, pan: e.button === 2 || e.shiftKey, button: e.button,
      };
      if (!down.pan && e.button === 0) {
        const hit = pickAt(e.clientX, e.clientY);
        if (hit?.type === 'tile') {
          const gesture = down;
          holdTimer = setTimeout(() => {
            holdTimer = 0;
            if (down !== gesture || gesture.moved || touches.size !== 1) return;
            gesture.held = true;
            onHold?.(hit.index);
          }, 550);
        }
      }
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
        if (Math.hypot(e.clientX - down.x, e.clientY - down.y) > 7) { down.moved = true; cancelHold(); }
        if (!down.moved) return;
        const dx = e.clientX - down.lx, dy = e.clientY - down.ly;
        down.lx = e.clientX; down.ly = e.clientY;
        if (down.pan || camera === orthoCamera) return pan(dx, dy);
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
      cancelHold();
      lift(e);
      const d = down; down = null;
      if (!d || d.moved || d.held) return;
      if (d.button === 2) {
        const hit = pickAt(e.clientX, e.clientY);
        if (hit?.type === 'tile') {
          selectedTile = hit.index;
          triggerTileGlow(hit.index, 0xffd76b, 0.55, false);
          onHold?.(hit.index);
          dirty = true; kick();
        }
        return;
      }
      if (d.pan) return;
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
      } else if (hit.type === 'player') {
        onPlayerSelect?.(hit.id);
      } else if (hit.type === 'tile') {
        selectedTile = hit.index;
        triggerTileGlow(hit.index, 0xffd76b, 0.55, false);
        onSelect?.(hit.index);
        dirty = true; kick();
      }
    };

    const onPointerCancel = (e) => { cancelHold(); lift(e); down = null; };
    const onPointerLeave = () => { cancelHold(); if (hoveredTile !== -1) { hoveredTile = -1; onHover?.(-1); dirty = true; kick(); } };
    const onContextMenu = (e) => e.preventDefault();
    const onWheel = (e) => {
      e.preventDefault();
      zoom(Math.exp(e.deltaY * (e.deltaMode ? 0.05 : 0.0014)), e.clientX, e.clientY);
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

    function frameLoop() {
      raf = 0;
      if (stage.hidden || !stage.isConnected) return;
      // Use performance.now() consistently across sync(), animations, and rAF so clock skew never stalls piece moves (#523)
      const now = performance.now();
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;
      let keepGoing = false;
      let activeMotion = false;

      // 1. Camera interpolation
      if (camLerp) {
        const t = Math.max(0, Math.min(1, (now - camLerp.start) / camLerp.dur));
        const e = 1 - Math.pow(1 - t, 3);
        yaw = camLerp.from.yaw + (camLerp.to.yaw - camLerp.from.yaw) * e;
        pitch = camLerp.from.pitch + (camLerp.to.pitch - camLerp.from.pitch) * e;
        dist = camLerp.from.dist + (camLerp.to.dist - camLerp.from.dist) * e;
        tx = camLerp.from.tx + (camLerp.to.tx - camLerp.from.tx) * e;
        tz = camLerp.from.tz + (camLerp.to.tz - camLerp.from.tz) * e;
        if (t >= 1) camLerp = null;
        dirty = true; keepGoing = true; activeMotion = true;
      }

      // 2. 3D Dice throw, bounce, tumble & ground roll-over physics (#526)
      if (diceAnim) {
        let allDone = true;
        for (const it of diceAnim.items) {
          if (now < it.start) {
            allDone = false;
            continue;
          }
          const u = Math.max(0, Math.min(1, (now - it.start) / it.dur));
          let px, pz, yLift = 0;

          if (u < 0.42) {
            // Phase 1: Airborne throw across the emerald felt with rapid multi-axis tumble
            const p = u / 0.42;
            px = it.sx + (it.mx - it.sx) * p;
            pz = it.sz + (it.mz - it.sz) * p;
            yLift = Math.sin(p * Math.PI) * it.peak1;
            const rem = (1 - p) * it.angle1;
            tmpDieQuat.setFromAxisAngle(it.tumbleAxis1, -rem);
            it.mesh.quaternion.copy(tmpDieQuat).multiply(it.qAtBounce1);
          } else if (u < 0.66) {
            // Phase 2: First impact bounce with slight lateral scatter & deflected 3D tumble
            const p = (u - 0.42) / 0.24;
            const easeP = 1 - Math.pow(1 - p, 1.35);
            const hSpan = 0.56;
            px = it.mx + (it.ex - it.mx) * (easeP * hSpan);
            pz = it.mz + (it.ez - it.mz) * (easeP * hSpan);
            yLift = Math.sin(p * Math.PI) * it.peak2;
            const rem = (1 - p) * it.angle2;
            tmpDieQuat.setFromAxisAngle(it.tumbleAxis2, -rem);
            it.mesh.quaternion.copy(tmpDieQuat).multiply(it.qAtBounce2);
            if (!it.sparked1) {
              it.sparked1 = true;
              spawnSparks(it.mx, it.mz, 0xffe69a, 6);
            }
          } else if (u < 0.89) {
            // Phase 3: Second low hop & physical edge-over-edge roll on the felt into final face
            const p = (u - 0.66) / 0.23;
            const easeP = 1 - Math.pow(1 - p, 1.85);
            const hFrac = 0.56 + easeP * 0.43;
            px = it.mx + (it.ex - it.mx) * hFrac;
            pz = it.mz + (it.ez - it.mz) * hFrac;
            yLift = p < 0.48 ? Math.sin((p / 0.48) * Math.PI) * it.peak3 : 0;
            const rem = (1 - easeP) * it.rollAngle3;
            const wobble = Math.sin(p * Math.PI) * (1 - p) * 0.14;
            tmpDieQuat.setFromAxisAngle(it.rollAxis, -rem);
            tmpDieQuat2.setFromAxisAngle(it.wobbleAxis, wobble);
            it.mesh.quaternion.copy(tmpDieQuat2).multiply(tmpDieQuat).multiply(it.qEnd);
            if (!it.sparked2) {
              it.sparked2 = true;
              spawnSparks(px, pz, 0xfff0c2, 3);
            }
          } else {
            // Phase 4: Crisp damped micro-rock settling flush onto the exact rolled face
            const p = (u - 0.89) / 0.11;
            const hFrac = 0.99 + p * 0.01;
            px = it.mx + (it.ex - it.mx) * hFrac;
            pz = it.mz + (it.ez - it.mz) * hFrac;
            yLift = 0;
            const rock = u >= 1 ? 0 : Math.sin(p * Math.PI * 2.0) * (1 - p) * (1 - p) * 0.11;
            if (rock) {
              tmpDieQuat.setFromAxisAngle(it.rollAxis, rock);
              it.mesh.quaternion.copy(tmpDieQuat).multiply(it.qEnd);
            } else {
              it.mesh.quaternion.copy(it.qEnd);
            }
          }

          const supportY = dieSupportY(it.mesh.quaternion);
          it.mesh.position.set(px, supportY + yLift, pz);
          if (u < 1) allDone = false;
          else it.done = true;
        }
        if (allDone) diceAnim = null;
        dirty = true; needShadow = true; keepGoing = true; activeMotion = true;
      }

      // 3. Token step-by-step hopping & step glow wave! (#523)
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
              if (tok.shadow) {
                tok.shadow.position.set(last.x, 0.026, last.z);
                tok.shadow.scale.setScalar(1);
                tok.shadowMat.opacity = 0.58;
              }
              tok.group.rotation.x = 0;
              tok.group.rotation.z = 0;
              tok.group.scale.set(1, 1, 1);
              if (!a.litSteps.has(a.waypoints.length - 1)) {
                a.litSteps.add(a.waypoints.length - 1);
                triggerTileGlow(last.tile, tok.color, 1.45, true);
                onStep?.(last.tile, a.waypoints.length - 1, true);
              }
              tok.anim = null;
              if (followCam && !overheadMode && !manualHold) {
                if (pendingTurnFocusId) {
                  const nextTok = tokens.get(pendingTurnFocusId);
                  pendingTurnFocusId = null;
                  if (nextTok) animateCameraTo(turnFocusPose(nextTok.pos), 540);
                } else {
                  const pose = (lastStage === 'buy' || lastStage === 'auction')
                    ? tileCloseupPose(last.tile, 10.6)
                    : landingContextPose(last.tile);
                  animateCameraTo(pose, 480);
                }
              }
            } else {
              const prevX = idx === 0 ? a.fromX : a.waypoints[idx - 1].x;
              const prevZ = idx === 0 ? a.fromZ : a.waypoints[idx - 1].z;
              const wp = a.waypoints[idx];
              const u = Math.max(0, Math.min(1, (elapsed - idx * a.stepDur) / a.stepDur));
              // Face travel direction
              if (Math.hypot(wp.x - prevX, wp.z - prevZ) > 0.05) {
                tok.group.rotation.y = Math.atan2(wp.x - prevX, wp.z - prevZ) - (tok.seat % 6 >= 1 && tok.seat % 6 <= 3 ? Math.PI / 2 : 0);
              }
              let px, pz, lift;
              if (u < 0.78) {
                // Crisp, weighted metallic hop from property to property (#525)
                const air = u / 0.78;
                const smoothAir = air * air * (3 - 2 * air);
                const hopSin = Math.sin(air * Math.PI);
                lift = hopSin * (wp.jump ? 0.95 : 0.42);
                px = prevX + (wp.x - prevX) * smoothAir;
                pz = prevZ + (wp.z - prevZ) * smoothAir;
                tok.group.rotation.x = hopSin * (wp.jump ? 0.16 : 0.10);
                tok.group.scale.set(1 - hopSin * 0.03, 1 + hopSin * 0.06, 1 - hopSin * 0.03);
              } else {
                // Subtle metallic touchdown settle on the property
                const landU = (u - 0.78) / 0.22;
                const sq = Math.sin(landU * Math.PI);
                px = wp.x;
                pz = wp.z;
                lift = 0;
                tok.group.rotation.x = 0;
                tok.group.scale.set(1 + sq * 0.07, 1 - sq * 0.08, 1 + sq * 0.07);
                if (!a.litSteps.has(idx)) {
                  a.litSteps.add(idx);
                  triggerTileGlow(wp.tile, tok.color, wp.isLast ? 1.45 : 1.15, wp.isLast);
                  onStep?.(wp.tile, idx, wp.isLast);
                }
              }
              tok.group.position.set(px, 0.01 + lift, pz);
              // Ground contact shadow stays glued to the board while scaling cleanly with the low hop height
              if (tok.shadow) {
                tok.shadow.position.set(px, 0.026, pz);
                const shScale = Math.max(0.66, 1 - lift * 0.45);
                tok.shadow.scale.setScalar(shScale);
                tok.shadowMat.opacity = Math.max(0.24, 0.58 - lift * 0.45);
              }
              activeLightPos = tok.group.position;
              activeLightCol = tok.color;
              activeLightPow = 0.65;
              if (followCam && !overheadMode && !manualHold && !isReducedMotion()) {
                // Zoom in and track the moving piece across properties in auto mode (#541)
                camLerp = null;
                const ahead = a.waypoints[Math.min(idx + 1, a.waypoints.length - 1)] || wp;
                const wantYaw = sideOverviewYaw(ahead.tile);
                const wantTx = clamp(px * 0.65, -3.8, 3.8);
                const wantTz = clamp(pz * 0.65, -3.8, 3.8);
                const posK = 1 - Math.exp(-3.4 * dt);
                const rotK = 1 - Math.exp(-3.2 * dt);
                const zoomK = 1 - Math.exp(-3.2 * dt);
                tx += (wantTx - tx) * posK;
                tz += (wantTz - tz) * posK;
                yaw += angleDelta(yaw, wantYaw) * rotK;
                pitch += (0.94 - pitch) * rotK;
                dist += (10.4 - dist) * zoomK;
              }
            }
          }
        }
      }

      // Smoothly compact floating nameplates when pitched straight down so overhead / Inspect 3D views stay crisp (#527)
      const topBlend = clamp((pitch - 1.26) / 0.22, 0, 1);
      const npScale = 1 - topBlend * 0.26;
      const npY = 0.96 - topBlend * 0.22;
      for (const [, tok] of tokens) {
        if (tok.labelSprite) {
          tok.labelSprite.position.y = npY;
          tok.labelSprite.scale.set(1.04 * npScale, 0.29 * npScale, 1);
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

        turnPointer.visible = topBlend < 0.85;
        turnPointer.position.set(
          turnTok.group.position.x,
          turnTok.group.position.y + 1.32 + Math.sin(now * 0.0055) * 0.1,
          turnTok.group.position.z
        );
        turnPointer.rotation.y = now * 0.0022;

        if (!activeLightPos) {
          activeLightPos = turnTok.group.position;
          activeLightCol = turnTok.color;
          activeLightPow = 0.22 + Math.sin(now * 0.004) * 0.08;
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
        const isGrp = !isSel && groupHighlight.has(rec.i);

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

        // Combined tile glow intensity (crisp rim frame + sibling color-set highlight + gentle surface tint)
        const steady = isSel ? 0.62 * pulseSoft : isLand ? 0.42 * pulseSoft : isHov ? 0.36 : isGrp ? 0.52 * pulseSoft : 0;
        const total = Math.max(rec.glow, steady);

        if (total > 0.01) {
          if (rec.glow >= steady) {
            tmpCol.copy(rec.glowColor);
          } else if (isSel) {
            tmpCol.set(0xffc93c);
          } else if (isLand) {
            tmpCol.set(0x3be89e);
          } else if (isHov) {
            tmpCol.set(0xffe699);
          } else {
            const grp = spaces[rec.i]?.group;
            tmpCol.set(grp && GROUP_COLORS[grp] && grp !== 'rail' && grp !== 'utility' ? GROUP_COLORS[grp] : 0xffdf7a);
          }
          rec.topMat.emissive.copy(tmpCol);
          rec.topMat.emissiveIntensity = rec.glow > 0.08 ? Math.min(0.1, rec.glow * 0.08) : 0;

          rec.sheen.visible = rec.glow > 0.08;
          rec.sheenMat.color.copy(tmpCol);
          rec.sheenMat.opacity = Math.min(0.1, rec.glow * 0.09);

          rec.frame.visible = true;
          rec.frameMat.color.copy(tmpCol);
          rec.frameMat.opacity = Math.min(0.95, total * 0.92);

          rec.halo.visible = rec.glow > 0.12;
          rec.haloMat.color.copy(tmpCol);
          rec.haloMat.opacity = Math.min(0.22, rec.glow * 0.18);
          rec.halo.scale.setScalar((rec.i % 10 === 0 ? 1.85 : 1.55) * (0.9 + rec.glow * 0.2));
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
        dirty = true; keepGoing = true; activeMotion = true;
        if (t >= 1) { popAnims.splice(i, 1); needShadow = true; }
      }
      for (let i = sellAnims.length - 1; i >= 0; i--) {
        const p = sellAnims[i], t = Math.min(1, (now - p.start) / p.dur);
        p.mesh.scale.setScalar(Math.max(0.001, p.scale * (1 - t * t)));
        dirty = true; keepGoing = true; activeMotion = true;
        if (t >= 1) { p.mesh.parent?.remove(p.mesh); sellAnims.splice(i, 1); needShadow = true; }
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
        // The printed face is the box's -Y side. Aim that normal toward the
        // camera as its pitch changes, including in the overhead view.
        const faceYaw = yaw + Math.PI;
        const facePitch = Math.PI / 2 + pitch;
        const hoverX = tx * 0.55;
        const hoverZ = tz * 0.55;
        const hoverY = Math.max(1.2, Math.min(3.8, dist * 0.19));
        const hoverScale = Math.max(0.85, Math.min(1.52, dist * 0.085));
        if (t < 0.28) {
          const u = t / 0.28;
          const e = 1 - Math.pow(1 - u, 3);
          m.position.set(
            cardAnim.sx + (hoverX - cardAnim.sx) * e,
            0.22 + e * (hoverY - 0.22),
            cardAnim.sz + (hoverZ - cardAnim.sz) * e
          );
          m.rotation.set(e * facePitch, Math.PI / 4 + angleDelta(Math.PI / 4, faceYaw) * e, 0);
          m.scale.setScalar(1 + e * (hoverScale - 1));
        } else if (t < 0.84) {
          const bob = Math.sin((t - 0.28) * Math.PI * 3.5) * 0.08;
          m.position.set(hoverX, hoverY + bob, hoverZ);
          m.rotation.set(facePitch, faceYaw + Math.sin((t - 0.28) * 3) * 0.06, 0);
          m.scale.setScalar(hoverScale);
        } else {
          const u = (t - 0.84) / 0.16;
          m.position.set(hoverX, hoverY - u * (hoverY * 0.42), hoverZ);
          m.scale.setScalar(Math.max(0.01, hoverScale * (1 - u)));
        }
        dirty = true; keepGoing = true; activeMotion = true;
        if (t >= 1) {
          boardGroup.remove(m);
          cardAnim.faceMat.dispose();
          cardAnim.faceTex.dispose();
          cardAnim = null;
        }
      }

      // 6.7 Ongoing golden victory crown & spark bursts on game over (#531)
      if (victoryState) {
        vicCrown.rotation.y = now * 0.0026;
        vicCrown.position.y = 1.52 + Math.sin(now * 0.0045) * 0.12;
        const vPulse = 1 + Math.sin(now * 0.005) * 0.12;
        vicRing.scale.setScalar(vPulse);
        vicBeamMat.opacity = 0.36 + Math.sin(now * 0.004) * 0.14;
        const inBurst = now - victoryState.start < 9000;
        if (inBurst && now - victoryState.lastBurst > 950) {
          victoryState.lastBurst = now;
          spawnSparks(victoryState.wx, victoryState.wz, 0xffdf68, 12);
        }
        if (inBurst) {
          keepGoing = true;
          dirty = true;
          activeMotion = true;
        } else if (!victoryState.lastIdle || now - victoryState.lastIdle >= 250) {
          victoryState.lastIdle = now;
          keepGoing = true;
          dirty = true;
        } else {
          keepGoing = true;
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
          // On software/low-end WebGL, yield proportionally to frame time so pointer & UI events stay snappy
          idleTimer = setTimeout(() => { idleTimer = 0; kick(); }, Math.min(220, Math.round(renderMs * 0.65)));
        } else {
          kick();
        }
      } else if (keepGoing && !idleTimer) {
        idleTimer = setTimeout(() => { idleTimer = 0; kick(); }, Math.max(180, Math.min(900, Math.round(renderMs * 3.5))));
      }
    }

    function kick() {
      if (idleTimer) { clearTimeout(idleTimer); idleTimer = 0; }
      if (!raf) raf = requestAnimationFrame(frameLoop);
    }

    resize();

    function dispose() {
      cancelHold();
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
        if (tok.shadow) boardGroup.remove(tok.shadow);
        if (tok.shadowMat) tok.shadowMat.dispose();
        if (tok.labelTex) tok.labelTex.dispose();
        if (tok.labelMat) tok.labelMat.dispose();
      }
      if (cardAnim) { boardGroup.remove(cardAnim.mesh); cardAnim.faceMat.dispose(); cardAnim.faceTex.dispose(); cardAnim = null; }
      victoryState = null;
      victoryGroup.visible = false;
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
      setGroupHighlight,
      setShowOwners,
      resetCamera,
      setOverhead,
      setOrthographic,
      setFollow,
      rotateBy,
      rotateSide,
      zoomBy,
      focusPlayer,
      focusTile,
      getCameraState,
      getDiceState,
      getTokenState,
      drawCard3D,
      projectTile,
      projectPlayer,
      triggerTileGlow,
      triggerCoinStream,
      triggerRentBurst,
      triggerPurchaseCelebration,
      triggerWinCelebration,
      resize,
      dispose,
      TOKEN_NAMES,
    };
  }

  return { create, TOKEN_NAMES, SEAT_COLORS };
})();
