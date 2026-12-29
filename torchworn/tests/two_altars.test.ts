import { describe, expect, it } from 'vitest';
import { GameEngine } from '../src/core/engine';

/** Two altars side by side: the button and its window follow the hero's feet (fuzz run O202653b-28). */
describe('two altars side by side', () => {
  const setup = () => {
    const eng = new GameEngine({ seed: 'TWO-ALTARS', difficulty: 'normal', heroClass: 'warrior', maxDepth: 25 });
    const f = eng.getFloor();
    const h = eng.state.hero;
    f.shrines = [
      { id: 'first', x: h.x, y: h.y - 1, kind: 'omen', used: false },
      { id: 'second', x: h.x, y: h.y, kind: 'spring', used: false },
    ];
    return { eng, f, h };
  };

  it('offers the one underfoot, whichever comes first on the list', () => {
    const { eng, f, h } = setup();
    expect(eng.getAdjacentShrine()?.id).toBe('second');
    h.y -= 1;
    expect(eng.getAdjacentShrine()?.id).toBe('first');
    f.shrines![0].used = true;
    expect(eng.getAdjacentShrine()?.id).toBe('second');
    h.y -= 1;
    expect(eng.getAdjacentShrine()).toBeNull();
  });
});
