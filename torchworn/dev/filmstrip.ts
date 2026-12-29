/**
 * Dev-only: each foe through a whole movement, one row a foe: standing, three steps, wind-up, blow, recovery, hit, death.
 * It poses them with the functions the game plays (foeJoints.ts, combatAnim.ts), so what looks wrong here looks wrong there.
 * `npx vite --port 5199`, then /dev/filmstrip.html (?only=rat,crab filters by name, &show=death,hit by frame, &page=1&per=8, &cell=118 is a
 * frame's width in pixels, &yaw=0.9 turns them; &deaths=24 is only the fall, in so many pictures, &plain=1 leaves out the
 * names, and &outline=1 is only the shape).
 */
import * as THREE from 'three';
import { createEnemyFromTemplate, ENEMY_TEMPLATES } from '../src/core/content';
import type { EnemyKind } from '../src/core/types';
import { attackPose, deathStyle, enemyMove, MOVE_TIMING, walkingLegPose } from '../src/render/combatAnim';
import { beginDeath, poseDeath } from '../src/render/deaths';
import { foePose, foeReaction, foeWalk, poseJoints } from '../src/render/foeJoints';
import { createEnemyModel } from '../src/render/models';

const q = new URLSearchParams(location.search);
const only = q.get('only')?.split(',');
const per = Number(q.get('per') ?? 8);
const page = Number(q.get('page') ?? 0);
const facing = Number(q.get('yaw') ?? 0.9);
const kinds = (Object.keys(ENEMY_TEMPLATES) as EnemyKind[]).filter((k) => !only || only.includes(k)).slice(page * per, (page + 1) * per);

type Vis = ReturnType<typeof createEnemyModel>;
type Frame = { name: string; pose: (kind: EnemyKind, vis: Vis) => void };

const walk = (tile: number): Frame['pose'] => (kind, vis) => {
  const stride = tile * Math.PI;
  const w = foeWalk(kind, vis.joints, stride, 1, tile * 0.1);
  if (vis.joints) poseJoints(vis.joints, null, w);
  const hover = vis.root.userData.gait === 'hover';
  vis.body.position.y = (w ? w.lift : Math.abs(Math.sin(stride)) * 0.075) + (hover ? 0.03 : 0);
  if (!vis.leftLeg && vis.root.userData.gait === 'waddle') vis.body.rotation.z = w ? w.roll : Math.sin(stride) * 0.12;
  if (w) vis.body.scale.set(vis.baseScale * (1 + w.squash * 0.5), vis.baseScale * (1 - w.squash), vis.baseScale * (1 + w.squash * 0.5));
  if (vis.leftLeg && vis.rightLeg) {
    const legs = walkingLegPose(stride, 1, false, false);
    vis.leftLeg.rotation.x = legs.left;
    vis.rightLeg.rotation.x = legs.right;
  }
};
/** `at` is a part of the way to the blow (1), or beyond it. */
const attack = (at: number): Frame['pose'] => (kind, vis) => {
  const move = enemyMove(kind, false);
  const impact = MOVE_TIMING[move].impactAt;
  const pose = attackPose(move, at <= 1 ? at * impact : impact + (at - 1) * (1 - impact));
  const own = vis.joints ? foePose(kind, pose, 0) : null;
  if (vis.joints) poseJoints(vis.joints, own);
  vis.body.rotation.x = pose.pitch + (own?.pitch ?? 0);
  vis.body.position.y = pose.lift + (own?.lift ?? 0);
  vis.body.rotation.y += pose.twist;
  vis.root.position.z = pose.reach * MOVE_TIMING[move].reach;
  if (vis.leftLeg && vis.rightLeg) { vis.leftLeg.rotation.x = pose.stance; vis.rightLeg.rotation.x = -pose.stance; }
  if (vis.weaponPivot) { vis.weaponPivot.rotation.x = pose.weaponX; vis.weaponPivot.rotation.z = pose.weaponZ; }
};
const hit: Frame['pose'] = (kind, vis) => {
  const r = foeReaction(kind, vis.joints, 'hit', 1);
  if (!r) return;
  if (vis.joints) poseJoints(vis.joints, r);
  vis.body.rotation.x = r.pitch;
  vis.body.position.y = r.lift;
  vis.body.scale.set(vis.baseScale * (1 + r.squash * 0.5), vis.baseScale * (1 - r.squash), vis.baseScale * (1 + r.squash * 0.5));
};
/** As scene.ts plays it, for a blow from the front (&from=1.57: from the side). */
const from = Number(q.get('from') ?? 0);
const death = (p: number): Frame['pose'] => (kind, vis) => {
  const fall = beginDeath({ ...vis, kind }, { x: -Math.sin(from), z: -Math.cos(from) }, false, 0);
  for (let t = 1 / 60; t < p * fall.duration; t += 1 / 60) poseDeath(fall, t / fall.duration, 1 / 60);
  poseDeath(fall, p, 1 / 60);
};
const show = q.get('show')?.split(',');
const deaths = Number(q.get('deaths') ?? 0);
const frames = (deaths ? Array.from({ length: deaths }, (_, i): Frame => ({ name: String(i), pose: death(i / (deaths - 1)) })) : [
  { name: 'stand', pose: () => {} },
  { name: 'step 1/4', pose: walk(0.25 / 3) }, { name: 'step 1/2', pose: walk(0.5) }, { name: 'step 3/4', pose: walk(0.75) },
  { name: 'wind-up', pose: attack(0.72) }, { name: 'blow', pose: attack(1) }, { name: 'after', pose: attack(1.45) },
  { name: 'hit', pose: hit },
  ...[0.12, 0.28, 0.42, 0.55, 0.75, 0.95].map((p) => ({ name: `death ${p}`, pose: death(p) })),
] as Frame[]).filter((f) => !show || show.some((s) => f.name.startsWith(s)));

