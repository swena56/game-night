import { MERCHANT_DEFS, type MerchantKind } from '../core/economy';
import * as THREE from 'three';
import { cachedModel } from './mergeParts';
import { BevelBox, chainLinks, lathe, limb, part, robe, sharedMat, SmoothCone, SmoothCylinder, SmoothSphere, SmoothTorus, type V3 } from './modelKit';
import { applyRimLight, finishModel, makeShadow, mergeStaticParts } from './models';

/**
 * Quest-giver and prisoner figures: one distinct dark-fantasy character per quest NPC instead of a shared ghost
 * placeholder. Built like the monsters (front is +z, the floor is y = 0, about hero height), static parts merged per
 * material. The returned group carries userData.idle so the scene breathes and turns it toward the hero rather
 * than spinning it like a pickup, and userData.glow for a lantern or candle flame that flickers.
 */

type Mat = THREE.MeshStandardMaterial;

/** A shared lit material with a soft cold rim, so dark figures still separate from dark stone. */
function m(key: string, color: number, rough = 0.85, metal = 0, extra: Partial<THREE.MeshStandardMaterialParameters> = {}): Mat {
  return sharedMat(`npc_${key}`, () => applyRimLight(new THREE.MeshStandardMaterial({ color, roughness: rough, metalness: metal, ...extra }), 0xa8b4c0, 0.26));
}
function glowMat(key: string, color: number, intensity = 1.6): THREE.MeshStandardMaterial {
  return sharedMat(`npc_glow_${key}`, () => {
    const mat = new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: intensity, roughness: 0.4 });
    mat.userData.noAo = true;
    return mat;
  });
}

interface Figure {
  body: THREE.Group;
  headY: number;
  /** hand positions, right (+x) and left (-x) */
  handR: V3;
  handL: V3;
}

interface FigureOpts {
  coat: Mat;
  skin: Mat;
  /** shoulder height */
  h?: number;
  /** half shoulder width */
  w?: number;
  /** hem radius */
  hem?: number;
  /** forward hunch of the head and shoulders */
  hunch?: number;
  sleeve?: Mat;
  /** right arm raised to hold a staff or pole upright */
  raiseR?: boolean;
  folds?: number;
}

/** A robed or long-coated figure: a folded hem, shoulders, sleeves, hands and a head. */
function figure(o: FigureOpts): Figure {
  const body = new THREE.Group();
  const h = o.h ?? 0.62;
  const w = o.w ?? 0.15;
  const hem = o.hem ?? 0.22;
  const hunch = o.hunch ?? 0;
  const sleeve = o.sleeve ?? o.coat;
  body.add(
    part(
      robe(
        [
          [hem, 0],
          [hem * 0.93, 0.08],
          [w * 1.08, h * 0.5],
          [w * 1.02, h * 0.8],
          [w * 0.95, h],
          [0.055, h + 0.05],
        ],
        o.folds ?? 8,
        0.03
      ),
      o.coat,
      [0, 0, -hunch * 0.3]
    )
  );
  // shoulders round off the top of the robe
  body.add(part(new SmoothSphere(w * 0.98, 16, 10), o.coat, [0, h - 0.03, -hunch * 0.2], undefined, [1.05, 0.45, 0.78]));
  const headY = h + 0.14;
  body.add(part(new SmoothSphere(0.092, 16, 12), o.skin, [0, headY, hunch], undefined, [0.92, 1.05, 0.96]));
  // arms: shoulder, elbow, hand
  const sR: V3 = [w + 0.01, h - 0.04, 0];
  const eR: V3 = o.raiseR ? [w + 0.07, h - 0.14, 0.1] : [w + 0.04, h - 0.22, 0.05];
  const handR: V3 = o.raiseR ? [w + 0.08, h - 0.08, 0.2] : [w + 0.02, h - 0.34, 0.15];
  const sL: V3 = [-w - 0.01, h - 0.04, 0];
  const eL: V3 = [-w - 0.04, h - 0.22, 0.05];
  const handL: V3 = [-w - 0.02, h - 0.34, 0.15];
  body.add(limb(sleeve, sR, eR, 0.048, 0.042), limb(sleeve, eR, handR, 0.042, 0.05));
  body.add(limb(sleeve, sL, eL, 0.048, 0.042), limb(sleeve, eL, handL, 0.042, 0.05));
  body.add(part(new SmoothSphere(0.034, 10, 8), o.skin, handR), part(new SmoothSphere(0.034, 10, 8), o.skin, handL));
  return { body, headY, handR, handL };
}

/** Two small eye points: dim glowing for the drowned and the uncanny, dark for the living. */
function eyes(body: THREE.Group, y: number, z: number, mat: THREE.Material, spread = 0.034, r = 0.012): void {
  body.add(part(new SmoothSphere(r, 8, 6), mat, [spread, y, z]), part(new SmoothSphere(r, 8, 6), mat, [-spread, y, z]));
}

/** A hanging strand (weed, cloth tatter, hair) from a down to b. */
function strand(mat: THREE.Material, a: V3, b: V3, r = 0.008): THREE.Mesh {
  return limb(mat, a, b, r, r * 0.4, 5);
}

function finish(name: string, fig: Figure, keep: THREE.Object3D[] = [], shadow = 0.62): THREE.Group {
  const root = new THREE.Group();
  root.name = `npc:${name}`;
  root.add(makeShadow(shadow));
  mergeStaticParts(fig.body, keep);
  root.add(fig.body);
  root.userData.idle = true;
  return finishModel(root);
}

/** Register a flickering part without losing its authored proportions during animation. */
function setGlow(root: THREE.Group, glow: THREE.Object3D): void {
  root.userData.glow = glow;
  root.userData.glowBaseScale = glow.scale.clone();
}

export function scaleNpcGlow(root: THREE.Object3D, factor: number): void {
  const glow = root.userData.glow as THREE.Object3D | null | undefined;
  const base = root.userData.glowBaseScale as THREE.Vector3 | undefined;
  if (glow && base) glow.scale.copy(base).multiplyScalar(factor);
}

// ---------------------------------------------------------------------------------------------------------------

