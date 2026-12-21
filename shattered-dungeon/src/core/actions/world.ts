/**
 * World building, played out (shared by solo and co-op, like the rest of actions/): landmarks and storytelling scenes
 * noticed as they come into view, the guttering chamber, Wick vigil lamps and a floor's aftermath once its guardian
 * falls. All of it changes only floor and hero state that both engines already sync; the journal entries it unlocks
 * travel as `discovery` events and are kept on each player's device.
 */
import type { EventBus } from '../events';
import { TORCH_MAX } from '../light';
import { TileType, type DungeonFloor, type Enemy, type Hero, type SconceData } from '../types';
import { AFTERMATH_LINE, BOSS_ENTRY, BOSS_LAST_WORDS } from '../worldLore';
import { GUTTER_FUEL, VIGIL_FUEL, landmarkDef, storyDef } from '../worldPlaces';
import { CHAMBER_DEFS, chamberClueLine, insideChamber } from '../secretChambers';

export interface WorldCtx {
  floor: DungeonFloor;
  events: EventBus;
  log: (text: string, tone: 'info' | 'positive' | 'loot' | 'danger' | 'combat') => void;
  heroes: () => Hero[];
}

function anyVisible(floor: DungeonFloor, x0: number, y0: number, w: number, h: number): boolean {
  for (let y = y0; y < y0 + h; y++) for (let x = x0; x < x0 + w; x++) if (floor.tiles[y * floor.width + x]?.visible) return true;
  return false;
}

/** Run after a hero moves (from afterHeroStep). */
export function noticeWorld(ctx: WorldCtx): void {
  const { floor } = ctx;
  const lm = floor.landmark;
  if (lm && !lm.found && anyVisible(floor, lm.x, lm.y, lm.w, lm.h)) {
    lm.found = true;
    const def = landmarkDef(lm.id);
    if (def) {
      ctx.log(`🏛️ ${def.name}. ${def.caption}`, 'info');
      ctx.events.emit({ type: 'discovery', entry: def.entry, x: lm.x + (lm.w - 1) / 2, y: lm.y + (lm.h - 1) / 2, landmark: lm.id });
    }
  }
  for (const s of floor.stories ?? []) {
    if (s.found) continue;
    // the scene is read when its middle is in sight and someone is close enough to make it out (6 tiles)
    if (!floor.tiles[s.y * floor.width + s.x]?.visible) continue;
    if (!ctx.heroes().some((h) => Math.max(Math.abs(h.x - s.x), Math.abs(h.y - s.y)) <= 6)) continue;
    s.found = true;
    const def = storyDef(s.id);
    if (!def) continue;
    let line = def.line;
    if (s.lead && def.leadLine) {
      const t = floor.tiles[s.lead.y * floor.width + s.lead.x];
      // still hidden: mark the spot (the seam stays a seam until searched or lit)
      if (t?.type === TileType.DoorSecret) {
        t.explored = true;
        const notes = (floor.mapNotes ?? []).filter((n) => n.x !== s.lead!.x || n.y !== s.lead!.y);
        floor.mapNotes = [...notes, { x: s.lead.x, y: s.lead.y, label: 'Stash? (search here)' }];
        line = def.leadLine;
      }
    }
    ctx.log(`📜 ${line}`, 'info');
    ctx.events.emit({ type: 'discovery', entry: def.entry, x: s.x, y: s.y });
  }
  // the guttering chamber: the first time anyone steps inside, every flame in it bows toward the deep and dies
  const g = floor.guttering;
  if (g && !g.done) {
    const inside = ctx.heroes().filter((h) => floor.tiles[h.y * floor.width + h.x]?.roomId === g.roomId);
    if (inside.length) {
      g.done = true;
      let snuffed = 0;
      for (const sc of floor.sconces ?? []) {
        if (sc.roomId !== g.roomId || !sc.lit) continue;
        sc.lit = false;
        snuffed++;
      }
      const room = floor.rooms[g.roomId];
      if (room) room.dark = true;
      for (const h of inside) {
        const fuel = typeof h.torchFuel === 'number' ? h.torchFuel : TORCH_MAX;
        h.torchFuel = Math.max(Math.min(fuel, 1), fuel - GUTTER_FUEL);
      }
      ctx.log(
        snuffed > 0
          ? '🕯️ A cold breath rolls up from below. Every flame in the chamber bows toward the deep and goes out, and your torch gutters.'
          : '🕯️ A cold breath rolls up from below. Your torch bows toward the deep and gutters before it steadies.',
        'danger'
      );
      const h = inside[0];
      ctx.events.emit({ type: 'discovery', entry: 'event_cold_breath', x: h.x, y: h.y });
    }
  }
  noticeChamber(ctx);
}

/**
 * Secret chambers (secretChambers.ts): the tell is noticed when it comes into view nearby (and the spot marked on the
 * map), the chamber is announced on entry, and a lair's miniboss falling is noted once.
 */
