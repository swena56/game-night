// Development-only harness: the iframe runs the real game and renderer in its isolated test-map save slot.
import { EFFECTS, emitEffect, seededRandom, type EffectId } from '../src/render/effects';
import { buildRegressionMatrix, VisualRegressionHarness } from '../src/render/visualRegression';
import { isDebugHost } from '../src/ui/debugHost';
import type { GraphicsOverrides, GraphicsQuality } from '../src/render/graphicsQuality';
import type { DungeonRenderer } from '../src/render/scene';
import { formatMiB } from '../src/render/resourceMemory';
import type { GameEngine } from '../src/core/engine';
import type { ParticlePool } from '../src/render/particles';
import type { Material, Mesh, Object3D, Texture } from 'three';

type DebugRenderer = Pick<DungeonRenderer, 'setGraphicsQuality' | 'setReduceMotion' | 'poke' | 'capturePng' | 'rig' | 'getPerfStats'> & {
  pool: ParticlePool;
  scene: Object3D;
  renderer: { toneMappingExposure: number };
  hemiLight: { intensity: number };
  fpsAutoChecked: boolean;
};
type DebugWindow = Window & { __spdDebug?: { renderer: () => DebugRenderer | null; engine: () => GameEngine | null } };
const byId = <T extends HTMLElement>(id: string) => document.getElementById(id) as T;
const game = byId<HTMLIFrameElement>('game');
const status = byId<HTMLPreElement>('status');
const select = (id: string) => byId<HTMLSelectElement>(id);
const debug = () => (game.contentWindow as DebugWindow | null)?.__spdDebug;
const current = () => ({ renderer: debug()?.renderer(), engine: debug()?.engine() });
const fields = ['quality', 'scale', 'ao', 'reflections', 'modeldetail', 'shadow', 'textures', 'particles', 'lights', 'post', 'atmosphere'];

function overrides(): GraphicsOverrides {
  const result: GraphicsOverrides = {};
  const scale = select('scale').value, shadow = select('shadow').value, particles = select('particles').value;
  const lights = select('lights').value, post = select('post').value, atmosphere = select('atmosphere').value, ao = select('ao').value, textures = select('textures').value;
  if (scale !== 'auto') result.resolutionScale = Number(scale) as GraphicsOverrides['resolutionScale'];
  if (shadow !== 'auto') result.shadowSize = Number(shadow) as GraphicsOverrides['shadowSize'];
  if (particles !== 'auto') result.particleQuality = particles as GraphicsQuality;
  if (textures === 'shared' || textures === 'detailed') result.textureDetail = textures;
  if (lights !== 'auto') result.torchBudget = Number(lights) as GraphicsOverrides['torchBudget'];
  if (post !== 'auto') result.postProcessing = post === 'true';
  if (atmosphere !== 'auto') result.atmosphere = atmosphere === 'true';
  if (ao !== 'auto') result.ambientOcclusion = ao === 'true';
  const reflections = select('reflections').value;
  if (reflections !== 'auto') result.reflections = reflections === 'true';
  const modelDetail = select('modeldetail').value;
  if (modelDetail === 'full' || modelDetail === 'adaptive') result.modelDetail = modelDetail;
  return result;
}

function apply(): void {
  const { renderer } = current();
  if (!renderer) return;
  renderer.setGraphicsQuality(select('quality').value as GraphicsQuality, overrides());
  renderer.setReduceMotion(byId<HTMLInputElement>('reduce-motion').checked);
  renderer.renderer.toneMappingExposure = Number(byId<HTMLInputElement>('exposure').value);
  renderer.hemiLight.intensity = Number(byId<HTMLInputElement>('fill').value);
  renderer.poke();
}

type InspectedMaterial = Material & {
  color?: { getHexString(): string }; emissive?: { getHexString(): string }; emissiveIntensity?: number;
  roughness?: number; metalness?: number; [key: string]: unknown;
};
const materialChannels = ['map', 'normalMap', 'roughnessMap', 'metalnessMap', 'aoMap', 'emissiveMap', 'alphaMap'] as const;
const sceneMaterials = new Map<string, InspectedMaterial>();

