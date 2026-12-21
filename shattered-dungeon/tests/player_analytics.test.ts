import { beforeEach, describe, expect, it, vi } from 'vitest';
import { clearLocalAnalytics, localEventName, readLocalAnalytics, recordLocalEvent } from '../src/ui/playerAnalytics';

const data = new Map<string, string>();
vi.stubGlobal('localStorage', { getItem: (k: string) => data.get(k) ?? null, setItem: (k: string, v: string) => data.set(k, v), removeItem: (k: string) => data.delete(k) });
describe('local playtest counts', () => {
  beforeEach(() => { data.clear(); vi.useRealTimers(); });
  it('records only approved event names without payloads and deletes counts', () => {
    recordLocalEvent('item_pickup'); recordLocalEvent('item_pickup'); recordLocalEvent('private text');
    expect(readLocalAnalytics()).toEqual({ item_pickup: 2 });
    clearLocalAnalytics(); expect(readLocalAnalytics()).toEqual({});
  });
  it('expires after 30 days', () => {
    vi.useFakeTimers(); recordLocalEvent('hero_death');
    vi.advanceTimersByTime(30 * 24 * 60 * 60 * 1000);
    expect(readLocalAnalytics()).toEqual({}); expect(data.size).toBe(0);
  });
  it('counts player deaths separately from enemy deaths', () => {
    const death = { type: 'death' as const, actorId: 'test', x: 0, y: 0, isHero: false };
    expect(localEventName(death)).toBeNull();
    expect(localEventName({ ...death, isHero: true })).toBe('hero_death');
  });
});
