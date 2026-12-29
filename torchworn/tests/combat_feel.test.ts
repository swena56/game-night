import { describe, expect, it } from 'vitest';
import {
  attackOutcome,
  attackPose,
  bodyMaterial,
  deathPose,
  deathStyle,
  enemyMove,
  gaitAmount,
  HERO_WALK_SPEED_MULTIPLIER,
  heroMove,
  heroWalkSpeed,
  MOVE_TIMING,
  statusLabel,
  stepMotion,
  turnToward,
  type AttackMove,
  type Motion,
} from '../src/render/combatAnim';
import { DungeonAudio } from '../src/audio/sound';
import { playEventSound } from '../src/audio/eventSounds';
import { ENEMY_AI_ROLES } from '../src/core/content';
import { nextHeldWalkDeadline } from '../src/ui/heldWalk';

const MOVES = Object.keys(MOVE_TIMING) as AttackMove[];

describe('attack moves: anticipation, strike, impact, recovery', () => {
  for (const mv of MOVES) {
    it(`${mv}: winds up before it strikes, peaks at the impact frame and comes home`, () => {
      const { impactAt } = MOVE_TIMING[mv];
      const start = attackPose(mv, 0);
      const wind = attackPose(mv, impactAt * 0.5);
      const hit = attackPose(mv, impactAt);
      const end = attackPose(mv, 1);
      expect(start.phase).toBe('windup');
      expect(wind.phase).toBe('windup');
      // weight shifts back first (anticipation), then the strike carries forward past it
      expect(wind.reach).toBeLessThan(0);
      expect(hit.reach).toBeGreaterThan(wind.reach);
      // home again: no lingering offset or tilt once the move is done
      expect(Math.abs(end.reach)).toBeLessThan(0.05);
      expect(Math.abs(end.pitch)).toBeLessThan(0.05);
      expect(Math.abs(end.weaponX)).toBeLessThan(0.08);
      expect(Math.abs(end.weaponZ)).toBeLessThan(0.08);
      expect(Math.abs(end.twist)).toBeLessThan(0.01);
      expect(Math.abs(end.stance)).toBeLessThan(0.01);
      for (let frame = 0; frame <= 100; frame++) {
        for (const missed of [false, true]) {
          const pose = attackPose(mv, frame / 100, missed);
          for (const value of [pose.reach, pose.pitch, pose.lift, pose.twist, pose.stance, pose.weaponX, pose.weaponZ]) {
            expect(Number.isFinite(value)).toBe(true);
          }
        }
      }
    });
  }

  it('a miss over-commits and recovers more slowly than a hit', () => {
    const p = MOVE_TIMING.arc.impactAt + 0.12;
    expect(attackPose('arc', p, true).reach).toBeGreaterThan(attackPose('arc', p, false).reach);
  });

  it('sweeps twist through the strike while heavy blows raise the weapon', () => {
    const arc = MOVE_TIMING.arc.impactAt;
    expect(attackPose('arc', arc * 0.5).twist).toBeLessThan(0);
    expect(attackPose('arc', arc).twist).toBeGreaterThan(0);
    expect(attackPose('smash', MOVE_TIMING.smash.impactAt * 0.5).weaponX).toBeLessThan(-1);
    expect(attackPose('thrust', MOVE_TIMING.thrust.impactAt).stance).toBeGreaterThan(0);
  });

  it('impact lands inside the move, after the wind-up', () => {
    for (const mv of MOVES) {
      const t = MOVE_TIMING[mv];
      expect(t.impactAt).toBeGreaterThan(0.25);
      expect(t.impactAt).toBeLessThan(0.6);
      expect(t.duration).toBeLessThanOrEqual(0.45); // a blow never holds the game up for long
    }
  });
});

describe('distinct moves for heroes and monsters', () => {
  it('heroes swing by weapon family and draw or flick at range', () => {
    expect(heroMove('sword', false, false)).toBe('arc');
    expect(heroMove('spear', false, false)).toBe('thrust');
    expect(heroMove('axe', false, false)).toBe('smash');
    expect(heroMove('dagger', false, false)).toBe('jab2');
    expect(heroMove('sword', true, true)).toBe('draw');
    expect(heroMove('sword', true, false)).toBe('flick');
  });

  it('every monster kind has a move, and ranged casters cast', () => {
    for (const kind of Object.keys(ENEMY_AI_ROLES)) {
      expect(MOVES).toContain(enemyMove(kind, false));
      expect(MOVES).toContain(enemyMove(kind, true));
    }
    expect(enemyMove('rat', false)).toBe('bite');
    expect(enemyMove('golem', false)).toBe('smash');
    expect(enemyMove('shaman', true)).toBe('cast');
    expect(enemyMove('skeleton', false)).toBe('arc');
  });

  it('bodies are made of something: deaths and impacts follow it', () => {
    expect(bodyMaterial('skeleton')).toBe('bone');
    expect(bodyMaterial('ironclad_colossus')).toBe('metal');
    expect(deathStyle('skeleton')).toBe('crumble');
    expect(deathStyle('slime')).toBe('collapse');
    expect(deathStyle('razor_phantom')).toBe('dissolve');
    expect(deathStyle('gnoll')).toBe('keel'); // a hound tipped over backwards would stand on its tail
    expect(deathStyle('thief')).toBe('topple');
  });

  it('a toppled body falls away from the blow and ends in the floor, not shrunk to a dot', () => {
    const end = deathPose('topple', 1, 1);
    expect(end.pitch).toBeLessThan(-1.2);
    expect(end.sink).toBeLessThan(-0.3);
    expect(end.scaleY).toBe(1);
    expect(deathPose('topple', 0.2, 1).slide).toBeGreaterThan(0);
    expect(deathPose('dissolve', 1, 1).scaleXZ).toBeLessThan(0.3);
  });
});

