import { describe, expect, it } from 'vitest';
import { CoopEngine } from '../src/core/coopEngine';
import { filterStateFor, newMatch } from '../src/core/competitive';
import { computeMvpCards } from '../src/core/expeditionSummary';
import { PING_INTENTS, VALID_PING_KINDS, type CoopRoomSettings, type PingKind } from '../src/core/coopTypes';
import { TileType, type Enemy } from '../src/core/types';
import { createEnemyFromTemplate, createItemFromTemplate } from '../src/core/content';
import { CoopRoomManager } from '../server/roomManager';
import { canToggleSpectatorFog, cycleSpectateTarget, spectatorDamageBreakdown } from '../src/ui/coopSpectate';
import { getCombatTimerState, getHeroReadinessRing } from '../src/ui/PartyCommand';

function makeSettings(overrides: Partial<CoopRoomSettings> = {}): CoopRoomSettings {
  return {
    seed: 'sec9-seed',
    difficulty: 'normal',
    maxPlayers: 4,
    maxDepth: 5,
    hardcore: false,
    lootMode: 'free_for_all',
    turnTimerSec: 20,
    isPublic: false,
    roomName: 'Section 9 Test',
    ...overrides,
  };
}

function makeCoopEngine(playerCount = 2): CoopEngine {
  const roster = Array.from({ length: playerCount }, (_, i) => ({
    playerId: `p${i + 1}`,
    name: `Hero${i + 1}`,
    heroClass: (['warrior', 'mage', 'rogue', 'huntress'] as const)[i % 4],
    color: ['#38bdf8', '#f87171', '#4ade80', '#facc15'][i % 4],
  }));
  return new CoopEngine('S9TEST', makeSettings(), roster);
}

