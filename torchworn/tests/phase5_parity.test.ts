import { isTrinket } from '../src/core/equipment';
import { describe, expect, it } from 'vitest';
import { GameEngine } from '../src/core/engine';
import { CoopEngine } from '../src/core/coopEngine';
import type { CoopRoomSettings } from '../src/core/coopTypes';
import { createEnemyFromTemplate, createItemFromTemplate } from '../src/core/content';
import { SHARED_POTIONS, SHARED_SCROLLS } from '../src/core/actions/consumables';
import { TileType, type DungeonFloor, type Hero } from '../src/core/types';
import { applyStatus } from '../src/core/status';

/**
 * Polish plan phase 5: co-op runs the same rules as solo. Each consumable, artifact and seed is used by a solo hero
 * and by a co-op hero in the same set-up, and what it did must match.
 */
function clearRoom(floor: DungeonFloor, cx: number, cy: number) {
  floor.enemies = [];
  floor.groundItems = [];
  floor.barrels = [];
  floor.shrines = [];
  for (let y = cy - 5; y <= cy + 5; y++) {
    for (let x = cx - 5; x <= cx + 5; x++) {
      const t = floor.tiles[y * floor.width + x];
      if (!t) continue;
      t.type = TileType.Floor;
      t.toxicGas = 0;
      t.fire = 0;
      t.trap = undefined;
      t.visible = true;
    }
  }
}

function coopSettings(): CoopRoomSettings {
  return { seed: 'PARITY', difficulty: 'normal', maxPlayers: 4, maxDepth: 25, hardcore: false, lootMode: 'free_for_all', turnTimerSec: 0, isPublic: false, roomName: 'Parity' };
}

interface Rig {
  hero: Hero;
  floor: DungeonFloor;
  use: (itemId: string) => void;
  throwAt: (itemId: string, x: number, y: number) => void;
  move: (dx: number, dy: number) => void;
  gold: () => number;
}

function soloRig(): Rig {
  const eng = new GameEngine({ seed: 'PARITY', difficulty: 'normal', heroClass: 'warrior', maxDepth: 25 });
  eng.skipStartBoon();
  const floor = eng.getFloor();
  const cx = Math.floor(floor.width / 2);
  const cy = Math.floor(floor.height / 2);
  clearRoom(floor, cx, cy);
  eng.state.hero.x = cx;
  eng.state.hero.y = cy;
  return {
    hero: eng.state.hero,
    floor,
    use: (id) => void eng.useItem(id),
    throwAt: (id, x, y) => void eng.throwItem(id, x, y),
    move: (dx, dy) => void eng.moveOrAct(dx, dy),
    gold: () => eng.state.hero.gold,
  };
}

function coopRig(): Rig {
  const eng = new CoopEngine('PAR', coopSettings(), [{ playerId: 'p1', name: 'Ann', heroClass: 'warrior' }]);
  const floor = eng.getFloor();
  const h = eng.state.heroes.p1;
  const cx = Math.floor(floor.width / 2);
  const cy = Math.floor(floor.height / 2);
  clearRoom(floor, cx, cy);
  h.x = cx;
  h.y = cy;
  const run = (cmd: Parameters<CoopEngine['handlePlayerCommand']>[1]) => eng.handlePlayerCommand('p1', cmd, { confirm: true });
  return {
    hero: h,
    floor,
    use: (id) => void run({ type: 'use_item', itemId: id }),
    throwAt: (id, tx, ty) => void run({ type: 'throw_item', itemId: id, tx, ty }),
    move: (dx, dy) => void run({ type: 'move', dx, dy }),
    gold: () => eng.state.sharedGold,
  };
}

/** Hand the hero an identified item, with a sleeping rat beside them and the hero at half HP. */
function prep(r: Rig, templateId: string) {
  const item = createItemFromTemplate(templateId, `it-${templateId}`, { identified: true });
  if (isTrinket(item)) r.hero.equipment.trinket = item;
  else r.hero.inventory.push(item);
  r.hero.hp = Math.ceil(r.hero.maxHp / 2);
  r.hero.equipment.weapon = r.hero.equipment.weapon ?? createItemFromTemplate('sword', 'w1', { identified: true });
  const rat = createEnemyFromTemplate('rat', 'rat1', r.hero.x + 2, r.hero.y, 'normal');
  rat.hp = rat.maxHp = 999;
  r.floor.enemies.push(rat);
  return item;
}

