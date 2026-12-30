import * as THREE from 'three';
import type { Hero, Item } from '../core/types';
import { createGroundItemMesh, createHeroModel, smallGearSig } from './models';
import { isMobileGpu } from './mobileGpu';
import { isOpening, onceOpen } from './opening';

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
      sharedRenderer.debug.checkShaderErrors = import.meta.env?.DEV === true; // see scene.ts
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
    if (oldest !== undefined) {
      const url = map.get(oldest)!;
      map.delete(oldest);
      if (url.startsWith('blob:')) URL.revokeObjectURL(url);
    }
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

/** Something to photograph: what `take` needs to draw it on the shared canvas. */
interface Sitting {
  scene: THREE.Scene;
  camera: THREE.Camera;
  model: THREE.Object3D;
  size: number;
}

/**
 * The existing 3D ground item model, on nothing.
 * Preserves unidentified appearances by only using category + displayColor for mystery items.
 */
function sitItem(item: Item, displayColor: string): Sitting {
  const { col, isMystery } = itemThumbnailMeta(item, displayColor);
  const { scene, camera } = setupStudioScene();
  const safeItem: Item = isMystery
    ? {
        ...item,
        templateId: `unidentified_${item.category}`,
        identified: false,
      }
    : item;

  const mesh = createGroundItemMesh(safeItem, col);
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
  return { scene, camera, model: mesh, size: 128 };
}

/** Whether this device draws item pictures at all; phones keep the drawn icons. */
export function canDrawPictures(): boolean {
  return !webglFailed && !isMobileGpu() && typeof document !== 'undefined';
}

/** Longest wait for the driver to finish a shader before drawing with it anyway. */
const SHADER_WAIT_MS = 1500;

/**
 * Draw and keep the picture. The shaders are waited for and the PNG is packed beside the page: done in its way, the
 * first picture held it for 180 ms and each later one for 10.
 */
async function take(sit: () => Sitting): Promise<string | null> {
  const renderer = getThumbRenderer(128);
  if (!renderer) return null;
  let sitting: Sitting | undefined;
  try {
    sitting = sit();
    const { scene, camera, size } = sitting;
    // not compileAsync: it goes on asking for shaders that a lost context has taken away, and throws where nobody can catch it
    const live = renderer.properties as unknown as { get: (o: object) => { currentProgram?: { isReady(): boolean } } };
    const materials = [...renderer.compile(scene, camera)], until = performance.now() + SHADER_WAIT_MS;
    while (performance.now() < until && materials.some((m) => live.get(m).currentProgram?.isReady() === false)) await new Promise((res) => setTimeout(res, 10));
    if (webglFailed) return null;
    renderer.setSize(size, size, false);
    renderer.render(scene, camera);
    const blob = await new Promise<Blob | null>((res) => renderer.domElement.toBlob(res, 'image/png'));
    return blob && URL.createObjectURL(blob);
  } catch (err) {
    console.error('[torchworn] item picture failed', err);
    return null;
  } finally {
    if (sitting) disposeGroup(sitting.model);
  }
}

interface PictureJob {
  sit: () => Sitting;
  cache: Map<string, string>;
  listeners: Set<(url: string | null) => void>;
}

const pendingJobs = new Map<string, PictureJob>();
const pendingQueue: string[] = [];
let pumping = false;
let lastPictureAt = -Infinity;

function schedulePump(): void {
  if (pumping || pendingQueue.length === 0) return;
  if (isOpening()) return onceOpen(schedulePump); // the dungeon's first picture goes first
  pumping = true;
  // after the next frame has been shown, not in it: the window that asks for the pictures comes first, and at the
  // start of a batch it gets a moment more, as drawing here holds up the browser's own
  const wait = performance.now() - lastPictureAt > 200 ? 30 : 0;
  const later = () => setTimeout(() => void pump(), wait);
  if (typeof requestAnimationFrame === 'function') requestAnimationFrame(later);
  else setTimeout(later, 0);
}

