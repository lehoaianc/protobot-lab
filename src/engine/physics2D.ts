/**
 * Deterministic 2D Top-Down Robotics Simulator.
 *
 * Implements kinematics (Grip, Omni, Mecanum strafe, Tank Treads traction vs
 * ice/oil drift), wall/obstacle/crate collisions, 2-slot manipulators,
 * and 4 sensors across 18 hardware parts.
 *
 * Pure TypeScript: no React, DOM or Three.js imports.
 */
import { EngineError } from './errors';
import type { ActionResult, RuntimeValue, VmHost } from './interpreter';
import {
  HEAVY_CRATE_PUSH_POWER,
  computeRobotStats,
  type RobotApi,
  type RobotConfig,
  type RobotStats,
  type SensorColor,
} from './robotCatalog';
import type { RobotPose2D } from './types';

export const MAX_ULTRASONIC_CM = 400;
export const MAX_INTAKE_CUBES = 3;

const BASE_IDLE_DRAW_PER_SEC = 0.4;
const BASE_DRIVE_DRAW_PER_SEC = 4.0;
const SLIP_ACCEL_SCALE = 0.15;
const NORMAL_ACCEL_SCALE = 2.5;
const BRAKE_ACCEL_SCALE = 4.0;
const GHOST_MIN_DIST_M = 0.04;
const GHOST_MIN_ANGLE_RAD = 0.08;
const CATAPULT_RELOAD_SEC = 0.6;
const LIFT_STEP_TIME_SEC = 0.25;
const LIFT_CM_PER_LEVEL = 15;

export interface RectZone {
  /** Center X in meters */
  readonly x: number;
  /** Center Y in meters */
  readonly y: number;
  readonly widthM: number;
  readonly heightM: number;
}

export interface SurfaceZone extends RectZone {
  readonly kind: 'ice' | 'oil';
}

export interface ColorZone extends RectZone {
  readonly color: Exclude<SensorColor, 'none'>;
}

export interface Obstacle extends RectZone {
  readonly id: string;
}

export type ArenaObjectKind = 'cube' | 'energy_core' | 'heavy_crate';

export interface ArenaObject {
  readonly id: string;
  readonly kind: ArenaObjectKind;
  x: number;
  y: number;
  readonly radiusM: number;
  readonly color: Exclude<SensorColor, 'none'>;
  collected?: boolean;
  held?: boolean;
}

export interface ArenaConfig {
  readonly widthM: number;
  readonly heightM: number;
  readonly startPose: RobotPose2D;
  readonly obstacles?: readonly Obstacle[];
  readonly surfaceZones?: readonly SurfaceZone[];
  readonly colorZones?: readonly ColorZone[];
  readonly objects?: readonly ArenaObject[];
}

export interface GhostWaypoint {
  readonly x: number;
  readonly y: number;
  readonly headingRad: number;
  readonly timeSec: number;
}

export interface Telemetry {
  readonly elapsedTime: number;
  readonly batteryUsedPct: number;
  readonly batteryRemaining: number;
  readonly collisions: number;
  readonly lineCount: number;
}

export interface RobotSnapshot {
  readonly x: number;
  readonly y: number;
  readonly headingRad: number;
  readonly vx: number;
  readonly vy: number;
  readonly speedMps: number;
  readonly clawClosed: boolean;
  readonly magnetActive: boolean;
  readonly magnetLowered: boolean;
  readonly heldObjectId: string | null;
  readonly intakeActive: boolean;
  readonly intakeCount: number;
  readonly catapultReady: boolean;
  readonly liftLevel: number;
  readonly liftHeightCm: number;
  readonly onSlipZone: boolean;
  readonly batteryRemaining: number;
  readonly batteryMax: number;
  readonly turnRemainingRad: number;
}

function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}

function pointInRect(px: number, py: number, rect: RectZone): boolean {
  const halfW = rect.widthM / 2;
  const halfH = rect.heightM / 2;
  return px >= rect.x - halfW && px <= rect.x + halfW && py >= rect.y - halfH && py <= rect.y + halfH;
}