export function noticeChamber(ctx: WorldCtx): void {
  const { floor } = ctx;
  const c = floor.chamber;
  if (!c) return;
  const door = floor.tiles[c.door.y * floor.width + c.door.x];
  if (!c.clueSeen && floor.tiles[c.clue.y * floor.width + c.clue.x]?.visible && ctx.heroes().some((h) => Math.max(Math.abs(h.x - c.clue.x), Math.abs(h.y - c.clue.y)) <= 5)) {
    c.clueSeen = true;
    if (door?.type === TileType.DoorSecret) {
      ctx.log(`👁️ ${chamberClueLine(c.region)} Search beside it.`, 'info');
      const notes = (floor.mapNotes ?? []).filter((n) => n.x !== c.clue.x || n.y !== c.clue.y);
      floor.mapNotes = [...notes, { x: c.clue.x, y: c.clue.y, label: 'Hollow wall? (search here)' }];
    }
  }
  if (!c.entered && ctx.heroes().some((h) => insideChamber(c, h.x, h.y))) {
    c.entered = true;
    const def = CHAMBER_DEFS[c.kind];
    ctx.log(`${def.icon} ${def.name}. ${def.enter}`, 'positive');
    const h = ctx.heroes().find((x) => insideChamber(c, x.x, x.y))!;
    ctx.events.emit({ type: 'discovery', entry: def.entry, x: h.x, y: h.y });
    if (c.miniboss) ctx.events.emit({ type: 'discovery', entry: `mb_${c.miniboss}`, x: h.x, y: h.y, quiet: true });
    floor.mapNotes = (floor.mapNotes ?? []).filter((n) => n.x !== c.clue.x || n.y !== c.clue.y);
  }
  if (c.minibossId && !c.defeated && !floor.enemies.some((e) => e.id === c.minibossId && e.hp > 0)) {
    c.defeated = true;
    ctx.log('☠️ The lair falls silent. Its keeper is dead, and its hoard is yours.', 'positive');
  }
}

/**
 * A Wick vigil lamp, bumped. The first bump says what it costs; the second (by the same hero) pays part of their own
 * flame to light it, and every secret seam and hidden trap on the floor shows. Returns true when the bump was handled
 * here and the ordinary relighting should not run.
 */
export function bumpVigilLamp(ctx: WorldCtx, sconce: SconceData, hero: Hero, heroName: string): boolean {
  if (!sconce.vigil || sconce.lit) return false;
  const fuel = typeof hero.torchFuel === 'number' ? hero.torchFuel : TORCH_MAX;
  if (fuel < VIGIL_FUEL + 20) {
    // too little flame to share: the lamp gives instead of taking (it kindles the torch like any cold sconce: the
    // caller falls through to that), and its vigil is spent. Never a dead end for a dying torch.
    sconce.vigil = false;
    ctx.log('🕯️ The vigil lamp sees how low your flame burns, and gives instead of taking.', 'info');
    return false;
  }
  const asked = (sconce.vigilAsked ??= []);
  if (!asked.includes(hero.id)) {
    asked.push(hero.id);
    ctx.log(`🕯️ A Wick vigil lamp, ringed-flame badge on its bracket. Lighting it takes part of your own flame (${VIGIL_FUEL} turns of torch). Bump it again to light it.`, 'info');
    return true;
  }
  hero.torchFuel = fuel - VIGIL_FUEL;
  sconce.lit = true;
  const { floor } = ctx;
  let found = 0;
  for (const t of floor.tiles) {
    if (t.type === TileType.DoorSecret) {
      t.type = TileType.DoorClosed;
      t.explored = true;
      found++;
    } else if (t.type === TileType.TrapHidden) {
      t.type = TileType.TrapRevealed;
      t.explored = true;
      found++;
    }
  }
  ctx.events.emit({ type: 'sconce_lit', x: sconce.fx, y: sconce.fy, wx: sconce.x, wy: sconce.y });
  if (found > 0) ctx.events.emit({ type: 'search_pulse', x: sconce.fx, y: sconce.fy, found });
  ctx.log(
    found > 0
      ? `🕯️ ${heroName} shares the flame. The vigil lamp catches, and for a breath every hidden seam and snare on the floor shows: ${found} found.`
      : `🕯️ ${heroName} shares the flame. The vigil lamp catches. Nothing on this floor was hidden from it.`,
    'positive'
  );
  ctx.events.emit({ type: 'discovery', entry: 'event_vigil_lamp', x: sconce.fx, y: sconce.fy });
  return true;
}

/** A floor's guardian has fallen: the floor answers (its sconces relight) and the boss's journal entry opens. */
export function afterBossSlain(ctx: WorldCtx, boss: Enemy): void {
  const entry = BOSS_ENTRY[boss.kind];
  const { floor } = ctx;
  for (const sc of floor.sconces ?? []) {
    if (sc.lit) continue;
    sc.lit = true;
    ctx.events.emit({ type: 'sconce_lit', x: sc.fx, y: sc.fy, wx: sc.x, wy: sc.y });
  }
  for (const r of floor.rooms) r.dark = false;
  const last = BOSS_LAST_WORDS[boss.kind];
  if (last) ctx.log(`☠️ ${last}`, 'danger');
  ctx.log(`✨ ${AFTERMATH_LINE[floor.region]}`, 'positive');
  if (entry) ctx.events.emit({ type: 'discovery', entry, x: boss.x, y: boss.y });
}
