/**
 * Phase 7: one place that formats Torchworn's performance numbers for both the in-game perf panel and Game Night's
 * 🔬 probe (window.Probe.line). Pure functions so the wording is unit-tested.
 */
export interface ServerStatsLite {
  playing?: number;
  rooms?: number;
  commandMs?: { p50: number | null; p95: number | null; max: number | null; n: number };
  tickMs?: { p95: number | null };
  packetBytesAvg?: number | null;
  rssMB?: number;
}

export interface ClientStatsLite {
  fps: number;
  cpuMs: number;
  calls: number;
  triangles: number;
  geometries: number;
  textures: number;
  quality: string;
}

/** Text for the co-op server line; `mode` says why there may be no server at all. */
export function formatServerLine(s: ServerStatsLite | null, mode: 'solo' | 'online'): string {
  if (mode === 'solo') return 'torchworn server — solo run (the dungeon runs in this browser)';
  if (!s) return 'torchworn server …';
  const c = s.commandMs;
  const cmd = c && c.n ? `cmd ${c.p50}/${c.p95}/${c.max} ms` : 'cmd — (no actions yet)';
  const kb = s.packetBytesAvg ? ` · ${(s.packetBytesAvg / 1024).toFixed(1)} kB/state` : '';
  return `torchworn server ${s.playing ?? 0} playing/${s.rooms ?? 0} rooms · ${cmd} · tick ${s.tickMs?.p95 ?? '—'} ms${kb}`;
}

export function formatClientLine(st: ClientStatsLite): string {
  return `torchworn ${st.fps} fps · ${st.cpuMs} ms cpu · ${st.calls} calls · ${(st.triangles / 1000).toFixed(1)}k tris · ${st.geometries} geo/${st.textures} tex · ${st.quality}`;
}

type ProbeApi = { on: boolean; line: (key: string, text: string | null) => void };

/** The Game Night probe, when this page is inside Game Night and it is switched on. */
export function gameNightProbe(): ProbeApi | null {
  const p = (globalThis as unknown as { Probe?: ProbeApi }).Probe;
  return p && typeof p.line === 'function' && p.on ? p : null;
}
