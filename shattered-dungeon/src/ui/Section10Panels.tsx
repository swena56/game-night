import React, { useEffect, useState } from 'react';
import type { HeroClass } from '../core/types';
import {
  COLOR_VISION_MODES,
  ELEMENT_PALETTES,
  RARITY_PALETTES,
  TELEGRAPH_PALETTES,
  type ColorVision,
} from './colorVision';
import {
  copySeed,
  encodeSeedShareCard,
  formatSeedCardText,
  generateRandomSeed,
  parseSeedShareCard,
  type SeedShareCard,
} from './copySeed';
import {
  attackSandboxDummy,
  createSandboxState,
  resetSandbox,
  SANDBOX_WEAPONS,
  switchSandboxLoadout,
  type SandboxAttackMode,
  type SandboxDummyKind,
} from './hearthSandbox';
import {
  cycleActionBarMode,
  setMobileInputMode,
  toggleLogCollapsed,
  type HudLayoutPrefs,
  type MobileInputMode,
} from './hudLayout';
import {
  parseReplay,
  rotatePointForCamera,
  serializeReplay,
  stepReplayIndex,
  type ReplayBundle,
} from './replayViewer';

/** #93: Customizable HUD layout & compact mobile controls. */
export const HudLayoutControls: React.FC<{
  prefs: HudLayoutPrefs;
  onChange: (next: HudLayoutPrefs) => void;
}> = ({ prefs, onChange }) => (
  <div className="spd-inspect-box" data-testid="hud-layout-controls">
    <strong>HUD Layout &amp; Mobile Ergonomics</strong>
    <div className="spd-action-row" style={{ justifyContent: 'flex-start', marginTop: 6 }}>
      <button
        className={`spd-btn ${prefs.actionBarMode === 'compact' ? 'spd-btn-accent' : ''}`}
        aria-pressed={prefs.actionBarMode === 'compact'}
        onClick={() => onChange(cycleActionBarMode(prefs))}
      >
        Action Bar: {prefs.actionBarMode === 'compact' ? 'Compact' : 'Standard'}
      </button>
      <button
        className={`spd-btn ${prefs.logCollapsed ? 'spd-btn-accent' : ''}`}
        aria-pressed={prefs.logCollapsed}
        onClick={() => onChange(toggleLogCollapsed(prefs))}
      >
        Log Panel: {prefs.logCollapsed ? 'Collapsed' : 'Expanded'}
      </button>
    </div>
    <div className="spd-hint-line" style={{ marginTop: 6 }}>Mobile Movement Input</div>
    <div className="spd-action-row" style={{ justifyContent: 'flex-start', marginTop: 4 }} role="group" aria-label="Mobile movement mode">
      {(['auto', 'dpad', 'tap'] as MobileInputMode[]).map((mode) => (
        <button
          key={mode}
          className={`spd-btn ${prefs.mobileInputMode === mode ? 'spd-btn-accent' : ''}`}
          aria-pressed={prefs.mobileInputMode === mode}
          onClick={() => onChange(setMobileInputMode(prefs, mode))}
        >
          {mode === 'auto' ? 'Auto' : mode === 'dpad' ? 'Thumb D-Pad' : 'Tap-to-Move'}
        </button>
      ))}
    </div>
  </div>
);

/** #95: Live preview of elemental, rarity, and telegraph colors + distinct icon shapes. */
export const ColorVisionPalettePreview: React.FC<{ mode: ColorVision }> = ({ mode }) => {
  const elems = Object.values(ELEMENT_PALETTES[mode]);
  const rarities = Object.values(RARITY_PALETTES[mode]);
  const telegraphs = Object.values(TELEGRAPH_PALETTES[mode]);
  const label = COLOR_VISION_MODES.find((m) => m.id === mode)?.label ?? 'Off';
  return (
    <div className="spd-inspect-box" data-testid="cvd-palette-preview" aria-label={`Palette preview for ${label}`}>
      <div className="spd-hint-line">High-contrast status &amp; shape cues ({label})</div>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginTop: 4 }}>
        {elems.map((e) => (
          <span key={e.label} className="spd-cvd-chip" style={{ color: e.color, background: e.bg, borderColor: e.color }}>
            <span aria-hidden="true">{e.shape}</span> {e.label}
          </span>
        ))}
        {telegraphs.map((t) => (
          <span key={t.label} className="spd-cvd-chip" style={{ color: t.color, background: t.bg, borderColor: t.color }}>
            <span aria-hidden="true">{t.shape}</span> {t.label}
          </span>
        ))}
        {rarities.map((r) => (
          <span key={r.label} className="spd-cvd-chip" style={{ color: r.color, background: r.bg, borderColor: r.color }}>
            <span aria-hidden="true">{r.shape}</span> {r.label}
          </span>
        ))}
      </div>
    </div>
  );
};

