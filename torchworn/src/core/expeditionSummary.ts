/**
 * Expedition summary (content expansion §9): the highlights a finished run is remembered by, read from the run's
 * own state (both the solo run summary and tests use it): guardians felled, relics carried, secrets found, terrors
 * slain in their lairs, quests, badges, and on victory a closing epilogue.
 */
import { wornItems } from './equipment';
import { floorTies } from './encounterTies';
import { isSideRun } from './runModes';
import { HERO_CLASS_DEFS } from './content';
import { ACHIEVEMENT_DEFS } from './meta';
import { isLegendaryArtifact, legendaryDef } from './legendaries';
import { CHAMBER_DEFS, LAIR_MINIBOSS } from './secretChambers';
import { buildSurfaceReturnScene } from './regionalContent';
import { storyDef } from './worldPlaces';
import { journalEntry } from './worldLore';
import { computeAwards } from './coopParty';
import type { CompHeroStats, CoopGameState } from './coopTypes';
import type { GameState } from './types';

export interface Highlight {
  icon: string;
  text: string;
}

/** Post-run awards (TODO #89, solo only; co-op MVPs still open): flavour badges read from the run's own numbers, shown beside the highlights. */
export interface RunAward {
  icon: string;
  name: string;
  detail: string;
}

export interface ExpeditionSummary {
  highlights: Highlight[];
  awards: RunAward[];
  /** Victory only: the closing scene. */
  epilogue?: string;
}

export function expeditionSummary(state: GameState): ExpeditionSummary {
  const out: Highlight[] = [];
  const floors = Object.values(state.floors ?? {}).filter(Boolean).sort((a, b) => a.depth - b.depth);
  const bosses = floors.filter((f) => f.bossDefeated).map((f) => f.enemies.find((e) => e.isBoss)?.name ?? `the guardian of floor ${f.depth}`);
  if (bosses.length) out.push({ icon: '👑', text: `Felled ${bosses.join(', ')}` });
  const told = floors.filter((f) => f.bossDefeated).flatMap((f) => floorTies(f));
  if (told.length) out.push({ icon: '🪢', text: `The guardians knew you: ${told.map((t) => t.label.toLowerCase()).join(', ')}` });
  const relics = [...new Set([...wornItems(state.hero), ...state.hero.inventory].filter((i) => isLegendaryArtifact(i.templateId)).map((i) => i.templateId))];
  const relicNames = relics.map((id) => legendaryDef(id)?.name ?? id);
  if (relicNames.length) out.push({ icon: '★', text: `Carried ${relicNames.join(', ')}` });
  const chambers = floors.filter((f) => f.chamber?.entered);
  if (chambers.length) {
    const kinds = chambers.map((f) => CHAMBER_DEFS[f.chamber!.kind].name);
    out.push({ icon: '👁️', text: `Read ${chambers.length} hidden ${chambers.length === 1 ? 'wall' : 'walls'}: ${kinds.join(', ')}` });
  }
  const terrors = floors.filter((f) => f.chamber?.defeated).map((f) => LAIR_MINIBOSS[f.chamber!.region].name);
  if (terrors.length) out.push({ icon: '🦴', text: `Slew ${terrors.join(' and ')} in ${terrors.length === 1 ? 'its lair' : 'their lairs'}` });
  const finished = floors.flatMap((f) => (f.stories ?? []).filter((st) => st.room?.done).map((st) => st.id));
  if (finished.length) out.push({ icon: '📖', text: `Finished ${finished.length} forgotten ${finished.length === 1 ? 'room' : 'rooms'}: ${finished.map((id) => journalEntry(storyDef(id)?.entry ?? '')?.title).filter(Boolean).join(', ')}` });
  const rs = state.runStats;
  if (rs?.quests) out.push({ icon: '🤝', text: `Helped ${rs.quests} ${rs.quests === 1 ? 'soul' : 'souls'} in the dark${rs.rescues ? `, freed ${rs.rescues} from chains` : ''}${rs.flawless ? ', won a flawless duel' : ''}` });
  if ((rs?.telegraphsEvaded ?? 0) >= 10) out.push({ icon: '💨', text: `Stepped out of ${rs!.telegraphsEvaded} marked attacks` });
  const badges = (state.runAchievements ?? []).map((id) => ACHIEVEMENT_DEFS.find((a) => a.id === id)).filter(Boolean);
  if (badges.length) out.push({ icon: '🏅', text: `Earned ${badges.map((b) => `${b!.icon} ${b!.name}`).join(', ')}` });
  if (state.config.challenges?.length) out.push({ icon: '🔥', text: `Under ${state.config.challenges.length} ${state.config.challenges.length === 1 ? 'omen' : 'omens'}` });

  const awards = runAwards(state, bosses.length);

  let epilogue: string | undefined;
  if (state.status === 'victory' && !state.config.bossRush && !isSideRun(state.config)) {
    epilogue = buildSurfaceReturnScene({
      heroClass: HERO_CLASS_DEFS[state.hero.heroClass]?.name ?? state.hero.heroClass,
      relicsCollected: relicNames,
      minibossesDefeated: terrors,
      roomsFinished: finished,
      commission: state.hero.commission?.length ?? 0,
      explorerSaved: floors.some((f) => f.explorer?.state === 'helped'),
    });
  } else if (state.status === 'dead' && bosses.length) {
    out.push({ icon: '🕯️', text: 'The torch went out, but the guardians you felled stay in the codex for the next descent.' });
  }
  return { highlights: out, awards, epilogue };
}

