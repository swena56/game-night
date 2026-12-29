import { wornItems } from './equipment';
import { isSideRun } from './runModes';
import { isLegendaryArtifact } from './legendaries';
import type { GameState } from './types';

/**
 * Achievements (polish plan phase 4): about 30 badges across classes, modes, challenges and "win without…" runs.
 * They are read from the run's state, so the engine can announce them from its own event stream and Boss Rush
 * no longer counts as clearing the floor bosses.
 */
export interface AchievementDef {
  id: string;
  icon: string;
  name: string;
  desc: string;
  /** True when the name or description reveals later regions, bosses, or the dungeon's end. */
  spoiler?: boolean;
  /** Not listed at all until earned: it would give an ending away. */
  hidden?: boolean;
}

export const ACHIEVEMENT_DEFS: readonly AchievementDef[] = [
  { id: 'first_blood', icon: '🩸', name: 'First Blood', desc: 'Defeat your first dungeon monster.' },
  { id: 'hoarder', icon: '💰', name: 'Dungeon Hoarder', desc: 'Carry 500 or more gold in a single run.' },
  { id: 'mire_slayer', icon: '🟢', name: 'Cistern Conqueror', desc: 'Defeat the Mire Sovereign on Floor 5.', spoiler: true },
  { id: 'gaol_slayer', icon: '⛓️', name: 'Gaol Breaker', desc: 'Defeat Vex, Razor Phantom on Floor 10.', spoiler: true },
  { id: 'colossus_slayer', icon: '💎', name: 'Machine Breaker', desc: 'Defeat the Ironclad Colossus on Floor 15.', spoiler: true },
  { id: 'king_slayer', icon: '👑', name: 'Regicide', desc: 'Defeat Sovereign Auric on Floor 20.', spoiler: true },
  { id: 'heart_slayer', icon: '👁️', name: 'God Slayer', desc: 'Defeat Vaelor and claim the Crown of the Shattered Heart.', spoiler: true },
  { id: 'true_ascender', icon: '🌟', name: 'True Ascender', desc: 'Ascend back to Floor 1 with the Crown of the Shattered Heart.', spoiler: true },
  { id: 'win_warrior', icon: '🛡️', name: 'Vanguard Victor', desc: 'Win a run as the Vanguard.' },
  { id: 'win_mage', icon: '🔮', name: 'Runecaster Victor', desc: 'Win a run as the Runecaster.' },
  { id: 'win_rogue', icon: '🗡️', name: 'Nightblade Victor', desc: 'Win a run as the Nightblade.' },
  { id: 'win_huntress', icon: '🏹', name: 'Thornstalker Victor', desc: 'Win a run as the Thornstalker.' },
  { id: 'win_duelist', icon: '⚔️', name: 'Bladedancer Victor', desc: 'Win a run as the Bladedancer.' },
  { id: 'win_cleric', icon: '✨', name: 'Lampbearer Victor', desc: 'Win a run as the Lampbearer.' },
  { id: 'daily_win', icon: '📅', name: 'Daily Champion', desc: 'Win a Daily run.' },
  { id: 'rush_champion', icon: '🔥', name: 'Rush Champion', desc: 'Beat all five bosses in Boss Rush.', spoiler: true },
  { id: 'endless_30', icon: '🌀', name: 'Into the Endless', desc: 'Reach Floor 30 in the Endless Depths.', spoiler: true },
  { id: 'endless_40', icon: '🌘', name: 'Deepest Echo', desc: 'Reach Floor 40 in the Endless Depths.', spoiler: true },
  { id: 'endless_50', icon: '🌑', name: 'Heart of the Abyss', desc: 'Reach Floor 50 in the Endless Depths.', spoiler: true },
  { id: 'endless_rush_10', icon: '🌋', name: 'Endless Gauntlet', desc: 'Reach Stage 11+ (Depth 50 defeated) in Endless Boss Rush.', spoiler: true },
  { id: 'heroic_win', icon: '🏆', name: 'Heroic Deed', desc: 'Win a Heroic run.' },
  { id: 'short_win', icon: '⚡', name: 'Sprinter', desc: 'Win a Short Run.' },
  { id: 'challenger', icon: '🎯', name: 'Challenger', desc: 'Win with at least one challenge on.' },
  { id: 'gauntlet', icon: '💀', name: 'The Gauntlet', desc: 'Win with three or more challenges on.' },
  { id: 'ascension_win', icon: '🔺', name: 'Ascendant', desc: 'Win at Ascension 1 or higher.' },
  { id: 'ascension_5', icon: '🔻', name: 'Peak Ascension', desc: 'Win at Ascension 5.' },
  { id: 'teetotal_win', icon: '🚱', name: 'Teetotaller', desc: 'Win without drinking a single potion.' },
  { id: 'pure_win', icon: '📜', name: 'Unforged', desc: 'Win without reading a Scroll of Tempering.' },
  { id: 'speedrunner', icon: '⏱️', name: 'Swift Descent', desc: 'Win a full run in under 15,000 turns.' },
  { id: 'deep_10', icon: '🪜', name: 'Into the Deep', desc: 'Reach Floor 10.' },
  { id: 'deep_20', icon: '🕳️', name: 'The Deep Places', desc: 'Reach Floor 20.' },
  { id: 'level_15', icon: '⭐', name: 'Seasoned', desc: 'Reach hero level 15.' },
  { id: 'slayer_100', icon: '☠️', name: 'Centurion', desc: 'Slay 100 monsters in one run.' },
  { id: 'quest_done', icon: '🤝', name: 'Good Samaritan', desc: 'Complete a quest for someone in the dungeon.' },
  { id: 'questmaster', icon: '📯', name: 'Questmaster', desc: 'Complete three quests in one run.' },
  { id: 'flawless_duel', icon: '🤺', name: 'Untouched', desc: "Win the Ashen Fencing Master's flawless duel." },
  { id: 'rescuer', icon: '⛓️‍💥', name: 'Chainbreaker', desc: 'Free a shackled prisoner.' },
  // content expansion: secrets, relics, lairs, the new quests and omens
  { id: 'wall_reader', icon: '👁️', name: 'Wall Reader', desc: 'Find a hidden chamber by reading its wall.' },
  { id: 'relic_bearer', icon: '★', name: 'Relic Bearer', desc: 'Carry a legendary artifact.' },
  { id: 'reliquarian', icon: '🏺', name: 'Reliquarian', desc: 'Carry three legendary artifacts at once.' },
  { id: 'lairbreaker', icon: '🦴', name: 'Lairbreaker', desc: 'Defeat a regional terror in its lair.' },
  { id: 'lamplighter', icon: '🕯️', name: 'The Avenues Lit', desc: "Relight the Court Lamplighter's lamps.", spoiler: true },
  { id: 'last_verse', icon: '📖', name: 'The Last Verse', desc: "Gather the Ember Scribe's torn hymn pages.", spoiler: true },
  { id: 'silent_win', icon: '🔕', name: 'Alone in the Dark', desc: 'Win under the Silent Depths omen.' },
  { id: 'iron_win', icon: '⛓️', name: 'Ironbound', desc: 'Win an Iron Expedition.' },
  { id: 'forgotten_win', icon: '🌫️', name: 'Unremembered', desc: 'Win under The Forgotten omen.' },
  // Boss counterplay achievements (#29)
  { id: 'counter_mire', icon: '⚡', name: 'Grounded Current', desc: 'Shock the Mire Sovereign in its own pool and defeat it.', spoiler: true },
  { id: 'counter_vex', icon: '🕯️', name: 'Light-Pinned', desc: 'Pin Vex, the Razor Phantom in firelight and defeat him.', spoiler: true },
  { id: 'counter_colossus', icon: '🔋', name: 'Short Circuit', desc: 'Overload a charged pylon against the Ironclad Colossus and defeat it.', spoiler: true },
  { id: 'counter_auric', icon: '🪙', name: 'Tax Audit', desc: 'Defeat Sovereign Auric with no Golden Tithe left on the floor.', spoiler: true },
  { id: 'counter_vaelor', icon: '🔥', name: 'Unbroken Flame', desc: "Defeat Vaelor after his eclipse with the hall's sconces burning.", spoiler: true },
  // endings round: what became of the Heart, and what is learnt across runs (these are given by save/settle.ts)
  { id: 'ending_rekindled', icon: '🔥', name: 'The Lamps Relit', desc: 'Give the Heart back to be a fire again.', hidden: true },
  { id: 'ending_long_dark', icon: '🌑', name: 'The Long Dark', desc: 'Give the Heart to the ones who were forgotten.', hidden: true },
  { id: 'ending_last_verse', icon: '⭕', name: 'The Song Finished', desc: 'Break the Heart, and let everything sleep.', hidden: true },
  { id: 'ending_tenth_watch', icon: '🕯️', name: 'The Tenth Watch', desc: 'Keep the Heart burning low, and stay to mind it.', hidden: true },
  { id: 'many_ends', icon: '🔀', name: 'No One Answer', desc: 'Bring three different stories to an end.', spoiler: true },
  { id: 'remembered', icon: '🦴', name: 'Somebody You Knew', desc: 'Come across what one of your own earlier heroes left behind.' },
  { id: 'naturalist', icon: '🔎', name: 'Field Notes', desc: 'Learn the ways of ten different creatures.' },
  { id: 'six_callings', icon: '🎭', name: 'Six Callings', desc: 'Reach Floor 5 with every class.' },
];

