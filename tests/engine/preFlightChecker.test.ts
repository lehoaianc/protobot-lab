import { describe, expect, it } from 'vitest';
import { parse } from '../../src/engine/interpreter';
import { checkPreFlight, checkSourcePreFlight } from '../../src/engine/preFlightChecker';
import type { RobotConfig } from '../../src/engine/robotCatalog';

const scoutGrip: RobotConfig = {
  chassis: 'scout_frame',
  drivetrain: 'grip_wheels',
  manipulator: 'precision_claw',
  sensor: 'ultrasonic',
};

describe('preFlightChecker — hardware mismatch detection', () => {
  it('flags wheels.strafe() when drivetrain is grip_wheels or tank_treads', () => {
    const program = parse('wheels.drive(50)\nwheels.strafe(40)\n');

    const gripResult = checkPreFlight(program, scoutGrip);
    expect(gripResult.ok).toBe(false);
    expect(gripResult.errors).toHaveLength(1);
    expect(gripResult.errors[0]).toMatchObject({
      key: 'errors.preflight.missingPart',
      line: 2,
      api: 'wheels.strafe',
      missingPartId: 'mecanum_wheels',
      candidatePartIds: ['mecanum_wheels'],
    });

    const tankResult = checkPreFlight(program, { ...scoutGrip, drivetrain: 'tank_treads' });
    expect(tankResult.ok).toBe(false);
    expect(tankResult.errors[0].missingPartId).toBe('mecanum_wheels');
  });

  it('passes wheels.strafe() when mecanum_wheels are installed', () => {
    const result = checkPreFlight(parse('wheels.strafe(40)\n'), {
      ...scoutGrip,
      drivetrain: 'mecanum_wheels',
    });
    expect(result.ok).toBe(true);
    expect(result.errors).toEqual([]);
    expect(result.usedApis).toEqual(['wheels.strafe']);
  });

  it('flags sensor.distance() with color_optical and lists ultrasonic and dual_array as candidates', () => {
    const result = checkPreFlight(parse('d = sensor.distance()\n'), {
      ...scoutGrip,
      sensor: 'color_optical',
    });
    expect(result.ok).toBe(false);
    expect(result.errors[0]).toMatchObject({
      key: 'errors.preflight.missingPart',
      line: 1,
      api: 'sensor.distance',
      missingPartId: 'ultrasonic',
      candidatePartIds: ['ultrasonic', 'dual_array'],
    });
  });

  it('passes both sensor.distance() and sensor.color() with dual_array', () => {
    const result = checkPreFlight(
      parse('d = sensor.distance()\nc = sensor.color()\n'),
      { ...scoutGrip, sensor: 'dual_array' },
    );
    expect(result.ok).toBe(true);
    expect(result.usedApis).toEqual(['sensor.distance', 'sensor.color']);
  });

  it('flags manipulator mismatches across roller_intake, dozer_plow, precision_claw, and null', () => {
    const grabCode = parse('tool.grab()\n');
    expect(checkPreFlight(grabCode, { ...scoutGrip, manipulator: 'roller_intake' }).errors[0]).toMatchObject({
      missingPartId: 'precision_claw',
      api: 'tool.grab',
    });
    expect(checkPreFlight(grabCode, { ...scoutGrip, manipulator: 'dozer_plow' }).errors[0]).toMatchObject({
      missingPartId: 'precision_claw',
    });
    expect(checkPreFlight(grabCode, { ...scoutGrip, manipulator: null }).errors[0]).toMatchObject({
      missingPartId: 'precision_claw',
    });

    const intakeCode = parse('tool.intake_on()\nn = tool.count()\n');
    const intakeRes = checkPreFlight(intakeCode, scoutGrip);
    expect(intakeRes.ok).toBe(false);
    expect(intakeRes.errors.map((e) => e.missingPartId)).toEqual(['roller_intake', 'roller_intake']);
  });
});

describe('preFlightChecker — AST traversal, arguments, and syntax integration', () => {
  it('inspects nested if/elif/else, while, for, and def on_loop() sorted by line', () => {
    const src = `
if sensor.color() == "red":
    wheels.strafe(20)
elif False:
    pass
else:
    while mission.active():
        for i in range(2):
            tool.intake_on()
def on_loop():
    if key.just_pressed("SPACE"):
        tool.grab()
`;
    const res = checkPreFlight(parse(src), {
      ...scoutGrip,
      manipulator: null,
      sensor: 'ultrasonic',
    });
    expect(res.ok).toBe(false);
    expect(res.errors.map((e) => [e.line, e.api])).toEqual([
      [2, 'sensor.color'],
      [3, 'wheels.strafe'],
      [9, 'tool.intake_on'],
      [12, 'tool.grab'],
    ]);
  });

  it('always allows system APIs regardless of installed hardware', () => {
    const res = checkPreFlight(
      parse('def on_loop():\n    if mission.active() and key.pressed("W") and not key.just_pressed("SPACE"):\n        wheels.drive(50)\n'),
      { chassis: 'scout_frame', drivetrain: 'grip_wheels', manipulator: null, sensor: null },
    );
    expect(res.ok).toBe(true);
    expect(res.usedApis).toEqual(['mission.active', 'key.pressed', 'key.just_pressed', 'wheels.drive']);
  });

  it('flags wrong argument counts, wrong literal argument types, and unknown APIs/functions', () => {
    const res = checkPreFlight(
      parse(`
wheels.drive()
wheels.drive("fast")
key.pressed(1)
wheels.fly(10)
magic(5)
`),
      scoutGrip,
    );
    expect(res.ok).toBe(false);
    expect(res.errors.map((e) => e.key)).toEqual([
      'errors.preflight.wrongArgCount',
      'errors.preflight.wrongArgType',
      'errors.preflight.wrongArgType',
      'errors.preflight.unknownApi',
      'errors.preflight.unknownFunction',
    ]);
  });

  it('surfaces syntax errors cleanly via checkSourcePreFlight', () => {
    const res = checkSourcePreFlight('if True\n    wheels.drive(10)\n', scoutGrip);
    expect(res.ok).toBe(false);
    expect(res.errors[0]).toMatchObject({
      key: 'errors.syntax.unexpectedToken',
      line: 1,
    });
    expect(res.usedApis).toEqual([]);
  });
});
