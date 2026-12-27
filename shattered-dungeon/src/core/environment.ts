import { DIRS_4, DIRS_8, TileType, type DungeonFloor, type Enemy, type Hero, type TrapKind } from './types';
import { briarBark } from './capstones';
import { getTile, inBounds, isSolid } from './fov';
import { answerWays } from './wayAnswers';
import type { SeededRNG } from './rng';
import type { EventBus } from './events';
import { applyStatus, hasStatus, removeStatus } from './status';
import { getArmorTrait } from './content';
import { FIREPROOF, GASPROOF } from './senses';
import { freezeVents } from './regionMechanics';
import { cleanseSeeps, freezeSeeps } from './seeps';
import { LOUDNESS, makeNoise } from './noise';
import { combustGas, flashDamage, flashFoeDamage, freezeWater, igniteOil, spawnSteam, STEAM_TURNS, tickIce } from './elements';

export interface EnvDamageCallback {
  damageHero: (amount: number, source: string) => void;
  damageEnemy: (enemy: Enemy, amount: number, source: string) => void;
  alertFloor: (x: number, y: number) => void;
  /** A foe's blow at the hero has been worked out (hit, dodged or soaked). */
  onStruck?: (enemy: Enemy, outcome: import('./combat').AttackOutcome) => void;
  addLog: (text: string, tone?: 'info' | 'combat' | 'danger' | 'positive' | 'loot' | 'boss' | 'system') => void;
}

let toxicScratch = new Float32Array(0);

/**
 * Spreads fire across flammable tiles, diffuses toxic/paralytic gases,
 * and applies tile hazards to hero and enemies.
 */
