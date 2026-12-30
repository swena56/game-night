/**
 * Authoritative server-side visibility scrubber for competitive matches.
 *
 * Ensures that no competitive client (Crucible, Relic Rush, Hollow Hunt, The Last Flame,
 * or Race to the Depths) receives unexplored tile types, room IDs, hidden traps/doors,
 * unseen enemies/items, floor seeds, or unexplored secret/floor metadata over the wire.
 *
 * Co-op rooms, finished matches, and open spectators are returned untouched.
 */
import { isCompetitiveSettings, modeOf, teamOf } from '../src/core/competitive';
import type { CoopGameState } from '../src/core/coopTypes';
import { TileType, type DungeonFloor, type TileCell } from '../src/core/types';

function scrubTile(t: TileCell, vis: boolean, exp: boolean): TileCell {
  if (!exp) {
    return {
      type: TileType.Void,
      visible: false,
      explored: false,
      fire: 0,
      toxicGas: 0,
      paralyticGas: 0,
      variant: 0,
      roomId: -1,
    };
  }
  const maskedType =
    t.type === TileType.DoorSecret
      ? TileType.Wall
      : t.type === TileType.TrapHidden
        ? TileType.Floor
        : t.type;
  const maskedTrap = t.type === TileType.TrapHidden ? undefined : t.trap;
  if (vis) {
    if (t.visible === vis && t.explored === exp && maskedType === t.type && maskedTrap === t.trap) return t;
    return { ...t, type: maskedType, trap: maskedTrap, visible: vis, explored: exp };
  }
  return {
    ...t,
    type: maskedType,
    trap: maskedTrap,
    visible: false,
    explored: true,
    fire: 0,
    toxicGas: 0,
    paralyticGas: 0,
    steam: undefined,
    trail: undefined,
  };
}

