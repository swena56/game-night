/**
 * Items taken out of the game because another did the same job (roadmap TW-302), and what a saved one becomes.
 * The Stone of Enchantment was the scroll under another name. The Delver's Pie cost more than a ration, filled less and
 * mended less.
 */
import { createItemFromTemplate } from './content';
import type { Item } from './types';

export const RETIRED: Readonly<Record<string, string>> = { stone_enchantment: 'scroll_enchantment', pasty: 'ration' };

/** Turn every retired item in a saved run into the one that took its place, wherever it lies. Ids and marks stay. */
export function replaceRetired(node: unknown): void {
  if (!node || typeof node !== 'object') return;
  if (Array.isArray(node)) {
    for (const v of node) replaceRetired(v);
    return;
  }
  const it = node as Partial<Item>;
  const now = typeof it.templateId === 'string' && Object.hasOwn(RETIRED, it.templateId) ? RETIRED[it.templateId] : undefined;
  if (now && typeof it.id === 'string') {
    Object.assign(it, { ...createItemFromTemplate(now, it.id, { quantity: Math.max(1, it.quantity ?? 1) }), acquired: it.acquired });
    return;
  }
  for (const [k, v] of Object.entries(node)) if (k !== 'tiles' && k !== 'log') replaceRetired(v);
}