/** Inspect real scene materials without swapping or mutating any gameplay shader. */
function refreshMaterials(): void {
  const { renderer } = current();
  if (!renderer) return;
  const menu = select('material'), previous = menu.value;
  sceneMaterials.clear();
  const entries = new Map<string, { material: InspectedMaterial; object: string; count: number }>();
  renderer.scene.traverse((object) => {
    const material = (object as Mesh).material;
    if (!material) return;
    for (const m of Array.isArray(material) ? material : [material]) {
      if (!m?.isMaterial) continue;
      const existing = entries.get(m.uuid);
      if (existing) { existing.count++; continue; }
      const variant = typeof object.userData.variantIdx === 'number' ? ` floor ${object.userData.variantIdx}` : '';
      entries.set(m.uuid, { material: m as InspectedMaterial, object: `${object.name || object.type}${variant}`, count: 1 });
    }
  });
  menu.replaceChildren();
  for (const [id, entry] of entries) {
    const material = entry.material;
    sceneMaterials.set(id, material);
    const option = document.createElement('option');
    option.value = id;
    option.textContent = `${entry.object} · ${material.name || material.type} · ${entry.count} use${entry.count === 1 ? '' : 's'}`;
    option.dataset.maps = materialChannels.filter((channel) => Boolean(material[channel])).join(',');
    menu.append(option);
  }
  if (sceneMaterials.has(previous)) menu.value = previous;
  if (!menu.options.length) { const option = document.createElement('option'); option.textContent = 'No materials found'; option.value = ''; menu.append(option); }
  inspectMaterial();
}

function inspectMaterial(): void {
  const material = sceneMaterials.get(select('material').value);
  const info = byId<HTMLPreElement>('material-info'), textureInfo = byId<HTMLPreElement>('texture-info');
  const canvas = byId<HTMLCanvasElement>('texture-preview'), context = canvas.getContext('2d');
  if (!context) return;
  context.clearRect(0, 0, canvas.width, canvas.height);
  if (!material) { info.textContent = 'Select a material to inspect.'; textureInfo.textContent = 'No texture selected.'; return; }
  const number = (value: unknown) => typeof value === 'number' && Number.isFinite(value) ? value.toFixed(3) : '—';
  const maps = materialChannels.filter((channel) => Boolean(material[channel]));
  info.textContent = `${material.type}${material.name ? ` · ${material.name}` : ''}\n` +
    `Color ${material.color ? `#${material.color.getHexString()}` : '—'}; emissive ${material.emissive ? `#${material.emissive.getHexString()}` : '—'} (${number(material.emissiveIntensity)})\n` +
    `Roughness ${number(material.roughness)}; metalness ${number(material.metalness)}\n` +
    `Opacity ${number(material.opacity)}; transparent ${material.transparent}; maps: ${maps.join(', ') || 'none'}`;
  const channel = select('material-channel').value;
  const texture = material[channel] as Texture | null | undefined;
  if (!texture?.isTexture) { textureInfo.textContent = `${channel}: no texture on this material.`; return; }
  const source = texture.image as { width?: number; height?: number; data?: ArrayLike<number> } | undefined;
  const width = source?.width ?? 0, height = source?.height ?? 0;
  textureInfo.textContent = `${channel}: ${width || '?'} × ${height || '?'}\nColor space: ${texture.colorSpace || 'linear / data'}; UV channel: ${texture.channel}`;
  if (!source || !width || !height) { textureInfo.textContent += '\nPreview unavailable for this texture source.'; return; }
  try {
    context.imageSmoothingEnabled = false;
    if (source.data) {
      const count = width * height, channels = source.data.length / count;
      if (count > 4_194_304 || !Number.isInteger(channels) || channels < 1 || channels > 4) throw new Error('unsupported data texture');
      const scratch = document.createElement('canvas'); scratch.width = width; scratch.height = height;
      const scratchContext = scratch.getContext('2d');
      if (!scratchContext) throw new Error('canvas unavailable');
      const pixels = scratchContext.createImageData(width, height);
      const tag = Object.prototype.toString.call(source.data);
      const float = tag === '[object Float32Array]' || tag === '[object Float64Array]';
      for (let i = 0; i < count; i++) {
        for (let c = 0; c < 3; c++) pixels.data[i * 4 + c] = source.data[i * channels + Math.min(c, channels - 1)] * (float ? 255 : 1);
        pixels.data[i * 4 + 3] = channels === 4 ? source.data[i * channels + 3] * (float ? 255 : 1) : 255;
      }
      scratchContext.putImageData(pixels, 0, 0); context.drawImage(scratch, 0, 0, canvas.width, canvas.height);
    } else context.drawImage(source as CanvasImageSource, 0, 0, canvas.width, canvas.height);
  } catch { textureInfo.textContent += '\nPreview unavailable for this texture source.'; }
}

function capture(id: string): void {
  const { renderer, engine } = current();
  if (!renderer || !engine) return;
  renderer.poke();
  const image = byId<HTMLImageElement>(id);
  image.src = renderer.capturePng(`TESTMAP · ${engine.getFloor().region} · ${select('quality').value} · ${byId<HTMLInputElement>('scenario').value.slice(0, 100)}`);
  (image.parentElement as HTMLAnchorElement).href = image.src;
}

function burst(count: number): void {
  const { renderer, engine } = current();
  if (!renderer || !engine) return;
  const { x, y } = engine.state.hero;
  if (!engine.getFloor().tiles[y * engine.getFloor().width + x]?.visible) return;
  const random = seededRandom(314159);
  const kind = select('effect').value as EffectId;
  for (let i = 0; i < count; i++) emitEffect(renderer.pool, kind, { x, z: y, intensity: 1, random });
  renderer.poke();
}