/** F2 Drowned Lamplighter: waterlogged, hunched under a dripping hat, lantern on a long hooked pole. */
function drownedLamplighter(): THREE.Group {
  const coat = m('drowned_coat', 0x26302f, 0.62);
  const skin = m('drowned_skin', 0x7d8c86, 0.55);
  const fig = figure({ coat, skin, h: 0.6, w: 0.14, hem: 0.2, hunch: 0.05, raiseR: true, folds: 6 });
  const b = fig.body;
  const hy = fig.headY;
  const brim = m('drowned_hat', 0x1a1f1e, 0.55);
  // wide, sagging brim and a low crown: the face sits in its shadow
  b.add(part(lathe([[0.2, -0.02], [0.17, 0.0], [0.1, 0.012], [0.085, 0.02]], 22), brim, [0, hy + 0.07, 0.05], [0.12, 0, 0]));
  b.add(part(lathe([[0.085, 0], [0.08, 0.07], [0.06, 0.1], [0.001, 0.105]], 18), brim, [0, hy + 0.08, 0.04], [0.12, 0, 0]));
  eyes(b, hy + 0.0, 0.13, glowMat('drowned_eye', 0x9fe0c8, 1.3), 0.03, 0.01);
  // weed and torn cloth hanging from the brim and shoulders
  const weed = m('drowned_weed', 0x2f4a30, 0.7);
  for (let i = 0; i < 7; i++) {
    const a = -1.2 + i * 0.4;
    const x = Math.sin(a) * 0.18;
    const z = Math.cos(a) * 0.18 + 0.04;
    b.add(strand(weed, [x, hy + 0.06, z], [x * 1.05, hy - 0.08 - (i % 3) * 0.05, z * 1.04]));
  }
  for (let i = 0; i < 5; i++) {
    const x = -0.14 + i * 0.07;
    b.add(strand(weed, [x, 0.56, -0.06 - Math.abs(x) * 0.3], [x * 1.1, 0.36 - (i % 2) * 0.08, -0.1]));
  }
  // rope belt with a rusted hook
  b.add(part(new SmoothTorus(0.15, 0.014, 6, 24), m('drowned_rope', 0x5a4a34, 0.95), [0, 0.32, 0], [Math.PI / 2, 0, 0], [1, 0.88, 1]));
  // the pole: held upright in the right hand, a hook at the top and a caged lantern hanging from it
  const wood = m('drowned_pole', 0x3a2d22, 0.9);
  const [px, , pz] = fig.handR;
  b.add(limb(wood, [px, 0.02, pz], [px, 1.18, pz], 0.017, 0.013));
  const iron = m('drowned_iron', 0x3c3a36, 0.5, 0.65);
  b.add(part(new SmoothTorus(0.06, 0.009, 6, 14, Math.PI * 1.2), iron, [px + 0.055, 1.17, pz], [0, 0, Math.PI * 0.85]));
  const lantern = new THREE.Group();
  lantern.position.set(px + 0.11, 1.0, pz);
  for (const l of chainLinks(iron, [0, 0.17, 0], [0, 0.08, 0], 0.012, 0.003)) lantern.add(l);
  lantern.add(part(new SmoothCone(0.055, 0.04, 6), iron, [0, 0.07, 0]));
  lantern.add(part(new SmoothCylinder(0.05, 0.045, 0.012, 6), iron, [0, -0.045, 0]));
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2 + Math.PI / 4;
    lantern.add(limb(iron, [Math.cos(a) * 0.045, -0.04, Math.sin(a) * 0.045], [Math.cos(a) * 0.048, 0.05, Math.sin(a) * 0.048], 0.005));
  }
  // cloudy glass and a weak, sickly flame
  lantern.add(
    part(
      new SmoothCylinder(0.04, 0.038, 0.085, 10),
      sharedMat('npc_drowned_glass', () => {
        const g = new THREE.MeshStandardMaterial({ color: 0xbfc8a0, transparent: true, opacity: 0.35, roughness: 0.15, depthWrite: false });
        g.userData.noAo = true;
        return g;
      }),
      [0, 0.0, 0]
    )
  );
  const flame = part(new SmoothSphere(0.022, 10, 8), glowMat('drowned_flame', 0xd8c070, 2.4), [0, -0.005, 0], undefined, [1, 1.5, 1]);
  lantern.add(flame);
  b.add(lantern);
  const root = finish('Drowned Lamplighter', fig, [lantern]);
  setGlow(root, flame);
  // water puddled at its feet
  root.add(
    part(
      new THREE.CircleGeometry(0.3, 20),
      sharedMat('npc_drowned_puddle', () => {
        const p = new THREE.MeshStandardMaterial({ color: 0x1a2226, transparent: true, opacity: 0.5, roughness: 0.05, metalness: 0.2, depthWrite: false });
        p.userData.noAo = true;
        return p;
      }),
      [0.03, 0.006, 0.04],
      [-Math.PI / 2, 0, 0],
      [1.2, 0.85, 1]
    )
  );
  return root;
}

/** F7 Exiled Rodwright: a hooded wandwright, broken manacle on one wrist, a quiver of rods on the back. */
function exiledRodwright(): THREE.Group {
  const coat = m('rod_robe', 0x3a3346, 0.88);
  const skin = m('rod_skin', 0xb89a80, 0.75);
  const fig = figure({ coat, skin, h: 0.64, w: 0.14, hem: 0.21, folds: 9 });
  const b = fig.body;
  const hy = fig.headY;
  // deep hood
  b.add(part(new SmoothSphere(0.125, 18, 12, 0, Math.PI * 2, 0, Math.PI * 0.62), coat, [0, hy + 0.02, -0.02], [-0.35, 0, 0], [1, 1.1, 1.1]));
  b.add(part(new SmoothCone(0.05, 0.12, 10), coat, [0, hy + 0.1, -0.12], [-1.1, 0, 0]));
  eyes(b, hy + 0.005, 0.08, m('rod_eye', 0x111111, 0.3), 0.03, 0.009);
  // a short grey beard
  b.add(part(new SmoothCone(0.05, 0.12, 10), m('rod_beard', 0x8c8984, 0.95), [0, hy - 0.08, 0.07], [Math.PI + 0.25, 0, 0]));
  // patched sash and satchel strap
  const leather = m('rod_leather', 0x4a3424, 0.8);
  b.add(part(new BevelBox(0.03, 0.5, 0.02), leather, [0, 0.47, 0.11], [0.2, 0, 0.62]));
  // quiver of rods on the back, each tip a different spent charge
  b.add(part(new SmoothCylinder(0.05, 0.045, 0.32, 12), leather, [0.04, 0.56, -0.16], [0.25, 0, -0.35]));
  const tips = [0xc2410c, 0x0ea5e9, 0x7c3aed, 0x65a30d];
  tips.forEach((c, i) => {
    const x = 0.04 + (i - 1.5) * 0.018;
    b.add(limb(m('rod_wood', 0x5b4330, 0.7), [x + 0.02, 0.66, -0.2], [x + 0.1, 0.86, -0.25], 0.007, 0.006));
    b.add(part(new SmoothSphere(0.012, 8, 6), glowMat(`rod_tip_${i}`, c, 0.9), [x + 0.1, 0.865, -0.25]));
  });
  // the rod he works on, glowing faintly at the tip
  const [hx, hyy, hz] = fig.handR;
  b.add(limb(m('rod_wood', 0x5b4330, 0.7), [hx - 0.02, hyy - 0.02, hz - 0.02], [hx + 0.05, hyy + 0.2, hz + 0.1], 0.009, 0.007));
  b.add(part(new SmoothSphere(0.018, 10, 8), glowMat('rod_live', 0x93c5fd, 1.8), [hx + 0.05, hyy + 0.21, hz + 0.1]));
  // a broken manacle with two dangling links
  const iron = m('rod_iron', 0x4b4b4f, 0.45, 0.75);
  const [lx, ly, lz] = fig.handL;
  b.add(part(new SmoothTorus(0.04, 0.012, 6, 14), iron, [lx, ly + 0.05, lz - 0.03], [Math.PI / 2 - 0.4, 0, 0]));
  for (const l of chainLinks(iron, [lx, ly + 0.02, lz - 0.03], [lx - 0.02, ly - 0.12, lz - 0.02], 0.016, 0.004)) b.add(l);
  return finish('Exiled Rodwright', fig);
}

