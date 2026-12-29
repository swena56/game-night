/**
 * The end of a run, settled once. Everything a finished run earns or teaches is written here, in one commit (kv.ts), and
 * the run's id goes into the ledger with it: a page closed at the wrong moment, a reload, a second call or an old save
 * reopened can neither lose the reward nor pay it twice.
 *
 * What pays: an ordinary run pays everything. A seed the player chose (typed in, bookmarked or replayed) pays knowledge,
 * endings, badges and a place in the archive, but no embers, Ascension or class badge, since it can be learnt by heart.
 * Boss Rush and practice keep what they always kept.
 */
import { wornItems } from '../core/equipment';
import { runDeeds } from '../core/chronicle';
import { HERO_CLASS_DEFS, getRegionForDepth } from '../core/content';
import type { CoopGameState } from '../core/coopTypes';
import { ENDINGS, isEndingId, type EndingId } from '../core/endings';
import { runDiscoveries } from '../core/codexDiscoveries';
import { bossesFelledBy, runEmbers, TROPHY_DEFS } from '../core/hearth';
import { ACHIEVEMENT_DEFS, achievementsFor } from '../core/meta';
import { ORIGIN_BY_ID, originsOpen } from '../core/origins';
import { buildRunRecord, omenName, paysProgress, personalRecords, runEntryOf, type RunRecord } from '../core/runRecord';
import { isSideRun } from '../core/runModes';
import type { ChallengeId, GameState, HeroClass, Item } from '../core/types';
import { fileRun, loadArchive } from './archive';
import { commit } from './kv';
import { foeKnowledge, learnFoes, loadProfile, saveProfile, type Profile } from './profile';
import {
  getDailyDateKey, loadClassWins, loadCodex, loadLifetimeStats, loadUnlockedAchievements, loadUnlockedAscension, mergeCodex, recordBossResults, recordClassWin,
  recordExpeditionCompletion, recordExpeditionProgress, recordLifetimeRun, recordRunEmbers, recordRunHonours, saveDailyScore, saveEndlessHallOfFame, saveEndlessScore,
  unlockAchievementIds, unlockNextAscension,
} from './storage';

export interface Opened {
  icon: string;
  /** "New origin", "New omen"… */
  kind: string;
  name: string;
}

export interface Settlement {
  runId: string;
  /** It had been settled before: nothing was written, this is what the archive holds. */
  already: boolean;
  /** False when storage refused; the run still shows, and says so. */
  saved: boolean;
  record: RunRecord | null;
  embers: number | null;
  /** The first time this ending has been seen. */
  newEnding?: EndingId;
  /** Badges first earned with this run, by id. */
  badges: string[];
  opened: Opened[];
  /** Personal records this run now holds, by label. */
  bests: string[];
}

/** Which omens can be chosen. None before a first run is over; the later ones answer to something found. */
export const OMEN_OPENS: Partial<Record<ChallengeId, { hint: string; open: (k: OpenedBy) => boolean }>> = {
  keen_hunters: { hint: 'Learn the ways of three creatures.', open: (k) => k.studied >= 3 },
  lean_markets: { hint: 'Carry a great deal of gold at once.', open: (k) => k.badges.includes('hoarder') },
  restless_dark: { hint: 'Stay in the dark long enough to be noticed.', open: (k) => k.met.includes('hollow') },
  thin_mind: { hint: 'Finish a run having come apart, once.', open: (k) => k.flags.includes('thin_mind') },
};

export interface OpenedBy {
  badges: string[];
  met: string[];
  endings: string[];
  flags: string[];
  studied: number;
}

export function openedBy(p: Profile = loadProfile()): OpenedBy {
  const met = loadCodex().enemies;
  return { badges: loadUnlockedAchievements(), met, endings: Object.keys(p.endings), flags: p.flags, studied: Object.keys(p.foes).filter((k) => foeKnowledge(k, true, p) === 3).length };
}

export const omenOpen = (id: ChallengeId, k: OpenedBy): boolean => OMEN_OPENS[id]?.open(k) ?? true;
/** Whether this player has finished a run: before that the menus keep to the essentials. */
export const hasFinishedRun = (k: Pick<OpenedBy, 'flags'> = openedBy()): boolean => k.flags.includes('finished') || loadLifetimeStats().runs > 0;

function openList(k: OpenedBy): Opened[] {
  const out: Opened[] = originsOpen(k).map((id) => ({ icon: ORIGIN_BY_ID.get(id)!.icon, kind: 'New origin', name: ORIGIN_BY_ID.get(id)!.name }));
  for (const id of Object.keys(OMEN_OPENS) as ChallengeId[]) if (omenOpen(id, k)) out.push({ icon: '☄️', kind: 'New omen', name: omenName(id) });
  const asc = loadUnlockedAscension();
  if (asc > 0) out.push({ icon: '🔺', kind: 'New difficulty', name: `Ascension ${asc}` });
  for (const c of loadClassWins()) if (!c.includes(':')) out.push({ icon: '🏅', kind: 'New variant', name: `Heroic ${HERO_CLASS_DEFS[c as keyof typeof HERO_CLASS_DEFS]?.name ?? c}` });
  return out;
}

