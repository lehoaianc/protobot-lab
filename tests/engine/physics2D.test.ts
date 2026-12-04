import { describe, expect, it } from 'vitest';
import {
  MAX_INTAKE_CUBES,
  MAX_ULTRASONIC_CM,
  Physics2DWorld,
  type ArenaConfig,
} from '../../src/engine/physics2D';
import type { RobotConfig } from '../../src/engine/robotCatalog';

const DT = 1 / 30;

const scoutGrip: RobotConfig = {
  chassis: 'scout_frame',
  drivetrain: 'grip_wheels',
  manipulator: 'precision_claw',
  sensor: 'ultrasonic',
};

function makeArena(overrides: Partial<ArenaConfig> = {}): ArenaConfig {
  return {
    widthM: 3.66,
    heightM: 3.66,
    startPose: { position: { x: 1.0, y: 1.0 }, headingRad: 0 },
    ...overrides,
  };
}

function stepMany(world: Physics2DWorld, ticks: number, dt = DT) {
  for (let i = 0; i < ticks; i++) world.step(dt);
}

describe('physics2D — kinematics & drivetrain modes', () => {
  it('drives along +X at heading 0 and turns +90 deg over multiple ticks', () => {
    const world = new Physics2DWorld(scoutGrip, makeArena());
    world.callApi('wheels.drive', [100]);
    stepMany(world, 30); // 1 second
    const afterDrive = world.getRobotSnapshot();
    expect(afterDrive.x).toBeGreaterThan(1.7);
    expect(afterDrive.y).toBeCloseTo(1.0, 5);

    world.callApi('wheels.drive', [0]);
    const turnRes = world.callApi('wheels.turn', [90]);
    expect(turnRes.pending).toBe(true);
    expect(world.isActionComplete()).toBe(false);

    stepMany(world, 20);
    expect(world.isActionComplete()).toBe(true);
    expect(world.getRobotSnapshot().headingRad).toBeCloseTo(Math.PI / 2, 4);
  });

  it('strafes laterally on mecanum_wheels and rejects strafe on grip_wheels', () => {
    const mecanumWorld = new Physics2DWorld(
      { ...scoutGrip, drivetrain: 'mecanum_wheels' },
      makeArena(),
    );
    mecanumWorld.callApi('wheels.strafe', [100]);
    stepMany(mecanumWorld, 30);
    const mecSnap = mecanumWorld.getRobotSnapshot();
    expect(mecSnap.x).toBeCloseTo(1.0, 4);
    expect(Math.abs(mecSnap.y - 1.0)).toBeGreaterThan(0.5);

    const gripWorld = new Physics2DWorld(scoutGrip, makeArena());
    expect(() => gripWorld.callApi('wheels.strafe', [100])).toThrowError(
      'errors.runtime.missingHardware',
    );
    stepMany(gripWorld, 15);
    expect(gripWorld.getRobotSnapshot().y).toBeCloseTo(1.0, 6);
  });

  it('drifts on ice/oil zones with grip/mecanum wheels but stops crisply with tank_treads', () => {
    const iceArena = makeArena({
      startPose: { position: { x: 0.6, y: 1.8 }, headingRad: 0 },
      surfaceZones: [{ kind: 'ice', x: 2.0, y: 1.8, widthM: 2.4, heightM: 2.0 }],
    });

    const gripWorld = new Physics2DWorld(scoutGrip, iceArena);
    gripWorld.callApi('wheels.drive', [100]);
    stepMany(gripWorld, 20); // enters ice moving right
    expect(gripWorld.getRobotSnapshot().onSlipZone).toBe(true);
    const xAtBrakeGrip = gripWorld.getRobotSnapshot().x;
    gripWorld.callApi('wheels.drive', [0]);
    stepMany(gripWorld, 15);
    const gripSlideDist = gripWorld.getRobotSnapshot().x - xAtBrakeGrip;

    const tankWorld = new Physics2DWorld({ ...scoutGrip, drivetrain: 'tank_treads' }, iceArena);
    tankWorld.callApi('wheels.drive', [100]);
    stepMany(tankWorld, 20);
    expect(tankWorld.getRobotSnapshot().onSlipZone).toBe(true);
    const xAtBrakeTank = tankWorld.getRobotSnapshot().x;
    tankWorld.callApi('wheels.drive', [0]);
    stepMany(tankWorld, 15);
    const tankSlideDist = tankWorld.getRobotSnapshot().x - xAtBrakeTank;

    expect(gripSlideDist).toBeGreaterThan(tankSlideDist * 2);
    expect(tankWorld.getRobotSnapshot().speedMps).toBeCloseTo(0, 3);
  });
});

