// Dev-only: every model under the game's light rig, for before/after screenshots. `npx vite --port 5199` then /dev/gallery.html?set=enemies (&only=rat,potion filters by name)
import * as THREE from 'three';
import * as M from '../src/render/models';
import { createPrisonerFigure, createQuestNpcMesh, QUEST_NPC_NAMES } from '../src/render/npcModels';
import { createEnemyFromTemplate, createItemFromTemplate, ENEMY_TEMPLATES, ITEM_TEMPLATES } from '../src/core/content';
import { TileType, type DungeonFloor, type EnemyKind, type HeroClass, type RegionId } from '../src/core/types';
import { buildRoomThemes, type RoomTheme } from '../src/render/roomThemes';

const q = new URLSearchParams(location.search);
const set = q.get('set') ?? 'enemies';
const page = Number(q.get('page') ?? 0);
const perQ = q.get('per') ?? '24';
let W = 1600, H = 1000;
const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(W, H);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.18;
document.getElementById('wrap')!.prepend(renderer.domElement);
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x10151d);
scene.add(new THREE.HemisphereLight(0x7698b8, 0x242f3d, 0.9));
const dir = new THREE.DirectionalLight(0x93aec6, 0.6);
dir.position.set(14, 24, 12);
dir.castShadow = true;
dir.shadow.mapSize.set(2048, 2048);
Object.assign(dir.shadow.camera, { left: -20, right: 20, top: 20, bottom: -20, near: 1, far: 80 });
dir.shadow.bias = -0.0008;
dir.shadow.normalBias = 0.025;
scene.add(dir);
const rim = new THREE.DirectionalLight(0x7aa4d4, 0.48);
rim.position.set(-16, 10, -14);
scene.add(rim);
const floor = new THREE.Mesh(new THREE.PlaneGeometry(120, 120), new THREE.MeshStandardMaterial({ color: 0x3a3f47, roughness: 0.9 }));
floor.rotation.x = -Math.PI / 2;
floor.receiveShadow = true;
scene.add(floor);

