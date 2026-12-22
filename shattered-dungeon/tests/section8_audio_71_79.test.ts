import { afterEach, describe, expect, it, vi } from 'vitest';
import { synthesizeCombatImpact } from '../src/audio/combatFoley';
import { playEventSound, type EventSoundContext } from '../src/audio/eventSounds';
import { AudioMixer, selectAcousticZone } from '../src/audio/mixer';
import { classifyWindupKind, DungeonAudio, lootRarityRank } from '../src/audio/sound';

function makeMockAudioContext() {
  const makeParam = (initial = 1) => ({
    value: initial,
    setValueAtTime: vi.fn(),
    linearRampToValueAtTime: vi.fn(),
    exponentialRampToValueAtTime: vi.fn(),
    setTargetAtTime: vi.fn(),
    cancelScheduledValues: vi.fn(),
  });
  const connectNode = () => ({
    connect: vi.fn(function (this: unknown, target: unknown) {
      return target;
    }),
    disconnect: vi.fn(),
  });

  const createdOscs: Array<{
    type: OscillatorType;
    frequency: ReturnType<typeof makeParam>;
    start: ReturnType<typeof vi.fn>;
    stop: ReturnType<typeof vi.fn>;
  }> = [];
  const createdBufs: Array<{ stop: ReturnType<typeof vi.fn>; start: ReturnType<typeof vi.fn> }> = [];
  const createdPanners: Array<{ pan: ReturnType<typeof makeParam> }> = [];

  const ctx = {
    state: 'running' as AudioContextState,
    sampleRate: 44100,
    currentTime: 10,
    destination: connectNode(),
    createGain: vi.fn(() => ({ ...connectNode(), gain: makeParam(1) })),
    createBiquadFilter: vi.fn(() => ({
      ...connectNode(),
      type: 'lowpass',
      frequency: makeParam(1000),
      Q: makeParam(1),
    })),
    createStereoPanner: vi.fn(() => {
      const node = { ...connectNode(), pan: makeParam(0) };
      createdPanners.push(node);
      return node;
    }),
    createDelay: vi.fn(() => ({ ...connectNode(), delayTime: makeParam(0.1) })),
    createDynamicsCompressor: vi.fn(() => ({
      ...connectNode(),
      threshold: makeParam(-8),
      knee: makeParam(12),
      ratio: makeParam(4),
      attack: makeParam(0.003),
      release: makeParam(0.14),
    })),
    createWaveShaper: vi.fn(() => ({ ...connectNode(), curve: null, oversample: 'none' })),
    createAnalyser: vi.fn(() => ({
      ...connectNode(),
      fftSize: 1024,
      getFloatTimeDomainData: vi.fn((arr: Float32Array) => {
        arr.fill(0.1);
      }),
    })),
    createConvolver: vi.fn(() => ({ ...connectNode(), buffer: null })),
    createBuffer: vi.fn((channels: number, length: number, sampleRate: number) => {
      const data = Array.from({ length: channels }, () => new Float32Array(length));
      return {
        sampleRate,
        length,
        duration: length / sampleRate,
        numberOfChannels: channels,
        getChannelData: (ch: number) => data[ch],
      };
    }),
    createBufferSource: vi.fn(() => {
      const node = { ...connectNode(), buffer: null, loop: false, start: vi.fn(), stop: vi.fn() };
      createdBufs.push(node);
      return node;
    }),
    createOscillator: vi.fn(() => {
      const node = { ...connectNode(), type: 'sine' as OscillatorType, frequency: makeParam(440), start: vi.fn(), stop: vi.fn() };
      createdOscs.push(node);
      return node;
    }),
    suspend: vi.fn(async () => {
      ctx.state = 'suspended';
    }),
    resume: vi.fn(async () => {
      ctx.state = 'running';
    }),
    close: vi.fn(async () => {
      ctx.state = 'closed';
    }),
  };
  return { ctx: ctx as unknown as AudioContext, createdOscs, createdBufs, createdPanners };
}

function attachMockContext(audio: DungeonAudio, ctx: AudioContext): void {
  const internal = audio as unknown as { ctx: AudioContext | null; mixer: AudioMixer | null; syncMixerVolumes: () => void };
  internal.ctx = ctx;
  internal.mixer = new AudioMixer(ctx);
  internal.syncMixerVolumes();
}