function rayAABB(
  ox: number,
  oy: number,
  dx: number,
  dy: number,
  minX: number,
  maxX: number,
  minY: number,
  maxY: number
): number | null {
  let tMin = 0;
  let tMax = Infinity;

  if (Math.abs(dx) < 1e-9) {
    if (ox < minX || ox > maxX) return null;
  } else {
    let t1 = (minX - ox) / dx;
    let t2 = (maxX - ox) / dx;
    if (t1 > t2) [t1, t2] = [t2, t1];
    tMin = Math.max(tMin, t1);
    tMax = Math.min(tMax, t2);
    if (tMin > tMax) return null;
  }

  if (Math.abs(dy) < 1e-9) {
    if (oy < minY || oy > maxY) return null;
  } else {
    let t1 = (minY - oy) / dy;
    let t2 = (maxY - oy) / dy;
    if (t1 > t2) [t1, t2] = [t2, t1];
    tMin = Math.max(tMin, t1);
    tMax = Math.min(tMax, t2);
    if (tMin > tMax) return null;
  }

  return tMin >= 0 ? tMin : null;
}

function rayCircle(
  ox: number,
  oy: number,
  dx: number,
  dy: number,
  cx: number,
  cy: number,
  radius: number
): number | null {
  const fx = ox - cx;
  const fy = oy - cy;
  const b = 2 * (fx * dx + fy * dy);
  const c = fx * fx + fy * fy - radius * radius;
  const disc = b * b - 4 * c;
  if (disc < 0) return null;
  const sqrtD = Math.sqrt(disc);
  const t1 = (-b - sqrtD) / 2;
  const t2 = (-b + sqrtD) / 2;
  if (t1 >= 0) return t1;
  if (t2 >= 0) return t2;
  return null;
}

export class Physics2DWorld implements VmHost {
  readonly stats: RobotStats;
  private readonly robotRadius: number;
  private readonly unlockedSet: ReadonlySet<string>;

  private x = 0;
  private y = 0;
  private headingRad = 0;
  private vx = 0;
  private vy = 0;
  private driveCmd = 0;
  private strafeCmd = 0;
  private turnRemainingRad = 0;

  private clawClosed = false;
  private magnetActive = false;
  private magnetLowered = false;
  private heldObjectId: string | null = null;
  private intakeActive = false;
  private collectedCubeIds: string[] = [];
  private catapultCooldownSec = 0;
  private liftLevel = 0;
  private liftTargetLevel = 0;
  private liftRemainingSec = 0;

  private batteryRemaining = 0;
  private elapsedTime = 0;
  private collisions = 0;
  private lineCount = 0;
  private missionActive = true;

  private objects: ArenaObject[] = [];
  private activeContacts = new Set<string>();
  private ghostTrail: GhostWaypoint[] = [];
  private pressedKeys = new Set<string>();
  private justPressedKeys = new Set<string>();

  constructor(
    readonly config: RobotConfig,
    readonly arena: ArenaConfig
  ) {
    this.stats = computeRobotStats(config);
    this.robotRadius = Math.max(this.stats.hitbox.widthM, this.stats.hitbox.lengthM) / 2;
    this.unlockedSet = new Set(this.stats.unlockedAPIs);
    this.reset();
  }

  reset(): void {
    this.x = clamp(this.arena.startPose.position.x, this.robotRadius, this.arena.widthM - this.robotRadius);
    this.y = clamp(this.arena.startPose.position.y, this.robotRadius, this.arena.heightM - this.robotRadius);
    this.headingRad = this.arena.startPose.headingRad;
    this.vx = 0;
    this.vy = 0;
    this.driveCmd = 0;
    this.strafeCmd = 0;
    this.turnRemainingRad = 0;

    this.clawClosed = false;
    this.magnetActive = false;
    this.magnetLowered = false;
    this.heldObjectId = null;
    this.intakeActive = false;
    this.collectedCubeIds = [];
    this.catapultCooldownSec = 0;
    this.liftLevel = 0;
    this.liftTargetLevel = 0;
    this.liftRemainingSec = 0;

    this.batteryRemaining = this.stats.batteryMax;
    this.elapsedTime = 0;
    this.collisions = 0;
    this.missionActive = true;
    this.activeContacts.clear();
    this.pressedKeys.clear();
    this.justPressedKeys.clear();

    this.objects = (this.arena.objects ?? []).map((obj) => ({ ...obj, collected: false, held: false }));
    this.ghostTrail = [{ x: this.x, y: this.y, headingRad: this.headingRad, timeSec: 0 }];
  }

