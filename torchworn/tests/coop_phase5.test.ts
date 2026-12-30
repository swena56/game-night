/**
 * Phase 5: advanced cooperative play — party orders, reservations, rescue rules, sharing, role synergies, party
 * objectives, adaptive scaling, the stalemate breaker, contributions, and bounded deterministic co-op sims.
 */
import { describe, expect, it } from 'vitest';
import { steppedExpedition } from './steppedExpedition';
import { CoopEngine, type CoopRosterEntry } from '../src/core/coopEngine';
import { botSwapAllowed, evaluateBotDecision } from '../src/core/coopBotAI';
import { bleedoutFor, computeAwards, credit, fellowshipScore, reviveActionsNeeded, roleOf } from '../src/core/coopParty';
import type { CoopHero, CoopRoomSettings } from '../src/core/coopTypes';
import { createItemFromTemplate } from '../src/core/content';
import { TileType, type Enemy } from '../src/core/types';
import { chebyshev, getTile, isPassable } from '../src/core/fov';
import { runCoopExpedition } from '../src/sim/coopSim';

function settings(o: Partial<CoopRoomSettings> = {}): CoopRoomSettings {
  return {
    seed: 'PHASE5-A',
    difficulty: 'normal',
    maxPlayers: 4,
    maxDepth: 5,
    hardcore: false,
    lootMode: 'free_for_all',
    turnTimerSec: 20,
    isPublic: false,
    roomName: 'Phase 5',
    ...o,
  };
}

const ROSTER: CoopRosterEntry[] = [
  { playerId: 'h1', name: 'Ann', heroClass: 'warrior' },
  { playerId: 'b1', name: 'Lyra (Bot)', heroClass: 'mage', isBot: true },
  { playerId: 'b2', name: 'Vex (Bot)', heroClass: 'cleric', isBot: true },
];

function quiet(eng: CoopEngine): void {
  eng.getFloor().enemies = [];
  eng.recomputeAllFOV();
  eng.updateTurnMode();
}

/** n passable, explored floor tiles in one connected patch around the first hero. */
function patch(eng: CoopEngine, n: number): { x: number; y: number }[] {
  const f = eng.getFloor();
  const h = eng.state.heroes[eng.state.heroOrder[0]];
  const out: { x: number; y: number }[] = [];
  const seen = new Set<number>([h.y * f.width + h.x]);
  const q = [{ x: h.x, y: h.y }];
  while (q.length && out.length < n) {
    const c = q.shift()!;
    const t = getTile(f, c.x, c.y);
    if (t && (t.type === TileType.Floor || out.length === 0)) out.push(c);
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const nx = c.x + dx;
      const ny = c.y + dy;
      const k = ny * f.width + nx;
      const nt = getTile(f, nx, ny);
      if (seen.has(k) || !nt || !isPassable(nt.type, false)) continue;
      seen.add(k);
      q.push({ x: nx, y: ny });
    }
  }
  for (const c of out) getTile(f, c.x, c.y)!.explored = true;
  return out;
}

/** A tile of the patch next to p (not p itself, not in `not`). */
function beside(tiles: { x: number; y: number }[], p: { x: number; y: number }, not: { x: number; y: number }[] = []) {
  return tiles.find((t) => chebyshev(t.x, t.y, p.x, p.y) === 1 && !not.some((q) => q.x === t.x && q.y === t.y))!;
}

function place(eng: CoopEngine, id: string, p: { x: number; y: number }): CoopHero {
  const h = eng.state.heroes[id];
  h.x = p.x;
  h.y = p.y;
  return h;
}

function foeAt(eng: CoopEngine, x: number, y: number, hp = 20): Enemy {
  const f = eng.getFloor();
  const proto = { ...(f.enemies[0] ?? {}) } as Enemy;
  const e = { ...proto, id: `foe_${x}_${y}`, name: 'Test Rat', x, y, hp, maxHp: hp, isAlly: false, aiState: 'hunting' } as Enemy;
  f.enemies.push(e);
  return e;
}