/** F12 Ogre Smith: a hulking, soot-stained ogre in a leather apron, hammer in hand, at a small anvil. */
function ogreSmith(): THREE.Group {
  const body = new THREE.Group();
  const hide = m('ogre_skin', 0x6f7a55, 0.78);
  const apron = m('ogre_apron', 0x4a3020, 0.82);
  const cloth = m('ogre_cloth', 0x3c3a33, 0.95);
  // legs and a heavy belly
  body.add(limb(cloth, [0.11, 0.0, 0], [0.12, 0.32, 0], 0.075, 0.08), limb(cloth, [-0.11, 0.0, 0], [-0.12, 0.32, 0], 0.075, 0.08));
  body.add(part(new BevelBox(0.13, 0.06, 0.18), m('ogre_boot', 0x2a211a, 0.8), [0.11, 0.03, 0.03]), part(new BevelBox(0.13, 0.06, 0.18), m('ogre_boot', 0x2a211a, 0.8), [-0.11, 0.03, 0.03]));
  body.add(part(new SmoothSphere(0.26, 20, 14), hide, [0, 0.55, 0.02], undefined, [1.05, 1.0, 0.9]));
  body.add(part(new SmoothSphere(0.22, 18, 12), hide, [0, 0.78, -0.02], undefined, [1.25, 0.8, 0.9]));
  // apron over the belly, with a scorched pocket
  body.add(part(lathe([[0.27, 0.0], [0.275, 0.2], [0.25, 0.42], [0.18, 0.55]], 24, -Math.PI * 0.42, Math.PI * 0.84), apron, [0, 0.33, 0.03]));
  body.add(part(new BevelBox(0.12, 0.08, 0.02), m('ogre_soot', 0x241a14, 0.9), [0.06, 0.45, 0.28], [-0.15, 0, 0]));
  // small head sunk between the shoulders, heavy brow, tusks
  const hy = 0.98;
  body.add(part(new SmoothSphere(0.12, 16, 12), hide, [0, hy, 0.08], undefined, [1.05, 0.95, 1]));
  body.add(part(new BevelBox(0.2, 0.04, 0.08), hide, [0, hy + 0.04, 0.16], [0.25, 0, 0]));
  eyes(body, hy + 0.01, 0.19, glowMat('ogre_eye', 0xffb347, 0.6), 0.045, 0.012);
  const tusk = m('ogre_tusk', 0xe8dcc0, 0.45);
  body.add(part(new SmoothCone(0.018, 0.07, 8), tusk, [0.045, hy - 0.06, 0.18], [-0.3, 0, -0.2]), part(new SmoothCone(0.018, 0.07, 8), tusk, [-0.045, hy - 0.06, 0.18], [-0.3, 0, 0.2]));
  // arms like trunks; a hammer in the right fist resting on the shoulder
  body.add(limb(hide, [0.28, 0.84, 0], [0.36, 0.6, 0.06], 0.085, 0.07), limb(hide, [0.36, 0.6, 0.06], [0.3, 0.5, 0.2], 0.07, 0.065));
  body.add(limb(hide, [-0.28, 0.84, 0], [-0.36, 0.6, 0.04], 0.085, 0.07), limb(hide, [-0.36, 0.6, 0.04], [-0.38, 0.4, 0.1], 0.07, 0.065));
  body.add(part(new SmoothSphere(0.07, 12, 10), hide, [0.3, 0.5, 0.2]), part(new SmoothSphere(0.07, 12, 10), hide, [-0.38, 0.38, 0.1]));
  const wood = m('ogre_haft', 0x4a3726, 0.85);
  const steel = m('ogre_steel', 0x55575c, 0.4, 0.8);
  body.add(limb(wood, [0.3, 0.42, 0.22], [0.3, 0.92, 0.0], 0.022, 0.02));
  body.add(part(new BevelBox(0.22, 0.11, 0.11), steel, [0.3, 0.96, -0.02], [0.45, 0, 0]));
  // leather bracer and soot on the forearms
  body.add(part(new SmoothCylinder(0.075, 0.08, 0.1, 14), apron, [-0.37, 0.47, 0.08], [0.2, 0, -0.1]));
  // the anvil beside him, embers still on its face
  const anvil = new THREE.Group();
  anvil.position.set(-0.42, 0, 0.32);
  anvil.add(part(new BevelBox(0.16, 0.12, 0.12), steel, [0, 0.06, 0]));
  anvil.add(part(new BevelBox(0.09, 0.1, 0.07), steel, [0, 0.16, 0]));
  anvil.add(part(new BevelBox(0.26, 0.07, 0.12), steel, [0.02, 0.24, 0]));
  anvil.add(part(new SmoothCone(0.05, 0.12, 10), steel, [0.2, 0.24, 0], [0, 0, -Math.PI / 2]));
  anvil.add(part(new SmoothSphere(0.014, 6, 5), glowMat('ogre_ember', 0xff7a2a, 2.2), [-0.03, 0.28, 0.02]));
  anvil.add(part(new SmoothSphere(0.01, 6, 5), glowMat('ogre_ember', 0xff7a2a, 2.2), [0.04, 0.28, -0.02]));
  body.add(anvil);
  const root = finish('Ogre Smith', { body, headY: hy, handR: [0, 0, 0], handL: [0, 0, 0] }, [anvil], 0.9);
  root.userData.glow = null;
  return root;
}

/** F17 Grinning Broker: tall and thin in dark velvet, a porcelain grinning mask, top hat, gold-headed cane. */
function grinningBroker(): THREE.Group {
  const coat = m('broker_coat', 0x2b1a2c, 0.6);
  const skin = m('broker_skin', 0x9c8a7a, 0.7);
  const fig = figure({ coat, skin, h: 0.7, w: 0.13, hem: 0.17, folds: 5 });
  const b = fig.body;
  const hy = fig.headY;
  const gold = m('broker_gold', 0xc9a24a, 0.3, 0.85);
  // gold piping down the coat front and a waistcoat
  b.add(part(new BevelBox(0.012, 0.6, 0.012), gold, [0.035, 0.36, 0.125], [0.12, 0, 0]));
  b.add(part(new BevelBox(0.012, 0.6, 0.012), gold, [-0.035, 0.36, 0.125], [0.12, 0, 0]));
  b.add(part(new BevelBox(0.07, 0.22, 0.02), m('broker_vest', 0x6b1f2a, 0.55), [0, 0.56, 0.125]));
  // the mask: bone-white porcelain, painted grin and narrow eye slits
  const porcelain = m('broker_mask', 0xe9e2d6, 0.25);
  b.add(part(new SmoothSphere(0.088, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.62), porcelain, [0, hy, 0.018], [Math.PI / 2 - 0.1, 0, 0], [0.98, 0.6, 1.08]));
  const ink = m('broker_ink', 0x1a1012, 0.4);
  b.add(part(new SmoothTorus(0.04, 0.007, 6, 16, Math.PI * 0.9), ink, [0, hy - 0.022, 0.085], [0, 0, Math.PI * 1.05], [1.2, 0.8, 1]));
  b.add(part(new BevelBox(0.03, 0.006, 0.01), ink, [0.033, hy + 0.025, 0.088], [0, 0, -0.25]), part(new BevelBox(0.03, 0.006, 0.01), ink, [-0.033, hy + 0.025, 0.088], [0, 0, 0.25]));
  // top hat with a gold band
  const hat = m('broker_hat', 0x151015, 0.5);
  b.add(part(new SmoothCylinder(0.13, 0.13, 0.012, 22), hat, [0, hy + 0.08, 0]));
  b.add(part(new SmoothCylinder(0.078, 0.072, 0.17, 20), hat, [0, hy + 0.17, 0]));
  b.add(part(new SmoothCylinder(0.074, 0.074, 0.025, 20), gold, [0, hy + 0.105, 0]));
  // cane with a gold knob in the right hand, a coin purse at the hip
  const [cx, cy, cz] = fig.handR;
  b.add(limb(m('broker_cane', 0x1a1416, 0.35, 0.2), [cx + 0.02, 0.0, cz + 0.06], [cx, cy + 0.02, cz], 0.009, 0.011));
  b.add(part(new SmoothSphere(0.026, 12, 10), gold, [cx, cy + 0.04, cz]));
  b.add(part(new SmoothSphere(0.05, 12, 10), m('broker_purse', 0x4a3a22, 0.8), [-0.15, 0.32, 0.06], undefined, [1, 1.2, 0.8]));
  b.add(part(new SmoothSphere(0.014, 8, 6), gold, [-0.15, 0.38, 0.1]));
  // a coin flicked between the fingers of the left hand
  const [lx, ly, lz] = fig.handL;
  b.add(part(new SmoothCylinder(0.02, 0.02, 0.004, 14), gold, [lx, ly + 0.04, lz + 0.02], [Math.PI / 2, 0, 0.3]));
  return finish('Grinning Broker', fig);
}

/** F4 Sluice Warden: a stout keeper in an oilskin coat and hood, an iron sluice key over the shoulder. */
function sluiceWarden(): THREE.Group {
  const coat = m('sluice_oilskin', 0x3f4a2e, 0.42);
  const skin = m('sluice_skin', 0xc29a7c, 0.75);
  const fig = figure({ coat, skin, h: 0.58, w: 0.17, hem: 0.23, folds: 5 });
  const b = fig.body;
  const hy = fig.headY;
  // oilskin sou'wester: a soft crown and a brim that sweeps down long at the back to shed the drips
  b.add(part(lathe([[0.1, 0], [0.098, 0.05], [0.075, 0.09], [0.001, 0.1]], 18), coat, [0, hy + 0.04, -0.01], [-0.12, 0, 0]));
  b.add(part(lathe([[0.19, -0.035], [0.15, -0.012], [0.1, 0.0], [0.09, 0.005]], 22), coat, [0, hy + 0.045, -0.04], [-0.28, 0, 0], [1, 1, 1.18]));
  eyes(b, hy + 0.005, 0.086, m('sluice_eye', 0x111111, 0.3), 0.032, 0.009);
  b.add(part(new SmoothSphere(0.06, 12, 8), m('sluice_beard', 0x6b4a32, 0.95), [0, hy - 0.06, 0.06], undefined, [1.1, 0.8, 0.8]));
  // waders and a broad belt with a brass buckle
  const rubber = m('sluice_rubber', 0x1f2321, 0.35);
  b.add(part(new SmoothCylinder(0.24, 0.235, 0.14, 24), rubber, [0, 0.07, 0]));
  b.add(part(new SmoothTorus(0.175, 0.02, 6, 24), m('sluice_belt', 0x3a2a1c, 0.7), [0, 0.34, 0], [Math.PI / 2, 0, 0]));
  b.add(part(new BevelBox(0.05, 0.04, 0.02), m('sluice_brass', 0xb58a3a, 0.35, 0.8), [0, 0.34, 0.18]));
  // the sluice key: a long iron T-handle wrench over the right shoulder
  const iron = m('sluice_iron', 0x4a4440, 0.5, 0.7);
  const [hx, hyy, hz] = fig.handR;
  b.add(limb(iron, [hx, hyy, hz], [hx - 0.08, hyy + 0.5, hz - 0.3], 0.016));
  b.add(limb(iron, [hx - 0.16, hyy + 0.5, hz - 0.3], [hx + 0.0, hyy + 0.5, hz - 0.3], 0.014));
  b.add(part(new BevelBox(0.05, 0.05, 0.05), iron, [hx + 0.005, hyy - 0.03, hz + 0.02]));
  // a ring of rusted keys at the hip
  b.add(part(new SmoothTorus(0.035, 0.006, 6, 14), iron, [-0.17, 0.3, 0.08], [0, 1.2, 0]));
  return finish('Sluice Warden', fig);
}

