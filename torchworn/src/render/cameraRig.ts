import * as THREE from 'three';
import type { GameEngine } from '../core/engine';
import { TileType } from '../core/types';
import { composeLean } from './cameraComposition';
import { clampZoom, sanitizeCameraSnapshot, type CameraSnapshot } from './cameraSnapshot';
import { frameAll, roomAt, roomPoints } from './roomView';

export type CameraMode = 'classic' | 'topdown' | 'close';

/** What the camera needs to know of the scene it looks at. */
export interface CameraHost {
  readonly engine: GameEngine;
  readonly container: HTMLElement;
  readonly reduceMotion: boolean;
  /** Seconds the scene has run. */
  readonly elapsed: number;
  /** Draw the next frames at full rate. */
  poke(): void;
}

// Camera modes (#2584 item 6): pitch = elevation angle of the view; the close view also frames tighter
const MODES = {
  classic: { pitch: Math.atan2(21, 24), zoom: 1 },
  topdown: { pitch: 1.4, zoom: 1.08 },
  close: { pitch: 0.5, zoom: 0.68 },
} as const;
/** How far the orthographic camera stands from what it looks at. */
const REACH = Math.hypot(24, 21);
const SOLID = new Set([TileType.Wall, TileType.DoorSecret, TileType.Chasm]);
const DOORS = new Set([TileType.DoorOpen]);

/** Default orthographic vertical frustum sized so rooms read well on desktop, landscape, and portrait phones. */
export function defaultFrustumFor(w: number, h: number): number {
  const aspect = w / Math.max(1, h);
  if (w >= 1000 && h >= 700) return 9.5;
  if (h < 500 && w > h * 1.5) return 8;
  // Portrait phones: keep ~8.2 tiles visible horizontally so the room isn't cropped on left & right
  if (aspect < 0.85) return Math.min(18, Math.max(12.5, 8.2 / Math.max(0.42, aspect)));
  return 11.5;
}

/**
 * Where the view stands and what it frames: it follows the hero with a small lean, or the player's own turn, zoom and
 * pan, or a whole room. Taken out of scene.ts (TW-107), which draws what this looks at.
 */
export class CameraRig {
  readonly ortho: THREE.OrthographicCamera;
  /** Close 3/4 view uses a true perspective camera (#2584 item 6); the orthographic one stays for the other modes. */
  readonly persp = new THREE.PerspectiveCamera(38, 1, 0.1, 300);

  yaw = Math.PI / 4;
  targetYaw = Math.PI / 4;
  /** The point on the ground in the middle of the picture. */
  readonly target = new THREE.Vector3();
  frustumSize: number;
  photoMode = false;
  followHero = true;
  /** Impact shake, 0 to 1. */
  trauma = 0;

  private mode: CameraMode = 'classic';
  private pitch: number = MODES.classic.pitch;
  private pitchTarget: number = MODES.classic.pitch;
  private modeZoom = 1;
  private modeZoomTarget = 1;
  private hudInsetTop = 0;
  private hudInsetBottom = 0;
  private panOffset = new THREE.Vector3();
  /** Camera composition lean (cameraComposition.ts): the goal for this turn and the eased value in use. */
  private composeGoal = new THREE.Vector3();
  private composeNow = new THREE.Vector3();
  private composeKey = '';
  /** World building: a newly seen landmark holds the camera's lean for a moment (world tiles, elapsed seconds). */
  private landmark: { x: number; z: number; until: number } | null = null;
  /** The whole room in one picture (roomView.ts) while it is on; `depth` and `id` are where it was opened. */
  private roomView: { depth: number; id: number; key: string; x: number; z: number } | null = null;
  /** Arriving in a new region: a slow look to the side and back. */
  private sweepLeft = 0;
  private sweepFrom = 0;
  private readonly want = new THREE.Vector3();
  private readonly look = new THREE.Vector3();
  private readonly dir = new THREE.Vector3();