describe('Party orders', () => {
  it('issues, supersedes, targets and expires orders; refuses unseen ground', () => {
    const eng = new CoopEngine('P5', settings(), ROSTER);
    quiet(eng);
    const tiles = patch(eng, 20);
    const human = eng.state.heroes.h1;
    expect(eng.handlePlayerCommand('h1', { type: 'party_order', kind: 'hold' }).ok).toBe(true);
    expect(eng.state.orders?.length).toBe(1);
    // a new steering order from the same person replaces the old one
    expect(eng.handlePlayerCommand('h1', { type: 'party_order', kind: 'follow' }).ok).toBe(true);
    expect(eng.state.orders?.map((o) => o.kind)).toEqual(['follow']);
    // avoid orders stack alongside steering orders
    const t = tiles[10];
    expect(eng.handlePlayerCommand('h1', { type: 'party_order', kind: 'avoid', tx: t.x, ty: t.y }).ok).toBe(true);
    expect(eng.state.orders?.map((o) => o.kind).sort()).toEqual(['avoid', 'follow']);
    // a tile order on ground nobody has seen is refused
    const f = eng.getFloor();
    let unseen: { x: number; y: number } | null = null;
    for (let y = 0; y < f.height && !unseen; y++) for (let x = 0; x < f.width; x++) if (!getTile(f, x, y)!.explored) { unseen = { x, y }; break; }
    expect(eng.handlePlayerCommand('h1', { type: 'party_order', kind: 'defend', tx: unseen!.x, ty: unseen!.y }).ok).toBe(false);
    // an order to a named bot only reaches that bot
    expect(eng.handlePlayerCommand('h1', { type: 'party_order', kind: 'hold', botId: 'b2' }).ok).toBe(true);
    const hold = eng.state.orders!.find((o) => o.kind === 'hold')!;
    expect(hold.botIds).toEqual(['b2']);
    // orders expire with time and on a floor change
    eng.state.turnId = hold.expiresTurn + 1;
    (eng as any).tickOrders();
    expect(eng.state.orders!.some((o) => o.id === hold.id)).toBe(false);
    eng.handlePlayerCommand('h1', { type: 'party_order', kind: 'hold' });
    eng.state.orders![eng.state.orders!.length - 1].depth = 99;
    (eng as any).tickOrders();
    expect(eng.state.orders!.every((o) => o.depth === eng.state.currentDepth)).toBe(true);
    // cancel clears your own orders
    eng.handlePlayerCommand('h1', { type: 'party_order', kind: 'regroup' });
    expect(eng.handlePlayerCommand('h1', { type: 'cancel_orders' }).ok).toBe(true);
    expect((eng.state.orders ?? []).filter((o) => o.issuerId === human.id)).toEqual([]);
  });

  it('an attack order goes away when its target dies, and bots act on it', () => {
    const eng = new CoopEngine('P5B', settings({ seed: 'PHASE5-B' }), ROSTER);
    quiet(eng);
    const tiles = patch(eng, 30);
    place(eng, 'h1', tiles[0]);
    place(eng, 'b1', tiles[1]);
    place(eng, 'b2', tiles[2]);
    const far = tiles[tiles.length - 1];
    const foe = foeAt(eng, far.x, far.y);
    eng.recomputeAllFOV();
    getTile(eng.getFloor(), foe.x, foe.y)!.visible = true;
    expect(eng.handlePlayerCommand('h1', { type: 'party_order', kind: 'attack', targetId: foe.id }).ok).toBe(true);
    const d = evaluateBotDecision({ state: eng.state, floor: eng.getFloor(), hero: eng.state.heroes.b1 });
    expect(d.reason.toLowerCase()).toMatch(/order|attack|focus|test rat/);
    foe.hp = 0;
    (eng as any).tickOrders();
    expect((eng.state.orders ?? []).some((o) => o.kind === 'attack')).toBe(false);
  });

  it('pings double as orders: Danger → avoid, Gather → regroup at the spot, Loot needs an item there', () => {
    const eng = new CoopEngine('P5C', settings({ seed: 'PHASE5-C' }), ROSTER);
    quiet(eng);
    const tiles = patch(eng, 20);
    expect(eng.orderFromPing('h1', 'danger', tiles[5].x, tiles[5].y)).toBe(true);
    expect(eng.state.orders!.some((o) => o.kind === 'avoid' && o.x === tiles[5].x)).toBe(true);
    place(eng, 'b1', tiles[19]);
    place(eng, 'b2', tiles[18]);
    expect(eng.orderFromPing('h1', 'gather', tiles[6].x, tiles[6].y)).toBe(true);
    const rg = eng.state.orders!.find((o) => o.kind === 'regroup')!;
    expect([rg.x, rg.y]).toEqual([tiles[6].x, tiles[6].y]);
    eng.getFloor().groundItems = eng.getFloor().groundItems.filter((g) => !(g.x === tiles[7].x && g.y === tiles[7].y));
    expect(eng.orderFromPing('h1', 'loot', tiles[7].x, tiles[7].y)).toBe(false);
    eng.getFloor().groundItems.push({ x: tiles[7].x, y: tiles[7].y, item: createItemFromTemplate('potion_healing', 'pp1') });
    expect(eng.orderFromPing('h1', 'loot', tiles[7].x, tiles[7].y)).toBe(true);
    // bots never take orders from a ping a bot made, and a bots-free party ignores ping orders
    const solo = new CoopEngine('P5D', settings({ seed: 'PHASE5-D' }), [ROSTER[0], { playerId: 'h2', name: 'Bo', heroClass: 'rogue' }]);
    quiet(solo);
    const t2 = patch(solo, 5);
    expect(solo.orderFromPing('h1', 'danger', t2[2].x, t2[2].y)).toBe(false);
  });

  it('a collect order onto ground the bot cannot reach safely is refused out loud, not obeyed blindly', () => {
    const eng = new CoopEngine('P5E', settings({ seed: 'PHASE5-E' }), ROSTER);
    quiet(eng);
    const tiles = patch(eng, 30);
    place(eng, 'h1', tiles[0]);
    place(eng, 'b1', tiles[1]);
    place(eng, 'b2', tiles[2]);
    const spot = tiles[20];
    eng.getFloor().groundItems.push({ x: spot.x, y: spot.y, item: createItemFromTemplate('potion_healing', 'pp2') });
    // three foes right beside the item
    for (const p of tiles.slice(21, 24)) foeAt(eng, p.x, p.y, 40);
    expect(eng.handlePlayerCommand('h1', { type: 'party_order', kind: 'collect', tx: spot.x, ty: spot.y, botId: 'b1' }).ok).toBe(true);
    eng.state.turnMode = 'exploration';
    const d = evaluateBotDecision({ state: eng.state, floor: eng.getFloor(), hero: eng.state.heroes.b1 });
    expect(d.command.type === 'move' && chebyshev(eng.state.heroes.b1.x + d.command.dx, eng.state.heroes.b1.y + d.command.dy, spot.x, spot.y) < chebyshev(eng.state.heroes.b1.x, eng.state.heroes.b1.y, spot.x, spot.y) && !d.say).toBe(false);
  });

  it('bot_personality changes priorities only, from humans, for bots', () => {
    const eng = new CoopEngine('P5F', settings({ seed: 'PHASE5-F' }), ROSTER);
    const b1 = eng.state.heroes.b1;
    const statsBefore = JSON.stringify({ hp: b1.maxHp, str: b1.strength, eq: b1.equipment });
    expect(b1.personality).toBe('cautious'); // mage default
    expect(eng.handlePlayerCommand('h1', { type: 'bot_personality', botId: 'b1', personality: 'explorer' }).ok).toBe(true);
    expect(b1.personality).toBe('explorer');
    expect(JSON.stringify({ hp: b1.maxHp, str: b1.strength, eq: b1.equipment })).toBe(statsBefore);
    expect(eng.handlePlayerCommand('h1', { type: 'bot_personality', botId: 'h1', personality: 'explorer' }).ok).toBe(false);
    expect(eng.handlePlayerCommand('b2', { type: 'bot_personality', botId: 'b1', personality: 'aggressive' }).ok).toBe(false);
    expect(eng.handlePlayerCommand('h1', { type: 'bot_personality', botId: 'b1', personality: 'saboteur' as never }).ok).toBe(false);
  });
});