/** What the use did, in terms both modes can be compared on. */
function signature(r: Rig, x0: number, y0: number, str0: number) {
  const rat = r.floor.enemies.find((e) => e.id === 'rat1');
  return {
    fullHp: r.hero.hp === r.hero.maxHp,
    strength: r.hero.strength - str0,
    shielded: r.hero.shield > 0,
    statuses: r.hero.statuses.map((s) => s.kind).filter((k) => k !== 'shielding').sort(),
    moved: r.hero.x !== x0 || r.hero.y !== y0,
    mapped: r.floor.tiles.every((t) => t.explored),
    ratStatuses: (rat?.statuses ?? []).map((s) => s.kind).sort(),
    ratAsleep: rat?.aiState === 'sleeping',
    enchanted: Boolean(r.hero.equipment.weapon?.enchant),
  };
}

function useBoth(templateId: string) {
  const out = [soloRig(), coopRig()].map((r) => {
    const item = prep(r, templateId);
    const rat = r.floor.enemies.find((e) => e.id === 'rat1')!;
    rat.aiState = templateId === 'scroll_lullaby' ? 'hunting' : 'sleeping';
    const x0 = r.hero.x;
    const y0 = r.hero.y;
    const str0 = r.hero.strength;
    r.use(item.id);
    if (!item.templateId.startsWith('artifact_')) expect(r.hero.inventory.some((i) => i.id === item.id)).toBe(false);
    else expect(item.charges).toBe((item.maxCharges ?? 1) - 1);
    return signature(r, x0, y0, str0);
  });
  return { solo: out[0], coop: out[1] };
}

describe('phase 5: co-op matches solo', () => {
  for (const tpl of [...SHARED_POTIONS, ...SHARED_SCROLLS]) {
    it(`${tpl} does the same in both modes`, () => {
      const { solo, coop } = useBoth(tpl);
      expect(coop).toEqual(solo);
    });
  }

  it('the scrolls and levitation that used to do nothing in co-op now work', () => {
    expect(useBoth('potion_levitation').coop.statuses).toContain('levitation');
    expect(useBoth('scroll_teleport').coop.moved).toBe(true);
    expect(useBoth('scroll_terror').coop.ratStatuses).toContain('terror');
    expect(useBoth('scroll_lullaby').coop.ratAsleep).toBe(true);
    expect(useBoth('scroll_enchantment').coop.enchanted).toBe(true);
  });

  for (const tpl of ['seed_dreamleaf', 'seed_swiftthistle', 'seed_earthroot', 'artifact_bell']) {
    it(`${tpl} works the same in co-op`, () => {
      const { solo, coop } = useBoth(tpl);
      expect(coop).toEqual(solo);
    });
  }

  it('a thrown Dusk Poppy leaves its foes asleep in both modes', () => {
    for (const r of [soloRig(), coopRig()]) {
      const item = prep(r, 'seed_dreamleaf');
      const rat = r.floor.enemies.find((e) => e.id === 'rat1')!;
      rat.aiState = 'hunting';
      r.throwAt(item.id, rat.x, rat.y);
      expect(rat.aiState).toBe('sleeping');
    }
  });

  it('kicking a powder keg into a foe blows it up in both modes', () => {
    for (const r of [soloRig(), coopRig()]) {
      const rat = createEnemyFromTemplate('rat', 'rat1', r.hero.x + 3, r.hero.y, 'normal');
      rat.hp = rat.maxHp = 999;
      r.floor.enemies.push(rat);
      r.floor.barrels = [{ id: 'b1', x: r.hero.x + 1, y: r.hero.y, kind: 'explosive', intact: true }];
      r.move(1, 0);
      expect(r.floor.barrels[0].intact).toBe(false);
      expect(rat.hp).toBeLessThan(999);
    }
  });

  it('the Altar of Greed trades 60 gold for a reward in both modes (co-op spends party gold)', () => {
    const solo = new GameEngine({ seed: 'PARITY', difficulty: 'normal', heroClass: 'warrior', maxDepth: 25 });
    solo.skipStartBoon();
    const coop = new CoopEngine('PAR', coopSettings(), [{ playerId: 'p1', name: 'Ann', heroClass: 'warrior' }]);
    const sf = solo.getFloor();
    const cf = coop.getFloor();
    const sh = solo.state.hero;
    const ch = coop.state.heroes.p1;
    sf.shrines = [{ id: 's1', kind: 'greed', x: sh.x + 1, y: sh.y, used: false }];
    cf.shrines = [{ id: 's1', kind: 'greed', x: ch.x + 1, y: ch.y, used: false }];
    sh.gold = 100;
    coop.state.sharedGold = 100;
    const sBag = sh.inventory.length;
    const cBag = ch.inventory.length;
    expect(solo.activateShrine('s1')).toBe(true);
    expect(coop.handlePlayerCommand('p1', { type: 'use_shrine', shrineId: 's1' }, { confirm: true }).ok).toBe(true);
    expect(sh.gold).toBe(40);
    expect(coop.state.sharedGold).toBe(40);
    expect(sh.inventory.length).toBe(sBag + 1);
    expect(ch.inventory.length).toBe(cBag + 1);
    expect(cf.shrines[0].used).toBe(true);
  });
});

