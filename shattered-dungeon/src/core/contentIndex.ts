/**
 * Content architecture (content-expansion phase, section 1).
 *
 * One place that knows every content table in the game and checks that they agree with each other. Content lives in
 * data tables next to the systems that run it (enemies in content.ts, signature moves in enemyMoves.ts, set pieces in
 * encounters.ts, landmarks in worldPlaces.ts, …); this module does not move them. It lists them, counts them, and
 * runs named checks over them:
 *
 *   - references: every enemy kind, item template, journal entry, region or boss a table names exists
 *   - duplicates: no two definitions share an id within a table
 *   - completeness: every enemy has an AI role, a signature move (or a boss script), a creature voice and a model
 *   - requirements: spawn tables are never empty, mysteries need no more clues than they list, challenge sets that
 *     contradict each other are refused
 *   - generated floors: a census over real generated floors finds every enemy kind and item template they place,
 *     catching references written inline in the generator
 *
 * New content modules register their own checks with `registerContentCheck`, so adding a table never means editing
 * this file's core. `scripts/validateContent.ts` runs everything from the command line; tests/content_validation
 * runs it in CI.
 */
import { ALCHEMY_RECIPES, CHALLENGE_DEFS, ENEMY_AI_ROLES, ENEMY_TEMPLATES, ITEM_TEMPLATES, LORE_PAGES, REGION_META } from './content';
import { ACHIEVEMENT_DEFS } from './meta';
import { FOE_MOVES } from './enemyMoves';
import { BOSS_SCRIPTS } from './bossScripts';
import { ENCOUNTER_DEFS } from './encounters';
import { ROOM_TEMPLATES } from './roomTemplates';
import { LANDMARKS, LATE_SCENES, STORY_SCENES, type StoryDef } from './worldPlaces';
import { BOSS_ENTRY, BOSS_INTRO_LINE, BOSS_LAST_WORDS, JOURNAL_ENTRIES, MYSTERIES } from './worldLore';
import { RELIC_DEFS } from './relics';
import { BOON_DEFS } from './boons';
import { REGIONAL_ENCOUNTERS } from './regionalContent';
import { REGIONAL_ROOMS, SMALL_SCENES } from './regionalRooms';
import { generateFloor, regionSpawnTable } from './dungeon';
import { creatureVoice } from '../audio/creatureVoice';
import type { EnemyKind, RegionId } from './types';

export type IssueSeverity = 'error' | 'warn';

export interface ContentIssue {
  severity: IssueSeverity;
  /** The check that found it. */
  check: string;
  /** Table and id of the definition at fault, e.g. `encounters:vole_warren`. */
  where: string;
  message: string;
}

export interface ContentCheckCtx {
  /** True when the enemy kind has a model (the render layer passes this in; core never imports three.js). */
  hasModel?: (kind: EnemyKind) => boolean;
  /** Floors per depth for the generated-floor census (0 skips it). */
  censusSeeds?: number;
}

export interface ContentCheck {
  id: string;
  run(ctx: ContentCheckCtx, report: (severity: IssueSeverity, where: string, message: string) => void): void;
}

export const REGIONS: readonly RegionId[] = ['sewers', 'prison', 'caves', 'metropolis', 'halls'];

const checks: ContentCheck[] = [];

/** Add a check. Content modules call this at import time; re-registering an id replaces it. */
export function registerContentCheck(check: ContentCheck): void {
  const i = checks.findIndex((c) => c.id === check.id);
  if (i >= 0) checks[i] = check;
  else checks.push(check);
}

export function contentChecks(): readonly ContentCheck[] {
  return checks;
}

const isEnemy = (k: string): k is EnemyKind => k in ENEMY_TEMPLATES;
const isItem = (t: string): boolean => t in ITEM_TEMPLATES;
const isRegion = (r: string): r is RegionId => (REGIONS as readonly string[]).includes(r);

function dupes(ids: readonly string[]): string[] {
  const seen = new Set<string>();
  const out = new Set<string>();
  for (const id of ids) (seen.has(id) ? out : seen).add(id);
  return [...out];
}

