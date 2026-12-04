/**
 * Robot Catalog — the single source of truth for every hardware part,
 * the robot APIs those parts unlock, and the derived physical stats
 * the simulator, pre-flight checker and FTC transpiler all consume.
 *
 * Pure TypeScript: no React, DOM or Three.js imports.
 */

export type PartSlot = 'chassis' | 'drivetrain' | 'manipulator' | 'sensor';
export const PART_SLOTS: readonly PartSlot[] = ['chassis', 'drivetrain', 'manipulator', 'sensor'];

export type ChassisId = 'scout_frame' | 'titan_frame';
export type DrivetrainId = 'grip_wheels' | 'mecanum_wheels' | 'tank_treads';
export type ManipulatorId = 'precision_claw' | 'roller_intake' | 'dozer_plow';
export type SensorId = 'ultrasonic' | 'color_optical' | 'dual_array';
export type PartId = ChassisId | DrivetrainId | ManipulatorId | SensorId;

export type HardwareApi =
  | 'wheels.drive'
  | 'wheels.turn'
  | 'wheels.strafe'
  | 'tool.grab'
  | 'tool.release'
  | 'tool.toggle'
  | 'tool.intake_on'
  | 'tool.intake_off'
  | 'tool.eject_all'
  | 'tool.count'
  | 'sensor.distance'
  | 'sensor.color';

/** APIs provided by the arena/runtime itself, independent of installed hardware. */
export type SystemApi = 'mission.active' | 'key.pressed' | 'key.just_pressed';
export type RobotApi = HardwareApi | SystemApi;

export type SensorColor = 'red' | 'blue' | 'green' | 'yellow' | 'black' | 'none';
export const SENSOR_COLORS: readonly SensorColor[] = ['red', 'blue', 'green', 'yellow', 'black', 'none'];

export type ValueTypeName = 'number' | 'string' | 'boolean' | 'none';

export interface ApiSpec {
  readonly argTypes: readonly ('number' | 'string')[];
  readonly returns: ValueTypeName;
  /** Blocking calls suspend the program until the robot reports the action complete. */
  readonly blocking?: boolean;
}

export const API_SPECS: Readonly<Record<RobotApi, ApiSpec>> = {
  'wheels.drive': { argTypes: ['number'], returns: 'none' },
  'wheels.turn': { argTypes: ['number'], returns: 'none', blocking: true },
  'wheels.strafe': { argTypes: ['number'], returns: 'none' },
  'tool.grab': { argTypes: [], returns: 'boolean' },
  'tool.release': { argTypes: [], returns: 'none' },
  'tool.toggle': { argTypes: [], returns: 'boolean' },
  'tool.intake_on': { argTypes: [], returns: 'none' },
  'tool.intake_off': { argTypes: [], returns: 'none' },
  'tool.eject_all': { argTypes: [], returns: 'number' },
  'tool.count': { argTypes: [], returns: 'number' },
  'sensor.distance': { argTypes: [], returns: 'number' },
  'sensor.color': { argTypes: [], returns: 'string' },
  'mission.active': { argTypes: [], returns: 'boolean' },
  'key.pressed': { argTypes: ['string'], returns: 'boolean' },
  'key.just_pressed': { argTypes: ['string'], returns: 'boolean' },
};

export function isRobotApi(name: string): name is RobotApi {
  return Object.prototype.hasOwnProperty.call(API_SPECS, name);
}

export function isHardwareApi(name: string): name is HardwareApi {
  return isRobotApi(name) && !name.startsWith('mission.') && !name.startsWith('key.');
}

interface BasePart<Id extends PartId, Slot extends PartSlot> {
  readonly id: Id;
  readonly slot: Slot;
  /** i18n key for the display name, e.g. `parts.scout_frame`. */
  readonly nameKey: string;
  readonly weightKg: number;
  readonly apis: readonly HardwareApi[];
  /** Multiplies the robot's total battery drain. 1 = neutral. */
  readonly batteryDrawMultiplier: number;
}

export interface ChassisPart extends BasePart<ChassisId, 'chassis'> {
  readonly batteryMax: number;
  readonly hitbox: { readonly widthM: number; readonly lengthM: number };
  readonly pushPower: number;
}