  setKeyState(key: string, pressed: boolean): void {
    const norm = key.toUpperCase();
    if (pressed) {
      if (!this.pressedKeys.has(norm)) {
        this.justPressedKeys.add(norm);
      }
      this.pressedKeys.add(norm);
    } else {
      this.pressedKeys.delete(norm);
    }
  }

  setMissionActive(active: boolean): void {
    this.missionActive = active;
  }

  setLineCount(count: number): void {
    this.lineCount = Math.max(0, Math.floor(count));
  }

  isActionComplete(): boolean {
    if (this.batteryRemaining <= 0) return true;
    return Math.abs(this.turnRemainingRad) <= 1e-6 && this.liftRemainingSec <= 1e-6;
  }

  callApi(api: RobotApi, args: RuntimeValue[]): ActionResult {
    if (!api.startsWith('mission.') && !api.startsWith('key.') && !this.unlockedSet.has(api)) {
      throw new EngineError('errors.runtime.missingHardware', 1, 1, { api });
    }

    switch (api) {
      case 'wheels.drive': {
        const spd = Number(args[0] ?? 0);
        this.driveCmd = clamp(spd, -100, 100) / 100;
        return { value: null };
      }
      case 'wheels.strafe': {
        const spd = Number(args[0] ?? 0);
        if (this.stats.holonomic) {
          this.strafeCmd = clamp(spd, -100, 100) / 100;
        }
        return { value: null };
      }
      case 'wheels.turn': {
        const deg = Number(args[0] ?? 0);
        this.turnRemainingRad += (deg * Math.PI) / 180;
        return { value: null, pending: Math.abs(this.turnRemainingRad) > 1e-6 };
      }
      case 'intake.on':
        this.intakeActive = true;
        return { value: null };
      case 'intake.off':
        this.intakeActive = false;
        return { value: null };
      case 'intake.reverse':
        this.intakeActive = false;
        this.ejectCollectedItems('front');
        return { value: null };
      case 'intake.count':
        return { value: this.collectedCubeIds.length };
      case 'claw.grab':
        return { value: this.grabEnergyCore() };
      case 'claw.release':
        this.releaseHeldObject();
        return { value: null };
      case 'claw.is_holding':
        return { value: this.heldObjectId !== null };
      case 'magnet.down':
        this.magnetLowered = true;
        if (this.magnetActive && this.heldObjectId === null) {
          this.grabMagneticItem();
        }
        return { value: null };
      case 'magnet.up':
        this.magnetLowered = false;
        return { value: null };
      case 'magnet.on':
        this.magnetActive = true;
        return { value: this.grabMagneticItem() };
      case 'magnet.off':
        this.magnetActive = false;
        this.releaseHeldObject();
        return { value: null };
      case 'magnet.is_holding':
        return { value: this.heldObjectId !== null };
      case 'catapult.launch':
        return { value: this.launchCatapult() };
      case 'catapult.is_ready':
        return { value: this.catapultCooldownSec <= 0 };
      case 'lift.set_level': {
        const lvl = clamp(Math.round(Number(args[0] ?? 0)), 0, 2);
        const delta = Math.abs(lvl - this.liftLevel);
        this.liftTargetLevel = lvl;
        if (delta === 0) {
          this.liftRemainingSec = 0;
          return { value: null };
        }
        this.liftRemainingSec = delta * LIFT_STEP_TIME_SEC;
        return { value: null, pending: true };
      }
      case 'lift.height':
        return { value: this.liftLevel * LIFT_CM_PER_LEVEL };
      case 'sensor.distance':
        return { value: this.raycastDistanceCm() };
      case 'color.read':
        return { value: this.sampleColorSensor() };
      case 'color.has_object':
        return { value: this.hasNearbyColorObject() };
      case 'line.on_line':
        return { value: this.isOnFloorLine() };
      case 'line.offset':
        return { value: this.sampleLineOffset() };
      case 'gps.x':
        return { value: Math.round(this.x * 1000) / 10 };
      case 'gps.y':
        return { value: Math.round(this.y * 1000) / 10 };
      case 'gps.angle': {
        const deg = ((this.headingRad * 180) / Math.PI) % 360;
        return { value: deg < 0 ? deg + 360 : deg };
      }
      case 'mission.active':
        return { value: this.missionActive };
      case 'key.pressed': {
        const key = String(args[0] ?? '').toUpperCase();
        return { value: this.pressedKeys.has(key) };
      }
      case 'key.just_pressed': {
        const key = String(args[0] ?? '').toUpperCase();
        return { value: this.justPressedKeys.has(key) };
      }
    }
  }

