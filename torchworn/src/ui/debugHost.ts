/**
 * Debug tools (item spawner, floor jumps, instant win) are for development only: on by default on this
 * machine, and `?debug=1` turns them on for LAN hosts (testing on a phone). Never on a public host.
 */
export function isDebugHost(
  loc: { hostname: string; search: string } | undefined = typeof window !== 'undefined' ? window.location : undefined
): boolean {
  if (!loc) return false;
  const h = loc.hostname;
  if (h === 'localhost' || h === '127.0.0.1' || h === '::1' || h === '[::1]') return true;
  const lan =
    /^10\./.test(h) || /^192\.168\./.test(h) || /^172\.(1[6-9]|2\d|3[01])\./.test(h) || h.endsWith('.local') || h.endsWith('.lan');
  return lan && /(?:^|[?&])debug=1(?:&|$)/.test(loc.search);
}
