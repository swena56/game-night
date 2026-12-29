/**
 * World building (phase 3): the story canon holds together, landmarks and storytelling scenes are placed
 * deterministically without blocking anything, every trigger fires once in both engines, NPC voices cover every
 * quest-giver, and new regions announce themselves in co-op as in solo.
 */
import { CHAMBER_DEFS, LAIR_MINIBOSS } from '../src/core/secretChambers';
import { describe, expect, it } from 'vitest';
import { afterBossSlain, bumpVigilLamp, noticeWorld, type WorldCtx } from '../src/core/actions/world';
import { CoopEngine } from '../src/core/coopEngine';
import { ENEMY_TEMPLATES, LORE_PAGES, REGION_META } from '../src/core/content';
import { generateFloor, isBossDepth } from '../src/core/dungeon';
import { GameEngine } from '../src/core/engine';
import { EventBus } from '../src/core/events';
import { EXPLORER_PLEAS, QUEST_VOICES, npcRemark } from '../src/core/npcVoices';
import { TileType, type DungeonFloor, type EnemyKind, type Hero, type RegionId, type SimEvent } from '../src/core/types';
import { floodMask } from '../src/core/variety';
import { BOSS_ENTRY, BOSS_INTRO_LINE, INSCRIPTIONS, JOURNAL_ENTRIES, MYSTERIES, NPC_ENTRY, REGION_EPIGRAPHS, SIGILS, mysteryProgress } from '../src/core/worldLore';
import { SIGNS } from '../src/core/hiddenSigns';
import { ECHOES } from '../src/core/echoes';
import { STRANGE_ROOMS } from '../src/core/strangeRooms';
import { SEALS } from '../src/core/sealedWays';
import { MEETINGS } from '../src/core/meetings';
import { VEILED_DEFS } from '../src/core/veiled';
import { REGIONAL_ROOMS, SMALL_SCENES } from '../src/core/regionalRooms';
import { FOUND_ITEMS } from '../src/core/regionalItems';
import { recipeEntry } from '../src/core/regionalJournal';
import { GUTTER_FUEL, LANDMARKS, LATE_SCENES, STORY_SCENES, VIGIL_FUEL } from '../src/core/worldPlaces';

const REGIONS: RegionId[] = ['sewers', 'prison', 'caves', 'metropolis', 'halls'];

function floorAt(depth: number, seed: number): DungeonFloor {
  let id = 0;
  return generateFloor(depth, seed, 'normal', () => `w${id++}`, 25, false, 1, []);
}

/** A sample of standard floors across every region (boss floors have neither landmarks nor scenes). */
function sample(seeds = 14): DungeonFloor[] {
  const out: DungeonFloor[] = [];
  for (let s = 0; s < seeds; s++) for (let d = 1; d <= 24; d++) if (!isBossDepth(d)) out.push(floorAt(d, 5000 + s * 131 + d));
  return out;
}

