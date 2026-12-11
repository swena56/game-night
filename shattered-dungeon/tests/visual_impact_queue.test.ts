import { describe, expect, it } from 'vitest';
import { VisualImpactQueue } from '../src/render/visualImpactQueue';

describe('visual impact timing', () => {
  it('follows animation time through a pause or hit-stop, preserving death ordering', () => {
    const queue = new VisualImpactQueue();
    const events: string[] = [];
    queue.enqueue(0.22, 'defender', () => events.push('contact'));
    queue.advance(0.1);
    const deathDelay = queue.remaining('defender');
    expect(deathDelay).toBeCloseTo(0.12);
    queue.enqueue(deathDelay + 0.01, undefined, () => events.push('death'));
    queue.advance(0); // wall-clock time passing while animation is paused changes nothing
    queue.advance(0.008); // a 100 ms hit-stop frame at 8% speed
    expect(events).toEqual([]);
    queue.advance(0.112);
    expect(events).toEqual(['contact']);
    queue.advance(0.011);
    expect(events).toEqual(['contact', 'death']);
  });

  it('clears stale floor cues and allows explicit immediate flushing', () => {
    const queue = new VisualImpactQueue();
    const events: number[] = [];
    queue.enqueue(1, 'a', () => events.push(1));
    queue.clear();
    queue.advance(2);
    expect(events).toEqual([]);
    queue.enqueue(1, 'a', () => events.push(2));
    queue.flush(true);
    expect(events).toEqual([2]);
  });
});