describe('physics2D — collisions & heavy crate pushing', () => {
  it('clamps against walls/obstacles and debounces collision counting', () => {
    const world = new Physics2DWorld(
      scoutGrip,
      makeArena({
        startPose: { position: { x: 3.3, y: 1.8 }, headingRad: 0 },
      }),
    );
    world.callApi('wheels.drive', [100]);
    stepMany(world, 30);
    const snap = world.getRobotSnapshot();
    expect(snap.x).toBeLessThan(3.66);
    expect(world.getTelemetry().collisions).toBe(1);
  });

  it('pushes heavy_crate with titan_frame or dozer_plow but bounces with bare scout_frame', () => {
    const crateArena = makeArena({
      startPose: { position: { x: 1.0, y: 1.0 }, headingRad: 0 },
      objects: [
        { id: 'crate1', kind: 'heavy_crate', x: 1.45, y: 1.0, radiusM: 0.16, color: 'yellow' },
      ],
    });

    const scoutWorld = new Physics2DWorld(scoutGrip, crateArena);
    scoutWorld.callApi('wheels.drive', [100]);
    stepMany(scoutWorld, 30);
    const scoutCrate = scoutWorld.getObjects().find((o) => o.id === 'crate1')!;
    expect(scoutCrate.x).toBeCloseTo(1.45, 5);
    expect(scoutWorld.getTelemetry().collisions).toBeGreaterThanOrEqual(1);

    const titanWorld = new Physics2DWorld(
      { ...scoutGrip, chassis: 'titan_frame' },
      crateArena,
    );
    titanWorld.callApi('wheels.drive', [100]);
    stepMany(titanWorld, 30);
    const titanCrate = titanWorld.getObjects().find((o) => o.id === 'crate1')!;
    expect(titanCrate.x).toBeGreaterThan(1.6);

    const dozerWorld = new Physics2DWorld(
      { ...scoutGrip, manipulator: 'dozer_plow' },
      crateArena,
    );
    dozerWorld.callApi('wheels.drive', [100]);
    stepMany(dozerWorld, 30);
    const dozerCrate = dozerWorld.getObjects().find((o) => o.id === 'crate1')!;
    expect(dozerCrate.x).toBeGreaterThan(1.6);
  });
});