describe('world lore: the canon holds together', () => {
  it('entries are unique, concise, and every link resolves', () => {
    const ids = JOURNAL_ENTRIES.map((e) => e.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const e of JOURNAL_ENTRIES) {
      expect(e.text.length, e.id).toBeLessThanOrEqual(260);
      expect(SIGILS[e.sigil], e.id).toBeTruthy();
      for (const l of e.links ?? []) {
        if (l.startsWith('foe:')) expect(ENEMY_TEMPLATES[l.slice(4) as EnemyKind], l).toBeTruthy();
        else if (l.startsWith('page:')) expect(LORE_PAGES.some((p) => p.id === l.slice(5)), l).toBe(true);
        else expect(ids, `${e.id} → ${l}`).toContain(l);
      }
    }
  });

  it('every entry has a source in play: a landmark, a scene, a person, a boss or an event', () => {
    const sources = new Set<string>([
      'place_threshold',
      ...INSCRIPTIONS.map((i) => i.id),
      ...LANDMARKS.map((l) => l.entry),
      ...[...STORY_SCENES, ...LATE_SCENES].map((s) => s.entry),
      ...REGIONAL_ROOMS.map((s) => s.entry),
      ...SMALL_SCENES.map((s) => s.entry),
      ...FOUND_ITEMS.filter((d) => d.category === 'food').map((d) => recipeEntry(d.id)),
      'the_physician',
      ...Object.values(NPC_ENTRY),
      ...REGIONS.map((r) => `rumor_${r}`),
      ...Object.values(BOSS_ENTRY),
      'event_cold_breath',
      'event_vigil_lamp',
      // content expansion: secret chambers and the regional minibosses in their lairs
      ...Object.values(CHAMBER_DEFS).map((d) => d.entry),
      ...Object.values(LAIR_MINIBOSS).map((m) => `mb_${m.encounter}`),
      // discoveries: signs, echoes, strange rooms, veiled things and the Hollow
      ...SIGNS.map((d) => d.id),
      ...ECHOES.flatMap((d) => [d.id, ...(d.deep ? [d.deep.entry] : [])]),
      ...STRANGE_ROOMS.map((d) => d.entry),
      ...Object.values(VEILED_DEFS).map((d) => d.entry),
      ...SEALS.map((d) => d.entry),
      ...MEETINGS.map((d) => d.entry),
      'who_kept_it',
      'the_hollow_name',
    ]);
    for (const e of JOURNAL_ENTRIES) expect(sources.has(e.id), e.id).toBe(true);
    for (const s of sources) expect(JOURNAL_ENTRIES.some((e) => e.id === s), s).toBe(true);
  });

  it('every mystery can be answered more than one way, and its answer appears only once enough is found', () => {
    for (const m of MYSTERIES) {
      expect(m.clues.length, m.id).toBeGreaterThan(m.need);
      for (const c of m.clues) {
        if (c.startsWith('page:')) expect(LORE_PAGES.some((p) => p.id === c.slice(5)), c).toBe(true);
        else expect(JOURNAL_ENTRIES.some((e) => e.id === c), c).toBe(true);
      }
      expect(mysteryProgress(m, new Set()).solved).toBe(false);
      expect(mysteryProgress(m, new Set(m.clues.slice(0, m.need - 1))).solved).toBe(false);
      expect(mysteryProgress(m, new Set(m.clues.slice(-m.need))).solved).toBe(true);
    }
    // the end of the story answers the last question outright
    const bottom = MYSTERIES.find((m) => m.id === 'the_bottom')!;
    expect(mysteryProgress(bottom, new Set(['boss_vaelor'])).solved).toBe(true);
  });

  it('each region has an epigraph, and each guardian an entry and an intro line', () => {
    for (const r of REGIONS) {
      expect(REGION_EPIGRAPHS[r].length).toBeGreaterThan(10);
      const boss = REGION_META[r].bossKind;
      expect(BOSS_ENTRY[boss], boss).toBeTruthy();
      expect(BOSS_INTRO_LINE[boss], boss).toBeTruthy();
    }
  });
});

