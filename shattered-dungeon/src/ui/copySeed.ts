import { runLengthLabel } from '../save/storage';
import { HERO_CLASS_DEFS } from '../core/content';
import type { HeroClass } from '../core/types';

/** Copy a seed to the clipboard (with a textarea fallback for older browsers). Resolves true on success. */
export async function copySeed(seed: string): Promise<boolean> {
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(seed);
      return true;
    }
  } catch {
    // fall through
  }
  try {
    const ta = document.createElement('textarea');
    ta.value = seed;
    ta.setAttribute('readonly', '');
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    const ok = document.execCommand('copy');
    ta.remove();
    return ok;
  } catch {
    return false;
  }
}

/** Tidy a typed seed: trim, uppercase, letters/digits/dashes only, max 24 characters. Empty means random. */
export function normalizeSeed(raw: string): string {
  return raw.trim().toUpperCase().replace(/[^A-Z0-9-]/g, '').slice(0, 24);
}

const SEED_ALPHABET = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ';

/** #97: Instant "Re-roll Seed" generator (8-char readable seed like TW-4K9M2X). */
export function generateRandomSeed(randomFn: () => number = Math.random): string {
  let code = '';
  for (let i = 0; i < 6; i++) {
    const idx = Math.floor(randomFn() * SEED_ALPHABET.length) % SEED_ALPHABET.length;
    code += SEED_ALPHABET[idx];
  }
  return `TW-${code}`;
}

export interface SeedShareCard {
  seed: string;
  heroClass?: string;
  difficulty?: string;
  mutators?: string[];
  maxDepth?: number;
}

/** #97: Encode a seed-sharing card with class & mutator tags into a one-line copyable string. */
export function encodeSeedShareCard(card: SeedShareCard): string {
  const seed = normalizeSeed(card.seed);
  const parts = [`TW1`, `seed=${seed}`];
  if (card.heroClass) parts.push(`class=${card.heroClass}`);
  if (card.difficulty) parts.push(`diff=${card.difficulty}`);
  if (card.maxDepth) parts.push(`depth=${card.maxDepth}`);
  if (card.mutators && card.mutators.length > 0) {
    parts.push(`mut=${card.mutators.join(',')}`);
  }
  return parts.join('|');
}

/** #97: Parse a pasted seed-sharing card or raw seed string. */
export function parseSeedShareCard(raw: string): SeedShareCard | null {
  const trimmed = raw.trim();
  if (!trimmed) return null;
  if (!trimmed.startsWith('TW1|')) {
    const seed = normalizeSeed(trimmed);
    return seed ? { seed } : null;
  }
  const fields = trimmed.split('|').slice(1);
  const map = new Map<string, string>();
  for (const f of fields) {
    const eq = f.indexOf('=');
    if (eq > 0) map.set(f.slice(0, eq), f.slice(eq + 1));
  }
  const seed = normalizeSeed(map.get('seed') ?? '');
  if (!seed) return null;
  const mutRaw = map.get('mut') ?? '';
  const mutators = mutRaw ? mutRaw.split(',').map((s) => s.trim()).filter(Boolean) : [];
  const depthNum = map.get('depth') ? Number(map.get('depth')) : undefined;
  return {
    seed,
    heroClass: map.get('class') || undefined,
    difficulty: map.get('diff') || undefined,
    mutators,
    maxDepth: depthNum && Number.isFinite(depthNum) ? depthNum : undefined,
  };
}

/** Human-readable summary for a seed-sharing card. */
export function formatSeedCardText(card: SeedShareCard): string {
  const tags: string[] = [];
  if (card.heroClass) tags.push(`Class: ${HERO_CLASS_DEFS[card.heroClass as HeroClass]?.name ?? card.heroClass}`);
  if (card.difficulty) tags.push(`Difficulty: ${card.difficulty}`);
  if (card.maxDepth) tags.push(runLengthLabel(card.maxDepth));
  if (card.mutators && card.mutators.length > 0) tags.push(`Mutators: ${card.mutators.join(', ')}`);
  return `Seed ${card.seed}${tags.length ? ` · ${tags.join(' · ')}` : ''}`;
}
