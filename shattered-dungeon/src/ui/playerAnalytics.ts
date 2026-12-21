import type { SimEvent } from '../core/types';

/** Local-only, bounded aggregate counters. Never stores event payloads or identifiers. */
const KEY = 'torchworn_local_playtest_counts_v1';
const MAX_AGE = 30 * 24 * 60 * 60 * 1000;
const EVENTS = ['floor_changed', 'hero_death', 'item_pickup', 'pack_full', 'level_up'] as const;
type EventName = typeof EVENTS[number];

/** Select only approved aggregate categories; do not mistake enemy deaths for player deaths. */
export function localEventName(event: SimEvent): EventName | null {
  if (event.type === 'death') return event.isHero ? 'hero_death' : null;
  return (EVENTS as readonly string[]).includes(event.type) ? event.type as EventName : null;
}

export function clearLocalAnalytics(): void {
  try { localStorage.removeItem(KEY); } catch { /* storage is optional */ }
}

export function readLocalAnalytics(): Partial<Record<EventName, number>> {
  try {
    const value: unknown = JSON.parse(localStorage.getItem(KEY) ?? 'null');
    if (!value || typeof value !== 'object') return {};
    const data = value as { started?: unknown; counts?: unknown };
    if (typeof data.started !== 'number' || Date.now() - data.started >= MAX_AGE || data.started > Date.now() || !data.counts || typeof data.counts !== 'object') {
      clearLocalAnalytics(); return {};
    }
    const counts = data.counts as Record<string, unknown>;
    return Object.fromEntries(EVENTS.filter((e) => Number.isSafeInteger(counts[e]) && (counts[e] as number) >= 0).map((e) => [e, counts[e]]));
  } catch { return {}; }
}

export function recordLocalEvent(event: string): void {
  if (!(EVENTS as readonly string[]).includes(event)) return;
  try {
    const counts = readLocalAnalytics();
    const previous = JSON.parse(localStorage.getItem(KEY) ?? 'null') as { started?: number } | null;
    const name = event as EventName;
    counts[name] = Math.min((counts[name] ?? 0) + 1, 1000000);
    localStorage.setItem(KEY, JSON.stringify({ started: previous?.started ?? Date.now(), counts }));
  } catch { /* analytics must never interfere with play */ }
}
