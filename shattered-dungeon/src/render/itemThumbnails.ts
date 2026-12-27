import * as THREE from 'three';
import type { Hero, Item } from '../core/types';
import { createGroundItemMesh, createHeroModel, smallGearSig } from './models';
import { isMobileGpu } from './mobileGpu';

const MAX_THUMB_CACHE = 256;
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

function setBoundedCache(map: Map<string, string>, key: string, value: string): void {
  if (!map.has(key) && map.size >= MAX_THUMB_CACHE) {
    const oldest = map.keys().next().value;
    if (oldest !== undefined) map.delete(oldest);
  }
  map.set(key, value);
}

function itemThumbnailMeta(item: Item, displayColor: string): { col: string; isMystery: boolean; key: string } {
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
  return { col, isMystery, key };
}

/** O(1) cache lookup without blocking on WebGL thumbnail generation. */
export function getCachedItemThumbnail(item: Item, displayColor: string): string | null {
  return thumbCache.get(itemThumbnailMeta(item, displayColor).key) ?? null;
}

/**
 * Renders the existing 3D ground item model into a transparent 128x128 PNG thumbnail.
 * Preserves unidentified appearances by only using category + displayColor for mystery items.
 */
export function getItemThumbnailUrl(item: Item, displayColor: string): string | null {
  const { col, isMystery, key } = itemThumbnailMeta(item, displayColor);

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
    setBoundedCache(thumbCache, key, dataUrl);
    return dataUrl;
  } catch (err) {
    console.error('[torchworn] item thumbnail render failed', err);
    return null;
  } finally {
    if (mesh) disposeGroup(mesh);
  }
}

interface PendingThumbJob {
  item: Item;
  col: string;
  listeners: Set<(url: string | null) => void>;
}

const pendingThumbJobs = new Map<string, PendingThumbJob>();
const pendingThumbQueue: string[] = [];
let thumbFlushScheduled = false;

function scheduleThumbPump(): void {
  if (thumbFlushScheduled || pendingThumbQueue.length === 0) return;
  thumbFlushScheduled = true;
  if (typeof requestAnimationFrame === 'function') {
    requestAnimationFrame(() => pumpThumbQueue());
  } else {
    setTimeout(() => pumpThumbQueue(), 0);
  }
}

function pumpThumbQueue(): void {
  thumbFlushScheduled = false;
  const start = typeof performance !== 'undefined' ? performance.now() : Date.now();
  let rendered = 0;
  while (pendingThumbQueue.length > 0 && (rendered === 0 || (rendered < 2 && ((typeof performance !== 'undefined' ? performance.now() : Date.now()) - start) < 3))) {
    const key = pendingThumbQueue.shift()!;
    const job = pendingThumbJobs.get(key);
    if (!job) continue;
    pendingThumbJobs.delete(key);
    if (job.listeners.size === 0) continue;
    rendered++;
    const url = getItemThumbnailUrl(job.item, job.col);
    for (const cb of [...job.listeners]) {
      try {
        cb(url);
      } catch {
        // ignore unmounted subscriber errors
      }
    }
  }
  if (pendingThumbQueue.length > 0) scheduleThumbPump();
}

/**
 * Deduplicated, frame-budgeted async 3D thumbnail request (`performance-plan.md §4`).
 * First paint stays SVG without stalling React render; at most 1-2 uncached icons rasterize per RAF.
 */
export function requestItemThumbnail(
  item: Item,
  displayColor: string,
  onDone: (url: string | null) => void,
): () => void {
  const { col, key } = itemThumbnailMeta(item, displayColor);
  const cached = thumbCache.get(key);
  if (cached !== undefined) {
    let active = true;
    Promise.resolve(cached).then((url) => {
      if (active) onDone(url);
    });
    return () => {
      active = false;
    };
  }
  let job = pendingThumbJobs.get(key);
  if (!job) {
    job = { item, col, listeners: new Set() };
    pendingThumbJobs.set(key, job);
    pendingThumbQueue.push(key);
  }
  job.listeners.add(onDone);
  scheduleThumbPump();
  return () => {
    const current = pendingThumbJobs.get(key);
    if (!current) return;
    current.listeners.delete(onDone);
    if (current.listeners.size === 0) {
      pendingThumbJobs.delete(key);
    }
  };
}

/** Test/diagnostic inspection of pending async thumbnail queue length. */
export function pendingItemThumbnailCount(): number {
  return pendingThumbQueue.length;
}

/**
 * Renders the player's live 3D character model (with current equipped weapon & armor)
 * into a transparent portrait for the Equipment interface.
 */
export function getHeroPreviewUrl(hero: Hero): string | null {
  const visEquip = hero.equipment;
  const wTpl = visEquip.weapon?.templateId || 'none';
  const aTpl = visEquip.armor?.templateId || 'none';
  const key = `hero:${hero.heroClass}:${wTpl}:${aTpl}:${smallGearSig(visEquip)}`;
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
