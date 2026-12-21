/** Content checks for secret chambers and regional minibosses. */
import { registerCensus, registerContentCheck, REGIONS } from './contentIndex';
import { CHAMBER_DEFS, LAIR_MINIBOSS } from './secretChambers';
import { JOURNAL_ENTRIES } from './worldLore';
import { REGIONAL_ENCOUNTERS } from './regionalContent';
import { CHALLENGE_CONFLICTS, CHALLENGE_DEFS, ENEMY_TEMPLATES, sanitizeChallenges } from './content';
import { chamberLegendary } from './legendaries';

registerCensus('chamberKinds', () => Object.keys(CHAMBER_DEFS).length);
registerContentCheck({
  id: 'chambers',
  run(_ctx, report) {
    const entries = new Set(JOURNAL_ENTRIES.map((e) => e.id));
    for (const [kind, def] of Object.entries(CHAMBER_DEFS)) if (!entries.has(def.entry)) report('error', `chambers:${kind}`, `unknown journal entry "${def.entry}"`);
    for (const r of REGIONS) {
      const m = LAIR_MINIBOSS[r];
      const where = `minibosses:${r}`;
      const enc = REGIONAL_ENCOUNTERS.find((e) => e.id === m.encounter);
      if (!enc) report('error', where, `unknown regional encounter "${m.encounter}"`);
      else if (enc.kind !== 'miniboss' || enc.region !== r) report('error', where, `"${m.encounter}" is not a ${r} miniboss`);
      if (!(m.base in ENEMY_TEMPLATES)) report('error', where, `unknown base creature "${m.base}"`);
      if (!entries.has(`mb_${m.encounter}`)) report('error', where, `no journal entry mb_${m.encounter}`);
      if (!chamberLegendary(r)) report('warn', `reliquary:${r}`, 'no legendary for this region');
    }
  },
});

registerContentCheck({
  id: 'challenges',
  run(_ctx, report) {
    const ids = new Set(CHALLENGE_DEFS.map((c) => c.id));
    for (const c of CHALLENGE_CONFLICTS) for (const id of c.pair) if (!ids.has(id)) report('error', `challenges:${id}`, 'conflict names an unknown omen');
    for (const c of CHALLENGE_DEFS) {
      if (!c.desc || !c.icon) report('error', `challenges:${c.id}`, 'missing icon or description');
      if (c.scoreBonus <= 0 || c.scoreBonus > 0.3) report('warn', `challenges:${c.id}`, `score bonus ${c.scoreBonus} outside 0–30%`);
    }
    // every combination the new-run screen allows sanitizes to itself
    const all = sanitizeChallenges(CHALLENGE_DEFS.map((c) => c.id));
    if (all.length !== CHALLENGE_DEFS.length - CHALLENGE_CONFLICTS.length) report('warn', 'challenges', `all omens at once keeps ${all.length}`);
  },
});
