import { describe, expect, it } from 'vitest';
import { CALM_MUSIC, fightMusic } from '../src/audio/fightMusic';
import { GUARDIAN_THEMES, hintedGuardian, hintNotes } from '../src/audio/guardianThemes';
import { GUARDIAN_VOICES } from '../src/audio/guardianVoices';
import { DungeonAudio } from '../src/audio/sound';
import { createEnemyFromTemplate } from '../src/core/content';
import { GameEngine } from '../src/core/engine';
import type { Enemy, EnemyKind } from '../src/core/types';

function room() {
  const eng = new GameEngine({ heroClass: 'warrior', seed: 'MUSIC', difficulty: 'normal', maxDepth: 5 });
  const f = eng.getFloor();
  for (const t of f.tiles) t.visible = false;
  f.tiles[5 * f.width + 5].visible = true;
  f.enemies = [];
  const add = (kind: EnemyKind, over: Partial<Enemy> = {}) => {
    const e = Object.assign(createEnemyFromTemplate(kind, `${kind}${f.enemies.length}`, 5, 5), { aiState: 'hunting' }, over);
    f.enemies.push(e);
    return e;
  };
  return { f, add };
}

describe('how hard the music plays', () => {
  it('stays calm for sleepers, friends, the dead and what cannot be seen', () => {
    const { f, add } = room();
    add('rat', { aiState: 'sleeping' });
    add('rat', { isAlly: true });
    add('rat', { hp: 0 });
    add('rat', { x: 9 });
    add('mire_sovereign', { x: 9 });
    expect(fightMusic(f)).toEqual(CALM_MUSIC);
  });

  it('rises with who is awake: ordinary, elite, guardian', () => {
    const { f, add } = room();
    add('rat');
    expect(fightMusic(f).tier).toBe('skirmish');
    add('rat', { isElite: true });
    add('rat');
    expect(fightMusic(f).tier).toBe('elite');
    add('mire_sovereign', { bossPhase: 2 });
    expect(fightMusic(f)).toEqual({ tier: 'boss', guardian: 'mire_sovereign', stage: 2 });
  });

  it("keeps a guardian's music while it is out of sight, until it falls", () => {
    const { f, add } = room();
    const vex = add('razor_phantom');
    const on = fightMusic(f);
    vex.x = 9;
    expect(fightMusic(f, on).guardian).toBe('razor_phantom');
    vex.hp = 0;
    expect(fightMusic(f, on)).toEqual(CALM_MUSIC);
  });
});

/** A context that remembers every tone: its pitches and when it starts. */
function listen() {
  const tones: { hz: number; at: number }[] = [];
  const param = (on?: (v: number) => void) => ({ value: 0, setValueAtTime: (v: number) => on?.(v), linearRampToValueAtTime: () => {}, exponentialRampToValueAtTime: (v: number) => on?.(v), setTargetAtTime: () => {}, cancelScheduledValues: () => {} });
  const node = () => { const n = { connect: (to: unknown) => to, disconnect: () => {} }; return n; };
  const ctx = {
    currentTime: 0, state: 'running', sampleRate: 8000, destination: node(),
    createGain: () => ({ ...node(), gain: param() }),
    createBiquadFilter: () => ({ ...node(), type: '', frequency: param(), Q: param() }),
    createStereoPanner: () => ({ ...node(), pan: param() }),
    createBuffer: (_: number, n: number) => ({ getChannelData: () => new Float32Array(n) }),
    createBufferSource: () => ({ ...node(), playbackRate: param(), start: () => {}, stop: () => {} }),
    createOscillator: () => {
      const tone = { hz: 0, at: 0 };
      return { ...node(), type: '', frequency: param((v) => { tone.hz = v; }), start: (at: number) => { tone.at = at; tones.push(tone); }, stop: () => {} };
    },
  };
  const audio = new DungeonAudio();
  Object.assign(audio as unknown as Record<string, unknown>, { ctx });
  const bar = (from: number) => {
    tones.length = 0;
    for (let i = 0; i < 16; i++) (audio as unknown as { playMusicStep: (at: number) => void }).playMusicStep(from + i);
    return tones.map((t) => t.hz);
  };
  return { audio, bar };
}

describe('guardian themes', () => {
  it('has a playable theme for every guardian with a voice, each its own', () => {
    expect(Object.keys(GUARDIAN_THEMES).sort()).toEqual(Object.keys(GUARDIAN_VOICES).sort());
    for (const t of Object.values(GUARDIAN_THEMES)) {
      expect([t.pattern.length, t.answer.length, t.run.length]).toEqual([16, 16, 4]);
      for (const i of [...t.pattern, ...t.answer, ...t.run]) expect(i).toBeLessThan(t.scale.length);
      expect(t.pattern[0]).toBe(0);
      expect(t.caption.length).toBeGreaterThan(5);
    }
    expect(new Set(Object.values(GUARDIAN_THEMES).map((t) => t.pattern.join())).size).toBe(5);
  });

  it('is hinted at on the two floors before its guardian, and nowhere else', () => {
    expect([1, 2, 3, 4, 5, 8, 9, 10, 24, 25, 26].map(hintedGuardian)).toEqual([
      null, null, 'mire_sovereign', 'mire_sovereign', null, 'razor_phantom', 'razor_phantom', null, 'vaelor', null, null]);
  });

  it('takes over from the region and gains a voice at each stage', () => {
    const { audio, bar } = listen();
    const theme = GUARDIAN_THEMES.ironclad_colossus!;
    const counts = [1, 2, 3].map((stage) => {
      audio.setGuardianTheme(null);
      audio.setGuardianTheme('ironclad_colossus', stage);
      const heard = bar(stage * 100);
      expect(heard).toContain(theme.scale[0]);
      return heard.length;
    });
    expect(counts[1]).toBeGreaterThan(counts[0]);
    expect(counts[2]).toBeGreaterThan(counts[1]);
  });

  it('is hinted at in every fourth bar only', () => {
    const { audio, bar } = listen();
    audio.setThemeHint('mire_sovereign');
    const notes = hintNotes(GUARDIAN_THEMES.mire_sovereign!).filter(Boolean);
    const bars = [0, 1, 2, 3].map((i) => bar(i * 100).filter((hz) => notes.includes(hz)).length);
    expect(bars).toEqual([0, 0, 0, notes.length]);
  });

  it('leaves only the drone when the torch is out, and is silent with the music off', () => {
    const { audio, bar } = listen();
    audio.setTorchFuel(0.5, false);
    expect(new Set(bar(0))).toEqual(new Set([73.42]));
    audio.setTorchFuel(0.5, true);
    expect(bar(100).length).toBeGreaterThan(3);
    audio.setSettings({ musicVolume: 0 });
    audio.setGuardianTheme('vaelor', 3);
    expect(bar(200)).toEqual([]);
  });
});
