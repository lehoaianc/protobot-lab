import { describe, expect, it } from 'vitest';
import {
  API_SPECS,
  DEFAULT_ROBOT_CONFIG,
  HEAVY_CRATE_PUSH_POWER,
  PART_CATALOG,
  PART_SLOTS,
  computeRobotStats,
  partsInSlot,
  providersOf,
  type RobotConfig,
} from '../../src/engine/robotCatalog';

const base: RobotConfig = {
  chassis: 'scout_frame',
  drivetrain: 'grip_wheels',
  manipulator: 'precision_claw',
  sensor: 'ultrasonic',
};

describe('robotCatalog — part inventory', () => {
  it('defines exactly 11 parts split 2/3/3/3 across the 4 slots', () => {
    expect(Object.keys(PART_CATALOG)).toHaveLength(11);
    expect(PART_SLOTS).toEqual(['chassis', 'drivetrain', 'manipulator', 'sensor']);
    expect(partsInSlot('chassis').map((p) => p.id)).toEqual(['scout_frame', 'titan_frame']);
    expect(partsInSlot('drivetrain').map((p) => p.id)).toEqual([
      'grip_wheels',
      'mecanum_wheels',
      'tank_treads',
    ]);
    expect(partsInSlot('manipulator').map((p) => p.id)).toEqual([
      'precision_claw',
      'roller_intake',
      'dozer_plow',
    ]);
    expect(partsInSlot('sensor').map((p) => p.id)).toEqual([
      'ultrasonic',
      'color_optical',
      'dual_array',
    ]);
  });

  it('keys every catalog entry by its own id with a positive weight', () => {
    for (const [key, part] of Object.entries(PART_CATALOG)) {
      expect(part.id).toBe(key);
      expect(part.weightKg).toBeGreaterThan(0);
    }
  });
});

describe('robotCatalog — derived stats', () => {
  it('gives scout 100 battery and titan 180 battery', () => {
    expect(computeRobotStats(base).batteryMax).toBe(100);
    expect(computeRobotStats({ ...base, chassis: 'titan_frame' }).batteryMax).toBe(180);
  });

  it('makes titan heavier and wider but slower to accelerate than scout', () => {
    const scout = computeRobotStats(base);
    const titan = computeRobotStats({ ...base, chassis: 'titan_frame' });
    expect(titan.weightKg).toBeGreaterThan(scout.weightKg);
    expect(titan.hitbox.widthM).toBeGreaterThan(scout.hitbox.widthM);
    expect(scout.acceleration).toBeGreaterThan(titan.acceleration);
  });

  it('sums weightKg over every installed part', () => {
    const stats = computeRobotStats(base);
    const expected =
      PART_CATALOG.scout_frame.weightKg +
      PART_CATALOG.grip_wheels.weightKg +
      PART_CATALOG.precision_claw.weightKg +
      PART_CATALOG.ultrasonic.weightKg;
    expect(stats.weightKg).toBeCloseTo(expected, 6);
    expect(PART_CATALOG.dual_array.weightKg).toBeGreaterThan(PART_CATALOG.ultrasonic.weightKg);
  });

  it('applies -15% speed for mecanum and -30% for tank treads', () => {
    const grip = computeRobotStats(base).maxSpeed;
    expect(computeRobotStats({ ...base, drivetrain: 'mecanum_wheels' }).maxSpeed).toBeCloseTo(grip * 0.85, 6);
    expect(computeRobotStats({ ...base, drivetrain: 'tank_treads' }).maxSpeed).toBeCloseTo(grip * 0.7, 6);
  });

  it('applies +20% battery draw for mecanum and +25% for dual_array', () => {
    const grip = computeRobotStats(base).batteryDrawMultiplier;
    expect(computeRobotStats({ ...base, drivetrain: 'mecanum_wheels' }).batteryDrawMultiplier).toBeCloseTo(grip * 1.2, 6);
    expect(computeRobotStats({ ...base, sensor: 'dual_array' }).batteryDrawMultiplier).toBeCloseTo(grip * 1.25, 6);
  });

  it('gives tank treads full traction (slip immune) and wheels partial traction', () => {
    expect(computeRobotStats({ ...base, drivetrain: 'tank_treads' }).traction).toBe(1);
    expect(computeRobotStats(base).traction).toBeLessThan(1);
    expect(computeRobotStats({ ...base, drivetrain: 'mecanum_wheels' }).traction).toBeLessThan(1);
  });

  it('only lets titan or a dozer-equipped robot reach heavy-crate push power', () => {
    expect(computeRobotStats(base).pushPower).toBeLessThan(HEAVY_CRATE_PUSH_POWER);
    expect(computeRobotStats({ ...base, chassis: 'titan_frame' }).pushPower).toBeGreaterThanOrEqual(HEAVY_CRATE_PUSH_POWER);
    expect(computeRobotStats({ ...base, manipulator: 'dozer_plow' }).pushPower).toBeGreaterThanOrEqual(HEAVY_CRATE_PUSH_POWER);
  });

  it('gives the dozer plow zero active battery draw and a wider hitbox', () => {
    expect(PART_CATALOG.dozer_plow.activeDrawPerSec).toBe(0);
    const plain = computeRobotStats(base);
    const dozer = computeRobotStats({ ...base, manipulator: 'dozer_plow' });
    expect(dozer.hitbox.widthM).toBeGreaterThan(plain.hitbox.widthM);
  });
});