export function tickEnvironment(
  floor: DungeonFloor,
  hero: Hero,
  rng: SeededRNG,
  events: EventBus,
  cb: EnvDamageCallback
): { x: number; y: number }[] {
  const { width, height, tiles } = floor;
  const len = tiles.length;
  tickIce(floor, events);
  let newFires: number[] | null = null;
  let newSteam: number[] | null = null;
  let nextToxic: Float32Array | null = null;
  let hadAnyToxic = false;
  let hasFire = false;
  let hasLava = false;
  let hasOil = false;
  const stayFactor = floor.depth <= 5 ? 0.45 : 0.55;

  for (let y = 0; y < height; y++) {
    const rowOff = y * width;
    for (let x = 0; x < width; x++) {
      const idx = rowOff + x;
      const cell = tiles[idx];

      // Steam / mist cloud decay
      if (cell.steam !== undefined && cell.steam > 0) {
        cell.steam -= 1;
        if (cell.steam <= 0) delete cell.steam;
      }

      if (cell.ward !== undefined && cell.ward > 0 && --cell.ward <= 0) delete cell.ward;

      // Oil slick decay
      if (cell.oil !== undefined && cell.oil > 0) {
        cell.oil -= 1;
        if (cell.oil <= 0) delete cell.oil;
        else hasOil = true;
      }

      // Fire simulation
      if (cell.fire > 0) {
        if (cell.bonePile) cell.bonePile = undefined;
        if (cell.type === TileType.Water) {
          cell.fire = 0;
          (newSteam ??= []).push(idx);
        } else {
          // Spread to adjacent flammable tiles, or raise steam if fire borders water
          for (let d = 0; d < 4; d++) {
            const dir = DIRS_4[d];
            const nx = x + dir.dx;
            const ny = y + dir.dy;
            if (nx < 0 || ny < 0 || nx >= width || ny >= height) continue;
            const nIdx = ny * width + nx;
            const nCell = tiles[nIdx];
            const nt = nCell.type;
            if (nt === TileType.Water) {
              (newSteam ??= []).push(nIdx);
              continue;
            }
            if (
              nCell.fire === 0 &&
              (nt === TileType.HighGrass ||
                nt === TileType.Grass ||
                nt === TileType.DoorClosed ||
                nt === TileType.DoorOpen ||
                nt === TileType.Barricade ||
                nt === TileType.Crate) &&
              rng.chance(0.55)
            ) {
              (newFires ??= []).push(nIdx);
            }
          }

          cell.fire -= 1;
          if (cell.fire > 0) {
            hasFire = true;
          } else {
            const ct = cell.type;
            if (
              ct === TileType.HighGrass ||
              ct === TileType.Grass ||
              ct === TileType.Barricade ||
              ct === TileType.Crate
            ) {
              if (ct === TileType.Crate && floor.mimicDisguises?.length) {
                const mIdx = floor.mimicDisguises.findIndex((m) => m.x === x && m.y === y);
                if (mIdx !== -1) floor.mimicDisguises.splice(mIdx, 1);
              }
              cell.type = TileType.Embers;
            } else if (ct === TileType.DoorClosed || ct === TileType.DoorOpen) {
              cell.type = TileType.Embers;
            }
          }
        }
      }

      // Lava meeting adjacent water raises steam
      if (cell.type === TileType.Lava) {
        hasLava = true;
        for (let d = 0; d < 4; d++) {
          const dir = DIRS_4[d];
          const nx = x + dir.dx;
          const ny = y + dir.dy;
          if (nx < 0 || ny < 0 || nx >= width || ny >= height) continue;
          const nIdx = ny * width + nx;
          if (tiles[nIdx].type === TileType.Water) {
            (newSteam ??= []).push(nIdx);
          }
        }
      }

      // Toxic gas diffusion
      const tg = cell.toxicGas;
      if (tg > 0) {
        hadAnyToxic = true;
        if (tg > 0.25) {
          if (nextToxic === null) {
            if (toxicScratch.length < len) toxicScratch = new Float32Array(len);
            else toxicScratch.fill(0, 0, len);
            nextToxic = toxicScratch;
          }
          // gas thins out faster in the first region, where it killed a third of new runs (#2589 item 2)
          nextToxic[idx] += tg * stayFactor;
          const spread = (tg * 0.35) * 0.25;
          for (let d = 0; d < 4; d++) {
            const dir = DIRS_4[d];
            const nx = x + dir.dx;
            const ny = y + dir.dy;
            if (nx < 0 || ny < 0 || nx >= width || ny >= height) continue;
            const nIdx = ny * width + nx;
            const nt = tiles[nIdx].type;
            if (!isSolid(nt) && nt !== TileType.DoorClosed) {
              nextToxic[nIdx] += spread;
            }
          }
        }
      }
    }
  }

  if (newFires !== null) {
    hasFire = true;
    for (let i = 0; i < newFires.length; i++) {
      const idx = newFires[i];
      if (tiles[idx].fire < 3) tiles[idx].fire = 3;
    }
  }
  if (newSteam !== null) {
    for (let i = 0; i < newSteam.length; i++) {
      const idx = newSteam[i];
      const sx = idx % width;
      const sy = (idx - sx) / width;
      spawnSteam(floor, sx, sy, STEAM_TURNS);
    }
  }
  let hasGas = false;
  if (nextToxic !== null) {
    for (let i = 0; i < len; i++) {
      const v = nextToxic[i];
      if (v > 0.35) {
        tiles[i].toxicGas = v > 10 ? 10 : v;
        if (v > 0.5) hasGas = true;
      } else {
        tiles[i].toxicGas = 0;
      }
    }
  } else if (hadAnyToxic) {
    for (let i = 0; i < len; i++) {
      if (tiles[i].toxicGas !== 0) tiles[i].toxicGas = 0;
    }
  }

  // Element reactions: a flame touching a toxic cloud burns it off in one flash (elements.ts)
  const flashed = hasFire && hasGas ? combustGas(floor, events) : [];
  if (flashed.length) {
    const burst = flashDamage(floor.depth);
    const onFlash = (x: number, y: number) => flashed.some((p) => p.x === x && p.y === y);
    if (!floor.plainSenses) makeNoise(floor, flashed[0].x, flashed[0].y, LOUDNESS.loudSpell, events);
    cb.addLog('🔥 The gas catches! The whole cloud goes up in a flash!', 'danger');
    if (onFlash(hero.x, hero.y) && hero.hp > 0) cb.damageHero(burst, 'gas flash');
    for (const e of [...floor.enemies]) {
      if (e.hp > 0 && onFlash(e.x, e.y)) cb.damageEnemy(e, flashFoeDamage(floor.depth), 'gas flash');
    }
  }

  // Element reactions: fire or lava touching an oil slick ignites the whole slick into a blaze
  const oilIgnited = hasOil && (hasFire || hasLava || flashed.length > 0) ? igniteOil(floor, events) : [];
  if (oilIgnited.length) {
    const burst = Math.max(2, Math.round(2 + floor.depth * 0.25));
    const onOilFire = (x: number, y: number) => oilIgnited.some((p) => p.x === x && p.y === y);
    cb.addLog('🔥 The oil slick ignites in a spreading blaze!', 'danger');
    if (onOilFire(hero.x, hero.y) && hero.hp > 0) cb.damageHero(burst, 'oil blaze');
    for (const e of [...floor.enemies]) {
      if (e.hp > 0 && onOilFire(e.x, e.y)) cb.damageEnemy(e, flashFoeDamage(floor.depth), 'oil blaze');
    }
  }

  // Apply tile hazards to Hero (Fire, Lava, Toxic Gas, Oil)
  const heroCell = getTile(floor, hero.x, hero.y);
  if (heroCell) {
    const hasBrimstone = hero.equipment.armor?.glyph === 'brimstone';
    const fireproof = getArmorTrait(hero.equipment.armor) === 'fireproof'; // #2585 item 7
    const isLev = hasStatus(hero.statuses, 'levitation');
    if ((heroCell.oil ?? 0) > 0 && !isLev && !hasStatus(hero.statuses, 'slow')) {
      applyStatus(hero.statuses, 'slow', 2, 1, 'oil slick');
      events.emit({ type: 'status_applied', targetId: hero.id, kind: 'slow', x: hero.x, y: hero.y });
    }
    if (heroCell.fire > 0) {
      if (hasBrimstone) {
        hero.shield = Math.min(Math.max(hero.maxShield, 6), hero.shield + 1);
      } else if (!fireproof && !hasStatus(hero.statuses, 'burning')) {
        applyStatus(hero.statuses, 'burning', 4, 2, 'fire');
        events.emit({ type: 'status_applied', targetId: hero.id, kind: 'burning', x: hero.x, y: hero.y });
      }
    }
    if (heroCell.type === TileType.Lava && !isLev && !hasBrimstone) {
      const lavaDmg = Math.max(3, Math.round(floor.depth * 0.35));
      cb.damageHero(fireproof ? Math.ceil(lavaDmg / 2) : lavaDmg, 'molten lava');
      if (!fireproof && !hasStatus(hero.statuses, 'burning')) {
        applyStatus(hero.statuses, 'burning', 4, 2, 'lava');
      }
    }
    if (heroCell.toxicGas > 0.8 && !hasStatus(hero.statuses, 'magic_immunity')) {
      const dmg = Math.max(1, Math.round(1 + floor.depth * 0.4));
      cb.damageHero(dmg, 'toxic gas');
    }
  }

  // Apply tile hazards to Enemies
  for (const enemy of [...floor.enemies]) {
    if (enemy.hp <= 0) continue;
    const cell = getTile(floor, enemy.x, enemy.y);
    if (!cell) continue;
    if (cell.fire > 0 && (floor.plainSenses || !FIREPROOF.has(enemy.kind))) {
      applyStatus(enemy.statuses, 'burning', 4, 2, 'fire');
    }
    if ((cell.oil ?? 0) > 0 && !hasStatus(enemy.statuses, 'levitation') && !hasStatus(enemy.statuses, 'slow')) {
      applyStatus(enemy.statuses, 'slow', 2, 1, 'oil slick');
    }
    if (cell.type === TileType.Lava && enemy.kind !== 'burning_fist' && enemy.kind !== 'vaelor') {
      cb.damageEnemy(enemy, Math.max(2, Math.round(floor.depth * 0.25)), 'molten lava');
      applyStatus(enemy.statuses, 'burning', 3, 2, 'lava');
    }
    if (
      cell.toxicGas > 0.8 &&
      !GASPROOF.has(enemy.kind)
    ) {
      const dmg = Math.max(1, Math.round(1 + floor.depth * 0.5));
      cb.damageEnemy(enemy, dmg, 'toxic gas');
    }
  }
  return flashed;
}

