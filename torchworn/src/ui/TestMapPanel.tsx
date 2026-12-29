import React, { useEffect, useMemo, useState } from 'react';
import { UiIcon } from './UiIcon';
import { EcoPanel } from './EcoPanel';
import { GearPanel } from './GearPanel';
import { BossLabPanel } from './BossLabPanel';
import { ENEMY_TEMPLATES, ITEM_TEMPLATES } from '../core/content';
import type { GameEngine } from '../core/engine';
import { sanityOf, sanityOutlook, solaceLeft } from '../core/sanity';
import type { EliteAffix, EnemyKind } from '../core/types';

/**
 * Dev-only test map panel (debug hosts only; see debugHost.ts). Loads the open arena (core/testMap.ts) in any region and
 * spawns any monster or item, next to the hero or on a tapped tile. Opened with `?testmap=1` on the standalone page, or
 * from Debug Tools.
 */
export type TestPlacement = { what: 'enemy' | 'item' } | null;

export interface TestSpawnSpec {
  kind: EnemyKind;
  count: number;
  elite: EliteAffix | '';
  asleep: boolean;
  ally: boolean;
  item: string;
  level: number;
  qty: number;
}

const REGIONS: [number, string][] = [
  [1, 'Cisterns (1)'],
  [6, 'Gaol (6)'],
  [11, 'Warren (11)'],
  [16, 'Underhold (16)'],
  [21, 'Sanctum (21)'],
];

/** Place the current enemy spec at (x, y): `count` of them, spread over the nearest open tiles. */
export function spawnEnemies(engine: GameEngine, spec: TestSpawnSpec, x: number, y: number): void {
  for (let i = 0; i < spec.count; i++) {
    engine.debugSpawnEnemyAt(spec.kind, x, y, { elite: spec.elite || undefined, asleep: spec.asleep, ally: spec.ally });
  }
}

/** The rules' own view of the light and the mind at the hero's feet. */
export function illuminationReadout(engine: GameEngine): string {
  const h = engine.state.hero;
  const o = sanityOutlook(engine.getFloor(), h);
  const src = o.light.sources.map((s) => `${s.kind} ${s.brightness.toFixed(2)}/${s.comfort.toFixed(2)}`).join(', ') || 'none';
  return `${o.band}: light ${o.light.brightness.toFixed(2)}, comfort ${o.light.comfort.toFixed(2)}\n${src}\nsanity ${sanityOf(h).toFixed(1)} ${o.rate >= 0 ? '+' : ''}${o.rate.toFixed(2)}/turn (${o.reason})\ngrace ${o.grace}, dark turns ${h.darkTurns ?? 0}, comfort left ${solaceLeft(engine.getFloor(), h).toFixed(0)}\nnotice ${(h.hollowNotice ?? 0).toFixed(0)} (stage ${h.hollowStage ?? 0})`;
}