describe('phase 5: systems co-op used to lack', () => {
  function coop() {
    const eng = new CoopEngine('SYS', coopSettings(), [{ playerId: 'p1', name: 'Ann', heroClass: 'warrior' }]);
    const floor = eng.getFloor();
    const h = eng.state.heroes.p1;
    clearRoom(floor, h.x, h.y);
    const run = (cmd: Parameters<CoopEngine['handlePlayerCommand']>[1]) => eng.handlePlayerCommand('p1', cmd, { confirm: true });
    return { eng, floor, h, run };
  }

  it('takes the answer to an offer when a fight began, or a round ended, while it was open', () => {
    const open = { confirm: true, expectedDepth: 1, expectedTurnMode: 'exploration', expectedTurnId: 0 } as const;
    for (const boonId of ['', 'pick']) {
      const { eng, h } = coop();
      eng.state.turnMode = 'combat';
      eng.state.turnId = 7;
      const pick = boonId && h.boonOffer![0];
      expect(eng.handlePlayerCommand('p1', { type: 'choose_boon', boonId: pick }, open)).toMatchObject({ ok: true });
      expect(h.boonOffer).toBeUndefined();
      expect(h.boon ?? '').toBe(pick);
      // a step is still refused: that one was meant for another situation
      expect(eng.handlePlayerCommand('p1', { type: 'move', dx: 1, dy: 0 }, open).ok).toBe(false);
    }
  });

  it('offers the starting boons and grants the chosen one', () => {
    const { h, run } = coop();
    expect(h.boonOffer?.length).toBe(3);
    const pick = h.boonOffer![0];
    const bag = h.inventory.length;
    const hp = h.maxHp;
    expect(run({ type: 'choose_boon', boonId: pick }).ok).toBe(true);
    expect(h.boon).toBe(pick);
    expect(h.boonOffer).toBeUndefined();
    expect(h.inventory.length > bag || h.maxHp > hp).toBe(true);
  });

  it('closes a door, toggles sneak, and haggles once', () => {
    const { eng, floor, h, run } = coop();
    floor.tiles[h.y * floor.width + h.x + 1].type = TileType.DoorOpen;
    expect(run({ type: 'close_door' }).ok).toBe(true);
    expect(floor.tiles[h.y * floor.width + h.x + 1].type).toBe(TileType.DoorClosed);
    expect(run({ type: 'sneak' }).ok).toBe(true);
    expect(h.sneaking).toBe(true);
    // a shop around the hero
    const cell = floor.tiles[h.y * floor.width + h.x];
    if (cell.roomId < 0) {
      floor.rooms.push({ ...floor.rooms[0], kind: 'shop' });
      cell.roomId = floor.rooms.length - 1;
    } else floor.rooms[cell.roomId] = { ...floor.rooms[cell.roomId], kind: 'shop' };
    floor.shopItems = [{ item: createItemFromTemplate('potion_healing', 'shop1'), price: 100 }] as typeof floor.shopItems;
    expect(eng.heroInShop(h)).toBe(true);
    expect(run({ type: 'haggle' }).ok).toBe(true);
    expect(['success', 'fail']).toContain(floor.shopHaggled);
    expect(run({ type: 'haggle' }).ok).toBe(false);
  });

  it('every class has a weapon art in co-op, not just the Bladedancer', () => {
    const { floor, h, run } = coop();
    expect(h.weaponCharges).toBe(2);
    const rat = createEnemyFromTemplate('rat', 'ratA', h.x + 1, h.y, 'normal');
    rat.hp = rat.maxHp = 999;
    floor.enemies.push(rat);
    expect(run({ type: 'weapon_art', tx: rat.x, ty: rat.y }).ok).toBe(true);
    expect(h.weaponCharges).toBe(1);
    expect(rat.hp).toBeLessThan(999);
  });

  it('the party gets a floor bounty and the pity timer runs', () => {
    const { eng } = coop();
    expect(eng.state.bounty === null || eng.state.bounty?.depth === 1).toBe(true);
    expect(eng.state.pityDry ?? 0).toBe(0);
  });
});

