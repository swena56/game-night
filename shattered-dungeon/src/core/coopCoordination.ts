export interface GridPos {
  x: number;
  y: number;
}

export function areAdjacent(a: GridPos, b: GridPos): boolean {
  const dx = Math.abs(a.x - b.x);
  const dy = Math.abs(a.y - b.y);
  return dx <= 1 && dy <= 1 && (dx > 0 || dy > 0);
}

/** #2631: Two-person movement swap requiring mutual consent. */
export interface SwapProposal {
  fromPlayerId: string;
  toPlayerId: string;
  createdTurn: number;
  accepted: boolean;
}

export function createSwapProposal(
  fromPlayerId: string,
  toPlayerId: string,
  fromPos: GridPos,
  toPos: GridPos,
  turn: number,
): SwapProposal | null {
  if (fromPlayerId === toPlayerId || !areAdjacent(fromPos, toPos)) return null;
  return { fromPlayerId, toPlayerId, createdTurn: turn, accepted: false };
}

export function acceptSwapProposal(
  proposal: SwapProposal,
  accepterId: string,
  fromPos: GridPos,
  toPos: GridPos,
): { resolved: boolean; newFromPos: GridPos; newToPos: GridPos } {
  if (proposal.toPlayerId !== accepterId || !areAdjacent(fromPos, toPos)) {
    return { resolved: false, newFromPos: fromPos, newToPos: toPos };
  }
  return {
    resolved: true,
    newFromPos: { x: toPos.x, y: toPos.y },
    newToPos: { x: fromPos.x, y: fromPos.y },
  };
}

/** #2632: Turn handoff (once per encounter). */
export interface TurnHandoffTracker {
  usedThisEncounter: Set<string>;
}

export function attemptTurnHandoff(
  tracker: TurnHandoffTracker,
  giverId: string,
  receiverId: string,
): { ok: boolean; reason?: string } {
  if (giverId === receiverId) return { ok: false, reason: 'Cannot hand off turn to yourself' };
  if (tracker.usedThisEncounter.has(giverId)) {
    return { ok: false, reason: 'Turn handoff already used in this encounter' };
  }
  tracker.usedThisEncounter.add(giverId);
  return { ok: true };
}

/** #2633: Coordinated breach readiness at a door. */
export interface BreachState {
  doorX: number;
  doorY: number;
  readyPlayers: Set<string>;
}

export function signalBreachReady(
  state: BreachState,
  playerId: string,
  requiredCount: number,
): { ready: boolean; count: number } {
  state.readyPlayers.add(playerId);
  return {
    ready: state.readyPlayers.size >= requiredCount,
    count: state.readyPlayers.size,
  };
}

/** #2635: Shared-resource intent markers & conflict detection. */
export interface ResourceIntent {
  playerId: string;
  x: number;
  y: number;
  resourceLabel: string;
}

export function detectResourceConflicts(intents: ResourceIntent[]): Array<{
  x: number;
  y: number;
  players: string[];
  resourceLabel: string;
}> {
  const byTile = new Map<string, ResourceIntent[]>();
  for (const intent of intents) {
    const key = `${intent.x},${intent.y}`;
    const list = byTile.get(key) ?? [];
    list.push(intent);
    byTile.set(key, list);
  }
  const conflicts: Array<{ x: number; y: number; players: string[]; resourceLabel: string }> = [];
  for (const list of byTile.values()) {
    const uniquePlayers = Array.from(new Set(list.map((i) => i.playerId)));
    if (uniquePlayers.length > 1) {
      conflicts.push({
        x: list[0].x,
        y: list[0].y,
        players: uniquePlayers,
        resourceLabel: list[0].resourceLabel,
      });
    }
  }
  return conflicts;
}

/** #2636: Validate adjacent item handoff into an ally's quickslot. */
export function validateItemHandoff(
  giverPos: GridPos,
  receiverPos: GridPos,
  receiverInventorySize: number,
  receiverMaxInventory: number,
): { ok: boolean; reason?: string } {
  if (!areAdjacent(giverPos, receiverPos)) {
    return { ok: false, reason: 'Must be adjacent to ally to hand off an item' };
  }
  if (receiverInventorySize >= receiverMaxInventory) {
    return { ok: false, reason: 'Ally inventory is full' };
  }
  return { ok: true };
}
