/**
 * Build identity (production readiness §16): `<package version>+<git commit>` stamped by vite at build time, so a
 * diagnostic, a repro snapshot or an error screen says which build it came from. Tests and tsx runs see 'dev'.
 */
declare const __TORCHWORN_BUILD__: string | undefined;

export const BUILD_ID: string = typeof __TORCHWORN_BUILD__ === 'string' ? __TORCHWORN_BUILD__ : 'dev';

/** FNV-1a over a string: a short fingerprint for comparing two states (same as the QA sweep's). */
export function fingerprint(text: string): string {
  let h = 2166136261 >>> 0;
  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 16777619) >>> 0;
  }
  return h.toString(16).padStart(8, '0');
}
