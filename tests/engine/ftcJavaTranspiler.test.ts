import { describe, expect, it } from 'vitest';
import { transpileToFtcJava } from '../../src/engine/ftcJavaTranspiler';
import { parse } from '../../src/engine/interpreter';
import type { RobotConfig } from '../../src/engine/robotCatalog';

const baseConfig: RobotConfig = {
  chassis: 'scout_frame',
  drivetrain: 'grip_wheels',
  manipulator: 'precision_claw',
  sensor: 'ultrasonic',
};

describe('ftcJavaTranspiler — OpMode structure', () => {
  it('generates @Autonomous LinearOpMode with hardwareMap.get, waitForStart, and sleep', () => {
    const java = transpileToFtcJava(
      parse(`
wheels.drive(60)
wait(1.5)
wheels.drive(0)
`),
      baseConfig,
      { className: 'DriveForwardAuto' },
    );

    expect(java).toContain('@Autonomous(');
    expect(java).toContain('public class DriveForwardAuto extends LinearOpMode');
    expect(java).toContain('public void runOpMode()');
    expect(java).toContain('hardwareMap.get(DcMotor.class, "leftDrive")');
    expect(java).toContain('hardwareMap.get(DcMotor.class, "rightDrive")');
    expect(java).toContain('hardwareMap.get(Servo.class, "clawServo")');
    expect(java).toContain('hardwareMap.get(DistanceSensor.class, "distanceSensor")');
    expect(java).toContain('waitForStart();');
    expect(java).toContain('if (opModeIsActive())');
    expect(java).toContain('sleep(1500);');
  });

  it('generates @TeleOp OpMode with init(), loop(), and gamepad1 mappings', () => {
    const java = transpileToFtcJava(
      parse(`
speed = 80
def on_loop():
    if key.pressed("W"):
        wheels.drive(speed)
    if key.just_pressed("SPACE"):
        tool.toggle()
`),
      baseConfig,
    );

    expect(java).toContain('@TeleOp(');
    expect(java).toContain('extends OpMode');
    expect(java).toContain('public void init()');
    expect(java).toContain('public void loop()');
    expect(java).toContain('double speed = 80;');
    expect(java).toContain('gamepad1.');
    expect(java).toContain('toggleClaw()');
  });
});

describe('ftcJavaTranspiler — hardware-specific mappings', () => {
  it('generates 4-motor mecanum hardwareMap and strafe() helper', () => {
    const java = transpileToFtcJava(
      parse('wheels.strafe(50)\n'),
      { ...baseConfig, drivetrain: 'mecanum_wheels' },
    );

    expect(java).toContain('hardwareMap.get(DcMotor.class, "leftFront")');
    expect(java).toContain('hardwareMap.get(DcMotor.class, "rightFront")');
    expect(java).toContain('hardwareMap.get(DcMotor.class, "leftRear")');
    expect(java).toContain('hardwareMap.get(DcMotor.class, "rightRear")');
    expect(java).toContain('strafe(50);');
  });

  it('supports roller_intake, dozer_plow passive comment, color_optical, and dual_array', () => {
    const rollerJava = transpileToFtcJava(
      parse('tool.intake_on()\nc = tool.count()\ntool.eject_all()\ntool.intake_off()\n'),
      { ...baseConfig, manipulator: 'roller_intake', sensor: 'color_optical' },
    );
    expect(rollerJava).toContain('hardwareMap.get(DcMotor.class, "intakeMotor")');
    expect(rollerJava).toContain('hardwareMap.get(ColorSensor.class, "colorSensor")');
    expect(rollerJava).toContain('intakeOn();');
    expect(rollerJava).toContain('intakeCount()');
    expect(rollerJava).toContain('ejectAll();');
    expect(rollerJava).toContain('intakeOff();');

    const dozerDualJava = transpileToFtcJava(
      parse('d = sensor.distance()\nc = sensor.color()\n'),
      { ...baseConfig, manipulator: 'dozer_plow', sensor: 'dual_array' },
    );
    expect(dozerDualJava).toContain('dozer_plow');
    expect(dozerDualJava).toContain('hardwareMap.get(DistanceSensor.class, "distanceSensor")');
    expect(dozerDualJava).toContain('hardwareMap.get(ColorSensor.class, "colorSensor")');
    expect(dozerDualJava).toContain('DistanceUnit.CM');
    expect(dozerDualJava).toContain('readColorName()');
  });
});

describe('ftcJavaTranspiler — expressions & control flow', () => {
  it('translates typed vars, reassignments, if/else if/else, while, for-range, logic ops, and string equality', () => {
    const java = transpileToFtcJava(
      parse(`
x = 0
x += 1
x = 5
label = sensor.color()
ok = True
if label == "red" and not False or ok:
    for i in range(0, 4, 1):
        wheels.drive(i * 10)
elif label != "blue":
    for j in range(5, 0, -2):
        pass
else:
    while sensor.distance() > 20:
        wheels.drive(30)
`),
      { ...baseConfig, sensor: 'dual_array' },
    );

    expect(java).toContain('double x = 0;');
    expect(java).toContain('x += 1;');
    expect(java).toContain('\n            x = 5;');
    expect(java).not.toContain('double x = 5;');
    expect(java).toContain('String label = readColorName();');
    expect(java).toContain('boolean ok = true;');
    expect(java).toContain('label.equals("red") && !false || ok');
    expect(java).toContain('!label.equals("blue")');
    expect(java).toContain('for (int i = 0; i < 4; i += 1)');
    expect(java).toContain('for (int j = 5; j > 0; j += -2)');
    expect(java).toContain('else if');
    expect(java).toContain('while (');
  });
});