/**
 * Awards for a run: each needs a real number to clear, and a run can earn several. Thresholds are deliberately
 * modest so a normal expedition shows one or two.
 */
export function runAwards(state: GameState, bossesFelled: number): RunAward[] {
  const rs = state.runStats;
  const awards: RunAward[] = [];
  if (bossesFelled > 0) awards.push({ icon: '👑', name: 'Boss Slayer', detail: `${bossesFelled} guardian${bossesFelled === 1 ? '' : 's'} felled` });
  const damage = Object.values(rs?.damageBySource ?? {}).reduce((a, b) => a + b, 0);
  const trapDamage = Object.entries(rs?.damageBySource ?? {}).filter(([k]) => /trap/i.test(k)).reduce((a, [, v]) => a + v, 0);
  if (trapDamage >= 10 && damage > 0 && trapDamage / damage >= 0.25) {
    awards.push({ icon: '🧲', name: 'Trap Magnet', detail: `${trapDamage} damage from traps` });
  }
  if ((rs?.torchOilUsed ?? 0) >= 60) awards.push({ icon: '🕯️', name: 'Torchbearer', detail: `${rs!.torchOilUsed} oil burned` });
  if ((rs?.healingConsumed ?? 0) >= 80) awards.push({ icon: '🍖', name: 'Well Mended', detail: `${rs!.healingConsumed} HP restored` });
  const assists = (rs as { assists?: number } | undefined)?.assists ?? 0;
  if (assists >= 1) awards.push({ icon: '⚡', name: 'Most Assists', detail: `${assists} combo assist${assists === 1 ? '' : 's'}` });
  return awards;
}

export interface MvpCard {
  heroId: string;
  playerName: string;
  color: string;
  icon: string;
  title: string;
  detail: string;
}

/**
 * Post-match co-op & competitive MVP cards (#89): unified card builder for both cooperative expeditions
 * ("Torchbearer", "Most Assists", "Trap Magnet", "Boss Slayer", etc.) and competitive matches.
 */
export function computeMvpCards(state: CoopGameState): MvpCard[] {
  if (!state.match) {
    return computeAwards(state).map((a) => {
      const h = state.heroes[a.heroId];
      return {
        heroId: a.heroId,
        playerName: h?.playerName ?? 'Adventurer',
        color: h?.color ?? '#94a3b8',
        icon: a.icon,
        title: a.title,
        detail: a.detail,
      };
    });
  }
  const m = state.match;
  const ids = (m.roster?.map((r) => r.id) ?? state.heroOrder).filter((id) => Boolean(m.stats[id]));
  const best = (k: keyof CompHeroStats) => {
    let top: string | null = null;
    for (const id of ids) {
      if ((m.stats[id]?.[k] ?? 0) > 0 && (!top || (m.stats[id]?.[k] ?? 0) > (m.stats[top]?.[k] ?? 0))) {
        top = id;
      }
    }
    return top;
  };
  const cards: MvpCard[] = [];
  const used = new Set<string>();
  const add = (k: keyof CompHeroStats, icon: string, title: string, unit: string) => {
    const id = best(k);
    if (!id || used.has(`${id}:${title}`)) return;
    used.add(`${id}:${title}`);
    const h = state.heroes[id];
    const rosterEntry = m.roster?.find((r) => r.id === id);
    const val = m.stats[id]?.[k] ?? 0;
    cards.push({
      heroId: id,
      playerName: h?.playerName ?? rosterEntry?.name ?? 'Contender',
      color: h?.color ?? '#94a3b8',
      icon,
      title,
      detail: `${val} ${unit}`,
    });
  };
  add('relicValueExtracted', '💎', 'Treasure Hauler', 'treasure extracted');
  add('objectives', '🎯', 'Objective Seeker', 'objectives');
  add('rescues', '🤝', 'Most Assists', 'rescues');
  add('healing', '✨', 'Lifeline', 'healing & shields');
  add('rivalsDefeated', '⚔️', 'Rival Slayer', 'rivals defeated');
  add('monstersDefeated', '👑', 'Boss Slayer', 'foes defeated');
  add('damageTaken', '🛡️', 'Bulwark', 'damage absorbed');
  return cards;
}
