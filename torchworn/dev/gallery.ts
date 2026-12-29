// Dev-only: every model under the game's light rig, for before/after screenshots. `npx vite --port 5199` then /dev/gallery.html?set=enemies (&only=rat,potion filters by name, &outline=1 draws bare outlines)
import * as THREE from 'three';
import { createCampFlame, createCampfireMesh, createStationMesh, createWeakWallMesh } from '../src/render/stationModels';
import { createCamperFigure } from '../src/render/npcModels';
import { EFFECTS, emitEffect, seededRandom, type EffectId } from '../src/render/effects';
import { PARTICLE_CAP, ParticlePool } from '../src/render/particles';
import { createProjectileMesh, positionProjectile, PROJECTILE_DURATION, type ProjectileStyle } from '../src/render/projectileFx';
import { foePose, foeReaction, foeWalk, goLimp, poseJoints, type FoeReactionKind } from '../src/render/foeJoints';
import { attackPose, bodyMaterial, deathDuration, deathPose, deathStyle, enemyMove, heroMove, impactLook, MOVE_TIMING } from '../src/render/combatAnim';
import { getWeaponFamilyArt } from '../src/core/content';
import * as M from '../src/render/models';
import * as C from '../src/render/coverModels';
import * as D from '../src/render/doorModel';
import * as F from '../src/render/floorPieces';
import { MERCHANT_DEFS, type MerchantKind } from '../src/core/economy';
import { createMerchantFigure, createPrisonerFigure, createQuestNpcMesh, createWoundedExplorerFigure, QUEST_NPC_NAMES } from '../src/render/npcModels';
import { createEnemyFromTemplate, createItemFromTemplate, ENEMY_TEMPLATES, ITEM_TEMPLATES } from '../src/core/content';
import { TileType, type DungeonFloor, type EnemyKind, type HeroClass, type HeroEquipment, type RegionId, type TrapKind } from '../src/core/types';
import { buildRoomThemes, type RoomTheme } from '../src/render/roomThemes';
import { STATUS_VISUAL_KINDS, updateStatusMarks } from '../src/render/statusVisuals';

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
// Descending stairs are recessed below y=0; the gallery's solid floor otherwise hides their treads.
if (set === 'stairs') floor.position.y = -1.5;

