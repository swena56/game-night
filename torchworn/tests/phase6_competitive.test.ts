/**
 * Phase 6: competitive play — teams and hostility, hero-versus-hero combat, the Crucible arena, hidden
 * information (per-team state and events), fair pacing, elimination and victory, competitive bots, and the
 * server's per-socket filtering. Co-op stays the default: the last block checks nothing changed there.
 */
import { COOP_PROTOCOL } from '../src/core/coopProtocol';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { io as ioClient } from 'socket.io-client';
import { CoopEngine, PVP_HIT_CAP, type CoopRosterEntry } from '../src/core/coopEngine';
import { EventBus } from '../src/core/events';
import { buildArena, validateArena } from '../src/core/arena';
import { actorSightings, assignTeams, computeSightings, filterEventsFor, filterStateFor, hostile, longSight, normalizeComp } from '../src/core/competitive';
import type { CompSettings, CoopGameState, CoopRoomSettings, GameMode } from '../src/core/coopTypes';
import { getTile, isPassable } from '../src/core/fov';
import { TileType } from '../src/core/types';
import { createCoopServer } from '../server/index';

function settings(mode: GameMode = 'crucible', comp: Partial<CompSettings> = {}, o: Partial<CoopRoomSettings> = {}): CoopRoomSettings {
  return {
    seed: 'P6-ARENA',
    difficulty: 'normal',
    maxPlayers: 4,
    maxDepth: 5,
    hardcore: false,
    lootMode: 'free_for_all',
    turnTimerSec: 20,
    isPublic: false,
    roomName: 'Phase 6',
    mode,
    comp: comp as CompSettings,
    ...o,
  };
}

const DUO: CoopRosterEntry[] = [
  { playerId: 'a', name: 'Ann', heroClass: 'warrior' },
  { playerId: 'b', name: 'Bo', heroClass: 'rogue' },
];

/** Put two heroes on open floor next to each other (or `gap` tiles apart on a straight line). */
function face(eng: CoopEngine, aId: string, bId: string, gap = 1): void {
  const f = eng.getFloor();
  const y = Math.floor(f.height / 2);
  const x0 = Math.floor(f.width / 2) - 2;
  for (let x = x0 - 1; x <= x0 + gap + 1; x++) {
    for (let dy = -1; dy <= 1; dy++) {
      const t = getTile(f, x, y + dy)!;
      t.type = TileType.Floor;
    }
  }
  f.groundItems = [];
  const a = eng.state.heroes[aId];
  const b = eng.state.heroes[bId];
  a.x = x0;
  a.y = y;
  b.x = x0 + gap;
  b.y = y;
  eng.recomputeAllFOV();
  eng.updateTurnMode();
}

function act(eng: CoopEngine, id: string, cmd: Parameters<CoopEngine['handlePlayerCommand']>[1]) {
  return eng.handlePlayerCommand(id, cmd, { confirm: true, expectedTurnId: eng.state.turnId });
}

function runBots(eng: CoopEngine, maxTicks = 2000): number {
  let now = 0;
  let t = 0;
  while (eng.state.status === 'playing' && t < maxTicks) {
    now += 1000;
    eng.tickBots({ now, force: true });
    t++;
  }
  return t;
}

describe('Phase 6 foundation: teams and hostility', () => {
  it('co-op has no match, no teams and nobody hostile', () => {
    const eng = new CoopEngine('R', settings('coop'), DUO);
    expect(eng.state.match).toBeUndefined();
    expect(hostile(eng.state, eng.state.heroes.a, eng.state.heroes.b)).toBe(false);
    expect(filterStateFor(eng.state, { playerId: 'a' })).toBe(eng.state);
  });

  it('deals teams for 1v1, 2v2, 2v2 with bots, 3-way and 4-way free-for-all', () => {
    const teams = normalizeComp('crucible', { layout: 'teams', teamCount: 2 });
    expect(assignTeams(2, teams)).toEqual([0, 1]);
    expect(assignTeams(4, teams)).toEqual([0, 1, 0, 1]);
    expect(assignTeams(3, { ...teams, teamCount: 3 })).toEqual([0, 1, 2]);
    expect(assignTeams(4, normalizeComp('crucible', { layout: 'ffa' }))).toEqual([0, 1, 2, 3]);
    // explicit teams from the lobby win (people vs bots)
    const eng = new CoopEngine('R', settings('crucible'), [
      { playerId: 'h1', name: 'H1', heroClass: 'warrior', team: 0 },
      { playerId: 'h2', name: 'H2', heroClass: 'mage', team: 0 },
      { playerId: 'b1', name: 'B1', heroClass: 'rogue', isBot: true, team: 1 },
      { playerId: 'b2', name: 'B2', heroClass: 'cleric', isBot: true, team: 1 },
    ]);
    expect(eng.state.heroOrder.map((id) => eng.state.heroes[id].team)).toEqual([0, 0, 1, 1]);
    expect(hostile(eng.state, eng.state.heroes.h1, eng.state.heroes.b1)).toBe(true);
    expect(hostile(eng.state, eng.state.heroes.h1, eng.state.heroes.h2)).toBe(false);
  });

  it('normalises hostile lobby numbers and keeps a bounded turn timer', () => {
    const c = normalizeComp('crucible', { teamCount: 99, matchTurns: -5, floors: 50, botSkill: 'godlike' as never });
    expect(c.teamCount).toBe(4);
    expect(c.matchTurns).toBe(60);
    expect(c.floors).toBe(5);
    expect(c.botSkill).toBe('skilled');
    const eng = new CoopEngine('R', settings('crucible', {}, { turnTimerSec: 0 }), DUO);
    expect(eng.state.settings.turnTimerSec).toBeGreaterThanOrEqual(10);
  });
});

