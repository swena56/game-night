/** Content checks for discoveries: signs, echoes, strange rooms and veiled things. */
import { registerCensus, registerContentCheck, REGIONS } from './contentIndex';
import { ENEMY_TEMPLATES } from './content';
import { ECHOES } from './echoes';
import { GUARDIAN_OMEN, SIGNS } from './hiddenSigns';
import { RISEN, STRANGE_ROOMS } from './strangeRooms';
import { VEILED_DEFS } from './veiled';
import { SEALS } from './sealedWays';
import { MEETINGS, RETURNS } from './meetings';
import { JOURNAL_ENTRIES } from './worldLore';

registerCensus('hiddenSigns', () => SIGNS.length);
registerCensus('echoes', () => ECHOES.length);
registerCensus('strangeRooms', () => STRANGE_ROOMS.length);
registerCensus('sealedWays', () => SEALS.length);
registerCensus('meetings', () => MEETINGS.length);
registerContentCheck({
  id: 'discoveries',
  run(_ctx, report) {
    const entries = new Map(JOURNAL_ENTRIES.map((e) => [e.id, e]));
    const need = (where: string, id: string) => { if (!entries.has(id)) report('error', where, `unknown journal entry "${id}"`); };
    for (const s of SIGNS) {
      need(`signs:${s.id}`, s.id);
      if (entries.get(s.id) && entries.get(s.id)!.region !== s.region) report('error', `signs:${s.id}`, 'filed under another region');
    }
    for (const e of ECHOES) {
      need(`echoes:${e.id}`, e.id);
      if (e.deep) need(`echoes:${e.id}`, e.deep.entry);
    }
    for (const r of STRANGE_ROOMS) need(`strange:${r.id}`, r.entry);
    for (const [k, v] of Object.entries(VEILED_DEFS)) need(`veiled:${k}`, v.entry);
    for (const s of SEALS) need(`ways:${s.id}`, s.entry);
    for (const m of MEETINGS) {
      need(`meetings:${m.id}`, m.entry);
      if (m.options.length < 2) report('error', `meetings:${m.id}`, 'nothing to choose between');
      if (new Set(m.options.map((o) => o.id)).size !== m.options.length) report('error', `meetings:${m.id}`, 'two answers share an id');
    }
    for (const [k, r] of Object.entries(RETURNS)) {
      const [id, option] = k.split(':');
      const def = MEETINGS.find((m) => m.id === id);
      const answer = def?.options.find((o) => o.id === option);
      if (!answer) report('error', `returns:${k}`, 'no such answer');
      else if (!answer.later) report('error', `returns:${k}`, 'is remembered without saying so');
      if (def?.returns) report('error', `returns:${k}`, 'a return may not set up another');
      if (r?.id && !MEETINGS.find((m) => m.id === r.id)?.returns) report('error', `returns:${k}`, `"${r.id}" does not come back`);
    }
    for (const r of REGIONS) {
      if (SEALS.filter((s) => s.regions.includes(r)).length < 2) report('error', `ways:${r}`, 'fewer than two seals');
      if (MEETINGS.filter((m) => !m.returns && m.regions.includes(r)).length < 2) report('error', `meetings:${r}`, 'fewer than two meetings');
      if (!GUARDIAN_OMEN[r]) report('error', `omens:${r}`, 'no guardian omen');
      if (!(RISEN[r] in ENEMY_TEMPLATES)) report('error', `strange:${r}`, `unknown creature "${RISEN[r]}"`);
      if (new Set(SIGNS.filter((s) => s.region === r).map((s) => s.by)).size < 2) report('error', `signs:${r}`, 'a region needs signs for at least two kinds of light');
      if (!ECHOES.some((e) => e.region === r)) report('error', `echoes:${r}`, 'no echo');
      if (STRANGE_ROOMS.filter((s) => s.regions.includes(r)).length < 2) report('error', `strange:${r}`, 'fewer than two strange rooms');
    }
  },
});