/** Badges that come from many runs together. */
function lifetimeBadges(p: Profile): string[] {
  const out: string[] = [];
  if (Object.keys(p.endings).length >= 3) out.push('many_ends');
  if (p.met.length) out.push('remembered');
  if (Object.keys(p.foes).filter((k) => foeKnowledge(k, true, p) === 3).length >= 10 && p.flags.includes('studied')) out.push('naturalist');
  const deep = loadLifetimeStats().bestDepthByClass;
  if (['warrior', 'mage', 'rogue', 'huntress', 'duelist', 'cleric'].every((c) => (deep[c] ?? 0) >= 5)) out.push('six_callings');
  return out;
}

const localDay = (d: Date): string => d.toLocaleDateString('en-CA'); // the player's own day, YYYY-MM-DD

/** What the leg below floor 25 pays, alone or in a party. */
const legEmbers = (deepest: number, echoes: number): number => Math.min(200, Math.max(0, deepest - 25) * 6 + echoes * 15);
const legMilestones = (deepest: number): string[] => [30, 40, 50].filter((d) => deepest >= d).map((d) => `trophy_abyss_${d}`);

/** The ledger id of what is being settled: an Endless leg is its own, after the win it carried on from. */
export function ledgerId(state: Pick<GameState, 'config'>): string {
  return `${state.config.runId ?? `seed:${state.config.seed}`}${state.config.endless ? '~endless' : ''}`;
}

/** True when a saved run has already been paid out, and so must not be played on. */
export function alreadyOver(saved: Pick<GameState, 'config'>): boolean {
  return Boolean(saved.config?.runId) && loadProfile().settled.includes(ledgerId(saved));
}

function settled(id: string, runId: string): Settlement {
  return { runId, already: true, saved: true, record: loadArchive().find((r) => r.id === runId) ?? null, embers: null, badges: [], opened: [], bests: [] };
}