export function triggerTrap(
  floor: DungeonFloor,
  x: number,
  y: number,
  target: { isHero: boolean; enemy?: Enemy },
  hero: Hero,
  rng: SeededRNG,
  events: EventBus,
  cb: EnvDamageCallback
): void {
  const cell = getTile(floor, x, y);
  if (!cell || !cell.trap || cell.trap.triggered) return;

  const kind: TrapKind = cell.trap.kind;
  cell.trap.triggered = true;
  cell.type = TileType.TrapTriggered;
  events.emit({ type: 'trap_triggered', x, y, kind });
  if (!floor.plainSenses && kind !== 'alarm') makeNoise(floor, x, y, LOUDNESS.trap, events);
  if (!floor.plainSenses && target.isHero) briarBark(hero, (t, tone) => cb.addLog(t, tone));

  if (kind === 'fire') {
    igniteArea(floor, x, y, 1);
    cb.addLog('A fire trap erupts in flames!', 'danger');
  } else if (kind === 'toxic_vent') {
    releaseGas(floor, x, y, 1, 7);
    cb.addLog('A toxic vent hisses, flooding the area with poison gas!', 'danger');
  } else if (kind === 'alarm') {
    cb.alertFloor(x, y);
    cb.addLog('An alarm trap shrieks, alerting nearby monsters!', 'danger');
  } else if (kind === 'chilling') {
    if (target.isHero) {
      applyStatus(hero.statuses, 'slow', 6, 1, 'chilling trap');
      removeStatus(hero.statuses, 'burning');
      cb.addLog('A chilling trap freezes your limbs!', 'danger');
    } else if (target.enemy) {
      applyStatus(target.enemy.statuses, 'slow', 6, 1, 'chilling trap');
    }
  } else if (kind === 'gripping') {
    const dmg = rng.int(2, 4 + floor.depth);
    if (target.isHero) {
      cb.damageHero(dmg, 'gripping trap');
      applyStatus(hero.statuses, 'bleeding', 4, 2, 'gripping trap');
      applyStatus(hero.statuses, 'crippled', 3, 1, 'gripping trap');
      cb.addLog(`A gripping trap clamps down for ${dmg} damage!`, 'danger');
    } else if (target.enemy) {
      cb.damageEnemy(target.enemy, dmg, 'gripping trap');
      applyStatus(target.enemy.statuses, 'bleeding', 4, 2, 'gripping trap');
    }
  } else if (kind === 'poison_dart') {
    const dmg = rng.int(1, 3 + floor.depth);
    if (target.isHero) {
      cb.damageHero(dmg, 'poison dart trap');
      applyStatus(hero.statuses, 'poison', 5, 2, 'poison dart');
      cb.addLog(`A hidden dart strikes you for ${dmg} damage and poisons you!`, 'danger');
    } else if (target.enemy) {
      cb.damageEnemy(target.enemy, dmg, 'poison dart trap');
      applyStatus(target.enemy.statuses, 'poison', 5, 2, 'poison dart');
    }
  }
}

