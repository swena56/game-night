import React, { useEffect, useRef, useState } from 'react';
import type { GameEngine } from '../core/engine';
import { AWARENESS_INFO, awarenessState, type AwarenessState } from '../core/awareness';
import { FEUD_CAP } from '../core/ecosystem';
import { illuminationAt } from '../core/illumination';
import { noiseLog, STIR_LIMIT } from '../core/noise';
import { revealedByLight, sensesLine } from '../core/senses';
import { SCENARIOS } from '../sim/ecoScenarios';
import { isSolid } from '../core/fov';
import { TileType, type Enemy } from '../core/types';
import { choiceOf, temperOf } from '../core/foeMind';

/**
 * Dev-only map of what the floor's creatures know (debug hosts only): the rules' light on every tile, how far the last
 * noise carried, each foe's state, where it is heading and its territory. Reads the state; changes nothing.
 */
const STATE_COLOR: Record<AwarenessState, string> = {
  unaware: '#64748b', suspicious: '#fde047', investigating: '#fb923c', engaged: '#ef4444', searching: '#c084fc', disengaged: '#38bdf8',
};
const mindLine = (e: Enemy) => {
  const d = choiceOf(e);
  const wait = [e.oozeCooldown > 0 ? `special in ${e.oozeCooldown}` : '', (e.moveCooldown ?? 0) > 0 ? `move in ${e.moveCooldown}` : '', e.windup ? 'winding up' : ''].filter(Boolean).join(', ');
  return `\n    ${temperOf(e.kind)}${d ? `: ${d.act} (${d.why}) ${Object.entries(d.scores).map(([k, v]) => `${k} ${v}`).join(', ')}` : ''}${wait ? `; ${wait}` : ''}`;
};
type Layer = 'light' | 'noise' | 'ground';
const S = 7;