  step(dtSec: number): void {
    if (dtSec <= 0) return;
    const hasBattery = this.batteryRemaining > 0;
    const slipZone = this.isOnSlipZone();

    // Cooldowns & blocking lift progression
    if (this.catapultCooldownSec > 0) {
      this.catapultCooldownSec = Math.max(0, this.catapultCooldownSec - dtSec);
    }
    if (hasBattery && this.liftRemainingSec > 0) {
      this.liftRemainingSec = Math.max(0, this.liftRemainingSec - dtSec);
      if (this.liftRemainingSec === 0) {
        this.liftLevel = this.liftTargetLevel;
      }
    }

    // 1. Angular turn progression (slows slightly when linear slide lift is raised)
    const turnActive = hasBattery && Math.abs(this.turnRemainingRad) > 1e-6;
    if (turnActive) {
      const liftPenalty = this.liftLevel > 0 ? 0.78 : 1.0;
      const turnRateRad = ((this.stats.turnRateDps * liftPenalty) * Math.PI) / 180;
      const stepRad = Math.min(Math.abs(this.turnRemainingRad), turnRateRad * dtSec);
      const signed = Math.sign(this.turnRemainingRad) * stepRad;
      this.headingRad += signed;
      this.turnRemainingRad -= signed;
      if (Math.abs(this.turnRemainingRad) <= 1e-6) this.turnRemainingRad = 0;
    }

    // 2. Velocity integration (normal grip vs ice/oil drift)
    const fx = Math.cos(this.headingRad);
    const fy = Math.sin(this.headingRad);
    const rx = Math.sin(this.headingRad);
    const ry = -Math.cos(this.headingRad);

    const effDrive = hasBattery ? this.driveCmd : 0;
    const effStrafe = hasBattery && this.stats.holonomic ? this.strafeCmd : 0;
    const targetVx = (fx * effDrive + rx * effStrafe) * this.stats.maxSpeed;
    const targetVy = (fy * effDrive + ry * effStrafe) * this.stats.maxSpeed;

    let accelScale: number;
    if (slipZone && this.stats.traction < 1) {
      accelScale = this.stats.traction * SLIP_ACCEL_SCALE;
    } else if (effDrive === 0 && effStrafe === 0) {
      accelScale = BRAKE_ACCEL_SCALE;
    } else {
      accelScale = NORMAL_ACCEL_SCALE;
    }
    const maxDv = this.stats.acceleration * accelScale * dtSec;
    const dvx = targetVx - this.vx;
    const dvy = targetVy - this.vy;
    const dvLen = Math.hypot(dvx, dvy);
    if (dvLen <= maxDv) {
      this.vx = targetVx;
      this.vy = targetVy;
    } else if (dvLen > 1e-9) {
      this.vx += (dvx / dvLen) * maxDv;
      this.vy += (dvy / dvLen) * maxDv;
    }

    this.x += this.vx * dtSec;
    this.y += this.vy * dtSec;

    // 3. Collision resolution (walls, static obstacles, dynamic objects)
    const contactsNow = new Set<string>();
    this.resolveWallCollisions(contactsNow);
    this.resolveObstacleCollisions(contactsNow);
    this.resolveObjectCollisions(contactsNow);
    this.resolveWallCollisions(contactsNow);

    for (const contact of contactsNow) {
      if (!this.activeContacts.has(contact)) {
        this.collisions++;
      }
    }
    this.activeContacts = contactsNow;

    // 4. Manipulator updates
    this.updateHeldObject();
    if (hasBattery && this.intakeActive) {
      this.sweepCubes();
    }

    // 5. Battery drain
    if (hasBattery) {
      const motorLoad = Math.min(1.5, Math.abs(effDrive) + Math.abs(effStrafe) + (turnActive ? 0.5 : 0));
      const toolLoad =
        this.intakeActive || this.clawClosed || this.magnetActive
          ? this.stats.toolActiveDrawPerSec
          : 0;
      const rawDraw = BASE_IDLE_DRAW_PER_SEC + motorLoad * BASE_DRIVE_DRAW_PER_SEC + toolLoad;
      const drain = rawDraw * this.stats.batteryDrawMultiplier * dtSec;
      this.batteryRemaining = Math.max(0, this.batteryRemaining - drain);
      if (this.batteryRemaining === 0) {
        this.intakeActive = false;
      }
    }

    // 6. Time, ghost trail, edge-triggered keys
    this.elapsedTime += dtSec;
    const lastGhost = this.ghostTrail[this.ghostTrail.length - 1];
    if (
      !lastGhost ||
      Math.hypot(this.x - lastGhost.x, this.y - lastGhost.y) >= GHOST_MIN_DIST_M ||
      Math.abs(this.headingRad - lastGhost.headingRad) >= GHOST_MIN_ANGLE_RAD
    ) {
      this.ghostTrail.push({
        x: this.x,
        y: this.y,
        headingRad: this.headingRad,
        timeSec: this.elapsedTime,
      });
    }

    this.justPressedKeys.clear();
  }

