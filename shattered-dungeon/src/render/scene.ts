import * as THREE from 'three';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { TileType, type DungeonFloor, type RegionId, type SimEvent, type StatusEffect } from '../core/types';
import type { ActionIntent, CoopHero, MapPing } from '../core/coopTypes';
import { REGION_META } from '../core/content';
import { computeEnemyTelegraphs } from '../core/ai';
import type { GameEngine } from '../core/engine';
import { createRegionTextures, type SewerTextureSet } from './textures';
import {
  createAlchemyPotMesh,
  createBarricadeMesh,
  createBarrelMesh,
  createBookshelfMesh,
  createChestMesh,
  createCrystalMesh,
  createEnemyModel,
  createGroundItemMesh,
  createHeroModel,
  createIronBarsMesh,
  createPoisonCloudMesh,
  createPylonMesh,
  createSadGhostMesh,
  createShrineMesh,
  createSlashArcMesh,
  createStairsMesh,
  createStatueMesh,
  type ActorVisual,
} from './models';

export interface FloatingText {
  id: number;
  text: string;
  color: string;
  worldX: number;
  worldY: number;
  worldZ: number;
  age: number;
  duration: number;
}

export interface ProjectedFloater {
  id: number;
  text: string;
  color: string;
  x: number;
  y: number;
  opacity: number;
}

interface ProjectileAnim {
  mesh: THREE.Mesh;
  from: THREE.Vector3;
  to: THREE.Vector3;
  t: number;
  duration: number;
}

interface Particle {
  mesh: THREE.Mesh;
  vel: THREE.Vector3;
  age: number;
  life: number;
}

interface SlashAnim {
  mesh: THREE.Mesh;
  age: number;
  duration: number;
}

interface AmbientMote {
  mesh: THREE.Mesh;
  torchIdx: number;
  offX: number;
  offZ: number;
  speed: number;
  phase: number;
}

export interface RendererCallbacks {
  onTileClick: (x: number, y: number) => void;
  onTileHover: (x: number, y: number) => void;
  onFloatersUpdate?: (floaters: ProjectedFloater[]) => void;
}

export class DungeonRenderer {
  private container: HTMLElement;
  private engine: GameEngine;
  private callbacks: RendererCallbacks;

  private renderer: THREE.WebGLRenderer;
  private composer: EffectComposer;
  private bloomPass: UnrealBloomPass;
  private scene: THREE.Scene;
  private camera: THREE.OrthographicCamera;
  private textures: SewerTextureSet;

  // Groups
  private worldGroup = new THREE.Group();
  private propsGroup = new THREE.Group();
  private actorsGroup = new THREE.Group();
  private fxGroup = new THREE.Group();
  private overlayGroup = new THREE.Group();
  private coopGroup = new THREE.Group();
  private allyVisuals = new Map<string, ActorVisual>();

  // Instanced geometry for walls, floors, water & lava
  private wallInst: THREE.InstancedMesh | null = null;
  private floorInst: THREE.InstancedMesh | null = null;
  private waterInst: THREE.InstancedMesh | null = null;
  private lavaInst: THREE.InstancedMesh | null = null;
  private wallCoords: { x: number; y: number; idx: number }[] = [];
  private wallScales: Float32Array = new Float32Array(0);
  private floorCoords: { x: number; y: number; idx: number }[] = [];
  private waterCoords: { x: number; y: number; idx: number }[] = [];
  private lavaCoords: { x: number; y: number; idx: number }[] = [];

  // Dynamic lights
  private hemiLight: THREE.HemisphereLight;
  private dirLight: THREE.DirectionalLight;
  private heroLight: THREE.PointLight;
  private torchLights: { x: number; y: number; stick: THREE.Mesh; light: THREE.PointLight; flame: THREE.Mesh; baseIntensity: number; phase: number }[] = [];
  private builtRegion: RegionId = 'sewers';

  // Actor visuals
  private heroVisual: ActorVisual;
  private enemyVisuals = new Map<string, ActorVisual>();
  private actorPositions = new Map<string, { curX: number; curZ: number; targetX: number; targetZ: number }>();

  // Overlay markers
  private hoverMarker: THREE.Mesh;
  private pathMarkers: THREE.Mesh[] = [];
  private previewPath: { x: number; y: number }[] = [];
  private telegraphGroup = new THREE.Group();
  private telegraphMeshes: { mesh: THREE.Mesh; baseOpacity: number; speed: number; phase: number }[] = [];

  // Camera state
  private frustumSize = 11.5;
  private camYaw = Math.PI / 4;
  private targetYaw = Math.PI / 4;
  private camTarget = new THREE.Vector3();
  private panOffset = new THREE.Vector3();
  private followHero = true;
  private shakeTime = 0;
  private shakeIntensity = 0;
  private trauma = 0;
  private hitStopTime = 0;
  private reduceMotion = false;

  // Input / Raycasting
  private raycaster = new THREE.Raycaster();
  private pointer = new THREE.Vector2();
  private groundPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
  private dragging: 'none' | 'rotate' | 'pan' = 'none';
  private dragStart = { x: 0, y: 0 };
  private dragMoved = false;
  private activeTouches = new Map<number, { x: number; y: number }>();
  private pinchDist = 0;
  private gfxQuality: 'low' | 'medium' | 'high' = 'high';

  // Animations & FX
  private projectiles: ProjectileAnim[] = [];
  private particles: Particle[] = [];
  private slashes: SlashAnim[] = [];
  private floorSplats: { mesh: THREE.Mesh; age: number; life: number }[] = [];
  private dyingActors: { root: THREE.Group; body: THREE.Group; baseScale: number; age: number; duration: number; fallDir: number }[] = [];
  private bleedDripAccum = 0;
  private heroDeathProgress = 0;
  private ambientMotes: AmbientMote[] = [];
  private floaters: FloatingText[] = [];
  private floaterSeq = 1;
  private animSpeed = 1.0;

  // Loop
  private rafId = 0;
  private lastTime = 0;
  private elapsed = 0;
  private unsub: (() => void) | null = null;
  private builtDepth = -1;
  private builtHeroClass = '';
  private resizeObserver: ResizeObserver;

  private readonly tmpObj = new THREE.Object3D();
  private readonly tmpColor = new THREE.Color();

  constructor(container: HTMLElement, engine: GameEngine, callbacks: RendererCallbacks) {
    this.container = container;
    this.engine = engine;
    this.callbacks = callbacks;

    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x0b0d10);
    this.scene.fog = new THREE.FogExp2(0x0b0d10, 0.018);

    const w = Math.max(1, container.clientWidth);
    const h = Math.max(1, container.clientHeight);
    const aspect = w / h;
    this.camera = new THREE.OrthographicCamera(
      (-this.frustumSize * aspect) / 2,
      (this.frustumSize * aspect) / 2,
      this.frustumSize / 2,
      -this.frustumSize / 2,
      0.1,
      120
    );

    this.renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.setSize(w, h);
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.12;
    container.appendChild(this.renderer.domElement);

    // Selective post-processing bloom (high threshold so only true emissives glow softly)
    this.composer = new EffectComposer(this.renderer);
    this.composer.addPass(new RenderPass(this.scene, this.camera));
    this.bloomPass = new UnrealBloomPass(new THREE.Vector2(w, h), 0.28, 0.25, 0.9);
    this.composer.addPass(this.bloomPass);

    this.textures = createRegionTextures('sewers');

    // Region-aware atmospheric lighting + warm hero torchlight + soft shadows
    this.hemiLight = new THREE.HemisphereLight(0x88b5a0, 0x1a2026, 0.65);
    this.scene.add(this.hemiLight);

    this.dirLight = new THREE.DirectionalLight(0xc8e0d4, 0.62);
    this.dirLight.position.set(14, 24, 12);
    this.dirLight.castShadow = true;
    this.dirLight.shadow.mapSize.set(1024, 1024);
    this.dirLight.shadow.camera.near = 2;
    this.dirLight.shadow.camera.far = 60;
    const sBound = 14;
    this.dirLight.shadow.camera.left = -sBound;
    this.dirLight.shadow.camera.right = sBound;
    this.dirLight.shadow.camera.top = sBound;
    this.dirLight.shadow.camera.bottom = -sBound;
    this.dirLight.shadow.bias = -0.001;
    this.scene.add(this.dirLight, this.dirLight.target);

    // Subtle warm rising torch embers (anchored strictly to visible wall torches — never floating over dark void)
    const emberGeo = new THREE.SphereGeometry(0.024, 5, 5);
    const emberMat = new THREE.MeshBasicMaterial({ color: 0xffb347, transparent: true, opacity: 0.72 });
    for (let i = 0; i < 18; i++) {
      const m = new THREE.Mesh(emberGeo, emberMat);
      m.visible = false;
      this.fxGroup.add(m);
      this.ambientMotes.push({
        mesh: m,
        torchIdx: i % 6,
        offX: (Math.random() - 0.5) * 0.14,
        offZ: (Math.random() - 0.5) * 0.14,
        speed: 0.55 + Math.random() * 0.45,
        phase: Math.random() * Math.PI * 2,
      });
    }

    this.heroLight = new THREE.PointLight(0xffb454, 2.4, 9.5, 1.5);
    this.heroLight.position.set(0, 1.6, 0);
    this.scene.add(this.heroLight);

    this.scene.add(this.worldGroup, this.propsGroup, this.actorsGroup, this.fxGroup, this.overlayGroup, this.coopGroup);
    this.overlayGroup.add(this.telegraphGroup);

    // Hero visual tailored to selected class
    this.builtHeroClass = this.engine.state.hero.heroClass;
    this.heroVisual = createHeroModel(this.engine.state.hero.heroClass);
    this.actorsGroup.add(this.heroVisual.root);

    // Tile hover ring
    this.hoverMarker = new THREE.Mesh(
      new THREE.RingGeometry(0.36, 0.46, 4),
      new THREE.MeshBasicMaterial({ color: 0xfacc15, side: THREE.DoubleSide, transparent: true, opacity: 0.85 })
    );
    this.hoverMarker.rotation.x = -Math.PI / 2;
    this.hoverMarker.rotation.z = Math.PI / 4;
    this.hoverMarker.position.y = 0.04;
    this.hoverMarker.visible = false;
    this.overlayGroup.add(this.hoverMarker);

    this.bindEvents();
    this.rebuildFloor();
    this.syncEntities(true);
    this.recenter(true);

    this.unsub = this.engine.events.subscribe((ev) => this.handleSimEvent(ev));