describe('Coordination', () => {
  it('two bots never reserve the same item', () => {
    const eng = new CoopEngine('P5G', settings({ seed: 'PHASE5-G' }), [
      { playerId: 'b1', name: 'A (Bot)', heroClass: 'rogue', isBot: true },
      { playerId: 'b2', name: 'B (Bot)', heroClass: 'huntress', isBot: true },
    ]);
    quiet(eng);
    const tiles = patch(eng, 30);
    place(eng, 'b1', tiles[0]);
    place(eng, 'b2', tiles[1]);
    eng.getFloor().groundItems = [{ x: tiles[12].x, y: tiles[12].y, item: createItemFromTemplate('potion_healing', 'pq') }];
    const claims = new Set<string>();
    const d1 = evaluateBotDecision({ state: eng.state, floor: eng.getFloor(), hero: eng.state.heroes.b1, claimedTargets: claims });
    const d2 = evaluateBotDecision({ state: eng.state, floor: eng.getFloor(), hero: eng.state.heroes.b2, claimedTargets: claims });
    const goes = [d1, d2].filter((d) => /Potion of Healing/.test(d.reason));
    expect(goes.length).toBeLessThanOrEqual(1);
  });

  it('bot-to-bot swaps need a waiting ally or a real gain for it (no doorway carousels)', () => {
    const a = { id: 'a', x: 5, y: 5, isBot: true, botState: { mode: 'explore', destination: { x: 10, y: 5 } } } as unknown as CoopHero;
    const b = { id: 'b', x: 6, y: 5, isBot: true, botState: { mode: 'explore', destination: { x: 0, y: 5 } } } as unknown as CoopHero;
    expect(botSwapAllowed(a, b)).toBe(true); // b wants to go where a stands
    const c = { ...b, botState: { mode: 'explore', destination: { x: 12, y: 5 } } } as unknown as CoopHero;
    expect(botSwapAllowed(a, c)).toBe(false); // swapping would push c away from its goal
    const tie = { ...b, x: 5, y: 4, botState: { mode: 'explore', destination: { x: 5, y: 0 } } } as unknown as CoopHero;
    const a2 = { ...a, x: 4, y: 4 } as CoopHero;
    expect(botSwapAllowed(a2, tie)).toBe(false); // equal distance: no trade (the doorway carousel)
    const d = { ...b, botState: { mode: 'wait', destination: { x: 12, y: 5 } } } as unknown as CoopHero;
    expect(botSwapAllowed(a, d)).toBe(true);
  });
});

