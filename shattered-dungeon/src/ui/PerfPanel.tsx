/** The performance panel, its dev diagnostics, and the GPU soak controls. Moved out of App.tsx whole (TW-107). */
import { useEffect, useRef, useState } from 'react';
import type { DungeonRenderer } from '../render/scene';
import { GameEngine } from '../core/engine';
import type { SoakVariant } from '../render/soakFlags';
import { SOAK_VARIANTS } from '../render/soakFlags';
import type { TerrainMemorySnapshot as SoakTerrainMemory } from '../render/terrainMemory';
import type { ServerStatsLite } from './perfProbe';
import { gameNightProbe } from './perfProbe';
import { formatServerLine } from './perfProbe';
import { formatClientLine } from './perfProbe';
import { formatBenchmark } from '../render/benchmark';
import { BUILD_ID } from '../buildInfo';

/** Format bytes in MiB without pulling Three.js resource walkers into the entry chunk (TW-603). */
function formatMiB(bytes: number): string {
  return `${(bytes / (1024 * 1024)).toFixed(bytes < 10 * 1024 * 1024 ? 1 : 0)} MiB`;
}

/** Performance panel (#2588 item 10): refreshed twice a second from the renderer. */
interface RunDiag {
  seed: string;
  heroClass: string;
  depth: number;
  turn: number;
  status: string;
  auto: ReturnType<DungeonRenderer['autoQualityStatus']>;
}

export function PerfPanel({
  show,
  getStats,
  getRenderer,
  online,
  getServer,
  getRun,
  getRepro,
  soak,
}: {
  getRun: () => RunDiag | null;
  getRepro: () => string | null;
  soak: SoakControls;
  getRenderer: () => DungeonRenderer | null;
  show: boolean;
  getStats: () => ReturnType<DungeonRenderer['getPerfStats']> | null;
  online: boolean;
  getServer: () => Promise<ServerStatsLite | null>;
}) {
  const [st, setSt] = useState<ReturnType<DungeonRenderer['getPerfStats']> | null>(null);
  const [srv, setSrv] = useState<ServerStatsLite | null>(null);
  const getStatsRef = useRef(getStats);
  const getServerRef = useRef(getServer);
  getStatsRef.current = getStats;
  getServerRef.current = getServer;
  useEffect(() => {
    // Phase 7: runs while the panel or Game Night's 🔬 probe is on, so the probe shows Torchworn's own numbers
    // (the shell's "server frame" line only covers real-time games and reads idle during a Torchworn match).
    let n = 0;
    let srvNow: ServerStatsLite | null = null;
    const id = window.setInterval(() => {
      const probe = gameNightProbe();
      if (!show && !probe) return;
      const s = getStatsRef.current();
      if (show) setSt(s);
      if (online && n++ % 4 === 0) {
        void getServerRef.current().then((v) => {
          srvNow = v;
          if (show) setSrv(v);
        });
      }
      if (probe) {
        probe.line('torchworn', s ? formatClientLine(s) : null);
        probe.line('torchworn-server', formatServerLine(srvNow, online ? 'online' : 'solo'));
      }
    }, 500);
    return () => {
      window.clearInterval(id);
      const probe = gameNightProbe();
      probe?.line('torchworn', null);
      probe?.line('torchworn-server', null);
    };
  }, [show, online]);
  const [bench, setBench] = useState<{ running: boolean; label: string; pct: number; report: string } | null>(null);
  const runBench = async () => {
    const r = getRenderer();
    if (!r || bench?.running) return;
    setBench({ running: true, label: 'low', pct: 0, report: '' });
    try {
      const results = await r.runBenchmark(['low', 'high'], 25, (label, f) => setBench((b) => b && { ...b, label, pct: Math.round(f * 100) }));
      const canvas = document.querySelector('.spd-viewport canvas');
      const report = formatBenchmark({
        userAgent: navigator.userAgent, gpu: r.gpuName(), dpr: window.devicePixelRatio || 1,
        viewport: canvas ? `${canvas.clientWidth}×${canvas.clientHeight}` : `${window.innerWidth}×${window.innerHeight}`,
      }, results);
      setBench({ running: false, label: '', pct: 100, report });
    } catch (e) {
      setBench({ running: false, label: '', pct: 0, report: `Benchmark failed: ${String(e)}` });
    }
  };
  if (!show || !st) return null;
  return (
    <div className="spd-perf-panel" data-testid="perf-panel">
      <div className="spd-perf-bench">
        {bench?.running ? (
          <span>Benchmarking {bench.label}… {bench.pct}% (keep this tab in front)</span>
        ) : (
          <button type="button" onClick={() => void runBench()} data-testid="perf-bench">Run benchmark (~1 min)</button>
        )}
        {bench?.report && !bench.running && (
          <>
            <textarea readOnly value={bench.report} rows={7} data-testid="perf-bench-report" onFocus={(e) => e.currentTarget.select()} />
            <button type="button" onClick={() => void navigator.clipboard?.writeText(bench.report)}>Copy report</button>
          </>
        )}
      </div>
      <div>
        <b>{st.fps}</b> rendered fps{st.idle ? ' (idle)' : ''} · {st.browserFps} browser fps · {st.quality}
      </div>
      <div>
        {st.avgMs}/{st.p95Ms} ms avg/p95 frame · {st.cpuMs} ms CPU update + render · {st.resolution}
      </div>
      <div>
        {st.calls} calls · {(st.triangles / 1000).toFixed(1)}k tris · {st.programs} programs
      </div>
      <div>
        {st.geometries} geos · {st.textures} tex · {st.lights} lights ({st.shadowLights} shadow) · {st.particles} particles
      </div>
      <div>
        props +{st.props.built} ={st.props.kept} −{st.props.removed} · LOD −{st.lodCulled} parts · GPU {st.gpuMs !== null ? `${st.gpuMs.toFixed(1)} ms` : st.gpuTimingSupported ? 'sampling…' : 'unavailable'}
      </div>
      <div>
        ≈{formatMiB(st.memory.textureBytes)} tex · {formatMiB(st.memory.geometryBytes)} geo · {formatMiB(st.memory.targetBytes)} targets (estimate)
      </div>
      <div>{formatServerLine(srv, online ? 'online' : 'solo')}</div>
      <RunDiagLine getRun={getRun} getRepro={getRepro} />
      <SoakSection soak={soak} />
    </div>
  );
}