/** #97: Instant "Re-roll Seed" & Seed-Sharing Card with copy/paste. */
export const SeedSharePanel: React.FC<{
  card: SeedShareCard;
  onApplyCard?: (card: SeedShareCard) => void;
}> = ({ card, onApplyCard }) => {
  const [pasteText, setPasteText] = useState('');
  const [status, setStatus] = useState<string | null>(null);
  const encoded = encodeSeedShareCard(card);

  return (
    <div className="spd-inspect-box" data-testid="seed-share-panel">
      <strong>Seed-Sharing Card</strong>
      <div className="spd-hint-line">{formatSeedCardText(card)}</div>
      <div className="spd-action-row" style={{ justifyContent: 'flex-start', marginTop: 6 }}>
        <button
          className="spd-btn spd-btn-accent"
          onClick={() => void copySeed(encoded).then((ok) => setStatus(ok ? 'Copied share card!' : 'Copy failed'))}
        >
          📋 Copy Share Card
        </button>
        {onApplyCard && (
          <button
            className="spd-btn"
            onClick={() => {
              const nextSeed = generateRandomSeed();
              onApplyCard({ ...card, seed: nextSeed });
              setStatus(`Re-rolled seed: ${nextSeed}`);
            }}
          >
            🎲 Re-roll Seed
          </button>
        )}
      </div>
      {onApplyCard && (
        <div style={{ display: 'flex', gap: 6, marginTop: 6 }}>
          <input
            type="text"
            aria-label="Paste seed or share card"
            placeholder="Paste seed or TW1|seed=... card"
            value={pasteText}
            onChange={(e) => setPasteText(e.target.value)}
            style={{ flex: 1 }}
          />
          <button
            className="spd-btn"
            onClick={() => {
              const parsed = parseSeedShareCard(pasteText);
              if (!parsed) {
                setStatus('Invalid seed or share card');
                return;
              }
              onApplyCard(parsed);
              setPasteText('');
              setStatus(`Loaded seed ${parsed.seed}`);
            }}
          >
            Load
          </button>
        </div>
      )}
      {status && <div className="spd-hint-line" role="status" style={{ marginTop: 4 }}>{status}</div>}
    </div>
  );
};

