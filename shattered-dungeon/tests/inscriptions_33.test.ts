import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import * as THREE from 'three';
import { describe, expect, it, vi } from 'vitest';
import { walkableFromEntrance } from '../src/core/actions/consumables';
import { CoopEngine } from '../src/core/coopEngine';
import { generateFloor } from '../src/core/dungeon';
import { GameEngine } from '../src/core/engine';
import { getTile, isPassable } from '../src/core/fov';
import { inscriptionDef, inscriptionHint, noticeInscription, readInscription } from '../src/core/inscriptions';
import { hashSeed } from '../src/core/rng';
import { TileType, type SimEvent } from '../src/core/types';
import { packStateTiles, unpackStateTiles } from '../src/core/wire';
import { INSCRIPTIONS, MYSTERIES } from '../src/core/worldLore';
import { occupiedTiles } from '../src/core/worldPlaces';
import { createInscriptionMesh } from '../src/render/models';
import { pickTallTile } from '../src/render/scene';
import { loadJournal, recordJournalEntry } from '../src/save/storage';
import { inspectNearbyTiles, searchRulesReference } from '../src/ui/accessibility';
import { JournalModal } from '../src/ui/Modals';

function solo(seed: number) {
  const e = new GameEngine({ seed: `RUNE-${seed}`, heroClass: 'warrior', difficulty: 'normal', maxDepth: 25 });
  e.skipStartBoon();
  e.debugClearEnemies();
  return e;
}

function approach(e: GameEngine) {
  const m = e.getFloor().inscription!, h = e.state.hero;
  for (const { x, y } of e.planPathTo(m.fx, m.fy)) {
    // Opening an ordinary door may take a turn before the hero steps through.
    for (let i = 0; i < 2 && (h.x !== x || h.y !== y); i++) expect(e.moveOrAct(x - h.x, y - h.y)).toBe(true);
  }
  expect(h).toMatchObject({ x: m.fx, y: m.fy });
  return () => e.moveOrAct(m.x - m.fx, m.y - m.fy);
}

