/** Nine worn slots (equipment.ts, actions/wear.ts): the same rules in solo and co-op, and matches left as they were. */
import { describe, expect, it } from 'vitest';
import { CoopEngine } from '../src/core/coopEngine';
import { createItemFromTemplate, ITEM_TEMPLATES } from '../src/core/content';
import { GameEngine } from '../src/core/engine';
import { isTrinket, slotsFor, SLOTS, TRINKETS, workingArtifact, wornItems, wornRing, type WornSlot } from '../src/core/equipment';
import { bestToWear, dressOldSave, slotFor, wantsToWear } from '../src/core/actions/wear';
import { getHeroMoveDelay } from '../src/core/combat';
import { hasArtifact } from '../src/core/legendaries';
import { saveLoadout, swapLoadout } from '../src/core/loadouts';
import type { Hero, Item } from '../src/core/types';
import { isValidCommand } from '../server/roomManager';

let n = 0;
const item = (tpl: string, over: Partial<Item> = {}) => createItemFromTemplate(tpl, `eq${n++}`, { identified: true, ...over });

interface Rig { h: Hero; equip: (id: string, slot?: WornSlot) => boolean; off: (slot: WornSlot) => boolean; use: (id: string) => boolean; wait: () => void }
const coop = (mode?: string) => {
  const e = new CoopEngine('EQ', { seed: 'EQ', difficulty: 'normal', maxPlayers: 4, maxDepth: 25, hardcore: false, lootMode: 'free_for_all', turnTimerSec: 0, isPublic: true, ...(mode ? { mode } : {}) } as never,
    [{ playerId: 'p1', name: 'A', heroClass: 'warrior' }, { playerId: 'p2', name: 'B', heroClass: 'mage' }]);
  return e;
};
const RIGS: Record<string, () => Rig> = {
  solo: () => {
    const e = new GameEngine({ seed: 'EQ', heroClass: 'warrior', difficulty: 'normal', maxDepth: 25 });
    e.skipStartBoon();
    e.getFloor().enemies = [];
    return { h: e.state.hero, equip: (i, s) => e.equipItem(i, s), off: (s) => e.unequipSlot(s), use: (i) => e.useItem(i), wait: () => void e.waitTurn() };
  },
  'co-op': () => {
    const e = coop();
    e.getFloor().enemies = [];
    e.state.turnMode = 'exploration';
    const go = (c: object) => e.handlePlayerCommand('p1', c as never, { confirm: true }).ok;
    return { h: e.state.heroes.p1, equip: (itemId, slot) => go({ type: 'equip_item', itemId, ...(slot ? { slot } : {}) }), off: (slot) => go({ type: 'unequip_slot', slot }), use: (itemId) => go({ type: 'use_item', itemId }), wait: () => void go({ type: 'wait' }) };
  },
};
const give = (h: Hero, tpl: string, over: Partial<Item> = {}) => {
  const it2 = item(tpl, over);
  h.inventory.push(it2);
  return it2;
};