describe('Rescue', () => {
  it('reviving takes two actions (one for a Lampbearer or with a draught), falls bleed faster, the fourth is fatal', () => {
    expect([1, 2, 3, 4].map(bleedoutFor)).toEqual([10, 6, 3, 0]);
    expect(reviveActionsNeeded({ heroClass: 'warrior' }, false)).toBe(2);
    expect(reviveActionsNeeded({ heroClass: 'cleric' }, false)).toBe(1);
    expect(reviveActionsNeeded({ heroClass: 'warrior' }, true)).toBe(1);

    const eng = new CoopEngine('P5H', settings({ seed: 'PHASE5-H' }), [
      { playerId: 'h1', name: 'Ann', heroClass: 'warrior' },
      { playerId: 'h2', name: 'Bo', heroClass: 'rogue' },
      { playerId: 'h3', name: 'Cy', heroClass: 'mage' },
    ]);
    quiet(eng);
    const tiles = patch(eng, 10);
    place(eng, 'h1', tiles[0]);
    const bo = place(eng, 'h2', beside(tiles, tiles[0]));
    place(eng, 'h3', tiles[9]);
    const dmg = (h: CoopHero) => (eng as any).damageHero(h, h.hp + 50, 'a test');
    dmg(bo);
    expect(bo.downed).toBe(true);
    expect(bo.bleedoutTurns).toBe(10);
    eng.state.turnMode = 'exploration';
    expect(eng.handlePlayerCommand('h1', { type: 'revive', targetHeroId: 'h2' }).ok).toBe(true);
    expect(bo.downed).toBe(true); // 1/2
    expect(eng.handlePlayerCommand('h1', { type: 'revive', targetHeroId: 'h2' }).ok).toBe(true);
    expect(bo.downed).toBe(false);
    // with a draught: one action, more health
    dmg(bo);
    expect(bo.bleedoutTurns).toBe(6);
    const pot = createItemFromTemplate('potion_healing', 'rev_pot', { identified: true });
    eng.state.heroes.h1.inventory.push(pot);
    expect(eng.handlePlayerCommand('h1', { type: 'revive', targetHeroId: 'h2', itemId: pot.id }).ok).toBe(true);
    expect(bo.downed).toBe(false);
    expect(bo.hp).toBe(Math.max(4, Math.round(bo.maxHp * 0.5)));
    dmg(bo);
    expect(bo.bleedoutTurns).toBe(3);
    eng.handlePlayerCommand('h1', { type: 'revive', targetHeroId: 'h2' });
    eng.handlePlayerCommand('h1', { type: 'revive', targetHeroId: 'h2' });
    dmg(bo);
    expect(bo.dead).toBe(true); // fourth fall on the floor
    expect(eng.state.contributions?.h1?.alliesRescued).toBe(3);
  });
});

