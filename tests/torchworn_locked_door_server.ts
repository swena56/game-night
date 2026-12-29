// The co-op server, where the first turn waited puts the party five tiles from a locked door and the second gives it the key:
// for torchworn_locked_door_browser.js. Its bots stand still, or one of them would open the door first.
import { createCoopServer } from '../torchworn/server/index';
import { CoopEngine } from '../torchworn/src/core/coopEngine';
import { findPath } from '../torchworn/src/core/pathfinding';
import { beforeTheDoor } from './torchworn_locked_door_stage';

const act = CoopEngine.prototype.handlePlayerCommand;
const waits = new WeakMap<object, number>();
CoopEngine.prototype.tickBots = () => false;
CoopEngine.prototype.handlePlayerCommand = function (this: CoopEngine, ...args: Parameters<typeof act>) {
  if ((args[1] as { type: string }).type === 'wait') {
    const n = (waits.get(this) ?? 0) + 1;
    waits.set(this, n);
    const floor = this.getFloor(), hero = this.state.heroes[args[0] as string];
    if (n === 1) {
      floor.enemies = [];
      beforeTheDoor(floor, hero, (x: number, y: number) => findPath(floor, hero.x, hero.y, x, y), 5);
      this.recomputeAllFOV();
    } else if (n === 2) this.state.sharedKeys[floor.depth] = 1;
  }
  return act.apply(this, args);
};
createCoopServer().then((srv) => console.log(`ready ${srv.port}`));