  constructor(private host: CameraHost) {
    const { w, h } = this.size();
    const f = (this.frustumSize = defaultFrustumFor(w, h));
    this.ortho = new THREE.OrthographicCamera((-f * w) / h / 2, (f * w) / h / 2, f / 2, -f / 2, 0.1, 120);
  }

  private size(): { w: number; h: number } {
    return { w: Math.max(1, this.host.container.clientWidth), h: Math.max(1, this.host.container.clientHeight) };
  }

  /** The camera the picture is drawn with. */
  get view(): THREE.PerspectiveCamera | THREE.OrthographicCamera {
    return this.mode === 'close' && !this.photoMode ? this.persp : this.ortho;
  }

  /** Tiles from the bottom to the top of the picture. */
  get worldHeight(): number {
    return (this.ortho.top - this.ortho.bottom) / this.ortho.zoom;
  }

  private setHeight(f: number, w: number, h: number): void {
    this.ortho.left = (-f * w) / h / 2;
    this.ortho.right = (f * w) / h / 2;
    this.ortho.top = f / 2;
    this.ortho.bottom = -f / 2;
  }

  /** Fit the picture to the window, the zoom and what the HUD covers. */
  project(): void {
    this.host.poke();
    const { w, h } = this.size();
    this.setHeight(this.frustumSize * this.modeZoom, w, h);
    // shift the picture so the camera's target (the hero) lands mid-way between the top and bottom HUD
    const offY = Math.max(-h * 0.15, Math.min(h * 0.15, (this.hudInsetBottom - this.hudInsetTop) / 2));
    if (Math.abs(offY) >= 2) this.ortho.setViewOffset(w, h, 0, Math.round(offY), w, h);
    else this.ortho.clearViewOffset();
    this.ortho.updateProjectionMatrix();
  }

  setMode(mode: CameraMode): void {
    const m = MODES[mode] ?? MODES.classic;
    this.mode = mode;
    this.roomView = null;
    if (!this.photoMode) this.pitchTarget = m.pitch;
    this.modeZoomTarget = m.zoom;
  }

  /** Photo mode (#2584 item 11): free tilt (0 = low, 1 = overhead); leaving it restores the camera mode's tilt. */
  setPhotoMode(on: boolean, tilt: number): void {
    this.photoMode = on;
    if (on) this.endRoomView();
    this.pitchTarget = on ? 0.3 + Math.max(0, Math.min(1, tilt)) * 1.1 : MODES[this.mode].pitch;
  }

  /** Screen space the HUD covers at the top and bottom, so the hero sits in the middle of the free area (#2586). */
  setHudInsets(top: number, bottom: number): void {
    const t = Math.max(0, Math.round(top));
    const b = Math.max(0, Math.round(bottom));
    if (t === this.hudInsetTop && b === this.hudInsetBottom) return;
    this.hudInsetTop = t;
    this.hudInsetBottom = b;
    this.project();
  }

  // --- the whole room ---

  /** Show all of the room and everyone in sight, or go back to the hero. Returns whether it is on now. */
  toggleRoomView(): boolean {
    if (this.roomView) this.endRoomView();
    else if (!this.photoMode) {
      const floor = this.host.engine.getFloor();
      this.roomView = { depth: floor.depth, id: roomAt(floor, this.host.engine.state.hero), key: '', x: 0, z: 0 };
      this.frameRoom();
    }
    this.host.poke();
    return this.roomView !== null;
  }

  private endRoomView(): void {
    if (!this.roomView) return;
    this.roomView = null;
    this.modeZoomTarget = MODES[this.mode].zoom;
    this.composeKey = '';
    if (this.host.reduceMotion) this.jumpZoom();
  }

  private jumpZoom(): void {
    this.modeZoom = this.modeZoomTarget;
    this.project();
  }

