import { DungeonAudio } from '../src/audio/sound';
import type {
  CombatLayerMask,
  CombatOutcome,
  CombatSoundOptions,
  DamageType,
  DungeonBiome,
  MagicElement,
  TargetMaterial,
  WeaponCategory,
} from '../src/audio/types';
import type { EnemyKind, RegionId } from '../src/core/types';
import { GUARDIAN_THEMES } from '../src/audio/guardianThemes';

const byId = <T extends HTMLElement>(id: string) => document.getElementById(id) as T;
const audio = new DungeonAudio();
audio.setSettings({ muted: false, masterVolume: 1, sfxVolume: 0.75, musicVolume: 0.25, ambienceVolume: 0.3, uiVolume: 0.5 });

function applyAcoustics(): void {
  const biome = byId<HTMLSelectElement>('acoustics').value as DungeonBiome;
  const map: Record<DungeonBiome, { region: RegionId; space: number; lava: boolean }> = {
    small_stone: { region: 'sewers', space: 0.2, lava: false },
    large_chamber: { region: 'metropolis', space: 0.7, lava: false },
    cavern: { region: 'caves', space: 0.65, lava: false },
    lava: { region: 'halls', space: 0.5, lava: true },
  };
  const cfg = map[biome];
  audio.setAcoustics(cfg.region, cfg.space, cfg.lava);
}

function readLayerMask(): CombatLayerMask {
  return {
    anticipation: byId<HTMLInputElement>('layer-anticipation').checked,
    swing: byId<HTMLInputElement>('layer-swing').checked,
    contact: byId<HTMLInputElement>('layer-contact').checked,
    impactBody: byId<HTMLInputElement>('layer-impactBody').checked,
    materialResponse: byId<HTMLInputElement>('layer-materialResponse').checked,
    resonance: byId<HTMLInputElement>('layer-resonance').checked,
    decay: byId<HTMLInputElement>('layer-decay').checked,
  };
}

function buildOpts(): CombatSoundOptions {
  const dmgSel = byId<HTMLSelectElement>('damage-type').value;
  const randomize = byId<HTMLInputElement>('randomize').checked;
  const pitchSlider = parseFloat(byId<HTMLInputElement>('pitch').value);
  const gainSlider = parseFloat(byId<HTMLInputElement>('gain').value);
  const critChecked = byId<HTMLInputElement>('crit').checked;
  const outcome = byId<HTMLSelectElement>('outcome').value as CombatOutcome;

  return {
    weaponCategory: byId<HTMLSelectElement>('weapon').value as WeaponCategory,
    damageType: dmgSel === 'auto' ? undefined : (dmgSel as DamageType),
    material: byId<HTMLSelectElement>('material').value as TargetMaterial,
    outcome: critChecked && outcome === 'hit' ? 'crit' : outcome,
    crit: critChecked || outcome === 'crit',
    killingBlow: outcome === 'killing_blow',
    isLegendary: byId<HTMLInputElement>('legendary').checked,
    upgradeLevel: parseInt(byId<HTMLInputElement>('upgrade').value, 10),
    rarityRank: byId<HTMLInputElement>('legendary').checked ? 4 : 1,
    intensity: parseFloat(byId<HTMLInputElement>('intensity').value),
    pan: parseFloat(byId<HTMLInputElement>('pan').value),
    pitchScale: randomize ? undefined : pitchSlider,
    gainScale: randomize ? undefined : gainSlider,
    isPlayer: true,
    layers: readLayerMask(),
  };
}

function syncLabels(): void {
  byId('upgrade-val').textContent = `+${byId<HTMLInputElement>('upgrade').value}`;
  byId('intensity-val').textContent = Number(byId<HTMLInputElement>('intensity').value).toFixed(2);
  byId('pan-val').textContent = Number(byId<HTMLInputElement>('pan').value).toFixed(1);
  byId('pitch-val').textContent = byId<HTMLInputElement>('randomize').checked
    ? 'Auto'
    : Number(byId<HTMLInputElement>('pitch').value).toFixed(2);
  byId('gain-val').textContent = Number(byId<HTMLInputElement>('gain').value).toFixed(2);
}

for (const id of ['upgrade', 'intensity', 'pan', 'pitch', 'gain', 'randomize']) {
  byId(id).addEventListener('input', syncLabels);
}
byId('acoustics').addEventListener('change', applyAcoustics);

byId('play-full').addEventListener('click', () => {
  audio.unlock();
  applyAcoustics();
  const opts = buildOpts();
  audio.playCombatSwing(opts);
  audio.playCombatImpact({ ...opts, delay: 0.12 });
});