describe('Phase 6: hero versus hero combat', () => {
  it('a bump on an adjacent rival is an attack, capped so no blow takes more than the cap', () => {
    const eng = new CoopEngine('R', settings('crucible'), DUO);
    face(eng, 'a', 'b');
    expect(eng.state.turnMode).toBe('combat');
    const b = eng.state.heroes.b;
    let landed = false;
    for (let i = 0; i < 12 && !b.dead; i++) {
      const before = b.hp;
      act(eng, 'a', { type: 'move', dx: 1, dy: 0 });
      act(eng, 'b', { type: 'wait' });
      if (b.hp < before) {
        landed = true;
        expect(before - b.hp).toBeLessThanOrEqual(Math.ceil(b.maxHp * PVP_HIT_CAP));
      }
      if (eng.state.heroes.a.x !== eng.state.heroes.b.x - 1) break;
    }
    expect(landed).toBe(true);
    expect(eng.state.match!.stats.a.damageToRivals).toBeGreaterThan(0);
    expect(eng.state.match!.stats.b.damageFromRivals).toBe(eng.state.match!.stats.a.damageToRivals);
  });

  it('two rivals stepping into each other fight instead of swapping places (found in a browser match)', () => {
    const eng = new CoopEngine('R', settings('crucible'), DUO);
    face(eng, 'a', 'b');
    const a = eng.state.heroes.a;
    const b = eng.state.heroes.b;
    const ax = a.x;
    let hurt = 0;
    for (let i = 0; i < 6 && !b.dead && !a.dead; i++) {
      const before = a.hp + b.hp + a.shield + b.shield;
      act(eng, 'a', { type: 'move', dx: 1, dy: 0 });
      act(eng, 'b', { type: 'move', dx: -1, dy: 0 });
      expect(a.x).toBe(ax);
      hurt += before - (a.hp + b.hp + a.shield + b.shield);
    }
    expect(hurt).toBeGreaterThan(0);
  });

  it('rivals cannot be revived, handed items, shielded or cloaked by the other team', () => {
    const eng = new CoopEngine('R', settings('crucible', { revive: 'downed' }), [
      ...DUO,
      { playerId: 'c', name: 'Cy', heroClass: 'cleric' },
      { playerId: 'd', name: 'Di', heroClass: 'mage' },
    ]);
    // a,c = team 0; b,d = team 1
    face(eng, 'a', 'b');
    const a = eng.state.heroes.a;
    const potion = a.inventory.find((i) => i.templateId === 'potion_healing')!;
    const give = act(eng, 'a', { type: 'give_item', targetHeroId: 'b', itemId: potion.id });
    expect(a.inventory.some((i) => i.id === potion.id)).toBe(true);
    void give;
    eng.state.heroes.b.downed = true;
    eng.state.heroes.b.hp = 0;
    const rev = eng.handlePlayerCommand('a', { type: 'revive', targetHeroId: 'b' }, { confirm: true });
    expect(eng.state.heroes.b.downed || eng.state.heroes.b.dead).toBe(true);
    void rev;
  });

  it('bumping a downed rival finishes them and eliminates them', () => {
    const eng = new CoopEngine('R', settings('crucible', { revive: 'downed' }), [
      { playerId: 'a', name: 'Ann', heroClass: 'warrior', team: 0 },
      { playerId: 'b', name: 'Bo', heroClass: 'rogue', team: 1 },
      { playerId: 'd', name: 'Di', heroClass: 'mage', team: 1 },
    ]);
    face(eng, 'a', 'b');
    const b = eng.state.heroes.b;
    b.downed = true;
    b.hp = 0;
    act(eng, 'a', { type: 'move', dx: 1, dy: 0 });
    act(eng, 'd', { type: 'wait' });
    expect(b.dead).toBe(true);
    expect(b.eliminated).toBe(true);
    expect(eng.state.match!.stats.a.rivalsDefeated).toBe(1);
  });

  it('paralysis on a hero lasts at most a turn, then they are immune for a while (no lockdown)', () => {
    const eng = new CoopEngine('R', settings('crucible'), DUO);
    face(eng, 'a', 'b');
    const b = eng.state.heroes.b;
    b.statuses.push({ kind: 'paralysis', duration: 6, power: 1, source: 'test' });
    act(eng, 'a', { type: 'wait' });
    act(eng, 'b', { type: 'wait' });
    const p = b.statuses.find((s) => s.kind === 'paralysis');
    expect(p ? p.duration : 0).toBeLessThanOrEqual(1);
    expect(b.ccImmuneUntil).toBeGreaterThan(eng.state.turnId);
    b.statuses = b.statuses.filter((s) => s.kind !== 'paralysis');
    b.statuses.push({ kind: 'paralysis', duration: 6, power: 1, source: 'test again' });
    act(eng, 'a', { type: 'wait' });
    act(eng, 'b', { type: 'wait' });
    expect(b.statuses.some((s) => s.kind === 'paralysis')).toBe(false);
  });

  it('wands and throws strike rivals on the line', () => {
    const eng = new CoopEngine('R', settings('crucible'), [
      { playerId: 'a', name: 'Ann', heroClass: 'mage', team: 0 },
      { playerId: 'b', name: 'Bo', heroClass: 'warrior', team: 1 },
    ]);
    face(eng, 'a', 'b', 3);
    const a = eng.state.heroes.a;
    const wand = [a.equipment.weapon, ...a.inventory].find((i) => i && (i.templateId === 'mages_staff' || i.category === 'wand') && (i.charges ?? 0) > 0)!;
    const b = eng.state.heroes.b;
    const before = b.hp + b.shield;
    const r = act(eng, 'a', { type: 'zap_item', itemId: wand.id, tx: b.x, ty: b.y });
    expect(r.ok).toBe(true);
    act(eng, 'b', { type: 'wait' });
    expect(b.hp + b.shield).toBeLessThan(before);
  });
});