  /** Keep the room in the picture as foes move and the view turns; leaving the room ends it. */
  private frameRoom(): void {
    const view = this.roomView;
    if (!view) return;
    const st = this.host.engine.state, floor = this.host.engine.getFloor(), hero = st.hero;
    const { w, h } = this.size();
    const key = `${floor.depth}|${st.turn}|${hero.x},${hero.y}|${this.targetYaw.toFixed(2)}|${this.pitchTarget.toFixed(2)}|${w}x${h}|${this.hudInsetTop},${this.hudInsetBottom}|${this.frustumSize.toFixed(2)}`;
    if (key === view.key) return;
    if (floor.depth !== view.depth || roomAt(floor, hero) !== view.id) return this.endRoomView();
    const at = frameAll(roomPoints(floor, hero), hero, {
      yaw: this.targetYaw, pitch: this.pitchTarget, aspect: w / h, usable: 1 - (this.hudInsetTop + this.hudInsetBottom) / h,
      least: this.frustumSize * MODES[this.mode].zoom,
    });
    this.modeZoomTarget = at.size / this.frustumSize;
    this.roomView = { ...view, key, x: at.x, z: at.z };
    if (this.host.reduceMotion) this.jumpZoom();
  }

  // --- the player's own framing ---

  /** The player takes the camera in hand: carry on from the picture on the screen, not from the one before the room view. */
  private takeInHand(): void {
    if (!this.roomView) return;
    const own = MODES[this.mode].zoom;
    this.frustumSize = clampZoom((this.frustumSize * this.modeZoom) / own);
    this.modeZoom = own;
    this.endRoomView();
  }

  rotateBy(radians: number): void {
    this.targetYaw += radians;
  }

  zoomBy(delta: number): void {
    this.takeInHand();
    this.setZoom(this.frustumSize + delta);
  }

  /** Zoom by a proportion, the same at any distance: over 1 is further away. */
  zoomTimes(factor: number): void {
    this.takeInHand();
    this.setZoom(this.frustumSize * factor);
  }

  setZoom(frustum: number): void {
    this.frustumSize = clampZoom(frustum);
    this.project();
  }

  /** A pan begins. From the room view it starts where that camera stood. */
  startPan(): void {
    if (this.roomView) {
      const h = this.host.engine.state.hero;
      this.takeInHand();
      this.panOffset.set(this.target.x - h.x, 0, this.target.z - h.y);
    }
    this.followHero = false;
  }

  panBy(dx: number, dy: number): void {
    this.startPan();
    const scale = (this.frustumSize * this.modeZoom) / this.size().h;
    const sin = Math.sin(this.yaw), cos = Math.cos(this.yaw), side = -dx * scale, ahead = dy * scale * 1.4;
    this.panOffset.x += cos * side - sin * ahead;
    this.panOffset.z += -sin * side - cos * ahead;
  }

  recenter(instant = false): void {
    this.endRoomView();
    this.followHero = true;
    this.panOffset.set(0, 0, 0);
    const h = this.host.engine.state.hero;
    if (instant) this.target.set(h.x, 0, h.y);
  }

  /**
   * The player's own framing (turn, zoom, pan), saved with the run's checkpoint so a reload or a phone discarding
   * the tab comes back to the same view. Camera mode and tilt live in the settings.
   */
  snapshot(): CameraSnapshot {
    return { yaw: this.targetYaw, zoom: this.frustumSize, panX: this.panOffset.x, panZ: this.panOffset.z, follow: this.followHero };
  }

  /** Restore a saved framing instantly (no sweep), after setEngine has placed the hero. Bad values are ignored. */
  restore(raw: unknown): boolean {
    const snap = sanitizeCameraSnapshot(raw);
    if (!snap) return false;
    this.endRoomView();
    this.targetYaw = this.yaw = snap.yaw;
    this.setZoom(snap.zoom);
    this.followHero = snap.follow;
    this.panOffset.set(snap.follow ? 0 : snap.panX, 0, snap.follow ? 0 : snap.panZ);
    const h = this.host.engine.state.hero;
    this.target.set(h.x + this.panOffset.x, 0, h.y + this.panOffset.z);
    return true;
  }

  // --- what the dungeon does to it ---