/** F9 Turnkey's Widow: in mourning black, veiled, a ring of cell keys at the waist and a guttering candle. */
function turnkeysWidow(): THREE.Group {
  const dress = m('widow_dress', 0x17141a, 0.7);
  const skin = m('widow_skin', 0xcbb8a8, 0.7);
  const fig = figure({ coat: dress, skin, h: 0.6, w: 0.12, hem: 0.24, folds: 11 });
  const b = fig.body;
  const hy = fig.headY;
  // a sheer black veil falling over head and shoulders
  const veil = sharedMat('npc_widow_veil', () => {
    const v = applyRimLight(new THREE.MeshStandardMaterial({ color: 0x0d0b0f, transparent: true, opacity: 0.78, depthWrite: false, roughness: 0.9, side: THREE.DoubleSide }), 0xa8b4c0, 0.2);
    return v;
  });
  b.add(part(robe([[0.16, hy - 0.2], [0.12, hy - 0.05], [0.1, hy + 0.06], [0.04, hy + 0.11]], 9, 0.012, 22), veil));
  b.add(part(new SmoothCylinder(0.06, 0.07, 0.03, 16), dress, [0, hy + 0.1, 0]));
  // lace collar and a cameo
  b.add(part(new SmoothTorus(0.075, 0.012, 6, 20), m('widow_lace', 0x4a4650, 0.95), [0, 0.6, 0.01], [Math.PI / 2, 0, 0]));
  b.add(part(new SmoothSphere(0.016, 10, 8), m('widow_cameo', 0xd8c8b0, 0.4), [0, 0.55, 0.12], undefined, [1, 1.2, 0.5]));
  // her husband's key ring
  const iron = m('widow_iron', 0x5b544c, 0.45, 0.75);
  b.add(part(new SmoothTorus(0.05, 0.007, 6, 16), iron, [-0.13, 0.32, 0.12], [0.3, 0.6, 0]));
  for (let i = 0; i < 3; i++) b.add(part(new BevelBox(0.012, 0.07, 0.006), iron, [-0.13 + (i - 1) * 0.03, 0.26, 0.15], [0, 0, (i - 1) * 0.3]));
  // a candle stub in a dish, held before her
  const [hx, hyy, hz] = fig.handR;
  b.add(part(new SmoothCylinder(0.04, 0.035, 0.012, 14), iron, [hx - 0.06, hyy + 0.02, hz + 0.04]));
  b.add(part(new SmoothCylinder(0.014, 0.016, 0.06, 10), m('widow_wax', 0xe8e0c8, 0.6), [hx - 0.06, hyy + 0.055, hz + 0.04]));
  const flame = part(new SmoothSphere(0.012, 8, 6), glowMat('widow_flame', 0xffc070, 2.6), [hx - 0.06, hyy + 0.1, hz + 0.04], undefined, [1, 1.7, 1]);
  b.add(flame);
  const root = finish("Turnkey's Widow", fig, [flame]);
  setGlow(root, flame);
  return root;
}

/** F14 Lost Cartographer: a stooped scholar under a pack of map cases, spectacles, a half-unrolled chart. */
function lostCartographer(): THREE.Group {
  const coat = m('carto_coat', 0x4a3a2a, 0.88);
  const skin = m('carto_skin', 0xc8a486, 0.75);
  const fig = figure({ coat, skin, h: 0.58, w: 0.14, hem: 0.19, hunch: 0.06, folds: 7 });
  const b = fig.body;
  const hy = fig.headY;
  // felt cap with a quill
  b.add(part(lathe([[0.1, 0], [0.095, 0.04], [0.06, 0.07], [0.001, 0.075]], 18), m('carto_cap', 0x2c3a3a, 0.9), [0, hy + 0.05, 0.05], [0.15, 0, 0.1]));
  b.add(limb(m('carto_quill', 0xe8e2d0, 0.6), [0.07, hy + 0.08, 0.02], [0.16, hy + 0.24, -0.08], 0.006, 0.014, 6));
  // spectacles and a grey fringe
  const brass = m('carto_brass', 0xb08d4a, 0.35, 0.8);
  b.add(part(new SmoothTorus(0.02, 0.004, 6, 14), brass, [0.03, hy + 0.01, 0.14]), part(new SmoothTorus(0.02, 0.004, 6, 14), brass, [-0.03, hy + 0.01, 0.14]));
  b.add(part(new SmoothSphere(0.07, 12, 8), m('carto_hair', 0xb4aea4, 0.95), [0, hy - 0.02, 0.0], undefined, [1.3, 0.55, 1.1]));
  // a pack of map cases on his back
  const leather = m('carto_leather', 0x5e4128, 0.8);
  b.add(part(new BevelBox(0.24, 0.26, 0.12), leather, [0, 0.5, -0.17], [0.15, 0, 0]));
  for (let i = 0; i < 3; i++) b.add(part(new SmoothCylinder(0.03, 0.03, 0.32, 12), m('carto_case', 0x3a2c22, 0.6), [-0.07 + i * 0.07, 0.72, -0.2], [0.2, 0, 0.12 * (i - 1)]));
  b.add(part(new BevelBox(0.03, 0.4, 0.015), leather, [0.09, 0.48, 0.05], [0.1, 0, 0]), part(new BevelBox(0.03, 0.4, 0.015), leather, [-0.09, 0.48, 0.05], [0.1, 0, 0]));
  // a chart half-unrolled between his hands
  const paper = m('carto_paper', 0xd8c8a0, 0.9, 0, { side: THREE.DoubleSide });
  const [rx, ry, rz] = fig.handR;
  const [lx, , lz] = fig.handL;
  b.add(part(new THREE.PlaneGeometry(Math.abs(rx - lx) + 0.04, 0.16), paper, [(rx + lx) / 2, ry + 0.03, (rz + lz) / 2 + 0.03], [-0.9, 0, 0]));
  b.add(part(new SmoothCylinder(0.018, 0.018, 0.17, 10), paper, [rx + 0.02, ry + 0.03, rz + 0.03], [0.67, 0, 0]));
  b.add(part(new BevelBox(0.05, 0.004, 0.04), m('carto_ink', 0x6b3a2a, 0.9), [rx - 0.08, ry + 0.05, rz + 0.05], [-0.9, 0, 0.3]));
  return finish('Lost Cartographer', fig);
}

