import { expect, it } from 'vitest';
import { turnRecap } from '../src/ui/logView';

const blow = (turn: number, source: string, amount: number) => ({ turn, depth: 1, source, amount, hpAfter: 1 });

it('sums up a turn that hurt from more than one side, or hurt a lot', () => {
  const harm = [blow(4, 'poison', 9), blow(9, 'cistern vole', 2), blow(9, 'poison', 3), blow(9, 'cistern vole', 2)];
  expect(turnRecap(harm, 10, 40)).toBe('Last turn: 7 health lost (cistern vole 4, poison 3)');
  expect(turnRecap(harm, 11, 40)).toBeUndefined();
  expect(turnRecap([blow(9, 'poison', 3)], 10, 40)).toBeUndefined();
  expect(turnRecap([blow(9, 'gaol bulwark', 10)], 10, 40)).toBe('Last turn: 10 health lost (gaol bulwark 10)');
  expect(turnRecap(undefined, 10, 40)).toBeUndefined();
});