/** Every achievement the run's current state satisfies. */
export function achievementsFor(state: GameState): string[] {
  if (isSideRun(state.config)) return [];
  const out: string[] = [];
  const h = state.hero;
  const cfg = state.config;
  const rush = Boolean(cfg.bossRush);
  const won = state.status === 'victory';
  const rs = state.runStats;
  if (h.kills >= 1) out.push('first_blood');
  if (h.gold >= 500) out.push('hoarder');
  if (!rush) {
    if (state.floors[5]?.bossDefeated) out.push('mire_slayer');
    if (state.floors[10]?.bossDefeated) out.push('gaol_slayer');
    if (state.floors[15]?.bossDefeated) out.push('colossus_slayer');
    if (state.floors[20]?.bossDefeated) out.push('king_slayer');
    if (state.hasAmulet) out.push('heart_slayer');
    if (h.deepestFloor >= 10) out.push('deep_10');
    if (h.deepestFloor >= 20) out.push('deep_20');
  }
  if (cfg.endless && h.deepestFloor >= 30) out.push('endless_30');
  if (cfg.endless && h.deepestFloor >= 40) out.push('endless_40');
  if (cfg.endless && h.deepestFloor >= 50) out.push('endless_50');
  if (rush && cfg.endlessRush && (state.rush?.stage ?? 0) >= 10) out.push('endless_rush_10');
  if (h.level >= 15) out.push('level_15');
  if (h.kills >= 100) out.push('slayer_100');
  if ((rs?.quests ?? 0) >= 1) out.push('quest_done');
  if ((rs?.quests ?? 0) >= 3) out.push('questmaster');
  if (rs?.flawless) out.push('flawless_duel');
  if (rs?.rescues) out.push('rescuer');
  const floors = Object.values(state.floors ?? {});
  if (floors.some((f) => f?.chamber?.entered)) out.push('wall_reader');
  const relics = new Set([...h.inventory, ...wornItems(h)].filter((i) => isLegendaryArtifact(i.templateId)).map((i) => i.templateId)).size;
  if (relics >= 1) out.push('relic_bearer');
  if (relics >= 3) out.push('reliquarian');
  if (floors.some((f) => f?.chamber?.defeated)) out.push('lairbreaker');
  if (floors.some((f) => f?.questNpc?.kind === 'kindle' && f.questNpc.rewardClaimed)) out.push('lamplighter');
  if (floors.some((f) => f?.questNpc?.kind === 'gather' && f.questNpc.rewardClaimed)) out.push('last_verse');
  for (const cp of rs?.bossCounterplays ?? []) {
    if (!out.includes(cp)) out.push(cp);
  }
  if (won) {
    if (rush) {
      out.push('rush_champion');
    } else {
      out.push(`win_${h.heroClass}`);
      if (state.ascending) out.push('true_ascender');
      if (state.ending && ACHIEVEMENT_DEFS.some((a) => a.id === `ending_${state.ending}`)) out.push(`ending_${state.ending}`);
      if (cfg.seed.startsWith('DAILY-')) out.push('daily_win');
      if (cfg.heroic) out.push('heroic_win');
      if (cfg.maxDepth === 10) out.push('short_win');
      const ch = cfg.challenges?.length ?? 0;
      if (ch >= 1) out.push('challenger');
      if (ch >= 3) out.push('gauntlet');
      if ((cfg.ascensionLevel ?? 0) >= 1) out.push('ascension_win');
      if ((cfg.ascensionLevel ?? 0) >= 5) out.push('ascension_5');
      if ((rs?.potions ?? 0) === 0) out.push('teetotal_win');
      if ((rs?.upgrades ?? 0) === 0) out.push('pure_win');
      if (cfg.maxDepth >= 25 && state.turn < 15000) out.push('speedrunner');
      if (cfg.challenges?.includes('silent_depths')) out.push('silent_win');
      if (cfg.challenges?.includes('iron_expedition')) out.push('iron_win');
      if (cfg.challenges?.includes('forgotten')) out.push('forgotten_win');
    }
  }
  return out;
}

/** Shorten "Slain by gnoll brute on Floor 3" style causes to the killer, for the deaths-by-cause table. */
export function deathCauseKey(cause: string): string {
  const m = /^Slain by (.+?) on Floor \d+/i.exec(cause.trim());
  return (m ? m[1] : cause || 'unknown').trim().toLowerCase().slice(0, 40) || 'unknown';
}