for (const [name, make] of Object.entries(RIGS)) {
  describe(`${name}: worn slots`, () => {
    it('two rings work together; a second copy of one counts once, the stronger', () => {
      const r = make();
      const base = getHeroMoveDelay(r.h);
      const a = give(r.h, 'ring_haste', { level: 1 });
      const b = give(r.h, 'ring_might');
      expect(r.equip(a.id)).toBe(true);
      expect(r.equip(b.id)).toBe(true);
      expect([r.h.equipment.ring?.id, r.h.equipment.ring2?.id]).toEqual([a.id, b.id]);
      const one = getHeroMoveDelay(r.h);
      expect(one).toBeLessThan(base);
      const c = give(r.h, 'ring_haste', { level: 3 });
      expect(r.equip(c.id, 'ring2')).toBe(true);
      expect(wornRing(r.h, 'ring_haste')).toBe(c);
      const strongest = getHeroMoveDelay(r.h);
      r.h.equipment.ring = null;
      expect(getHeroMoveDelay(r.h)).toBe(strongest);
      expect(r.h.inventory.map((i) => i.id)).toContain(b.id);
    });
    it('a cursed ring holds its own slot and no other', () => {
      const r = make();
      const bad = give(r.h, 'ring_might', { cursed: true });
      expect(r.equip(bad.id)).toBe(true);
      expect(r.off('ring')).toBe(false);
      const a = give(r.h, 'ring_haste');
      const b = give(r.h, 'ring_evasion');
      expect(r.equip(a.id)).toBe(true);
      expect(r.equip(b.id)).toBe(true); // goes where one can come off
      expect([r.h.equipment.ring?.id, r.h.equipment.ring2?.id]).toEqual([bad.id, b.id]);
      expect(r.equip(a.id, 'ring')).toBe(false);
      expect(r.equip(a.id, 'armor')).toBe(false);
      expect(r.h.inventory).toContain(a);
    });
    it('an artifact does nothing in the pack, and works once worn', () => {
      const r = make();
      const mantle = give(r.h, 'artifact_mirrorcloth');
      expect(hasArtifact(r.h, 'artifact_mirrorcloth')).toBe(false);
      expect(r.equip(mantle.id)).toBe(true);
      expect(hasArtifact(r.h, 'artifact_mirrorcloth')).toBe(true);
      const glass = give(r.h, 'artifact_hourglass');
      const full = glass.charges!;
      r.use(glass.id);
      expect(glass.charges).toBe(full); // still in the pack, or only just put on
      if (!r.h.equipment.trinket2) r.equip(glass.id);
      expect(r.h.equipment.trinket2?.id).toBe(glass.id);
      expect(r.use(glass.id)).toBe(true);
      expect(glass.charges).toBe(full - 1);
      expect(r.off('trinket2')).toBe(true);
      expect(r.h.inventory).toContain(glass);
    });
    it('a spent artifact gathers charge only while worn', () => {
      const r = make();
      const worn = give(r.h, 'artifact_hourglass', { charges: 0 });
      r.equip(worn.id);
      const idle = give(r.h, 'artifact_horn', { charges: 0 });
      worn.charges = idle.charges = 0;
      for (let i = 0; i < 30; i++) r.wait();
      expect(worn.charges).toBeGreaterThan(0);
      expect(idle.charges).toBe(0);
    });
    it('each unidentified ring is learnt in its own time', () => {
      const r = make();
      const a = give(r.h, 'ring_haste', { identified: false });
      r.equip(a.id);
      for (let i = 0; i < 6; i++) r.wait();
      const b = give(r.h, 'ring_might', { identified: false });
      r.equip(b.id);
      for (let i = 0; i < 20 && !a.identified; i++) r.wait();
      expect([a.identified, b.identified]).toEqual([true, false]);
      for (let i = 0; i < 20 && !b.identified; i++) r.wait();
      expect(b.identified).toBe(true);
    });
  });
}