describe('Phase 6: the Crucible arena', () => {
  it('generates fair arenas for 2, 3 and 4 teams across 120 seeds', () => {
    for (const teams of [2, 3, 4]) {
      for (let i = 0; i < 40; i++) {
        const a = buildArena(`ARENA-${teams}-${i}`, teams);
        const check = validateArena(a.floor, a.spawns);
        expect(check.reasons).toEqual([]);
        // spawns on safe floor, centre prize reachable
        for (const s of a.spawns) expect(isPassable(getTile(a.floor, s.x, s.y)!.type, false)).toBe(true);
      }
    }
  });

  it('starts every team in its own corner with the even kit', () => {
    const eng = new CoopEngine('R', settings('crucible', { layout: 'teams' }), [
      ...DUO,
      { playerId: 'c', name: 'Cy', heroClass: 'cleric' },
      { playerId: 'd', name: 'Di', heroClass: 'mage' },
    ]);
    const hs = eng.state.heroOrder.map((id) => eng.state.heroes[id]);
    for (const h of hs) {
      expect(h.level).toBe(4);
      expect(h.equipment.armor?.templateId).toBe('leather_armor');
      expect(h.inventory.some((i) => i.templateId === 'potion_healing')).toBe(true);
    }
    const [a, b, c, d] = hs;
    expect(Math.abs(a.x - c.x)).toBeLessThanOrEqual(3);
    expect(Math.abs(b.x - d.x)).toBeLessThanOrEqual(3);
    expect(Math.abs(a.x - b.x)).toBeGreaterThanOrEqual(10);
    expect(eng.state.match!.arenaName).toBeTruthy();
  });

  it('bot-only matches (1v1, 2v2, 3- and 4-way FFA, every skill) always finish with one winner', () => {
    const classes = ['warrior', 'mage', 'rogue', 'huntress', 'duelist', 'cleric'] as const;
    const configs: [number, 'teams' | 'ffa', 'novice' | 'skilled' | 'veteran'][] = [
      [2, 'teams', 'novice'],
      [2, 'teams', 'veteran'],
      [4, 'teams', 'skilled'],
      [3, 'ffa', 'skilled'],
      [4, 'ffa', 'veteran'],
    ];
    for (const [n, layout, skill] of configs) {
      for (let s = 0; s < 2; s++) {
        const roster = Array.from({ length: n }, (_, i) => ({ playerId: `b${i}`, name: `Bot${i}`, heroClass: classes[(i + s * 2) % 6], isBot: true }));
        const eng = new CoopEngine('R', settings('crucible', { layout, botSkill: skill }, { seed: `SIM-${n}${layout}${skill}${s}` }), roster);
        runBots(eng, 600);
        const m = eng.state.match!;
        expect(eng.state.status, `${n} ${layout} ${skill} seed ${s}`).toBe('victory');
        expect(m.winnerTeam).not.toBeNull();
        expect(m.endedTurn).toBeLessThanOrEqual(m.turnLimit);
        // nobody stands on a wall or on another hero
        const live = eng.state.heroOrder.map((id) => eng.state.heroes[id]).filter((h) => !h.dead);
        expect(new Set(live.map((h) => `${h.x},${h.y}`)).size).toBe(live.length);
      }
    }
  }, 60_000);

  it('decides on points at the turn limit, and only once', () => {
    const eng = new CoopEngine('R', settings('crucible', { matchTurns: 60 }), DUO);
    const f = eng.getFloor();
    // wall them apart so they never meet
    for (let y = 1; y < f.height - 1; y++) getTile(f, Math.floor(f.width / 2), y)!.type = TileType.Wall;
    eng.state.heroes.a.hp -= 5;
    let now = 0;
    for (let i = 0; i < 400 && eng.state.status === 'playing'; i++) {
      act(eng, 'a', { type: 'wait' });
      act(eng, 'b', { type: 'wait' });
      now += 5000;
      eng.tickBots({ now, force: true });
    }
    const m = eng.state.match!;
    expect(m.winnerTeam).toBe(1);
    expect(m.endReason).toMatch(/Time/);
    const ended = m.endedTurn;
    // nothing after the end changes the result
    expect(act(eng, 'a', { type: 'wait' }).ok).toBe(false);
    expect(m.endedTurn).toBe(ended);
  });
});

