import * as THREE from 'three';
import type { GameEngine } from '../core/engine';
import { TileType } from '../core/types';
import { GESTURE_TIME, backpedals, gesturePose, summonRise } from './animationCues';
import { RELEASE_SECONDS, RISE_SECONDS, applyPose, bossReleasePose, bossRisePose, bossWindupPose, updateBossAspect, type PoseOut } from './bossPoses';
import { bowDraw, poseBowString } from './bowString';
import type { CameraRig } from './cameraRig';
import { MIMIC_JAW_OPEN } from './chestModel';
import { attackPose, gaitAmount, guardReaction, heroWalkSpeed, moodPose, MOVE_TIMING, stepMotion, stepThrow, stillAttackPose, turnToward, walkingLegPose, type ActorMood, type Motion } from './combatAnim';
import { REACTION_TIME, blendPose, foePose, foeReaction, foeWalk, hasOwnAttack, poseJoints, rebound, stepHold } from './foeJoints';
import { poseGestureProp } from './gestureProps';
import { Ease, positionWardenAura, type ActorVisual } from './models';
import { WADE_DEPTH } from './waterMaterial';

/** What moving one figure needs of the scene it stands in. */
export interface Stage {
  readonly engine: GameEngine;
  readonly rig: CameraRig;
  readonly elapsed: number;
  readonly reduceMotion: boolean;
  readonly animSpeed: number;
  readonly heroVisual: ActorVisual;
  readonly heroContinuousWalk: boolean;
  readonly heroAutoWalking: boolean;
  readonly actorPositions: ReadonlyMap<string, Motion>;
  readonly bossMood: ReadonlyMap<string, string[]>;
  nearestThreat(x: number, z: number, reach?: number): { x: number; y: number } | null;
  groundYAt(x: number, z: number): number;
  wadeFx(vis: ActorVisual, x: number, z: number, mvx: number, mvz: number, entering: boolean): void;
  endGesture(vis: ActorVisual): void;
}

/**
 * One figure, one frame: it speeds up and brakes along the path the rules gave it, strides by the distance walked, turns
 * toward its target before a blow, winds up, strikes and recovers, and breathes while nothing happens. Taken out of
 * scene.ts (TW-107). `dt` is the scene's time (slowed by a hit stop), `rawDt` the real one.
 */