  getTelemetry(): Telemetry {
    const used = this.stats.batteryMax - this.batteryRemaining;
    return {
      elapsedTime: this.elapsedTime,
      batteryUsedPct: this.stats.batteryMax > 0 ? (used / this.stats.batteryMax) * 100 : 0,
      batteryRemaining: this.batteryRemaining,
      collisions: this.collisions,
      lineCount: this.lineCount,
    };
  }

  getGhostTrail(): readonly GhostWaypoint[] {
    return this.ghostTrail;
  }

  getRobotSnapshot(): RobotSnapshot {
    return {
      x: this.x,
      y: this.y,
      headingRad: this.headingRad,
      vx: this.vx,
      vy: this.vy,
      speedMps: Math.hypot(this.vx, this.vy),
      clawClosed: this.clawClosed,
      magnetActive: this.magnetActive,
      magnetLowered: this.magnetLowered,
      heldObjectId: this.heldObjectId,
      intakeActive: this.intakeActive,
      intakeCount: this.collectedCubeIds.length,
      catapultReady: this.catapultCooldownSec <= 0,
      liftLevel: this.liftLevel,
      liftHeightCm: this.liftLevel * LIFT_CM_PER_LEVEL,
      onSlipZone: this.isOnSlipZone(),
      batteryRemaining: this.batteryRemaining,
      batteryMax: this.stats.batteryMax,
      turnRemainingRad: this.turnRemainingRad,
    };
  }

  getObjects(): readonly ArenaObject[] {
    return this.objects;
  }

  // ── internal helpers ────────────────────────────────────────

  private isOnSlipZone(): boolean {
    return (this.arena.surfaceZones ?? []).some((zone) => pointInRect(this.x, this.y, zone));
  }

  private resolveWallCollisions(contacts: Set<string>): void {
    const r = this.robotRadius;
    if (this.x < r) {
      this.x = r;
      if (this.vx < 0) this.vx = 0;
      contacts.add('wall:left');
    } else if (this.x > this.arena.widthM - r) {
      this.x = this.arena.widthM - r;
      if (this.vx > 0) this.vx = 0;
      contacts.add('wall:right');
    }

    if (this.y < r) {
      this.y = r;
      if (this.vy < 0) this.vy = 0;
      contacts.add('wall:bottom');
    } else if (this.y > this.arena.heightM - r) {
      this.y = this.arena.heightM - r;
      if (this.vy > 0) this.vy = 0;
      contacts.add('wall:top');
    }
  }

  private resolveObstacleCollisions(contacts: Set<string>): void {
    for (const obs of this.arena.obstacles ?? []) {
      const res = this.resolveCircleAABB(this.x, this.y, this.robotRadius, obs);
      if (res.hit) {
        this.x = res.x;
        this.y = res.y;
        const vn = this.vx * res.nx + this.vy * res.ny;
        if (vn < 0) {
          this.vx -= vn * res.nx;
          this.vy -= vn * res.ny;
        }
        contacts.add(`obstacle:${obs.id}`);
      }
    }
  }

