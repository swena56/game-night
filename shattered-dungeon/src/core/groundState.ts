/** Reactive dungeon: what is happening on a tile right now, in one line with how long it lasts (the tile tooltip). */
import { GAS_FLASH } from './elements';
import { GAS_HURTS } from './hazards';
import { TileType, type TileCell } from './types';

const turns = (n: number) => `${n} turn${n === 1 ? '' : 's'}`;

export function describeGround(c: TileCell): { title: string; detail: string } | null {
  if (c.fire > 0) return { title: 'Fire', detail: `Burns here for ${turns(c.fire)}, longer if it finds grass, wood, oil or gas. It lights the dark. Water and frost put it out.` };
  if (c.toxicGas > GAS_HURTS) return { title: 'Toxic Gas', detail: 'Thick enough to hurt. It thins by itself, a shut door stops it, and any flame sets the whole cloud off at once.' };
  if (c.toxicGas > GAS_FLASH) return { title: 'Thin Gas', detail: 'Too thin to hurt, thick enough to burn.' };
  if ((c.oil ?? 0) > 0) return { title: 'Oil Slick', detail: `Slows whoever stands in it. Soaks away in ${turns(c.oil!)}, or goes up all at once at a spark.` };
  if ((c.steam ?? 0) > 0) return { title: 'Steam', detail: `Hides whatever is in it and behind it, both ways, for ${turns(c.steam!)}.` };
  if (c.type === TileType.Embers) return { title: 'Embers', detail: 'Burned ground. Nothing here is left to catch.' };
  return null;
}
