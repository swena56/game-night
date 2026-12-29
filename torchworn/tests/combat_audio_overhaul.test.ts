import { describe, expect, it, vi } from 'vitest';
import { getAudioBuffers, ShuffleBag } from '../src/audio/buffers';
import { synthesizeCombatImpact, synthesizeSwing, WEAPON_PROFILES, weaponCategoryFromTemplate } from '../src/audio/combatFoley';
import { playEventSound, type EventSoundContext } from '../src/audio/eventSounds';
import { elementFromWandOrStyle, synthesizeMagicAttack } from '../src/audio/magicAudio';
import { AudioMixer, selectDungeonBiome } from '../src/audio/mixer';
import { DungeonAudio } from '../src/audio/sound';
import { VisualImpactQueue } from '../src/render/visualImpactQueue';

function makeMockAudioContext() {
  const makeParam = (initial = 1) => ({
    value: initial,
    setValueAtTime: vi.fn(),
    linearRampToValueAtTime: vi.fn(),
    exponentialRampToValueAtTime: vi.fn(),
    setTargetAtTime: vi.fn(),
    cancelScheduledValues: vi.fn(),
  });
  const connectNode = () => ({ connect: vi.fn(function (this: unknown, target: unknown) { return target; }), disconnect: vi.fn() });

  const createdOscs: Array<{ stop: ReturnType<typeof vi.fn>; start: ReturnType<typeof vi.fn> }> = [];
  const createdBufs: Array<{ stop: ReturnType<typeof vi.fn>; start: ReturnType<typeof vi.fn> }> = [];

  const ctx = {
    state: 'running' as AudioContextState,
    sampleRate: 44100,
    currentTime: 10,
    destination: connectNode(),
    createGain: vi.fn(() => ({ ...connectNode(), gain: makeParam(1) })),
    createBiquadFilter: vi.fn(() => ({ ...connectNode(), type: 'lowpass', frequency: makeParam(1000), Q: makeParam(1) })),
    createStereoPanner: vi.fn(() => ({ ...connectNode(), pan: makeParam(0) })),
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
      getFloatTimeDomainData: vi.fn((arr: Float32Array) => { arr.fill(0.25); }),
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
      const node = { ...connectNode(), type: 'sine', frequency: makeParam(440), start: vi.fn(), stop: vi.fn() };
      createdOscs.push(node);
      return node;
    }),
    suspend: vi.fn(async () => { ctx.state = 'suspended'; }),
    resume: vi.fn(async () => { ctx.state = 'running'; }),
    close: vi.fn(async () => { ctx.state = 'closed'; }),
  };
  return { ctx: ctx as unknown as AudioContext, createdOscs, createdBufs };
}