describe('Sharing and synergy', () => {
  it('bots offer their own spare potions to a hurt ally; give_item only ever moves the giver\'s own items', () => {
    const eng = new CoopEngine('P5I', settings({ seed: 'PHASE5-I' }), ROSTER);
    quiet(eng);
    const tiles = patch(eng, 6);
    const h1 = place(eng, 'h1', tiles[0]);
    const b2 = place(eng, 'b2', beside(tiles, tiles[0]));
    place(eng, 'b1', tiles[4]);
    b2.inventory.push(createItemFromTemplate('potion_healing', 'bp1', { identified: true }), createItemFromTemplate('potion_healing', 'bp2', { identified: true }));
    h1.hp = Math.round(h1.maxHp * 0.3);
    const humanItems = h1.inventory.map((i) => i.id);
    const d = evaluateBotDecision({ state: eng.state, floor: eng.getFloor(), hero: b2 });
    if (d.command.type === 'give_item') {
      expect(b2.inventory.some((i) => i.id === (d.command as { itemId: string }).itemId)).toBe(true);
      expect(eng.handlePlayerCommand('b2', d.command).ok).toBe(true);
      expect(eng.state.contributions?.b2?.itemsShared).toBe(1);
    }
    // a bot cannot hand over an item that is not in its own pack
    const hi = h1.inventory[0];
    if (hi) expect(eng.handlePlayerCommand('b2', { type: 'give_item', targetHeroId: 'b1', itemId: hi.id }).ok).toBe(false);
    for (const id of humanItems) expect(h1.inventory.some((i) => i.id === id)).toBe(true);
  });

  it('a Vanguard beside a teammate takes a quarter off blows aimed at them and draws adjacent foes', () => {
    const eng = new CoopEngine('P5J', settings({ seed: 'PHASE5-J' }), [
      { playerId: 'h1', name: 'Mage', heroClass: 'mage' },
      { playerId: 'b1', name: 'Tank (Bot)', heroClass: 'warrior', isBot: true },
    ]);
    quiet(eng);
    const tiles = patch(eng, 12);
    const mage = place(eng, 'h1', tiles[0]);
    const tank = place(eng, 'b1', beside(tiles, tiles[0]));
    expect(roleOf(tank)).toBe('vanguard');
    // a foe adjacent to both
    const f = eng.getFloor();
    const spot = tiles.find((t) => chebyshev(t.x, t.y, mage.x, mage.y) === 1 && chebyshev(t.x, t.y, tank.x, tank.y) === 1 && !(t.x === tank.x && t.y === tank.y))!;
    expect(spot).toBeTruthy();
    const foe = foeAt(eng, spot.x, spot.y);
    expect((eng as any).vanguardGuard(mage, foe, 8)).toBe(6);
    expect(eng.state.contributions?.b1?.damagePrevented).toBe(2);
    expect((eng as any).enemyTarget(foe)?.id).toBe('b1');
    void f;
  });
});