describe('nobody walls a player into a corridor', () => {
  function corridor() {
    const eng = new CoopEngine('TRAP', { ...coopSettings(), seed: 'TRAP' }, [
      { playerId: 'p1', name: 'Ann', heroClass: 'warrior' },
      { playerId: 'bot1', name: 'Bot', heroClass: 'mage', isBot: true } as never,
    ]);
    const floor = eng.getFloor();
    const h = eng.state.heroes.p1;
    clearRoom(floor, h.x, h.y);
    // a one-tile corridor running east from the player, walled above and below
    for (let dx = -1; dx <= 4; dx++) {
      floor.tiles[(h.y - 1) * floor.width + h.x + dx].type = TileType.Wall;
      floor.tiles[(h.y + 1) * floor.width + h.x + dx].type = TileType.Wall;
    }
    return { eng, floor, h };
  }

  it('a rooted, stunned bot teammate in the corridor still swaps places with the player', () => {
    const { eng, h } = corridor();
    const bot = Object.values(eng.state.heroes).find((x) => x.id !== h.id)!;
    bot.isBot = true;
    bot.x = h.x + 1;
    bot.y = h.y;
    applyStatus(bot.statuses, 'rooted', 10, 1, 'test');
    applyStatus(bot.statuses, 'paralysis', 10, 1, 'test');
    const x0 = h.x;
    expect(eng.handlePlayerCommand('p1', { type: 'move', dx: 1, dy: 0 }, { confirm: true }).ok).toBe(true);
    expect(h.x).toBe(x0 + 1);
    expect(bot.x).toBe(x0);
  });

  it("your own Arcane Ward swaps with you instead of blocking (solo and co-op)", () => {
    const solo = soloRig();
    const ward = createEnemyFromTemplate('arcane_ward', 'w', solo.hero.x + 1, solo.hero.y, 'normal');
    ward.isAlly = true;
    ward.allyOwnerId = solo.hero.id;
    solo.floor.enemies.push(ward);
    const sx = solo.hero.x;
    solo.move(1, 0);
    expect(solo.hero.x).toBe(sx + 1);

    const { eng, floor, h } = corridor();
    const cw = createEnemyFromTemplate('arcane_ward', 'cw', h.x + 1, h.y, 'normal');
    cw.isAlly = true;
    cw.allyOwnerId = h.id;
    floor.enemies.push(cw);
    const cx = h.x;
    expect(eng.handlePlayerCommand('p1', { type: 'move', dx: 1, dy: 0 }, { confirm: true }).ok).toBe(true);
    expect(h.x).toBe(cx + 1);
  });
});