describe('wall inscriptions (#33)', () => {
  it('explains both wall features in the searchable rules', () => {
    for (const term of ['relief', 'plaque', 'mural', 'codex']) {
      expect(searchRulesReference(term).some((r) => r.id === 'inscriptions')).toBe(true);
    }
  });

  it('links both records in each region to reachable, unobstructed walks beside real secrets', () => {
    const found = new Set<string>();
    for (const party of [1, 4]) for (const depth of [2, 7, 12, 17, 22]) for (let n = 0; n < 15; n++) {
      let id = 0;
      const f = generateFloor(depth, hashSeed(`RUNE-${n}|${depth}`), n % 2 ? 'normal' : 'hard', () => `i${id++}`, 25, false, party);
      const m = f.inscription;
      if (!m) continue;
      found.add(m.entry);
      expect(inscriptionDef(m).region).toBe(f.region);
      expect(m.read || m.seen).toBeFalsy();
      expect(getTile(f, m.x, m.y)?.type).toBe(TileType.Wall);
      expect(Math.abs(m.x - m.fx) + Math.abs(m.y - m.fy)).toBe(1);
      expect(getTile(f, m.doorX, m.doorY)?.type).toBe(TileType.DoorSecret);
      expect(Math.abs(m.doorX - m.searchX) + Math.abs(m.doorY - m.searchY)).toBe(1);
      expect([...f.torches, ...(f.sconces ?? []), f.wayside].some((s) => s?.x === m.x && s.y === m.y)).toBe(false);
      const dx = m.searchX - m.fx, dy = m.searchY - m.fy;
      const steps = Math.abs(dx) + Math.abs(dy);
      expect([2, 3, 4]).toContain(steps);
      expect(dx === 0 || dy === 0).toBe(true);
      const reachable = walkableFromEntrance(f), busy = occupiedTiles(f);
      for (let s = 0; s <= steps; s++) {
        const idx = (m.fy + s * Math.sign(dy)) * f.width + m.fx + s * Math.sign(dx);
        expect(reachable[idx]).toBe(1);
        expect(busy.has(idx)).toBe(false);
        expect(isPassable(f.tiles[idx].type)).toBe(true);
        expect(f.tiles[idx].type).not.toBe(TileType.Lava);
      }
    }
    expect(found).toEqual(new Set(INSCRIPTIONS.map((d) => d.id)));
    for (const d of INSCRIPTIONS) expect(MYSTERIES.some((m) => m.clues.includes(d.id)), d.id).toBe(true);
    expect(generateFloor(5, 80, 'normal', () => 'b').inscription).toBeUndefined();
    expect(generateFloor(2, 80, 'normal', () => 'c', 25, false, 4, [], { chambers: false }).inscription).toBeUndefined();
  }, 30_000);

  it('keeps a glimpse from behind, a hover or a wrong-side bump from granting the record', () => {
    const e = solo(3), floor = e.getFloor(), m = floor.inscription!;
    expect(e.inspectTile(m.x, m.y)).toBeNull();
    const log = vi.fn();
    const ctx = { floor, log, events: e.events };
    getTile(floor, m.x, m.y)!.visible = true;
    getTile(floor, m.fx, m.fy)!.visible = false;
    noticeInscription(ctx);
    expect(m.seen).toBeFalsy();
    expect(readInscription(ctx, { ...e.state.hero, x: 2 * m.x - m.fx, y: 2 * m.y - m.fy }, m.x, m.y)).toBe(false);
    expect(log).not.toHaveBeenCalled();
    approach(e);
    e.recomputeFOV();
    expect(e.state.log.filter((l) => l.text.includes('Stone relief ahead'))).toHaveLength(1);
    expect(e.inspectTile(m.x, m.y)?.title).toBe('Stone relief');
    expect(m.read).toBeFalsy();
  });

  it.each([[80, '2 steps south'], [95, '3 steps west'], [3, '4 steps north'], [67, '2 steps east']] as const)(
    'keeps one discovery on seed %i and leads the reader %s to a searchable door',
    (seed, direction) => {
      const e = solo(seed), f = e.getFloor(), m = f.inscription!;
      const def = inscriptionDef(m), read = approach(e);
      const events: SimEvent[] = [];
      e.events.subscribe((ev) => events.push(ev));
      f.mapNotes = [{ x: m.fx, y: m.fy, label: 'Leave this alone' }];
      expect(read()).toBe(true);
      const turn = e.state.turn;
      expect(read()).toBe(false);
      expect(e.state.turn).toBe(turn);
      expect(events.filter((ev) => ev.type === 'discovery' && ev.entry === m.entry)).toEqual([
        { type: 'discovery', entry: m.entry, readerId: e.state.hero.id, x: m.x, y: m.y },
      ]);
      expect(f.mapNotes[0].label).toBe('Leave this alone');
      expect(getTile(f, m.doorX, m.doorY)?.type).toBe(TileType.DoorSecret);
      expect(e.inspectTile(m.x, m.y)?.title).toBe(def.title);
      expect(inspectNearbyTiles(e.state, e).find((t) => t.x === m.x && t.y === m.y)?.summary).toContain(direction);
      const restored = GameEngine.fromState(e.exportState());
      const floor = restored.getFloor(), h = restored.state.hero;
      expect(floor.inscription).toEqual(m);
      expect(inscriptionHint(floor, m)).toContain(direction);
      for (let i = 0; i < Number(direction[0]); i++) {
        expect(restored.moveOrAct(Math.sign(m.searchX - m.fx), Math.sign(m.searchY - m.fy))).toBe(true);
      }
      expect(h).toMatchObject({ x: m.searchX, y: m.searchY });
      expect(restored.searchArea()).toBe(true);
      expect(getTile(floor, m.doorX, m.doorY)?.type).toBe(TileType.DoorClosed);
      expect(restored.inspectTile(m.x, m.y)?.detail).toContain('already been found');
    }
  );

  it('keeps history in the Codex across runs without carrying over a past floor’s directions', () => {
    const data = new Map<string, string>();
    vi.stubGlobal('localStorage', { getItem: (key: string) => data.get(key) ?? null, setItem: (key: string, value: string) => data.set(key, value) });
    try {
      const codex = (engine: GameEngine) => renderToStaticMarkup(React.createElement(JournalModal, {
        engine, history: [], achievements: [], openInscriptions: true, onClose() {},
      }));
      const e = solo(80), m = e.getFloor().inscription!;
      expect(codex(e)).not.toContain(inscriptionDef(m).title);
      e.events.subscribe((ev) => { if (ev.type === 'discovery') recordJournalEntry(ev.entry); });
      approach(e)();
      expect(recordJournalEntry(m.entry).isNew).toBe(false);
      expect(loadJournal().filter((id) => id === m.entry)).toHaveLength(1);
      expect(codex(e)).toContain('2 steps south');
      const next = codex(solo(3)); // same relief, different location, still unread here
      expect(next).toContain(inscriptionDef(m).text);
      expect(next).not.toContain('spd-inscription-clue');
      const old = e.exportState();
      delete old.floors[1].inscription;
      expect(codex(GameEngine.fromState(old))).toContain(inscriptionDef(m).title);
    } finally {
      vi.unstubAllGlobals();
    }
  });

  it('shares the discovery on the co-op wire and lets a second player find the secret', () => {
    const e = new CoopEngine('PAIR', {
      seed: 'RUNE-0', difficulty: 'normal', maxPlayers: 4, maxDepth: 25, hardcore: false,
      lootMode: 'free_for_all', turnTimerSec: 0, isPublic: false, roomName: 'Wall',
    }, [{ playerId: 'a', name: 'Ada', heroClass: 'warrior' }, { playerId: 'b', name: 'Bea', heroClass: 'mage' }]);
    const f = e.getFloor(), m = f.inscription!, events: SimEvent[] = [];
    f.enemies = [];
    Object.assign(e.state.heroes.a, { x: m.fx, y: m.fy });
    Object.assign(e.state.heroes.b, { x: m.searchX, y: m.searchY });
    e.recomputeAllFOV();
    e.updateTurnMode();
    e.events.subscribe((ev) => events.push(ev));
    expect(e.handlePlayerCommand('a', { type: 'move', dx: m.x - m.fx, dy: m.y - m.fy }).ok).toBe(true);
    expect(events).toContainEqual({ type: 'discovery', entry: m.entry, x: m.x, y: m.y, readerId: 'a' });
    const packet = packStateTiles(e.exportState());
    unpackStateTiles(packet);
    const mirror = packet.floors[1];
    expect(mirror.inscription).toMatchObject({ ...m, seen: true, read: true });
    expect(getTile(mirror, m.doorX, m.doorY)?.type).toBe(TileType.DoorSecret);
    expect(e.handlePlayerCommand('b', { type: 'search' }).ok).toBe(true);
    expect(getTile(f, m.doorX, m.doorY)?.type).toBe(TileType.DoorClosed);
  });

  it('mounts each sigil on the wall and picks its visible face without intercepting closer targets', () => {
    for (const def of INSCRIPTIONS) {
      const model = createInscriptionMesh(def, false, 0, 1);
      const bounds = new THREE.Box3().setFromObject(model);
      expect(bounds.max.y).toBeLessThan(1.08);
      expect(bounds.max.z).toBeGreaterThan(0.6);
      expect(bounds.min.z).toBeGreaterThan(0.45);
      expect(model.children[0].children.length).toBeLessThanOrEqual(3);
    }
    for (const seed of [80, 95]) {
      const f = solo(seed).getFloor(), m = f.inscription!;
      // Look down at the face from above the next tile, which can hold a crate.
      const dir = new THREE.Vector3(m.x - m.fx, -1, m.y - m.fy).normalize();
      const origin = new THREE.Vector3(m.x, 0, m.y).addScaledVector(dir, -3);
      const wall = [{ x: m.x, y: m.y, h: 1.12 }];
      const front = { x: m.fx, y: m.fy };
      expect(pickTallTile(f, origin, dir, [], wall)).toEqual({ x: m.x, y: m.y });
      expect(pickTallTile(f, origin, dir, [{ ...front, hp: 3 }], wall)).toEqual(front);
      // When the wall lowers, the same ray clears the carving and hits ordinary masonry.
      expect(pickTallTile(f, origin, dir, [], [{ ...wall[0], h: 0.25 }])).toEqual(front);
      m.seen = false;
      expect(pickTallTile(f, origin, dir, [], wall)).toEqual(front);
    }
  });
});