type Entry = { name: string; make: () => THREE.Object3D };
const entries: Entry[] = [];
const heroes: HeroClass[] = ['warrior', 'mage', 'rogue', 'huntress', 'duelist', 'cleric'];
const addSet = (set: string) => {
if (set === 'heroes') {
  for (const c of heroes) entries.push({ name: c, make: () => M.createHeroModel(c).root });
  const gear = (w: string | null, a: string | null, lvl = 0): HeroEquipment => ({
    weapon: w ? createItemFromTemplate(w, 'w', { level: lvl }) : null,
    armor: a ? createItemFromTemplate(a, 'a') : null,
    ring: null,
  });
  const ws = Object.keys(ITEM_TEMPLATES).filter((k) => ITEM_TEMPLATES[k].category === 'weapon');
  const as = Object.keys(ITEM_TEMPLATES).filter((k) => ITEM_TEMPLATES[k].category === 'armor');
  // Every class at every armor tier, plus every weapon (distributed across classes).
  // Named separately so an auditor can filter, inspect, and capture the exact variant.
  for (const c of heroes) for (const a of as) entries.push({ name: `${c} armor ${a}`, make: () => M.createHeroModel(c, gear(null, a)).root });
  ws.forEach((w, i) => entries.push({ name: `${heroes[i % heroes.length]} weapon ${w} +${i % 4}`, make: () => M.createHeroModel(heroes[i % heroes.length], gear(w, null, i % 4)).root }));
} else if (set === 'lineup') {
  // every hero as a run dresses them: at the start, about floor 8, and near the end. Six to a row
  const kit: Record<HeroClass, [string, string, string]> = {
    warrior: ['worn_shortsword', 'sword', 'greatsword'], mage: ['mages_staff', 'mages_staff', 'mages_staff'], rogue: ['dagger', 'dirk', 'dagger_gloamfang'],
    huntress: ['studded_gloves', 'spear', 'spear_rime'], duelist: ['rapier', 'sai', 'runic_blade'], cleric: ['cudgel', 'mace', 'war_hammer'],
  };
  const wear = [
    { armor: 'cloth_armor' }, { armor: 'mail_armor', head: 'hat_watchman', hands: 'grips_pikeman', feet: 'boots_hobnailed' },
    { armor: 'plate_armor', head: 'helm_pit', hands: 'gauntlets_tanner', feet: 'boots_sapper' },
  ];
  wear.forEach((w, stage) => { for (const c of heroes) {
    const worn = Object.fromEntries(Object.entries({ weapon: kit[c][stage], ...w }).map(([slot, id]) => [slot, createItemFromTemplate(id, `${c}${slot}`, { level: stage * 2 })]));
    entries.push({ name: `${c}, ${['start', 'floor 8', 'late'][stage]}`, make: () => M.createHeroModel(c, { weapon: null, armor: null, ring: null, ...worn } as HeroEquipment).root });
  } });
} else if (set === 'helmets') {
  // every kind of headwear on every hero, over mail. Six to a row
  for (const id of Object.keys(ITEM_TEMPLATES).filter((k) => ITEM_TEMPLATES[k].category === 'head')) for (const c of heroes)
    entries.push({ name: `${c} ${id}`, make: () => M.createHeroModel(c, { weapon: null, armor: createItemFromTemplate('mail_armor', 'a'), ring: null, head: createItemFromTemplate(id, 'h') } as HeroEquipment).root });
} else if (set === 'enemies') {
  // &attack=0..1 freezes every foe that far through its melee attack (&joints=0: without its own moving parts, for comparison); &ready=0..1 holds the stance before it; &walk=0..2 is so many tiles into a walk;
  // &react=hit|crit|block|miss is the height of that reaction; &limp=1 is a body let go
  const at = q.get('attack');
  for (const k of Object.keys(ENEMY_TEMPLATES) as EnemyKind[]) entries.push({ name: k, make: () => {
    const vis = M.createEnemyModel(createEnemyFromTemplate(k, k, 1, 1, 'normal'));
    const ready = Number(q.get('ready') ?? 0);
    if (at !== null || ready) {
      const pose = attackPose(enemyMove(k, false), Number(at ?? 0));
      const own = vis.joints && q.get('joints') !== '0' ? foePose(k, pose, ready) : null;
      if (vis.joints) poseJoints(vis.joints, own);
      vis.body.rotation.x = pose.pitch + (own?.pitch ?? 0);
      vis.body.position.y = pose.lift + (own?.lift ?? 0);
      vis.body.rotation.y += pose.twist;
    }
    const what = q.get('react') as FoeReactionKind | null;
    const struck = what && foeReaction(k, vis.joints, what, 1);
    if (struck) {
      if (vis.joints) poseJoints(vis.joints, struck);
      vis.body.rotation.x = struck.pitch;
      vis.body.position.y = struck.lift;
      vis.body.scale.set(vis.baseScale * (1 + struck.squash * 0.5), vis.baseScale * (1 - struck.squash), vis.baseScale * (1 + struck.squash * 0.5));
    }
    if (q.get('limp') === '1' && vis.joints) goLimp(vis.joints, 1);
    if (q.get('walk') !== null) {
      const walk = foeWalk(k, vis.joints, Number(q.get('walk')) * Math.PI, 1, Number(q.get('walk')));
      if (vis.joints) poseJoints(vis.joints, null, walk);
      if (walk) {
        vis.body.position.y = walk.lift;
        vis.body.rotation.z = walk.roll;
        vis.body.scale.set(vis.baseScale * (1 + walk.squash * 0.5), vis.baseScale * (1 - walk.squash), vis.baseScale * (1 + walk.squash * 0.5));
      }
    }
    vis.root.userData.body = vis.body;
    return vis.root;
  } });
} else if (set === 'props') {
  const p: [string, () => THREE.Object3D][] = [
    ['stairs down', () => M.createStairsMesh(true)], ['stairs up', () => M.createStairsMesh(false)],
    ['chest', () => M.createChestMesh(false)], ['chest open', () => M.createChestMesh(true)], ['mimic', () => M.createChestMesh(false, true)], ['mimic open', () => M.createChestMesh(true, true)],
    ['crate', () => C.createCrateMesh(3)], ['crate mimic', () => C.createCrateMesh(8, true)], ['pillar', () => C.createPillarMesh(2)], ['brazier', () => C.createBrazierMesh(1)],
    ...(['wood', 'locked', 'boss'] as const).flatMap((k) => ([['shut', 0], ['ajar', 0.32], ['open', 1]] as const).map(([n, f]): [string, () => THREE.Object3D] => [`door ${k} ${n}`, () => { const d = D.createDoorMesh(k, f * 5); d.hinge.rotation.y = f * D.DOOR_SWING; return d.root; }])),
    ...(['sewers', 'prison', 'caves', 'metropolis', 'halls'] as const).map((r): [string, () => THREE.Object3D] => [`door ${r}`, () => D.createDoorMesh('wood', 1, undefined, r).root]),
    ['mirror', () => C.createMirrorMesh()], ['ledge', () => C.createLedgeMesh(5)], ['basin', () => C.createBasinMesh(4)], ['fungus', () => C.createFungusMesh(2)], ['puff-shroom', () => C.createPuffShroomMesh(6)],
    ['alchemy', M.createAlchemyPotMesh], ['barricade', M.createBarricadeMesh], ['bookshelf', M.createBookshelfMesh], ['bars', M.createIronBarsMesh],
    ['crystal', M.createCrystalMesh], ['statue', M.createStatueMesh], ['pylon', () => M.createPylonMesh(true)], ['pylon off', () => M.createPylonMesh(false)],
    ...(['blood', 'greed', 'fate', 'spring'] as const).flatMap((kind) => [
      [`shrine ${kind}`, () => M.createShrineMesh(kind, false)] as [string, () => THREE.Object3D],
      [`shrine ${kind} used`, () => M.createShrineMesh(kind, true)] as [string, () => THREE.Object3D],
    ]),
    ...(['anvil', 'brazier', 'distillation'] as const).flatMap((k) => [false, true].map((u): [string, () => THREE.Object3D] => [`station ${k}${u ? ' used' : ''}`, () => createStationMesh(k, u)])),
    ['campfire', () => { const o = createCampfireMesh(); o.add(createCampFlame(0)); return o; }], ['weak wall', () => createWeakWallMesh([{ dx: 0, dz: 1 }])],
    ...['Old Brigid', 'Tallow', 'Brother Corin', 'Mirella'].map((n): [string, () => THREE.Object3D] => [`camper ${n}`, () => createCamperFigure(n)]),
    ['barrel boom', () => M.createBarrelMesh('explosive')], ['barrel oil', () => M.createBarrelMesh('oil')], ['lever on', () => M.createLeverMesh(true)], ['lever off', () => M.createLeverMesh(false)],
    ['plate', M.createPressurePlateMesh], ['push block', M.createPushBlockMesh], ['bridge', M.createBridgeMesh], ['vault gate', M.createVaultGateMesh], ['rune seal', M.createRuneSealMesh],
    ...(['poison_dart', 'fire', 'alarm', 'chilling', 'toxic_vent', 'gripping'] as TrapKind[]).map((kind) => [`trap ${kind}`, () => F.createTrapMesh(kind)] as [string, () => THREE.Object3D]),
    ...([['store crate', F.crateGeometry, 0.4], ['store cask', F.caskGeometry, 1]] as [string, () => THREE.BufferGeometry, number][]).map(([n, g, k]) => [n, () => { const m = new THREE.Mesh(g(), new THREE.MeshStandardMaterial({ color: 0x6b4a2e, vertexColors: true, roughness: 0.84, flatShading: true })); m.scale.setScalar(k); const o = new THREE.Group(); o.add(m); return o; }] as [string, () => THREE.Object3D]),
    ['drain', () => new THREE.Mesh(F.grateGeometry(), F.paintedIron())], ['pipe', () => new THREE.Mesh(F.pipeGeometry(), F.paintedIron())], ['moss', () => new THREE.Mesh(F.mossGeometry(), F.paintedPlain())],
    ['mushrooms', () => new THREE.Mesh(F.mushroomGeometry(false), F.paintedPlain())], ['glowcaps', () => new THREE.Mesh(F.mushroomGeometry(true), F.fungusGlow())], ['bones', () => new THREE.Mesh(F.bonesGeometry(), F.paintedPlain())],
    ['spike ring', () => new THREE.Mesh(F.spikeRingGeometry(), F.paintedIron())], ['chasm edge', () => new THREE.Mesh(F.chasmEdgeGeometry(0), F.paintedStone())],
    ['prisoner', createPrisonerFigure], ...QUEST_NPC_NAMES.map((n) => [n, () => createQuestNpcMesh(n)] as [string, () => THREE.Object3D]),
  ];
  for (const [name, make] of p) entries.push({ name, make });
} else if (set === 'stairs') {
  for (const r of ['sewers', 'prison', 'caves', 'metropolis', 'halls'] as RegionId[]) {
    entries.push({ name: `${r} down`, make: () => M.createStairsMesh(true, r) }, { name: `${r} up`, make: () => M.createStairsMesh(false, r) });
  }
} else if (set === 'npcs') {
  entries.push({ name: 'prisoner', make: createPrisonerFigure });
  entries.push({ name: 'wounded explorer', make: createWoundedExplorerFigure });
  for (const kind of Object.keys(MERCHANT_DEFS) as MerchantKind[]) entries.push({ name: `merchant ${kind}`, make: () => createMerchantFigure(kind) });
  for (const n of QUEST_NPC_NAMES) entries.push({ name: n, make: () => createQuestNpcMesh(n) });
} else if (set === 'items') {
  for (const k of Object.keys(ITEM_TEMPLATES)) entries.push({ name: k, make: () => M.createGroundItemMesh(createItemFromTemplate(k, k), ITEM_TEMPLATES[k].color ?? '#ccc') });
} else if (set === 'statuses') {
  for (const kind of STATUS_VISUAL_KINDS) entries.push({ name: kind, make: () => {
    const actor = M.createHeroModel('warrior');
    updateStatusMarks(actor.root, [{ kind, duration: 1, power: 1 }]);
    return actor.root;
  } });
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
const cols = Number(q.get('cols')) || Math.max(1, Math.ceil(Math.sqrt(shown.length * 1.6)));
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
    const copies = materials.map((material) => { const copy = wireMaterials.get(material) ?? material.clone(); if (!wireMaterials.has(material)) { (copy as THREE.Material & { wireframe: boolean }).wireframe = true; wireMaterials.set(material, copy); } return copy; });
    child.material = Array.isArray(child.material) ? copies : copies[0];
  });
}
// &outline=1: black shapes on grey, to see whether a creature is known by its outline alone
if (q.get('outline') === '1') {
  scene.background = new THREE.Color(0x8d8d8d);
  floor.visible = false;
  const black = new THREE.MeshBasicMaterial({ color: 0x000000, side: THREE.DoubleSide });
  for (const obj of objs) {
    const body = obj.userData.body as THREE.Object3D | undefined;
    if (body) for (const c of obj.children) c.visible = c === body; // not its bars, floor rings or shadow
    obj.traverse((child) => {
      const mesh = child as THREE.Mesh;
      if ((child as THREE.Sprite).isSprite || mesh.geometry?.type === 'PlaneGeometry' || mesh.geometry?.type === 'CircleGeometry') child.visible = false;
      else if (mesh.isMesh) mesh.material = black;
    });
  }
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
// The gameplay-pipeline lab is served by Vite; the static gallery can also be hosted without a dev server.
if (location.pathname.startsWith('/dev/')) {
  const lab = document.createElement('a');
  lab.href = `/dev/graphics-lab.html${q.get('debug') === '1' ? '?debug=1' : ''}`;
  lab.textContent = 'Gameplay graphics lab';
  nav.appendChild(lab);
}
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
for (const s of ['all', 'heroes', 'lineup', 'enemies', 'items', 'props', 'stairs', 'npcs', 'rooms', 'effects', 'statuses', 'combat']) link(s, { set: s, page: null, only: null, inspect: null }, s === set ? 'on' : '');
const pages = Math.max(1, Math.ceil(picked.length / per));
const info = document.createElement('span');
info.textContent = set === 'effects' ? `${Object.entries(EFFECTS).filter(([id, effect]) => !only || `${id} ${effect.label} ${effect.category}`.toLowerCase().includes(only.toLowerCase())).length} effects` : `${q.get('only') ? `“${q.get('only')}” · ` : ''}page ${page + 1} / ${pages} · ${picked.length} models`;
nav.appendChild(info);
if (picked.length && set !== 'rooms') {
  const inventory = document.createElement('a');
  inventory.href = '#';
  inventory.textContent = '⬇ Model inventory';
  inventory.title = 'Download all matching names, including entries on other pages';
  inventory.onclick = (event) => {
    event.preventDefault();
    const blob = new Blob([JSON.stringify({ set, filter: only, models: picked.map(({ name }) => ({ name, reviewed: false, notes: '' })) }, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `torchworn-${set}-inventory.json`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 5000);
  };
  nav.appendChild(inventory);
}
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


// The effects laboratory uses the same registry and particle pool as the dungeon.
if (set === 'effects') {
  const pool = new ParticlePool(PARTICLE_CAP.high, 0);
  scene.add(pool.points);
  cam.left = -2.5; cam.right = 2.5; cam.top = 1.5625; cam.bottom = -1.5625;
  cam.updateProjectionMatrix();
  const controls = document.createElement('div');
  controls.style.cssText = 'display:flex;flex-wrap:wrap;gap:8px;align-items:center;padding:8px';
  nav.after(controls);
  const select = document.createElement('select'); select.setAttribute('aria-label', 'Effect');
  const filter = (only ?? '').toLowerCase();
  for (const [id, def] of Object.entries(EFFECTS)) {
    if (filter && !`${id} ${def.label} ${def.category}`.toLowerCase().includes(filter)) continue;
    const option = document.createElement('option'); option.value = id; option.textContent = `${def.category} · ${def.label}`; select.appendChild(option);
  }
  controls.append('Effect ', select);
  const input = (name: string, value: string, min: string, max: string, step: string) => {
    const label = document.createElement('label'); label.textContent = `${name} `;
    const el = document.createElement('input'); el.type = 'number'; el.value = value; el.min = min; el.max = max; el.step = step; el.style.width = '5em'; label.appendChild(el); controls.appendChild(label); return el;
  };
  const seed = input('Seed', '42', '0', '4294967295', '1');
  const intensity = input('Intensity', '1', '0', '5', '0.1');
  const scale = input('Scale', '1', '0.1', '3', '0.1');
  const particleSpeed = input('Speed ×', '1', '0', '5', '0.1');
  const particleSpread = input('Spread ×', '1', '0', '5', '0.1');
  const particleLife = input('Lifetime ×', '1', '0', '5', '0.1');
  const particleGravity = input('Gravity ×', '1', '0', '5', '0.1');
  const count = document.createElement('select'); count.setAttribute('aria-label', 'Simultaneous effects');
  for (const n of [1, 5, 10, 25, 50]) { const o = document.createElement('option'); o.value = String(n); o.textContent = `${n} effects`; count.appendChild(o); } controls.appendChild(count);
  const quality = document.createElement('select'); quality.setAttribute('aria-label', 'Graphics quality');
  for (const q of ['low', 'medium', 'high'] as const) { const o = document.createElement('option'); o.value = q; o.textContent = q; quality.appendChild(o); } quality.value = 'high'; controls.appendChild(quality);
  const metrics = document.createElement('span'); metrics.setAttribute('role', 'status'); controls.appendChild(metrics);
  const report = document.createElement('pre'); report.style.cssText = 'white-space:pre-wrap;margin:8px;color:#cbd5e1'; controls.after(report);
  const details = document.createElement('details'); const detailsTitle = document.createElement('summary'); detailsTitle.textContent = 'Recipe layers'; const detailsText = document.createElement('pre'); detailsText.style.whiteSpace = 'pre-wrap'; details.append(detailsTitle, detailsText); report.after(details);
  let playing = true, looping = true, elapsed = 0, last = performance.now(), renderTime = 0;
  const frameTimes: number[] = [];
  let yaw = 0, zoom = 1;
  const updateCamera = () => { cam.position.set(Math.sin(yaw) * Math.cos(pitch) * 40, Math.sin(pitch) * 40, Math.cos(yaw) * Math.cos(pitch) * 40); cam.lookAt(0, 0.3, 0); cam.zoom = zoom; cam.updateProjectionMatrix(); };
  const yawInput = input('Camera rotation °', '0', '-180', '180', '5');
  const zoomInput = input('Camera zoom', '1', '0.5', '3', '0.1');
  yawInput.oninput = () => { yaw = Number(yawInput.value) * Math.PI / 180; updateCamera(); };
  zoomInput.oninput = () => { zoom = Math.max(0.5, Math.min(3, Number(zoomInput.value))); updateCamera(); };
  const lifetime = () => select.value ? Math.max(...EFFECTS[select.value as EffectId].layers.map((layer) => layer.life * 1.25 * Math.max(0, Number(particleLife.value)))) : 0;
  const replay = () => {
    pool.clear(); elapsed = 0;
    if (!select.value) { detailsText.textContent = 'No effect matches the search.'; return; }
    detailsText.textContent = JSON.stringify(EFFECTS[select.value as EffectId].layers, null, 2);
    const random = seededRandom(Number(seed.value));
    const n = Number(count.value);
    for (let i = 0; i < n; i++) {
      const angle = i * 2.399963, radius = n === 1 ? 0 : Math.sqrt(i / n) * 1.5;
      emitEffect(pool, select.value as EffectId, { x: Math.cos(angle) * radius, z: Math.sin(angle) * radius, random, intensity: Number(intensity.value), scale: Number(scale.value), speedMultiplier: Number(particleSpeed.value), spreadMultiplier: Number(particleSpread.value), lifeMultiplier: Number(particleLife.value), gravityMultiplier: Number(particleGravity.value) });
    }
  };
  const button = (name: string, action: () => void) => { const b = document.createElement('button'); b.textContent = name; b.onclick = action; controls.appendChild(b); return b; };
  const pause = button('Pause', () => { playing = !playing; pause.textContent = playing ? 'Pause' : 'Play'; });
  button('Replay', replay);
  const loop = button('Loop: on', () => { looping = !looping; loop.textContent = `Loop: ${looping ? 'on' : 'off'}`; });
  button('Step 1/60s', () => { if (!playing) { elapsed += 1 / 60; pool.update(1 / 60, W * cam.zoom / (cam.right - cam.left)); renderer.render(scene, cam); } });
  const speed = document.createElement('select'); speed.setAttribute('aria-label', 'Playback speed');
  for (const v of ['1', '0.5', '0.25']) { const o = document.createElement('option'); o.value = v; o.textContent = `${v}×`; speed.appendChild(o); } controls.appendChild(speed);
  // Benchmarks hold the seed, selected recipe, positions and viewport fixed; the pool cap is the only changed setting.
  type Sample = { frames: number[]; cpu: number; peak: number; start: number };
  let benchmark: { index: number; sample: Sample; rows: string[]; previousQuality: string; previousPlaying: boolean; previousLooping: boolean } | null = null;
  const benchQualities = ['low', 'medium', 'high'] as const;
  button('Compare quality (15 s)', () => {
    if (benchmark) return;
    benchmark = { index: 0, sample: { frames: [], cpu: 0, peak: 0, start: performance.now() }, rows: [], previousQuality: quality.value, previousPlaying: playing, previousLooping: looping };
    playing = true; looping = true; pause.textContent = 'Pause'; loop.textContent = 'Loop: on';
    quality.value = benchQualities[0]; quality.dispatchEvent(new Event('change'));
    report.textContent = 'Measuring low… keep this tab visible.';
    controls.querySelectorAll<HTMLInputElement | HTMLSelectElement | HTMLButtonElement>('input, select, button').forEach((element) => { element.disabled = true; });
  });
  const finishSample = (now: number) => {
    if (!benchmark || now - benchmark.sample.start < 5000) return;
    const b = benchmark, sample = b.sample, sorted = [...sample.frames].sort((a, b) => a - b);
    const avg = sample.frames.reduce((a, v) => a + v, 0) / Math.max(1, sample.frames.length);
    b.rows.push(`${benchQualities[b.index]}: ${Math.round(1000 / Math.max(avg, 0.001))} FPS, p95 ${(sorted[Math.floor(sorted.length * 0.95)] ?? 0).toFixed(1)} ms, CPU render ${(sample.cpu / Math.max(1, sample.frames.length)).toFixed(2)} ms, peak ${sample.peak} particles`);
    b.index++;
    if (b.index < benchQualities.length) {
      quality.value = benchQualities[b.index]; quality.dispatchEvent(new Event('change'));
      b.sample = { frames: [], cpu: 0, peak: 0, start: now };
      report.textContent = `${b.rows.join('\n')}\nMeasuring ${quality.value}… keep this tab visible.`;
    } else {
      report.textContent = `Recipe: ${select.value}; seed ${seed.value}; ${count.value} effects; intensity ${intensity.value}; scale ${scale.value}; speed ${particleSpeed.value}×; spread ${particleSpread.value}×; lifetime ${particleLife.value}×; gravity ${particleGravity.value}×; viewport ${W} × ${H}\n${b.rows.join('\n')}\nCPU render is submission time, not GPU time. Compare on the same device and viewport.`;
      quality.value = b.previousQuality; quality.dispatchEvent(new Event('change')); playing = b.previousPlaying; looping = b.previousLooping;
      pause.textContent = playing ? 'Pause' : 'Play'; loop.textContent = `Loop: ${looping ? 'on' : 'off'}`;
      benchmark = null; controls.querySelectorAll<HTMLInputElement | HTMLSelectElement | HTMLButtonElement>('input, select, button').forEach((element) => { element.disabled = false; });
    }
  };
  select.onchange = replay; seed.onchange = replay; intensity.onchange = replay; scale.onchange = replay; count.onchange = replay; particleSpeed.onchange = replay; particleSpread.onchange = replay; particleLife.onchange = replay; particleGravity.onchange = replay;
  quality.onchange = () => { pool.resize(PARTICLE_CAP[quality.value as keyof typeof PARTICLE_CAP], 0); replay(); };
  replay();
  const tick = (now: number) => {
    const frameMs = now - last; const dt = Math.min(0.05, frameMs / 1000); last = now;
    if (playing) { const step = dt * Number(speed.value); elapsed += step; pool.update(step, W * cam.zoom / (cam.right - cam.left)); if (looping && elapsed > lifetime() + 0.3) replay(); }
    const start = performance.now(); renderer.render(scene, cam); const cpuMs = performance.now() - start; renderTime += cpuMs; frameTimes.push(frameMs);
    if (benchmark) { benchmark.sample.frames.push(frameMs); benchmark.sample.cpu += cpuMs; benchmark.sample.peak = Math.max(benchmark.sample.peak, pool.live); finishSample(now); }
    if (frameTimes.length >= 60) { const sorted = [...frameTimes].sort((a, b) => a - b); const average = frameTimes.reduce((a, b) => a + b, 0) / frameTimes.length; const materials = new Set<THREE.Material>(); let lights = 0;
      scene.traverse((object) => { if (object instanceof THREE.Light && object.visible) lights++; if (object instanceof THREE.Mesh || object instanceof THREE.Points || object instanceof THREE.Line) for (const material of Array.isArray(object.material) ? object.material : [object.material]) materials.add(material); });
      const heap = (performance as Performance & { memory?: { usedJSHeapSize: number } }).memory;
      metrics.textContent = `${Math.round(1000 / Math.max(average, 0.001))} FPS · p95 frame ${sorted[Math.floor(sorted.length * 0.95)].toFixed(1)} ms · CPU render ${(renderTime / frameTimes.length).toFixed(2)} ms · ${renderer.info.render.calls} draws · ${renderer.info.render.triangles} triangles · ${pool.live}/${pool.capacity} particles · ${renderer.info.memory.geometries} geometries · ${materials.size} materials · ${renderer.info.memory.textures} textures · ${lights} lights · effect ${elapsed.toFixed(2)}/${lifetime().toFixed(2)} s${heap ? ` · JS heap ${(heap.usedJSHeapSize / 1048576).toFixed(1)} MiB` : ''}`; frameTimes.length = 0; renderTime = 0; }
    requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}


// A controlled melee vignette built from the same actor models, pose curves and particle recipes as gameplay.
if (set === 'combat') {
  cam.left = -2.8; cam.right = 2.8; cam.top = 1.75; cam.bottom = -1.75; cam.updateProjectionMatrix();
  const pool = new ParticlePool(PARTICLE_CAP.high, 0); scene.add(pool.points);
  const panel = document.createElement('div'); panel.style.cssText = 'display:flex;flex-wrap:wrap;gap:8px;align-items:center;padding:8px'; nav.after(panel);
  const status = document.createElement('span'); status.setAttribute('role', 'status'); panel.appendChild(status);
  const choice = (label: string, items: [string, string][]) => {
    const wrap = document.createElement('label'); wrap.textContent = `${label} `;
    const el = document.createElement('select'); el.setAttribute('aria-label', label);
    for (const [value, text] of items) { const option = document.createElement('option'); option.value = value; option.textContent = text; el.appendChild(option); }
    wrap.appendChild(el); panel.appendChild(wrap); return el;
  };
  const attackerChoice = choice('Attacker', heroes.map((h) => [h, h]));
  const targetChoice = choice('Target', (Object.keys(ENEMY_TEMPLATES) as EnemyKind[]).map((k) => [k, ENEMY_TEMPLATES[k].name]));
  const weapons = Object.keys(ITEM_TEMPLATES).filter((k) => ITEM_TEMPLATES[k].category === 'weapon');
  const weaponChoice = choice('Weapon', weapons.map((k) => [k, ITEM_TEMPLATES[k].name]));
  const action = choice('Action', [['melee', 'Melee'], ['arrow', 'Arrow'], ['wand_fireblast', 'Wand of Fireblast'], ['wand_frost', 'Wand of Frost'], ['wand_lightning', 'Wand of Lightning'], ['wand_corruption', 'Wand of Thralldom']]);
  const outcome = choice('Outcome', [['hit', 'Hit'], ['miss', 'Miss'], ['block', 'Block'], ['crit', 'Critical']]);
  const direction = choice('Direction', [['0', 'East'], ['90', 'South'], ['180', 'West'], ['270', 'North']]);
  const distance = choice('Distance', [['1', '1 tile'], ['1.5', '1.5 tiles'], ['2', '2 tiles']]);
  const fatal = choice('After hit', [['no', 'Survives'], ['yes', 'Dies']]);
  const speed = choice('Playback speed', [['1', '1×'], ['0.5', '0.5×'], ['0.25', '0.25×']]);
  const lightQuality = choice('Quality', [['low', 'Low'], ['medium', 'Medium'], ['high', 'High']]); lightQuality.value = 'high';
  const numberControl = (label: string, min: number, max: number, step: number, value: number, type = 'range') => {
    const wrap = document.createElement('label'); wrap.textContent = `${label} `;
    const input = document.createElement('input'); input.type = type; input.min = String(min); input.max = String(max);
    input.step = String(step); input.value = String(value); input.setAttribute('aria-label', label);
    wrap.appendChild(input); panel.appendChild(wrap); return input;
  };
  const seed = numberControl('Seed', 0, 4294967295, 1, 42, 'number');
  const intensity = numberControl('Effect intensity', 0, 2, 0.1, 1);
  const effectScale = numberControl('Effect scale', 0.25, 2, 0.05, 1);
  const cameraYaw = numberControl('Camera rotation', -180, 180, 5, yaw * 180 / Math.PI);
  const cameraZoom = numberControl('Camera zoom', 0.5, 2.5, 0.1, 1);
  const updateCamera = () => {
    const angle = Number(cameraYaw.value) * Math.PI / 180;
    cam.position.set(Math.sin(angle) * Math.cos(pitch) * 40, Math.sin(pitch) * 40, Math.cos(angle) * Math.cos(pitch) * 40);
    cam.lookAt(0, 0.3, 0); cam.zoom = Number(cameraZoom.value); cam.updateProjectionMatrix();
  };
  cameraYaw.oninput = updateCamera; cameraZoom.oninput = updateCamera;
  const statusPicker = document.createElement('details');
  const statusSummary = document.createElement('summary'); statusSummary.textContent = 'Target statuses (0 selected)'; statusPicker.appendChild(statusSummary);
  const statusInputs = STATUS_VISUAL_KINDS.map((kind) => {
    const label = document.createElement('label'); label.style.cssText = 'display:inline-block;margin:3px 8px';
    const input = document.createElement('input'); input.type = 'checkbox'; input.value = kind;
    label.append(input, document.createTextNode(` ${kind}`)); statusPicker.appendChild(label); return input;
  });
  panel.appendChild(statusPicker);
  let attacker: M.ActorVisual | undefined, target: M.ActorVisual | undefined;
  const applyStatuses = () => {
    const selected = statusInputs.filter((input) => input.checked);
    statusSummary.textContent = `Target statuses (${selected.length} selected)`;
    if (target) updateStatusMarks(target.root, selected.map((input) => ({ kind: input.value as typeof STATUS_VISUAL_KINDS[number], duration: 1, power: 1 })));
  };
  for (const input of statusInputs) input.onchange = applyStatuses;
  let elapsed = 0, contact = false, playing = true, looping = true, last = performance.now();
  let projectile: THREE.Mesh | undefined, trailElapsed = 0;
  const projectileFrom = new THREE.Vector3(), projectileTo = new THREE.Vector3();
  let previewRandom = seededRandom(42);
  const shots: Record<string, { style: ProjectileStyle; color: number; impact?: EffectId }> = {
    arrow: { style: 'arrow', color: 0xc9b69a },
    wand_fireblast: { style: 'fire', color: 0xf97316, impact: 'fire' },
    wand_frost: { style: 'frost', color: 0x38bdf8, impact: 'frost' },
    wand_lightning: { style: 'lightning', color: 0xfacc15, impact: 'lightning' },
    wand_corruption: { style: 'corruption', color: 0xa855f7, impact: 'shadow' },
  };
  const clearProjectile = () => { if (projectile) { scene.remove(projectile); projectile.geometry.dispose(); (projectile.material as THREE.Material).dispose(); projectile = undefined; } };
  let move = heroMove('sword', false, false);
  let dx = 1, dz = 0, startX = -0.5, startZ = 0, endX = 0.5, endZ = 0;
  const makeButton = (title: string, fn: () => void) => { const b = document.createElement('button'); b.textContent = title; b.onclick = fn; panel.appendChild(b); return b; };
  const resetPose = () => {
    if (!attacker || !target) return;
    attacker.root.position.set(startX, 0, startZ); attacker.root.rotation.set(0, 0, 0);
    attacker.body.position.y = 0; attacker.body.rotation.set(0, Math.atan2(dx, dz), 0);
    if (attacker.weaponPivot) attacker.weaponPivot.rotation.set(0, 0, 0);
    if (attacker.leftLeg) attacker.leftLeg.rotation.x = 0;
    if (attacker.rightLeg) attacker.rightLeg.rotation.x = 0;
    target.root.position.set(endX, 0, endZ); target.root.rotation.set(0, 0, 0); target.root.scale.setScalar(1);
    target.body.position.y = 0; target.body.scale.setScalar(target.baseScale);
    target.body.rotation.set(0, Math.atan2(-dx, -dz), 0);
  };
  const replay = () => { elapsed = 0; contact = false; trailElapsed = 0; previewRandom = seededRandom(Number(seed.value)); clearProjectile(); pool.clear(); resetPose(); };
  const releaseModel = (root: THREE.Object3D) => {
    scene.remove(root);
    root.traverse((obj) => {
      const mesh = obj as THREE.Mesh;
      if (obj instanceof THREE.SkinnedMesh) obj.skeleton.dispose();
      if (mesh.geometry && !(obj as THREE.Sprite).isSprite && !mesh.geometry.userData?.shared) mesh.geometry.dispose();
      const materials = Array.isArray(mesh.material) ? mesh.material : mesh.material ? [mesh.material] : [];
      for (const material of materials) if (!material.userData?.shared) material.dispose();
    });
  };
  const buildActors = () => {
    if (attacker) releaseModel(attacker.root);
    if (target) releaseModel(target.root);
    const weapon = createItemFromTemplate(weaponChoice.value, 'lab-weapon');
    attacker = M.createHeroModel(attackerChoice.value as HeroClass, { weapon, armor: null, ring: null });
    target = M.createEnemyModel(createEnemyFromTemplate(targetChoice.value as EnemyKind, 'lab-target', 1, 1, 'normal'));
    attacker.root.traverse((o) => { if (o instanceof THREE.Mesh) o.castShadow = o.receiveShadow = true; });
    target.root.traverse((o) => { if (o instanceof THREE.Mesh) o.castShadow = o.receiveShadow = true; });
    if (target.hpBarBg) target.hpBarBg.visible = false;
    if (target.telegraphRing) target.telegraphRing.visible = false;
    scene.add(attacker.root, target.root);
    applyStatuses();
    move = heroMove(getWeaponFamilyArt(weapon).family, action.value !== 'melee', action.value === 'arrow');
    const radians = Number(direction.value) * Math.PI / 180, half = Number(distance.value) / 2;
    dx = Math.cos(radians); dz = Math.sin(radians); startX = -dx * half; startZ = -dz * half; endX = dx * half; endZ = dz * half;
    replay();
  };
  const pause = makeButton('Pause', () => { playing = !playing; pause.textContent = playing ? 'Pause' : 'Play'; });
  makeButton('Replay', replay);
  const loop = makeButton('Loop: on', () => { looping = !looping; loop.textContent = `Loop: ${looping ? 'on' : 'off'}`; });
  const arrivalTime = () => MOVE_TIMING[move].duration * MOVE_TIMING[move].impactAt + (action.value === 'melee' ? 0 : PROJECTILE_DURATION);
  const endTime = () => Math.max(arrivalTime() + 1, fatal.value === 'yes' ? arrivalTime() + deathDuration(deathStyle(targetChoice.value), false) + 0.5 : 0);
  const advance = (dt: number) => {
    if (!attacker || !target) return;
    elapsed += dt;
    const timing = MOVE_TIMING[move], launchAt = timing.duration * timing.impactAt, impactAt = arrivalTime();
    const progress = Math.min(1, elapsed / timing.duration);
    const pose = attackPose(move, progress, outcome.value === 'miss');
    attacker.root.position.set(startX + dx * timing.reach * pose.reach, 0, startZ + dz * timing.reach * pose.reach);
    attacker.body.position.y = pose.lift; attacker.body.rotation.set(pose.pitch, Math.atan2(dx, dz) + pose.twist, 0);
    if (attacker.weaponPivot) attacker.weaponPivot.rotation.set(pose.weaponX, 0, pose.weaponZ);
    if (attacker.leftLeg) attacker.leftLeg.rotation.x = pose.stance;
    if (attacker.rightLeg) attacker.rightLeg.rotation.x = -pose.stance;
    const shot = shots[action.value];
    if (shot && elapsed >= launchAt && elapsed < impactAt) {
      if (!projectile) {
        projectile = createProjectileMesh(shot.color, shot.style);
        projectileFrom.set(startX, 0.55, startZ);
        // A miss passes to one side of the target and cannot trigger a hit effect.
        const missOffset = outcome.value === 'miss' ? 0.65 : 0;
        projectileTo.set(endX - dz * missOffset, 0.35, endZ + dx * missOffset);
        projectile.position.copy(projectileFrom); projectile.lookAt(projectileTo); scene.add(projectile);
      }
      positionProjectile(projectile, projectileFrom, projectileTo, (elapsed - launchAt) / PROJECTILE_DURATION);
      trailElapsed += dt;
      if (trailElapsed >= 0.028) {
        trailElapsed = 0;
        const p = projectile.position;
        if (Number(intensity.value) > 0) pool.emit(p.x, p.y, p.z, (previewRandom() - 0.5) * 0.4, 0.3, (previewRandom() - 0.5) * 0.4, shot.color, 0.09 * Number(effectScale.value), 0.24);
      }
    } else if (elapsed >= impactAt) clearProjectile();
    if (!contact && elapsed >= impactAt) {
      contact = true;
      const random = seededRandom(Number(seed.value)), cx = endX - dx * 0.28, cz = endZ - dz * 0.28;
      const strength = Number(intensity.value), scale = Number(effectScale.value);
      if (outcome.value === 'miss') emitEffect(pool, 'dust', { x: endX - (shot ? dz * 0.65 : 0), z: endZ + (shot ? dx * 0.65 : 0), intensity: 0.8 * strength, scale, random });
      else if (outcome.value === 'block') emitEffect(pool, 'block', { x: cx, y: 0.08, z: cz, dx: -dx, dz: -dz, intensity: strength, scale, random });
      else if (shot?.impact) {
        emitEffect(pool, shot.impact, { x: endX, z: endZ, intensity: strength, scale, random });
        if (outcome.value === 'crit') emitEffect(pool, 'critical', { x: cx, y: 0.1, z: cz, dx, dz, intensity: 0.4 * strength, scale, random });
      }
      else {
        const look = impactLook(bodyMaterial(targetChoice.value));
        emitEffect(pool, 'impact', { x: cx, z: cz, dx, dz, color: look.color, intensity: look.count / 8 * strength, scale, random });
        if (outcome.value === 'crit') emitEffect(pool, 'critical', { x: cx, y: 0.1, z: cz, dx, dz, intensity: 0.4 * strength, scale, random });
      }
    }
    const reaction = Math.max(0, elapsed - impactAt);
    if (contact && reaction < 0.3) {
      const pulse = Math.sin(reaction / 0.3 * Math.PI);
      if (outcome.value === 'miss') target.root.position.set(endX - dz * 0.18 * pulse, 0, endZ + dx * 0.18 * pulse);
      else target.root.position.set(endX + dx * (outcome.value === 'block' ? 0.06 : 0.12) * pulse, 0, endZ + dz * (outcome.value === 'block' ? 0.06 : 0.12) * pulse);
    } else target.root.position.set(endX, 0, endZ);
    if (fatal.value === 'yes' && (outcome.value === 'hit' || outcome.value === 'crit') && reaction > 0) {
      const death = deathPose(deathStyle(targetChoice.value), Math.min(1, reaction / deathDuration(deathStyle(targetChoice.value), false)), 1);
      const yaw = Math.atan2(dx, dz);
      target.root.rotation.set(-death.pitch, yaw, death.roll);
      target.body.rotation.set(0, Math.atan2(-dx, -dz) - yaw + death.spin, 0);
      target.body.position.y = death.sink;
      target.body.scale.set(target.baseScale * death.scaleXZ, target.baseScale * Math.max(0.02, death.scaleY), target.baseScale * death.scaleXZ);
      target.root.position.set(endX + dx * death.slide, 0, endZ + dz * death.slide);
    }
    pool.update(dt, W * cam.zoom / (cam.right - cam.left));
    status.textContent = `${shot && elapsed >= launchAt && elapsed < impactAt ? 'projectile' : progress < 1 ? pose.phase : reaction < 0.3 ? outcome.value : 'recovery'} · ${elapsed.toFixed(2)} s · ${pool.live} particles`;
    if (looping && elapsed >= endTime()) replay();
  };
  makeButton('Step 1/60s', () => { if (!playing) advance(1 / 60); });
  for (const el of [attackerChoice, targetChoice, weaponChoice, action, direction, distance]) el.onchange = buildActors;
  for (const el of [outcome, fatal]) el.onchange = replay;
  for (const el of [seed, intensity, effectScale]) el.onchange = replay;
  lightQuality.onchange = () => { pool.resize(PARTICLE_CAP[lightQuality.value as keyof typeof PARTICLE_CAP], 0); replay(); };
  const note = document.createElement('p'); note.textContent = 'Pose and projectile preview uses shared gameplay models, trajectories, particle recipes and status markers. Up to four status markers appear using gameplay priority. Spell area geometry, timed status changes and full authoritative event sequencing are not simulated.'; panel.after(note);
  buildActors();
  const tick = (now: number) => { const dt = Math.min(0.05, (now - last) / 1000); last = now; if (playing) advance(dt * Number(speed.value)); renderer.render(scene, cam); requestAnimationFrame(tick); };
  requestAnimationFrame(tick);
}