function scrubFloor(
  floor: DungeonFloor,
  vision: Set<number>,
  explored: Set<number>,
  isRace: boolean
): DungeonFloor {
  const at = (x: number, y: number) => y * floor.width + x;
  const isKnownXY = (x: number, y: number) => {
    if (!Number.isInteger(x) || !Number.isInteger(y) || x < 0 || y < 0 || x >= floor.width || y >= floor.height) {
      return false;
    }
    const idx = at(x, y);
    return vision.has(idx) || explored.has(idx);
  };
  const isVisibleXY = (x: number, y: number) => {
    if (!Number.isInteger(x) || !Number.isInteger(y) || x < 0 || y < 0 || x >= floor.width || y >= floor.height) {
      return false;
    }
    return vision.has(at(x, y));
  };

  const tiles = floor.tiles.map((t, i) => scrubTile(t, vision.has(i), vision.has(i) || explored.has(i)));
  const knownRoomIds = new Set<number>();
  for (let i = 0; i < tiles.length; i++) {
    if (tiles[i].explored && tiles[i].roomId >= 0) knownRoomIds.add(tiles[i].roomId);
  }

  const exitKnown = isKnownXY(floor.exit.x, floor.exit.y) || Boolean(floor.exitSensed);
  const perilousKnown = floor.perilousStairs ? isKnownXY(floor.perilousStairs.x, floor.perilousStairs.y) : false;
  const merchantKnown = Boolean(floor.merchant && floor.merchant.slots.some((s) => isKnownXY(s.x, s.y)));

  return {
    ...floor,
    seed: 0,
    flameDist: undefined,
    tiles,
    rooms: floor.rooms.filter((r) => knownRoomIds.has(r.id)),
    exit: exitKnown ? floor.exit : { x: -1, y: -1 },
    perilousStairs: perilousKnown ? floor.perilousStairs : undefined,
    descents: floor.descents?.filter((d) => isKnownXY(d.x, d.y)),
    enemies: floor.enemies.filter((e) => isVisibleXY(e.x, e.y)),
    groundItems: floor.groundItems.filter((g) => isKnownXY(g.x, g.y)),
    chests: floor.chests.filter((c) => isKnownXY(c.x, c.y)),
    shopItems: merchantKnown ? floor.shopItems : floor.shopItems.filter((s) => isKnownXY(s.x, s.y)),
    buyback: merchantKnown ? floor.buyback : undefined,
    shrines: floor.shrines?.filter((s) => isKnownXY(s.x, s.y)),
    barrels: floor.barrels?.filter((b) => isKnownXY(b.x, b.y)),
    torches: floor.torches.filter((t) => isKnownXY(t.x, t.y)),
    sconces: floor.sconces?.filter((s) => isKnownXY(s.fx, s.fy) || isKnownXY(s.x, s.y)),
    flares: floor.flares?.filter((f) => isKnownXY(f.x, f.y)),
    puddles: floor.puddles?.filter((p) => vision.has(p.i) || explored.has(p.i)),
    trailIdx: floor.trailIdx?.filter((i) => vision.has(i)),
    crackingBridges: floor.crackingBridges?.filter((b) => isKnownXY(b.x, b.y)),
    treasuries: floor.treasuries?.filter((tr) => isKnownXY(tr.gateX, tr.gateY) || knownRoomIds.has(tr.roomId)),
    stations: floor.stations?.filter((st) => isKnownXY(st.x, st.y)),
    weakWalls: floor.weakWalls?.filter((w) => w.seen || isKnownXY(w.x, w.y)),
    campfires: floor.campfires?.filter((c) => isKnownXY(c.x, c.y)),
    echoRooms: floor.echoRooms?.filter((e) => knownRoomIds.has(e.roomId)),
    rituals: floor.rituals?.filter((r) => isKnownXY(r.x, r.y) || knownRoomIds.has(r.roomId)),
    stories: floor.stories?.filter((s) => isKnownXY(s.x, s.y)),
    mapNotes: floor.mapNotes?.filter((n) => isKnownXY(n.x, n.y)),
    mimicDisguises: floor.mimicDisguises?.filter((m) => isKnownXY(m.x, m.y)),
    ambushes: floor.ambushes?.filter((a) => a.sprung || a.clued || knownRoomIds.has(a.roomId)),
    encounters: floor.encounters?.filter((e) => e.clued || knownRoomIds.has(e.roomId)),
    vignettes: floor.vignettes?.filter((v) => v.clued || isKnownXY(v.x, v.y)),
    challengeRooms: floor.challengeRooms?.filter(
      (c) => knownRoomIds.has(c.roomId) || Boolean(c.doorCoords?.some((d) => isKnownXY(d.x, d.y)))
    ),
    puzzles: floor.puzzles?.filter((p) => knownRoomIds.has(p.roomId)),
    questNpc: floor.questNpc && isKnownXY(floor.questNpc.x, floor.questNpc.y) ? floor.questNpc : undefined,
    merchant: merchantKnown ? floor.merchant : undefined,
    explorer: floor.explorer && isKnownXY(floor.explorer.x, floor.explorer.y) ? floor.explorer : undefined,
    landmark: floor.landmark && knownRoomIds.has(floor.landmark.roomId) ? floor.landmark : undefined,
    wayside: floor.wayside && isKnownXY(floor.wayside.x, floor.wayside.y) ? floor.wayside : undefined,
    inscription: floor.inscription && isKnownXY(floor.inscription.x, floor.inscription.y) ? floor.inscription : undefined,
    branchStairs: floor.branchStairs && isKnownXY(floor.branchStairs.x, floor.branchStairs.y) ? floor.branchStairs : undefined,
    transitionRoom: floor.transitionRoom && knownRoomIds.has(floor.transitionRoom.roomId) ? floor.transitionRoom : undefined,
    chamber: floor.chamber && (floor.chamber.entered || isKnownXY(floor.chamber.door.x, floor.chamber.door.y)) ? floor.chamber : undefined,
    guttering: floor.guttering && knownRoomIds.has(floor.guttering.roomId) ? floor.guttering : undefined,
    legacy: floor.legacy && isKnownXY(floor.legacy.x, floor.legacy.y) ? floor.legacy : undefined,
    shortcut: floor.shortcut && (floor.shortcut.seen || isKnownXY(floor.shortcut.x, floor.shortcut.y)) ? floor.shortcut : undefined,
    breathing: floor.breathing && (floor.breathing.seen || knownRoomIds.has(floor.breathing.roomId)) ? floor.breathing : undefined,
    power: floor.power && knownRoomIds.has(floor.power.roomId) ? floor.power : undefined,
    twin:
      floor.twin &&
      (isKnownXY(floor.twin.a.x, floor.twin.a.y) || isKnownXY(floor.twin.b.x, floor.twin.b.y))
        ? floor.twin
        : undefined,
    spectral: floor.spectral?.filter((m) => m.read || isVisibleXY(m.x, m.y)),
    situation: floor.situation && (floor.situation.clued || knownRoomIds.has(floor.situation.roomId)) ? floor.situation : undefined,
    sleepers: floor.sleepers && (floor.sleepers.clued || knownRoomIds.has(floor.sleepers.roomId)) ? { ...floor.sleepers, quiet: undefined } : undefined,
    guardPost: floor.guardPost && (floor.guardPost.clued || knownRoomIds.has(floor.guardPost.roomId)) ? { ...floor.guardPost, guards: undefined } : undefined,
    hollow: undefined,
    ties: undefined,
    plan: undefined,
    works: undefined,
    odd: undefined,
    signs: isRace ? floor.signs?.filter((s) => s.read || s.hinted || isKnownXY(s.x, s.y)) : undefined,
    echoes: isRace ? floor.echoes?.filter((e) => e.seen || knownRoomIds.has(e.roomId)) : undefined,
    strange: isRace && floor.strange && (floor.strange.found || knownRoomIds.has(floor.strange.roomId)) ? floor.strange : undefined,
    veiled:
      isRace && floor.veiled && (floor.veiled.seen || floor.veiled.hinted || isKnownXY(floor.veiled.fx, floor.veiled.fy))
        ? floor.veiled
        : undefined,
    ways: isRace ? floor.ways?.filter((w) => w.seen || w.open || isKnownXY(w.fx, w.fy)) : undefined,
    meeting:
      isRace && floor.meeting && (floor.meeting.found || isKnownXY(floor.meeting.x, floor.meeting.y))
        ? floor.meeting
        : undefined,
  };
}

