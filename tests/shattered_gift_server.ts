// The co-op server, with a known Potion of Liquid Flame put in every pack: for shattered_choices_browser.js.
import { createCoopServer } from '../shattered-dungeon/server/index';
import { createItemFromTemplate } from '../shattered-dungeon/src/core/content';
import { CoopEngine } from '../shattered-dungeon/src/core/coopEngine';

const act = CoopEngine.prototype.handlePlayerCommand;
const given = new WeakSet<object>();
CoopEngine.prototype.handlePlayerCommand = function (this: CoopEngine, ...args: Parameters<typeof act>) {
  if (!given.has(this)) {
    given.add(this);
    if (!this.state.identifiedTemplates.includes('potion_liquid_flame')) this.state.identifiedTemplates.push('potion_liquid_flame');
    for (const h of Object.values(this.state.heroes)) h.inventory.push(createItemFromTemplate('potion_liquid_flame', `gift-${h.id}`, { identified: true }));
  }
  return act.apply(this, args);
};
createCoopServer().then((srv) => console.log(`ready ${srv.port}`));
