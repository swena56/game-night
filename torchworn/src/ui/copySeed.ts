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
