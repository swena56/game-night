// Dev-only: every model under the game's light rig, for before/after screenshots. `npx vite --port 5199` then /dev/gallery.html?set=enemies
import * as THREE from 'three';
import * as M from '../src/render/models';
import { createEnemyFromTemplate, createItemFromTemplate, ENEMY_TEMPLATES, ITEM_TEMPLATES } from '../src/core/content';
import type { EnemyKind, HeroClass } from '../src/core/types';

const q = new URLSearchParams(location.search);
const set = q.get('set') ?? 'enemies';
const page = Number(q.get('page') ?? 0);
const per = Number(q.get('per') ?? 24);
const W = 1600, H = 1000;
const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(W, H);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.18;
document.body.appendChild(renderer.domElement);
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
const floor = new THREE.Mesh(new THREE.PlaneGeometry(60, 60), new THREE.MeshStandardMaterial({ color: 0x3a3f47, roughness: 0.9 }));
floor.rotation.x = -Math.PI / 2;
floor.receiveShadow = true;
scene.add(floor);

type Entry = { name: string; make: () => THREE.Object3D };
const entries: Entry[] = [];
const heroes: HeroClass[] = ['warrior', 'mage', 'rogue', 'huntress', 'duelist', 'cleric'];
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
    ['plate', M.createPressurePlateMesh], ['push block', M.createPushBlockMesh], ['vault gate', M.createVaultGateMesh], ['rune seal', M.createRuneSealMesh],
    ['trap', () => M.createTrapMesh()], ['prisoner', M.createPrisonerMesh], ['ghost', M.createSadGhostMesh],
  ];
  for (const [name, make] of p) entries.push({ name, make });
} else if (set === 'items') {
  for (const k of Object.keys(ITEM_TEMPLATES)) entries.push({ name: k, make: () => M.createGroundItemMesh(createItemFromTemplate(k, k), ITEM_TEMPLATES[k].color ?? '#ccc') });
}
const shown = entries.slice(page * per, page * per + per);
const cols = Math.ceil(Math.sqrt(shown.length * 1.6));
const gap = Number(q.get('gap') ?? (set === 'items' ? 1.2 : 2));
const objs: THREE.Object3D[] = [];
shown.forEach((e, i) => {
  const o = e.make();
  o.position.set((i % cols - (cols - 1) / 2) * gap, 0, (Math.floor(i / cols) - (Math.ceil(shown.length / cols) - 1) / 2) * gap);
  o.traverse((c) => { if ((c as THREE.Mesh).isMesh) { c.castShadow = true; c.receiveShadow = true; } });
  o.userData.label = e.name;
  scene.add(o);
  objs.push(o);
});
const rows = Math.ceil(shown.length / cols);
const span = Math.max(cols, rows * 1.6) * gap * 0.5;
const cam = new THREE.OrthographicCamera(-span, span, span / 1.6, -span / 1.6, 0.1, 200);
const pitch = Number(q.get('pitch') ?? Math.atan2(21, 24));
const yaw = Number(q.get('yaw') ?? 0);
cam.position.set(Math.sin(yaw) * Math.cos(pitch) * 40, Math.sin(pitch) * 40, Math.cos(yaw) * Math.cos(pitch) * 40);
cam.lookAt(0, 0.3, 0);
const torch = new THREE.PointLight(0xff9430, Number(q.get('torch') ?? 30), 40, 1.4);
torch.position.set(0, 5, 4);
scene.add(torch);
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