describe('landmarks and storytelling scenes: placement', () => {
  const floors = sample();

  it('is deterministic: the same seed lays out the same places', () => {
    for (const [d, s] of [[2, 11], [8, 22], [13, 33], [18, 44], [23, 55]]) {
      const a = floorAt(d, s);
      const b = floorAt(d, s);
      expect(JSON.stringify(a.landmark)).toBe(JSON.stringify(b.landmark));
      expect(JSON.stringify(a.stories)).toBe(JSON.stringify(b.stories));
      expect(JSON.stringify(a.guttering)).toBe(JSON.stringify(b.guttering));
      expect(a.sconces?.filter((x) => x.vigil).map((x) => x.id)).toEqual(b.sconces?.filter((x) => x.vigil).map((x) => x.id));
      expect(a.tiles.map((t) => t.type).join()).toBe(b.tiles.map((t) => t.type).join());
    }
  });

  it('never cuts anything off: whatever was reachable without the landmark still is, and every scene prop is too', () => {
    for (const f of floors) {
      const m = floodMask(f, f.entrance.x, f.entrance.y);
      const at = (x: number, y: number) => m[y * f.width + x] === 1;
      expect(at(f.exit.x, f.exit.y), `exit d${f.depth}`).toBe(true);
      for (const s of f.stories ?? []) for (const p of s.props) expect(at(Math.round(p.x), Math.round(p.y)), `${s.id} d${f.depth}`).toBe(true);
      const lm = f.landmark;
      if (!lm) continue;
      // the same floor with the landmark's solid cells opened up again
      const stamp = new Set<number>();
      lm.rows.forEach((row, j) => [...row].forEach((ch, i) => 'XCG*B'.includes(ch) && stamp.add((lm.y + j) * f.width + lm.x + i)));
      const open = { ...f, tiles: f.tiles.map((t, i) => (stamp.has(i) ? { ...t, type: TileType.Floor } : t)) };
      const before = floodMask(open, f.entrance.x, f.entrance.y);
      for (let i = 0; i < before.length; i++) if (before[i] && !stamp.has(i)) expect(m[i], `tile ${i} cut off by ${lm.id} d${f.depth}`).toBe(1);
    }
  });

  it('a landmark stands in its own room with a walkable ring round its body, away from doorways', () => {
    let seen = 0;
    for (const f of floors) {
      const lm = f.landmark;
      if (!lm) continue;
      seen++;
      const room = f.rooms[lm.roomId];
      expect(room.landmark).toBe(lm.id);
      expect(LANDMARKS.find((l) => l.id === lm.id)?.region).toBe(f.region);
      lm.rows.forEach((row, j) =>
        [...row].forEach((ch, i) => {
          const t = f.tiles[(lm.y + j) * f.width + lm.x + i];
          expect(t.roomId).toBe(room.id);
          if (ch === 'X') expect(t.type).toBe(TileType.Statue);
          if (ch === 'C') expect(t.type).toBe(TileType.Chasm);
          if (ch === '~') expect(t.type).toBe(TileType.Water);
          if (ch === 'X' || ch === 'C' || ch === 'G') {
            for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
              const n = f.tiles[(lm.y + j + dy) * f.width + lm.x + i + dx];
              expect(n.type === TileType.DoorClosed || n.type === TileType.DoorOpen, 'body beside a door').toBe(false);
            }
          }
        })
      );
    }
    expect(seen).toBeGreaterThan(floors.length * 0.2);
  });

  it('scene props sit on plain ground: never a wall, a door, the stairs, a chest or a shrine; rewards are real items', () => {
    let scenes = 0;
    for (const f of floors) {
      for (const s of f.stories ?? []) {
        scenes++;
        expect(f.rooms[s.roomId].story).toBe(s.id);
        for (const p of s.props) {
          const x = Math.round(p.x);
          const y = Math.round(p.y);
          const t = f.tiles[y * f.width + x];
          expect([TileType.Floor, TileType.Grass, TileType.Embers], `${s.id} on ${t.type}`).toContain(t.type);
          expect(t.roomId).toBe(s.roomId);
          expect(f.chests.some((c) => c.x === x && c.y === y)).toBe(false);
          expect((f.shrines ?? []).some((c) => c.x === x && c.y === y)).toBe(false);
        }
        if (s.lead) expect(f.tiles[s.lead.y * f.width + s.lead.x].type).toBe(TileType.DoorSecret);
      }
      // never two of the same scene on one floor, never a scene in the landmark's room
      const ids = (f.stories ?? []).map((s) => s.id);
      expect(new Set(ids).size).toBe(ids.length);
      if (f.landmark) expect((f.stories ?? []).some((s) => s.roomId === f.landmark!.roomId)).toBe(false);
    }
    expect(scenes).toBeGreaterThan(floors.length * 0.5);
  });

  it('every landmark and every scene turns up somewhere in a sample of runs', () => {
    const big = [...floors, ...sample(30).slice(floors.length)];
    const lms = new Set(big.map((f) => f.landmark?.id).filter(Boolean));
    const sts = new Set(big.flatMap((f) => (f.stories ?? []).map((s) => s.id)));
    for (const l of LANDMARKS) expect(lms.has(l.id), l.id).toBe(true);
    for (const s of [...STORY_SCENES, ...LATE_SCENES]) expect(sts.has(s.id), s.id).toBe(true);
    // every region gets at least one landmark kind and three scene kinds
    for (const r of REGIONS) {
      expect(big.some((f) => f.region === r && f.landmark), r).toBe(true);
      expect(new Set(big.filter((f) => f.region === r).flatMap((f) => (f.stories ?? []).map((s) => s.id))).size, r).toBeGreaterThanOrEqual(3);
    }
  }, 90_000);
});

// ---- triggers -------------------------------------------------------------------------------------------------