export interface DrivetrainPart extends BasePart<DrivetrainId, 'drivetrain'> {
  readonly speedMultiplier: number;
  /** 0..1 — share of normal grip kept on ice/oil zones. 1 = fully slip immune. */
  readonly traction: number;
  readonly holonomic: boolean;
}

export interface ManipulatorPart extends BasePart<ManipulatorId, 'manipulator'> {
  /** Battery units per second while the tool is actively running. */
  readonly activeDrawPerSec: number;
  readonly pushBonus: number;
  readonly hitboxWidthBonusM: number;
}

export type SensorPart = BasePart<SensorId, 'sensor'>;

export type PartDefinition = ChassisPart | DrivetrainPart | ManipulatorPart | SensorPart;

type Catalog = {
  readonly [K in ChassisId]: ChassisPart;
} & {
  readonly [K in DrivetrainId]: DrivetrainPart;
} & {
  readonly [K in ManipulatorId]: ManipulatorPart;
} & {
  readonly [K in SensorId]: SensorPart;
};

/** Push power a robot needs to shove a heavy crate instead of bouncing off it. */
export const HEAVY_CRATE_PUSH_POWER = 2;

export const PART_CATALOG: Catalog = {
  scout_frame: {
    id: 'scout_frame',
    slot: 'chassis',
    nameKey: 'parts.scout_frame',
    weightKg: 1.2,
    apis: [],
    batteryDrawMultiplier: 1,
    batteryMax: 100,
    hitbox: { widthM: 0.3, lengthM: 0.3 },
    pushPower: 1,
  },
  titan_frame: {
    id: 'titan_frame',
    slot: 'chassis',
    nameKey: 'parts.titan_frame',
    weightKg: 3,
    apis: [],
    batteryDrawMultiplier: 1,
    batteryMax: 180,
    hitbox: { widthM: 0.42, lengthM: 0.4 },
    pushPower: 2,
  },
  grip_wheels: {
    id: 'grip_wheels',
    slot: 'drivetrain',
    nameKey: 'parts.grip_wheels',
    weightKg: 0.6,
    apis: ['wheels.drive', 'wheels.turn'],
    batteryDrawMultiplier: 1,
    speedMultiplier: 1,
    traction: 0.35,
    holonomic: false,
  },
  mecanum_wheels: {
    id: 'mecanum_wheels',
    slot: 'drivetrain',
    nameKey: 'parts.mecanum_wheels',
    weightKg: 0.8,
    apis: ['wheels.drive', 'wheels.turn', 'wheels.strafe'],
    batteryDrawMultiplier: 1.2,
    speedMultiplier: 0.85,
    traction: 0.25,
    holonomic: true,
  },
  tank_treads: {
    id: 'tank_treads',
    slot: 'drivetrain',
    nameKey: 'parts.tank_treads',
    weightKg: 1.2,
    apis: ['wheels.drive', 'wheels.turn'],
    batteryDrawMultiplier: 1.1,
    speedMultiplier: 0.7,
    traction: 1,
    holonomic: false,
  },
  precision_claw: {
    id: 'precision_claw',
    slot: 'manipulator',
    nameKey: 'parts.precision_claw',
    weightKg: 0.5,
    apis: ['tool.grab', 'tool.release', 'tool.toggle'],
    batteryDrawMultiplier: 1,
    activeDrawPerSec: 0.1,
    pushBonus: 0,
    hitboxWidthBonusM: 0,
  },
  roller_intake: {
    id: 'roller_intake',
    slot: 'manipulator',
    nameKey: 'parts.roller_intake',
    weightKg: 0.6,
    apis: ['tool.intake_on', 'tool.intake_off', 'tool.eject_all', 'tool.count'],
    batteryDrawMultiplier: 1,
    activeDrawPerSec: 0.4,
    pushBonus: 0,
    hitboxWidthBonusM: 0,
  },
  dozer_plow: {
    id: 'dozer_plow',
    slot: 'manipulator',
    nameKey: 'parts.dozer_plow',
    weightKg: 0.7,
    apis: [],
    batteryDrawMultiplier: 1,
    activeDrawPerSec: 0,
    pushBonus: 1,
    hitboxWidthBonusM: 0.12,
  },
  ultrasonic: {
    id: 'ultrasonic',
    slot: 'sensor',
    nameKey: 'parts.ultrasonic',
    weightKg: 0.1,
    apis: ['sensor.distance'],
    batteryDrawMultiplier: 1,
  },
  color_optical: {
    id: 'color_optical',
    slot: 'sensor',
    nameKey: 'parts.color_optical',
    weightKg: 0.1,
    apis: ['sensor.color'],
    batteryDrawMultiplier: 1,
  },
  dual_array: {
    id: 'dual_array',
    slot: 'sensor',
    nameKey: 'parts.dual_array',
    weightKg: 0.25,
    apis: ['sensor.distance', 'sensor.color'],
    batteryDrawMultiplier: 1.25,
  },
};

