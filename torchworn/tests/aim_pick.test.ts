import { describe, expect, it } from 'vitest';
import { pickArtTarget } from '../src/ui/aimPick';

const hero = { x: 5, y: 5 };
const at = (x: number, y: number, hp: number) => ({ x, y, hp });

describe('weapon art, second press', () => {
  it('takes the nearest foe, a diagonal counting as one step', () => {
    expect(pickArtTarget(hero, [at(5, 7, 1), at(6, 6, 9)])).toEqual(at(6, 6, 9));
  });
  it('takes the weakest of equally near foes', () => {
    expect(pickArtTarget(hero, [at(4, 5, 9), at(6, 6, 3)])).toEqual(at(6, 6, 3));
  });
  it('respects a marker already on a foe, and ignores one on empty floor', () => {
    const foes = [at(6, 5, 2), at(5, 7, 8)];
    expect(pickArtTarget(hero, foes, { x: 5, y: 7 })).toEqual(at(5, 7, 8));
    expect(pickArtTarget(hero, foes, { x: 1, y: 1 })).toEqual(at(6, 5, 2));
  });
  it('has nobody to pick when there is nobody', () => expect(pickArtTarget(hero, [])).toBeNull());
});