/** `announced`: badges the page saw earned for the first time while the run was on (they are stored as they come). */
export function settleRun(state: GameState, display: (i: Item) => string, announced: readonly string[] = [], now = new Date()): Settlement {
  const cfg = state.config;
  const runId = cfg.runId ?? `seed:${cfg.seed}`;
  const id = ledgerId(state);
  if (state.status === 'playing' || isSideRun(cfg)) return { runId, already: false, saved: true, record: null, embers: null, badges: [], opened: [], bests: [] };
  if (loadProfile().settled.includes(id)) return settled(id, runId);

  const before = openList(openedBy()).map((o) => `${o.kind}:${o.name}`);
  const hadBadges = new Set(loadUnlockedAchievements());
  const h = state.hero;
  const won = state.status === 'victory';
  const pays = paysProgress(cfg);
  const leg = Boolean(cfg.endless);
  const found = runDiscoveries(state);
  const record = buildRunRecord(state, { id: runId, date: now.toISOString() }, display);
  const out: Settlement = { runId, already: false, saved: true, record, embers: null, badges: [], opened: [], bests: [] };

  out.saved = commit(() => {
    const p = loadProfile();
    p.settled.push(id);
    if (!p.flags.includes('finished')) p.flags.push('finished');
    learnFoes(p, state.chronicle, Object.keys(runDeeds(state)));
    if (Object.keys(state.chronicle?.kills ?? {}).length && !p.flags.includes('studied')) p.flags.push('studied');
    if ((state.chronicle?.sanityLow ?? 100) < 20 && !p.flags.includes('thin_mind')) p.flags.push('thin_mind');
    if (isEndingId(state.ending)) {
      const had = p.endings[state.ending];
      if (!had) out.newEnding = state.ending;
      p.endings[state.ending] = had ? { ...had, times: had.times + 1 } : { first: localDay(now), times: 1, heroClass: h.heroClass, name: state.chronicle?.name };
    }
    saveProfile(p);

    mergeCodex(state.discoveredEnemies, [...state.identifiedTemplates, ...found.items], found);
    if (!leg) recordBossResults(found.bossesSlain, found.slainBy);
    else if (found.slainBy) recordBossResults([], found.slainBy);
    if (!cfg.bossRush) {
      recordExpeditionProgress(h.deepestFloor, state.visitedRegions);
      if (won && !leg) recordExpeditionCompletion(cfg.maxDepth);
      if (!leg) recordLifetimeRun({ heroClass: h.heroClass, outcome: won ? 'victory' : 'dead', kills: h.kills, turns: state.turn, deepest: h.deepestFloor, cause: state.causeOfDeath });
    }
    if (won && pays && !leg && cfg.maxDepth >= 10) {
      // a five-floor win is a win, but not one that opens the next Ascension or a Heroic class
      if (!cfg.aids?.length) unlockNextAscension(cfg.ascensionLevel ?? 0);
      recordClassWin(h.heroClass, Boolean(cfg.heroic));
    }
    if (pays && !leg) {
      out.embers = runEmbers({ deepest: h.deepestFloor, bossesFelled: bossesFelledBy(h.deepestFloor, cfg.maxDepth, won), victory: won, omens: cfg.challenges ?? [] });
      recordRunEmbers(out.embers);
      recordRunHonours({
        bosses: found.bossesSlain,
        mastery: state.weaponMasteryKills,
        memorial: won
          ? {
              id: runId, date: localDay(now), heroName: state.chronicle?.name ?? h.name, heroClass: h.heroClass, subclass: h.subclass, level: h.level,
              deepest: h.deepestFloor, turns: state.turn, score: state.score,
              weaponName: h.equipment.weapon ? display(h.equipment.weapon) : undefined,
              armorName: h.equipment.armor ? display(h.equipment.armor) : undefined,
              relics: [...(h.runRelics ?? [])],
            }
          : undefined,
      });
    }
    if (leg) {
      const echoes = Object.values(state.floors ?? {}).filter((f) => f && f.depth > 25 && f.bossDefeated).length;
      const endlessMilestones = [
        ...legMilestones(h.deepestFloor),
        ...(cfg.bossRush && cfg.endlessRush && (state.rush?.stage ?? 0) >= 10 ? ['trophy_rush_endless'] : []),
      ];
      if (!isSideRun(cfg) && runEntryOf(cfg) !== 'seeded' && (pays || cfg.endlessRush)) {
        const endlessEmbers = cfg.bossRush
          ? Math.min(200, Math.max(0, ((state.rush?.stage ?? 0) - 4) * 15))
          : legEmbers(h.deepestFloor, echoes);
        out.embers = endlessEmbers;
        if (endlessEmbers > 0) recordRunEmbers(endlessEmbers);
        recordRunHonours({
          bosses: found.bossesSlain,
          mastery: state.weaponMasteryKills,
          endlessMilestones,
        });
      }
      if (!cfg.bossRush) {
        saveEndlessScore(cfg.seed, { depth: h.deepestFloor, score: state.score, heroClass: h.heroClass, date: localDay(now) });
      }
      saveEndlessHallOfFame({
        seed: cfg.seed,
        depth: h.deepestFloor,
        score: state.score,
        heroClass: h.heroClass,
        date: localDay(now),
        mode: cfg.bossRush ? 'rush' : cfg.abyssalStart ? 'standalone' : 'carried',
        echoesSlain: echoes,
      });
      // the archive keeps one record for the run: the win, and how much further it went
      const win = loadArchive().find((r) => r.id === runId);
      if (win) Object.assign(record, { outcome: win.outcome, ending: win.ending, maxDepth: win.maxDepth, depth: h.deepestFloor });
    }
    if (runEntryOf(cfg) === 'daily') {
      saveDailyScore({ dateKey: cfg.seed.slice(6) || getDailyDateKey(), heroClass: h.heroClass, depth: h.deepestFloor, turns: state.turn, score: state.score, outcome: state.status as 'victory' | 'dead' });
    }
    const runs = fileRun(record);
    out.bests = personalRecords(runs).filter((r) => r.run.id === runId).map((r) => r.label);
    const all = unlockAchievementIds([...achievementsFor(state), ...lifetimeBadges(p)]);
    out.badges = [...new Set([...announced, ...all.filter((b) => !hadBadges.has(b))])].filter((b) => ACHIEVEMENT_DEFS.some((d) => d.id === b));
    out.opened = openList(openedBy(p)).filter((o) => !before.includes(`${o.kind}:${o.name}`));
  });
  return out;
}

/** A run given up on: what it learnt is kept, nothing is paid, and it can't be picked up again. */
export function settleAbandoned(state: GameState): void {
  if (state.status !== 'playing' || isSideRun(state.config)) return;
  const id = ledgerId(state);
  commit(() => {
    const p = loadProfile();
    if (p.settled.includes(id)) return;
    p.settled.push(id);
    learnFoes(p, state.chronicle, Object.keys(runDeeds(state)));
    saveProfile(p);
    mergeCodex(state.discoveredEnemies, state.identifiedTemplates, runDiscoveries(state));
  });
}

