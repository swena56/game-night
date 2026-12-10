// 🔬 Probe: a small box of timing numbers over any screen, for chasing stutter and lag.
// Turn on from Settings, with ?probe=1 in the address (?probe=0 turns it off), or the ` key; remembered on this device.
// Shows the page's frame rate and frame times, how often the server's messages land (and the longest gap), and the
// server's own frame loop (/api/ping, public, so it works on a phone too). A game can add its own lines: Probe.line('key', 'text') (null removes it).
// Plain script, part of the shell bundle; also loaded on its own by tests. Needs nothing from app.js.
const Probe = (() => {
  const KEY = 'gn.probe';
  let on = false;
  try {
    const q = new URLSearchParams(location.search);
    if (q.has('probe')) localStorage.setItem(KEY, q.get('probe') === '0' ? '0' : '1');
    on = localStorage.getItem(KEY) === '1';
  } catch {}
  const frames = [], packets = [], extra = new Map();
  let raf = 0, last = 0, lastPacket = 0, shownAt = 0, health = null, healthAt = 0, box = null;
  const trim = (a, cut) => { while (a.length && a[0][0] < cut) a.shift(); };
  const vals = (a) => a.map((x) => x[1]);
  const avg = (a) => (a.length ? a.reduce((p, q) => p + q, 0) / a.length : 0);
  const mx = (a) => (a.length ? Math.max(...a) : 0);
  const bad = (cond, t) => (cond ? `<span class="bad">${t}</span>` : String(t));

  function tick() {
    raf = requestAnimationFrame(tick);
    const now = performance.now();
    if (last) frames.push([now, now - last]);
    last = now;
    const cut = now - 2000;
    trim(frames, cut); trim(packets, cut);
    if (now - healthAt > 2000) {   // the server's frame loop: is it keeping time?
      healthAt = now;
      fetch('/api/ping', { cache: 'no-store' }).then((r) => r.json()).then((h) => { health = h.frameMs || null; }).catch(() => {});
    }
    if (now - shownAt < 250) return;
    shownAt = now;
    if (!box || !box.isConnected) {
      box = document.createElement('div'); box.id = 'gnProbe'; box.className = 'gn-probe';
      box.setAttribute('aria-hidden', 'true'); document.body.append(box);
    }
    const fr = vals(frames), pk = vals(packets), h = health;
    const stats = {
      fps: fr.length / 2, frameAvg: avg(fr), frameMax: mx(fr), slowFrames: fr.filter((x) => x > 50).length,
      msgPerSec: pk.length / 2, msgGapAvg: avg(pk), msgGapMax: mx(pk), server: h,
    };
    window.__probe = stats;
    const lines = [
      `fps ${stats.fps.toFixed(0)}  frame ${stats.frameAvg.toFixed(0)}/${bad(stats.frameMax > 50, stats.frameMax.toFixed(0))} ms  slow ${bad(stats.slowFrames > 2, stats.slowFrames)}`,
      pk.length ? `server msgs ${stats.msgPerSec.toFixed(0)}/s  gap ${stats.msgGapAvg.toFixed(0)}/${bad(stats.msgGapMax > 150, stats.msgGapMax.toFixed(0))} ms` : 'server msgs —',
      // n == 0 means no real-time game is ticking; turn-based games (and Torchworn, which has its own server line) never use this loop
      h && h.p50 == null ? 'server frame — idle (no real-time game ticking)' : h ? `server frame ${h.p50}/${h.p95}/${bad(h.max > 50, h.max)} ms  late ${bad(h.late > 0, h.late)}` : 'server frame …',
      ...extra.values(),
    ];
    box.innerHTML = lines.join('\n');
  }

  function set(v) {
    on = !!v;
    try { localStorage.setItem(KEY, on ? '1' : '0'); } catch {}
    cancelAnimationFrame(raf); raf = 0; last = 0;
    if (on) raf = requestAnimationFrame(tick);
    else { box?.remove(); box = null; frames.length = 0; packets.length = 0; window.__probe = null; }
    window.dispatchEvent(new CustomEvent('gn:probe', { detail: on }));
  }

  window.addEventListener('keydown', (e) => {
    if (e.code !== 'Backquote' || e.repeat || e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.target?.closest?.('input,textarea,select,[contenteditable]')) return;
    set(!on);
  });
  if (on) {
    if (document.body) raf = requestAnimationFrame(tick);
    else document.addEventListener('DOMContentLoaded', () => { if (on && !raf) raf = requestAnimationFrame(tick); });
  }

  return {
    get on() { return on; },
    set,
    // a message from the server landed (app.js calls it for every state and fast message)
    packet() {
      if (!on) return;
      const t = performance.now();
      if (lastPacket) packets.push([t, t - lastPacket]);
      lastPacket = t;
    },
    // a game's own line in the box (escaped by the caller: it is set as HTML so it can use <span class="bad">)
    line(key, html) { if (html == null) extra.delete(key); else extra.set(key, html); },
    bad,
  };
})();
window.Probe = Probe;
