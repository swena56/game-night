import { describe, expect, it } from 'vitest';
import { contentCensus, validateContent } from '../src/core/contentIndex';
import '../src/core/contentRegistrations';
import { hasSculptedModel } from '../src/render/monsterModels';
import { ENCOUNTER_DEFS, type EncounterDef } from '../src/core/encounters';
import { MYSTERIES, type MysteryDef } from '../src/core/worldLore';

describe('content validation', () => {
  it('every table agrees with every other (with a floor census)', () => {
    const issues = validateContent({ censusSeeds: 1, hasModel: hasSculptedModel });
    const errors = issues.filter((i) => i.severity === 'error');
    expect(errors, JSON.stringify(errors, null, 1)).toEqual([]);
    expect(contentCensus().enemies).toBeGreaterThan(30);
  });

  it('catches a bad reference, a duplicate id and an impossible requirement', () => {
    const enc = ENCOUNTER_DEFS as EncounterDef[];
    const mys = MYSTERIES as MysteryDef[];
    enc.push({ ...enc[0], members: [{ kind: 'no_such_foe' as never }] });
    mys.push({ id: 'broken', question: '?', sigil: 'wick', clues: ['last_stand'], need: 3, answer: '' });
    try {
      const issues = validateContent();
      const msgs = issues.map((i) => `${i.where} ${i.message}`);
      expect(msgs.some((m) => m.includes('unknown enemy "no_such_foe"'))).toBe(true);
      expect(msgs.some((m) => m.startsWith(`encounters:${enc[0].id} duplicate id`))).toBe(true);
      expect(msgs.some((m) => m.startsWith('mysteries:broken') && m.includes('impossible'))).toBe(true);
    } finally {
      enc.pop();
      mys.pop();
    }
  });
});
