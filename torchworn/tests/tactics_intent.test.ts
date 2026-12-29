import { describe, expect, it } from 'vitest';
import { computeTurnPreview } from '../src/ui/turnPreview';
import { getKickChoices, getAimRefusal, resolveRendererTargeting } from '../src/ui/targeting';
import { GameEngine } from '../src/core/engine';
import { CoopEngine } from '../src/core/coopEngine';
import type { CoopRoomSettings } from '../src/core/coopTypes';
import { createEnemyFromTemplate } from '../src/core/content';
import { GRAZE_BAND, GRAZE_SHARE, resolveEnemyAttack, resolveHeroAttack, rollHit } from '../src/core/combat';
import { applyTacticalBonus, isPinned, kickPays, STAGGER_GUARD_TURNS } from '../src/core/combatTactics';
import { getEnemyIntent, getEnemyIntentLabel } from '../src/core/ai';
import { SeededRNG } from '../src/core/rng';
import { hasStatus } from '../src/core/status';
import { TileType, type DungeonFloor, type Hero } from '../src/core/types';

/** Gameplay depth phase 1: board intents, grazes, flank/opening bonuses and staggering kicks. */

function clearRoom(floor: DungeonFloor, cx: number, cy: number) {
  floor.enemies = [];
  floor.groundItems = [];
  floor.barrels = [];
  floor.chests = [];
  floor.questNpc = undefined;
  for (let y = cy - 6; y <= cy + 6; y++) {
    for (let x = cx - 6; x <= cx + 6; x++) {
      const t = floor.tiles[y * floor.width + x];
      if (!t) continue;
      t.type = TileType.Floor;
      t.toxicGas = 0;
      t.fire = 0;
      t.trap = undefined;
      t.visible = true;
      t.explored = true;
    }
  }
}

function soloArena(seed = 'TACT') {
  const eng = new GameEngine({ seed, difficulty: 'normal', heroClass: 'warrior', maxDepth: 25 });
  eng.skipStartBoon();
  const floor = eng.getFloor();
  const cx = Math.floor(floor.width / 2);
  const cy = Math.floor(floor.height / 2);
  clearRoom(floor, cx, cy);
  eng.state.hero.x = cx;
  eng.state.hero.y = cy;
  return { eng, floor, hero: eng.state.hero, cx, cy };
}

function foe(id: string, x: number, y: number, hero: Hero, kind: Parameters<typeof createEnemyFromTemplate>[0] = 'gnoll') {
  const e = createEnemyFromTemplate(kind, id, x, y, 'normal');
  e.hp = e.maxHp = 999;
  e.aiState = 'hunting';
  e.alerted = true;
  e.targetX = hero.x;
  e.targetY = hero.y;
  return e;
}