    this.resizeObserver = new ResizeObserver(() => this.handleResize());
    this.resizeObserver.observe(container);

    this.lastTime = performance.now();
    this.loop(this.lastTime);
  }

  public setReduceMotion(enabled: boolean): void {
    this.reduceMotion = enabled;
    if (enabled) {
      this.trauma = 0;
      this.shakeTime = 0;
      this.hitStopTime = 0;
    }
  }

  private triggerImpact(traumaAdd: number, hitStopSec = 0): void {
    if (this.reduceMotion) return;
    this.trauma = Math.min(1, this.trauma + traumaAdd);
    if (hitStopSec > 0 && this.animSpeed <= 2.5) {
      this.hitStopTime = Math.max(this.hitStopTime, hitStopSec);
    }
  }

  public setEngine(engine: GameEngine): void {
    this.unsub?.();
    this.engine = engine;
    this.actorsGroup.remove(this.heroVisual.root);
    this.builtHeroClass = engine.state.hero.heroClass;
    this.heroVisual = createHeroModel(engine.state.hero.heroClass);
    this.actorsGroup.add(this.heroVisual.root);
    this.builtDepth = -1;
    this.rebuildFloor();
    this.syncEntities(true);
    this.recenter(true);
    this.unsub = this.engine.events.subscribe((ev) => this.handleSimEvent(ev));
  }

  /**
   * Smoothly applies an authoritative server state update in Co-op mode without snapping
   * the camera or rebuilding static geometry unless the floor depth actually changed.
   */
  public applyExternalState(engine: GameEngine, events: SimEvent[] = []): void {
    const prevDepth = this.builtDepth;
    const newDepth = engine.state.currentDepth;
    const newClass = engine.state.hero.heroClass;
    this.engine = engine;

    if (newClass !== this.builtHeroClass) {
      this.actorsGroup.remove(this.heroVisual.root);
      this.builtHeroClass = newClass;
      this.heroVisual = createHeroModel(newClass);
      this.actorsGroup.add(this.heroVisual.root);
    }

    if (prevDepth !== newDepth) {
      this.builtDepth = -1;
      this.rebuildFloor();
      this.syncEntities(true);
      this.recenter(true);
    } else {
      this.syncEntities(false);
      this.updateTileVisibility();
    }

    for (const ev of events) {
      if (ev.type !== 'state_updated' && ev.type !== 'floor_changed') {
        this.handleSimEvent(ev);
      }
    }
  }

  public setAnimationSpeed(speed: number): void {
    this.animSpeed = Math.max(0.5, Math.min(20, speed));
  }

  public setGraphicsQuality(quality: 'low' | 'medium' | 'high'): void {
    this.gfxQuality = quality;
    const maxPr = quality === 'low' ? 1 : quality === 'medium' ? 1.5 : 2;
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, maxPr));
    this.renderer.shadowMap.enabled = quality !== 'low';
    this.dirLight.castShadow = quality !== 'low';
    this.handleResize();
    const maxTorches = quality === 'low' ? 2 : quality === 'medium' ? 4 : 6;
    this.torchLights.forEach((t, idx) => {
      t.light.visible = idx < maxTorches;
    });
  }

  public rotateBy(radians: number): void {
    this.targetYaw += radians;
  }

  public zoomBy(delta: number): void {
    this.frustumSize = Math.max(5.5, Math.min(24, this.frustumSize + delta));
    this.handleResize();
  }

  public recenter(instant = false): void {
    this.followHero = true;
    this.panOffset.set(0, 0, 0);
    const h = this.engine.state.hero;
    if (instant) {
      this.camTarget.set(h.x, 0, h.y);
    }
  }

  public setCoopOverlay(
    allies: CoopHero[],
    intents: Record<string, ActionIntent>,
    pings: MapPing[],
    currentDepth: number
  ): void {
    // Sync teammate 3D models
    const activeIds = new Set<string>();
    for (const ally of allies) {
      if (ally.dead) continue;
      activeIds.add(ally.id);
      let vis = this.allyVisuals.get(ally.id);
      if (vis && vis.kind !== ally.heroClass) {
        this.actorsGroup.remove(vis.root);
        this.allyVisuals.delete(ally.id);
        vis = undefined;
      }
      if (!vis) {
        vis = createHeroModel(ally.heroClass);
        vis.kind = ally.heroClass;
        const ring = new THREE.Mesh(
          new THREE.RingGeometry(0.38, 0.48, 20),
          new THREE.MeshBasicMaterial({ color: new THREE.Color(ally.color), side: THREE.DoubleSide })
        );
        ring.rotation.x = -Math.PI / 2;
        ring.position.y = 0.035;
        vis.root.add(ring);

        // Floating 3D nameplate sprite above teammate
        const c = document.createElement('canvas');
        c.width = 256;
        c.height = 64;
        const ctx = c.getContext('2d')!;
        ctx.fillStyle = 'rgba(12, 14, 18, 0.78)';
        ctx.fillRect(16, 12, 224, 40);
        ctx.strokeStyle = ally.color;
        ctx.lineWidth = 4;
        ctx.strokeRect(16, 12, 224, 40);
        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 26px system-ui, sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(ally.playerName.slice(0, 14), 128, 33);
        const tex = new THREE.CanvasTexture(c);
        const sprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest: false }));
        sprite.position.set(0, 1.38, 0);
        sprite.scale.set(1.25, 0.32, 1);
        vis.root.add(sprite);

        this.actorsGroup.add(vis.root);
        this.allyVisuals.set(ally.id, vis);
        this.actorPositions.set(ally.id, { curX: ally.x, curZ: ally.y, targetX: ally.x, targetZ: ally.y });
        vis.root.position.set(ally.x, 0, ally.y);
      } else {
        const pos = this.actorPositions.get(ally.id)!;
        pos.targetX = ally.x;
        pos.targetZ = ally.y;
      }
      vis.body.rotation.z = ally.downed ? Math.PI / 2.2 : 0;
      if (vis.statusRing) {
        const col = this.getPrimaryStatusColor(ally.statuses);
        vis.statusRing.visible = col !== null && !ally.downed;
        if (col !== null) {
          (vis.statusRing.material as THREE.MeshBasicMaterial).color.setHex(col);
        }
      }
    }

    for (const [id, vis] of this.allyVisuals.entries()) {
      if (!activeIds.has(id)) {
        this.actorsGroup.remove(vis.root);
        this.allyVisuals.delete(id);
        this.actorPositions.delete(id);
      }
    }

    // Rebuild teammate action intention rings + 3D trajectory arrows & 3D map pings
    this.clearGroup(this.coopGroup);

    const heroLookup = new Map<string, { x: number; y: number; color: string }>();
    const localHero = this.engine.state.hero;
    heroLookup.set(localHero.id, { x: localHero.x, y: localHero.y, color: '#38bdf8' });
    for (const ally of allies) {
      heroLookup.set(ally.id, { x: ally.x, y: ally.y, color: ally.color });
    }

    for (const intent of Object.values(intents)) {
      if (intent.targetX === undefined || intent.targetY === undefined) continue;
      const color = intent.confirmed ? 0x4ade80 : 0xfacc15;
      const ring = new THREE.Mesh(
        new THREE.RingGeometry(0.24, 0.36, 16),
        new THREE.MeshBasicMaterial({ color, side: THREE.DoubleSide, transparent: true, opacity: 0.85 })
      );
      ring.rotation.x = -Math.PI / 2;
      ring.position.set(intent.targetX, 0.08, intent.targetY);
      this.coopGroup.add(ring);

      // 3D trajectory beam + arrowhead from actor to target tile
      const origin = heroLookup.get(intent.heroId);
      if (origin && (origin.x !== intent.targetX || origin.y !== intent.targetY)) {
        const pts = [
          new THREE.Vector3(origin.x, 0.35, origin.y),
          new THREE.Vector3(
            (origin.x + intent.targetX) * 0.5,
            0.55,
            (origin.y + intent.targetY) * 0.5
          ),
          new THREE.Vector3(intent.targetX, 0.2, intent.targetY),
        ];
        const curve = new THREE.QuadraticBezierCurve3(pts[0], pts[1], pts[2]);
        const lineGeo = new THREE.BufferGeometry().setFromPoints(curve.getPoints(12));
        const lineMat = new THREE.LineBasicMaterial({ color, transparent: true, opacity: 0.85 });
        this.coopGroup.add(new THREE.Line(lineGeo, lineMat));

        const arrow = new THREE.Mesh(
          new THREE.ConeGeometry(0.11, 0.24, 6),
          new THREE.MeshBasicMaterial({ color })
        );
        arrow.position.set(intent.targetX, 0.22, intent.targetY);
        const angle = Math.atan2(intent.targetX - origin.x, intent.targetY - origin.y);
        arrow.rotation.x = Math.PI / 2;
        arrow.rotation.z = -angle;
        this.coopGroup.add(arrow);
      }
    }

    const now = Date.now();
    const pingColors: Record<MapPing['kind'], number> = {
      danger: 0xef4444,
      loot: 0xfacc15,
      gather: 0x38bdf8,
      help: 0x4ade80,
    };
    for (const ping of pings) {
      if (ping.depth !== currentDepth || now - ping.createdAt > 6000) continue;
      const beacon = new THREE.Mesh(
        new THREE.CylinderGeometry(0.08, 0.28, 1.4, 8, 1, true),
        new THREE.MeshBasicMaterial({
          color: pingColors[ping.kind],
          side: THREE.DoubleSide,
          transparent: true,
          opacity: 0.55,
        })
      );
      beacon.position.set(ping.x, 0.7, ping.y);
      this.coopGroup.add(beacon);
    }
  }

  public setPreviewPath(path: { x: number; y: number }[]): void {
    this.previewPath = path;
    for (const m of this.pathMarkers) {
      this.overlayGroup.remove(m);
      m.geometry.dispose();
    }
    this.pathMarkers = [];
    const mat = new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.7 });
    for (const pt of path) {
      const dot = new THREE.Mesh(new THREE.CircleGeometry(0.14, 10), mat);
      dot.rotation.x = -Math.PI / 2;
      dot.position.set(pt.x, 0.05, pt.y);
      this.overlayGroup.add(dot);
      this.pathMarkers.push(dot);
    }
  }

  private handleResize(): void {
    const w = Math.max(1, this.container.clientWidth);
    const h = Math.max(1, this.container.clientHeight);
    const aspect = w / h;
    this.camera.left = (-this.frustumSize * aspect) / 2;
    this.camera.right = (this.frustumSize * aspect) / 2;
    this.camera.top = this.frustumSize / 2;
    this.camera.bottom = -this.frustumSize / 2;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h);
    this.composer.setSize(w, h);
    this.bloomPass.setSize(w, h);
  }

  private bindEvents(): void {
    const dom = this.renderer.domElement;

    dom.addEventListener('contextmenu', (e) => e.preventDefault());

    dom.addEventListener('pointerdown', (e) => {
      if (e.pointerType === 'touch') {
        this.activeTouches.set(e.pointerId, { x: e.clientX, y: e.clientY });
        if (this.activeTouches.size === 2) {
          const pts = [...this.activeTouches.values()];
          this.pinchDist = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
          this.dragMoved = true;
          return;
        }
      }
      this.dragStart = { x: e.clientX, y: e.clientY };
      this.dragMoved = false;
      if (e.button === 2) {
        this.dragging = 'rotate';
      } else if (e.button === 1 || (e.button === 0 && e.shiftKey)) {
        this.dragging = 'pan';
        this.followHero = false;
      } else {
        this.dragging = 'none';
      }
    });

    dom.addEventListener('pointermove', (e) => {
      if (e.pointerType === 'touch' && this.activeTouches.has(e.pointerId)) {
        this.activeTouches.set(e.pointerId, { x: e.clientX, y: e.clientY });
        if (this.activeTouches.size === 2) {
          const pts = [...this.activeTouches.values()];
          const dist = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
          if (this.pinchDist > 0) {
            this.zoomBy((this.pinchDist - dist) * 0.03);
          }
          this.pinchDist = dist;
          this.dragMoved = true;
          return;
        }
      }
      const dx = e.clientX - this.dragStart.x;
      const dy = e.clientY - this.dragStart.y;
      if (Math.hypot(dx, dy) > 5) this.dragMoved = true;

      if (this.dragging === 'rotate') {
        this.targetYaw -= dx * 0.008;
        this.dragStart = { x: e.clientX, y: e.clientY };
        return;
      }
      if (this.dragging === 'pan') {
        const scale = this.frustumSize / Math.max(1, dom.clientHeight);
        const right = new THREE.Vector3(Math.cos(this.camYaw), 0, -Math.sin(this.camYaw));
        const forward = new THREE.Vector3(-Math.sin(this.camYaw), 0, -Math.cos(this.camYaw));
        this.panOffset.addScaledVector(right, -dx * scale);
        this.panOffset.addScaledVector(forward, dy * scale * 1.4);
        this.dragStart = { x: e.clientX, y: e.clientY };
        return;
      }

      const tile = this.pickTile(e.clientX, e.clientY);
      if (tile) {
        this.hoverMarker.visible = true;
        this.hoverMarker.position.set(tile.x, 0.04, tile.y);
        this.callbacks.onTileHover(tile.x, tile.y);
      } else {
        this.hoverMarker.visible = false;
      }
    });

    dom.addEventListener('pointerup', (e) => {
      if (e.pointerType === 'touch') {
        this.activeTouches.delete(e.pointerId);
        if (this.activeTouches.size < 2) this.pinchDist = 0;
      }
      const wasDragging = this.dragging !== 'none' && this.dragMoved;
      this.dragging = 'none';
      if (wasDragging || (e.pointerType === 'mouse' && e.button !== 0) || e.shiftKey) return;
      const tile = this.pickTile(e.clientX, e.clientY);
      if (tile) {
        this.callbacks.onTileClick(tile.x, tile.y);
      }
    });

    dom.addEventListener('pointercancel', (e) => {
      this.activeTouches.delete(e.pointerId);
      if (this.activeTouches.size < 2) this.pinchDist = 0;
    });

    dom.addEventListener(
      'wheel',
      (e) => {
        e.preventDefault();
        this.zoomBy(e.deltaY > 0 ? 1.1 : -1.1);
      },
      { passive: false }
    );
  }

  private pickTile(clientX: number, clientY: number): { x: number; y: number } | null {
    const rect = this.renderer.domElement.getBoundingClientRect();
    this.pointer.x = ((clientX - rect.left) / rect.width) * 2 - 1;
    this.pointer.y = -((clientY - rect.top) / rect.height) * 2 + 1;
    this.raycaster.setFromCamera(this.pointer, this.camera);
    const hit = new THREE.Vector3();
    if (!this.raycaster.ray.intersectPlane(this.groundPlane, hit)) return null;
    const tx = Math.round(hit.x);
    const ty = Math.round(hit.z);
    const floor = this.engine.getFloor();
    if (tx < 0 || ty < 0 || tx >= floor.width || ty >= floor.height) return null;
    return { x: tx, y: ty };
  }

  private handleSimEvent(ev: SimEvent): void {
    switch (ev.type) {
      case 'floor_changed':
        this.builtDepth = -1;
        this.rebuildFloor();
        this.syncEntities(true);
        this.recenter(true);
        break;
      case 'actor_moved': {
        const rec = this.actorPositions.get(ev.actorId);
        if (rec) {
          rec.targetX = ev.toX;
          rec.targetZ = ev.toY;
        }
        break;
      }
      case 'attack': {
        const attacker = ev.attackerId === 'hero' ? this.heroVisual : this.enemyVisuals.get(ev.attackerId);
        const defender = ev.defenderId === 'hero' ? this.heroVisual : this.enemyVisuals.get(ev.defenderId);
        if (attacker && defender) {
          const dx = defender.root.position.x - attacker.root.position.x;
          const dz = defender.root.position.z - attacker.root.position.z;
          const len = Math.hypot(dx, dz) || 1;
          attacker.lunge = { dx: (dx / len) * 0.35, dz: (dz / len) * 0.35, t: 1 };
          // Spawn melee crescent slash VFX
          const slash = createSlashArcMesh(ev.crit || ev.surprise ? 0xfacc15 : ev.defenderId === 'hero' ? 0xf87171 : 0xe2e8f0);
          slash.position.set(
            attacker.root.position.x + (dx / len) * 0.48,
            0.55,
            attacker.root.position.z + (dz / len) * 0.48
          );
          slash.rotation.z = -Math.atan2(dz, dx);
          this.fxGroup.add(slash);
          this.slashes.push({ mesh: slash, age: 0, duration: 0.22 / this.animSpeed });
        }
        if (ev.hit && defender) {
          defender.hitFlash = 1;
          this.spawnBurst(ev.x, 0.45, ev.y, ev.crit ? 0xfacc15 : 0xef4444, ev.crit ? 12 : 6);
          this.spawnFloorSplat(ev.x, ev.y, ev.defenderId === 'hero' ? 0x991b1b : 0x7f1d1d);
          if (ev.crit) {
            this.triggerImpact(0.55, 0.05);
          } else if (ev.defenderId === 'hero' || ev.defenderId === this.engine.state.hero.id) {
            this.triggerImpact(0.32, ev.damage >= Math.max(8, this.engine.state.hero.maxHp * 0.18) ? 0.045 : 0);
          } else if (ev.surprise) {
            this.triggerImpact(0.38, 0.04);
          }
        }
        if (!ev.hit) {
          this.addFloater('MISS', '#94a3b8', ev.x, 0.9, ev.y);
        } else {
          const label = ev.surprise ? `${ev.damage}!` : `${ev.damage}`;
          const color = ev.defenderId === 'hero' ? '#f87171' : ev.surprise ? '#facc15' : '#ffffff';
          this.addFloater(label, color, ev.x, 0.95, ev.y);
        }
        break;
      }
      case 'damage': {
        const src = (ev.source || '').toLowerCase();
        const isBleed = src.includes('bleed');
        const isPoison = src.includes('poison') || src.includes('toxic') || src.includes('corros') || src.includes('caustic');
        const isBurn = src.includes('burn') || src.includes('fire') || src.includes('lava');
        const isEnv = isBleed || isPoison || isBurn || src.includes('trap') || src.includes('fall') || src.includes('starv');
        if (isEnv) {
          const target = ev.targetId === this.engine.state.hero.id || ev.targetId === 'hero'
            ? this.heroVisual
            : this.enemyVisuals.get(ev.targetId) ?? this.allyVisuals.get(ev.targetId);
          if (target) target.hitFlash = 0.85;
          if (isBleed) {
            this.addFloater(`-${ev.amount} 🩸`, '#ef4444', ev.x, 1.05, ev.y);
            this.spawnBurst(ev.x, 0.45, ev.y, 0xdc2626, 10);
            if (ev.targetId === this.engine.state.hero.id || ev.targetId === 'hero') {
              this.triggerImpact(0.22, 0);
            }
          } else if (isPoison) {
            this.addFloater(`-${ev.amount} ☠`, '#c084fc', ev.x, 1.02, ev.y);
            this.spawnBurst(ev.x, 0.45, ev.y, 0x4ade80, 7);
          } else if (isBurn) {
            this.addFloater(`-${ev.amount} 🔥`, '#f97316', ev.x, 1.02, ev.y);
            this.spawnBurst(ev.x, 0.48, ev.y, 0xf97316, 8);
          } else {
            this.addFloater(`-${ev.amount}`, '#f87171', ev.x, 1.0, ev.y);
            this.spawnBurst(ev.x, 0.45, ev.y, 0xef4444, 6);
          }
        }
        break;
      }
      case 'heal':
        this.addFloater(`+${ev.amount}`, '#4ade80', ev.x, 1.0, ev.y);
        this.spawnBurst(ev.x, 0.5, ev.y, 0x4ade80, 6);
        break;
      case 'death':
        this.spawnBurst(ev.x, 0.4, ev.y, ev.isBoss ? 0x39ff14 : 0xdc2626, ev.isBoss ? 26 : 14);
        this.spawnBurst(ev.x, 0.35, ev.y, 0x1e293b, 8);
        if (ev.isHero) {
          this.triggerImpact(0.75, 0.075);
        } else {
          // Detach enemy visual into dyingActors for a smooth 3D topple & fade-out death animation
          const dyingVis = this.enemyVisuals.get(ev.actorId);
          if (dyingVis) {
            this.enemyVisuals.delete(ev.actorId);
            this.actorPositions.delete(ev.actorId);
            if (dyingVis.hpBarBg) dyingVis.hpBarBg.visible = false;
            if (dyingVis.statusRing) dyingVis.statusRing.visible = false;
            if (dyingVis.sleepSprite) dyingVis.sleepSprite.visible = false;
            if (dyingVis.telegraphRing) dyingVis.telegraphRing.visible = false;
            this.dyingActors.push({
              root: dyingVis.root,
              body: dyingVis.body,
              baseScale: dyingVis.baseScale,
              age: 0,
              duration: (ev.isBoss ? 1.05 : 0.65) / Math.min(2.5, this.animSpeed),
              fallDir: Math.random() < 0.5 ? 1 : -1,
            });
          }
          if (ev.isBoss) {
            this.triggerImpact(0.9, 0.09);
          } else {
            this.triggerImpact(0.35, 0.055);
          }
        }
        break;
      case 'projectile': {
        const mesh = new THREE.Mesh(
          new THREE.SphereGeometry(0.11, 8, 8),
          new THREE.MeshBasicMaterial({ color: new THREE.Color(ev.color) })
        );
        this.fxGroup.add(mesh);
        this.projectiles.push({
          mesh,
          from: new THREE.Vector3(ev.fromX, 0.55, ev.fromY),
          to: new THREE.Vector3(ev.toX, 0.35, ev.toY),
          t: 0,
          duration: 0.22 / this.animSpeed,
        });
        break;
      }
      case 'explosion':
        this.spawnBurst(ev.x, 0.45, ev.y, new THREE.Color(ev.color).getHex(), 18);
        this.triggerImpact(0.7, 0.07);
        break;
      case 'level_up':
        this.addFloater(`LEVEL ${ev.level}!`, '#facc15', ev.x, 1.25, ev.y);
        this.spawnBurst(ev.x, 0.6, ev.y, 0xfacc15, 16);
        break;
      case 'search_pulse':
        this.addFloater(ev.found > 0 ? `FOUND ${ev.found}!` : '...', '#38bdf8', ev.x, 1.0, ev.y);
        break;
      case 'boss_telegraph':
        this.addFloater(ev.stage === 2 ? 'SMASH!' : 'PUMPING UP!', '#39ff14', ev.x, 1.4, ev.y);
        break;
      case 'state_updated':
        this.syncEntities(false);
        this.updateTileVisibility();
        break;
    }
  }

  private addFloater(text: string, color: string, worldX: number, worldY: number, worldZ: number): void {
    this.floaters.push({
      id: this.floaterSeq++,
      text,
      color,
      worldX,
      worldY,
      worldZ,
      age: 0,
      duration: 0.95,
    });
  }

  private spawnFloorSplat(x: number, z: number, colorHex: number): void {
    if (this.floorSplats.length >= 24) {
      const oldest = this.floorSplats.shift();
      if (oldest) {
        this.fxGroup.remove(oldest.mesh);
        oldest.mesh.geometry.dispose();
        (oldest.mesh.material as THREE.Material).dispose();
      }
    }
    const r = 0.16 + Math.random() * 0.14;
    const mesh = new THREE.Mesh(
      new THREE.CircleGeometry(r, 7),
      new THREE.MeshBasicMaterial({ color: colorHex, transparent: true, opacity: 0.55, depthWrite: false })
    );
    mesh.rotation.x = -Math.PI / 2;
    mesh.position.set(x + (Math.random() - 0.5) * 0.3, 0.018, z + (Math.random() - 0.5) * 0.3);
    this.fxGroup.add(mesh);
    this.floorSplats.push({ mesh, age: 0, life: 6.0 });
  }

  private spawnBurst(x: number, y: number, z: number, colorHex: number, count: number): void {
    const geo = new THREE.BoxGeometry(0.09, 0.09, 0.09);
    const mat = new THREE.MeshBasicMaterial({ color: colorHex });
    for (let i = 0; i < count; i++) {
      const m = new THREE.Mesh(geo, mat);
      m.position.set(x, y, z);
      this.fxGroup.add(m);
      this.particles.push({
        mesh: m,
        vel: new THREE.Vector3((Math.random() - 0.5) * 3.2, 1.6 + Math.random() * 2.2, (Math.random() - 0.5) * 3.2),
        age: 0,
        life: 0.45 + Math.random() * 0.25,
      });
    }
  }

  private clearGroup(g: THREE.Group): void {
    while (g.children.length > 0) {
      g.remove(g.children[0]);
    }
  }

  /**
   * Builds instanced static dungeon geometry (walls, floors, water) for the current floor.
   */
  private rebuildFloor(): void {
    const floor = this.engine.getFloor();
    if (this.builtDepth === floor.depth && this.wallInst) {
      this.updateTileVisibility();
      return;
    }
    this.builtDepth = floor.depth;
    const regionMeta = REGION_META[floor.region];
    if (this.builtRegion !== floor.region) {
      this.textures.dispose();
      this.textures = createRegionTextures(floor.region);
      this.builtRegion = floor.region;
    }
    this.scene.background = new THREE.Color(regionMeta.bgHex);
    const fogDensityByRegion: Record<RegionId, number> = {
      sewers: 0.022,
      prison: 0.019,
      caves: 0.024,
      metropolis: 0.015,
      halls: 0.021,
    };
    this.scene.fog = new THREE.FogExp2(regionMeta.fogHex, fogDensityByRegion[floor.region] ?? 0.018);
    this.hemiLight.color.setHex(regionMeta.ambientSky);
    this.hemiLight.groundColor.setHex(regionMeta.ambientGround);
    this.dirLight.color.setHex(regionMeta.dirHex);

    this.clearGroup(this.worldGroup);
    this.torchLights = [];

    this.wallCoords = [];
    this.floorCoords = [];
    this.waterCoords = [];
    this.lavaCoords = [];

    for (let y = 0; y < floor.height; y++) {
      for (let x = 0; x < floor.width; x++) {
        const idx = y * floor.width + x;
        const t = floor.tiles[idx].type;
        if (t === TileType.Wall || t === TileType.DoorSecret) {
          this.wallCoords.push({ x, y, idx });
        } else if (t === TileType.Water) {
          this.waterCoords.push({ x, y, idx });
        } else if (t === TileType.Lava) {
          this.lavaCoords.push({ x, y, idx });
        } else if (t !== TileType.Void && t !== TileType.Chasm) {
          this.floorCoords.push({ x, y, idx });
        }
      }
    }
    this.wallScales = new Float32Array(this.wallCoords.length).fill(1);

    // Match torch ember tint subtly to region torch color
    if (this.ambientMotes.length > 0) {
      (this.ambientMotes[0].mesh.material as THREE.MeshBasicMaterial).color.setHex(regionMeta.torchHex);
    }

    // Instanced walls with 32x32 procedural bump maps & shadow casting
    const wallGeo = new THREE.BoxGeometry(1, 1.25, 1);
    const wallSideMat = new THREE.MeshStandardMaterial({
      map: this.textures.wall,
      bumpMap: this.textures.wallBump,
      bumpScale: 0.045,
      roughness: 0.86,
    });
    const wallMats = [
      wallSideMat,
      wallSideMat,
      new THREE.MeshStandardMaterial({ map: this.textures.wallTop, roughness: 0.92 }),
      new THREE.MeshStandardMaterial({ color: 0x16191d }),
      wallSideMat,
      wallSideMat,
    ];
    this.wallInst = new THREE.InstancedMesh(wallGeo, wallMats, Math.max(1, this.wallCoords.length));
    this.wallInst.castShadow = true;
    this.wallInst.receiveShadow = true;
    this.wallInst.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    this.worldGroup.add(this.wallInst);

    // Instanced floors with 32x32 procedural bump maps & shadow reception
    const floorGeo = new THREE.BoxGeometry(1, 0.14, 1);
    const floorMat = new THREE.MeshStandardMaterial({
      map: this.textures.floor,
      bumpMap: this.textures.floorBump,
      bumpScale: 0.03,
      roughness: 0.85,
    });
    this.floorInst = new THREE.InstancedMesh(floorGeo, floorMat, Math.max(1, this.floorCoords.length));
    this.floorInst.receiveShadow = true;
    this.worldGroup.add(this.floorInst);

    // Instanced scrolling water
    if (this.waterCoords.length > 0) {
      const waterGeo = new THREE.BoxGeometry(1, 0.08, 1);
      const waterMat = new THREE.MeshStandardMaterial({
        map: this.textures.water,
        roughness: 0.22,
        metalness: 0.18,
        transparent: true,
        opacity: 0.9,
      });
      this.waterInst = new THREE.InstancedMesh(waterGeo, waterMat, this.waterCoords.length);
      this.waterInst.receiveShadow = true;
      this.worldGroup.add(this.waterInst);
    } else {
      this.waterInst = null;
    }

    // Instanced glowing molten lava (blooms warmly on High quality!)
    if (this.lavaCoords.length > 0) {
      const lavaGeo = new THREE.BoxGeometry(1, 0.08, 1);
      const lavaMat = new THREE.MeshStandardMaterial({
        map: this.textures.lava,
        emissiveMap: this.textures.lava,
        emissive: new THREE.Color(0xff5500),
        emissiveIntensity: 1.15,
        roughness: 0.4,
      });
      this.lavaInst = new THREE.InstancedMesh(lavaGeo, lavaMat, this.lavaCoords.length);
      this.worldGroup.add(this.lavaInst);
    } else {
      this.lavaInst = null;
    }

    // Wall torches with iron sconce & flickering flame (hidden until explored!)
    const torchGeo = new THREE.CylinderGeometry(0.035, 0.025, 0.3, 6);
    const torchMat = new THREE.MeshStandardMaterial({ color: 0x4a3525, roughness: 0.85 });
    const flameGeo = new THREE.OctahedronGeometry(0.075, 0);
    const flameMat = new THREE.MeshBasicMaterial({ color: regionMeta.torchHex });

    floor.torches.slice(0, 6).forEach((pos, idx) => {
      const stick = new THREE.Mesh(torchGeo, torchMat);
      stick.position.set(pos.x, 0.72, pos.y);
      stick.rotation.z = 0.22;
      const flame = new THREE.Mesh(flameGeo, flameMat);
      flame.position.set(pos.x - 0.04, 0.9, pos.y);
      const light = new THREE.PointLight(regionMeta.torchHex, 1.35, 6.5, 1.8);
      light.position.set(pos.x, 1.12, pos.y);
      this.worldGroup.add(stick, flame, light);
      this.torchLights.push({ x: pos.x, y: pos.y, stick, light, flame, baseIntensity: 1.35, phase: idx * 1.7 });
    });

    this.updateTileVisibility();
  }

  /**
   * Updates fog-of-war colors, foreground wall cutaways, and dynamic tile props (doors, grass, traps, stairs, chests, items).
   */
  private updateTileVisibility(): void {
    const floor = this.engine.getFloor();
    const hero = this.engine.state.hero;

    // Camera forward vector in XZ for foreground wall occlusion test
    const camDirX = -Math.sin(this.camYaw);
    const camDirZ = -Math.cos(this.camYaw);

    if (this.wallInst) {
      for (let i = 0; i < this.wallCoords.length; i++) {
        const { x, y, idx } = this.wallCoords[i];
        const cell = floor.tiles[idx];
        // Show wall if explored OR adjacent to an explored tile
        const known = cell.explored || this.hasExploredNeighbor(floor, x, y);
        if (!known) {
          this.tmpObj.position.set(x, -10, y);
          this.tmpObj.scale.set(0.001, 0.001, 0.001);
          this.tmpObj.updateMatrix();
          this.wallInst.setMatrixAt(i, this.tmpObj.matrix);
          continue;
        }

        // Foreground cutaway: shrink walls sitting between camera and hero
        const relX = x - hero.x;
        const relZ = y - hero.y;
        const inFront = relX * camDirX + relZ * camDirZ < -0.25 && Math.hypot(relX, relZ) < 4.5;
        const hScale = inFront ? 0.28 : 1.0;

        this.tmpObj.position.set(x, (1.25 * hScale) / 2, y);
        this.tmpObj.scale.set(1, hScale, 1);
        this.tmpObj.updateMatrix();
        this.wallInst.setMatrixAt(i, this.tmpObj.matrix);

        if (cell.visible) {
          this.tmpColor.setHex(0xffffff);
        } else {
          this.tmpColor.setHex(0x4a5562);
        }
        this.wallInst.setColorAt(i, this.tmpColor);
      }
      this.wallInst.instanceMatrix.needsUpdate = true;
      if (this.wallInst.instanceColor) this.wallInst.instanceColor.needsUpdate = true;
    }

    if (this.floorInst) {
      for (let i = 0; i < this.floorCoords.length; i++) {
        const { x, y, idx } = this.floorCoords[i];
        const cell = floor.tiles[idx];
        if (!cell.explored) {
          this.tmpObj.position.set(x, -10, y);
          this.tmpObj.scale.set(0.001, 0.001, 0.001);
          this.tmpObj.updateMatrix();
          this.floorInst.setMatrixAt(i, this.tmpObj.matrix);
          continue;
        }
        this.tmpObj.position.set(x, -0.07, y);
        this.tmpObj.scale.set(1, 1, 1);
        this.tmpObj.updateMatrix();
        this.floorInst.setMatrixAt(i, this.tmpObj.matrix);

        if (cell.type === TileType.Embers) {
          this.tmpColor.setHex(cell.visible ? 0x6b4538 : 0x2b1d19);
        } else if (cell.type === TileType.Grass) {
          this.tmpColor.setHex(cell.visible ? 0x5c8f52 : 0x2a3f28);
        } else if (cell.type === TileType.Pedestal) {
          this.tmpColor.setHex(cell.visible ? 0xd4b66a : 0x5e5236);
        } else if (cell.visible) {
          this.tmpColor.setHex(0xeaf2ed);
        } else {
          this.tmpColor.setHex(0x47535e);
        }
        this.floorInst.setColorAt(i, this.tmpColor);
      }
      this.floorInst.instanceMatrix.needsUpdate = true;
      if (this.floorInst.instanceColor) this.floorInst.instanceColor.needsUpdate = true;
    }

    if (this.waterInst) {
      for (let i = 0; i < this.waterCoords.length; i++) {
        const { x, y, idx } = this.waterCoords[i];
        const cell = floor.tiles[idx];
        if (!cell.explored) {
          this.tmpObj.position.set(x, -10, y);
          this.tmpObj.scale.set(0.001, 0.001, 0.001);
          this.tmpObj.updateMatrix();
          this.waterInst.setMatrixAt(i, this.tmpObj.matrix);
          continue;
        }
        this.tmpObj.position.set(x, -0.06, y);
        this.tmpObj.scale.set(1, 1, 1);
        this.tmpObj.updateMatrix();
        this.waterInst.setMatrixAt(i, this.tmpObj.matrix);
        this.tmpColor.setHex(cell.visible ? 0x5ad4c2 : 0x234c47);
        this.waterInst.setColorAt(i, this.tmpColor);
      }
      this.waterInst.instanceMatrix.needsUpdate = true;
      if (this.waterInst.instanceColor) this.waterInst.instanceColor.needsUpdate = true;
    }

    if (this.lavaInst) {
      for (let i = 0; i < this.lavaCoords.length; i++) {
        const { x, y, idx } = this.lavaCoords[i];
        const cell = floor.tiles[idx];
        if (!cell.explored) {
          this.tmpObj.position.set(x, -10, y);
          this.tmpObj.scale.set(0.001, 0.001, 0.001);
          this.tmpObj.updateMatrix();
          this.lavaInst.setMatrixAt(i, this.tmpObj.matrix);
          continue;
        }
        this.tmpObj.position.set(x, -0.06, y);
        this.tmpObj.scale.set(1, 1, 1);
        this.tmpObj.updateMatrix();
        this.lavaInst.setMatrixAt(i, this.tmpObj.matrix);
        this.tmpColor.setHex(cell.visible ? 0xffffff : 0x5c2214);
        this.lavaInst.setColorAt(i, this.tmpColor);
      }
      this.lavaInst.instanceMatrix.needsUpdate = true;
      if (this.lavaInst.instanceColor) this.lavaInst.instanceColor.needsUpdate = true;
    }

    // Hide torches on unexplored tiles so flames never float in black darkness
    const maxTorches = this.gfxQuality === 'low' ? 2 : this.gfxQuality === 'medium' ? 4 : 6;
    this.torchLights.forEach((t, idx) => {
      const cell = floor.tiles[t.y * floor.width + t.x];
      const known = Boolean(cell?.explored);
      const vis = Boolean(cell?.visible);
      t.stick.visible = known;
      t.flame.visible = vis;
      t.light.visible = vis && idx < maxTorches;
    });

    // Rebuild lightweight dynamic props (doors, grass tufts, stairs, traps, fire/gas, chests, alchemy pot, ground items)
    this.rebuildProps(floor);
  }

  private hasExploredNeighbor(floor: DungeonFloor, x: number, y: number): boolean {
    for (let dy = -1; dy <= 1; dy++) {
      for (let dx = -1; dx <= 1; dx++) {
        const nx = x + dx;
        const ny = y + dy;
        if (nx >= 0 && ny >= 0 && nx < floor.width && ny < floor.height) {
          if (floor.tiles[ny * floor.width + nx].explored) return true;
        }
      }
    }
    return false;
  }

  private rebuildProps(floor: DungeonFloor): void {
    this.clearGroup(this.propsGroup);

    const doorGeo = new THREE.BoxGeometry(0.92, 1.05, 0.16);
    const doorWoodMat = new THREE.MeshStandardMaterial({ map: this.textures.doorWood, roughness: 0.8 });
    const doorLockedMat = new THREE.MeshStandardMaterial({ map: this.textures.doorLocked, roughness: 0.6, metalness: 0.4 });
    const bossDoorMat = new THREE.MeshStandardMaterial({ color: 0x1f2937, emissive: 0x39ff14, emissiveIntensity: 0.45 });
    const grassGeo = new THREE.ConeGeometry(0.14, 0.56, 4);
    const grassMat = new THREE.MeshStandardMaterial({ color: 0x3f8f46, roughness: 0.9 });
    const fireMat = new THREE.MeshBasicMaterial({ color: 0xff6b1a, transparent: true, opacity: 0.85 });

    for (let y = 0; y < floor.height; y++) {
      for (let x = 0; x < floor.width; x++) {
        const cell = floor.tiles[y * floor.width + x];
        if (!cell.explored) continue;

        if (
          cell.type === TileType.DoorClosed ||
          cell.type === TileType.DoorOpen ||
          cell.type === TileType.DoorLocked ||
          cell.type === TileType.BossExitLocked
        ) {
          const leftWall = x > 0 && floor.tiles[y * floor.width + (x - 1)].type === TileType.Wall;
          const mat =
            cell.type === TileType.DoorLocked
              ? doorLockedMat
              : cell.type === TileType.BossExitLocked
                ? bossDoorMat
                : doorWoodMat;
          const m = new THREE.Mesh(doorGeo, mat);
          if (cell.type === TileType.DoorOpen) {
            // Swing open door neatly to the doorway jamb so doorways stay clearly readable!
            if (leftWall) {
              m.rotation.y = Math.PI / 2;
              m.position.set(x - 0.42, 0.52, y + 0.36);
            } else {
              m.position.set(x + 0.36, 0.52, y - 0.42);
            }
          } else {
            if (!leftWall) m.rotation.y = Math.PI / 2;
            m.position.set(x, 0.52, y);
          }
          this.propsGroup.add(m);
        } else if (cell.type === TileType.Chasm) {
          // Recessed abyss rim so chasms look like deep pits rather than missing tiles
          const rim = new THREE.Mesh(
            new THREE.BoxGeometry(0.96, 0.16, 0.96),
            new THREE.MeshBasicMaterial({ color: 0x050608 })
          );
          rim.position.set(x, -0.14, y);
          this.propsGroup.add(rim);
        } else if (cell.type === TileType.HighGrass) {
          for (let k = 0; k < 3; k++) {
            const blade = new THREE.Mesh(grassGeo, grassMat);
            blade.position.set(x + (k - 1) * 0.18, 0.28, y + ((k % 2) - 0.5) * 0.22);
            blade.userData.sway = k * 1.4 + x + y;
            this.propsGroup.add(blade);
          }
        } else if (cell.type === TileType.StairsDown || cell.type === TileType.StairsUp) {
          const stairs = createStairsMesh(cell.type === TileType.StairsDown);
          stairs.position.set(x, 0, y);
          this.propsGroup.add(stairs);
        } else if (cell.type === TileType.AlchemyPot) {
          const pot = createAlchemyPotMesh();
          pot.position.set(x, 0, y);
          this.propsGroup.add(pot);
        } else if (cell.type === TileType.Barricade) {
          const bar = createBarricadeMesh();
          bar.position.set(x, 0, y);
          this.propsGroup.add(bar);
        } else if (cell.type === TileType.Bookshelf) {
          const shelf = createBookshelfMesh();
          shelf.position.set(x, 0, y);
          this.propsGroup.add(shelf);
        } else if (cell.type === TileType.IronBars) {
          const bars = createIronBarsMesh();
          bars.position.set(x, 0, y);
          this.propsGroup.add(bars);
        } else if (cell.type === TileType.Crystal) {
          const crys = createCrystalMesh();
          crys.position.set(x, 0, y);
          this.propsGroup.add(crys);
        } else if (cell.type === TileType.Statue) {
          const st = createStatueMesh();
          st.position.set(x, 0, y);
          this.propsGroup.add(st);
        } else if (cell.type === TileType.PylonInactive || cell.type === TileType.PylonActive) {
          const py = createPylonMesh(cell.type === TileType.PylonActive);
          py.position.set(x, 0, y);
          if (cell.type === TileType.PylonActive) py.userData.bob = x + y;
          this.propsGroup.add(py);
        } else if (cell.type === TileType.TrapRevealed) {
          const plate = new THREE.Mesh(
            new THREE.BoxGeometry(0.6, 0.05, 0.6),
            new THREE.MeshStandardMaterial({ color: 0xf97316, emissive: 0xea580c, emissiveIntensity: 0.5 })
          );
          plate.position.set(x, 0.025, y);
          this.propsGroup.add(plate);
        }

        if (cell.visible && cell.fire > 0) {
          const flame = new THREE.Mesh(new THREE.ConeGeometry(0.26, 0.65, 5), fireMat);
          flame.position.set(x, 0.34, y);
          flame.userData.flicker = x * 3 + y;
          this.propsGroup.add(flame);
        }
        if (cell.visible && cell.toxicGas > 0.5) {
          const cloud = createPoisonCloudMesh(x * 7 + y);
          cloud.position.set(x, 0, y);
          this.propsGroup.add(cloud);
        }
        // Subtle Secret Room Hints (#2564): weathered mortar crack + faint air draft near hidden doors
        if (cell.type === TileType.DoorSecret) {
          const dirs = [
            { dx: 1, dz: 0 },
            { dx: -1, dz: 0 },
            { dx: 0, dz: 1 },
            { dx: 0, dz: -1 },
          ];
          for (const d of dirs) {
            const nx = x + d.dx;
            const ny = y + d.dz;
            if (nx < 0 || ny < 0 || nx >= floor.width || ny >= floor.height) continue;
            const nCell = floor.tiles[ny * floor.width + nx];
            if (!nCell || !nCell.explored || nCell.type === TileType.Wall || nCell.type === TileType.Void || nCell.type === TileType.DoorSecret) {
              continue;
            }
            // Subtle dark crack line on the wall face facing the explored room
            const crack = new THREE.Mesh(
              new THREE.BoxGeometry(d.dx !== 0 ? 0.03 : 0.34, 0.72, d.dz !== 0 ? 0.03 : 0.34),
              new THREE.MeshBasicMaterial({ color: 0x0b0e14, transparent: true, opacity: 0.42 })
            );
            crack.position.set(x + d.dx * 0.505, 0.52, y + d.dz * 0.505);
            this.propsGroup.add(crack);
            // Faint drifting draft mote when visible
            if (nCell.visible) {
              const draft = new THREE.Mesh(
                new THREE.SphereGeometry(0.045, 5, 5),
                new THREE.MeshBasicMaterial({ color: 0xcbd5e1, transparent: true, opacity: 0.35, depthWrite: false })
              );
              draft.position.set(x + d.dx * 0.54, 0.42, y + d.dz * 0.54);
              draft.userData.secretDraft = {
                bx: x + d.dx * 0.52,
                bz: y + d.dz * 0.52,
                dx: d.dx,
                dz: d.dz,
                phase: (x * 1.7 + y * 2.3) % 6.28,
              };
              this.propsGroup.add(draft);
            }
            break;
          }
        }
      }
    }

    // Chests
    for (const c of floor.chests) {
      const cell = floor.tiles[c.y * floor.width + c.x];
      if (!cell?.explored) continue;
      const mesh = createChestMesh(c.opened, Boolean(c.isMimic));
      mesh.position.set(c.x, 0, c.y);
      this.propsGroup.add(mesh);
    }

    // Shrines / Altars (#2562)
    for (const s of floor.shrines ?? []) {
      const cell = floor.tiles[s.y * floor.width + s.x];
      if (!cell?.explored) continue;
      const mesh = createShrineMesh(s.kind, s.used);
      mesh.position.set(s.x, 0, s.y);
      this.propsGroup.add(mesh);
    }

    // Explosive & Oil Barrels (#2563)
    for (const b of floor.barrels ?? []) {
      if (!b.intact) continue;
      const cell = floor.tiles[b.y * floor.width + b.x];
      if (!cell?.explored) continue;
      const mesh = createBarrelMesh(b.kind);
      mesh.position.set(b.x, 0, b.y);
      this.propsGroup.add(mesh);
    }

    // Ground items
    for (const gi of floor.groundItems) {
      const cell = floor.tiles[gi.y * floor.width + gi.x];
      if (!cell?.explored) continue;
      const mesh = createGroundItemMesh(gi.item, this.engine.getItemDisplayColor(gi.item));
      mesh.position.set(gi.x, 0, gi.y);
      mesh.userData.bob = gi.x * 2 + gi.y;
      this.propsGroup.add(mesh);
    }

    // Shop items
    for (const si of floor.shopItems) {
      const cell = floor.tiles[si.y * floor.width + si.x];
      if (!cell?.explored) continue;
      const mesh = createGroundItemMesh(si.item, this.engine.getItemDisplayColor(si.item));
      mesh.position.set(si.x, 0.08, si.y);
      mesh.userData.bob = si.x + si.y;
      this.propsGroup.add(mesh);
    }

    // Sad Ghost Quest NPC
    if (floor.questNpc && !floor.questNpc.rewardClaimed) {
      const npc = floor.questNpc;
      const cell = floor.tiles[npc.y * floor.width + npc.x];
      if (cell?.explored) {
        const ghost = createSadGhostMesh();
        ghost.position.set(npc.x, 0.05, npc.y);
        ghost.userData.bob = npc.x + npc.y + 5;
        this.propsGroup.add(ghost);
      }
    }
  }

  private syncEntities(snap: boolean): void {
    const floor = this.engine.getFloor();
    const hero = this.engine.state.hero;

    // Hero position
    let heroPos = this.actorPositions.get(hero.id);
    if (!heroPos || snap) {
      heroPos = { curX: hero.x, curZ: hero.y, targetX: hero.x, targetZ: hero.y };
      this.actorPositions.set(hero.id, heroPos);
      this.heroVisual.root.position.set(hero.x, 0, hero.y);
    } else {
      heroPos.targetX = hero.x;
      heroPos.targetZ = hero.y;
    }

    // Hero status halo ring
    if (this.heroVisual.statusRing) {
      const heroStatusCol = this.getPrimaryStatusColor(hero.statuses);
      this.heroVisual.statusRing.visible = heroStatusCol !== null;
      if (heroStatusCol !== null) {
        (this.heroVisual.statusRing.material as THREE.MeshBasicMaterial).color.setHex(heroStatusCol);
      }
    }

    // Enemies
    const activeIds = new Set<string>();
    for (const e of floor.enemies) {
      if (e.hp <= 0) continue;
      activeIds.add(e.id);
      let vis = this.enemyVisuals.get(e.id);
      if (!vis) {
        vis = createEnemyModel(e);
        this.actorsGroup.add(vis.root);
        this.enemyVisuals.set(e.id, vis);
        this.actorPositions.set(e.id, { curX: e.x, curZ: e.y, targetX: e.x, targetZ: e.y });
        vis.root.position.set(e.x, 0, e.y);
      } else {
        const pos = this.actorPositions.get(e.id)!;
        if (snap) {
          pos.curX = pos.targetX = e.x;
          pos.curZ = pos.targetZ = e.y;
          vis.root.position.set(e.x, 0, e.y);
        } else {
          pos.targetX = e.x;
          pos.targetZ = e.y;
        }
      }

      const cell = floor.tiles[e.y * floor.width + e.x];
      vis.root.visible = Boolean(cell?.visible);

      // Update HP bar
      if (vis.hpBarBg && vis.hpBarFill) {
        const ratio = Math.max(0.01, e.hp / e.maxHp);
        vis.hpBarBg.visible = e.hp < e.maxHp || e.isBoss;
        vis.hpBarFill.scale.x = ratio;
        vis.hpBarFill.position.x = -(1 - ratio) * 0.29;
      }

      // Boss telegraph ring
      if (vis.telegraphRing) {
        vis.telegraphRing.visible = e.pumpedUp > 0;
        const mat = vis.telegraphRing.material as THREE.MeshBasicMaterial;
        mat.color.setHex(e.pumpedUp >= 2 ? 0xef4444 : 0x39ff14);
      }

      // Enemy status halo ring
      if (vis.statusRing) {
        const stCol = this.getPrimaryStatusColor(e.statuses);
        vis.statusRing.visible = stCol !== null;
        if (stCol !== null) {
          (vis.statusRing.material as THREE.MeshBasicMaterial).color.setHex(stCol);
        }
      }

      // Enemy sleeping zZ sprite
      if (vis.sleepSprite) {
        vis.sleepSprite.visible = e.aiState === 'sleeping';
      }
    }

    // Remove dead enemies
    for (const [id, vis] of this.enemyVisuals.entries()) {
      if (!activeIds.has(id)) {
        this.actorsGroup.remove(vis.root);
        this.enemyVisuals.delete(id);
        this.actorPositions.delete(id);
      }
    }

    this.syncEnemyTelegraphs();
  }

  private syncEnemyTelegraphs(): void {
    // Dispose previous telegraph meshes
    for (const child of [...this.telegraphGroup.children]) {
      this.telegraphGroup.remove(child);
      if (child instanceof THREE.Mesh) {
        child.geometry.dispose();
        (child.material as THREE.Material).dispose();
      }
    }
    this.telegraphMeshes = [];

    if (this.engine.state.status !== 'playing') return;
    const floor = this.engine.getFloor();
    const tiles = computeEnemyTelegraphs(floor, this.engine.state.hero);
    if (tiles.length === 0) return;

    for (const t of tiles) {
      const color =
        t.kind === 'aoe'
          ? t.severity === 'critical'
            ? 0xef4444
            : 0xf97316
          : t.kind === 'ranged'
            ? 0xf59e0b
            : 0xf87171;
      const baseOpacity = t.kind === 'aoe' ? (t.severity === 'critical' ? 0.42 : 0.3) : t.kind === 'ranged' ? 0.22 : 0.24;

      const fillGeo = new THREE.PlaneGeometry(t.kind === 'ranged' ? 0.72 : 0.88, t.kind === 'ranged' ? 0.72 : 0.88);
      const fillMat = new THREE.MeshBasicMaterial({
        color,
        transparent: true,
        opacity: baseOpacity,
        depthWrite: false,
      });
      const fill = new THREE.Mesh(fillGeo, fillMat);
      fill.rotation.x = -Math.PI / 2;
      fill.position.set(t.x, 0.032, t.y);
      this.telegraphGroup.add(fill);
      this.telegraphMeshes.push({
        mesh: fill,
        baseOpacity,
        speed: t.severity === 'critical' ? 9.5 : 4.5,
        phase: (t.x * 0.7 + t.y * 0.9) % 6.28,
      });

      // Add crisp outer warning border for AoE / Critical threats
      if (t.kind === 'aoe' || t.severity === 'critical') {
        const ringGeo = new THREE.RingGeometry(0.42, 0.5, 4);
        const ringMat = new THREE.MeshBasicMaterial({
          color: t.severity === 'critical' ? 0xfef08a : color,
          side: THREE.DoubleSide,
          transparent: true,
          opacity: 0.72,
          depthWrite: false,
        });
        const ring = new THREE.Mesh(ringGeo, ringMat);
        ring.rotation.x = -Math.PI / 2;
        ring.rotation.z = Math.PI / 4;
        ring.position.set(t.x, 0.038, t.y);
        this.telegraphGroup.add(ring);
        this.telegraphMeshes.push({
          mesh: ring,
          baseOpacity: 0.72,
          speed: t.severity === 'critical' ? 11 : 5.5,
          phase: (t.x + t.y) * 0.5,
        });
      }
    }
  }

  private getPrimaryStatusColor(statuses: StatusEffect[]): number | null {
    if (!statuses || statuses.length === 0) return null;
    for (const s of statuses) {
      if (s.kind === 'burning') return 0xf97316;
    }
    for (const s of statuses) {
      if (s.kind === 'bleeding') return 0xdc2626;
    }
    for (const s of statuses) {
      if (s.kind === 'poison' || s.kind === 'corrosion') return 0x4ade80;
    }
    for (const s of statuses) {
      if (s.kind === 'paralysis') return 0xeab308;
    }
    for (const s of statuses) {
      if (s.kind === 'slow' || s.kind === 'crippled') return 0x38bdf8;
    }
    for (const s of statuses) {
      if (s.kind === 'terror' || s.kind === 'vulnerable' || s.kind === 'blindness' || s.kind === 'weakness') {
        return 0xa855f7;
      }
    }
    for (const s of statuses) {
      if (s.kind === 'invisibility' || s.kind === 'levitation') return 0x93c5fd;
    }
    return 0x22c55e;
  }

  private loop = (now: number): void => {
    this.rafId = requestAnimationFrame(this.loop);
    const rawDt = Math.min(0.05, (now - this.lastTime) / 1000);
    this.lastTime = now;

    // Brief hit-stop freeze on crits, kills & boss slams for tactile punchiness
    let dt = rawDt;
    if (this.hitStopTime > 0 && !this.reduceMotion) {
      this.hitStopTime = Math.max(0, this.hitStopTime - rawDt);
      dt = rawDt * 0.08;
    }
    this.elapsed += dt;

    // Pulse enemy intent telegraph tiles
    if (this.telegraphMeshes.length > 0) {
      for (const tm of this.telegraphMeshes) {
        const mat = tm.mesh.material as THREE.MeshBasicMaterial;
        if (this.reduceMotion) {
          mat.opacity = tm.baseOpacity;
        } else {
          mat.opacity = tm.baseOpacity * (0.68 + 0.36 * Math.sin(this.elapsed * tm.speed + tm.phase));
        }
      }
    }

    // Smooth camera yaw
    const prevYaw = this.camYaw;
    this.camYaw += (this.targetYaw - this.camYaw) * Math.min(1, dt * 10);
    if (Math.abs(this.camYaw - prevYaw) > 0.01) {
      this.updateTileVisibility();
    }

    // Smooth actor interpolation + idle bob + lunge
    const lerpSpeed = Math.min(1, dt * 14 * this.animSpeed);
    const updateActor = (id: string, vis: ActorVisual) => {
      const pos = this.actorPositions.get(id);
      if (!pos) return;
      const dx = pos.targetX - pos.curX;
      const dz = pos.targetZ - pos.curZ;
      pos.curX += dx * lerpSpeed;
      pos.curZ += dz * lerpSpeed;

      if (Math.hypot(dx, dz) > 0.02) {
        vis.body.rotation.y = Math.atan2(dx, dz);
      }

      let lx = 0;
      let lz = 0;
      if (vis.lunge.t > 0) {
        vis.lunge.t = Math.max(0, vis.lunge.t - dt * 6 * this.animSpeed);
        const s = Math.sin(vis.lunge.t * Math.PI);
        lx = vis.lunge.dx * s;
        lz = vis.lunge.dz * s;
      }

      const moving = Math.hypot(dx, dz) > 0.04;
      const bob = moving
        ? Math.abs(Math.sin(this.elapsed * 18)) * 0.14
        : Math.sin(this.elapsed * 3.2 + pos.curX) * 0.03;

      vis.root.position.set(pos.curX + lx, 0, pos.curZ + lz);
      vis.body.position.y = bob;

      // Articulated leg walk cycle
      if (vis.leftLeg && vis.rightLeg) {
        if (moving) {
          const swing = Math.sin(this.elapsed * 16) * 0.45;
          vis.leftLeg.rotation.x = swing;
          vis.rightLeg.rotation.x = -swing;
        } else {
          const damp = Math.max(0, 1 - dt * 12);
          vis.leftLeg.rotation.x *= damp;
          vis.rightLeg.rotation.x *= damp;
        }
      }

      // Articulated weapon swing during attack lunge
      if (vis.weaponPivot) {
        if (vis.lunge.t > 0) {
          vis.weaponPivot.rotation.x = Math.sin(vis.lunge.t * Math.PI) * 1.35;
        } else {
          vis.weaponPivot.rotation.x *= Math.max(0, 1 - dt * 14);
        }
      }

      // Status halo ring gentle pulse
      if (vis.statusRing && vis.statusRing.visible) {
        const sp = 1 + Math.sin(this.elapsed * 5.5) * 0.08;
        vis.statusRing.scale.setScalar(sp);
      }

      // Sleeping zZ sprite gentle float
      if (vis.sleepSprite && vis.sleepSprite.visible) {
        vis.sleepSprite.position.y = 1.02 + Math.sin(this.elapsed * 2.6 + pos.curX) * 0.08;
      }

      // Crisp hit-flash scale punch when struck
      if (vis.hitFlash > 0) {
        vis.hitFlash = Math.max(0, vis.hitFlash - dt * 6);
        const punch = 1 + Math.sin(vis.hitFlash * Math.PI) * 0.18;
        vis.body.scale.set(vis.baseScale * punch, vis.baseScale * (2 - punch * 0.95), vis.baseScale * punch);
      } else {
        vis.body.scale.setScalar(vis.baseScale);
      }

      // Keep HP bar facing camera
      if (vis.hpBarBg) {
        vis.hpBarBg.quaternion.copy(this.camera.quaternion);
      }

      // Boss telegraph ring pulse
      if (vis.telegraphRing && vis.telegraphRing.visible) {
        const pulse = 1 + Math.sin(this.elapsed * 10) * 0.06;
        vis.telegraphRing.scale.setScalar(pulse);
      }

      // Elite affix aura ring pulse (#2553)
      if (vis.eliteRing && vis.eliteRing.visible) {
        const pulse = 1 + Math.sin(this.elapsed * 4.5) * 0.08;
        vis.eliteRing.scale.setScalar(pulse);
      }
    };

    updateActor(this.engine.state.hero.id, this.heroVisual);
    // Hero death topple animation when slain
    const heroDead = this.engine.state.hero.hp <= 0 || this.engine.state.status === 'dead';
    if (heroDead) {
      this.heroDeathProgress = Math.min(1, this.heroDeathProgress + dt * 2.6);
      const ease = 1 - Math.pow(1 - this.heroDeathProgress, 3);
      this.heroVisual.body.rotation.z = ease * (Math.PI / 2.05);
      this.heroVisual.body.position.y = -ease * 0.14;
    } else if (this.heroDeathProgress > 0) {
      this.heroDeathProgress = 0;
      this.heroVisual.body.rotation.z = 0;
    }

    for (const [id, vis] of this.allyVisuals.entries()) {
      updateActor(id, vis);
    }
    for (const [id, vis] of this.enemyVisuals.entries()) {
      updateActor(id, vis);
    }

    // Dying enemy topple & fade-out animations
    for (let i = this.dyingActors.length - 1; i >= 0; i--) {
      const da = this.dyingActors[i];
      da.age += dt;
      const p = Math.min(1, da.age / da.duration);
      const ease = 1 - Math.pow(1 - p, 3);
      da.body.rotation.z = da.fallDir * ease * (Math.PI / 2);
      da.body.position.y = -ease * 0.18;
      if (p > 0.55) {
        const shrink = Math.max(0.01, 1 - (p - 0.55) / 0.45);
        da.body.scale.setScalar(da.baseScale * shrink);
      }
      if (p >= 1) {
        this.actorsGroup.remove(da.root);
        this.dyingActors.splice(i, 1);
      }
    }

    // Periodic crimson blood droplet drips on bleeding actors
    this.bleedDripAccum += dt;
    if (this.bleedDripAccum >= 0.42) {
      this.bleedDripAccum = 0;
      const h = this.engine.state.hero;
      if (h.hp > 0 && h.statuses.some((s) => s.kind === 'bleeding')) {
        const hp = this.heroVisual.root.position;
        this.spawnBurst(hp.x, 0.38, hp.z, 0xdc2626, 2);
      }
      const fl = this.engine.getFloor();
      for (const e of fl.enemies) {
        if (e.hp > 0 && e.statuses.some((s) => s.kind === 'bleeding')) {
          const evis = this.enemyVisuals.get(e.id);
          if (evis && evis.root.visible) {
            this.spawnBurst(evis.root.position.x, 0.35, evis.root.position.z, 0xdc2626, 2);
          }
        }
      }
    }

    // Hero light & directional shadow frustum track hero smoothly
    const hPos = this.heroVisual.root.position;
    this.heroLight.position.set(hPos.x, 1.55, hPos.z);
    this.heroLight.intensity = 2.3 + Math.sin(this.elapsed * 7.5) * 0.15;
    this.dirLight.position.set(hPos.x + 12, 22, hPos.z + 10);
    this.dirLight.target.position.set(hPos.x, 0, hPos.z);

    // Smoothly scroll water & lava UVs
    this.textures.water.offset.set(this.elapsed * 0.08, this.elapsed * 0.05);
    this.textures.lava.offset.set(this.elapsed * 0.05, -this.elapsed * 0.04);

    // Smooth foreground wall cutaway interpolation
    if (this.wallInst && this.wallScales.length === this.wallCoords.length) {
      const floor = this.engine.getFloor();
      const camDirX = -Math.sin(this.camYaw);
      const camDirZ = -Math.cos(this.camYaw);
      let dirty = false;
      const wLerp = Math.min(1, dt * 10);
      for (let i = 0; i < this.wallCoords.length; i++) {
        const { x, y, idx } = this.wallCoords[i];
        const cell = floor.tiles[idx];
        if (!cell.explored && !this.hasExploredNeighbor(floor, x, y)) continue;
        const relX = x - hPos.x;
        const relZ = y - hPos.z;
        const inFront = relX * camDirX + relZ * camDirZ < -0.25 && Math.hypot(relX, relZ) < 4.5;
        const targetS = inFront ? 0.26 : 1.0;
        const curS = this.wallScales[i];
        if (Math.abs(targetS - curS) > 0.005) {
          const nextS = curS + (targetS - curS) * wLerp;
          this.wallScales[i] = nextS;
          this.tmpObj.position.set(x, (1.25 * nextS) / 2, y);
          this.tmpObj.scale.set(1, nextS, 1);
          this.tmpObj.updateMatrix();
          this.wallInst.setMatrixAt(i, this.tmpObj.matrix);
          dirty = true;
        }
      }
      if (dirty) this.wallInst.instanceMatrix.needsUpdate = true;
    }

    // Grounded rising embers strictly above visible wall torches
    for (const mote of this.ambientMotes) {
      const torch = this.torchLights[mote.torchIdx];
      const show = this.gfxQuality !== 'low' && Boolean(torch && torch.flame.visible);
      mote.mesh.visible = show;
      if (show && torch) {
        const life = (this.elapsed * mote.speed + mote.phase) % 1;
        mote.mesh.position.set(
          torch.x - 0.04 + mote.offX + Math.sin(this.elapsed * 3.5 + mote.phase) * 0.06,
          0.95 + life * 0.55,
          torch.y + mote.offZ + Math.cos(this.elapsed * 3.0 + mote.phase) * 0.06
        );
        mote.mesh.scale.setScalar(Math.max(0.1, 1 - life));
      }
    }

    // Melee crescent slash arcs
    for (let i = this.slashes.length - 1; i >= 0; i--) {
      const sl = this.slashes[i];
      sl.age += dt;
      if (sl.age >= sl.duration) {
        this.fxGroup.remove(sl.mesh);
        sl.mesh.geometry.dispose();
        this.slashes.splice(i, 1);
      } else {
        const prog = sl.age / sl.duration;
        sl.mesh.scale.setScalar(0.8 + prog * 0.65);
        (sl.mesh.material as THREE.MeshBasicMaterial).opacity = 1 - prog;
      }
    }

    // Flicker wall torches
    for (const t of this.torchLights) {
      const f = Math.sin(this.elapsed * 9 + t.phase) * 0.18 + Math.cos(this.elapsed * 15 + t.phase) * 0.08;
      t.light.intensity = t.baseIntensity + f;
      t.flame.scale.setScalar(1 + f * 0.35);
    }

    // Animate props (bobbing items, swaying grass, flickering fire, swirling poison mist)
    for (const child of this.propsGroup.children) {
      if (child.userData.bob !== undefined) {
        child.position.y = 0.05 + Math.sin(this.elapsed * 3.5 + child.userData.bob) * 0.06;
        child.rotation.y += dt * 1.4;
      } else if (child.userData.sway !== undefined) {
        child.rotation.z = Math.sin(this.elapsed * 2.4 + child.userData.sway) * 0.12;
      } else if (child.userData.flicker !== undefined) {
        child.scale.y = 0.85 + Math.sin(this.elapsed * 16 + child.userData.flicker) * 0.25;
      } else if (child.userData.poisonSwirl !== undefined) {
        child.rotation.y += dt * 0.55;
        for (const puff of child.children) {
          const ph = puff.userData.puffPhase ?? 0;
          const by = puff.userData.puffBaseY ?? 0.45;
          const bs = puff.userData.puffBaseScale ?? 0.65;
          puff.position.y = by + Math.sin(this.elapsed * 1.9 + ph) * 0.09;
          const sc = bs * (0.9 + Math.sin(this.elapsed * 1.4 + ph) * 0.14);
          puff.scale.set(sc, sc, 1);
        }
      } else if (child.userData.mimicBreathe !== undefined) {
        const ph = child.userData.mimicBreathe as number;
        const br = 1 + Math.sin(this.elapsed * 2.6 + ph) * 0.032;
        child.scale.set(1 / Math.sqrt(br), br, 1 / Math.sqrt(br));
      } else if (child.userData.secretDraft) {
        const sd = child.userData.secretDraft as { bx: number; bz: number; dx: number; dz: number; phase: number };
        const t = ((this.elapsed * 0.65 + sd.phase) % 1);
        child.position.set(
          sd.bx + sd.dx * t * 0.42 + Math.sin(this.elapsed * 3 + sd.phase) * 0.04,
          0.32 + t * 0.25,
          sd.bz + sd.dz * t * 0.42 + Math.cos(this.elapsed * 3 + sd.phase) * 0.04
        );
        const mat = (child as THREE.Mesh).material as THREE.MeshBasicMaterial;
        mat.opacity = Math.sin(t * Math.PI) * 0.36;
      }
    }

    // Projectiles
    for (let i = this.projectiles.length - 1; i >= 0; i--) {
      const p = this.projectiles[i];
      p.t += dt / p.duration;
      if (p.t >= 1) {
        this.fxGroup.remove(p.mesh);
        p.mesh.geometry.dispose();
        this.projectiles.splice(i, 1);
      } else {
        p.mesh.position.lerpVectors(p.from, p.to, p.t);
        p.mesh.position.y += Math.sin(p.t * Math.PI) * 0.65;
      }
    }

    // Particles
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const pt = this.particles[i];
      pt.age += dt;
      if (pt.age >= pt.life) {
        this.fxGroup.remove(pt.mesh);
        this.particles.splice(i, 1);
      } else {
        pt.vel.y -= 7.5 * dt;
        pt.mesh.position.addScaledVector(pt.vel, dt);
        pt.mesh.scale.setScalar(1 - pt.age / pt.life);
      }
    }

    // Fading floor hit splats (#2575)
    for (let i = this.floorSplats.length - 1; i >= 0; i--) {
      const sp = this.floorSplats[i];
      sp.age += rawDt;
      if (sp.age >= sp.life) {
        this.fxGroup.remove(sp.mesh);
        sp.mesh.geometry.dispose();
        (sp.mesh.material as THREE.Material).dispose();
        this.floorSplats.splice(i, 1);
      } else {
        const mat = sp.mesh.material as THREE.MeshBasicMaterial;
        mat.opacity = 0.55 * (1 - sp.age / sp.life);
      }
    }

    // Camera follow & isometric placement
    const desiredTarget = this.followHero
      ? new THREE.Vector3(hPos.x, 0, hPos.z)
      : new THREE.Vector3(hPos.x + this.panOffset.x, 0, hPos.z + this.panOffset.z);
    this.camTarget.lerp(desiredTarget, Math.min(1, dt * 8));

    let shakeX = 0;
    let shakeZ = 0;
    if (!this.reduceMotion) {
      if (this.trauma > 0) {
        this.trauma = Math.max(0, this.trauma - rawDt * 2.1);
        const mag = this.trauma * this.trauma * 0.42;
        shakeX += (Math.sin(this.elapsed * 58) + (Math.random() - 0.5)) * mag;
        shakeZ += (Math.cos(this.elapsed * 63) + (Math.random() - 0.5)) * mag;
      }
      if (this.shakeTime > 0) {
        this.shakeTime = Math.max(0, this.shakeTime - rawDt);
        shakeX += (Math.random() - 0.5) * this.shakeIntensity;
        shakeZ += (Math.random() - 0.5) * this.shakeIntensity;
      }
    }

    const camDist = 24;
    const camElev = 21;
    this.camera.position.set(
      this.camTarget.x + Math.sin(this.camYaw) * camDist + shakeX,
      camElev,
      this.camTarget.z + Math.cos(this.camYaw) * camDist + shakeZ
    );
    this.camera.lookAt(this.camTarget.x + shakeX, 0, this.camTarget.z + shakeZ);

    if (this.gfxQuality === 'high') {
      this.composer.render();
    } else {
      this.renderer.render(this.scene, this.camera);
    }

    // Project floating combat text to 2D screen coordinates
    if (this.callbacks.onFloatersUpdate && this.floaters.length > 0) {
      const w = this.container.clientWidth;
      const h = this.container.clientHeight;
      const projected: ProjectedFloater[] = [];
      for (let i = this.floaters.length - 1; i >= 0; i--) {
        const fl = this.floaters[i];
        fl.age += dt;
        if (fl.age >= fl.duration) {
          this.floaters.splice(i, 1);
          continue;
        }
        const v = new THREE.Vector3(fl.worldX, fl.worldY + fl.age * 0.9, fl.worldZ);
        v.project(this.camera);
        projected.push({
          id: fl.id,
          text: fl.text,
          color: fl.color,
          x: (v.x * 0.5 + 0.5) * w,
          y: (-v.y * 0.5 + 0.5) * h,
          opacity: Math.max(0, 1 - fl.age / fl.duration),
        });
      }
      this.callbacks.onFloatersUpdate(projected);
    } else if (this.callbacks.onFloatersUpdate && this.floaters.length === 0) {
      this.callbacks.onFloatersUpdate([]);
    }
  };

  public dispose(): void {
    cancelAnimationFrame(this.rafId);
    this.unsub?.();
    this.resizeObserver.disconnect();
    this.textures.dispose();
    this.renderer.dispose();
    if (this.renderer.domElement.parentElement === this.container) {
      this.container.removeChild(this.renderer.domElement);
    }
  }
}