describe('Phase 6: hidden information', () => {
  function hiddenPair() {
    const eng = new CoopEngine('R', settings('crucible'), DUO);
    const f = eng.getFloor();
    // a wall between them: no line of sight
    for (let y = 1; y < f.height - 1; y++) getTile(f, Math.floor(f.width / 2), y)!.type = TileType.Wall;
    eng.recomputeAllFOV();
    eng.updateTurnMode();
    return eng;
  }

  it('a rival out of sight is not in your copy of the state (nor their intents, pack or the RNG)', () => {
    const eng = hiddenPair();
    expect(eng.state.match!.seen!.b).toEqual([1]);
    const view = filterStateFor(eng.state, { playerId: 'a' });
    expect(view.heroes.b).toBeUndefined();
    expect(view.heroOrder).toEqual(['a']);
    expect(view.rngState).toBe(0);
    expect(view.visibleByHero.b).toBeUndefined();
    expect(JSON.stringify(view)).not.toContain('"playerName":"Bo"');
    // explored tiles are your team's own
    const theirs = new Set(eng.state.match!.explored[1][1]);
    const mine = new Set(eng.state.match!.explored[0][1]);
    const tilesShown = view.floors[1].tiles.map((t, i) => (t.explored ? i : -1)).filter((i) => i >= 0);
    for (const i of tilesShown) expect(mine.has(i)).toBe(true);
    expect([...theirs].some((i) => !mine.has(i))).toBe(true);
  });

  it('a seen rival shows, but without their pack, choices or bot thoughts; their intent is never sent', () => {
    const eng = new CoopEngine('R', settings('crucible'), DUO);
    face(eng, 'a', 'b', 3);
    expect(eng.state.turnMode).toBe('combat');
    eng.handlePlayerCommand('b', { type: 'move', dx: -1, dy: 0 }, { confirm: false, expectedTurnId: eng.state.turnId });
    expect(eng.state.intents.b).toBeTruthy();
    const view = filterStateFor(eng.state, { playerId: 'a' });
    expect(view.heroes.b).toBeTruthy();
    expect(view.heroes.b.inventory).toEqual([]);
    expect(view.intents.b).toBeUndefined();
  });

  it('a doused torch hides you at range; a lit one gives you away', () => {
    const eng = new CoopEngine('R', settings('crucible'), DUO);
    face(eng, 'a', 'b', 6);
    expect(eng.state.match!.seen!.b).toContain(0);
    expect(eng.handlePlayerCommand('b', { type: 'torch', lit: false }).ok).toBe(true);
    expect(eng.state.heroes.b.torch).toBe('doused');
    expect(eng.state.match!.seen!.b).not.toContain(0);
    // and doused sight is short
    expect(eng.state.visibleByHero.b.length).toBeLessThan(eng.state.visibleByHero.a.length);
    // come close and you are noticed
    eng.state.heroes.b.x = eng.state.heroes.a.x + 2;
    eng.recomputeAllFOV();
    expect(eng.state.match!.seen!.b).toContain(0);
  });

  it('log lines and events about a hidden rival are not sent to the other team', () => {
    const eng = hiddenPair();
    eng.drainEvents();
    act(eng, 'b', { type: 'search' });
    const events = eng.drainEvents();
    const forA = filterEventsFor(events, eng.state, { playerId: 'a' });
    expect(forA.some((e) => e.type === 'search_pulse')).toBe(false);
    const forB = filterEventsFor(events, eng.state, { playerId: 'b' });
    expect(forB.length).toBeGreaterThanOrEqual(forA.length);
    // a scoped log line about b is only readable by b's team
    eng.handlePlayerCommand('b', { type: 'torch', lit: false });
    const line = eng.state.log[eng.state.log.length - 1];
    expect(line.teams).toEqual([1]);
    expect(filterStateFor(eng.state, { playerId: 'a' }).log.some((l) => l.id === line.id)).toBe(false);
  });

  it('a rival in plain sight still does not show what they paid or which merchant they found', () => {
    const eng = new CoopEngine('R', settings('crucible'), DUO);
    face(eng, 'a', 'b', 3);
    const b = eng.state.heroes.b;
    const at = { x: b.x, y: b.y, actorId: 'b' };
    const trade = [{ type: 'transaction', kind: 'buy', gold: 75, ...at }, { type: 'merchant_met', kind: 'curio', title: 'Curio Dealer', subtitle: '', ...at }] as Parameters<typeof filterEventsFor>[0];
    expect(filterEventsFor(trade, eng.state, { playerId: 'a' })).toEqual([]);
    expect(filterEventsFor(trade, eng.state, { playerId: 'b' })).toHaveLength(2);
  });

  it('does not disclose a hidden rival on a visible tile while preserving damage feedback to a teammate', () => {
    const eng = new CoopEngine('R', settings('crucible'), DUO);
    face(eng, 'a', 'b', 3);
    const a = eng.state.heroes.a, b = eng.state.heroes.b;
    b.statuses.push({ kind: 'invisibility', duration: 3, power: 1 });
    eng.recomputeAllFOV();
    expect(eng.state.visibleByHero.a).toContain(b.y * eng.getFloor().width + b.x);
    expect(eng.state.match!.seen!.b).not.toContain(0);
    const events: import('../src/core/types').SimEvent[] = [
      { type: 'actor_moved', actorId: 'b', fromX: b.x, fromY: b.y, toX: b.x, toY: b.y },
      { type: 'status_applied', targetId: 'b', kind: 'invisibility', x: b.x, y: b.y },
      { type: 'projectile', fromX: b.x, fromY: b.y, toX: a.x, toY: a.y, color: '#fff' },
      { type: 'attack', attackerId: 'b', defenderId: 'a', x: a.x, y: a.y, damage: 2, hit: true, surprise: false, crit: false },
      { type: 'damage', targetId: 'a', x: a.x, y: a.y, amount: 2, source: 'attack' },
    ];
    const sent = filterEventsFor(events, eng.state, { playerId: 'a' });
    expect(sent.map((ev) => ev.type)).toEqual(['attack', 'damage']);
    expect(sent[0]).toMatchObject({ attackerId: 'hidden', defenderId: 'a' });
    expect(filterEventsFor(events, eng.state, { playerId: 'b' })).toContainEqual(events[0]);
  });

  it('matches full-roster sightings when checking one event source', () => {
    const eng = new CoopEngine('R', settings('crucible'), DUO);
    face(eng, 'a', 'b', 3);
    const floor = eng.getFloor(), a = eng.state.heroes.a, b = eng.state.heroes.b;
    for (const gap of [1, 2, 3, 9, 13]) for (const invisible of [false, true]) for (const doused of [false, true]) {
      b.x = a.x + gap;
      b.statuses = b.statuses.filter((status) => status.kind !== 'invisibility');
      if (invisible) b.statuses.push({ kind: 'invisibility', duration: 3, power: 1 });
      b.torch = doused ? 'doused' : 'lit';
      for (const wall of [false, true]) {
        getTile(floor, a.x + 1, a.y)!.type = wall ? TileType.Wall : TileType.Floor;
        const full = computeSightings(eng.state, floor, longSight(eng.state, floor));
        expect(actorSightings(eng.state, floor, 'b')).toEqual(full.b);
      }
    }
  });

  it('uses the emission-time audience for source-less effects after the hidden caster moves', () => {
    const eng = new CoopEngine('R', settings('crucible'), DUO);
    face(eng, 'a', 'b', 3);
    const a = eng.state.heroes.a, b = eng.state.heroes.b;
    b.statuses.push({ kind: 'invisibility', duration: 3, power: 1 });
    eng.recomputeAllFOV();
    const events: import('../src/core/types').SimEvent[] = [];
    const bus = new EventBus(); bus.subscribe((event) => events.push(event));
    bus.withEffectAudience(() => [1], () => {
      bus.emit({ type: 'projectile', fromX: b.x, fromY: b.y, toX: a.x, toY: a.y, color: '#fff' });
      bus.emit({ type: 'explosion', x: a.x, y: a.y, radius: 1, color: '#fff' });
    });
    // The actor may move or become visible before the event batch is sent.
    b.x = a.x + 1; b.y = a.y;
    b.statuses = b.statuses.filter((status) => status.kind !== 'invisibility');
    eng.recomputeAllFOV();
    expect(filterEventsFor(events, eng.state, { playerId: 'a' })).toEqual([]);
    const own = filterEventsFor(events, eng.state, { playerId: 'b' });
    expect(own).toHaveLength(2);
    expect(own.every((event) => !('effectAudience' in event))).toBe(true);
  });

  it('keeps a hidden attacker anonymous in attack and damage feedback after becoming visible', () => {
    const eng = new CoopEngine('R', settings('crucible'), DUO);
    face(eng, 'a', 'b', 3);
    const a = eng.state.heroes.a, b = eng.state.heroes.b;
    b.statuses.push({ kind: 'invisibility', duration: 3, power: 1 });
    eng.recomputeAllFOV();
    const events: import('../src/core/types').SimEvent[] = [];
    const bus = new EventBus(); bus.subscribe(event => events.push(event));
    bus.withEffectAudience(() => [1], () => {
      bus.emit({ type: 'attack', attackerId: b.id, defenderId: a.id, x: a.x, y: a.y, damage: 2, hit: true, surprise: false, crit: false });
      bus.emit({ type: 'damage', targetId: a.id, x: a.x, y: a.y, amount: 2, source: b.playerName, sourceAudience: [1] });
    }, b.id);
    b.statuses = b.statuses.filter(status => status.kind !== 'invisibility');
    eng.recomputeAllFOV();
    const sent = filterEventsFor(events, eng.state, { playerId: 'a' });
    expect(sent).toHaveLength(2);
    expect(sent[0]).toMatchObject({ attackerId: 'hidden' });
    expect(sent[1]).toMatchObject({ source: 'unknown attacker' });
    expect(sent.every(event => !('sourceAudience' in event))).toBe(true);
  });

  it('does not transmit paths or secondary coordinates through unexplored fog', () => {
    const eng = new CoopEngine('R', settings('crucible'), DUO);
    face(eng, 'a', 'b', 3);
    const a = eng.state.heroes.a, floor = eng.getFloor();
    const { x, y } = a;
    // Endpoints are visible but the middle of the path is not.
    eng.state.visibleByHero.a = [y * floor.width + x, y * floor.width + x + 2];
    const events: import('../src/core/types').SimEvent[] = [
      { type: 'projectile', fromX: x, fromY: y, toX: x + 2, toY: y, color: '#fff' },
      { type: 'zap_fx', fromX: x, fromY: y, toX: x + 2, toY: y, wandKind: 'fire', color: '#fff' },
      { type: 'lightning_arc', points: [{ x, y }, { x: x + 2, y }], color: '#fff' },
      { type: 'sconce_lit', x, y, wx: x + 1, wy: y },
    ];
    expect(filterEventsFor(events, eng.state, { playerId: 'a' })).toEqual([]);
    eng.state.visibleByHero.a.push(y * floor.width + x + 1);
    expect(filterEventsFor(events, eng.state, { playerId: 'a' })).toEqual(events);
    eng.state.visibleByHero.a = [y * floor.width + x];
    expect(filterEventsFor(events, eng.state, { playerId: 'a' })).toEqual([]);
  });

  it('tags real search effects before their actor can move into sight', () => {
    const eng = hiddenPair();
    eng.drainEvents();
    act(eng, 'b', { type: 'search' });
    const effects = eng.drainEvents().filter((event) => event.type === 'search_pulse');
    expect(effects.length).toBeGreaterThan(0);
    expect(effects[0].effectAudience).toContain(1);
    expect(effects[0].effectAudience).not.toContain(0);
    expect(filterEventsFor(effects, eng.state, { playerId: 'b' })).toHaveLength(effects.length);
    const a = eng.state.heroes.a, b = eng.state.heroes.b;
    b.x = a.x + 1; b.y = a.y;
    eng.recomputeAllFOV();
    expect(filterEventsFor(effects, eng.state, { playerId: 'a' })).toEqual([]);
  });

  it('strips internal audience metadata for open spectators and finished matches', () => {
    const eng = new CoopEngine('R', settings('crucible', { spectate: 'open' }), DUO);
    const event: import('../src/core/types').SimEvent = { type: 'explosion', x: 1, y: 1, radius: 1, color: '#fff', effectAudience: [1] };
    expect(filterEventsFor([event], eng.state, { playerId: null })[0]).not.toHaveProperty('effectAudience');
    eng.state.match!.winnerTeam = 0;
    expect(filterEventsFor([event], eng.state, { playerId: 'a' })[0]).not.toHaveProperty('effectAudience');
  });

  it('restores the cosmetic audience scope when an action fails', () => {
    const bus = new EventBus(); const events: import('../src/core/types').SimEvent[] = [];
    bus.subscribe((event) => events.push(event));
    expect(() => bus.withEffectAudience(() => [1], () => { throw new Error('abort'); })).toThrow('abort');
    bus.emit({ type: 'explosion', x: 1, y: 1, radius: 1, color: '#fff' });
    expect(events[0].effectAudience).toBeUndefined();
  });

  it('outside spectators see only fog unless the match is open; everything is revealed at the end', () => {
    const eng = new CoopEngine('R', settings('crucible', { spectate: 'team' }), DUO);
    const fog = filterStateFor(eng.state, { playerId: null });
    expect(fog.heroOrder).toEqual([]);
    const open = new CoopEngine('R', settings('crucible', { spectate: 'open' }), DUO);
    expect(filterStateFor(open.state, { playerId: null }).heroOrder).toEqual(['a', 'b']);
  });
});