  private resolveCircleAABB(
    cx: number,
    cy: number,
    radius: number,
    rect: RectZone
  ): { hit: boolean; x: number; y: number; nx: number; ny: number } {
    const minX = rect.x - rect.widthM / 2;
    const maxX = rect.x + rect.widthM / 2;
    const minY = rect.y - rect.heightM / 2;
    const maxY = rect.y + rect.heightM / 2;
    const closestX = clamp(cx, minX, maxX);
    const closestY = clamp(cy, minY, maxY);
    const dx = cx - closestX;
    const dy = cy - closestY;
    const distSq = dx * dx + dy * dy;

    if (distSq >= radius * radius) {
      return { hit: false, x: cx, y: cy, nx: 0, ny: 0 };
    }

    if (distSq > 1e-12) {
      const dist = Math.sqrt(distSq);
      const nx = dx / dist;
      const ny = dy / dist;
      const push = radius - dist;
      return { hit: true, x: cx + nx * push, y: cy + ny * push, nx, ny };
    }

    const leftPen = cx - minX;
    const rightPen = maxX - cx;
    const bottomPen = cy - minY;
    const topPen = maxY - cy;
    const minPen = Math.min(leftPen, rightPen, bottomPen, topPen);
    if (minPen === leftPen) return { hit: true, x: minX - radius, y: cy, nx: -1, ny: 0 };
    if (minPen === rightPen) return { hit: true, x: maxX + radius, y: cy, nx: 1, ny: 0 };
    if (minPen === bottomPen) return { hit: true, x: cx, y: minY - radius, nx: 0, ny: -1 };
    return { hit: true, x: cx, y: maxY + radius, nx: 0, ny: 1 };
  }

  private resolveObjectCollisions(contacts: Set<string>): void {
    const canPushHeavy = this.stats.pushPower >= HEAVY_CRATE_PUSH_POWER;

    for (const obj of this.objects) {
      if (obj.collected || obj.held) continue;
      const dx = obj.x - this.x;
      const dy = obj.y - this.y;
      const dist = Math.hypot(dx, dy);
      const minDist = this.robotRadius + obj.radiusM;
      if (dist >= minDist) continue;

      const nx = dist > 1e-9 ? dx / dist : Math.cos(this.headingRad);
      const ny = dist > 1e-9 ? dy / dist : Math.sin(this.headingRad);
      const overlap = minDist - dist;

      if (obj.kind === 'heavy_crate') {
        if (canPushHeavy) {
          obj.x = clamp(obj.x + nx * overlap, obj.radiusM, this.arena.widthM - obj.radiusM);
          obj.y = clamp(obj.y + ny * overlap, obj.radiusM, this.arena.heightM - obj.radiusM);
          for (const obs of this.arena.obstacles ?? []) {
            const obsRes = this.resolveCircleAABB(obj.x, obj.y, obj.radiusM, obs);
            if (obsRes.hit) {
              obj.x = obsRes.x;
              obj.y = obsRes.y;
            }
          }
          const postDx = obj.x - this.x;
          const postDy = obj.y - this.y;
          const postDist = Math.hypot(postDx, postDy);
          if (postDist < minDist && postDist > 1e-9) {
            const pnx = postDx / postDist;
            const pny = postDy / postDist;
            this.x = obj.x - pnx * minDist;
            this.y = obj.y - pny * minDist;
          }
        } else {
          this.x = obj.x - nx * minDist;
          this.y = obj.y - ny * minDist;
          const vn = this.vx * nx + this.vy * ny;
          if (vn > 0) {
            this.vx -= 1.35 * vn * nx;
            this.vy -= 1.35 * vn * ny;
          }
          contacts.add(`object:${obj.id}`);
        }
      } else {
        obj.x = clamp(obj.x + nx * overlap, obj.radiusM, this.arena.widthM - obj.radiusM);
        obj.y = clamp(obj.y + ny * overlap, obj.radiusM, this.arena.heightM - obj.radiusM);
      }
    }
  }

  private grabEnergyCore(): boolean {
    this.clawClosed = true;
    return this.grabNearestFrontItem(['energy_core', 'cube']);
  }