/** F22 Ashen Fencing Master: lean duelist in an ash-grey coat with an ember-singed hem, rapier en garde. */
function ashenFencingMaster(): THREE.Group {
  const coat = m('fencer_coat', 0x5a5450, 0.75);
  const skin = m('fencer_skin', 0xa89a90, 0.7);
  const fig = figure({ coat, skin, h: 0.66, w: 0.13, hem: 0.18, folds: 6, raiseR: true });
  const b = fig.body;
  const hy = fig.headY;
  // ash-white swept hair and a scar
  const hair = m('fencer_hair', 0xd8d2c8, 0.9);
  b.add(part(new SmoothSphere(0.096, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.55), hair, [0, hy + 0.02, -0.02], [-0.5, 0, 0], [1.05, 1.0, 1.15]));
  b.add(limb(hair, [0, hy + 0.02, -0.09], [0, hy - 0.16, -0.13], 0.03, 0.012, 8));
  for (const x of [-0.05, 0.05]) b.add(limb(hair, [x, hy + 0.06, 0.03], [x * 1.6, hy - 0.04, 0.02], 0.016, 0.006, 6));
  // Keep the scar below the eye: overlapping the glowing eye caused the two details to compete for depth.
  b.add(part(new BevelBox(0.006, 0.05, 0.004), m('fencer_scar', 0x6b2a2a, 0.7), [0.046, hy - 0.04, 0.077], [0, 0, 0.3]));
  eyes(b, hy + 0.005, 0.085, glowMat('fencer_eye', 0xffa060, 0.5), 0.03, 0.009);
  // a short cape on one shoulder, its hem smouldering
  b.add(part(robe([[0.16, 0.3], [0.15, 0.45], [0.13, 0.62]], 5, 0.02, 18), m('fencer_cape', 0x2a2422, 0.85), [-0.04, 0, -0.03], [0, 0.4, 0], [0.8, 1, 0.9]));
  for (let i = 0; i < 5; i++) {
    const a = 1.6 + i * 0.35;
    b.add(part(new SmoothSphere(0.009, 6, 5), glowMat('fencer_ember', 0xff6a2a, 2.0), [-0.04 + Math.cos(a) * 0.13, 0.3, Math.sin(a) * -0.12]));
  }
  // high collar and a sash
  b.add(part(new SmoothCylinder(0.07, 0.085, 0.07, 18, 1, true), coat, [0, 0.69, 0]));
  b.add(part(new SmoothTorus(0.14, 0.018, 6, 24), m('fencer_sash', 0x7a1f1f, 0.7), [0, 0.38, 0], [Math.PI / 2 + 0.15, 0, 0]));
  // rapier: swept guard, long thin blade raised en garde
  const steel = m('fencer_steel', 0xc8ccd2, 0.22, 0.9);
  const [hx, hyy, hz] = fig.handR;
  b.add(part(new SmoothTorus(0.035, 0.005, 6, 14, Math.PI * 1.3), steel, [hx, hyy + 0.02, hz + 0.02], [0, Math.PI / 2, 0]));
  b.add(limb(steel, [hx, hyy + 0.02, hz + 0.02], [hx - 0.08, hyy + 0.62, hz + 0.28], 0.006, 0.003, 6));
  b.add(part(new SmoothSphere(0.016, 8, 6), steel, [hx + 0.005, hyy - 0.04, hz - 0.01]));
  return finish('Ashen Fencing Master', fig);
}

/** F19 Court Lamplighter (kindle quest): a stooped lamp-bearer in faded court livery with a long snuffer pole and a cold lantern. */
function courtLamplighter(): THREE.Group {
  const coat = m('lamp_coat', 0x3b3a5a, 0.62);
  const skin = m('lamp_skin', 0xa08470, 0.7);
  const fig = figure({ coat, skin, h: 0.6, w: 0.135, hem: 0.18, folds: 6 });
  const b = fig.body;
  const hy = fig.headY;
  const brass = m('lamp_brass', 0xb08a3e, 0.35, 0.8);
  // livery: a gold sash and a stiff collar
  b.add(part(new BevelBox(0.03, 0.5, 0.012), brass, [0, 0.4, 0.13], [0.1, 0, 0.6]));
  b.add(part(new SmoothCylinder(0.1, 0.09, 0.05, 18), m('lamp_collar', 0x2a2940, 0.6), [0, hy - 0.08, 0]));
  // a soft cap with a brass badge
  b.add(part(new SmoothSphere(0.085, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.55), m('lamp_cap', 0x23223a, 0.7), [0, hy + 0.03, -0.01], [-0.25, 0, 0]));
  b.add(part(new SmoothCylinder(0.018, 0.018, 0.006, 12), brass, [0, hy + 0.07, 0.075], [Math.PI / 2 - 0.3, 0, 0]));
  // the long pole with a snuffer cone at the top, held in the right hand
  const [cx, cy, cz] = fig.handR;
  const pole = m('lamp_pole', 0x3a2a1c, 0.6);
  b.add(limb(pole, [cx + 0.02, 0.0, cz + 0.02], [cx - 0.03, cy + 0.55, cz - 0.04], 0.008, 0.007));
  b.add(part(new SmoothCylinder(0.004, 0.026, 0.05, 12), brass, [cx - 0.033, cy + 0.58, cz - 0.045]));
  // a cold lantern in the left hand: brass cage, dark glass
  const [lx, ly, lz] = fig.handL;
  b.add(part(new BevelBox(0.07, 0.09, 0.07), m('lamp_glass', 0x1c2530, 0.15, 0.1), [lx, ly - 0.07, lz + 0.02]));
  b.add(part(new SmoothCylinder(0.045, 0.045, 0.012, 12), brass, [lx, ly - 0.02, lz + 0.02]));
  b.add(part(new SmoothCylinder(0.045, 0.045, 0.012, 12), brass, [lx, ly - 0.12, lz + 0.02]));
  b.add(part(new SmoothTorus(0.022, 0.004, 6, 12), brass, [lx, ly, lz + 0.02]));
  return finish('Court Lamplighter', fig);
}

/** F24 Ember Scribe (gather quest): an ash-grey scribe with a scorched, empty book held open and a quill behind one ear. */
function emberScribe(): THREE.Group {
  const coat = m('scribe_robe', 0x4a4440, 0.8);
  const skin = m('scribe_skin', 0x8f7868, 0.7);
  const fig = figure({ coat, skin, h: 0.64, w: 0.13, hem: 0.2, folds: 7 });
  const b = fig.body;
  const hy = fig.headY;
  const ember = m('scribe_ember', 0xff8a3a, 0.4, 0, { emissive: 0xff6a1a, emissiveIntensity: 1.2 });
  // a hood thrown back, ash smudged on the robe hem
  b.add(part(new SmoothTorus(0.09, 0.03, 8, 16), m('scribe_hood', 0x37322f, 0.85), [0, hy - 0.06, -0.03], [Math.PI / 2 + 0.3, 0, 0]));
  b.add(part(new SmoothCylinder(0.2, 0.2, 0.02, 20), m('scribe_ash', 0x2a2522, 0.95), [0, 0.03, 0]));
  // a quill behind the ear
  b.add(limb(m('scribe_quill', 0xe8e0d0, 0.6), [0.07, hy + 0.02, -0.01], [0.11, hy + 0.13, -0.05], 0.004, 0.012, 6));
  // the open book in both hands: scorched covers, blank pages with a glowing torn edge
  const [rx, ry, rz] = fig.handR;
  const [lx, , lz] = fig.handL;
  const bx = (rx + lx) / 2;
  const bz = Math.max(rz, lz) + 0.05;
  const cover = m('scribe_cover', 0x3a1e14, 0.7);
  const page = m('scribe_page', 0xd8cbb0, 0.9);
  b.add(part(new BevelBox(0.12, 0.012, 0.15), cover, [bx - 0.06, ry, bz], [0, 0, 0.25]));
  b.add(part(new BevelBox(0.12, 0.012, 0.15), cover, [bx + 0.06, ry, bz], [0, 0, -0.25]));
  b.add(part(new BevelBox(0.1, 0.01, 0.13), page, [bx - 0.055, ry + 0.012, bz], [0, 0, 0.25]));
  b.add(part(new BevelBox(0.1, 0.01, 0.13), page, [bx + 0.055, ry + 0.012, bz], [0, 0, -0.25]));
  b.add(part(new BevelBox(0.006, 0.006, 0.13), ember, [bx + 0.1, ry + 0.035, bz], [0, 0, -0.25]));
  return finish('Ember Scribe', fig);
}

const BUILDERS: Record<string, () => THREE.Group> = {
  'Court Lamplighter': courtLamplighter,
  'Ember Scribe': emberScribe,
  'Drowned Lamplighter': drownedLamplighter,
  'Exiled Rodwright': exiledRodwright,
  'Ogre Smith': ogreSmith,
  'Grinning Broker': grinningBroker,
  'Sluice Warden': sluiceWarden,
  "Turnkey's Widow": turnkeysWidow,
  'Lost Cartographer': lostCartographer,
  'Ashen Fencing Master': ashenFencingMaster,
};

export const QUEST_NPC_NAMES = Object.keys(BUILDERS);

/** The figure for a quest-giver by name; unknown names get the Drowned Lamplighter's hooded build as a mourner. */
export function createQuestNpcMesh(npcName: string): THREE.Group {
  return (BUILDERS[npcName] ?? drownedLamplighter)();
}