describe('physics2D — manipulators (claw & roller intake)', () => {
  it('grabs, carries, releases, and toggles an energy_core with precision_claw', () => {
    const world = new Physics2DWorld(
      scoutGrip,
      makeArena({
        startPose: { position: { x: 1.0, y: 1.0 }, headingRad: 0 },
        objects: [
          { id: 'core1', kind: 'energy_core', x: 1.25, y: 1.0, radiusM: 0.08, color: 'green' },
        ],
      }),
    );

    expect(world.callApi('tool.grab', []).value).toBe(true);
    expect(world.getRobotSnapshot().heldObjectId).toBe('core1');

    world.callApi('wheels.drive', [100]);
    stepMany(world, 30);
    const carried = world.getObjects().find((o) => o.id === 'core1')!;
    expect(carried.x).toBeGreaterThan(1.8);

    world.callApi('wheels.drive', [0]);
    world.callApi('tool.release', []);
    expect(world.getRobotSnapshot().heldObjectId).toBeNull();

    // Toggle should re-grab the core right in front of the claw
    expect(world.callApi('tool.toggle', []).value).toBe(true);
    expect(world.getRobotSnapshot().heldObjectId).toBe('core1');
    expect(world.callApi('tool.toggle', []).value).toBe(false);
    expect(world.getRobotSnapshot().heldObjectId).toBeNull();
  });

  it('sweeps up to 3 cubes when roller_intake is on and ejects all collected cubes', () => {
    const world = new Physics2DWorld(
      { ...scoutGrip, manipulator: 'roller_intake' },
      makeArena({
        startPose: { position: { x: 0.5, y: 1.0 }, headingRad: 0 },
        objects: [
          { id: 'c1', kind: 'cube', x: 0.9, y: 1.0, radiusM: 0.06, color: 'blue' },
          { id: 'c2', kind: 'cube', x: 1.15, y: 1.0, radiusM: 0.06, color: 'blue' },
          { id: 'c3', kind: 'cube', x: 1.4, y: 1.0, radiusM: 0.06, color: 'blue' },
          { id: 'c4', kind: 'cube', x: 1.65, y: 1.0, radiusM: 0.06, color: 'blue' },
        ],
      }),
    );

    world.callApi('tool.intake_on', []);
    world.callApi('wheels.drive', [100]);
    stepMany(world, 45);

    expect(world.callApi('tool.count', []).value).toBe(MAX_INTAKE_CUBES);
    expect(world.getObjects().filter((o) => o.collected)).toHaveLength(3);
    expect(world.getObjects().find((o) => o.id === 'c4')?.collected).toBeFalsy();

    world.callApi('tool.intake_off', []);
    const ejected = world.callApi('tool.eject_all', []);
    expect(ejected.value).toBe(3);
    expect(world.callApi('tool.count', []).value).toBe(0);
    expect(world.getObjects().filter((o) => o.collected)).toHaveLength(0);
  });
});