  /** Lean toward a landmark the hero has just seen. */
  noticeLandmark(x: number, z: number): void {
    this.landmark = { x, z, until: this.host.elapsed + (this.host.reduceMotion ? 1.2 : 2.6) };
  }

  sweep(): void {
    if (this.host.reduceMotion) return;
    this.sweepLeft = 1.4;
    this.sweepFrom = this.targetYaw;
  }

  /** The hero falls: pull back and drift round. `ease` runs from 0 to 1. */
  pullBack(ease: number, rawDt: number): void {
    const { w, h } = this.size();
    this.setHeight(this.frustumSize * (1 + ease * 0.32), w, h);
    this.ortho.updateProjectionMatrix();
    this.yaw += rawDt * 0.14 * (1 - ease * 0.5);
  }

  /** Whether the picture is still on its way somewhere by itself. */
  get moving(): boolean {
    return this.trauma > 0 || this.composeNow.distanceToSquared(this.composeGoal) > 1e-5;
  }

  /** Changes when the player's framing does. */
  get signature(): string {
    return `${this.yaw.toFixed(3)}|${this.ortho.zoom.toFixed(3)}|${this.pitchTarget.toFixed(3)}|${this.panOffset.x.toFixed(2)},${this.panOffset.z.toFixed(2)}|${this.followHero}`;
  }

  /** Stand still with no lean, for a picture that has to come out the same every time. */
  settle(): void {
    this.landmark = null;
    this.composeKey = '';
    this.composeGoal.set(0, 0, 0);
    this.composeNow.set(0, 0, 0);
    this.trauma = 0;
  }

  // --- each frame ---

  /** Turn toward the wanted yaw. Returns whether the view turned enough to change which walls stand in the way. */
  turn(dt: number): boolean {
    const before = this.yaw;
    this.yaw += (this.targetYaw - this.yaw) * Math.min(1, dt * 10);
    return Math.abs(this.yaw - before) > 0.01;
  }

  /**
   * Place the camera for this frame. `hero` is where the hero is drawn, `dt` the scene's time (slowed by a hit stop),
   * `rawDt` the real time and `frameSec` the real time without its cap.
   */
  update(hero: { x: number; z: number }, dt: number, rawDt: number, frameSec: number): void {
    if (this.sweepLeft > 0) {
      this.sweepLeft = Math.max(0, this.sweepLeft - rawDt);
      this.yaw = this.sweepFrom + Math.sin((this.sweepLeft / 1.4) * Math.PI) * 0.16;
    }
    this.frameRoom();
    this.lean(rawDt);
    const { roomView, followHero, target, ortho, persp } = this;
    if (roomView) this.want.set(roomView.x, 0, roomView.z);
    else this.want.set(hero.x, 0, hero.z).add(followHero ? this.composeNow : this.panOffset);
    // Follow the already interpolated hero closely. Manual pan and hit-stop retain their slower easing.
    const rate = roomView ? (this.host.reduceMotion ? 1000 : 6) : followHero ? 14 : 8;
    target.lerp(this.want, dt < rawDt ? Math.min(1, dt * 8) : 1 - Math.exp(-rate * Math.min(0.5, frameSec)));

    let shakeX = 0, shakeZ = 0;
    if (this.trauma > 0 && !this.host.reduceMotion) {
      this.trauma = Math.max(0, this.trauma - rawDt * 2.1);
      const mag = this.trauma * this.trauma * 0.42;
      shakeX = (Math.sin(this.host.elapsed * 58) + (Math.random() - 0.5)) * mag;
      shakeZ = (Math.cos(this.host.elapsed * 63) + (Math.random() - 0.5)) * mag;
    }

    // camera pitch/framing glide toward the chosen mode (or the photo-mode tilt)
    this.pitch += (this.pitchTarget - this.pitch) * Math.min(1, rawDt * 6);
    if (Math.abs(this.modeZoomTarget - this.modeZoom) > 0.002) {
      this.modeZoom += (this.modeZoomTarget - this.modeZoom) * Math.min(1, rawDt * 6);
      this.project();
    }
    const out = Math.cos(this.pitch) * REACH;
    const look = this.look.set(target.x + shakeX, 0, target.z + shakeZ);
    ortho.position.set(look.x + Math.sin(this.yaw) * out, Math.sin(this.pitch) * REACH, look.z + Math.cos(this.yaw) * out);
    ortho.lookAt(look);
    if (this.view !== persp) return;
    // same direction and framing as the orthographic view: the visible height at the hero matches the frustum
    const d = this.worldHeight / 2 / Math.tan(THREE.MathUtils.degToRad(persp.fov / 2));
    persp.position.copy(look).addScaledVector(this.dir.copy(ortho.position).sub(look).normalize(), d);
    persp.lookAt(look);
    const { w, h } = this.size(), vo = ortho.view;
    persp.aspect = w / h;
    if (vo && vo.enabled) persp.setViewOffset(w, h, vo.offsetX, vo.offsetY, w, h);
    else persp.clearViewOffset();
    persp.updateProjectionMatrix();
  }