/** Dev diagnostics (phase 6 §14): which build and run this is, what Auto graphics is doing, and a repro snapshot. */
function RunDiagLine({ getRun, getRepro }: { getRun: () => RunDiag | null; getRepro: () => string | null }) {
  const [copied, setCopied] = useState<string | null>(null);
  const run = getRun();
  if (!run) return null;
  const auto = run.auto.enabled
    ? `Auto → ${run.auto.quality}${run.auto.sharp ? ' sharp' : ''} (${run.auto.windows ? `${run.auto.lastFps} fps over ${run.auto.windows} windows` : 'measuring'})`
    : 'Auto off';
  return (
    <div className="spd-perf-run" data-testid="perf-run">
      build {BUILD_ID} · seed {run.seed} · {run.heroClass} · floor {run.depth} · turn {run.turn} · {run.status} · {auto}{' '}
      <button
        type="button"
        data-testid="perf-copy-repro"
        onClick={() => {
          const text = getRepro();
          if (!text) return;
          void navigator.clipboard?.writeText(text).then(
            () => setCopied(`copied ${Math.round(text.length / 1024)} kB`),
            () => setCopied('clipboard blocked'),
          );
        }}
      >
        Copy repro
      </button>
      {copied && <span> {copied}</span>}
    </div>
  );
}

export interface SoakRun {
  variant: SoakVariant;
  minutes: number;
  startedAt: number;
  runs: number;
  lost: number;
  firstLostMin: number;
  lastReport: number;
  timer: number;
  saved: { engine: GameEngine; memory: SoakTerrainMemory | null; camera: unknown };
  engine: GameEngine;
  steps: Generator<void, unknown, void> | null;
  onLost: () => void;
}
export interface SoakView {
  variant: SoakVariant;
  startedAt: number;
  minutes: number;
  floor: number;
  runs: number;
  lost: number;
}
interface SoakControls {
  view: SoakView | null;
  result: string;
  canStart: boolean;
  start: (variant: SoakVariant, minutes: number) => void;
  stop: () => void;
}

/** Perf panel: start a GPU soak test (one suspect off, bot plays, results go to the dev diagnostics log). */
function SoakSection({ soak }: { soak: SoakControls }) {
  const [variant, setVariant] = useState<SoakVariant>('baseline');
  const [minutes, setMinutes] = useState(30);
  if (soak.view) {
    return (
      <div className="spd-perf-bench">
        <button type="button" onClick={soak.stop} data-testid="soak-stop">Stop soak test</button>
      </div>
    );
  }
  return (
    <div className="spd-perf-bench" data-testid="soak-section">
      <div>
        <b>GPU soak test</b>: a bot plays a throwaway run (your run is kept aside) with one suspect switched off. Leave
        the screen on; results are logged.
      </div>
      <select value={variant} onChange={(e) => setVariant(e.target.value as SoakVariant)} aria-label="Soak variant">
        {SOAK_VARIANTS.map((v) => (
          <option key={v.id} value={v.id} title={v.hint}>{v.label}</option>
        ))}
      </select>
      <select value={minutes} onChange={(e) => setMinutes(Number(e.target.value))} aria-label="Soak minutes">
        {[1, 10, 20, 30, 45].map((m) => <option key={m} value={m}>{m} min</option>)}
      </select>
      <button type="button" disabled={!soak.canStart} onClick={() => soak.start(variant, minutes)} data-testid="soak-start">
        Start soak test
      </button>
      {soak.result && <div data-testid="soak-result">Last soak: {soak.result}</div>}
    </div>
  );
}

/** While a soak runs: which variant, time left, and a way out. */
export function SoakChip({ view, onStop }: { view: SoakView; onStop: () => void }) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const t = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(t);
  }, []);
  const left = Math.max(0, view.startedAt + view.minutes * 60000 - now);
  const mm = Math.floor(left / 60000);
  const ss = Math.floor((left % 60000) / 1000).toString().padStart(2, '0');
  return (
    <div className="spd-soak-chip" role="status" data-testid="soak-chip">
      🔥 Soak: {SOAK_VARIANTS.find((v) => v.id === view.variant)?.label} · {mm}:{ss} left · floor {view.floor}
      {view.lost ? ` · ${view.lost} lost` : ''}
      <button type="button" className="spd-btn" onClick={onStop}>Stop</button>
    </div>
  );
}
