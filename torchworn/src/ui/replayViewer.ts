import type { GameState } from '../core/types';

export interface ReplayEnemySnapshot {
  id: string;
  name: string;
  x: number;
  y: number;
  hp: number;
  maxHp: number;
}

export interface ReplayFrame {
  turn: number;
  depth: number;
  heroX: number;
  heroY: number;
  heroHp: number;
  heroMaxHp: number;
  enemies: ReplayEnemySnapshot[];
  event?: string;
}

export interface ReplayBundle {
  version: 1;
  seed: string;
  heroClass: string;
  outcome: string;
  createdAt: string;
  frames: ReplayFrame[];
}

export function captureReplayFrame(state: GameState, event?: string): ReplayFrame {
  const floor = state.floors[state.currentDepth];
  const { hero } = state;
  const enemies: ReplayEnemySnapshot[] = (floor?.enemies ?? [])
    .filter((e) => e.hp > 0 && Math.abs(e.x - hero.x) <= 9 && Math.abs(e.y - hero.y) <= 9)
    .map((e) => ({
      id: e.id,
      name: e.name,
      x: e.x,
      y: e.y,
      hp: e.hp,
      maxHp: e.maxHp,
    }));

  return {
    turn: state.turn,
    depth: state.currentDepth,
    heroX: hero.x,
    heroY: hero.y,
    heroHp: hero.hp,
    heroMaxHp: hero.maxHp,
    enemies,
    event,
  };
}

export function appendReplayFrame(frames: readonly ReplayFrame[], frame: ReplayFrame, maxFrames = 200): ReplayFrame[] {
  const last = frames[frames.length - 1];
  if (last && last.turn === frame.turn && last.depth === frame.depth && last.heroX === frame.heroX && last.heroY === frame.heroY && last.heroHp === frame.heroHp) {
    return [...frames];
  }
  const next = [...frames, frame];
  return next.length > maxFrames ? next.slice(next.length - maxFrames) : next;
}

export function createReplayBundle(state: GameState, frames: readonly ReplayFrame[]): ReplayBundle {
  const finalFrames = frames.length > 0 ? [...frames] : [captureReplayFrame(state)];
  return {
    version: 1,
    seed: state.config.seed,
    heroClass: state.hero.heroClass,
    outcome: state.status,
    createdAt: new Date().toISOString(),
    frames: finalFrames,
  };
}

export function serializeReplay(bundle: ReplayBundle): string {
  return JSON.stringify(bundle, null, 2);
}

export function parseReplay(raw: string): ReplayBundle | null {
  try {
    const parsed = JSON.parse(raw) as Partial<ReplayBundle>;
    if (!parsed || parsed.version !== 1 || !Array.isArray(parsed.frames) || parsed.frames.length === 0) {
      return null;
    }
    const validFrames = parsed.frames.filter(
      (f): f is ReplayFrame =>
        typeof f === 'object' &&
        f !== null &&
        typeof f.turn === 'number' &&
        typeof f.depth === 'number' &&
        typeof f.heroX === 'number' &&
        typeof f.heroY === 'number' &&
        Array.isArray(f.enemies),
    );
    if (validFrames.length === 0) return null;
    return {
      version: 1,
      seed: String(parsed.seed ?? 'UNKNOWN'),
      heroClass: String(parsed.heroClass ?? 'warrior'),
      outcome: String(parsed.outcome ?? 'unknown'),
      createdAt: String(parsed.createdAt ?? ''),
      frames: validFrames,
    };
  } catch {
    return null;
  }
}

export function stepReplayIndex(current: number, delta: number, total: number): number {
  if (total <= 0) return 0;
  return Math.max(0, Math.min(total - 1, current + delta));
}

/**
 * #100: Project a tile coordinate around the hero center for any camera angle (in degrees).
 */
export function rotatePointForCamera(
  x: number,
  y: number,
  centerX: number,
  centerY: number,
  angleDeg: number,
): { x: number; y: number } {
  const rad = (angleDeg * Math.PI) / 180;
  const cos = Math.cos(rad);
  const sin = Math.sin(rad);
  const dx = x - centerX;
  const dy = y - centerY;
  return {
    x: Math.round(dx * cos - dy * sin),
    y: Math.round(dx * sin + dy * cos),
  };
}