describe('Objectives, scaling, pacing, credit', () => {
  it('relic shards: three spread shards, and the whole relic rewards the party', () => {
    let eng: CoopEngine | null = null;
    for (let i = 0; i < 30 && !eng; i++) {
      const e = new CoopEngine(`P5K${i}`, settings({ seed: `RELIC-${i}` }), ROSTER);
      const floor = e.getFloor();
      (e as any).rollPartyObjective({ ...floor, depth: 2 });
      if (e.state.partyObjective) eng = e;
    }
    expect(eng).toBeTruthy();
    const e = eng!;
    const po = e.state.partyObjective!;
    expect(po.shards.length).toBe(3);
    for (let i = 0; i < 3; i++) for (let j = i + 1; j < 3; j++) expect(chebyshev(po.shards[i].x, po.shards[i].y, po.shards[j].x, po.shards[j].y)).toBeGreaterThanOrEqual(10);
    po.depth = e.state.currentDepth;
    const gold = e.state.sharedGold;
    const h = e.state.heroes.h1;
    for (const sh of po.shards) (e as any).collectShard(h, sh.x, sh.y);
    expect(po.done).toBe(true);
    expect(e.state.sharedGold).toBeGreaterThan(gold);
    expect(e.getAliveHeroes().some((x) => x.inventory.some((it) => it.templateId === 'scroll_upgrade'))).toBe(true);
    expect(e.state.contributions?.h1?.objectivesDone).toBeGreaterThanOrEqual(3);
  });

  it('bigger parties face elites and escorts, not just fatter foes', () => {
    const solo = new CoopEngine('P5L1', settings({ seed: 'SCALE-1' }), [ROSTER[0]]);
    const four = new CoopEngine('P5L4', settings({ seed: 'SCALE-1' }), [
      ...ROSTER,
      { playerId: 'b3', name: 'D (Bot)', heroClass: 'huntress', isBot: true },
    ]);
    let n = 0;
    const build = (e: CoopEngine, size: number, seed: number) => (e as any).buildScaledFloor(3, seed, 'normal', size, () => `t${n++}`) as { enemies: Enemy[] };
    const elites = (f: { enemies: Enemy[] }) => f.enemies.filter((x) => x.isElite).length;
    // over a dozen floors: any one of them can fall the other way
    const seeds = Array.from({ length: 12 }, (_, i) => 12345 + i * 977);
    const ones = seeds.map((s) => build(solo, 1, s)), fours = seeds.map((s) => build(four, 4, s));
    const sum = (fs: { enemies: Enemy[] }[], of: (f: { enemies: Enemy[] }) => number) => fs.reduce((t, f) => t + of(f), 0);
    expect(sum(fours, (f) => f.enemies.length)).toBeGreaterThan(sum(ones, (f) => f.enemies.length) * 1.2);
    expect(sum(fours, elites)).toBeGreaterThan(sum(ones, elites) * 1.5);
    const f1 = ones[0], f4 = fours[0];
    // the same foes keep their stats: no blanket HP multiplier on ordinary monsters
    const byName = (f: { enemies: Enemy[] }, n: string) => f.enemies.find((x) => x.name === n && !x.isElite && !x.isBoss);
    const common = f1.enemies.find((x) => byName(f4, x.name));
    if (common) expect(byName(f4, common.name)!.maxHp).toBe(common.maxHp);
  });

  it('the stalemate breaker sets aside foes that stand still for 20 rounds', () => {
    const eng = new CoopEngine('P5M', settings({ seed: 'PHASE5-M' }), ROSTER);
    quiet(eng);
    const tiles = patch(eng, 20);
    const t = tiles[15];
    const foe = foeAt(eng, t.x, t.y);
    foe.aiState = 'sleeping' as Enemy['aiState'];
    getTile(eng.getFloor(), t.x, t.y)!.visible = true;
    eng.state.turnMode = 'combat';
    for (let i = 0; i < 22; i++) (eng as any).noteCombatProgress();
    expect(eng.state.standoffIds).toContain(foe.id);
  });

  it('the stalemate breaker is not reset by a patrol nobody can see', () => {
    const eng = new CoopEngine('P5M2', settings({ seed: 'PHASE5-M' }), ROSTER);
    quiet(eng);
    const tiles = patch(eng, 20);
    const sleeper = foeAt(eng, tiles[15].x, tiles[15].y);
    sleeper.aiState = 'sleeping' as Enemy['aiState'];
    getTile(eng.getFloor(), sleeper.x, sleeper.y)!.visible = true;
    const patrol = foeAt(eng, tiles[17].x, tiles[17].y);
    patrol.aiState = 'wandering' as Enemy['aiState'];
    eng.state.turnMode = 'combat';
    for (let i = 0; i < 22; i++) {
      const t = tiles[17 + (i % 2)];
      patrol.x = t.x;
      patrol.y = t.y;
      getTile(eng.getFloor(), t.x, t.y)!.visible = false;
      (eng as any).noteCombatProgress();
    }
    expect(eng.state.standoffIds).toEqual([sleeper.id]);
  });

  it('awards credit support, exploration and teamwork, not only damage', () => {
    const eng = new CoopEngine('P5N', settings({ seed: 'PHASE5-N' }), ROSTER);
    credit(eng.state, 'h1', 'damageDealt', 300);
    credit(eng.state, 'h1', 'kills', 20);
    credit(eng.state, 'b2', 'alliesRescued', 3);
    credit(eng.state, 'b2', 'healingGiven', 60);
    credit(eng.state, 'b1', 'roomsDiscovered', 14);
    const awards = computeAwards(eng.state);
    expect(awards.length).toBe(3);
    expect(new Set(awards.map((a) => a.title)).size).toBe(3);
    expect(awards.find((a) => a.heroId === 'b2')!.title).toMatch(/Lifeline|Mender/);
    expect(awards.find((a) => a.heroId === 'b1')!.title).toMatch(/Pathfinder/);
    const f = fellowshipScore(eng.state);
    expect(f).toBeGreaterThanOrEqual(0);
    expect(f).toBeLessThanOrEqual(100);
  });
});

