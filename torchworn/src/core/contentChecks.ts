/**
 * Where content modules sign up to have their tables checked (contentIndex.ts runs the checks). It imports nothing that
 * runs, so a module can register while it is still loading, whoever imported it first.
 */
import type { EnemyKind, RegionId } from './types';

export type IssueSeverity = 'error' | 'warn';

export interface ContentIssue {
  severity: IssueSeverity;
  /** The check that found it. */
  check: string;
  /** Table and id of the definition at fault, e.g. `encounters:vole_warren`. */
  where: string;
  message: string;
}

export interface ContentCheckCtx {
  /** True when the enemy kind has a model (the render layer passes this in; core never imports three.js). */
  hasModel?: (kind: EnemyKind) => boolean;
  /** Floors per depth for the generated-floor census (0 skips it). */
  censusSeeds?: number;
}

export interface ContentCheck {
  id: string;
  run(ctx: ContentCheckCtx, report: (severity: IssueSeverity, where: string, message: string) => void): void;
}

export const REGIONS: readonly RegionId[] = ['sewers', 'prison', 'caves', 'metropolis', 'halls'];

export const checks: ContentCheck[] = [];

/** Add a check. Content modules call this at import time; re-registering an id replaces it. */
export function registerContentCheck(check: ContentCheck): void {
  const i = checks.findIndex((c) => c.id === check.id);
  if (i >= 0) checks[i] = check;
  else checks.push(check);
}
