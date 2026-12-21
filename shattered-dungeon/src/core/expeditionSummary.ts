/**
 * Expedition summary (content expansion §9): the highlights a finished run is remembered by, read from the run's
 * own state (both the solo run summary and tests use it): guardians felled, relics carried, secrets found, terrors
 * slain in their lairs, quests, badges, and on victory a closing epilogue.
 */
import { HERO_CLASS_DEFS } from './content';
import { ACHIEVEMENT_DEFS } from './meta';
import { isLegendaryArtifact, legendaryDef } from './legendaries';
import { CHAMBER_DEFS, LAIR_MINIBOSS } from './secretChambers';
import { buildSurfaceReturnScene } from './regionalContent';
import type { GameState } from './types';

export interface Highlight {
  icon: string;
  text: string;
}

export interface ExpeditionSummary {
  highlights: Highlight[];
  /** Victory only: the closing scene. */
  epilogue?: string;
}

export function expeditionSummary(state: GameState): ExpeditionSummary {
  const out: Highlight[] = [];
  const floors = Object.values(state.floors ?? {}).filter(Boolean).sort((a, b) => a.depth - b.depth);
  const bosses = floors.filter((f) => f.bossDefeated).map((f) => f.enemies.find((e) => e.isBoss)?.name ?? `the guardian of floor ${f.depth}`);
  if (bosses.length) out.push({ icon: '👑', text: `Felled ${bosses.join(', ')}` });
  const relics = [...new Set(state.hero.inventory.filter((i) => isLegendaryArtifact(i.templateId)).map((i) => i.templateId))];
  const relicNames = relics.map((id) => legendaryDef(id)?.name ?? id);
  if (relicNames.length) out.push({ icon: '★', text: `Carried ${relicNames.join(', ')}` });
  const chambers = floors.filter((f) => f.chamber?.entered);
  if (chambers.length) {
    const kinds = chambers.map((f) => CHAMBER_DEFS[f.chamber!.kind].name);
    out.push({ icon: '👁️', text: `Read ${chambers.length} hidden ${chambers.length === 1 ? 'wall' : 'walls'}: ${kinds.join(', ')}` });
  }
  const terrors = floors.filter((f) => f.chamber?.defeated).map((f) => LAIR_MINIBOSS[f.chamber!.region].name);
  if (terrors.length) out.push({ icon: '🦴', text: `Slew ${terrors.join(' and ')} in ${terrors.length === 1 ? 'its lair' : 'their lairs'}` });
  const rs = state.runStats;
  if (rs?.quests) out.push({ icon: '🤝', text: `Helped ${rs.quests} ${rs.quests === 1 ? 'soul' : 'souls'} in the dark${rs.rescues ? `, freed ${rs.rescues} from chains` : ''}${rs.flawless ? ', won a flawless duel' : ''}` });
  if ((rs?.telegraphsEvaded ?? 0) >= 10) out.push({ icon: '💨', text: `Stepped out of ${rs!.telegraphsEvaded} marked attacks` });
  const badges = (state.runAchievements ?? []).map((id) => ACHIEVEMENT_DEFS.find((a) => a.id === id)).filter(Boolean);
  if (badges.length) out.push({ icon: '🏅', text: `Earned ${badges.map((b) => `${b!.icon} ${b!.name}`).join(', ')}` });
  if (state.config.challenges?.length) out.push({ icon: '🔥', text: `Under ${state.config.challenges.length} ${state.config.challenges.length === 1 ? 'omen' : 'omens'}` });

  let epilogue: string | undefined;
  if (state.status === 'victory' && !state.config.bossRush) {
    epilogue = buildSurfaceReturnScene({
      heroClass: (HERO_CLASS_DEFS[state.hero.heroClass]?.name ?? state.hero.heroClass) as never,
      relicsCollected: relicNames,
      minibossesDefeated: terrors,
    });
  } else if (state.status === 'dead' && bosses.length) {
    out.push({ icon: '🕯️', text: 'The torch went out, but the guardians you felled stay in the codex for the next descent.' });
  }
  return { highlights: out, epilogue };
}