describe('outcomes come from the authoritative event', () => {
  it('maps hit / crit / armour-soaked / whiff on each side', () => {
    expect(attackOutcome({ hit: true, crit: false, damage: 4 }, false)).toBe('hit');
    expect(attackOutcome({ hit: true, crit: true, damage: 9 }, false)).toBe('crit');
    expect(attackOutcome({ hit: true, crit: false, damage: 0 }, true)).toBe('block');
    expect(attackOutcome({ hit: false, crit: false, damage: 0 }, true)).toBe('dodge');
    expect(attackOutcome({ hit: false, crit: false, damage: 0 }, false)).toBe('miss');
  });

  it('names conditions as they land', () => {
    expect(statusLabel('poison')?.text).toBe('Poisoned');
    expect(statusLabel('not_a_status')).toBeNull();
  });
});

describe('locomotion: no sliding, snapping or skating', () => {
  const run = (m: Motion, secs: number, speed = 1) => {
    let dist = 0;
    for (let t = 0; t < secs; t += 1 / 60) dist += stepMotion(m, 1 / 60, speed);
    return dist;
  };

  it('a single step accelerates, brakes and settles exactly on the tile', () => {
    const m: Motion = { curX: 0, curZ: 0, targetX: 1, targetZ: 0 };
    stepMotion(m, 1 / 60);
    const early = m.vel!;
    run(m, 0.08);
    expect(m.vel!).toBeGreaterThan(early); // accelerating, not jumping to full speed
    run(m, 0.5);
    expect(m.curX).toBe(1);
    expect(m.vel).toBe(0);
  });

  it('a single step takes a readable but short time', () => {
    const m: Motion = { curX: 0, curZ: 0, targetX: 1, targetZ: 0 };
    let t = 0;
    while (m.curX < 1 && t < 1) {
      stepMotion(m, 1 / 60);
      t += 1 / 60;
    }
    expect(t).toBeGreaterThan(0.12);
    expect(t).toBeLessThan(0.32);
  });

  it('the controlled hero shows motion on the first frame and reaches one tile before the next held key step', () => {
    const m: Motion = { curX: 0, curZ: 0, targetX: 1, targetZ: 0 };
    const dt = 1 / 60;
    expect(stepMotion(m, dt, HERO_WALK_SPEED_MULTIPLIER)).toBeGreaterThan(0.03);
    for (let frame = 1; frame < 9; frame++) stepMotion(m, dt, HERO_WALK_SPEED_MULTIPLIER);
    expect(m.curX).toBe(1);
  });

  it.each([30, 60, 120])('keeps moving between 95 ms auto-steps at %i Hz and settles on interruption', (hz) => {
    const m: Motion = { curX: 0, curZ: 0, targetX: 0, targetZ: 0 };
    // A 95 ms turn rarely lands on a frame boundary. Reproduce the changing number of frames per tile.
    for (let frame = 0; frame < 4 * hz; frame++) {
      m.targetX = 1 + Math.floor(frame * 1000 / (hz * 95));
      const speed = heroWalkSpeed(1, false, m.targetX > 1);
      const moved = stepMotion(m, 1 / hz, speed);
      if (frame >= hz) {
        expect(moved).toBeGreaterThan(0);
        expect(m.vel).toBeGreaterThan(3);
        expect(m.targetX - m.curX).toBeLessThan(1.2);
      }
    }
    for (let frame = 0; frame < hz / 2; frame++) stepMotion(m, 1 / hz, heroWalkSpeed(1, false, false));
    expect(m.curX).toBe(m.targetX);
    expect(m.vel).toBe(0);
  });

  it('preserves tap, held-arrow and accelerated animation speeds', () => {
    for (const speed of [1, 2.5, 16]) {
      expect(heroWalkSpeed(speed, false, false)).toBe(speed * HERO_WALK_SPEED_MULTIPLIER);
      expect(heroWalkSpeed(speed, true, false)).toBe(speed);
      if (speed > 1) expect(heroWalkSpeed(speed, false, true)).toBe(speed * HERO_WALK_SPEED_MULTIPLIER);
    }
  });

  it('flows continuously at the held-arrow cadence (110 ms) without stopping on tile boundaries', () => {
    const m: Motion = { curX: 0, curZ: 0, targetX: 0, targetZ: 0 };
    let minVel = Infinity;
    const dt = 1 / 60;
    let nextStep = 0;
    for (let t = 0; t < 1.2; t += dt) {
      if (t >= nextStep - 1e-6) {
        m.targetX += 1;
        nextStep += 0.11;
      }
      stepMotion(m, dt, 1);
      if (t > 0.25) minVel = Math.min(minVel, m.vel ?? 0);
    }
    expect(minVel).toBeGreaterThan(5);
    expect(m.targetX - m.curX).toBeLessThan(1.2);
  });

  it('stride advances with distance walked, so legs plant instead of skating', () => {
    const a: Motion = { curX: 0, curZ: 0, targetX: 2, targetZ: 0 };
    const b: Motion = { curX: 0, curZ: 0, targetX: 2, targetZ: 0 };
    run(a, 1);
    run(b, 1, 2);
    // same distance → same stride phase regardless of animation speed
    expect(Math.sin(a.stride!)).toBeCloseTo(Math.sin(b.stride!), 5);
    expect(Math.cos(a.stride!)).toBeCloseTo(Math.cos(b.stride!), 5);
    expect(gaitAmount(0)).toBe(0);
    expect(gaitAmount(10)).toBe(1);
  });

  it('a jump of several tiles (stairs, teleport, resync) snaps instead of sliding across the room', () => {
    const m: Motion = { curX: 0, curZ: 0, targetX: 9, targetZ: 0 };
    stepMotion(m, 1 / 60);
    expect(m.curX).toBe(9);
  });

  it('turns take the short way round at a bounded rate', () => {
    const r = turnToward(3.0, -3.0, 1 / 60, 10);
    expect(r).toBeGreaterThan(3.0); // across the ±π seam, not the long way
    expect(Math.abs(turnToward(0, 2, 1 / 60, 10))).toBeLessThan(0.5);
  });
});

