import { describe, expect, it } from 'vitest';
import { CALM_MUSIC, fightMusic } from '../src/audio/fightMusic';
import { GUARDIAN_THEMES, hintedGuardian, hintNotes } from '../src/audio/guardianThemes';
import { GUARDIAN_VOICES } from '../src/audio/guardianVoices';
import { DungeonAudio } from '../src/audio/sound';
import { createEnemyFromTemplate } from '../src/core/content';
import { generateFloor } from '../src/core/dungeon';
import { GameEngine } from '../src/core/engine';
import type { Enemy, EnemyKind } from '../src/core/types';
import { describeSoundCaption } from '../src/ui/accessibility';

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

let ids = 0;
/** The guardian that floor really has. */
const bossOn = (depth: number, maxDepth = 10) => generateFloor(depth, 7, 'normal', () => `g${++ids}`, maxDepth).enemies.find((e) => e.isBoss)!.kind;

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
    expect([1, 2, 3, 4, 5, 8, 9, 10, 24, 25, 26].map((d) => hintedGuardian(d))).toEqual([
      null, null, 'mire_sovereign', 'mire_sovereign', null, 'razor_phantom', 'razor_phantom', null, 'vaelor', null, null]);
    // a short run keeps its guardians on 3, 6 and 10, and an endless one starts again below 25
    expect([1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((d) => hintedGuardian(d, 10))).toEqual(
      [1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((d) => ([1, 2].includes(d) ? bossOn(3) : [4, 5].includes(d) ? bossOn(6) : [8, 9].includes(d) ? bossOn(10) : null)));
    expect([28, 29].map((d) => hintedGuardian(d, 999))).toEqual([bossOn(30, 999), bossOn(30, 999)]);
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

  it('is hinted at in a bar of its own, now and then', () => {
    const { audio, bar } = listen();
    audio.setThemeHint('mire_sovereign');
    const notes = hintNotes(GUARDIAN_THEMES.mire_sovereign!).filter(Boolean);
    const bars = Array.from({ length: 12 }, (_, i) => bar(i * 100).filter((hz) => notes.includes(hz)).length);
    expect(bars.map((n, i) => (n ? i : -1)).filter((i) => i >= 0)).toEqual([11]);
    expect(bars[11]).toBe(notes.length);
  });

  it('loses its tune with the torch, but not the voices that tell its stage, nor lets a hint through', () => {
    const { audio, bar } = listen();
    const theme = GUARDIAN_THEMES.vaelor!;
    audio.setTorchFuel(0.5, false);
    audio.setGuardianTheme('vaelor', 1);
    expect(new Set(bar(0))).toEqual(new Set([theme.bassHz]));
    audio.setGuardianTheme('vaelor', 3);
    expect(bar(100).length).toBeGreaterThan(16);
    audio.setGuardianTheme(null);
    audio.setThemeHint('mire_sovereign');
    expect(new Set(Array.from({ length: 12 }, (_, i) => i + 1).flatMap((i) => bar(i * 200))).size).toBe(1);
  });

  it('is named in the captions when its guardian wakes', () => {
    const caption = describeSoundCaption({ type: 'boss_awake', kind: 'vaelor', enemyId: 'v', x: 3, y: 1, name: 'Vaelor' }, { x: 1, y: 1 });
    expect(caption?.text).toBe('Vaelor rises, to two notes grinding against each other');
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