  private grabMagneticItem(): boolean {
    if (!this.magnetLowered) return false;
    return this.grabNearestFrontItem(['cube', 'energy_core']);
  }

  private grabNearestFrontItem(allowedKinds: readonly ArenaObjectKind[]): boolean {
    if (this.heldObjectId !== null) return true;

    const tipX = this.x + Math.cos(this.headingRad) * this.robotRadius;
    const tipY = this.y + Math.sin(this.headingRad) * this.robotRadius;

    let best: ArenaObject | null = null;
    let bestDist = Infinity;
    for (const obj of this.objects) {
      if (!allowedKinds.includes(obj.kind) || obj.held || obj.collected) continue;
      const d = Math.hypot(obj.x - tipX, obj.y - tipY);
      if (d <= obj.radiusM + 0.25 && d < bestDist) {
        bestDist = d;
        best = obj;
      }
    }

    if (!best) return false;
    best.held = true;
    this.heldObjectId = best.id;
    this.updateHeldObject();
    return true;
  }

  private releaseHeldObject(): void {
    this.clawClosed = false;
    if (!this.heldObjectId) return;
    const obj = this.objects.find((o) => o.id === this.heldObjectId);
    if (obj) {
      obj.held = false;
      const offset = this.robotRadius + obj.radiusM + 0.04;
      obj.x = clamp(this.x + Math.cos(this.headingRad) * offset, obj.radiusM, this.arena.widthM - obj.radiusM);
      obj.y = clamp(this.y + Math.sin(this.headingRad) * offset, obj.radiusM, this.arena.heightM - obj.radiusM);
    }
    this.heldObjectId = null;
  }

  private updateHeldObject(): void {
    if (!this.heldObjectId) return;
    const obj = this.objects.find((o) => o.id === this.heldObjectId);
    if (!obj) {
      this.heldObjectId = null;
      return;
    }
    const offset = this.robotRadius + obj.radiusM + 0.02;
    obj.x = clamp(this.x + Math.cos(this.headingRad) * offset, obj.radiusM, this.arena.widthM - obj.radiusM);
    obj.y = clamp(this.y + Math.sin(this.headingRad) * offset, obj.radiusM, this.arena.heightM - obj.radiusM);
  }

  private sweepCubes(): void {
    const capacity = this.stats.cargoCapacity;
    for (const obj of this.objects) {
      if (this.collectedCubeIds.length >= capacity) break;
      if (obj.kind !== 'cube' || obj.collected || obj.held) continue;
      const dist = Math.hypot(obj.x - this.x, obj.y - this.y);
      if (dist <= this.robotRadius + obj.radiusM + 0.12) {
        obj.collected = true;
        this.collectedCubeIds.push(obj.id);
      }
    }
  }

  private launchCatapult(): boolean {
    if (this.catapultCooldownSec > 0 || this.collectedCubeIds.length === 0) return false;
    const batchSize = Math.min(3, this.collectedCubeIds.length);
    const batch = this.collectedCubeIds.splice(-batchSize, batchSize);
    this.catapultCooldownSec = CATAPULT_RELOAD_SEC;

    batch.forEach((id, idx) => {
      const obj = this.objects.find((o) => o.id === id);
      if (obj) {
        obj.collected = false;
        const fanAngle = this.headingRad + (idx - (batch.length - 1) / 2) * 0.14;
        const lobDist = this.robotRadius + 0.95 + idx * 0.08;
        obj.x = clamp(this.x + Math.cos(fanAngle) * lobDist, obj.radiusM, this.arena.widthM - obj.radiusM);
        obj.y = clamp(this.y + Math.sin(fanAngle) * lobDist, obj.radiusM, this.arena.heightM - obj.radiusM);
      }
    });
    return true;
  }

  private ejectCollectedItems(direction: 'front' | 'rear'): number {
    const count = this.collectedCubeIds.length;
    const dirSign = direction === 'front' ? 1 : -1;
    const fx = Math.cos(this.headingRad) * dirSign;
    const fy = Math.sin(this.headingRad) * dirSign;
    const rx = Math.sin(this.headingRad);
    const ry = -Math.cos(this.headingRad);

    this.collectedCubeIds.forEach((id, idx) => {
      const obj = this.objects.find((o) => o.id === id);
      if (!obj) return;
      obj.collected = false;
      const forward = this.robotRadius + obj.radiusM + 0.08 + idx * 0.06;
      const lateral = (idx - (count - 1) / 2) * (obj.radiusM * 2.2);
      obj.x = clamp(this.x + fx * forward + rx * lateral, obj.radiusM, this.arena.widthM - obj.radiusM);
      obj.y = clamp(this.y + fy * forward + ry * lateral, obj.radiusM, this.arena.heightM - obj.radiusM);
    });

    this.collectedCubeIds = [];
    return count;
  }