/** A co-op expedition, settled for this player on this device. Matches and Boss Rush are not expeditions. */
export function settleCoopRun(cs: CoopGameState, playerId: string, now = new Date()): Settlement {
  const runId = `coop:${cs.roomCode}:${cs.settings.seed}`;
  const me = cs.heroes[playerId];
  const none: Settlement = { runId, already: false, saved: true, record: null, embers: null, badges: [], opened: [], bests: [] };
  if (!me || cs.match || cs.settings.bossRush || cs.status === 'playing') return none;
  const leg = Boolean(cs.settings.endless); // below floor 25, after the win it carried on from
  const id = leg ? `${runId}~endless` : runId;
  if (loadProfile().settled.includes(id)) return settled(id, runId);
  const won = cs.status === 'victory';
  const deepest = me.deepestFloor ?? cs.currentDepth;
  const felled = bossesFelledBy(deepest, cs.settings.maxDepth, won);
  const ending = isEndingId(cs.ending) ? cs.ending : undefined;
  const record: RunRecord = {
    v: 2, id: runId, date: now.toISOString(), seed: cs.settings.seed, outcome: won ? 'victory' : 'dead', ending, name: me.playerName,
    heroClass: me.heroClass, subclass: me.subclass !== 'none' ? me.subclass : undefined, difficulty: cs.settings.difficulty, maxDepth: cs.settings.maxDepth,
    depth: won ? deepest : cs.currentDepth, level: me.level, turns: cs.turnId, kills: me.kills, score: cs.score, cause: cs.causeOfDeath,
    goldFound: cs.goldFound ?? cs.sharedGold, goldSpent: cs.chronicle?.goldSpent ?? 0, bounties: cs.bountiesDone ?? 0,
    damageDealt: me.damageDealt, damageTaken: me.damageTaken,
    bosses: TROPHY_DEFS.slice(0, felled).map((t) => t.bossKind),
    finalGear: wornItems(me).map((i) => i.name),
    relics: me.runRelics?.length ? [...me.runRelics] : undefined, sanityLow: cs.chronicle?.sanityLow,
    party: cs.heroOrder.map((id) => cs.heroes[id]?.playerName).filter((n): n is string => Boolean(n)),
    aids: me.aids?.length ? [...me.aids] : undefined,
  };
  const out: Settlement = { ...none, record };
  out.saved = commit(() => {
    const p = loadProfile();
    p.settled.push(id);
    if (!p.flags.includes('finished')) p.flags.push('finished');
    learnFoes(p, cs.chronicle, Object.keys(runDeeds(cs)));
    if (ending) {
      const had = p.endings[ending];
      if (!had) out.newEnding = ending;
      p.endings[ending] = had ? { ...had, times: had.times + 1 } : { first: localDay(now), times: 1, heroClass: me.heroClass as HeroClass, name: me.playerName };
    }
    saveProfile(p);
    recordExpeditionProgress(deepest, [getRegionForDepth(cs.currentDepth)]);
    if (leg) {
      const echoes = Object.values(cs.floors ?? {}).filter((f) => f && f.depth > 25 && f.bossDefeated).length;
      out.embers = legEmbers(deepest, echoes);
      if (out.embers > 0) recordRunEmbers(out.embers);
      recordRunHonours({ bosses: [], endlessMilestones: legMilestones(deepest) });
      saveEndlessHallOfFame({ seed: cs.settings.seed, depth: deepest, score: cs.score, heroClass: me.heroClass as HeroClass, date: localDay(now), mode: 'carried', echoesSlain: echoes });
      // the archive keeps one record for the run: the win, and how much further the party went
      const win = loadArchive().find((r) => r.id === runId);
      if (win) Object.assign(record, { outcome: win.outcome, ending: win.ending, maxDepth: win.maxDepth, depth: deepest });
      fileRun(record);
      return;
    }
    if (won) recordExpeditionCompletion(cs.settings.maxDepth);
    out.embers = runEmbers({ deepest, bossesFelled: felled, victory: won, omens: 0 });
    recordRunEmbers(out.embers);
    recordRunHonours({
      // one guardian per region, in the order of the trophies
      bosses: TROPHY_DEFS.slice(0, felled).map((t) => t.bossKind),
      memorial: won
        ? {
            id: runId, date: localDay(now), heroName: me.playerName, heroClass: me.heroClass, subclass: me.subclass, level: me.level, deepest, turns: cs.turnId,
            score: cs.score, weaponName: me.equipment.weapon?.name, armorName: me.equipment.armor?.name, relics: [...(me.runRelics ?? [])],
          }
        : undefined,
    });
    const had = new Set(loadUnlockedAchievements());
    const earned = [...(ending && ACHIEVEMENT_DEFS.some((a) => a.id === `ending_${ending}`) ? [`ending_${ending}`] : []), ...lifetimeBadges(p)];
    out.badges = earned.filter((b) => !had.has(b));
    if (earned.length) unlockAchievementIds(earned);
    fileRun(record);
  });
  return out;
}

export const endingTitle = (id: EndingId): string => ENDINGS[id].title;