export interface RobotConfig {
  readonly chassis: ChassisId;
  readonly drivetrain: DrivetrainId;
  readonly manipulator: ManipulatorId | null;
  readonly sensor: SensorId | null;
}

export const DEFAULT_ROBOT_CONFIG: RobotConfig = {
  chassis: 'scout_frame',
  drivetrain: 'grip_wheels',
  manipulator: 'precision_claw',
  sensor: 'ultrasonic',
};

/** Top speed (m/s) of the reference drivetrain before part multipliers. */
export const BASE_MAX_SPEED_MPS = 1;
/** In-place turn rate (deg/s) of the reference drivetrain. */
export const BASE_TURN_RATE_DPS = 180;
/** Motor force (N) shared by every drivetrain — lighter robots accelerate faster. */
export const DRIVE_FORCE_N = 10;

export interface RobotStats {
  readonly weightKg: number;
  readonly maxSpeed: number;
  readonly acceleration: number;
  readonly turnRateDps: number;
  readonly batteryMax: number;
  readonly batteryDrawMultiplier: number;
  readonly traction: number;
  readonly holonomic: boolean;
  readonly pushPower: number;
  readonly toolActiveDrawPerSec: number;
  readonly hitbox: { readonly widthM: number; readonly lengthM: number };
  readonly unlockedAPIs: readonly HardwareApi[];
}

const ALL_PARTS: readonly PartDefinition[] = Object.values(PART_CATALOG);

export function partsInSlot(slot: PartSlot): PartDefinition[] {
  return ALL_PARTS.filter((part) => part.slot === slot);
}

export function installedParts(config: RobotConfig): PartDefinition[] {
  const ids = [config.chassis, config.drivetrain, config.manipulator, config.sensor];
  return ids.filter((id): id is PartId => id !== null).map((id) => PART_CATALOG[id]);
}

export function providersOf(api: HardwareApi): PartId[] {
  return ALL_PARTS.filter((part) => part.apis.includes(api)).map((part) => part.id);
}

export function computeRobotStats(config: RobotConfig): RobotStats {
  const chassis = PART_CATALOG[config.chassis];
  const drivetrain = PART_CATALOG[config.drivetrain];
  const manipulator = config.manipulator ? PART_CATALOG[config.manipulator] : null;
  const parts = installedParts(config);

  const weightKg = parts.reduce((sum, part) => sum + part.weightKg, 0);
  const batteryDrawMultiplier = parts.reduce((product, part) => product * part.batteryDrawMultiplier, 1);
  const unlocked = new Set<HardwareApi>(parts.flatMap((part) => part.apis));

  return {
    weightKg,
    maxSpeed: BASE_MAX_SPEED_MPS * drivetrain.speedMultiplier,
    acceleration: DRIVE_FORCE_N / weightKg,
    turnRateDps: BASE_TURN_RATE_DPS * drivetrain.speedMultiplier,
    batteryMax: chassis.batteryMax,
    batteryDrawMultiplier,
    traction: drivetrain.traction,
    holonomic: drivetrain.holonomic,
    pushPower: chassis.pushPower + (manipulator?.pushBonus ?? 0),
    toolActiveDrawPerSec: manipulator?.activeDrawPerSec ?? 0,
    hitbox: {
      widthM: chassis.hitbox.widthM + (manipulator?.hitboxWidthBonusM ?? 0),
      lengthM: chassis.hitbox.lengthM,
    },
    unlockedAPIs: [...unlocked],
  };
}