export function igniteArea(floor: DungeonFloor, cx: number, cy: number, radius: number): void {
  answerWays(floor, cx, cy, radius, 'heat');
  for (let dy = -radius; dy <= radius; dy++) {
    for (let dx = -radius; dx <= radius; dx++) {
      const nx = cx + dx;
      const ny = cy + dy;
      const cell = getTile(floor, nx, ny);
      if (!cell || cell.type === TileType.Wall || cell.type === TileType.Void) {
        continue;
      }
      if (cell.type === TileType.Water) {
        spawnSteam(floor, nx, ny, STEAM_TURNS);
        continue;
      }
      cell.fire = Math.max(cell.fire, 4);
      if (cell.bonePile) cell.bonePile = undefined;
    }
  }
}

export function releaseGas(floor: DungeonFloor, cx: number, cy: number, radius: number, density: number): void {
  for (let dy = -radius; dy <= radius; dy++) {
    for (let dx = -radius; dx <= radius; dx++) {
      const cell = getTile(floor, cx + dx, cy + dy);
      if (!cell || isSolid(cell.type)) continue;
      cell.toxicGas = Math.min(10, cell.toxicGas + density);
    }
  }
}

export function frostBurst(
  floor: DungeonFloor,
  cx: number,
  cy: number,
  radius: number,
  hero: Hero,
  events: EventBus,
  otherHeroes: readonly Hero[] = []
): void {
  answerWays(floor, cx, cy, radius, 'cold');
  for (let dy = -radius; dy <= radius; dy++) {
    for (let dx = -radius; dx <= radius; dx++) {
      const nx = cx + dx;
      const ny = cy + dy;
      const cell = getTile(floor, nx, ny);
      if (!cell) continue;
      cell.fire = 0;
      for (const target of [hero, ...otherHeroes]) {
        if (target.x !== nx || target.y !== ny) continue;
        applyStatus(target.statuses, 'slow', 6, 1, 'frost');
        removeStatus(target.statuses, 'burning');
      }
      for (const e of floor.enemies) {
        if (e.x === nx && e.y === ny) {
          applyStatus(e.statuses, 'slow', 6, 1, 'frost');
          removeStatus(e.statuses, 'burning');
        }
      }
    }
  }
  freezeWater(floor, cx, cy, radius, [hero, ...otherHeroes], events);
  freezeSeeps(floor, cx, cy, radius, events);
  freezeVents(floor, cx, cy, radius, events);
  events.emit({ type: 'explosion', x: cx, y: cy, radius, color: '#38bdf8' });
}

export function purifyArea(floor: DungeonFloor, cx: number, cy: number, radius: number): void {
  cleanseSeeps(floor, cx, cy, radius);
  for (let dy = -radius; dy <= radius; dy++) {
    for (let dx = -radius; dx <= radius; dx++) {
      const cell = getTile(floor, cx + dx, cy + dy);
      if (!cell) continue;
      cell.toxicGas = 0;
      cell.paralyticGas = 0;
    }
  }
}

export function adjacentOpenTile(floor: DungeonFloor, x: number, y: number, occupied: Set<number>): { x: number; y: number } | null {
  for (const d of DIRS_8) {
    const nx = x + d.dx;
    const ny = y + d.dy;
    const cell = getTile(floor, nx, ny);
    if (!cell || isSolid(cell.type) || cell.type === TileType.Chasm) continue;
    if (occupied.has(ny * floor.width + nx)) continue;
    return { x: nx, y: ny };
  }
  return null;
}