/** #98: Sanctuary Training Courtyard sandbox modal. */
export const HearthSandboxModal: React.FC<{
  heroClass: HeroClass;
  onClose: () => void;
}> = ({ heroClass, onClose }) => {
  const [sim, setSim] = useState(() => createSandboxState({ heroClass }));
  const hpPct = Math.max(0, Math.min(100, Math.round((sim.dummy.hp / sim.dummy.maxHp) * 100)));

  const fireAttack = (mode: SandboxAttackMode) => {
    setSim((prev) => attackSandboxDummy(prev, mode).state);
  };

  return (
    <div className="spd-modal-backdrop" onClick={onClose}>
      <section className="spd-modal" role="dialog" aria-modal="true" aria-labelledby="spd-sandbox-title" onClick={(e) => e.stopPropagation()} data-testid="hearth-sandbox-modal">
        <div className="spd-modal-head">
          <h3 id="spd-sandbox-title">Sanctuary Training Courtyard</h3>
          <button className="spd-btn" onClick={onClose}>Close</button>
        </div>
        <div className="spd-hint-line">
          Test weapons, spells, and elemental combos safely before descending.
        </div>

        <div className="spd-inspect-box" style={{ marginTop: 8 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <strong>{sim.dummy.name}</strong>
            <span>{sim.dummy.hp}/{sim.dummy.maxHp} HP (DR {sim.dummy.dr})</span>
          </div>
          <div className="spd-sandbox-bar" aria-hidden="true">
            <div className="spd-sandbox-bar-fill" style={{ width: `${hpPct}%` }} />
          </div>
          <div className="spd-hint-line" style={{ marginTop: 4 }}>
            Statuses: {sim.dummy.statuses.length ? sim.dummy.statuses.join(', ') : 'None'} · Total Damage: {sim.totalDamage} ({sim.hits} hits)
          </div>
          {sim.combosTriggered.length > 0 && (
            <div className="spd-hint-line">Combos discovered: {sim.combosTriggered.join(', ')}</div>
          )}
        </div>

        <div className="spd-hint-line" style={{ marginTop: 8 }}>Target Dummy</div>
        <div className="spd-action-row" style={{ justifyContent: 'flex-start' }}>
          {(['straw', 'armored', 'wet', 'oiled'] as SandboxDummyKind[]).map((kind) => (
            <button
              key={kind}
              className={`spd-btn ${sim.dummy.kind === kind ? 'spd-btn-accent' : ''}`}
              aria-pressed={sim.dummy.kind === kind}
              onClick={() => setSim((s) => switchSandboxLoadout(s, { dummyKind: kind }))}
            >
              {kind[0].toUpperCase() + kind.slice(1)}
            </button>
          ))}
        </div>

        <div className="spd-hint-line" style={{ marginTop: 8 }}>Weapon</div>
        <div className="spd-action-row" style={{ justifyContent: 'flex-start' }}>
          {SANDBOX_WEAPONS.map((w) => (
            <button
              key={w.id}
              className={`spd-btn ${sim.weaponId === w.id ? 'spd-btn-accent' : ''}`}
              aria-pressed={sim.weaponId === w.id}
              onClick={() => setSim((s) => switchSandboxLoadout(s, { weaponId: w.id }))}
            >
              {w.name}
            </button>
          ))}
        </div>

        <div className="spd-hint-line" style={{ marginTop: 8 }}>Strike / Cast</div>
        <div className="spd-action-row" style={{ justifyContent: 'flex-start' }}>
          <button className="spd-btn spd-btn-accent" onClick={() => fireAttack('melee')}>⚔️ Melee</button>
          <button className="spd-btn" onClick={() => fireAttack('fire')}>🔥 Firebolt</button>
          <button className="spd-btn" onClick={() => fireAttack('frost')}>❄️ Frost</button>
          <button className="spd-btn" onClick={() => fireAttack('lightning')}>⚡ Lightning</button>
          <button className="spd-btn" onClick={() => fireAttack('poison')}>☠️ Venom</button>
          <button className="spd-btn" onClick={() => setSim((s) => resetSandbox(s))}>↺ Reset</button>
        </div>

        <div className="spd-inspect-box" style={{ marginTop: 8 }} aria-live="polite">
          {sim.log.slice(-5).map((line, i) => (
            <div key={i} className="spd-hint-line">{line}</div>
          ))}
        </div>
      </section>
    </div>
  );
};

/** #100: Turn-by-turn replay viewer with camera angle rotation and JSON export/import. */
export const ReplayViewerModal: React.FC<{
  bundle: ReplayBundle;
  onClose: () => void;
}> = ({ bundle: initialBundle, onClose }) => {
  const [bundle, setBundle] = useState<ReplayBundle>(initialBundle);
  const [index, setIndex] = useState(Math.max(0, initialBundle.frames.length - 1));
  const [playing, setPlaying] = useState(false);
  const [angle, setAngle] = useState(0);
  const [importText, setImportText] = useState('');
  const [msg, setMsg] = useState<string | null>(null);

  const frames = bundle.frames;
  const frame = frames[index] ?? frames[0];

  useEffect(() => {
    if (!playing) return;
    const id = window.setInterval(() => {
      setIndex((cur) => {
        if (cur >= frames.length - 1) {
          setPlaying(false);
          return cur;
        }
        return cur + 1;
      });
    }, 450);
    return () => window.clearInterval(id);
  }, [playing, frames.length]);

  const gridSize = 11;
  const half = 5;

  return (
    <div className="spd-modal-backdrop" onClick={onClose}>
      <section className="spd-modal" role="dialog" aria-modal="true" aria-labelledby="spd-replay-title" onClick={(e) => e.stopPropagation()} data-testid="replay-viewer-modal">
        <div className="spd-modal-head">
          <h3 id="spd-replay-title">Turn-by-Turn Replay Viewer</h3>
          <button className="spd-btn" onClick={onClose}>Close</button>
        </div>
        <div className="spd-hint-line">
          Seed {bundle.seed} · {bundle.heroClass} · Outcome: {bundle.outcome} · Camera: {angle}°
        </div>

        <div className="spd-action-row" style={{ justifyContent: 'flex-start', marginTop: 6 }}>
          <button className="spd-btn" onClick={() => setIndex((i) => stepReplayIndex(i, -1, frames.length))}>◀ Step</button>
          <button className="spd-btn spd-btn-accent" onClick={() => setPlaying((p) => !p)}>{playing ? '⏸ Pause' : '▶ Play'}</button>
          <button className="spd-btn" onClick={() => setIndex((i) => stepReplayIndex(i, 1, frames.length))}>Step ▶</button>
          <button className="spd-btn" onClick={() => setAngle((a) => (a + 90) % 360)}>↻ Rotate Camera ({angle}°)</button>
        </div>

        <label style={{ display: 'block', marginTop: 6 }}>
          Turn {frame?.turn ?? 0} · Floor {frame?.depth ?? 1} · HP {frame?.heroHp ?? 0}/{frame?.heroMaxHp ?? 0} (Frame {index + 1}/{frames.length})
          <input
            type="range"
            min={0}
            max={Math.max(0, frames.length - 1)}
            value={index}
            onChange={(e) => setIndex(Number(e.target.value))}
            style={{ width: '100%' }}
          />
        </label>

        {frame && (
          <div className="spd-replay-grid" role="img" aria-label={`Replay frame at turn ${frame.turn}, camera ${angle} degrees`}>
            {Array.from({ length: gridSize * gridSize }, (_, cellIdx) => {
              const gx = (cellIdx % gridSize) - half;
              const gy = Math.floor(cellIdx / gridSize) - half;
              const isHero = gx === 0 && gy === 0;
              const enemy = frame.enemies.find((e) => {
                const p = rotatePointForCamera(e.x, e.y, frame.heroX, frame.heroY, angle);
                return p.x === gx && p.y === gy;
              });
              return (
                <span
                  key={cellIdx}
                  className={`spd-replay-cell ${isHero ? 'is-hero' : enemy ? 'is-enemy' : ''}`}
                  title={isHero ? 'Hero' : enemy ? `${enemy.name} (${enemy.hp}/${enemy.maxHp})` : undefined}
                >
                  {isHero ? '@' : enemy ? enemy.name[0]?.toUpperCase() ?? 'E' : '·'}
                </span>
              );
            })}
          </div>
        )}

        {frame?.event && <div className="spd-hint-line" style={{ marginTop: 4 }}>Event: {frame.event}</div>}

        <div className="spd-action-row" style={{ justifyContent: 'flex-start', marginTop: 8 }}>
          <button
            className="spd-btn"
            onClick={() => void copySeed(serializeReplay(bundle)).then((ok) => setMsg(ok ? 'Replay JSON copied!' : 'Copy failed'))}
          >
            📋 Export Replay JSON
          </button>
        </div>
        <div style={{ display: 'flex', gap: 6, marginTop: 6 }}>
          <input
            type="text"
            aria-label="Import replay JSON"
            placeholder="Paste exported replay JSON..."
            value={importText}
            onChange={(e) => setImportText(e.target.value)}
            style={{ flex: 1 }}
          />
          <button
            className="spd-btn"
            onClick={() => {
              const parsed = parseReplay(importText);
              if (!parsed) {
                setMsg('Invalid replay JSON');
                return;
              }
              setBundle(parsed);
              setIndex(0);
              setImportText('');
              setMsg(`Loaded replay (${parsed.frames.length} frames)`);
            }}
          >
            Import
          </button>
        </div>
        {msg && <div className="spd-hint-line" role="status" style={{ marginTop: 4 }}>{msg}</div>}
      </section>
    </div>
  );
};
