import { describe, expect, it } from 'vitest';
import { GameEngine } from '../src/core/engine';
import { createEnemyFromTemplate, createItemFromTemplate, ITEM_TEMPLATES } from '../src/core/content';
import { LEGENDARY_DEFS, type LegendaryId } from '../src/core/legendaryData';
import {
  artifactDamageMult,
  bossTrophy,
  chamberLegendary,
  EMBERWAKE_CAP,
  emberwakeOil,
  governorWard,
  makeLegendary,
  mirrorclothReflects,
  prismSplitTarget,
} from '../src/core/legendaries';
import { burnTorch, setFuel, torchFuel } from '../src/core/light';
import { conductShock } from '../src/core/elements';
import { resolveHeroAttack } from '../src/core/combat';
import { EventBus } from '../src/core/events';
import { SeededRNG } from '../src/core/rng';
import { tickHunger } from '../src/core/hunger';
import { itemRarity } from '../src/core/itemRarity';
import { TileType, type Hero } from '../src/core/types';

function hero(): Hero {
  const eng = new GameEngine({ seed: 'LEGEND', difficulty: 'normal', heroClass: 'warrior', maxDepth: 25 });
  eng.skipStartBoon();
  return eng.state.hero;
}
let n = 0;
const give = (h: Hero, id: LegendaryId) => {
  const it = makeLegendary(id, `L${n++}`, (t, i) => createItemFromTemplate(t, i));
  if (h.equipment.trinket) h.equipment.trinket2 = it;
  else h.equipment.trinket = it;
  return it;
};