  /**
   * Following the hero, the target leans a little toward nearby foes or the room's middle (cameraComposition.ts);
   * recomputed per turn, eased slowly, so fast turns don't make it swim.
   */
  private lean(rawDt: number): void {
    const st = this.host.engine.state, fl = this.host.engine.getFloor(), hero = st.hero;
    const away = (e: { x: number; y: number }) => Math.max(Math.abs(e.x - hero.x), Math.abs(e.y - hero.y));
    const viewH = (this.frustumSize * this.modeZoom) / Math.max(0.1, this.ortho.zoom);
    if (this.followHero) {
      const key = `${st.turn}|${hero.x},${hero.y}|${fl.depth}|${this.ortho.zoom.toFixed(2)}`;
      if (key !== this.composeKey) {
        this.composeKey = key;
        const lean = composeLean({
          hero,
          floor: fl,
          foes: fl.enemies,
          points: [fl.exit, ...fl.chests.filter((c) => !c.opened)],
          maxLean: viewH * 0.16,
          solid: SOLID,
          doorTypes: DOORS,
          rangedTarget: fl.enemies.find((e) => e.hp > 0 && !e.isAlly && fl.tiles[e.y * fl.width + e.x]?.visible && away(e) > 1.6) ?? null,
        });
        this.composeGoal.set(lean.x, 0, lean.z);
      }
    } else this.composeGoal.set(0, 0, 0);
    // a landmark's moment: lean further toward it, unless something awake is close (the fight comes first)
    const mark = this.landmark;
    if (mark) {
      const threat = fl.enemies.some((e) => e.hp > 0 && !e.isAlly && e.aiState === 'hunting' && away(e) <= 7);
      if (this.host.elapsed > mark.until || threat || !this.followHero) {
        this.landmark = null;
        this.composeKey = '';
      } else {
        const dx = mark.x - hero.x, dz = mark.z - hero.y, len = Math.hypot(dx, dz), cap = viewH * 0.24;
        const k = len > cap ? cap / len : 0.7;
        this.composeGoal.set(dx * k, 0, dz * k);
      }
    }
    this.composeNow.lerp(this.composeGoal, 1 - Math.exp(-2.6 * Math.min(0.5, rawDt)));
    if (this.composeNow.distanceToSquared(this.composeGoal) < 1e-5) this.composeNow.copy(this.composeGoal);
  }

  /** Where distance fog begins and ends, so the hero's room stays clear and far corridors recede. */
  fogRange(): { near: number; far: number } {
    const close = this.view === this.persp;
    // zoomed out past the old limit, the far edge of the view is further off: push the fog back with it
    const wide = Math.max(0, Math.max(this.frustumSize, this.roomView ? this.frustumSize * this.modeZoom : 0) - 24) * 0.6;
    const from = (close ? this.persp.position.distanceTo(this.target) : REACH) + wide;
    return { near: from + (close ? 5.5 : 7.5), far: from + (close ? 22 : 30) };
  }
}