/** A summary of every table: what is defined and how much of it. */
export function contentCensus(): Record<string, number> {
  return {
    enemies: Object.keys(ENEMY_TEMPLATES).length,
    bosses: Object.keys(BOSS_SCRIPTS).length,
    items: Object.keys(ITEM_TEMPLATES).length,
    encounters: ENCOUNTER_DEFS.length,
    roomTemplates: ROOM_TEMPLATES.length,
    landmarks: LANDMARKS.length,
    storyScenes: STORY_SCENES.length + LATE_SCENES.length,
    journalEntries: JOURNAL_ENTRIES.length,
    mysteries: MYSTERIES.length,
    relics: RELIC_DEFS.length,
    boons: BOON_DEFS.length,
    achievements: ACHIEVEMENT_DEFS.length,
    challenges: CHALLENGE_DEFS.length,
    alchemy: ALCHEMY_RECIPES.length,
    regionalEncounters: REGIONAL_ENCOUNTERS.length,
    regionalRooms: REGIONAL_ROOMS.length,
    ...Object.fromEntries(extraCensus.map(([k, f]) => [k, f()])),
  };
}

const extraCensus: [string, () => number][] = [];
/** Content modules add their table to the census here. */
export function registerCensus(name: string, count: () => number): void {
  const i = extraCensus.findIndex(([k]) => k === name);
  if (i >= 0) extraCensus[i] = [name, count];
  else extraCensus.push([name, count]);
}

// ---------------------------------------------------------------------------------------------------------------
// Core checks
// ---------------------------------------------------------------------------------------------------------------

registerContentCheck({
  id: 'enemies',
  run(ctx, report) {
    for (const [kind, tpl] of Object.entries(ENEMY_TEMPLATES)) {
      const where = `enemies:${kind}`;
      if ((tpl as { kind?: string }).kind && (tpl as { kind?: string }).kind !== kind) report('error', where, `template kind is "${(tpl as { kind: string }).kind}"`);
      if (!ENEMY_AI_ROLES[kind as EnemyKind]) report('error', where, 'no AI role');
      const boss = kind in BOSS_SCRIPTS;
      if (!boss && !(kind in FOE_MOVES)) report('error', where, 'no signature move (FOE_MOVES) and no boss script');
      if (!creatureVoice(kind)) report('warn', where, 'no creature voice');
      if (ctx.hasModel && !ctx.hasModel(kind as EnemyKind)) report('warn', where, 'no sculpted model (falls back to a primitive)');
    }
    for (const kind of Object.keys(FOE_MOVES)) if (!isEnemy(kind)) report('error', `moves:${kind}`, 'signature move for an unknown enemy');
    for (const kind of Object.keys(ENEMY_AI_ROLES)) if (!isEnemy(kind)) report('error', `roles:${kind}`, 'AI role for an unknown enemy');
  },
});

registerContentCheck({
  id: 'bosses',
  run(_ctx, report) {
    for (const kind of Object.keys(BOSS_SCRIPTS)) {
      const where = `bosses:${kind}`;
      if (!isEnemy(kind)) report('error', where, 'boss script for an unknown enemy');
      if (!BOSS_INTRO_LINE[kind as EnemyKind]) report('error', where, 'no introduction line');
      if (!BOSS_ENTRY[kind as EnemyKind]) report('error', where, 'no journal entry');
      if (!BOSS_LAST_WORDS[kind as EnemyKind]) report('error', where, 'no defeat line');
    }
  },
});

registerContentCheck({
  id: 'spawn-tables',
  run(_ctx, report) {
    for (const region of REGIONS) {
      for (let local = 1; local <= 5; local++) {
        const where = `spawns:${region}/${local}`;
        const table = regionSpawnTable(region, local);
        if (!table?.length) {
          report('error', where, 'empty spawn table');
          continue;
        }
        if (!table.some((e) => e.weight > 0)) report('error', where, 'every weight is zero');
        for (const e of table) {
          if (!isEnemy(e.item)) report('error', where, `unknown enemy "${e.item}"`);
          else if (e.item in BOSS_SCRIPTS) report('error', where, `boss "${e.item}" in an ordinary spawn table`);
          if (e.weight < 0) report('error', where, `negative weight for ${e.item}`);
        }
      }
    }
  },
});

registerContentCheck({
  id: 'encounters',
  run(_ctx, report) {
    for (const d of dupes(ENCOUNTER_DEFS.map((e) => e.id))) report('error', `encounters:${d}`, 'duplicate id');
    for (const e of ENCOUNTER_DEFS) {
      const where = `encounters:${e.id}`;
      if (!isRegion(e.region)) report('error', where, `unknown region "${e.region}"`);
      if (!e.members.length) report('error', where, 'no members');
      if (e.members.filter((m) => m.role === 'ward').length > 1) report('error', where, 'more than one ward');
      if (e.members.some((m) => m.role === 'guard') && !e.members.some((m) => m.role === 'ward')) report('error', where, 'guards with nothing to guard');
      for (const m of e.members) if (!isEnemy(m.kind)) report('error', where, `unknown enemy "${m.kind}"`);
      if (!e.clue) report('warn', where, 'no clue line');
    }
    for (const r of REGIONS) if (!ENCOUNTER_DEFS.some((e) => e.region === r)) report('warn', `encounters:${r}`, 'region has no set piece');
  },
});