byId('play-swing').addEventListener('click', () => {
  audio.unlock();
  applyAcoustics();
  audio.playCombatSwing(buildOpts());
});

byId('play-impact').addEventListener('click', () => {
  audio.unlock();
  applyAcoustics();
  audio.playCombatImpact(buildOpts());
});

byId('play-legacy').addEventListener('click', () => {
  audio.unlock();
  const opts = buildOpts();
  audio.playLegacyHit(Boolean(opts.crit), opts.pan ?? 0, (opts.intensity ?? 1) >= 1.25);
});

byId('play-repeat').addEventListener('click', () => {
  audio.unlock();
  applyAcoustics();
  const opts = buildOpts();
  for (let i = 0; i < 6; i++) {
    const t = i * 0.24;
    audio.playCombatSwing({ ...opts, delay: t });
    audio.playCombatImpact({ ...opts, delay: t + 0.1 });
  }
});

byId('play-clash').addEventListener('click', () => {
  audio.unlock();
  applyAcoustics();
  const opts = buildOpts();
  for (let i = 0; i < 4; i++) {
    audio.playCombatImpact({
      ...opts,
      pan: -0.6 + i * 0.4,
      delay: i * 0.015,
      intensity: 1.35,
    });
  }
});

byId('play-magic').addEventListener('click', () => {
  audio.unlock();
  applyAcoustics();
  const el = byId<HTMLSelectElement>('magic-element').value as MagicElement;
  const pan = parseFloat(byId<HTMLInputElement>('pan').value);
  const intensity = parseFloat(byId<HTMLInputElement>('intensity').value);
  audio.playMagic(el, { pan, intensity, isPlayer: true });
});

// Guardian themes (TW-503): the owner says yes or no to each before it plays in the game
const HOME: [EnemyKind, string, RegionId][] = [
  ['mire_sovereign', 'Mire Sovereign, floor 5', 'sewers'], ['razor_phantom', 'Vex, floor 10', 'prison'], ['ironclad_colossus', 'Ironclad Colossus, floor 15', 'caves'],
  ['sovereign_auric', 'Auric, floor 20', 'metropolis'], ['vaelor', 'Vaelor, floor 25', 'halls'],
];
function playTheme(kind: EnemyKind, name: string, region: RegionId, how: 'alone' | 'hint' | 1 | 2 | 3): void {
  audio.unlock();
  audio.stopMusic();
  audio.setSettings({ musicVolume: Number(byId<HTMLInputElement>('music-volume').value) });
  audio.setRegion(region);
  audio.setGuardianTheme(null);
  audio.setThemeHint(how === 'hint' ? kind : null);
  if (how !== 'hint') audio.setGuardianTheme(kind, how === 'alone' ? 1 : how);
  audio.setCombatIntensityTier(typeof how === 'number' ? 'boss' : 'ambient');
  audio.startMusic();
  byId('music-now').textContent = `${name}: ${typeof how === 'number' ? `fight, stage ${how}` : how}`;
}
for (const [kind, name, region] of HOME) {
  const row = document.createElement('div');
  row.className = 'row';
  const label = document.createElement('span');
  label.style.minWidth = '300px';
  label.textContent = `${name}: “${GUARDIAN_THEMES[kind]!.title}”`;
  row.append(label);
  for (const [text, how] of [['Alone', 'alone'], ['Fight I', 1], ['Fight II', 2], ['Fight III', 3], ['Hint', 'hint']] as const) {
    const b = document.createElement('button');
    b.textContent = text;
    b.addEventListener('click', () => playTheme(kind, name, region, how));
    row.append(b);
  }
  byId('theme-rows').append(row);
}
byId('music-stop').addEventListener('click', () => { audio.stopMusic(); byId('music-now').textContent = ''; });
byId('music-volume').addEventListener('input', () => audio.setSettings({ musicVolume: Number(byId<HTMLInputElement>('music-volume').value) }));
byId('torch-out').addEventListener('change', () => audio.setTorchFuel(1, !byId<HTMLInputElement>('torch-out').checked));

byId('reset-diag').addEventListener('click', () => {
  audio.resetDiagnostics();
});

window.setInterval(() => {
  const d = audio.getDiagnostics();
  byId('diagnostics').textContent = [
    `Context State : ${d.contextState}`,
    `Sample Rate   : ${d.sampleRate} Hz`,
    `Active Voices : ${d.activeVoices}`,
    `Peak Level    : ${d.peakDb} dBFS`,
    `Clip Events   : ${d.clipCount}`,
    `Biome / Space : ${d.biome} (${d.region})`,
    `Muted         : ${d.muted}`,
  ].join('\n');
}, 100);

syncLabels();
