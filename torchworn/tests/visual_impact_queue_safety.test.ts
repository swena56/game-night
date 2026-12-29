import { describe, expect, it } from 'vitest';
import { VisualImpactQueue } from '../src/render/visualImpactQueue';

describe('presentation cue backlog', () => {
  it('resolves oldest cues when a burst exceeds capacity and preserves every outcome', () => {
    const q = new VisualImpactQueue();
    const seen: number[] = [];
    for (let i = 0; i < 200; i++) q.enqueue(1, 'target', () => seen.push(i));
    expect(q.length).toBeLessThanOrEqual(128);
    q.advance(1);
    expect(seen).toEqual(Array.from({ length: 200 }, (_, i) => i));
  });
  it('keeps its clock usable after invalid input and resolves invalid delays immediately', () => {
    const q = new VisualImpactQueue();
    const seen: number[] = [];
    q.advance(NaN);
    q.enqueue(NaN, undefined, () => seen.push(1));
    q.enqueue(0.1, undefined, () => seen.push(2));
    q.advance(0.1);
    expect(seen).toEqual([1, 2]);
  });
});