export const EcoPanel: React.FC<{ engine: GameEngine }> = ({ engine }) => {
  const ref = useRef<HTMLCanvasElement>(null);
  const [layer, setLayer] = useState<Layer>('light');
  const [played, setPlayed] = useState<string[] | null>(null);
  const floor = engine.getFloor();
  const hero = engine.state.hero;
  const foes = floor.enemies.filter((e) => e.hp > 0 && !e.isAlly);
  const noise = noiseLog(floor).at(-1);

  useEffect(() => {
    const c = ref.current?.getContext('2d');
    if (!c) return;
    c.fillStyle = '#05070b';
    c.fillRect(0, 0, floor.width * S, floor.height * S);
    for (let y = 0; y < floor.height; y++) {
      for (let x = 0; x < floor.width; x++) {
        const t = floor.tiles[y * floor.width + x];
        if (t.type === TileType.Void) continue;
        if (isSolid(t.type)) c.fillStyle = '#1e293b';
        else if (layer === 'light') {
          const b = illuminationAt(floor, x, y, { hero }).brightness;
          c.fillStyle = `rgb(${Math.round(24 + b * 231)},${Math.round(24 + b * 190)},${Math.round(32 + b * 90)})`;
        } else if (layer === 'noise') {
          const d = noise ? noise.field[y * floor.width + x] : 9999;
          c.fillStyle = noise && d <= noise.radius ? `rgba(56,189,248,${1 - (d / (noise.radius + 1)) * 0.85})` : '#0f172a';
        } else {
          c.fillStyle = t.fire > 0 ? '#f97316' : t.toxicGas > 0.35 ? '#65a30d' : (t.oil ?? 0) > 0 ? '#a16207' : t.type === TileType.Ice ? '#a5c9dc' : t.type === TileType.Water ? '#0369a1' : t.type === TileType.Lava ? '#b91c1c' : '#334155';
        }
        c.fillRect(x * S, y * S, S, S);
      }
    }
    const mid = (n: number) => n * S + S / 2;
    c.fillStyle = 'rgba(163,230,53,0.55)';
    for (const i of floor.scent ?? []) c.fillRect((i % floor.width) * S + 2, Math.floor(i / floor.width) * S + 2, S - 4, S - 4);
    c.fillStyle = '#be123c';
    for (const b of floor.carrion ?? []) c.fillRect(b.x * S + 1, b.y * S + 1, S - 2, S - 2);
    for (const e of foes) {
      const col = STATE_COLOR[awarenessState(e)];
      if (e.targetX !== null && e.targetY !== null) {
        c.strokeStyle = col;
        c.beginPath();
        c.moveTo(mid(e.x), mid(e.y));
        c.lineTo(mid(e.targetX), mid(e.targetY));
        c.stroke();
      }
      if (e.homeX !== undefined && e.homeY !== undefined) {
        c.strokeStyle = 'rgba(148,163,184,0.6)';
        c.strokeRect(e.homeX * S + 1, e.homeY * S + 1, S - 2, S - 2);
      }
      c.fillStyle = col;
      c.beginPath();
      c.arc(mid(e.x), mid(e.y), S / 2, 0, 7);
      c.fill();
    }
    c.fillStyle = '#f8fafc';
    c.beginPath();
    c.arc(mid(hero.x), mid(hero.y), S / 2, 0, 7);
    c.fill();
  });

  const small: React.CSSProperties = { padding: '2px 6px', fontSize: 'var(--spd-fs-sm)' };
  const near = [...foes].sort((a, b) => Math.hypot(a.x - hero.x, a.y - hero.y) - Math.hypot(b.x - hero.x, b.y - hero.y)).slice(0, 8);
  return (
    <div data-testid="eco-panel" style={{ marginTop: 8 }}>
      <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap', alignItems: 'center' }}>
        <b>Ecosystem</b>
        {(['light', 'noise', 'ground'] as Layer[]).map((l) => (
          <button key={l} className={`spd-btn${layer === l ? ' spd-btn-accent' : ''}`} style={small} aria-pressed={layer === l} data-testid={`eco-${l}`} onClick={() => setLayer(l)}>{l}</button>
        ))}
      </div>
      <canvas ref={ref} width={floor.width * S} height={floor.height * S} style={{ width: '100%', marginTop: 5, imageRendering: 'pixelated' }} aria-label="Developer map of light, noise and what each foe knows" />
      <pre data-testid="eco-readout" style={{ margin: '5px 0 0', whiteSpace: 'pre-wrap', fontSize: 'var(--spd-fs-xs)' }}>
        {`${foes.length} foes, ${foes.filter((e) => e.aiState !== 'sleeping').length} awake; stir ${(floor.stir ?? 0).toFixed(1)}/${STIR_LIMIT}, feuds ${floor.feuds ?? 0}/${FEUD_CAP}, bodies ${floor.carrion?.length ?? 0}\n`}
        {`you are ${revealedByLight(floor, hero) ? 'given away by the light here' : 'only as visible as your torch'}\n`}
        {noise ? `last noise (${noise.x},${noise.y}) carried ${noise.radius}, brought ${noise.heard.length}\n` : 'no noise yet\n'}
        {near.map((e) => {
          const st = awarenessState(e);
          return `${e.name} (${e.x},${e.y}) ${e.aiState === 'sleeping' ? 'asleep' : st} ${e.awareness ?? 0}%${e.targetX !== null ? ` -> (${e.targetX},${e.targetY})` : ''}${e.search ? ` ${e.search.left}t left` : ''} [${sensesLine(e.kind) || 'plain senses'}]${mindLine(e)}`;
        }).join('\n')}
      </pre>
      <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap', marginTop: 5 }}>
        {SCENARIOS.map((s) => <button key={s.id} className="spd-btn" style={small} title={s.what} onClick={() => setPlayed(s.run().lines)}>▶ {s.id}</button>)}
      </div>
      {played && <pre data-testid="eco-scenario" style={{ margin: '5px 0 0', whiteSpace: 'pre-wrap', fontSize: 'var(--spd-fs-xs)' }}>{played.join('\n')}</pre>}
      <div style={{ fontSize: 'var(--spd-fs-xs)' }}>
        {(Object.keys(STATE_COLOR) as AwarenessState[]).map((k) => <span key={k} style={{ color: STATE_COLOR[k], marginRight: 6 }}>● {AWARENESS_INFO[k].label.split(':')[0].split(' —')[0]}</span>)}
      </div>
    </div>
  );
};