/** Rescue-quest prisoner: a gaunt figure kneeling in rags, wrists in irons, chained to a ring in the floor. */
export function createPrisonerFigure(): THREE.Group {
  const body = new THREE.Group();
  const rags = m('prisoner_rags', 0x6b5e4c, 0.95);
  const skin = m('prisoner_skin', 0xb99a7e, 0.8);
  const iron = m('prisoner_iron', 0x47464a, 0.45, 0.75);
  // kneeling: shins flat on the floor, thighs up, torso bowed
  body.add(limb(rags, [0.08, 0.04, -0.12], [0.08, 0.05, 0.08], 0.045), limb(rags, [-0.08, 0.04, -0.12], [-0.08, 0.05, 0.08], 0.045));
  body.add(limb(rags, [0.08, 0.06, 0.08], [0.06, 0.24, -0.02], 0.05, 0.055), limb(rags, [-0.08, 0.06, 0.08], [-0.06, 0.24, -0.02], 0.05, 0.055));
  body.add(part(robe([[0.13, 0.2], [0.12, 0.3], [0.1, 0.44], [0.05, 0.48]], 6, 0.02, 18), rags, [0, 0, 0.02], [0.35, 0, 0]));
  body.add(part(new SmoothSphere(0.08, 14, 10), skin, [0, 0.52, 0.16], undefined, [0.92, 1.05, 0.96]));
  body.add(part(new SmoothSphere(0.08, 12, 8), m('prisoner_hair', 0x2e2620, 0.95), [0, 0.55, 0.14], undefined, [1.05, 0.8, 1.05]));
  // arms forward, wrists together in irons
  body.add(limb(skin, [0.1, 0.42, 0.1], [0.04, 0.27, 0.2], 0.032, 0.028), limb(skin, [-0.1, 0.42, 0.1], [-0.04, 0.27, 0.2], 0.032, 0.028));
  body.add(part(new SmoothTorus(0.034, 0.012, 6, 14), iron, [0.035, 0.27, 0.2], [0, Math.PI / 2, 0]), part(new SmoothTorus(0.034, 0.012, 6, 14), iron, [-0.035, 0.27, 0.2], [0, Math.PI / 2, 0]));
  // a ring bolted to the floor and the chain to the irons
  body.add(part(new SmoothCylinder(0.05, 0.06, 0.03, 12), iron, [0.0, 0.015, 0.36]));
  body.add(part(new SmoothTorus(0.04, 0.01, 6, 14), iron, [0.0, 0.05, 0.36], [0, 0, 0]));
  for (const l of chainLinks(iron, [0, 0.06, 0.34], [0, 0.25, 0.21], 0.018, 0.005)) body.add(l);
  const root = finish('prisoner', { body, headY: 0.52, handR: [0, 0, 0], handL: [0, 0, 0] }, [], 0.5);
  root.userData.idle = false; // shackled: he does not turn to follow you
  return root;
}

/** Wounded explorer (phase 4): slumped against a pack, a bloody bandage round the thigh, a guttering lamp beside them. */
export function createWoundedExplorerFigure(): THREE.Group {
  const body = new THREE.Group();
  const cloth = m('explorer_cloth', 0x5b6b4e, 0.92);
  const leather = m('explorer_leather', 0x6b4a2e, 0.85);
  const skin = m('explorer_skin', 0xc8a283, 0.8);
  const bandage = m('explorer_bandage', 0xb94a48, 0.9);
  // sitting: legs out in front, one knee drawn up
  body.add(limb(cloth, [0.08, 0.05, 0.0], [0.09, 0.05, 0.3], 0.05, 0.045), limb(cloth, [-0.08, 0.05, 0.0], [-0.06, 0.2, 0.16], 0.05, 0.045));
  body.add(limb(cloth, [-0.06, 0.2, 0.16], [-0.06, 0.04, 0.3], 0.045, 0.04));
  body.add(part(new SmoothTorus(0.052, 0.018, 6, 12), bandage, [0.085, 0.05, 0.16], [0, 0, Math.PI / 2]));
  // torso leaning back on a pack
  body.add(part(robe([[0.13, 0.04], [0.13, 0.16], [0.11, 0.32], [0.05, 0.38]], 6, 0.02, 16), leather, [0, 0, -0.04], [-0.3, 0, 0]));
  body.add(part(new BevelBox(0.26, 0.22, 0.14), m('explorer_pack', 0x4a3a28, 0.9), [0, 0.16, -0.2], [-0.2, 0, 0]));
  body.add(part(new SmoothSphere(0.075, 14, 10), skin, [0, 0.44, -0.1], undefined, [0.92, 1.05, 0.96]));
  body.add(part(new SmoothSphere(0.08, 12, 8), m('explorer_hood', 0x3f4a37, 0.95), [0, 0.47, -0.12], undefined, [1.1, 0.9, 1.1]));
  // one arm pressed to the wound, one resting
  body.add(limb(skin, [0.11, 0.32, -0.02], [0.09, 0.12, 0.14], 0.03, 0.026), limb(skin, [-0.11, 0.32, -0.02], [-0.2, 0.08, 0.06], 0.03, 0.026));
  // a lamp on the floor beside them
  const lampMetal = m('explorer_lamp', 0x8a6d3b, 0.5, 0.6);
  body.add(part(new SmoothCylinder(0.04, 0.05, 0.1, 8), lampMetal, [0.28, 0.05, 0.08]));
  body.add(part(new SmoothSphere(0.03, 8, 6), new THREE.MeshBasicMaterial({ color: 0xffc46b }), [0.28, 0.12, 0.08]));
  const root = finish('explorer', { body, headY: 0.44, handR: [0, 0, 0], handL: [0, 0, 0] }, [], 0.5);
  root.userData.idle = false;
  return root;
}

// ---------------------------------------------------------------------------------------------------------------
// Shop dressing (botwatch review 2026-12-09: the shop was wares lying on bare floor with no one selling them)

interface MerchantLook {
  coat: number; sleeve: number; apron: number; beard: number; hat: number; band: number; feather: number; ledger: number;
  bearded: boolean;
  head: 'hat' | 'cap' | 'hood' | 'circlet' | 'turban' | 'bald';
  tool: 'ledger' | 'hammer' | 'flask' | 'orb' | 'idol' | 'staff' | 'scroll' | 'none';
  lamp: number; glow: number;
}

/** One body, eight trades: what each wears, holds and lights their stall with. */
const MERCHANT_LOOKS: Record<MerchantKind, MerchantLook> = {
  quartermaster: { coat: 0x5a3d2a, sleeve: 0x7a5634, apron: 0x8a6a44, beard: 0x8a8478, hat: 0x3a2a1e, band: 0x8a2a1e, feather: 0xc8402a, ledger: 0x5b1f1a, bearded: true, head: 'hat', tool: 'ledger', lamp: 0xffc46b, glow: 1.8 },
  armorer: { coat: 0x3b3330, sleeve: 0x8d6a52, apron: 0x2b211b, beard: 0x3a2418, hat: 0x2a2422, band: 0xd9773f, feather: 0xd9773f, ledger: 0x4a4a50, bearded: true, head: 'bald', tool: 'hammer', lamp: 0xff8a3c, glow: 2.1 },
  alchemist: { coat: 0x2f4a3a, sleeve: 0x3f6350, apron: 0xb9b48e, beard: 0xd8d4c4, hat: 0x26382d, band: 0x6fae7c, feather: 0x6fae7c, ledger: 0x2f4a3a, bearded: false, head: 'cap', tool: 'flask', lamp: 0x9df0a8, glow: 1.6 },
  arcanist: { coat: 0x3a2f5c, sleeve: 0x51437c, apron: 0x2a2244, beard: 0xcfcbe0, hat: 0x2a2244, band: 0xd4b06a, feather: 0x8f7fd6, ledger: 0x3a2f5c, bearded: true, head: 'circlet', tool: 'orb', lamp: 0xb9a6ff, glow: 1.9 },
  curio: { coat: 0x6e2f33, sleeve: 0x8c4240, apron: 0xb0873e, beard: 0x2a1e16, hat: 0xc9a24e, band: 0x3f7f86, feather: 0x3f7f86, ledger: 0x6e2f33, bearded: true, head: 'turban', tool: 'idol', lamp: 0xffd27a, glow: 1.8 },
  peddler: { coat: 0x6b5f45, sleeve: 0x7d7052, apron: 0x54603f, beard: 0xa39a86, hat: 0x4c4a35, band: 0x54603f, feather: 0x9aa85e, ledger: 0x54603f, bearded: true, head: 'hood', tool: 'staff', lamp: 0xffc46b, glow: 1.6 },
  archivist: { coat: 0x33475a, sleeve: 0x466078, apron: 0x2a3742, beard: 0xe2ddd0, hat: 0x2a3742, band: 0xc9b88a, feather: 0xe8dcc0, ledger: 0x33475a, bearded: false, head: 'cap', tool: 'scroll', lamp: 0xffe2ae, glow: 2 },
  lampless: { coat: 0x17151f, sleeve: 0x1f1c2a, apron: 0x100f16, beard: 0x17151f, hat: 0x121019, band: 0x2c2840, feather: 0x2c2840, ledger: 0x100f16, bearded: false, head: 'hood', tool: 'none', lamp: 0x6f6ab0, glow: 0.5 },
};