function worldCtx(floor: DungeonFloor, heroes: Hero[]): { ctx: WorldCtx; events: SimEvent[]; logs: string[] } {
  const bus = new EventBus();
  const events: SimEvent[] = [];
  const logs: string[] = [];
  bus.subscribe((e) => events.push(e));
  return { ctx: { floor, events: bus, log: (t) => logs.push(t), heroes: () => heroes }, events, logs };
}

function findFloor(pred: (f: DungeonFloor) => boolean): DungeonFloor {
  for (let s = 0; s < 400; s++) for (let d = 2; d <= 24; d++) {
    if (isBossDepth(d)) continue;
    const f = floorAt(d, 9000 + s * 17 + d);
    if (pred(f)) return f;
  }
  throw new Error('no floor found');
}

const heroAt = (x: number, y: number, fuel = 300): Hero => ({ id: 'h1', x, y, torchFuel: fuel } as unknown as Hero);

describe('world triggers (shared by solo and co-op)', () => {
  it('a landmark is noticed once, when it comes into view, with its journal entry and the camera cue', () => {
    const f = findFloor((x) => !!x.landmark);
    const lm = f.landmark!;
    const { ctx, events, logs } = worldCtx(f, [heroAt(lm.x, lm.y)]);
    noticeWorld(ctx);
    expect(events.filter((e) => e.type === 'discovery')).toHaveLength(0);
    f.tiles[lm.y * f.width + lm.x].visible = true;
    noticeWorld(ctx);
    noticeWorld(ctx);
    const found = events.filter((e) => e.type === 'discovery');
    expect(found).toHaveLength(1);
    expect(found[0]).toMatchObject({ entry: LANDMARKS.find((l) => l.id === lm.id)!.entry, landmark: lm.id });
    expect(lm.found).toBe(true);
    expect(logs.some((l) => l.includes(LANDMARKS.find((d) => d.id === lm.id)!.name))).toBe(true);
  });

  it('a scene is read only when its middle is in sight and someone is near; a lead marks the hidden stash', () => {
    const f = findFloor((x) => (x.stories ?? []).some((s) => !!s.lead));
    const s = f.stories!.find((q) => !!q.lead)!;
    const far = worldCtx(f, [heroAt(s.x + 20, s.y + 20)]);
    f.tiles[s.y * f.width + s.x].visible = true;
    noticeWorld(far.ctx);
    expect(s.found).toBe(false);
    const near = worldCtx(f, [heroAt(s.x + 2, s.y)]);
    noticeWorld(near.ctx);
    expect(s.found).toBe(true);
    expect(near.events.find((e) => e.type === 'discovery')).toMatchObject({ entry: [...STORY_SCENES, ...LATE_SCENES].find((d) => d.id === s.id)!.entry });
    expect(f.mapNotes?.some((n) => n.x === s.lead!.x && n.y === s.lead!.y)).toBe(true);
    expect(f.tiles[s.lead!.y * f.width + s.lead!.x].explored).toBe(true);
    // the seam is marked, not opened: it still has to be searched for
    expect(f.tiles[s.lead!.y * f.width + s.lead!.x].type).toBe(TileType.DoorSecret);
  });

  it('the guttering chamber snuffs its flames and the hero\'s torch once, the first time anyone walks in', () => {
    const f = findFloor((x) => !!x.guttering);
    const g = f.guttering!;
    const room = f.rooms[g.roomId];
    for (const sc of f.sconces ?? []) if (sc.roomId === g.roomId) sc.lit = true;
    let inside = { x: 0, y: 0 };
    for (let y = room.y; y < room.y + room.h; y++) for (let x = room.x; x < room.x + room.w; x++) if (f.tiles[y * f.width + x].roomId === g.roomId) inside = { x, y };
    const hero = heroAt(inside.x, inside.y, 300);
    const { ctx, events } = worldCtx(f, [hero]);
    noticeWorld(ctx);
    expect(g.done).toBe(true);
    expect((f.sconces ?? []).filter((sc) => sc.roomId === g.roomId).every((sc) => !sc.lit)).toBe(true);
    expect(hero.torchFuel).toBe(300 - GUTTER_FUEL);
    expect(room.dark).toBe(true);
    noticeWorld(ctx);
    expect(hero.torchFuel).toBe(300 - GUTTER_FUEL);
    expect(events.filter((e) => e.type === 'discovery' && e.entry === 'event_cold_breath')).toHaveLength(1);
    // never below one: a gutter never puts the torch out by itself
    const f2 = findFloor((x) => !!x.guttering && x !== f);
    const r2 = f2.rooms[f2.guttering!.roomId];
    let p2 = { x: 0, y: 0 };
    for (let y = r2.y; y < r2.y + r2.h; y++) for (let x = r2.x; x < r2.x + r2.w; x++) if (f2.tiles[y * f2.width + x].roomId === r2.id) p2 = { x, y };
    const weak = heroAt(p2.x, p2.y, 10);
    noticeWorld(worldCtx(f2, [weak]).ctx);
    expect(weak.torchFuel).toBe(1);
  });

  it('a vigil lamp asks first, then takes part of the flame and shows every secret on the floor; a dying torch is kindled instead', () => {
    const f = findFloor((x) => (x.sconces ?? []).some((s) => s.vigil) && x.tiles.some((t) => t.type === TileType.DoorSecret));
    const lamp = f.sconces!.find((s) => s.vigil)!;
    const hero = heroAt(lamp.fx, lamp.fy, 300);
    const { ctx, events } = worldCtx(f, [hero]);
    expect(bumpVigilLamp(ctx, lamp, hero, 'You')).toBe(true);
    expect(lamp.lit).toBe(false);
    expect(hero.torchFuel).toBe(300);
    expect(bumpVigilLamp(ctx, lamp, hero, 'You')).toBe(true);
    expect(lamp.lit).toBe(true);
    expect(hero.torchFuel).toBe(300 - VIGIL_FUEL);
    expect(f.tiles.some((t) => t.type === TileType.DoorSecret || t.type === TileType.TrapHidden)).toBe(false);
    expect(events.some((e) => e.type === 'discovery' && e.entry === 'event_vigil_lamp')).toBe(true);
    // a lit lamp is an ordinary sconce again
    expect(bumpVigilLamp(ctx, lamp, hero, 'You')).toBe(false);
    // a hero with too little flame to share is never stuck at one: the lamp hands over to the ordinary kindling
    const g = findFloor((x) => (x.sconces ?? []).some((s) => s.vigil));
    const other = g.sconces!.find((s) => s.vigil)!;
    const poor = heroAt(other.fx, other.fy, VIGIL_FUEL + 5);
    const w = worldCtx(g, [poor]);
    expect(bumpVigilLamp(w.ctx, other, poor, 'Ann')).toBe(false);
    expect(other.vigil).toBe(false);
    expect(poor.torchFuel).toBe(VIGIL_FUEL + 5);
  });
  it('the solo engine kindles a dying torch at a vigil lamp in one bump', () => {
    let eng!: GameEngine;
    let lamp: NonNullable<DungeonFloor['sconces']>[number] | undefined;
    for (let n = 0; n < 12 && !lamp; n++) {
      eng = new GameEngine({ seed: `VIGIL-LOW-${n}`, difficulty: 'normal', heroClass: 'warrior', maxDepth: 25 });
      for (let d = 2; d <= 12 && !lamp; d++) {
        eng.debugJumpFloor(d);
        lamp = eng.getFloor().sconces?.find((s) => s.vigil && !s.lit);
      }
    }
    expect(lamp).toBeTruthy();
    const hero = eng.state.hero;
    eng.debugClearEnemies();
    hero.x = lamp!.fx;
    hero.y = lamp!.fy;
    hero.torchFuel = 10;
    eng.moveOrAct(lamp!.x - hero.x, lamp!.y - hero.y);
    expect(lamp!.lit).toBe(true);
    expect(hero.torchFuel).toBeGreaterThan(10);
  });

  it("a guardian's fall relights the floor and opens its entry", () => {
    const f = floorAt(3, 4242);
    for (const sc of f.sconces ?? []) sc.lit = false;
    const { ctx, events, logs } = worldCtx(f, []);
    afterBossSlain(ctx, { kind: 'mire_sovereign', x: 3, y: 4 } as never);
    expect((f.sconces ?? []).every((s) => s.lit)).toBe(true);
    expect(events.some((e) => e.type === 'discovery' && e.entry === 'boss_mire_sovereign')).toBe(true);
    // the guardian's last words, then the aftermath (content expansion: defeat sequence)
    // ...and what it changed for someone who lives there (#2685)
    expect(logs.length).toBe(3);
    expect(logs[2]).toContain('Diver Kell');
    expect(logs[0]).toContain('cistern drains');
  });

  it('solo: walking about on a real floor notices the landmark through the engine, once', () => {
    for (let s = 0; s < 60; s++) {
      const eng = new GameEngine({ seed: `WORLD-${s}`, difficulty: 'normal', heroClass: 'warrior', maxDepth: 25 });
      eng.skipStartBoon();
      const f = eng.getFloor();
      if (!f.landmark) continue;
      const events: SimEvent[] = [];
      eng.events.subscribe((e) => events.push(e));
      eng.debugRevealFloor();
      for (const t of f.tiles) t.visible = true;
      // any step runs the shared per-step checks
      const h = eng.state.hero;
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) if (eng.moveOrAct(dx, dy)) break;
      expect(h).toBeTruthy();
      expect(events.filter((e) => e.type === 'discovery' && e.landmark === f.landmark!.id)).toHaveLength(1);
      return;
    }
    throw new Error('no seed with a floor-1 landmark');
  });
});

