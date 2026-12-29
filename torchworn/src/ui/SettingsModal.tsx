import React, { useEffect, useRef, useState } from 'react';
import { sanitizeGraphicsOverrides, type GraphicsOverrides } from '../render/graphicsQuality';
import { defaultPrefs, hasCompletedFullExpedition, type UserPreferences } from '../save/storage';
import { COLOR_VISION_MODES } from './colorVision';
import { DEFAULT_HUD_LAYOUT, resolveMobileDpad, type HudLayoutPrefs, DOCK_ACTIONS, DOCK_LABEL } from './hudLayout';
import { isReservedKey, KEY_ACTIONS, keyLabel, keysFor, normKey, type KeyAction, type KeyBindings } from './keymap';
import { BUILD_ID } from '../buildInfo';
import { isMobileGpu } from '../render/mobileGpu';
import { notesText, playNotes } from './playNotes';
import { notesToSend, playerName, sendPlay } from './runQuestions';
import { ProgressFile, type ProgressPort } from './ProgressFile';
import { ColorVisionPalettePreview } from './Section10Panels';
import { Credits } from './Credits';
import { UiIcon } from './UiIcon';
import { AidChoices } from './EasySetup';
import { Choice, Section, Slider, Toggle } from './settingsControls';

const TABS = [
  ['display', 'Display'],
  ['sound', 'Sound'],
  ['gameplay', 'Gameplay'],
  ['controls', 'Controls'],
  ['access', 'Accessibility'],
] as const;
export type SettingsTab = (typeof TABS)[number][0];

/** The tab last looked at, so reopening the window lands where the player left it. */
let lastTab: SettingsTab = 'display';

const GRAPHICS_FIELDS: { key: keyof GraphicsOverrides; label: string; options: [string, string][] }[] = [
  { key: 'resolutionScale', label: 'Render resolution', options: [['0.5', '50%'], ['0.75', '75%'], ['1', '100%']] },
  { key: 'pixelRatio', label: 'Pixel ratio limit', options: [['1', '1×'], ['1.5', '1.5×'], ['2', '2×']] },
  { key: 'ambientOcclusion', label: 'Wall contact shading', options: [['false', 'Off'], ['true', 'On']] },
  { key: 'reflections', label: 'Water and metal reflections', options: [['false', 'Off'], ['true', 'On']] },
  { key: 'modelDetail', label: 'Model detail', options: [['adaptive', 'Adaptive'], ['full', 'Full']] },
  { key: 'shadowSize', label: 'Shadows', options: [['0', 'Off'], ['512', '512'], ['1024', '1024'], ['2048', '2048']] },
  { key: 'textureDetail', label: 'Floor surface detail', options: [['shared', 'Shared'], ['detailed', 'Detailed']] },
  { key: 'particleQuality', label: 'Particle density', options: [['low', 'Low'], ['medium', 'Medium'], ['high', 'High'], ['ultra', 'Ultra']] },
  { key: 'torchBudget', label: 'Wall torch lights', options: [['0', '0'], ['2', '2'], ['4', '4'], ['6', '6'], ['8', '8']] },
  { key: 'postProcessing', label: 'Bloom', options: [['false', 'Off'], ['true', 'On']] },
  { key: 'postSamples', label: 'Post-processing antialiasing', options: [['0', 'Off'], ['2', '2× MSAA'], ['4', '4× MSAA']] },
  { key: 'atmosphere', label: 'Mist and ambient particles', options: [['false', 'Off'], ['true', 'On']] },
];