describe('Combat audio overhaul', () => {
  it('a swing is loud enough to hear, and a hit has an edge a phone speaker can play (#2791)', () => {
    const { ctx } = makeMockAudioContext();
    const mixer = new AudioMixer(ctx);
    const gains = ctx.createGain as unknown as ReturnType<typeof vi.fn>;
    const filters = ctx.createBiquadFilter as unknown as ReturnType<typeof vi.fn>;
    const peaks = () => gains.mock.results.flatMap((r) => r.value.gain.linearRampToValueAtTime.mock.calls.map((c: number[]) => c[0]));
    gains.mockClear();
    synthesizeSwing(mixer, { weaponCategory: 'sword', gainScale: 1, isPlayer: true });
    expect(Math.max(...peaks())).toBeGreaterThan(0.25);
    filters.mockClear();
    synthesizeCombatImpact(mixer, { weaponCategory: 'sword', material: 'flesh', outcome: 'hit', isPlayer: true });
    const slap = filters.mock.results.some((r) => r.value.type === 'bandpass' && r.value.frequency.setValueAtTime.mock.calls.some((c: number[]) => c[0] > 1500 && c[0] < 2300));
    expect(slap).toBe(true);
  });

  it('ShuffleBag avoids immediate repetition across bag boundaries', () => {
    const bag = new ShuffleBag(['a', 'b', 'c', 'd']);
    let prev: string | undefined;
    for (let i = 0; i < 40; i++) {
      const next = bag.next();
      expect(next).not.toBe(prev);
      prev = next;
    }
  });

  it('selects dungeon acoustics biome from region and room space', () => {
    expect(selectDungeonBiome('sewers', 0.2, false)).toBe('small_stone');
    expect(selectDungeonBiome('metropolis', 0.6, false)).toBe('large_chamber');
    expect(selectDungeonBiome('caves', 0.5, false)).toBe('cavern');
    expect(selectDungeonBiome('halls', 0.4, true)).toBe('lava');
  });

  it('classifies weapons and ensures heavy weapons are slower and lower-pitched than light weapons', () => {
    expect(weaponCategoryFromTemplate('dagger')).toBe('dagger');
    expect(weaponCategoryFromTemplate('greatsword')).toBe('greatsword');
    expect(weaponCategoryFromTemplate('war_hammer')).toBe('hammer');
    expect(weaponCategoryFromTemplate('longbow')).toBe('bow');
    expect(weaponCategoryFromTemplate('wand_fireblast')).toBe('wand');

    expect(WEAPON_PROFILES.greatsword.bodyF0).toBeLessThan(WEAPON_PROFILES.dagger.bodyF0);
    expect(WEAPON_PROFILES.hammer.swingDur).toBeGreaterThan(WEAPON_PROFILES.dagger.swingDur);
    expect(WEAPON_PROFILES.axe.weight).toBe('heavy');
    expect(WEAPON_PROFILES.rapier.weight).toBe('light');
  });

  it('maps wand/effect names to dedicated magic elements', () => {
    expect(elementFromWandOrStyle('wand_fireblast')).toBe('fire');
    expect(elementFromWandOrStyle('wand_frost')).toBe('ice');
    expect(elementFromWandOrStyle('wand_lightning')).toBe('lightning');
    expect(elementFromWandOrStyle('wand_corruption')).toBe('dark');
    expect(elementFromWandOrStyle('wand_warding')).toBe('holy');
    expect(elementFromWandOrStyle('wand_regrowth')).toBe('poison');
    expect(elementFromWandOrStyle('wand_blast_wave')).toBe('earth');
  });

  it('caches procedural audio buffers per AudioContext and synthesizes all materials/outcomes without clipping', () => {
    const { ctx, createdOscs, createdBufs } = makeMockAudioContext();
    const b1 = getAudioBuffers(ctx);
    const b2 = getAudioBuffers(ctx);
    expect(b1).toBe(b2);

    const mixer = new AudioMixer(ctx);
    synthesizeSwing(mixer, { weaponCategory: 'greatsword', isPlayer: true });
    expect(createdBufs.length).toBeGreaterThan(0);

    // Misses must not trigger impact body oscillators
    const oscBeforeMiss = createdOscs.length;
    synthesizeCombatImpact(mixer, { weaponCategory: 'sword', outcome: 'miss', material: 'flesh' });
    expect(createdOscs.length).toBe(oscBeforeMiss);

    // Material-aware impacts & magic elements
    for (const mat of ['flesh', 'bone', 'leather', 'metal', 'stone', 'ooze', 'spirit', 'chitin', 'barrier', 'wood', 'shield'] as const) {
      synthesizeCombatImpact(mixer, { weaponCategory: 'axe', material: mat, outcome: 'hit' });
    }
    for (const el of ['fire', 'ice', 'lightning', 'poison', 'dark', 'holy', 'arcane', 'earth'] as const) {
      synthesizeMagicAttack(mixer, el, { pan: 0.2 });
    }

    const diag = mixer.sampleDiagnostics(false);
    expect(diag.clipCount).toBe(0);
    expect(diag.activeVoices).toBeLessThanOrEqual(28);
    mixer.dispose();
  });

  it('cancels stale actor cues on death and floor change', () => {
    const queue = new VisualImpactQueue();
    const spy = vi.fn();
    queue.enqueue(0.2, 'e1', spy);
    queue.cancelActor('e1');
    queue.advance(0.5);
    expect(spy).not.toHaveBeenCalled();

    const cancelPendingCues = vi.fn();
    const aud = { cancelPendingCues, playDeath: vi.fn(), playStairs: vi.fn() } as unknown as DungeonAudio;
    const ctx: EventSoundContext = {
      pan: () => 0,
      footSurface: () => 'stone',
      isHero: () => false,
      heroMaxHp: 50,
      heroId: 'hero',
    };
    playEventSound(aud, { type: 'death', actorId: 'e1', x: 1, y: 1, isHero: false }, ctx);
    expect(cancelPendingCues).toHaveBeenCalledWith('e1');
    playEventSound(aud, { type: 'floor_changed', depth: 2 }, ctx);
    expect(cancelPendingCues).toHaveBeenCalledTimes(2);
  });

  it('clamps scheduled timestamps to non-negative values even at ctx.currentTime === 0', () => {
    const { ctx, createdOscs, createdBufs } = makeMockAudioContext();
    (ctx as { currentTime: number }).currentTime = 0;
    const mixer = new AudioMixer(ctx);
    for (let i = 0; i < 40; i++) {
      synthesizeCombatImpact(mixer, { weaponCategory: 'sword', outcome: 'miss', material: 'flesh', delay: -1 });
      synthesizeCombatImpact(mixer, { weaponCategory: 'dagger', outcome: 'hit', material: 'metal', delay: -0.5 });
      synthesizeMagicAttack(mixer, 'fire', { delay: -0.5 });
    }
    const filterFreqs = (ctx.createBiquadFilter as unknown as ReturnType<typeof vi.fn>).mock.results
      .flatMap((r) => r.value.frequency.setValueAtTime.mock.calls.map((c: number[]) => c[1]));
    const gains = (ctx.createGain as unknown as ReturnType<typeof vi.fn>).mock.results
      .flatMap((r) => r.value.gain.setValueAtTime.mock.calls.map((c: number[]) => c[1]));
    for (const t of filterFreqs) expect(t).toBeGreaterThanOrEqual(0);
    for (const t of gains) expect(t).toBeGreaterThanOrEqual(0);
    for (const b of createdBufs) for (const call of b.start.mock.calls) expect(call[0]).toBeGreaterThanOrEqual(0);
    for (const o of createdOscs) for (const call of o.start.mock.calls) expect(call[0]).toBeGreaterThanOrEqual(0);
    mixer.dispose();
  });

  it('handles visibility and mute lifecycle safely', () => {
    const aud = new DungeonAudio();
    expect(() => aud.onVisibilityChange(true)).not.toThrow();
    expect(() => aud.setSettings({ muted: true, masterVolume: 0.5 })).not.toThrow();
    expect(aud.getDiagnostics().muted).toBe(true);
    aud.dispose();
  });

  it('a crowd swinging at once builds no more sounds than can play', () => {
    const { ctx, createdBufs, createdOscs } = makeMockAudioContext();
    const mixer = new AudioMixer(ctx);
    for (let foe = 0; foe < 12; foe++) {
      synthesizeSwing(mixer, { weaponCategory: 'sword', isPlayer: false, pan: foe / 12, distance: 1 });
      synthesizeCombatImpact(mixer, { weaponCategory: 'sword', isPlayer: false, material: 'metal', outcome: 'hit', pan: foe / 12, distance: 1 });
    }
    const built = [...createdBufs, ...createdOscs].filter((n) => n.start.mock.calls.length > 0);
    expect(mixer.sampleDiagnostics(false).activeVoices).toBe(28);
    expect(built).toHaveLength(28);
    // and none of them was started only to be stopped for another just like it
    expect(built.every((n) => n.stop.mock.calls.length === 1)).toBe(true);
  });

  it('the hero is still heard over a crowd that took every place first', () => {
    const { ctx, createdBufs, createdOscs } = makeMockAudioContext();
    const mixer = new AudioMixer(ctx);
    for (let foe = 0; foe < 12; foe++) synthesizeCombatImpact(mixer, { weaponCategory: 'hammer', isPlayer: false, material: 'stone', outcome: 'hit' });
    const before = createdBufs.length + createdOscs.length;
    synthesizeCombatImpact(mixer, { weaponCategory: 'sword', isPlayer: true, material: 'flesh', outcome: 'crit' });
    expect(createdBufs.length + createdOscs.length).toBeGreaterThan(before);
    expect(mixer.sampleDiagnostics(false).activeVoices).toBe(28);
  });

  it('an equal sound gives way once it has been heard, the soonest to end first', () => {
    const { ctx } = makeMockAudioContext();
    const mixer = new AudioMixer(ctx);
    const stops = Array.from({ length: 28 }, () => vi.fn());
    stops.forEach((stop, i) => { mixer.claimVoice('enemyCombat', 10, i === 5 ? 10.4 : 11, 2)!.stop = stop; });
    expect(mixer.claimVoice('enemyCombat', 10, 11, 2)).toBeNull();
    (ctx as unknown as { currentTime: number }).currentTime = 10.2;
    expect(mixer.claimVoice('enemyCombat', 10.2, 11, 2)).not.toBeNull();
    expect(stops.map((s) => s.mock.calls.length).findIndex((n) => n > 0)).toBe(5);
    expect(mixer.claimVoice('enemyVoice', 10.2, 11, 1)).toBeNull();
  });

  it('sounds from the same place share their way to the speakers', () => {
    const { ctx } = makeMockAudioContext();
    const mixer = new AudioMixer(ctx);
    const here = { bus: 'enemyCombat' as const, pan: 0.4, distance: 2, reverbSend: 0.45 };
    const node = mixer.sharedRoute(here);
    expect(mixer.sharedRoute({ ...here })).toBe(node);
    expect(mixer.sharedRoute({ ...here, pan: -0.4 })).not.toBe(node);
    expect(mixer.sharedRoute({ ...here, reverbSend: 0.6 })).not.toBe(node);
    expect(mixer.sharedRoute({ ...here, bus: 'playerCombat', isPlayer: true })).not.toBe(node);
  });

  it('a sound that is over leaves its filter and volume to the next one', () => {
    const { ctx, createdBufs } = makeMockAudioContext();
    const mixer = new AudioMixer(ctx);
    const made = () => (ctx.createBiquadFilter as unknown as ReturnType<typeof vi.fn>).mock.calls.length + (ctx.createGain as unknown as ReturnType<typeof vi.fn>).mock.calls.length;
    const swing = () => synthesizeSwing(mixer, { weaponCategory: 'sword', isPlayer: false, pan: 0.2, distance: 1 });
    swing();
    const first = made(), sounds = createdBufs.length;
    swing(); // the first is still playing, so this one needs its own
    expect(made()).toBeGreaterThan(first);
    const second = made();
    (ctx as unknown as { currentTime: number }).currentTime = 20;
    swing();
    swing();
    expect(made()).toBe(second);
    expect(createdBufs.length).toBe(sounds * 4);
  });

  it('a borrowed volume forgets the last sound, and leads where the new one goes', () => {
    const { ctx } = makeMockAudioContext();
    const mixer = new AudioMixer(ctx);
    const [left, right] = [mixer.sharedRoute({ bus: 'enemyCombat', pan: -1 }), mixer.sharedRoute({ bus: 'enemyCombat', pan: 1 })];
    const strip = mixer.takeStrip(true, left, 10.5);
    expect(mixer.takeStrip(true, left, 10.5)).not.toBe(strip);
    expect(mixer.takeStrip(false, left, 10.5).filter).toBeNull();
    (ctx as unknown as { currentTime: number }).currentTime = 11;
    const again = mixer.takeStrip(true, right, 12);
    expect(again.out).toBe(right);
    expect(again.gain.disconnect).toHaveBeenCalledTimes(1);
    expect(again.gain.connect).toHaveBeenLastCalledWith(right);
    expect(again.gain.gain.cancelScheduledValues).toHaveBeenCalledWith(0);
    expect(again.filter!.frequency.cancelScheduledValues).toHaveBeenCalledWith(0);
  });
});