describe('physics2D — battery, sensors, keys, and telemetry', () => {
  it('applies hardware battery multipliers and stops motors when depleted', () => {
    const gripWorld = new Physics2DWorld(scoutGrip, makeArena());
    const mecWorld = new Physics2DWorld({ ...scoutGrip, drivetrain: 'mecanum_wheels' }, makeArena());
    const dualWorld = new Physics2DWorld({ ...scoutGrip, sensor: 'dual_array' }, makeArena());
    const dozerWorld = new Physics2DWorld({ ...scoutGrip, manipulator: 'dozer_plow' }, makeArena());
    const bareWorld = new Physics2DWorld({ ...scoutGrip, manipulator: null }, makeArena());

    gripWorld.callApi('wheels.drive', [100]);
    mecWorld.callApi('wheels.drive', [100]);
    dualWorld.callApi('wheels.drive', [100]);
    dozerWorld.callApi('wheels.drive', [100]);
    bareWorld.callApi('wheels.drive', [100]);

    stepMany(gripWorld, 30);
    stepMany(mecWorld, 30);
    stepMany(dualWorld, 30);
    stepMany(dozerWorld, 30);
    stepMany(bareWorld, 30);

    const gripUsed = 100 - gripWorld.getTelemetry().batteryRemaining;
    const mecUsed = 100 - mecWorld.getTelemetry().batteryRemaining;
    const dualUsed = 100 - dualWorld.getTelemetry().batteryRemaining;

    expect(mecUsed).toBeCloseTo(gripUsed * 1.2, 4);
    expect(dualUsed).toBeCloseTo(gripUsed * 1.25, 4);
    expect(dozerWorld.getTelemetry().batteryRemaining).toBeCloseTo(
      bareWorld.getTelemetry().batteryRemaining,
      6,
    );

    // Exhaust battery over long run and confirm motors halt
    stepMany(gripWorld, 3000);
    expect(gripWorld.getTelemetry().batteryRemaining).toBe(0);
    expect(gripWorld.getTelemetry().batteryUsedPct).toBeCloseTo(100, 4);
    stepMany(gripWorld, 10);
    expect(gripWorld.getRobotSnapshot().speedMps).toBeCloseTo(0, 3);
  });

  it('raycasts ultrasonic distance in cm against walls and obstacles, clamped to 400 cm', () => {
    const world = new Physics2DWorld(
      scoutGrip,
      makeArena({
        widthM: 6,
        heightM: 6,
        startPose: { position: { x: 1.0, y: 1.0 }, headingRad: 0 }, // front bumper at x = 1.15
        obstacles: [{ id: 'wall1', x: 2.15, y: 1.0, widthM: 0.4, heightM: 1.0 }], // left face at x = 1.95
      }),
    );

    // Distance from x=1.15 to x=1.95 = 0.80 m = 80 cm
    expect(world.callApi('sensor.distance', []).value).toBeCloseTo(80, 4);

    // Face -X toward x=0 wall: bumper at x = 0.85 -> 85 cm
    const leftWorld = new Physics2DWorld(
      scoutGrip,
      makeArena({
        widthM: 6,
        heightM: 6,
        startPose: { position: { x: 1.0, y: 1.0 }, headingRad: Math.PI },
      }),
    );
    expect(leftWorld.callApi('sensor.distance', []).value).toBeCloseTo(85, 4);

    // Open 6m span facing +X -> clamped to MAX_ULTRASONIC_CM (400)
    const farWorld = new Physics2DWorld(
      scoutGrip,
      makeArena({
        widthM: 6,
        heightM: 6,
        startPose: { position: { x: 0.5, y: 1.0 }, headingRad: 0 },
      }),
    );
    expect(farWorld.callApi('sensor.distance', []).value).toBe(MAX_ULTRASONIC_CM);
  });

  it('samples floor color zones and nearby objects for sensor.color()', () => {
    const world = new Physics2DWorld(
      { ...scoutGrip, sensor: 'color_optical' },
      makeArena({
        startPose: { position: { x: 1.0, y: 1.0 }, headingRad: 0 },
        colorZones: [{ color: 'red', x: 1.8, y: 1.0, widthM: 0.5, heightM: 0.5 }],
        objects: [{ id: 'c1', kind: 'cube', x: 2.5, y: 1.0, radiusM: 0.08, color: 'blue' }],
      }),
    );

    expect(world.callApi('sensor.color', []).value).toBe('none');

    world.callApi('wheels.drive', [100]);
    stepMany(world, 25); // moves into red zone around x = 1.7..1.8
    expect(world.callApi('sensor.color', []).value).toBe('red');
  });

  it('tracks ghostTrail waypoints, telemetry, and edge-triggered keys', () => {
    const world = new Physics2DWorld(scoutGrip, makeArena());
    world.setLineCount(7);
    world.setKeyState('w', true);
    expect(world.callApi('key.pressed', ['W']).value).toBe(true);
    expect(world.callApi('key.just_pressed', ['W']).value).toBe(true);

    world.callApi('wheels.drive', [100]);
    stepMany(world, 20);
    expect(world.callApi('key.pressed', ['W']).value).toBe(true);
    expect(world.callApi('key.just_pressed', ['W']).value).toBe(false);

    const trail = world.getGhostTrail();
    expect(trail.length).toBeGreaterThan(2);
    expect(world.getTelemetry()).toMatchObject({
      lineCount: 7,
      collisions: 0,
    });
    expect(world.getTelemetry().elapsedTime).toBeCloseTo(20 * DT, 5);

    world.reset();
    expect(world.getGhostTrail()).toHaveLength(1);
    expect(world.getTelemetry().elapsedTime).toBe(0);
  });
});