export const SettingsModal: React.FC<{
  prefs: UserPreferences;
  onChange: (next: UserPreferences) => void;
  onClose: () => void;
  hudLayout: HudLayoutPrefs;
  onHudLayoutChange: (next: HudLayoutPrefs) => void;
  progress?: ProgressPort;
  /** What changing an aid does right now: in a party it can still reach the run under way. */
  aidsNote?: string;
  initialTab?: SettingsTab;
}> = ({ prefs, onChange, onClose, hudLayout, onHudLayoutChange, initialTab, progress, aidsNote }) => {
  const [tab, setTab] = useState<SettingsTab>(initialTab ?? lastTab);
  const [confirmReset, setConfirmReset] = useState(false);
  const bodyRef = useRef<HTMLDivElement>(null);
  const set = <K extends keyof UserPreferences>(k: K, v: UserPreferences[K]) => onChange({ ...prefs, [k]: v });
  const pickTab = (id: SettingsTab) => {
    lastTab = id;
    setTab(id);
    setConfirmReset(false);
    if (bodyRef.current) bodyRef.current.scrollTop = 0;
  };
  const reset = () => {
    if (!confirmReset) return setConfirmReset(true);
    setConfirmReset(false);
    playNotes.clear();
    // the cloak is picked on the hero sheet, not here
    onChange({ ...defaultPrefs(), heroTint: prefs.heroTint });
    onHudLayoutChange({ ...DEFAULT_HUD_LAYOUT });
  };
  const panel = { prefs, onChange, set, hudLayout, onHudLayoutChange, progress, aidsNote };
  return (
    <div className="spd-modal-backdrop" onClick={onClose}>
      <div className="spd-modal spd-settings" aria-labelledby="spd-settings-heading" data-testid="settings" onClick={(e) => e.stopPropagation()}>
        <div className="spd-modal-head">
          <h3 id="spd-settings-heading"><UiIcon name="settings" size={20} /> Settings</h3>
          <button className="spd-btn" onClick={onClose}><UiIcon name="close" size={14} /> Close</button>
        </div>
        <div className="tw-tabs spd-set-tabs" role="group" aria-label="Settings section">
          {TABS.map(([id, label]) => (
            <button key={id} type="button" className={`tw-tab ${tab === id ? 'active' : ''}`} aria-pressed={tab === id} data-testid={`settings-tab-${id}`} onClick={() => pickTab(id)}>
              {label}
            </button>
          ))}
        </div>
        <div className="spd-set-body" ref={bodyRef}>
          {tab === 'display' && <DisplayTab {...panel} />}
          {tab === 'sound' && <SoundTab {...panel} />}
          {tab === 'gameplay' && <GameplayTab {...panel} />}
          {tab === 'controls' && <ControlsTab {...panel} />}
          {tab === 'access' && <AccessTab {...panel} />}
          <Credits />
          <div className="spd-set-foot">
            <button type="button" className={`spd-btn ${confirmReset ? 'spd-btn-danger' : ''}`} onClick={reset} data-testid="settings-reset">
              {confirmReset ? 'Tap again to reset every tab' : 'Reset all settings'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

interface PanelProps {
  prefs: UserPreferences;
  onChange: (next: UserPreferences) => void;
  set: <K extends keyof UserPreferences>(k: K, v: UserPreferences[K]) => void;
  hudLayout: HudLayoutPrefs;
  onHudLayoutChange: (next: HudLayoutPrefs) => void;
  progress?: ProgressPort;
  aidsNote?: string;
}

const DisplayTab: React.FC<PanelProps> = ({ prefs, onChange, set, hudLayout, onHudLayoutChange }) => {
  const auto = prefs.gfxAuto !== false;
  const graphicsOverrides = sanitizeGraphicsOverrides(prefs.graphicsOverrides);
  const setGraphicsOverride = (key: keyof GraphicsOverrides, raw: string) => {
    const next: Record<string, unknown> = { ...graphicsOverrides };
    if (raw === 'auto') delete next[key];
    else if (raw === 'true' || raw === 'false') next[key] = raw === 'true';
    else if (key === 'particleQuality' || key === 'textureDetail' || key === 'modelDetail') next[key] = raw;
    else next[key] = Number(raw);
    onChange({ ...prefs, gfxAuto: false, graphicsOverrides: sanitizeGraphicsOverrides(next) });
  };
  const [full, setFull] = useState(() => typeof document !== 'undefined' && Boolean(document.fullscreenElement));
  useEffect(() => {
    const sync = () => setFull(Boolean(document.fullscreenElement));
    document.addEventListener('fullscreenchange', sync);
    return () => document.removeEventListener('fullscreenchange', sync);
  }, []);
  return (
    <>
      <Section title="Graphics">
        <Choice
          label="Quality"
          testId="gfx"
          value={auto ? 'auto' : prefs.gfxQuality}
          options={[['auto', 'Auto'], ['low', 'Low'], ['medium', 'Medium'], ['high', 'High'], ['ultra', 'Ultra']]}
          onChange={(q) => {
            if (q === 'auto') onChange({ ...prefs, gfxAuto: true, gfxQuality: prefs.gfxQuality === 'ultra' ? 'high' : prefs.gfxQuality, graphicsOverrides: {} });
            else onChange({ ...prefs, gfxAuto: false, gfxQuality: q, graphicsOverrides: {} });
          }}
        />
        {auto && (
          <p className="spd-hint-line" data-testid="gfx-auto-note">
            Now {prefs.gfxQuality[0].toUpperCase() + prefs.gfxQuality.slice(1)}{prefs.gfxSharp && prefs.sharperPhone !== false ? ' with a sharper picture' : ''}. Auto steps down when play stutters and back up once it runs smoothly.
          </p>
        )}
        {auto && isMobileGpu() && (
          <Toggle
            label="Sharper picture when there is room"
            hint="Auto draws finer while play stays smooth. Turn it off if the phone gets warm or the view resets"
            checked={prefs.sharperPhone !== false}
            onChange={(v) => onChange({ ...prefs, sharperPhone: v, gfxSharp: false })}
            testId="pref-sharper"
          />
        )}
        <Choice
          label="Frame rate"
          testId="frame-rate"
          value={prefs.frameRate ?? 'auto'}
          options={[['auto', 'Automatic'], ['fast', 'As fast as possible']]}
          onChange={(v) => set('frameRate', v)}
        />
        <p className="spd-hint-line">Automatic keeps an even pace when your screen's full rate is out of reach.</p>
        <details className="spd-set-more">
          <summary>Advanced graphics</summary>
          <p className="spd-hint-line">Changing one of these turns Auto off. Picking a quality above clears them.</p>
          <div className="spd-graphics-grid">
            {GRAPHICS_FIELDS.map(({ key, label, options }) => (
              <label key={key}>
                <span>{label}</span>
                <select value={String(graphicsOverrides[key] ?? 'auto')} onChange={(event) => setGraphicsOverride(key, event.target.value)}>
                  <option value="auto">Preset</option>
                  {options.map(([value, title]) => <option key={value} value={value}>{title}</option>)}
                </select>
              </label>
            ))}
          </div>
          <p className="spd-hint-line">Post-processing antialiasing needs bloom on. Your device may cap some of these.</p>
          <Toggle label="Performance panel" hint="Frame time, draw calls and triangles" checked={Boolean(prefs.showPerf)} onChange={(v) => set('showPerf', v)} />
        </details>
      </Section>
      <Section title="View">
        <Choice label="Camera" value={prefs.cameraMode ?? 'classic'} options={[['classic', 'Classic'], ['topdown', 'Top-down'], ['close', 'Close-up']]} onChange={(v) => set('cameraMode', v)} />
        <Slider label="Brightness" min={0.7} max={1.4} value={prefs.brightness ?? 1} onChange={(v) => set('brightness', v)} />
        <Toggle label="Region colours" hint="Each region has its own tint, and the view greys at low health" checked={prefs.colorGrade !== false} onChange={(v) => set('colorGrade', v)} />
        <Slider
          label="Combat particles"
          hint="0% turns them off"
          step={0.1}
          value={prefs.combatParticles === false ? 0 : prefs.combatParticleIntensity ?? 1}
          onChange={(v) => onChange({ ...prefs, combatParticles: v > 0, combatParticleIntensity: v })}
        />
        {typeof document !== 'undefined' && document.fullscreenEnabled && (
          <Toggle
            label="Full screen"
            checked={full}
            onChange={(v) => { (v ? document.documentElement.requestFullscreen() : document.exitFullscreen()).catch(() => {}); }}
          />
        )}
      </Section>
      <Section title="Interface">
        <Choice label="Interface size" value={prefs.uiScale} options={[[90, '90%'], [100, '100%'], [115, '115%'], [130, '130%']] as const} onChange={(v) => set('uiScale', v)} />
        <Toggle label="Larger text" hint="Game log and item names" checked={prefs.largeText} onChange={(v) => set('largeText', v)} />
        <Toggle label="Compact action bar" checked={hudLayout.actionBarMode === 'compact'} onChange={(v) => onHudLayoutChange({ ...hudLayout, actionBarMode: v ? 'compact' : 'standard' })} />
        <Toggle label="Corner map" hint="On small screens the map button opens it" checked={!hudLayout.mapHidden} onChange={(v) => onHudLayoutChange({ ...hudLayout, mapHidden: !v })} />
        <div className="spd-set-row is-choice">
          <span className="spd-set-label">
            Action bar buttons
            <small>Anything left out stays in the Menu</small>
          </span>
          <div className="spd-set-options" role="group" aria-label="Action bar buttons">
            {DOCK_ACTIONS.map((id) => {
              const on = !hudLayout.dockHidden.includes(id);
              return (
                <button key={id} type="button" className={`spd-btn ${on ? 'spd-btn-accent' : ''}`} aria-pressed={on} data-testid={`dock-${id}`} onClick={() => onHudLayoutChange({ ...hudLayout, dockHidden: on ? [...hudLayout.dockHidden, id] : hudLayout.dockHidden.filter((x) => x !== id) })}>
                  {DOCK_LABEL[id]}
                </button>
              );
            })}
          </div>
        </div>
        <Choice label="Controls held sideways" hint="Which thumb gets the action bar on a phone turned on its side" value={hudLayout.dockSide} options={[['left', 'Left'], ['right', 'Right']]} onChange={(v) => onHudLayoutChange({ ...hudLayout, dockSide: v })} />
        <Toggle label="Collapse the game log" checked={hudLayout.logCollapsed} onChange={(v) => onHudLayoutChange({ ...hudLayout, logCollapsed: v })} />
        {hasCompletedFullExpedition() && (
          <Toggle label="Show total floors" hint="Floor 3/25 instead of Floor 3" checked={Boolean(prefs.showConventionalDepth)} onChange={(v) => set('showConventionalDepth', v)} />
        )}
      </Section>
    </>
  );
};

const SoundTab: React.FC<PanelProps> = ({ prefs, set }) => (
  <Section title="Volume">
    <Slider label="Master" value={prefs.masterVolume ?? 1} onChange={(v) => set('masterVolume', v)} />
    <Slider label="Effects" value={prefs.sfxVolume} onChange={(v) => set('sfxVolume', v)} />
    <Slider label="Music" value={prefs.musicVolume} onChange={(v) => set('musicVolume', v)} />
    <Slider label="Ambience" value={prefs.ambienceVolume} onChange={(v) => set('ambienceVolume', v)} />
    <Slider label="Interface" value={prefs.uiVolume} onChange={(v) => set('uiVolume', v)} />
    <Slider label="Unsettling sounds" hint="Whispers, steps and breathing at low sanity" value={prefs.unsettlingVolume ?? 0.7} onChange={(v) => set('unsettlingVolume', v)} testId="pref-unsettling" />
  </Section>
);

const GameplayTab: React.FC<PanelProps> = ({ prefs, set, progress }) => {
  const [shown, setShown] = useState(false);
  const [said, setSaid] = useState('');
  const some = Boolean(prefs.playNotes) && playNotes.any();
  const text = some ? notesText(playNotes.read(), BUILD_ID) : '';
  const copy = () => {
    const failed = () => { setShown(true); setSaid('This browser blocks copying. Select the text instead.'); };
    const p = navigator.clipboard?.writeText(text);
    if (!p) failed();
    else void p.then(() => setSaid('Copied. Paste it wherever you like.'), failed);
  };
  const send = () => {
    setSaid('Sending…');
    void sendPlay({ text: notesToSend(playNotes.read(), BUILD_ID), name: playerName(), context: {} }).then(() => setSaid('Sent to whoever runs this Game Night. Thank you!'), (e: Error) => setSaid(e.message));
  };
  return (
    <>
      <Section title="Play">
        <Choice label="Animation speed" value={prefs.animMode} options={[['normal', 'Normal'], ['fast', 'Fast'], ['instant', 'Instant']]} onChange={(v) => set('animMode', v)} />
        <Toggle label="Enemy intent markers" hint="Show what each foe will do next" checked={prefs.intentPips !== false} onChange={(v) => set('intentPips', v)} />
        <Toggle label="Traces of earlier heroes" hint="Your own fallen may be met again on later runs" checked={prefs.legacyTraces !== false} onChange={(v) => set('legacyTraces', v)} testId="pref-traces" />
        <Toggle label="Cards for good finds" hint="A Rare or better piece of gear shows what it does, with Wear, Keep and Salvage" checked={prefs.findCards !== false} onChange={(v) => set('findCards', v)} testId="pref-finds" />
        <Toggle label="First-time tips" hint="Explain new things as they appear" checked={prefs.contextTips !== false} onChange={(v) => set('contextTips', v)} />
        <Toggle label="I know the genre" hint="New runs skip the small lessons on floors 1 to 3. Daily and weekly runs keep them, so they stay the same for everyone" checked={Boolean(prefs.knowsGenre)} onChange={(v) => set('knowsGenre', v)} testId="pref-genre" />
        <Toggle label="Skip danger warnings" hint="Step on traps and lava, drink unknown potions near foes, or use forge stations, without being asked" checked={Boolean(prefs.skipConfirms)} onChange={(v) => set('skipConfirms', v)} />
      </Section>
      {progress && <Section title="Your progress"><ProgressFile port={progress} /></Section>}
      <Section title="Play notes">
        <Toggle
          label="Ask how a run was"
          hint="Three quick questions when a run ends. Your answers are sent only when you press Send, and you see everything that goes with them"
          checked={prefs.askAfterRun !== false}
          onChange={(v) => set('askAfterRun', v)}
          testId="pref-ask"
        />
        <Toggle
          label="Keep play notes on this device"
          hint="Your hero, path and what killed you, and totals of time per floor, healing, guardian fights, taps, offers turned down and deaths, in solo runs. They stay on this device unless you press Send. Dropped after 30 days; turning this off deletes them."
          checked={Boolean(prefs.playNotes)}
          onChange={(v) => { playNotes.clear(); setShown(false); setSaid(''); set('playNotes', v); }}
          testId="pref-play-notes"
        />
        {some && (
          <>
            <div className="spd-set-options">
              <button type="button" className="spd-btn" onClick={copy} data-testid="copy-play-notes">Copy my play notes</button>
              <button type="button" className="spd-btn" onClick={send} data-testid="send-play-notes">Send them</button>
              <button type="button" className="spd-btn" aria-expanded={shown} onClick={() => setShown(!shown)}>{shown ? 'Hide' : 'Read them'}</button>
              <button type="button" className="spd-btn" onClick={() => { playNotes.clear(); setShown(false); setSaid('Deleted.'); }}>Delete</button>
            </div>
            {shown && <pre className="spd-report-preview" data-testid="play-notes-text">{text}</pre>}
          </>
        )}
        <p className="spd-hint-line" role="status">{said}</p>
      </Section>
    </>
  );
};

const ControlsTab: React.FC<PanelProps> = ({ prefs, set, hudLayout, onHudLayoutChange }) => (
  <>
    <Section title="Touch and mouse">
      <Toggle
        label="On-screen D-pad"
        hint="Tapping the floor to move always works"
        checked={resolveMobileDpad(hudLayout, prefs.showDpad, false)}
        onChange={(v) => {
          // an older layout setting could also force the pad on or off: hand the choice back to this switch
          if (hudLayout.mobileInputMode !== 'auto') onHudLayoutChange({ ...hudLayout, mobileInputMode: 'auto' });
          set('showDpad', v);
        }}
      />
      <dl className="spd-set-help">
        <dt>Move</dt><dd>Click or tap</dd>
        <dt>Rotate</dt><dd>Right-drag</dd>
        <dt>Zoom</dt><dd>Scroll or pinch</dd>
        <dt>Pan</dt><dd>Shift-drag or two-finger swipe</dd>
      </dl>
    </Section>
    <Section title="Keyboard">
      <p className="spd-hint-line">Pick an action, then press its new key. {keysFor('help', prefs.keyBindings).map(keyLabel).join('/')} lists every shortcut.</p>
      <KeyRebinder bindings={prefs.keyBindings ?? {}} onChange={(kb) => set('keyBindings', kb)} />
    </Section>
  </>
);

const AccessTab: React.FC<PanelProps> = ({ prefs, onChange, set, aidsNote }) => {
  const mind = prefs.mindEffects ?? 'full';
  const vision = prefs.colorVision ?? 'off';
  const still = prefs.reduceMotion ? 'Already off with reduced motion' : undefined;
  return (
    <>
      <Section title="Aids for a gentler run">
        <p className="spd-hint-line">{aidsNote ?? 'For your next run. It counts like any other, but opens no Ascension level.'}</p>
        <AidChoices value={prefs.aids ?? []} onChange={(aids) => set('aids', aids)} />
      </Section>
      <Section title="Motion and flashing">
        <Toggle label="Reduce motion" hint="No screen shake, hit pauses or pulsing overlays" checked={prefs.reduceMotion} onChange={(v) => set('reduceMotion', v)} />
        <Toggle label="Camera shake" hint={still} disabled={prefs.reduceMotion} checked={!prefs.reduceMotion && prefs.combatShake !== false} onChange={(v) => set('combatShake', v)} />
        <Toggle label="Pause on heavy hits" hint={still} disabled={prefs.reduceMotion} checked={!prefs.reduceMotion && prefs.combatHitStop !== false} onChange={(v) => set('combatHitStop', v)} />
        <Toggle label="Combat flashes" checked={prefs.combatFlashes !== false} onChange={(v) => set('combatFlashes', v)} />
        <Toggle label="Steady flame" hint="Your torch never flickers" checked={Boolean(prefs.steadyFlame)} onChange={(v) => set('steadyFlame', v)} testId="pref-steady-flame" />
      </Section>
      <Section title="Low sanity">
        <Choice label="Visions" hint="Looks only; the rules stay the same" testId="pref-mind" value={mind} options={[['full', 'Full'], ['reduced', 'Reduced'], ['off', 'Off']]} onChange={(v) => set('mindEffects', v)} />
        <Toggle label="Blurred screen edges" disabled={mind === 'off'} checked={mind !== 'off' && prefs.mindDistortion !== false} onChange={(v) => set('mindDistortion', v)} testId="pref-distortion" />
      </Section>
      <Section title="Colour and shape">
        <Choice
          label="Colour vision"
          value={vision}
          options={COLOR_VISION_MODES.map(({ id, label }) => [id, label] as const)}
          onChange={(id) => onChange({ ...prefs, colorVision: id, shapeCues: id !== 'off' ? true : prefs.shapeCues })}
        />
        {vision !== 'off' && <ColorVisionPalettePreview mode={vision} />}
        <Toggle label="Shape cues" hint="Threat tiles show ✕ melee, ○ ranged, ◇ area" checked={Boolean(prefs.shapeCues)} onChange={(v) => set('shapeCues', v)} />
      </Section>
      <Section title="Hearing and screen readers">
        <Toggle label="Sound captions" hint="Important sounds in words, with their direction" checked={prefs.soundCaptions === true} onChange={(v) => set('soundCaptions', v)} testId="pref-captions" />
        <Toggle label="Audio guide" hint="Chimes from nearby doors, stairs, traps and lava" checked={Boolean(prefs.audioCues)} onChange={(v) => set('audioCues', v)} />
        <Toggle label="Announce the game log" hint="Screen readers speak danger, bosses and finds" checked={prefs.announceLog !== false} onChange={(v) => set('announceLog', v)} />
        <Toggle label="Speak every turn" hint="For a screen reader: all that happens, health, where foes stand, which ways are open" disabled={prefs.announceLog === false} checked={prefs.announceLog !== false && Boolean(prefs.speakTurns)} onChange={(v) => set('speakTurns', v)} testId="pref-speak-turns" />
      </Section>
    </>
  );
};

/** Settings section: rebind each action; press a key to assign, Esc to cancel. */
const KeyRebinder: React.FC<{ bindings: KeyBindings; onChange: (next: KeyBindings) => void }> = ({ bindings, onChange }) => {
  const [listening, setListening] = useState<KeyAction | null>(null);
  const [warn, setWarn] = useState('');
  useEffect(() => {
    if (!listening) return;
    const onKey = (e: KeyboardEvent) => {
      e.preventDefault();
      e.stopPropagation();
      if (e.key === 'Escape') {
        setListening(null);
        return;
      }
      if (['Shift', 'Control', 'Alt', 'AltGraph', 'Meta', 'CapsLock', 'Dead'].includes(e.key)) return; // on the way to another key
      if (isReservedKey(e.key) || /^Digit[1-4]$/.test(e.code)) {
        setWarn(`${keyLabel(e.key)} is already taken (movement, quickslots or pausing); pick another key.`);
        return;
      }
      const k = normKey(e.key);
      const clash = KEY_ACTIONS.find((a) => a.id !== listening && keysFor(a.id, bindings).includes(k));
      const next: KeyBindings = { ...bindings, [listening]: [k] };
      if (clash) {
        // the other action loses that key; if it had nothing else left, it gets its default back
        const rest = keysFor(clash.id, bindings).filter((x) => x !== k);
        next[clash.id] = rest.length ? rest : clash.keys.filter((x) => normKey(x) !== k);
        setWarn(`${keyLabel(k)} moved from ${clash.label}.`);
      } else {
        setWarn('');
      }
      onChange(next);
      setListening(null);
    };
    window.addEventListener('keydown', onKey, true);
    return () => window.removeEventListener('keydown', onKey, true);
  }, [listening, bindings, onChange]);
  return (
    <div className="spd-rebind" data-testid="key-rebind">
      {KEY_ACTIONS.filter((a) => a.rebindable).map((a) => (
        <div key={a.id} className="spd-rebind-row">
          <span>{a.label}</span>
          <button
            className={`spd-btn ${listening === a.id ? 'spd-btn-accent' : ''}`}
            aria-label={`Rebind ${a.label}`}
            onClick={() => setListening(listening === a.id ? null : a.id)}
          >
            {listening === a.id ? 'Press a key…' : keysFor(a.id, bindings).map(keyLabel).join(' / ')}
          </button>
        </div>
      ))}
      {warn && <div className="spd-hint-line">{warn}</div>}
      <button className="spd-btn" onClick={() => { onChange({}); setWarn(''); }}>
        Reset keys to defaults
      </button>
    </div>
  );
};