describe('combat sounds', () => {
  it('weapon, body, creature and item sounds play safely without an audio context', () => {
    const aud = new DungeonAudio();
    for (const mv of MOVES) expect(() => aud.playSwing(mv, 0.2, 0.05)).not.toThrow();
    for (const m of ['flesh', 'bone', 'stone', 'metal', 'ooze', 'spirit', 'chitin', 'shield']) expect(() => aud.playImpact(m, true, 0, 0.1, true)).not.toThrow();
    for (const k of ['rat', 'crab', 'skeleton', 'golem', 'razor_phantom', 'slime', 'gnoll']) expect(() => aud.playCreature(k)).not.toThrow();
    for (const k of ['drink', 'eat', 'read'] as const) expect(() => aud.playConsume(k)).not.toThrow();
  });

  it('voices the swing and what it struck at the strike frame the renderer reports', () => {
    const calls: string[] = [];
    const aud = {
      playSwing: (mv: string, _p: number, d: number) => calls.push(`swing:${mv}@${d}`),
      playImpact: (m: string, _c: boolean, _p: number, d: number) => calls.push(`impact:${m}@${d}`),
      playCreature: () => calls.push('voice'),
      playMiss: () => calls.push('miss'),
      playHit: () => calls.push('hit'),
    } as unknown as DungeonAudio;
    const base = { pan: () => 0, footSurface: () => 'stone' as const, isHero: () => true, heroMaxHp: 30, heroId: 'me' };
    const attack = { type: 'attack', attackerId: 'me', defenderId: 'e1', damage: 5, hit: true, surprise: false, crit: false, x: 2, y: 1 } as const;
    playEventSound(aud, attack as never, {
      ...base,
      describeAttack: () => ({ move: 'smash', ranged: false, impactDelay: 0.23, swingDelay: 0.16, defenderMaterial: 'bone', defenderIsHero: false, attackerIsEnemy: false, attackerKind: '' }),
    });
    expect(calls).toEqual(['swing:smash@0.16', 'impact:bone@0.23']);
    calls.length = 0;
    // armour soaking the blow clangs like a shield
    playEventSound(aud, { ...attack, damage: 0 } as never, {
      ...base,
      describeAttack: () => ({ move: 'arc', ranged: false, impactDelay: 0.1, swingDelay: 0.07, defenderMaterial: 'flesh', defenderIsHero: true, attackerIsEnemy: true, attackerKind: '' }),
    });
    expect(calls).toContain('impact:shield@0.1');
    calls.length = 0;
    // no renderer (tests, headless): the old hit/miss sounds
    playEventSound(aud, attack as never, base);
    expect(calls).toEqual(['hit']);
  });
});

describe('held-key deadline pacing (smooth-movement)', () => {
  it('subtracts turn execution time from timeout delay and clamps missed deadlines without burst catch-up', () => {
    const start = 1000;
    const cadence = 110;
    const first = nextHeldWalkDeadline(start + cadence, start + 24, cadence);
    expect(first.delayMs).toBe(86);
    expect(first.nextDeadlineMs).toBe(1110);

    // If a turn stalled past the deadline, yield cleanly and reset the baseline instead of scheduling 0ms bursts.
    const behind = nextHeldWalkDeadline(start + cadence, start + 140, cadence);
    expect(behind.delayMs).toBe(4);
    expect(behind.nextDeadlineMs).toBe(start + 140 + cadence);
  });
});