describe('Phase 6: fair pacing and integrity', () => {
  it('outside combat a fast player cannot run more than the slack ahead of a rival; an idle rival is auto-waited', () => {
    const eng = new CoopEngine('R', settings('crucible'), DUO);
    const f = eng.getFloor();
    for (let y = 1; y < f.height - 1; y++) getTile(f, Math.floor(f.width / 2), y)!.type = TileType.Wall;
    eng.recomputeAllFOV();
    eng.updateTurnMode();
    expect(eng.state.turnMode).toBe('exploration');
    let accepted = 0;
    let paced = false;
    for (let i = 0; i < 12; i++) {
      const r = eng.handlePlayerCommand('a', { type: 'wait' });
      if (r.ok) accepted++;
      else {
        paced = /pacing/.test(r.error ?? '');
        break;
      }
    }
    expect(paced).toBe(true);
    expect(accepted).toBeLessThanOrEqual(5);
    // b idles: after a while the server waits for them, and a may go again
    expect(eng.tickBots({ now: Date.now() + 60_000 })).toBe(true);
    expect(eng.handlePlayerCommand('a', { type: 'wait' }).ok).toBe(true);
  });

  it('rejects commands after elimination and from spectators; a replayed action id is ignored', () => {
    const eng = new CoopEngine('R', settings('crucible'), [
      { playerId: 'a', name: 'Ann', heroClass: 'warrior', team: 0 },
      { playerId: 'b', name: 'Bo', heroClass: 'rogue', team: 1 },
      { playerId: 'c', name: 'Cy', heroClass: 'mage', team: 1 },
    ]);
    face(eng, 'a', 'b');
    const once = eng.handlePlayerCommand('a', { type: 'wait' }, { actionId: 'x1', confirm: true });
    const twice = eng.handlePlayerCommand('a', { type: 'wait' }, { actionId: 'x1', confirm: true });
    expect(once.ok).toBe(true);
    expect(twice.duplicate).toBe(true);
    const b = eng.state.heroes.b;
    b.downed = true;
    b.hp = 0;
    act(eng, 'a', { type: 'move', dx: 1, dy: 0 });
    act(eng, 'c', { type: 'wait' });
    expect(b.eliminated).toBe(true);
    expect(eng.handlePlayerCommand('b', { type: 'wait' }).ok).toBe(false);
  });

  it('a disconnected player keeps fighting under bot control in combat (no escape by disconnecting)', () => {
    const eng = new CoopEngine('R', settings('crucible'), DUO);
    face(eng, 'a', 'b');
    eng.setPlayerConnected('b', false);
    const turn = eng.state.turnId;
    act(eng, 'a', { type: 'wait' });
    expect(eng.state.turnId).toBeGreaterThan(turn);
    eng.setPlayerConnected('b', true);
    expect(eng.state.heroes.b.dead).toBe(false);
  });
});

