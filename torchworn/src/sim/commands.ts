/**
 * What a player can do, as data: one name and its arguments per engine call. Agents, recordings and replays all speak it.
 *
 * The rules stay in the engine: a command is only checked here for being one a player has, with arguments of the right
 * shape. Whether it is allowed right now is for the engine to say (it returns false, and nothing happens). Nothing in
 * this file knows about time, animation or the screen.
 */
import { isWearable, SLOTS, workingArtifacts } from '../core/equipment';
import type { GameEngine } from '../core/engine';
import { meetingDef } from '../core/meetings';
import { chebyshev, getTile, isPassable } from '../core/fov';
import { TileType, type Item } from '../core/types';

type Arg = 'id' | 'int' | 'step' | 'flag' | 'any';
/** A trailing '?' marks an argument that can be left out. */
type Spec = readonly (Arg | `${Arg}?`)[];

/** Every engine call a player can make through the screen. Anything else in a recording is a bug or a cheat. */
export const PLAYER_COMMANDS = {
  moveOrAct: ['step', 'step'], waitTurn: [], searchArea: [], useStairs: [], fallIntoChasm: [], escapeHazard: [], brace: [],
  kickAt: ['int', 'int'], closeDoor: [], toggleDoorAjar: ['int', 'int'],
  restUntilHealed: ['int?'], restUntilReady: ['any?', 'int?'],
  setTorchStance: ['id'], tossFlare: ['int', 'int'], toggleSneak: [], activateCloak: [], drinkDewVial: [],
  useItem: ['id', 'id?'], zapItem: ['id', 'int', 'int'], throwItem: ['id', 'int', 'int'], equipItem: ['id', 'id?'],
  unequipSlot: ['id'], dropItem: ['id', 'flag?'], renderFood: ['id'], imbueStaff: ['id'], socketRuneOnItem: ['id', 'id'],
  pickupGroundItem: ['id?'], useGroundItem: ['id', 'id?'], salvageGroundItem: ['id'], swapGroundItem: ['id', 'id', 'id?'],
  setItemMark: ['id', 'id', 'flag'], setItemNote: ['id', 'any'], recordPartialClue: ['id', 'any'], setAutoSalvage: ['any'], setAutoPickup: ['any'], setQuickslot: ['int', 'any'],
  saveLoadout: ['any', 'any?'], quickSwapLoadout: ['any?'],
  useWeaponArt: ['int', 'int'], useDuelistAbility: ['int', 'int'],
  buyShopItem: ['int', 'id?', 'id?'], useShopService: ['any'], sellInventoryItem: ['id'], sellItem: ['id'], sellItems: ['any', 'flag?'],
  buyBackItem: ['id'], salvageItems: ['any'], haggleShop: [], gambleCurioChest: ['any'],
  brewRecipe: ['id'], craftReinforceWithScrap: ['id'], craftRerollAffixes: ['id'], activateStation: ['id?'], stepPastStation: ['id'], tradeAtCampfire: ['id?'],
  acceptChallenge: ['id'], activateShrine: ['id', 'flag?'], answerMeeting: ['id'], interactQuestNpc: ['id?'], claimBranchRelic: [],
  spendTalentPoint: ['id'], chooseLevelUpTalent: ['id'], chooseSubclass: ['id'], chooseStartBoon: ['id'], skipStartBoon: [],
  chooseRelic: ['any', 'id?'], choosePrep: ['any'], chooseEdge: ['id', 'id'], declineEdge: [], pickRushDraft: ['id'],
  claimAmuletVictory: ['id?'], beginAmuletAscent: [], continueEndless: [], continueEndlessRush: [], chooseAbyssalCache: ['id'],
} as const satisfies Record<string, Spec>;

export type CommandName = keyof typeof PLAYER_COMMANDS;
export interface Command { m: CommandName; a: unknown[] }

export const cmd = (m: CommandName, ...a: unknown[]): Command => ({ m, a });

export function isPlayerCommand(name: string): name is CommandName {
  return Object.prototype.hasOwnProperty.call(PLAYER_COMMANDS, name);
}

function argOk(kind: string, v: unknown): boolean {
  switch (kind) {
    case 'id': return typeof v === 'string';
    case 'int': return Number.isInteger(v);
    case 'step': return v === -1 || v === 0 || v === 1;
    case 'flag': return typeof v === 'boolean';
    default: return true;
  }
}

/** Why a command is malformed, or null. Being well formed doesn't make it allowed: the engine decides that. */
export function commandError(c: { m: string; a: unknown[] }): string | null {
  if (!isPlayerCommand(c.m)) return `${c.m} is not something a player can do`;
  const spec: Spec = PLAYER_COMMANDS[c.m];
  if (c.a.length > spec.length) return `${c.m}: ${c.a.length} arguments, at most ${spec.length}`;
  for (let i = 0; i < spec.length; i++) {
    const optional = spec[i].endsWith('?');
    const v = c.a[i];
    if (v === undefined) {
      if (optional) continue;
      return `${c.m}: argument ${i + 1} is missing`;
    }
    if (!argOk(spec[i].replace('?', ''), v)) return `${c.m}: argument ${i + 1} is ${JSON.stringify(v)}, not ${spec[i]}`;
  }
  return null;
}

export interface Outcome {
  /** The engine did something. Calls that return nothing count when the turn, floor or status moved. */
  ok: boolean;
  /** Turns it took. */
  turns: number;
  result: unknown;
}