const cell = Number(q.get('cell') ?? 118), gapX = Number(q.get('gap') ?? 1.75), gapZ = 2.1 * (gapX / 1.75);
const tall = Number(q.get('tall') ?? 1); // room above a single row
const plain = q.get('plain') === '1', outline = q.get('outline') === '1';
const W = cell * frames.length, H = Math.round((W / (gapX * frames.length)) * gapZ * Math.sin(Math.atan2(21, 24)) * kinds.length * tall + (plain ? 0 : 40));
const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
renderer.setSize(W, H);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.35;
const wrap = document.getElementById('wrap')!;
wrap.append(renderer.domElement);
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x10151d);
scene.add(new THREE.HemisphereLight(0x9db6cc, 0x3a4350, 1.5));
const dir = new THREE.DirectionalLight(0xffd9a8, 1.9);
const midX = ((frames.length - 1) * gapX) / 2, midZ = ((kinds.length - 1) * gapZ) / 2;
dir.position.set(midX - 10, 22, midZ + 12);
dir.target.position.set(midX, 0, midZ);
dir.castShadow = true;
dir.shadow.mapSize.set(4096, 4096);
Object.assign(dir.shadow.camera, { left: -16, right: 16, top: 16, bottom: -16, near: 1, far: 70 });
dir.shadow.normalBias = 0.025;
scene.add(dir, dir.target);
const ground = new THREE.Mesh(new THREE.PlaneGeometry(120, 120), new THREE.MeshStandardMaterial({ color: 0x4a505a, roughness: 0.9 }));
ground.rotation.x = -Math.PI / 2;
ground.receiveShadow = true;
if (outline) scene.background = new THREE.Color(0xffffff);
else scene.add(ground);
const ink = new THREE.MeshBasicMaterial({ color: 0x000000, side: THREE.DoubleSide });

const spanX = (gapX * frames.length) / 2, spanY = (spanX * H) / W, pitch = Math.atan2(21, 24);
const cam = new THREE.OrthographicCamera(-spanX, spanX, spanY, -spanY, 0.1, 200);
cam.position.set(midX, Math.sin(pitch) * 60, midZ + Math.cos(pitch) * 60);
cam.position.y += (tall - 1) * 0.7;
cam.lookAt(midX, (tall - 1) * 0.7, midZ);
cam.updateMatrixWorld();
const label = (text: string, x: number, y: number) => {
  if (plain) return;
  const el = document.createElement('span');
  el.textContent = text;
  el.style.left = `${x}px`;
  el.style.top = `${y}px`;
  wrap.append(el);
};
kinds.forEach((kind, row) => {
  frames.forEach((frame, col) => {
    const vis = createEnemyModel(createEnemyFromTemplate(kind, kind, 1, 1, 'normal'));
    vis.root.position.set(0, 0, 0);
    frame.pose(kind, vis);
    for (const part of [vis.hpBarBg, vis.statusRing, vis.telegraphRing, vis.sleepSprite]) if (part) part.visible = false;
    vis.root.traverse((o) => {
      o.frustumCulled = false;
      const mesh = o as THREE.Mesh;
      if (outline && mesh.isMesh) {
        // rings and shadows are not part of the shape
        let inBody = false;
        for (let up: THREE.Object3D | null = mesh; up; up = up.parent) inBody ||= up === vis.body;
        mesh.visible = inBody;
        mesh.material = ink;
      }
      if (mesh.isMesh && !(mesh.material as THREE.Material).transparent) mesh.castShadow = true;
    });
    const stand = new THREE.Group();
    stand.position.set(col * gapX, 0, row * gapZ);
    stand.rotation.y = facing;
    stand.add(vis.root);
    scene.add(stand);
  });
  const at = new THREE.Vector3(-gapX * 0.45, 0, row * gapZ + 0.75).project(cam);
  label(`${kind} · ${enemyMove(kind, false)} · ${deathStyle(kind)}`, ((at.x + 1) / 2) * W, ((1 - at.y) / 2) * H);
});
frames.forEach((f, col) => label(f.name, col * cell + 30, 2));
renderer.render(scene, cam);
document.title = 'filmstrip ready';