describe('intent', () => {
  it('exposes wind-up and recovery in the inspect card, including after interruption', () => {
    const { eng, floor, hero, cx, cy } = soloArena();
    const g = foe('g', cx + 1, cy, hero);
    floor.enemies.push(g);
    g.windup = { moveId: 'gnoll', tiles: [{ x: cx, y: cy }], fromX: g.x, fromY: g.y };
    expect(eng.inspectTile(g.x, g.y)?.enemyTactical).toBe('windup');
    g.windup = undefined;
    g.recoveryTurns = 1;
    expect(eng.inspectTile(g.x, g.y)?.enemyTactical).toBe('recover');
    g.recoveryTurns = 0;
    expect(eng.inspectTile(g.x, g.y)?.enemyTactical).toBeUndefined();
  });

  it('records resolved tactical hits and preserves them on load without counting misses', () => {
    const { eng, floor, hero, cx, cy } = soloArena();
    const g = foe('g', cx + 1, cy, hero);
    g.recoveryTurns = 2;
    g.aiState = 'sleeping';
    g.alerted = false;
    floor.enemies.push(g);
    eng.moveOrAct(1, 0);
    expect(eng.state.runStats?.tacticalHits?.counters).toBe(1);
    eng.events.emit({ type: 'attack', attackerId: hero.id, defenderId: g.id, damage: 0, hit: false, surprise: false, crit: false, x: g.x, y: g.y, tactical: { flank: true, opening: true, recovery: true } });
    expect(eng.state.runStats?.tacticalHits).toEqual({ flanks: 0, openings: 0, counters: 1 });
    const restored = new GameEngine(eng.state.config, eng.state);
    expect(restored.state.runStats?.tacticalHits?.counters).toBe(1);
  });

  it('names what a foe does next, and the inspect label is the same text', () => {
    const { floor, hero, cx, cy } = soloArena();
    const g = foe('g', cx + 1, cy, hero);
    floor.enemies.push(g);
    expect(getEnemyIntent(g, floor, hero).kind).toBe('melee');
    expect(getEnemyIntentLabel(g, floor, hero)).toBe(getEnemyIntent(g, floor, hero).label);
    g.x = cx + 4;
    // a hound is a stalker (foeTactics.ts): it hangs back from a strong, bright torch, and hunts once the flame is low
    expect(getEnemyIntent(g, floor, hero).kind).toBe('stalk');
    hero.torchStance = 'low';
    expect(getEnemyIntent(g, floor, hero).kind).toBe('hunt');
    hero.torchStance = 'bright';
    g.aiState = 'sleeping';
    expect(getEnemyIntent(g, floor, hero).kind).toBe('sleep');
    g.aiState = 'hunting';
    g.recoveryTurns = 1;
    expect(getEnemyIntent(g, floor, hero).kind).toBe('recover');
    g.recoveryTurns = 0;
    g.pumpedUp = 1;
    expect(getEnemyIntent(g, floor, hero).kind).toBe('charge');
    g.pumpedUp = 0;
    g.statuses.push({ kind: 'paralysis', duration: 1, power: 1, source: 'stagger' });
    const st = getEnemyIntent(g, floor, hero);
    expect(st.kind).toBe('stunned');
    expect(st.label).toMatch(/Staggered/);
  });
});

describe('graze', () => {
  it('a near miss grazes; the roll uses the same two draws as the old hit check', () => {
    let hits = 0, grazes = 0, misses = 0;
    const a = new SeededRNG(7), b = new SeededRNG(7);
    for (let i = 0; i < 4000; i++) {
      const r = rollHit(a, 10, 12);
      const x = b.float(0, 10), d = b.float(0, 12);
      expect(r === 'hit').toBe(x >= d);
      if (r === 'graze') expect(x >= d * GRAZE_BAND).toBe(true);
      if (r === 'hit') hits++;
      else if (r === 'graze') grazes++;
      else misses++;
    }
    // a real band of near misses, not a reroll of every miss
    expect(grazes).toBeGreaterThan(misses * 0.15);
    expect(grazes).toBeLessThan(misses);
    expect(hits).toBeGreaterThan(0);
  });

  it('a grazing blow deals a share of the damage, carries no procs and is never a crit', () => {
    const { floor, hero, cx, cy } = soloArena();
    const g = foe('g', cx + 1, cy, hero);
    floor.enemies.push(g);
    g.defenseSkill = hero.attackSkill * 1.5; // plenty of near misses
    let seen = 0;
    for (let s = 1; s < 400 && seen < 5; s++) {
      const out = resolveHeroAttack(hero, g, new SeededRNG(s), { surprise: false });
      if (!out.graze) continue;
      seen++;
      expect(out.hit).toBe(true);
      expect(out.crit).toBe(false);
      expect(out.vampiricHeal).toBeUndefined();
      expect(out.damage).toBeGreaterThanOrEqual(1);
    }
    expect(seen).toBeGreaterThan(0);
    expect(GRAZE_SHARE).toBeLessThan(0.5);
  });

  it('PvP and match fights can switch grazes off', () => {
    const { floor, hero, cx, cy } = soloArena();
    const g = foe('g', cx + 1, cy, hero);
    floor.enemies.push(g);
    g.defenseSkill = 9999;
    for (let s = 1; s < 300; s++) {
      expect(resolveHeroAttack(hero, g, new SeededRNG(s), { surprise: false, noGraze: true }).graze).toBeUndefined();
      expect(resolveEnemyAttack(g, hero, new SeededRNG(s), { floor, noGraze: true }).graze).toBeUndefined();
    }
  });
});