function merchantHeadgear(b: THREE.Object3D, look: MerchantLook, kind: MerchantKind, hy: number): void {
  const cloth = m(`merchant_hat_${kind}`, look.hat, 0.85);
  const band = m(`merchant_band_${kind}`, look.band, 0.5);
  switch (look.head) {
    case 'cap':
      b.add(part(new SmoothCylinder(0.075, 0.1, 0.07, 18), cloth, [0, hy + 0.085, -0.005]));
      b.add(part(new SmoothTorus(0.098, 0.01, 6, 22), band, [0, hy + 0.055, 0], [Math.PI / 2, 0, 0]));
      break;
    case 'hood':
      b.add(part(new SmoothSphere(0.125, 16, 12), cloth, [0, hy + 0.03, -0.035], undefined, [1, 1.12, 0.95]));
      b.add(part(new SmoothTorus(0.1, 0.018, 8, 22), cloth, [0, hy + 0.01, 0.045]));
      break;
    case 'circlet':
      b.add(part(new SmoothTorus(0.095, 0.009, 6, 24), m('merchant_circlet', look.band, 0.3, 0.85), [0, hy + 0.05, 0], [Math.PI / 2, 0, 0]));
      b.add(part(new SmoothSphere(0.017, 10, 8), glowMat('merchant_circlet_gem', look.lamp, 1.2), [0, hy + 0.055, 0.095]));
      break;
    case 'turban':
      for (const [y, r] of [[0.06, 0.092], [0.09, 0.08], [0.115, 0.055]]) b.add(part(new SmoothTorus(r, 0.028, 8, 24), cloth, [0, hy + y, 0], [Math.PI / 2 + 0.12, 0, 0]));
      b.add(part(new SmoothSphere(0.02, 10, 8), band, [0, hy + 0.09, 0.105]));
      break;
    default:
      // a smith's bare head and the band that keeps the sweat out of their eyes
      b.add(part(new SmoothTorus(0.093, 0.013, 6, 22), band, [0, hy + 0.045, 0], [Math.PI / 2, 0, 0]));
  }
}

function merchantTool(b: THREE.Object3D, tool: MerchantLook['tool'], x: number, y: number, z: number): void {
  const wood = m('merchant_wood', 0x5a4028, 0.85);
  const steel = m('merchant_steel', 0x8b8f98, 0.35, 0.8);
  const gold = m('merchant_gold', 0xd4a63c, 0.3, 0.85);
  switch (tool) {
    case 'hammer':
      b.add(limb(wood, [x, y - 0.06, z], [x, y + 0.14, z + 0.03], 0.011));
      b.add(part(new BevelBox(0.11, 0.055, 0.055), steel, [x, y + 0.15, z + 0.03], [0.15, 0.3, 0]));
      break;
    case 'flask':
      b.add(part(new SmoothSphere(0.045, 14, 10), glowMat('merchant_flask', 0x7fe08c, 0.7), [x, y + 0.02, z + 0.03]));
      b.add(part(new SmoothCylinder(0.014, 0.018, 0.05, 10), m('merchant_glass', 0xcfe8dc, 0.2), [x, y + 0.075, z + 0.03]));
      b.add(part(new SmoothCylinder(0.017, 0.017, 0.018, 8), wood, [x, y + 0.105, z + 0.03]));
      break;
    case 'orb':
      b.add(part(new SmoothTorus(0.04, 0.007, 6, 20), gold, [x, y + 0.015, z + 0.03], [Math.PI / 2, 0, 0]));
      b.add(part(new SmoothSphere(0.042, 16, 12), glowMat('merchant_orb', 0xa08cff, 1.1), [x, y + 0.05, z + 0.03]));
      break;
    case 'idol':
      b.add(part(new BevelBox(0.05, 0.02, 0.05), wood, [x, y + 0.01, z + 0.03]));
      b.add(part(new SmoothCylinder(0.014, 0.028, 0.08, 10), gold, [x, y + 0.055, z + 0.03]));
      b.add(part(new SmoothSphere(0.02, 10, 8), gold, [x, y + 0.11, z + 0.03]));
      break;
    case 'staff':
      b.add(limb(wood, [x, 0.02, z + 0.02], [x, y + 0.3, z + 0.02], 0.012));
      b.add(part(new SmoothSphere(0.05, 12, 10), m('merchant_bundle', 0x8a6a44, 0.9), [x, y + 0.26, z - 0.03], undefined, [1.1, 0.85, 1]));
      break;
    case 'scroll':
      b.add(part(new BevelBox(0.12, 0.004, 0.13), m('merchant_page', 0xe8dcc0, 0.9), [x + 0.04, y + 0.03, z + 0.03], [0.5, 0, 0.05]));
      for (const dz of [-0.065, 0.065]) b.add(part(new SmoothCylinder(0.011, 0.011, 0.15, 8), wood, [x + 0.04, y + 0.033 - dz * 0.48, z + 0.03 + dz * 0.88], [0, 0, Math.PI / 2]));
      break;
  }
}

/** The dungeon merchant: a stout figure in a leather apron and wide hat, a ledger in one hand and a lantern in the other. */
export function createMerchantFigure(kind: MerchantKind = 'quartermaster'): THREE.Group {
  const look = MERCHANT_LOOKS[kind] ?? MERCHANT_LOOKS.quartermaster;
  const coat = m(`merchant_coat_${kind}`, look.coat, 0.82);
  const skin = m('merchant_skin', 0xc49a7a, 0.75);
  const fig = figure({ coat, skin, h: 0.6, w: 0.17, hem: 0.24, folds: 7, sleeve: m(`merchant_sleeve_${kind}`, look.sleeve, 0.85) });
  const b = fig.body;
  const hy = fig.headY;
  // leather apron with a coin pocket, a belt and a fat purse
  const apron = m(`merchant_apron_${kind}`, look.apron, 0.7);
  b.add(part(new BevelBox(0.2, 0.34, 0.02), apron, [0, 0.3, 0.2], [0.18, 0, 0]));
  b.add(part(new BevelBox(0.1, 0.06, 0.02), m('merchant_pocket', 0x6b4f30, 0.75), [0, 0.24, 0.225], [0.18, 0, 0]));
  b.add(part(new SmoothTorus(0.19, 0.018, 6, 26), m('merchant_belt', 0x2e2018, 0.6), [0, 0.44, 0], [Math.PI / 2, 0, 0], [1, 0.82, 1]));
  const gold = m('merchant_gold', 0xd4a63c, 0.3, 0.85);
  b.add(part(new SmoothSphere(0.016, 8, 6), gold, [0, 0.44, 0.17]));
  b.add(part(new SmoothSphere(0.055, 12, 10), m('merchant_purse', 0x4a3622, 0.85), [0.18, 0.36, 0.04], undefined, [1, 1.25, 0.85]));
  // bushy beard, nose and dark eyes
  const beard = m(`merchant_beard_${kind}`, look.beard, 0.95);
  if (look.bearded) b.add(part(new SmoothSphere(0.07, 12, 10), beard, [0, hy - 0.06, 0.05], undefined, [1.1, 1.05, 0.8]));
  b.add(part(new SmoothSphere(0.022, 8, 6), skin, [0, hy, 0.09]));
  eyes(b, hy + 0.025, 0.08, m('merchant_eye', 0x1a1410, 0.4), 0.032, 0.01);
  if (look.head === 'hat') {
    // wide-brimmed hat with a red feather
    const hat = m(`merchant_hat_${kind}`, look.hat, 0.8);
    b.add(part(new SmoothCylinder(0.17, 0.17, 0.014, 24), hat, [0, hy + 0.07, 0]));
    b.add(part(new SmoothCylinder(0.08, 0.095, 0.09, 20), hat, [0, hy + 0.12, 0]));
    b.add(part(new SmoothCylinder(0.097, 0.097, 0.02, 20), m(`merchant_band_${kind}`, look.band, 0.6), [0, hy + 0.09, 0]));
    b.add(limb(m(`merchant_feather_${kind}`, look.feather, 0.7), [-0.08, hy + 0.1, -0.02], [-0.16, hy + 0.26, -0.1], 0.016, 0.004, 6));
  } else merchantHeadgear(b, look, kind, hy);
  const [lx, ly, lz] = fig.handL;
  if (look.tool === 'ledger') {
    // ledger held open in the left hand
    b.add(part(new BevelBox(0.12, 0.016, 0.09), m(`merchant_ledger_${kind}`, look.ledger, 0.7), [lx + 0.04, ly + 0.03, lz + 0.03], [0.5, 0, 0.1]));
    b.add(part(new BevelBox(0.11, 0.008, 0.08), m('merchant_page', 0xe8dcc0, 0.9), [lx + 0.04, ly + 0.042, lz + 0.03], [0.5, 0, 0.1]));
  } else merchantTool(b, look.tool, lx, ly, lz);
  // a small lantern hanging from the right hand
  const [rx, ry, rz] = fig.handR;
  const brass = m('merchant_brass', 0xa07a3a, 0.4, 0.7);
  b.add(limb(brass, [rx, ry, rz], [rx, ry - 0.08, rz], 0.004));
  b.add(part(new SmoothCylinder(0.035, 0.04, 0.012, 10), brass, [rx, ry - 0.08, rz]));
  b.add(part(new SmoothCylinder(0.04, 0.04, 0.012, 10), brass, [rx, ry - 0.17, rz]));
  const flame = part(new SmoothCylinder(0.03, 0.034, 0.075, 10), glowMat(`merchant_lamp_${kind}`, look.lamp, look.glow), [rx, ry - 0.125, rz]);
  const root = finish(MERCHANT_DEFS[kind]?.name ?? 'Dungeon Merchant', fig, [flame], 0.7);
  fig.body.add(flame);
  setGlow(root, flame);
  return root;
}

