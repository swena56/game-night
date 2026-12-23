/**
 * Persistent discoveries (content expansion §12): what a run adds to the lifetime codex beyond creatures and items:
 * legendary artifacts held, secret chambers entered, and boss records (felled, and who felled you). Pure: the save layer
 * (save/storage.ts) merges the result into local storage.
 */
import { FOUND_ITEM_BY_ID } from './regionalItems';
import { ENEMY_TEMPLATES } from './content';
import { isLegendaryArtifact } from './legendaries';
import type { GameState } from './types';

export const CODEX_BOSSES = ['mire_sovereign', 'razor_phantom', 'ironclad_colossus', 'sovereign_auric', 'vaelor'] as const;

export interface RunDiscoveries {
  legendaries: string[];
  chambers: string[];
  bossesSlain: string[];
  /** The boss that ended this run, if one did. */
  slainBy?: string;
  items: string[];
}

export function runDiscoveries(state: GameState): RunDiscoveries {
  const legendaries = new Set<string>();
  for (const it of state.hero.inventory) if (isLegendaryArtifact(it.templateId)) legendaries.add(it.templateId);
  for (const it of Object.values(state.hero.equipment ?? {})) if (it && typeof it === 'object' && 'templateId' in it && isLegendaryArtifact(it.templateId)) legendaries.add(it.templateId);
  const chambers = new Set<string>();
  const bossesSlain = new Set<string>();
  for (const f of Object.values(state.floors ?? {})) {
    if (!f) continue;
    if (f.chamber?.entered) chambers.add(f.chamber.kind);
    if (f.bossDefeated && !state.config.bossRush) {
      const boss = f.enemies.find((e) => e.isBoss) ?? null;
      const kind = boss?.kind ?? bossForDepth(f.depth);
      if (kind) bossesSlain.add(kind);
    }
  }
  let slainBy: string | undefined;
  if (state.status === 'dead' && state.causeOfDeath) {
    const cause = state.causeOfDeath.toLowerCase();
    slainBy = CODEX_BOSSES.find((k) => cause.includes((ENEMY_TEMPLATES[k]?.name ?? k).toLowerCase()));
  }
  // found objects (regionalItems.ts) join the exhibit as soon as they are in the pack
  const items = [...state.hero.inventory, state.hero.equipment?.weapon].filter((i) => i && FOUND_ITEM_BY_ID.has(i.templateId)).map((i) => i!.templateId);
  return { items, legendaries: [...legendaries], chambers: [...chambers], bossesSlain: [...bossesSlain], slainBy };
}

function bossForDepth(depth: number): string | undefined {
  return depth % 5 === 0 && depth <= 25 ? CODEX_BOSSES[depth / 5 - 1] : undefined;
}