/** One picture after each frame: they share the canvas. */
async function pump(): Promise<void> {
  if (isOpening()) { // the dungeon has begun to open since this was arranged
    pumping = false;
    return onceOpen(schedulePump);
  }
  let job: PictureJob | undefined;
  let key = '';
  while (!job && pendingQueue.length > 0) job = pendingJobs.get((key = pendingQueue.shift()!));
  if (job) {
    const url = await take(job.sit);
    if (url) setBoundedCache(job.cache, key, url);
    if (pendingJobs.get(key) === job) pendingJobs.delete(key);
    for (const listener of [...job.listeners]) {
      try {
        listener(url);
      } catch {
        // ignore unmounted subscriber errors
      }
    }
  }
  pumping = false;
  lastPictureAt = performance.now();
  schedulePump();
}

/** Hand `onDone` the picture under `key`, drawn once however many ask for it. Returns how to stop asking. */
function requestPicture(key: string, cache: Map<string, string>, sit: PictureJob['sit'], onDone: (url: string | null) => void, first = false): () => void {
  const cached = cache.get(key);
  if (cached !== undefined) {
    let active = true;
    void Promise.resolve(cached).then((url) => {
      if (active) onDone(url);
    });
    return () => {
      active = false;
    };
  }
  let job = pendingJobs.get(key);
  if (!job) {
    job = { sit, cache, listeners: new Set() };
    pendingJobs.set(key, job);
    if (first) pendingQueue.unshift(key);
    else pendingQueue.push(key);
  }
  job.listeners.add(onDone);
  schedulePump();
  const asked = job;
  return () => {
    asked.listeners.delete(onDone);
    if (asked.listeners.size === 0 && pendingJobs.get(key) === asked) pendingJobs.delete(key);
  };
}

/**
 * Deduplicated, frame-budgeted async 3D thumbnail request (`performance-plan.md §4`).
 * First paint stays SVG without stalling React render; a few uncached icons are drawn between frames.
 */
export function requestItemThumbnail(item: Item, displayColor: string, onDone: (url: string | null) => void): () => void {
  const { col, key } = itemThumbnailMeta(item, displayColor);
  return requestPicture(key, thumbCache, () => sitItem(item, col), onDone);
}

/** Test/diagnostic inspection of pending async thumbnail queue length. */
export function pendingItemThumbnailCount(): number {
  return pendingQueue.length;
}

/**
 * Renders the player's live 3D character model (with current equipped weapon & armor)
 * into a transparent portrait for the Equipment interface. It goes before the items: it is the largest picture there.
 */
export function requestHeroPreview(hero: Hero, onDone: (url: string | null) => void): () => void {
  return requestPicture(heroPreviewKey(hero), heroPreviewCache, () => sitHero(hero), onDone, true);
}

function heroPreviewKey({ heroClass, equipment }: Hero): string {
  return `hero:${heroClass}:${equipment.weapon?.templateId || 'none'}:${equipment.armor?.templateId || 'none'}:${smallGearSig(equipment)}`;
}

function sitHero(hero: Hero): Sitting {
  const { scene, camera } = setupStudioScene();
  const { root } = createHeroModel(hero.heroClass, hero.equipment);
  root.rotation.y = Math.PI * 0.14;
  scene.add(root);
  camera.position.set(0.85, 1.05, 1.85);
  camera.lookAt(0, 0.52, 0);
  return { scene, camera, model: root, size: 192 };
}

/** Draw the next picture the backpack will want: the hero, then what they carry. False when none is missing. */
export function prepareBackpackPictures(hero: Hero, displayColor: (item: Item) => string): boolean {
  if (!canDrawPictures()) return false;
  if (pumping) return true;
  if (!heroPreviewCache.has(heroPreviewKey(hero))) return Boolean(requestHeroPreview(hero, () => undefined));
  const item = hero.inventory.find((it) => !thumbCache.has(itemThumbnailMeta(it, displayColor(it)).key) && !undrawable.has(it.templateId));
  if (!item) return false;
  requestItemThumbnail(item, displayColor(item), (url) => url ?? undrawable.add(item.templateId));
  return true;
}

/** Items whose picture failed; asked for again by the backpack itself, not in every quiet moment. */
const undrawable = new Set<string>();