describe('Section 8 Audio (#71-#73, #75-#79)', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('is headless-safe when window/AudioContext is unavailable', () => {
    const audio = new DungeonAudio();
    expect(() => {
      audio.setCombatIntensityTier('boss');
      audio.playFootstep('grate', -0.4, 1, 'heavy');
      audio.playEnemyWindup('charge', 0.5);
      audio.playLootDrop('mythic', -0.3);
      audio.playSpatialUI(0.2, 'confirm');
      audio.playNpcMurmur('merchant', 0);
      audio.playBossChamberStinger('warden');
      audio.playBossPhaseTransition(2, 0.1);
      audio.setSettings({ accessibilityCuesEnabled: true });
      audio.playAccessibilityCue('door', -0.8, 2);
      audio.dispose();
    }).not.toThrow();
  });

  it('#71 crossfades ambient drones into rhythmic percussion & strings for elites/bosses and fades back out', () => {
    const { ctx, createdOscs } = makeMockAudioContext();
    const audio = new DungeonAudio();
    attachMockContext(audio, ctx);
    const stepFn = (audio as unknown as { playMusicStep: (at: number) => void }).playMusicStep.bind(audio);

    // Ambient baseline
    stepFn(10);
    const ambState = audio.getMusicLayerState();
    expect(ambState.tier).toBe('ambient');
    expect(ambState.percussionGain).toBe(0);
    expect(ambState.stringsGain).toBe(0);
    expect(ambState.droneGain).toBe(1);

    // Boss combat ramps in percussion & strings and crossfades drone down
    audio.setCombatIntensityTier('boss');
    const oscsBeforeCombat = createdOscs.length;
    for (let i = 0; i < 4; i++) stepFn(10 + i * 0.5);

    const bossState = audio.getMusicLayerState();
    expect(bossState.tier).toBe('boss');
    expect(bossState.combatIntensity).toBe(1);
    expect(bossState.percussionGain).toBe(1);
    expect(bossState.stringsGain).toBe(1);
    expect(bossState.droneGain).toBeLessThan(0.5);
    expect(createdOscs.length - oscsBeforeCombat).toBeGreaterThanOrEqual(8);

    // Clearing room fades layers back out
    audio.setInCombat(false);
    for (let i = 0; i < 10; i++) stepFn(12 + i * 0.5);
    const cleared = audio.getMusicLayerState();
    expect(cleared.combatIntensity).toBe(0);
    expect(cleared.percussionGain).toBe(0);
    expect(cleared.stringsGain).toBe(0);
    expect(cleared.droneGain).toBe(1);
    audio.dispose();
  });

  it('#72 varies footstep & weapon-clash foley by tile surface and armor weight', () => {
    const { ctx, createdOscs, createdBufs } = makeMockAudioContext();
    const audio = new DungeonAudio();
    attachMockContext(audio, ctx);

    for (const surface of ['water', 'gravel', 'grate', 'marble'] as const) {
      for (const weight of ['light', 'medium', 'heavy'] as const) {
        const oscBefore = createdOscs.length;
        const bufBefore = createdBufs.length;
        audio.playFootstep(surface, 0.2, 1, weight);
        expect(createdOscs.length).toBeGreaterThan(oscBefore);
        expect(createdBufs.length).toBeGreaterThan(bufBefore);
      }
    }

    const mixer = new AudioMixer(ctx);
    const oscBeforeHeavy = createdOscs.length;
    synthesizeCombatImpact(mixer, {
      weaponCategory: 'sword',
      material: 'metal',
      armorWeight: 'heavy',
      surface: 'marble',
      outcome: 'hit',
    });
    expect(createdOscs.length).toBeGreaterThan(oscBeforeHeavy);
    mixer.dispose();
    audio.dispose();
  });

  it('#73 produces distinct directional wind-up signatures for enemy telegraphs', () => {
    expect(classifyWindupKind('Bull Charge')).toBe('charge');
    expect(classifyWindupKind('Crushing Slam')).toBe('slam');
    expect(classifyWindupKind('Shadow Leap')).toBe('leap');
    expect(classifyWindupKind('Arcane Cast')).toBe('spell');
    expect(classifyWindupKind('Flame Breath')).toBe('breath');
    expect(classifyWindupKind('Sniper Aim')).toBe('snipe');
    expect(classifyWindupKind('Whirlwind Spin')).toBe('spin');
    expect(classifyWindupKind('Summon Thralls')).toBe('summon');

    const { ctx, createdOscs, createdBufs, createdPanners } = makeMockAudioContext();
    const audio = new DungeonAudio();
    attachMockContext(audio, ctx);

    for (const kind of ['charge', 'slam', 'leap', 'spell', 'breath', 'snipe', 'spin', 'summon'] as const) {
      const totalBefore = createdOscs.length + createdBufs.length;
      audio.playEnemyWindup(kind, -0.75, 3);
      expect(createdOscs.length + createdBufs.length).toBeGreaterThan(totalBefore);
    }
    expect(createdPanners.some((p) => p.pan.value === -0.75)).toBe(true);

    // EventSoundContext wiring for boss_telegraph
    const playBossTelegraph = vi.fn();
    const mockAud = { playBossTelegraph } as unknown as DungeonAudio;
    const evCtx: EventSoundContext = {
      pan: () => 0.6,
      footSurface: () => 'stone',
      isHero: () => false,
      heroMaxHp: 50,
      heroId: 'hero',
    };
    playEventSound(mockAud, { type: 'boss_telegraph', enemyId: 'e1', x: 5, y: 2, stage: 1, label: 'Crushing Slam' }, evCtx);
    expect(playBossTelegraph).toHaveBeenCalledWith(0.6, 'Crushing Slam');
    audio.dispose();
  });

  it('#75 applies stronger acoustic reverb in Grand Halls & Cisterns than tight dry Gaol corridors', () => {
    expect(selectAcousticZone('prison', 0.2, 'gaol_corridor')).toBe('gaol_corridor');
    expect(selectAcousticZone('metropolis', 0.7, 'grand_hall')).toBe('grand_hall');
    expect(selectAcousticZone('sewers', 0.65, 'cistern')).toBe('cistern');

    const { ctx } = makeMockAudioContext();
    const mixer = new AudioMixer(ctx);

    mixer.setAcoustics('prison', 0.18, false, 'gaol_corridor');
    const gaol = mixer.getAcousticProfile();

    mixer.setAcoustics('metropolis', 0.75, false, 'grand_hall');
    const hall = mixer.getAcousticProfile();

    mixer.setAcoustics('sewers', 0.7, false, 'cistern');
    const cistern = mixer.getAcousticProfile();

    expect(gaol.zone).toBe('gaol_corridor');
    expect(hall.zone).toBe('grand_hall');
    expect(cistern.zone).toBe('cistern');
    expect(hall.wetGain).toBeGreaterThan(gaol.wetGain * 2);
    expect(cistern.wetGain).toBeGreaterThan(gaol.wetGain * 2);
    mixer.dispose();
  });

  it('#76 differentiates loot drop chimes by rarity tier (Common vs Rare vs Mythic) with stereo panning', () => {
    expect(lootRarityRank('common')).toBe(0);
    expect(lootRarityRank('rare')).toBe(2);
    expect(lootRarityRank('mythic')).toBe(5);

    const { ctx, createdOscs, createdPanners } = makeMockAudioContext();
    const audio = new DungeonAudio();
    attachMockContext(audio, ctx);

    const beforeCommon = createdOscs.length;
    audio.playLootDrop('common', -0.5, 2);
    const commonOscs = createdOscs.length - beforeCommon;

    const beforeRare = createdOscs.length;
    audio.playLootDrop('rare', 0.4, 1);
    const rareOscs = createdOscs.length - beforeRare;

    const beforeMythic = createdOscs.length;
    audio.playLootDrop('mythic', 0.8, 0);
    const mythicOscs = createdOscs.length - beforeMythic;

    expect(commonOscs).toBe(1);
    expect(rareOscs).toBe(3);
    expect(mythicOscs).toBe(7); // 6-note cascade + 1 low bell fundamental
    expect(createdPanners.some((p) => p.pan.value === -0.5)).toBe(true);
    expect(createdPanners.some((p) => p.pan.value === 0.8)).toBe(true);

    const beforeUi = createdOscs.length;
    audio.playSpatialUI(-0.35, 'alert');
    expect(createdOscs.length).toBeGreaterThan(beforeUi);
    audio.dispose();
  });

  it('#77 plays optional procedural NPC murmurs for merchants, wounded explorers, and shrine spirits', () => {
    const { ctx, createdOscs, createdBufs } = makeMockAudioContext();
    const audio = new DungeonAudio();
    attachMockContext(audio, ctx);

    for (const npc of ['merchant', 'explorer', 'shrine_spirit'] as const) {
      const before = createdOscs.length + createdBufs.length;
      audio.playNpcMurmur(npc, 0.25, 1);
      expect(createdOscs.length + createdBufs.length).toBeGreaterThan(before);
    }

    // Disabling optional murmurs suppresses synthesis
    audio.setSettings({ npcMurmursEnabled: false });
    const beforeDisabled = createdOscs.length + createdBufs.length;
    audio.playNpcMurmur('merchant', 0, 0);
    expect(createdOscs.length + createdBufs.length).toBe(beforeDisabled);
    audio.dispose();
  });

  it('#78 triggers dramatic brass & percussion stingers on boss chamber entry and phase shifts', () => {
    const { ctx, createdOscs, createdBufs } = makeMockAudioContext();
    const audio = new DungeonAudio();
    attachMockContext(audio, ctx);

    const beforeChamber = createdOscs.length;
    const beforeChamberBuf = createdBufs.length;
    audio.playBossChamberStinger('lich_king', 0);
    expect(createdOscs.length - beforeChamber).toBeGreaterThanOrEqual(5);
    expect(createdBufs.length).toBeGreaterThan(beforeChamberBuf);

    const beforePhase = createdOscs.length;
    audio.playBossPhaseTransition(2, -0.2);
    expect(createdOscs.length - beforePhase).toBeGreaterThanOrEqual(6);

    const playBossPhaseTransition = vi.fn();
    const mockAud = { playBossPhaseTransition, playBossTelegraph: vi.fn() } as unknown as DungeonAudio;
    const evCtx: EventSoundContext = {
      pan: () => -0.4,
      footSurface: () => 'stone',
      isHero: () => false,
      heroMaxHp: 50,
      heroId: 'hero',
    };
    playEventSound(mockAud, { type: 'boss_phase', enemyId: 'b1', phase: 2, x: 3, y: 4, name: 'Enrage' }, evCtx);
    expect(playBossPhaseTransition).toHaveBeenCalledWith(2, -0.4);
    audio.dispose();
  });

  it('#79 provides optional stereo-panned audio-only accessibility cues for doors, stairs, and hazards', () => {
    const { ctx, createdOscs, createdPanners } = makeMockAudioContext();
    const audio = new DungeonAudio();
    attachMockContext(audio, ctx);

    // Disabled by default
    const beforeDisabled = createdOscs.length;
    audio.playAccessibilityCue('door', -0.9, 1);
    expect(createdOscs.length).toBe(beforeDisabled);

    // Enabled: plays distinct stereo-panned cues with cooldown throttling
    audio.setSettings({ accessibilityCuesEnabled: true });
    for (const kind of ['door', 'stairs_down', 'stairs_up', 'hazard'] as const) {
      const before = createdOscs.length;
      audio.playAccessibilityCue(kind, 0.7, 2);
      expect(createdOscs.length).toBeGreaterThan(before);
    }
    expect(createdPanners.some((p) => p.pan.value === 0.7)).toBe(true);

    const beforeBatch = createdOscs.length;
    audio.playNearbyAccessibilityCues(
      [
        { kind: 'door', pan: -0.6, distance: 2 },
        { kind: 'door', pan: -0.6, distance: 2 },
      ],
      5000
    );
    // Second duplicate cue in the same direction is throttled
    expect(createdOscs.length - beforeBatch).toBe(2);
    audio.dispose();
  });
});
