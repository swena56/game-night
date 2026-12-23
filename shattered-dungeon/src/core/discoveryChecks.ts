/** Content checks for discoveries: signs, echoes, strange rooms and veiled things. */
import { registerCensus, registerContentCheck, REGIONS } from './contentIndex';
import { ENEMY_TEMPLATES } from './content';
import { ECHOES } from './echoes';
import { GUARDIAN_OMEN, SIGNS } from './hiddenSigns';
import { RISEN, STRANGE_ROOMS } from './strangeRooms';
import { VEILED_DEFS } from './veiled';
import { JOURNAL_ENTRIES } from './worldLore';

registerCensus('hiddenSigns', () => SIGNS.length);
registerCensus('echoes', () => ECHOES.length);
registerCensus('strangeRooms', () => STRANGE_ROOMS.length);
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
    for (const r of REGIONS) {
      if (!GUARDIAN_OMEN[r]) report('error', `omens:${r}`, 'no guardian omen');
      if (!(RISEN[r] in ENEMY_TEMPLATES)) report('error', `strange:${r}`, `unknown creature "${RISEN[r]}"`);
      if (new Set(SIGNS.filter((s) => s.region === r).map((s) => s.by)).size < 2) report('error', `signs:${r}`, 'a region needs signs for at least two kinds of light');
      if (!ECHOES.some((e) => e.region === r)) report('error', `echoes:${r}`, 'no echo');
      if (STRANGE_ROOMS.filter((s) => s.regions.includes(r)).length < 2) report('error', `strange:${r}`, 'fewer than two strange rooms');
    }
  },
});