if (!isDebugHost()) {
  status.textContent = 'The graphics lab is available only on a local debug host.';
} else {
  const search = new URLSearchParams({ testmap: '1' });
  if (new URLSearchParams(location.search).get('debug') === '1') search.set('debug', '1');
  game.src = `/?${search}`;
  const effect = select('effect');
  for (const [id, definition] of Object.entries(EFFECTS)) {
    const option = document.createElement('option'); option.value = id; option.textContent = definition.label; effect.append(option);
  }
  for (const field of fields) select(field).addEventListener('change', () => { apply(); inspectMaterial(); });
  select('material').addEventListener('change', inspectMaterial);
  select('material-channel').addEventListener('change', inspectMaterial);
  byId<HTMLButtonElement>('refresh-materials').onclick = refreshMaterials;
  byId<HTMLInputElement>('exposure').addEventListener('input', apply);
  byId<HTMLInputElement>('fill').addEventListener('input', apply);
  byId<HTMLInputElement>('reduce-motion').addEventListener('change', apply);
  select('viewport').addEventListener('change', () => {
    const [width, height] = select('viewport').value.split('x').map(Number);
    game.width = String(width); game.height = String(height);
  });
  byId<HTMLButtonElement>('load-scene').onclick = () => {
    const { renderer, engine } = current();
    if (!renderer || !engine) return;
    engine.debugLoadTestMap(Number(select('region').value));
    renderer.rig.recenter(true); apply(); refreshMaterials();
  };
  byId<HTMLButtonElement>('emit').onclick = () => burst(Math.max(1, Math.min(20, Math.floor(Number(byId<HTMLInputElement>('bursts').value) || 1))));
  byId<HTMLButtonElement>('stress').onclick = () => burst(20);
  byId<HTMLInputElement>('reference-file').addEventListener('change', (event) => {
    const file = (event.target as HTMLInputElement).files?.[0];
    if (!file || file.type !== 'image/png') return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result !== 'string') return;
      const image = byId<HTMLImageElement>('ref-image');
      image.src = reader.result;
      (image.parentElement as HTMLAnchorElement).href = reader.result;
    };
    reader.readAsDataURL(file);
  });
  byId<HTMLButtonElement>('reference').onclick = () => capture('ref-image');
  byId<HTMLButtonElement>('current').onclick = () => capture('current-image');
  byId<HTMLButtonElement>('run-regression').onclick = () => {
    const { renderer, engine } = current();
    if (!renderer || !engine) return;
    const harness = new VisualRegressionHarness();
    const matrix = buildRegressionMatrix();
    const pairs = harness.runAll(matrix, {
      loadScene: (regionIndex) => {
        engine.debugLoadTestMap(regionIndex);
        renderer.rig.recenter(true);
        apply();
      },
      triggerCombatFrame: () => {
        const { x, y } = engine.state.hero;
        emitEffect(renderer.pool, 'critical', { x, z: y, intensity: 1, random: seededRandom(314159) });
        renderer.poke();
      },
      capturePng: (label) => renderer.capturePng(label),
    });
    if (pairs.length > 0) {
      const last = pairs[pairs.length - 1];
      byId<HTMLImageElement>('ref-image').src = last.beforeDataUrl;
      byId<HTMLImageElement>('current-image').src = last.afterDataUrl;
    }
    byId<HTMLPreElement>('regression-report').textContent = harness.formatReport();
  };
  let initialized = false;
  window.setInterval(() => {
    const { renderer, engine } = current();
    if (!renderer || !engine) { status.textContent = 'Waiting for the test map…'; return; }
    if (!initialized) { initialized = true; renderer.fpsAutoChecked = true; apply(); refreshMaterials(); }
    if (byId<HTMLInputElement>('busy').checked) renderer.poke();
    const stats = renderer.getPerfStats();
    const gpu = stats.gpuMs === null ? (stats.gpuTimingSupported ? 'sampling' : 'unavailable') : `${stats.gpuMs.toFixed(1)} ms`;
    status.textContent = `${stats.fps} rendered fps${stats.idle ? ' (idle)' : ''}; ${stats.browserFps} browser fps\n` +
      `${stats.avgMs}/${stats.p95Ms} ms average/p95 frame\n${stats.cpuMs} ms CPU update + submission; GPU ${gpu}\n` +
      `${stats.resolution}; ${stats.calls} draws; ${stats.triangles} triangles\n${stats.lights} lights (${stats.shadowLights} shadow); ${stats.particles} particles; LOD −${stats.lodCulled} parts\n` +
      `${stats.geometries} geometries; ${stats.textures} textures; ≈${formatMiB(stats.memory.textureBytes + stats.memory.geometryBytes + stats.memory.targetBytes)} est. GPU memory\nSolo test map: simulation advances only when commanded.`;
  }, 500);
}