describe('positioning', () => {
  it('flank and opening stack, each adding at least one', () => {
    expect(applyTacticalBonus(1, true, false)).toBe(2);
    expect(applyTacticalBonus(10, true, false)).toBe(12);
    expect(applyTacticalBonus(10, false, true)).toBe(13);
    expect(applyTacticalBonus(10, true, true)).toBe(16);
  });

  it('solo: a kick into a wall staggers the foe for a turn, and it cannot be staggered again at once', () => {
    const { eng, floor, hero, cx, cy } = soloArena();
    floor.tiles[cy * floor.width + cx + 2].type = TileType.Wall;
    const g = foe('g', cx + 1, cy, hero);
    floor.enemies.push(g);
    expect(kickPays(floor, hero.x, hero.y, g, eng.state.turn)).toBe(true);
    expect(eng.kickAt(cx + 1, cy)).toBe(true);
    expect(hasStatus(g.statuses, 'paralysis')).toBe(true);
    expect(isPinned(g)).toBe(true);
    expect(g.staggerReadyAt).toBe(eng.state.turn - 1 + STAGGER_GUARD_TURNS);
    // steadied: the next kick only slams
    expect(kickPays(floor, hero.x, hero.y, g, eng.state.turn)).toBe(false);
  });

  it('solo: a staggered foe loses its next swing', () => {
    const { eng, floor, hero, cx, cy } = soloArena();
    floor.tiles[cy * floor.width + cx + 2].type = TileType.Wall;
    const g = foe('g', cx + 1, cy, hero);
    g.attackSkill = 9999;
    floor.enemies.push(g);
    const hp = hero.hp;
    eng.kickAt(cx + 1, cy);
    expect(hero.hp).toBe(hp);
  });

  it('solo: hitting a pinned foe or flanking with a thrall is logged as a bonus', () => {
    const { eng, floor, hero, cx, cy } = soloArena('TACT-FLANK');
    const g = foe('g', cx + 1, cy, hero);
    g.defenseSkill = 0;
    g.statuses.push({ kind: 'rooted', duration: 5, power: 1 });
    const thrall = foe('t', cx + 2, cy, hero);
    thrall.isAlly = true;
    thrall.allyTurnsLeft = 20;
    floor.enemies.push(g, thrall);
    eng.moveOrAct(1, 0);
    const line = eng.state.log.slice(-6).map((l) => l.text).join(' | ');
    expect(line).toMatch(/flank \+20%/);
    expect(line).toMatch(/opening \+30%/);
  });

  it('heavy foes and bosses never pay off a kick', () => {
    const { eng, floor, hero, cx, cy } = soloArena();
    floor.tiles[cy * floor.width + cx + 2].type = TileType.Wall;
    const golem = foe('k', cx + 1, cy, hero, 'golem');
    floor.enemies.push(golem);
    expect(kickPays(floor, hero.x, hero.y, golem, eng.state.turn)).toBe(false);
  });

  it('co-op: the same stagger on a wall kick', () => {
    const settings: CoopRoomSettings = { seed: 'TACT', difficulty: 'normal', maxPlayers: 4, maxDepth: 25, hardcore: false, lootMode: 'free_for_all', turnTimerSec: 0, isPublic: false, roomName: 'Tact' };
    const eng = new CoopEngine('TCT', settings, [{ playerId: 'p1', name: 'Ann', heroClass: 'warrior' }]);
    const floor = eng.getFloor();
    const h = eng.state.heroes.p1;
    const cx = Math.floor(floor.width / 2);
    const cy = Math.floor(floor.height / 2);
    clearRoom(floor, cx, cy);
    h.x = cx;
    h.y = cy;
    floor.tiles[cy * floor.width + cx + 2].type = TileType.Wall;
    const g = foe('g', cx + 1, cy, h);
    floor.enemies.push(g);
    eng.handlePlayerCommand('p1', { type: 'kick', tx: cx + 1, ty: cy }, { confirm: true });
    expect(g.staggerReadyAt).toBeDefined();
    expect(g.hp).toBeLessThan(999);
  });

  it('co-op: an alert foe can be surprised from tall grass, as in solo', () => {
    const settings: CoopRoomSettings = { seed: 'TACT', difficulty: 'normal', maxPlayers: 4, maxDepth: 25, hardcore: false, lootMode: 'free_for_all', turnTimerSec: 0, isPublic: false, roomName: 'Tact' };
    const eng = new CoopEngine('TCT', settings, [{ playerId: 'p1', name: 'Ann', heroClass: 'rogue' }]);
    const floor = eng.getFloor();
    const h = eng.state.heroes.p1;
    const cx = Math.floor(floor.width / 2), cy = Math.floor(floor.height / 2);
    clearRoom(floor, cx, cy);
    h.x = cx; h.y = cy;
    floor.tiles[cy * floor.width + cx].type = TileType.HighGrass;
    const g = foe('g', cx + 1, cy, h);
    floor.enemies.push(g);
    let surprise = false;
    eng.events.subscribe((ev) => { if (ev.type === 'attack' && ev.attackerId === h.id) surprise = ev.surprise; });
    expect(eng.handlePlayerCommand('p1', { type: 'move', dx: 1, dy: 0 }, { confirm: true }).ok).toBe(true);
    expect(surprise).toBe(true);
  });
});