describe('Section 9 Multiplayer & Co-op (#81–#90)', () => {
  it('#81 local-encounter combat isolation: distant heroes are not locked into turn-by-turn waiting', () => {
    const engine = makeCoopEngine(2);
    const floor = engine.getFloor();
    const h1 = engine.state.heroes.p1;
    const h2 = engine.state.heroes.p2;

    // Clear existing enemies and place h1 and h2 in distant open spots
    floor.enemies = [];
    const openTiles: { x: number; y: number }[] = [];
    for (let y = 1; y < floor.height - 1; y++) {
      for (let x = 1; x < floor.width - 1; x++) {
        if (floor.tiles[y * floor.width + x].type === TileType.Floor) openTiles.push({ x, y });
      }
    }
    const spot1 = openTiles[0];
    const spot2 = openTiles.find((p) => Math.max(Math.abs(p.x - spot1.x), Math.abs(p.y - spot1.y)) >= 14) ?? openTiles[openTiles.length - 1];
    h1.x = spot1.x;
    h1.y = spot1.y;
    h2.x = spot2.x;
    h2.y = spot2.y;

    // Spawn a rat adjacent to h1 only
    const rat = createEnemyFromTemplate('rat', 'rat_local_1', h1.x + 1, h1.y, 'normal');
    floor.enemies.push(rat);
    engine.recomputeAllFOV();
    engine.updateTurnMode();

    expect(engine.state.turnMode).toBe('combat');
    expect(engine.getEncounterHeroIds()).toContain('p1');
    expect(engine.getEncounterHeroIds()).not.toContain('p2');
    expect(engine.state.eligibleHeroIds).toEqual(['p1']);

    // Distant h2 can wait/explore immediately without blocking or waiting on p1's combat
    const turnBefore = engine.state.turnId;
    const res2 = engine.handlePlayerCommand('p2', { type: 'wait' });
    expect(res2.ok).toBe(true);
    expect(res2.resolved).toBe(true);

    // p1's combat round resolves immediately upon p1 confirming (does not wait for p2)
    const res1 = engine.handlePlayerCommand('p1', { type: 'wait' }, { confirm: true });
    expect(res1.ok).toBe(true);
    expect(res1.resolved).toBe(true);
    expect(engine.state.turnId).toBeGreaterThan(turnBefore);
  });

  it('#82 combo & assist callouts: ally status setup detonated by strike awards assist & bonus damage', () => {
    const engine = makeCoopEngine(2);
    const floor = engine.getFloor();
    const h1 = engine.state.heroes.p1;
    const h2 = engine.state.heroes.p2;
    h2.x = h1.x;
    h2.y = h1.y + 1;

    // Place a durable enemy adjacent to h1, primed with 'vulnerable' by h2
    const gnoll: Enemy = createEnemyFromTemplate('gnoll', 'combo_gnoll', h1.x + 1, h1.y, 'normal');
    gnoll.hp = 60;
    gnoll.maxHp = 60;
    gnoll.defenseSkill = 0;
    gnoll.statuses.push({ kind: 'vulnerable', duration: 3, power: 1, source: 'Hero2', appliedByHeroId: 'p2' });
    floor.enemies.push(gnoll);
    h1.attackSkill = 999; // guarantee hit

    const events: any[] = [];
    engine.events.subscribe((e) => events.push(e));
    engine.recomputeAllFOV();
    engine.updateTurnMode();

    engine.handlePlayerCommand('p1', { type: 'move', dx: 1, dy: 0 }, { confirm: true });
    engine.handlePlayerCommand('p2', { type: 'wait' }, { confirm: true });

    const comboEv = events.find((e) => e.type === 'combo_assist');
    expect(comboEv).toBeDefined();
    expect(comboEv.attackerId).toBe('p1');
    expect(comboEv.setterId).toBe('p2');
    expect(comboEv.bonusDamage).toBeGreaterThanOrEqual(2);
    expect(engine.state.contributions?.p2?.assists).toBeGreaterThanOrEqual(1);
  });

  it('#83 tactical map pings: expanded intent icons and bot order integration', () => {
    const expectedKinds: PingKind[] = ['stack_here', 'pull_back', 'need_oil', 'chest_trap'];
    for (const k of expectedKinds) {
      expect(VALID_PING_KINDS).toContain(k);
      expect(PING_INTENTS[k].label.length).toBeGreaterThan(0);
      expect(PING_INTENTS[k].icon.length).toBeGreaterThan(0);
    }

    const mgr = new CoopRoomManager('/tmp/shattered-dungeon-test-saves-83');
    const room = mgr.createRoom('s1', 'p1', 'Leader', makeSettings());
    mgr.addBot(room, 'p1', 'mage');
    mgr.startGame(room, 'p1');
    const engine = room.engine as CoopEngine;
    const h1 = engine.state.heroes.p1;

    const floor = engine.getFloor();
    const targetTile = (() => {
      for (let y = 1; y < floor.height - 1; y++) {
        for (let x = 1; x < floor.width - 1; x++) {
          const t = floor.tiles[y * floor.width + x];
          if (t.explored && Math.max(Math.abs(x - h1.x), Math.abs(y - h1.y)) >= 3) return { x, y };
        }
      }
      return { x: h1.x, y: h1.y };
    })();

    const ping = mgr.addPing(room, 'p1', 'stack_here', targetTile.x, targetTile.y);
    expect(ping?.kind).toBe('stack_here');
    expect(engine.state.orders?.some((o) => o.kind === 'regroup')).toBe(true);

    const pullPing = mgr.addPing(room, 'p1', 'pull_back', h1.x, h1.y);
    expect(pullPing?.kind).toBe('pull_back');
    expect(engine.state.orders?.some((o) => o.kind === 'retreat')).toBe(true);
  });

  it('#84 strict fog-of-war server filtering for competitive strips unexplored tiles and metadata', () => {
    const settings = makeSettings({
      mode: 'crucible',
      comp: {
        layout: 'teams',
        teamCount: 2,
        friendlyFire: false,
        botSkill: 'skilled',
        matchTurns: 150,
        floors: 3,
        revive: 'out',
        spectate: 'team',
        kit: 'even',
      },
    });
    const engine = new CoopEngine('COMP84', settings, [
      { playerId: 'p1', name: 'Azure1', heroClass: 'warrior', color: '#38bdf8', team: 0 },
      { playerId: 'p2', name: 'Crimson1', heroClass: 'mage', color: '#f87171', team: 1 },
    ]);
    engine.state.match = newMatch('crucible', [0, 1], settings.comp!);
    const floor = engine.getFloor();
    // Mark only tile (h1.x, h1.y) as explored for team 0, leaving the rest unexplored
    const h1 = engine.state.heroes.p1;
    const h1Idx = h1.y * floor.width + h1.x;
    engine.state.visibleByHero.p1 = [h1Idx];
    engine.state.match.explored[0] = { [engine.state.currentDepth]: [h1Idx] };
    // Place an unexplored enemy and ground item far away
    const farX = floor.width - 2;
    const farY = floor.height - 2;
    floor.enemies.push(createEnemyFromTemplate('rat', 'far_rat', farX, farY, 'normal'));
    floor.groundItems.push({ x: farX, y: farY, item: createItemFromTemplate('potion_healing', 'far_pot') });

    const filtered = filterStateFor(engine.state, { playerId: 'p1' });
    const fFloor = filtered.floors[engine.state.currentDepth];
    expect(fFloor.seed).toBe(0);
    // Unexplored tile must be scrubbed to Void with roomId -1
    const farTile = fFloor.tiles[farY * fFloor.width + farX];
    expect(farTile.explored).toBe(false);
    expect(farTile.visible).toBe(false);
    expect(farTile.type).toBe(TileType.Void);
    expect(farTile.roomId).toBe(-1);
    // Unexplored enemies, items, and distant exit must be stripped
    expect(fFloor.enemies.some((e) => e.id === 'far_rat')).toBe(false);
    expect(fFloor.groundItems.some((g) => g.item.id === 'far_pot')).toBe(false);
    expect(fFloor.exit).toEqual({ x: -1, y: -1 });
  });

  it('#85 seamless mid-floor drop-in / bot-takeover: teammate pilots disconnected hero, owner reclaims on reconnect', () => {
    const mgr = new CoopRoomManager('/tmp/shattered-dungeon-test-saves-85');
    const room = mgr.createRoom('s1', 'p1', 'Alice', makeSettings());
    mgr.joinRoom(room.code, 's2', 'p2', 'Bob');
    mgr.setPlayerReady(room, 'p1', true);
    mgr.setPlayerReady(room, 'p2', true);
    mgr.startGame(room, 'p1');

    // Bob disconnects mid-floor
    mgr.handleDisconnect('s2');
    expect(room.engine!.state.heroes.p2.connected).toBe(false);

    // Alice takes over piloting Bob's hero
    const take = mgr.takeoverDisconnectedHero(room, 'p1', 'p2');
    expect(take.ok).toBe(true);
    expect(room.engine!.state.heroes.p2.pilotedBy).toBe('p1');

    // Alice issues a command as Bob
    const cmdRes = mgr.handleCommand(room, 'p1', { type: 'wait' }, { asHeroId: 'p2', actionId: 'pilot_1' });
    expect(cmdRes.ok).toBe(true);

    // Bob reconnects with his seat token and seamlessly reclaims control
    const bobToken = mgr.seatToken(room, 'p2');
    mgr.joinRoom(room.code, 's2_new', 'p2', 'Bob', false, bobToken);
    expect(room.engine!.state.heroes.p2.connected).toBe(true);
    expect(room.engine!.state.heroes.p2.pilotedBy).toBeUndefined();

    // Alice can no longer pilot Bob's hero
    const stalePilot = mgr.handleCommand(room, 'p1', { type: 'wait' }, { asHeroId: 'p2', actionId: 'pilot_2' });
    expect(stalePilot.ok).toBe(false);
  });

  it('#86 co-op shared stash / camp mule chest near stairs', () => {
    const engine = makeCoopEngine(2);
    const floor = engine.getFloor();
    expect(floor.sharedStashPos).toBeDefined();

    const h1 = engine.state.heroes.p1;
    const h2 = engine.state.heroes.p2;
    h1.x = floor.sharedStashPos!.x;
    h1.y = floor.sharedStashPos!.y;
    h2.x = floor.entrance.x;
    h2.y = floor.entrance.y;

    const pot = createItemFromTemplate('potion_healing', 'mule_pot_1', { identified: true });
    h1.inventory.push(pot);

    const dep = engine.handlePlayerCommand('p1', { type: 'stash_deposit', itemId: 'mule_pot_1' });
    expect(dep.ok).toBe(true);
    expect(engine.state.sharedStash?.some((i) => i.id === 'mule_pot_1')).toBe(true);
    expect(h1.inventory.some((i) => i.id === 'mule_pot_1')).toBe(false);

    const wit = engine.handlePlayerCommand('p2', { type: 'stash_withdraw', itemId: 'mule_pot_1' });
    expect(wit.ok).toBe(true);
    expect(h2.inventory.some((i) => i.id === 'mule_pot_1')).toBe(true);
    expect(engine.state.sharedStash?.length).toBe(0);
  });

  it('#87 spectator free-cam & split-follow controls', () => {
    const engine = makeCoopEngine(2);
    engine.state.contributions = {
      p1: { damageDealt: 30, damagePrevented: 0, healingGiven: 5, alliesRescued: 0, kills: 2, bossDamage: 0, roomsDiscovered: 1, secretsFound: 0, trapsFound: 0, itemsShared: 0, objectivesDone: 0, timesDowned: 0, floorsReached: 1, assists: 1 },
      p2: { damageDealt: 10, damagePrevented: 0, healingGiven: 12, alliesRescued: 1, kills: 1, bossDamage: 0, roomsDiscovered: 1, secretsFound: 0, trapsFound: 0, itemsShared: 0, objectivesDone: 0, timesDowned: 0, floorsReached: 1, assists: 2 },
    };

    expect(canToggleSpectatorFog(engine.state)).toBe(true);
    const next1 = cycleSpectateTarget(engine.state, 'spectator_1', 'p1', 1);
    expect(next1).toBe('p2');
    const prev1 = cycleSpectateTarget(engine.state, 'spectator_1', 'p2', -1);
    expect(prev1).toBe('p1');

    const rows = spectatorDamageBreakdown(engine.state);
    expect(rows[0].heroId).toBe('p1');
    expect(rows[0].pctDamage).toBe(75);
    expect(rows[1].pctDamage).toBe(25);
  });

  it('#88 quick-ready & turn-timer visual urgency', () => {
    const now = 1_000_000;
    const state = {
      turnMode: 'combat' as const,
      combatDeadline: now + 4200,
      eligibleHeroIds: ['p1', 'p2'],
      heroes: {
        p1: { id: 'p1', dead: false, downed: false },
        p2: { id: 'p2', dead: false, downed: false },
        p3: { id: 'p3', dead: false, downed: false },
      } as any,
      intents: {
        p1: { heroId: 'p1', confirmed: true, command: { type: 'wait' }, label: 'Wait', submittedAt: now },
      } as any,
    };

    expect(getHeroReadinessRing(state, 'p1')).toBe('locked');
    expect(getHeroReadinessRing(state, 'p2')).toBe('pending');
    expect(getHeroReadinessRing(state, 'p3')).toBe('recovering');

    const urgentTimer = getCombatTimerState(state, now);
    expect(urgentTimer.active).toBe(true);
    expect(urgentTimer.remainingSec).toBe(5);
    expect(urgentTimer.urgent).toBe(true);

    const calmTimer = getCombatTimerState({ turnMode: 'combat', combatDeadline: now + 12000 }, now);
    expect(calmTimer.urgent).toBe(false);
  });

  it('#89 post-match co-op & competitive MVP cards include Torchbearer, Most Assists, Trap Magnet, Boss Slayer', () => {
    const engine = makeCoopEngine(4);
    engine.state.contributions = {
      p1: { damageDealt: 10, damagePrevented: 0, healingGiven: 0, alliesRescued: 0, kills: 1, bossDamage: 35, roomsDiscovered: 0, secretsFound: 0, trapsFound: 0, itemsShared: 0, objectivesDone: 0, timesDowned: 0, floorsReached: 2 },
      p2: { damageDealt: 10, damagePrevented: 0, healingGiven: 0, alliesRescued: 0, kills: 0, bossDamage: 0, roomsDiscovered: 0, secretsFound: 0, trapsFound: 0, itemsShared: 0, objectivesDone: 0, timesDowned: 0, floorsReached: 2, assists: 3 },
      p3: { damageDealt: 10, damagePrevented: 0, healingGiven: 0, alliesRescued: 0, kills: 0, bossDamage: 0, roomsDiscovered: 0, secretsFound: 0, trapsFound: 0, itemsShared: 0, objectivesDone: 0, timesDowned: 0, floorsReached: 2, torchOilUsed: 40 },
      p4: { damageDealt: 10, damagePrevented: 0, healingGiven: 0, alliesRescued: 0, kills: 0, bossDamage: 0, roomsDiscovered: 0, secretsFound: 0, trapsFound: 0, itemsShared: 0, objectivesDone: 0, timesDowned: 0, floorsReached: 2, trapDamageTaken: 15 },
    };
    const titles = computeMvpCards(engine.state).map((c) => c.title);
    expect(titles).toEqual(expect.arrayContaining(['Boss Slayer', 'Most Assists', 'Torchbearer', 'Trap Magnet']));
  });

  it('#90 automated network-chaos & packet-loss CI test: duplicate/stale packets and mid-turn reconnects never desync', () => {
    const mgr = new CoopRoomManager('/tmp/shattered-dungeon-test-saves-90');
    const room = mgr.createRoom('s1', 'p1', 'Alice', makeSettings({ turnTimerSec: 20 }));
    mgr.joinRoom(room.code, 's2', 'p2', 'Bob');
    mgr.setPlayerReady(room, 'p1', true);
    mgr.setPlayerReady(room, 'p2', true);
    mgr.startGame(room, 'p1');

    const engine = room.engine as CoopEngine;
    const floor = engine.getFloor();
    const h1 = engine.state.heroes.p1;
    // Put a rat next to Alice so we enter Tactical Combat
    floor.enemies = [createEnemyFromTemplate('rat', 'chaos_rat', h1.x + 1, h1.y, 'normal')];
    engine.recomputeAllFOV();
    engine.updateTurnMode();
    expect(engine.state.turnMode).toBe('combat');

    // 1. Duplicate packet with identical actionId (simulated Socket.IO retry)
    const first = mgr.handleCommand(room, 'p1', { type: 'wait' }, { confirm: true, expectedTurnId: engine.state.turnId, actionId: 'act_dup_1' });
    expect(first.ok).toBe(true);
    const revAfterFirst = engine.state.stateRevision;
    const dup = mgr.handleCommand(room, 'p1', { type: 'wait' }, { confirm: true, expectedTurnId: engine.state.turnId, actionId: 'act_dup_1' });
    expect(dup.ok).toBe(true);
    expect(dup.duplicate).toBe(true);
    expect(engine.state.stateRevision).toBe(revAfterFirst);

    // 2. Bob disconnects mid-turn before submitting; round auto-resolves or Bob reconnects mid-round
    const turnBefore = engine.state.turnId;
    mgr.handleDisconnect('s2');
    // Combat round should have resolved via bot fallback for disconnected Bob
    expect(engine.state.turnId).toBeGreaterThan(turnBefore);

    // 3. Delayed stale packet from the old turn arrives after round advanced
    const stale = mgr.handleCommand(room, 'p1', { type: 'wait' }, { confirm: true, expectedTurnId: turnBefore, actionId: 'act_stale_1' });
    expect(stale.ok).toBe(false);

    // 4. Bob reconnects with his seat token and syncs packet — state converges cleanly
    const bobToken = mgr.seatToken(room, 'p2');
    mgr.joinRoom(room.code, 's2_rejoin', 'p2', 'Bob', false, bobToken);
    const syncPkt = mgr.packetFor(room, mgr.makeStatePacket(room), 'p2');
    expect(syncPkt.turnId).toBe(engine.state.turnId);
    expect(syncPkt.stateRevision).toBe(engine.state.stateRevision);
    expect(syncPkt.state.heroes.p2.connected).toBe(true);
  });
});
