/**
 * Regional rooms, played out (shared by solo and co-op): a hero steps onto a marked thing and it answers. All state is
 * on the placed scene, which both engines already save and sync. See regionalRooms.ts for the rooms themselves.
 */
import { createItemFromTemplate } from '../content';
import { getTile, isPassable } from '../fov';
import { CHALK_MARKS } from '../regionalItems';
import { recipeEntry } from '../regionalJournal';
import { COMMISSION, OBSERVATORY_STORIES, REGIONAL_ROOMS, type RegionalRoomDef, type RoomPoint, type RoomState } from '../regionalRooms';
import type { DungeonFloor, Hero, Item, RegionId } from '../types';
import type { PlacedStory } from '../worldPlaces';
import type { DelveCtx } from './delve';

export const regionalRoomDef = (id: string): RegionalRoomDef | undefined => REGIONAL_ROOMS.find((r) => r.id === id);

const COLOURS = ['red', 'green', 'blue'];

/** The words that fill `{answer}` for this room. */
function answerText(def: RegionalRoomDef, room: RoomState, seed: number): string {
  if (def.id === 'ashfall_observatory') return OBSERVATORY_STORIES[Math.abs(seed) % OBSERVATORY_STORIES.length];
  return room.answer.map((i) => def.points[i].name.split(/[ -]/)[0].toLowerCase()).filter((w) => COLOURS.includes(w)).join(', then ');
}

/** The point at (x, y), if a room has one there. */
export function pointAt(s: PlacedStory, x: number, y: number): number {
  const def = regionalRoomDef(s.id);
  if (!def || !s.room) return -1;
  return def.points.findIndex((p) => Math.round(s.props[p.p].x) === x && Math.round(s.props[p.p].y) === y);
}

function freeSpot(ctx: DelveCtx, s: PlacedStory, hero: Hero): { x: number; y: number } {
  const { floor } = ctx;
  const taken = ctx.occupiedSet();
  for (let d = 1; d <= 2; d++) for (let dy = -d; dy <= d; dy++) for (let dx = -d; dx <= d; dx++) {
    const x = hero.x + dx, y = hero.y + dy;
    const t = getTile(floor, x, y);
    if (!t || t.roomId !== s.roomId || !isPassable(t.type, false) || taken.has(y * floor.width + x)) continue;
    if (floor.groundItems.some((g) => g.x === x && g.y === y)) continue;
    return { x, y };
  }
  return { x: hero.x, y: hero.y };
}

function drop(ctx: DelveCtx, s: PlacedStory, hero: Hero, templateId: string): Item {
  const quantity = templateId === 'gold' ? 40 + ctx.floor.depth * 5 : templateId === 'surveyors_chalk' ? CHALK_MARKS : 1;
  const item = createItemFromTemplate(templateId, ctx.allocId(), { quantity, identified: true, ...(templateId.startsWith('ring_') ? { level: 1 } : {}) });
  ctx.floor.groundItems.push({ ...freeSpot(ctx, s, hero), item });
  return item;
}

function finish(ctx: DelveCtx, s: PlacedStory, def: RegionalRoomDef, hero: Hero): void {
  if (!s.room || s.room.done) return;
  s.room.done = true;
  if (!def.prize) return;
  const pool = def.prize.pool;
  const item = drop(ctx, s, hero, pool[Math.abs(Math.floor(ctx.floor.seed ?? 0)) % pool.length]);
  ctx.log(`🎁 ${def.prize.line} (${item.quantity > 1 ? `${item.quantity} × ` : ''}${item.name})`, 'loot');
  if (item.category === 'food') ctx.events.emit({ type: 'discovery', entry: recipeEntry(item.templateId), x: hero.x, y: hero.y });
}

/** Take one of `wanted` from the hero's own pack. */
function takeFrom(hero: Hero, wanted: readonly string[]): boolean {
  for (const id of wanted) {
    const i = hero.inventory.findIndex((it) => it.templateId === id);
    if (i < 0) continue;
    if (hero.inventory[i].quantity > 1) hero.inventory[i].quantity -= 1;
    else hero.inventory.splice(i, 1);
    return true;
  }
  return false;
}

function trade(ctx: DelveCtx, s: PlacedStory, def: RegionalRoomDef, room: RoomState, point: RoomPoint, hero: Hero): void {
  const purse = ctx.gold?.() ?? 0;
  const offers = (def.trades ?? []).map((t, i) => ({ t, i })).filter(({ i }) => !room.traded?.includes(i));
  const open = offers.filter(({ t }) => (t.wants ? t.wants.some((w) => hero.inventory.some((it) => it.templateId === w)) : purse >= (t.gold ?? 0)));
  // what was asked last time is agreed to by stepping back; otherwise the next offer is made
  const agreed = open.find(({ i }) => room.asked?.includes(i));
  if (agreed) {
    const { t, i } = agreed;
    if (t.wants ? !takeFrom(hero, t.wants) : !ctx.spendGold?.(t.gold ?? 0)) return;
    (room.traded ??= []).push(i);
    room.asked = [];
    const item = drop(ctx, s, hero, t.gives);
    ctx.log(`🤝 ${t.thanks} (${item.name})`, 'loot');
    return;
  }
  if (open.length) {
    room.asked = [open[0].i];
    ctx.log(open[0].t.ask, 'info');
    return;
  }
  ctx.log(offers.length ? point.text : 'There is nothing more to trade here.', 'info');
}