describe('robotCatalog — unlocked APIs', () => {
  it('unlocks drive/turn for grip wheels but strafe only for mecanum', () => {
    expect(computeRobotStats(base).unlockedAPIs).toEqual(
      expect.arrayContaining(['wheels.drive', 'wheels.turn']),
    );
    expect(computeRobotStats(base).unlockedAPIs).not.toContain('wheels.strafe');
    expect(computeRobotStats({ ...base, drivetrain: 'mecanum_wheels' }).unlockedAPIs).toContain('wheels.strafe');
    expect(computeRobotStats({ ...base, drivetrain: 'tank_treads' }).unlockedAPIs).not.toContain('wheels.strafe');
  });

  it('maps each manipulator to its tool API family', () => {
    const claw = computeRobotStats(base).unlockedAPIs;
    expect(claw).toEqual(expect.arrayContaining(['tool.grab', 'tool.release', 'tool.toggle']));
    expect(claw).not.toContain('tool.intake_on');

    const roller = computeRobotStats({ ...base, manipulator: 'roller_intake' }).unlockedAPIs;
    expect(roller).toEqual(
      expect.arrayContaining(['tool.intake_on', 'tool.intake_off', 'tool.eject_all', 'tool.count']),
    );
    expect(roller).not.toContain('tool.grab');

    const dozer = computeRobotStats({ ...base, manipulator: 'dozer_plow' }).unlockedAPIs;
    expect(dozer.filter((api) => api.startsWith('tool.'))).toEqual([]);
  });

  it('unlocks both sensor APIs with dual_array and none without a sensor', () => {
    expect(computeRobotStats({ ...base, sensor: 'dual_array' }).unlockedAPIs).toEqual(
      expect.arrayContaining(['sensor.distance', 'sensor.color']),
    );
    expect(computeRobotStats({ ...base, sensor: 'color_optical' }).unlockedAPIs).not.toContain('sensor.distance');
    const none = computeRobotStats({ ...base, manipulator: null, sensor: null }).unlockedAPIs;
    expect(none.filter((api) => !api.startsWith('wheels.'))).toEqual([]);
  });

  it('lists the providers of each hardware API in catalog order', () => {
    expect(providersOf('wheels.strafe')).toEqual(['mecanum_wheels']);
    expect(providersOf('sensor.distance')).toEqual(['ultrasonic', 'dual_array']);
    expect(providersOf('sensor.color')).toEqual(['color_optical', 'dual_array']);
    expect(providersOf('tool.count')).toEqual(['roller_intake']);
  });

  it('declares argument types for every API, including system APIs', () => {
    expect(API_SPECS['wheels.drive'].argTypes).toEqual(['number']);
    expect(API_SPECS['tool.grab'].argTypes).toEqual([]);
    expect(API_SPECS['key.pressed'].argTypes).toEqual(['string']);
    expect(API_SPECS['sensor.color'].returns).toBe('string');
    expect(API_SPECS['wheels.turn'].blocking).toBe(true);
  });

  it('ships a valid default config', () => {
    expect(computeRobotStats(DEFAULT_ROBOT_CONFIG).unlockedAPIs).toContain('wheels.drive');
  });
});
