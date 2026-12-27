// The co-op server, where a party has won as soon as anybody waits a turn: for shattered_party_endless_browser.js.
import { createCoopServer } from '../shattered-dungeon/server/index';
import { CoopEngine } from '../shattered-dungeon/src/core/coopEngine';

const act = CoopEngine.prototype.handlePlayerCommand;
const won = new WeakSet<object>();
CoopEngine.prototype.handlePlayerCommand = function (this: CoopEngine, ...args: Parameters<typeof act>) {
  const result = act.apply(this, args);
  if ((args[1] as { type: string }).type === 'wait' && !won.has(this)) {
    won.add(this);
    this.state.status = 'victory';
  }
  return result;
};
createCoopServer().then((srv) => console.log(`ready ${srv.port}`));