describe('the people of the descent', () => {
  it('every quest-giver has a voice and a journal entry; every explorer has a plea', () => {
    const names = ['Drowned Lamplighter', 'Sluice Warden', 'Exiled Rodwright', "Turnkey's Widow", 'Ogre Smith', 'Lost Cartographer', 'Grinning Broker', 'Ashen Fencing Master'];
    for (const n of names) {
      expect(QUEST_VOICES[n], n).toBeTruthy();
      expect(NPC_ENTRY[n], n).toBeTruthy();
      for (const k of QUEST_VOICES[n].knows) expect(JOURNAL_ENTRIES.some((e) => e.id === k.entry), k.entry).toBe(true);
    }
    for (const n of ['Wounded Cartwright', 'Bleeding Sellsword', 'Lost Novice', 'Limping Scout', 'Hurt Lampwright']) expect(EXPLORER_PLEAS[n], n).toBeTruthy();
  });

  it('what they say depends on the moment: hurt first, then a failing torch, then the news', () => {
    const v = QUEST_VOICES['Ogre Smith'];
    expect(npcRemark(v, { torchFuel: 300, hpRatio: 0.2, bossDown: true })).toBe(v.remarks.hurt);
    expect(npcRemark(v, { torchFuel: 40, hpRatio: 0.9, bossDown: true })).toBe(v.remarks.torchLow);
    expect(npcRemark(v, { torchFuel: 300, hpRatio: 0.9, bossDown: true })).toBe(v.remarks.bossDown);
    expect(npcRemark(v, { torchFuel: 300, hpRatio: 0.9, bossDown: false })).toBe(v.remarks.plain);
  });
});