describe('kick selection and landing previews', () => {
  it('offers just visible adjacent foes, including the heavy ones, without acting', () => {
    const { eng, floor, hero, cx, cy } = soloArena();
    const ally = foe('ally', cx, cy - 1, hero);
    ally.isAlly = true;
    floor.enemies.push(foe('one', cx + 1, cy, hero), ally, foe('far', cx + 3, cy, hero),
      foe('heavy', cx - 1, cy, hero, 'golem'), foe('hidden', cx, cy + 1, hero));
    floor.tiles[(cy + 1) * floor.width + cx].visible = false;
    const turn = eng.state.turn;
    const choices = getKickChoices(eng, null);
    expect(choices.map((c) => c.outcome.kind)).toEqual(['open', 'heavy']);
    expect(resolveRendererTargeting({ kind: 'kick' }, eng)).toEqual({ kind: 'adjacent', kicks: choices });
    expect(getAimRefusal(eng, { kind: 'kick' }, cx, cy + 1, null)).toBeTruthy();
    expect(computeTurnPreview(eng.state, cx, cy + 1)?.attackTarget).toBeUndefined();
    expect(eng.state.turn).toBe(turn);
  });

  it('follows ice up to the fog boundary without disclosing a hidden trap or foe', () => {
    const { eng, floor, hero, cx, cy } = soloArena();
    floor.enemies.push(foe('one', cx + 1, cy, hero));
    const at = (dx: number) => floor.tiles[cy * floor.width + cx + dx];
    const preview = () => getKickChoices(eng, null)[0].outcome;
    at(2).type = TileType.Ice;
    at(3).type = TileType.TrapHidden;
    expect(preview()).toMatchObject({ x: cx + 3, kind: 'ice' });
    at(3).type = TileType.TrapRevealed;
    expect(preview().kind).toBe('trap');
    at(3).type = TileType.Lava;
    expect(preview().kind).toBe('lava');
    at(3).visible = false;
    expect(preview().kind).toBe('unknown');
    floor.enemies.push(foe('hidden', cx + 3, cy, hero));
    at(3).type = TileType.Chasm;
    expect(preview().kind).toBe('unknown');
    at(3).visible = true;
    expect(preview().kind).toBe('foe');
    floor.enemies.pop();
    expect(preview().kind).toBe('chasm');
  });

  it('only reports a stagger on the first wall collision while the guard is active', () => {
    const { eng, floor, hero, cx, cy } = soloArena();
    floor.enemies.push(foe('one', cx + 1, cy, hero));
    floor.tiles[cy * floor.width + cx + 2].type = TileType.Wall;
    eng.kickAt(cx + 1, cy);
    eng.kickAt(cx + 1, cy);
    const collisions = eng.state.log.filter((l) => l.text.includes('slams'));
    expect(collisions).toHaveLength(2);
    expect(collisions[0].text).toMatch(/staggered/);
    expect(collisions[1].text).not.toMatch(/staggered/);
  });
});