type Entry = { name: string; make: () => THREE.Object3D };
const entries: Entry[] = [];
const heroes: HeroClass[] = ['warrior', 'mage', 'rogue', 'huntress', 'duelist', 'cleric'];
const addSet = (set: string) => {
if (set === 'heroes') {
  for (const c of heroes) entries.push({ name: c, make: () => M.createHeroModel(c).root });
  const gear = (w: string, a: string, lvl = 0) => ({ weapon: createItemFromTemplate(w, 'w', { level: lvl }), armor: createItemFromTemplate(a, 'a') }) as never;
  const ws = Object.keys(ITEM_TEMPLATES).filter((k) => ITEM_TEMPLATES[k].category === 'weapon');
  const as = Object.keys(ITEM_TEMPLATES).filter((k) => ITEM_TEMPLATES[k].category === 'armor');
  ws.slice(0, 18).forEach((w, i) => entries.push({ name: `${heroes[i % 6]} ${w}`, make: () => M.createHeroModel(heroes[i % 6], gear(w, as[i % as.length], i % 4)).root }));
} else if (set === 'enemies') {
  for (const k of Object.keys(ENEMY_TEMPLATES) as EnemyKind[]) entries.push({ name: k, make: () => M.createEnemyModel(createEnemyFromTemplate(k, k, 1, 1, 'normal')).root });
} else if (set === 'props') {
  const p: [string, () => THREE.Object3D][] = [
    ['stairs down', () => M.createStairsMesh(true)], ['stairs up', () => M.createStairsMesh(false)],
    ['chest', () => M.createChestMesh(false)], ['chest open', () => M.createChestMesh(true)], ['mimic', () => M.createChestMesh(false, true)],
    ['alchemy', M.createAlchemyPotMesh], ['barricade', M.createBarricadeMesh], ['bookshelf', M.createBookshelfMesh], ['bars', M.createIronBarsMesh],
    ['crystal', M.createCrystalMesh], ['statue', M.createStatueMesh], ['pylon', () => M.createPylonMesh(true)], ['pylon off', () => M.createPylonMesh(false)],
    ['shrine blood', () => M.createShrineMesh('blood', false)], ['shrine greed', () => M.createShrineMesh('greed', false)], ['shrine fate', () => M.createShrineMesh('fate', false)],
    ['barrel boom', () => M.createBarrelMesh('explosive')], ['barrel oil', () => M.createBarrelMesh('oil')], ['lever', () => M.createLeverMesh(true)],
    ['plate', M.createPressurePlateMesh], ['push block', M.createPushBlockMesh], ['bridge', M.createBridgeMesh], ['vault gate', M.createVaultGateMesh], ['rune seal', M.createRuneSealMesh],
    ['trap', () => M.createTrapMesh()], ['prisoner', createPrisonerFigure], ...QUEST_NPC_NAMES.map((n) => [n, () => createQuestNpcMesh(n)] as [string, () => THREE.Object3D]),
  ];
  for (const [name, make] of p) entries.push({ name, make });
} else if (set === 'stairs') {
  for (const r of ['sewers', 'prison', 'caves', 'metropolis', 'halls'] as RegionId[]) {
    entries.push({ name: `${r} down`, make: () => M.createStairsMesh(true, r) }, { name: `${r} up`, make: () => M.createStairsMesh(false, r) });
  }
} else if (set === 'npcs') {
  entries.push({ name: 'prisoner', make: createPrisonerFigure });
  for (const n of QUEST_NPC_NAMES) entries.push({ name: n, make: () => createQuestNpcMesh(n) });
} else if (set === 'items') {
  for (const k of Object.keys(ITEM_TEMPLATES)) entries.push({ name: k, make: () => M.createGroundItemMesh(createItemFromTemplate(k, k), ITEM_TEMPLATES[k].color ?? '#ccc') });
}
};
// set=all: every model of every set at once (rooms excepted: they are a whole floor, not a model)
if (set === 'all') for (const s of ['heroes', 'enemies', 'npcs', 'props', 'stairs', 'items']) addSet(s);
else addSet(set);
if (set === 'rooms') {
  // one walled room per theme, laid side by side (?region=halls etc)
  const themes: RoomTheme[] = ['storage', 'flooded', 'shrine', 'guardpost', 'collapsed', 'burial', 'cells', 'plain'];
  const region = (q.get('region') ?? 'sewers') as RegionId;
  const RW = 6, RH = 5, cols = 4;
  const FW = cols * (RW + 1) + 1, FH = 2 * (RH + 1) + 1;
  const tiles = Array.from({ length: FW * FH }, () => ({ type: TileType.Wall, visible: true, explored: true, fire: 0, toxicGas: 0, paralyticGas: 0, variant: 0, roomId: -1 }));
  const rooms = themes.map((_, i) => ({ id: i, x: 1 + (i % cols) * (RW + 1), y: 1 + Math.floor(i / cols) * (RH + 1), w: RW, h: RH, kind: 'standard' as const }));
  for (const r of rooms) for (let y = r.y; y < r.y + r.h; y++) for (let x = r.x; x < r.x + r.w; x++) Object.assign(tiles[y * FW + x], { type: TileType.Floor, roomId: r.id });
  // a puddle of water in the flooded room
  for (const [dx, dy] of [[2, 2], [3, 2], [2, 3], [3, 3]]) tiles[(rooms[1].y + dy) * FW + rooms[1].x + dx].type = TileType.Water;
  const floorData = { depth: 3, region, width: FW, height: FH, tiles, rooms, entrance: { x: 0, y: 0 }, exit: { x: 0, y: 0 }, enemies: [], groundItems: [], chests: [], shopItems: [], torches: [], seed: 99 } as unknown as DungeonFloor;
  const walls: { x: number; y: number; h: number }[] = [];
  const wallGeo = new THREE.BoxGeometry(1, 1.1, 1);
  const wallMat = new THREE.MeshStandardMaterial({ color: 0x59626b, roughness: 0.9 });
  const tileGeo = new THREE.BoxGeometry(0.98, 0.1, 0.98);
  const tileMat = new THREE.MeshStandardMaterial({ color: 0x6a717a, roughness: 0.9 });
  const waterMat = new THREE.MeshStandardMaterial({ color: 0x1f5e64, roughness: 0.2, metalness: 0.2 });
  floor.visible = false;
  const focus = q.get('focus');
  const fr = focus !== null ? rooms[Number(focus)] : null;
  const ox = fr ? -(fr.x + fr.w / 2 - 0.5) : -FW / 2, oz = fr ? -(fr.y + fr.h / 2 - 0.5) : -FH / 2;
  const world = new THREE.Group();
  world.position.set(ox, 0, oz);
  scene.add(world);
  tiles.forEach((t, i) => {
    const x = i % FW, y = Math.floor(i / FW);
    if (t.type === TileType.Wall) {
      walls.push({ x, y, h: 1.1 });
      // only walls on the far (north/west) side stand full height, so the rooms read from the camera
      const nearSide = y + 1 < FH && tiles[(y + 1) * FW + x].type !== TileType.Wall;
      const m = new THREE.Mesh(wallGeo, wallMat);
      m.scale.y = nearSide ? 1 : 0.12;
      m.position.set(x, (1.1 * m.scale.y) / 2, y);
      m.castShadow = m.receiveShadow = true;
      world.add(m);
    } else {
      const m = new THREE.Mesh(tileGeo, t.type === TileType.Water ? waterMat : tileMat);
      m.position.set(x, t.type === TileType.Water ? -0.08 : -0.05, y);
      m.receiveShadow = true;
      world.add(m);
    }
  });
  const built = buildRoomThemes(floorData, walls, new Map(themes.map((t, i) => [i, t])));
  for (const d of built.insts) {
    d.items.forEach((it, i) => d.inst.setMatrixAt(i, it.m));
    d.inst.instanceMatrix.needsUpdate = true;
    world.add(d.inst);
  }
  for (const g of built.glows) {
    const l = new THREE.PointLight(g.color, g.size * 1.2, 2.5, 1.6);
    l.position.set(g.x, g.y + 0.1, g.z);
    world.add(l);
  }
  themes.forEach((t, i) => entries.push({ name: `${t} (${built.emitters.filter((e) => floorData.tiles[e.idx].roomId === i).length} fx)`, make: () => new THREE.Object3D() }));
  (window as unknown as { roomLabels: unknown }).roomLabels = rooms.map((r) => [r.x + ox + r.w / 2, r.y + oz + r.h]);
}
const only = q.get('only'); // comma-separated name filters, e.g. ?set=items&only=potion
const picked = only ? entries.filter((e) => only.toLowerCase().split(',').some((w) => e.name.toLowerCase().includes(w.trim()))) : entries;
const per = perQ === 'all' ? Math.max(1, picked.length) : Number(perQ);
const inspectIndex = q.has('inspect') ? Number(q.get('inspect')) : -1;
const inspecting = set !== 'rooms' && Number.isInteger(inspectIndex) && inspectIndex >= 0 && inspectIndex < picked.length;
const shown = inspecting ? [picked[inspectIndex]] : picked.slice(page * per, page * per + per);
const cols = Math.max(1, Math.ceil(Math.sqrt(shown.length * 1.6)));
const gap = Number(q.get('gap') ?? (set === 'items' ? 1.2 : 2));
const objs: THREE.Object3D[] = [];
const roomLabels = (window as unknown as { roomLabels?: [number, number][] }).roomLabels;
shown.forEach((e, i) => {
  const o = e.make();
  if (roomLabels) {
    const roomIndex = entries.indexOf(e);
    o.position.set(roomLabels[roomIndex][0], 0, roomLabels[roomIndex][1]);
    o.userData.label = e.name;
    scene.add(o);
    objs.push(o);
    return;
  }
  o.position.set((i % cols - (cols - 1) / 2) * gap, 0, (Math.floor(i / cols) - (Math.ceil(shown.length / cols) - 1) / 2) * gap);
  o.traverse((c) => { if ((c as THREE.Mesh).isMesh) { c.castShadow = true; c.receiveShadow = true; } });
  o.userData.label = e.name;
  scene.add(o);
  objs.push(o);
});
const rows = Math.ceil(shown.length / cols);
const span = Number(q.get('span') ?? (roomLabels ? 15 : inspecting ? 1.8 : Math.max(cols, rows * 1.6) * gap * 0.5));
// Many models (show all): grow the canvas so each keeps ~170px, up to 4096 wide; the page still fits it to the window
// and ⬇ Save PNG keeps the full size.
W = Math.min(4096, Math.max(1600, Math.round(cols * 170 / 8) * 8));
H = Math.round(W / 1.6);
renderer.setSize(W, H);
Object.assign(document.getElementById('wrap')!.style, { width: `${W}px`, height: `${H}px` });
Object.assign(dir.shadow.camera, { left: -span - 2, right: span + 2, top: span + 2, bottom: -span - 2 });
if (span > 18) dir.shadow.mapSize.set(4096, 4096);
dir.shadow.camera.updateProjectionMatrix();
const cam = new THREE.OrthographicCamera(-span, span, span / 1.6, -span / 1.6, 0.1, 200);
const pitch = Number(q.get('pitch') ?? Math.atan2(21, 24));
const yaw = Number(q.get('yaw') ?? 0);
cam.position.set(Math.sin(yaw) * Math.cos(pitch) * 40, Math.sin(pitch) * 40, Math.cos(yaw) * Math.cos(pitch) * 40);
cam.lookAt(0, 0.3, 0);
const torch = new THREE.PointLight(0xff9430, Number(q.get('torch') ?? 30), 40, 1.4);
torch.position.set(0, 5, 4);
scene.add(torch);
if (q.get('light') === 'studio') {
  scene.background = new THREE.Color(0x282828);
  scene.traverse((object) => {
    if (object instanceof THREE.HemisphereLight) { object.color.set(0xffffff); object.groundColor.set(0x777777); object.intensity = 1.2; }
    if (object instanceof THREE.DirectionalLight) { object.color.set(0xffffff); }
  });
  torch.visible = false;
}
if (q.get('wire') === '1') {
  const wireMaterials = new Map<THREE.Material, THREE.Material>();
  for (const obj of objs) obj.traverse((child) => {
    if (!(child instanceof THREE.Mesh)) return;
    const materials = Array.isArray(child.material) ? child.material : [child.material];
    const copies = materials.map((material) => { let copy = wireMaterials.get(material); if (!copy) { copy = material.clone(); (copy as THREE.Material & { wireframe: boolean }).wireframe = true; wireMaterials.set(material, copy); } return copy; });
    child.material = Array.isArray(child.material) ? copies : copies[0];
  });
}
renderer.render(scene, cam);
const l = document.getElementById('l')!;
for (const o of objs) {
  const v = o.position.clone().setY(-0.15).project(cam);
  const d = document.createElement('div');
  d.textContent = o.userData.label;
  d.style.left = `${(v.x * 0.5 + 0.5) * W}px`;
  d.style.top = `${(-v.y * 0.5 + 0.5) * H}px`;
  l.appendChild(d);
}
(window as unknown as { galleryDone: boolean; info: unknown }).galleryDone = true;
(window as unknown as { info: unknown }).info = renderer.info.render;

