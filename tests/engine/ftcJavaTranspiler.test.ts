import { describe, expect, it } from 'vitest';
import { transpileToFtcJava } from '../../src/engine/ftcJavaTranspiler';
import { parse } from '../../src/engine/interpreter';
import type { RobotConfig } from '../../src/engine/robotCatalog';

const baseConfig: RobotConfig = {
  chassis: 'uchannel',
  drivetrain: 'grip',
  frontTool: 'servo_claw',
  topTool: 'none',
  sensors: { distance: true, color: false, lineFollower: false, gps: false },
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
      { className: 'DriveForwardAuto' }
    );

    expect(java).toContain('@Autonomous(');
    expect(java).toContain('public class DriveForwardAuto extends LinearOpMode');
    expect(java).toContain('public void runOpMode()');
    expect(java).toContain('hardwareMap.get(DcMotor.class, "leftDrive")');
    expect(java).toContain('hardwareMap.get(DcMotor.class, "rightDrive")');
    expect(java).toContain('hardwareMap.get(Servo.class, "clawServo")');
    expect(java).toContain('hardwareMap.get(DistanceSensor.class, "distanceSensor")');
    expect(java).toContain('waitForStart();');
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
        claw.grab()
`),
      baseConfig
    );

    expect(java).toContain('@TeleOp(');
    expect(java).toContain('DuduCodeTeleOp');
    expect(java).toContain('extends OpMode');
    expect(java).toContain('public void init()');
    expect(java).toContain('public void loop()');
    expect(java).toContain('double speed = 80;');
    expect(java).toContain('gamepad1.');
    expect(java).toContain('grabClaw()');
  });
});

describe('ftcJavaTranspiler — 18-part hardware mappings', () => {
  it('generates 4-motor mecanum hardwareMap with strafe()', () => {
    const mecJava = transpileToFtcJava(parse('wheels.strafe(50)\n'), {
      ...baseConfig,
      drivetrain: 'mecanum',
    });
    expect(mecJava).toContain('hardwareMap.get(DcMotor.class, "leftFront")');
    expect(mecJava).toContain('strafe(50);');
  });

  it('supports roller_intake + catapult_launcher, lift, magnet, and all 4 sensors', () => {
    const catapultJava = transpileToFtcJava(
      parse(
        'intake.on()\nc = intake.count()\nready = catapult.is_ready()\ncatapult.launch()\nintake.reverse()\n'
      ),
      {
        ...baseConfig,
        frontTool: 'roller_intake',
        topTool: 'catapult_launcher',
        sensors: { distance: true, color: true, lineFollower: true, gps: true },
      }
    );

    expect(catapultJava).toContain('hardwareMap.get(DcMotor.class, "intakeMotor")');
    expect(catapultJava).toContain('hardwareMap.get(Servo.class, "catapultServo")');
    expect(catapultJava).toContain('Front-center optical RGB color sensor');
    expect(catapultJava).toContain('hardwareMap.get(AnalogInput.class, "lineLeft")');
    expect(catapultJava).toContain('hardwareMap.get(IMU.class, "imu")');
    expect(catapultJava).toContain('launchCatapult();');
    expect(catapultJava).toContain('catapultReady()');

    const liftMagnetJava = transpileToFtcJava(
      parse(
        'magnet.down()\nmagnet.on()\nmagnet.up()\nlift.set_level(2)\nh = lift.height()\nx = gps.x()\non = line.on_line()\ncol = color.read()\n'
      ),
      {
        ...baseConfig,
        frontTool: 'magnetic_picker',
        topTool: 'linear_slide_lift',
        sensors: { distance: false, color: true, lineFollower: true, gps: true },
      }
    );
    expect(liftMagnetJava).toContain('hardwareMap.get(DigitalChannel.class, "magnetRelay")');
    expect(liftMagnetJava).toContain('hardwareMap.get(Servo.class, "magnetDropServo")');
    expect(liftMagnetJava).toContain('magnetDown();');
    expect(liftMagnetJava).toContain('magnetUp();');
    expect(liftMagnetJava).toContain('hardwareMap.get(DcMotor.class, "liftMotor")');
    expect(liftMagnetJava).toContain('setLiftLevel((int) (2));');
    expect(liftMagnetJava).toContain('readGpsXCm()');
    expect(liftMagnetJava).toContain('isOnLine()');
    expect(liftMagnetJava).toContain('readColorName()');
  });
});

describe('ftcJavaTranspiler — expressions & control flow', () => {
  it('translates typed vars, reassignments, if/else if/else, while, for-range, and string equality', () => {
    const java = transpileToFtcJava(
      parse(`
x = 0
x += 1
x = 5
label = color.read()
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
      {
        ...baseConfig,
        sensors: { distance: true, color: true, lineFollower: false, gps: false },
      }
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