/**
 * Scrub unexplored terrain, hidden traps/doors, unseen enemies/items, and unexplored
 * floor secrets from an outgoing competitive state packet before wire packing.
 */
export function sanitizeCompetitiveState(state: CoopGameState, playerId: string | undefined): CoopGameState {
  if (!isCompetitiveSettings(state.settings) || !state.match) return state;
  if (state.match.winnerTeam !== null) return state;

  const viewerHero = playerId ? state.heroes[playerId] : undefined;
  if (!viewerHero) {
    if (state.settings.comp?.spectate === 'open') return state;
    return {
      ...state,
      rngState: 0,
      floors: {},
      heroes: {},
      heroOrder: [],
      visibleByHero: {},
      intents: {},
      scheduler: [],
      eligibleHeroIds: [],
      log: [],
      alerts: [],
      orders: [],
      diagnostics: [],
      sharedGold: 0,
      sharedKeys: {},
      partyObjective: null,
      bounty: null,
      pityDry: undefined,
      rush: undefined,
    };
  }

  const mode = modeOf(state.settings);
  const isRace = mode === 'race';
  const team = teamOf(viewerHero);
  const floors: Record<number, DungeonFloor> = {};

  for (const [depthKey, floor] of Object.entries(state.floors ?? {})) {
    const depth = Number(depthKey);
    const vision = new Set<number>();
    for (const [hid, vis] of Object.entries(state.visibleByHero ?? {})) {
      const h = state.heroes[hid];
      if (!h || h.dead || h.eliminated) continue;
      if (isRace || teamOf(h) === team) {
        for (const i of vis) vision.add(i);
      }
    }

    const explored = new Set<number>();
    const teamExplored = state.match.explored?.[team]?.[depth];
    if (Array.isArray(teamExplored)) {
      for (const i of teamExplored) explored.add(i);
    } else {
      // Race to the Depths lanes track exploration directly on the team's own floor tiles.
      for (let i = 0; i < floor.tiles.length; i++) {
        if (floor.tiles[i].explored) explored.add(i);
      }
    }
    for (const i of vision) explored.add(i);

    floors[depth] = scrubFloor(floor, vision, explored, isRace);
  }

  return {
    ...state,
    rngState: 0,
    diagnostics: [],
    pityDry: undefined,
    floors,
  };
}