  private raycastDistanceCm(): number {
    const dx = Math.cos(this.headingRad);
    const dy = Math.sin(this.headingRad);
    const ox = this.x + dx * this.robotRadius;
    const oy = this.y + dy * this.robotRadius;

    let minT = Infinity;

    if (dx > 1e-9) minT = Math.min(minT, (this.arena.widthM - ox) / dx);
    else if (dx < -1e-9) minT = Math.min(minT, (0 - ox) / dx);
    if (dy > 1e-9) minT = Math.min(minT, (this.arena.heightM - oy) / dy);
    else if (dy < -1e-9) minT = Math.min(minT, (0 - oy) / dy);

    for (const obs of this.arena.obstacles ?? []) {
      const t = rayAABB(
        ox,
        oy,
        dx,
        dy,
        obs.x - obs.widthM / 2,
        obs.x + obs.widthM / 2,
        obs.y - obs.heightM / 2,
        obs.y + obs.heightM / 2
      );
      if (t !== null && t < minT) minT = t;
    }

    for (const obj of this.objects) {
      if (obj.collected || obj.held) continue;
      const t = rayCircle(ox, oy, dx, dy, obj.x, obj.y, obj.radiusM);
      if (t !== null && t < minT) minT = t;
    }

    if (!Number.isFinite(minT)) return MAX_ULTRASONIC_CM;
    return Math.min(MAX_ULTRASONIC_CM, Math.max(0, minT) * 100);
  }

  private sampleColorSensor(): SensorColor {
    const sx = this.x + Math.cos(this.headingRad) * (this.robotRadius + 0.05);
    const sy = this.y + Math.sin(this.headingRad) * (this.robotRadius + 0.05);

    for (const obj of this.objects) {
      if (obj.collected) continue;
      if (Math.hypot(obj.x - sx, obj.y - sy) <= obj.radiusM + 0.08) {
        return obj.color;
      }
    }

    for (const zone of this.arena.colorZones ?? []) {
      if (pointInRect(sx, sy, zone) || pointInRect(this.x, this.y, zone)) {
        return zone.color;
      }
    }

    return 'none';
  }

  private hasNearbyColorObject(): boolean {
    const sx = this.x + Math.cos(this.headingRad) * (this.robotRadius + 0.05);
    const sy = this.y + Math.sin(this.headingRad) * (this.robotRadius + 0.05);

    for (const obj of this.objects) {
      if (obj.collected) continue;
      if (Math.hypot(obj.x - sx, obj.y - sy) <= obj.radiusM + 0.08) {
        return true;
      }
    }
    return false;
  }

  private isOnFloorLine(): boolean {
    const nx = this.x + Math.cos(this.headingRad) * this.robotRadius;
    const ny = this.y + Math.sin(this.headingRad) * this.robotRadius;
    return (this.arena.colorZones ?? []).some(
      (zone) => zone.color === 'black' && (pointInRect(nx, ny, zone) || pointInRect(this.x, this.y, zone))
    );
  }

  private sampleLineOffset(): number {
    const nx = this.x + Math.cos(this.headingRad) * this.robotRadius;
    const ny = this.y + Math.sin(this.headingRad) * this.robotRadius;
    const rx = Math.sin(this.headingRad);
    const ry = -Math.cos(this.headingRad);

    for (const zone of this.arena.colorZones ?? []) {
      if (zone.color !== 'black') continue;
      if (pointInRect(nx, ny, zone) || pointInRect(this.x, this.y, zone)) {
        const lateralErr = (zone.x - nx) * rx + (zone.y - ny) * ry;
        return clamp(lateralErr / Math.max(0.05, zone.widthM / 2), -1, 1);
      }
    }
    return 0;
  }
}
