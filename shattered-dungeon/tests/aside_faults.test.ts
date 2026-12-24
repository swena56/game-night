import { beforeEach, expect, it, vi } from 'vitest';

/** The three saves of a swap, any one of which storage may refuse. After each, both runs must still be stored, each once or
 * with the slot being played holding the one the player is in. */
const store = new Map<string, unknown>();
let refuse = -1;
let writes = 0;
vi.mock('../src/save/storage', () => ({
  saveGameSlot: async (k: string, s: unknown) => { if (writes++ === refuse) return false; store.set(k, s); return true; },
  loadGameSlot: async (k: string) => store.get(k) ?? null,
  deleteGameSlot: async (k: string) => void store.delete(k),
}));
vi.mock('../src/save/settle', () => ({ alreadyOver: () => false }));
const { bringBack } = await import('../src/save/aside');
const run = (id: string) => ({ id, status: 'playing' }) as never;
const ids = () => [store.get('s'), store.get('s_aside')].map((r) => (r as { id: string } | undefined)?.id);

beforeEach(() => { store.clear(); store.set('s', run('short')); store.set('s_aside', run('long')); writes = 0; });

it.each([[0], [1], [2]])('storage refuses write %i of a swap: nothing is lost and the swap did not happen', async (n) => {
  refuse = n;
  expect(await bringBack('s', run('short'))).toBe(false);
  expect(ids()).toEqual(['short', 'long']);
});

it('a swap that works leaves each run in one place', async () => {
  refuse = -1;
  expect(await bringBack('s', run('short'))).toBe(true);
  expect(ids()).toEqual(['long', 'short']);
});
