import * as THREE from 'three';
import type { Hero, Item } from '../core/types';
import { resolveVisualEquipment } from '../core/transmog';
import { createGroundItemMesh, createHeroModel } from './models';
import { isMobileGpu } from './mobileGpu';

const thumbCache = new Map<string, string>();
const heroPreviewCache = new Map<string, string>();

let sharedRenderer: THREE.WebGLRenderer | null = null;
let webglFailed = false;

function getThumbRenderer(size = 128): THREE.WebGLRenderer | null {
  // A second WebGL context plus dozens of synchronous thumbnail renders can overwhelm phone GPUs in shops.
  // Use the existing SVG item icons and equipment preview fallback on those devices.
  if (isMobileGpu()) return null;
  if (webglFailed) return null;
  if (typeof document === 'undefined') return null;
  if (!sharedRenderer) {
    try {
      const canvas = document.createElement('canvas');
      canvas.width = size;
      canvas.height = size;
      sharedRenderer = new THREE.WebGLRenderer({
        canvas,
        alpha: true,
        antialias: true,
        preserveDrawingBuffer: true,
      });
      // This canvas is detached from the document, so the main view's context-loss listener cannot see it.
      // Stop trying to render thumbnails after a loss; the UI already has SVG and portrait fallbacks.
      canvas.addEventListener('webglcontextlost', () => {
        console.error('[torchworn] inventory thumbnail WebGL context lost; using fallback icons');
        webglFailed = true;
        sharedRenderer?.dispose();
        sharedRenderer = null;
      });
      sharedRenderer.setPixelRatio(1);
      sharedRenderer.setSize(size, size, false);
      sharedRenderer.toneMapping = THREE.ACESFilmicToneMapping;
      sharedRenderer.toneMappingExposure = 1.28;
      sharedRenderer.setClearColor(0x000000, 0);
    } catch {
      webglFailed = true;
      return null;
    }
  }
  return sharedRenderer;
}

function disposeGroup(root: THREE.Object3D): void {
  root.traverse((obj) => {
    const mesh = obj as THREE.Mesh;
    if (mesh.geometry && !mesh.geometry.userData?.shared) mesh.geometry.dispose();
    const mat = mesh.material as THREE.Material | THREE.Material[] | undefined;
    if (Array.isArray(mat)) mat.forEach((m) => !m.userData?.shared && m.dispose());
    else if (mat && !mat.userData?.shared) mat.dispose();
  });
}

function setupStudioScene(): { scene: THREE.Scene; camera: THREE.PerspectiveCamera } {
  const scene = new THREE.Scene();
  const hemi = new THREE.HemisphereLight(0xf6eedf, 0x3b332b, 1.55);
  const key = new THREE.DirectionalLight(0xfff1d6, 1.85);
  key.position.set(2.4, 3.6, 2.8);
  const rim = new THREE.DirectionalLight(0x93c5fd, 0.85);
  rim.position.set(-2.5, 2.0, -2.2);
  scene.add(hemi, key, rim);

  const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 20);
  camera.position.set(0.95, 0.92, 1.15);
  camera.lookAt(0, 0.18, 0);
  return { scene, camera };
}

/**
 * Renders the existing 3D ground item model into a transparent 128x128 PNG thumbnail.
 * Preserves unidentified appearances by only using category + displayColor for mystery items.
 */
export function getItemThumbnailUrl(item: Item, displayColor: string): string | null {
  const col = displayColor || item.color || '#cbd5e1';
  const isMystery =
    !item.identified &&
    (item.category === 'potion' ||
      item.category === 'scroll' ||
      item.category === 'ring' ||
      item.category === 'wand');
  const key = isMystery
    ? `mystery:${item.category}:${col}`
    : `known:${item.templateId}:${item.category}:${col}`;

  const cached = thumbCache.get(key);
  if (cached) return cached;

  const renderer = getThumbRenderer(128);
  if (!renderer) return null;

  let mesh: THREE.Object3D | undefined;
  try {
    const { scene, camera } = setupStudioScene();
    const safeItem: Item = isMystery
      ? {
          ...item,
          templateId: `unidentified_${item.category}`,
          identified: false,
        }
      : item;

    mesh = createGroundItemMesh(safeItem, col);
    // Remove ground aura beams/rings from inventory thumbnails so the item silhouette is crisp
    const toRemove: THREE.Object3D[] = [];
    mesh.traverse((child) => {
      if (child.name === 'aura' || child.userData?.isAura) toRemove.push(child);
    });
    toRemove.forEach((c) => { c.parent?.remove(c); disposeGroup(c); });

    // Normalize bounding box to fill the thumbnail consistently
    const box = new THREE.Box3().setFromObject(mesh);
    const size = new THREE.Vector3();
    const center = new THREE.Vector3();
    box.getSize(size);
    box.getCenter(center);
    const maxDim = Math.max(size.x, size.y, size.z, 0.25);
    const targetScale = 0.62 / maxDim;
    mesh.scale.multiplyScalar(targetScale);
    mesh.position.set(-center.x * targetScale, -center.y * targetScale + 0.18, -center.z * targetScale);
    mesh.rotation.y = Math.PI * 0.18;

    scene.add(mesh);
    renderer.setSize(128, 128, false);
    renderer.render(scene, camera);
    const dataUrl = renderer.domElement.toDataURL('image/png');
    thumbCache.set(key, dataUrl);
    return dataUrl;
  } catch (err) {
    console.error('[torchworn] item thumbnail render failed', err);
    return null;
  } finally {
    if (mesh) disposeGroup(mesh);
  }
}

/**
 * Renders the player's live 3D character model (with current equipped weapon & armor)
 * into a transparent portrait for the Equipment interface.
 */
export function getHeroPreviewUrl(hero: Hero): string | null {
  const visEquip = resolveVisualEquipment(hero);
  const wTpl = visEquip.weapon?.templateId || 'none';
  const aTpl = visEquip.armor?.templateId || 'none';
  const key = `hero:${hero.heroClass}:${wTpl}:${aTpl}`;
  const cached = heroPreviewCache.get(key);
  if (cached) return cached;

  const renderer = getThumbRenderer(192);
  if (!renderer) return null;

  let root: THREE.Object3D | undefined;
  try {
    const { scene, camera } = setupStudioScene();
    const visual = createHeroModel(hero.heroClass, visEquip);
    root = visual.root;
    visual.root.rotation.y = Math.PI * 0.14;
    scene.add(visual.root);

    camera.position.set(0.85, 1.05, 1.85);
    camera.lookAt(0, 0.52, 0);

    renderer.setSize(192, 192, false);
    renderer.render(scene, camera);
    const dataUrl = renderer.domElement.toDataURL('image/png');
    heroPreviewCache.set(key, dataUrl);
    return dataUrl;
  } catch (err) {
    console.error('[torchworn] equipment preview render failed', err);
    return null;
  } finally {
    if (root) disposeGroup(root);
  }
}