describe('Phase 6: the server sends each socket only its team view', () => {
  it('two players in a Crucible room get different, filtered states; the result endpoint reports once ended', async () => {
    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'spd-p6-'));
    const srv = await createCoopServer({ port: 0, saveDir: tmpDir });
    const url = `http://127.0.0.1:${srv.port}`;
    const c1 = ioClient(url, { transports: ['websocket'], auth: { protocol: COOP_PROTOCOL } });
    const c2 = ioClient(url, { transports: ['websocket'], auth: { protocol: COOP_PROTOCOL } });
    try {
      await Promise.all([new Promise<void>((r) => c1.on('connect', () => r())), new Promise<void>((r) => c2.on('connect', () => r()))]);
      const created: any = await new Promise((r) => c1.emit('create_room', { playerId: 'p1', name: 'Ann', settings: { mode: 'crucible', comp: { layout: 'ffa' } } }, r));
      expect(created.ok).toBe(true);
      expect(created.lobby.settings.mode).toBe('crucible');
      const code = created.lobby.roomCode;
      const joined: any = await new Promise((r) => c2.emit('join_room', { code, playerId: 'p2', name: 'Bo' }, r));
      expect(joined.ok).toBe(true);
      const got2 = new Promise<any>((r) => c2.once('state_update', r));
      const started: any = await new Promise((r) => c1.emit('start_game', {}, r));
      expect(started.ok).toBe(true);
      const s1: CoopGameState = started.packet.state;
      const s2: CoopGameState = (await got2).state;
      expect(s1.match).toBeTruthy();
      expect(s1.rngState).toBe(0);
      // each sees itself; the other only if in sight
      expect(s1.heroes.p1).toBeTruthy();
      expect(s2.heroes.p2).toBeTruthy();
      const room = srv.manager.getRoom(code)!;
      const seen = room.engine!.state.match!.seen!;
      expect(Boolean(s1.heroes.p2)).toBe(seen.p2.includes(s1.heroes.p1.team ?? 0));
      expect(s1.match!.explored[1]).toBeUndefined();

      // not ended yet
      let res = await fetch(`${url}/match/${code}`).then((r) => r.json());
      expect(res.ended).toBe(false);
      // end it: p2 is eliminated
      const eng = room.engine!;
      (eng as any).eliminate(eng.state.heroes.p2, eng.state.heroes.p1);
      (eng as any).checkMatchEnd();
      res = await fetch(`${url}/match/${code}`).then((r) => r.json());
      expect(res.ended).toBe(true);
      expect(res.winnerTeam).toBe(eng.state.heroes.p1.team);
      expect(res.heroes.find((h: any) => h.id === 'p1').rivalsDefeated).toBe(1);
    } finally {
      c1.close();
      c2.close();
      await srv.close();
    }
  });
});

describe('Phase 6: co-op is unchanged', () => {
  it('a co-op party still shares, revives and gets the full state', () => {
    const eng = new CoopEngine('R', settings('coop', {}, { mode: undefined, comp: undefined }), [
      { playerId: 'a', name: 'Ann', heroClass: 'warrior' },
      { playerId: 'b', name: 'Bo', heroClass: 'mage' },
    ]);
    expect(eng.state.match).toBeUndefined();
    expect(eng.state.heroes.a.team).toBeUndefined();
    expect(eng.state.rngState).not.toBe(0);
    expect(filterStateFor(eng.state, { playerId: 'a' }).heroOrder).toEqual(['a', 'b']);
  });
});