describe('floor transitions', () => {
  it('co-op: the party entering a new region gets its title sequence, as solo does', () => {
    const e = new CoopEngine('WORLD', { seed: 'WORLD-COOP', difficulty: 'normal', maxPlayers: 4, maxDepth: 25, hardcore: false, lootMode: 'free_for_all', turnTimerSec: 0, isPublic: false, roomName: 'World' }, [{ playerId: 'p1', name: 'Ann', heroClass: 'warrior' }]);
    const events: SimEvent[] = [];
    e.events.subscribe((ev) => events.push(ev));
    const st = e.state as unknown as { currentDepth: number; floors: Record<number, DungeonFloor> };
    st.floors[5] = { ...st.floors[1], depth: 5, bossDefeated: true };
    st.currentDepth = 5;
    (e as unknown as { transitionPartyStairs: (d: 'down' | 'up') => void }).transitionPartyStairs('down');
    expect(st.currentDepth).toBe(6);
    expect(events.find((ev) => ev.type === 'region_enter')).toMatchObject({ region: 'prison', depth: 6, chapter: true });
    // and a floor inside a region does not
    events.length = 0;
    st.floors[6].bossDefeated = true;
    (e as unknown as { transitionPartyStairs: (d: 'down' | 'up') => void }).transitionPartyStairs('down');
    expect(events.some((ev) => ev.type === 'region_enter')).toBe(false);
  });

});
