/** Camera framing saved with a run's checkpoint (QoL update 2026-12-20). No three.js here, so tests and saves can use it. */
/** A saved camera framing (DungeonRenderer.exportCamera). */
export interface CameraSnapshot {
  yaw: number;
  zoom: number;
  panX: number;
  panZ: number;
  follow: boolean;
}

/** Validate a camera framing read back from a save: anything malformed or out of range gives null. */
export function sanitizeCameraSnapshot(raw: unknown): CameraSnapshot | null {
  if (!raw || typeof raw !== 'object') return null;
  const r = raw as Record<string, unknown>;
  const num = (v: unknown) => (typeof v === 'number' && Number.isFinite(v) ? v : null);
  const yaw = num(r.yaw);
  const zoom = num(r.zoom);
  if (yaw === null || zoom === null) return null;
  const panX = num(r.panX) ?? 0;
  const panZ = num(r.panZ) ?? 0;
  const lim = (v: number) => Math.max(-60, Math.min(60, v));
  return { yaw: Math.atan2(Math.sin(yaw), Math.cos(yaw)), zoom: Math.max(2.8, Math.min(24, zoom)), panX: lim(panX), panZ: lim(panZ), follow: r.follow !== false };
}