describe('worn slots: rules', () => {
  it('every wearable template has a slot, and every trinket exists', () => {
    for (const id of TRINKETS) expect(ITEM_TEMPLATES[id], id).toBeDefined();
    for (const t of Object.values(ITEM_TEMPLATES)) {
      if (['weapon', 'armor', 'ring', 'head', 'hands', 'feet'].includes(t.category)) expect(slotsFor(t).length, t.templateId).toBeGreaterThan(0);
    }
    for (const id of ['artifact_petition_seal', 'artifact_porcelain_insulator', 'keepers_charm', 'cloak_of_shadows', 'holy_tome']) expect(slotsFor(ITEM_TEMPLATES[id]), id).toHaveLength(0);
  });
  it('a match keeps three slots, and artifacts that work from the pack', () => {
    const e = coop('crucible');
    const h = e.state.heroes.p1;
    expect(h.threeSlots).toBe(true);
    h.inventory.push(item('artifact_chalice'));
    expect(workingArtifact(h, 'artifact_chalice')).toBeDefined();
    h.equipment.ring = item('ring_haste');
    expect(slotFor(h, item('ring_might'))).toBe('ring');
    expect(slotFor(h, item('ring_might'), 'ring2')).toBeUndefined();
    expect(slotFor(h, item('artifact_chalice'))).toBeUndefined();
  });
  it('co-op: a worn trinket can be pinned, and an ally handing something over does not unpin it', () => {
    const e = coop();
    const [a, b] = [e.state.heroes.p1, e.state.heroes.p2];
    e.getFloor().enemies = [];
    e.state.turnMode = 'exploration';
    b.x = a.x + 1;
    b.y = a.y;
    const glass = item('artifact_hourglass');
    b.equipment.trinket = glass;
    expect(e.handlePlayerCommand('p2', { type: 'set_quickslot', index: 0, itemId: glass.id }).ok).toBe(true);
    b.quickslots = [glass.id, null, null, null];
    const pot = give(a, 'potion_healing');
    expect(e.handlePlayerCommand('p1', { type: 'give_item', targetHeroId: b.id, itemId: pot.id, quick: true }).ok).toBe(true);
    expect(b.quickslots[0]).toBe(glass.id);
    expect(b.quickslots[1]).toBeTruthy();
  });
  it('only real slot names pass the server', () => {
    expect(isValidCommand({ type: 'equip_item', itemId: 'x' })).toBe(true);
    for (const slot of SLOTS) expect(isValidCommand({ type: 'unequip_slot', slot })).toBe(true);
    for (const slot of ['__proto__', 'constructor', 'belt', 3, undefined]) expect(isValidCommand({ type: 'unequip_slot', slot })).toBe(false);
    expect(isValidCommand({ type: 'equip_item', itemId: 'x', slot: 'toString' })).toBe(false);
  });
  it('a saved set covers every slot, comes back whole or not at all, and hands over the sigil', () => {
    const { h } = RIGS.solo();
    const [r1, r2, t1] = [item('ring_haste'), item('ring_might'), item('artifact_chalice')];
    Object.assign(h.equipment, { ring: r1, ring2: r2, trinket: t1 });
    const first = h.equipment.armor!;
    first.hasSeal = true;
    saveLoadout(h, 0);
    const mail = item('mail_armor');
    h.inventory.push(first, r1, r2, t1);
    first.hasSeal = false;
    mail.hasSeal = true;
    Object.assign(h.equipment, { armor: mail, ring: r2, ring2: null, trinket: null });
    h.inventory.splice(h.inventory.indexOf(r2), 1);
    const ids = () => [...h.inventory, ...wornItems(h)].map((i) => i.id).sort();
    const before = ids();
    const res = swapLoadout(h, 0);
    expect(res).toMatchObject({ ok: true, takesTurn: true });
    expect([h.equipment.armor, h.equipment.ring, h.equipment.ring2, h.equipment.trinket]).toEqual([first, r1, r2, t1]);
    expect([first.hasSeal, mail.hasSeal]).toEqual([true, false]);
    expect(ids()).toEqual(before);
    saveLoadout(h, 1);
    h.loadouts![1]!.worn!.weapon = null;
    h.loadouts![1]!.worn!.ring2 = null;
    r2.cursed = true;
    expect(swapLoadout(h, 1).ok).toBe(false);
    expect(h.equipment.weapon).toBeTruthy(); // nothing moved
  });
  it('an old save puts on its two best artifacts and loses nothing', () => {
    const { h } = RIGS.solo();
    const ring = (h.equipment.ring = item('ring_haste', { identified: false }));
    h.ringEquipTurns = 9;
    const have = ['artifact_horn', 'artifact_mirrorcloth', 'artifact_prism', 'artifact_petition_seal'].map((t) => give(h, t));
    have[1].rarity = have[2].rarity = 'legendary';
    const count = h.inventory.length + wornItems(h).length;
    dressOldSave(h);
    expect([h.equipment.trinket?.templateId, h.equipment.trinket2?.templateId].sort()).toEqual(['artifact_mirrorcloth', 'artifact_prism']);
    expect(h.inventory.length + wornItems(h).length).toBe(count);
    expect(ring.wornTurns).toBe(9);
  });
  it('a test player dresses once and is then content', () => {
    const { h } = RIGS.solo();
    for (const t of ['ring_haste', 'ring_might', 'ring_evasion', 'ring_haste', 'artifact_horn', 'artifact_chalice', 'artifact_mirrorcloth']) give(h, t);
    const e = { score: () => 0 };
    for (let i = 0; i < 20; i++) {
      const next = bestToWear(h, e);
      if (!next) break;
      const slot = slotFor(h, next)!;
      const off = h.equipment[slot];
      h.inventory.splice(h.inventory.indexOf(next), 1);
      if (off) h.inventory.push(off);
      h.equipment[slot] = next;
    }
    expect(bestToWear(h, e)).toBeUndefined();
    expect(h.inventory.some((i) => wantsToWear(h, i))).toBe(false);
    expect(wornItems(h).filter(isTrinket)).toHaveLength(2);
  });
});