describe('legendary artifacts', () => {
  it('every legendary is a Legendary item with a power, a cost and lore; one per boss or region chamber', () => {
    expect(LEGENDARY_DEFS.length).toBe(9);
    for (const d of LEGENDARY_DEFS) {
      expect(ITEM_TEMPLATES[d.id], d.id).toBeDefined();
      const it = makeLegendary(d.id, 'x', (t, i) => createItemFromTemplate(t, i));
      expect(itemRarity(it)).toBe('legendary');
      expect(d.cost.length).toBeGreaterThan(5);
    }
    expect(bossTrophy('mire_sovereign')).toBe('artifact_stormglass');
    expect(bossTrophy('vaelor')).toBeUndefined();
    for (const r of ['sewers', 'prison', 'caves', 'metropolis', 'halls']) expect(chamberLegendary(r), r).toBeDefined();
  });

  it('Emberwake: 12 oil a kill, capped at 120 a floor, fresh on the next floor; the torch burns 15% faster', () => {
    const h = hero();
    give(h, 'artifact_emberwake');
    let total = 0;
    for (let i = 0; i < 20; i++) total += emberwakeOil(h, 3);
    expect(total).toBe(EMBERWAKE_CAP);
    expect(emberwakeOil(h, 4)).toBe(12);
    const plain = hero();
    setFuel(h, 200);
    setFuel(plain, 200);
    burnTorch(h);
    burnTorch(plain);
    expect(200 - torchFuel(h)).toBeCloseTo((200 - torchFuel(plain)) * 1.15, 5);
  });

  it("Pilgrim's Ember Box relights a guttering torch once", () => {
    const h = hero();
    const box = give(h, 'artifact_emberbox');
    expect(box.charges).toBe(1);
    setFuel(h, 0.1);
    expect(burnTorch(h)).toBe('ember');
    expect(torchFuel(h)).toBe(150);
    expect(box.charges).toBe(0);
    setFuel(h, 0.1);
    expect(burnTorch(h)).toBe('gutter');
  });

  it('Colossus Governor halves one near-fatal blow per floor', () => {
    const h = hero();
    give(h, 'artifact_governor');
    h.maxHp = 100;
    h.hp = 40;
    expect(governorWard(h, 10, 5)).toEqual({ dmg: 10, fired: false }); // leaves 30: not below a quarter
    expect(governorWard(h, 30, 5)).toEqual({ dmg: 15, fired: true });
    expect(governorWard(h, 30, 5).fired).toBe(false);
    expect(governorWard(h, 30, 6).fired).toBe(true);
  });

  it('Gloamreaver favours the dark; Brinkdancer favours being surrounded', () => {
    const h = hero();
    give(h, 'artifact_gloamreaver');
    expect(artifactDamageMult(h, 'bright', 1, 1)).toBeCloseTo(0.9);
    expect(artifactDamageMult(h, 'bright', 4, 0)).toBeCloseTo(1.35);
    expect(artifactDamageMult(h, 'low', 1, 1)).toBeCloseTo(1.35);
    const b = hero();
    give(b, 'artifact_brinkdancer');
    expect(artifactDamageMult(b, 'bright', 1, 1)).toBeCloseTo(1);
    expect(artifactDamageMult(b, 'bright', 1, 3)).toBeCloseTo(1.24);
    expect(artifactDamageMult(b, 'bright', 1, 9)).toBeCloseTo(1.36);
  });

  it("Auric's Prism splits to the nearest other foe within 3, never to the target", () => {
    const eng = new GameEngine({ seed: 'PRISM', difficulty: 'normal', heroClass: 'mage', maxDepth: 25 });
    const floor = eng.getFloor();
    const t = createEnemyFromTemplate('rat', 't', 10, 10, 'normal');
    const near = createEnemyFromTemplate('rat', 'near', 12, 10, 'normal');
    const far = createEnemyFromTemplate('rat', 'far', 15, 10, 'normal');
    floor.enemies = [t, near, far];
    expect(prismSplitTarget(floor, t)?.id).toBe('near');
    floor.enemies = [t, far];
    expect(prismSplitTarget(floor, t)).toBeUndefined();
  });

  it('Stormglass: charged water passes its carrier by, and melee from the water jolts the pool', () => {
    const eng = new GameEngine({ seed: 'STORM', difficulty: 'normal', heroClass: 'warrior', maxDepth: 25 });
    eng.skipStartBoon();
    const floor = eng.getFloor();
    const h = eng.state.hero;
    for (let x = 4; x <= 8; x++) floor.tiles[5 * floor.width + x].type = TileType.Water;
    h.x = 5;
    h.y = 5;
    const hurt: string[] = [];
    const ctx = { floor, heroes: [h], events: new EventBus(), damageEnemy: () => undefined, damageHero: (x: Hero) => hurt.push(x.id), addLog: () => undefined };
    conductShock(ctx, 7, 5, 10);
    expect(hurt).toEqual([h.id]);
    hurt.length = 0;
    give(h, 'artifact_stormglass');
    conductShock(ctx, 7, 5, 10);
    expect(hurt).toEqual([]);
    const foe = createEnemyFromTemplate('rat', 'f', 6, 5, 'normal');
    foe.defenseSkill = 0;
    const out = resolveHeroAttack(h, foe, new SeededRNG(1), { surprise: true, floor });
    expect(out.shockArc).toBe(true);
    const dry = resolveHeroAttack(h, foe, new SeededRNG(1), { surprise: true, floor, pvp: true });
    expect(dry.shockArc ?? false).toBe(false);
  });

  it("Mirrorcloth turns back only magic bolts, one in four; the Hermit's Bowl slows hunger", () => {
    const h = hero();
    give(h, 'artifact_mirrorcloth');
    expect(mirrorclothReflects(h, 'magic', 0.1)).toBe(true);
    expect(mirrorclothReflects(h, 'magic', 0.3)).toBe(false);
    expect(mirrorclothReflects(h, 'arrow', 0.1)).toBe(false);
    const a = hero();
    const b = hero();
    give(b, 'artifact_ascetic');
    a.hunger = b.hunger = 0;
    for (let i = 0; i < 100; i++) {
      tickHunger(a);
      tickHunger(b);
    }
    expect(b.hunger!).toBeCloseTo(a.hunger! * 0.6, 5);
  });
});
