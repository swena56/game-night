// Where a hero stands a few steps from a locked door, for torchworn_locked_door_browser.js: used in its page and in its server.
/**
 * Puts the hero on the floor's own way to a locked door, `off` tiles before it, and lets them know that stretch.
 * `route(x, y)` is the game's path from the hero to a tile. Answers the door and the tile in front of it, or null.
 */
function beforeTheDoor(floor, hero, route, off) {
  const LOCKED = 9, FLOOR = 2, TRAPS = [18, 19, 20];
  const w = floor.width, knew = floor.tiles.map((t) => t.explored);
  for (const t of floor.tiles) t.explored = true; // a path leads only over what has been seen
  let best = null;
  floor.tiles.forEach((t, i) => {
    if (t.type !== LOCKED) return;
    const x = i % w, y = Math.floor(i / w);
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const way = route(x + dx, y + dy);
      if (way.length > off && (!best || way.length < best.way.length)) best = { x, y, way };
    }
  });
  floor.tiles.forEach((t, i) => { t.explored = knew[i]; });
  if (!best) return null;
  const last = best.way.slice(-off);
  for (const p of last) {
    const here = floor.tiles[p.y * w + p.x];
    if (TRAPS.includes(here.type)) here.type = FLOOR; // a trap on the way would rightly stop the walk
    for (let y = p.y - 1; y <= p.y + 1; y++) for (let x = p.x - 1; x <= p.x + 1; x++) floor.tiles[y * w + x].explored = true;
  }
  hero.x = last[0].x;
  hero.y = last[0].y;
  return { x: best.x, y: best.y, from: last[0], front: last[last.length - 1] };
}
module.exports = { beforeTheDoor };