// Navigation (sets, pages) and fit-to-width, for the copy Game Night serves at /model-gallery/.
const nav = document.getElementById('nav')!;
const link = (label: string, params: Record<string, string | number | null>, cls = '') => {
  const u = new URLSearchParams(q);
  for (const [k, v] of Object.entries(params)) if (v === null) u.delete(k); else u.set(k, String(v));
  const a = document.createElement('a');
  a.href = `?${u}`;
  a.textContent = label;
  if (cls) a.className = cls;
  nav.appendChild(a);
};
const search = document.createElement('form');
search.innerHTML = '<label>Search <input name="only" type="search" placeholder="Model name"></label><button type="submit">Find</button>';
(search.querySelector('input') as HTMLInputElement).value = only ?? '';
search.onsubmit = (event) => { event.preventDefault(); const params = new URLSearchParams(q); const value = (search.querySelector('input') as HTMLInputElement).value.trim(); if (value) params.set('only', value); else params.delete('only'); params.delete('page'); params.delete('inspect'); location.search = params.toString(); };
nav.appendChild(search);
for (const s of ['all', 'heroes', 'enemies', 'items', 'props', 'stairs', 'npcs', 'rooms']) link(s, { set: s, page: null, only: null, inspect: null }, s === set ? 'on' : '');
const pages = Math.max(1, Math.ceil(picked.length / per));
const info = document.createElement('span');
info.textContent = `${q.get('only') ? `“${q.get('only')}” · ` : ''}page ${page + 1} / ${pages} · ${picked.length} models`;
nav.appendChild(info);
if (set !== 'rooms' && picked.length) {
  const select = document.createElement('select');
  select.setAttribute('aria-label', 'Inspect an individual model');
  const prompt = document.createElement('option');
  prompt.value = ''; prompt.textContent = 'Inspect a model…'; select.appendChild(prompt);
  picked.forEach((entry, index) => { const option = document.createElement('option'); option.value = String(index); option.textContent = entry.name; select.appendChild(option); });
  select.value = inspecting ? String(inspectIndex) : '';
  select.onchange = () => { const params = new URLSearchParams(q); if (select.value) params.set('inspect', select.value); else params.delete('inspect'); location.search = params.toString(); };
  nav.appendChild(select);
  if (inspecting) {
    const label = document.createElement('label'); label.textContent = 'Rotate model ';
    const slider = document.createElement('input'); slider.type = 'range'; slider.min = '-180'; slider.max = '180'; slider.value = '0'; slider.setAttribute('aria-label', 'Rotate model');
    slider.oninput = () => { objs[0].rotation.y = Number(slider.value) * Math.PI / 180; renderer.render(scene, cam); };
    label.appendChild(slider); nav.appendChild(label);
    link('back to gallery', { inspect: null });
  }
}
link('‹ prev', { page: page - 1 }, page > 0 ? '' : 'off');
link('next ›', { page: page + 1 }, page + 1 < pages ? '' : 'off');
link(perQ === 'all' ? 'pages of 24' : 'show all', { per: perQ === 'all' ? null : 'all', page: null }, perQ === 'all' ? 'on' : '');
link(q.get('light') === 'studio' ? 'dungeon light' : 'studio light', { light: q.get('light') === 'studio' ? null : 'studio' });
link('wireframe', { wire: q.get('wire') === '1' ? null : '1' }, q.get('wire') === '1' ? 'on' : '');
const metrics = document.createElement('span');
const materials = new Set<THREE.Material>();
for (const obj of objs) obj.traverse((child) => { if (child instanceof THREE.Mesh) for (const material of Array.isArray(child.material) ? child.material : [child.material]) materials.add(material); });
metrics.textContent = `${renderer.info.render.triangles.toLocaleString()} scene triangles · ${renderer.info.render.calls} scene draw calls · ${materials.size} model materials`;
nav.appendChild(metrics);
link('side view', { yaw: q.get('yaw') ? null : 1.1, pitch: q.get('yaw') ? null : 0.25 }, q.get('yaw') ? 'on' : '');
// ⬇ Save PNG: re-render and read the canvas in the same task (no preserveDrawingBuffer needed), then draw the name
// labels on top so the file matches the page.
const save = document.createElement('a');
save.href = '#';
save.textContent = '⬇ Save PNG';
save.onclick = (ev) => {
  ev.preventDefault();
  renderer.render(scene, cam);
  const out = document.createElement('canvas');
  out.width = W; out.height = H;
  const g = out.getContext('2d')!;
  g.drawImage(renderer.domElement, 0, 0, W, H);
  g.font = '12px system-ui, sans-serif';
  g.textAlign = 'center';
  g.textBaseline = 'top';
  g.fillStyle = '#cbd5e1';
  for (const d of l.children as HTMLCollectionOf<HTMLElement>) g.fillText(d.textContent ?? '', parseFloat(d.style.left), parseFloat(d.style.top));
  out.toBlob((b) => {
    if (!b) return;
    const a = document.createElement('a');
    a.href = URL.createObjectURL(b);
    a.download = `torchworn-${set}${only ? `-${only.replace(/[^a-z0-9]+/gi, '_')}` : ''}${perQ === 'all' ? '-all' : `-p${page + 1}`}${q.get('yaw') ? '-side' : ''}.png`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 5000);
  }, 'image/png');
};
nav.appendChild(save);
const fit = () => {
  const k = Math.min(1, innerWidth / W);
  document.getElementById('wrap')!.style.transform = `scale(${k})`;
  document.getElementById('box')!.style.height = `${H * k}px`;
};
fit();
addEventListener('resize', fit);
