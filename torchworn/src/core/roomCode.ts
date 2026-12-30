/** The list of recent rooms (recentRooms.ts) as a short word, for run codes and records: one bit to a room, in the order of their ids. */
import { REGIONAL_ROOMS } from './regionalRooms';
import { ROOM_TEMPLATES } from './roomTemplates';
import { SITUATIONS } from './situations';
import { STRANGE_ROOMS } from './strangeRooms';

let all: string[] | undefined;
const ids = (): string[] => (all ??= [...new Set([ROOM_TEMPLATES, SITUATIONS, STRANGE_ROOMS, REGIONAL_ROOMS].flatMap((l) => l.map((d) => d.id as string)))].sort());

export function packRooms(rooms: readonly string[] | undefined): string | undefined {
  if (!rooms?.length) return undefined;
  const list = ids();
  let out = '';
  for (let i = 0; i < list.length; i += 4) {
    let n = 0;
    for (let b = 0; b < 4; b++) if (list[i + b] && rooms.includes(list[i + b])) n |= 1 << b;
    out += n.toString(16);
  }
  return /[^0]/.test(out) ? out.replace(/0+$/, '') : undefined;
}

export function unpackRooms(code: string | undefined): string[] | undefined {
  if (!code || !/^[0-9a-f]{1,40}$/.test(code)) return undefined;
  const list = ids();
  const out = [...code].flatMap((c, i) => [0, 1, 2, 3].filter((b) => parseInt(c, 16) & (1 << b)).map((b) => list[i * 4 + b])).filter(Boolean);
  return out.length ? out : undefined;
}
