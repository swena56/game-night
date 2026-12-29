/// <reference types="vite/client" />
export interface TorchwornDiagWindow {
  __torchwornDiag?: { send: (event: Record<string, unknown>) => void };
  __torchwornGpu?: () => Record<string, unknown> | undefined;
}
// Development diagnostics only. Do not collect typed input or room URLs.
import { BUILD_ID } from './buildInfo';

export function installDevDiagnostics(endpoint: string) {
const session = `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
const send = (event: Record<string, unknown>) => {
  const payload: Record<string, unknown> = { ...event, session, build: BUILD_ID };
  let body = JSON.stringify(payload);
  // The Game Night server accepts at most 10 KB, measured in bytes, not characters.
  // Keep long or non-ASCII stack traces from losing the whole diagnostic to a 413.
  const encoder = new TextEncoder();
  while (encoder.encode(body).length > 9000) {
    const fields = Object.entries(payload).filter(([, value]) => typeof value === 'string' && value.length > 100)
      .sort((a, b) => (b[1] as string).length - (a[1] as string).length);
    if (!fields.length) return;
    const key = fields[0][0];
    payload[key] = (payload[key] as string).slice(0, Math.floor((payload[key] as string).length / 2));
    body = JSON.stringify(payload);
  }
  void fetch(endpoint, {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body, keepalive: true,
  }).catch(() => {});
};
send({ type: 'browser_start' });
const w = window as unknown as TorchwornDiagWindow;
// the game's soak test and others post their own events through the same bounded channel
w.__torchwornDiag = { send: (event) => send(event) };
const gpuSnapshot = (): Record<string, unknown> | undefined => {
  try {
    return w.__torchwornGpu?.() ?? undefined;
  } catch {
    return undefined;
  }
};
window.setInterval(() => {
  const memory = (performance as Performance & { memory?: { usedJSHeapSize?: number; jsHeapSizeLimit?: number } }).memory;
  // GPU-side numbers each beat, so the minutes before a context loss show what was growing (leak) or slowing (heat)
  send({ type: 'heartbeat', visibility: document.visibilityState, heapUsed: memory?.usedJSHeapSize, heapLimit: memory?.jsHeapSizeLimit, gpu: gpuSnapshot() });
}, 15000);
window.addEventListener('pagehide', () => send({ type: 'pagehide' }));
document.addEventListener('webglcontextlost', () => send({ type: 'webgl_lost' }), true);
document.addEventListener('webglcontextrestored', () => send({ type: 'webgl_restored' }), true);
const describe = (value: unknown): string => {
  if (value instanceof Error) return value.stack || value.message;
  return typeof value === 'string' ? value : String(value);
};
window.addEventListener('error', (event) => send({ type: 'error', message: event.message, stack: event.error?.stack, source: event.filename, line: event.lineno, column: event.colno }));
window.addEventListener('unhandledrejection', (event) => send({ type: 'rejection', message: describe(event.reason) }));
const originalError = console.error;
console.error = (...args: unknown[]) => {
  send({ type: 'console_error', message: args.map(describe).join(' ').slice(0, 10000) });
  originalError.apply(console, args);
};
document.addEventListener('click', (event) => {
  const target = event.target instanceof Element ? event.target : null;
  const button = target?.closest('button, [role="button"]');
  if (!button || (!button.closest('.spd-inv-modal, .spd-shop-modal') && !button.matches('[data-spd-bag], [data-spd-shop]'))) return;
  const label = (button.getAttribute('aria-label') || button.getAttribute('title') || button.textContent || '').trim();
  send({ type: 'inventory', action: `${button.closest('.spd-shop-modal') || button.matches('[data-spd-shop]') ? 'Shop: ' : ''}${label}`.slice(0, 200) });
}, true);
document.addEventListener('keydown', (event) => {
  const target = event.target instanceof Element ? event.target : null;
  if (target?.closest('input, textarea, select, [contenteditable="true"]')) return;
  if (event.key === 'Enter' && document.querySelector('.spd-inv-modal')) send({ type: 'inventory', action: 'Enter' });
  else if (event.key.toLowerCase() === 'i') send({ type: 'inventory', action: 'Inventory key' });
}, true);
}

if (import.meta.env.DEV) installDevDiagnostics('/__torchworn_diagnostics');