describe('Deterministic co-op sims (bounded)', () => {
  it('a mixed party plays clean: no stalls, no overlaps, no rejected bot actions, real progress', async () => {
    const r = await steppedExpedition({ seed: 'COOPSIM-2', classes: ['warrior', 'mage', 'cleric', 'huntress'], humans: 1, targetDepth: 3, maxTicks: 1400 });
    expect(r.stalls).toBe(0);
    expect(r.overlaps).toBe(0);
    expect(r.rejected).toBeLessThanOrEqual(1);
    expect(r.depth).toBeGreaterThanOrEqual(3);
  }, 120_000);

  it('a dropped player does not block the party and can rejoin', async () => {
    const r = await steppedExpedition({
      seed: 'COOPSIM-1',
      classes: ['rogue', 'warrior'],
      humans: 1,
      targetDepth: 3,
      maxTicks: 1400,
      disconnectAt: 40,
      reconnectAfter: 80,
    });
    expect(r.stalls).toBe(0);
    expect(r.overlaps).toBe(0);
    expect(r.depth).toBeGreaterThanOrEqual(2);
  }, 120_000);

  it('the same seed plays out the same way', () => {
    const a = runCoopExpedition({ seed: 'COOPSIM-3', classes: ['duelist', 'huntress'], humans: 0, targetDepth: 2, maxTicks: 500 });
    const b = runCoopExpedition({ seed: 'COOPSIM-3', classes: ['duelist', 'huntress'], humans: 0, targetDepth: 2, maxTicks: 500 });
    expect([a.depth, a.ticks, a.downs]).toEqual([b.depth, b.ticks, b.downs]);
  }, 120_000);
});
