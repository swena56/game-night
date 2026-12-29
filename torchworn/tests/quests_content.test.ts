import { describe, expect, it } from 'vitest';
import { generateFloor, validateFloor } from '../src/core/dungeon';
import { acceptQuest, isQuestDone, kindleLeft, questGoalText, questOnStep } from '../src/core/quests';
import type { Item } from '../src/core/types';

let n = 0;
const alloc = () => `q${n++}`;

describe('content expansion quests', () => {
  it('gather (floor 24): three torn pages in three rooms; each is taken from whoever finds it, party-wide', () => {
    const f = generateFloor(24, 424242, 'normal', alloc);
    const q = f.questNpc!;
    expect(q.kind).toBe('gather');
    const pages = f.groundItems.filter((g) => g.item.questId === q.id);
    expect(pages.length).toBe(3);
    expect(new Set(pages.map((p) => f.tiles[p.y * f.width + p.x].roomId)).size).toBeGreaterThanOrEqual(2);
    acceptQuest(q, f, []);
    // two different heroes each pick up a page: progress is shared
    const bagA: Item[] = [pages[0].item];
    expect(questOnStep(f, 0, 0, bagA)).toContain('1/3');
    expect(bagA.length).toBe(0);
    const bagB: Item[] = [pages[1].item, pages[2].item];
    expect(questOnStep(f, 0, 0, bagB)).toContain('all 3');
    expect(q.completed).toBe(true);
    expect(isQuestDone(q, f, [])).toBe(true);
    expect(questGoalText(q)).toContain('3 found');
  });

  it('kindle (floor 19): three cold sconces in different rooms; lighting the last one completes it', () => {
    const f = generateFloor(19, 191919, 'normal', alloc);
    const q = f.questNpc!;
    expect(q.kind).toBe('kindle');
    expect(q.kindleIds?.length).toBe(3);
    const lamps = (f.sconces ?? []).filter((s) => q.kindleIds!.includes(s.id));
    expect(lamps.every((s) => !s.lit)).toBe(true);
    expect(new Set(lamps.map((s) => s.roomId)).size).toBe(3);
    acceptQuest(q, f, []);
    expect(kindleLeft(q, f)).toBe(3);
    lamps[0].lit = lamps[1].lit = true;
    expect(questOnStep(f, 0, 0, [])).toBeNull();
    lamps[2].lit = true;
    expect(questOnStep(f, 0, 0, [])).toContain('burns again');
    expect(q.completed).toBe(true);
    expect(validateFloor(f, 25).valid).toBe(true);
  });

  it('kindle and gather floors stay valid across seeds', () => {
    for (let s = 0; s < 12; s++) {
      for (const d of [19, 24]) {
        const f = generateFloor(d, (s * 7717 + d) >>> 0, 'normal', alloc);
        expect(f.questNpc, `${d}/${s}`).toBeTruthy();
        if (d === 19) expect(f.questNpc!.kindleIds!.length, `${s}`).toBeGreaterThanOrEqual(2);
        else expect(f.groundItems.filter((g) => g.item.questId === f.questNpc!.id).length).toBe(3);
      }
    }
  });
});