const tagTextures = new Map<string, THREE.Texture>();
/** A small parchment price card ("75g", or "84g" over a struck "140g" for the floor's deal), cached per label. */
function priceTagTexture(price: number, was?: number): THREE.Texture | null {
  if (typeof document === 'undefined') return null;
  const key = `${price}:${was ?? ''}`;
  const hit = tagTextures.get(key);
  if (hit) return hit;
  const c = document.createElement('canvas');
  c.width = 128;
  c.height = 64;
  const g = c.getContext('2d');
  if (!g) return null;
  g.fillStyle = was ? '#f2d27a' : '#e9dcbc';
  g.fillRect(0, 0, 128, 64);
  g.strokeStyle = '#5b3a1e';
  g.lineWidth = 5;
  g.strokeRect(3, 3, 122, 58);
  g.fillStyle = '#2a1a0e';
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.font = 'bold 34px sans-serif';
  if (was) {
    g.fillText(`${price}g`, 64, 40);
    g.font = 'bold 18px sans-serif';
    g.fillStyle = '#8a2a1e';
    g.fillText(`${was}g`, 64, 15);
    g.fillRect(40, 14, 48, 3);
  } else {
    g.fillText(`${price}g`, 64, 34);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tagTextures.set(key, tex);
  return tex;
}

/** A wandering delver at a campfire: a patched travelling cloak, a hood down, a bundle on the back, hands to the warmth. */
export function createCamperFigure(name: string): THREE.Group {
  const look = ({ 'Old Brigid': [0x4f5b46, 0xc9c4bb], Tallow: [0x6b4a34, 0x3a2a1e], 'Brother Corin': [0x5a5148, 0x7a5a38], Mirella: [0x4a4663, 0x20181a] } as Record<string, [number, number]>)[name] ?? [0x5a5148, 0x3a2a1e];
  const cloak = m(`camper_cloak_${look[0]}`, look[0], 0.92);
  const skin = m('camper_skin', 0xbd9474, 0.78);
  const fig = figure({ coat: cloak, skin, h: 0.55, w: 0.14, hem: 0.21, folds: 9, hunch: 0.05 });
  const b = fig.body;
  const y = fig.headY;
  b.add(part(new SmoothSphere(0.096, 14, 10), m(`camper_hair_${look[1]}`, look[1], 0.95), [0, y + 0.025, 0.025], undefined, [1.02, 0.92, 0.95]));
  b.add(part(new SmoothTorus(0.1, 0.035, 8, 20), cloak, [0, y - 0.1, 0.01], [Math.PI / 2.3, 0, 0], [1.15, 1, 1]));
  b.add(part(new SmoothCylinder(0.075, 0.075, 0.32, 12), m('camper_roll', 0x7d6a4c, 0.95), [0, 0.44, -0.16], [0, 0, Math.PI / 2]));
  for (const x of [-0.09, 0.09]) b.add(part(new SmoothTorus(0.077, 0.01, 6, 16), m('camper_strap', 0x33251a, 0.8), [x, 0.44, -0.16], [0, Math.PI / 2, 0]));
  eyes(b, y + 0.012, 0.135, m('camper_eye', 0x1a1512, 0.4));
  return finish(`camper ${name}`, fig);
}

/**
 * One market stall under a shop ware: a trestle table with a coloured cloth and a price card propped at the front.
 * `price` undefined = sold (an empty table with the cloth left rumpled). Wares sit on top at STALL_TOP.
 */
export const STALL_TOP = 0.34;
const STALL_CLOTHS = [0x7a2a2a, 0x2a4a6a, 0x3a5a2a, 0x6a4a1a];

export function createShopStallMesh(price?: number, was?: number, clothHue = 0, showpiece = false): THREE.Group {
  const hue = clothHue % STALL_CLOTHS.length;
  const sold = price === undefined;
  const g = cachedModel(`stall:${showpiece ? 'show' : hue}:${sold}`, () => buildStall(hue, showpiece, sold));
  const tex = sold ? null : priceTagTexture(price, was);
  if (tex) {
    const card = new THREE.Mesh(new THREE.PlaneGeometry(0.34, 0.17), new THREE.MeshBasicMaterial({ map: tex }));
    card.position.set(0.14, STALL_TOP + 0.09, 0.2);
    card.rotation.x = -0.5;
    g.add(card);
  }
  return g;
}

function buildStall(hue: number, showpiece: boolean, sold: boolean): THREE.Group {
  const g = new THREE.Group();
  g.name = 'shop:stall';
  const wood = m('stall_wood', 0x6b4a2e, 0.88);
  const dark = m('stall_wood_dark', 0x4a3220, 0.9);
  const cloth = showpiece ? m('stall_cloth_show', 0x3a1f4a, 0.8) : m(`stall_cloth_${hue}`, STALL_CLOTHS[hue], 0.95);
  if (showpiece) {
    // the best thing in the shop stands on a gilt-edged cloth
    const gilt = m('stall_gilt', 0xd4a94a, 0.35);
    g.add(part(new BevelBox(0.56, 0.01, 0.56), gilt, [0, STALL_TOP + 0.001, 0]), part(new BevelBox(0.52, 0.02, 0.016), gilt, [0, STALL_TOP - 0.115, 0.258]));
  }
  g.add(part(new BevelBox(0.7, 0.05, 0.56), wood, [0, STALL_TOP - 0.025, 0]));
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) g.add(part(new BevelBox(0.05, STALL_TOP - 0.05, 0.05), dark, [sx * 0.3, (STALL_TOP - 0.05) / 2, sz * 0.22]));
  g.add(part(new BevelBox(0.62, 0.02, 0.05), dark, [0, 0.1, 0.22]), part(new BevelBox(0.62, 0.02, 0.05), dark, [0, 0.1, -0.22]));
  // the cloth drapes over the front edge
  g.add(part(new BevelBox(0.5, 0.012, 0.5), cloth, [0, STALL_TOP + 0.004, 0], undefined, sold ? [0.85, 1, 0.7] : undefined));
  g.add(part(new BevelBox(0.5, 0.12, 0.012), cloth, [0, STALL_TOP - 0.06, 0.255]));
  if (!sold) g.add(part(new BevelBox(0.02, 0.1, 0.015), dark, [0.14, STALL_TOP + 0.04, 0.17], [-0.5, 0, 0])); // the price card's peg
  return g;
}

/** A rug laid across the shop floor and a pole lantern, so the room reads as a market from across the floor. */
export function createShopRugMesh(w: number, h: number): THREE.Group {
  const g = new THREE.Group();
  g.name = 'shop:rug';
  const rug = m('shop_rug', 0x5a2422, 0.98);
  const trim = m('shop_rug_trim', 0xb08a3a, 0.9);
  g.add(part(new BevelBox(w, 0.012, h), rug, [0, 0.008, 0]));
  g.add(part(new BevelBox(w - 0.2, 0.014, h - 0.2), trim, [0, 0.009, 0]));
  g.add(part(new BevelBox(w - 0.3, 0.016, h - 0.3), rug, [0, 0.01, 0]));
  return g;
}