registerContentCheck({
  id: 'places',
  run(_ctx, report) {
    for (const d of dupes(ROOM_TEMPLATES.map((t) => t.id))) report('error', `roomTemplates:${d}`, 'duplicate id');
    for (const t of ROOM_TEMPLATES) {
      const where = `roomTemplates:${t.id}`;
      if (!isRegion(t.region)) report('error', where, `unknown region "${t.region}"`);
      const w = t.rows[0]?.length ?? 0;
      if (!w || t.rows.some((r) => r.length !== w)) report('error', where, 'ragged layout');
      if (!t.rows.join('').match(/[PR]/)) report('error', where, 'layout has no reward tile');
      for (const r of t.rewards) if (!isItem(r)) report('error', where, `unknown reward item "${r}"`);
    }
    for (const d of dupes(LANDMARKS.map((l) => l.id))) report('error', `landmarks:${d}`, 'duplicate id');
    const entries = new Set(JOURNAL_ENTRIES.map((e) => e.id));
    for (const l of LANDMARKS) {
      const where = `landmarks:${l.id}`;
      if (!isRegion(l.region)) report('error', where, `unknown region "${l.region}"`);
      if (!entries.has(l.entry)) report('error', where, `unknown journal entry "${l.entry}"`);
      const w = l.rows[0]?.length ?? 0;
      if (!w || l.rows.some((r) => r.length !== w)) report('error', where, 'ragged layout');
    }
    const scenes: readonly StoryDef[] = [...STORY_SCENES, ...LATE_SCENES, ...REGIONAL_ROOMS, ...SMALL_SCENES];
    for (const d of dupes(scenes.map((s) => s.id))) report('error', `stories:${d}`, 'duplicate id');
    for (const r of REGIONAL_ROOMS) {
      const where = `rooms:${r.id}`;
      for (const p of r.points) if (!r.props[p.p]) report('error', where, `point "${p.name}" has no prop`);
      for (const t of [...(r.prize?.pool ?? []), ...(r.trades ?? []).flatMap((q) => [q.gives, ...(q.wants ?? [])])]) if (!isItem(t)) report('error', where, `unknown item "${t}"`);
    }
    for (const s of scenes) {
      const where = `stories:${s.id}`;
      if (!entries.has(s.entry)) report('error', where, `unknown journal entry "${s.entry}"`);
      for (const r of s.regions) if (!isRegion(r)) report('error', where, `unknown region "${r}"`);
      for (const t of s.reward?.pool ?? []) if (!isItem(t)) report('error', where, `unknown reward item "${t}"`);
    }
  },
});

registerContentCheck({
  id: 'lore',
  run(_ctx, report) {
    const entries = new Set(JOURNAL_ENTRIES.map((e) => e.id));
    const pages = new Set(LORE_PAGES.map((p) => p.id));
    for (const d of dupes(JOURNAL_ENTRIES.map((e) => e.id))) report('error', `journal:${d}`, 'duplicate id');
    for (const d of dupes(LORE_PAGES.map((p) => p.id))) report('error', `pages:${d}`, 'duplicate id');
    const ref = (where: string, id: string) => {
      if (id.startsWith('page:')) {
        if (!pages.has(id.slice(5))) report('error', where, `unknown torn page "${id}"`);
      } else if (id.startsWith('foe:')) {
        if (!isEnemy(id.slice(4))) report('error', where, `unknown creature "${id}"`);
      } else if (!entries.has(id)) report('error', where, `unknown journal entry "${id}"`);
    };
    for (const e of JOURNAL_ENTRIES) {
      if (!isRegion(e.region)) report('error', `journal:${e.id}`, `unknown region "${e.region}"`);
      for (const l of e.links ?? []) ref(`journal:${e.id}`, l);
    }
    for (const m of MYSTERIES) {
      const where = `mysteries:${m.id}`;
      for (const c of m.clues) ref(where, c);
      if (m.solvedBy) ref(where, m.solvedBy);
      if (m.need > m.clues.length) report('error', where, `needs ${m.need} clues but lists ${m.clues.length}: impossible`);
      if (m.need < 1) report('error', where, 'needs no clues');
    }
  },
});