function touch(ctx: DelveCtx, s: PlacedStory, def: RegionalRoomDef, i: number, hero: Hero): void {
  const room = s.room!;
  const point = def.points[i];
  const does = point.does ?? 'read';
  if (does === 'trade') return trade(ctx, s, def, room, point, hero);
  const say = (text: string, tone: 'info' | 'positive' | 'danger' = 'info') => ctx.log(text, tone);
  if (does === 'read' || does === 'clue') {
    const first = !room.read.includes(i);
    if (first || does === 'clue') say(`📖 ${point.name}: ${point.text.replace('{answer}', answerText(def, room, ctx.floor.seed ?? 0))}`);
    if (first) room.read.push(i);
    if (first && s.id === 'court_of_petitions' && i === 1) ctx.events.emit({ type: 'discovery', entry: 'the_physician', x: hero.x, y: hero.y });
    const pages = def.points.map((p, k) => ((p.does ?? 'read') === 'read' || p.does === 'clue' ? k : -1)).filter((k) => k >= 0);
    // nothing here to solve: the room is finished once it has all been read
    if (def.points.length === pages.length && pages.every((k) => room.read.includes(k))) finish(ctx, s, def, hero);
    return;
  }
  if (room.done) return;
  if (does === 'give') {
    if (room.away?.got) finish(ctx, s, def, hero);
    else say(`${point.name}: ${point.text}`);
    return;
  }
  const clue = def.points.findIndex((p) => p.does === 'clue');
  if (clue >= 0 && !room.read.includes(clue)) return say(`${point.name}. The ${def.points[clue].name.toLowerCase()} may tell you what to do with it.`);
  if (does === 'pick') {
    if (room.answer.includes(i)) finish(ctx, s, def, hero);
    else say(`${point.name}: ${point.text}`);
    return;
  }
  // turning things in order: a wrong one lets the pressure out, and the count starts again
  if (room.answer[room.turned] === i) {
    room.turned += 1;
    say(`${point.text} (${room.turned}/${room.answer.length})`, 'positive');
    if (room.turned === room.answer.length) finish(ctx, s, def, hero);
  } else if (!room.answer.slice(0, room.turned).includes(i)) {
    room.turned = room.answer[0] === i ? 1 : 0;
    if (def.fumble) say(`${point.text} ${def.fumble}`);
    else say(`${point.text} The pipes cough and go quiet. ${room.turned ? 'That is the first of the order again.' : 'Start again from the first.'}`);
  }
}

/** Run after a hero moves (afterHeroStep). */
export function tickRegional(ctx: DelveCtx): void {
  for (const s of ctx.floor.stories ?? []) {
    if (s.commission) {
      visitArtisan(ctx, s);
      continue;
    }
    const room = s.room;
    const def = room && regionalRoomDef(s.id);
    if (!room || !def) continue;
    for (const hero of ctx.heroes()) {
      const at = pointAt(s, hero.x, hero.y);
      if ((room.on[hero.id] ?? -1) !== at) {
        if (at >= 0) room.on[hero.id] = at;
        else delete room.on[hero.id];
        if (at >= 0) touch(ctx, s, def, at, hero);
      }
      if (def.away && room.away && !room.away.got && room.away.x === hero.x && room.away.y === hero.y) {
        room.away.got = true;
        ctx.log(`🫴 ${def.away.text}`, 'positive');
        const to = def.points.find((p) => p.does === 'give')!;
        ctx.floor.mapNotes = [...(ctx.floor.mapNotes ?? []).filter((n) => n.x !== s.x || n.y !== s.y), { x: s.x, y: s.y, label: to.name }];
      }
    }
  }
}

// ---------------------------------------------------------------------------------------------------------------
// The unfinished commission (#2688)
// ---------------------------------------------------------------------------------------------------------------

/** Regions in which the artisan must have shown you the piece for the last camp to hold something for you. */
export const COMMISSION_NEED = 3;

function visitArtisan(ctx: DelveCtx, s: PlacedStory): void {
  const region: RegionId = ctx.floor.region;
  if (s.commission === 'met') return;
  const visitor = ctx.heroes().find((h) => Math.max(Math.abs(h.x - s.x), Math.abs(h.y - s.y)) <= 1);
  if (!visitor) return;
  s.commission = 'met';
  for (const h of ctx.heroes()) if (!h.commission?.includes(region)) h.commission = [...(h.commission ?? []), region];
  const seen = visitor.commission!.length;
  ctx.log(`🎨 ${COMMISSION[region]}`, 'info');
  if (region === 'halls' && seen >= COMMISSION_NEED) {
    const item = drop(ctx, s, visitor, 'scroll_upgrade');
    ctx.log(`"You were there for most of it," says Wen. "It is for the stair, for whoever comes next. This is for you." (${item.name})`, 'loot');
  } else if (region !== 'halls') {
    ctx.log(`"I am going further down. Look for me." (Commission seen in ${seen} region${seen === 1 ? '' : 's'}.)`, 'info');
  }
}

/** Inspect text for a room's things, before the scene's own line. */
export function describeRegional(floor: DungeonFloor, x: number, y: number): { title: string; detail: string } | null {
  for (const s of floor.stories ?? []) {
    const def = s.room && regionalRoomDef(s.id);
    if (!s.room || !def) continue;
    if (def.away && s.room.away && !s.room.away.got && s.room.away.x === x && s.room.away.y === y) return { title: def.away.name, detail: 'Step onto it to take what is here.' };
    const i = pointAt(s, x, y);
    if (i < 0) continue;
    const p = def.points[i];
    const what = { read: 'read it', clue: 'read it', turn: 'turn it', pick: 'try it', give: 'see what it needs', trade: 'trade' }[p.does ?? 'read'];
    return { title: p.name, detail: s.room.done && p.does !== 'trade' ? 'Nothing more to find here.' : `Step onto it to ${what}.` };
  }
  return null;
}