export function animateActor(s: Stage, id: string, vis: ActorVisual, dt: number, rawDt: number): void {
    const pos = s.actorPositions.get(id);
    if (!pos) return;
    const preX = pos.curX;
    const preZ = pos.curZ;
    const walkSpeed = vis === s.heroVisual
      ? heroWalkSpeed(s.animSpeed, s.heroContinuousWalk, s.heroAutoWalking)
      : s.animSpeed;
    const air = pos.thrown ? stepThrow(pos, dt * Math.max(0.5, s.animSpeed), s.reduceMotion) : null;
    const moved = air ? 0 : stepMotion(pos, dt, walkSpeed);
    const mvx = pos.curX - preX;
    const mvz = pos.curZ - preZ;
    // Footfalls follow the presentation path, never authoritative state or callbacks. Only visible actors on
    // currently visible water can disturb it; distance accumulation prevents emissions at frame rate.
    const waterFloor = s.engine.getFloor();
    const wx = Math.round(pos.curX), wz = Math.round(pos.curZ);
    const waterCell = wx >= 0 && wz >= 0 && wx < waterFloor.width && wz < waterFloor.height
      ? waterFloor.tiles[wz * waterFloor.width + wx] : undefined;
    const wading = waterCell?.type === TileType.Water;
    if (!s.reduceMotion && vis.root.visible && waterCell?.visible && wading && moved > 0) {
      const before = vis.root.userData.waterStride as number | undefined;
      const stride = (before ?? 0) + moved;
      // the first step in breaks the surface; after that one ring to a footfall
      if (before === undefined || stride >= 0.5) {
        vis.root.userData.waterStride = before === undefined ? 0 : stride % 0.5;
        s.wadeFx(vis, pos.curX, pos.curZ, mvx, mvz, before === undefined);
      } else vis.root.userData.waterStride = stride;
    } else if (!waterCell?.visible || !wading || !vis.root.visible) {
      vis.root.userData.waterStride = undefined;
    }
    const gait = gaitAmount(pos.vel, walkSpeed) * (s.reduceMotion ? 0.5 : 1);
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
      const foe = vis === s.heroVisual ? s.nearestThreat(pos.curX, pos.curZ) : null;
      if (foe && backpedals(mvx, mvz, foe.x - pos.curX, foe.y - pos.curZ)) wantYaw = Math.atan2(foe.x - pos.curX, foe.y - pos.curZ);
    }
    vis.body.rotation.y -= vis.attackTwist ?? 0;
    vis.attackTwist = 0;
    if (vis.poseRoll) {
      vis.body.rotation.z -= vis.poseRoll; // likewise a guardian's lean from the last frame
      vis.poseRoll = 0;
    }
    if (wantYaw !== null) {
      vis.body.rotation.y = s.reduceMotion ? wantYaw : turnToward(vis.body.rotation.y, wantYaw, dt, turnRate);
    }

    let lx = 0;
    let lz = 0;
    let atkPitch = 0;
    let atkLift = 0;
    let pose: ReturnType<typeof attackPose> | null = null;
    if (vis.lunge.t > 0) {
      vis.lunge.t = Math.max(0, vis.lunge.t - dt * (vis.lunge.speed ?? 3));
      if (!s.reduceMotion) pose = attackPose(vis.lunge.style ?? 'lunge', 1 - vis.lunge.t, vis.missed);
      else if (vis.lunge.t > 0) pose = stillAttackPose(vis.lunge.style ?? 'lunge'); // on the last frame it is over
    }
    if (pose) {
      lx = vis.lunge.dx * pose.reach;
      lz = vis.lunge.dz * pose.reach;
      atkPitch = pose.pitch;
      atkLift = pose.lift;
    }
    // Jaws, claws and paws: this foe's own way of attacking and of walking (foeJoints.ts)
    let struck: ReturnType<typeof foeReaction> = null;
    if (vis.react) {
      vis.react.t -= (dt / REACTION_TIME[vis.react.kind]) * s.animSpeed;
      // a foe in the middle of its own blow carries on with it
      if (vis.react.t <= 0 || s.reduceMotion) vis.react = undefined;
      else struck = foeReaction(vis.kind, vis.joints, vis.react.kind, Ease.pulse(1 - vis.react.t, 0.25) * (1 - Math.max(pose?.wind ?? 0, pose?.strike ?? 0)), vis.react.side);
    }
    let walk = vis.kind === 'slime' && !s.reduceMotion ? foeWalk(vis.kind, undefined, pos.stride ?? 0, gait) : null;
    if (vis.joints) {
      vis.hold = stepHold(vis.hold ?? 0, vis.ready ?? 0, pose?.phase ?? null, dt, s.reduceMotion);
      const stance = foePose(vis.kind, pose && vis.jarred && pose.phase !== 'windup' && pose.phase !== 'strike' ? rebound(pose) : pose, vis.hold, s.reduceMotion ? 0 : Math.sin(s.elapsed * 4.5 + (vis.breath ?? 0)));
      const own = blendPose(stance, struck, struck ? 1 - 0.7 * Ease.pulse(1 - (vis.react?.t ?? 0), 0.25) : 1);
      const busy = Math.max(pose?.wind ?? 0, pose?.strike ?? 0, vis.hold * 0.7);
      walk = foeWalk(vis.kind, vis.joints, pos.stride ?? 0, s.reduceMotion ? 0 : gait, s.elapsed + (vis.breath ?? 0), s.reduceMotion ? 1 : busy);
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
    if (string) poseBowString(string, pose && vis.lunge.style === 'draw' ? bowDraw(s.reduceMotion ? MOVE_TIMING.draw.impactAt * 0.9 : 1 - vis.lunge.t) : 0);
    // Apply the twist relative to facing, so the body and its weapon turn together.
    if (pose && !s.reduceMotion) {
      vis.attackTwist = pose.twist;
      vis.body.rotation.y += pose.twist;
    }
    let leanX = 0;
    let leanZ = 0;
    if (vis.flinch && vis.flinch.t > 0) {
      vis.flinch.t = Math.max(0, vis.flinch.t - dt * vis.flinch.speed * s.animSpeed);
      const f = Ease.pulse(1 - vis.flinch.t, 0.2);
      const stg = vis.flinch.stagger ?? 1;
      lx += vis.flinch.dx * f;
      lz += vis.flinch.dz * f;
      leanX = vis.flinch.dz * f * 1.9 * stg;
      leanZ = -vis.flinch.dx * f * 1.9 * stg;
    }
    if (vis.dodge && vis.dodge.t > 0) {
      vis.dodge.t = Math.max(0, vis.dodge.t - dt * 3.4 * s.animSpeed);
      const f = Ease.pulse(1 - vis.dodge.t, 0.3);
      lx += vis.dodge.px * 0.26 * f;
      lz += vis.dodge.pz * 0.26 * f;
      leanX += vis.dodge.pz * f * 0.45;
      leanZ += -vis.dodge.px * f * 0.45;
    }
    if (vis.blockT && vis.blockT > 0) vis.blockT = Math.max(0, vis.blockT - dt * 3.2 * s.animSpeed);
    // lean into the walk a touch, more while accelerating
    if (moved > 1e-4 && !s.reduceMotion) {
      const l = Math.hypot(mvx, mvz) || 1;
      leanX += (mvz / l) * 0.06 * gait;
      leanZ += -(mvx / l) * 0.06 * gait;
    }
    // mood: lean toward the hero when hunting or hurt, away when fleeing (moodPose in combatAnim.ts)
    const mood = moodPose(vis.root.userData.mood as ActorMood | undefined);
    if (mood.lean !== 0 && !s.reduceMotion && !pose) {
      const hp = s.heroVisual.root.position;
      const dx = hp.x - vis.root.position.x;
      const dz = hp.z - vis.root.position.z;
      const l = Math.hypot(dx, dz);
      if (l > 0.3 && l < 9) {
        leanX += (dz / l) * mood.lean;
        leanZ += -(dx / l) * mood.lean;
      }
    }
    if (air && pos.thrown) {
      // laid back along the way it is flying
      const tx = pos.thrown.toX - pos.thrown.fromX, tz = pos.thrown.toZ - pos.thrown.fromZ;
      const l = Math.hypot(tx, tz) || 1;
      leanX += (tz / l) * 0.6 * air.tilt;
      leanZ += -(tx / l) * 0.6 * air.tilt;
      atkLift += air.lift;
    }
    vis.root.rotation.x = leanX;
    vis.root.rotation.z = leanZ;

    const stride = pos.stride ?? 0;
    const idle = 1 - gait;
    const breathe = s.reduceMotion ? 0 : Math.sin(s.elapsed * 2.1 * mood.breathRate + vis.breath);
    const hover = vis.root.userData.gait === 'hover';
    const bob = (walk ? walk.lift : gait * Math.abs(Math.sin(stride)) * 0.075) + (hover ? Math.sin(s.elapsed * 3.2 + vis.breath) * 0.04 : idle * breathe * 0.008);

    const ax = pos.curX + lx, az = pos.curZ + lz;
    vis.root.position.set(ax, s.groundYAt(ax, az), az);
    if (vis.wardenAura) positionWardenAura(vis.root, vis.wardenAura, pos.targetX, pos.targetZ);
    // legs go under the surface; rings and markers on the root stay above it, and hovering things never touch it
    const sinkTo = wading && !hover ? -WADE_DEPTH : 0;
    const sink = (vis.root.userData.wade as number | undefined) ?? sinkTo;
    vis.root.userData.wade = sink + (sinkTo - sink) * Math.min(1, dt * 12);
    vis.body.position.y = bob + atkLift + (vis.root.userData.wade as number);

    // Foes with legs of their own only sway a little; the rest waddle in time with their stride; hovering ones just bob
    if (!vis.leftLeg && vis.root.userData.gait === 'waddle') {
      vis.body.rotation.z = s.reduceMotion ? 0 : walk ? walk.roll : Math.sin(stride) * 0.12 * gait;
    }

    // Articulated legs: one swing per tile walked, settling to stand as the actor brakes
    if (vis.leftLeg && vis.rightLeg) {
      const legs = walkingLegPose(stride, gait, wading, s.reduceMotion);
      vis.leftLeg.rotation.x = pose ? pose.stance : legs.left;
      vis.rightLeg.rotation.x = pose ? -pose.stance - pose.kick : legs.right;
    }

    // Weapon: the move's pose while attacking; otherwise it swings a little with the walk and sways at rest
    if (vis.weaponPivot) {
      const wp = vis.weaponPivot.rotation;
      if (pose) {
        wp.x = pose.weaponX;
        wp.z = pose.weaponZ;
      } else {
        // weapon up while something that means harm is in sight, down again when it is gone (#2730)
        const ready = vis === s.heroVisual && s.nearestThreat(pos.curX, pos.curZ, 6) ? -0.26 : 0;
        const restX = s.reduceMotion ? ready : ready + gait * Math.sin(stride) * -0.14 + idle * Math.sin(s.elapsed * 1.3 + vis.breath) * 0.04;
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
      if (s.reduceMotion) jaw = MIMIC_JAW_OPEN;
      else if (pose) jaw = MIMIC_JAW_OPEN * (1 - Math.min(1, pose.reach * 1.4)) - 0.05 * (1 - pose.reach);
      else {
        const pant = MIMIC_JAW_OPEN + Math.sin(s.elapsed * 3.1 + vis.breath) * 0.07 * idle;
        // the ambush: bursts open from shut with a little overshoot
        jaw = born < 0.45 ? pant * (1 - Math.exp(-born * 11) * Math.cos(born * 13)) : pant;
      }
      mimicLid.rotation.x = s.reduceMotion ? jaw : mimicLid.rotation.x + (jaw - mimicLid.rotation.x) * Math.min(1, dt * (pose ? 30 : 16));
    }
    if (vis.shieldPivot && vis !== s.heroVisual) {
      const up = guardReaction(vis.blockT ?? 0);
      const offY = pose ? pose.offhandY : 0;
      const offX = pose ? pose.offhandX : 0;
      vis.shieldPivot.rotation.y += ((up ? -0.12 : -0.54 + offY) - vis.shieldPivot.rotation.y) * Math.min(1, dt * 14);
      vis.shieldPivot.rotation.x += ((-0.32 + offX) - vis.shieldPivot.rotation.x) * Math.min(1, dt * 14);
    }

    // Status halo ring gentle pulse
    if (vis.statusRing && vis.statusRing.visible) {
      const sp = 1 + Math.sin(s.elapsed * 5.5) * 0.08;
      vis.statusRing.scale.setScalar(sp);
    }

    // Sleeping zZ sprite gentle float
    if (vis.sleepSprite && vis.sleepSprite.visible) {
      vis.sleepSprite.position.y = ((vis.root.userData.overheadY as number | undefined) ?? 1.05) - 0.03 + Math.sin(s.elapsed * 2.6 + pos.curX) * 0.08;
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
      const pulse = s.reduceMotion ? 0 : Math.sin(s.elapsed * (wk === 'critical' ? 9 : 4.5));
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
          if (!s.reduceMotion) vis.windupOrb.rotation.z += dt * 1.4;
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
      vis.allyRing.scale.setScalar(1 + Math.sin(s.elapsed * 5) * 0.08);
    }
    if (vis.upgradeGlow) {
      vis.upgradeGlow.scale.setScalar(1 + Math.sin(s.elapsed * 4) * 0.07);
    }

    // Crisp hit-flash scale punch when struck
    if (vis.hitFlash > 0) {
      vis.hitFlash = Math.max(0, vis.hitFlash - dt * 6);
      const punch = 1 + Math.sin(vis.hitFlash * Math.PI) * (vis.aspect ? 0.07 : 0.18); // a guardian barely gives
      vis.body.scale.set(vis.baseScale * punch, vis.baseScale * (2 - punch * 0.95), vis.baseScale * punch);
    } else {
      // breathing: a slow chest rise at rest, gone while walking or swinging
      const br = pose ? 0 : breathe * 0.014 * mood.breathAmp * idle;
      const sink = pose ? 0 : mood.crouch * (s.reduceMotion ? 0.5 : 1);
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
      const foe = s.engine.getFloor().enemies.find((e) => e.id === id);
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
        else if (!s.reduceMotion) strikePose(bossRisePose(vis.rising));
      } else if (vis.release) {
        vis.release.u += dt / RELEASE_SECONDS;
        if (vis.release.u >= 1) vis.release = undefined;
        else strikePose(bossReleasePose(vis.release.pose, vis.release.result, s.reduceMotion ? vis.release.u * 0.5 + 0.5 : vis.release.u));
      } else if (w?.pose) {
        const total = Math.max(1, w.total ?? 1);
        strikePose(bossWindupPose(w.pose, (total - (w.turns ?? 1) + 1) / total, s.elapsed, s.reduceMotion));
      }
      if (foe) updateBossAspect(vis.aspect, s.bossMood.get(id) ?? [], foe.bossPhase ?? 1, s.elapsed, s.reduceMotion);
    }

    // Hands: a bottle tipped, a scroll unrolled, a knee on the floor beside a fallen friend
    if (vis.gesture) {
      const g = vis.gesture;
      g.t += dt;
      if (g.t >= GESTURE_TIME[g.kind] || pose) s.endGesture(vis);
      else {
        const gp = gesturePose(g.kind, s.reduceMotion ? 0.5 : g.t / GESTURE_TIME[g.kind]);
        vis.body.rotation.x += gp.bend;
        vis.body.scale.y *= 1 - gp.sink;
        if (g.prop) poseGestureProp(g.prop, gp);
      }
    }
    // A summoned creature fills in from the floor up (#2718)
    if (vis.rise !== undefined) {
      vis.rise += dt;
      const k = s.reduceMotion ? 1 : summonRise(vis.rise);
      if (k >= 1) vis.rise = undefined;
      else vis.body.scale.y *= Math.max(0.06, k);
    }

    // Keep HP bar facing camera
    if (vis.hpBarBg) {
      vis.hpBarBg.quaternion.copy(s.rig.view.quaternion);
    }

    // Boss stage ward and orbiting shards
    if (vis.stageWard?.visible) {
      if (!s.reduceMotion) vis.stageWard.rotation.y = s.elapsed * 0.5;
      (vis.stageWard.material as THREE.MeshBasicMaterial).opacity = s.reduceMotion ? 0.55 : 0.5 + Math.sin(s.elapsed * 3) * 0.15;
    }
    if (vis.stageShards && !s.reduceMotion) vis.stageShards.rotation.y = -s.elapsed * 0.9;

    // Boss telegraph ring pulse
    if (vis.telegraphRing && vis.telegraphRing.visible) {
      const pulse = 1 + Math.sin(s.elapsed * 10) * 0.06;
      vis.telegraphRing.scale.setScalar(pulse);
    }

    // Elite affix aura ring pulse (#2553)
    if (vis.eliteRing && vis.eliteRing.visible) {
      const pulse = 1 + Math.sin(s.elapsed * 4.5) * 0.08;
      vis.eliteRing.scale.setScalar(pulse);
    }
}