/** Run one command through the engine's own rules. Throws on a malformed one: that is a fault in the agent. */
export function execute(eng: GameEngine, c: Command): Outcome {
  const bad = commandError(c);
  if (bad) throw new Error(`Bad command: ${bad}`);
  return executeRaw(eng, c);
}

/** The same without the shape check, for an agent that means to send nonsense. */
export function executeRaw(eng: GameEngine, c: { m: string; a: unknown[] }): Outcome {
  if (!isPlayerCommand(c.m)) throw new Error(`Bad command: ${c.m} is not something a player can do`);
  const turn = eng.state.turn;
  const result = (eng as unknown as Record<string, (...a: unknown[]) => unknown>)[c.m](...c.a);
  const turns = eng.state.turn - turn;
  const said = result && typeof result === 'object' && 'ok' in result ? Boolean((result as { ok: unknown }).ok)
    : typeof result === 'boolean' ? result
      : typeof result === 'number' ? result > 0
        : result === null ? false : true;
  return { ok: said, turns, result };
}

const DIRS = [[0, -1], [1, 0], [0, 1], [-1, 0], [1, -1], [1, 1], [-1, 1], [-1, -1]] as const;
const TARGETED = new Set(['wand']);

/**
 * Commands worth trying from here, read off what the player can see and carry. Not every one will be accepted, and it
 * isn't every possible one; it is what the random agent draws from, and it covers each kind of action.
 */
export function plausibleCommands(eng: GameEngine): Command[] {
  const out: Command[] = [];
  const s = eng.state;
  const h = s.hero;
  const floor = eng.getFloor();
  // a choice on the table comes first on the screen too
  if (s.boonOffer?.length) return s.boonOffer.map((id) => cmd('chooseStartBoon', id));
  if (h.relicOffer?.length) return [...h.relicOffer.map((id) => cmd('chooseRelic', id)), cmd('chooseRelic', '')];
  if (h.edgeOffer) return [...h.edgeOffer.options.map((e) => cmd('chooseEdge', h.edgeOffer!.itemId, e)), cmd('declineEdge')];
  if (h.pendingLevelUpChoices?.length) return h.pendingLevelUpChoices.map((c) => cmd('chooseLevelUpTalent', c.talentId));
  if (s.hasAmulet) return [cmd('claimAmuletVictory')];

  for (const [dx, dy] of DIRS) {
    const t = getTile(floor, h.x + dx, h.y + dy);
    if (t && (isPassable(t.type, false) || t.type === TileType.DoorLocked || floor.chests.some((c) => c.x === h.x + dx && c.y === h.y + dy))) out.push(cmd('moveOrAct', dx, dy));
  }
  out.push(cmd('waitTurn'), cmd('searchArea'), cmd('brace'));
  if (getTile(floor, h.x, h.y)?.type === TileType.StairsDown) out.push(cmd('useStairs'));
  for (const st of ['bright', 'low', 'doused']) if ((h.torchStance ?? 'bright') !== st) out.push(cmd('setTorchStance', st));
  if (eng.getClosableDoors().length) out.push(cmd('closeDoor'));
  const foes = eng.getVisibleEnemies().filter((e) => !e.isAlly && e.hp > 0);
  for (const e of foes) {
    if (chebyshev(h.x, h.y, e.x, e.y) <= 1) out.push(cmd('kickAt', e.x, e.y));
    if (h.weaponCharges > 0) out.push(cmd('useWeaponArt', e.x, e.y));
  }
  if (!foes.length) out.push(cmd('restUntilHealed', 40));
  const aim = foes[0];
  const use = (it: Item) => {
    if (TARGETED.has(it.category) || it.templateId === 'mages_staff') {
      if (aim) out.push(cmd('zapItem', it.id, aim.x, aim.y));
      return;
    }
    out.push(cmd('useItem', it.id));
    if (aim) out.push(cmd('throwItem', it.id, aim.x, aim.y));
    if (it.category === 'food') out.push(cmd('renderFood', it.id));
    if (isWearable(it)) out.push(cmd('equipItem', it.id));
  };
  for (const it of h.inventory) use(it);
  for (const it of workingArtifacts(h)) use(it);
  for (const slot of SLOTS) if (h.equipment[slot]) out.push(cmd('unequipSlot', slot));
  for (const g of eng.groundItemsHere()) out.push(cmd('pickupGroundItem', g.id));
  if (eng.isInShop()) {
    floor.shopItems.forEach((si, i) => { if (si.price <= h.gold) out.push(cmd('buyShopItem', i, si.item.id)); });
    for (const o of eng.getShopServices()) {
      if (o.from !== null && o.from <= h.gold) out.push(cmd('useShopService', { service: o.id, price: o.from, ...(o.targets[0] ? { itemId: o.targets[0].item.id } : {}) }));
    }
    for (const it of h.inventory) out.push(cmd('sellInventoryItem', it.id));
    out.push(cmd('haggleShop'));
  }
  if (eng.isNearQuestNpc()) out.push(cmd('interactQuestNpc', 'armor'));
  const met = eng.getAdjacentMeeting();
  if (met) for (const o of meetingDef(met.id)?.options ?? []) out.push(cmd('answerMeeting', o.id));
  const shrine = eng.getAdjacentShrine();
  if (shrine) out.push(cmd('activateShrine', shrine.id));
  const station = eng.getNearbyStation();
  if (station) out.push(cmd('activateStation', station.id));
  const seal = eng.getAdjacentChallengeSeal();
  if (seal) out.push(cmd('acceptChallenge', seal.id));
  return out;
}