registerContentCheck({
  id: 'items',
  run(_ctx, report) {
    for (const [id, t] of Object.entries(ITEM_TEMPLATES)) {
      const where = `items:${id}`;
      if (t.templateId !== id) report('error', where, `templateId is "${t.templateId}"`);
      if (!t.name) report('error', where, 'no name');
      if (!t.description) report('warn', where, 'no description');
      if (t.minDmg !== undefined && t.maxDmg !== undefined && t.minDmg > t.maxDmg) report('error', where, 'minDmg above maxDmg');
      if (t.minDr !== undefined && t.maxDr !== undefined && t.minDr > t.maxDr) report('error', where, 'minDr above maxDr');
    }
    for (const r of ALCHEMY_RECIPES) {
      const where = `alchemy:${r.id}`;
      for (const i of r.ingredients) if (!isItem(i)) report('error', where, `unknown ingredient "${i}"`);
      if (!isItem(r.resultTemplateId)) report('error', where, `unknown result "${r.resultTemplateId}"`);
    }
    for (const d of dupes(ALCHEMY_RECIPES.map((r) => r.id))) report('error', `alchemy:${d}`, 'duplicate id');
    for (const b of BOON_DEFS) {
      for (const it of b.items ?? []) if (!isItem(it.tpl)) report('error', `boons:${b.id}`, `unknown item "${it.tpl}"`);
      for (const r of b.ringFrom ?? []) if (!isItem(r)) report('error', `boons:${b.id}`, `unknown ring "${r}"`);
    }
    for (const d of dupes(BOON_DEFS.map((b) => b.id))) report('error', `boons:${d}`, 'duplicate id');
    for (const d of dupes(RELIC_DEFS.map((r) => r.id))) report('error', `relics:${d}`, 'duplicate id');
  },
});

registerContentCheck({
  id: 'meta',
  run(_ctx, report) {
    for (const d of dupes(ACHIEVEMENT_DEFS.map((a) => a.id))) report('error', `achievements:${d}`, 'duplicate id');
    for (const a of ACHIEVEMENT_DEFS) if (!a.name || !a.desc || !a.icon) report('error', `achievements:${a.id}`, 'missing name, description or icon');
    for (const d of dupes(CHALLENGE_DEFS.map((c) => c.id))) report('error', `challenges:${d}`, 'duplicate id');
    for (const d of dupes(REGIONAL_ENCOUNTERS.map((e) => e.id))) report('error', `regional:${d}`, 'duplicate id');
    for (const r of REGIONS) if (!REGION_META[r]) report('error', `regions:${r}`, 'no region metadata');
  },
});

/** Every enemy kind and item template a generated floor actually places, found by walking the floor. */
registerContentCheck({
  id: 'floor-census',
  run(ctx, report) {
    const seeds = ctx.censusSeeds ?? 0;
    if (seeds <= 0) return;
    let n = 0;
    const alloc = () => `c${n++}`;
    for (let depth = 1; depth <= 25; depth++) {
      for (let s = 0; s < seeds; s++) {
        const floor = generateFloor(depth, (depth * 7349 + s * 104729) >>> 0, 'normal', alloc);
        const where = `floor:${depth}/${s}`;
        const seen = new Set<object>();
        const walk = (v: unknown): void => {
          if (!v || typeof v !== 'object' || seen.has(v as object)) return;
          seen.add(v as object);
          if (Array.isArray(v)) {
            for (const x of v) walk(x);
            return;
          }
          const o = v as Record<string, unknown>;
          if (typeof o.templateId === 'string' && typeof o.category === 'string' && !isItem(o.templateId)) report('error', where, `places unknown item "${o.templateId}"`);
          for (const [k, x] of Object.entries(o)) if (k !== 'tiles') walk(x);
        };
        walk(floor);
        for (const e of floor.enemies) if (!isEnemy(e.kind)) report('error', where, `places unknown enemy "${e.kind}"`);
        if (floor.questNpc && !isEnemy(floor.questNpc.targetKind)) report('error', where, `quest targets unknown enemy "${floor.questNpc.targetKind}"`);
      }
    }
  },
});

/** Run every registered check. */
export function validateContent(ctx: ContentCheckCtx = {}): ContentIssue[] {
  const out: ContentIssue[] = [];
  for (const c of checks) {
    try {
      c.run(ctx, (severity, where, message) => out.push({ severity, check: c.id, where, message }));
    } catch (err) {
      out.push({ severity: 'error', check: c.id, where: c.id, message: `check threw: ${(err as Error).message}` });
    }
  }
  return out;
}