export const TestMapPanel: React.FC<{
  engine: GameEngine;
  spec: TestSpawnSpec;
  onSpec: (s: TestSpawnSpec) => void;
  placement: TestPlacement;
  onPlacement: (p: TestPlacement) => void;
  onRefresh: () => void;
  onClose: () => void;
}> = ({ engine, spec, onSpec, placement, onPlacement, onRefresh, onClose }) => {
  const [folded, setFolded] = useState(false);
  // god mode is on by default in the test map, so a pack of bosses can be watched without dying
  useEffect(() => {
    engine.debugGodMode = true;
    onRefresh();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [engine]);
  const set = (patch: Partial<TestSpawnSpec>) => onSpec({ ...spec, ...patch });
  const itemGroups = useMemo(() => {
    const groups = new Map<string, { id: string; name: string }[]>();
    for (const t of Object.values(ITEM_TEMPLATES)) {
      const list = groups.get(t.category) ?? [];
      list.push({ id: t.templateId, name: t.name });
      groups.set(t.category, list);
    }
    return [...groups.entries()].sort((a, b) => a[0].localeCompare(b[0]));
  }, []);
  const enemyKinds = useMemo(
    () => (Object.keys(ENEMY_TEMPLATES) as EnemyKind[]).sort((a, b) => ENEMY_TEMPLATES[a].name.localeCompare(ENEMY_TEMPLATES[b].name)),
    []
  );
  const hero = engine.state.hero;
  const act = (fn: () => void) => () => {
    fn();
    onRefresh();
  };
  const row: React.CSSProperties = { display: 'flex', gap: 4, flexWrap: 'wrap', alignItems: 'center', marginTop: 5 };
  const sel: React.CSSProperties = { maxWidth: 190, padding: '3px 4px', fontSize: 'var(--spd-fs-md)' };
  const btn = (on = false): string => `spd-btn${on ? ' spd-btn-accent' : ''}`;

  return (
    <div
      className="spd-card"
      data-testid="test-map-panel"
      onClick={(e) => e.stopPropagation()}
      onPointerDown={(e) => e.stopPropagation()}
      style={{
        position: 'absolute',
        right: 8,
        top: 112,
        zIndex: 44,
        width: folded ? 'auto' : 290,
        padding: '6px 8px',
        fontSize: 'var(--spd-fs-md)',
        background: 'rgba(10, 12, 16, 0.92)',
        pointerEvents: 'auto',
        maxHeight: 'calc(100vh - 130px)',
        overflowY: 'auto',
      }}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 6 }}>
        <strong><UiIcon name="potion" size={14} /> Test map (dev)</strong>
        <span style={{ display: 'flex', gap: 4 }}>
          <button className="spd-btn" style={{ padding: '1px 6px' }} onClick={() => setFolded((f) => !f)} aria-label={folded ? 'Expand test panel' : 'Fold test panel'}>
            {folded ? '▸' : '▾'}
          </button>
          <button className="spd-btn" style={{ padding: '1px 6px' }} onClick={onClose} aria-label="Close test panel"><UiIcon name="close" size={14} /></button>
        </span>
      </div>
      {!folded && (
        <>
          <div style={row}>
            {REGIONS.map(([d, label]) => (
              <button key={d} className={btn(engine.state.currentDepth === d)} style={{ padding: '2px 6px', fontSize: 'var(--spd-fs-sm)' }} onClick={act(() => engine.debugLoadTestMap(d))}>
                {label}
              </button>
            ))}
          </div>

          <div style={{ ...row, marginTop: 8 }}>
            <b>Monster</b>
            <select aria-label="Monster" className="spd-btn" style={sel} value={spec.kind} onChange={(e) => set({ kind: e.target.value as EnemyKind })}>
              {enemyKinds.map((k) => (
                <option key={k} value={k}>
                  {ENEMY_TEMPLATES[k].name}{ENEMY_TEMPLATES[k].isBoss ? ' (boss)' : ''}
                </option>
              ))}
            </select>
          </div>
          <div style={row}>
            <select aria-label="How many" className="spd-btn" style={sel} value={spec.count} onChange={(e) => set({ count: Number(e.target.value) })}>
              {[1, 2, 3, 5, 8].map((n) => <option key={n} value={n}>×{n}</option>)}
            </select>
            <select aria-label="Elite affix" className="spd-btn" style={sel} value={spec.elite} onChange={(e) => set({ elite: e.target.value as EliteAffix | '' })}>
              <option value="">normal</option>
              {(['vampiric', 'explosive', 'swift', 'shielded'] as EliteAffix[]).map((a) => <option key={a} value={a}>elite: {a}</option>)}
            </select>
            <label><input type="checkbox" checked={spec.asleep} onChange={(e) => set({ asleep: e.target.checked })} /> asleep</label>
            <label><input type="checkbox" checked={spec.ally} onChange={(e) => set({ ally: e.target.checked })} /> ally</label>
          </div>
          <div style={row}>
            <button className={btn()} onClick={act(() => spawnEnemies(engine, spec, hero.x, hero.y - 2))}>Spawn near me</button>
            <button className={btn(placement?.what === 'enemy')} onClick={() => onPlacement(placement?.what === 'enemy' ? null : { what: 'enemy' })}>
              {placement?.what === 'enemy' ? 'Tap a tile…' : 'Place by tap'}
            </button>
          </div>

          <div style={{ ...row, marginTop: 8 }}>
            <b>Item</b>
            <select aria-label="Item" className="spd-btn" style={sel} value={spec.item} onChange={(e) => set({ item: e.target.value })}>
              {itemGroups.map(([cat, list]) => (
                <optgroup key={cat} label={cat}>
                  {list.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
                </optgroup>
              ))}
            </select>
          </div>
          <div style={row}>
            <select aria-label="Upgrade level" className="spd-btn" style={sel} value={spec.level} onChange={(e) => set({ level: Number(e.target.value) })}>
              {[0, 1, 2, 3, 5, 10].map((n) => <option key={n} value={n}>+{n}</option>)}
            </select>
            <select aria-label="Quantity" className="spd-btn" style={sel} value={spec.qty} onChange={(e) => set({ qty: Number(e.target.value) })}>
              {[1, 3, 10, 100].map((n) => <option key={n} value={n}>qty {n}</option>)}
            </select>
          </div>
          <div style={row}>
            <button className={btn()} onClick={act(() => engine.debugSpawnItem(spec.item, spec.level))}>To bag</button>
            <button className={btn()} onClick={act(() => engine.debugDropItemAt(spec.item, hero.x, hero.y, spec.level, spec.qty))}>Drop at feet</button>
            <button className={btn(placement?.what === 'item')} onClick={() => onPlacement(placement?.what === 'item' ? null : { what: 'item' })}>
              {placement?.what === 'item' ? 'Tap a tile…' : 'Place by tap'}
            </button>
          </div>

          <div style={{ ...row, marginTop: 8 }}>
            <button className={btn()} onClick={act(() => engine.debugFullHeal())}><UiIcon name="heart" size={14} /> Heal</button>
            <button className={btn(engine.debugGodMode)} aria-pressed={engine.debugGodMode} onClick={act(() => { engine.debugGodMode = !engine.debugGodMode; })}>
              <UiIcon name="shield" size={14} /> God {engine.debugGodMode ? 'on' : 'off'}
            </button>
            <button className={btn()} onClick={act(() => engine.debugClearEnemies())}><UiIcon name="trash" size={14} /> Clear monsters</button>
            <button className={btn()} onClick={act(() => engine.debugLoadTestMap(engine.state.currentDepth))}>↺ Reset map</button>
          </div>

          <div style={{ ...row, marginTop: 8 }}>
            <b>Darkness</b>
            {[100, 70, 50, 30, 10].map((v) => (
              <button key={v} className={btn()} style={{ padding: '2px 6px' }} data-testid={`dev-sanity-${v}`} onClick={act(() => engine.debugSetSanity(v))}>{v}</button>
            ))}
          </div>
          <div style={row}>
            <button className={btn()} data-testid="dev-torch-out" onClick={act(() => engine.debugSetTorch(0))}>Torch out</button>
            <button className={btn()} data-testid="dev-torch-dying" onClick={act(() => engine.debugSetTorch(26))}>Dying</button>
            <button className={btn()} onClick={act(() => engine.debugSetTorch(450))}>Full</button>
          </div>
          <div style={row}>
            {[10, 50, 150].map((n) => (
              <button key={n} className={btn()} data-testid={`dev-pass-${n}`} onClick={act(() => engine.debugPassTurns(n))}>Pass {n}</button>
            ))}
            {([['strange', engine.getFloor().strange], ['echo', engine.getFloor().echoes?.[0]], ['veiled', engine.getFloor().veiled], ['way', engine.getFloor().ways?.[0]], ['sign', engine.getFloor().signs?.[0]]] as const).map(([k, d]) => d && (
              <button key={k} className={btn()} data-testid={`dev-go-${k}`} onClick={act(() => engine.debugGoToRoom(engine.getFloor().tiles[('fy' in d ? d.fy * engine.getFloor().width + d.fx : d.y * engine.getFloor().width + d.x)].roomId))}>Go: {k}</button>
            ))}
            <button className={btn()} data-testid="dev-hollow-stalk" onClick={act(() => engine.debugSummonHollow('stalk'))}>Hollow follows</button>
            <button className={btn()} data-testid="dev-hollow-hunt" onClick={act(() => engine.debugSummonHollow('hunt'))}>Hollow hunts</button>
          </div>
          <pre data-testid="dev-illumination" style={{ margin: '5px 0 0', whiteSpace: 'pre-wrap', fontSize: 'var(--spd-fs-xs)' }}>{illuminationReadout(engine)}</pre>
          <BossLabPanel engine={engine} onRefresh={onRefresh} />
          <GearPanel engine={engine} onRefresh={onRefresh} />
          <EcoPanel engine={engine} />
        </>
      )}
    </div>
  );
};
