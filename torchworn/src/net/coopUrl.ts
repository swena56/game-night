/**
 * Lightweight co-op URL & session-detection helpers with zero Socket.IO dependency.
 * Keeps `socket.io-client` and `CoopClient` out of solo players' initial bundle (TW-603).
 */

export function getOrCreatePlayerId(): string {
  try {
    let id = localStorage.getItem('spd_player_id');
    if (!id) {
      id = `p_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;
      localStorage.setItem('spd_player_id', id);
    }
    return id;
  } catch {
    return `p_${Math.random().toString(36).slice(2, 10)}`;
  }
}

export function defaultCoopServerUrl(): string {
  if (typeof window === 'undefined') return 'http://localhost:8001';
  const override = (window as unknown as { __SPD_COOP_URL__?: string }).__SPD_COOP_URL__;
  if (typeof override === 'string' && override) return override;
  // When running inside Game Night (https://:8000 or http://:8000), use same-origin /coop-io proxy!
  if (window.location.protocol === 'https:' || window.location.port === '8000') {
    return window.location.origin;
  }
  const host = window.location.hostname || 'localhost';
  return `http://${host}:8001`;
}

/** Room codes as the server stores them. */
export function normCoopCode(code: string, max = 8): string {
  return code.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, max);
}

/** True when this browser tab has a restorable co-op seat token for `serverUrl`. */
export function hasStoredCoopRoom(serverUrl: string, playerId?: string): boolean {
  try {
    const pid = playerId ?? getOrCreatePlayerId();
    const value = JSON.parse(sessionStorage.getItem(`spd_coop_session_${pid}`) ?? 'null');
    if (
      !value ||
      value.serverUrl !== serverUrl ||
      typeof value.code !== 'string' ||
      normCoopCode(value.code) !== value.code ||
      !value.code ||
      typeof value.name !== 'string' ||
      typeof value.spectator !== 'boolean'
    ) {
      return false;
    }
    return Boolean(localStorage.getItem(`spd_seat_${normCoopCode(value.code)}_${pid}`));
  } catch {
    return false;
  }
}
