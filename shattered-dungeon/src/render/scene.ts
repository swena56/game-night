import { applyPose, type PoseOut, bossReleasePose, bossRisePose, bossWindupPose, RELEASE_SECONDS, RISE_SECONDS, updateBossAspect } from './bossPoses';
import { bossConditions } from '../core/bossScripts';
import { visibleMarks } from '../core/spectral';
import { bowDraw, poseBowString } from './bowString';
import { AttackSequence } from './attackSequence';
import { computeHitStopSec, planAttackPresentation, projectilePresentationDuration } from './combatPresentation';
import { animateProjectile, createFlightRibbonMesh, decorateProjectile, enchantTrailColor, positionProjectile, PROJECTILE_DURATION, projectileDurationForDistance, ProjectileMeshPool, TemporaryLightPool, trailRecipe, type ProjectileStyle } from './projectileFx';
import { createRollingKeg, poseKegRoll, startKegRoll, type KegRoll } from './kegRoll';
import { VisualImpactQueue } from './visualImpactQueue';
import { swayGrass } from './grassSway';
import { createGrassTuft, grassCovers, partGrass, swayInstancedGrass } from './grassTuft';
import { createChasmRims } from './chasmRims';
import { CHEST_GLINT_AT, CHEST_OPEN_DURATION, chestLidAngle, MIMIC_JAW_OPEN } from './chestModel';
import * as THREE from 'three';
import { THEME_META } from '../core/affixData';
import { AFTERGLOW_SEC, extinguish, newFireLife, stepFire, updateRemaining, type FireLife } from './fireLifecycle';
import { ContextRecoveryBanner, isIntegratedOrSoftwareGpu, isMobileGpu, probeGpuRenderer, shouldUseGpuTimer } from './mobileGpu';
import { AutoQualityGovernor } from './autoQuality';
import { GRAPHICS_PRESETS, resolveGraphicsSettings, sanitizeGraphicsOverrides, type GraphicsOverrides, type GraphicsQuality } from './graphicsQuality';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';
import { chebyshev, bresenhamLine, isOpaque, isPassable, shadowcastTiles, stopsProjectile } from '../core/fov';
import { TORCH_BAKE_RADIUS, TORCH_POOL_INTENSITY, bakeVisibleTorches, releaseHiddenTorchLights, standingFires, torchHeat, torchLightKey } from './torchLighting';
import { TileType, type DungeonFloor, type Item, type RegionId, type SimEvent, type StatusEffect } from '../core/types';
import type { ActionIntent, CoopHero, MapPing } from '../core/coopTypes';
import { REGION_META, getWeaponFamilyArt } from '../core/content';
import { inscriptionDef } from '../core/inscriptions';
import { itemRarity, rarityRank } from '../core/itemRarity';
import { weaponCategoryFromTemplate } from '../audio/combatFoley';
import type { AttackDescription } from '../audio/eventSounds';
import { computeEnemyTelegraphs, getEnemyIntent, type EnemyIntentKind } from '../core/ai';
import { effectiveStance, isGuttering, TORCH_DIM, torchFuel } from '../core/light';
import { torchFrame, type TorchFrameState } from './torchLighting';
import { weaponArtBlock, weaponArtTargets } from '../core/actions/heroActions';
import { willSurpriseAttack } from '../core/combat';
import { canAimAtKeg, visibleKegChain } from '../core/actions/barrels';
import { kickSetup, weaponArtMoment, type KickOutcome } from '../core/combatTactics';
import { weaponFamily } from '../core/loot';
import type { Enemy } from '../core/types';
import type { GameEngine } from '../core/engine';
import { createRegionTextures, type SewerTextureSet } from './textures';
import { borderStain, REGION_LOOK } from './regionLook';
import { createDropGateMesh, createVentMesh, createWatcherMesh, createWinchMesh, gateFacesNorth, RegionWorksLayer } from './regionWorks';
import { applyWetStone, createBankGeometry, createBankMaterial, createWaterMaterial, createWaterUniforms, lappingFoam, WADE_DEPTH, WATER_LEVEL } from './waterMaterial';
import { createWaterField, Shore, updateWaterField, type WaterField } from './waterField';
import { WaterDisturbances } from './waterDisturbance';
import { assignWaterPresets, standsInWater, WATER_PRESET_IDS, WATER_PRESETS, type WaterPreset } from './waterPresets';
import { inferredWaterDepth, observeWaterTiles, rememberedShoreline, rememberedWaterDepth } from './waterVisibility';
import { GpuTimer } from './gpuTimer';
import { patchPointLightMaterial, PointLightOcclusion } from './pointLightOcclusion';
import { composeLean } from './cameraComposition';
import { createVisionField, memoryTint, setVisionTargets, stepVisionField, type VisionField } from './visionField';
import { MetalReflections } from './environmentReflections';
import { applyModelLod, LOD_PIXELS, pixelsPerUnitAt } from './modelLod';
import { summarizeFrames, type BenchmarkResult } from './benchmark';
import { SOAK_HIDDEN_LAYER, soakHide } from './soakFlags';
import { estimateResourceMemory, renderTargetBytes, type ResourceMemoryEstimate } from './resourceMemory';
import { createWallOcclusion, updateWallOcclusion, type WallOcclusion } from './ambientOcclusion';
import { isOpaqueProp, isVisualWall, observeVisualTopology } from './visualTopology';
import { ICE_CRACKING } from '../core/elements';
import { drawnType, terrainSurface, validateTerrainMemory, type TerrainMemoryFloor, type TerrainMemorySnapshot } from './terrainMemory';
import { PARTICLE_CAP, ParticlePool, ambientMoteBudget } from './particles';
import { emitEffect } from './effects';
import { updateStatusMarks } from './statusVisuals';
import { visibleEffectEvent, visibleEffectFootprint, visibleEffectPath, visibleEffectTile } from './effectVisibility';
import { twoFingerDelta } from './touchGesture';
import { footprintDecal, glowTexture, sigilDecal, tileMark } from './decals';
import { createSocketMesh } from './setpieceModels';
import {
  BRAZIER_FIRE_Y, createBasinMesh, createBrazierMesh, createCrateMesh, createFungusMesh, createLedgeMesh, createMirrorMesh,
  createPillarMesh, createPuffShroomMesh, LEDGE_TOP,
} from './coverModels';
import { createDoorMesh, DOOR_SWING } from './doorModel';
import { bonesGeometry, chasmEdges, crackGeometry, createChasmEdges, createTrapMesh, fungusGlow, grateGeometry, mossGeometry, mushroomGeometry, paintedIron, paintedPlain, pipeGeometry, spikeRingGeometry } from './floorPieces';
import { breathNow, POWER_SOCKETS } from '../core/actions/setpieces';
import { createMerchantFigure, createPrisonerFigure, createQuestNpcMesh, createShopRugMesh, createShopStallMesh, createWoundedExplorerFigure, scaleNpcGlow, STALL_TOP } from './npcModels';
import { buildEnvironmentDetails, type DetailItem } from './environmentDetails';
import { hashSeed } from '../core/rng';
import { createCampFlame, createCampfireMesh, createStationMesh, createWeakWallMesh } from './stationModels';
import { createCamperFigure } from './npcModels';
import { createMeetingFigure, createSealMesh } from './secretModels';
import { meetingDef } from '../core/meetings';
import { createEchoFigure, createRemains, createSignMesh, createStrangeFocal, createVeiledMesh } from './discoveryModels';
import type { EchoFigure } from '../core/echoes';
import { isFrayed, signDef } from '../core/hiddenSigns';
import { buildRoomThemes, type RoomTheme, type ThemeEmitter, type ThemeGlow } from './roomThemes';
import { landmarkBodyTiles } from './worldProps';
import { landmarkDef } from '../core/worldPlaces';
import { GESTURE_TIME, backpedals, computeCombatContactCue, gesturePose, impactRecoil, summonRise, type CombatOutcomeKind, type GestureKind } from './animationCues';
import { buildGestureProp, createWardPane, poseGestureProp, wardEdges } from './gestureProps';
import { buildGroundDetail, FEATURE_GLOW } from './groundDetail';
import { beginCompactDraw, CompactInstancedMesh, endCompactDraw, instancesMoved, SLOT_HIDDEN } from './compactInstances';
import { ownShadowMaterial, splitInstancedShadowMaterials } from './instancedShadows';
import { drawInOnePass } from './singlePass';
import { merchantSpot } from '../core/merchantSpot';
import { ProgramKeeper, programKeepers } from './programKeeper';
import { beginDeath, poseDeath, type Fallen } from './deaths';
import { ShaderWarmup } from './shaderWarmup';
import { FloorSplats } from './floorSplats';
import { FramePacer } from './framePacer';
import { blendPose, foePose, foeReaction, foeWalk, goLimp, hasOwnAttack, poseJoints, REACTION_TIME, rebound, readiness, stepHold } from './foeJoints';
import { addCrystalSeams, createFloorStaticGeos, disposeMaterial, disposeObject, ownedTexture, type FloorStaticGeos } from './sceneResources';
export { disposeMaterial, ownedTexture } from './sceneResources';
import { bakeLavaLight, buildFissures, createLavaMask, createLavaMaterial, createLavaUniforms, updateLavaMask, type FissureItem } from './volcanic';
import { alphaFieldTexture, applyTileLightmap, clearTileLightmap, createTileLightmap, finishTileLightmap, mistAlpha, shoreAlpha, writeTileLight, type TileLightmap } from './tileBlend';
import {
  attackPose,
  bodyMaterial,
  deathLanding,
  deathProfile,
  downedIdlePose,
  enemyMove,
  gaitAmount,
  guardReaction,
  heroMove,
  heroWalkSpeed,
  impactLook,
  MOVE_TIMING,
  statusLabel,
  stepMotion,
  turnToward,
  walkingLegPose,
  type AttackMove,
  type BodyMaterial,
  type Motion,
  moodFor,
  moodPose,
  type ActorMood,
} from './combatAnim';

/** Pool slots kept for persistent motes: 18 torch embers + up to 26 region motes. */
const STATIC_MOTES = 44;
/** How long one frame may spend on props that were not there before, and those that never wait for the next one. */
const PROP_BUDGET_MS = 10;
const URGENT_PROPS = new Set(['fire', 'gas', 'steam', 'trap', 'vent', 'oil', 'breath', 'flare']);
import {
  createAlchemyPotMesh,
  POT_BREW,
  createBarricadeMesh,
  createBarrelMesh,
  createBookshelfMesh,
  createChestMesh,
  createCrystalMesh,
  createEnemyModel,
  foeShapeReady,
  prepareFoeShape,
  positionWardenAura,
  createGroundItemMesh,
  createHeroModel,
  deriveHeroGearFlags,
  smallGearSig,
  createIronBarsMesh,
  createLeverMesh,
  createSluiceValveMesh,
  createPoisonCloudMesh,
  createSteamCloudMesh,
  createIceSheetMesh,
  createOilSlickMesh,
  createFlareMesh,
  createVigilCandleMesh,
  createSpectralMarkMesh,
  figmentTexture,
  createPressurePlateMesh,
  createPushBlockMesh,
  createPylonMesh,
  createShrineMesh,
  createSconceMesh,
  createInscriptionMesh,
  createWaysideMesh,
  createSlashArcMesh,
  createStairsMesh,
  stairsDownTreadY,
  tintPerilousStairs,
  createBridgeMesh,
  createStatueMesh,
  createVaultGateMesh,
  createRuneSealMesh,
  Ease,
  getAlertSpriteTexture,
  getIntentPipTexture,
  type IntentPipKind,
  enemyBarLook,
  type ActorVisual,
  type AttackStyle,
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
  /** text size multiplier: big hits and crits read bigger */
  scale: number;
  /** sideways drift so numbers landing on one tile in the same turn don't stack */
  drift: number;
  /** px pushed down: wide lines (level-up, XP, statuses) on a busy tile stack in rows instead of overprinting */
  lift: number;
  /** what the number means, for its look (App.tsx spd-floater-<kind>) */
  kind?: FloaterKind;
}

/** Floating text kinds: each reads differently at a glance (colour, outline, weight, motion). */
export type FloaterKind = 'hit' | 'hurt' | 'crit' | 'heal' | 'poison' | 'burn' | 'bleed' | 'block' | 'miss' | 'magic' | 'level' | 'info';

export interface ProjectedFloater {
  id: number;
  text: string;
  color: string;
  x: number;
  y: number;
  opacity: number;
  scale: number;
  kind?: FloaterKind;
}

interface ProjectileAnim {
  mesh: THREE.Mesh;
  from: THREE.Vector3;
  to: THREE.Vector3;
  t: number;
  duration: number;
  color: number;
  trailAccum: number;
  style?: ProjectileStyle;
  /** a pool of light on the floor under a spell shot, following it */
  glow?: THREE.Mesh;
  /** optional dynamic point light illuminating walls/floors along the flight */
  light?: THREE.PointLight | null;
}

interface TransientFx {
  mesh: THREE.Object3D;
  age: number;
  life: number;
  kind: 'pillar' | 'ring' | 'beam' | 'cone' | 'patch' | 'rune' | 'glow' | 'embers' | 'figment' | 'echo';
  /** echo: the tiles it walks through, and how it carries itself */
  path?: { x: number; y: number }[];
  pose?: EchoFigure['pose'];
  /** rune: turns per second (negative = the other way) */
  spin?: number;
  /** rune / glow: peak opacity, and scale at start and end */
  peak?: number;
  grow?: [number, number];
  /** embers: colour, and how many are still to rise */
  color?: number;
  left?: number;
}

interface RegionParticle {
  slot: number;
  offX: number;
  offZ: number;
  y: number;
  speed: number;
  phase: number;
}

interface SlashAnim {
  mesh: THREE.Mesh;
  age: number;
  duration: number;
  alpha?: number;
  sweepBaseZ?: number;
  sweepZ?: number;
}

interface AmbientMote {
  slot: number;
  torchIdx: number;
  offX: number;
  offZ: number;
  speed: number;
  phase: number;
}

export { sanitizeCameraSnapshot, type CameraSnapshot } from './cameraSnapshot';
import { clampZoom, sanitizeCameraSnapshot, type CameraSnapshot } from './cameraSnapshot';
import { frameAll, roomAt, roomPoints } from './roomView';

export interface RendererCallbacks {
  onTileClick: (x: number, y: number) => void;
  /** A tap that fell outside the map, so on no tile at all. */
  onTapNowhere?: () => void;
  onTileHover: (x: number, y: number) => void;
  onFloatersUpdate?: (floaters: ProjectedFloater[]) => void;
  /** A quiet moment: get something outside the scene ready for later (the floor below, the backpack). True if it did. */
  onQuiet?: () => boolean;
  /** Auto graphics changed the preset (only while setAutoQuality(true)); direction says which way. */
  onAutoQualityChange?: (quality: GraphicsQuality, avgFps: number, direction: 'down' | 'up') => void;
  /** The GPU dropped the WebGL context (app switch, GPU reset) and later gave it back (#2588 item 4). */
  onContextLost?: () => void;
  onContextRestored?: () => void;
  /** Frames kept failing and the renderer rebuilt its scene in place; `quality` is set when it also lowered graphics. */
  onRenderRecover?: (quality?: GraphicsQuality) => void;
  /** The renderer can't recover on its own (frames still failing after a rebuild, or the GPU never gave the
   * context back): it has stopped drawing and the host should dispose it and build a fresh one. */
  onRenderCrash?: (err: unknown) => void;
  /** A one-shot environmental sound from a place in view (a drip landing): stereo pan and 0..1 loudness by distance. */
  onAmbientCue?: (kind: 'drip' | 'splash' | 'bubble', pan: number, vol: number) => void;
  /** Optional startup quality/overrides so low-end/mobile devices never compile a throwaway High pass first. */
  initialQuality?: GraphicsQuality;
  initialOverrides?: GraphicsOverrides;
  /** What the hero can hear around them, a few times a second: torch crackle, water, the room's purpose. */
  onAmbientField?: (field: AmbientField) => void;
}

export interface AmbientField {
  /** 0..1 closeness of the nearest burning torch or brazier in view, and its pan */
  torch: number;
  torchPan: number;
  /** 0..1 how much open water is in view nearby */
  water: number;
  /** the purpose of the room the hero stands in ('plain' in corridors) */
  theme: RoomTheme;
  /** 0..1 how open the space around the hero is (corridor ≈ 0, a great hall ≈ 1): footsteps echo more */
  space: number;
  /** a found landmark within hearing: its sound kind, closeness 0..1 and pan */
  landmark?: string;
  landmarkNear?: number;
  landmarkPan?: number;
}

/** Which intents get a board pip. Sleep, hunt and wander already have marks (zZ, "!") or need none. */
function pipKindFor(kind: EnemyIntentKind): IntentPipKind | null {
  switch (kind) {
    case 'melee': case 'ranged': case 'charge': case 'pull': case 'recover': case 'stunned': case 'flee':
      return kind;
    case 'windup':
      return 'charge'; // a foe's signature move winding up reads like any other charge
    default:
      return null;
  }
}

export class DungeonRenderer {
  private container: HTMLElement;
  private engine: GameEngine;
  private callbacks: RendererCallbacks;

  private renderer: THREE.WebGLRenderer;
  private composer: EffectComposer;
  private composerTarget: THREE.WebGLRenderTarget;
  private bloomPass: UnrealBloomPass;
  private outputPass!: OutputPass;
  /** Kicked kegs under way. The keg itself already stands where it will stop, out of sight until the roll gets there. */
  private kegRolls: (KegRoll & { mesh: THREE.Group; key: string })[] = [];
  private doorSwingAnims = new Map<string, { age: number; duration: number; opening: boolean }>();
  /** Chest lids swinging open, by tile "x,y"; the glints spill out once the lid has cracked (glinted). */
  private chestOpenAnims = new Map<string, { age: number; speed: number; glinted: boolean }>();
  private fpsSampleFrames = 0;
  private fpsSampleTime = 0;
  private fpsAutoChecked = false;
  /** Auto graphics (phase 6 §3): null when the player picked a preset themselves. */
  private autoGov: AutoQualityGovernor | null = null;
  private autoHold = false;
  private lastFrameBusy = false;
  private isSoftwareRenderer = false;
  private contextLossCount = 0;
  private scene: THREE.Scene;
  private camera: THREE.OrthographicCamera;
  private textures: SewerTextureSet;
  private staticFloorGeos: FloorStaticGeos | null = null;

  // Groups
  private worldGroup = new THREE.Group();
  private works = new RegionWorksLayer();
  /** The next region's stone showing through near the stairs to it. */
  private stain: ReturnType<typeof borderStain> = null;
  /** Gates on their way down: tile key, seconds since. */
  private gateFalls = new Map<string, number>();
  private propsGroup = new THREE.Group();
  private actorsGroup = new THREE.Group();
  private fxGroup = new THREE.Group();
  private overlayGroup = new THREE.Group();
  private coopGroup = new THREE.Group();
  /** Phase 6 Relic Rush: relics on the ground and extraction gates (rebuilt with the overlay, spun in the loop). */
  private matchGroup = new THREE.Group();
  private matchSpin: THREE.Object3D[] = [];
  /** The Last Flame: a shroud over the dark tiles and a pulsing red film over the soon-dark ones. */
  private flameGroup = new THREE.Group();
  private flameKey = '';
  private flameWarn: THREE.InstancedMesh | null = null;
  private allyVisuals = new Map<string, ActorVisual>();

  // Instanced geometry for walls, floors, water & lava
  private wallInst: CompactInstancedMesh | null = null;
  private wallPillarInst: CompactInstancedMesh | null = null;
  /** A cap stone on each pillar, wider than the shaft, so pillar tops read as finished. */
  private wallPillarCapInst: CompactInstancedMesh | null = null;
  private wallPillarCoords: { x: number; y: number; wx: number; wz: number; idx: number; top: number }[] = [];
  private wallNicheInst: CompactInstancedMesh | null = null;
  private wallNicheCoords: { x: number; y: number; wx: number; wz: number; idx: number; rotY: number }[] = [];
  private floorInsts: CompactInstancedMesh[] = [];
  private floorBuckets: Array<Array<{ x: number; y: number; idx: number; rot: number; tint: number }>> = [];
  private waterInst: CompactInstancedMesh | null = null;
  /** Rings on the water, and everything the water, its banks and the wet stone beside it share (waterMaterial.ts). */
  private readonly waterRings = new WaterDisturbances();
  private readonly waterUniforms = createWaterUniforms(this.waterRings.uniforms);
  /** Distance to the banks this viewer knows of, and the preset of each pool. */
  private waterField: WaterField | null = null;
  private waterPresets: Uint8Array = new Uint8Array(0);
  /** Props that may turn out to stand in a pool: they get a water tile (after waterCoords in the mesh) instead of a slab. */
  private wadingPropCoords: { x: number; y: number; idx: number }[] = [];
  private inPool = new Uint8Array(0);
  /** Rough stone kerbs along every known edge of a pool. */
  private bankInst: THREE.InstancedMesh | null = null;
  private bankCoords: { idx: number; neighbour: number; m: THREE.Matrix4 }[] = [];
  private readonly metalReflections = new MetalReflections();
  /** Projected-size model LOD: threshold in device pixels (0 = full detail), refreshed four times a second. */
  private lodPixels = 0;
  private lodTimer = 0;
  private lodCulled = 0;
  private readonly lodPoint = new THREE.Vector3();
  private readonly lodBuffer = new THREE.Vector2();
  private memoryEstimate: (ResourceMemoryEstimate & { targetBytes: number; at: number }) | null = null;
  private gpuTimer: GpuTimer | null = null;
  private lightOcclusion!: PointLightOcclusion;
  /** Phase 7: floor/water light (fog of war, torch pools, light leak) as a smooth per-tile lightmap, not stepped instance colours. */
  private tileLight: TileLightmap | null = null;
  /** Sight + memory as one smooth per-tile field every lit material reads (visionField.ts); null = old instance-colour fog. */
  private vision: VisionField | null = null;
  private visionInstant = true;
  private wallOcclusion: WallOcclusion | null = null;
  private wallOcclusionUniforms = { uWallOcclusion: { value: null as THREE.Texture | null }, uWallOcclusionStrength: { value: 0.42 } };
  private tileLightUniforms = { uTileLight: { value: null as THREE.Texture | null }, uTileSize: { value: new THREE.Vector2(1, 1) } };
  private albedo = new THREE.Color();
  private lavaInst: CompactInstancedMesh | null = null;
  /** Volcanic floors: shared magma shader uniforms, the known-lava bank mask and warm light it throws (render/volcanic.ts). */
  private readonly lavaUniforms = createLavaUniforms();
  private lavaMask: { data: Uint8Array; texture: THREE.DataTexture } | null = null;
  private lavaBake: Float32Array = new Float32Array(0);
  private lavaTint = new THREE.Color(0xff8a3c);
  /** Known feature-glow tiles the current bake was made from (-1 = not baked yet). */
  private featureGlowKnown = -1;
  /** Branching fissures around the lava banks; their molten cores breathe with `fissurePulse`. */
  private fissures: { inst: THREE.InstancedMesh; items: FissureItem[]; placed?: Uint8Array; tint?: Float32Array } | null = null;
  private readonly fissurePulse = { value: 1 };
  private lavaEmberTimer = 0;
  /** Shore strips (#2584 item 9): foam on water, a charred rim on lava, along every edge that meets dry ground. */
  private shoreInst: THREE.InstancedMesh | null = null;
  private shoreCoords: { idx: number; neighbour: number; lava: boolean; m: THREE.Matrix4; remembered: boolean }[] = [];
  private waterDepthSeen = new Float32Array(0);
  private waterTileMemory = new Uint8Array(0);
  private visualTopology = new Uint8Array(0);
  /** Last observed terrain, encoded as type + 1; zero means unknown to this viewer. */
  private visualTileTypes = new Uint8Array(0);
  private builtTerrainMask = new Uint8Array(0);
  private visualViewerId = '';
  private terrainMemory = new Map<number, TerrainMemoryFloor>();
  private soloTerrainMemory = true;
  private visualFloor: Omit<TerrainMemoryFloor, 'types'> | null = null;
  private shoreTex: THREE.Texture | null = null;
  private hiddenMatrix = new THREE.Matrix4().makeScale(0.0001, 0.0001, 0.0001).setPosition(0, -10, 0);
  /** h: weathered wall height; tint: per-block stone tone (damp walls darker); crumb: a broken-down wall top. */
  /** cw/cd/cox/coz: capstone size and offset, overhanging only the sides that face open floor (phase 7: no z-fighting). */
  private wallCoords: { x: number; y: number; idx: number; h: number; tint: number; crumb: boolean; cw: number; cd: number; cox: number; coz: number }[] = [];
  /** Capstone coping along every wall top (a beveled ledge with a shadow line), displaced on crumbled walls. */
  private wallCapInst: CompactInstancedMesh | null = null;
  private wallScales: Float32Array = new Float32Array(0);
  private wallCutawayKey = '';
  private wallCutawaySettled = false;
  private readonly desiredTargetTmp = new THREE.Vector3();
  private readonly perspTargetTmp = new THREE.Vector3();
  private readonly perspDirTmp = new THREE.Vector3();
  private readonly litSpanTmp = new THREE.Vector3();
  private readonly composeSolidSet = new Set([TileType.Wall, TileType.DoorSecret, TileType.Chasm]);
  private readonly composeDoorSet = new Set([TileType.DoorOpen]);
  private floorCoords: { x: number; y: number; idx: number }[] = [];
  private waterCoords: { x: number; y: number; idx: number }[] = [];
  private lavaCoords: { x: number; y: number; idx: number }[] = [];

  /** Localized floor-hugging mist patches over damp water, room corners, and distant corridors. */
  private mistInst: CompactInstancedMesh | null = null;
  private mistTex: THREE.Texture | null = null;
  private mistPatches: { x: number; z: number; idx: number; scale: number; phase: number; speed: number; baseY: number; damp: boolean }[] = [];
  private mistHadVisible = false;
  /** Crystal / pylon tiles collected once per floor so updateTileVisibility avoids scanning the full grid. */
  private glowFeatureCoords: { x: number; y: number; idx: number }[] = [];
  /** Dirty-driven shadow map updates: static walls/props cast shadows, actors use contact discs. */
  private shadowDirty = true;
  private shadowLastR = NaN;
  private shadowLastU = NaN;
  private readonly shadowTmp = new THREE.Vector3();
  private readonly shadowSnappedTmp = new THREE.Vector3();
  /** Skip full-scene drawInOnePass traversal unless scene groups actually gained children. */
  private singlePassDirty = true;
  private lastSceneCounts = [-1, -1, -1, -1];
  /** Global allowance keeps many burning tiles from emitting unbounded ambient smoke. */
  private fireSmokeAllowance = 0;
  private fireEmberAllowance = 0;
  /** Fires mid-transition (catching, dying down) this frame: the loop stays at full rate so the fades are smooth. */
  private fireTransitions = 0;
  /** Burning or dying fire tiles this frame, for their halos (x, z, glow 0..1, size). */
  private fireHalos: { x: number; z: number; k: number; s: number }[] = [];
  /** Tiles a seen fire burnt out on this floor: a faint scorch mark stays (cosmetic; never a hazard). */
  private scorchTiles = new Set<string>();
  private fireHaloCol = new THREE.Color(0xff7a2a).multiplyScalar(0.5);
  /** Region floor/wall storytelling instanced props gated by tile exploration so nothing floats in unexplored darkness. */
  /** placed: per instance, 0 = not written yet, 1 = hidden, 2 = shown; tint: the brightness its colour was written at. */
  private decorInsts: { inst: THREE.InstancedMesh; items: DetailItem[]; placed?: Uint8Array; tint?: Float32Array }[] = [];
  /** 1 where a wall is cut away in front of the hero this turn: props hung on it hide with it. */
  private wallCutNow = new Uint8Array(0);
  /** Room purposes on this floor (room id → theme) and what they give off: candle/brazier halos, drips, dust, motes. */
  private roomThemes = new Map<number, RoomTheme>();
  /** Statue tiles a landmark draws itself (their stock statue mesh is skipped). */
  private landmarkBody = new Set<number>();
  private themeGlows: ThemeGlow[] = [];
  private themeEmitters: (ThemeEmitter & { next: number })[] = [];
  /** Pooled expanding rings for drips landing and water stirring (cosmetic only). */
  private ripples: { mesh: THREE.Mesh; age: number; life: number; max: number }[] = [];
  private rippleTimer = 0;
  /** Where the ambience is coming from, refreshed a few times a second for the soundscape. */
  private ambientTimer = 0;
  private pendingDrips: { x: number; z: number; at: number }[] = [];
  private tmpV3 = new THREE.Vector3();

  // Dynamic lights
  private hemiLight: THREE.HemisphereLight;
  private dirLight: THREE.DirectionalLight;
  private rimLight: THREE.DirectionalLight;
  private heroLight: THREE.PointLight;
  /** Eased 0..1 share of the hero's torchlight for the current stance (phase 2). */
  private torchGlow = 1;
  /** Torch burn-out state (torchLighting.ts torchFrame): sputter timeline, ember/smoke timers, who it belongs to. */
  private torchState: TorchFrameState = { glow: 1, outTimer: 0, wasOut: false, emberAcc: 0, smokeAcc: 0, heroId: '' };
  /** Region ambient as built; the cool dark fill is mixed in from these each frame. */
  private hemiBase = { sky: new THREE.Color(0x8d9aa6), ground: new THREE.Color(0x352e27), intensity: 0.92 };
  private static readonly DARK_SKY = new THREE.Color(0x4d6aa8);
  private static readonly DARK_GROUND = new THREE.Color(0x1b2233);
  private static readonly TORCH_WARM = new THREE.Color(0xff9430);
  private static readonly TORCH_EMBER = new THREE.Color(0xff5418);
  private static readonly LEVEL_GOLD = new THREE.Color(0xffd27a);
  private static readonly BOUNCE_WARM = new THREE.Color(0xd8834a);
  private static readonly BOUNCE_COOL = new THREE.Color(0x7f97cc);
  /** Torchlight reflected off the flagstones: a low, soft warm fill that lifts wall bases and undersides near the hero. */
  private bounceLight: THREE.PointLight;
  private static readonly HERO_LIGHT_RANGE = 9.5;
  private static readonly HERO_LIGHT_OFFSET = 0.72;
  /** Every torch on the floor (flame + sconce/stick); `lit` is the set of tiles its light reaches without passing a wall. */
  private torchLights: { x: number; y: number; stick: THREE.Object3D; flame: THREE.Object3D; phase: number; lit: Set<number> }[] = [];
  private torchPool: { light: THREE.PointLight; torch: number; level: number }[] = [];
  private torchPoolTimer = 0;
  private torchWanted = new Set<number>();
  /** Baked warm torch light per tile (0..1), from a wall-stopping flood around each torch (#2584 item 3). */
  private torchBake: Float32Array = new Float32Array(0);
  // Additive glow halos that work on every preset (#2584 item 5): one Points draw call, radial falloff in the shader.
  private glowGeo = new THREE.BufferGeometry();
  private glowPoints: THREE.Points;
  private glowMat: THREE.ShaderMaterial;
  private glowStatic: { x: number; y: number; z: number; c: THREE.Color; size: number; flick: number }[] = [];
  private static readonly GLOW_CAP = 600;
  private builtRegion: RegionId = 'sewers';

  // Actor visuals
  private heroVisual: ActorVisual;
  private enemyVisuals = new Map<string, ActorVisual>();
  private actorPositions = new Map<string, Motion>();

  // Overlay markers
  private hoverMarker: THREE.Mesh;
  private hoverTarget!: THREE.Mesh;
  private hoverTile: { x: number; y: number } | null = null;
  /** Aiming a throw / wand / weapon art / kick: eligible foes get a sigil, a line shows where it will land. */
  private targeting: AimSpec | null = null;
  private aimRivals: { x: number; y: number }[] = [];
  private targetingGroup = new THREE.Group();
  private aimGroup = new THREE.Group();
  private aimKey = '';
  private lastHoverSig = '';
  /** The last press was a finger's. */
  private byTouch = false;
  private hadProjectedFloaters = false;
  private pathMarkers: THREE.Mesh[] = [];
  private previewPath: { x: number; y: number }[] = [];
  private previewPathSig = '';
  private previewStepInst: THREE.InstancedMesh | null = null;
  private previewDestMesh: THREE.Mesh | null = null;
  private readonly previewStepGeo = new THREE.CircleGeometry(0.05, 10);
  private readonly previewStepMat = new THREE.MeshBasicMaterial({ color: 0xead9b0, transparent: true, opacity: 0.4, depthWrite: false });
  private telegraphGroup = new THREE.Group();
  private telegraphMeshes: { mesh: THREE.Mesh; baseOpacity: number; speed: number; phase: number }[] = [];

  // Camera state
  private frustumSize = 11.5;
  /** Close 3/4 view uses a true perspective camera (#2584 item 6); the orthographic one stays for the other modes. */
  private persp = new THREE.PerspectiveCamera(38, 1, 0.1, 300);
  /** Holds the last material of each compiled shader so floor rebuilds reuse programs instead of relinking them. */
  private programKeeper: ProgramKeeper;
  private shaderWarmup: ShaderWarmup;
  private renderPass: RenderPass | null = null;
  private litSpanTick = 0;
  private get viewCam(): THREE.Camera {
    return this.camMode === 'close' && !this.photoMode ? this.persp : this.camera;
  }
  // Camera modes (#2584 item 6): pitch = elevation angle of the view; the close view also frames tighter
  private static readonly CAM_MODES = {
    classic: { pitch: Math.atan2(21, 24), zoom: 1 },
    topdown: { pitch: 1.4, zoom: 1.08 },
    close: { pitch: 0.5, zoom: 0.68 },
  } as const;
  private camPitch = Math.atan2(21, 24);
  private camPitchTarget = Math.atan2(21, 24);
  private camModeZoom = 1;
  private camModeZoomTarget = 1;
  private photoMode = false;
  private hudInsetTop = 0;
  private hudInsetBottom = 0;
  private camYaw = Math.PI / 4;
  private targetYaw = Math.PI / 4;
  private camTarget = new THREE.Vector3();
  private panOffset = new THREE.Vector3();
  private followHero = true;
  /** level-up flare of the hero's light, 1 → 0 over 1.6 s */
  private levelGlow = 0;
  /** Camera composition lean (cameraComposition.ts): the goal for this turn and the eased value in use. */
  private composeGoal = new THREE.Vector3();
  private composeNow = new THREE.Vector3();
  private composeKey = '';
  /** World building: a newly seen landmark holds the camera's lean for a moment (world tiles, elapsed seconds). */
  private landmarkBeat: { x: number; z: number; until: number } | null = null;
  /** Uncapped seconds since the previous frame (camera catch-up on slow frames). */
  private lastFrameSec = 0;
  private shakeTime = 0;
  private shakeIntensity = 0;
  private trauma = 0;
  private hitStopTime = 0;
  private reduceMotion = false;
  private combatShake = true;
  private combatHitStop = true;
  private combatParticles = true;
  private combatFlashes = true;
  private combatParticleIntensity = 1;

  // Input / Raycasting
  private raycaster = new THREE.Raycaster();
  private pointer = new THREE.Vector2();
  private groundPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
  private dragging: 'none' | 'rotate' | 'pan' = 'none';
  private dragStart = { x: 0, y: 0 };
  private dragMoved = false;
  private activeTouches = new Map<number, { x: number; y: number }>();
  private wasPinching = false;
  /** Midpoint drift of the current two-finger gesture; it only pans (and stops following the hero) past a threshold. */
  private pinchDrift = { x: 0, y: 0 };
  private pinchPanning = false;
  /** Twist of the current two-finger gesture (#2769); it only turns the view once past TWIST_START. */
  private pinchTwist = 0;
  private pinchTwisting = false;
  private gfxQuality: GraphicsQuality = 'high';
  private graphicsOverrides: GraphicsOverrides = {};
  private effectiveGraphicsKey = '';
  private particleQuality: GraphicsQuality = 'high';
  private textureDetail: 'shared' | 'detailed' = 'detailed';
  private atmosphereEnabled = true;
  private postEnabled = true;

  // Animations & FX
  private projectiles: ProjectileAnim[] = [];
  private projectilePool = new ProjectileMeshPool();
  private lightPool!: TemporaryLightPool;
  /** One pooled particle system for bursts, drips, trails, embers and region motes (#2584 item 10). */
  private pool!: ParticlePool;
  private emberHex = 0xffb347;
  private emberCol = new THREE.Color();
  private emberTint = new THREE.Color();
  private regionMote = { region: '' as string, color: 0xcbd5e1, size: 0.044, alpha: 0.3 };
  private slashes: SlashAnim[] = [];
  private transientFx: TransientFx[] = [];
  private regionParticles: RegionParticle[] = [];
  private readonly floorSplats = new FloorSplats();
  private dyingActors: { root: THREE.Group; fall: Fallen; age: number; duration: number; dust: boolean }[] = [];
  /** Ward flare when the hero's magical shield turns a blow (decays in the loop). */
  private shieldFlare = 0;
  private shieldFade = 0;
  private bleedDripAccum = 0;
  private heroDeathProgress = 0;
  private heroEquipSig = '';
  private regionSweepTimer = 0;
  private regionSweepYawBase = Math.PI / 4;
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
  /** Foes already on this floor, so a new one can be shown arriving. */
  private knownFoes = new Set<string>();
  /** Creatures on this floor that nobody has seen yet, and so have no model. */
  private readonly unseenFoes = new Map<string, Enemy>();
  private lastEventAt = 0;
  private lastPreparedAt = 0;
  /** A floor was built and has not been drawn yet, and whether its tiles need another look after that. */
  private justArrived = false;
  private tilesDue = false;
  /** Something has changed that the next frame should show before anything is added to it. */
  private showFirst = false;
  private knownDepth = -1;
  private builtFloorSeed: number | null = null;
  private snapAlliesOnNextOverlay = false;
  private builtHeroClass = '';
  private resizeObserver: ResizeObserver;

  private readonly tmpObj = new THREE.Object3D();
  private readonly tmpColor = new THREE.Color();

  constructor(container: HTMLElement, engine: GameEngine, callbacks: RendererCallbacks) {
    this.container = container;
    this.engine = engine;
    this.callbacks = callbacks;

    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x0d131a);
    // Camera-calibrated linear depth fog (updated per-frame to camera distance so active rooms never dim!)
    this.scene.fog = new THREE.Fog(0x0f1720, 38, 62);

    const w = Math.max(1, container.clientWidth);
    const h = Math.max(1, container.clientHeight);
    const aspect = w / h;
    this.frustumSize = this.defaultFrustumFor(w, h);
    this.camera = new THREE.OrthographicCamera(
      (-this.frustumSize * aspect) / 2,
      (this.frustumSize * aspect) / 2,
      this.frustumSize / 2,
      -this.frustumSize / 2,
      0.1,
      120
    );

    const mobileGpu = isMobileGpu();
    const skipGpuProbe = mobileGpu || callbacks.initialQuality === 'low';
    const probedGpu = skipGpuProbe ? '' : probeGpuRenderer();
    const lowPowerGpu = skipGpuProbe || isIntegratedOrSoftwareGpu(probedGpu);
    this.renderer = new THREE.WebGLRenderer({ antialias: !lowPowerGpu, powerPreference: 'high-performance' });
    // asking the driver for its complaints after each new shader waits for it to finish; only a developer reads them
    this.renderer.debug.checkShaderErrors = import.meta.env?.DEV === true;
    this.lightOcclusion = new PointLightOcclusion(this.renderer, this.scene, (material) => this.metalReflections.apply(material));
    this.programKeeper = new ProgramKeeper(this.renderer);
    programKeepers.add(this.programKeeper);
    this.shaderWarmup = new ShaderWarmup(this.renderer, (material) => {
      this.metalReflections.apply(material);
      patchPointLightMaterial(material, this.renderer, this.scene);
    });
    try { this.gpuName(); } catch { /* reported as '' */ }
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, mobileGpu ? 1 : 2));
    this.renderer.setSize(w, h);
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.autoUpdate = false;
    this.renderer.shadowMap.type = lowPowerGpu ? THREE.PCFShadowMap : THREE.PCFSoftShadowMap;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.18;
    this.renderer.info.autoReset = false; // count a whole frame (bloom passes included) for the perf panel
    // Survive a lost WebGL context (#2588 item 4): without preventDefault the browser never gives it back and the
    // view stays black until a reload. On restore three.js re-creates its GL state; we rebuild the floor and props.
    this.renderer.domElement.addEventListener('webglcontextlost', this.onContextLost, false);
    this.renderer.domElement.addEventListener('webglcontextrestored', this.onContextRestored, false);
    container.appendChild(this.renderer.domElement);

    // Selective post-processing bloom with MSAA render target (#2582 item 2) so edges stay smooth
    const gl = this.renderer.getContext();
    const maxSamples = this.renderer.capabilities.isWebGL2
      ? Math.min(4, Number(gl.getParameter((gl as WebGL2RenderingContext).MAX_SAMPLES)) || 0)
      : 0;
    const dbgInfo = gl.getExtension('WEBGL_debug_renderer_info');
    const rendererStr = String(
      (dbgInfo ? gl.getParameter(dbgInfo.UNMASKED_RENDERER_WEBGL) : gl.getParameter(gl.RENDERER)) || ''
    );
    const isSoftware = /SwiftShader|llvmpipe|Software/i.test(rendererStr);
    this.isSoftwareRenderer = isSoftware;
    this.gpuTimer = this.renderer.capabilities.isWebGL2
      ? new GpuTimer(gl as WebGL2RenderingContext, shouldUseGpuTimer(mobileGpu, rendererStr))
      : null;

    const initQuality: GraphicsQuality = isSoftware ? 'low' : (callbacks.initialQuality ?? 'high');
    const initOverrides = isSoftware ? {} : sanitizeGraphicsOverrides(callbacks.initialOverrides ?? {});
    const initSettings = resolveGraphicsSettings(initQuality, initOverrides, {
      pixelRatio: window.devicePixelRatio || 1,
      mobile: mobileGpu,
      software: isSoftware,
      maxSamples,
    });
    this.gfxQuality = initQuality;
    this.graphicsOverrides = initOverrides;
    this.effectiveGraphicsKey = JSON.stringify([initQuality, initSettings]);
    this.particleQuality = initSettings.particleQuality;
    this.textureDetail = initSettings.textureDetail;
    this.atmosphereEnabled = initSettings.atmosphere;
    this.metalReflections.enabled = initSettings.reflections;
    this.lodPixels = initSettings.modelDetail === 'full' ? 0 : LOD_PIXELS[initQuality];
    this.postEnabled = initSettings.postProcessing;
    this.waterUniforms.uWaterReflection.value = initSettings.reflections ? 1 : 0;
    this.waterUniforms.uWaterDetail.value = initQuality === 'low' ? 0 : initQuality === 'medium' ? 1 : 2;
    this.lavaUniforms.uLavaDetail.value = initQuality === 'low' ? 0 : initQuality === 'medium' ? 1 : 2;
    this.wallOcclusionUniforms.uWallOcclusionStrength.value = initSettings.ambientOcclusion ? 0.42 : 0;
    this.renderer.setPixelRatio(initSettings.pixelRatio);
    this.renderer.shadowMap.enabled = initSettings.shadowSize > 0;

    // Keep post render targets 1x1 dormant while post-processing is off so phones avoid HalfFloat FBO resize churn.
    const rtW = this.postEnabled ? w : 1;
    const rtH = this.postEnabled ? h : 1;
    this.composerTarget = new THREE.WebGLRenderTarget(rtW, rtH, {
      samples: this.postEnabled ? initSettings.postSamples : 0,
    });
    this.bloomPass = new UnrealBloomPass(new THREE.Vector2(rtW, rtH), 0.16, 0.24, 0.88);
    this.composer = this.buildComposer(this.composerTarget);

    this.textures = createRegionTextures('sewers');

    // Dramatic dark-fantasy lighting rig: cool desaturated environmental fill/key/rim vs. warm amber torchlight
    this.hemiLight = new THREE.HemisphereLight(0x8d9aa6, 0x352e27, 0.92);
    this.scene.add(this.hemiLight);

    const initShadowSize = initSettings.shadowSize || 512;
    this.dirLight = new THREE.DirectionalLight(0xa9b3bb, 0.60);
    this.dirLight.position.set(14, 24, 12);
    this.dirLight.castShadow = initSettings.shadowSize > 0;
    this.dirLight.shadow.mapSize.set(initShadowSize, initShadowSize);
    this.dirLight.shadow.camera.near = 2;
    this.dirLight.shadow.camera.far = 60;
    const sBound = 14;
    this.dirLight.shadow.camera.left = -sBound;
    this.dirLight.shadow.camera.right = sBound;
    this.dirLight.shadow.camera.top = sBound;
    this.dirLight.shadow.camera.bottom = -sBound;
    this.dirLight.shadow.bias = -0.0008;
    this.dirLight.shadow.normalBias = 0.025;
    this.dirLight.shadow.radius = 2.8;
    this.scene.add(this.dirLight, this.dirLight.target);

    // Cool slate-blue grazing rim light opposite camera for silhouette separation & warm-cool contrast
    this.rimLight = new THREE.DirectionalLight(0x8e9cab, 0.40);
    this.rimLight.position.set(-16, 10, -14);
    this.scene.add(this.rimLight, this.rimLight.target);

    // Subtle warm rising torch embers (anchored strictly to visible wall torches — never floating over dark void)
    // slots 0-17 of the particle pool; region motes use 18-43
    this.pool = new ParticlePool(PARTICLE_CAP[this.particleQuality], STATIC_MOTES);
    this.scene.add(this.pool.points, this.floorSplats.mesh);
    this.lightPool = new TemporaryLightPool(this.fxGroup, this.particleQuality === 'low' ? 0 : this.particleQuality === 'medium' ? 1 : 3);
    for (let i = 0; i < 18; i++) {
      this.ambientMotes.push({
        slot: i,
        torchIdx: i % 6,
        offX: (Math.random() - 0.5) * 0.14,
        offZ: (Math.random() - 0.5) * 0.14,
        speed: 0.55 + Math.random() * 0.45,
        phase: Math.random() * Math.PI * 2,
      });
    }

    this.heroLight = new THREE.PointLight(0xff9430, 7.6, DungeonRenderer.HERO_LIGHT_RANGE + 1.0, 1.82);
    this.heroLight.position.set(0, 1.68, 0);
    this.scene.add(this.heroLight);
    this.bounceLight = new THREE.PointLight(0xd8834a, 1.15, 4.2, 2);
    this.bounceLight.position.set(0, 0.22, 0);
    this.scene.add(this.bounceLight);

    // Glow halos (#2584 item 5): additive points sized in world units, so they zoom with the camera
    const cap = DungeonRenderer.GLOW_CAP;
    this.glowGeo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(cap * 3), 3));
    this.glowGeo.setAttribute('color', new THREE.BufferAttribute(new Float32Array(cap * 3), 3));
    this.glowGeo.setAttribute('size', new THREE.BufferAttribute(new Float32Array(cap), 1));
    this.glowGeo.setDrawRange(0, 0);
    this.glowMat = new THREE.ShaderMaterial({
      uniforms: { uScale: { value: 40 }, uStrength: { value: 1 } },
      vertexShader: `
        attribute float size;
        attribute vec3 color;
        uniform float uScale;
        varying vec3 vColor;
        void main() {
          vColor = color;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
          gl_PointSize = size * uScale;
        }`,
      fragmentShader: `
        uniform float uStrength;
        varying vec3 vColor;
        void main() {
          float d = length(gl_PointCoord - 0.5) * 2.0;
          float a = 1.0 - smoothstep(0.0, 1.0, d);
          a *= a;
          gl_FragColor = vec4(vColor * a * uStrength, 1.0);
        }`,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    this.previewStepGeo.userData.shared = true;
    this.previewStepMat.userData.shared = true;
    this.glowPoints = new THREE.Points(this.glowGeo, this.glowMat);
    this.glowPoints.frustumCulled = false;
    this.glowPoints.renderOrder = 5;
    this.scene.add(this.glowPoints);
    this.glowMat.uniforms.uStrength.value = this.postEnabled ? 0.50 : 0.72;
    this.resizeTorchPool(initSettings.torchBudget);

    this.scene.add(this.works.group, this.worldGroup, this.propsGroup, this.actorsGroup, this.fxGroup, this.overlayGroup, this.coopGroup, this.matchGroup, this.flameGroup);
    this.overlayGroup.add(this.telegraphGroup);
    this.overlayGroup.add(this.aimGroup);

    // Hero visual tailored to selected class
    this.builtHeroClass = this.engine.state.hero.heroClass;
    this.heroVisual = createHeroModel(this.engine.state.hero.heroClass);
    this.actorsGroup.add(this.heroVisual.root);

    // Thin, restrained tactical tile selection outline
    // Pointer tile: four small chalk brackets; over a foe it becomes a target sigil around the foe instead
    this.hoverMarker = tileMark('hover', 0xe8dfd1, 0.96, 0.5);
    this.hoverMarker.rotation.x = -Math.PI / 2;
    this.hoverMarker.position.y = 0.04;
    this.hoverMarker.visible = false;
    this.hoverTarget = sigilDecal('target', 0xd0704f, 0.46, 0.85);
    this.hoverTarget.rotation.x = -Math.PI / 2;
    this.hoverTarget.visible = false;
    this.overlayGroup.add(this.hoverTarget);
    this.overlayGroup.add(this.targetingGroup);
    this.overlayGroup.add(this.hoverMarker);

    this.bindEvents();
    this.rebuildFloor();
    this.syncEntities(true);
    this.recenter(true);

    this.unsub = this.engine.events.subscribe(this.onSimEvent);

    this.resizeObserver = new ResizeObserver(() => this.handleResize());
    this.resizeObserver.observe(container);

    this.lastTime = performance.now();
    this.pacer.syncDrawTime(this.lastTime);
    // Defer the first rendered frame to rAF so callers (App) apply saved graphics quality (e.g. Low/Medium)
    // before compiling WebGL shaders, avoiding a throwaway High+bloom+shadows compile pass on Frame 0.
    this.rafId = requestAnimationFrame(this.loop);
  }

  /** Board intent pips over awake foes (gameplay depth phase 1); a setting can hide them. */
  private intentPips = true;

  public setIntentPips(enabled: boolean): void {
    this.intentPips = enabled;
  }

  /** Shapes on colour-coded threat tiles (✕ melee, ○ ranged, ◇ area), for colour-vision accessibility. */
  private shapeCues = false;

  public setShapeCues(enabled: boolean): void {
    if (this.shapeCues === enabled) return;
    this.shapeCues = enabled;
    if (this.engine) this.syncEnemyTelegraphs();
  }

  public setReduceMotion(enabled: boolean): void {
    this.reduceMotion = enabled;
    if (enabled) {
      this.trauma = 0;
      this.shakeTime = 0;
      this.hitStopTime = 0;
    }
  }

  /** What a frayed mind sees, and whether the hero's flame holds still. Looks only: the rules never read these. */
  private mindEffects: 'full' | 'reduced' | 'off' = 'full';
  private steadyFlame = false;
  public setMindEffects(level: 'full' | 'reduced' | 'off', steadyFlame: boolean): void {
    this.mindEffects = level;
    this.steadyFlame = steadyFlame;
  }

  /** A shape at the edge of sight: a soft-edged standing shadow that thickens, holds and thins away. */
  private spawnFigment(x: number, y: number, cue: 'silhouette' | 'shadow', tier: number): void {
    const mat = new THREE.MeshBasicMaterial({ map: figmentTexture(), color: 0xffffff, transparent: true, opacity: 0, depthWrite: false, side: THREE.DoubleSide, forceSinglePass: true, fog: false });
    const fig = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 1.5), mat);
    fig.position.set(x, 0.76, y);
    fig.rotation.y = this.camYaw;
    this.fxGroup.add(fig);
    const strength = this.mindEffects === 'reduced' ? 0.55 : 1;
    this.transientFx.push({ mesh: fig, age: 0, life: cue === 'shadow' ? 1.1 : 1.9, kind: 'figment', peak: (0.5 + tier * 0.08) * strength, spin: cue === 'shadow' ? (x % 2 ? 0.9 : -0.9) : 0 });
  }

  /** A moment the stone kept (core/echoes.ts): pale figures walk their paths and are gone. The board plays on. */
  private spawnEcho(figures: readonly EchoFigure[]): void {
    if (this.mindEffects === 'off') return;
    const strength = this.mindEffects === 'reduced' ? 0.4 : 0.62;
    for (const f of figures) {
      // with motion reduced they stand where the moment happened, and fade
      const path = this.reduceMotion ? [f.path[Math.floor(f.path.length / 2)]] : f.path;
      const mesh = createEchoFigure(f.pose === 'tall');
      mesh.position.set(path[0].x, 0, path[0].y);
      mesh.rotation.y = this.camYaw;
      this.fxGroup.add(mesh);
      this.transientFx.push({ mesh, age: -f.delay, life: f.secs, kind: 'echo', peak: strength, path, pose: f.pose });
    }
  }

  public setCombatFeedback(shake: boolean, hitStop: boolean, particles: boolean, flashes: boolean, intensity: number): void {
    this.combatShake = shake;
    this.combatHitStop = hitStop;
    this.combatParticles = particles;
    this.combatFlashes = flashes;
    this.combatParticleIntensity = Number.isFinite(intensity) ? Math.max(0, Math.min(1, intensity)) : 1;
    if (!flashes) this.shieldFlare = 0;
    if (!shake) { this.trauma = 0; this.shakeTime = 0; }
    if (!hitStop) this.hitStopTime = 0;
  }

  private triggerImpact(traumaAdd: number, hitStopSec = 0): void {
    if (this.reduceMotion) return;
    if (this.combatShake) this.trauma = Math.min(1, this.trauma + traumaAdd);
    if (this.combatHitStop && hitStopSec > 0 && this.animSpeed <= 2.5) {
      this.hitStopTime = Math.max(this.hitStopTime, hitStopSec);
    }
  }

  public setEngine(engine: GameEngine): void {
    this.unsub?.();
    this.terrainMemory.clear();
    this.visualFloor = null;
    this.visualViewerId = '';
    this.soloTerrainMemory = true;
    this.engine = engine;
    this.actorsGroup.remove(this.heroVisual.root);
    disposeObject(this.heroVisual.root);
    this.builtHeroClass = engine.state.hero.heroClass;
    this.heroVisual = createHeroModel(engine.state.hero.heroClass);
    this.actorsGroup.add(this.heroVisual.root);
    this.builtDepth = -1;
    this.rebuildFloor();
    this.syncEntities(true);
    this.recenter(true);
    this.unsub = this.engine.events.subscribe(this.onSimEvent);
  }

  /**
   * Smoothly applies an authoritative server state update in Co-op mode without snapping
   * the camera or rebuilding static geometry unless the floor depth actually changed.
   */
  public applyExternalState(engine: GameEngine, events: SimEvent[] = []): void {
    if (this.soloTerrainMemory) {
      // A server projection is a different privacy domain, even when its hero or seed happens to match.
      this.soloTerrainMemory = false;
      this.terrainMemory.clear();
      this.visualFloor = null;
      this.visualViewerId = '\0';
    }
    const prevDepth = this.builtDepth;
    const prevSeed = this.builtFloorSeed;
    const newDepth = engine.state.currentDepth;
    const newSeed = engine.getFloor().seed;
    const newClass = engine.state.hero.heroClass;
    const viewerChanged = this.visualViewerId !== engine.state.hero.id;
    this.engine = engine;

    if (newClass !== this.builtHeroClass) {
      this.actorsGroup.remove(this.heroVisual.root);
      disposeObject(this.heroVisual.root);
      this.builtHeroClass = newClass;
      this.heroVisual = createHeroModel(newClass);
      this.actorsGroup.add(this.heroVisual.root);
    }

    const floorChanged = prevDepth !== newDepth || prevSeed !== newSeed;
    if (floorChanged) {
      this.flushImpacts(0, true);
      this.builtDepth = -1;
      this.builtFloorSeed = null;
      this.snapAlliesOnNextOverlay = true;
      this.rebuildFloor();
      this.syncEntities(true);
      this.recenter(true);
    } else {
      // a spectator who switches hero jumps to them: easing from the last one, or from a fresh model at 0,0, shows nothing
      if (viewerChanged) this.snapAlliesOnNextOverlay = true;
      this.syncEntities(viewerChanged);
      this.updateTileVisibility();
      if (viewerChanged) this.recenter(true);
    }

    for (const ev of events) {
      if (ev.type !== 'state_updated' && ev.type !== 'floor_changed') {
        this.handleSimEvent(ev);
      }
    }
    this.poke();
  }

  private heroContinuousWalk = false;
  private heroAutoWalking = false;

  public setAnimationSpeed(speed: number): void {
    this.animSpeed = Math.max(0.5, Math.min(20, speed));
  }

  /** Match hero cruise speed to held-arrow cadence so continuous walking glides across tiles without stopping on each. */
  public setHeroContinuousWalk(active: boolean): void {
    this.heroContinuousWalk = active;
  }

  public setHeroAutoWalking(active: boolean): void {
    this.heroAutoWalking = active;
  }

  /** Turn Auto graphics on (from the current preset) or off. An outside preset change re-syncs it. */
  public setAutoQuality(enabled: boolean): void {
    if (!enabled) {
      this.autoGov = null;
      return;
    }
    const now = performance.now() / 1000;
    if (!this.autoGov) {
      this.autoGov = new AutoQualityGovernor(this.gfxQuality);
      if (this.contextLossCount) this.autoGov.capAt('low');
    } else if (this.autoGov.quality !== this.gfxQuality) this.autoGov.sync(this.gfxQuality, now);
  }

  /** What Auto graphics is doing, for the perf panel and diagnostics. */
  public autoQualityStatus(): { enabled: boolean; quality?: GraphicsQuality; lastFps?: number; windows?: number } {
    return this.autoGov ? { enabled: true, quality: this.autoGov.quality, lastFps: this.autoGov.lastFps, windows: this.autoGov.windows } : { enabled: false };
  }

  public setGraphicsQuality(quality: GraphicsQuality, overrides?: GraphicsOverrides): void {
    if (overrides !== undefined) this.graphicsOverrides = sanitizeGraphicsOverrides(overrides);
    const gl = this.renderer.getContext();
    const maxSamples = this.renderer.capabilities.isWebGL2
      ? Math.min(4, Number(gl.getParameter((gl as WebGL2RenderingContext).MAX_SAMPLES)) || 0)
      : 0;
    const settings = resolveGraphicsSettings(quality, this.graphicsOverrides, {
      pixelRatio: window.devicePixelRatio || 1, mobile: isMobileGpu(), software: this.isSoftwareRenderer, maxSamples,
    });
    const key = JSON.stringify([quality, settings]);
    this.gfxQuality = quality;
    const wantSamples = settings.postProcessing ? settings.postSamples : 0;
    if (key === this.effectiveGraphicsKey && this.composerTarget.samples === wantSamples) return;
    this.effectiveGraphicsKey = key;
    this.gpuTimer?.reset();
    this.particleQuality = settings.particleQuality;
    this.lightPool?.setMaxLights(this.particleQuality === 'low' ? 0 : this.particleQuality === 'medium' ? 1 : 3);
    const textureDetailChanged = this.textureDetail !== settings.textureDetail;
    this.textureDetail = settings.textureDetail;
    if (textureDetailChanged) {
      for (const inst of this.floorInsts) {
        const variant = this.textureDetail === 'detailed' ? inst.userData.variantIdx as number : 0;
        const material = inst.material as THREE.MeshStandardMaterial;
        material.normalMap = this.textures.floorNormalVariants[variant];
        material.roughnessMap = this.textures.floorRoughnessVariants[variant];
        material.needsUpdate = true;
      }
      // These maps are owned by the region and can be uploaded again when detailed surfaces are restored.
      if (this.textureDetail === 'shared') {
        for (let i = 1; i < this.textures.floorNormalVariants.length; i++) {
          this.textures.floorNormalVariants[i].dispose();
          this.textures.floorRoughnessVariants[i].dispose();
        }
      }
    }
    this.atmosphereEnabled = settings.atmosphere;
    this.metalReflections.enabled = settings.reflections;
    this.lodPixels = settings.modelDetail === 'full' ? 0 : LOD_PIXELS[quality];
    this.lodTimer = 0;
    this.waterUniforms.uWaterReflection.value = settings.reflections ? 1 : 0;
    this.waterUniforms.uWaterDetail.value = quality === 'low' ? 0 : quality === 'medium' ? 1 : 2;
    this.lavaUniforms.uLavaDetail.value = quality === 'low' ? 0 : quality === 'medium' ? 1 : 2;
    this.memoryEstimate = null;
    const prevPost = this.postEnabled;
    this.postEnabled = settings.postProcessing;
    this.wallOcclusionUniforms.uWallOcclusionStrength.value = settings.ambientOcclusion ? 0.42 : 0;
    if (settings.ambientOcclusion && this.wallOcclusion) updateWallOcclusion(this.wallOcclusion, this.engine.getFloor(), this.visualTopology);
    if (this.pool && this.pool.capacity !== Math.max(STATIC_MOTES + 8, PARTICLE_CAP[settings.particleQuality])) {
      this.pool.resize(PARTICLE_CAP[settings.particleQuality], STATIC_MOTES);
      this.regionParticles = [];
    }
    const prevShadows = this.renderer.shadowMap.enabled;
    const prevTorches = this.torchPool.length;
    this.renderer.setPixelRatio(settings.pixelRatio);
    this.renderer.shadowMap.enabled = settings.shadowSize > 0;
    this.dirLight.castShadow = settings.shadowSize > 0;
    if (settings.shadowSize && this.dirLight.shadow.mapSize.x !== settings.shadowSize) {
      this.dirLight.shadow.map?.dispose();
      this.dirLight.shadow.map = null;
      this.dirLight.shadow.mapSize.set(settings.shadowSize, settings.shadowSize);
      this.dirLight.shadow.needsUpdate = true;
    }
    if (this.renderer.shadowMap.enabled) {
      this.shadowDirty = true;
      this.shadowLastR = NaN;
      this.shadowLastU = NaN;
    }
    const w = Math.max(1, this.container.clientWidth);
    const h = Math.max(1, this.container.clientHeight);
    const targetSamples = this.postEnabled ? settings.postSamples : 0;
    const targetW = this.postEnabled ? w : 1;
    const targetH = this.postEnabled ? h : 1;
    if (
      this.composerTarget.samples !== targetSamples ||
      (this.postEnabled !== prevPost && (this.composerTarget.width !== targetW || this.composerTarget.height !== targetH))
    ) {
      this.composerTarget.dispose();
      this.bloomPass.dispose();
      this.outputPass.dispose();
      this.composer.dispose();
      this.composerTarget = new THREE.WebGLRenderTarget(targetW, targetH, { samples: targetSamples });
      this.bloomPass = new UnrealBloomPass(new THREE.Vector2(targetW, targetH), 0.16, 0.24, 0.88);
      this.composer = this.buildComposer(this.composerTarget);
    }
    this.handleResize();
    this.resizeTorchPool(settings.torchBudget);
    // Flush retained programs from the prior preset when shadow mode or point-light count changes:
    // those shader variants can never match the new preset and would otherwise bloat programs count.
    if (this.renderer.shadowMap.enabled !== prevShadows || this.torchPool.length !== prevTorches) {
      this.programKeeper.clear();
      this.shaderWarmup.reset();
    }
    if (this.mistInst) this.mistInst.visible = settings.atmosphere;
    this.glowMat.uniforms.uStrength.value = settings.postProcessing ? 0.50 : 0.72;
    this.poke();
  }

  /** The hero's melee move from the equipped weapon's family (#2584 item 8). */
  private heroAttackStyle(): AttackStyle {
    const fam = getWeaponFamilyArt(this.engine.state.hero.equipment.weapon ?? null).family;
    return fam === 'sword' ? 'arc' : fam === 'spear' ? 'thrust' : fam === 'axe' || fam === 'mace' ? 'smash' : fam === 'dagger' ? 'jab2' : 'lunge';
  }

  /** Classic (angled), Top-down (clearest on phones) or Close (lower tilt, tighter framing) (#2584 item 6). */
  /** Half-size of the shadow box in tiles: tighter in the Close view, where it is seen up close (#2588 item 5). */
  private shadowBound = 14;
  private static readonly SHADOW_DIR = new THREE.Vector3(12, 22, 10).normalize();
  private static readonly SHADOW_RIGHT = new THREE.Vector3().crossVectors(new THREE.Vector3(0, 1, 0), DungeonRenderer.SHADOW_DIR).normalize();
  private static readonly SHADOW_UP = new THREE.Vector3().crossVectors(DungeonRenderer.SHADOW_DIR, DungeonRenderer.SHADOW_RIGHT).normalize();

  private setShadowBound(b: number): void {
    if (this.shadowBound === b) return;
    this.shadowBound = b;
    const c = this.dirLight.shadow.camera;
    c.left = -b;
    c.right = b;
    c.top = b;
    c.bottom = -b;
    c.updateProjectionMatrix();
    this.shadowDirty = true;
    this.shadowLastR = NaN;
    this.shadowLastU = NaN;
  }

  /**
   * Follow the hero with the sun's shadow box, snapped to whole shadow-map texels in the light's own frame
   * (#2588 item 5). Moving it smoothly made shadow edges crawl while walking or panning.
   * Snapping to a small integer multiple of texels also keeps the shadow map steady across micro-steps so we only
   * re-render the shadow pass when the frustum actually shifts.
   */
  private placeShadowLight(x: number, z: number): void {
    if (!this.renderer.shadowMap.enabled) return;
    const texel = (2 * this.shadowBound) / this.dirLight.shadow.mapSize.x;
    const snapStep = Math.max(texel, Math.round(0.4 / texel) * texel);
    const t = this.shadowTmp.set(x, 0, z);
    const R = DungeonRenderer.SHADOW_RIGHT;
    const U = DungeonRenderer.SHADOW_UP;
    const D = DungeonRenderer.SHADOW_DIR;
    const r = Math.round(t.dot(R) / snapStep) * snapStep;
    const u = Math.round(t.dot(U) / snapStep) * snapStep;
    if (r === this.shadowLastR && u === this.shadowLastU) return;
    this.shadowLastR = r;
    this.shadowLastU = u;
    const d = t.dot(D);
    const snapped = this.shadowSnappedTmp.set(0, 0, 0).addScaledVector(R, r).addScaledVector(U, u).addScaledVector(D, d);
    this.dirLight.target.position.copy(snapped);
    this.dirLight.position.copy(snapped).addScaledVector(D, Math.hypot(12, 22, 10));
    this.shadowDirty = true;
  }

  public setCameraMode(mode: 'classic' | 'topdown' | 'close'): void {
    const m = DungeonRenderer.CAM_MODES[mode] ?? DungeonRenderer.CAM_MODES.classic;
    this.camMode = mode;
    this.roomView = null;
    this.setShadowBound(mode === 'close' ? 8 : 14);
    if (!this.photoMode) this.camPitchTarget = m.pitch;
    this.camModeZoomTarget = m.zoom;
  }
  private camMode: 'classic' | 'topdown' | 'close' = 'classic';

  /** Materials whose emissive veins pulse (#2588 item 8). */
  private veinMats: THREE.MeshStandardMaterial[] = [];
  /** Brightness multiplier for remembered (not visible) stone in regions with dark stone. */
  private memoryLift = 1;
  /** Pulse uniform of the Crystal Warren wall seams, which glow by the torchlight on them. */
  private seamPulse: { value: number } | null = null;

  /** Photo mode (#2584 item 11): free tilt (0 = low, 1 = overhead); leaving it restores the camera mode's tilt. */
  public setPhotoMode(on: boolean, tilt = 0.5): void {
    this.photoMode = on;
    if (on) this.endRoomView();
    this.camPitchTarget = on ? 0.3 + Math.max(0, Math.min(1, tilt)) * 1.1 : DungeonRenderer.CAM_MODES[this.camMode].pitch;
  }

  /** Render a frame now and return it as a PNG data URL with a caption strip (seed · floor · class). */
  public capturePng(caption: string, filter = 'none'): string {
    if (this.tilesDue) this.updateTileVisibility();
    this.placeLateProps(true);
    this.syncPointLightOcclusion();
    if (this.shadowDirty && this.renderer.shadowMap.enabled) {
      this.renderer.shadowMap.needsUpdate = true;
      this.shadowDirty = false;
    }
    const compact = beginCompactDraw(this.worldGroup, this.viewCam);
    try {
      if (this.postEnabled) this.composer.render();
      else this.renderer.render(this.scene, this.viewCam);
    } finally {
      endCompactDraw(compact);
    }
    const src = this.renderer.domElement;
    const out = document.createElement('canvas');
    out.width = src.width;
    out.height = src.height;
    const ctx = out.getContext('2d');
    if (!ctx) return src.toDataURL('image/png');
    ctx.filter = filter; // the same region grade the player sees on screen
    ctx.drawImage(src, 0, 0);
    ctx.filter = 'none';
    const pad = Math.round(out.height * 0.018);
    const fontPx = Math.max(12, Math.round(out.height * 0.026));
    ctx.font = `700 ${fontPx}px system-ui, sans-serif`;
    const tw = ctx.measureText(caption).width;
    ctx.fillStyle = 'rgba(8, 10, 14, 0.62)';
    ctx.fillRect(pad, out.height - fontPx - pad * 3, tw + pad * 2, fontPx + pad * 2);
    ctx.fillStyle = '#f5e6c8';
    ctx.textBaseline = 'top';
    ctx.fillText(caption, pad * 2, out.height - fontPx - pad * 2);
    return out.toDataURL('image/png');
  }

  /**
   * RenderPass + bloom + OutputPass. RenderPass draws into a linear render target, so without the OutputPass the
   * renderer's ACES tone mapping, exposure and sRGB conversion were skipped and High looked darker than Medium (#2584).
   */
  private buildComposer(target: THREE.WebGLRenderTarget): EffectComposer {
    const c = new EffectComposer(this.renderer, target);
    this.renderPass = new RenderPass(this.scene, this.camera);
    c.addPass(this.renderPass);
    c.addPass(this.bloomPass);
    this.outputPass = new OutputPass();
    c.addPass(this.outputPass);
    return c;
  }

  /**
   * Torch light pool (#2584 items 2 and 4). A fixed set of point lights stays visible all the time (a change in the
   * number of visible lights recompiles every lit material, which hitched on entering rooms); each frame they go to
   * the visible torches nearest the hero, fading out before they move and back in after. The size changes only with
   * the graphics preset: Low 2, Medium 4, High 6.
   */
  private resizeTorchPool(n: number): void {
    while (this.torchPool.length > n) {
      const slot = this.torchPool.pop()!;
      this.scene.remove(slot.light);
      slot.light.dispose();
    }
    const hex = REGION_META[this.engine.getFloor().region]?.torchHex ?? 0xff9a36;
    while (this.torchPool.length < n) {
      const light = new THREE.PointLight(hex, 0, 9.4, 1.8);
      light.position.set(0, -20, 0);
      this.scene.add(light);
      this.torchPool.push({ light, torch: -1, level: 0 });
    }
  }

  /**
   * The mask has one slot per point light, in the order the renderer meets them: hero, bounce, then wall torches and
   * the brief lights of spells and impacts. The torch pool grows and shrinks with the graphics setting, so spell
   * lights (in fxGroup) can fall before or after torches: read the order off the scene rather than assume it. (They
   * used to be left out, landed in an empty torch slot and lit nothing.)
   */
  private syncPointLightOcclusion(): void {
    const floor = this.engine.getFloor();
    const hero = this.engine.state.hero;
    const slots: ({ x: number; y: number } | null)[] = [];
    for (const child of this.scene.children) {
      if (child === this.fxGroup) {
        for (const fx of child.children) {
          if (!(fx as THREE.PointLight).isPointLight) continue;
          const lit = (fx as THREE.PointLight).intensity > 0;
          slots.push(lit ? { x: Math.round(fx.position.x), y: Math.round(fx.position.z) } : null);
        }
      } else if ((child as THREE.PointLight).isPointLight && child !== this.heroLight && child !== this.bounceLight) {
        const slot = this.torchPool.find((t) => t.light === child);
        const torch = slot && slot.torch >= 0 ? this.torchLights[slot.torch] : undefined;
        slots.push(torch?.flame.visible ? { x: torch.x, y: torch.y } : null);
      }
    }
    this.lightOcclusion.update(floor, { x: hero.x, y: hero.y }, slots, this.lightKey, this.visualTopology);
  }

  private updateTorchPool(dt: number): void {
    if (this.torchPool.length === 0) return;
    const hero = this.engine.state.hero;
    this.torchPoolTimer -= dt;
    if (this.torchPoolTimer <= 0) {
      this.torchPoolTimer = 0.2;
      const ranked = this.torchLights
        .map((t, i) => ({ i, d: Math.hypot(t.x - hero.x, t.y - hero.y), vis: t.flame.visible }))
        .filter((r) => r.vis)
        .sort((a, b) => a.d - b.d)
        .slice(0, this.torchPool.length)
        .map((r) => r.i);
      this.torchWanted = new Set(ranked);
    }
    const taken = new Set(this.torchPool.map((s) => s.torch));
    const fade = Math.min(1, dt * 4);
    for (const slot of this.torchPool) {
      const keep = slot.torch >= 0 && this.torchWanted.has(slot.torch);
      if (keep) {
        slot.level += (1 - slot.level) * fade;
      } else {
        slot.level = Math.max(0, slot.level - dt * 4);
        if (slot.level <= 0.01) {
          taken.delete(slot.torch);
          slot.torch = -1;
          for (const want of this.torchWanted) {
            if (this.torchLights[want]?.flame.visible && !taken.has(want)) {
              slot.torch = want;
              taken.add(want);
              break;
            }
          }
        }
      }
      const t = slot.torch >= 0 ? this.torchLights[slot.torch] : null;
      if (t) {
        slot.light.position.set(t.x, 1.18, t.y);
        const f = torchHeat(this.elapsed, t.phase, this.reduceMotion);
        slot.light.intensity = (TORCH_POOL_INTENSITY + f) * slot.level;
      } else {
        slot.light.intensity = 0;
      }
    }
  }

  private glowBufSize = new THREE.Vector2();
  private bossGlowCol = new THREE.Color(0xff3b30).multiplyScalar(0.42);
  /** Fill the halo buffer: static sources from updateTileVisibility (flickered here) plus bosses where they stand. */
  private updateGlow(): void {
    const pos = this.glowGeo.getAttribute('position') as THREE.BufferAttribute;
    const col = this.glowGeo.getAttribute('color') as THREE.BufferAttribute;
    const size = this.glowGeo.getAttribute('size') as THREE.BufferAttribute;
    const cap = DungeonRenderer.GLOW_CAP;
    let n = 0;
    const put = (x: number, y: number, z: number, c: THREE.Color, s: number, k: number) => {
      if (n >= cap) return;
      pos.setXYZ(n, x, y, z);
      col.setXYZ(n, c.r * k, c.g * k, c.b * k);
      size.setX(n, s);
      n++;
    };
    for (let i = 0; i < this.glowStatic.length; i++) {
      const g = this.glowStatic[i];
      const f = g.flick ? 1 + (Math.sin(this.elapsed * 9 + i * 1.7) * 0.14 + Math.cos(this.elapsed * 15 + i) * 0.07) * g.flick : 1;
      put(g.x, g.y, g.z, g.c, g.size * (0.94 + 0.06 * f), f);
    }
    const floor = this.engine.getFloor();
    for (const e of floor.enemies) {
      if (!e.isBoss) continue;
      const vis = this.enemyVisuals.get(e.id);
      if (!vis || !vis.root.visible || !floor.tiles[e.y * floor.width + e.x]?.visible) continue;
      const p = vis.root.position;
      put(p.x, 1.05, p.z, this.bossGlowCol, 2.4, 0.85 + 0.15 * Math.sin(this.elapsed * 3));
    }
    // fire tiles light the floor around them, growing as they catch and shrinking as they die (never cut off)
    for (const h of this.fireHalos) if (h.k > 0.01) put(h.x, 0.3, h.z, this.fireHaloCol, 2.1 * h.s, h.k);
    for (let i = this.glowPulses.length - 1; i >= 0; i--) {
      const g = this.glowPulses[i];
      const t = (this.elapsed - g.born) / g.life;
      if (t >= 1 || t < 0 || !visibleEffectTile(floor, Math.round(g.x), Math.round(g.z))) {
        this.glowPulses.splice(i, 1);
        continue;
      }
      const k = t < 0.15 ? t / 0.15 : 1 - (t - 0.15) / 0.85;
      put(g.x, g.y, g.z, g.c, g.size * (1 + 0.4 * t), k * k);
    }
    this.glowGeo.setDrawRange(0, n);
    if (n > 0) {
      pos.needsUpdate = true;
      col.needsUpdate = true;
      size.needsUpdate = true;
    }
    // world units → pixels for the orthographic camera, so a halo keeps its size in tiles at every zoom
    this.renderer.getDrawingBufferSize(this.glowBufSize);
    const worldH = (this.camera.top - this.camera.bottom) / this.camera.zoom;
    this.glowMat.uniforms.uScale.value = worldH > 0 ? this.glowBufSize.y / worldH : 40;
  }

  public rotateBy(radians: number): void {
    this.targetYaw += radians;
  }

  /** Screen space the HUD covers at the top and bottom, so the hero sits in the middle of the free area (#2586). */
  public setHudInsets(top: number, bottom: number): void {
    const t = Math.max(0, Math.round(top));
    const b = Math.max(0, Math.round(bottom));
    if (t === this.hudInsetTop && b === this.hudInsetBottom) return;
    this.hudInsetTop = t;
    this.hudInsetBottom = b;
    this.handleResize();
  }

  /** The whole room in one picture (roomView.ts) while it is on; `depth` and `id` are where it was opened. */
  private roomView: { depth: number; id: number; key: string; x: number; z: number } | null = null;

  /** Show all of the room and everyone in sight, or go back to the hero. Returns whether it is on now. */
  public toggleRoomView(): boolean {
    if (this.roomView) this.endRoomView();
    else if (!this.photoMode) {
      const floor = this.engine.getFloor();
      this.roomView = { depth: floor.depth, id: roomAt(floor, this.engine.state.hero), key: '', x: 0, z: 0 };
      this.frameRoom();
    }
    this.poke();
    return this.roomView !== null;
  }

  private endRoomView(): void {
    if (!this.roomView) return;
    this.roomView = null;
    this.camModeZoomTarget = DungeonRenderer.CAM_MODES[this.camMode].zoom;
    this.composeKey = '';
    if (this.reduceMotion) this.jumpZoom();
  }

  /** The player takes the camera in hand: carry on from the picture on the screen, not from the one before the room view. */
  private takeCamera(): void {
    if (!this.roomView) return;
    const own = DungeonRenderer.CAM_MODES[this.camMode].zoom;
    this.frustumSize = clampZoom((this.frustumSize * this.camModeZoom) / own);
    this.camModeZoom = own;
    this.endRoomView();
  }

  private jumpZoom(): void {
    this.camModeZoom = this.camModeZoomTarget;
    this.handleResize();
  }

  /** Keep the room in the picture as foes move and the view turns; leaving the room ends it. */
  private frameRoom(): void {
    const view = this.roomView;
    if (!view) return;
    const st = this.engine.state, floor = this.engine.getFloor(), hero = st.hero;
    const w = Math.max(1, this.container.clientWidth), h = Math.max(1, this.container.clientHeight);
    const key = `${floor.depth}|${st.turn}|${hero.x},${hero.y}|${this.targetYaw.toFixed(2)}|${this.camPitchTarget.toFixed(2)}|${w}x${h}|${this.hudInsetTop},${this.hudInsetBottom}|${this.frustumSize.toFixed(2)}`;
    if (key === view.key) return;
    if (floor.depth !== view.depth || roomAt(floor, hero) !== view.id) return this.endRoomView();
    const own = this.frustumSize * DungeonRenderer.CAM_MODES[this.camMode].zoom;
    const at = frameAll(roomPoints(floor, hero), hero, {
      yaw: this.targetYaw, pitch: this.camPitchTarget, aspect: w / h, usable: 1 - (this.hudInsetTop + this.hudInsetBottom) / h, least: own,
    });
    this.camModeZoomTarget = at.size / this.frustumSize;
    this.roomView = { ...view, key, x: at.x, z: at.z };
    if (this.reduceMotion) this.jumpZoom();
  }

  public zoomBy(delta: number): void {
    this.takeCamera();
    this.frustumSize = clampZoom(this.frustumSize + delta);
    this.handleResize();
  }

  /** One key press of zoom, the same proportion at any distance. */
  public zoomStep(inward: boolean): void {
    this.takeCamera();
    this.setZoom(this.frustumSize * (inward ? 0.88 : 1 / 0.88));
  }

  public setZoom(frustum: number): void {
    this.frustumSize = clampZoom(frustum);
    this.handleResize();
  }

  private panBy(dx: number, dy: number): void {
    this.panFromHere();
    const scale = (this.frustumSize * this.camModeZoom) / Math.max(1, this.renderer.domElement.clientHeight);
    const right = new THREE.Vector3(Math.cos(this.camYaw), 0, -Math.sin(this.camYaw));
    const forward = new THREE.Vector3(-Math.sin(this.camYaw), 0, -Math.cos(this.camYaw));
    this.panOffset.addScaledVector(right, -dx * scale);
    this.panOffset.addScaledVector(forward, dy * scale * 1.4);
    this.followHero = false;
  }

  /** A pan that starts from the room view starts where that camera stood. */
  private panFromHere(): void {
    if (!this.roomView) return;
    const h = this.engine.state.hero;
    this.takeCamera();
    this.panOffset.set(this.camTarget.x - h.x, 0, this.camTarget.z - h.y);
  }

  /**
   * The player's own framing (turn, zoom, pan), saved with the run's checkpoint so a reload or a phone discarding
   * the tab comes back to the same view. Camera mode and tilt live in the settings.
   */
  public exportCamera(): CameraSnapshot {
    return {
      yaw: this.targetYaw,
      zoom: this.frustumSize,
      panX: this.panOffset.x,
      panZ: this.panOffset.z,
      follow: this.followHero,
    };
  }

  /** Restore a saved framing instantly (no sweep), after setEngine has placed the hero. Bad values are ignored. */
  public importCamera(raw: unknown): boolean {
    const snap = sanitizeCameraSnapshot(raw);
    if (!snap) return false;
    this.endRoomView();
    this.targetYaw = this.camYaw = snap.yaw;
    this.setZoom(snap.zoom);
    this.followHero = snap.follow;
    this.panOffset.set(snap.follow ? 0 : snap.panX, 0, snap.follow ? 0 : snap.panZ);
    const h = this.engine.state.hero;
    this.camTarget.set(h.x + this.panOffset.x, 0, h.y + this.panOffset.z);
    return true;
  }

  public recenter(instant = false): void {
    this.endRoomView();
    this.followHero = true;
    this.panOffset.set(0, 0, 0);
    const h = this.engine.state.hero;
    if (instant) {
      this.camTarget.set(h.x, 0, h.y);
    }
  }

  /** A competitive match is on: weapon arts have no Moment there. */
  private inMatch = false;

  public setCoopOverlay(
    allies: CoopHero[],
    intents: Record<string, ActionIntent>,
    pings: MapPing[],
    currentDepth: number,
    /** Phase 6: the viewer's team in a competitive match (rivals get a red sigil and a crossed-swords plate). */
    myTeam?: number
  ): void {
    this.inMatch = myTeam !== undefined;
    // Sync teammate 3D models
    const activeIds = new Set<string>();
    for (const ally of allies) {
      if (ally.dead) continue;
      activeIds.add(ally.id);
      this.allyWeapons.set(ally.id, ally.equipment?.weapon ?? null);
      let vis = this.allyVisuals.get(ally.id);
      // what a companion wears shows on them; a rival's kit is their own business
      const seen = myTeam === undefined ? ally.equipment : undefined;
      const gearSig = smallGearSig(seen);
      if (vis && (vis.kind !== ally.heroClass || vis.gearSig !== gearSig)) {
        this.actorsGroup.remove(vis.root);
        disposeObject(vis.root);
        this.allyVisuals.delete(ally.id);
        vis = undefined;
      }
      const rival = myTeam !== undefined && (ally.team ?? 0) !== myTeam;
      if (!vis) {
        vis = createHeroModel(ally.heroClass, seen && gearSig !== '::' ? { weapon: null, armor: null, ring: null, head: seen.head, hands: seen.hands, feet: seen.feet } : undefined);
        vis.kind = ally.heroClass;
        vis.gearSig = gearSig;
        const ring = sigilDecal('ally', new THREE.Color(rival ? '#ef4444' : ally.color), rival ? 0.56 : 0.48, 0.9);
        ring.rotation.x = -Math.PI / 2;
        ring.position.y = 0.035;
        vis.root.add(ring);

        // Floating nameplate: a small dark plate with the player's colour as a pip and an underline, not a boxed label
        const c = document.createElement('canvas');
        c.width = 256;
        c.height = 64;
        const ctx = c.getContext('2d')!;
        const name = `${rival ? '⚔ ' : ''}${ally.playerName.slice(0, 14)}`;
        ctx.font = '600 24px Georgia, "Times New Roman", serif';
        const tw = Math.min(200, ctx.measureText(name).width);
        const w = tw + 46;
        const x0 = 128 - w / 2;
        ctx.fillStyle = 'rgba(10, 9, 8, 0.66)';
        ctx.beginPath();
        ctx.roundRect(x0, 14, w, 34, 8);
        ctx.fill();
        ctx.fillStyle = rival ? '#ef4444' : ally.color;
        ctx.globalAlpha = 0.9;
        ctx.fillRect(x0 + 10, 44, w - 20, 2);
        ctx.beginPath();
        ctx.arc(x0 + 16, 31, 5, 0, Math.PI * 2);
        ctx.fill();
        ctx.globalAlpha = 1;
        ctx.fillStyle = '#ede4d3';
        ctx.textAlign = 'left';
        ctx.textBaseline = 'middle';
        ctx.fillText(name, x0 + 28, 31, 200);
        const tex = ownedTexture(new THREE.CanvasTexture(c));
        tex.colorSpace = THREE.SRGBColorSpace;
        const sprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest: false }));
        sprite.position.set(0, 1.34, 0);
        sprite.scale.set(1.0, 0.25, 1);
        vis.root.add(sprite);

        this.actorsGroup.add(vis.root);
        this.allyVisuals.set(ally.id, vis);
        this.actorPositions.set(ally.id, { curX: ally.x, curZ: ally.y, targetX: ally.x, targetZ: ally.y });
        vis.root.position.set(ally.x, 0, ally.y);
      } else {
        const pos = this.actorPositions.get(ally.id)!;
        if (this.snapAlliesOnNextOverlay) {
          pos.curX = pos.targetX = ally.x;
          pos.curZ = pos.targetZ = ally.y;
          vis.root.position.set(ally.x, 0, ally.y);
        } else {
          pos.targetX = ally.x;
          pos.targetZ = ally.y;
        }
      }
      vis.root.userData.downed = Boolean(ally.downed);
      vis.body.rotation.z = ally.downed ? Math.PI / 2.2 : 0;
      updateStatusMarks(vis.root, ally.downed ? [] : ally.statuses);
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
        disposeObject(vis.root);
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
        new THREE.MeshBasicMaterial({ color, side: THREE.DoubleSide, forceSinglePass: true, transparent: true, opacity: 0.85 })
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
      stack_here: 0x818cf8,
      pull_back: 0xf97316,
      need_oil: 0xf59e0b,
      chest_trap: 0xe879f9,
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
    this.snapAlliesOnNextOverlay = false;
    this.poke();
  }

  /**
   * Phase 6 Relic Rush markers: relics the team knows of (a gem, bigger and hotter the more it is worth) and the
   * extraction gates (a ring of light — dim and red while sealed, teal once open).
   */
  public setMatchMarkers(markers: { kind: 'relic' | 'gate' | 'hearth'; x: number; y: number; value?: number; open?: boolean }[]): void {
    this.clearGroup(this.matchGroup);
    this.matchSpin = [];
    for (const mk of markers) {
      if (mk.kind === 'hearth') {
        // the Last Flame's hearth: a tall warm column you can find from anywhere you can see
        const flame = new THREE.Mesh(
          new THREE.ConeGeometry(0.28, 0.9, 12, 1, true),
          new THREE.MeshBasicMaterial({ color: 0xffb347, transparent: true, opacity: 0.85, depthWrite: false, side: THREE.DoubleSide, forceSinglePass: true })
        );
        flame.position.set(mk.x, 0.55, mk.y);
        flame.userData.baseY = 0.55;
        this.matchGroup.add(flame);
        this.matchSpin.push(flame);
        const glow = new THREE.Mesh(
          new THREE.CircleGeometry(1.1, 24),
          new THREE.MeshBasicMaterial({ color: 0xff8c1a, transparent: true, opacity: 0.3, depthWrite: false })
        );
        glow.rotation.x = -Math.PI / 2;
        glow.position.set(mk.x, 0.03, mk.y);
        this.matchGroup.add(glow);
        continue;
      }
      if (mk.kind === 'relic') {
        const v = mk.value ?? 1;
        const size = v >= 10 ? 0.32 : v >= 6 ? 0.26 : v >= 3 ? 0.2 : 0.15;
        const color = v >= 10 ? 0xfacc15 : v >= 6 ? 0xff6a3d : v >= 3 ? 0xffd166 : 0xc9b37e;
        const gem = new THREE.Mesh(
          new THREE.OctahedronGeometry(size, 0),
          new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: v >= 3 ? 0.9 : 0.55, roughness: 0.3, metalness: 0.6 })
        );
        gem.position.set(mk.x, 0.42, mk.y);
        gem.userData.baseY = 0.42;
        this.matchGroup.add(gem);
        this.matchSpin.push(gem);
        const glow = new THREE.Mesh(
          new THREE.CircleGeometry(size * 2.2, 18),
          new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.28, depthWrite: false })
        );
        glow.rotation.x = -Math.PI / 2;
        glow.position.set(mk.x, 0.03, mk.y);
        this.matchGroup.add(glow);
      } else {
        const color = mk.open ? 0x2dd4bf : 0xb91c1c;
        const ring = new THREE.Mesh(
          new THREE.RingGeometry(0.32, 0.46, 24),
          new THREE.MeshBasicMaterial({ color, side: THREE.DoubleSide, forceSinglePass: true, transparent: true, opacity: 0.85, depthWrite: false })
        );
        ring.rotation.x = -Math.PI / 2;
        ring.position.set(mk.x, 0.04, mk.y);
        this.matchGroup.add(ring);
        const column = new THREE.Mesh(
          new THREE.CylinderGeometry(0.3, 0.38, 1.8, 16, 1, true),
          new THREE.MeshBasicMaterial({ color, side: THREE.DoubleSide, forceSinglePass: true, transparent: true, opacity: mk.open ? 0.22 : 0.1, depthWrite: false })
        );
        column.position.set(mk.x, 0.9, mk.y);
        this.matchGroup.add(column);
      }
    }
    this.poke();
  }

  /** The Last Flame: shroud the dark tiles, and lay a pulsing red film on those the dark takes next. */
  public setFlameZones(width: number, dark: number[], warn: number[]): void {
    let sum = 0;
    for (const i of dark) sum = (sum + i * 31) % 1000003;
    for (const i of warn) sum = (sum + i * 17) % 1000003;
    const key = `${width}|${dark.length}|${warn.length}|${sum}`;
    if (key === this.flameKey) return;
    this.flameKey = key;
    this.clearGroup(this.flameGroup);
    this.flameWarn = null;
    const layer = (cells: number[], color: number, opacity: number, y: number) => {
      if (!cells.length) return null;
      const geo = new THREE.PlaneGeometry(1, 1);
      geo.rotateX(-Math.PI / 2);
      const mesh = new THREE.InstancedMesh(geo, new THREE.MeshBasicMaterial({ color, transparent: true, opacity, depthWrite: false }), cells.length);
      const m = new THREE.Matrix4();
      cells.forEach((i, k) => {
        m.makeTranslation(i % width, y, Math.floor(i / width));
        mesh.setMatrixAt(k, m);
      });
      mesh.instanceMatrix.needsUpdate = true;
      mesh.renderOrder = 3;
      this.flameGroup.add(mesh);
      return mesh;
    };
    layer(dark, 0x05030a, 0.72, 0.06);
    this.flameWarn = layer(warn, 0xdc2626, 0.3, 0.05);
    this.poke();
  }

  /** Enter/leave aiming (App's target mode). Presentation only; App still validates and dispatches the tap. */
  public setTargeting(t: AimSpec | null): void {
    this.targeting = t;
    this.clearGroup(this.aimGroup);
    this.aimKey = '';
    this.lastHoverSig = '';
    this.refreshTargeting();
    this.showHover(this.hoverTile);
    this.poke();
  }

  public setAimRivals(rivals: { x: number; y: number }[]): void {
    this.aimRivals = rivals;
    if (this.targeting) {
      this.refreshTargeting();
      this.aimKey = '';
      this.showHover(this.hoverTile);
      this.poke();
    }
  }

  /**
   * Foes the current aim can take, from the same rule the action uses (Weapon Art reach, kick = adjacent). Line aims
   * (throws, wands) list every visible foe; they only snap when the tap itself landed on a wall.
   */
  public aimTargets(): { x: number; y: number; isBoss?: boolean; scale?: number }[] {
    const t = this.targeting;
    if (!t) return [];
    const floor = this.engine.getFloor();
    const h = this.engine.state.hero;
    const seen = floor.enemies.filter((e) => e.hp > 0 && !e.isAlly && floor.tiles[e.y * floor.width + e.x]?.visible);
    if (t.kind === 'enemy') return [...weaponArtTargets(floor, h, t.range ?? 1, seen), ...this.aimRivals.filter((r) => !weaponArtBlock(floor, h, t.range ?? 1, r.x, r.y))];
    if (t.kind === 'adjacent') return t.kicks ?? [...seen, ...this.aimRivals].filter((e) => Math.max(Math.abs(e.x - h.x), Math.abs(e.y - h.y)) === 1);
    return [...seen, ...this.aimRivals];
  }

  private refreshTargeting(): void {
    this.clearGroup(this.targetingGroup);
    if (!this.targeting) return;
    // Range ring (phase 7 §3): arts and kicks outline every tile they can strike, by the same rule the action uses,
    // so reach reads the same for monsters and PvP rivals. Throws and wands fly to the first wall, so they have none.
    if (this.targeting.kind !== 'line') {
      const floor = this.engine.getFloor();
      const h = this.engine.state.hero;
      for (const { x, y } of aimReachTiles(floor, h, this.targeting)) {
        const m = tileMark('hover', 0xc9a46a, 0.94, 0.22);
        m.rotation.x = -Math.PI / 2;
        m.position.set(x, 0.043, y);
        m.userData.rangeRing = true;
        this.targetingGroup.add(m);
      }
    }
    const floor = this.engine.getFloor();
    const hero = this.engine.state.hero;
    if (this.targeting.strikesKegs) {
      for (const b of floor.barrels ?? []) {
        if (!b.intact || b.kind !== 'explosive' || !canAimAtKeg(floor, hero, b)) continue;
        const ring = sigilDecal('target', 0xff9745, 0.49, 0.95);
        ring.rotation.x = -Math.PI / 2;
        ring.position.set(b.x, 0.06, b.y);
        this.targetingGroup.add(ring);
      }
    }
    for (const e of this.aimTargets()) {
      const isMoment =
        !this.inMatch &&
        this.targeting.kind === 'enemy' &&
        'hp' in e &&
        weaponArtMoment(floor, hero, e as Enemy, { surprise: willSurpriseAttack(floor, hero, e as Enemy) }).active;
      const ring = sigilDecal('target', isMoment ? 0xfbbf24 : 0xc9a46a, e.isBoss ? 0.7 : 0.44, isMoment ? 0.9 : 0.6);
      ring.rotation.x = -Math.PI / 2;
      ring.position.set(e.x, 0.05, e.y);
      this.targetingGroup.add(ring);
      if (this.targeting.kind === 'line') continue;
      const out = this.targeting.kicks?.find((k) => k.x === e.x && k.y === e.y)?.outcome;
      if (out && out.kind !== 'unknown' && out.kind !== 'heavy') this.markLanding(this.targetingGroup, e, out);
      // a second ring drawn over everything, so a foe tucked behind a wall still shows it can be hit
      const xray = sigilDecal('target', isMoment ? 0xfde68a : 0xe8c98a, e.isBoss ? 0.7 : 0.44, isMoment ? 0.58 : 0.35);
      const m = xray.material as THREE.Material;
      m.depthTest = false;
      xray.renderOrder = 20;
      xray.rotation.x = -Math.PI / 2;
      xray.position.set(e.x, 0.06, e.y);
      this.targetingGroup.add(xray);
    }
  }

  /**
   * While aiming, a tap near a legal target takes it even when a wall or another model covers that spot (the ground
   * under the pointer is often a tile behind the wall). Measured in screen pixels against the foe's standing height.
   */
  private snapAim(clientX: number, clientY: number, groundTile: { x: number; y: number } | null): { x: number; y: number } | null {
    const t = this.targeting;
    if (!t) return null;
    const floor = this.engine.getFloor();
    if (t.kind === 'line' && groundTile) {
      const cell = floor.tiles[groundTile.y * floor.width + groundTile.x];
      if (cell && !isOpaque(cell.type) && cell.explored) return null;
    }
    const rect = this.renderer.domElement.getBoundingClientRect();
    const px = clientX - rect.left;
    const py = clientY - rect.top;
    const toPx = (x: number, y: number, z: number) => {
      const v = new THREE.Vector3(x, y, z).project(this.viewCam);
      return { x: ((v.x + 1) / 2) * rect.width, y: ((1 - v.y) / 2) * rect.height };
    };
    let best: { x: number; y: number; d: number } | null = null;
    for (const e of this.aimTargets()) {
      const a = toPx(e.x, 0, e.y);
      const b = toPx(e.x, 1.1 * (e.scale ?? 1), e.y);
      const side = toPx(e.x + 0.5, 0, e.y);
      const reach = Math.max(30, Math.hypot(side.x - a.x, side.y - a.y) * (e.isBoss ? 1.4 : 0.9));
      const d = distToSegment(px, py, a.x, a.y, b.x, b.y);
      if (d <= reach && (!best || d < best.d)) best = { x: e.x, y: e.y, d };
    }
    return best ? { x: best.x, y: best.y } : null;
  }

  /** The nearest awake foe in sight, within `reach` tiles. */
  private nearestThreat(x: number, z: number, reach = 2): { x: number; y: number } | null {
    const floor = this.engine.getFloor();
    let best: { x: number; y: number } | null = null;
    let bd = reach + 0.6;
    for (const e of floor.enemies) {
      if (e.hp <= 0 || e.isAlly || e.aiState !== 'hunting' || !floor.tiles[e.y * floor.width + e.x]?.visible) continue;
      const d = Math.max(Math.abs(e.x - x), Math.abs(e.y - z));
      if (d < bd) { bd = d; best = e; }
    }
    return best;
  }

  /** Point the aim marker at a tile chosen with the keyboard or a gamepad. */
  public showReticle(tile: { x: number; y: number }): void {
    this.showHover(tile);
    this.poke();
  }

  private showHover(tile: { x: number; y: number } | null): void {
    this.hoverTile = tile;
    if (!tile) {
      this.hoverMarker.visible = false;
      this.hoverTarget.visible = false;
      this.clearGroup(this.aimGroup);
      this.aimKey = '';
      return;
    }
    const floor = this.engine.getFloor();
    const foe = floor.enemies.find((e) => e.x === tile.x && e.y === tile.y && e.hp > 0 && !e.isAlly && floor.tiles[e.y * floor.width + e.x]?.visible)
      ?? this.aimRivals.find((r) => r.x === tile.x && r.y === tile.y);
    if (foe) {
      this.hoverTarget.visible = true;
      this.hoverTarget.position.set(foe.x, 0.05, foe.y);
      this.hoverTarget.scale.setScalar('isBoss' in foe && foe.isBoss ? 1.6 : 1);
      this.hoverMarker.visible = false;
    } else {
      this.hoverTarget.visible = false;
      this.hoverMarker.visible = true;
      this.hoverMarker.position.set(tile.x, 0.04, tile.y);
    }
    this.updateAim(tile);
  }

  /** Where a kicked foe lands, and an arrow to it. */
  private markLanding(group: THREE.Group, e: { x: number; y: number }, out: KickOutcome): void {
    const color = out.kind === 'open' ? 0xf1dfb4 : 0xff9745;
    const mark = tileMark(out.kind === 'open' ? 'hover' : 'aoe', color, 0.9, 0.85);
    mark.rotation.x = -Math.PI / 2;
    mark.position.set(out.x, 0.047, out.y);
    group.add(mark);
    const dx = out.x - e.x, dz = out.y - e.y;
    const length = Math.hypot(dx, dz);
    if (length <= 0) return;
    // Shorten both ends so the arrow clears the model and leaves the landing mark visible.
    const arrow = new THREE.Group();
    arrow.position.set(e.x, 0.19, e.y);
    arrow.rotation.y = Math.atan2(dx, dz);
    const mat = new THREE.MeshBasicMaterial({ color, depthTest: false, transparent: true, opacity: 0.95 });
    const shaft = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.04, length - 0.65), mat);
    shaft.position.z = length / 2;
    const tip = new THREE.Mesh(new THREE.ConeGeometry(0.15, 0.29, 6), mat);
    tip.rotation.x = Math.PI / 2;
    tip.position.z = length - 0.2;
    arrow.add(shaft, tip);
    group.add(arrow);
  }

  /** A foe the ground could finish (TW-403): boot prints where to stand, and where the kick sends it. Only the foe pointed at, or for a finger the nearest within two tiles. */
  private updateKickSpot(tile: { x: number; y: number }): void {
    const floor = this.engine.getFloor(), h = this.engine.state.hero;
    const foe = h.hp > 0 && Math.max(Math.abs(tile.x - h.x), Math.abs(tile.y - h.y)) <= KICK_SPOT_REACH
      ? floor.enemies.find((e) => e.x === tile.x && e.y === tile.y && e.hp > 0 && !e.isAlly && floor.tiles[e.y * floor.width + e.x]?.visible) : undefined;
    const spot = foe ? kickSetup(floor, h, foe, { heroes: [h, ...this.aimRivals] }) : null;
    const key = foe && spot ? `kick|${h.x},${h.y}|${foe.id}@${foe.x},${foe.y}|${spot.x},${spot.y}` : '';
    if (key === this.aimKey) return;
    this.aimKey = key;
    this.clearGroup(this.aimGroup);
    if (!foe || !spot) return;
    this.markLanding(this.aimGroup, foe, spot.out);
    if (spot.now) return; // already there: the arrow says it all
    const stand = tileMark('hover', 0xffd27a, 0.94, 0.95);
    stand.rotation.x = -Math.PI / 2;
    stand.position.set(spot.x, 0.05, spot.y);
    // the foe often stands between: the whole tile is lit, the prints show through, and a line runs on to the arrow
    const wash = new THREE.Mesh(new THREE.PlaneGeometry(0.94, 0.94).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xffb347, transparent: true, opacity: 0.38, depthWrite: false }));
    wash.position.set(spot.x, 0.045, spot.y);
    const boots = footprintDecal(0xffe2a6, 1, Math.atan2(spot.x - foe.x, spot.y - foe.y));
    boots.position.set(spot.x, 0.055, spot.y);
    boots.scale.setScalar(1.5);
    (boots.material as THREE.MeshBasicMaterial).depthTest = false;
    boots.renderOrder = 11; // under the badges (12)
    const dx = foe.x - spot.x, dz = foe.y - spot.y;
    const line = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.03, Math.hypot(dx, dz)), new THREE.MeshBasicMaterial({ color: 0xffd27a, depthTest: false, transparent: true, opacity: 0.6 }));
    line.position.set(spot.x + dx / 2, 0.12, spot.y + dz / 2);
    line.rotation.y = Math.atan2(dx, dz);
    this.aimGroup.add(wash, stand, boots, line);
  }

  /** The aim preview: flight pips + blast targets for throws/wands, or secondary splash targets for weapon arts. */
  private updateAim(tile: { x: number; y: number }): void {
    const t = this.targeting;
    if (!t) return this.updateKickSpot(tile);
    const h = this.engine.state.hero;
    const fam = weaponFamily(h.equipment.weapon) ?? 'sword';
    const key = t && (t.kind === 'line' || t.kind === 'enemy') ? `${t.kind}:${fam}|${h.x},${h.y}>${tile.x},${tile.y}|${t.aoe ?? 0}` : '';
    if (key === this.aimKey) return;
    this.aimKey = key;
    this.clearGroup(this.aimGroup);
    if (!t || (tile.x === h.x && tile.y === h.y)) return;
    const floor = this.engine.getFloor();
    if (t.kind === 'enemy') {
      const target = floor.enemies.find((e) => e.x === tile.x && e.y === tile.y && e.hp > 0 && !e.isAlly);
      if (!target || weaponArtBlock(floor, h, t.range ?? 1, tile.x, tile.y) !== null) return;
      const extras: { x: number; y: number; isBoss?: boolean }[] = [];
      if (fam === 'sword') {
        for (const e of floor.enemies) {
          if (e.id === target.id || e.hp <= 0 || e.isAlly) continue;
          if (Math.max(Math.abs(e.x - h.x), Math.abs(e.y - h.y)) <= 1 && weaponArtBlock(floor, h, 1, e.x, e.y) === null) {
            extras.push(e);
            if (extras.length >= 2) break;
          }
        }
      } else if (fam === 'spear' && Math.max(Math.abs(tile.x - h.x), Math.abs(tile.y - h.y)) === 2) {
        const mx = h.x + Math.sign(tile.x - h.x);
        const my = h.y + Math.sign(tile.y - h.y);
        const mid = floor.enemies.find((e) => e.x === mx && e.y === my && e.hp > 0 && !e.isAlly && e.id !== target.id);
        if (mid) extras.push(mid);
      }
      for (const ex of extras) {
        const ring = sigilDecal('target', 0xfbbf24, ex.isBoss ? 0.68 : 0.44, 0.85);
        ring.rotation.x = -Math.PI / 2;
        ring.position.set(ex.x, 0.056, ex.y);
        this.aimGroup.add(ring);
      }
      return;
    }
    if (t.kind !== 'line') return;
    const line = bresenhamLine(h.x, h.y, tile.x, tile.y);
    let land = { x: h.x, y: h.y };
    for (let i = 1; i < line.length; i++) {
      const pt = line[i];
      const cell = floor.tiles[pt.y * floor.width + pt.x];
      if (!cell?.visible) return; // no flight or blast prediction through fog
      if (stopsProjectile(cell)) break;
      land = pt;
      if (floor.enemies.some((e) => e.x === pt.x && e.y === pt.y && e.hp > 0) || this.aimRivals.some((r) => r.x === pt.x && r.y === pt.y)) break;
    }
    const lineMat = 0xead9b0;
    for (let i = 1; i < line.length; i++) {
      const pt = line[i];
      if ((land.x === h.x && land.y === h.y) || (pt.x === land.x && pt.y === land.y)) break;
      const pip = tileMark('aim', lineMat, 0.42, 0.55);
      pip.rotation.x = -Math.PI / 2;
      pip.position.set(pt.x, 0.045, pt.y);
      this.aimGroup.add(pip);
    }
    const chain = t.strikesKegs && land.x === tile.x && land.y === tile.y
      ? visibleKegChain(floor, land.x, land.y) : [];
    const r = Math.max(t.aoe ?? 0, chain.length ? 1 : 0);
    const covered: { x: number; y: number }[] = [];
    const area = new Set<number>();
    for (const center of chain.length ? chain : [land]) {
      const radius = center.x === land.x && center.y === land.y ? r : 1;
      for (let y = center.y - radius; y <= center.y + radius; y++) {
        for (let x = center.x - radius; x <= center.x + radius; x++) {
          if (x < 0 || y < 0 || x >= floor.width || y >= floor.height) continue;
          const index = y * floor.width + x;
          const cell = floor.tiles[index];
          if (!cell?.visible || isOpaque(cell.type) || area.has(index)) continue;
          area.add(index);
          const onYou = r > 0 && (t.hurtsYou || chain.length > 0) && x === h.x && y === h.y;
          const m = tileMark(r > 0 ? 'aoe' : 'hover', onYou ? 0xef4444 : r > 0 ? 0xa9dcff : 0xf1dfb4, 0.96, r > 0 ? 0.95 : 0.8);
          if (r > 0 && !onYou) covered.push({ x, y });
          m.rotation.x = -Math.PI / 2;
          m.position.set(x, 0.046, y);
          this.aimGroup.add(m);
        }
      }
    }
    if (covered.length) {
      // a cool wash under the outlines: torchlit stone swallows warm ones, and warm marks belong to the foes. One draw call.
      const wash = new THREE.InstancedMesh(new THREE.PlaneGeometry(0.94, 0.94).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0x7cc4f5, transparent: true, opacity: 0.2, depthWrite: false }), covered.length);
      covered.forEach((p, i) => wash.setMatrixAt(i, new THREE.Matrix4().makeTranslation(p.x, 0.044, p.y)));
      wash.instanceMatrix.needsUpdate = true;
      wash.frustumCulled = false;
      this.aimGroup.add(wash);
    }
    if (r > 0) {
      const c = tileMark('hover', 0xf1dfb4, 0.96, 0.8);
      c.rotation.x = -Math.PI / 2;
      c.position.set(land.x, 0.048, land.y);
      this.aimGroup.add(c);
      for (const e of [...floor.enemies.filter((x) => x.hp > 0 && !x.isAlly), ...this.aimRivals]) {
        const cell = floor.tiles[e.y * floor.width + e.x];
        if (!cell?.visible || isOpaque(cell.type)) continue;
        if (area.has(e.y * floor.width + e.x)) {
          const hitRing = sigilDecal('target', 0xef4444, 'isBoss' in e && e.isBoss ? 0.72 : 0.48, 0.92);
          hitRing.rotation.x = -Math.PI / 2;
          hitRing.position.set(e.x, 0.056, e.y);
          this.aimGroup.add(hitRing);
        }
      }
    }
  }

  /** #2596: Highlight a newly spotted enemy when auto-walk is interrupted. */
  public highlightInterruptedTarget(x: number, y: number, label = '!'): void {
    // timed like every other floor glow: without this entry the marker stayed on the floor after the enemy moved or died
    const mesh = this.floorGlow(x, y, 0xef4444, 0.72, 0);
    this.transientFx.push({ mesh, age: 0, life: 1.4, kind: 'glow', peak: 0.85 });
    this.addFloater(label, '#f87171', x, 1.35, y, 1.15, 'hurt');
    this.poke();
  }

  public setPreviewPath(path: { x: number; y: number }[]): void {
    this.previewPath = path;
    this.lastHoverSig = ''; // a path set or cleared by a walk must not stop the hovered tile from showing its own again
    // Dispose any legacy non-pooled marker meshes first (also satisfies self-heal cleanup tests).
    if (this.pathMarkers?.length) {
      for (const m of this.pathMarkers) {
        if (m !== this.previewStepInst && m !== this.previewDestMesh) {
          this.overlayGroup.remove(m);
          disposeObject(m);
        }
      }
    }
    const sig = path.length === 0 ? '' : path.map((p) => `${p.x},${p.y}`).join(';');
    if (sig === this.previewPathSig && this.previewDestMesh && path.length > 0) {
      this.pathMarkers = [];
      if (this.previewStepInst && path.length > 1) this.pathMarkers.push(this.previewStepInst);
      this.pathMarkers.push(this.previewDestMesh);
      return;
    }
    this.previewPathSig = sig;
    this.pathMarkers = [];

    if (path.length === 0) {
      if (this.previewStepInst) {
        this.previewStepInst.count = 0;
        this.previewStepInst.visible = false;
      }
      if (this.previewDestMesh) this.previewDestMesh.visible = false;
      return;
    }

    const stepCount = path.length - 1;
    if (stepCount > 0) {
      const cap = Math.max(64, stepCount);
      if (!this.previewStepInst || this.previewStepInst.instanceMatrix.count < stepCount) {
        if (this.previewStepInst) {
          this.overlayGroup.remove(this.previewStepInst);
          this.previewStepInst.dispose();
        }
        this.previewStepGeo.userData.shared = true;
        this.previewStepMat.userData.shared = true;
        const inst = new THREE.InstancedMesh(this.previewStepGeo, this.previewStepMat, cap);
        inst.frustumCulled = false;
        inst.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
        this.previewStepInst = inst;
      }
      if (this.previewStepInst.parent !== this.overlayGroup) {
        this.overlayGroup.add(this.previewStepInst);
      }
      const m = new THREE.Matrix4().makeRotationX(-Math.PI / 2);
      for (let i = 0; i < stepCount; i++) {
        const pt = path[i];
        m.setPosition(pt.x, 0.05, pt.y);
        this.previewStepInst.setMatrixAt(i, m);
      }
      this.previewStepInst.count = stepCount;
      this.previewStepInst.visible = true;
      this.previewStepInst.instanceMatrix.needsUpdate = true;
      this.pathMarkers.push(this.previewStepInst);
    } else if (this.previewStepInst) {
      this.previewStepInst.count = 0;
      this.previewStepInst.visible = false;
    }

    if (!this.previewDestMesh) {
      const dest = sigilDecal('target', 0xf1dfb4, 0.36, 0.75);
      dest.geometry.userData.shared = true;
      (dest.material as THREE.Material).userData.shared = true;
      dest.rotation.x = -Math.PI / 2;
      this.previewDestMesh = dest;
    }
    if (this.previewDestMesh.parent !== this.overlayGroup) {
      this.overlayGroup.add(this.previewDestMesh);
    }
    const lastPt = path[path.length - 1];
    this.previewDestMesh.position.set(lastPt.x, 0.05, lastPt.y);
    this.previewDestMesh.visible = true;
    this.pathMarkers.push(this.previewDestMesh);
  }

  /** Default orthographic vertical frustum sized so rooms read well on desktop, landscape, and portrait phones. */
  private defaultFrustumFor(w: number, h: number): number {
    const aspect = w / Math.max(1, h);
    if (w >= 1000 && h >= 700) return 9.5;
    if (h < 500 && w > h * 1.5) return 8;
    // Portrait phones: keep ~8.2 tiles visible horizontally so the room isn't cropped on left & right
    if (aspect < 0.85) return Math.min(18, Math.max(12.5, 8.2 / Math.max(0.42, aspect)));
    return 11.5;
  }

  private handleResize(): void {
    this.poke();
    const w = Math.max(1, this.container.clientWidth);
    const h = Math.max(1, this.container.clientHeight);
    const aspect = w / h;
    const fs = this.frustumSize * this.camModeZoom;
    this.camera.left = (-fs * aspect) / 2;
    this.camera.right = (fs * aspect) / 2;
    this.camera.top = fs / 2;
    this.camera.bottom = -fs / 2;
    // shift the picture so the camera's target (the hero) lands mid-way between the top and bottom HUD
    const offY = Math.max(-h * 0.15, Math.min(h * 0.15, (this.hudInsetBottom - this.hudInsetTop) / 2));
    if (Math.abs(offY) >= 2) this.camera.setViewOffset(w, h, 0, Math.round(offY), w, h);
    else this.camera.clearViewOffset();
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h);
    if (this.postEnabled) {
      // Keep the post-processing targets at the same resolution as the drawing buffer
      // after a quality change; EffectComposer caches its pixel ratio at construction.
      this.composer.setPixelRatio(this.renderer.getPixelRatio());
      this.composer.setSize(w, h);
    }
  }

  private bindEvents(): void {
    const dom = this.renderer.domElement;
    dom.style.touchAction = 'none';

    dom.addEventListener('contextmenu', (e) => e.preventDefault());

    dom.addEventListener('pointerdown', (e) => {
      this.poke();
      this.byTouch = e.pointerType === 'touch';
      if (e.pointerType === 'touch') {
        try {
          dom.setPointerCapture(e.pointerId);
        } catch {
          // ignore if capture is unavailable
        }
        this.activeTouches.set(e.pointerId, { x: e.clientX, y: e.clientY });
        if (this.activeTouches.size === 2) {
          this.pinchDrift = { x: 0, y: 0 };
          this.pinchPanning = false;
          this.pinchTwist = 0;
          this.pinchTwisting = false;
          this.wasPinching = true;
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
        this.panFromHere();
        this.followHero = false;
      } else {
        this.dragging = 'none';
      }
    });

    dom.addEventListener('pointermove', (e) => {
      this.poke();
      if (e.pointerType === 'touch' && this.activeTouches.has(e.pointerId)) {
        const before = [...this.activeTouches.values()];
        this.activeTouches.set(e.pointerId, { x: e.clientX, y: e.clientY });
        if (this.activeTouches.size === 2) {
          const after = [...this.activeTouches.values()];
          const gesture = twoFingerDelta([before[0], before[1]], [after[0], after[1]]);
          // A pure pinch wobbles the midpoint a little; keep following the hero until the fingers travel together.
          if (this.pinchPanning) this.panBy(gesture.dx, gesture.dy);
          else {
            this.pinchDrift.x += gesture.dx;
            this.pinchDrift.y += gesture.dy;
            if (Math.hypot(this.pinchDrift.x, this.pinchDrift.y) > 14) {
              this.pinchPanning = true;
              this.panBy(this.pinchDrift.x, this.pinchDrift.y);
            }
          }
          if (gesture.zoomFactor !== 1) this.takeCamera();
          if (gesture.zoomFactor !== 1) this.setZoom(this.frustumSize * gesture.zoomFactor);
          // #2769 twist to turn the view: the map turns with the fingers, once the twist is clearly meant (a pinch alone
          // tilts the finger line a few degrees)
          if (this.pinchTwisting) this.targetYaw += gesture.rotation;
          else {
            this.pinchTwist += gesture.rotation;
            if (Math.abs(this.pinchTwist) > TWIST_START) {
              this.pinchTwisting = true;
              this.targetYaw += this.pinchTwist;
            }
          }
          this.wasPinching = true;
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
        this.panBy(dx, dy);
        this.dragStart = { x: e.clientX, y: e.clientY };
        return;
      }

      const tile = this.pickTile(e.clientX, e.clientY);
      const tSpec = this.targeting;
      const hoverSig = tile
        ? `${tile.x},${tile.y}|${this.engine.state.turn}|${this.builtDepth}|${tSpec ? `${tSpec.kind}:${tSpec.range ?? 0}:${tSpec.aoe ?? 0}` : ''}`
        : '';
      if (hoverSig === this.lastHoverSig) return;
      this.showHover(tile);
      if (tile) this.callbacks.onTileHover(tile.x, tile.y);
      this.lastHoverSig = hoverSig; // last: the hover's own preview path clears it
    });

    dom.addEventListener('pointerup', (e) => {
      this.poke();
      if (e.pointerType === 'touch') {
        this.activeTouches.delete(e.pointerId);
        if (this.wasPinching) {
          if (this.activeTouches.size === 0) this.wasPinching = false;
          this.dragging = 'none';
          return;
        }
      }
      const wasDragging = this.dragging !== 'none' && this.dragMoved;
      this.dragging = 'none';
      if (wasDragging || (e.pointerType === 'mouse' && e.button !== 0) || e.shiftKey) return;
      const tile = this.pickTile(e.clientX, e.clientY);
      if (!tile) this.callbacks.onTapNowhere?.();
      if (tile) {
        this.callbacks.onTileClick(tile.x, tile.y);
      }
    });

    dom.addEventListener('pointercancel', (e) => {
      this.activeTouches.delete(e.pointerId);
      if (this.activeTouches.size === 0) this.wasPinching = false;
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
    this.raycaster.setFromCamera(this.pointer, this.viewCam as THREE.PerspectiveCamera | THREE.OrthographicCamera);
    const ray = this.raycaster.ray;
    const hit = new THREE.Vector3();
    if (!ray.intersectPlane(this.groundPlane, hit)) return null;
    const floor = this.engine.getFloor();
    const gx = Math.round(hit.x);
    const gy = Math.round(hit.z);
    const ground = gx < 0 || gy < 0 || gx >= floor.width || gy >= floor.height ? null : { x: gx, y: gy };
    // Aiming: a legal target near the tap wins over walls and floor (Arc Sweep at a foe against a wall)
    if (this.targeting) {
      const snapped = this.snapAim(clientX, clientY, ground);
      if (snapped) return snapped;
    }
    // Tall things first (#2752, #2753): a tap on the visible part of a door, the alchemy pot, an NPC or a foe used to
    // fall through to the floor one or two tiles behind it, so the door 'didn't open' and the pot or ghost 'didn't
    // respond'. The nearest standing box the ray passes through wins; otherwise the ground tile under the pointer.
    // Walls count too: a tap on a wall face means the open tile in front of that face, not the floor behind the wall.
    const tall = pickTallTile(floor, ray.origin, ray.direction, this.engine.getVisibleEnemies(), this.wallCoords, this.wallScales);
    if (tall) return tall;
    return ground;
  }

  /** Enemy attacks of one turn play one after another (#2588 item 7), so you can see who hit you. */
  private staggerQueue: { due: number; ev: SimEvent }[] = [];
  private batchAttacks = 0;
  private batchDelay = 0;
  private batchOpen = false;

  private handleSimEvent(ev: SimEvent): void {
    this.poke();
    this.lastEventAt = performance.now();
    if (!this.batchOpen) {
      // events of one engine turn arrive in one task; a microtask closes the batch
      this.batchOpen = true;
      queueMicrotask(() => {
        this.batchOpen = false;
        this.batchAttacks = 0;
        this.batchDelay = 0;
      });
    }
    const heroId = this.engine.state.hero.id;
    const enemyAttack = ev.type === 'attack' && ev.attackerId !== 'hero' && ev.attackerId !== heroId;
    if (enemyAttack && !this.reduceMotion && this.animSpeed <= 2.5) {
      const i = this.batchAttacks++;
      this.batchDelay = Math.min(i, 5) * (70 / Math.max(1, this.animSpeed));
    }
    // once one event of the turn is held back, the rest of the turn's hits, damage and deaths follow in order;
    // movement and state updates go straight through so positions stay current
    const passThrough = ev.type === 'state_updated' || ev.type === 'actor_moved';
    if (this.batchDelay > 0 && !passThrough) {
      this.staggerQueue.push({ due: performance.now() + this.batchDelay, ev });
      return;
    }
    this.applySimEvent(ev);
  }

  private flushStaggered(now: number, all = false): void {
    while (this.staggerQueue.length && (all || this.staggerQueue[0].due <= now)) {
      this.applySimEvent(this.staggerQueue.shift()!.ev);
    }
  }

  private applySimEvent(ev: SimEvent): void {
    // Event streams may contain actions outside the local player's field of view.
    if (!visibleEffectEvent(this.engine.getFloor(), ev)) return;
    const wait = this.blastWait(ev);
    if (wait > 0) { this.queueImpact(wait + 0.01, undefined, () => this.applySimEvent(ev)); return; }
    switch (ev.type) {
      case 'floor_changed':
        // Old-floor callbacks cannot safely be replayed against a new visibility map.
        this.clearKegRolls();
        this.pendingImpacts.clear();
        this.staggerQueue.length = 0;
        this.clearGroup(this.fxGroup);
        this.projectiles.length = this.slashes.length = this.transientFx.length = 0;
        this.floorSplats.clear();
        this.projectilePool.clear();
        this.lightPool.clear();
        for (const dying of this.dyingActors) { this.actorsGroup.remove(dying.root); disposeObject(dying.root); }
        this.dyingActors.length = this.floaters.length = this.glowPulses.length = 0;
        this.pool.clear();
        this.builtDepth = -1;
        this.rebuildFloor();
        this.syncEntities(true);
        this.recenter(true);
        this.arrivalFx();
        this.justArrived = true;
        break;
      case 'actor_moved': {
        const rec = this.actorPositions.get(ev.actorId);
        // a jump across the room is not a walk (#2719): a wisp where they were, a clear ring where they are
        if (rec && Math.max(Math.abs(ev.toX - ev.fromX), Math.abs(ev.toY - ev.fromY)) > 2) {
          this.jumpFx(ev.fromX, ev.fromY, false);
          this.jumpFx(ev.toX, ev.toY, true);
        }
        if (rec) {
          rec.targetX = ev.toX;
          rec.targetZ = ev.toY;
        }
        break;
      }
      case 'attack': {
        this.showAttack(ev);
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
            this.addFloater(`-${ev.amount}`, '#ef4444', ev.x, 1.05, ev.y, 0.9, 'bleed');
            emitEffect(this.pool, 'bleed', { x: ev.x, z: ev.y });
            if (ev.targetId === this.engine.state.hero.id || ev.targetId === 'hero') {
              this.triggerImpact(0.22, 0);
            }
          } else if (isPoison) {
            this.addFloater(`-${ev.amount}`, '#a3e635', ev.x, 1.02, ev.y, 0.9, 'poison');
            emitEffect(this.pool, 'poison', { x: ev.x, z: ev.y, intensity: 0.65 });
          } else if (isBurn) {
            this.addFloater(`-${ev.amount}`, '#fb923c', ev.x, 1.02, ev.y, 0.9, 'burn');
            emitEffect(this.pool, 'fire', { x: ev.x, z: ev.y, intensity: 0.6 });
          } else {
            this.addFloater(`-${ev.amount}`, '#f87171', ev.x, 1.0, ev.y, 1, 'hurt');
            this.spawnBurst(ev.x, 0.45, ev.y, 0xef4444, 6);
          }
        }
        break;
      }
      case 'heal':
        // a soft rise of green-gold motes; tiny regen ticks stay quiet so a long rest isn't a firework
        this.addFloater(`+${ev.amount}`, '#86efac', ev.x, 1.0, ev.y, ev.amount >= 3 ? 1 : 0.8, 'heal');
        emitEffect(this.pool, 'holy', { x: ev.x, z: ev.y, intensity: ev.amount >= 3 ? 0.9 : 0.25 });
        break;
      case 'death': {
        // a death waits for the blow that caused it to land on screen
        const due = this.impactDueFor(ev.actorId);
        if (due > 0) this.queueImpact(due + 0.01, undefined, () => this.showDeath(ev));
        else this.showDeath(ev);
        break;
      }
      case 'projectile': {
        const dist = Math.hypot(ev.toX - ev.fromX, ev.toY - ev.fromY);
        const flightDuration = projectilePresentationDuration(projectileDurationForDistance(dist, ev.style), this.animSpeed, this.reduceMotion);
        // Instant contact must not leave a projectile visibly arriving after its impact.
        if (flightDuration === 0) break;
        const hero = this.engine.state.hero;
        let release = 0;
        const shooterVis = ev.actorId
          ? this.visualFor(ev.actorId)
          : ev.fromX === hero.x && ev.fromY === hero.y
            ? this.heroVisual
            : undefined;
        if (shooterVis && (ev.toX !== ev.fromX || ev.toY !== ev.fromY)) {
          const ddx = ev.toX - ev.fromX;
          const ddz = ev.toY - ev.fromY;
          const l = Math.hypot(ddx, ddz) || 1;
          const isEnemyShooter = shooterVis !== this.heroVisual && !this.allyVisuals.has(ev.actorId ?? '');
          const mv: AttackMove = ev.style === 'arrow' ? 'draw' : isEnemyShooter ? enemyMove(shooterVis.kind ?? '', true) : 'flick';
          const dur = MOVE_TIMING[mv].duration / this.animSpeed;
          // #2713: an arrow is drawn first and leaves as the string snaps forward
          if (mv === 'draw') release = MOVE_TIMING.draw.impactAt * dur;
          if (shooterVis.lunge.t <= 0 && !this.reduceMotion) {
            shooterVis.lunge = { dx: (ddx / l) * MOVE_TIMING[mv].reach, dz: (ddz / l) * MOVE_TIMING[mv].reach, t: 1, style: mv, speed: 1 / dur };
            shooterVis.missed = false;
          }
          shooterVis.aim = { yaw: Math.atan2(ddx, ddz), hold: Math.max(shooterVis.aim?.hold ?? 0, dur + 0.12) };
        }
        const colHex = new THREE.Color(ev.color).getHex();
        const mesh = this.projectilePool.acquire(colHex, ev.style, glowTexture());
        const spell = ev.style && ev.style !== 'arrow' && ev.style !== 'bolt';
        if (!mesh.getObjectByName('flightRibbon')) {
          if (ev.style === 'arrow' || ev.style === 'bolt') {
            const shooterEnchant = this.engine.state.hero.equipment.weapon?.enchant;
            const ribbonColor = enchantTrailColor(shooterEnchant, false, false);
            const ribbon = createFlightRibbonMesh(ribbonColor);
            ribbon.name = 'flightRibbon';
            mesh.add(ribbon);
          } else if (spell) {
            const ribbonCol = ev.style === 'shadow' || ev.style === 'corruption' ? 0xa855f7 : colHex;
            const ribbon = createFlightRibbonMesh(ribbonCol, 0.58, 0.095, 0.48);
            ribbon.name = 'flightRibbon';
            mesh.add(ribbon);
          }
        }
        const from = this.getProjectileOrigin(shooterVis, ev.fromX, ev.fromY, ev.toX, ev.toY);
        const to = new THREE.Vector3(ev.toX, 0.4, ev.toY);
        mesh.position.copy(from);
        mesh.lookAt(to);
        this.fxGroup.add(mesh);
        const glowColor = ev.style === 'shadow' || ev.style === 'corruption' ? 0x7c3aed : colHex;
        const glow = spell ? this.floorGlow(from.x, from.z, glowColor, 0.65, 0.52) : undefined;
        const light = spell && this.combatFlashes
          ? this.lightPool.spawn(from.x, from.y + 0.15, from.z, glowColor, 1.35, 3.2, flightDuration + 0.12)
          : null;
        this.projectiles.push({
          mesh,
          from,
          to,
          t: -release / flightDuration,
          duration: flightDuration,
          color: colHex,
          trailAccum: 0,
          style: ev.style,
          glow,
          light,
        });
        mesh.visible = release === 0;
        this.lastShot = { x: ev.toX, y: ev.toY, at: performance.now(), lands: release + flightDuration };
        break;
      }
      case 'zap_fx': {
        const colHex = new THREE.Color(ev.color).getHex();
        const from = this.getProjectileOrigin(this.heroVisual, ev.fromX, ev.fromY, ev.toX, ev.toY);
        const to = new THREE.Vector3(ev.toX, 0.4, ev.toY);
        const dist = Math.hypot(ev.toX - ev.fromX, ev.toY - ev.fromY);
        const zapStyle: ProjectileStyle =
          ev.wandKind === 'wand_fireblast'
            ? 'fire'
            : ev.wandKind === 'wand_frost'
              ? 'frost'
              : ev.wandKind === 'wand_lightning'
                ? 'lightning'
                : ev.wandKind === 'wand_corruption' || ev.wandKind === 'wand_hush'
                  ? 'shadow'
                  : 'arcane';
        const arrivalDelay = projectilePresentationDuration(projectileDurationForDistance(dist, zapStyle), this.animSpeed, this.reduceMotion);

        if (ev.wandKind === 'wand_fireblast') {
          const beamDist = Math.max(1, from.distanceTo(to));
          const cone = new THREE.Mesh(
            new THREE.ConeGeometry(0.75, beamDist, 10, 1, true),
            new THREE.MeshBasicMaterial({ color: 0xf97316, transparent: true, opacity: 0.55, side: THREE.DoubleSide, forceSinglePass: true, depthWrite: false, blending: THREE.AdditiveBlending })
          );
          cone.position.copy(from).lerp(to, 0.5);
          cone.lookAt(to);
          cone.rotateX(-Math.PI / 2);
          cone.userData.effectPath = [ev.fromX, ev.fromY, ev.toX, ev.toY];
          this.fxGroup.add(cone);
          this.transientFx.push({ mesh: cone, age: 0, life: 0.36, kind: 'cone' });
          this.queueImpact(arrivalDelay, undefined, () => {
            if (!visibleEffectTile(this.engine.getFloor(), ev.toX, ev.toY)) return;
            emitEffect(this.pool, 'fire', { x: ev.toX, z: ev.toY, intensity: 1.35 });
            if (this.combatFlashes) this.lightPool.spawn(ev.toX, 0.65, ev.toY, 0xf97316, 1.8, 3.8, 0.45);
          });
        } else if (ev.wandKind === 'wand_frost') {
          this.queueImpact(arrivalDelay, undefined, () => {
            if (!visibleEffectTile(this.engine.getFloor(), ev.toX, ev.toY)) return;
            const patch = new THREE.Mesh(
              new THREE.CircleGeometry(0.9, 12),
              new THREE.MeshBasicMaterial({ color: 0xbae6fd, transparent: true, opacity: 0.6, depthWrite: false })
            );
            patch.rotation.x = -Math.PI / 2;
            patch.position.set(ev.toX, 0.045, ev.toY);
            this.fxGroup.add(patch);
            this.transientFx.push({ mesh: patch, age: 0, life: 1.2, kind: 'patch' });
            emitEffect(this.pool, 'frost', { x: ev.toX, z: ev.toY, intensity: 1.6 });
            if (this.combatFlashes) this.lightPool.spawn(ev.toX, 0.55, ev.toY, 0x38bdf8, 1.5, 3.4, 0.35);
          });
        } else if (ev.wandKind === 'wand_corruption') {
          this.queueImpact(arrivalDelay, undefined, () => {
            if (!visibleEffectTile(this.engine.getFloor(), ev.toX, ev.toY)) return;
            emitEffect(this.pool, 'shadow', { x: ev.toX, z: ev.toY, intensity: 1.6 });
            this.spawnShockwaveRing(ev.toX, ev.toY, 0xa855f7, 0.38);
            if (this.combatFlashes) this.lightPool.spawn(ev.toX, 0.6, ev.toY, 0xa855f7, 1.4, 3.2, 0.35);
          });
        } else if (ev.wandKind === 'wand_blast_wave') {
          this.queueImpact(arrivalDelay, undefined, () => {
            if (!visibleEffectTile(this.engine.getFloor(), ev.toX, ev.toY)) return;
            this.spawnShockwaveRing(ev.toX, ev.toY, 0xe2e8f0, 0.42);
            this.spawnBurst(ev.toX, 0.35, ev.toY, 0xcbd5e1, 14);
            if (this.combatFlashes) this.lightPool.spawn(ev.toX, 0.6, ev.toY, 0xe2e8f0, 1.6, 3.5, 0.28);
          });
        } else if (ev.wandKind === 'wand_tides' || ev.wandKind === 'wand_dawn' || ev.wandKind === 'wand_hush') {
          const kind = ev.wandKind;
          this.queueImpact(arrivalDelay, undefined, () => {
            if (!visibleEffectTile(this.engine.getFloor(), ev.toX, ev.toY)) return;
            emitEffect(this.pool, kind === 'wand_dawn' ? 'holy' : kind === 'wand_tides' ? 'frost' : 'arcane', { x: ev.toX, z: ev.toY, color: colHex, intensity: kind === 'wand_hush' ? 0.7 : 1.3 });
            if (kind === 'wand_tides' || kind === 'wand_dawn') this.spawnShockwaveRing(ev.toX, ev.toY, colHex, kind === 'wand_dawn' ? 1.1 : 0.7);
            if (kind === 'wand_dawn' && this.combatFlashes) this.lightPool.spawn(ev.toX, 0.8, ev.toY, colHex, 2, 4.5, 0.5);
          });
        } else if (ev.wandKind === 'wand_regrowth') {
          this.queueImpact(arrivalDelay, undefined, () => {
            if (!visibleEffectTile(this.engine.getFloor(), ev.toX, ev.toY)) return;
            emitEffect(this.pool, 'poison', { x: ev.toX, z: ev.toY, color: 0x22c55e, intensity: 1.3 });
            this.spawnBurst(ev.toX, 0.45, ev.toY, 0xbef264, 10);
          });
        } else if (ev.wandKind === 'wand_warding') {
          this.queueImpact(arrivalDelay, undefined, () => {
            if (!visibleEffectTile(this.engine.getFloor(), ev.toX, ev.toY)) return;
            this.spawnShockwaveRing(ev.toX, ev.toY, 0x2dd4bf, 0.55);
            emitEffect(this.pool, 'arcane', { x: ev.toX, z: ev.toY, color: 0x2dd4bf, intensity: 1.3 });
            if (this.combatFlashes) this.lightPool.spawn(ev.toX, 0.6, ev.toY, 0x2dd4bf, 1.4, 3.2, 0.38);
          });
        } else if (ev.wandKind === 'wand_disintegration') {
          const beamDist = Math.max(0.5, from.distanceTo(to));
          const beam = new THREE.Mesh(
            new THREE.CylinderGeometry(0.08, 0.08, beamDist, 8),
            new THREE.MeshBasicMaterial({ color: 0xe879f9, transparent: true, opacity: 0.9, depthWrite: false, blending: THREE.AdditiveBlending })
          );
          beam.position.copy(from).lerp(to, 0.5);
          beam.lookAt(to);
          beam.rotateX(Math.PI / 2);
          beam.userData.effectPath = [ev.fromX, ev.fromY, ev.toX, ev.toY];
          this.fxGroup.add(beam);
          this.transientFx.push({ mesh: beam, age: 0, life: 0.38, kind: 'beam' });
          this.queueImpact(arrivalDelay * 0.4, undefined, () => {
            if (!visibleEffectTile(this.engine.getFloor(), ev.toX, ev.toY)) return;
            this.spawnBurst(ev.toX, 0.5, ev.toY, 0xe879f9, 14);
            if (this.combatFlashes) this.lightPool.spawn(ev.toX, 0.6, ev.toY, 0xe879f9, 1.6, 3.5, 0.32);
          });
        } else {
          this.queueImpact(arrivalDelay, undefined, () => {
            if (!visibleEffectTile(this.engine.getFloor(), ev.toX, ev.toY)) return;
            emitEffect(this.pool, ev.wandKind === 'tome' ? 'holy' : 'arcane', { x: ev.toX, z: ev.toY, color: colHex, intensity: 1.2 });
            if (this.combatFlashes) this.lightPool.spawn(ev.toX, 0.6, ev.toY, colHex, 1.4, 3.2, 0.32);
          });
        }
        break;
      }
      case 'lightning_arc': {
        const pts = ev.points;
        const colHex = new THREE.Color(ev.color).getHex();
        for (let i = 0; i < pts.length - 1; i++) {
          const a = new THREE.Vector3(pts[i].x, 0.55, pts[i].y);
          const b = new THREE.Vector3(pts[i + 1].x, 0.55, pts[i + 1].y);
          const jag: THREE.Vector3[] = [a];
          const segs = 5;
          for (let s = 1; s < segs; s++) {
            const p = a.clone().lerp(b, s / segs);
            p.x += (Math.random() - 0.5) * 0.28;
            p.y += (Math.random() - 0.5) * 0.2;
            p.z += (Math.random() - 0.5) * 0.28;
            jag.push(p);
          }
          jag.push(b);
          const lineGeo = new THREE.BufferGeometry().setFromPoints(jag);
          const lineMat = new THREE.LineBasicMaterial({ color: colHex, transparent: true, opacity: 1 });
          const bolt = new THREE.Line(lineGeo, lineMat);
          bolt.userData.effectPath = [pts[i].x, pts[i].y, pts[i + 1].x, pts[i + 1].y];
          this.fxGroup.add(bolt);
          this.transientFx.push({ mesh: bolt, age: 0, life: 0.36, kind: 'beam' });
          // Secondary electrical fork branching off the midpoint
          const mid = jag[Math.floor(jag.length / 2)];
          const forkEnd = mid.clone().add(new THREE.Vector3((Math.random() - 0.5) * 0.75, (Math.random() - 0.5) * 0.35, (Math.random() - 0.5) * 0.75));
          const forkMid = mid.clone().lerp(forkEnd, 0.5).add(new THREE.Vector3((Math.random() - 0.5) * 0.2, 0.08, (Math.random() - 0.5) * 0.2));
          const forkGeo = new THREE.BufferGeometry().setFromPoints([mid, forkMid, forkEnd]);
          const fork = new THREE.Line(forkGeo, new THREE.LineBasicMaterial({ color: 0xe0f2fe, transparent: true, opacity: 0.85 }));
          fork.userData.effectPath = [pts[i].x, pts[i].y, pts[i + 1].x, pts[i + 1].y];
          this.fxGroup.add(fork);
          this.transientFx.push({ mesh: fork, age: 0, life: 0.24, kind: 'beam' });
          emitEffect(this.pool, 'lightning', { x: pts[i + 1].x, z: pts[i + 1].y, intensity: 0.85 });
          this.waterImpact(pts[i + 1].x, pts[i + 1].y, 0.6);
          if (this.combatFlashes) this.lightPool.spawn(pts[i + 1].x, 0.75, pts[i + 1].y, colHex, 1.7, 3.8, 0.22);
        }
        break;
      }
      case 'enemy_alert': {
        const vis = this.expectEnemy(ev.enemyId);
        if (vis && vis.alertSprite) {
          vis.alertSprite.material.map = getAlertSpriteTexture(ev.state);
          vis.alertSprite.material.needsUpdate = true;
          vis.alertSprite.visible = true;
          vis.alertKind = ev.state;
          vis.alertTimer = 1.6;
        }
        break;
      }
      case 'boss_awake': {
        // it rises while play goes on: nothing waits for this, and an attack cuts it short
        const bv = this.expectEnemy(ev.enemyId);
        if (bv) bv.rising = 0;
        this.spawnShockwaveRing(ev.x, ev.y, 0xfb923c, 0.9);
        this.triggerImpact(0.5, 0.05);
        break;
      }
      case 'boss_phase': {
        this.addFloater(`Stage ${ev.phase === 3 ? 'III' : 'II'}!`, '#f59e0b', ev.x, 1.55, ev.y);
        this.spawnShockwaveRing(ev.x, ev.y, 0xf59e0b, 0.65);
        this.spawnBurst(ev.x, 0.6, ev.y, 0xf59e0b, 24);
        this.triggerImpact(0.85, 0.08);
        break;
      }
      case 'boss_warded':
        this.addFloater('Warded', '#93c5fd', ev.x, 1.4, ev.y);
        break;
      case 'boss_ward_broken':
        this.addFloater('Ward broken!', '#facc15', ev.x, 1.55, ev.y);
        this.spawnShockwaveRing(ev.x, ev.y, 0xfde68a, 0.6);
        this.spawnBurst(ev.x, 0.7, ev.y, 0xfde68a, 26);
        this.triggerImpact(0.8, 0.08);
        break;
      case 'psyche': {
        // what a frayed mind sees (core/psyche.ts): only for the hero whose mind it is, only as much as the player
        // has asked for, and never anything with a health bar, a name or a tile of its own
        if (this.mindEffects === 'off' || ev.heroId !== this.engine.state.hero.id) break;
        if (ev.cue !== 'silhouette' && ev.cue !== 'shadow') break;
        if (this.mindEffects === 'reduced' && ev.cue === 'shadow') break;
        this.spawnFigment(ev.x, ev.y, ev.cue, ev.tier);
        break;
      }
      case 'hollow_stir': {
        const n = this.reduceMotion ? 6 : ev.phase === 'hunt' ? 22 : 16;
        for (let i = 0; i < n; i++) {
          const a = (i / n) * Math.PI * 2;
          this.pool.emit(ev.x + Math.cos(a) * 0.2, 0.2 + Math.random() * 0.8, ev.y + Math.sin(a) * 0.2,
            Math.cos(a) * 0.3, 0.35 + Math.random() * 0.4, Math.sin(a) * 0.3, i % 5 === 0 ? 0xc7d2fe : 0x1b1828, 0.16, 1.3, -0.1,
            { shape: 'soft', sizeCurve: 'expand', turbulence: 0.3, opacity: 0.55 });
        }
        break;
      }
      case 'spectral_read':
        this.spawnShockwaveRing(ev.x, ev.y, 0xb8b4ff, 0.8);
        this.spawnBurst(ev.x, 0.3, ev.y, 0xb8b4ff, 18);
        break;
      case 'sign_read':
        this.transientFx.push({ mesh: this.floorGlow(ev.x, ev.y, 0xd8cba8, 1.1, 0), age: 0, life: 1.6, kind: 'glow', peak: 0.4, grow: [0.7, 1.1] });
        break;
      case 'veil_parted':
        this.transientFx.push({ mesh: this.floorGlow(ev.x, ev.y, 0xaeb6d6, 1.3, 0), age: 0, life: 2, kind: 'glow', peak: 0.35, grow: [0.5, 1.1] });
        break;
      case 'combo_assist':
        this.addFloater(ev.comboName, '#facc15', ev.x, 1.6, ev.y, 1.1, 'info');
        this.glowPulse(ev.x, 0.7, ev.y, 0xfacc15, 1);
        break;
      case 'way_sensed':
        this.transientFx.push({ mesh: this.floorGlow(ev.x, ev.y, 0xd8cba8, 1.1, 0), age: 0, life: 1.8, kind: 'glow', peak: 0.3, grow: [0.5, 1.1] });
        break;
      case 'way_opened':
        this.spawnBurst(ev.x, 0.4, ev.y, 0x9a8f7e, ev.forced ? 26 : 12);
        break;
      case 'meeting_answered':
      case 'strange_used':
        this.glowPulse(ev.x, 0.8, ev.y, 0xf0d9a8, 1.2);
        break;
      case 'echo':
        this.spawnEcho(ev.figures);
        break;
      case 'echo_replay':
        // the haunted echo-room's lone figure: from where it stood to the trap that ended it
        this.spawnEcho([{ pose: 'walk', path: [{ x: ev.x, y: ev.y }, { x: ev.trapX, y: ev.trapY }], delay: 0, secs: 2.6 }]);
        break;
      case 'region_enter': {
        if (!this.reduceMotion) {
          this.regionSweepTimer = 1.4;
          this.regionSweepYawBase = this.targetYaw;
        }
        break;
      }
      case 'gear_trigger': {
        // one small sign in the property's own colour; what it did (sparks, arcs, numbers) is shown by its own events
        const col = new THREE.Color(THEME_META[ev.theme].color).getHex();
        this.glowPulse(ev.x, 0.7, ev.y, col, 0.9);
        if (!this.reduceMotion) this.spawnBurst(ev.x, 0.5, ev.y, col, 6);
        break;
      }
      case 'item_upgraded': {
        const col = ev.kind === 'upgrade' ? 0xfacc15 : 0xc084fc;
        this.spawnShockwaveRing(ev.x, ev.y, col, 0.55);
        this.spawnBurst(ev.x, 0.65, ev.y, col, 22);
        this.addFloater(
          ev.kind === 'upgrade' ? `Upgraded to +${ev.level}` : 'Enchanted',
          ev.kind === 'upgrade' ? '#facc15' : '#e879f9',
          ev.x,
          1.35,
          ev.y
        );
        break;
      }
      case 'explosion':
        this.spawnShockwaveRing(ev.x, ev.y, new THREE.Color(ev.color).getHex(), 0.42);
        this.spawnBurst(ev.x, 0.45, ev.y, new THREE.Color(ev.color).getHex(), 18);
        this.triggerImpact(0.7, 0.07);
        break;
      case 'barrel_rolled': {
        if (this.reduceMotion) break;
        const mesh = createRollingKeg(ev.kind);
        this.fxGroup.add(mesh);
        this.kegRolls.push({ ...startKegRoll(ev, this.animSpeed), mesh, key: `barrel:${ev.toX},${ev.toY}` });
        poseKegRoll(mesh, this.kegRolls[this.kegRolls.length - 1]);
        break;
      }
      case 'level_up': {
        this.addFloater(`Level ${ev.level}`, '#facc15', ev.x, 1.35, ev.y, 1.25, 'level');
        if (ev.statsText) {
          this.addFloater(ev.statsText, '#fef08a', ev.x, 1.05, ev.y);
        }
        // a ritual circle opens under the hero (and a smaller one turning the other way), a warm pool of light,
        // embers rising for a second, and the torch flares gold for a moment; no solid shapes
        this.spawnRune(ev.x, ev.y, 0xf2c46d, 1.25, 1.9, 0.12, [0.35, 1.25], 0.85);
        this.spawnRune(ev.x, ev.y, 0xffe2a0, 0.62, 1.6, -0.22, [0.2, 0.95], 0.7);
        const pool = this.floorGlow(ev.x, ev.y, 0xf5b942, 1.9, 0);
        this.transientFx.push({ mesh: pool, age: 0, life: 1.8, kind: 'glow', peak: 0.55, grow: [0.6, 1.15] });
        const emitter = new THREE.Group();
        emitter.position.set(ev.x, 0, ev.y);
        this.fxGroup.add(emitter);
        this.transientFx.push({ mesh: emitter, age: 0, life: 1.2, kind: 'embers', color: 0xf5b942, left: this.reduceMotion ? 10 : 34 });
        this.levelGlow = 1;
        break;
      }
      case 'search_pulse':
        // an empty search says nothing on the map (the log has it); a find is worth a word
        if (ev.found > 0) this.addFloater(`Found ${ev.found}`, '#38bdf8', ev.x, 1.0, ev.y, 1, 'info');
        break;
      case 'discovery': {
        // a landmark seen for the first time: the camera turns to it for a moment and a soft light rises there
        if (ev.landmark) {
          this.landmarkBeat = { x: ev.x, z: ev.y, until: this.elapsed + (this.reduceMotion ? 1.2 : 2.6) };
          this.glowPulse(ev.x, 1.2, ev.y, 0xf4e2b8, 1.6);
        }
        break;
      }
      case 'sconce_lit': {
        // the sconce catches: a warm flare at the bracket and a few sparks drifting up
        const sx = ev.wx + (ev.x - ev.wx) * 0.7;
        const sz = ev.wy + (ev.y - ev.wy) * 0.7;
        this.glowPulse(sx, 1.08, sz, 0xffb347, 1.1);
        emitEffect(this.pool, 'sconceSparks', { x: sx, z: sz });
        break;
      }
      case 'door_toggled':
        // a heavier swing (it was a snap), with dust shaken from the frame and lintel
        this.doorSwingAnims.set(`${ev.x},${ev.y}`, { age: 0, duration: 0.3 / Math.min(2.5, this.animSpeed), opening: Boolean(ev.open) });
        this.dustPuff(ev.x, ev.y, 5);
        emitEffect(this.pool, 'doorDust', { x: ev.x, z: ev.y });
        break;
      case 'door_battered':
        // the planks jump on every blow; when it gives, splinters
        this.dustPuff(ev.x, ev.y, ev.broken ? 9 : 5);
        this.spawnBurst(ev.x, 0.6, ev.y, 0x8b5a2b, ev.broken ? 20 : 6);
        break;
      case 'region_fx':
        if (ev.kind === 'gate_down') {
          if (!this.reduceMotion) this.gateFalls.set(`${ev.x},${ev.y}`, 0);
          this.dustPuff(ev.x, ev.y, 9);
          this.spawnBurst(ev.x, 0.1, ev.y, 0xfbbf24, 8);
        } else if (ev.kind === 'gate_up') this.dustPuff(ev.x, ev.y, 5);
        else if (ev.kind === 'gate_broken') {
          this.dustPuff(ev.x, ev.y, 12);
          this.spawnBurst(ev.x, 0.6, ev.y, 0x94a3b8, 22);
        } else if (ev.kind === 'crystal') {
          this.spawnBurst(ev.x, 0.5, ev.y, 0xa5e8ff, this.reduceMotion ? 3 : 8);
        } else if (ev.kind === 'watcher') {
          this.spawnShockwaveRing(ev.x, ev.y, 0xf5c451, 0.7);
          this.spawnBurst(ev.x, 1.1, ev.y, 0xf5c451, 10);
        } else if (ev.kind === 'vent') this.spawnBurst(ev.x, 0.3, ev.y, 0xff8a3d, this.reduceMotion ? 3 : 9);
        else if (ev.kind === 'sweep' && !this.reduceMotion) emitEffect(this.pool, 'water', { x: ev.x, y: WATER_LEVEL, z: ev.y, dx: 0, dz: 0, color: 0xc4dedb, intensity: 0.5, scale: 0.55 });
        break;
      case 'ice_changed':
        if (!this.reduceMotion) this.spawnBurst(ev.x, 0.12, ev.y, ev.frozen ? 0xdbeafe : 0x93c5fd, 4);
        break;
      case 'brewed': {
        this.startGesture(ev.actorId, 'pour', { x: ev.x, y: ev.y, toX: ev.x, toY: ev.y, color: ev.color });
        this.brews.push({ x: ev.x, y: ev.y, parts: ev.parts, color: new THREE.Color(ev.color).getHex(), age: 0 });
        break;
      }
      case 'gesture':
        this.startGesture(ev.actorId, ev.kind, ev);
        break;
      case 'chest_opened':
        // the lid creaks loose and swings back on its hinges; once it cracks, a warm breath of light and a few gold
        // glints spill out (chestGlintBurst), and dust shakes off the lid
        if (this.reduceMotion) this.chestGlintBurst(ev.x, ev.y);
        else this.chestOpenAnims.set(`${ev.x},${ev.y}`, { age: 0, speed: Math.min(2.5, this.animSpeed), glinted: false });
        this.dustPuff(ev.x, ev.y, 6);
        break;
      case 'item_pickup': {
        // a short rise of glints where it was picked up: gold for coin, pale for everything else
        const gold = /\bgold\b/i.test(ev.itemName);
        if (ev.gold) this.addFloater(`+${ev.gold}`, '#f3cf74', ev.x, 0.9, ev.y, ev.hoard ? 1.25 : 0.85);
        if (ev.hoard) {
          // a hoard: coins burst up twice and a ring of light rolls out
          this.spawnShockwaveRing(ev.x, ev.y, 0xf3cf74, 0.6);
          emitEffect(this.pool, 'pickupGlint', { x: ev.x, z: ev.y, color: 0xffe9a8, intensity: 2 });
        }
        // inventory overhaul: Rare and better finds glint in their tier's colour, a little brighter per tier, with its name
        const rank = ev.rarity ?? 0;
        const tierCol = [0xe6dccb, 0x5fd38a, 0x6aa9ff, 0xc58cff, 0xf5c04a, 0xff7a59][Math.min(5, rank)];
        const col = gold ? 0xf3cf74 : tierCol;
        emitEffect(this.pool, 'pickupGlint', { x: ev.x, z: ev.y, color: col, intensity: gold ? 1.2 : 0.8 + Math.max(0, rank - 1) * 0.3 });
        this.glowPulse(ev.x, 0.3, ev.y, col, 0.35 + Math.max(0, rank - 1) * 0.12);
        if (rank >= 2 && !gold) {
          if (rank >= 4) this.spawnShockwaveRing(ev.x, ev.y, col, 0.5);
          this.addFloater(['', '', 'Rare!', 'Epic!', 'Legendary!', 'Mythic!'][rank], `#${col.toString(16).padStart(6, '0')}`, ev.x, 1.1, ev.y, rank >= 4 ? 1.1 : 0.9);
        }
        break;
      }
      case 'trap_triggered': {
        const tc: Record<string, number> = { poison_dart: 0x7aa34a, fire: 0xf08a3c, alarm: 0xe6c36a, chilling: 0x9fd0e6, toxic_vent: 0x6b8f3a, gripping: 0x8b7b5a };
        const col = tc[ev.kind] ?? 0xcbd5e1;
        // the plate clicks down: a tight ring and grit, then the trap's own effect
        this.spawnShockwaveRing(ev.x, ev.y, col, 0.35);
        this.dustPuff(ev.x, ev.y, 6);
        if (ev.kind === 'fire') emitEffect(this.pool, 'trapFlames', { x: ev.x, z: ev.y, color: col });
        else if (ev.kind === 'toxic_vent') emitEffect(this.pool, 'trapFumes', { x: ev.x, z: ev.y, color: col });
        else if (ev.kind === 'chilling') emitEffect(this.pool, 'trapChill', { x: ev.x, z: ev.y, color: col });
        else if (ev.kind === 'alarm') this.glowPulse(ev.x, 0.6, ev.y, col, 0.7);
        else emitEffect(this.pool, 'trapSparks', { x: ev.x, z: ev.y, color: col });
        this.triggerImpact(0.18, 0);
        break;
      }
      case 'status_applied': {
        // a small named tag in the condition's colour instead of nothing (the ring underfoot keeps showing it)
        const lab = statusLabel(ev.kind);
        if (!lab) break;
        const near = this.floaters.some((f) => f.text === lab.text && f.age < 0.6 && Math.abs(f.worldX - ev.x) < 0.5 && Math.abs(f.worldZ - ev.y) < 0.5);
        if (!near) {
          this.addFloater(lab.text, lab.color, ev.x, 1.25, ev.y, 0.72);
          if (!this.reduceMotion) {
            const color = new THREE.Color(lab.color).getHex();
            const intensity = this.particleQuality === 'low' ? 0.35 : 0.7;
            if (ev.kind === 'burning') emitEffect(this.pool, 'fire', { x: ev.x, z: ev.y, intensity });
            else if (ev.kind === 'poison' || ev.kind === 'corrosion') emitEffect(this.pool, 'poison', { x: ev.x, z: ev.y, intensity });
            else if (ev.kind === 'paralysis') emitEffect(this.pool, 'lightning', { x: ev.x, z: ev.y, intensity });
            else if (ev.kind === 'slow') emitEffect(this.pool, 'frost', { x: ev.x, z: ev.y, intensity });
            else if (ev.kind === 'shielding' || ev.kind === 'magic_immunity') emitEffect(this.pool, 'arcane', { x: ev.x, z: ev.y, intensity });
            else if (ev.kind === 'invisibility' || ev.kind === 'terror' || ev.kind === 'blindness') emitEffect(this.pool, 'shadow', { x: ev.x, z: ev.y, intensity });
            else if (ev.kind === 'healing') emitEffect(this.pool, 'holy', { x: ev.x, z: ev.y, intensity });
            else if (ev.kind === 'bleeding') emitEffect(this.pool, 'bleed', { x: ev.x, z: ev.y, y: -0.1, color: 0x9e3834, intensity: this.particleQuality === 'low' ? 0.5 : 0.85, scale: 0.7 });
            else emitEffect(this.pool, 'statusWisps', { x: ev.x, z: ev.y, color, intensity: this.particleQuality === 'low' ? 0.5 : 1 });
          }
        }
        break;
      }
      case 'boss_attack': {
        const bv = this.enemyVisuals.get(ev.enemyId);
        if (bv && ev.pose) bv.release = { pose: ev.pose, result: ev.result, u: 0 };
        if (ev.result === 'broken') {
          this.addFloater('Broken!', '#facc15', ev.x, 1.5, ev.y);
          this.spawnShockwaveRing(ev.x, ev.y, 0xfde68a, 0.5);
          this.triggerImpact(0.6, 0.06);
        } else if (ev.pose === 'slam' || ev.pose === 'swell' || ev.pose === 'charge') {
          this.spawnShockwaveRing(ev.x, ev.y, 0xd6d3d1, 0.7);
          this.triggerImpact(0.7, 0.06);
        }
        break;
      }
      case 'sconce_snuffed':
        emitEffect(this.pool, 'shadow', { x: ev.x, z: ev.y, intensity: 0.8 });
        break;
      case 'boss_fallen':
        this.spawnShockwaveRing(ev.x, ev.y, 0xfde68a, 1.1);
        this.glowPulse(ev.x, 0.8, ev.y, 0xffd9a0, 1.6);
        break;
      case 'boss_telegraph':
        if (ev.pose && ev.stage === 2) {
          this.addFloater(`${ev.turns ?? 1}…`, '#fb923c', ev.x, 1.4, ev.y);
          break;
        }
        this.addFloater(ev.label ? `${ev.label}!` : ev.stage === 2 ? 'Smash!' : 'Pumping up!', ev.label ? '#fb923c' : '#39ff14', ev.x, 1.4, ev.y);
        break;
      case 'state_updated':
        this.syncEntities(false);
        // The arrival a moment ago looked at every tile, and a blow struck on the spot moves no wall: again in the
        // frame after the one that shows this turn, which has enough to do. Never later than that.
        if (this.justArrived || this.sameView()) {
          if (!this.tilesDue) this.tilesDue = this.showFirst = true;
        } else {
          this.updateTileVisibility();
        }
        break;
    }
  }

  // ---------------------------------------------------------------- Phase 3: combat presentation

  /** Cosmetic contact cues advance on the same clock as weapon poses and projectiles. */
  private pendingImpacts = new VisualImpactQueue();
  /** Teammates' weapons (from the co-op overlay), so their swings match their gear like yours do. */
  private allyWeapons = new Map<string, Item | null>();

  /** Seconds this event must wait for the rolling keg that causes it: the bang, and what it does to whoever stands there. */
  public blastWait(ev: SimEvent): number {
    if (ev.type !== 'explosion' && ev.type !== 'damage' && ev.type !== 'death' && ev.type !== 'status_applied') return 0;
    let wait = 0;
    for (const k of this.kegRolls) {
      if (!k.blasts.some((b) => chebyshev(b.x, b.y, ev.x, ev.y) <= 1)) continue;
      wait = Math.max(wait, k.duration - k.age);
      if (ev.type === 'explosion') k.blasts.push({ x: ev.x, y: ev.y }); // the next keg along catches too
    }
    return wait;
  }

  private tickKegRolls(dt: number): void {
    if (!this.kegRolls.length) return;
    this.shadowDirty = true;
    this.kegRolls = this.kegRolls.filter((k) => {
      k.age += dt;
      const standing = this.propMap.get(k.key)?.obj;
      const done = k.age >= k.duration;
      if (standing) standing.visible = done;
      if (done) { this.fxGroup.remove(k.mesh); disposeObject(k.mesh); return false; }
      poseKegRoll(k.mesh, k);
      return true;
    });
  }

  private clearKegRolls(): void {
    this.tickKegRolls(Infinity);
  }

  private queueImpact(delaySec: number, actorId: string | undefined, fn: () => void): void {
    this.pendingImpacts.enqueue(delaySec, actorId, fn);
  }

  /** Schedule presentation audio on the same clock as the visible strike. */
  public scheduleAttackCue(delaySec: number, fn: () => void, actorId?: string): void {
    this.queueImpact(delaySec, actorId, fn);
  }

  private readonly attackSequence = new AttackSequence();
  /** The shot most recently loosed and when it lands, so its attack result shows on arrival. */
  private lastShot = { x: NaN, y: NaN, at: -Infinity, lands: 0 };

  /** When this attack's swing starts and its result shows, after its place in the exchange and any shot in the air. */
  private attackTiming(ev: Extract<SimEvent, { type: 'attack' }>, move: AttackMove, ranged: boolean, plan: { swingDelay: number; impactDelay: number }) {
    const now = performance.now();
    if (ranged) {
      const shot = this.lastShot;
      const mine = now - shot.at < 40 && Math.abs(shot.x - ev.x) < 0.5 && Math.abs(shot.y - ev.y) < 0.5;
      return { start: 0, from: 0, swingDelay: plan.swingDelay, impactDelay: mine ? shot.lands : plan.impactDelay };
    }
    const slot = this.attackSequence.slotFor(ev, now, this.animSpeed, this.reduceMotion || this.animSpeed > 2.5);
    // a repeated strike starts from the top of the wind-up; its start is moved so contacts still fall evenly
    const from = slot.again && slot.delay > 0 ? MOVE_TIMING[move].impactAt * 0.72 : 0;
    const skipped = (from * MOVE_TIMING[move].duration) / this.animSpeed;
    return { start: slot.delay + skipped, from, swingDelay: plan.swingDelay + slot.delay, impactDelay: plan.impactDelay + slot.delay };
  }

  private impactDueFor(actorId: string): number {
    return this.pendingImpacts.remaining(actorId);
  }

  private flushImpacts(_now: number, all = false): void {
    this.pendingImpacts.flush(all);
  }

  /** A low puff of floor dust (sidesteps, whiffs, landings, doors). */
  private dustPuff(x: number, z: number, count = 6, color = 0x8a7f70): void {
    emitEffect(this.pool, 'dust', { x, z, color, intensity: count / 6 });
  }

  private visualFor(id: string): ActorVisual | undefined {
    const heroId = this.engine.state.hero.id;
    if (id === 'hero' || id === heroId) return this.heroVisual;
    return this.allyVisuals.get(id) ?? this.enemyVisuals.get(id);
  }

  /** The authoritative tile of an actor (where the game says it is, not where its model has walked to yet). */
  private tileOf(id: string, vis: ActorVisual | undefined): { x: number; z: number } | null {
    const pos = this.actorPositions.get(id === 'hero' ? this.engine.state.hero.id : id);
    if (pos) return { x: pos.targetX, z: pos.targetZ };
    return vis ? { x: vis.root.position.x, z: vis.root.position.z } : null;
  }

  private isHeroId(id: string): boolean {
    return id === 'hero' || id === this.engine.state.hero.id || this.allyVisuals.has(id);
  }

  /** Resolve the world-space wand tip / bow nock / caster hand for projectile origination. */
  private getProjectileOrigin(shooter: ActorVisual | undefined, fromX: number, fromZ: number, toX: number, toZ: number): THREE.Vector3 {
    if (shooter) {
      const ddx = toX - fromX;
      const ddz = toZ - fromZ;
      if (Math.abs(ddx) > 0.01 || Math.abs(ddz) > 0.01) {
        shooter.body.rotation.y = Math.atan2(ddx, ddz);
      }
      shooter.root.updateMatrixWorld(true);
      const tip = shooter.body.getObjectByName('projectileTip') ?? shooter.body.getObjectByName('handTip');
      if (tip) {
        const out = new THREE.Vector3();
        tip.getWorldPosition(out);
        if (Number.isFinite(out.x) && Number.isFinite(out.y) && Number.isFinite(out.z)) {
          return out;
        }
      }
      return new THREE.Vector3(shooter.root.position.x, shooter.root.position.y + 0.58, shooter.root.position.z);
    }
    return new THREE.Vector3(fromX, 0.58, fromZ);
  }

  private moveFor(actorId: string, ranged: boolean): AttackMove {
    if (this.isHeroId(actorId)) {
      const local = actorId === 'hero' || actorId === this.engine.state.hero.id;
      const weapon = local ? this.engine.state.hero.equipment.weapon ?? null : this.allyWeapons.get(actorId) ?? null;
      if (!weapon && !ranged) return 'unarmed';
      const bow = /bow/i.test(weapon?.templateId ?? '');
      return heroMove(getWeaponFamilyArt(weapon).family, ranged, bow);
    }
    const kind = this.enemyVisuals.get(actorId)?.kind ?? this.engine.getFloor().enemies.find((e) => e.id === actorId)?.kind ?? '';
    return enemyMove(kind, ranged);
  }

  /**
   * How an attack event will be shown (move, timing, what was struck), so the sound layer can voice the same swing
   * at the same strike frame. Read-only; safe to call before or after the renderer handles the event.
   */
  public describeAttack(ev: Extract<SimEvent, { type: 'attack' }>): AttackDescription {
    const attacker = this.visualFor(ev.attackerId);
    const defender = this.visualFor(ev.defenderId);
    const aT = this.tileOf(ev.attackerId, attacker);
    const dT = this.tileOf(ev.defenderId, defender) ?? { x: ev.x, z: ev.y };
    const distance = aT ? Math.hypot(dT.x - aT.x, dT.z - aT.z) : 1;
    const ranged = distance > 1.6;
    const move = this.moveFor(ev.attackerId, ranged);
    const defenderIsHero = this.isHeroId(ev.defenderId);
    const plan = planAttackPresentation(ev, { move, ranged, speed: this.animSpeed, reducedMotion: this.reduceMotion, defenderIsHero, shielded: false, projectileDuration: projectileDurationForDistance(distance) });
    const when = this.attackTiming(ev, move, ranged, plan);
    const attackerIsEnemy = !this.isHeroId(ev.attackerId);
    const localHero = ev.attackerId === 'hero' || ev.attackerId === this.engine.state.hero.id;
    const weapon = !attackerIsEnemy
      ? (localHero ? this.engine.state.hero.equipment.weapon ?? null : this.allyWeapons.get(ev.attackerId) ?? null)
      : null;
    const weaponCategory = attackerIsEnemy
      ? (move === 'bite' ? 'natural' : move === 'cast' ? 'wand' : move === 'draw' ? 'bow' : move === 'thrust' ? 'spear' : move === 'smash' ? 'hammer' : 'sword')
      : weaponCategoryFromTemplate(weapon?.templateId);
    const defEnemy = defenderIsHero ? undefined : this.engine.getFloor().enemies.find((e) => e.id === ev.defenderId);
    const defHp = defenderIsHero
      ? (ev.defenderId === 'hero' || ev.defenderId === this.engine.state.hero.id ? this.engine.state.hero.hp : 1)
      : (defEnemy?.hp ?? 1);
    const killingBlow = ev.hit && ev.damage > 0 && defHp <= 0;
    const rarRank = weapon ? rarityRank(itemRarity(weapon)) : 0;
    return {
      move,
      ranged,
      impactDelay: when.impactDelay,
      swingDelay: when.swingDelay,
      defenderMaterial: defenderIsHero ? 'flesh' : bodyMaterial(defender?.kind ?? defEnemy?.kind ?? ''),
      defenderIsHero,
      attackerIsEnemy,
      attackerKind: attackerIsEnemy ? attacker?.kind ?? '' : '',
      weaponCategory,
      upgradeLevel: weapon?.level ?? 0,
      rarityRank: rarRank,
      isLegendary: rarRank >= 4,
      enchant: weapon?.enchant,
      distance,
      killingBlow,
      defenderKind: defenderIsHero ? undefined : (defender?.kind ?? defEnemy?.kind),
    };
  }

  /**
   * One authoritative attack, shown as a move: the attacker turns to the target, winds up, strikes and recovers; the
   * outcome the server/engine decided (hit, crit, block, miss, dodge) appears at the strike frame, never before.
   * Presentation only: nothing here waits on or feeds back into the game.
   */
  private showAttack(ev: Extract<SimEvent, { type: 'attack' }>): void {
    const candidate = this.visualFor(ev.attackerId);
    const candidateTile = this.tileOf(ev.attackerId, candidate);
    const attacker = candidateTile && visibleEffectTile(this.engine.getFloor(), candidateTile.x, candidateTile.z) ? candidate : undefined;
    const defender = this.visualFor(ev.defenderId);
    const localDef = ev.defenderId === 'hero' || ev.defenderId === this.engine.state.hero.id;
    const heroSideDef = this.isHeroId(ev.defenderId);
    const aT = candidateTile;
    const dT = this.tileOf(ev.defenderId, defender) ?? { x: ev.x, z: ev.y };
    let ux = 0;
    let uz = 0;
    let dist = 1;
    if (aT) {
      const dx = dT.x - aT.x;
      const dz = dT.z - aT.z;
      dist = Math.hypot(dx, dz);
      if (dist > 0.01) {
        ux = dx / dist;
        uz = dz / dist;
      }
    }
    const ranged = dist > 1.6;
    const move = this.moveFor(ev.attackerId, ranged);
    const timing = MOVE_TIMING[move];
    const shielded = localDef && this.engine.state.hero.shield > 0;
    const plan = planAttackPresentation(ev, { move, ranged, speed: this.animSpeed, reducedMotion: this.reduceMotion, defenderIsHero: heroSideDef, shielded, projectileDuration: projectileDurationForDistance(dist) });
    const dur = plan.duration;
    const when = this.attackTiming(ev, move, ranged, plan);
    if (attacker) {
      if (!this.reduceMotion) {
        const swing = () => {
          attacker.lunge = { dx: ux * timing.reach, dz: uz * timing.reach, t: 1 - when.from, style: move, speed: 1 / dur };
          attacker.missed = !ev.hit;
          attacker.jarred = false;
        };
        if (when.start > 0) this.queueImpact(when.start, ev.attackerId, swing);
        else swing();
      }
      attacker.aim = { yaw: Math.atan2(ux, uz), hold: when.start + dur + 0.12 };
      if (!ranged && !this.reduceMotion) {
        const localAtk = ev.attackerId === 'hero' || ev.attackerId === this.engine.state.hero.id;
        const atkEnchant = localAtk ? this.engine.state.hero.equipment.weapon?.enchant : this.allyWeapons.get(ev.attackerId)?.enchant;
        this.queueImpact(when.swingDelay, ev.attackerId, () => {
          if (visibleEffectTile(this.engine.getFloor(), Math.round(attacker.root.position.x), Math.round(attacker.root.position.z))) {
            this.spawnTrail(attacker, ux, uz, move, plan.outcome, heroSideDef, atkEnchant);
          }
        });
      }
      if (attacker !== this.heroVisual && !this.allyVisuals.has(ev.attackerId) && localDef && ev.hit && ev.damage > 0) {
        // light the attacker's base as its blow lands (#2588 item 7)
        const ax = attacker.root.position.x;
        const az = attacker.root.position.z;
        this.queueImpact(when.impactDelay, undefined, () => { if (visibleEffectTile(this.engine.getFloor(), Math.round(ax), Math.round(az))) this.spawnShockwaveRing(ax, az, 0xb8542c, 0.3); });
      }
    }
    // a projectile is still in the air: the outcome shows when it arrives
    this.queueImpact(when.impactDelay, ev.defenderId, () => this.showImpact(ev, attacker, defender, ux, uz, move, plan.outcome, ranged, localDef));
  }

  private showImpact(
    ev: Extract<SimEvent, { type: 'attack' }>,
    attacker: ActorVisual | undefined,
    defender: ActorVisual | undefined,
    ux: number,
    uz: number,
    move: AttackMove,
    outcome: CombatOutcomeKind,
    ranged: boolean,
    localDef: boolean
  ): void {
    if (!visibleEffectTile(this.engine.getFloor(), ev.x, ev.y)) return;
    const source = attacker ? this.tileOf(ev.attackerId, attacker) : null;
    if (!source || !visibleEffectTile(this.engine.getFloor(), source.x, source.z)) {
      attacker = undefined;
      ux = 0; uz = 0;
    }
    if (outcome !== 'miss' && outcome !== 'dodge') this.waterImpact(ev.x, ev.y, outcome === 'crit' ? 0.8 : outcome === 'block' ? 0.35 : 0.5, ux, uz);
    const heroSideDef = this.isHeroId(ev.defenderId);
    const localAtk = ev.attackerId === 'hero' || ev.attackerId === this.engine.state.hero.id;
    const atkEnchant = localAtk ? this.engine.state.hero.equipment.weapon?.enchant : this.allyWeapons.get(ev.attackerId)?.enchant;
    const cue = computeCombatContactCue(outcome);
    // contact point: the front of the defender, toward the attacker
    const cx = ev.x - ux * 0.28;
    const cz = ev.y - uz * 0.28;
    if (defender) {
      // the one struck looks at what struck it
      if (!defender.aim || defender.aim.hold <= 0) defender.aim = { yaw: Math.atan2(-ux, -uz), hold: 0.45 };
    }
    const defKind = heroSideDef ? '' : defender?.kind ?? this.engine.getFloor().enemies.find((e) => e.id === ev.defenderId)?.kind ?? '';
    const mat: BodyMaterial = heroSideDef ? 'flesh' : bodyMaterial(defKind);
    const defMaxHp = localDef ? this.engine.state.hero.maxHp : this.engine.getFloor().enemies.find((e) => e.id === ev.defenderId)?.maxHp ?? 0;
    if (defender && !heroSideDef && !this.reduceMotion) {
      const what = outcome === 'dodge' ? 'miss' : outcome === 'parry' ? 'block' : outcome;
      defender.react = { kind: what, t: 1, side: (Math.round(ev.x * 3 + ev.y) + ev.defenderId.length) % 2 ? 1 : -1 };
    }
    if (attacker && !ranged && outcome === 'block') attacker.jarred = true;
    if (outcome === 'hit' || outcome === 'crit') {
      if (defender) {
        defender.hitFlash = 1;
        const push = impactRecoil(ev.damage, defMaxHp, move, mat, outcome === 'crit');
        const massScale = mat === 'stone' || mat === 'metal' ? 0.55 : 1;
        defender.flinch = { dx: ux * push, dz: uz * push, t: 1, speed: outcome === 'crit' ? 2.4 : 4.6, stagger: (outcome === 'crit' ? 1.45 : 1) * massScale };
        defender.lastHit = { x: ux, z: uz };
      }
      const look = impactLook(mat);
      const n = Math.round(look.count * (outcome === 'crit' ? 1.6 : 1));
      if (this.combatParticles && look.shape === 'spark') emitEffect(this.pool, 'impactSparks', { x: cx, z: cz, dx: ux, dz: uz, color: look.color, intensity: n / 8 * this.combatParticleIntensity });
      else if (this.combatParticles && look.shape === 'wisp') emitEffect(this.pool, 'impactWisps', { x: ev.x, z: ev.y, color: look.color, intensity: n / 6 * this.combatParticleIntensity });
      else if (this.combatParticles && look.shape !== 'spark' && look.shape !== 'wisp') {
        const effect = look.surface === 'stone' ? 'stoneImpact' : look.surface === 'wood' ? 'woodImpact' : look.surface === 'crystal' ? 'crystalImpact' : 'impact';
        emitEffect(this.pool, effect, { x: cx, z: cz, dx: ux, dz: uz, color: look.color, intensity: n / 8 * this.combatParticleIntensity });
      }
      if (this.combatParticles && !ranged && atkEnchant) {
        const enchFx =
          atkEnchant === 'blazing' ? 'fire'
            : atkEnchant === 'chilling' ? 'frost'
              : atkEnchant === 'shocking' ? 'lightning'
                : atkEnchant === 'venomous' ? 'poison'
                  : atkEnchant === 'vampiric' ? 'bleed'
                    : atkEnchant === 'lucky' ? 'holy'
                      : null;
        if (enchFx) emitEffect(this.pool, enchFx, { x: cx, z: cz, dx: ux, dz: uz, intensity: 0.75 * this.combatParticleIntensity });
      }
      if (look.shape === 'blood' || look.shape === 'splash') this.spawnFloorSplat(ev.x + ux * 0.25, ev.y + uz * 0.25, look.shape === 'splash' ? 0x3f5f2a : localDef ? 0x7a1616 : 0x5f1414);
      if (outcome === 'crit') {
        if (this.combatParticles) emitEffect(this.pool, 'critical', { x: cx, y: 0.1, z: cz, dx: ux, dz: uz, intensity: 0.55 * this.combatParticleIntensity });
        this.spawnShockwaveRing(ev.x, ev.y, 0xfde047, 0.34);
        if (this.combatFlashes) this.lightPool.spawn(ev.x, 0.65, ev.y, 0xfde047, 1.5, 3.2, 0.24);
        const hs = computeHitStopSec({ hit: true, crit: true, damage: ev.damage, maxHp: defMaxHp, defenderIsHero: localDef, speed: this.animSpeed, reducedMotion: this.reduceMotion });
        this.triggerImpact(0.5, hs);
      } else if (localDef) {
        const hs = computeHitStopSec({ hit: true, crit: false, damage: ev.damage, maxHp: defMaxHp, defenderIsHero: true, speed: this.animSpeed, reducedMotion: this.reduceMotion });
        this.triggerImpact(0.3, hs);
      } else if (ev.surprise) {
        const hs = computeHitStopSec({ hit: true, crit: false, damage: ev.damage, maxHp: defMaxHp, surprise: true, speed: this.animSpeed, reducedMotion: this.reduceMotion });
        this.triggerImpact(0.36, hs);
      }
    } else if (outcome === 'block') {
      if (defender) {
        defender.blockT = 1;
        defender.flinch = { dx: ux * 0.06, dz: uz * 0.06, t: 1, speed: 6 };
      }
      // steel on steel: a short fan of sparks off the guard, and the ward flares if that's what took it
      if (this.combatParticles) emitEffect(this.pool, 'block', { x: cx, y: 0.08, z: cz, dx: -ux, dz: -uz, intensity: this.combatParticleIntensity });
      if (this.combatFlashes && localDef && this.engine.state.hero.shield > 0) this.shieldFlare = 1;
    } else {
      // a whiff or a sidestep: the defender slips aside (or the blow simply goes wide) and dust kicks up
      const side = (ev.defenderId.length + Math.round(ev.x * 3 + ev.y)) % 2 ? 1 : -1;
      if (defender && outcome === 'dodge') defender.dodge = { px: -uz * side, pz: ux * side, t: 1 };
      else if (defender && cue.defenderTilt === 0) defender.dodge = { px: -uz * side * 0.5, pz: ux * side * 0.5, t: 1 };
      if (this.combatParticles) this.dustPuff(ev.x - uz * side * 0.2, ev.y + ux * side * 0.2, 5 * this.combatParticleIntensity);
    }
    // numbers
    if (outcome === 'dodge') this.addFloater('Dodged', '#9cc9e0', ev.x, 0.95, ev.y, 0.95, 'miss');
    else if (outcome === 'miss') this.addFloater('Miss', '#8f949c', ev.x, 0.9, ev.y, 0.85, 'miss');
    else if (outcome === 'block' && ev.damage <= 0) this.addFloater(heroSideDef ? 'Blocked' : 'No harm', heroSideDef ? '#9cc9e0' : '#a8a29e', ev.x, 0.95, ev.y, 0.9, 'block');
    else {
      // numbers grow with how much of the target's health the blow took, so big hits feel big
      const defMax = localDef ? this.engine.state.hero.maxHp : this.engine.getFloor()?.enemies.find((e) => e.id === ev.defenderId)?.maxHp ?? 0;
      const share = defMax > 0 ? Math.min(1, ev.damage / defMax) : 0;
      const scale = (ev.crit ? 1.45 : ev.surprise ? 1.3 : 1) * (1 + share * 0.6);
      if (ev.graze) {
        // a near miss that still clips: smaller, muted, and named, so it never reads as a full hit
        this.addFloater(`Graze ${ev.damage}`, heroSideDef ? '#d39a8f' : '#c9c2b4', ev.x, 0.92, ev.y, 0.82);
        return;
      }
      const label = ev.crit ? `Crit ${ev.damage}!` : ev.surprise ? `${ev.damage}!` : `${ev.damage}`;
      const magic = move === 'cast' || (ranged && move === 'flick');
      const color = heroSideDef ? '#f87171' : ev.crit ? '#fde047' : magic ? '#c4b5fd' : ev.surprise ? '#facc15' : '#f5efe6';
      const kind: FloaterKind = ev.crit ? 'crit' : heroSideDef ? 'hurt' : magic ? 'magic' : 'hit';
      this.addFloater(label, color, ev.x, 0.95, ev.y, scale, kind);
    }
  }

  /** A restrained weapon trail per move: a flat sweep for swords, a vertical arc for smashes, a streak for stabs. */
  private spawnTrail(attacker: ActorVisual, ux: number, uz: number, move: AttackMove, outcome: CombatOutcomeKind, againstHeroSide: boolean, enchant?: string): void {
    if (move === 'draw' || move === 'flick' || move === 'cast') return;
    const crit = outcome === 'crit';
    const color = enchantTrailColor(enchant, crit, againstHeroSide);
    const alpha = outcome === 'miss' || outcome === 'dodge' ? 0.28 : crit ? 0.72 : 0.5;
    const ax = attacker.root.position.x;
    const az = attacker.root.position.z;
    let mesh: THREE.Mesh;
    if (move === 'arc' || move === 'lunge') {
      mesh = createSlashArcMesh(color);
      mesh.position.set(ax + ux * 0.44, 0.55, az + uz * 0.44);
      mesh.rotation.z = -Math.atan2(uz, ux);
    } else if (move === 'smash') {
      mesh = createSlashArcMesh(color);
      mesh.rotation.order = 'YXZ';
      mesh.rotation.set(0, Math.atan2(-uz, ux), 0);
      mesh.position.set(ax + ux * 0.18, 0.5, az + uz * 0.18);
    } else if (move === 'bite') {
      // three short raking streaks rather than a blade arc
      mesh = new THREE.Mesh(
        new THREE.PlaneGeometry(0.42, 0.035),
        new THREE.MeshBasicMaterial({ color, transparent: true, opacity: alpha, depthWrite: false, side: THREE.DoubleSide, forceSinglePass: true })
      );
      for (const off of [-0.09, 0.09]) {
        const m2 = new THREE.Mesh(mesh.geometry.clone(), (mesh.material as THREE.Material).clone());
        m2.position.set(0, off, 0);
        mesh.add(m2);
      }
      mesh.rotation.order = 'YXZ';
      mesh.rotation.set(-Math.PI / 2 + 0.5, Math.atan2(ux, uz) + Math.PI / 2, 0);
      mesh.position.set(ax + ux * 0.62, 0.42, az + uz * 0.62);
    } else {
      // thrust / jab: a thin streak along the line of the stab
      mesh = new THREE.Mesh(
        new THREE.PlaneGeometry(0.62, 0.05),
        new THREE.MeshBasicMaterial({ color, transparent: true, opacity: alpha, depthWrite: false, side: THREE.DoubleSide, forceSinglePass: true })
      );
      mesh.rotation.order = 'YXZ';
      mesh.rotation.set(-Math.PI / 2, Math.atan2(ux, uz) + Math.PI / 2, 0);
      mesh.position.set(ax + ux * 0.6, 0.55, az + uz * 0.6);
    }
    (mesh.material as THREE.MeshBasicMaterial).opacity = alpha;
    this.fxGroup.add(mesh);
    const baseZ = mesh.rotation.z;
    const sweepZ = move === 'arc' || move === 'lunge' ? -0.65 : move === 'smash' ? 0.35 : 0;
    this.slashes.push({ mesh, age: 0, duration: (move === 'smash' ? 0.26 : 0.2) / Math.min(2.5, this.animSpeed), alpha, sweepBaseZ: baseZ, sweepZ });
  }

  /** A death that matches the body: fall away from the killing blow, slump, crumble or fade. */
  private showDeath(ev: Extract<SimEvent, { type: 'death' }>): void {
    if (!visibleEffectTile(this.engine.getFloor(), ev.x, ev.y)) return;
    this.waterImpact(ev.x, ev.y, ev.isBoss ? 1.4 : 0.95);
    if (ev.isHero) {
      if (this.combatParticles) emitEffect(this.pool, 'heroDeath', { x: ev.x, z: ev.y, intensity: this.combatParticleIntensity });
      this.triggerImpact(0.75, 0.075);
      return;
    }
    const dyingVis = this.enemyVisuals.get(ev.actorId);
    const kind = dyingVis?.kind ?? this.engine.getFloor().enemies.find((e) => e.id === ev.actorId)?.kind ?? '';
    const profile = deathProfile(kind);
    const style = profile.style;
    const look = impactLook(bodyMaterial(kind));
    // fall away from the last blow, or away from the hero if it died some other way
    let dir = dyingVis?.lastHit;
    if (!dir) {
      const h = this.heroVisual.root.position;
      const dx = ev.x - h.x;
      const dz = ev.y - h.z;
      const l = Math.hypot(dx, dz) || 1;
      dir = { x: dx / l, z: dz / l };
    }
    if (this.combatParticles) {
      if (profile.particleKind === 'bone_scatter') {
        emitEffect(this.pool, 'deathCrumble', { x: ev.x, z: ev.y, color: 0xe7e5e4, intensity: (ev.isBoss ? 1.8 : 1.1) * this.combatParticleIntensity });
        for (let b = 0; b < 8; b++) {
          const ang = (b / 8) * Math.PI * 2 + Math.random() * 0.4;
          const spd = 1.2 + Math.random() * 1.4;
          this.pool.emit(ev.x, 0.38, ev.y, Math.cos(ang) * spd, 1.4 + Math.random() * 1.1, Math.sin(ang) * spd, b % 2 === 0 ? 0xe7e5e4 : 0xd6d3d1, 0.055, 0.52, 9.2, { shape: 'chip' });
        }
        this.dustPuff(ev.x, ev.y, 6 * this.combatParticleIntensity);
      } else if (profile.particleKind === 'spark_short') {
        emitEffect(this.pool, 'deathCrumble', { x: ev.x, z: ev.y, color: 0x64748b, intensity: this.combatParticleIntensity });
        for (let s = 0; s < 10; s++) {
          const ang = Math.random() * Math.PI * 2;
          const spd = 1.6 + Math.random() * 1.8;
          this.pool.emit(ev.x, 0.45, ev.y, Math.cos(ang) * spd, 1.2 + Math.random() * 1.4, Math.sin(ang) * spd, s % 2 === 0 ? 0xfef08a : 0x38bdf8, 0.05, 0.32, 4.5, { shape: 'spark' });
        }
      } else if (profile.particleKind === 'shadow_wisp') {
        emitEffect(this.pool, 'deathDissolve', { x: ev.x, z: ev.y, color: 0x4c1d95, intensity: (ev.isBoss ? 22 / 12 : 1) * this.combatParticleIntensity });
        for (let w = 0; w < 8; w++) {
          const ang = (w / 8) * Math.PI * 2;
          this.pool.emit(ev.x + Math.cos(ang) * 0.16, 0.25 + Math.random() * 0.35, ev.y + Math.sin(ang) * 0.16, Math.cos(ang) * 0.22, 0.8 + Math.random() * 0.6, Math.sin(ang) * 0.22, w % 2 === 0 ? 0x6d28d9 : 0x1e1b4b, 0.11, 0.75, -0.6, { shape: 'soft', sizeCurve: 'expand', turbulence: 0.3, opacity: 0.65 });
        }
      } else if (style === 'dissolve') {
        emitEffect(this.pool, 'deathDissolve', { x: ev.x, z: ev.y, color: look.color, intensity: (ev.isBoss ? 22 / 12 : 1) * this.combatParticleIntensity });
      } else if (style === 'crumble') {
        emitEffect(this.pool, 'deathCrumble', { x: ev.x, z: ev.y, color: look.color, intensity: (ev.isBoss ? 1.8 : 1) * this.combatParticleIntensity });
        this.dustPuff(ev.x, ev.y, 8 * this.combatParticleIntensity);
      } else if (style === 'collapse') {
        emitEffect(this.pool, 'deathCollapse', { x: ev.x, z: ev.y, color: look.color, intensity: this.combatParticleIntensity });
      } else if (style === 'topple') {
        emitEffect(this.pool, 'deathFall', { x: ev.x, z: ev.y, dx: dir.x, dz: dir.z, color: look.color, intensity: (ev.isBoss ? 2 : 1) * this.combatParticleIntensity });
      }
    }
    if (ev.isBoss) this.spawnShockwaveRing(ev.x, ev.y, 0xc2843a, 0.6);
    if (dyingVis) {
      this.enemyVisuals.delete(ev.actorId);
      this.actorPositions.delete(ev.actorId);
      const fall = beginDeath({ ...dyingVis, kind }, dir, Boolean(ev.isBoss));
      this.dyingActors.push({ root: dyingVis.root, fall, age: 0, duration: fall.duration / Math.min(2.5, this.animSpeed), dust: style !== 'dissolve' });
    }
    this.triggerImpact(ev.isBoss ? 0.9 : 0.3, ev.isBoss ? 0.09 : 0.045);
  }

  /** The light and glints of a chest giving up its loot: brief, so an emptied chest is left dark. */
  private chestGlintBurst(x: number, y: number): void {
    this.glowPulse(x, 0.42, y, 0xf1c27d, 0.75);
    emitEffect(this.pool, 'chestGlint', { x, z: y });
  }

  /** A brief additive light bloom at a point (chest light, pickups, alarms), through the glow-halo channel. */
  private glowPulses: { x: number; y: number; z: number; c: THREE.Color; born: number; life: number; size: number }[] = [];
  private glowPulse(x: number, y: number, z: number, color: number, size: number): void {
    if (this.glowPulses.length > 12) this.glowPulses.shift();
    this.glowPulses.push({ x, y, z, c: new THREE.Color(color), born: this.elapsed, life: 0.6, size });
    this.poke();
  }

  /** Arriving on a new floor: a settle of dust around the hero's boots, so the cut reads as a step down. */
  private arrivalFx(): void {
    const h = this.engine.state.hero;
    this.dustPuff(h.x, h.y, 8);
    this.startGesture(h.id, 'land');
  }

  /** Begin something done with the hands. A new one replaces the last; nothing waits for it. */
  private startGesture(actorId: string, kind: GestureKind, at?: { x: number; y: number; toX?: number; toY?: number; color?: string }): void {
    const vis = actorId === this.engine.state.hero.id ? this.heroVisual : this.allyVisuals.get(actorId);
    if (!vis) return;
    this.endGesture(vis);
    if (at?.toX !== undefined && at.toY !== undefined && (at.toX !== at.x || at.toY !== at.y)) {
      vis.aim = { yaw: Math.atan2(at.toX - at.x, at.toY - at.y), hold: GESTURE_TIME[kind] };
    }
    const prop = buildGestureProp(kind, at?.color);
    if (prop) vis.body.add(prop);
    vis.gesture = { kind, t: 0, prop: prop ?? undefined };
  }

  private endGesture(vis: ActorVisual): void {
    vis.gesture?.prop?.removeFromParent(); // shared geometry: nothing to dispose
    vis.gesture = undefined;
  }

  /** One end of a teleport, kept inside its own tile. */
  private jumpFx(x: number, y: number, arrive: boolean): void {
    if (!visibleEffectTile(this.engine.getFloor(), x, y)) return;
    if (arrive) {
      if (this.onWater(x, y)) this.waterImpact(x, y, 0.8);
      else this.ripple(x, y, 0.42, 0.05);
    }
    emitEffect(this.pool, 'arcane', { x, z: y, intensity: arrive ? 0.9 : 0.45, scale: arrive ? 0.7 : 0.45 });
  }

  private addFloater(text: string, color: string, worldX: number, worldY: number, worldZ: number, scale = 1, kind: FloaterKind = 'info'): void {
    // numbers already rising from this tile push the new one sideways, alternating left and right
    const nearList = this.floaters.filter((f) => f.age < 0.5 && Math.abs(f.worldX - worldX) < 0.5 && Math.abs(f.worldZ - worldZ) < 0.5);
    const near = nearList.length;
    // short numbers fan out sideways; once a wide line is involved, sideways nudges still overprint, so stack rows
    const wide = text.length > 4 || nearList.some((f) => f.text.length > 4);
    const drift = near === 0 || wide ? 0 : (near % 2 ? 1 : -1) * Math.ceil(near / 2) * 18;
    const lift = wide ? Math.min(near, 4) * 22 : 0;
    this.floaters.push({
      id: this.floaterSeq++,
      text,
      color,
      worldX,
      worldY,
      worldZ,
      age: 0,
      duration: scale > 1.3 ? 1.15 : 0.95,
      scale,
      drift,
      lift,
      kind,
    });
  }

  private spawnFloorSplat(x: number, z: number, colorHex: number): void {
    // blood on water does not lie there as a disc: it is carried off by the splash
    if (this.onWater(x, z)) return;
    this.floorSplats.add(x, z, colorHex);
  }

  /** The colour the player chose for the hero's cloak, or null for the class's own. */
  private heroCloak: string | null = null;
  public setHeroCloak(hex: string | null): void {
    this.heroCloak = hex; // the next sync sees a new signature and rebuilds the hero
  }

  /** How the room's light answers the end of a run (endings.ts moods); eased in, and lifted for the next run. */
  private static readonly MOODS = {
    dawn: { hemi: 2.1, hero: 1.25, tint: 0xffca8a, by: 0.55 },
    night: { hemi: 0.5, hero: 0.1, tint: 0x4a5fa8, by: 0.7 },
    still: { hemi: 1.2, hero: 0.65, tint: 0xd8d4c8, by: 0.6 },
    ember: { hemi: 0.5, hero: 0.55, tint: 0xffb066, by: 0.5 },
    gold: { hemi: 1.8, hero: 1, tint: 0xfff0cc, by: 0.55 },
    death: { hemi: 0.6, hero: 0.3, tint: 0x8a5a5a, by: 0.45 },
  } as const;
  private mood: keyof typeof DungeonRenderer.MOODS | null = null;
  private moodIn = 0;
  private readonly moodTint = new THREE.Color();
  public concludeMood(mood: keyof typeof DungeonRenderer.MOODS | null): void {
    this.mood = mood;
    this.moodIn = mood && this.reduceMotion ? 1 : 0;
  }

  private applyMood(dt: number): void {
    if (!this.mood) return;
    const m = DungeonRenderer.MOODS[this.mood];
    this.moodIn = Math.min(1, this.moodIn + dt / 3);
    const k = this.moodIn * this.moodIn * (3 - 2 * this.moodIn);
    this.hemiLight.color.lerp(this.moodTint.setHex(m.tint), k * m.by);
    this.hemiLight.intensity *= 1 + (m.hemi - 1) * k;
    this.heroLight.intensity *= 1 + (m.hero - 1) * k;
    this.bounceLight.intensity *= 1 + (Math.min(1, m.hero) - 1) * k;
  }

  /** Seconds of victory embers left, and the clock for the next volley. */
  private celebrateLeft = 0;
  private celebrateNext = 0;

  /** Victory: a few seconds of gold/white ember volleys around the hero (polish plan phase 3 juice). */
  public celebrate(seconds = 3.6): void {
    if (this.reduceMotion) {
      const h = this.engine.state.hero;
      this.spawnBurst(h.x, 0.9, h.y, 0xfacc15, 30);
      return;
    }
    this.celebrateLeft = seconds;
    this.celebrateNext = 0;
  }

  private updateCelebration(dt: number): void {
    if (this.celebrateLeft <= 0) return;
    this.celebrateLeft -= dt;
    this.celebrateNext -= dt;
    if (this.celebrateNext > 0) return;
    this.celebrateNext = 0.16;
    const h = this.engine.state.hero;
    const colors = [0xfacc15, 0xfff3cc, 0xf97316, 0xfde68a, 0xffffff];
    for (let i = 0; i < 2; i++) {
      const a = Math.random() * Math.PI * 2;
      const r = 0.6 + Math.random() * 1.6;
      this.spawnBurst(h.x + Math.cos(a) * r, 1.1 + Math.random() * 1.2, h.y + Math.sin(a) * r, colors[(Math.random() * colors.length) | 0], 14);
    }
  }

  private spawnBurst(x: number, y: number, z: number, colorHex: number, count: number): void {
    this.pool.burst(x, y, z, colorHex, count);
  }

  /** Stone near a region's border has begun to take the other region's colour. Reads and writes tmpColor. */
  private stainStone(x: number, y: number): void {
    const k = this.stain?.at(x, y) ?? 0;
    if (k <= 0) return;
    const [r, g, b] = this.stain!.stain;
    this.tmpColor.setRGB(this.tmpColor.r * (1 + (r - 1) * k), this.tmpColor.g * (1 + (g - 1) * k), this.tmpColor.b * (1 + (b - 1) * k));
  }

  private clearGroup(g: THREE.Group): void {
    while (g.children.length > 0) {
      const child = g.children[0];
      g.remove(child);
      disposeObject(child);
    }
  }

  private captureTerrain(): TerrainMemoryFloor | null {
    if (!this.visualFloor || this.visualViewerId !== this.engine.state.hero.id || !this.visualTileTypes.length) return null;
    const depths: [number, number][] = [];
    for (let i = 0; i < this.waterCoords.length; i++) {
      const depth = this.waterDepthSeen[i];
      if (depth > 0) depths.push([this.waterCoords[i].idx, depth]);
    }
    const shores: [number, number, boolean][] = this.shoreCoords.filter((edge) => edge.remembered).map((edge) => [edge.idx, edge.neighbour, edge.lava]);
    return { ...this.visualFloor, types: Array.from(this.visualTileTypes), depths, shores };
  }

  private rememberTerrain(): void {
    if (!this.soloTerrainMemory) return;
    const memory = this.captureTerrain();
    if (memory) this.terrainMemory.set(memory.depth, memory);
  }

  /** A snapshot is saved only with the corresponding local solo checkpoint. */
  public exportTerrainMemory(engine: GameEngine): TerrainMemorySnapshot | null {
    if (!this.soloTerrainMemory || this.engine !== engine) return null;
    this.rememberTerrain();
    return { version: 1, runSeed: this.engine.state.config.seed, viewerId: this.engine.state.hero.id,
      floors: Array.from(this.terrainMemory.values(), (floor) => ({ ...floor, types: [...floor.types],
        depths: floor.depths?.map((d) => [...d]), shores: floor.shores?.map((edge) => [...edge]) })) };
  }

  public importTerrainMemory(raw: unknown): void {
    if (!this.soloTerrainMemory) return;
    const floors = validateTerrainMemory(raw, this.engine.state);
    this.terrainMemory.clear();
    for (const floor of floors) this.terrainMemory.set(floor.depth, floor);
    const floor = this.engine.getFloor();
    const saved = this.terrainMemory.get(floor.depth);
    if (!saved || saved.seed !== floor.seed || saved.width !== floor.width || saved.height !== floor.height) return;
    // Rebuild from both observed and live surface categories. The live type can differ while hidden.
    this.visualFloor = null;
    this.builtDepth = -1;
    this.rebuildFloor();
    this.poke();
  }

  /**
   * Builds instanced static dungeon geometry (walls, floors, water) for the current floor.
   */
  private rebuildFloor(): void {
    const floor = this.engine.getFloor();
    if (this.builtDepth === floor.depth && this.builtFloorSeed === floor.seed && this.wallInst) {
      this.updateTileVisibility();
      return;
    }
    const sameFloor = this.visualFloor?.depth === floor.depth && this.visualFloor.seed === floor.seed &&
      this.visualFloor.width === floor.width && this.visualFloor.height === floor.height;
    const sameFloorMemory = sameFloor ? this.captureTerrain() : null;
    this.rememberTerrain();
    this.builtDepth = floor.depth;
    this.builtFloorSeed = floor.seed;
    this.visualFloor = { depth: floor.depth, seed: floor.seed, width: floor.width, height: floor.height };
    if (!sameFloor) {
      this.resetProps(); // Preserve last-seen props during a same-floor surface rebuild.
      this.knownDepth = -1; // a side path has the depth of the floor it leaves, and its creatures were not summoned
      this.scorchTiles.clear();
    }
    const regionMeta = REGION_META[floor.region];
    if (this.builtRegion !== floor.region) {
      this.textures.dispose();
    this.staticFloorGeos?.dispose();
    this.staticFloorGeos = null;
      this.textures = createRegionTextures(floor.region);
      this.builtRegion = floor.region;
    }
    const approachGlow = floor.depth >= 18 ? Math.min(1, (floor.depth - 17) / 8) : 0;
    const bgCol = new THREE.Color(regionMeta.bgHex);
    const fogCol = new THREE.Color(regionMeta.fogHex);
    if (approachGlow > 0) {
      const emberTint = new THREE.Color(0x26100c);
      bgCol.lerp(emberTint, approachGlow * 0.35);
      fogCol.lerp(emberTint, approachGlow * 0.4);
    }
    this.scene.background = bgCol;
    this.scene.fog = new THREE.Fog(fogCol.getHex(), 38, 62);
    this.hemiLight.color.setHex(regionMeta.ambientSky);
    this.hemiLight.groundColor.setHex(regionMeta.ambientGround);
    if (approachGlow > 0) this.hemiLight.groundColor.lerp(new THREE.Color(0x522214), approachGlow * 0.35);
    this.dirLight.color.setHex(regionMeta.dirHex);
    this.rimLight.color.setHex(REGION_LOOK[floor.region].rim);
    this.stain = borderStain(floor);

    this.clearGroup(this.worldGroup);
    this.torchLights = [];

    this.wallCoords = [];
    this.floorCoords = [];
    this.waterCoords = [];
    this.wadingPropCoords = [];
    this.inPool = new Uint8Array(floor.tiles.length);
    this.waterDepthSeen = new Float32Array(0);
    this.waterTileMemory = new Uint8Array(floor.tiles.length);
    this.visualTopology = new Uint8Array(floor.tiles.length);
    this.visualTileTypes = new Uint8Array(floor.tiles.length);
    const candidate = sameFloorMemory ?? (this.soloTerrainMemory && this.visualViewerId === this.engine.state.hero.id ? this.terrainMemory.get(floor.depth) : undefined);
    const remembered = candidate && candidate.seed === floor.seed && candidate.width === floor.width && candidate.height === floor.height ? candidate : undefined;
    if (remembered) {
      for (let i = 0; i < floor.tiles.length; i++) {
        const value = floor.tiles[i].explored ? remembered.types[i] : 0;
        if (!value) continue;
        const type = (value - 1) as TileType;
        this.visualTileTypes[i] = value;
        this.visualTopology[i] = isVisualWall(type) ? 3 : isOpaqueProp(type) ? 2 : 1;
        this.waterTileMemory[i] = type === TileType.Water ? 2 : 1;
      }
    }
    this.lavaCoords = [];
    this.glowFeatureCoords = [];
    this.builtTerrainMask = new Uint8Array(floor.tiles.length);

    for (let y = 0; y < floor.height; y++) {
      for (let x = 0; x < floor.width; x++) {
        const idx = y * floor.width + x;
        const t = floor.tiles[idx].type;
        if (t === TileType.Crystal || t === TileType.PylonActive || t === TileType.PylonInactive) {
          this.glowFeatureCoords.push({ x, y, idx });
        }
        const mask = terrainSurface(t) | terrainSurface((this.visualTileTypes[idx] || 0) - 1);
        this.builtTerrainMask[idx] = mask;
        if (mask & 1) {
          // height and tone come from a hash of the cell only, so a secret door looks like any other wall
          const wh = ((x * 2654435761) ^ (y * 40503) ^ (floor.depth * 97)) >>> 0;
          this.wallCoords.push({ x, y, idx, h: 1.12 * (0.965 + ((wh >>> 3) % 9) * 0.009), tint: 0.9 + ((wh >>> 7) % 8) * 0.018, crumb: false, cw: 1.05, cd: 1.05, cox: 0, coz: 0 });
        }
        if (mask & 2) this.waterCoords.push({ x, y, idx });
        else if (standsInWater((tx, ty) => floor.tiles[ty * floor.width + tx]?.type ?? -1, x, y)) this.wadingPropCoords.push({ x, y, idx });
        if (mask & 4) this.lavaCoords.push({ x, y, idx });
        if (mask & 8) this.floorCoords.push({ x, y, idx });
      }
    }
    this.wallScales = new Float32Array(this.wallCoords.length).fill(1);
    this.wallCutawayKey = '';
    this.wallCutawaySettled = false;

    // Match torch ember tint subtly to region torch color
    if (this.ambientMotes.length > 0) {
      this.emberHex = regionMeta.torchHex;
    }

    // Instanced continuous stone walls: 1.005 seamless masonry so adjacent walls connect without pillar gaps
    const surf = REGION_LOOK[floor.region];
    this.memoryLift = surf.memoryLift ?? 1;
    this.hemiLight.intensity = surf.hemi ?? 0.92;
    this.hemiBase.sky.copy(this.hemiLight.color);
    this.hemiBase.ground.copy(this.hemiLight.groundColor);
    this.hemiBase.intensity = this.hemiLight.intensity;
    const geos = (this.staticFloorGeos ??= createFloorStaticGeos());
    const wallGeo = geos.wall;
    const wallSideMat = new THREE.MeshStandardMaterial({
      map: this.textures.wall,
      normalMap: this.textures.wallNormal,
      normalScale: new THREE.Vector2(0.95, 0.95),
      roughnessMap: this.textures.wallRoughness,
      roughness: surf.wallRough,
      metalness: surf.wallMetal,
    });
    this.veinMats = [];
    this.seamPulse = null;
    if (surf.wallVeins && this.textures.veins) this.seamPulse = addCrystalSeams(wallSideMat, this.textures.veins);
    const wallMats = [
      wallSideMat,
      // Recessed cut-stone cap darker than walkable floors so room boundaries and wall height pop cleanly.
      // Share wallRoughness so wall sides, caps, coping, and pilasters compile to one instanced PBR program.
      new THREE.MeshStandardMaterial({
        map: this.textures.wallTop,
        normalMap: this.textures.wallNormal,
        normalScale: new THREE.Vector2(0.5, 0.5),
        roughnessMap: this.textures.wallRoughness,
        color: surf.capColor,
        roughness: surf.capMetal > 0 ? 0.48 : 0.96,
        metalness: surf.capMetal,
      }),
    ];
    this.wallInst = new CompactInstancedMesh(wallGeo, wallMats, Math.max(1, this.wallCoords.length));
    this.wallInst.castShadow = true;
    this.wallInst.receiveShadow = true;
    this.wallInst.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    this.worldGroup.add(this.wallInst);

    // Modular architectural details: corner pilasters, doorway archways, and recessed straight-wall alcoves
    this.wallPillarCoords = [];
    this.wallNicheCoords = [];
    const isWallAt = (tx: number, ty: number): boolean => {
      if (tx < 0 || ty < 0 || tx >= floor.width || ty >= floor.height) return true;
      const tt = floor.tiles[ty * floor.width + tx].type;
      return tt === TileType.Wall || tt === TileType.DoorSecret;
    };
    const isDoorAt = (tx: number, ty: number): boolean => {
      if (tx < 0 || ty < 0 || tx >= floor.width || ty >= floor.height) return false;
      const tt = floor.tiles[ty * floor.width + tx].type;
      return tt === TileType.DoorClosed || tt === TileType.DoorOpen || tt === TileType.DoorLocked;
    };
    const isOpenFloorAt = (tx: number, ty: number): boolean => {
      if (tx < 0 || ty < 0 || tx >= floor.width || ty >= floor.height) return false;
      const tt = floor.tiles[ty * floor.width + tx].type;
      return tt !== TileType.Wall && tt !== TileType.DoorSecret && tt !== TileType.Void && tt !== TileType.Chasm;
    };

    for (const wc of this.wallCoords) {
      const { x, y, idx } = wc;
      const nW = isWallAt(x, y - 1);
      const sW = isWallAt(x, y + 1);
      const eW = isWallAt(x + 1, y);
      const wW = isWallAt(x - 1, y);
      const count = (nW ? 1 : 0) + (sW ? 1 : 0) + (eW ? 1 : 0) + (wW ? 1 : 0);
      const adjDoor = isDoorAt(x, y - 1) || isDoorAt(x, y + 1) || isDoorAt(x + 1, y) || isDoorAt(x - 1, y);
      const isCorner = count === 2 && !((nW && sW) || (eW && wW));
      const isEndCap = count <= 1;
      const isTJunction = count === 3;
      // Capstone: flush against a neighbouring wall's cap, a 2.5 cm lip over open floor. Overlapping caps at nearly
      // the same height used to flicker along every seam.
      {
        const lip = (wall: boolean) => (wall ? 0.5 : 0.525);
        const west = lip(wW), east = lip(eW), north = lip(nW), south = lip(sW);
        wc.cw = west + east;
        wc.cd = north + south;
        wc.cox = (east - west) / 2;
        wc.coz = (south - north) / 2;
      }

      // Weathering: now and then a straight run has lost its top courses; walls by water are stained darker
      {
        const ch = ((x * 19349663) ^ (y * 83492791) ^ (floor.depth * 31)) >>> 0;
        if (count === 2 && !isCorner && !adjDoor && ch % 9 === 0) {
          wc.crumb = true;
          wc.h = 1.12 * (0.8 + ((ch >>> 5) % 4) * 0.035);
        }
        const nearWater = [[0, 1], [0, -1], [1, 0], [-1, 0]].some(([dx, dy]) => {
          const tx = x + dx;
          const ty = y + dy;
          return tx >= 0 && ty >= 0 && tx < floor.width && ty < floor.height && drawnType(floor.tiles[ty * floor.width + tx].type) === TileType.Water;
        });
        if (nearWater) wc.tint *= 0.84;
      }
      // a pillar only where the corner shows: buried corners inside solid rock read as crates on the wall top
      const exposed = [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]].some(([dx, dy]) => isOpenFloorAt(x + dx, y + dy));
      if ((isCorner || isEndCap || isTJunction || adjDoor) && exposed) {
        this.wallPillarCoords.push({ x, y, wx: x, wz: y, idx, top: wc.h });
      } else if (count === 2) {
        // Intentional architectural variation on straight walls facing open floor: recessed alcove / stone relief
        const h = ((x * 73856093) ^ (y * 19349663) ^ (floor.depth * 2654435761)) >>> 0;
        if (h % 7 === 0) {
          if (eW && wW && isOpenFloorAt(x, y + 1)) {
            this.wallNicheCoords.push({ x, y, wx: x, wz: y + 0.48, idx, rotY: 0 });
          } else if (eW && wW && isOpenFloorAt(x, y - 1)) {
            this.wallNicheCoords.push({ x, y, wx: x, wz: y - 0.48, idx, rotY: Math.PI });
          } else if (nW && sW && isOpenFloorAt(x + 1, y)) {
            this.wallNicheCoords.push({ x, y, wx: x + 0.48, wz: y, idx, rotY: Math.PI / 2 });
          } else if (nW && sW && isOpenFloorAt(x - 1, y)) {
            this.wallNicheCoords.push({ x, y, wx: x - 0.48, wz: y, idx, rotY: -Math.PI / 2 });
          }
        }
      }
    }

    const trimMat = new THREE.MeshStandardMaterial({
      map: this.textures.wallTop,
      normalMap: this.textures.wallNormal,
      normalScale: new THREE.Vector2(0.55, 0.55),
      roughnessMap: this.textures.wallRoughness,
      color: surf.capMetal > 0 ? surf.capColor : 0x9aa4a0,
      roughness: surf.capMetal > 0 ? 0.5 : 0.95,
      metalness: surf.capMetal,
    });
    // Coping: one beveled capstone per wall, a touch wider than the wall so it throws a thin shadow line; a crumbled
    // wall keeps a smaller stone knocked askew on its broken top instead
    {
      const capGeo = (this.staticFloorGeos ??= createFloorStaticGeos()).wallCap;
      const capMat = new THREE.MeshStandardMaterial({
        map: this.textures.wallTop,
        normalMap: this.textures.wallNormal,
        normalScale: new THREE.Vector2(0.7, 0.7),
        roughnessMap: this.textures.wallRoughness,
        color: surf.capMetal > 0 ? surf.capColor : 0x8f9692,
        roughness: surf.capMetal > 0 ? 0.5 : 0.98,
        metalness: surf.capMetal,
      });
      this.wallCapInst = new CompactInstancedMesh(capGeo, capMat, Math.max(1, this.wallCoords.length));
      // wallInst already casts the full wall silhouette; skipping the 108-tri bevel cap saves thousands of shadow tris
      this.wallCapInst.castShadow = false;
      this.wallCapInst.receiveShadow = true;
      this.wallCapInst.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
      this.worldGroup.add(this.wallCapInst);
    }

    if (this.wallPillarCoords.length > 0) {
      const floorGeos = (this.staticFloorGeos ??= createFloorStaticGeos());
      this.wallPillarInst = new CompactInstancedMesh(floorGeos.pillar, trimMat, this.wallPillarCoords.length);
      this.wallPillarInst.castShadow = true;
      this.wallPillarInst.receiveShadow = true;
      this.wallPillarInst.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
      this.worldGroup.add(this.wallPillarInst);
      this.wallPillarCapInst = new CompactInstancedMesh(floorGeos.pillarCap, trimMat, this.wallPillarCoords.length);
      this.wallPillarCapInst.castShadow = false;
      this.wallPillarCapInst.receiveShadow = true;
      this.wallPillarCapInst.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
      this.worldGroup.add(this.wallPillarCapInst);
    } else {
      this.wallPillarInst = null;
      this.wallPillarCapInst = null;
    }

    if (this.wallNicheCoords.length > 0) {
      const nicheGeo = (this.staticFloorGeos ??= createFloorStaticGeos()).niche;
      const nicheMat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.94, metalness: 0.03 });
      this.wallNicheInst = new CompactInstancedMesh(nicheGeo, nicheMat, this.wallNicheCoords.length);
      this.wallNicheInst.receiveShadow = true;
      this.wallNicheInst.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
      this.worldGroup.add(this.wallNicheInst);
    } else {
      this.wallNicheInst = null;
    }

    // Instanced floors across 8 weathered medieval stone variants with randomized rotation & subtle tint
    const beveledFloorGeo = (this.staticFloorGeos ??= createFloorStaticGeos()).beveledFloor;
    const variantCount = this.textures.floorVariants.length;
    this.floorBuckets = Array.from({ length: variantCount }, () => []);
    for (const fc of this.floorCoords) {
      const h = ((fc.x * 73856093) ^ (fc.y * 19349663) ^ (floor.depth * 83492791)) >>> 0;
      const vIdx = h % variantCount;
      const rot = ((h >>> 4) & 3) * (Math.PI / 2);
      const tint = 0.93 + (((h >>> 8) & 15) / 15) * 0.14;
      this.floorBuckets[vIdx].push({ ...fc, rot, tint });
    }
    this.floorInsts = [];
    this.tileLight?.texture.dispose();
    this.wallOcclusion?.texture.dispose();
    this.wallOcclusion = createWallOcclusion(floor.width, floor.height);
    this.wallOcclusionUniforms.uWallOcclusion.value = this.wallOcclusion.texture;
    this.tileLight = createTileLightmap(floor.width, floor.height);
    this.vision?.texture.dispose();
    this.vision = createVisionField(floor.width, floor.height);
    this.visionInstant = true;
    this.lightOcclusion.setVision(this.vision.texture, memoryTint(this.memoryLift), this.scene.background instanceof THREE.Color ? this.scene.background : undefined);
    this.tileLightUniforms.uTileLight.value = this.tileLight.texture;
    this.tileLightUniforms.uTileSize.value.set(floor.width, floor.height);
    for (let v = 0; v < variantCount; v++) {
      const bucket = this.floorBuckets[v];
      if (bucket.length === 0) continue;
      const floorMat = new THREE.MeshStandardMaterial({
        map: this.textures.floorVariants[v],
        normalMap: this.textures.floorNormalVariants[this.textureDetail === 'detailed' ? v : 0],
        normalScale: new THREE.Vector2(0.75, 0.75),
        roughnessMap: this.textures.floorRoughnessVariants[this.textureDetail === 'detailed' ? v : 0],
        roughness: surf.floorRough,
        metalness: Math.min(0.1, surf.floorMetal),
        // only some flagstones carry the glowing veins, so a whole floor doesn't read as one repeated texture
        ...(surf.floorVeins && this.textures.veins && v % 3 === 0
          ? { emissiveMap: this.textures.veins, emissive: new THREE.Color(0xffffff), emissiveIntensity: 0.75 }
          : {}),
      });
      if (surf.floorVeins && this.textures.veins && v % 3 === 0) this.veinMats.push(floorMat);
      applyTileLightmap(floorMat, this.tileLightUniforms, this.wallOcclusionUniforms);
      if (this.waterCoords.length > 0) applyWetStone(floorMat, this.waterUniforms);
      const inst = new CompactInstancedMesh(beveledFloorGeo, floorMat, bucket.length);
      inst.receiveShadow = true;
      inst.userData.variantIdx = v;
      this.worldGroup.add(inst);
      this.floorInsts.push(inst);
    }

    // Instanced scrolling water
    this.waterDepthSeen = new Float32Array(this.waterCoords.length);
    const rememberedDepths = new Map(remembered?.depths ?? []);
    for (let i = 0; i < this.waterCoords.length; i++) this.waterDepthSeen[i] = rememberedDepths.get(this.waterCoords[i].idx) ?? 0;
    this.waterField?.texture.dispose();
    this.waterField = null;
    this.waterUniforms.uWaterField.value = null;
    this.waterRings.clear();
    this.bankCoords = [];
    this.bankInst = null;
    this.waterInst = null;
    if (this.waterCoords.length > 0) {
      this.waterField = createWaterField(floor.width, floor.height);
      this.waterUniforms.uWaterField.value = this.waterField.texture;
      this.waterUniforms.uWaterSize.value.set(floor.width, floor.height);
      this.waterUniforms.uWaterNormal.value = this.textures.waterNormal;
      this.waterUniforms.uWaterBed.value = this.textures.floorVariants[1] ?? this.textures.floorVariants[0] ?? null;
      const waterGeo = (this.staticFloorGeos ??= createFloorStaticGeos()).water;
      this.waterInst = new CompactInstancedMesh(waterGeo, createWaterMaterial(this.waterUniforms, this.tileLightUniforms, this.wallOcclusionUniforms), this.waterCoords.length + this.wadingPropCoords.length);
      this.waterInst.receiveShadow = true;
      this.worldGroup.add(this.waterInst);
      for (const { x, y, idx } of [...this.waterCoords, ...this.wadingPropCoords]) {
        for (const [dx, dy] of [[0, 1], [1, 0], [0, -1], [-1, 0]] as const) {
          const nx = x + dx, ny = y + dy;
          if (nx < 0 || ny < 0 || nx >= floor.width || ny >= floor.height) continue;
          this.tmpObj.position.set(x + dx * 0.5, 0, y + dy * 0.5);
          this.tmpObj.rotation.set(0, Math.atan2(-dx, -dy), 0);
          this.tmpObj.scale.set(1, 1, 1);
          this.tmpObj.updateMatrix();
          this.bankCoords.push({ idx, neighbour: ny * floor.width + nx, m: this.tmpObj.matrix.clone() });
        }
      }
      this.tmpObj.rotation.set(0, 0, 0);
      this.bankInst = new THREE.InstancedMesh(createBankGeometry(), createBankMaterial(this.waterUniforms.uWaterBed.value, this.tileLightUniforms), this.bankCoords.length);
      this.bankInst.name = 'water:banks';
      this.bankInst.count = 0;
      this.bankInst.frustumCulled = false; // the shown set moves as the player explores
      this.bankInst.receiveShadow = true;
      this.worldGroup.add(this.bankInst);
    }

    // Molten lava: one world-space magma shader over every lava tile (render/volcanic.ts); the bank mask holds only
    // lava this viewer has seen, so hidden terrain never shapes a shoreline
    this.lavaMask?.texture.dispose();
    this.lavaMask = null;
    this.lavaBake = new Float32Array(floor.tiles.length);
    this.featureGlowKnown = -1;
    this.lavaTint.set(FEATURE_GLOW[floor.region]?.hex ?? 0xff8a3c);
    if (this.lavaCoords.length > 0) {
      this.lavaMask = createLavaMask(floor.width, floor.height);
      this.lavaUniforms.uLavaMask.value = this.lavaMask.texture;
      this.lavaUniforms.uLavaSize.value.set(floor.width, floor.height);
    }
    if (this.lavaCoords.length > 0) {
      const lavaGeo = new THREE.BoxGeometry(1, 0.08, 1);
      const lavaMat = createLavaMaterial(this.lavaUniforms);
      this.lavaInst = new CompactInstancedMesh(lavaGeo, lavaMat, this.lavaCoords.length);
      this.lavaInst.receiveShadow = true; // the crust and bank lip are stone: they take shadows and torchlight
      this.worldGroup.add(this.lavaInst);
    } else {
      this.lavaInst = null;
    }

    // Shorelines: a 4-neighbour mask picks the edges of each liquid tile that meet dry ground (#2584 item 9)
    this.shoreCoords = [];
    this.shoreInst = null;
    const shoreMats: THREE.Matrix4[] = [];
    const rememberedShores = new Map((remembered?.shores ?? []).map(([idx, neighbour, lava]) => [`${idx}:${neighbour}`, lava]));
    const shoreSources = new Set<number>();
    for (const { x, y, idx } of [...this.waterCoords, ...this.lavaCoords]) {
      if (shoreSources.has(idx)) continue;
      shoreSources.add(idx);
      const isLava = this.visualTileTypes[idx] ? this.visualTileTypes[idx] === TileType.Lava + 1 : floor.tiles[idx].type === TileType.Lava;
      for (const d of [
        [0, 1],
        [1, 0],
        [0, -1],
        [-1, 0],
      ] as const) {
        const nx = x + d[0];
        const ny = y + d[1];
        if (nx < 0 || ny < 0 || nx >= floor.width || ny >= floor.height) continue;
        this.tmpObj.position.set(x + d[0] * 0.37, -0.012, y + d[1] * 0.37);
        this.tmpObj.rotation.set(0, Math.atan2(d[0], d[1]), 0);
        this.tmpObj.scale.set(1, 1, 1);
        this.tmpObj.updateMatrix();
        shoreMats.push(this.tmpObj.matrix.clone());
        const neighbour = ny * floor.width + nx, key = `${idx}:${neighbour}`;
        this.shoreCoords.push({ idx, neighbour, lava: rememberedShores.get(key) ?? isLava, m: shoreMats[shoreMats.length - 1], remembered: rememberedShores.has(key) });
      }
    }
    this.tmpObj.rotation.set(0, 0, 0);
    if (shoreMats.length > 0) {
      if (!this.shoreTex) {
        // opaque at the bank, fading toward open liquid; phase 7: the strip ends feather too, so neighbouring strips
        // overlap and cross-fade instead of meeting in a hard seam at every tile corner
        this.shoreTex = alphaFieldTexture(shoreAlpha(16, 32), 16, 32, true);
      }
      const geo = new THREE.PlaneGeometry(1.2, 0.26);
      geo.rotateX(-Math.PI / 2);
      const mat = new THREE.MeshBasicMaterial({ color: 0xffffff, alphaMap: this.shoreTex, transparent: true, depthWrite: false });
      lappingFoam(mat, this.waterUniforms.uWaterTime);
      this.shoreInst = new THREE.InstancedMesh(geo, mat, shoreMats.length);
      // colours exist before the first draw, so the shader is built with per-instance colour
      const black = new THREE.Color(0, 0, 0);
      this.shoreInst.setColorAt(0, black);
      this.shoreInst.count = 0;
      // The compact set can move as the player explores; don't retain a stale instanced bounding sphere.
      this.shoreInst.frustumCulled = false;
      this.shoreInst.renderOrder = 2;
      this.worldGroup.add(this.shoreInst);
    }

    // Wall torches with sculpted forged-iron sconce & two-layer warm amber flame (hidden until explored!)
    const torchGeo = new THREE.CylinderGeometry(0.038, 0.024, 0.34, 6);
    const torchMat = new THREE.MeshStandardMaterial({ color: 0x5c3e28, roughness: 0.82 });
    const sconceRingGeo = new THREE.TorusGeometry(0.055, 0.016, 5, 8);
    const sconceMat = new THREE.MeshStandardMaterial({ color: 0x3b424d, metalness: 0.72, roughness: 0.42 });
    // Shared tapered profiles catch a less geometric silhouette than stacked octahedra.
    // They remain low-poly and are reused by every torch on the floor.
    const flameOuterGeo = new THREE.LatheGeometry([
      new THREE.Vector2(0, -0.09), new THREE.Vector2(0.057, -0.07),
      new THREE.Vector2(0.09, -0.015), new THREE.Vector2(0.08, 0.045),
      new THREE.Vector2(0.052, 0.11), new THREE.Vector2(0, 0.19),
    ], 7);
    const flameCoreGeo = new THREE.LatheGeometry([
      new THREE.Vector2(0, -0.06), new THREE.Vector2(0.038, -0.035),
      new THREE.Vector2(0.047, 0.005), new THREE.Vector2(0.027, 0.065),
      new THREE.Vector2(0, 0.12),
    ], 6);
    const flameTipGeo = new THREE.ConeGeometry(0.035, 0.13, 5);
    const flameOuterMat = new THREE.MeshBasicMaterial({
      color: regionMeta.torchHex,
      transparent: true,
      opacity: 0.82,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const flameTipMat = new THREE.MeshBasicMaterial({
      color: new THREE.Color(regionMeta.torchHex).lerp(new THREE.Color(0xffe2a0), 0.35),
      transparent: true,
      opacity: 0.6,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const flameCoreMat = new THREE.MeshBasicMaterial({ color: 0xfff3cc });

    // Every torch gets a sculpted flame + sconce and baked warm light; the pooled point lights track the nearest ones
    floor.torches.forEach((pos, idx) => {
      const stickGroup = new THREE.Group();
      stickGroup.position.set(pos.x, 0.72, pos.y);
      const shaft = new THREE.Mesh(torchGeo, torchMat);
      shaft.rotation.z = 0.22;
      const cup = new THREE.Mesh(sconceRingGeo, sconceMat);
      cup.rotation.x = Math.PI / 2;
      cup.position.set(-0.025, 0.09, 0);
      stickGroup.add(shaft, cup);

      const flameGroup = new THREE.Group();
      flameGroup.position.set(pos.x - 0.04, 0.93, pos.y);
      const outer = new THREE.Mesh(flameOuterGeo, flameOuterMat);
      outer.scale.set(0.9, 1.35, 0.9);
      const core = new THREE.Mesh(flameCoreGeo, flameCoreMat);
      core.position.y = -0.015;
      core.scale.set(0.85, 1.2, 0.85);
      core.renderOrder = 1;
      const tip = new THREE.Mesh(flameTipGeo, flameTipMat);
      tip.position.y = 0.16;
      flameGroup.add(outer, core, tip);

      this.worldGroup.add(stickGroup, flameGroup);
      this.torchLights.push({ x: pos.x, y: pos.y, stick: stickGroup, flame: flameGroup, phase: idx * 1.7, lit: new Set() });
    });
    for (const slot of this.torchPool) {
      slot.light.color.setHex(regionMeta.torchHex);
      slot.torch = -1;
      slot.level = 0;
      slot.light.intensity = 0;
    }
    this.torchWanted = new Set();
    this.torchPoolTimer = 0;
    this.lightKey = '';
    this.torchTint.setHex(regionMeta.torchHex);

    // Sunken Cisterns environmental storytelling: rusted drainage grates, mossy stones & small mushrooms along room edges
    this.decorInsts = [];
    if (floor.region === 'sewers') {
      const grateCoords: { x: number; y: number; idx: number }[] = [];
      const mossCoords: { x: number; y: number; idx: number; rot: number; s: number }[] = [];
      const mushCoords: { x: number; y: number; idx: number; offX: number; offZ: number }[] = [];
      for (const r of floor.rooms) {
        if (r.kind === 'entrance' || r.kind === 'exit') continue;
        const h = ((r.x * 73856093) ^ (r.y * 19349663) ^ (floor.depth * 2654435761)) >>> 0;
        const gx = r.x + 1 + (h % Math.max(1, r.w - 2));
        const gy = r.y + 1 + ((h >>> 4) % Math.max(1, r.h - 2));
        const gIdx = gy * floor.width + gx;
        const gCell = floor.tiles[gIdx];
        if (gCell && gCell.type === TileType.Floor && (h % 3 !== 0)) {
          grateCoords.push({ x: gx, y: gy, idx: gIdx });
        }
        const corners = [
          { x: r.x, y: r.y, ox: -0.34, oz: -0.34 },
          { x: r.x + r.w - 1, y: r.y, ox: 0.34, oz: -0.34 },
          { x: r.x, y: r.y + r.h - 1, ox: -0.34, oz: 0.34 },
          { x: r.x + r.w - 1, y: r.y + r.h - 1, ox: 0.34, oz: 0.34 },
        ];
        for (let ci = 0; ci < corners.length; ci++) {
          const c = corners[ci];
          const cIdx = c.y * floor.width + c.x;
          const cCell = floor.tiles[cIdx];
          if (!cCell || cCell.type !== TileType.Floor) continue;
          const ch = (h + ci * 1013904223) >>> 0;
          if (ch % 3 === 0) {
            mossCoords.push({ x: c.x + c.ox, y: c.y + c.oz, idx: cIdx, rot: (ch % 6) * 0.5, s: 0.75 + (ch % 4) * 0.12 });
          } else if (ch % 5 === 1) {
            mushCoords.push({ x: c.x, y: c.y, idx: cIdx, offX: c.ox * 0.85, offZ: c.oz * 0.85 });
          }
        }
      }
      if (grateCoords.length > 0) {
        const grateInst = new THREE.InstancedMesh(grateGeometry(), paintedIron(), grateCoords.length);
        grateInst.receiveShadow = true;
        const items: { idx: number; m: THREE.Matrix4 }[] = [];
        grateCoords.forEach((g, i) => {
          this.tmpObj.position.set(g.x, 0.012, g.y);
          this.tmpObj.rotation.set(0, 0, 0);
          this.tmpObj.scale.set(1, 1, 1);
          this.tmpObj.updateMatrix();
          items.push({ idx: g.idx, m: this.tmpObj.matrix.clone() });
          grateInst.setMatrixAt(i, this.hiddenMatrix);
        });
        grateInst.instanceMatrix.needsUpdate = true;
        this.worldGroup.add(grateInst);
        this.decorInsts.push({ inst: grateInst, items });
      }
      if (mossCoords.length > 0) {
        const mossInst = new THREE.InstancedMesh(mossGeometry(), paintedPlain(), mossCoords.length);
        const items: { idx: number; m: THREE.Matrix4 }[] = [];
        mossCoords.forEach((m, i) => {
          this.tmpObj.position.set(m.x, 0.015, m.y);
          this.tmpObj.rotation.set(0, m.rot, 0);
          this.tmpObj.scale.set(m.s, m.s, m.s);
          this.tmpObj.updateMatrix();
          items.push({ idx: m.idx, m: this.tmpObj.matrix.clone() });
          mossInst.setMatrixAt(i, this.hiddenMatrix);
        });
        mossInst.instanceMatrix.needsUpdate = true;
        this.worldGroup.add(mossInst);
        this.decorInsts.push({ inst: mossInst, items });
      }
      if (mushCoords.length > 0) {
        const mushInst = new THREE.InstancedMesh(mushroomGeometry(true), fungusGlow(), mushCoords.length);
        const items: { idx: number; m: THREE.Matrix4 }[] = [];
        mushCoords.forEach((m, i) => {
          this.tmpObj.position.set(m.x + m.offX, 0, m.y + m.offZ);
          this.tmpObj.rotation.set(0, i * 1.1, 0);
          this.tmpObj.scale.set(1, 1, 1);
          this.tmpObj.updateMatrix();
          items.push({ idx: m.idx, m: this.tmpObj.matrix.clone() });
          mushInst.setMatrixAt(i, this.hiddenMatrix);
        });
        mushInst.instanceMatrix.needsUpdate = true;
        this.worldGroup.add(mushInst);
        this.decorInsts.push({ inst: mushInst, items });
      }

      // Rusted iron drainage pipes along damp cistern walls near water (never blocking walkable tiles)
      const pipeCoords: { x: number; y: number; idx: number; rotY: number }[] = [];
      for (const wc of this.waterCoords) {
        const h = ((wc.x * 73856093) ^ (wc.y * 19349663)) >>> 0;
        if (h % 5 !== 0) continue;
        if (wc.y > 0 && floor.tiles[(wc.y - 1) * floor.width + wc.x]?.type === TileType.Wall) {
          pipeCoords.push({ x: wc.x, y: wc.y - 0.44, idx: wc.idx, rotY: 0 });
        } else if (wc.x > 0 && floor.tiles[wc.y * floor.width + (wc.x - 1)]?.type === TileType.Wall) {
          pipeCoords.push({ x: wc.x - 0.44, y: wc.y, idx: wc.idx, rotY: Math.PI / 2 });
        }
      }
      if (pipeCoords.length > 0) {
        const pipeInst = new THREE.InstancedMesh(pipeGeometry(), paintedIron(), pipeCoords.length);
        const items: { idx: number; m: THREE.Matrix4 }[] = [];
        pipeCoords.forEach((p, i) => {
          this.tmpObj.position.set(p.x, 0.32, p.y);
          this.tmpObj.rotation.set(0, p.rotY, 0);
          this.tmpObj.scale.set(1, 1, 1);
          this.tmpObj.updateMatrix();
          items.push({ idx: p.idx, m: this.tmpObj.matrix.clone() });
          pipeInst.setMatrixAt(i, this.hiddenMatrix);
        });
        pipeInst.instanceMatrix.needsUpdate = true;
        this.worldGroup.add(pipeInst);
        this.decorInsts.push({ inst: pipeInst, items });
      }
      this.tmpObj.rotation.set(0, 0, 0);
    }

    // Rubble, moss, seepage, puddles, roots, cobwebs, shackles and bones in every region
    for (const d of buildEnvironmentDetails(floor, this.wallCoords)) {
      this.worldGroup.add(d.inst);
      this.decorInsts.push(d);
    }

    // Room purposes: storerooms, flooded chambers, shrines, guard posts, collapsed halls, burial chambers, cells
    const themed = buildRoomThemes(floor, this.wallCoords);
    // a landmark draws its own body over its statue tiles (render/worldProps.ts)
    this.landmarkBody = landmarkBodyTiles(floor);
    for (const d of themed.insts) {
      this.worldGroup.add(d.inst);
      this.decorInsts.push(d);
    }
    // Volcanic fissures: branching fractures running out from the lava banks, rare and cooled out in the halls
    // Every other region gets its own ground detail at the same density (render/groundDetail.ts): seeps and algae,
    // rust and scrapes, crystal veins, gilded runes; drawn and hidden by exactly the same rules below
    this.fissures = REGION_META[floor.region].isLava ? buildFissures(floor, floor.seed, this.fissurePulse) : buildGroundDetail(floor, floor.seed, this.fissurePulse);
    if (this.fissures) this.worldGroup.add(this.fissures.inst);
    this.roomThemes = themed.themes;
    this.themeGlows = themed.glows;
    this.themeEmitters = themed.emitters.map((e, i) => ({ ...e, next: (i * 0.37) % 2 }));
    for (const rp of this.ripples) rp.mesh.visible = false;
    if (this.waterField) {
      const wading = new Set(this.wadingPropCoords.map((c) => c.idx));
      const wet = new Set(this.waterCoords.map((c) => c.idx));
      this.waterPresets = assignWaterPresets(floor, (i) => wet.has(i) || wading.has(i), this.roomThemes);
    }

    // Localized floor-hugging atmospheric mist over damp water, cistern alcoves & dim room corners
    this.mistPatches = [];
    this.mistInst = null;
    for (const wc of this.waterCoords) {
      const h = ((wc.x * 73856093) ^ (wc.y * 19349663) ^ (floor.depth * 83492791)) >>> 0;
      if (h % 2 === 0) {
        this.mistPatches.push({
          x: wc.x + (((h >> 4) % 7) - 3) * 0.08,
          z: wc.y + (((h >> 8) % 7) - 3) * 0.08,
          idx: wc.idx,
          scale: 1.8 + ((h >> 12) % 7) * 0.16,
          phase: (h % 628) / 100,
          speed: 0.24 + ((h >> 16) % 5) * 0.05,
          baseY: 0.10 + ((h >> 20) % 4) * 0.04,
          damp: true,
        });
      }
    }
    // Thin smoke hangs over some lava (the Sanctum's mist colour is a smoke grey), never over dry stone
    for (const lc of this.lavaCoords) {
      const h = ((lc.x * 73856093) ^ (lc.y * 19349663) ^ (floor.depth * 83492791)) >>> 0;
      if (h % 3 !== 0) continue;
      this.mistPatches.push({
        x: lc.x + (((h >> 4) % 7) - 3) * 0.08,
        z: lc.y + (((h >> 8) % 7) - 3) * 0.08,
        idx: lc.idx,
        scale: 1.6 + ((h >> 12) % 7) * 0.14,
        phase: (h % 628) / 100,
        speed: 0.3 + ((h >> 16) % 5) * 0.05,
        baseY: 0.22 + ((h >> 20) % 4) * 0.05,
        damp: false,
      });
    }
    // Ground mist gathers only where it is damp: over water and across flooded chambers, never in dry rooms
    for (const m of themed.mist) {
      const h = ((m.idx * 2654435761) ^ (floor.depth * 97)) >>> 0;
      this.mistPatches.push({
        x: m.x,
        z: m.z,
        idx: m.idx,
        scale: m.scale,
        phase: (h % 628) / 100,
        speed: 0.16 + ((h >> 9) % 5) * 0.03,
        baseY: 0.08 + ((h >> 13) % 4) * 0.03,
        damp: true,
      });
    }
    if (this.mistPatches.length > 0) {
      if (!this.mistTex) {
        // phase 7: soft puffs feathered to exactly zero at the quad's border (the old canvas puffs reached the edge, so
        // every mist tile showed a faint square outline where it met the next)
        this.mistTex = alphaFieldTexture(mistAlpha(64), 64, 64, false);
      }
      const mistColorByRegion: Record<RegionId, number> = {
        sewers: 0xa2b2aa,
        prison: 0x9aa9a5,
        caves: 0x9badac,
        metropolis: 0xc2b298,
        halls: 0x4a4440,
      };
      const mistGeo = new THREE.PlaneGeometry(1.0, 1.0);
      mistGeo.rotateX(-Math.PI / 2);
      const mistMat = new THREE.MeshBasicMaterial({
        map: this.mistTex ?? undefined,
        color: mistColorByRegion[floor.region] ?? 0x99c4dc,
        transparent: true,
        // thin over open water: thicker, it hid the surface it is meant to rise from
        opacity: this.waterCoords.length ? 0.08 : 0.14,
        depthWrite: false,
        fog: true,
      });
      this.mistInst = new CompactInstancedMesh(mistGeo, mistMat, this.mistPatches.length);
      this.mistInst.renderOrder = 3;
      this.mistInst.visible = this.atmosphereEnabled;
      for (let i = 0; i < this.mistPatches.length; i++) {
        this.mistInst.setMatrixAt(i, this.hiddenMatrix);
      }
      this.mistInst.instanceMatrix.needsUpdate = true;
      this.mistHadVisible = false;
      this.worldGroup.add(this.mistInst);
    }

    this.shadowDirty = true;
    this.shadowLastR = NaN;
    this.shadowLastU = NaN;
    this.singlePassDirty = true;
    this.applySoakHide();
    this.updateTileVisibility();
    splitInstancedShadowMaterials(this.worldGroup);
  }

  /** GPU soak test (soakFlags.ts): park the suspect objects on a layer the camera never draws. */
  private applySoakHide(): void {
    const hide = (o: THREE.Object3D | null | undefined, off: boolean) => {
      if (!o) return;
      if (off) o.layers.set(SOAK_HIDDEN_LAYER);
      else if (o.layers.isEnabled(SOAK_HIDDEN_LAYER)) o.layers.set(0);
    };
    hide(this.waterInst, soakHide.water);
    hide(this.bankInst, soakHide.water);
    hide(this.mistInst, soakHide.water);
    for (const r of this.ripples) hide(r.mesh, soakHide.water);
    hide(this.lavaInst, soakHide.lava);
    hide(this.fissures?.inst, soakHide.lava);
  }

  /** One line of GPU-side numbers for the dev diagnostics heartbeat: the trend before a context loss. */
  public diagSnapshot(): Record<string, unknown> {
    const st = this.getPerfStats();
    const info = this.renderer.info;
    let water = 0, lava = 0, fire = 0;
    const floor = this.engine.getFloor();
    for (const t of floor.tiles) {
      if (!t.visible) continue;
      if (drawnType(t.type) === TileType.Water) water++;
      else if (t.type === TileType.Lava) lava++;
      if (t.fire > 0) fire++;
    }
    return {
      floor: floor.depth, region: floor.region, quality: st.quality, overrides: this.graphicsOverrides,
      elapsed: Math.round(this.elapsed), lost: this.contextLost,
      fps: st.fps, avgMs: st.avgMs, p95Ms: st.p95Ms, cpuMs: st.cpuMs, gpuMs: st.gpuMs,
      res: st.resolution, calls: st.calls, tris: st.triangles, programs: st.programs, kept: this.programKeeper.size,
      geo: st.geometries, tex: st.textures, texMB: +(st.memory.textureBytes / 1e6).toFixed(1),
      geoMB: +(st.memory.geometryBytes / 1e6).toFixed(1), rtMB: +(st.memory.targetBytes / 1e6).toFixed(1),
      lights: st.lights, shadowLights: st.shadowLights, particles: st.particles, lodCulled: st.lodCulled,
      sceneObjs: this.scene.children.length, frames: info.render.frame,
      seen: { water, lava, fire },
    };
  }

  /** Set wall i's block and capstone for a cutaway scale s (1 = full height). */
  private placeWall(i: number, s: number): void {
    const wc = this.wallCoords[i];
    if (!this.wallInst?.place(i, s)) return; // the capstone always moves with its wall
    const top = wc.h * s;
    this.tmpObj.position.set(wc.x, top / 2, wc.y);
    this.tmpObj.rotation.set(0, 0, 0);
    this.tmpObj.scale.set(1, top / 1.12, 1);
    this.tmpObj.updateMatrix();
    this.wallInst.setMatrixAt(i, this.tmpObj.matrix);
    if (!this.wallCapInst) return;
    const hh = ((wc.x * 7919) ^ (wc.y * 104729)) >>> 0;
    if (wc.crumb) {
      // a loose capstone, smaller and knocked askew on the broken top
      const off = ((hh % 7) - 3) * 0.05;
      this.tmpObj.position.set(wc.x + off, top + 0.03, wc.y - off * 0.6);
      this.tmpObj.rotation.set(((hh >>> 3) % 5 - 2) * 0.07, (hh % 11) * 0.29, ((hh >>> 6) % 5 - 2) * 0.08);
      this.tmpObj.scale.set(0.58, 1.1, 0.5);
    } else {
      this.tmpObj.position.set(wc.x + wc.cox, top + 0.03, wc.y + wc.coz);
      // capstones settle unevenly over the years: a hair of tilt per stone (no twist, so flush seams stay closed)
      this.tmpObj.rotation.set(((hh >>> 2) % 5 - 2) * 0.004, 0, ((hh >>> 8) % 5 - 2) * 0.004);
      this.tmpObj.scale.set(wc.cw / 1.05, 1, wc.cd / 1.05);
    }
    this.tmpObj.updateMatrix();
    this.wallCapInst.setMatrixAt(i, this.tmpObj.matrix);
    this.tmpObj.rotation.set(0, 0, 0);
  }

  /** Names the current bake ('' = bake again). Short, because the light mask compares it every frame. */
  private lightKey = '';
  /** The blockers and sources that bake was made from: thousands of characters on a big floor. */
  private lightBakeKey = '';
  private lightBakes = 0;
  /**
   * Baked torch light (#2584 item 3): each torch floods light over the tiles it can see within 6 tiles (same
   * line-of-sight rules as vision, so it stops at walls and closed doors). Recomputed when blockers or source visibility change.
   */
  private rebakeTorchLight(floor: DungeonFloor): void {
    observeVisualTopology(floor, this.visualTopology);
    // every steady flame lights the ground round it, not only the wall torches: the dungeon keeps its own light when the
    // hero's goes out (point lights outside the torch pool are masked off, so this is the only light these give)
    const sources = [...this.torchLights, ...standingFires(floor)];
    const key = torchLightKey(floor, sources, this.visualTopology);
    if (this.lightKey && key === this.lightBakeKey && this.torchBake.length === floor.tiles.length) return;
    this.lightBakeKey = key;
    this.lightKey = `v${++this.lightBakes}`;
    const bake = bakeVisibleTorches(floor, sources, TORCH_BAKE_RADIUS, this.visualTopology);
    for (let i = 0; i < this.torchLights.length; i++) this.torchLights[i].lit = bake.visibleTiles[i];
    this.torchBake = bake.strength;
  }

  /**
   * Light that must not cross walls (#2584 item 3): a remembered tile that the hero's light or a pooled torch light
   * reaches only through a wall is gently dimmed to prevent light bleed while preserving fog-of-war legibility.
   */
  /** Standing height at a world point: 0 on the floor, the top of a ledge, the tread on a down-stairs tile (#2770). */
  private groundYAt(x: number, z: number): number {
    const floor = this.engine.getFloor?.();
    if (!floor) return 0;
    const tx = Math.round(x), tz = Math.round(z);
    if (tx < 0 || tz < 0 || tx >= floor.width || tz >= floor.height) return 0;
    const type = floor.tiles[tz * floor.width + tx].type;
    // up onto a ledge over the outer edge of its tile, so a step reads as a climb and not a jump
    if (type === TileType.Ledge) return LEDGE_TOP * Math.min(1, (0.5 - Math.max(Math.abs(x - tx), Math.abs(z - tz))) / 0.15);
    // down into a pool and up its bank, over the outer edge of the tile
    if (type === TileType.Water) return (WATER_LEVEL + 0.02) * Math.min(1, (0.5 - Math.max(Math.abs(x - tx), Math.abs(z - tz))) / 0.18);
    if (type !== TileType.StairsDown) return 0;
    return stairsDownTreadY(z - tz);
  }

  private leakShade(floor: DungeonFloor, idx: number, x: number, y: number, heroX: number, heroY: number): number {
    if (floor.tiles[idx].visible || this.vision) return 1;
    let shade = 1;
    const heroReach = DungeonRenderer.HERO_LIGHT_RANGE + DungeonRenderer.HERO_LIGHT_OFFSET;
    const dh = Math.hypot(x - heroX, y - heroY);
    if (dh <= heroReach) shade = Math.min(shade, 1 - 0.34 * (1 - dh / heroReach));
    for (const slot of this.torchPool) {
      if (slot.torch < 0 || slot.level < 0.05) continue;
      const t = this.torchLights[slot.torch];
      if (!t || t.lit.has(idx)) continue;
      const dt = Math.hypot(x - t.x, y - t.y);
      if (dt <= 7.0) shade = Math.min(shade, 1 - 0.28 * slot.level * (1 - dt / 7.0));
    }
    return shade;
  }

  /**
   * Phase 7: split a tile's final colour (tmpColor) into its surface colour (albedo, per instance) and its light
   * (final / albedo, into the smooth lightmap), so light blends across tile borders instead of stepping tile by tile.
   * Without a lightmap (headless) the old flat instance colour is kept.
   */
  /** Write an instance colour only when it changed, avoiding redundant buffer uploads and CompactInstancedMesh repacks. */
  private setColorIfChanged(inst: THREE.InstancedMesh, i: number, col: THREE.Color): boolean {
    const attr = inst.instanceColor;
    if (attr) {
      const o = i * 3;
      const arr = attr.array as Float32Array;
      if (Math.abs(arr[o] - col.r) < 1e-4 && Math.abs(arr[o + 1] - col.g) < 1e-4 && Math.abs(arr[o + 2] - col.b) < 1e-4) {
        return false;
      }
    }
    inst.setColorAt(i, col);
    return true;
  }

  private writeLight(idx: number, i: number, inst: THREE.InstancedMesh, depth = 0): boolean {
    if (!this.tileLight) {
      return this.setColorIfChanged(inst, i, this.tmpColor);
    }
    const a = this.albedo;
    this.tmpColor.setRGB(this.tmpColor.r / Math.max(a.r, 1e-3), this.tmpColor.g / Math.max(a.g, 1e-3), this.tmpColor.b / Math.max(a.b, 1e-3));
    writeTileLight(this.tileLight, idx, this.tmpColor, depth);
    return this.setColorIfChanged(inst, i, a);
  }

  /** Explored tiles in a clear line from the hero, through ground this viewer knows is open (no radius limit). */
  private torchSightLine = new Set<number>();
  private updateTorchSightLine(floor: DungeonFloor): void {
    const hero = this.engine.state.hero;
    const topo = this.visualTopology;
    if (topo.length === floor.tiles.length) observeVisualTopology(floor, topo);
    this.torchSightLine = this.torchLights.length && topo.length === floor.tiles.length
      ? shadowcastTiles(floor, hero.x, hero.y, 14, (_cell, x, y) => topo[y * floor.width + x] !== 1)
      : new Set<number>();
  }

  /**
   * A burning wall torch is a point of fire you can see from across a dark room, even when your own flame is out
   * (sight 2): it shows when its wall is explored and in a clear line of sight. It is static scenery, so this
   * reveals nothing new; its pooled light only reaches ground this viewer already knows (topology-masked), and the
   * vision field keeps that ground looking remembered, so no foe or unexplored tile is shown by it.
   */
  private torchFlameSeen(floor: DungeonFloor, t: { x: number; y: number }): boolean {
    const idx = t.y * floor.width + t.x;
    const cell = floor.tiles[idx];
    if (!cell?.explored) return false;
    return cell.visible || (this.vision !== null && this.visualTileTypes[idx] !== 0 && this.torchSightLine.has(idx));
  }

  /**
   * With the vision field on, every surface keeps its seen colour and the shader decides how much of it shows
   * (seen / remembered / unknown), so the fog never darkens twice. Without it (headless) the old split stays.
   */
  private seenLook(visible: boolean): boolean {
    return visible || this.vision !== null;
  }

  /** Sight and memory targets for this viewer; the hero, visible foes and loot stay fully readable in the dark. */
  private updateVisionTargets(floor: DungeonFloor, viewerChanged: boolean): void {
    const field = this.vision;
    if (!field || field.width !== floor.width || field.height !== floor.height) return;
    const focus: number[] = [];
    const at = (x: number, y: number) => { if (x >= 0 && y >= 0 && x < floor.width && y < floor.height) focus.push(y * floor.width + x); };
    const hero = this.engine.state.hero;
    at(hero.x, hero.y);
    for (const e of floor.enemies) if (e.hp > 0) at(e.x, e.y);
    for (const g of floor.groundItems ?? []) at(g.x, g.y);
    for (const c of floor.chests ?? []) at(c.x, c.y);
    for (const vis of this.allyVisuals.values()) if (vis.root.visible) at(Math.round(vis.root.position.x), Math.round(vis.root.position.z));
    setVisionTargets(field, floor, this.visualTopology, focus, this.visionInstant || viewerChanged);
    this.visionInstant = false;
  }

  /** Heroes, foes and loot drawn on screen now, for the grass to part around. Hidden foes are never listed. */
  private thingsInView(): { x: number; y: number }[] {
    const floor = this.engine.getFloor();
    const out: { x: number; y: number }[] = [];
    const drawn = (vis: ActorVisual) => { if (vis.root.visible) out.push({ x: vis.root.position.x, y: vis.root.position.z }); };
    drawn(this.heroVisual);
    for (const vis of this.allyVisuals.values()) drawn(vis);
    for (const e of floor.enemies) {
      const vis = this.enemyVisuals.get(e.id);
      if (vis && e.hp > 0 && floor.tiles[e.y * floor.width + e.x]?.visible) drawn(vis);
    }
    for (const g of floor.groundItems) if (floor.tiles[g.y * floor.width + g.x]?.visible) out.push(g);
    return out;
  }

  /** Warm the colour by the baked torch light on this tile so torch pools glow amber against cool ambient shadows. */
  private applyTorchBake(idx: number, visible: boolean): void {
    const b = this.torchBake[idx] ?? 0;
    if (b > 0) {
      const k = visible ? 0.65 : 0.28;
      this.tmpColor.multiplyScalar(1 + b * k);
      this.tmpColor.lerp(this.torchTint, b * (visible ? 0.30 : 0.14));
    }
    // lava light: localized orange-amber on the stone beside known lava, weaker where a torch already lights it,
    // so the two never stack into a blown-out patch
    const l = (this.lavaBake[idx] ?? 0) * (1 - b * 0.5);
    if (l > 0) {
      this.tmpColor.multiplyScalar(1 + l * (visible ? 0.5 : 0.22));
      this.tmpColor.lerp(this.lavaTint, l * (visible ? 0.26 : 0.12));
    }
  }
  private torchTint = new THREE.Color(0xffa040);

  /**
   * Updates fog-of-war colors, foreground wall cutaways, and dynamic tile props (doors, grass, traps, stairs, chests, items).
   */
  private updateTileVisibility(): void {
    this.wallCutawaySettled = false;
    this.tilesDue = false;
    const floor = this.engine.getFloor();
    const hero = this.engine.state.hero;
    this.tilesFrom = this.viewKey();

    // A spectator can switch which hero is mirrored without changing floors. Never carry the previous viewer's
    // remembered blockers, depth or shoreline into another viewer's presentation.
    const previousFloaterCount = this.floaters.length;
    const viewerChanged = this.visualViewerId !== '' && this.visualViewerId !== hero.id;
    if (viewerChanged) {
      // These effects were authorized by the previous viewer's event stream. Do not carry them across views.
      this.pendingImpacts.clear();
      this.staggerQueue.length = 0;
      this.pendingDrips.length = 0;
      this.terrainMemory.clear();
      this.clearKegRolls();
      this.doorSwingAnims.clear();
      this.chestOpenAnims.clear();
      this.resetProps();
      this.glowPulses.length = 0;
      this.floaters.length = 0;
      this.pool.clear(true);
      for (const list of [this.projectiles, this.slashes, this.transientFx]) {
        for (const effect of list) { this.fxGroup.remove(effect.mesh); disposeObject(effect.mesh); }
        list.length = 0;
      }
      this.floorSplats.clear();
      for (const dying of this.dyingActors) { this.actorsGroup.remove(dying.root); disposeObject(dying.root); }
      this.dyingActors.length = 0;
      for (const ripple of this.ripples) ripple.mesh.visible = false;
      this.waterRings.clear();
    }
    if (this.visualViewerId !== hero.id) {
      this.visualViewerId = hero.id;
      this.visualTopology.fill(0);
      this.visualTileTypes.fill(0);
      this.waterTileMemory.fill(0);
      this.waterDepthSeen.fill(0);
      for (const shore of this.shoreCoords) shore.remembered = false;
      this.lightKey = '';
    }

    let missingSurface = false;
    for (let i = 0; i < floor.tiles.length; i++) {
      const cell = floor.tiles[i];
      if (!cell?.explored) this.visualTileTypes[i] = 0;
      else if (cell.visible) {
        this.visualTileTypes[i] = drawnType(cell.type) + 1;
        const required = terrainSurface(cell.type);
        if (required && !(this.builtTerrainMask[i] & required)) missingSurface = true;
      }
    }
    if (missingSurface) {
      this.builtDepth = -1;
      this.rebuildFloor();
      return;
    }
    // known lava shapes the magma banks and warms the stone around it (seen lava only: nothing hidden leaks)
    if (this.lavaMask) {
      const knownLava = (i: number) => this.visualTileTypes[i] === TileType.Lava + 1;
      if (updateLavaMask(this.lavaMask, floor.tiles.length, knownLava)) this.lavaBake = bakeLavaLight(floor, knownLava);
    } else {
      // the same pooled light from other regions' feature tiles (Warren crystal, Cisterns water), seen tiles only
      const fg = FEATURE_GLOW[floor.region];
      if (fg) {
        const code = fg.type + 1;
        let known = 0;
        for (let i = 0; i < floor.tiles.length; i++) if (this.visualTileTypes[i] === code) known++;
        if (known !== this.featureGlowKnown) {
          this.featureGlowKnown = known;
          const bake = known ? bakeLavaLight(floor, (i) => this.visualTileTypes[i] === code, fg.radius) : new Float32Array(floor.tiles.length);
          if (fg.strength !== 1) for (let i = 0; i < bake.length; i++) bake[i] *= fg.strength;
          this.lavaBake = bake;
        }
      }
    }
    // Freeze a door at its last visible pose if it leaves view during its swing.
    for (const key of this.doorSwingAnims.keys()) {
      const [x, y] = key.split(',').map(Number);
      if (!visibleEffectTile(floor, x, y)) this.doorSwingAnims.delete(key);
    }
    for (const key of this.chestOpenAnims.keys()) {
      const [x, y] = key.split(',').map(Number);
      if (!visibleEffectTile(floor, x, y)) this.chestOpenAnims.delete(key);
    }

    // State changes can be followed by an immediate screenshot before the next animation frame.
    for (let i = this.projectiles.length - 1; i >= 0; i--) {
      const effect = this.projectiles[i];
      if (visibleEffectPath(floor, effect.from.x, effect.from.z, effect.to.x, effect.to.z)) continue;
      this.fxGroup.remove(effect.mesh); disposeObject(effect.mesh); this.projectiles.splice(i, 1);
    }
    for (let i = this.transientFx.length - 1; i >= 0; i--) {
      const effect = this.transientFx[i];
      const path = effect.mesh.userData.effectPath as [number, number, number, number] | undefined;
      const footprint = effect.kind === 'ring' ? 0.34 * effect.mesh.scale.x : effect.kind === 'patch' ? 0.9 : 0;
      const visible = path ? visibleEffectPath(floor, ...path) : visibleEffectFootprint(floor, effect.mesh.position.x, effect.mesh.position.z, footprint);
      if (visible) continue;
      this.fxGroup.remove(effect.mesh); disposeObject(effect.mesh); this.transientFx.splice(i, 1);
    }
    for (let i = this.slashes.length - 1; i >= 0; i--) {
      const effect = this.slashes[i];
      if (visibleEffectTile(floor, Math.round(effect.mesh.position.x), Math.round(effect.mesh.position.z))) continue;
      this.fxGroup.remove(effect.mesh); disposeObject(effect.mesh); this.slashes.splice(i, 1);
    }
    this.floorSplats.update(0, (x, z) => visibleEffectTile(floor, x, z));
    for (const dying of this.dyingActors) {
      if (!visibleEffectTile(floor, Math.round(dying.root.position.x), Math.round(dying.root.position.z))) dying.root.visible = false;
    }
    this.floaters = this.floaters.filter((f) => visibleEffectTile(floor, Math.round(f.worldX), Math.round(f.worldZ)));
    if (this.floaters.length < previousFloaterCount && this.floaters.length === 0) {
      this.hadProjectedFloaters = false;
      this.callbacks.onFloatersUpdate?.([]);
    }
    this.pendingDrips = this.pendingDrips.filter((d) => visibleEffectTile(floor, Math.round(d.x), Math.round(d.z)));
    this.pool.cullInvisible(floor);
    // Torch embers can drift into a visible neighboring tile after their source disappears.
    // Reposition eligible motes on the next animation tick instead of displaying stale ones.
    for (const mote of this.ambientMotes) this.pool.setStatic(mote.slot, 0, 0, 0, 0, 0, 0);
    // setStatic writes CPU buffers; upload the cleared torch motes before an immediate capture.
    (this.pool.points.geometry.getAttribute('alpha') as THREE.BufferAttribute).needsUpdate = true;
    for (const ripple of this.ripples) {
      if (ripple.mesh.visible && !visibleEffectFootprint(floor, ripple.mesh.position.x, ripple.mesh.position.z, ripple.mesh.scale.x)) {
        ripple.mesh.visible = false;
      }
    }

    // Clear unseen sources before computing any remembered-tile shading: even a temporary dim patch can
    // disclose the position of a source that just left this player's field of view.
    this.updateTorchSightLine(floor);
    for (const torch of this.torchLights) torch.flame.visible = this.torchFlameSeen(floor, torch);
    if (releaseHiddenTorchLights(this.torchPool, this.torchLights, this.torchWanted)) this.torchPoolTimer = 0;

    this.rebakeTorchLight(floor);
    this.updateVisionTargets(floor, viewerChanged);
    if (this.wallOcclusion && this.wallOcclusionUniforms.uWallOcclusionStrength.value > 0) updateWallOcclusion(this.wallOcclusion, floor, this.visualTopology);

    this.updateWallShown(floor);
    this.updateWallCutaway(floor, true);

    if (this.wadingPropCoords.length) {
      const knownType = (tx: number, ty: number) => (tx < 0 || ty < 0 || tx >= floor.width || ty >= floor.height ? -1 : (this.visualTileTypes[ty * floor.width + tx] || 0) - 1);
      for (const c of this.wadingPropCoords) this.inPool[c.idx] = standsInWater(knownType, c.x, c.y) ? 1 : 0;
    }
    if (this.tileLight) clearTileLightmap(this.tileLight);
    if (this.waterCoords.length) observeWaterTiles(floor, this.waterTileMemory);
    for (const inst of this.floorInsts) {
      const bucket = this.floorBuckets[inst.userData.variantIdx as number] ?? [];
      let floorColDirty = false;
      for (let i = 0; i < bucket.length; i++) {
        const { x, y, idx, rot, tint } = bucket[i];
        const cell = floor.tiles[idx];
        const seenType = (this.visualTileTypes[idx] || 0) - 1;
        // down stairs are cut into the floor (#2770): their own landing replaces the slab
        // and a bridge hangs over the drop, not on a slab of its own
        if (!cell.explored || this.inPool[idx] || terrainSurface(seenType) !== 8 || seenType === TileType.CollapsingBridge || seenType === TileType.StairsDown || cell.type === TileType.StairsDown) {
          if (inst.place(i, SLOT_HIDDEN)) inst.setMatrixAt(i, this.hiddenMatrix);
          continue;
        }
        if (inst.place(i, 1)) {
          this.tmpObj.position.set(x, -0.07, y);
          this.tmpObj.rotation.set(0, rot, 0);
          this.tmpObj.scale.set(1, 1, 1);
          this.tmpObj.updateMatrix();
          inst.setMatrixAt(i, this.tmpObj.matrix);
        }

        const rememberedType = this.visualTileTypes[idx] - 1;
        const floorSeen = this.seenLook(cell.visible);
        if (rememberedType === TileType.Embers) {
          this.tmpColor.setHex(floorSeen ? 0x8a5846 : 0x46312b);
          this.albedo.setHex(0x8a5846);
        } else if (rememberedType === TileType.Grass) {
          this.tmpColor.setHex(floorSeen ? 0x6ea662 : 0x3f5b42);
          this.albedo.setHex(0x6ea662);
        } else if (rememberedType === TileType.Pedestal) {
          this.tmpColor.setHex(floorSeen ? 0xe0c478 : 0x7c7050);
          this.albedo.setHex(0xe0c478);
        } else {
          this.tmpColor.setHex(floorSeen ? 0xeff0ee : 0x6a717b);
          if (!floorSeen) this.tmpColor.multiplyScalar(this.memoryLift);
          this.albedo.setHex(0xeff0ee);
        }
        this.tmpColor.multiplyScalar(tint * this.leakShade(floor, idx, x, y, hero.x, hero.y));
        this.stainStone(x, y);
        this.applyTorchBake(idx, floorSeen);
        this.albedo.multiplyScalar(tint);
        if (this.writeLight(idx, i, inst)) floorColDirty = true;
      }
      inst.placedAll();
      if (floorColDirty && inst.instanceColor) inst.instanceColor.needsUpdate = true;
    }
    this.tmpObj.rotation.set(0, 0, 0);

    if (this.waterInst) {
      let waterColDirty = false;
      for (let i = 0; i < this.waterCoords.length; i++) {
        const { x, y, idx } = this.waterCoords[i];
        const cell = floor.tiles[idx];
        const estimatedDepth = cell.visible && cell.waterDepth === undefined
          ? inferredWaterDepth(this.waterTileMemory, floor.width, floor.height, x, y) : 0;
        this.waterDepthSeen[i] = rememberedWaterDepth(cell, this.waterDepthSeen[i], estimatedDepth);
        if (!cell.explored || this.visualTileTypes[idx] !== TileType.Water + 1) {
          if (this.waterInst.place(i, SLOT_HIDDEN)) this.waterInst.setMatrixAt(i, this.hiddenMatrix);
          continue;
        }
        if (this.waterInst.place(i, 1)) {
          this.tmpObj.position.set(x, WATER_LEVEL, y);
          this.tmpObj.scale.set(1, 1, 1);
          this.tmpObj.updateMatrix();
          this.waterInst.setMatrixAt(i, this.tmpObj.matrix);
        }
        this.tmpColor.setHex(this.seenLook(cell.visible) ? 0xb4c5c4 : 0x4a595b);
        this.albedo.setHex(0xb4c5c4);
        if (this.writeLight(idx, i, this.waterInst, this.waterDepthSeen[i])) waterColDirty = true;
      }
      // water closing round the foot of a statue or pillar seen to stand in the pool
      for (let k = 0; k < this.wadingPropCoords.length; k++) {
        const { x, y, idx } = this.wadingPropCoords[k];
        const i = this.waterCoords.length + k;
        if (!this.inPool[idx]) {
          if (this.waterInst.place(i, SLOT_HIDDEN)) this.waterInst.setMatrixAt(i, this.hiddenMatrix);
          continue;
        }
        if (this.waterInst.place(i, 1)) {
          this.tmpObj.position.set(x, WATER_LEVEL, y);
          this.tmpObj.scale.set(1, 1, 1);
          this.tmpObj.updateMatrix();
          this.waterInst.setMatrixAt(i, this.tmpObj.matrix);
        }
        this.tmpColor.setHex(this.seenLook(floor.tiles[idx].visible) ? 0xb4c5c4 : 0x4a595b);
        this.albedo.setHex(0xb4c5c4);
        if (this.writeLight(idx, i, this.waterInst, 0.5)) waterColDirty = true;
      }
      this.waterInst.placedAll();
      if (waterColDirty && this.waterInst.instanceColor) this.waterInst.instanceColor.needsUpdate = true;
    }
    if (this.tileLight) finishTileLightmap(this.tileLight);
    if (this.waterField) {
      // only what this viewer has seen shapes a bank; an unknown neighbour is left open
      const kindOf = (i: number): Shore => {
        const type = (this.visualTileTypes[i] || 0) - 1;
        if (type < 0) return Shore.Unknown;
        if (type === TileType.Water || this.inPool[i]) return Shore.Water;
        if (type === TileType.Wall || type === TileType.DoorSecret) return Shore.Wall;
        return isOpaqueProp(type) || type === TileType.Statue || type === TileType.Crystal ? Shore.Solid : Shore.Ground;
      };
      if (updateWaterField(this.waterField, kindOf, this.waterPresets) && this.bankInst) {
        const kinds = this.waterField.kinds;
        let n = 0;
        for (const b of this.bankCoords) {
          if (kinds[b.idx] !== Shore.Water || kinds[b.neighbour] === Shore.Water || kinds[b.neighbour] === Shore.Unknown) continue;
          this.bankInst.setMatrixAt(n++, b.m);
        }
        this.bankInst.count = n;
        this.bankInst.instanceMatrix.needsUpdate = true;
      }
      this.waterRings.keep((x, z) => visibleEffectTile(floor, Math.round(x), Math.round(z)));
    }

    if (this.lavaInst) {
      let lavaColDirty = false;
      for (let i = 0; i < this.lavaCoords.length; i++) {
        const { x, y, idx } = this.lavaCoords[i];
        const cell = floor.tiles[idx];
        if (!cell.explored || this.visualTileTypes[idx] !== TileType.Lava + 1) {
          if (this.lavaInst.place(i, SLOT_HIDDEN)) this.lavaInst.setMatrixAt(i, this.hiddenMatrix);
          continue;
        }
        if (this.lavaInst.place(i, 1)) {
          this.tmpObj.position.set(x, -0.06, y);
          this.tmpObj.scale.set(1, 1, 1);
          this.tmpObj.updateMatrix();
          this.lavaInst.setMatrixAt(i, this.tmpObj.matrix);
        }
        // red channel = visibility for the magma shader: remembered lava stays recognisable, dim and unlit
        this.tmpColor.setHex(this.seenLook(cell.visible) ? 0xffffff : 0x5e5e5e);
        if (this.setColorIfChanged(this.lavaInst, i, this.tmpColor)) lavaColDirty = true;
      }
      this.lavaInst.placedAll();
      if (lavaColDirty && this.lavaInst.instanceColor) this.lavaInst.instanceColor.needsUpdate = true;
    }

    if (this.shoreInst) {
      // every known bank is remembered here (it is saved with the run); only lava draws its charred strip from it
      const char = new THREE.Color(0x1c1210);
      let active = 0;
      for (const sc of this.shoreCoords) {
        const cell = floor.tiles[sc.idx], neighbour = floor.tiles[sc.neighbour];
        sc.remembered = rememberedShoreline(cell, neighbour, sc.remembered);
        if (cell?.visible && neighbour?.visible) sc.lava = cell.type === TileType.Lava;
        if (!sc.remembered || !sc.lava) continue;
        this.shoreInst.setMatrixAt(active, sc.m);
        this.tmpColor.copy(char).multiplyScalar(cell.visible ? 1 : 0.8);
        this.shoreInst.setColorAt(active, this.tmpColor);
        active++;
      }
      this.shoreInst.count = active;
      if (this.shoreInst.instanceColor) this.shoreInst.instanceColor.needsUpdate = true;
      this.shoreInst.instanceMatrix.needsUpdate = true;
    }

    this.updateDecor(floor, true);

    if (this.fissures) {
      const { inst, items } = this.fissures;
      const placed = (this.fissures.placed ??= new Uint8Array(items.length));
      const tint = (this.fissures.tint ??= new Float32Array(items.length));
      let moved = false;
      let colDirty = false;
      for (let i = 0; i < items.length; i++) {
        const it = items[i];
        const cell = floor.tiles[it.idx];
        // only on ground this viewer has actually seen (same rule as the floor slab under it)
        const shown = Boolean(cell?.explored) && terrainSurface((this.visualTileTypes[it.idx] || 0) - 1) === 8;
        const want = shown ? 2 : 1;
        if (placed[i] !== want) {
          placed[i] = want;
          inst.setMatrixAt(i, shown ? it.m : this.hiddenMatrix);
          moved = true;
        }
        // red: visibility (a remembered fissure keeps only a dull ember), green: heat, blue: atlas cell (unchanged)
        if (shown) {
          const level = this.seenLook(cell.visible) ? 1 : 0.5;
          if (tint[i] !== level) {
            tint[i] = level;
            inst.setColorAt(i, this.tmpColor.setRGB(level, it.col.g, it.col.b));
            colDirty = true;
          }
        }
      }
      if (moved) {
        if (inst instanceof CompactInstancedMesh) inst.instanceMatrix.needsUpdate = true;
        else instancesMoved(inst);
      }
      if (colDirty && inst.instanceColor) inst.instanceColor.needsUpdate = true;
    }

    // Remembered sconces remain, but unseen flames and their illumination cannot reveal private information.
    const glow = this.glowStatic;
    glow.length = 0;
    const torchCoreCol = new THREE.Color(this.torchTint).multiplyScalar(0.68);
    const torchBloomCol = new THREE.Color(this.torchTint).multiplyScalar(0.22);
    this.torchLights.forEach((t) => {
      const cell = floor.tiles[t.y * floor.width + t.x];
      const known = Boolean(cell?.explored) && this.visualTileTypes[t.y * floor.width + t.x] !== 0;
      t.stick.visible = known;
      t.flame.visible = this.torchFlameSeen(floor, t);
      if (known) {
        if (t.flame.visible) {
          glow.push({ x: t.x - 0.04, y: 0.94, z: t.y, c: torchCoreCol, size: 1.55, flick: 1 });
          glow.push({ x: t.x - 0.04, y: 0.88, z: t.y, c: torchBloomCol, size: 3.1, flick: 0.65 });
        }
        // phase 7: no halo for a remembered torch: its flame model is hidden out of sight, so the halo floated alone
      }
    });
    // Phase 4: relit sconces glow like torches; an unfinished ritual altar smoulders violet
    for (const sc of floor.sconces ?? []) {
      if (!sc.lit) continue;
      const cell = floor.tiles[sc.fy * floor.width + sc.fx];
      if (!cell?.visible) continue;
      const gx = sc.x + (sc.fx - sc.x) * 0.7;
      const gz = sc.y + (sc.fy - sc.y) * 0.7;
      glow.push({ x: gx, y: 1.08, z: gz, c: torchCoreCol, size: 1.5, flick: 1 });
      glow.push({ x: gx, y: 1.0, z: gz, c: torchBloomCol, size: 3.4, flick: 0.65 });
    }
    // a tossed flare or a Vigil Candle: a bright heart and a wide warm pool on the ground
    for (const f of floor.flares ?? []) {
      if (f.turns <= 0 || !floor.tiles[f.y * floor.width + f.x]?.visible) continue;
      const k = f.turns <= (f.candle ? 8 : 2) ? 0.55 : 1;
      const col = new THREE.Color(f.candle ? 0xffb45e : 0xff8f3a);
      glow.push({ x: f.x, y: f.candle ? 0.5 : 0.42, z: f.y, c: col.clone().multiplyScalar(0.6 * k), size: 1.1, flick: 0.6 });
      glow.push({ x: f.x, y: 1, z: f.y, c: col.multiplyScalar(0.26 * k), size: 3.4, flick: 0.3 });
    }
    for (const rit of floor.rituals ?? []) {
      if (rit.done) continue;
      const cell = floor.tiles[rit.y * floor.width + rit.x];
      if (!cell?.visible) continue;
      glow.push({ x: rit.x, y: 0.7, z: rit.y, c: new THREE.Color(0x7c3aed).multiplyScalar(0.35), size: 1.8, flick: 0.4 });
    }

    // Candles, braziers and shrine idols in themed rooms: warm halos while in view, a faint ember when remembered
    for (const g of this.themeGlows) {
      const cell = floor.tiles[g.idx];
      if (!cell?.explored || this.visualTileTypes[g.idx] === 0) continue;
      const c = new THREE.Color(g.color).multiplyScalar(cell.visible ? 0.5 : 0.12);
      glow.push({ x: g.x, y: g.y, z: g.z, c, size: cell.visible ? g.size : g.size * 0.6, flick: g.flick });
    }

    // Glow sources that bloom used to carry alone (#2584 item 5): lava, crystals, active pylons, items
    // lava: a soft amber halo on every other visible tile (checkerboard) so neighbouring halos don't pile up into red
    const lavaCol = new THREE.Color(0xff7a24).multiplyScalar(0.2);
    const crystalCol = new THREE.Color(0x7dd3fc).multiplyScalar(0.4);
    const pylonCol = new THREE.Color(0xa78bfa).multiplyScalar(0.5);
    for (const { x, y, idx } of this.lavaCoords) {
      if (floor.tiles[idx].visible && (x + y) % 2 === 0) glow.push({ x, y: 0.05, z: y, c: lavaCol, size: 1.7, flick: 0.3 });
    }
    for (const { x, y, idx } of this.glowFeatureCoords) {
      const cell = floor.tiles[idx];
      if (!cell?.visible) continue;
      if (cell.type === TileType.Crystal) glow.push({ x, y: 0.6, z: y, c: crystalCol, size: 1.6, flick: 0 });
      else if (cell.type === TileType.PylonActive) glow.push({ x, y: 0.9, z: y, c: pylonCol, size: 1.8, flick: 0.5 });
    }
    for (const gi of floor.groundItems) {
      if (!floor.tiles[gi.y * floor.width + gi.x]?.visible) continue;
      const c = new THREE.Color(this.engine.getItemDisplayColor(gi.item)).multiplyScalar(0.3);
      glow.push({ x: gi.x, y: 0.2, z: gi.y, c, size: 1.0, flick: 0 });
    }

    // Rebuild the GPU buffer now: capturePng may render before the animation loop refreshes it.
    this.updateGlow();

    // Rebuild lightweight dynamic props (doors, grass tufts, stairs, traps, fire/gas, chests, alchemy pot, ground items)
    this.syncProps(floor, PROP_BUDGET_MS);
    this.showFirst = this.propsLate;
    this.works.sync(floor);
  }

  /**
   * Walls, pillars and niches: which are cut down because they stand between the camera and something worth seeing.
   * `colours` also writes their light. A camera turn leaves that out: it can't change the light, nor what is known.
   */
  private updateWallCutaway(floor: DungeonFloor, colours: boolean): void {
    const hero = this.engine.state.hero;
    // Camera forward vector in XZ for foreground wall occlusion test
    const camDirX = -Math.sin(this.camYaw);
    const camDirZ = -Math.cos(this.camYaw);
    if (this.wallCutNow.length !== this.wallCoords.length) this.wallCutNow = new Uint8Array(this.wallCoords.length);
    else this.wallCutNow.fill(0);
    // Things worth seeing near the hero (foes, unopened chests, loot): a wall standing just in front of one of them,
    // on the camera's side, is cut down too, so nothing that matters in a fight hides behind masonry.
    const cutSubjects: { x: number; y: number }[] = [];
    {
      const near = (p: { x: number; y: number }) => Math.max(Math.abs(p.x - hero.x), Math.abs(p.y - hero.y)) <= 8 && Boolean(floor.tiles[p.y * floor.width + p.x]?.visible);
      for (const e of floor.enemies) if (e.hp > 0 && near(e)) cutSubjects.push(e);
      for (const c of floor.chests) if (!c.opened && near(c)) cutSubjects.push(c);
      for (const g of floor.groundItems) if (near(g)) cutSubjects.push(g);
    }
    // foreground cutaway: does the wall at (x, y) stand between the camera and the hero, or one of those things?
    const standsInFront = (x: number, y: number): boolean => {
      const relX = x - hero.x;
      const relZ = y - hero.y;
      if (relX * camDirX + relZ * camDirZ < -0.2 && Math.hypot(relX, relZ) < 5.2) return true;
      for (const s of cutSubjects) {
        const sx = x - s.x;
        const sz = y - s.y;
        const along = sx * camDirX + sz * camDirZ;
        if (along < -0.2 && along > -2.4 && Math.abs(sx * camDirZ - sz * camDirX) < 0.95) return true;
      }
      return false;
    };
    if (this.wallInst) {
      let wallColDirty = false;
      let capColDirty = false;
      for (let i = 0; i < this.wallCoords.length; i++) {
        const { x, y, idx } = this.wallCoords[i];
        const cell = floor.tiles[idx];
        // Show a wall only where it borders explored open floor: walls deep in unseen rock made the first view a
        // field of dark slabs (#2587)
        if (!this.wallShown[idx]) {
          if (this.wallInst.place(i, SLOT_HIDDEN)) {
            this.wallInst.setMatrixAt(i, this.hiddenMatrix);
            this.wallCapInst?.setMatrixAt(i, this.hiddenMatrix);
          }
          continue;
        }

        // Foreground cutaway: shrink walls sitting between camera and hero
        const inFront = standsInFront(x, y);
        const hScale = inFront ? 0.22 : 1.0;
        if (inFront) this.wallCutNow[i] = 1;

        this.placeWall(i, hScale);

        if (!colours) continue; // a turn can't change the light
        if (this.seenLook(cell.visible)) {
          this.tmpColor.setHex(0xf5f5f2);
        } else {
          this.tmpColor.setHex(0x5d636c).multiplyScalar(this.memoryLift);
        }
        this.tmpColor.multiplyScalar(this.wallCoords[i].tint * this.leakShade(floor, idx, x, y, hero.x, hero.y));
        this.stainStone(x, y);
        this.applyTorchBake(idx, this.seenLook(cell.visible));
        if (this.setColorIfChanged(this.wallInst, i, this.tmpColor)) wallColDirty = true;
        if (this.wallCapInst && this.setColorIfChanged(this.wallCapInst, i, this.tmpColor)) capColDirty = true;
      }
      if (this.wallInst.placementsPending) this.shadowDirty = true;
      this.flushWalls();
      if (wallColDirty && this.wallInst.instanceColor) this.wallInst.instanceColor.needsUpdate = true;
      if (capColDirty && this.wallCapInst?.instanceColor) this.wallCapInst.instanceColor.needsUpdate = true;
    }

    if (this.wallPillarInst) {
      let pillarColDirty = false;
      let pillarCapColDirty = false;
      for (let i = 0; i < this.wallPillarCoords.length; i++) {
        const { x, y, wx, wz, idx, top } = this.wallPillarCoords[i];
        const cell = floor.tiles[idx];
        const known = this.wallShown[idx] === 1;
        if (!known) {
          if (this.wallPillarInst.place(i, SLOT_HIDDEN)) {
            this.wallPillarInst.setMatrixAt(i, this.hiddenMatrix);
            this.wallPillarCapInst?.setMatrixAt(i, this.hiddenMatrix);
          }
          continue;
        }
        const inFront = standsInFront(x, y);
        const hScale = inFront ? 0.22 : 1.0;
        if (this.wallPillarInst.place(i, hScale)) {
          // the shaft rises a hand's width over its own wall's coping, so only a cap stone shows above the wall
          const shaft = top * hScale + 0.11;
          this.tmpObj.position.set(wx, shaft / 2, wz);
          this.tmpObj.rotation.set(0, 0, 0);
          this.tmpObj.scale.set(1, shaft / 1.3, 1);
          this.tmpObj.updateMatrix();
          this.wallPillarInst.setMatrixAt(i, this.tmpObj.matrix);
          if (this.wallPillarCapInst) {
            this.tmpObj.position.set(wx, shaft + 0.025, wz);
            this.tmpObj.scale.set(1, 1, 1);
            this.tmpObj.updateMatrix();
            this.wallPillarCapInst.setMatrixAt(i, this.tmpObj.matrix);
          }
        }
        if (!colours) continue; // a turn can't change the light
        const pillarSeen = this.seenLook(cell.visible);
        this.tmpColor.setHex(pillarSeen ? 0xf5f5f2 : 0x5d636c);
        if (!pillarSeen) this.tmpColor.multiplyScalar(this.memoryLift);
        this.tmpColor.multiplyScalar(this.leakShade(floor, idx, x, y, hero.x, hero.y));
        this.applyTorchBake(idx, pillarSeen);
        if (this.setColorIfChanged(this.wallPillarInst, i, this.tmpColor)) pillarColDirty = true;
        if (this.wallPillarCapInst && this.setColorIfChanged(this.wallPillarCapInst, i, this.tmpColor)) pillarCapColDirty = true;
      }
      if (this.wallPillarInst.placementsPending) {
        this.shadowDirty = true;
        if (this.wallPillarCapInst) this.wallPillarCapInst.instanceMatrix.needsUpdate = true;
      }
      this.wallPillarInst.placedAll();
      if (pillarColDirty && this.wallPillarInst.instanceColor) this.wallPillarInst.instanceColor.needsUpdate = true;
      if (pillarCapColDirty && this.wallPillarCapInst?.instanceColor) this.wallPillarCapInst.instanceColor.needsUpdate = true;
    }

    if (this.wallNicheInst) {
      let nicheColDirty = false;
      for (let i = 0; i < this.wallNicheCoords.length; i++) {
        const { x, y, wx, wz, idx, rotY } = this.wallNicheCoords[i];
        const cell = floor.tiles[idx];
        const known = this.wallShown[idx] === 1;
        const inFront = known && standsInFront(x, y);
        if (!known || inFront) {
          if (this.wallNicheInst.place(i, SLOT_HIDDEN)) this.wallNicheInst.setMatrixAt(i, this.hiddenMatrix);
        } else if (this.wallNicheInst.place(i, 1)) {
          this.tmpObj.position.set(wx, 0.56, wz);
          this.tmpObj.rotation.set(0, rotY, 0);
          this.tmpObj.scale.set(1, 1, 1);
          this.tmpObj.updateMatrix();
          this.wallNicheInst.setMatrixAt(i, this.tmpObj.matrix);
        }
        if (!colours || !known) continue;
        // also while it is cut away: a turn can bring it back, and writes no colours
        this.tmpColor.setHex(this.seenLook(cell.visible) ? 0xf0f0ed : 0x4f555d);
        if (this.setColorIfChanged(this.wallNicheInst, i, this.tmpColor)) nicheColDirty = true;
      }
      this.wallNicheInst.placedAll();
      if (nicheColDirty && this.wallNicheInst.instanceColor) this.wallNicheInst.instanceColor.needsUpdate = true;
    }
  }

  /** Scenery on known ground. A piece hung on a wall goes when updateWallCutaway, which runs first, cuts that wall down. */
  private updateDecor(floor: DungeonFloor, colours: boolean): void {
    for (const d of this.decorInsts) {
      if (!colours && !d.items.some((item) => item.cut)) continue;
      let colDirty = false;
      let moved = false;
      // per mesh, not per item: two meshes can stand on the same items (a barrel and its hoops)
      const placed = (d.placed ??= new Uint8Array(d.items.length));
      const tint = (d.tint ??= new Float32Array(d.items.length));
      for (let i = 0; i < d.items.length; i++) {
        const item = d.items[i];
        const cell = floor.tiles[item.idx];
        const cut = item.cut ? item.cut.some((w) => this.wallCutNow[w] === 1) : false;
        // scenery stands only on ground whose surface this viewer has actually seen (the same rule as the floor slab
        // and wall under it): a mapped-but-unseen tile (Magic Mapping, a sensed exit) must not show props floating in the void
        const surfaced = Boolean(cell?.explored) && this.visualTileTypes[item.idx] !== 0;
        const want = surfaced && !cut ? 2 : 1;
        // most scenery is as it was a step ago: write (and re-measure, re-upload) only what changed
        if (placed[i] !== want) {
          placed[i] = want;
          d.inst.setMatrixAt(i, want === 2 ? item.m : this.hiddenMatrix);
          moved = true;
        }
        if (colours && item.col && surfaced) {
          // remembered props dim with the stone around them instead of staying lit
          const level = this.seenLook(cell.visible) ? 1 : 0.5;
          if (tint[i] !== level) {
            tint[i] = level;
            this.tmpColor.copy(item.col).multiplyScalar(level);
            d.inst.setColorAt(i, this.tmpColor);
            colDirty = true;
          }
        }
      }
      if (moved) {
        if (d.inst instanceof CompactInstancedMesh) d.inst.instanceMatrix.needsUpdate = true;
        else instancesMoved(d.inst);
        if (d.inst.castShadow) this.shadowDirty = true;
      }
      if (colDirty && d.inst.instanceColor) {
        d.inst.instanceColor.needsUpdate = true;
        ownShadowMaterial(d.inst);
      }
    }
  }

  /** Matrices of the walls and their capstones, which are always placed together (placeWall). */
  private flushWalls(): void {
    if (this.wallCapInst && this.wallInst?.placementsPending) this.wallCapInst.instanceMatrix.needsUpdate = true;
    this.wallInst?.placedAll();
  }

  /** Per tile: 1 = a wall this viewer knows, bordering open floor they have explored. As of the last visibility pass. */
  private wallShown = new Uint8Array(0);
  private updateWallShown(floor: DungeonFloor): void {
    const n = floor.tiles.length;
    if (this.wallShown.length !== n) this.wallShown = new Uint8Array(n);
    else this.wallShown.fill(0);
    for (let i = 0; i < this.wallCoords.length; i++) {
      const { x, y, idx } = this.wallCoords[i];
      const known = floor.tiles[idx].explored && (this.visualTileTypes[idx] === TileType.Wall + 1 || this.visualTileTypes[idx] === TileType.DoorSecret + 1);
      if (known && this.hasExploredOpenNeighbor(floor, x, y)) this.wallShown[idx] = 1;
    }
  }

  private hasExploredOpenNeighbor(floor: DungeonFloor, x: number, y: number): boolean {
    for (let dy = -1; dy <= 1; dy++) {
      for (let dx = -1; dx <= 1; dx++) {
        if (dx === 0 && dy === 0) continue;
        const nx = x + dx;
        const ny = y + dy;
        if (nx < 0 || ny < 0 || nx >= floor.width || ny >= floor.height) continue;
        const idx = ny * floor.width + nx;
        const remembered = this.visualTileTypes[idx];
        if (floor.tiles[idx].explored && remembered && remembered !== TileType.Wall + 1 && remembered !== TileType.DoorSecret + 1) return true;
      }
    }
    return false;
  }

  /** Shared prop geometry/materials, built once per floor (#2588 item 1). Marked shared so disposeObject skips them. */
  private propRes: Record<string, THREE.BufferGeometry | THREE.Material> | null = null;
  /** Live props by key ('door:3,4', 'item:<id>'), with the signature they were built from (#2588 item 1). */
  private propMap = new Map<string, { obj: THREE.Object3D; sig: string; idx: number }>();
  private propOriginIdx = -1;
  private propSeen = new Set<string>();
  /** Props built in the last rebuild (for the perf panel and tests). */
  public propStats = { built: 0, kept: 0, removed: 0 };

  private sharedRes(): Record<string, THREE.BufferGeometry | THREE.Material> {
    if (this.propRes) return this.propRes;
    // a soft round falloff (alpha map) for fire scorch and glow
    const RN = 32;
    const radial = new Float32Array(RN * RN);
    for (let j = 0; j < RN; j++) {
      for (let i = 0; i < RN; i++) {
        const d = Math.hypot((i + 0.5) / RN - 0.5, (j + 0.5) / RN - 0.5) / 0.5;
        const f = Math.max(0, 1 - d);
        radial[j * RN + i] = f * f;
      }
    }
    // Shared by fireBedMat and fireGlowMat: owned, and Texture.dispose() is idempotent.
    const radialTex = ownedTexture(alphaFieldTexture(radial, RN, RN, true));
    const r: Record<string, THREE.BufferGeometry | THREE.Material> = {
      doorFrameMat: new THREE.MeshStandardMaterial({
        map: this.textures.wallTop,
        color: 0xb4bec9,
        roughness: 0.82,
        metalness: 0.04,
        emissive: 0x1a1e24,
        emissiveIntensity: 0.22,
      }),
      coverStoneMat: new THREE.MeshStandardMaterial({ map: this.textures.floorVariants[0], color: 0xf0ece2, roughness: 0.92 }),
      coverStoneDarkMat: new THREE.MeshStandardMaterial({ map: this.textures.floorVariants[0], color: 0xa3a3a6, roughness: 0.95 }),
      grassGeo: new THREE.BoxGeometry(0.042, 0.42, 0.016),
      grassMat: new THREE.MeshStandardMaterial({ color: 0x3b7a42, roughness: 0.92 }),
      grassMatLight: new THREE.MeshStandardMaterial({ color: 0x55964e, roughness: 0.9 }),
      grassMatOlive: new THREE.MeshStandardMaterial({ color: 0x2e5f36, roughness: 0.94 }),
      mossGeo: new THREE.DodecahedronGeometry(0.11, 0),
      shroomStemGeo: new THREE.CylinderGeometry(0.018, 0.024, 0.09, 5),
      shroomCapGeo: new THREE.SphereGeometry(0.055, 7, 5, 0, Math.PI * 2, 0, Math.PI * 0.58),
      shroomStemMat: new THREE.MeshStandardMaterial({ color: 0xd6ccb8, roughness: 0.88 }),
      shroomCapMat: new THREE.MeshStandardMaterial({ color: 0x9a4b32, roughness: 0.78 }),
      // fire (botwatch review 2026-12-09): smooth teardrop tongues in three additive layers over an ember bed,
      // replacing flat 5-sided cones that read as orange paper
      fireGeo: new THREE.LatheGeometry(
        [[0, 0], [0.15, 0.03], [0.21, 0.12], [0.2, 0.24], [0.14, 0.4], [0.07, 0.54], [0.025, 0.64], [0, 0.7]].map(([r, y]) => new THREE.Vector2(r, y)),
        14
      ),
      fireMat: new THREE.MeshBasicMaterial({ color: 0xff6418, transparent: true, opacity: 0.62, blending: THREE.AdditiveBlending, depthWrite: false }),
      fireMidMat: new THREE.MeshBasicMaterial({ color: 0xff9a2a, transparent: true, opacity: 0.6, blending: THREE.AdditiveBlending, depthWrite: false }),
      fireCoreGeo: new THREE.LatheGeometry(
        [[0, 0], [0.1, 0.03], [0.12, 0.1], [0.09, 0.2], [0.04, 0.3], [0, 0.36]].map(([r, y]) => new THREE.Vector2(r, y)),
        12
      ),
      fireCoreMat: new THREE.MeshBasicMaterial({ color: 0xfff0b8, transparent: true, opacity: 0.85, blending: THREE.AdditiveBlending, depthWrite: false }),
      // soft radial scorch and glow, wider than a tile, so a burning patch reads as one fire rather than discs
      fireBedGeo: new THREE.PlaneGeometry(1.3, 1.3).rotateX(-Math.PI / 2),
      fireBedMat: new THREE.MeshBasicMaterial({ color: 0x140804, alphaMap: radialTex, transparent: true, opacity: 0.6, depthWrite: false }),
      fireGlowMat: new THREE.MeshBasicMaterial({ color: 0xff6a1a, alphaMap: radialTex, transparent: true, opacity: 0.9, blending: THREE.AdditiveBlending, depthWrite: false }),
      // what a burnt-out fire leaves on bare floor: faint soot, plainly not alight
      scorchMat: new THREE.MeshBasicMaterial({ color: 0x0c0806, alphaMap: radialTex, transparent: true, opacity: 0.34, depthWrite: false }),
      emberGeo: new THREE.DodecahedronGeometry(0.035, 0),
      emberMat: new THREE.MeshBasicMaterial({ color: 0xff7a24 }),
      rimGeo: new THREE.BoxGeometry(0.96, 0.16, 0.96),
      rimMat: new THREE.MeshBasicMaterial({ color: 0x050608 }),
      crackMat: new THREE.MeshBasicMaterial({ color: 0x0b0e14, transparent: true, opacity: 0.5, depthWrite: false }),
      draftGeo: new THREE.SphereGeometry(0.045, 5, 5),
      draftMat: new THREE.MeshBasicMaterial({ color: 0xcbd5e1, transparent: true, opacity: 0.35, depthWrite: false }),
    };
    for (const v of Object.values(r)) v.userData.shared = true;
    this.propRes = r;
    return r;
  }

  /** Drop every prop and the shared resources (new floor or new region textures). */
  private resetProps(): void {
    this.clearGroup(this.propsGroup);
    this.propMap.clear();
    if (this.propRes) {
      for (const v of Object.values(this.propRes)) {
        if ((v as THREE.Material).isMaterial) disposeMaterial(v as THREE.Material);
        else v.dispose();
      }
      this.propRes = null;
    }
  }

  /** Keep a prop whose signature is unchanged; otherwise build it again (and free the old one). */
  /**
   * Prop kinds that stand up off the floor (phase 7). One rule for all of them: every solid lit part casts a shadow
   * and receives one. Flat or tiny kinds (plates, traps, seals, grass, items, gas, fire) cast none, so a kind never
   * casts on one floor and not on the next.
   */
  static readonly SHADOW_CASTING_PROPS = new Set([
    'door', 'stairs', 'pot', 'bar', 'shelf', 'bars', 'crys', 'statue', 'pylon', 'lever', 'push', 'gate', 'plank',
    'chest', 'shrine', 'barrel', 'station', 'campfire', 'camper', 'shop', 'crate', 'pillar', 'brazier', 'mirror', 'ledge',
  ]);
  static applyPropShadows(obj: THREE.Object3D, kind: string): void {
    const cast = DungeonRenderer.SHADOW_CASTING_PROPS.has(kind);
    obj.traverse((o) => {
      const mesh = o as THREE.Mesh;
      if (!mesh.isMesh) return;
      const m = (Array.isArray(mesh.material) ? mesh.material[0] : mesh.material) as THREE.MeshStandardMaterial;
      const solid = !!m && (m as THREE.Material & { isMeshStandardMaterial?: boolean }).isMeshStandardMaterial === true && !m.transparent;
      mesh.castShadow = cast && solid;
      if (solid) mesh.receiveShadow = true;
    });
  }

  /**
   * New props of one update get PROP_BUDGET_MS; the rest are built in the frames after it. Arriving on a floor, or
   * opening the door to a full room, built them all before anything could be drawn.
   */
  private propDeadline = Infinity;
  private propsLate = false;

  /** Whose eyes the tiles were last looked at through, and from where. */
  private tilesFrom = '';
  private viewKey(): string {
    const { id, x, y } = this.engine.state.hero;
    const { depth, seed } = this.engine.getFloor();
    return `${id}|${x},${y}|${depth}|${seed}`;
  }
  private sameView(): boolean {
    return this.tilesFrom === this.viewKey();
  }

  /**
   * Start of a frame: what the arrival or a big new room left for later. Not in the frame that shows the change itself:
   * the browser shows a picture only when all of its frame's work is done, whatever the order.
   */
  private catchUp(): void {
    this.justArrived = false;
    if (this.showFirst) {
      this.showFirst = false;
    } else if (this.tilesDue) {
      this.updateTileVisibility();
    } else {
      this.placeLateProps();
    }
  }

  /** Build some more of what the last update left over, or with `all` the whole of it. */
  private placeLateProps(all = false): void {
    if (!this.propsLate) return;
    const floor = this.engine.getFloor();
    if (floor.depth !== this.builtDepth || floor.seed !== this.builtFloorSeed) return; // a rebuild is on its way
    this.syncProps(floor, all ? Infinity : PROP_BUDGET_MS);
  }

  private syncProps(floor: DungeonFloor, budgetMs: number): void {
    this.propsLate = false;
    this.propDeadline = performance.now() + budgetMs;
    this.rebuildProps(floor);
    if (this.propStats.built > 0 || this.propStats.removed > 0) {
      this.shadowDirty = true;
      this.singlePassDirty = true;
    }
  }

  private placeProp(key: string, sig: string, make: () => THREE.Object3D): void {
    this.propSeen.add(key);
    const cur = this.propMap.get(key);
    if (!cur && this.propStats.built > 0 && performance.now() > this.propDeadline && !URGENT_PROPS.has(key.slice(0, key.indexOf(':')))) {
      this.propsLate = true;
      return;
    }
    if (cur && cur.sig === sig) {
      this.propStats.kept++;
      return;
    }
    if (cur) {
      this.propsGroup.remove(cur.obj);
      disposeObject(cur.obj);
    }
    const obj = make();
    DungeonRenderer.applyPropShadows(obj, key.slice(0, key.indexOf(':')));
    this.propsGroup.add(obj);
    this.propMap.set(key, { obj, sig, idx: this.propOriginIdx });
    this.propStats.built++;
  }

  /**
   * Doors, grass, stairs, traps, fire, gas, chests, items and the rest. Called on every tile update, so it only
   * builds what is new or changed and keeps the rest (#2588 item 1): before, every prop on the floor was thrown
   * away and rebuilt, with new geometry and materials, each step.
   */
  private rebuildProps(floor: DungeonFloor): void {
    const R = this.sharedRes();
    const geo = (k: string) => R[k] as THREE.BufferGeometry;
    const mat = (k: string) => R[k] as THREE.Material;
    // the region's own masonry, so stone props match the walls around them
    const stoneMats = () => ({ light: mat('coverStoneMat'), dark: mat('coverStoneDarkMat') });
    const atTile = (obj: THREE.Group, tx: number, ty: number) => {
      obj.position.set(tx, 0, ty);
      return obj;
    };
    this.propSeen.clear();
    this.propStats = { built: 0, kept: 0, removed: 0 };
    // the red 'lethal' tint on gas needs the hero's forecast (#2588 item 6)
    let heroLethalGas = false;
    try {
      const fc = this.engine.getDotForecast();
      heroLethalGas = fc.gas > 0 && fc.lethal;
    } catch {
      heroLethalGas = false;
    }
    const heroPos = this.engine.state.hero;
    const chasmRims: { x: number; y: number }[] = [];
    const gloamMarks = visibleMarks(floor, heroPos);
    const knownType = (x: number, y: number): number =>
      x < 0 || y < 0 || x >= floor.width || y >= floor.height ? -1 : (this.visualTileTypes[y * floor.width + x] || 0) - 1;

    for (let y = 0; y < floor.height; y++) {
      for (let x = 0; x < floor.width; x++) {
        const idx = y * floor.width + x;
        const cell = floor.tiles[idx];
        if (!cell.explored) continue;
        if (!cell.visible) {
          if (this.visualTileTypes[idx] === TileType.Chasm + 1 || this.visualTileTypes[idx] === TileType.CollapsingBridge + 1) chasmRims.push({ x, y });
          continue;
        }
        this.propOriginIdx = idx;
        const at = `${x},${y}`;
        const inPool = this.inPool[idx] === 1;
        const sunk = (obj: THREE.Object3D) => { if (inPool) obj.position.y = WATER_LEVEL - 0.05; return obj; };

        // TODO #20: a cinder footprint fades over its turns
        if (cell.trail && cell.type === TileType.Floor) {
          const fade = cell.trail / 12;
          let dirX = 0;
          let dirY = 0;
          const hdx = heroPos.x - x;
          const hdy = heroPos.y - y;
          if (cell.trail >= 11 && Math.abs(hdx) <= 1 && Math.abs(hdy) <= 1 && (hdx !== 0 || hdy !== 0)) {
            dirX = hdx;
            dirY = hdy;
          } else {
            let bestTrail = cell.trail;
            for (let oy = -1; oy <= 1; oy++) {
              for (let ox = -1; ox <= 1; ox++) {
                if (ox === 0 && oy === 0) continue;
                const nx = x + ox;
                const ny = y + oy;
                if (nx < 0 || ny < 0 || nx >= floor.width || ny >= floor.height) continue;
                const nbTrail = floor.tiles[ny * floor.width + nx].trail ?? 0;
                if (nbTrail > bestTrail) {
                  bestTrail = nbTrail;
                  dirX = ox;
                  dirY = oy;
                }
              }
            }
          }
          const angle = dirX !== 0 || dirY !== 0 ? Math.atan2(-dirX, -dirY) : 0;
          const dirKey = Math.round((angle / Math.PI) * 4);
          this.placeProp(`trail:${at}`, `t${Math.ceil(cell.trail / 3)}:${dirKey}`, () => {
            const prints = footprintDecal(0xfb923c, 0.16 + 0.54 * fade, angle, ((x + y) & 1) === 1);
            prints.position.set(x, 0.03, y);
            return prints;
          });
        }

        if (
          cell.type === TileType.DoorClosed ||
          cell.type === TileType.DoorOpen ||
          cell.type === TileType.DoorLocked ||
          cell.type === TileType.BossExitLocked
        ) {
          this.placeProp(`door:${at}`, `${cell.type}:${knownType(x - 1, y) === TileType.Wall}`, () => {
            const alongX = x > 0 && knownType(x - 1, y) === TileType.Wall;
            const kind = cell.type === TileType.DoorLocked ? 'locked' : cell.type === TileType.BossExitLocked ? 'boss' : 'wood';
            const { root: doorRoot, hinge } = createDoorMesh(kind, x * 7 + y * 13, mat('doorFrameMat'), floor.region);
            doorRoot.position.set(x, 0, y);
            doorRoot.rotation.y = alongX ? 0 : -Math.PI / 2;
            const anim = this.doorSwingAnims.get(at);
            let openFrac = cell.type === TileType.DoorOpen ? 1 : cell.ajar ? 0.32 : 0;
            if (anim) {
              const p = Math.min(1, anim.age / anim.duration);
              const ease = 1 - Math.pow(1 - p, 3);
              openFrac = anim.opening ? ease : 1 - ease;
            }
            hinge.rotation.y = openFrac * DOOR_SWING;
            // the swing animation looks the door up among propsGroup's children, which is doorRoot, not the hinge:
            // with the key on the hinge it never swung, and an incremental rebuild froze a shut door open and an
            // opened door shut (#2752, #2759)
            doorRoot.userData.doorKey = at;
            doorRoot.userData.doorHinge = hinge;
            doorRoot.userData.doorBaseYaw = 0; // the root carries the doorway's direction
            return doorRoot;
          });
        } else if (cell.type === TileType.Chasm) {
          // Recessed abyss bottoms are batched after the tile scan.
          chasmRims.push({ x, y });
        } else if (cell.type === TileType.HighGrass) {
          this.placeProp(`grass:${at}`, 'g', () => {
            return createGrassTuft(x, y, {
              blade: geo('grassGeo'), moss: geo('mossGeo'), mushroomStem: geo('shroomStemGeo'), mushroomCap: geo('shroomCapGeo'),
              grasses: [mat('grassMat'), mat('grassMatLight'), mat('grassMatOlive')],
              mushroomStemMaterial: mat('shroomStemMat'), mushroomCapMaterial: mat('shroomCapMat'),
            });
          });
        } else if (cell.type === TileType.StairsDown || cell.type === TileType.StairsUp) {
          const perilous = !!floor.perilousStairs && floor.perilousStairs.x === x && floor.perilousStairs.y === y;
          this.placeProp(`stairs:${at}`, `${cell.type}:${perilous}:${floor.region}`, () => {
            const stairs = createStairsMesh(cell.type === TileType.StairsDown, floor.region);
            stairs.position.set(x, 0, y);
            if (perilous) {
              // perilous stairs (#2585 item 6): blood-red glow and a ring of iron spikes
              tintPerilousStairs(stairs);
              stairs.add(new THREE.Mesh(spikeRingGeometry(), paintedIron()));
            }
            return stairs;
          });
        } else if (cell.type === TileType.AlchemyPot) {
          this.placeProp(`pot:${at}`, 'p', () => {
            const pot = createAlchemyPotMesh();
            pot.position.set(x, 0, y);
            return pot;
          });
        } else if (cell.type === TileType.Ledge) {
          // TODO #3: a raised stone step along a wall
          this.placeProp(`ledge:${at}`, 'l', () => atTile(createLedgeMesh(idx, stoneMats()), x, y));
        } else if (cell.type === TileType.Crate) {
          // TODO #4 & #25: a wooden crate with plank slats (subtle crimson seam on disguised mimics)
          const crateMimic = floor.mimicDisguises?.some((m) => m.x === x && m.y === y) ?? false;
          this.placeProp(`crate:${at}`, `c:${crateMimic}`, () => atTile(createCrateMesh(idx, crateMimic), x, y));
        } else if (cell.type === TileType.Pillar) {
          // TODO #4: a stone column
          this.placeProp(`pillar:${at}`, inPool ? 'pl~' : 'pl', () => sunk(atTile(createPillarMesh(idx, stoneMats()), x, y)));
        } else if (cell.type === TileType.Brazier) {
          // TODO #4: an iron brazier with a glowing bowl of coals; the tongues lick like any other fire
          this.placeProp(`brazier:${at}`, 'br', () => {
            const g = createBrazierMesh(idx);
            const layers: THREE.Object3D[] = [];
            for (const [fg, fm, w, h] of [['fireGeo', 'fireMat', 0.8, 0.55], ['fireCoreGeo', 'fireCoreMat', 0.8, 0.7]] as const) {
              const t = new THREE.Mesh(geo(fg), mat(fm));
              t.position.y = BRAZIER_FIRE_Y;
              t.scale.set(w, h, w);
              t.userData.base = [w, h];
              t.userData.ph = idx + layers.length * 1.7;
              t.renderOrder = 3;
              g.add(t);
              layers.push(t);
            }
            g.userData.fireLayers = layers;
            return atTile(g, x, y);
          });
        } else if (cell.type === TileType.Fungus) {
          // TODO #15: a soft glowing fungus cluster on the wall's foot
          this.placeProp(`fungus:${at}`, 'fg', () => atTile(createFungusMesh(idx), x, y));
        } else if (cell.type === TileType.PuffShroom) {
          // TODO #15: a puffy shroom that bursts when trodden on
          this.placeProp(`shroom:${at}`, 'sh', () => atTile(createPuffShroomMesh(idx), x, y));
        } else if (cell.type === TileType.Mirror) {
          // TODO #19: a polished metal mirror pillar
          this.placeProp(`mirror:${at}`, inPool ? 'mr~' : 'mr', () => sunk(atTile(createMirrorMesh(stoneMats()), x, y)));
        } else if (cell.type === TileType.Basin) {
          // TODO #3: a sunken basin
          this.placeProp(`basin:${at}`, 'p', () => atTile(createBasinMesh(idx, stoneMats()), x, y));
        } else if (cell.type === TileType.Barricade) {
          this.placeProp(`bar:${at}`, 'b', () => {
            const bar = createBarricadeMesh();
            bar.position.set(x, 0, y);
            return bar;
          });
        } else if (cell.type === TileType.Bookshelf) {
          this.placeProp(`shelf:${at}`, 's', () => {
            const shelf = createBookshelfMesh();
            shelf.position.set(x, 0, y);
            return shelf;
          });
        } else if (cell.type === TileType.IronBars && floor.works?.gates?.some((g) => (g.wx === x && g.wy === y) || (g.x === x && g.y === y))) {
          const own = floor.works.gates.find((g) => g.wx === x && g.wy === y);
          if (own) {
            const state = own.down ? 'down' : own.winding ? 'winding' : 'ready';
            this.placeProp(`winch:${at}`, state, () => atTile(createWinchMesh(state), x, y));
          }
        } else if (cell.type === TileType.IronBars) {
          this.placeProp(`bars:${at}`, 'i', () => {
            const bars = createIronBarsMesh();
            bars.position.set(x, 0, y);
            return bars;
          });
        } else if (cell.type === TileType.Crystal) {
          const woken = Boolean(floor.works?.glow?.[idx]);
          this.placeProp(`crys:${at}`, `${inPool ? 'c~' : 'c'}${woken}`, () => {
            const crys = createCrystalMesh(woken);
            crys.position.set(x, 0, y);
            return sunk(crys);
          });
        } else if (cell.type === TileType.Statue && !this.landmarkBody.has(y * floor.width + x)) {
          const watcher = floor.works?.watchers?.find((o) => o.x === x && o.y === y);
          this.placeProp(`statue:${at}`, `${inPool ? 's~' : 's'}${watcher ? `w${Boolean(watcher.rest)}` : ''}`, () => {
            const st = watcher ? createWatcherMesh(watcher.dx, watcher.dy, Boolean(watcher.rest)) : createStatueMesh();
            st.position.set(x, 0, y);
            return sunk(st);
          });
        } else if (cell.type === TileType.PylonInactive || cell.type === TileType.PylonActive) {
          this.placeProp(`pylon:${at}`, `${cell.type}`, () => {
            const py = createPylonMesh(cell.type === TileType.PylonActive);
            py.position.set(x, 0, y);
            if (cell.type === TileType.PylonActive) py.userData.bob = x + y;
            return py;
          });
        } else if (cell.type === TileType.Floor && floor.region === 'sewers') {
          const hash = ((x * 73856093) ^ (y * 19349663)) >>> 0;
          const hasAdjWater =
            (x > 0 && knownType(x - 1, y) === TileType.Water) ||
            (x + 1 < floor.width && knownType(x + 1, y) === TileType.Water) ||
            (y > 0 && knownType(x, y - 1) === TileType.Water) ||
            (y + 1 < floor.height && knownType(x, y + 1) === TileType.Water);
          const hasNorthWall = y > 0 && knownType(x, y - 1) === TileType.Wall;
          if (hasAdjWater && hash % 7 === 0) {
            this.placeProp(`grate:${at}`, 'g', () => {
              const grate = new THREE.Mesh(grateGeometry(), paintedIron());
              grate.position.set(x, 0.006, y);
              grate.scale.setScalar(0.84);
              return grate;
            });
          } else if (hasNorthWall && hash % 11 === 0) {
            this.placeProp(`shroom:${at}`, 'm', () => {
              const m = new THREE.Mesh(mushroomGeometry(false), paintedPlain());
              m.position.set(x + ((hash % 5) - 2) * 0.12, 0, y - 0.38);
              return m;
            });
          }
        } else if (cell.type === TileType.TrapRevealed) {
          const tKind = cell.trap?.kind || 'dart';
          this.placeProp(`trap:${at}`, `t:${tKind}`, () => {
            const trap = createTrapMesh(tKind);
            trap.position.set(x, 0, y);
            return trap;
          });
        } else if (cell.type === TileType.LeverOff || cell.type === TileType.LeverOn) {
          // Environmental Puzzle Props (Lever, Pressure Plate, Push-Block, Collapsing Bridge, Vault Gate) (#2580 item 5)
          const valve = floor.puzzles?.some((p) => p.kind === 'sluice' && p.leverX === x && p.leverY === y) || floor.rooms.some((r) => r.kind === 'boss' && r.id === cell.roomId);
          this.placeProp(`lever:${at}`, `${cell.type}:${valve}`, () => {
            const m = valve ? createSluiceValveMesh(cell.type === TileType.LeverOn) : createLeverMesh(cell.type === TileType.LeverOn);
            m.position.set(x, 0, y);
            return m;
          });
        } else if (cell.type === TileType.PressurePlate) {
          this.placeProp(`plate:${at}`, 'p', () => {
            const m = createPressurePlateMesh();
            m.position.set(x, 0, y);
            return m;
          });
        } else if (cell.type === TileType.PushBlock) {
          this.placeProp(`push:${at}`, 'p', () => {
            const m = createPushBlockMesh();
            m.position.set(x, 0, y);
            return m;
          });
        } else if (cell.type === TileType.SealedDoor) {
          this.placeProp(`seal:${at}`, `g:${knownType(x - 1, y) === TileType.Wall}:${knownType(x + 1, y) === TileType.Wall}`, () => {
            const leftWall = x > 0 && knownType(x - 1, y) === TileType.Wall;
            const rightWall = x < floor.width - 1 && knownType(x + 1, y) === TileType.Wall;
            const m = createRuneSealMesh();
            m.position.set(x, 0, y);
            m.rotation.y = leftWall || rightWall ? 0 : Math.PI / 2;
            return m;
          });
        } else if (cell.type === TileType.VaultGate) {
          const sluice = floor.puzzles?.some((p) => p.kind === 'sluice' && p.gateX === x && p.gateY === y);
          const across = knownType(x - 1, y) === TileType.Wall || knownType(x + 1, y) === TileType.Wall;
          this.placeProp(`gate:${at}`, `g:${sluice}:${across}`, () => {
            const m = createVaultGateMesh(sluice);
            m.position.set(x, 0, y);
            m.rotation.y = across ? 0 : Math.PI / 2;
            return m;
          });
        } else if (cell.type === TileType.CollapsingBridge) {
          chasmRims.push({ x, y });
          this.placeProp(`plank:${at}`, 'p', () => {
            const bridge = createBridgeMesh();
            bridge.position.set(x, 0, y);
            // span the gap: planks run across the way the chasm lies
            const chasmAt = (tx: number, ty: number) =>
              tx >= 0 && ty >= 0 && tx < floor.width && ty < floor.height && knownType(tx, ty) === TileType.Chasm;
            if (chasmAt(x, y - 1) || chasmAt(x, y + 1)) bridge.rotation.y = Math.PI / 2;
            return bridge;
          });
        }

        if (cell.visible && cell.bonePile) {
          this.placeProp(`bone:${at}`, `b:${cell.bonePile}`, () => {
            const m = new THREE.Mesh(bonesGeometry(), paintedPlain());
            m.position.set(x, 0, y);
            m.rotation.y = (x * 5 + y * 3) % 6;
            return m;
          });
        }

        if (cell.visible && cell.fire > 0) {
          this.placeProp(`fire:${at}`, 'f', () => {
            // ember bed + glow on the floor, then tongues in three additive layers that each lick on their own
            const flame = new THREE.Group();
            flame.position.set(x, 0, y);
            const seed = x * 7.31 + y * 3.17;
            // own copies of the bed, glow and ember materials, so this tile can fade on its own (fireLifecycle)
            const own = (k: string) => {
              const m = mat(k).clone();
              m.userData = { fireClone: true };
              return m;
            };
            const bedMat = own('fireBedMat') as THREE.MeshBasicMaterial;
            const glowMat = own('fireGlowMat') as THREE.MeshBasicMaterial;
            const emberMat = own('emberMat') as THREE.MeshBasicMaterial;
            flame.userData.fireMats = { bed: bedMat, glow: glowMat, ember: emberMat };
            flame.userData.fireLife = newFireLife(cell.fire);
            flame.userData.fireKey = `fire:${at}`;
            const bed = new THREE.Mesh(geo('fireBedGeo'), bedMat);
            bed.position.y = 0.012;
            const glow = new THREE.Mesh(geo('fireBedGeo'), glowMat);
            glow.position.y = 0.016;
            glow.scale.setScalar(1.1);
            flame.userData.fireGlow = glow;
            flame.userData.firePhase = seed;
            flame.add(bed, glow);
            // Phones and Low: 2 tongues and 2 embers instead of 6 and 5. Six stacked additive layers per tile filled
            // the screen many times over when the hero walked into a fire, and Mali phones lost the WebGL context
            // right then (dev log 2026-12-20: explosion → burning → steps → context lost).
            const lite = this.gfxQuality === 'low' || isMobileGpu();
            for (let k = 0; k < (lite ? 2 : 5); k++) {
              const a = seed + k * 1.26;
              const ember = new THREE.Mesh(geo('emberGeo'), emberMat);
              ember.position.set(Math.cos(a) * (0.12 + (k % 3) * 0.07), 0.02, Math.sin(a) * (0.12 + (k % 3) * 0.07));
              ember.rotation.set(a, a * 2, 0);
              flame.add(ember);
            }
            const layers: THREE.Object3D[] = [];
            const tongue = (g: string, m: string, px: number, pz: number, sc: number, h: number) => {
              const t = new THREE.Mesh(geo(g), mat(m));
              t.position.set(px, 0.02, pz);
              t.scale.set(sc, h, sc);
              t.userData.base = [sc, h];
              t.userData.ph = seed + layers.length * 1.7;
              t.renderOrder = 3;
              flame.add(t);
              layers.push(t);
            };
            tongue('fireGeo', 'fireMat', 0, 0, 1.05, 1.0);
            if (!lite) {
              for (let k = 0; k < 3; k++) {
                const a = seed + k * 2.09;
                tongue('fireGeo', 'fireMidMat', Math.cos(a) * 0.12, Math.sin(a) * 0.12, 0.6, 0.55 + ((k * 37) % 3) * 0.12);
              }
              tongue('fireGeo', 'fireMidMat', 0, 0, 0.7, 0.85);
            }
            tongue('fireCoreGeo', 'fireCoreMat', 0, 0, 1.0, 1.0);
            flame.userData.fireLayers = layers;
            return flame;
          });
          // the turns left set how big it burns (eased between turns in the animation)
          const life = this.propMap.get(`fire:${at}`)?.obj.userData.fireLife as FireLife | undefined;
          if (life) updateRemaining(life, cell.fire);
          this.scorchTiles.delete(at);
        } else if (cell.visible && this.scorchTiles.has(at) && cell.type !== TileType.Water && !this.propMap.has(`fire:${at}`)) {
          this.placeProp(`scorch:${at}`, 's', () => {
            const m = new THREE.Mesh(geo('fireBedGeo'), mat('scorchMat'));
            m.position.set(x, 0.009, y);
            m.rotation.y = (x * 1.7 + y * 2.3) % Math.PI;
            m.scale.setScalar(0.85);
            return m;
          });
        }
        if (cell.visible && cell.toxicGas > 0.5) {
          // density bucket + lethal flag: thin gas looks thin, deadly gas looks red (#2588 item 6)
          const bucket = Math.min(10, Math.round(cell.toxicGas));
          const lethal = heroLethalGas && Math.max(Math.abs(x - heroPos.x), Math.abs(y - heroPos.y)) <= 2 && cell.toxicGas > 0.8;
          this.placeProp(`gas:${at}`, `${bucket}:${lethal}`, () => {
            const cloud = createPoisonCloudMesh(x * 7 + y, cell.toxicGas, lethal);
            cloud.position.set(x, 0, y);
            return cloud;
          });
        }
        if (cell.visible && (cell.steam ?? 0) > 0) {
          const steamTurns = cell.steam ?? 0;
          this.placeProp(`steam:${at}`, `${steamTurns}`, () => {
            const cloud = createSteamCloudMesh(x * 11 + y, steamTurns);
            cloud.position.set(x, 0, y);
            return cloud;
          });
        }
        if (cell.visible && (cell.ward ?? 0) > 0) {
          // thins as it runs out, so the last turns can be seen coming
          const left = Math.min(8, cell.ward!);
          const edges = wardEdges((wx, wy) => (floor.tiles[wy * floor.width + wx]?.ward ?? 0) > 0, x, y);
          this.placeProp(`ward:${at}`, `${left}:${edges.join(';')}`, () => {
            const pane = createWardPane(left, edges);
            pane.position.set(x, 0, y);
            return pane;
          });
        }
        if (cell.visible && cell.type === TileType.Ice) {
          const cracked = (cell.ice ?? 0) <= ICE_CRACKING;
          this.placeProp(`ice:${at}`, `${cracked}`, () => atTile(createIceSheetMesh(idx, cracked), x, y));
        }
        const dropGate = floor.works?.gates?.find((g) => g.x === x && g.y === y);
        if (dropGate) {
          this.placeProp(`dropgate:${at}`, `${Boolean(dropGate.down)}`, () => {
            const m = atTile(createDropGateMesh(Boolean(dropGate.down)), x, y);
            m.rotation.y = gateFacesNorth(floor, x, y) ? 0 : Math.PI / 2;
            return m;
          });
        }
        const vent = floor.works?.vents?.find((v) => v.x === x && v.y === y);
        if (vent) this.placeProp(`vent:${at}`, `${cell.heat ?? 0}:${Boolean(vent.iced)}`, () => atTile(createVentMesh(cell.heat ?? 0, Boolean(vent.iced), idx), x, y));
        const seep = cell.visible ? floor.seeps?.find((s) => s.x === x && s.y === y) : undefined;
        if (seep) {
          this.placeProp(`seep:${at}`, seep.state ?? 'open', () => {
            const g = createTrapMesh('toxic_vent');
            if (seep.state === 'iced') g.add(createIceSheetMesh(idx, false));
            return atTile(g, x, y);
          });
        }
        if (cell.visible && (cell.oil ?? 0) > 0) {
          const oilTurns = cell.oil ?? 0;
          this.placeProp(`oil:${at}`, `${oilTurns}`, () => {
            const slick = createOilSlickMesh(x * 13 + y, oilTurns);
            slick.position.set(x, 0, y);
            return slick;
          });
        }
        const flare = floor.flares?.find((f) => f.x === x && f.y === y && f.turns > 0);
        if (cell.visible && flare) {
          this.placeProp(`flare:${at}`, flare.candle ? `candle${flare.turns <= 8 ? ':low' : ''}` : `${flare.turns}`, () => {
            const mesh = flare.candle ? createVigilCandleMesh(flare.turns <= 8) : createFlareMesh(x * 17 + y, flare.turns);
            mesh.position.set(x, 0, y);
            return mesh;
          });
        }
        // what only the dark shows (core/spectral.ts)
        const gloamMark = gloamMarks.find((m) => m.x === x && m.y === y);
        if (gloamMark) {
          this.placeProp(`gloam:${at}`, gloamMark.kind, () => {
            const mesh = createSpectralMarkMesh(gloamMark.kind);
            mesh.position.set(x, 0.03, y);
            return mesh;
          });
        }
        // writing one kind of light brings out (core/hiddenSigns.ts): a stain until it is read
        const sign = floor.signs?.find((q) => q.x === x && q.y === y);
        if (sign) {
          const by = signDef(sign.id)?.by ?? 'flame';
          this.placeProp(`sign:${at}`, `${by}:${Boolean(sign.read)}`, () => {
            const mesh = createSignMesh(by, Boolean(sign.read), x * 7919 + y * 104729);
            mesh.position.set(x, 0.026, y);
            return mesh;
          });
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
            const neighbourType = knownType(nx, ny);
            if (!nCell || !nCell.explored || neighbourType < 0 || neighbourType === TileType.Wall || neighbourType === TileType.Void || neighbourType === TileType.DoorSecret) {
              continue;
            }
            this.placeProp(`crack:${at}`, `${d.dx},${d.dz}`, () => {
              const crack = new THREE.Mesh(crackGeometry((x + y) % 3), mat('crackMat'));
              crack.rotation.y = Math.atan2(d.dx, d.dz);
              crack.position.set(x + d.dx * 0.512, 0.52, y + d.dz * 0.512);
              return crack;
            });
            // Faint drifting draft mote when visible
            if (nCell.visible) {
              this.placeProp(`draft:${at}`, `${d.dx},${d.dz}`, () => {
                // own material: its opacity is animated per draft
                const dm = mat('draftMat').clone();
                dm.userData.shared = false;
                const draft = new THREE.Mesh(geo('draftGeo'), dm);
                draft.position.set(x + d.dx * 0.54, 0.42, y + d.dz * 0.54);
                draft.userData.secretDraft = {
                  bx: x + d.dx * 0.52,
                  bz: y + d.dz * 0.52,
                  dx: d.dx,
                  dz: d.dz,
                  phase: (x * 1.7 + y * 2.3) % 6.28,
                };
                return draft;
              });
            }
            break;
          }
        }
      }
    }

    // Rebuild only when explored chasms change; a single mesh replaces one draw per tile.
    this.propOriginIdx = -1;
    if (chasmRims.length) {
      const signature = chasmRims.map(({ x, y }) => `${x},${y}`).join(';');
      this.placeProp('rim:batch', signature, () => createChasmRims(chasmRims, geo('rimGeo'), mat('rimMat')));
      const edges = chasmEdges(chasmRims, (x, y) => {
        const t = knownType(x, y);
        return t < 0 || t === TileType.Void ? null : t === TileType.Chasm || t === TileType.CollapsingBridge;
      });
      this.placeProp('rimedge:batch', edges.map((e) => `${e.x},${e.y},${e.dx},${e.dy}`).join(';'), () => createChasmEdges(edges));
    }

    // Chests (a wakened mimic is drawn by its monster, which stands where the chest was)
    for (const c of floor.chests) {
      const cell = floor.tiles[c.y * floor.width + c.x];
      if (!cell?.visible || (c.opened && c.isMimic)) continue;
      this.propOriginIdx = c.y * floor.width + c.x;
      this.placeProp(`chest:${c.id}`, `${c.x},${c.y}:${c.opened}:${Boolean(c.isMimic)}:${Boolean(c.cursed)}`, () => {
        const mesh = createChestMesh(c.opened, Boolean(c.isMimic));
        // an opening that has just started (or is under way when the prop rebuilds) picks up from its current angle
        const tile = `${c.x},${c.y}`;
        mesh.userData.chestTile = tile;
        const swing = this.chestOpenAnims.get(tile);
        if (swing && c.opened) (mesh.userData.chestLid as THREE.Object3D).rotation.x = chestLidAngle(swing.age * swing.speed);
        if (c.cursed && !c.opened) {
          // phase 4 hexed chest: a violet rune ring on the floor round it
          const ring = new THREE.Mesh(
            new THREE.RingGeometry(0.36, 0.44, 6),
            new THREE.MeshBasicMaterial({ color: 0x8b5cf6, side: THREE.DoubleSide, forceSinglePass: true, transparent: true, opacity: 0.55, depthWrite: false })
          );
          ring.rotation.x = -Math.PI / 2;
          ring.position.y = 0.025;
          mesh.add(ring);
        }
        mesh.position.set(c.x, 0, c.y);
        return mesh;
      });
    }

    // Shrines / Altars (#2562)
    for (const s of floor.shrines ?? []) {
      const cell = floor.tiles[s.y * floor.width + s.x];
      if (!cell?.visible) continue;
      this.propOriginIdx = s.y * floor.width + s.x;
      this.placeProp(`shrine:${s.x},${s.y}`, `${s.kind}:${s.used}:${Boolean(s.isMimic)}`, () => {
        const mesh = createShrineMesh(s.kind, s.used);
        if (!s.used && s.isMimic) {
          const ring = new THREE.Mesh(
            new THREE.RingGeometry(0.32, 0.42, 24),
            new THREE.MeshBasicMaterial({ color: 0xef4444, side: THREE.DoubleSide, forceSinglePass: true, transparent: true, opacity: 0.45, depthWrite: false })
          );
          ring.rotation.x = -Math.PI / 2;
          ring.position.y = 0.025;
          mesh.add(ring);
        }
        mesh.position.set(s.x, 0, s.y);
        return mesh;
      });
    }

    // Forge stations, campfires with their traders, and walls that can be broken
    for (const st of floor.stations ?? []) {
      const at = st.y * floor.width + st.x;
      if (!floor.tiles[at]?.explored) continue;
      this.propOriginIdx = at;
      this.placeProp(`station:${st.id}`, `${st.kind}:${st.used}`, () => atTile(createStationMesh(st.kind, st.used), st.x, st.y));
    }
    for (const c of floor.campfires ?? []) {
      const at = c.y * floor.width + c.x;
      // a strange room's hearth draws itself
      if (!floor.tiles[at]?.explored || (floor.strange?.x === c.x && floor.strange.y === c.y)) continue;
      this.propOriginIdx = at;
      this.placeProp(`campfire:${c.id}`, '', () => atTile(createCampfireMesh(), c.x, c.y));
      if (!floor.tiles[at].visible) continue;
      this.placeProp(`campflame:${c.id}`, '', () => atTile(createCampFlame(c.x * 1.7 + c.y), c.x, c.y));
      if (c.npc && !c.npc.traded) {
        this.placeProp(`camper:${c.id}`, c.npc.name, () => {
          const fig = createCamperFigure(c.npc!.name);
          fig.position.set(c.x + 0.34, 0, c.y - 0.3);
          fig.userData.phase = c.x + c.y;
          return fig;
        });
      }
    }
    for (const w of floor.weakWalls ?? []) {
      if (w.breached || !w.seen) continue;
      const faces = ([[1, 0], [-1, 0], [0, 1], [0, -1]] as const).filter(([dx, dz]) => {
        const c = floor.tiles[(w.y + dz) * floor.width + w.x + dx];
        return c?.explored && isPassable(c.type);
      });
      if (!faces.length) continue;
      this.propOriginIdx = (w.y + faces[0][1]) * floor.width + w.x + faces[0][0];
      this.placeProp(`weakwall:${w.x},${w.y}`, faces.join(';'), () => atTile(createWeakWallMesh(faces.map(([dx, dz]) => ({ dx, dz }))), w.x, w.y));
    }

    // Explosive & Oil Barrels (#2563)
    for (const b of floor.barrels ?? []) {
      if (!b.intact) continue;
      const cell = floor.tiles[b.y * floor.width + b.x];
      if (!cell?.visible) continue;
      this.propOriginIdx = b.y * floor.width + b.x;
      this.placeProp(`barrel:${b.x},${b.y}`, `${b.kind}`, () => {
        const mesh = createBarrelMesh(b.kind);
        mesh.position.set(b.x, 0, b.y);
        return mesh;
      });
    }

    // Ground items
    for (const gi of floor.groundItems) {
      const cell = floor.tiles[gi.y * floor.width + gi.x];
      if (!cell?.visible) continue;
      this.propOriginIdx = gi.y * floor.width + gi.x;
      const color = this.engine.getItemDisplayColor(gi.item);
      this.placeProp(`item:${gi.item.id}`, `${gi.x},${gi.y}:${color}:${gi.item.templateId}:${gi.item.quantity}`, () => {
        const mesh = createGroundItemMesh(gi.item, color);
        mesh.position.set(gi.x, 0, gi.y);
        mesh.userData.bob = gi.x * 2 + gi.y;
        return mesh;
      });
    }

    // Shop (botwatch review 2026-12-09): a rug, a merchant and a stall with a price card under each ware, instead of
    // wares lying on bare floor. Stalls stand on the slots the generator fills (first interior floor tiles, row by
    // row), so a sold ware leaves its empty table behind.
    const shopAt = new Map<number, (typeof floor.shopItems)[number]>();
    for (const si of floor.shopItems) shopAt.set(si.y * floor.width + si.x, si);
    // a deep shop has more tables than wares: only the ones in use (or that have sold) stand
    const stalls = floor.merchant ? new Set(floor.merchant.slots.map((s) => s.y * floor.width + s.x)) : null;
    for (const r of floor.rooms) {
      if (r.kind !== 'shop' || floor.merchant?.closed) continue;
      const slots: number[] = [];
      let explored = false;
      for (let y = r.y + 1; y < r.y + r.h - 1; y++) {
        for (let x = r.x + 1; x < r.x + r.w - 1; x++) {
          const i = y * floor.width + x;
          if (floor.tiles[i]?.explored && this.visualTileTypes[i] !== 0) explored = true;
          // before anyone has met them, a shop from an older save has no stall list: its wares mark the stalls
          if (floor.tiles[i]?.type === TileType.Floor && (stalls ? stalls.has(i) : shopAt.has(i))) slots.push(i);
        }
      }
      if (!explored) continue;
      this.propOriginIdx = -1;
      this.placeProp(`shop:rug:${r.id}`, `${r.x},${r.y},${r.w},${r.h}`, () => {
        const rug = createShopRugMesh(Math.max(1, r.w - 2.4), Math.max(1, r.h - 2.4));
        rug.position.set(r.x + (r.w - 1) / 2, 0, r.y + (r.h - 1) / 2);
        return rug;
      });
      slots.forEach((i, n) => {
        const x = i % floor.width;
        const y = Math.floor(i / floor.width);
        const si = shopAt.get(i);
        if (!floor.tiles[i]?.visible) return;
        this.propOriginIdx = i;
        this.placeProp(`shop:stall:${i}`, si ? `${si.price}:${si.originalPrice ?? ''}:${si.showpiece ?? ''}` : 'sold', () => {
          const st = createShopStallMesh(si?.price, si?.isDeal ? si.originalPrice : undefined, n, si?.showpiece);
          st.position.set(x, 0, y);
          return st;
        });
      });
      // the merchant keeps the far corner, away from the wares, facing whoever walks in
      const spot = merchantSpot(floor, r);
      const keeper = spot ? spot.y * floor.width + spot.x : -1;
      if (keeper >= 0 && floor.tiles[keeper]?.visible) {
        this.propOriginIdx = keeper;
        const kx = keeper % floor.width;
        const ky = Math.floor(keeper / floor.width);
        const kind = floor.merchant?.kind;
        this.placeProp(`shop:merchant:${r.id}`, `${kx},${ky},${kind ?? ''}`, () => {
          const fig = createMerchantFigure(kind);
          fig.position.set(kx + 0.22, 0, ky + 0.22);
          fig.userData.phase = kx * 1.3 + ky;
          return fig;
        });
      }
    }
    for (const si of floor.shopItems) {
      const cell = floor.tiles[si.y * floor.width + si.x];
      if (!cell?.visible) continue;
      this.propOriginIdx = si.y * floor.width + si.x;
      const color = this.engine.getItemDisplayColor(si.item);
      this.placeProp(`shop:${si.item.id}`, `${si.x},${si.y}:${color}`, () => {
        const mesh = createGroundItemMesh(si.item, color);
        mesh.position.set(si.x - 0.06, STALL_TOP + 0.04, si.y - 0.06);
        mesh.scale.setScalar(0.85);
        mesh.userData.bob = si.x + si.y;
        mesh.userData.bobBase = STALL_TOP + 0.04;
        mesh.userData.bobAmp = 0.03;
        return mesh;
      });
    }

    // Quest-giver: each has their own figure (Drowned Lamplighter, Exiled Rodwright, Ogre Smith...)
    if (floor.questNpc && !floor.questNpc.rewardClaimed) {
      const npc = floor.questNpc;
      const cell = floor.tiles[npc.y * floor.width + npc.x];
      if (cell?.visible) {
        this.propOriginIdx = npc.y * floor.width + npc.x;
        this.placeProp('npc', `${npc.x},${npc.y}:${npc.npcName}`, () => {
          const fig = createQuestNpcMesh(npc.npcName);
          fig.position.set(npc.x, 0, npc.y);
          fig.userData.phase = npc.x * 1.3 + npc.y;
          return fig;
        });
      }
    }

    // Phase 4: wall sconces (cold or burning) and the wounded explorer
    for (const sc of floor.sconces ?? []) {
      const front = floor.tiles[sc.fy * floor.width + sc.fx];
      if (!front?.visible) continue;
      this.propOriginIdx = sc.fy * floor.width + sc.fx;
      this.placeProp(`sconce:${sc.id}`, `${sc.lit}`, () => {
        const mesh = createSconceMesh(sc.lit, sc.fx - sc.x, sc.fy - sc.y);
        mesh.position.set(sc.x, 0, sc.y);
        return mesh;
      });
    }
    const mark = floor.inscription;
    if (mark?.seen) {
      this.propOriginIdx = mark.fy * floor.width + mark.fx;
      this.placeProp('inscription', `${mark.entry}:${Boolean(mark.read)}:${mark.x},${mark.y}`, () => {
        const mesh = createInscriptionMesh(inscriptionDef(mark), Boolean(mark.read), mark.fx - mark.x, mark.fy - mark.y);
        mesh.position.set(mark.x, 0, mark.y);
        return mesh;
      });
    }
    // Content expansion §6: a wayside event carved into a wall
    const way = floor.wayside;
    if (way && (floor.tiles[way.fy * floor.width + way.fx]?.visible || floor.tiles[way.y * floor.width + way.x]?.visible)) {
      this.propOriginIdx = way.fy * floor.width + way.fx;
      this.placeProp(`wayside:${way.id}`, `${way.kind}:${Boolean(way.used)}`, () => {
        const mesh = createWaysideMesh(way.kind, Boolean(way.used), way.fx - way.x, way.fy - way.y);
        mesh.position.set(way.x, 0, way.y);
        return mesh;
      });
    }
    // a strange room's middle, and a thing in the wall that only a frayed mind has seen
    const odd = floor.strange;
    if (odd && floor.tiles[odd.y * floor.width + odd.x]?.explored) {
      this.propOriginIdx = odd.y * floor.width + odd.x;
      this.placeProp(`strange:${odd.id}`, `${Boolean(odd.done)}`, () => {
        const mesh = createStrangeFocal(odd.id, Boolean(odd.done));
        mesh.position.set(odd.x, 0, odd.y);
        return mesh;
      });
    }
    const bones = floor.legacy;
    if (bones && floor.tiles[bones.y * floor.width + bones.x]?.explored) {
      this.propOriginIdx = bones.y * floor.width + bones.x;
      this.placeProp(`legacy:${bones.who.id}`, '', () => {
        const mesh = createRemains(hashSeed(bones.who.id));
        mesh.position.set(bones.x, 0, bones.y);
        return mesh;
      });
    }
    for (const w of floor.ways ?? []) {
      if (!w.seen || w.open || !floor.tiles[w.fy * floor.width + w.fx]?.explored) continue;
      this.propOriginIdx = w.fy * floor.width + w.fx;
      this.placeProp(`way:${w.id}`, `${w.worked ?? 0}`, () => {
        const mesh = createSealMesh(w.id, (w.worked ?? 0) > 0, w.fx - w.x, w.fy - w.y);
        mesh.position.set(w.x, 0, w.y);
        return mesh;
      });
    }
    const met = floor.meeting;
    if (met && !(met.done && meetingDef(met.id)?.leaves) && floor.tiles[met.y * floor.width + met.x]?.explored) {
      this.propOriginIdx = met.y * floor.width + met.x;
      this.placeProp(`meeting:${met.id}`, `${Boolean(met.done)}`, () => {
        const mesh = createMeetingFigure(met.id, Boolean(met.done));
        mesh.position.set(met.x, 0, met.y);
        return mesh;
      });
    }
    const veil = floor.veiled;
    if (veil?.seen && floor.tiles[veil.fy * floor.width + veil.fx]?.visible) {
      const clear = isFrayed(this.engine.state.hero);
      this.propOriginIdx = veil.fy * floor.width + veil.fx;
      this.placeProp(`veiled:${veil.kind}`, `${Boolean(veil.used)}:${clear}`, () => {
        const mesh = createVeiledMesh(veil.kind, Boolean(veil.used), clear, veil.fx - veil.x, veil.fy - veil.y);
        mesh.position.set(veil.x, 0, veil.y);
        return mesh;
      });
    }
    // floor set pieces: power sockets, and the breathing room's clear patch (solid now, a ring where it goes next)
    for (const s of floor.power?.sockets ?? []) {
      if (!floor.tiles[s.fy * floor.width + s.fx]?.visible) continue;
      this.propOriginIdx = s.fy * floor.width + s.fx;
      const cost = POWER_SOCKETS[s.kind].cost;
      const affordable = floor.power!.left >= cost;
      this.placeProp(`socket:${s.kind}`, `${Boolean(s.on)}:${affordable}`, () => {
        const mesh = createSocketMesh(s.kind, cost, Boolean(s.on), affordable, s.fx - s.x, s.fy - s.y);
        mesh.position.set(s.x, 0, s.y);
        return mesh;
      });
    }
    if (floor.breathing) {
      const b = breathNow(floor.breathing);
      for (const [key, c, style, color, alpha] of [
        ['now', b.now, 'aoe', 0xa7f3d0, 0.55],
        ['next', b.next, 'hover', 0xfde68a, b.inTurns <= 1 ? 0.95 : 0.6],
      ] as const) {
        if (!floor.tiles[c.y * floor.width + c.x]?.visible) continue;
        this.propOriginIdx = c.y * floor.width + c.x;
        this.placeProp(`breath:${key}`, `${c.x},${c.y}:${alpha}`, () => {
          const m = tileMark(style, color, 2.9, alpha);
          m.rotation.x = -Math.PI / 2;
          m.position.set(c.x, 0.05, c.y);
          return m;
        });
      }
    }
    const ex = floor.explorer;
    if (ex && ex.state === 'waiting' && floor.tiles[ex.y * floor.width + ex.x]?.visible) {
      this.propOriginIdx = ex.y * floor.width + ex.x;
      this.placeProp('explorer', `${ex.x},${ex.y}`, () => {
        const fig = createWoundedExplorerFigure();
        fig.position.set(ex.x, 0.02, ex.y);
        return fig;
      });
    }

    // Rescue-quest prisoner, shackled until freed (polish plan phase 4)
    const q = floor.questNpc;
    if (q && q.prisonerX !== undefined && q.prisonerY !== undefined && !q.prisonerFreed) {
      const px = q.prisonerX;
      const py = q.prisonerY;
      if (floor.tiles[py * floor.width + px]?.visible) {
        this.propOriginIdx = py * floor.width + px;
        this.placeProp('prisoner', `${px},${py}`, () => {
          const m = createPrisonerFigure();
          m.position.set(px, 0.02, py);
          return m;
        });
      }
    }

    // Anything not seen this pass is gone (picked up, burnt, opened elsewhere)
    for (const [key, entry] of this.propMap) {
      if (this.propSeen.has(key)) continue;
      const observedTile = floor.tiles[entry.idx];
      const ephemeral = key.startsWith('fire:') || key.startsWith('gas:') || key.startsWith('draft:');
      if (!ephemeral && observedTile?.explored && !observedTile.visible) continue;
      // a fire that went out in sight dies down (embers, smoke) instead of vanishing; the animation removes it after
      const life = entry.obj.userData.fireLife as FireLife | undefined;
      if (life && observedTile?.visible && life.outAge < AFTERGLOW_SEC) {
        extinguish(life);
        this.propSeen.add(key);
        continue;
      }
      this.propsGroup.remove(entry.obj);
      disposeObject(entry.obj);
      this.propMap.delete(key);
      this.propStats.removed++;
    }
  }


  /** An additive pool of light lying on the floor (a spell's glow, the level-up's warmth); caller owns it. */
  private floorGlow(x: number, z: number, colorHex: number, radius: number, opacity: number): THREE.Mesh {
    const m = sigilDecal('glow', colorHex, radius, opacity);
    const mat = m.material as THREE.MeshBasicMaterial;
    mat.blending = THREE.AdditiveBlending;
    mat.depthWrite = false;
    m.rotation.x = -Math.PI / 2;
    m.position.set(x, 0.035, z);
    m.renderOrder = 3;
    this.fxGroup.add(m);
    return m;
  }

  /** A turning rune circle on the floor that spreads and fades (level-up). */
  private spawnRune(x: number, z: number, colorHex: number, radius: number, life: number, spin: number, grow: [number, number], peak: number): void {
    const m = sigilDecal('rune', colorHex, radius, 0);
    const mat = m.material as THREE.MeshBasicMaterial;
    mat.blending = THREE.AdditiveBlending;
    m.rotation.x = -Math.PI / 2;
    m.position.set(x, 0.05, z);
    m.renderOrder = 4;
    this.fxGroup.add(m);
    this.transientFx.push({ mesh: m, age: 0, life, kind: 'rune', spin, grow, peak });
  }

  private spawnShockwaveRing(x: number, y: number, colorHex: number, life = 0.45): void {
    this.waterImpact(x, y, 0.9);
    const ring = new THREE.Mesh(
      new THREE.RingGeometry(0.18, 0.34, 24),
      new THREE.MeshBasicMaterial({ color: colorHex, side: THREE.DoubleSide, forceSinglePass: true, transparent: true, opacity: 0.85, depthWrite: false })
    );
    ring.rotation.x = -Math.PI / 2;
    ring.position.set(x, 0.08, y);
    this.fxGroup.add(ring);
    this.transientFx.push({ mesh: ring, age: 0, life, kind: 'ring' });
  }

  /** Screen pan -1..1 of a world point, for positional ambience. */
  private panOf(x: number, z: number): number {
    this.tmpV3.set(x, 0.3, z).project(this.viewCam);
    return Math.max(-1, Math.min(1, this.tmpV3.x));
  }

  /** The preset of the pool under a point this viewer can see, or null off the water. */
  private onWater(x: number, z: number): WaterPreset | null {
    const floor = this.engine.getFloor();
    const tx = Math.round(x), tz = Math.round(z);
    if (tx < 0 || tz < 0 || tx >= floor.width || tz >= floor.height) return null;
    const idx = tz * floor.width + tx, cell = floor.tiles[idx];
    if (!cell?.visible || cell.type !== TileType.Water) return null;
    return WATER_PRESETS[WATER_PRESET_IDS[this.waterPresets[idx]] ?? 'sewer'];
  }

  /** One footfall in water: a ring that leans the way the body moves, and droplets kicked ahead of it. */
  private wadeFx(vis: ActorVisual, x: number, z: number, mvx: number, mvz: number, entering: boolean): void {
    const water = this.onWater(x, z);
    if (!water) return;
    const hover = vis.root.userData.gait === 'hover';
    const mat = bodyMaterial(vis.kind ?? '');
    const mass = Math.max(0.6, Math.min(2, vis.baseScale)) * (mat === 'stone' || mat === 'metal' ? 1.4 : 1);
    const heavy = mass >= 1.3;
    const l = Math.hypot(mvx, mvz) || 1;
    const side = (vis.root.userData.waterFoot = ((vis.root.userData.waterFoot as number | undefined) ?? 1) * -1);
    // left foot, right foot
    this.waterRings.add(x - (mvz / l) * 0.09 * side, z + (mvx / l) * 0.09 * side, (hover ? 0.12 : 0.34 * mass) * (entering ? 1.5 : 1), mvx, mvz);
    if (hover || this.particleQuality === 'low') return;
    emitEffect(this.pool, 'water', { x, y: WATER_LEVEL, z, dx: (mvx / l) * 0.7, dz: (mvz / l) * 0.7, color: water.splash, intensity: (entering ? 0.8 : 0.4) * mass, scale: 0.5 + 0.12 * mass });
    if (heavy && vis !== this.heroVisual) this.splashCue(x, z, entering ? 0.7 : 0.45);
  }

  private lastSplash = { x: 0, z: 0, at: -1 };
  /** Something struck or fell into water: a ring and a splash by its weight. Several cues for one blow count once. */
  private waterImpact(x: number, z: number, strength: number, dirX = 0, dirZ = 0): void {
    const water = this.onWater(x, z);
    if (!water || this.reduceMotion) return;
    const last = this.lastSplash;
    if (this.elapsed - last.at < 0.12 && Math.hypot(last.x - x, last.z - z) < 0.6) return;
    this.lastSplash = { x, z, at: this.elapsed };
    this.waterRings.add(x, z, strength, dirX, dirZ);
    const l = Math.hypot(dirX, dirZ) || 1;
    if (this.combatParticles) emitEffect(this.pool, 'water', { x, y: WATER_LEVEL, z, dx: (dirX / l) * 0.5, dz: (dirZ / l) * 0.5, color: water.splash, intensity: (0.5 + strength) * this.combatParticleIntensity * (this.particleQuality === 'low' ? 0.5 : 1), scale: 0.6 + strength * 0.5 });
    this.splashCue(x, z, Math.min(1, strength));
  }

  private splashCue(x: number, z: number, weight: number): void {
    const h = this.heroVisual.root.position;
    const near = 1 - Math.hypot(x - h.x, z - h.z) / 10;
    if (near > 0) this.callbacks.onAmbientCue?.('splash', this.panOf(x, z), weight * near);
  }

  private ripple(x: number, z: number, max: number, y = 0.012): void {
    if (!visibleEffectFootprint(this.engine.getFloor(), x, z, 0.03)) return;
    let rp = this.ripples.find((r) => !r.mesh.visible);
    if (!rp) {
      if (this.ripples.length >= 12) return;
      const geo = new THREE.RingGeometry(0.82, 1, 28);
      geo.rotateX(-Math.PI / 2);
      const mat = new THREE.MeshBasicMaterial({ color: 0xcfe4ee, transparent: true, opacity: 0, depthWrite: false });
      const mesh = new THREE.Mesh(geo, mat);
      mesh.renderOrder = 3;
      this.scene.add(mesh);
      rp = { mesh, age: 0, life: 1, max };
      this.ripples.push(rp);
    }
    rp.mesh.position.set(x, y, z);
    rp.mesh.scale.setScalar(0.02);
    rp.mesh.visible = true;
    rp.age = 0;
    rp.life = 0.9 + max * 0.6;
    rp.max = max;
  }

  /**
   * Cosmetic life in the rooms the hero can see. Purely visual: it reads the floor and never touches game state, so
   * it can't affect movement, bots or turns. Off on Low graphics and with reduced motion (rings still finish).
   */
  private updateAmbientLife(dt: number, floor: DungeonFloor, hero: THREE.Vector3): void {
    for (const rp of this.ripples) {
      if (!rp.mesh.visible) continue;
      const x = Math.round(rp.mesh.position.x), z = Math.round(rp.mesh.position.z);
      if (x < 0 || z < 0 || x >= floor.width || z >= floor.height || !floor.tiles[z * floor.width + x]?.visible) {
        rp.mesh.visible = false;
        continue;
      }
      rp.age += dt;
      const k = rp.age / rp.life;
      if (k >= 1) {
        rp.mesh.visible = false;
        continue;
      }
      const ease = 1 - (1 - k) * (1 - k);
      const radius = 0.03 + ease * rp.max;
      if (!visibleEffectFootprint(floor, rp.mesh.position.x, rp.mesh.position.z, radius)) {
        rp.mesh.visible = false;
        continue;
      }
      rp.mesh.scale.setScalar(radius);
      (rp.mesh.material as THREE.MeshBasicMaterial).opacity = 0.42 * (1 - k) * (1 - k);
    }

    // the soundscape's picture of the surroundings
    this.ambientTimer -= dt;
    if (this.ambientTimer <= 0 && this.callbacks.onAmbientField) {
      this.ambientTimer = 0.4;
      let best = Infinity;
      let bx = hero.x;
      let bz = hero.z;
      for (const t of this.torchLights) {
        if (!t.flame.visible) continue;
        const d = Math.hypot(t.x - hero.x, t.y - hero.z);
        if (d < best) {
          best = d;
          bx = t.x;
          bz = t.y;
        }
      }
      for (const g of this.themeGlows) {
        if (g.flick < 0.9 || g.size < 1) continue; // lit braziers crackle; candles are silent
        if (!floor.tiles[g.idx]?.visible) continue;
        const d = Math.hypot(g.x - hero.x, g.z - hero.z);
        if (d < best) {
          best = d;
          bx = g.x;
          bz = g.z;
        }
      }
      let water = 0;
      for (const w of this.waterCoords) {
        if (Math.abs(w.x - hero.x) > 5 || Math.abs(w.y - hero.z) > 5) continue;
        if (floor.tiles[w.idx].visible) water++;
      }
      const hx = Math.round(hero.x);
      const hz = Math.round(hero.z);
      const cell = floor.tiles[hz * floor.width + hx];
      const room = cell && cell.roomId >= 0 ? floor.rooms.find((r) => r.id === cell.roomId) : undefined;
      // a found landmark within hearing (never one still unseen: sound must not give a place away)
      const lm = floor.landmark;
      let lmSound: string | undefined;
      let lmNear = 0;
      let lmPan = 0;
      if (lm?.found) {
        const lx = lm.x + (lm.w - 1) / 2;
        const lz = lm.y + (lm.h - 1) / 2;
        const d = Math.hypot(lx - hero.x, lz - hero.z);
        if (d < 10) {
          lmSound = landmarkDef(lm.id)?.sound;
          lmNear = Math.max(0, 1 - d / 10);
          lmPan = this.panOf(lx, lz);
        }
      }
      this.callbacks.onAmbientField({
        landmark: lmSound,
        landmarkNear: lmNear,
        landmarkPan: lmPan,
        torch: best === Infinity ? 0 : Math.max(0, 1 - best / 7),
        torchPan: best === Infinity ? 0 : this.panOf(bx, bz),
        water: Math.min(1, water / 10),
        theme: room ? (this.roomThemes.get(room.id) ?? 'plain') : 'plain',
        space: room ? Math.min(1, (room.w * room.h) / 70) : 0.1,
      });
    }

    // drops land: a ring on water or a puddle, and a soft plink from where it fell
    for (let i = this.pendingDrips.length - 1; i >= 0; i--) {
      const d = this.pendingDrips[i];
      if (this.elapsed < d.at) continue;
      this.pendingDrips.splice(i, 1);
      const dx = Math.round(d.x), dz = Math.round(d.z);
      const dripCell = dx >= 0 && dz >= 0 && dx < floor.width && dz < floor.height ? floor.tiles[dz * floor.width + dx] : undefined;
      if (dripCell?.visible) {
        const pool = this.onWater(d.x, d.z);
        if (pool) this.waterRings.add(d.x, d.z, 0.2);
        else this.ripple(d.x, d.z, 0.22);
        emitEffect(this.pool, 'water', { x: d.x, y: pool ? WATER_LEVEL : 0, z: d.z, color: pool?.splash, intensity: 0.25, scale: 0.45 });
      }
      const dist = Math.hypot(d.x - hero.x, d.z - hero.z);
      if (dist < 9) this.callbacks.onAmbientCue?.('drip', this.panOf(d.x, d.z), 1 - dist / 9);
    }

    if (!this.atmosphereEnabled || this.particleQuality === 'low' || this.reduceMotion) return;

    // #65: Volumetric dust motes in shaft-lit rooms and rising ash embers in volcanic Halls
    const moteBudget = ambientMoteBudget(this.particleQuality, isMobileGpu());
    this.moteSpawnAccum += dt;
    if (this.moteSpawnAccum >= 0.35) {
      this.moteSpawnAccum = 0;
      const hx = Math.round(hero.x);
      const hz = Math.round(hero.z);
      const hCell = hx >= 0 && hz >= 0 && hx < floor.width && hz < floor.height ? floor.tiles[hz * floor.width + hx] : undefined;
      const hTheme = hCell && hCell.roomId >= 0 ? this.roomThemes.get(hCell.roomId) : undefined;
      if (this.builtRegion === 'halls' && moteBudget.ashEmbers > 0) {
        const count = Math.max(1, Math.round(moteBudget.ashEmbers / 14));
        for (let i = 0; i < count; i++) {
          const ox = hero.x + (Math.random() - 0.5) * 9;
          const oz = hero.z + (Math.random() - 0.5) * 9;
          const tx = Math.round(ox), tz = Math.round(oz);
          const tc = tx >= 0 && tz >= 0 && tx < floor.width && tz < floor.height ? floor.tiles[tz * floor.width + tx] : undefined;
          if (!tc?.visible || tc.type === TileType.Wall || tc.type === TileType.Chasm) continue;
          const isAsh = i % 2 === 0;
          this.pool.emit(ox, 0.12 + Math.random() * 0.4, oz, (Math.random() - 0.5) * 0.18, 0.45 + Math.random() * 0.4, (Math.random() - 0.5) * 0.18, isAsh ? 0x78716c : 0xf97316, isAsh ? 0.045 : 0.036, 1.8 + Math.random() * 0.8, -0.18, { shape: 'soft', turbulence: 0.22, opacity: isAsh ? 0.42 : 0.72 });
        }
      } else if (moteBudget.dustMotes > 0 && (hTheme === 'collapsed' || hTheme === 'shrine' || this.builtRegion === 'prison' || this.builtRegion === 'metropolis')) {
        const count = Math.max(1, Math.round(moteBudget.dustMotes / 12));
        for (let i = 0; i < count; i++) {
          const ox = hero.x + (Math.random() - 0.5) * 7.5;
          const oz = hero.z + (Math.random() - 0.5) * 7.5;
          const tx = Math.round(ox), tz = Math.round(oz);
          const tc = tx >= 0 && tz >= 0 && tx < floor.width && tz < floor.height ? floor.tiles[tz * floor.width + tx] : undefined;
          if (!tc?.visible || tc.type === TileType.Wall || tc.type === TileType.Chasm) continue;
          this.pool.emit(ox, 0.45 + Math.random() * 1.15, oz, (Math.random() - 0.5) * 0.06, 0.04 + Math.random() * 0.06, (Math.random() - 0.5) * 0.06, 0xfef3c7, 0.032, 2.4 + Math.random() * 1.0, 0, { shape: 'soft', turbulence: 0.15, opacity: 0.3 });
        }
      }
    }
    for (const e of this.themeEmitters) {
      e.next -= dt;
      if (e.next > 0) continue;
      if (!floor.tiles[e.idx]?.visible) {
        e.next = 0.6 + Math.random();
        continue;
      }
      switch (e.kind) {
        case 'drip': {
          const g = 9;
          const fall = Math.sqrt((2 * Math.max(0.1, e.y - 0.02)) / g);
          this.pool.emit(e.x, e.y, e.z, 0, 0, 0, e.color, 0.032, fall + 0.02, g);
          this.pendingDrips.push({ x: e.x, z: e.z, at: this.elapsed + fall });
          e.next = 1.6 + Math.random() * 3.6;
          break;
        }
        case 'dust': {
          // a sift of grit from the broken vault, drifting down slowly
          const n = 4 + Math.floor(Math.random() * 4);
          for (let k = 0; k < n; k++) {
            this.pool.emit(e.x + (Math.random() - 0.5) * 0.4, e.y + Math.random() * 0.2, e.z + (Math.random() - 0.5) * 0.4, (Math.random() - 0.5) * 0.06, -0.15, (Math.random() - 0.5) * 0.06, e.color, 0.03 + Math.random() * 0.02, 1.6 + Math.random() * 0.8, 0.25);
          }
          e.next = 3.5 + Math.random() * 6;
          break;
        }
        case 'magic': {
          const a = Math.random() * 6.28;
          this.pool.emit(e.x + Math.cos(a) * 0.18, e.y - 0.2, e.z + Math.sin(a) * 0.18, -Math.cos(a) * 0.03, 0.16 + Math.random() * 0.08, -Math.sin(a) * 0.03, e.color, 0.04, 2.4, -0.03);
          e.next = 0.4 + Math.random() * 0.4;
          break;
        }
        case 'ember': {
          this.pool.emit(e.x + (Math.random() - 0.5) * 0.12, e.y, e.z + (Math.random() - 0.5) * 0.12, (Math.random() - 0.5) * 0.12, 0.45 + Math.random() * 0.35, (Math.random() - 0.5) * 0.12, e.color, 0.03, 1 + Math.random() * 0.5, -0.15);
          e.next = 0.22 + Math.random() * 0.4;
          break;
        }
      }
    }

    // open water stirs by its nature: drops fall from the vault into it, gas comes up through the silt
    this.rippleTimer -= dt;
    if (this.rippleTimer <= 0 && this.waterCoords.length > 0) {
      this.rippleTimer = 0.4 + Math.random() * 0.5;
      for (let tries = 0; tries < 6; tries++) {
        const w = this.waterCoords[Math.floor(Math.random() * this.waterCoords.length)];
        if (Math.abs(w.x - hero.x) > 7 || Math.abs(w.y - hero.z) > 7) continue;
        const x = w.x + (Math.random() - 0.5) * 0.7, z = w.y + (Math.random() - 0.5) * 0.7;
        const water = this.onWater(x, z);
        if (!water) continue;
        const roll = Math.random();
        if (roll < water.drips * 0.65) {
          const y = 1.7 + Math.random() * 0.4, fall = Math.sqrt((2 * (y - WATER_LEVEL)) / 9);
          this.pool.emit(x, y, z, 0, 0, 0, water.splash, 0.03, fall + 0.02, 9);
          this.pendingDrips.push({ x, z, at: this.elapsed + fall });
        } else if (roll > 1 - water.bubbles * 0.65) {
          for (let b = 0; b < 2; b++) this.waterRings.add(x + (Math.random() - 0.5) * 0.12, z + (Math.random() - 0.5) * 0.12, 0.07 + Math.random() * 0.06);
          if (Math.random() < 0.25) this.callbacks.onAmbientCue?.('bubble', this.panOf(x, z), 0.6 * Math.max(0, 1 - Math.hypot(x - hero.x, z - hero.z) / 9));
        }
        break;
      }
    }

    // lava breathes a few sparks and now and then a wisp of smoke: small, sparse and rising away from the floor,
    // so they never sit over a character, an item or the path (none on Low or without atmosphere)
    this.lavaEmberTimer -= dt;
    if (this.lavaEmberTimer <= 0 && this.lavaCoords.length > 0 && this.atmosphereEnabled) {
      this.lavaEmberTimer = (this.particleQuality === 'medium' ? 0.5 : 0.26) * (0.6 + Math.random() * 0.8);
      for (let tries = 0; tries < 6; tries++) {
        const l = this.lavaCoords[Math.floor(Math.random() * this.lavaCoords.length)];
        if (Math.abs(l.x - hero.x) > 7 || Math.abs(l.y - hero.z) > 7 || !floor.tiles[l.idx].visible) continue;
        const x = l.x + (Math.random() - 0.5) * 0.8, z = l.y + (Math.random() - 0.5) * 0.8;
        if (Math.random() < 0.82) {
          const col = Math.random() < 0.7 ? 0xffb04a : 0xffe0a0;
          this.pool.emit(x, 0.02, z, (Math.random() - 0.5) * 0.1, 0.4 + Math.random() * 0.45, (Math.random() - 0.5) * 0.1, col, 0.022 + Math.random() * 0.012, 1.4 + Math.random() * 1.0, -0.12, { turbulence: 0.22, shape: 'spark', opacity: 0.85 });
        } else {
          this.pool.emit(x, 0.15, z, (Math.random() - 0.5) * 0.05, 0.22 + Math.random() * 0.12, (Math.random() - 0.5) * 0.05, 0x2b2623, 0.2, 2.6 + Math.random(), -0.02, { turbulence: 0.12, sizeCurve: 'expand', opacity: 0.16 });
        }
        break;
      }
    }
  }

  private ensureRegionParticles(): void {
    const desired = !this.atmosphereEnabled || this.particleQuality === 'low' ? 0 : this.particleQuality === 'medium' ? 10 : 18;
    if (this.regionParticles.length === desired && this.regionMote.region === this.builtRegion) return;
    for (const rp of this.regionParticles) this.pool.setStatic(rp.slot, 0, 0, 0, 0, 0, 0);
    this.regionParticles = [];
    // Dust hanging in the torchlight, not glowing confetti: muted, small and faint (the bright motes read as
    // floating light patches). Caves keep a pale spore, the Gilded halls a gold dust, the Sanctum falling ash.
    const regionCol: Record<RegionId, number> = {
      sewers: 0xb4bcb0,
      prison: 0xc4c2ba,
      caves: 0xb0d8d4,
      metropolis: 0xe2cc94,
      halls: 0x9a948e,
    };
    const lateEmber = this.builtDepth >= 21 ? 0xd98a64 : this.builtDepth >= 18 ? 0xe0b47c : undefined;
    this.regionMote = {
      region: this.builtRegion,
      color: lateEmber ?? (regionCol[this.builtRegion] ?? 0xc4c2ba),
      size: 0.034,
      alpha: this.builtRegion === 'halls' ? 0.28 + Math.min(0.12, Math.max(0, this.builtDepth - 20) * 0.03) : this.builtRegion === 'metropolis' ? 0.26 : 0.18,
    };
    for (let i = 0; i < desired; i++) {
      this.regionParticles.push({
        slot: 18 + i,
        offX: (Math.random() - 0.5) * 10,
        offZ: (Math.random() - 0.5) * 10,
        y: 0.25 + Math.random() * 1.4,
        speed: 0.28 + Math.random() * 0.45,
        phase: Math.random() * 6.28,
      });
    }
  }

  private syncEntities(snap: boolean): void {
    const floor = this.engine.getFloor();
    const hero = this.engine.state.hero;

    // Rebuild hero 3D model whenever equipped weapon/armor/tier/level/shield/lantern/cloak changes (#2580 item 7, #66)
    const gearFlags = deriveHeroGearFlags(hero);
    if (this.heroCloak) gearFlags.hasCloak = true;
    const visEquip = hero.equipment;
    const equipSig = `${hero.heroClass}|${visEquip.weapon?.templateId ?? ''}:${hero.equipment.weapon?.level ?? 0}:${hero.equipment.weapon?.enchant ?? ''}|${visEquip.armor?.templateId ?? ''}:${hero.equipment.armor?.tier ?? 1}:${hero.equipment.armor?.level ?? 0}|${gearFlags.hasShield ? 1 : 0}:${gearFlags.hasHelm ? 1 : 0}:${gearFlags.hasCloak ? 1 : 0}:${gearFlags.hasLantern ? 1 : 0}:${gearFlags.lanternLit ? 1 : 0}|${this.heroCloak ?? ''}|${smallGearSig(visEquip)}`;
    if (equipSig !== this.heroEquipSig) {
      this.heroEquipSig = equipSig;
      const oldPos = this.heroVisual.root.position.clone();
      const oldRotY = this.heroVisual.body.rotation.y;
      this.actorsGroup.remove(this.heroVisual.root);
      disposeObject(this.heroVisual.root);
      this.heroVisual = createHeroModel(hero.heroClass, visEquip, 0x38bdf8, gearFlags);
      if (this.heroCloak) {
        const hex = this.heroCloak;
        // these meshes own their material (models.ts), so nothing shared changes colour
        this.heroVisual.root.traverse((o) => {
          if (o.name === 'heroCape' || o.name === 'equippedCloak') ((o as THREE.Mesh).material as THREE.MeshStandardMaterial).color.set(hex);
        });
      }
      this.heroVisual.root.position.copy(oldPos);
      this.heroVisual.body.rotation.y = oldRotY;
      this.actorsGroup.add(this.heroVisual.root);
    }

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

    updateStatusMarks(this.heroVisual.root, hero.statuses);

    // Hero status halo ring
    if (this.heroVisual.statusRing) {
      const heroStatusCol = this.getPrimaryStatusColor(hero.statuses);
      this.heroVisual.statusRing.visible = heroStatusCol !== null;
      if (heroStatusCol !== null) {
        (this.heroVisual.statusRing.material as THREE.MeshBasicMaterial).color.setHex(heroStatusCol);
      }
    }

    // Enemies
    if (this.knownDepth !== floor.depth) this.knownFoes = new Set(floor.enemies.map((e) => e.id));
    this.knownDepth = floor.depth;
    const activeIds = new Set<string>();
    const wereUnseen = [...this.unseenFoes.keys()];
    this.unseenFoes.clear();
    for (const e of floor.enemies) {
      if (e.hp <= 0) continue;
      activeIds.add(e.id);
      const cell = floor.tiles[e.y * floor.width + e.x];
      let pos = this.actorPositions.get(e.id);
      let summoned = false;
      if (!pos) {
        this.actorPositions.set(e.id, (pos = { curX: e.x, curZ: e.y, targetX: e.x, targetZ: e.y }));
        // one that was not on this floor a moment ago was summoned: base first, then the rest of it
        summoned = !this.knownFoes.has(e.id) && visibleEffectTile(floor, e.x, e.y);
        this.knownFoes.add(e.id);
      }
      let vis = this.enemyVisuals.get(e.id);
      if (snap || (!vis && !cell?.visible)) {
        pos.curX = e.x;
        pos.curZ = e.y;
      }
      pos.targetX = e.x;
      pos.targetZ = e.y;
      if (!vis) {
        // nobody sees it yet: it gets its model when somebody does
        if (!cell?.visible) {
          this.unseenFoes.set(e.id, e);
          continue;
        }
        vis = this.addEnemyVisual(e);
        if (summoned) {
          vis.rise = 0;
          this.jumpFx(e.x, e.y, true);
        }
      } else if (snap) {
        vis.root.position.set(e.x, 0, e.y);
      }

      vis.root.visible = Boolean(cell?.visible);
      if (vis.wardenAura) vis.wardenAura.visible = !e.isAlly;
      // Shield-bearers turn their model with their shield, not just with their steps (#2585)
      vis.root.userData.facing = e.facingX !== undefined || e.facingY !== undefined ? { x: e.facingX ?? 0, y: e.facingY ?? 0 } : null;

      // Update HP bar
      if (vis.hpBarBg && vis.hpBarFill) {
        const ratio = Math.max(0.01, e.hp / e.maxHp);
        const look = enemyBarLook(e);
        vis.hpBarBg.visible = look.visible;
        (vis.hpBarFill.material as THREE.MeshBasicMaterial).color.setHex(look.color);
        vis.hpBarFill.scale.x = ratio;
        vis.hpBarFill.position.x = -(1 - ratio) * 0.29;
      }

      // Multi-stage bosses: grow a little with each stage, gather shards, and wear the ward between stages
      if (e.isBoss && vis.stageWard && vis.stageShards) {
        const stage = e.bossPhase ?? 1;
        vis.baseScale = e.scale * (1 + (stage - 1) * 0.07);
        vis.stageWard.visible = Boolean(e.stageWard);
        vis.stageShards.children.forEach((s, i) => (s.visible = i < (stage - 1) * 2));
      }

      if (e.isBoss && vis.aspect) this.bossMood.set(e.id, bossConditions(floor, e).map((k) => k.id));

      // Boss telegraph ring
      if (vis.telegraphRing) {
        vis.telegraphRing.visible = e.pumpedUp > 0;
        const mat = vis.telegraphRing.material as THREE.MeshBasicMaterial;
        mat.color.setHex(e.pumpedUp >= 2 ? 0xef4444 : 0x39ff14);
      }

      updateStatusMarks(vis.root, e.statuses);
      vis.root.userData.mood = moodFor(e);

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

      // Intent pip: what this foe does next (melee, shot, charge, pull, open to a counter, staggered, fleeing)
      const intent = cell?.visible && this.engine.state.status === 'playing' ? getEnemyIntent(e, floor, this.engine.state.hero).kind : null;
      vis.ready = intent ? readiness(intent) : 0;
      vis.aims = intent === 'ranged' || intent === 'pull';
      if (vis.intentSprite) {
        const kind = this.intentPips && intent ? pipKindFor(intent) : null;
        vis.intentSprite.visible = kind !== null;
        if (kind) {
          const mat = vis.intentSprite.material as THREE.SpriteMaterial;
          const tex = getIntentPipTexture(kind);
          if (mat.map !== tex) {
            mat.map = tex;
            mat.needsUpdate = true;
          }
        }
      }

      // Corrupted Ally ring (#2580 item 2)
      if (vis.allyRing) {
        vis.allyRing.visible = Boolean(e.isAlly);
      }
    }

    for (const id of wereUnseen) if (!activeIds.has(id) && !this.enemyVisuals.has(id)) this.actorPositions.delete(id);

    // Gone from the floor: keep the model a moment for its death event (which may still be on its way, or waiting
    // for the killing blow to land on screen); the loop drops it if no death comes
    for (const [id, vis] of this.enemyVisuals.entries()) {
      if (!activeIds.has(id)) {
        if (snap) {
          this.dropEnemyVisual(id, vis);
          continue;
        }
        if (vis.root.userData.goneAt === undefined) vis.root.userData.goneAt = performance.now();
        // no rings or marks on a foe that has left the floor (it lingered with its elite ring and "!" in bot watch)
        for (const part of [vis.hpBarBg, vis.statusRing, vis.sleepSprite, vis.telegraphRing, vis.alertSprite, vis.intentSprite, vis.windupOrb, vis.eliteRing, vis.allyRing]) {
          if (part) part.visible = false;
        }
        vis.alertTimer = 0;
      } else if (vis.root.userData.goneAt !== undefined) {
        delete vis.root.userData.goneAt;
      }
    }

    this.syncEnemyTelegraphs();
    this.lastHoverSig = '';
    if (this.targeting) {
      this.refreshTargeting();
      this.aimKey = '';
      if (this.hoverTile) this.showHover(this.hoverTile);
    } else if (this.byTouch) {
      // a finger can't point without acting, so the mark comes by itself
      const h = this.engine.state.hero;
      this.updateKickSpot(this.nearestThreat(h.x, h.y, 2) ?? h);
    }
  }

  /** What makes each guardian on the floor weak or strong now (bossConditions), for its aspect. */
  private bossMood = new Map<string, string[]>();

  private addEnemyVisual(e: Enemy): ActorVisual {
    const vis = createEnemyModel(e);
    const pos = this.actorPositions.get(e.id);
    vis.root.position.set(pos?.curX ?? e.x, 0, pos?.curZ ?? e.y);
    this.actorsGroup.add(vis.root);
    this.enemyVisuals.set(e.id, vis);
    this.unseenFoes.delete(e.id);
    return vis;
  }

  /** A creature's model; made now if it had none, for one that is about to come into sight. */
  private expectEnemy(id: string): ActorVisual | undefined {
    const e = this.unseenFoes.get(id);
    if (!e) return this.enemyVisuals.get(id);
    const vis = this.addEnemyVisual(e);
    vis.root.visible = false;
    return vis;
  }

  /**
   * Sculpt the nearest kind of creature this floor still hides, if any. On arrival only those in sight are made: all of
   * a floor's creatures at once took a third of a second.
   */
  private sculptAhead(): boolean {
    const hero = this.engine.state.hero;
    let next: Enemy | undefined;
    let best = Infinity;
    for (const e of this.unseenFoes.values()) {
      const far = Math.max(Math.abs(e.x - hero.x), Math.abs(e.y - hero.y));
      if (far < best && !foeShapeReady(e)) {
        best = far;
        next = e;
      }
    }
    if (next) prepareFoeShape(next);
    return Boolean(next);
  }

  /** Get something ready for later, if nothing has happened for a moment and nothing is waiting to be shown. */
  private prepareAhead(now: number): void {
    if (now - this.lastEventAt < 200 || now - this.lastPreparedAt < 90 || this.propsLate || this.contextLost) return;
    if (!this.sculptAhead() && !this.callbacks.onQuiet?.() && !this.shaderWarmup.done) {
      this.shaderWarmup.step(this.scene, this.viewCam, this.postEnabled ? this.composerTarget : null);
    }
    this.lastPreparedAt = performance.now();
  }

  private dropEnemyVisual(id: string, vis: ActorVisual): void {
    this.actorsGroup.remove(vis.root);
    disposeObject(vis.root);
    this.enemyVisuals.delete(id);
    this.actorPositions.delete(id);
  }

  /** Multi-stage bosses: a line on the floor from each visible ward source to the boss it protects. */
  private addWardTethers(floor: DungeonFloor): void {
    for (const src of floor.enemies) {
      if (!src.wardFor || src.hp <= 0) continue;
      const boss = floor.enemies.find((e) => e.id === src.wardFor && e.hp > 0);
      if (!boss || !floor.tiles[src.y * floor.width + src.x]?.visible || !floor.tiles[boss.y * floor.width + boss.x]?.visible) continue;
      const dx = boss.x - src.x;
      const dz = boss.y - src.y;
      const tether = new THREE.Mesh(
        new THREE.PlaneGeometry(Math.hypot(dx, dz), 0.07).rotateX(-Math.PI / 2),
        new THREE.MeshBasicMaterial({ color: new THREE.Color(boss.accentColor), transparent: true, opacity: 0.6, depthWrite: false })
      );
      tether.position.set((src.x + boss.x) / 2, 0.075, (src.y + boss.y) / 2);
      tether.rotation.y = -Math.atan2(dz, dx);
      this.telegraphGroup.add(tether);
    }
  }

  /**
   * The edge of a guardian's marked ground, drawn as one line round the whole area: thin amber while it winds up, thick
   * red when it lands next. Unlit, so it reads the same in the dark. One draw call.
   */
  private outlineGuardianMarks(floor: DungeonFloor, tiles: { x: number; y: number; severity: string; sourceEnemyId: string }[]): void {
    const boss = floor.enemies.find((e) => e.isBoss && e.hp > 0 && e.windup?.turns);
    if (!boss) return;
    const mine = tiles.filter((t) => t.sourceEnemyId === boss.id);
    const has = new Set(mine.map((t) => t.y * floor.width + t.x));
    const edges: { x: number; z: number; across: boolean }[] = [];
    for (const t of mine) {
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        if (!has.has((t.y + dy) * floor.width + t.x + dx)) edges.push({ x: t.x + dx * 0.48, z: t.y + dy * 0.48, across: dy !== 0 });
      }
    }
    if (!edges.length) return;
    const now = mine.some((t) => t.severity === 'critical');
    const calls = boss.windup?.pose === 'command'; // graves: nothing strikes there
    const line = new THREE.InstancedMesh(
      new THREE.PlaneGeometry(1, now ? 0.13 : 0.06).rotateX(-Math.PI / 2),
      new THREE.MeshBasicMaterial({ color: calls ? 0xc4b5fd : now ? 0xff4d3d : 0xffb347, transparent: true, opacity: now ? 0.95 : 0.8, depthWrite: false, toneMapped: false }),
      edges.length
    );
    const m = new THREE.Matrix4();
    const turn = new THREE.Matrix4().makeRotationY(Math.PI / 2);
    edges.forEach((e, i) => {
      m.identity();
      if (!e.across) m.copy(turn);
      m.setPosition(e.x, 0.05, e.z);
      line.setMatrixAt(i, m);
    });
    line.renderOrder = 3;
    line.frustumCulled = false;
    this.telegraphGroup.add(line);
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
    for (const vis of this.enemyVisuals.values()) {
      // threat tiles keep one foe each, so every foe about to strike or shoot is set from its own intent
      vis.windupKind = vis.aims ? 'ranged' : vis.ready ? 'melee' : 'none';
    }

    const playing = this.engine.state.status === 'playing';
    const floor = this.engine.getFloor();
    this.addWardTethers(floor);
    const tiles = playing ? computeEnemyTelegraphs(floor, this.engine.state.hero) : [];
    this.fadeBrokenMarks(floor, tiles);
    this.warnHero(tiles.find((t) => t.kind === 'aoe' && t.x === this.engine.state.hero.x && t.y === this.engine.state.hero.y)?.severity ?? null);
    if (tiles.length === 0) return;
    this.outlineGuardianMarks(floor, tiles);

    for (const t of tiles) {
      const srcVis = this.enemyVisuals.get(t.sourceEnemyId);
      if (srcVis) {
        if (t.severity === 'critical') srcVis.windupKind = 'critical';
        else if (t.kind === 'aoe' && srcVis.windupKind !== 'critical') srcVis.windupKind = 'aoe';
        else if (t.kind === 'ranged' && srcVis.windupKind === 'none') srcVis.windupKind = 'ranged';
        else if (t.kind === 'melee' && srcVis.windupKind === 'none') srcVis.windupKind = 'melee';
      }
      // ember-dark chiselled marks rather than bright squares: readable on stone, quiet at a glance
      const color =
        t.kind === 'aoe'
          ? t.severity === 'critical'
            ? 0xd9472e
            : 0xc0612f
          : t.kind === 'ranged'
            ? 0xc58a3a
            : 0xb5452f;
      const baseOpacity = t.severity === 'critical' ? 0.92 : t.kind === 'aoe' ? 0.78 : 0.68;
      const decalStyle = t.kind === 'ranged' ? 'hazard_rune' : 'hazard_cracked';
      const fill = tileMark(decalStyle, color, t.kind === 'ranged' ? 0.86 : 0.94, baseOpacity);
      fill.renderOrder = 2;
      fill.rotation.x = -Math.PI / 2;
      fill.position.set(t.x, 0.032, t.y);
      this.telegraphGroup.add(fill);
      this.telegraphMeshes.push({
        mesh: fill,
        baseOpacity,
        speed: t.severity === 'critical' ? 4.2 : 2.2,
        phase: (t.x * 0.7 + t.y * 0.9) % 6.28,
      });

      if (this.shapeCues) {
        // A pale glyph over the tint: ✕ melee, ○ ranged, ◇ area/critical
        const glyphMat = new THREE.MeshBasicMaterial({ color: 0xfff7ed, transparent: true, opacity: 0.85, depthWrite: false, side: THREE.DoubleSide, forceSinglePass: true });
        const glyphs: { geo: THREE.BufferGeometry; z: number }[] =
          t.kind === 'ranged'
            ? [{ geo: new THREE.RingGeometry(0.15, 0.21, 20), z: 0 }]
            : t.kind === 'melee'
              ? [
                  { geo: new THREE.PlaneGeometry(0.46, 0.065), z: Math.PI / 4 },
                  { geo: new THREE.PlaneGeometry(0.46, 0.065), z: -Math.PI / 4 },
                ]
              : [{ geo: new THREE.RingGeometry(0.12, 0.19, 4), z: 0 }];
        for (const g of glyphs) {
          const m = new THREE.Mesh(g.geo, glyphMat);
          m.rotation.x = -Math.PI / 2;
          m.rotation.z = g.z;
          m.position.set(t.x, 0.044, t.y);
          this.telegraphGroup.add(m);
        }
      }
    }
  }

  /** The foe's own "!!", over the hero while a blow is coming down on this tile. */
  private heroWarning: THREE.Sprite | null = null;

  /**
   * "Am I standing in it?" The hero's own body hides the mark underfoot, and people misread it (roadmap TW-104). So that
   * tile is filled as well as marked, and while the blow lands next turn the foe's badge stands over the hero too. Only
   * for what can be stepped out of: a neighbour's plain blow marks the tile as before.
   */
  private warnHero(severity: 'warning' | 'critical' | null): void {
    const on = severity === 'critical';
    if (on && !this.heroWarning) {
      this.heroWarning = new THREE.Sprite(new THREE.SpriteMaterial({ map: getIntentPipTexture('charge'), transparent: true, depthTest: false, toneMapped: false }));
      this.heroWarning.scale.set(0.46, 0.46, 1);
      this.heroWarning.renderOrder = 12;
    }
    if (this.heroWarning) {
      this.heroWarning.visible = on;
      if (on && this.heroWarning.parent !== this.heroVisual.root) this.heroVisual.root.add(this.heroWarning);
      this.heroWarning.position.set(0, 1.42, 0);
    }
    if (!severity) return;
    const h = this.engine.state.hero, baseOpacity = on ? 0.62 : 0.3;
    const fill = new THREE.Mesh(new THREE.PlaneGeometry(0.96, 0.96), new THREE.MeshBasicMaterial({ color: 0xff3b1f, transparent: true, opacity: baseOpacity, depthWrite: false, toneMapped: false }));
    fill.renderOrder = 2;
    fill.rotation.x = -Math.PI / 2;
    fill.position.set(h.x, 0.034, h.y);
    this.telegraphGroup.add(fill);
    this.telegraphMeshes.push({ mesh: fill, baseOpacity, speed: on ? 4.2 : 2.2, phase: (h.x * 0.7 + h.y * 0.9) % 6.28 });
  }

  private brews: { x: number; y: number; parts: number; color: number; age: number }[] = [];

  /** #2726: the pot rises a step with each ingredient, then flares once in the colour of what came out and settles. */
  private animateBrews(dt: number): void {
    for (let i = this.brews.length - 1; i >= 0; i--) {
      const b = this.brews[i];
      const was = b.age;
      b.age += dt * this.animSpeed;
      const floor = this.engine.getFloor();
      const liquid = this.propMap.get(`pot:${b.y * floor.width + b.x}`)?.obj.getObjectByName('potLiquid');
      const pour = 0.16 * b.parts;
      const done = b.age >= pour + 0.9;
      if (liquid) {
        const steps = Math.min(b.parts, Math.floor(b.age / 0.16) + 1);
        const settle = Math.max(0, Math.min(1, (b.age - pour - 0.35) / 0.5));
        liquid.position.y = done || this.reduceMotion ? 0 : (steps / b.parts) * 0.05 * (1 - settle);
        const mat = (liquid.children[0] as THREE.Mesh).material as THREE.MeshStandardMaterial;
        const tint = done ? 0 : Math.max(0, Math.min(1, (b.age - pour) / 0.12)) * (1 - settle);
        mat.color.setHex(POT_BREW.color).lerp(new THREE.Color(b.color), tint);
        mat.emissive.setHex(POT_BREW.emissive).lerp(new THREE.Color(b.color), tint * 0.8);
      }
      if (was < pour && b.age >= pour && floor.tiles[b.y * floor.width + b.x]?.visible) {
        if (this.combatParticles) for (let n = 0; n < 9; n++) this.pool.emit(b.x + (Math.random() - 0.5) * 0.3, 0.55, b.y + (Math.random() - 0.5) * 0.3, (Math.random() - 0.5) * 0.5, 0.9 + Math.random() * 0.6, (Math.random() - 0.5) * 0.5, b.color, 0.05, 0.6, 1.2, { shape: 'soft' });
        if (this.combatFlashes) this.lightPool.spawn(b.x, 0.8, b.y, b.color, 1.1, 2.6, 0.5);
      }
      if (done) this.brews.splice(i, 1);
    }
  }

  /** The area marks each foe had out at the last sync. */
  private markedBy = new Map<string, { x: number; y: number }[]>();

  /**
   * #2744: a blow that was marked and then broken (its owner staggered, stunned or killed) lets its marks go grey and
   * draw in to nothing. A blow that lands simply clears them, under its own impact.
   */
  private fadeBrokenMarks(floor: DungeonFloor, tiles: { x: number; y: number; kind: string; sourceEnemyId: string }[]): void {
    const now = new Map<string, { x: number; y: number }[]>();
    for (const t of tiles) if (t.kind === 'aoe') now.set(t.sourceEnemyId, [...(now.get(t.sourceEnemyId) ?? []), { x: t.x, y: t.y }]);
    for (const [id, marks] of this.markedBy) {
      if (now.has(id)) continue;
      const foe = floor.enemies.find((e) => e.id === id);
      const broken = !foe || foe.hp <= 0 || foe.statuses.some((s) => s.kind === 'paralysis' || s.kind === 'charm');
      if (!broken || this.reduceMotion) continue;
      for (const { x, y } of marks) {
        if (!floor.tiles[y * floor.width + x]?.visible) continue;
        const mark = tileMark('hazard_cracked', 0x8b93a1, 0.94, 0.6);
        mark.rotation.x = -Math.PI / 2;
        mark.position.set(x, 0.034, y);
        this.fxGroup.add(mark);
        this.transientFx.push({ mesh: mark, age: 0, life: 0.45, kind: 'rune', peak: 0.6, grow: [1, 0.35] });
      }
    }
    this.markedBy = now;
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
    // anything else is a boon (fed, regenerating...): a muted parchment tone, so harmful conditions stand out
    return 0xb9a77a;
  }

  /** Frame pacing, modal pause, idle throttling, and rolling perf-window stats (framePacer.ts). */
  private pacer = new FramePacer();
  /** Frames actually drawn and frames skipped while idle or modal-paused, for the perf panel. */
  public frameStats = this.pacer.frameStats;

  /**
   * Pause or resume GPU rendering behind full-screen modals (Backpack, Shop, Settings, Journal).
   * Resets perf-window telemetry and auto-quality cadence cleanly; resuming wakes immediately.
   */
  public setModalPaused(paused: boolean): void {
    const now = performance.now();
    const resumed = this.pacer.setModalPaused(paused, now);
    this.lastFrameBusy = false;
    if (resumed) {
      this.lastTime = now;
    }
  }

  public isModalPaused(): boolean {
    return this.pacer.isModalPaused();
  }

  public contextLost = false;
  private contextLostTimer = 0;
  private recoveryBanner = new ContextRecoveryBanner();
  private moteSpawnAccum = 0;
  private onContextLost = (e: Event): void => this.handleContextLost(e);
  private handleContextLost(e: Event): void {
    e.preventDefault();
    // A GPU crash has no stack trace: record what the view was doing. No GL calls here (the context is gone);
    // renderer.info, the scene graph and cached strings are CPU-side.
    try {
      const info = this.renderer.info;
      console.error('[torchworn] WebGL context lost', JSON.stringify({
        quality: this.gfxQuality, overrides: this.graphicsOverrides, gpu: this.gpuNameCached, elapsed: Math.round(this.elapsed),
        programs: info.programs?.length ?? 0, textures: info.memory.textures, geometries: info.memory.geometries,
        calls: info.render.calls, triangles: info.render.triangles, particles: this.pool.live, lodCulled: this.lodCulled,
        floor: this.engine.getFloor().depth, events: this.recentEvents,
        memory: estimateResourceMemory(this.scene),
      }));
    } catch { /* diagnostics must never block recovery */ }
    this.contextLost = true;
    this.contextLossCount++;
    // a GPU reset is not a frame-rate problem: Auto graphics stays on Low for the rest of this session
    this.autoGov?.capAt('low');
    this.programKeeper.clear();
    this.shaderWarmup.reset();
    this.gpuTimer?.dispose();
    this.gpuTimer = null;
    this.recoveryBanner.show('Restoring dungeon view…');
    this.callbacks.onContextLost?.();
    this.armContextWatch();
  }
  /** The GPU usually hands the context back in a moment; if it hasn't after a few visible seconds, give up on this
   * canvas and let the host build a new renderer (a hidden tab waits: browsers restore on return). */
  private armContextWatch(): void {
    window.clearTimeout(this.contextLostTimer);
    this.contextLostTimer = window.setTimeout(() => {
      if (!this.contextLost || this.crashed) return;
      if (typeof document !== 'undefined' && document.hidden) return this.armContextWatch();
      this.giveUp(new Error('WebGL context was lost and not restored'));
    }, 5000);
  }
  private onContextRestored = (): void => this.handleContextRestored();
  private handleContextRestored(): void {
    this.contextLost = false;
    this.programKeeper.clear();
    this.shaderWarmup.reset();
    const gl = this.renderer.getContext() as WebGL2RenderingContext;
    this.gpuTimer = this.renderer.capabilities.isWebGL2
      ? new GpuTimer(gl, shouldUseGpuTimer(isMobileGpu(), this.gpuNameCached))
      : null;
    window.clearTimeout(this.contextLostTimer);
    // re-upload all material maps and scene data textures, then rebuild composer FBOs and floor
    this.scene.traverse((o) => {
      const m = (o as THREE.Mesh).material as THREE.Material | THREE.Material[] | undefined;
      const mats = Array.isArray(m) ? m : m ? [m] : [];
      for (const mat of mats) {
        const std = mat as THREE.MeshStandardMaterial;
        for (const tex of [std.map, std.normalMap, std.emissiveMap, std.roughnessMap, std.metalnessMap, std.alphaMap, std.aoMap, std.bumpMap, std.envMap]) {
          if (tex) tex.needsUpdate = true;
        }
      }
    });
    if (this.tileLight) this.tileLight.texture.needsUpdate = true;
    if (this.lavaMask) this.lavaMask.texture.needsUpdate = true;
    if (this.wallOcclusion) this.wallOcclusion.texture.needsUpdate = true;
    if (this.vision) this.vision.texture.needsUpdate = true;
    if (this.shoreTex) this.shoreTex.needsUpdate = true;
    if (this.waterField) this.waterField.texture.needsUpdate = true;
    this.textures.waterNormal.needsUpdate = true;
    if (this.mistTex) this.mistTex.needsUpdate = true;
    const w = Math.max(1, this.container.clientWidth);
    const h = Math.max(1, this.container.clientHeight);
    const targetW = this.postEnabled ? w : 1;
    const targetH = this.postEnabled ? h : 1;
    const samples = this.postEnabled ? this.composerTarget.samples : 0;
    this.composerTarget.dispose();
    this.bloomPass.dispose();
    this.outputPass.dispose();
    this.composer.dispose();
    this.composerTarget = new THREE.WebGLRenderTarget(targetW, targetH, { samples });
    this.bloomPass = new UnrealBloomPass(new THREE.Vector2(targetW, targetH), 0.16, 0.24, 0.88);
    this.composer = this.buildComposer(this.composerTarget);
    this.handleResize();
    this.builtDepth = -1;
    this.shadowDirty = true;
    this.singlePassDirty = true;
    this.rebuildFloor();
    this.poke();
    this.recoveryBanner.hide();
    this.callbacks.onContextRestored?.();
  }

  /**
   * On-device benchmark (§16): for each preset, render continuously for `seconds` while the camera orbits the hero
   * and particle bursts stand in for combat, then report rendered-frame timing and load. Restores quality and
   * camera afterwards; automatic quality step-down is held off while it runs. Presentation only.
   */
  public async runBenchmark(presets: GraphicsQuality[], seconds: number, onProgress?: (label: string, fraction: number) => void): Promise<BenchmarkResult[]> {
    const savedQuality = this.gfxQuality, savedOverrides = { ...this.graphicsOverrides }, savedYaw = this.targetYaw, savedAuto = this.fpsAutoChecked;
    const savedModalPaused = this.isModalPaused();
    if (savedModalPaused) this.setModalPaused(false);
    this.fpsAutoChecked = true;
    this.autoHold = true;
    const results: BenchmarkResult[] = [];
    try {
      for (let p = 0; p < presets.length; p++) {
        const quality = presets[p];
        this.setGraphicsQuality(quality, {});
        // warm-up: shader compiles and uploads for this preset are not part of the steady-state number
        await new Promise((resolve) => setTimeout(resolve, 1500));
        const intervals: number[] = [];
        let cpu = 0, cpuN = 0, peak = 0, last = 0, burst = 0, start = 0;
        await new Promise<void>((resolve) => {
          const step = (now: number) => {
            if (!start) start = now;
            if (last) intervals.push(now - last);
            last = now;
            const t = (now - start) / 1000;
            this.targetYaw = savedYaw + t * 0.35;
            this.poke();
            if (t - burst >= 0.5) {
              burst = t;
              const h = this.engine.state.hero;
              const ang = t * 3;
              emitEffect(this.pool, t % 2 < 1 ? 'impactSparks' : 'fire', { x: h.x + Math.cos(ang), z: h.y + Math.sin(ang), intensity: 2 });
            }
            const st = this.pacer.getPerfSnapshot();
            if (st.cpuMs) { cpu += st.cpuMs; cpuN++; }
            peak = Math.max(peak, this.pool.live);
            onProgress?.(quality, (p + Math.min(1, t / seconds)) / presets.length);
            if (t >= seconds && intervals.length > 0) resolve(); else requestAnimationFrame(step);
          };
          requestAnimationFrame(step);
        });
        this.memoryEstimate = null;
        const stats = this.getPerfStats();
        results.push({
          quality, seconds, frames: summarizeFrames(intervals), cpuMs: cpuN ? Math.round((cpu / cpuN) * 10) / 10 : 0,
          gpuMs: stats.gpuMs, calls: stats.calls, triangles: stats.triangles, resolution: stats.resolution,
          memoryMiB: (stats.memory.textureBytes + stats.memory.geometryBytes + stats.memory.targetBytes) / 1048576, peakParticles: peak,
        });
      }
    } finally {
      this.targetYaw = savedYaw;
      this.fpsAutoChecked = savedAuto;
      this.setGraphicsQuality(savedQuality, savedOverrides);
      this.autoHold = false;
      this.autoGov?.sync(savedQuality, performance.now() / 1000);
      if (savedModalPaused) this.setModalPaused(true);
      else this.poke();
    }
    return results;
  }

  private gpuNameCached = '';
  /** Unmasked WebGL renderer string for benchmark reports, when the browser exposes it. */
  public gpuName(): string {
    if (this.gpuNameCached || this.contextLost) return this.gpuNameCached;
    const gl = this.renderer.getContext();
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    this.gpuNameCached = String(ext ? gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) : gl.getParameter(gl.RENDERER));
    return this.gpuNameCached;
  }

  /** Moves sub-pixel model parts off the render layer; never touches `visible` (modelLod.ts). */
  private updateModelLod(now: number): void {
    if (now < this.lodTimer) return;
    this.lodTimer = now + 250;
    if (this.lodPixels === 0 && this.lodCulled === 0) return;
    this.renderer.getDrawingBufferSize(this.lodBuffer);
    const cam = this.viewCam;
    let culled = 0;
    const visit = (vis: ActorVisual | undefined) => {
      if (!vis) return;
      vis.root.getWorldPosition(this.lodPoint);
      culled += applyModelLod(vis.root, pixelsPerUnitAt(cam, this.lodPoint, this.lodBuffer.y), this.lodPixels);
    };
    visit(this.heroVisual);
    for (const v of this.enemyVisuals.values()) visit(v);
    for (const v of this.allyVisuals.values()) visit(v);
    this.lodCulled = culled;
  }

  /** Numbers for the performance panel (#2588 item 10). */
  public getPerfStats(): {
    fps: number;
    cpuMs: number;
    gpuMs: number | null;
    gpuTimingSupported: boolean;
    browserFps: number;
    p95Ms: number;
    avgMs: number;
    resolution: string;
    lights: number;
    shadowLights: number;
    particles: number;
    calls: number;
    triangles: number;
    programs: number;
    geometries: number;
    textures: number;
    idle: boolean;
    props: { built: number; kept: number; removed: number };
    quality: string;
    /** Estimated texture + geometry + render-target bytes; see resourceMemory.ts for what it can't see. */
    memory: { textureBytes: number; geometryBytes: number; targetBytes: number };
    /** Model parts currently skipped by projected-size LOD. */
    lodCulled: number;
  } {
    const info = this.renderer.info;
    const now = performance.now();
    if (!this.memoryEstimate || now - this.memoryEstimate.at > 2000) {
      const size = new THREE.Vector2();
      this.renderer.getDrawingBufferSize(size);
      const shadow = this.renderer.shadowMap.enabled && this.dirLight.castShadow ? this.dirLight.shadow.mapSize.x * this.dirLight.shadow.mapSize.y * 4 : 0;
      const post = this.postEnabled ? renderTargetBytes(this.composerTarget) + size.x * size.y * 4 * 2 * (1 + 1 / 3) : 0;
      // Default framebuffer: colour + depth/stencil.
      const targetBytes = Math.round(size.x * size.y * 8 + shadow + post);
      this.memoryEstimate = { ...estimateResourceMemory(this.scene), targetBytes, at: now };
    }
    let lights = 0, shadowLights = 0;
    this.scene.traverseVisible((object) => {
      const light = object as THREE.Light;
      if (!light.isLight || light.intensity <= 0) return;
      lights++;
      if (this.renderer.shadowMap.enabled && light.castShadow) shadowLights++;
    });
    const pw = this.pacer.getPerfSnapshot();
    return {
      fps: pw.fps,
      cpuMs: pw.cpuMs,
      gpuMs: this.gpuTimer?.averageMs ?? null,
      gpuTimingSupported: this.gpuTimer?.supported ?? false,
      browserFps: pw.browserFps,
      p95Ms: pw.p95Ms,
      avgMs: pw.avgMs,
      resolution: `${this.renderer.domElement.width}×${this.renderer.domElement.height}`,
      lights, shadowLights, particles: this.pool.live,
      calls: info.render.calls,
      triangles: info.render.triangles,
      programs: info.programs?.length ?? 0,
      geometries: info.memory.geometries,
      textures: info.memory.textures,
      idle: this.frameStats.idle,
      props: { ...this.propStats },
      quality: this.gfxQuality,
      lodCulled: this.lodCulled,
      memory: { textureBytes: this.memoryEstimate.textureBytes, geometryBytes: this.memoryEstimate.geometryBytes, targetBytes: this.memoryEstimate.targetBytes },
    };
  }

  /** Stereo pan for a sound at tile (x, y): its screen x, -1 (left edge) .. 1 (right edge) (#2588 item 9). */
  public screenPan(x: number, y: number): number {
    const v = new THREE.Vector3(x, 0.5, y).project(this.viewCam);
    return Number.isFinite(v.x) ? Math.max(-1, Math.min(1, v.x * 0.8)) : 0;
  }

  /** Page (client) pixel position of tile (x, y) at item height, or null when it's off screen. */
  public screenPoint(x: number, y: number): { x: number; y: number } | null {
    const v = new THREE.Vector3(x, 0.45, y).project(this.viewCam);
    if (!Number.isFinite(v.x) || Math.abs(v.x) > 1.05 || Math.abs(v.y) > 1.05) return null;
    const r = this.container.getBoundingClientRect();
    return { x: r.left + ((v.x + 1) / 2) * r.width, y: r.top + ((1 - v.y) / 2) * r.height };
  }

  /** Mark the scene as active: full frame rate for the next ~1.2 s. */
  public poke(): void {
    this.pacer.poke();
  }

  /**
   * Is anything moving that needs the full frame rate (#2588 item 3)? A turn-based game spends most of its time
   * waiting for input; warm idle targets 30 fps and calm deep idle steps down to 15 fps (framePacer.ts).
   */
  private isBusy(now: number): boolean {
    if (!this.fpsAutoChecked || this.photoMode) return true;
    if (this.pacer.isRecentActivity(now)) return true;
    if (this.projectiles.length || this.brews.length || this.transientFx.length || this.dyingActors.length || this.floaters.length) return true;
    if (this.staggerQueue.length || this.pendingImpacts.length || this.slashes.length) return true;
    if (this.fireTransitions > 0 || this.propsLate) return true;
    if (this.composeNow.distanceToSquared(this.composeGoal) > 1e-5) return true;
    if (this.kegRolls.length || this.doorSwingAnims.size || this.chestOpenAnims.size || this.trauma > 0 || this.shakeTime > 0 || this.hitStopTime > 0) return true;
    const camSig = `${this.camYaw.toFixed(3)}|${this.camera.zoom.toFixed(3)}|${this.camPitchTarget.toFixed(3)}|${this.panOffset.x.toFixed(2)},${this.panOffset.z.toFixed(2)}|${this.followHero}`;
    if (this.pacer.checkCameraSignature(camSig, now)) return true;
    return false;
  }

  /** Self-healing (render crash): a frame or a sim event that throws must not kill the view (the loop would
   * throw every frame) nor the engine (EventBus listeners run inside engine actions). */
  public crashed = false;
  private frameErrorTimes: number[] = [];
  private recoverySteps = 0;
  private lastFrameErrorAt = 0;
  /** Last few event types and when they arrived, for the context-loss report (GPU crashes leave no stack). */
  private recentEvents: string[] = [];
  private onSimEvent = (ev: SimEvent): void => {
    if (this.crashed) return;
    this.recentEvents.push(`${ev.type}@${Math.round(this.elapsed * 10) / 10}`);
    if (this.recentEvents.length > 12) this.recentEvents.shift();
    try {
      this.handleSimEvent(ev);
    } catch (err) {
      this.onFrameError(err);
    }
  };
  private onFrameError(err: unknown): void {
    const t = performance.now();
    this.lastFrameErrorAt = t;
    this.frameErrorTimes = this.frameErrorTimes.filter((x) => t - x < 4000);
    this.frameErrorTimes.push(t);
    if (this.frameErrorTimes.length === 1) console.error('[torchworn] render error', err);
    // one bad frame (a half-built mesh, a stale id) is usually gone by the next: only act on a streak
    if (this.frameErrorTimes.length < 3) return;
    this.frameErrorTimes = [];
    this.recoverySteps++;
    if (this.recoverySteps === 1) {
      // step 1: rebuild the scene from the engine state in place, and drop High's post-processing
      try {
        const lowered = this.postEnabled ? (this.gfxQuality === 'low' ? 'low' : 'medium') : undefined;
        if (lowered) this.setGraphicsQuality(lowered, {});
        this.resetProps();
        this.builtDepth = -1;
        this.rebuildFloor();
        this.syncEntities(true);
        this.recenter(true);
        this.poke();
        this.callbacks.onRenderRecover?.(lowered);
        return;
      } catch (e2) {
        console.error('[torchworn] in-place rebuild failed', e2);
      }
    }
    this.giveUp(err);
  }
  /** Stop drawing and ask the host for a brand-new renderer. */
  private giveUp(err: unknown): void {
    if (this.crashed) return;
    this.crashed = true;
    console.error('[torchworn] renderer gave up; host will rebuild it', err);
    this.callbacks.onRenderCrash?.(err);
  }

  private loop = (now: number): void => {
    this.rafId = requestAnimationFrame(this.loop);
    if (this.crashed) return;
    const hidden = typeof document !== 'undefined' && document.hidden;
    this.pacer.beginBrowserFrame(now, hidden || this.contextLost);
    try {
      this.frame(now);
    } catch (err) {
      this.onFrameError(err);
      return;
    }
    // a clean half-minute forgives earlier trouble
    if (this.recoverySteps && now - this.lastFrameErrorAt > 30000) this.recoverySteps = 0;
  };

  private frame(now: number): void {
    // Render on demand (#2588 item 3): skip while hidden, context-lost, or modal-paused; step down idle FPS when calm
    if (!this.contextLost && this.renderer.getContext().isContextLost?.()) {
      this.contextLost = true;
      this.armContextWatch();
    }
    const hidden = typeof document !== 'undefined' && document.hidden;
    const busy = !hidden && !this.contextLost && !this.pacer.isModalPaused() && this.isBusy(now);
    const decision = this.pacer.shouldDraw(now, {
      busy,
      hidden,
      contextLost: this.contextLost,
      reduceMotion: this.reduceMotion,
    });
    if (!decision.draw) {
      if (decision.reason === 'modal') {
        this.lastFrameBusy = false;
        this.prepareAhead(now);
        if (this.justArrived || this.tilesDue || this.propsLate) {
          this.catchUp();
          if (!this.tilesDue && !this.propsLate) this.pacer.drawOnce();
        }
      }
      return;
    }
    const cpuStart = performance.now();
    this.catchUp();
    this.flushStaggered(cpuStart);
    const { frameSec, rawDt } = this.pacer.consumeFrameDelta(now);
    this.lastFrameSec = frameSec;
    this.lastTime = now;

    // The first ~120 frames render continuously (isBusy) so Auto graphics gets a fair first reading (#2582 item 10)
    if (!this.fpsAutoChecked && frameSec > 0.001 && frameSec < 0.25) {
      this.fpsSampleFrames += 1;
      this.fpsSampleTime += frameSec;
      if (this.fpsSampleFrames >= 120) this.fpsAutoChecked = true;
    }
    // Auto graphics (phase 6 §3): only back-to-back busy frames measure the GPU; idle frames are throttled on purpose
    if (this.autoGov && !this.autoHold) {
      const change = this.autoGov.sample(frameSec, now / 1000, busy && this.lastFrameBusy);
      if (change) {
        this.setGraphicsQuality(change.quality, {});
        this.callbacks.onAutoQualityChange?.(change.quality, change.fps, change.direction);
      }
    }
    this.lastFrameBusy = busy;

    // Brief hit-stop freeze on crits, kills & boss slams for tactile punchiness
    let dt = rawDt;
    if (this.hitStopTime > 0 && !this.reduceMotion) {
      this.hitStopTime = Math.max(0, this.hitStopTime - rawDt);
      dt = rawDt * 0.08;
    }
    this.tickKegRolls(dt); // before the cues that wait for it
    this.pendingImpacts.advance(dt);
    this.lightPool.step(rawDt);
    this.elapsed += dt;
    if (this.flameWarn) {
      (this.flameWarn.material as THREE.MeshBasicMaterial).opacity = 0.22 + 0.14 * Math.sin(this.elapsed * 4);
    }
    for (const gem of this.matchSpin) {
      gem.rotation.y += dt * 1.6;
      gem.position.y = (gem.userData.baseY as number) + Math.sin(this.elapsed * 2.4 + gem.position.x) * 0.05;
    }

    // Pulse enemy intent telegraph tiles
    if (this.telegraphMeshes.length > 0) {
      for (const tm of this.telegraphMeshes) {
        const mat = tm.mesh.material as THREE.MeshBasicMaterial;
        if (this.reduceMotion) {
          mat.opacity = tm.baseOpacity;
        } else {
          // a slow breath, not a strobe
          mat.opacity = tm.baseOpacity * (0.8 + 0.2 * Math.sin(this.elapsed * tm.speed + tm.phase));
        }
      }
    }

    // Smooth camera yaw
    const prevYaw = this.camYaw;
    this.camYaw += (this.targetYaw - this.camYaw) * Math.min(1, dt * 10);
    // turning the view changes which walls stand in the way, and nothing else about the tiles
    if (Math.abs(this.camYaw - prevYaw) > 0.01) {
      this.wallCutawaySettled = false;
      this.updateWallCutaway(this.engine.getFloor(), false);
      this.updateDecor(this.engine.getFloor(), false);
    }

    // Actor motion (Phase 3): accelerate/brake along the authoritative path, strides driven by distance walked,
    // turn toward the target before a blow, then wind-up → strike → recover; idle actors breathe.
    const updateActor = (id: string, vis: ActorVisual) => {
      const pos = this.actorPositions.get(id);
      if (!pos) return;
      const preX = pos.curX;
      const preZ = pos.curZ;
      const walkSpeed = vis === this.heroVisual
        ? heroWalkSpeed(this.animSpeed, this.heroContinuousWalk, this.heroAutoWalking)
        : this.animSpeed;
      const moved = stepMotion(pos, dt, walkSpeed);
      const mvx = pos.curX - preX;
      const mvz = pos.curZ - preZ;
      // Footfalls follow the presentation path, never authoritative state or callbacks. Only visible actors on
      // currently visible water can disturb it; distance accumulation prevents emissions at frame rate.
      const waterFloor = this.engine.getFloor();
      const wx = Math.round(pos.curX), wz = Math.round(pos.curZ);
      const waterCell = wx >= 0 && wz >= 0 && wx < waterFloor.width && wz < waterFloor.height
        ? waterFloor.tiles[wz * waterFloor.width + wx] : undefined;
      const wading = waterCell?.type === TileType.Water;
      if (!this.reduceMotion && vis.root.visible && waterCell?.visible && wading && moved > 0) {
        const before = vis.root.userData.waterStride as number | undefined;
        const stride = (before ?? 0) + moved;
        // the first step in breaks the surface; after that one ring to a footfall
        if (before === undefined || stride >= 0.5) {
          vis.root.userData.waterStride = before === undefined ? 0 : stride % 0.5;
          this.wadeFx(vis, pos.curX, pos.curZ, mvx, mvz, before === undefined);
        } else vis.root.userData.waterStride = stride;
      } else if (!waterCell?.visible || !wading || !vis.root.visible) {
        vis.root.userData.waterStride = undefined;
      }
      const gait = gaitAmount(pos.vel, walkSpeed) * (this.reduceMotion ? 0.5 : 1);
      if (vis.breath === undefined) {
        let h = 0;
        for (let i = 0; i < id.length; i++) h = (h * 31 + id.charCodeAt(i)) % 997;
        vis.breath = (h / 997) * Math.PI * 2;
      }

      // facing: the blow being thrown or taken, then a shield-bearer's guard, then the way it is walking
      const facing = vis.root.userData.facing as { x: number; y: number } | null | undefined;
      let wantYaw: number | null = null;
      let turnRate = 9;
      if (vis.aim && vis.aim.hold > 0) {
        vis.aim.hold -= dt;
        wantYaw = vis.aim.yaw;
        turnRate = 22;
      } else if (facing && (facing.x || facing.y)) {
        wantYaw = Math.atan2(facing.x, facing.y);
        turnRate = 10;
      } else if (moved > 1e-4) {
        wantYaw = Math.atan2(mvx, mvz);
        turnRate = 15;
        // backing away from a foe in reach: keep it in front (#2704)
        const foe = vis === this.heroVisual ? this.nearestThreat(pos.curX, pos.curZ) : null;
        if (foe && backpedals(mvx, mvz, foe.x - pos.curX, foe.y - pos.curZ)) wantYaw = Math.atan2(foe.x - pos.curX, foe.y - pos.curZ);
      }
      vis.body.rotation.y -= vis.attackTwist ?? 0;
      vis.attackTwist = 0;
      if (vis.poseRoll) {
        vis.body.rotation.z -= vis.poseRoll; // likewise a guardian's lean from the last frame
        vis.poseRoll = 0;
      }
      if (wantYaw !== null) {
        vis.body.rotation.y = this.reduceMotion ? wantYaw : turnToward(vis.body.rotation.y, wantYaw, dt, turnRate);
      }

      let lx = 0;
      let lz = 0;
      let atkPitch = 0;
      let atkLift = 0;
      let pose: ReturnType<typeof attackPose> | null = null;
      if (this.reduceMotion) vis.lunge.t = 0;
      if (vis.lunge.t > 0) {
        vis.lunge.t = Math.max(0, vis.lunge.t - dt * (vis.lunge.speed ?? 3));
        pose = attackPose(vis.lunge.style ?? 'lunge', 1 - vis.lunge.t, vis.missed);
        lx = vis.lunge.dx * pose.reach;
        lz = vis.lunge.dz * pose.reach;
        atkPitch = pose.pitch;
        atkLift = pose.lift;
      }
      // Jaws, claws and paws: this foe's own way of attacking and of walking (foeJoints.ts)
      let struck: ReturnType<typeof foeReaction> = null;
      if (vis.react) {
        vis.react.t -= (dt / REACTION_TIME[vis.react.kind]) * this.animSpeed;
        // a foe in the middle of its own blow carries on with it
        if (vis.react.t <= 0 || this.reduceMotion) vis.react = undefined;
        else struck = foeReaction(vis.kind, vis.joints, vis.react.kind, Ease.pulse(1 - vis.react.t, 0.25) * (1 - Math.max(pose?.wind ?? 0, pose?.strike ?? 0)), vis.react.side);
      }
      let walk = vis.kind === 'slime' && !this.reduceMotion ? foeWalk(vis.kind, undefined, pos.stride ?? 0, gait) : null;
      if (vis.joints) {
        vis.hold = stepHold(vis.hold ?? 0, vis.ready ?? 0, pose?.phase ?? null, dt, this.reduceMotion);
        const stance = foePose(vis.kind, pose && vis.jarred && pose.phase !== 'windup' && pose.phase !== 'strike' ? rebound(pose) : pose, vis.hold, this.reduceMotion ? 0 : Math.sin(this.elapsed * 4.5 + (vis.breath ?? 0)));
        const own = blendPose(stance, struck, struck ? 1 - 0.7 * Ease.pulse(1 - (vis.react?.t ?? 0), 0.25) : 1);
        const busy = Math.max(pose?.wind ?? 0, pose?.strike ?? 0, vis.hold * 0.7);
        walk = foeWalk(vis.kind, vis.joints, pos.stride ?? 0, this.reduceMotion ? 0 : gait, this.elapsed + (vis.breath ?? 0), this.reduceMotion ? 1 : busy);
        if (walk && pose) {
          // planted for the blow: the legs take the attack's stance instead
          if (vis.joints.legL) walk.joints = { legL: [pose.stance, 0, 0], legR: [-pose.stance, 0, 0] };
          else if (vis.joints.legFL) walk.joints = {};
        }
        poseJoints(vis.joints, own, walk);
        if (own) {
          atkPitch += own.pitch;
          atkLift += own.lift;
        }
      }
      // #2713: the string follows the hand and snaps forward as the arrow leaves
      const string = (vis.root.userData.bowString ??= vis.body.getObjectByName('bowString') ?? null) as THREE.Object3D | null;
      if (string) poseBowString(string, pose && vis.lunge.style === 'draw' ? bowDraw(1 - vis.lunge.t) : 0);
      // Apply the twist relative to facing, so the body and its weapon turn together.
      if (pose && !this.reduceMotion) {
        vis.attackTwist = pose.twist;
        vis.body.rotation.y += pose.twist;
      }
      let leanX = 0;
      let leanZ = 0;
      if (vis.flinch && vis.flinch.t > 0) {
        vis.flinch.t = Math.max(0, vis.flinch.t - dt * vis.flinch.speed * this.animSpeed);
        const f = Ease.pulse(1 - vis.flinch.t, 0.2);
        const stg = vis.flinch.stagger ?? 1;
        lx += vis.flinch.dx * f;
        lz += vis.flinch.dz * f;
        leanX = vis.flinch.dz * f * 1.9 * stg;
        leanZ = -vis.flinch.dx * f * 1.9 * stg;
      }
      if (vis.dodge && vis.dodge.t > 0) {
        vis.dodge.t = Math.max(0, vis.dodge.t - dt * 3.4 * this.animSpeed);
        const f = Ease.pulse(1 - vis.dodge.t, 0.3);
        lx += vis.dodge.px * 0.26 * f;
        lz += vis.dodge.pz * 0.26 * f;
        leanX += vis.dodge.pz * f * 0.45;
        leanZ += -vis.dodge.px * f * 0.45;
      }
      if (vis.blockT && vis.blockT > 0) vis.blockT = Math.max(0, vis.blockT - dt * 3.2 * this.animSpeed);
      // lean into the walk a touch, more while accelerating
      if (moved > 1e-4 && !this.reduceMotion) {
        const l = Math.hypot(mvx, mvz) || 1;
        leanX += (mvz / l) * 0.06 * gait;
        leanZ += -(mvx / l) * 0.06 * gait;
      }
      // mood: lean toward the hero when hunting or hurt, away when fleeing (moodPose in combatAnim.ts)
      const mood = moodPose(vis.root.userData.mood as ActorMood | undefined);
      if (mood.lean !== 0 && !this.reduceMotion && !pose) {
        const hp = this.heroVisual.root.position;
        const dx = hp.x - vis.root.position.x;
        const dz = hp.z - vis.root.position.z;
        const l = Math.hypot(dx, dz);
        if (l > 0.3 && l < 9) {
          leanX += (dz / l) * mood.lean;
          leanZ += -(dx / l) * mood.lean;
        }
      }
      vis.root.rotation.x = leanX;
      vis.root.rotation.z = leanZ;

      const stride = pos.stride ?? 0;
      const idle = 1 - gait;
      const breathe = this.reduceMotion ? 0 : Math.sin(this.elapsed * 2.1 * mood.breathRate + vis.breath);
      const hover = vis.root.userData.gait === 'hover';
      const bob = (walk ? walk.lift : gait * Math.abs(Math.sin(stride)) * 0.075) + (hover ? Math.sin(this.elapsed * 3.2 + vis.breath) * 0.04 : idle * breathe * 0.008);

      const ax = pos.curX + lx, az = pos.curZ + lz;
      vis.root.position.set(ax, this.groundYAt(ax, az), az);
      if (vis.wardenAura) positionWardenAura(vis.root, vis.wardenAura, pos.targetX, pos.targetZ);
      // legs go under the surface; rings and markers on the root stay above it, and hovering things never touch it
      const sinkTo = wading && !hover ? -WADE_DEPTH : 0;
      const sink = (vis.root.userData.wade as number | undefined) ?? sinkTo;
      vis.root.userData.wade = sink + (sinkTo - sink) * Math.min(1, dt * 12);
      vis.body.position.y = bob + atkLift + (vis.root.userData.wade as number);

      // Foes with legs of their own only sway a little; the rest waddle in time with their stride; hovering ones just bob
      if (!vis.leftLeg && vis.root.userData.gait === 'waddle') {
        vis.body.rotation.z = this.reduceMotion ? 0 : walk ? walk.roll : Math.sin(stride) * 0.12 * gait;
      }

      // Articulated legs: one swing per tile walked, settling to stand as the actor brakes
      if (vis.leftLeg && vis.rightLeg) {
        const legs = walkingLegPose(stride, gait, wading, this.reduceMotion);
        vis.leftLeg.rotation.x = pose ? pose.stance : legs.left;
        vis.rightLeg.rotation.x = pose ? -pose.stance : legs.right;
      }

      // Weapon: the move's pose while attacking; otherwise it swings a little with the walk and sways at rest
      if (vis.weaponPivot) {
        const wp = vis.weaponPivot.rotation;
        if (pose) {
          wp.x = pose.weaponX;
          wp.z = pose.weaponZ;
        } else {
          // weapon up while something that means harm is in sight, down again when it is gone (#2730)
          const ready = vis === this.heroVisual && this.nearestThreat(pos.curX, pos.curZ, 6) ? -0.26 : 0;
          const restX = this.reduceMotion ? ready : ready + gait * Math.sin(stride) * -0.14 + idle * Math.sin(this.elapsed * 1.3 + vis.breath) * 0.04;
          const k = Math.min(1, dt * 12);
          wp.x += (restX - wp.x) * k;
          wp.z += (0 - wp.z) * k;
        }
      }
      // A mimic's jaw: springs open when it wakes, pants at rest, snaps shut on the bite
      const mimicLid = vis.body.userData.mimicLid as THREE.Object3D | undefined;
      if (mimicLid) {
        if (vis.body.userData.mimicAge === undefined) mimicLid.rotation.x = 0; // first seen shut, as the chest it was
        const born = (vis.body.userData.mimicAge = ((vis.body.userData.mimicAge as number | undefined) ?? 0) + dt);
        let jaw: number;
        if (this.reduceMotion) jaw = MIMIC_JAW_OPEN;
        else if (pose) jaw = MIMIC_JAW_OPEN * (1 - Math.min(1, pose.reach * 1.4)) - 0.05 * (1 - pose.reach);
        else {
          const pant = MIMIC_JAW_OPEN + Math.sin(this.elapsed * 3.1 + vis.breath) * 0.07 * idle;
          // the ambush: bursts open from shut with a little overshoot
          jaw = born < 0.45 ? pant * (1 - Math.exp(-born * 11) * Math.cos(born * 13)) : pant;
        }
        mimicLid.rotation.x = this.reduceMotion ? jaw : mimicLid.rotation.x + (jaw - mimicLid.rotation.x) * Math.min(1, dt * (pose ? 30 : 16));
      }
      if (vis.shieldPivot && vis !== this.heroVisual) {
        const up = guardReaction(vis.blockT ?? 0);
        const offY = pose ? pose.offhandY : 0;
        const offX = pose ? pose.offhandX : 0;
        vis.shieldPivot.rotation.y += ((up ? -0.12 : -0.54 + offY) - vis.shieldPivot.rotation.y) * Math.min(1, dt * 14);
        vis.shieldPivot.rotation.x += ((-0.32 + offX) - vis.shieldPivot.rotation.x) * Math.min(1, dt * 14);
      }

      // Status halo ring gentle pulse
      if (vis.statusRing && vis.statusRing.visible) {
        const sp = 1 + Math.sin(this.elapsed * 5.5) * 0.08;
        vis.statusRing.scale.setScalar(sp);
      }

      // Sleeping zZ sprite gentle float
      if (vis.sleepSprite && vis.sleepSprite.visible) {
        vis.sleepSprite.position.y = ((vis.root.userData.overheadY as number | undefined) ?? 1.05) - 0.03 + Math.sin(this.elapsed * 2.6 + pos.curX) * 0.08;
      }

      // Overhead Alert ("!" / "?") bounce animation (#2579 item 11)
      if (vis.alertSprite && (vis.alertTimer ?? 0) > 0) {
        vis.alertTimer = Math.max(0, (vis.alertTimer ?? 0) - rawDt);
        const pop = Math.min(1, (1.6 - (vis.alertTimer ?? 0)) * 6);
        const bounce = Math.sin(pop * Math.PI * 0.75) * 0.15;
        vis.alertSprite.position.y = ((vis.root.userData.overheadY as number | undefined) ?? 1.05) + 0.56 + bounce;
        vis.alertSprite.material.opacity = Math.min(1, (vis.alertTimer ?? 0) * 1.5);
        if ((vis.alertTimer ?? 0) <= 0) {
          vis.alertSprite.visible = false;
        }
      }

      // Enemy Attack Wind-Up Pose (#2579 item 8)
      const wk = vis.windupKind ?? 'none';
      if (wk !== 'none') {
        // a coiled, readable threat pose: slower and smaller than before so it doesn't jitter
        const pulse = this.reduceMotion ? 0 : Math.sin(this.elapsed * (wk === 'critical' ? 9 : 4.5));
        const own = vis.joints !== undefined && hasOwnAttack(vis.kind);
        const want = own || (vis.aspect && wk === 'critical') ? 0 : wk === 'melee' ? -0.2 + pulse * 0.04 : wk === 'ranged' ? 0.1 + pulse * 0.03 : -0.24 + pulse * 0.06;
        vis.basePitch = (vis.basePitch ?? 0) + (want - (vis.basePitch ?? 0)) * Math.min(1, dt * 8);
        vis.body.rotation.x = vis.basePitch + atkPitch;
        if (!own && (wk === 'aoe' || wk === 'critical')) vis.body.position.y += Math.abs(pulse) * 0.05;
        if (vis.windupOrb) {
          vis.windupOrb.visible = !vis.aspect && (wk === 'ranged' || wk === 'aoe' || wk === 'critical'); // a guardian's pose says it
          if (vis.windupOrb.visible) {
            const sc = 0.94 + Math.abs(pulse) * 0.22;
            vis.windupOrb.scale.setScalar(sc);
            if (!this.reduceMotion) vis.windupOrb.rotation.z += dt * 1.4;
            const mat = vis.windupOrb.material as THREE.MeshBasicMaterial;
            mat.color.setHex(wk === 'critical' ? 0xef4444 : wk === 'aoe' ? 0x39ff14 : 0xe879f9);
            mat.opacity = 0.42 + Math.abs(pulse) * 0.3;
          }
        }
      } else {
        vis.basePitch = (vis.basePitch ?? 0) * Math.max(0, 1 - dt * 10);
        vis.body.rotation.x = vis.basePitch + atkPitch;
        if (vis.windupOrb) vis.windupOrb.visible = false;
      }

      // Corrupted Ally ring pulse & +3 Upgrade glow pulse
      if (vis.allyRing && vis.allyRing.visible) {
        vis.allyRing.scale.setScalar(1 + Math.sin(this.elapsed * 5) * 0.08);
      }
      if (vis.upgradeGlow) {
        vis.upgradeGlow.scale.setScalar(1 + Math.sin(this.elapsed * 4) * 0.07);
      }

      // Crisp hit-flash scale punch when struck
      if (vis.hitFlash > 0) {
        vis.hitFlash = Math.max(0, vis.hitFlash - dt * 6);
        const punch = 1 + Math.sin(vis.hitFlash * Math.PI) * (vis.aspect ? 0.07 : 0.18); // a guardian barely gives
        vis.body.scale.set(vis.baseScale * punch, vis.baseScale * (2 - punch * 0.95), vis.baseScale * punch);
      } else {
        // breathing: a slow chest rise at rest, gone while walking or swinging
        const br = pose ? 0 : breathe * 0.014 * mood.breathAmp * idle;
        const sink = pose ? 0 : mood.crouch * (this.reduceMotion ? 0.5 : 1);
        vis.body.scale.set(vis.baseScale * (1 - br * 0.4 + sink * 0.3), vis.baseScale * (1 + br - sink), vis.baseScale * (1 - br * 0.4 + sink * 0.3));
      }
      const squash = (walk?.squash ?? 0) + (struck?.squash ?? 0);
      if (squash) {
        vis.body.scale.y *= 1 - squash;
        vis.body.scale.x *= 1 + squash * 0.5;
        vis.body.scale.z *= 1 + squash * 0.5;
      }

      // A guardian's own body language: the pose of the attack it is winding up, then the blow (bossPoses.ts)
      if (vis.aspect) {
        const foe = this.engine.getFloor().enemies.find((e) => e.id === id);
        const w = foe?.windup;
        vis.body.position.x = 0;
        vis.body.position.z = 0;
        const strikePose = (p: PoseOut) => {
          applyPose(vis.body, p, vis.body.rotation.y);
          vis.poseRoll = p.roll;
          vis.attackTwist = (vis.attackTwist ?? 0) + p.yaw;
        };
        if (vis.rising !== undefined && !vis.release && !w) {
          vis.rising += dt / RISE_SECONDS;
          if (vis.rising >= 1) vis.rising = undefined;
          else if (!this.reduceMotion) strikePose(bossRisePose(vis.rising));
        } else if (vis.release) {
          vis.release.u += dt / RELEASE_SECONDS;
          if (vis.release.u >= 1) vis.release = undefined;
          else strikePose(bossReleasePose(vis.release.pose, vis.release.result, this.reduceMotion ? vis.release.u * 0.5 + 0.5 : vis.release.u));
        } else if (w?.pose) {
          const total = Math.max(1, w.total ?? 1);
          strikePose(bossWindupPose(w.pose, (total - (w.turns ?? 1) + 1) / total, this.elapsed, this.reduceMotion));
        }
        if (foe) updateBossAspect(vis.aspect, this.bossMood.get(id) ?? [], foe.bossPhase ?? 1, this.elapsed, this.reduceMotion);
      }

      // Hands: a bottle tipped, a scroll unrolled, a knee on the floor beside a fallen friend
      if (vis.gesture) {
        const g = vis.gesture;
        g.t += dt;
        if (g.t >= GESTURE_TIME[g.kind] || pose) this.endGesture(vis);
        else {
          const gp = gesturePose(g.kind, this.reduceMotion ? 0.5 : g.t / GESTURE_TIME[g.kind]);
          vis.body.rotation.x += gp.bend;
          vis.body.scale.y *= 1 - gp.sink;
          if (g.prop) poseGestureProp(g.prop, gp);
        }
      }
      // A summoned creature fills in from the floor up (#2718)
      if (vis.rise !== undefined) {
        vis.rise += dt;
        const k = this.reduceMotion ? 1 : summonRise(vis.rise);
        if (k >= 1) vis.rise = undefined;
        else vis.body.scale.y *= Math.max(0.06, k);
      }

      // Keep HP bar facing camera
      if (vis.hpBarBg) {
        vis.hpBarBg.quaternion.copy(this.viewCam.quaternion);
      }

      // Boss stage ward and orbiting shards
      if (vis.stageWard?.visible) {
        if (!this.reduceMotion) vis.stageWard.rotation.y = this.elapsed * 0.5;
        (vis.stageWard.material as THREE.MeshBasicMaterial).opacity = this.reduceMotion ? 0.55 : 0.5 + Math.sin(this.elapsed * 3) * 0.15;
      }
      if (vis.stageShards && !this.reduceMotion) vis.stageShards.rotation.y = -this.elapsed * 0.9;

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
    // Hero sneaking crouch visual
    if (this.engine.state.hero.sneaking && this.heroDeathProgress === 0) {
      this.heroVisual.body.scale.y = this.heroVisual.baseScale * 0.84;
    }
    // Subtle translucent Fresnel energy barrier when magical shielding/warding is active
    const heroShielded =
      this.engine.state.hero.shield > 0 ||
      this.engine.state.hero.statuses.some((s) => s.kind === 'barkskin');
    // the ward eases in and out, and flares for a moment where it turns a blow
    const wantFade = heroShielded && this.heroDeathProgress === 0 ? 1 : 0;
    this.shieldFade += (wantFade - this.shieldFade) * Math.min(1, rawDt * 5);
    this.shieldFlare = Math.max(0, this.shieldFlare - rawDt * 3);
    if (this.heroVisual.shieldBarrier) {
      this.heroVisual.shieldBarrier.visible = this.shieldFade > 0.02;
      const mat = this.heroVisual.shieldBarrier.material as THREE.ShaderMaterial;
      if (mat.uniforms?.uTime) mat.uniforms.uTime.value = this.elapsed;
      if (mat.uniforms?.uFade) mat.uniforms.uFade.value = this.shieldFade;
      if (mat.uniforms?.uFlare) mat.uniforms.uFlare.value = this.shieldFlare;
    }
    if (this.heroVisual.shieldPivot && this.heroDeathProgress === 0) {
      // Raise the shield to take a blow (or briefly after one lands), or counterbalance during an attack
      const blocking = (this.heroVisual.blockT ?? 0) > 0 || this.heroVisual.hitFlash > 0.4;
      const hPose = this.heroVisual.lunge.t > 0 && !this.reduceMotion
        ? attackPose(this.heroVisual.lunge.style ?? 'lunge', 1 - this.heroVisual.lunge.t, this.heroVisual.missed)
        : null;
      const targetRotY = blocking ? -0.18 : -0.54 + (hPose?.offhandY ?? 0);
      const targetRotX = -0.32 + (hPose?.offhandX ?? 0);
      const targetPosZ = blocking ? 0.27 : 0.20;
      this.heroVisual.shieldPivot.rotation.y += (targetRotY - this.heroVisual.shieldPivot.rotation.y) * Math.min(1, dt * 12);
      this.heroVisual.shieldPivot.rotation.x += (targetRotX - this.heroVisual.shieldPivot.rotation.x) * Math.min(1, dt * 12);
      this.heroVisual.shieldPivot.position.z += (targetPosZ - this.heroVisual.shieldPivot.position.z) * Math.min(1, dt * 12);
    }

    // Hero slow-motion death topple + camera pull-back (#2579 item 13)
    const heroDead = this.engine.state.hero.hp <= 0 || this.engine.state.status === 'dead';
    if (heroDead) {
      this.heroDeathProgress = Math.min(1, this.heroDeathProgress + rawDt * 0.85);
      const ease = 1 - Math.pow(1 - this.heroDeathProgress, 3);
      this.heroVisual.body.rotation.z = ease * (Math.PI / 2.05);
      this.heroVisual.body.position.y = -ease * 0.14;
      if (!this.reduceMotion) {
        const aspect = this.container.clientWidth / Math.max(1, this.container.clientHeight);
        const f = this.frustumSize * (1 + ease * 0.32);
        this.camera.left = (-f * aspect) / 2;
        this.camera.right = (f * aspect) / 2;
        this.camera.top = f / 2;
        this.camera.bottom = -f / 2;
        this.camera.updateProjectionMatrix();
        this.camYaw += rawDt * 0.14 * (1 - ease * 0.5);
      }
    } else if (this.heroDeathProgress > 0) {
      this.heroDeathProgress = 0;
      this.heroVisual.body.rotation.z = 0;
      this.handleResize();
    }

    for (const [id, vis] of this.allyVisuals.entries()) {
      updateActor(id, vis);
      if (vis.root.userData.downed) {
        const downed = downedIdlePose(this.elapsed, vis.breath ?? 0, this.reduceMotion);
        vis.body.rotation.z = downed.roll;
        vis.body.scale.set(vis.baseScale * (1 - downed.breath * 0.4), vis.baseScale * (1 + downed.breath), vis.baseScale * (1 - downed.breath * 0.4));
      }
    }
    const nowMs = performance.now();
    for (const [id, vis] of this.enemyVisuals.entries()) {
      const gone = vis.root.userData.goneAt as number | undefined;
      if (gone !== undefined && nowMs - gone > 1500) {
        this.dropEnemyVisual(id, vis);
        continue;
      }
      updateActor(id, vis);
    }

    // Dying enemies: fall away from the killing blow, slump, crumble or fade, then settle into the floor
    for (let i = this.dyingActors.length - 1; i >= 0; i--) {
      const da = this.dyingActors[i];
      da.age += dt;
      const p = Math.min(1, da.age / da.duration);
      poseDeath(da.fall, p, dt);
      const { x, z } = da.root.position;
      da.root.visible = visibleEffectTile(this.engine.getFloor(), Math.round(x), Math.round(z));
      if (da.root.visible && da.dust && p > deathLanding(da.fall.style)) {
        da.dust = false;
        this.dustPuff(x + Math.sin(da.fall.blow) * 0.3, z + Math.cos(da.fall.blow) * 0.3, 5);
      }
      if (p >= 1) {
        this.actorsGroup.remove(da.root);
        disposeObject(da.root);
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

    // Warm amber hero lantern/torchlight: illuminating the hero and immediate stone flagstones with realistic falloff
    const hPos = this.heroVisual.root.position;
    this.heroLight.position.set(
      hPos.x + Math.sin(this.camYaw) * DungeonRenderer.HERO_LIGHT_OFFSET,
      1.68,
      hPos.z + Math.cos(this.camYaw) * DungeonRenderer.HERO_LIGHT_OFFSET
    );
    // The torch (gameplay depth phase 2) sets how much light the hero carries. torchFrame eases between stances,
    // sputters as the oil runs out, and plays the burn-out (a dying ember, then smoke) when it gutters.
    const h = this.engine.state.hero;
    const tf = torchFrame(this.torchState, {
      heroId: h.id, stance: effectiveStance(h), guttering: isGuttering(h), fuel: torchFuel(h), dimAt: TORCH_DIM,
      dt: rawDt, time: this.elapsed, reducedMotion: this.reduceMotion || this.steadyFlame,
    });
    this.torchGlow = tf.glow;
    const heroFlicker = tf.flicker;
    const dark = tf.dark;
    this.levelGlow = Math.max(0, this.levelGlow - rawDt / 1.6);
    this.heroLight.intensity = Math.max(0, 7.6 + heroFlicker) * this.torchGlow * tf.sputter + this.levelGlow * this.levelGlow * 6;
    this.heroLight.distance = (DungeonRenderer.HERO_LIGHT_RANGE + 1.0) * (0.45 + 0.55 * this.torchGlow);
    // a dying flame reddens toward an ember
    this.heroLight.color.copy(DungeonRenderer.TORCH_WARM).lerp(DungeonRenderer.TORCH_EMBER, Math.max(0, Math.min(1, (0.35 - this.torchGlow) / 0.3)));
    if (this.levelGlow > 0) this.heroLight.color.lerp(DungeonRenderer.LEVEL_GOLD, this.levelGlow * 0.7);
    // the bounce sits just above the floor under the lantern and breathes with it, a beat behind; in the dark it
    // turns into a faint cool fill so the ground at your feet, foes beside you and what you can pick up stay readable
    this.bounceLight.position.set(hPos.x, 0.22, hPos.z);
    this.bounceLight.color.copy(DungeonRenderer.BOUNCE_WARM).lerp(DungeonRenderer.BOUNCE_COOL, dark);
    this.bounceLight.intensity = Math.max((1.15 + heroFlicker * 0.12) * (0.35 + 0.65 * this.torchGlow) * tf.sputter, 0.62 * dark);
    // cool ambient once the flame is gone: the dark reads as blue night, not as black, unlit geometry
    this.hemiLight.color.copy(this.hemiBase.sky).lerp(DungeonRenderer.DARK_SKY, dark * 0.65);
    this.hemiLight.groundColor.copy(this.hemiBase.ground).lerp(DungeonRenderer.DARK_GROUND, dark * 0.5);
    // The dungeon's own ambient never moves with the torch: going out takes away the torch's light and nothing else.
    // (It used to rise by a third in the dark, which handed most of the lost light straight back.)
    this.hemiLight.intensity = this.hemiBase.intensity;
    this.applyMood(rawDt);
    if (this.vision) stepVisionField(this.vision, rawDt, tf.visionFade);
    // embers drift down from a starving flame; smoke curls off a dead wick
    if (!this.reduceMotion && this.heroVisual.root.visible) {
      const tx = hPos.x + Math.sin(this.camYaw) * 0.32 + Math.cos(this.camYaw) * 0.18;
      const tz = hPos.z + Math.cos(this.camYaw) * 0.32 - Math.sin(this.camYaw) * 0.18;
      for (let k = 0; k < tf.embers; k++) {
        this.pool.emit(tx + (Math.random() - 0.5) * 0.12, 1.28, tz + (Math.random() - 0.5) * 0.12,
          (Math.random() - 0.5) * 0.5, 0.25 + Math.random() * 0.5, (Math.random() - 0.5) * 0.5,
          Math.random() < 0.5 ? 0xff8a2a : 0xffc060, 0.045 + Math.random() * 0.03, 0.55 + Math.random() * 0.5, 1.4, { shape: 'spark' });
      }
      for (let k = 0; k < tf.smoke; k++) {
        this.pool.emit(tx + (Math.random() - 0.5) * 0.08, 1.32, tz + (Math.random() - 0.5) * 0.08,
          (Math.random() - 0.5) * 0.12, 0.35 + Math.random() * 0.25, (Math.random() - 0.5) * 0.12,
          0x6e6a66, 0.12 + Math.random() * 0.06, 1.4 + Math.random() * 0.8, -0.05,
          { opacity: 0.22 + 0.2 * Math.random(), turbulence: 0.16, sizeCurve: 'expand' });
      }
    }
    this.placeShadowLight(hPos.x, hPos.z);

    // Keep cool grazing rim light behind the hero relative to camera yaw so silhouettes always separate cleanly
    this.rimLight.target.position.set(hPos.x, 0.4, hPos.z);
    this.rimLight.position.set(
      hPos.x - Math.sin(this.camYaw + 0.42) * 16,
      9.5,
      hPos.z - Math.cos(this.camYaw + 0.42) * 16
    );

    // Gentle organic drift for localized ground mist patches (strictly on explored/visible floor tiles)
    if (this.atmosphereEnabled && this.mistInst && this.mistPatches.length > 0) {
      const mFloor = this.engine.getFloor();
      let anyVisible = false;
      for (let i = 0; i < this.mistPatches.length; i++) {
        const mp = this.mistPatches[i];
        const cell = mFloor.tiles[mp.idx];
        if (!cell?.visible) {
          if (this.mistHadVisible) this.mistInst.setMatrixAt(i, this.hiddenMatrix);
          continue;
        }
        anyVisible = true;
        const driftX = this.reduceMotion ? 0 : Math.sin(this.elapsed * mp.speed + mp.phase) * 0.32;
        const driftZ = this.reduceMotion ? 0 : Math.cos(this.elapsed * mp.speed * 0.8 + mp.phase * 1.3) * 0.28;
        const breathe = this.reduceMotion ? 1 : 0.92 + Math.sin(this.elapsed * 0.75 + mp.phase) * 0.1;
        const sc = mp.scale * breathe;
        this.tmpObj.position.set(mp.x + driftX, mp.baseY, mp.z + driftZ);
        this.tmpObj.rotation.set(0, mp.phase + (this.reduceMotion ? 0 : this.elapsed * 0.04), 0);
        this.tmpObj.scale.set(sc, 1, sc);
        this.tmpObj.updateMatrix();
        this.mistInst.setMatrixAt(i, this.tmpObj.matrix);
      }
      if (anyVisible || this.mistHadVisible) {
        this.mistInst.instanceMatrix.needsUpdate = true;
        this.mistHadVisible = anyVisible;
      }
      this.tmpObj.rotation.set(0, 0, 0);
    }
    // slow pulse in crystal veins and ember cracks (#2588 item 8)
    for (let i = 0; i < this.veinMats.length; i++) {
      this.veinMats[i].emissiveIntensity = 0.55 + Math.sin(this.elapsed * 1.6 + i) * 0.35;
    }
    if (this.seamPulse) this.seamPulse.value = this.reduceMotion ? 1 : 1 + Math.sin(this.elapsed * 1.6) * 0.22;

    // Smoothly scroll water & lava UVs
    this.waterUniforms.uWaterTime.value = this.reduceMotion ? 0 : this.elapsed;
    this.waterUniforms.uWaterSwell.value = this.reduceMotion ? 0 : 1;
    this.waterRings.step(dt);
    this.textures.lava.offset.set(this.elapsed * 0.05, -this.elapsed * 0.04);
    // magma currents creep (frozen under reduced motion); fissure cores breathe slowly, never flash
    this.lavaUniforms.uLavaTime.value = this.reduceMotion ? 0 : this.elapsed;
    this.fissurePulse.value = this.reduceMotion ? 1 : 0.9 + Math.sin(this.elapsed * 0.9) * 0.1;

    // Smooth foreground wall cutaway interpolation (skip full scan when settled and hero/camera/allies/visibility unchanged)
    if (this.wallInst && this.wallScales.length === this.wallCoords.length) {
      const floor = this.engine.getFloor();
      let allyKey = '';
      if (this.allyVisuals.size > 0) {
        for (const ally of this.allyVisuals.values()) {
          allyKey += `|${(ally.root.position.x * 20) | 0},${(ally.root.position.z * 20) | 0}`;
        }
      }
      const cutKey = `${this.builtDepth}|${this.engine.state.turn}|${(hPos.x * 20) | 0},${(hPos.z * 20) | 0}|${(this.camYaw * 100) | 0}${allyKey}`;
      if (cutKey !== this.wallCutawayKey) {
        this.wallCutawayKey = cutKey;
        this.wallCutawaySettled = false;
      }
      if (!this.wallCutawaySettled) {
        const mark = floor.inscription;
        const carving = mark?.seen && this.propMap.get('inscription')?.obj;
        const camDirX = -Math.sin(this.camYaw);
        const camDirZ = -Math.cos(this.camYaw);
        let dirty = false;
        const wLerp = Math.min(1, dt * 10);
        for (let i = 0; i < this.wallCoords.length; i++) {
          const { x, y, idx } = this.wallCoords[i];
          if (!this.wallShown[idx]) continue;
          const relX = x - hPos.x;
          const relZ = y - hPos.z;
          let inFront = relX * camDirX + relZ * camDirZ < -0.2 && relX * relX + relZ * relZ < 27.04;
          if (!inFront && this.allyVisuals.size > 0) {
            for (const ally of this.allyVisuals.values()) {
              const ax = x - ally.root.position.x;
              const az = y - ally.root.position.z;
              if (ax * camDirX + az * camDirZ < -0.2 && ax * ax + az * az < 12.96) {
                inFront = true;
                break;
              }
            }
          }
          const targetS = inFront ? 0.22 : 1.0;
          const curS = this.wallScales[i];
          if (Math.abs(targetS - curS) > 0.005) {
            const nextS = curS + (targetS - curS) * wLerp;
            this.wallScales[i] = nextS;
            this.placeWall(i, nextS);
            dirty = true;
          }
          if (carving && mark.x === x && mark.y === y) carving.scale.y = this.wallScales[i];
        }
        if (dirty) {
          this.flushWalls();
          this.shadowDirty = true;
        } else {
          this.wallCutawaySettled = true;
        }
      }
    }

    // Grounded rising embers strictly above visible wall torches
    for (const mote of this.ambientMotes) {
      // embers rise over the torches that hold a pooled light (the nearest visible ones)
      const slot = this.torchPool.length ? this.torchPool[mote.torchIdx % this.torchPool.length] : null;
      const torch = slot && slot.torch >= 0 && slot.level > 0.3 ? this.torchLights[slot.torch] : undefined;
      const show = this.atmosphereEnabled && !this.reduceMotion && this.particleQuality !== 'low' && Boolean(torch && torch.flame.visible);
      if (show && torch) {
        const life = (this.elapsed * mote.speed + mote.phase) % 1;
        // Embers spark white-hot, cool to torch colour, drift wider as they rise and wink out
        this.emberCol.setHex(0xfff1c4).lerp(this.emberTint.setHex(this.emberHex), Math.min(1, life * 1.8));
        if (life > 0.6) this.emberCol.multiplyScalar(1 - (life - 0.6) * 1.2);
        const spread = 0.04 + life * 0.08;
        const pop = Math.min(1, life * 8);
        this.pool.setStatic(
          mote.slot,
          torch.x - 0.04 + mote.offX + Math.sin(this.elapsed * 3.5 + mote.phase) * spread,
          1.02 + life * 0.6 + life * life * 0.15,
          torch.y + mote.offZ + Math.cos(this.elapsed * 3.0 + mote.phase) * spread,
          this.emberCol.getHex(),
          0.05 * pop * Math.max(0.1, 1 - life),
          0.85 * (1 - life * life)
        );
      } else {
        this.pool.setStatic(mote.slot, 0, 0, 0, 0, 0, 0);
      }
    }

    // Melee crescent slash arcs
    for (let i = this.slashes.length - 1; i >= 0; i--) {
      const sl = this.slashes[i];
      sl.age += dt;
      if (sl.age >= sl.duration || !visibleEffectTile(this.engine.getFloor(), Math.round(sl.mesh.position.x), Math.round(sl.mesh.position.z))) {
        this.fxGroup.remove(sl.mesh);
        disposeObject(sl.mesh);
        this.slashes.splice(i, 1);
      } else {
        const prog = sl.age / sl.duration;
        sl.mesh.scale.setScalar(0.9 + prog * 0.35);
        if (sl.sweepZ && sl.sweepBaseZ !== undefined) {
          sl.mesh.rotation.z = sl.sweepBaseZ + sl.sweepZ * (prog - 0.5);
        }
        const op = (sl.alpha ?? 1) * Math.pow(1 - prog, 1.5);
        (sl.mesh.material as THREE.MeshBasicMaterial).opacity = op;
        for (const ch of sl.mesh.children) ((ch as THREE.Mesh).material as THREE.MeshBasicMaterial).opacity = op;
      }
    }

    // Flicker wall torch flames; the pooled point lights follow the nearest visible torches
    for (const t of this.torchLights) {
      if (!t.flame.visible) continue;
      if (this.reduceMotion) {
        t.flame.scale.setScalar(1);
        t.flame.rotation.set(0, 0, 0);
        continue;
      }
      const e = this.elapsed;
      const p = t.phase;
      // Layered noise: slow breathing + fast lick + rare gutter dip, so torches never pulse in lockstep
      const heat = torchHeat(e, p, false);
      const lick = heat * 0.32 + Math.sin(e * 23.7 + p * 2.1) * 0.04;
      const h = 1 + heat * 0.16;
      const w = 1 - heat * 0.055;
      t.flame.scale.set(w, h, w);
      // Gentle sway/lean as if caught in a draught
      t.flame.rotation.z = Math.sin(e * 2.3 + p) * 0.09 + Math.sin(e * 6.1 + p * 1.7) * 0.04;
      t.flame.rotation.x = Math.cos(e * 1.9 + p * 0.8) * 0.06;
      const [outer, core, tip] = t.flame.children;
      if (outer) outer.rotation.y = e * 1.6 + p;
      if (core) {
        core.rotation.y = -e * 2.4 + p;
        core.scale.set(0.85, 1.2 + Math.sin(e * 19 + p) * 0.1, 0.85);
      }
      if (tip) {
        tip.position.x = Math.sin(e * 7.3 + p * 1.9) * 0.02;
        tip.position.y = 0.15 + Math.sin(e * 11 + p) * 0.025;
        tip.scale.y = 0.8 + Math.max(0, lick) * 1.4;
      }
    }
    this.updateTorchPool(dt);
    this.updateCelebration(dt);
    this.updateGlow();

    // Animate swinging doors on their hinges over ~150ms (#2582 item 4)
    if (this.doorSwingAnims.size > 0) {
      this.shadowDirty = true;
      for (const [key, anim] of this.doorSwingAnims.entries()) {
        anim.age += rawDt;
        const p = Math.min(1, anim.age / anim.duration);
        const ease = 1 - Math.pow(1 - p, 3);
        const openFrac = anim.opening ? ease : 1 - ease;
        for (const child of this.propsGroup.children) {
          if (child.userData.doorKey === key) {
            const hinge = (child.userData.doorHinge as THREE.Object3D | undefined) ?? child;
            hinge.rotation.y = (child.userData.doorBaseYaw as number) + openFrac * DOOR_SWING;
          }
        }
        if (p >= 1) this.doorSwingAnims.delete(key);
      }
    }

    // Chest lids: creak loose, swing back on the hinges with some weight, knock against the stop and settle
    if (this.chestOpenAnims.size > 0) {
      this.shadowDirty = true;
      for (const [key, anim] of this.chestOpenAnims.entries()) {
        anim.age += rawDt;
        const t = anim.age * anim.speed;
        if (!anim.glinted && t >= CHEST_GLINT_AT) {
          anim.glinted = true;
          const [cx, cy] = key.split(',').map(Number);
          this.chestGlintBurst(cx, cy);
        }
        for (const child of this.propsGroup.children) {
          if (child.userData.chestTile !== key) continue;
          const lid = child.userData.chestLid as THREE.Object3D | undefined;
          if (lid) lid.rotation.x = chestLidAngle(t);
        }
        if (t >= CHEST_OPEN_DURATION) this.chestOpenAnims.delete(key);
      }
    }

    this.works.tick(this.elapsed, this.reduceMotion);
    if (this.gateFalls.size > 0) this.shadowDirty = true;
    for (const [key, age] of this.gateFalls) {
      const gate = this.propMap.get(`dropgate:${key}`)?.obj;
      const t = Math.min(1, (age + dt) / 0.22);
      if (gate) gate.position.y = 1.02 * (1 - t * t);
      if (t >= 1 || !gate) this.gateFalls.delete(key);
      else this.gateFalls.set(key, age + dt);
    }

    // Animate props (bobbing items, swaying grass, flickering fire, swirling poison mist)
    this.fireSmokeAllowance = Math.min(2, this.fireSmokeAllowance + dt * 4);
    this.fireEmberAllowance = Math.min(4, this.fireEmberAllowance + dt * 8);
    this.fireTransitions = 0;
    this.fireHalos.length = 0;
    const fireDone: THREE.Object3D[] = [];
    let grassSubjects: { x: number; y: number }[] | null = null;
    for (const child of this.propsGroup.children) {
      if (child.userData.bob !== undefined) {
        child.position.y = ((child.userData.bobBase as number) ?? 0.05) + Math.sin(this.elapsed * 3.5 + child.userData.bob) * ((child.userData.bobAmp as number) ?? 0.06);
        child.rotation.y += dt * 1.4;
      } else if (child.userData.idle !== undefined) {
        // quest figures breathe, turn slowly to face the hero, and their lantern or candle gutters
        const ph = (child.userData.phase as number) ?? 0;
        const body = child.children[1];
        if (body && !this.reduceMotion) body.scale.y = 1 + Math.sin(this.elapsed * 1.7 + ph) * 0.012;
        if (child.userData.idle) {
          const hp = this.heroVisual.root.position;
          const want = Math.atan2(hp.x - child.position.x, hp.z - child.position.z);
          let d = want - child.rotation.y;
          d = Math.atan2(Math.sin(d), Math.cos(d));
          child.rotation.y += d * Math.min(1, dt * 2.2);
        }
        const glow = child.userData.glow as THREE.Object3D | null | undefined;
        if (glow) {
          const f = this.reduceMotion ? 1 : 1 + Math.sin(this.elapsed * 13 + ph) * 0.12 + Math.sin(this.elapsed * 23.7 + ph * 2) * 0.07;
          scaleNpcGlow(child, f);
        }
      } else if (child.userData.swayGroup) {
        const tile = child.userData.grassTile as { x: number; y: number } | undefined;
        if (tile) {
          grassSubjects ??= this.thingsInView();
          partGrass(child, grassCovers(tile.x, tile.y, grassSubjects, this.camYaw), dt, this.reduceMotion);
        }
        if (!swayInstancedGrass(child, this.elapsed, this.reduceMotion)) swayGrass(child, this.elapsed, this.reduceMotion);
      } else if (child.userData.fireLayers) {
        // fireLifecycle: catch → burn → die down with the turns left → embers → smoke → scorch. Each tongue still
        // licks on its own beat; the whole fire scales with the eased intensity, and the light only ever fades.
        const life = child.userData.fireLife as FireLife | undefined;
        // real time (not the 50 ms-capped frame step), so the fade lasts as long on a slow phone as a fast desktop
        const look = life ? stepFire(life, Math.min(0.5, this.lastFrameSec)) : null;
        const layers = child.userData.fireLayers as THREE.Object3D[];
        const glow = child.userData.fireGlow as THREE.Object3D | undefined;
        const mats = child.userData.fireMats as { bed: THREE.MeshBasicMaterial; glow: THREE.MeshBasicMaterial; ember: THREE.MeshBasicMaterial } | undefined;
        const flameK = look ? look.flame : 1;
        if (look && look.stage !== 'burning' && look.stage !== 'diminishing') this.fireTransitions++;
        if (look?.stage === 'out') {
          fireDone.push(child);
          continue;
        }
        if (glow) {
          const phase = child.userData.firePhase as number;
          const flicker = this.reduceMotion ? 1 : 1 + 0.035 * Math.sin(this.elapsed * 7 + phase) + 0.025 * Math.sin(this.elapsed * 13.1 + phase * 1.7);
          glow.scale.setScalar(1.1 * flicker * (look ? look.glowScale : 1));
        }
        if (mats && look) {
          mats.glow.opacity = 0.9 * look.glowOpacity;
          mats.bed.opacity = 0.6 * look.scorch;
          // embers cool from orange to soot
          mats.ember.color.setRGB(0.16 + 0.84 * look.ember, 0.08 + 0.4 * look.ember, 0.05 + 0.09 * look.ember);
        }
        for (const t of layers) {
          const [sc, h] = t.userData.base as [number, number];
          const ph = t.userData.ph as number;
          t.visible = flameK > 0.02;
          if (!t.visible) continue;
          const lick = this.reduceMotion ? 0 : Math.sin(this.elapsed * 11 + ph) * 0.14 + Math.sin(this.elapsed * 17.3 + ph * 1.9) * 0.08;
          const w = sc * (0.55 + 0.45 * flameK);
          t.scale.set(w * (1 - lick * 0.35), h * flameK * (1 + lick), w * (1 - lick * 0.35));
          if (!this.reduceMotion) {
            t.rotation.x = Math.sin(this.elapsed * 3.1 + ph) * 0.09;
            t.rotation.z = Math.cos(this.elapsed * 2.7 + ph) * 0.09;
          }
        }
        const p = child.position;
        const fireFloor = this.engine.getFloor();
        const fireX = Math.round(p.x), fireZ = Math.round(p.z);
        const fireVisible = fireX >= 0 && fireZ >= 0 && fireX < fireFloor.width && fireZ < fireFloor.height && fireFloor.tiles[fireZ * fireFloor.width + fireX]?.visible;
        if (fireVisible && look) this.fireHalos.push({ x: p.x, z: p.z, k: look.glowOpacity * 0.55, s: look.glowScale });
        const sparkRate = look ? look.sparkRate : 2.5;
        const smokeRate = look ? look.smokeRate : 2;
        const sparkTop = 0.2 + 0.25 * Math.max(0.3, flameK);
        if (fireVisible && this.fireEmberAllowance >= 1 && this.particleQuality !== 'low' && !this.reduceMotion && Math.random() < dt * sparkRate) {
          this.fireEmberAllowance--;
          this.pool.emit(p.x + (Math.random() - 0.5) * 0.3, sparkTop, p.z + (Math.random() - 0.5) * 0.3, (Math.random() - 0.5) * 0.3, 0.6 + Math.random() * 0.6 + flameK * 0.4, (Math.random() - 0.5) * 0.3, Math.random() < 0.5 ? 0xffb040 : 0xff6a20, 0.05, 0.7 + Math.random() * 0.4, -0.6);
        }
        if (fireVisible && this.fireSmokeAllowance >= 1 && this.particleQuality !== 'low' && !this.reduceMotion && Math.random() < dt * smokeRate) {
          this.fireSmokeAllowance--;
          const out = look ? look.stage === 'embers' || look.stage === 'smoke' : false;
          this.pool.emit(p.x + (Math.random() - 0.5) * 0.16, out ? 0.18 : 0.72 * Math.max(0.5, flameK), p.z + (Math.random() - 0.5) * 0.16,
            (Math.random() - 0.5) * 0.18, 0.38 + Math.random() * 0.2, (Math.random() - 0.5) * 0.18,
            out ? 0x58524c : 0x69615a, 0.09, 0.9 + Math.random() * 0.4, -0.06,
            { opacity: out ? 0.22 : 0.28, turbulence: 0.12, sizeCurve: 'expand' });
        }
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
    // burnt-out fires: the smoke has thinned; drop the prop and leave a scorch mark where it burnt
    for (const obj of fireDone) {
      const key = obj.userData.fireKey as string;
      const entry = this.propMap.get(key);
      if (entry?.obj !== obj) continue;
      this.propsGroup.remove(obj);
      disposeObject(obj);
      this.propMap.delete(key);
      const at = key.slice(5);
      const [sx, sy] = at.split(',').map(Number);
      if (this.engine.getFloor().tiles[sy * this.engine.getFloor().width + sx]?.type === TileType.Water) continue;
      this.scorchTiles.add(at);
      // placed now (not on the next turn) so the soot left by the bed carries straight on
      const R = this.sharedRes();
      const m = new THREE.Mesh(R.fireBedGeo as THREE.BufferGeometry, R.scorchMat as THREE.Material);
      m.position.set(sx, 0.009, sy);
      m.rotation.y = (sx * 1.7 + sy * 2.3) % Math.PI;
      m.scale.setScalar(0.85);
      this.propsGroup.add(m);
      this.propMap.set(`scorch:${at}`, { obj: m, sig: 's', idx: entry.idx });
    }

    // Projectiles with coloured trails & impact flash (#2579 item 9)
    for (let i = this.projectiles.length - 1; i >= 0; i--) {
      const p = this.projectiles[i];
      // A moving projectile must disappear if its path leaves current visibility.
      const dropGlow = () => {
        if (!p.glow) return;
        this.fxGroup.remove(p.glow);
        disposeObject(p.glow);
        p.glow = undefined;
      };
      if (!visibleEffectPath(this.engine.getFloor(), p.from.x, p.from.z, p.to.x, p.to.z)) {
        this.fxGroup.remove(p.mesh);
        this.projectilePool.release(p.mesh);
        dropGlow();
        this.projectiles.splice(i, 1);
        continue;
      }
      p.t += dt / p.duration;
      if (p.t < 0) continue; // still on the string
      p.mesh.visible = true;
      if (p.t >= 1) {
        // Arrival alone does not imply a hit; the authoritative contact cue supplies impacts. A spell still lights
        // the spot it reaches for a moment, as a fire or a flash would.
        this.fxGroup.remove(p.mesh);
        this.projectilePool.release(p.mesh);
        // The attack event alone decides whether anything was struck. Ending a flight
        // must not produce an impact burst on a miss.
        dropGlow();
        this.projectiles.splice(i, 1);
        // whatever it was meant for, it went into the water there
        this.waterImpact(p.to.x, p.to.z, p.style === 'arrow' || p.style === 'bolt' ? 0.45 : 0.8, p.to.x - p.from.x, p.to.z - p.from.z);
      } else {
        positionProjectile(p.mesh, p.from, p.to, p.t, p.style);
        animateProjectile(p.mesh, p.style, this.elapsed, this.reduceMotion || !this.combatFlashes);
        if (p.light) {
          p.light.position.set(p.mesh.position.x, p.mesh.position.y + 0.15, p.mesh.position.z);
        }
        if (p.glow) {
          p.glow.position.set(p.mesh.position.x, 0.035, p.mesh.position.z);
          (p.glow.material as THREE.MeshBasicMaterial).opacity = 0.5 * Math.min(1, p.t * 4);
        }
        const r = trailRecipe(p.style, p.color);
        p.trailAccum += dt;
        if (p.trailAccum >= r.every) {
          p.trailAccum = 0;
          const tp = p.mesh.position;
          this.pool.emit(tp.x, tp.y, tp.z, (Math.random() - 0.5) * r.spread, r.rise, (Math.random() - 0.5) * r.spread, r.color, r.size, r.life, r.gravity, { shape: r.shape });
        }
      }
    }

    this.animateBrews(dt);

    // Transient 3D FX (Level-up light pillars, wand beams/cones, shockwave rings, frost patches)
    for (let i = this.transientFx.length - 1; i >= 0; i--) {
      const fx = this.transientFx[i];
      fx.age += rawDt;
      const path = fx.mesh.userData.effectPath as [number, number, number, number] | undefined;
      const footprint = fx.kind === 'ring' ? 0.34 * (1 + Math.min(1, fx.age / fx.life) * 3.8) : fx.kind === 'patch' ? 0.9 : 0;
      const visible = path ? visibleEffectPath(this.engine.getFloor(), ...path) : visibleEffectFootprint(this.engine.getFloor(), fx.mesh.position.x, fx.mesh.position.z, footprint);
      if (fx.kind === 'echo') fx.mesh.visible = visible; // a figure may step out of sight and back
      if (fx.age >= fx.life || (!visible && fx.kind !== 'echo')) {
        this.fxGroup.remove(fx.mesh);
        disposeObject(fx.mesh);
        this.transientFx.splice(i, 1);
      } else {
        const prog = fx.age / fx.life;
        if (fx.kind === 'echo') {
          const m = fx.mesh as THREE.Mesh;
          const p = Math.max(0, prog);
          (m.material as THREE.MeshBasicMaterial).opacity = fx.age < 0 ? 0 : (fx.peak ?? 0.5) * Math.min(1, p / 0.18) * Math.min(1, (1 - p) / 0.3);
          const path = fx.path!;
          const t = p * (path.length - 1), i = Math.min(path.length - 2, Math.floor(t));
          if (i >= 0) m.position.set(path[i].x + (path[i + 1].x - path[i].x) * (t - i), 0, path[i].y + (path[i + 1].y - path[i].y) * (t - i));
          m.rotation.y = this.camYaw;
          if (fx.pose === 'kneel') m.scale.y = 0.72 - 0.1 * Math.sin(Math.min(1, p * 1.6) * Math.PI);
          else if (!this.reduceMotion && fx.pose === 'work') m.rotation.z = 0.28 * Math.sin(fx.age * 5.2);
          else if (!this.reduceMotion && fx.pose === 'walk' && path.length > 1) m.position.y = Math.abs(Math.sin(fx.age * 6.5)) * 0.035;
        } else if (fx.kind === 'figment') {
          // thickens slowly, stands, thins away; it never pops in or flashes
          const m = fx.mesh as THREE.Mesh;
          (m.material as THREE.MeshBasicMaterial).opacity = (fx.peak ?? 0.5) * Math.min(1, prog / 0.3) * Math.min(1, (1 - prog) / 0.45);
          m.rotation.y = this.camYaw;
          if (!this.reduceMotion && fx.spin) {
            m.position.x += Math.cos(this.camYaw) * fx.spin * rawDt;
            m.position.z -= Math.sin(this.camYaw) * fx.spin * rawDt;
          }
        } else if (fx.kind === 'ring') {
          fx.mesh.scale.setScalar(1 + prog * 3.8);
          ((fx.mesh as THREE.Mesh).material as THREE.MeshBasicMaterial).opacity = 0.85 * (1 - prog);
        } else if (fx.kind === 'pillar') {
          fx.mesh.scale.set(1 + prog * 0.5, 1, 1 + prog * 0.5);
          ((fx.mesh as THREE.Mesh).material as THREE.MeshBasicMaterial).opacity = 0.5 * (1 - prog);
        } else if (fx.kind === 'rune' || fx.kind === 'glow') {
          // ease out as it spreads; fade in over the first fifth, hold, fade out over the last half
          const [s0, s1] = fx.grow ?? [1, 1];
          const ease = 1 - Math.pow(1 - prog, 3);
          fx.mesh.scale.setScalar(s0 + (s1 - s0) * ease);
          if (fx.spin && !this.reduceMotion) fx.mesh.rotation.z += fx.spin * Math.PI * 2 * rawDt;
          const env = Math.min(1, prog / 0.2) * Math.min(1, (1 - prog) / 0.5);
          ((fx.mesh as THREE.Mesh).material as THREE.MeshBasicMaterial).opacity = (fx.peak ?? 0.8) * env;
        } else if (fx.kind === 'embers') {
          // rising sparks of the level-up, let out a few at a time while the circle turns
          const want = Math.ceil((fx.left ?? 0) * (1 - prog));
          const p0 = fx.mesh.position;
          while ((fx.left ?? 0) > want) {
            fx.left = (fx.left ?? 0) - 1;
            const a = Math.random() * Math.PI * 2;
            const r = 0.15 + Math.random() * 0.55;
            this.pool.emit(p0.x + Math.cos(a) * r, 0.1 + Math.random() * 0.3, p0.z + Math.sin(a) * r, Math.cos(a) * 0.12, 0.9 + Math.random() * 0.9, Math.sin(a) * 0.12, Math.random() < 0.3 ? 0xfff3c4 : fx.color ?? 0xf5b942, 0.06 + Math.random() * 0.05, 0.9 + Math.random() * 0.6, -0.3, { shape: 'soft', turbulence: 0.25 });
          }
        } else if (fx.kind === 'cone' || fx.kind === 'patch') {
          ((fx.mesh as THREE.Mesh).material as THREE.MeshBasicMaterial).opacity = (this.combatFlashes ? 0.58 : 0.2) * (1 - prog);
        } else if (fx.kind === 'beam') {
          const mat = (fx.mesh as THREE.Mesh | THREE.Line).material as THREE.Material & { opacity: number };
          mat.opacity = (this.combatFlashes ? 1 : 0.2) * (1 - prog);
        }
      }
    }

    // Ambient Region Particles (#2579 item 12, #2583: strictly over visible floor tiles, no blue rain in void)
    this.ensureRegionParticles();
    const curFloor = this.engine.getFloor();
    for (const rp of this.regionParticles) {
      if (this.builtRegion === 'metropolis') {
        rp.y += rawDt * rp.speed * 0.85;
        if (rp.y > 2.2) rp.y = 0.2;
      } else if (this.builtRegion === 'halls') {
        rp.y -= rawDt * rp.speed * 0.55;
        if (rp.y < 0.15) rp.y = 2.2;
      } else {
        rp.y = Math.max(0.2, Math.min(1.9, rp.y + Math.sin(this.elapsed * 1.4 + rp.phase) * rawDt * 0.18));
      }
      const px = hPos.x + rp.offX + Math.sin(this.elapsed * 0.7 + rp.phase) * 0.28;
      const pz = hPos.z + rp.offZ + Math.cos(this.elapsed * 0.65 + rp.phase) * 0.28;
      const tx = Math.round(px);
      const tz = Math.round(pz);
      const tile =
        tx >= 0 && tz >= 0 && tx < curFloor.width && tz < curFloor.height
          ? curFloor.tiles[tz * curFloor.width + tx]
          : null;
      const overVisibleFloor = Boolean(
        tile && tile.visible && tile.type !== TileType.Wall && tile.type !== TileType.DoorSecret && tile.type !== TileType.Chasm
      );
      const m = this.regionMote;
      this.pool.setStatic(rp.slot, px, Math.max(0.15, rp.y), pz, m.color, m.size, overVisibleFloor ? m.alpha : 0);
    }

    // Themed-room life: drips from the vault, dust sifting down, shrine motes, brazier embers; water stirs
    this.updateAmbientLife(rawDt, curFloor, hPos);

    // Region Arrival Camera Sweep (#2580 item 9)
    if (this.regionSweepTimer > 0) {
      this.regionSweepTimer = Math.max(0, this.regionSweepTimer - rawDt);
      const p = this.regionSweepTimer / 1.4;
      this.camYaw = this.regionSweepYawBase + Math.sin(p * Math.PI) * 0.16;
    }

    // Particles
    this.pool.update(dt, this.glowMat.uniforms.uScale.value as number, curFloor);

    // Fading floor hit splats (#2575)
    this.floorSplats.update(rawDt, (x, z) => visibleEffectTile(curFloor, x, z));

    // Camera follow & isometric placement. Following the hero, the target leans a little toward nearby foes or the
    // room's middle (cameraComposition.ts); recomputed per turn, eased slowly, so fast turns don't make it swim.
    this.frameRoom();
    if (this.followHero) {
      const st = this.engine.state;
      const fl = this.engine.getFloor();
      const key = `${st.turn}|${st.hero.x},${st.hero.y}|${fl.depth}|${this.camera.zoom.toFixed(2)}`;
      if (key !== this.composeKey) {
        this.composeKey = key;
        const viewH = (this.frustumSize * this.camModeZoom) / Math.max(0.1, this.camera.zoom);
        const lean = composeLean({
          hero: st.hero,
          floor: fl,
          foes: fl.enemies,
          points: [fl.exit, ...fl.chests.filter((c) => !c.opened)],
          maxLean: viewH * 0.16,
          solid: this.composeSolidSet,
          doorTypes: this.composeDoorSet,
          rangedTarget: fl.enemies.find((e) => e.hp > 0 && !e.isAlly && fl.tiles[e.y * fl.width + e.x]?.visible && Math.max(Math.abs(e.x - st.hero.x), Math.abs(e.y - st.hero.y)) > 1.6) ?? null,
        });
        this.composeGoal.set(lean.x, 0, lean.z);
      }
    } else {
      this.composeGoal.set(0, 0, 0);
    }
    // a landmark's moment: lean further toward it, unless something awake is close (the fight comes first)
    if (this.landmarkBeat) {
      const beat = this.landmarkBeat;
      const st = this.engine.state;
      const fl = this.engine.getFloor();
      const threat = fl.enemies.some((e) => e.hp > 0 && !e.isAlly && e.aiState === 'hunting' && Math.max(Math.abs(e.x - st.hero.x), Math.abs(e.y - st.hero.y)) <= 7);
      if (this.elapsed > beat.until || threat || !this.followHero) {
        this.landmarkBeat = null;
        this.composeKey = '';
      } else {
        const viewH = (this.frustumSize * this.camModeZoom) / Math.max(0.1, this.camera.zoom);
        const dx = beat.x - st.hero.x;
        const dz = beat.z - st.hero.y;
        const len = Math.hypot(dx, dz);
        const cap = viewH * 0.24;
        const k = len > cap ? cap / len : 0.7;
        this.composeGoal.set(dx * k, 0, dz * k);
      }
    }
    this.composeNow.lerp(this.composeGoal, 1 - Math.exp(-2.6 * Math.min(0.5, rawDt)));
    if (this.composeNow.distanceToSquared(this.composeGoal) < 1e-5) this.composeNow.copy(this.composeGoal);
    const desiredTarget = this.roomView
      ? this.desiredTargetTmp.set(this.roomView.x, 0, this.roomView.z)
      : this.followHero
      ? this.desiredTargetTmp.set(hPos.x + this.composeNow.x, 0, hPos.z + this.composeNow.z)
      : this.desiredTargetTmp.set(hPos.x + this.panOffset.x, 0, hPos.z + this.panOffset.z);
    // Follow the already interpolated hero closely. Manual pan and hit-stop retain their slower easing.
    const followRate = this.roomView ? (this.reduceMotion ? 1000 : 6) : this.followHero ? 14 : 8;
    const camK = dt < rawDt ? Math.min(1, dt * 8) : 1 - Math.exp(-followRate * Math.min(0.5, this.lastFrameSec));
    this.camTarget.lerp(desiredTarget, camK);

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

    // camera pitch/framing glide toward the chosen mode (or the photo-mode tilt)
    this.camPitch += (this.camPitchTarget - this.camPitch) * Math.min(1, rawDt * 6);
    if (Math.abs(this.camModeZoomTarget - this.camModeZoom) > 0.002) {
      this.camModeZoom += (this.camModeZoomTarget - this.camModeZoom) * Math.min(1, rawDt * 6);
      this.handleResize();
    }
    const camR = Math.hypot(24, 21);
    const camDist = Math.cos(this.camPitch) * camR;
    const camElev = Math.sin(this.camPitch) * camR;
    this.camera.position.set(
      this.camTarget.x + Math.sin(this.camYaw) * camDist + shakeX,
      camElev,
      this.camTarget.z + Math.cos(this.camYaw) * camDist + shakeZ
    );
    this.camera.lookAt(this.camTarget.x + shakeX, 0, this.camTarget.z + shakeZ);
    if (this.viewCam === this.persp) {
      // same direction and framing as the orthographic view: the visible height at the hero matches the frustum
      const fs = (this.camera.top - this.camera.bottom) / this.camera.zoom;
      const d = fs / 2 / Math.tan(THREE.MathUtils.degToRad(this.persp.fov / 2));
      this.perspTargetTmp.set(this.camTarget.x + shakeX, 0, this.camTarget.z + shakeZ);
      this.perspDirTmp.copy(this.camera.position).sub(this.perspTargetTmp).normalize();
      this.persp.position.copy(this.perspTargetTmp).addScaledVector(this.perspDirTmp, d);
      this.persp.lookAt(this.perspTargetTmp);
      const w = Math.max(1, this.container.clientWidth);
      const h = Math.max(1, this.container.clientHeight);
      if (this.persp.aspect !== w / h) this.persp.aspect = w / h;
      const vo = this.camera.view;
      if (vo && vo.enabled) this.persp.setViewOffset(w, h, vo.offsetX, vo.offsetY, w, h);
      else this.persp.clearViewOffset();
      this.persp.updateProjectionMatrix();
    }
    if (this.renderPass) this.renderPass.camera = this.viewCam;

    // Calibrate linear depth fog to active camera distance so the hero's room stays crisp and clear (0% dimming),
    // while far explored corridors and edges recede gently into cool atmospheric shadow.
    if (this.scene.fog instanceof THREE.Fog) {
      const activeCamDist =
        this.viewCam === this.persp
          ? this.persp.position.distanceTo(this.camTarget)
          : camR;
      const isClose = this.viewCam === this.persp;
      // zoomed out past the old limit, the far edge of the view is further off: push the fog back with it
      const wide = Math.max(0, Math.max(this.frustumSize, this.roomView ? this.frustumSize * this.camModeZoom : 0) - 24) * 0.6;
      this.scene.fog.near = activeCamDist + (isClose ? 5.5 : 7.5) + wide;
      this.scene.fog.far = activeCamDist + (isClose ? 22.0 : 30.0) + wide;
    }

    this.updateModelLod(now);
    this.syncPointLightOcclusion();
    if (
      this.singlePassDirty ||
      this.lastSceneCounts[0] !== this.fxGroup.children.length ||
      this.lastSceneCounts[1] !== this.propsGroup.children.length ||
      this.lastSceneCounts[2] !== this.actorsGroup.children.length ||
      this.lastSceneCounts[3] !== this.worldGroup.children.length
    ) {
      drawInOnePass(this.scene);
      this.singlePassDirty = false;
      this.lastSceneCounts[0] = this.fxGroup.children.length;
      this.lastSceneCounts[1] = this.propsGroup.children.length;
      this.lastSceneCounts[2] = this.actorsGroup.children.length;
      this.lastSceneCounts[3] = this.worldGroup.children.length;
    }
    this.renderer.info.reset();
    this.gpuTimer?.begin(now);
    const compact = beginCompactDraw(this.worldGroup, this.viewCam);
    if (this.shadowDirty && this.renderer.shadowMap.enabled) {
      this.renderer.shadowMap.needsUpdate = true;
      this.shadowDirty = false;
    }
    try {
      if (this.postEnabled) {
        this.composer.render();
      } else {
        this.renderer.render(this.scene, this.viewCam);
      }
    } finally {
      endCompactDraw(compact);
      this.gpuTimer?.end();
    }
    // frame rate and CPU time per drawn frame, averaged each second (#2588 item 10)
    this.pacer.recordDrawnFrame(now, performance.now() - cpuStart);
    this.prepareAhead(now);
    // layout telemetry for the screen-size checks (#2587): share of the canvas width the visible floor spans
    if (this.litSpanTick++ % 30 === 1) {
      const fl = this.engine.getFloor();
      let lo = Infinity;
      let hi = -Infinity;
      const v = this.litSpanTmp;
      for (let i = 0; i < fl.tiles.length; i++) {
        const t = fl.tiles[i];
        if (!t.visible || isOpaque(t.type)) continue;
        v.set(i % fl.width, 0, Math.floor(i / fl.width)).project(this.viewCam);
        if (v.x < lo) lo = v.x;
        if (v.x > hi) hi = v.x;
      }
      if (hi > lo) this.container.dataset.litSpan = (Math.min(1, hi) - Math.max(-1, lo)) / 2 + '';
    }

    // Project floating combat text to 2D screen coordinates
    if (this.callbacks.onFloatersUpdate && this.floaters.length > 0) {
      const w = this.container.clientWidth;
      const h = this.container.clientHeight;
      const projected: ProjectedFloater[] = [];
      for (let i = this.floaters.length - 1; i >= 0; i--) {
        const fl = this.floaters[i];
        fl.age += dt;
        if (fl.age >= fl.duration || !visibleEffectTile(this.engine.getFloor(), Math.round(fl.worldX), Math.round(fl.worldZ))) {
          this.floaters.splice(i, 1);
          continue;
        }
        // fast rise that eases out, a quick pop on arrival, and a fade only in the last third
        const k = fl.age / fl.duration;
        const rise = 1 - (1 - k) * (1 - k);
        const v = new THREE.Vector3(fl.worldX, fl.worldY + rise * 0.75, fl.worldZ);
        v.project(this.viewCam);
        const pop = this.reduceMotion || fl.age >= 0.14 ? 1 : 1 + (1 - fl.age / 0.14) * 0.55;
        projected.push({
          id: fl.id,
          text: fl.text,
          color: fl.color,
          x: (v.x * 0.5 + 0.5) * w + fl.drift * Math.min(1, fl.age / 0.2),
          y: (-v.y * 0.5 + 0.5) * h + fl.lift,
          opacity: k < 0.66 ? 1 : Math.max(0, (1 - k) / 0.34),
          scale: fl.scale * pop,
          kind: fl.kind,
        });
      }
      this.hadProjectedFloaters = projected.length > 0;
      this.callbacks.onFloatersUpdate(projected);
    } else if (this.callbacks.onFloatersUpdate && this.hadProjectedFloaters) {
      this.hadProjectedFloaters = false;
      this.callbacks.onFloatersUpdate([]);
    }
  }

  public dispose(): void {
    cancelAnimationFrame(this.rafId);
    programKeepers.delete(this.programKeeper);
    this.programKeeper.dispose();
    this.shaderWarmup.dispose();
    this.works.clear();
    window.clearTimeout(this.contextLostTimer);
    this.crashed = true;
    if (this.hadProjectedFloaters) this.callbacks.onFloatersUpdate?.([]); // the next renderer never knew of these
    this.hadProjectedFloaters = false;
    this.renderer.domElement.removeEventListener('webglcontextlost', this.onContextLost);
    this.renderer.domElement.removeEventListener('webglcontextrestored', this.onContextRestored);
    this.resetProps();
    for (const grp of [this.worldGroup, this.actorsGroup, this.fxGroup, this.overlayGroup, this.coopGroup, this.matchGroup, this.flameGroup]) {
      this.clearGroup(grp);
    }
    this.pathMarkers = [];
    this.previewPathSig = '';
    if (this.previewStepInst) {
      this.previewStepInst.dispose();
      this.previewStepInst = null;
    }
    if (this.previewDestMesh) {
      this.previewDestMesh.geometry.dispose();
      (this.previewDestMesh.material as THREE.Material).dispose();
      this.previewDestMesh = null;
    }
    this.unsub?.();
    this.resizeObserver.disconnect();
    this.textures.dispose();
    this.staticFloorGeos?.dispose();
    this.staticFloorGeos = null;
    this.mistTex?.dispose();
    this.tileLight?.texture.dispose();
    this.lavaMask?.texture.dispose();
    this.wallOcclusion?.texture.dispose();
    this.vision?.texture.dispose();
    this.shoreTex?.dispose();
    this.waterField?.texture.dispose();
    this.dirLight.shadow.map?.dispose();
    this.previewStepGeo.dispose();
    this.previewStepMat.dispose();
    this.composerTarget.dispose();
    this.bloomPass.dispose();
    this.outputPass.dispose();
    this.composer.dispose();
    this.glowGeo.dispose();
    this.pool.dispose();
    this.floorSplats.dispose();
    this.projectilePool.clear();
    this.lightPool.dispose();
    this.glowMat.dispose();
    this.resizeTorchPool(0);
    this.gpuTimer?.dispose();
    this.gpuTimer = null;
    this.lightOcclusion.dispose();
    this.recoveryBanner.dispose();
    this.renderer.renderLists?.dispose();
    this.renderer.dispose();
    if (this.renderer.domElement.parentElement === this.container) {
      this.container.removeChild(this.renderer.domElement);
    }
  }
}

/** Two-finger twist (radians) before the view starts turning with the fingers (#2769). */
const TWIST_START = 0.14;

/** Standing height of what sits on a tile, for tap picking; 0 = nothing tall to hit. */
function tallHeight(floor: DungeonFloor, x: number, y: number): number {
  const t = floor.tiles[y * floor.width + x];
  if (!t || !t.explored) return 0;
  switch (t.type) {
    case TileType.DoorClosed:
    case TileType.DoorLocked:
    case TileType.DoorOpen:
    case TileType.SealedDoor:
    case TileType.VaultGate:
      return 1.6;
    case TileType.AlchemyPot:
      return 1.0;
    case TileType.Bookshelf:
      return 1.4;
    case TileType.Pillar:
    case TileType.Mirror:
      return 1.2;
    case TileType.Brazier:
      return 0.8;
    case TileType.Crate:
      return 0.7;
    default:
      break;
  }
  const q = floor.questNpc;
  if (q && !q.rewardClaimed && q.x === x && q.y === y) return 1.5;
  // #2771: the other characters you tap to talk to or free stand tall too, so a tap on their body hits them
  if (q && !q.prisonerFreed && q.prisonerX === x && q.prisonerY === y) return 1.4;
  const ex = floor.explorer;
  if (ex && ex.state === 'waiting' && ex.x === x && ex.y === y) return 0.9;
  if (floor.chests.some((c) => !c.opened && c.x === x && c.y === y)) return 0.8;
  if (floor.barrels?.some((b) => b.intact && b.x === x && b.y === y)) return 0.9;
  return 0;
}

/**
 * Tap picking against standing objects: each tall tile is a box 0.9 wide from the floor up to its height; the ray's
 * nearest box hit wins. Visible foes count too, at a height from their model scale.
 */
export function pickTallTile(
  floor: DungeonFloor,
  origin: THREE.Vector3,
  dir: THREE.Vector3,
  enemies: readonly { x: number; y: number; hp: number; scale?: number }[] = [],
  walls: readonly { x: number; y: number; h: number }[] = [],
  wallScales?: ArrayLike<number>
): { x: number; y: number } | null {
  const ray = new THREE.Ray(origin, dir);
  const box = new THREE.Box3();
  const p = new THREE.Vector3();
  let best: { x: number; y: number; d: number; wall?: { px: number; pz: number } } | null = null;
  const hit = (x: number, y: number, wall = false) => {
    if (!ray.intersectBox(box, p)) return;
    const d = p.distanceToSquared(origin);
    if (!best || d < best.d) best = { x, y, d, wall: wall ? { px: p.x, pz: p.z } : undefined };
  };
  const test = (x: number, y: number, h: number, half = 0.45, wall = false) => {
    if (h <= 0) return;
    box.min.set(x - half, 0.05, y - half);
    box.max.set(x + half, h, y + half);
    hit(x, y, wall);
  };
  for (let y = 0; y < floor.height; y++) {
    for (let x = 0; x < floor.width; x++) test(x, y, tallHeight(floor, x, y));
  }
  for (const e of enemies) if (e.hp > 0) test(e.x, e.y, 1.1 * (e.scale ?? 1));
  const mark = floor.inscription;
  let wallHeight = 1.12;
  for (let i = 0; i < walls.length; i++) {
    const w = walls[i];
    const wh = w.h * (wallScales ? (wallScales[i] ?? 1) : 1);
    if (floor.tiles[w.y * floor.width + w.x]?.explored) test(w.x, w.y, wh - 0.05, 0.5, true);
    if (mark?.x === w.x && mark.y === w.y) wallHeight = wh;
  }
  // A tap on the raised face reads it. The surrounding masonry still walks to the floor beside it.
  if (mark?.seen) {
    const dx = mark.fx - mark.x, dz = mark.fy - mark.y;
    if (dir.x * dx + dir.z * dz < 0) {
      const x = mark.x + dx * 0.56, z = mark.y + dz * 0.56;
      const halfX = dx ? 0.09 : 0.45, halfZ = dz ? 0.09 : 0.45;
      box.min.set(x - halfX, 0.10 * wallHeight, z - halfZ);
      box.max.set(x + halfX, 0.94 * wallHeight, z + halfZ);
      hit(mark.x, mark.y);
    }
  }
  const b = best as { x: number; y: number; d: number; wall?: { px: number; pz: number } } | null;
  if (!b) return null;
  if (!b.wall) return { x: b.x, y: b.y };
  // the face the ray entered: step off the wall that way (the top counts as the face toward the camera)
  const ox = b.wall.px - b.x;
  const oz = b.wall.pz - b.y;
  let fx = 0;
  let fz = 0;
  if (Math.abs(ox) > 0.49 || Math.abs(oz) > 0.49) {
    if (Math.abs(ox) >= Math.abs(oz)) fx = Math.sign(ox);
    else fz = Math.sign(oz);
  } else if (Math.abs(dir.x) >= Math.abs(dir.z)) fx = -Math.sign(dir.x);
  else fz = -Math.sign(dir.z);
  const nx = b.x + fx;
  const ny = b.y + fz;
  const cell = floor.tiles[ny * floor.width + nx];
  if (nx >= 0 && ny >= 0 && nx < floor.width && ny < floor.height && cell?.explored && isPassable(cell.type)) return { x: nx, y: ny };
  return null;
}

/** Pixel distance from (px, py) to the segment a-b. */
function distToSegment(px: number, py: number, ax: number, ay: number, bx: number, by: number): number {
  const vx = bx - ax;
  const vy = by - ay;
  const len = vx * vx + vy * vy;
  const t = len > 0 ? Math.max(0, Math.min(1, ((px - ax) * vx + (py - ay) * vy) / len)) : 0;
  return Math.hypot(px - (ax + t * vx), py - (ay + t * vy));
}

/** What App is aiming: line (throw/zap, optional splash), adjacent (kick) or enemy (Weapon Art, with its reach). */
/** How near a foe must be for the floor to show where to kick it from. */
const KICK_SPOT_REACH = 6;

export type AimSpec = {
  kind: 'line' | 'adjacent' | 'enemy';
  aoe?: number;
  hurtsYou?: boolean;
  range?: number;
  strikesKegs?: boolean;
  kicks?: { x: number; y: number; outcome: KickOutcome }[];
};

/** Tiles an art or kick can strike from where the hero stands (the range ring); none for line aims. */
export function aimReachTiles(floor: DungeonFloor, hero: { x: number; y: number }, spec: AimSpec): { x: number; y: number }[] {
  if (spec.kind === 'line') return [];
  const reach = spec.kind === 'adjacent' ? 1 : Math.max(1, spec.range ?? 1);
  const out: { x: number; y: number }[] = [];
  for (let y = hero.y - reach; y <= hero.y + reach; y++) {
    for (let x = hero.x - reach; x <= hero.x + reach; x++) {
      if (x < 0 || y < 0 || x >= floor.width || y >= floor.height) continue;
      const cell = floor.tiles[y * floor.width + x];
      if (!cell?.visible || isOpaque(cell.type)) continue;
      if (weaponArtBlock(floor, hero, reach, x, y) === null) out.push({ x, y });
    }
  }
  return out;
}
