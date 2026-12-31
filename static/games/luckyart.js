// The look of Lucky Letters, in one place: drawn symbols, wheel and stage themes, the wheel's painted face and the logo.
// The 3D stage (lucky3d.js), the flat wheel, the board, the host and the trophy room all draw from here, so a Bust looks
// like a Bust everywhere. Only pictures: no rules, no state.
const LuckyArt = (() => {
  const TAU = Math.PI * 2;
  const FACE = "'Barlow Show', 'Barlow Semi Condensed', 'Arial Narrow', system-ui, sans-serif";   // plates, panels and digits

  const star = (cx, cy, R, r, n = 5) => {
    let d = '';
    for (let i = 0; i < n * 2; i++) { const a = -Math.PI / 2 + (i * Math.PI) / n, q = i % 2 ? r : R; d += `${i ? 'L' : 'M'}${(cx + Math.cos(a) * q).toFixed(1)} ${(cy + Math.sin(a) * q).toFixed(1)}`; }
    return d + 'Z';
  };
  const dot = (x, y, r) => `M${x} ${y - r}a${r} ${r} 0 0 1 0 ${2 * r}a${r} ${r} 0 0 1 0 ${-2 * r}Z`;
  // one symbol a line, on a 100 × 100 field, even-odd filled: the same shapes on the wheel (Path2D) and on the page (svg)
  const GLYPHS = {
    bust: 'M50 6C26 6 11 23 11 44c0 13 6 22 15 28v11c0 5 3 8 8 8h32c5 0 8-3 8-8V72c9-6 15-15 15-28C89 23 74 6 50 6ZM33 37a10 11 0 0 1 0 22a10 11 0 0 1 0-22ZM67 37a10 11 0 0 1 0 22a10 11 0 0 1 0-22ZM50 56l7 13H43ZM40 78h6v13h-6ZM54 78h6v13h-6Z',
    skip: dot(50, 50, 43) + 'M23 42h54v16H23Z',
    wild: star(50, 53, 47, 20) + star(88, 17, 12, 5, 4),
    steal: 'M9 11l25 18h32l25-18 4 41-45 41L5 52ZM29 49l15 6-11 7ZM71 49l-15 6 11 7ZM42 79h16l-8 9Z',
    jackpot: 'M61 3 17 56h27l-9 41 48-57H54Z',
    vowel: 'M22 8h56a12 12 0 0 1 12 12v60a12 12 0 0 1-12 12H22a12 12 0 0 1-12-12V20A12 12 0 0 1 22 8ZM43 24 25 78h13l3-11h18l3 11h13L57 24ZM50 38l6 18H44Z',
    peek: 'M42 7a34 34 0 0 1 0 68a34 34 0 0 1 0-68ZM42 20a21 21 0 0 0 0 42a21 21 0 0 0 0-42ZM66 76l10-10 17 17a7 7 0 0 1-10 10Z',
    mystery: 'M28 38C28 20 39 8 53 8s25 10 25 24c0 12-7 18-14 23-5 4-7 7-7 13v3H41v-5c0-11 5-16 12-22 5-4 8-6 8-11 0-6-4-10-9-10-7 0-11 5-11 15Z' + dot(49, 86, 9),
    buzz: 'M50 6c4 0 7 3 7 7 14 3 22 15 22 30 0 19 5 26 11 32v5H10v-5c6-6 11-13 11-32 0-15 8-27 22-30 0-4 3-7 7-7ZM38 85h24a12 12 0 0 1-24 0Z',
    free: 'M5 26h90v14a10 10 0 0 0 0 20v14H5V60a10 10 0 0 0 0-20Z' + star(50, 52, 17, 7),
    trip: 'M50 3c5 0 8 6 8 13v20l36 23v11L58 58v21l12 9v8l-20-5-20 5v-8l12-9V58L6 70V59l36-23V16c0-7 3-13 8-13Z',
    boost: 'M50 5 88 44H67v16H33V44H12ZM31 68h38v9H31ZM31 84h38v9H31Z',
    cash: dot(50, 50, 44) + 'M50 15a35 35 0 0 0 0 70a35 35 0 0 0 0-70Z' + star(50, 52, 24, 10),
    pot: 'M30 28h40l-7-10 8-10H29l8 10ZM25 35h50c11 11 16 23 16 34 0 16-13 23-41 23S9 85 9 69c0-11 5-23 16-34Z' + star(50, 66, 18, 7.5),
    gift: 'M8 34h37v15H8ZM55 34h37v15H55ZM13 56h32v36H13ZM55 56h32v36H55ZM50 30C40 30 24 27 24 16 24 5 40 5 45 16l5 9 5-9C60 5 76 5 76 16c0 11-16 14-26 14Z',
    lock: 'M27 43V30a23 23 0 0 1 46 0v13h5a7 7 0 0 1 7 7v35a7 7 0 0 1-7 7H22a7 7 0 0 1-7-7V50a7 7 0 0 1 7-7ZM39 43h22V30a11 11 0 0 0-22 0Z',
    flame: 'M54 3c3 20 27 27 27 55 0 23-14 38-31 38S19 81 19 60c0-15 9-23 14-32 3 9 6 13 11 15 2-14-1-26 10-40ZM50 54c-6 9-13 13-13 22a13 13 0 0 0 26 0c0-9-7-13-13-22Z',
    crown: 'M8 25l21 18 21-31 21 31 21-18-9 51H17ZM17 82h66v10H17Z',
    mic: 'M50 5a17 17 0 0 1 17 17v26a17 17 0 0 1-34 0V22A17 17 0 0 1 50 5ZM20 46h9c0 14 9 22 21 22s21-8 21-22h9c0 17-11 28-25 30v10h14v8H31v-8h14V76C31 74 20 63 20 46Z',
    mind: 'M50 20c23 0 39 19 45 30-6 11-22 30-45 30S11 61 5 50c6-11 22-30 45-30ZM50 31a19 19 0 0 0 0 38a19 19 0 0 0 0-38Z' + dot(50, 50, 9),
    solve: dot(50, 38, 30) + 'M36 72h28v8H36ZM40 84h20a10 10 0 0 1-20 0ZM45 26h10v16H45ZM45 47h10v8H45Z',
    trophy: 'M27 8h46v8h17c0 22-7 33-22 35-3 8-7 12-12 14v13h12v14H32V78h12V65c-5-2-9-6-12-14-15-2-22-13-22-35h17ZM19 25c1 8 4 13 9 15l-1-15ZM81 25h-8l-1 15c5-2 8-7 9-15Z',
    fast: 'M8 18l40 32L8 82ZM52 18l40 32-40 32Z',
    music: 'M36 14l50-9v61a16 13 0 1 1-10-12V25l-30 6v45a16 13 0 1 1-10-12Z',
    crowd: dot(27, 32, 13) + dot(73, 32, 13) + dot(50, 25, 15) + 'M4 82c0-20 9-32 23-32 4 0 7 1 10 3-8 7-11 17-11 29ZM96 82c0-20-9-32-23-32-4 0-7 1-10 3 8 7 11 17 11 29ZM30 88c0-25 7-41 20-41s20 16 20 41Z',
    fx: 'M8 36h18l24-21v70L26 64H8ZM60 34c8 8 8 24 0 32l-5-6c5-6 5-14 0-20ZM70 22c16 15 16 41 0 56l-5-6c12-12 12-32 0-44Z',
    info: dot(50, 50, 44) + dot(50, 28, 7) + 'M42 42h16v34H42Z',
    brush: 'M88 8c6 6 5 11-2 20L56 60 42 46 72 14C80 7 83 3 88 8ZM36 52l12 12c2 14-10 26-38 26 10-6 8-12 9-22 1-9 9-16 17-16Z',
    calendar: 'M12 18h14V8h10v10h28V8h10v10h14v72H12ZM21 40v41h58V40Z' + star(50, 61, 15, 6),
    puzzle: 'M8 30h26c-8-24 40-24 32 0h26v28c-20-8-20 20 0 14v18H60c6-18-26-18-20 0H8Z',
  };
  const glyphPath = {};
  const pathOf = (k) => (glyphPath[k] ??= new Path2D(GLYPHS[k]));
  const svgOf = (k, cls = '') => `<svg class="lk-ic ${cls}" viewBox="0 0 100 100" aria-hidden="true"><path fill="currentColor" fill-rule="evenodd" d="${GLYPHS[k] || GLYPHS.cash}"/></svg>`;
  function icon(k, cls = '') { const s = document.createElement('span'); s.className = 'lk-icon'; s.innerHTML = svgOf(k, cls); return s; }

  // ---------- themes. Only looks: every wheel has the same wedges in the same places
  const WHEELS = {
    classic: { name: 'Showtime', colors: ['#7a30ea', '#1769d8', '#0b8f86', '#cf2872', '#3b34b8', '#c0540a', '#14864a', '#a02590'], line: '#ffe3a0', bulbs: ['#fff0bf', '#ffb938'], ring: '#241250' },
    neon: { name: 'Neon', colors: ['#161a4a', '#3a0f5c', '#0a3d5e', '#4d0b45', '#1c2a6b', '#2a0f4f', '#083f4a', '#3f0d36'], line: '#38f2ff', bulbs: ['#38f2ff', '#ff3dbb'], ring: '#0a0a2e', ink: ['#7df9ff', '#ffa6ea', '#c9ff7a', '#ffd9a0'] },
    candy: { name: 'Candy', colors: ['#ff9ec4', '#a9d8ff', '#d5b8ff', '#ffc9de', '#9be8d2', '#ffdcae', '#c4f0a8', '#fff0a3'], line: '#ffffff', bulbs: ['#ffffff', '#ff8fc0'], ring: '#7a2f6b' },
    gold: { name: 'Black & gold', colors: ['#1d1710', '#8f6a14', '#2b2318', '#b8860b', '#15110b', '#a17818', '#352a18', '#7a5a10'], line: '#ffe7a3', bulbs: ['#ffd54a', '#fff2b8'], ring: '#15100a' },
    ocean: { name: 'Deep sea', colors: ['#0b4f8a', '#0e8c9b', '#123a78', '#e2604f', '#0a6f77', '#2461b8', '#0d3b5c', '#c9851d'], line: '#c8fff4', bulbs: ['#c8fff4', '#4fe3ff'], ring: '#04243f' },
    retro: { name: 'Disco', colors: ['#c2410c', '#7c2d92', '#0f766e', '#b45309', '#9d174d', '#4d7c0f', '#5b21b6', '#a16207'], line: '#ffe8c2', bulbs: ['#ffdf9e', '#ff7ac6'], ring: '#3b1430' },
  };
  const STAGES = {
    studio: { name: 'The studio', top: '#0a0730', mid: '#3b1f94', low: '#150a3c', fin: '#8f6bff', edge: '#ffcf6b', lights: ['#ffcf6b', '#b07cff', '#ff5aa8', '#4fd8ff'], floor: '#0b0626' },
    skyline: { name: 'Rooftop at night', top: '#050a24', mid: '#1c2f6e', low: '#0a1030', fin: '#5b86ff', edge: '#ffc977', lights: ['#ffc977', '#6fb1ff', '#ff7a90', '#9df0ff'], floor: '#060a1c', scene: 'city' },
    sunset: { name: 'Sunset beach', top: '#2b1150', mid: '#d2517d', low: '#43164f', fin: '#ffb27a', edge: '#ffe09a', lights: ['#ffe09a', '#ff9466', '#ff6fae', '#8ee6ff'], floor: '#210c31', scene: 'sun' },
    space: { name: 'Mission control', top: '#02030f', mid: '#1b1f5f', low: '#070a28', fin: '#59d8ff', edge: '#a8f0ff', lights: ['#a8f0ff', '#8f7bff', '#ff7ad1', '#7dffcb'], floor: '#03040f', scene: 'stars' },
    gala: { name: 'Winter gala', top: '#071a33', mid: '#2a6d94', low: '#0b2a47', fin: '#bfeaff', edge: '#ffffff', lights: ['#ffffff', '#9be2ff', '#ffd98a', '#c7b8ff'], floor: '#06182b', scene: 'snow' },
  };
  // the special wedges keep their colours on every wheel: that's how you spot them
  const SPECIAL = {
    bust: { color: '#15101e', ink: '#ffffff', mark: '#ff4560', word: ['BANKRUPT'] },
    skip: { color: '#566179', ink: '#ffffff', mark: '#ffffff', word: ['SKIP'] },
    wild: { color: '#b32ad6', ink: '#ffffff', mark: '#fff6c9', word: ['WILD'], blend: ['#ff3d8b', '#8b3dff', '#1fa8ff'] },
    steal: { color: '#e2570b', ink: '#ffffff', mark: '#ffe3c2', word: ['STEAL'] },
    jackpot: { color: '#f4b81f', ink: '#321700', mark: '#6b2c00', word: ['JACKPOT'], blend: ['#ffe58a', '#f0ac14', '#ffd95c'] },
    vowel: { color: '#0a97bd', ink: '#ffffff', mark: '#fff3b8', word: ['VOWEL'] },
    peek: { color: '#2b78c9', ink: '#ffffff', mark: '#d8f1ff', word: ['PEEK'] },
    mystery: { color: '#2d0b66', ink: '#f1e2ff', mark: '#ffcf4a', word: ['MYSTERY'] },
    buzz: { color: '#df1f63', ink: '#ffffff', mark: '#ffe08a', word: ['BUZZ'] },
    free: { color: '#12834a', ink: '#ffffff', mark: '#ffe08a', word: ['FREE', 'SPIN'] },
    trip: { color: '#0c93a6', ink: '#ffffff', mark: '#ffffff', word: ['VACATION'], blend: ['#ff8a5c', '#e2577a', '#0c93a6'] },
    boost: { color: '#0b5c38', ink: '#fff3b8', mark: '#ffcf4a', word: ['BOOST'] },
  };
  const channel = (hex, i) => parseInt(hex.slice(i, i + 2), 16);
  const mix = (a, b, t) => '#' + [1, 3, 5].map((i) => Math.round(channel(a, i) + (channel(b, i) - channel(a, i)) * t).toString(16).padStart(2, '0')).join('');
  const light = (hex) => { const lin = (i) => { const c = channel(hex, i) / 255; return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; }; return 0.2126 * lin(1) + 0.7152 * lin(3) + 0.0722 * lin(5); };
  // white on the deep colours, near-black on the light ones: whichever reads better
  const inkOf = (hex) => (light(hex) > 0.22 ? '#1a0f2e' : '#ffffff');
  const cash = (w) => typeof w.value === 'number';
  const colorOf = (w, i, theme) => SPECIAL[w.value]?.color || theme.colors[i % theme.colors.length];
  const wordOf = (w) => (cash(w) ? Number(w.value).toLocaleString() : (SPECIAL[w.value]?.word || [String(w.label).replace(/^\S+ /, '')]).join(' '));

  // ---------- the wheel's face. Every value has the same size and sits upright under the pointer; a special wedge has its
  // word on the same line and its symbol below it, so none of them has to be told apart by colour alone.
  function paintFace(canvas, wedges, theme, font = FACE) {
    const g = canvas.getContext?.('2d');
    if (!g) return false;
    const size = canvas.width, C = size / 2, k = size / 2048, n = wedges.length, slice = TAU / n;
    const values = wedges.filter(cash).map((w) => w.value), top = Math.max(...values), stand = top >= 2 * Math.min(...values) ? top : NaN;
    g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, size, size);
    // the longest number decides the size of them all
    const room = 2 * C * 0.79 * Math.tan(slice / 2) - 44 * k;
    g.font = `700 100px ${font}`;
    const wide = Math.max(...wedges.filter(cash).map((w) => g.measureText(String(w.value)).width), 1);
    const px = Math.min(190 * k, (100 * room) / wide);
    wedges.forEach((w, i) => {
      const mid = -Math.PI / 2 + (i + 0.5) * slice, a0 = mid - slice / 2, sp = SPECIAL[w.value], col = colorOf(w, i, theme), foil = w.value === stand;
      const ink = sp?.ink || (theme.ink ? theme.ink[i % theme.ink.length] : foil && theme !== WHEELS.candy ? '#fff0b8' : inkOf(col));
      g.save(); g.translate(C, C); g.rotate(mid + Math.PI / 2);   // -y now points out through the middle of this wedge
      g.beginPath(); g.moveTo(0, 0); g.arc(0, 0, C, -Math.PI / 2 - slice / 2, -Math.PI / 2 + slice / 2); g.closePath(); g.clip();
      // lacquer: deep near the hub, full colour under the words
      const sh = g.createRadialGradient(0, 0, C * 0.2, 0, 0, C);
      if (sp?.blend) { sh.addColorStop(0, mix(sp.blend[2], '#05020f', 0.55)); sh.addColorStop(0.45, sp.blend[2]); sh.addColorStop(0.72, sp.blend[1]); sh.addColorStop(1, sp.blend[0]); }
      else { sh.addColorStop(0, mix(col, '#05020f', 0.68)); sh.addColorStop(0.42, mix(col, '#05020f', 0.32)); sh.addColorStop(0.78, col); sh.addColorStop(1, mix(col, '#ffffff', 0.14)); }
      g.fillStyle = sh; g.fillRect(-C, -C, C * 2, C);
      const half = Math.tan(slice / 2);
      if (w.value === 'bust') {   // hazard tape along the rim
        g.save(); g.beginPath(); g.arc(0, 0, C, -Math.PI / 2 - slice, -Math.PI / 2 + slice); g.arc(0, 0, C * 0.945, -Math.PI / 2 + slice, -Math.PI / 2 - slice, true); g.clip();
        for (let x = -8; x < 9; x++) { g.fillStyle = x % 2 ? '#ff3b55' : '#15101e'; g.beginPath(); g.moveTo((x * 62 - 40) * k, -C); g.lineTo((x * 62 + 22) * k, -C); g.lineTo((x * 62 + 72) * k, -C * 0.94); g.lineTo((x * 62 + 10) * k, -C * 0.94); g.fill(); }
        g.restore();
      } else if (w.value === 'jackpot' || foil) {   // rays from the middle: the big one
        g.globalAlpha = foil ? 0.17 : 0.3; g.fillStyle = '#fff8dc';
        for (let r = -4; r <= 4; r++) { const a = -Math.PI / 2 + (r * slice) / 9; g.beginPath(); g.moveTo(0, 0); g.arc(0, 0, C, a - slice / 40, a + slice / 40); g.fill(); }
        g.globalAlpha = 1;
      } else if (w.value === 'mystery') {   // a scatter of stars
        g.fillStyle = '#c9a4ff';
        for (let s = 0; s < 26; s++) { const r = C * (0.3 + ((s * 37) % 66) / 100), x = (((s * 53) % 100) / 50 - 1) * r * half * 0.86, d = (2 + (s % 4) * 1.6) * k; g.globalAlpha = 0.35 + (s % 3) * 0.2; g.beginPath(); g.arc(x, -r, d, 0, TAU); g.fill(); }
        g.globalAlpha = 1;
      } else if (w.value === 'skip') {
        g.globalAlpha = 0.13; g.fillStyle = '#000';
        for (let y = 0; y < 22; y += 2) g.fillRect(-C, -C + y * 50 * k, C * 2, 50 * k);
        g.globalAlpha = 1;
      }
      // the raised dividers throw a little shade on both sides
      for (const s of [-1, 1]) { g.strokeStyle = '#05020f'; g.globalAlpha = 0.22; g.lineWidth = 34 * k; g.beginPath(); g.moveTo(0, 0); g.lineTo(s * C * half, -C); g.stroke(); }
      g.globalAlpha = 1;
      g.strokeStyle = theme.line; g.lineWidth = 4 * k;
      for (const [r, a] of [[0.36, 0.5], [0.375, 0.25], [0.97, 0.55]]) { g.globalAlpha = a; g.beginPath(); g.arc(0, 0, C * r, -Math.PI / 2 - slice, -Math.PI / 2 + slice); g.stroke(); }
      g.globalAlpha = 1;
      g.textAlign = 'center'; g.textBaseline = 'alphabetic'; g.lineJoin = 'round';
      const word = (text, base, size0, max) => {
        g.font = `700 100px ${font}`;
        const p = Math.min(size0, (100 * max) / Math.max(1, g.measureText(text).width));
        g.font = `700 ${p}px ${font}`;
        g.lineWidth = p * 0.12; g.strokeStyle = light(ink.length === 7 ? ink : '#ffffff') > 0.4 ? '#05020f' : '#ffffff'; g.globalAlpha = 0.38; g.strokeText(text, 0, base + p * 0.03);
        g.globalAlpha = 1; g.fillStyle = ink; g.fillText(text, 0, base);
        return p;
      };
      const line = -C * 0.795;   // where every word stands
      if (n > 20) {   // a narrow wedge: the number is stacked, and a word reads from the rim in
        const white = light(ink) > 0.4, shade = white ? '#05020f' : '#ffffff';
        const put = (text, x, y, p) => { g.lineWidth = p * 0.12; g.strokeStyle = shade; g.globalAlpha = 0.45; g.strokeText(text, x, y); g.globalAlpha = 1; g.fillStyle = ink; g.fillText(text, x, y); };
        g.textBaseline = 'middle';
        if (cash(w)) {
          const digits = String(w.value), p = (digits.length > 3 ? 122 : 138) * k;
          g.font = `700 ${p}px ${font}`;
          for (let d = 0; d < digits.length; d++) put(digits[d], 0, -C * 0.885 + d * p * 0.86, p);
        } else {
          const bust = w.value === 'bust', text = (sp?.word || [wordOf(w)]).join(' '), s = 118 * k, len = C * 0.45, gap = bust ? 0.91 : 0.8;
          if (!bust) { g.save(); g.translate(-s / 2, -C * 0.945); g.scale(s / 100, s / 100); g.fillStyle = sp?.mark || ink; g.fill(pathOf(GLYPHS[w.value] ? w.value : 'cash'), 'evenodd'); g.restore(); }
          g.save(); g.translate(0, -C * gap); g.rotate(Math.PI / 2); g.textAlign = 'left';
          let p = 116 * k; g.font = `700 ${p}px ${font}`;
          const wide = g.measureText(text).width; if (wide > len) { p *= len / wide; g.font = `700 ${p}px ${font}`; }
          put(text, 0, 0, p); g.restore();
        }
      } else if (cash(w)) {
        word(String(w.value), line, px, room);
        // a gem under the number, a bigger one the more it pays
        const v = (w.value - Math.min(...values)) / Math.max(1, top - Math.min(...values)), s = (30 + 34 * v) * k;
        const gem = (x) => { g.beginPath(); g.moveTo(0, -s * 1.7); g.lineTo(x * s, 0); g.lineTo(0, s * 1.7); g.closePath(); g.fill(); };
        g.save(); g.translate(0, -C * 0.65); g.fillStyle = theme.line;
        g.globalAlpha = 0.35 + 0.55 * v; gem(-1); g.globalAlpha *= 0.6; gem(1); g.restore(); g.globalAlpha = 1;
      } else {
        const lines = sp?.word || [wordOf(w)], two = lines.length > 1;
        if (two) { word(lines[0], line - 58 * k, 84 * k, room); word(lines[1], line + 18 * k, 84 * k, room * 0.94); }
        else word(lines[0], line - 12 * k, 112 * k, room * 1.02);
        const s = Math.min(196 * k, 2 * C * 0.63 * half * 0.8);
        g.save(); g.translate(-s / 2, -C * 0.755 + (two ? 26 : 8) * k); g.scale(s / 100, s / 100);
        g.globalAlpha = 0.4; g.fillStyle = '#05020f'; g.translate(0, 5); g.fill(pathOf(GLYPHS[w.value] ? w.value : 'cash'), 'evenodd');
        g.globalAlpha = 1; g.translate(0, -5); g.fillStyle = sp?.mark || ink; g.fill(pathOf(GLYPHS[w.value] ? w.value : 'cash'), 'evenodd'); g.restore();
      }
      g.restore();
    });
    return true;
  }
  // the same face as it looks at speed: smeared round its middle. Shown over the sharp one while the wheel is fast.
  function paintBlur(canvas, face, slices) {
    const g = canvas.getContext?.('2d');
    if (!g) return false;
    const s = canvas.width, n = 16, spread = (TAU / slices) * 0.95;
    g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, s, s);
    for (let i = 0; i < n; i++) {
      g.globalAlpha = 1 / (i + 1);
      g.setTransform(1, 0, 0, 1, s / 2, s / 2); g.rotate((i / (n - 1) - 0.5) * spread); g.drawImage(face, -s / 2, -s / 2, s, s);
    }
    g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1;
    return true;
  }
  // the jewel in the middle: the show's two L's on dark enamel
  function paintHub(canvas, theme) {
    const g = canvas.getContext?.('2d');
    if (!g) return false;
    const s = canvas.width, C = s / 2;
    g.clearRect(0, 0, s, s);
    const e = g.createRadialGradient(C * 0.7, C * 0.55, 0, C, C, C);
    e.addColorStop(0, mix(theme.ring, '#ffffff', 0.35)); e.addColorStop(0.5, theme.ring); e.addColorStop(1, mix(theme.ring, '#000000', 0.55));
    g.fillStyle = e; g.beginPath(); g.arc(C, C, C, 0, TAU); g.fill();
    for (let i = 0; i < 16; i++) { g.save(); g.translate(C, C); g.rotate((i * TAU) / 16); g.globalAlpha = 0.16; g.fillStyle = theme.line; g.beginPath(); g.moveTo(0, 0); g.lineTo(-C * 0.07, -C); g.lineTo(C * 0.07, -C); g.fill(); g.restore(); }
    const gold = g.createLinearGradient(0, s * 0.22, 0, s * 0.8);
    gold.addColorStop(0, '#fff7d0'); gold.addColorStop(0.45, '#ffd15c'); gold.addColorStop(0.55, '#d8922a'); gold.addColorStop(1, '#ffe9a6');
    g.lineJoin = 'round';
    for (const [x, y] of [[0.29, 0.24], [0.5, 0.33]]) {
      g.save(); g.translate(x * s, y * s); g.beginPath();
      const u = s * 0.01; g.moveTo(0, 0); g.lineTo(11 * u, 0); g.lineTo(11 * u, 31 * u); g.lineTo(26 * u, 31 * u); g.lineTo(26 * u, 42 * u); g.lineTo(0, 42 * u); g.closePath();
      g.strokeStyle = '#1a0b2e'; g.lineWidth = 5 * u; g.stroke(); g.fillStyle = gold; g.fill(); g.restore();
    }
    return true;
  }

  // ---------- the logo: LUCKY in gold over seven letter panels, in front of the top of the wheel
  let uid = 0;
  function logo({ animated = false } = {}) {
    const id = `lkl${++uid}`, L = [...'LUCKY'], P = [...'LETTERS'], x0 = [78, 160, 252, 346, 438];
    const rays = Array.from({ length: 11 }, (_, i) => { const a = Math.PI + ((i + 0.5) * Math.PI) / 11, b = 0.115; return `<path d="M260 176L${(260 + Math.cos(a - b) * 232).toFixed(1)} ${(176 + Math.sin(a - b) * 160).toFixed(1)}A232 160 0 0 1 ${(260 + Math.cos(a + b) * 232).toFixed(1)} ${(176 + Math.sin(a + b) * 160).toFixed(1)}Z" fill="${['#6d2be0', '#1b63cf', '#c9246c'][i % 3]}" opacity=".5"/>`; }).join('');
    const bulbs = Array.from({ length: 13 }, (_, i) => { const a = Math.PI + (i * Math.PI) / 12; return `<circle class="lk-lgb" style="--i:${i}" cx="${(260 + Math.cos(a) * 241).toFixed(1)}" cy="${(178 + Math.sin(a) * 168).toFixed(1)}" r="4.6" fill="#ffe9ad"/>`; }).join('');
    const big = L.map((c, i) => `<g class="lk-lgl" style="--i:${i}"><text x="${x0[i]}" y="${128 - 10 * Math.sin((i * Math.PI) / 4)}" text-anchor="middle" class="lk-lgt" stroke="#1c0a3d" stroke-width="22" stroke-linejoin="round">${c}</text><text x="${x0[i]}" y="${134 - 10 * Math.sin((i * Math.PI) / 4)}" text-anchor="middle" class="lk-lgt" fill="#8a4a0c">${c}</text><text x="${x0[i]}" y="${128 - 10 * Math.sin((i * Math.PI) / 4)}" text-anchor="middle" class="lk-lgt" fill="url(#${id}g)">${c}</text></g>`).join('');
    const small = P.map((c, i) => `<g class="lk-lgp" style="--i:${i}"><rect x="${74 + i * 54}" y="142" width="48" height="56" rx="6" fill="#1c0a3d"/><rect x="${76 + i * 54}" y="143" width="44" height="51" rx="5" fill="url(#${id}p)" stroke="#ffd878" stroke-width="2"/><text x="${98 + i * 54}" y="183" text-anchor="middle" class="lk-lgs" fill="#1b1145">${c}</text></g>`).join('');
    return `<svg class="lk-logo${animated ? ' play' : ''}" viewBox="0 0 520 206" role="img" aria-label="Lucky Letters"><defs>
      <linearGradient id="${id}g" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#fffbe0"/><stop offset=".45" stop-color="#ffd767"/><stop offset=".52" stop-color="#e99f26"/><stop offset="1" stop-color="#ffe9a0"/></linearGradient>
      <linearGradient id="${id}p" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#ffffff"/><stop offset="1" stop-color="#e6dcf7"/></linearGradient></defs>
      <g class="lk-lgr">${rays}</g>${bulbs}${big}${small}</svg>`;
  }
  const badge = () => `<svg class="lk-mono" viewBox="0 0 64 64" aria-hidden="true"><rect x="3" y="3" width="58" height="58" rx="14" fill="#2a1266" stroke="#ffd470" stroke-width="3"/><path d="M15 14h9v23h12v9H15Z" fill="#ffe7a4"/><path d="M31 20h9v23h12v9H31Z" fill="#ffc53d" stroke="#2a1266" stroke-width="2.5"/></svg>`;

  return { TAU, FACE, GLYPHS, WHEELS, STAGES, SPECIAL, icon, svgOf, star, mix, light, inkOf, cash, colorOf, wordOf, paintFace, paintBlur, paintHub, logo, badge };
})();
