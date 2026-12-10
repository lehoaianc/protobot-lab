/**
 * AST-to-FTC Java OpMode Generator.
 *
 * Compiles a RobotConfig + DuduCode Lab Python AST into clean, idiomatic FIRST
 * Tech Challenge Java (`@Autonomous` `LinearOpMode` or `@TeleOp` `OpMode`).
 *
 * Pure TypeScript: no React, DOM or Three.js imports.
 */
import {
  programMode,
  type Expr,
  type Program,
  type Stmt,
} from './interpreter';
import type { RobotConfig } from './robotCatalog';

export interface TranspileOptions {
  readonly className?: string;
  readonly group?: string;
  readonly opModeName?: string;
}

type JavaType = 'double' | 'String' | 'boolean' | 'Object';

const KEY_TO_GAMEPAD: Readonly<Record<string, string>> = {
  W: 'gamepad1.left_stick_y < -0.2',
  UP: 'gamepad1.dpad_up',
  S: 'gamepad1.left_stick_y > 0.2',
  DOWN: 'gamepad1.dpad_down',
  A: 'gamepad1.left_stick_x < -0.2',
  LEFT: 'gamepad1.dpad_left',
  D: 'gamepad1.left_stick_x > 0.2',
  RIGHT: 'gamepad1.dpad_right',
  SPACE: 'gamepad1.a',
  E: 'gamepad1.b',
  ENTER: 'gamepad1.b',
  Q: 'gamepad1.x',
  R: 'gamepad1.y',
};

function escapeJavaString(raw: string): string {
  return raw
    .replace(/\\/g, '\\\\')
    .replace(/"/g, '\\"')
    .replace(/\n/g, '\\n')
    .replace(/\t/g, '\\t');
}

function isSimpleLiteral(expr: Expr): boolean {
  return (
    expr.type === 'Number' ||
    expr.type === 'String' ||
    expr.type === 'Boolean' ||
    expr.type === 'None'
  );
}

function inferJavaType(expr: Expr, vars: ReadonlyMap<string, JavaType>): JavaType {
  switch (expr.type) {
    case 'Number':
      return 'double';
    case 'String':
      return 'String';
    case 'Boolean':
    case 'Logical':
      return 'boolean';
    case 'None':
      return 'Object';
    case 'Name':
      return vars.get(expr.name) ?? 'double';
    case 'Unary':
      return expr.op === 'not' ? 'boolean' : inferJavaType(expr.operand, vars);
    case 'Binary':
      if (
        expr.op === '<' ||
        expr.op === '<=' ||
        expr.op === '>' ||
        expr.op === '>=' ||
        expr.op === '==' ||
        expr.op === '!='
      ) {
        return 'boolean';
      }
      if (expr.op === '+' && (inferJavaType(expr.left, vars) === 'String' || inferJavaType(expr.right, vars) === 'String')) {
        return 'String';
      }
      return 'double';
    case 'Call':
      switch (expr.callee) {
        case 'sensor.color':
          return 'String';
        case 'tool.grab':
        case 'tool.toggle':
        case 'mission.active':
        case 'key.pressed':
        case 'key.just_pressed':
          return 'boolean';
        case 'sensor.distance':
        case 'tool.count':
        case 'tool.eject_all':
        case 'abs':
        case 'min':
        case 'max':
          return 'double';
        default:
          return 'Object';
      }
  }
}

function isNegativeNumberExpr(expr: Expr): boolean {
  if (expr.type === 'Number') return expr.value < 0;
  if (expr.type === 'Unary' && expr.op === '-' && expr.operand.type === 'Number') {
    return expr.operand.value > 0;
  }
  return false;
}

class JavaEmitter {
  private readonly lines: string[] = [];
  private indent = 0;

  push(line = ''): void {
    if (line === '') {
      this.lines.push('');
    } else {
      this.lines.push(`${'    '.repeat(this.indent)}${line}`);
    }
  }

  block(header: string, fn: () => void): void {
    this.push(`${header} {`);
    this.indent++;
    fn();
    this.indent--;
    this.push('}');
  }

  toString(): string {
    return this.lines.join('\n') + '\n';
  }
}

export function transpileToFtcJava(
  program: Program,
  config: RobotConfig,
  options: TranspileOptions = {},
): string {
  const mode = programMode(program);
  const className = options.className ?? (mode === 'teleop' ? 'DuduCodeTeleOp' : 'DuduCodeAutonomous');
  const opModeName = options.opModeName ?? className;
  const group = options.group ?? 'DuduCodeLab';

  const emitter = new JavaEmitter();
  const vars = new Map<string, JavaType>();

  const hasMecanum = config.drivetrain === 'mecanum_wheels';
  const hasClaw = config.manipulator === 'precision_claw';
  const hasRoller = config.manipulator === 'roller_intake';
  const hasDozer = config.manipulator === 'dozer_plow';
  const hasDistance = config.sensor === 'ultrasonic' || config.sensor === 'dual_array';
  const hasColor = config.sensor === 'color_optical' || config.sensor === 'dual_array';

  const emitExpr = (expr: Expr): string => {
    switch (expr.type) {
      case 'Number':
        return String(expr.value);
      case 'String':
        return `"${escapeJavaString(expr.value)}"`;
      case 'Boolean':
        return expr.value ? 'true' : 'false';
      case 'None':
        return 'null';
      case 'Name':
        return expr.name;
      case 'Unary':
        if (expr.op === 'not') return `!${emitExprWithParens(expr.operand)}`;
        return `-${emitExprWithParens(expr.operand)}`;
      case 'Logical': {
        const op = expr.op === 'and' ? '&&' : '||';
        return `${emitExpr(expr.left)} ${op} ${emitExpr(expr.right)}`;
      }
      case 'Binary': {
        if ((expr.op === '==' || expr.op === '!=') &&
          (inferJavaType(expr.left, vars) === 'String' || inferJavaType(expr.right, vars) === 'String')) {
          const eq = `${emitExprWithParens(expr.left)}.equals(${emitExpr(expr.right)})`;
          return expr.op === '!=' ? `!${eq}` : eq;
        }
        return `${emitExpr(expr.left)} ${expr.op} ${emitExpr(expr.right)}`;
      }
      case 'Call':
        return emitCall(expr);
    }
  };

  const emitExprWithParens = (expr: Expr): string => {
    if (expr.type === 'Binary' || expr.type === 'Logical') {
      return `(${emitExpr(expr)})`;
    }
    return emitExpr(expr);
  };

  const mapKeyExpr = (arg: Expr | undefined): string => {
    if (arg && arg.type === 'String') {
      const upper = arg.value.toUpperCase();
      return KEY_TO_GAMEPAD[upper] ?? `gamepad1.a /* key ${escapeJavaString(upper)} */`;
    }
    return 'gamepad1.a';
  };

  const emitCall = (expr: Extract<Expr, { type: 'Call' }>): string => {
    const args = expr.args.map(emitExpr);
    switch (expr.callee) {
      case 'wheels.drive':
        return `drive(${args[0] ?? '0'})`;
      case 'wheels.turn':
        return `turn(${args[0] ?? '0'})`;
      case 'wheels.strafe':
        return `strafe(${args[0] ?? '0'})`;
      case 'tool.grab':
        return 'grabClaw()';
      case 'tool.release':
        return 'releaseClaw()';
      case 'tool.toggle':
        return 'toggleClaw()';
      case 'tool.intake_on':
        return 'intakeOn()';
      case 'tool.intake_off':
        return 'intakeOff()';
      case 'tool.eject_all':
        return 'ejectAll()';
      case 'tool.count':
        return 'intakeCount()';
      case 'sensor.distance':
        return 'distanceSensor.getDistance(DistanceUnit.CM)';
      case 'sensor.color':
        return 'readColorName()';
      case 'mission.active':
        return mode === 'autonomous' ? 'opModeIsActive()' : 'true';
      case 'key.pressed':
        return mapKeyExpr(expr.args[0]);
      case 'key.just_pressed':
        return `justPressed(${args[0] ?? '"SPACE"'}, ${mapKeyExpr(expr.args[0])})`;
      case 'wait': {
        const arg = expr.args[0];
        if (arg && arg.type === 'Number') {
          return `sleep(${Math.round(arg.value * 1000)})`;
        }
        return `sleep(Math.round((${args[0] ?? '0'}) * 1000.0))`;
      }
      case 'abs':
        return `Math.abs(${args[0] ?? '0'})`;
      case 'min':
        return args.length >= 2 ? `Math.min(${args[0]}, ${args[1]})` : args[0] ?? '0';
      case 'max':
        return args.length >= 2 ? `Math.max(${args[0]}, ${args[1]})` : args[0] ?? '0';
      case 'print':
        return `telemetry.addData("log", ${args.length > 0 ? args.join(' + " " + ') : '""'}); telemetry.update()`;
      default:
        return `${expr.callee}(${args.join(', ')})`;
    }
  };

  const emitStatements = (stmts: readonly Stmt[]): void => {
    for (const stmt of stmts) {
      switch (stmt.type) {
        case 'Pass':
          emitter.push('// pass');
          break;
        case 'Break':
          emitter.push('break;');
          break;
        case 'Continue':
          emitter.push('continue;');
          break;
        case 'FunctionDef':
          break;
        case 'Expr':
          emitter.push(`${emitExpr(stmt.expr)};`);
          break;
        case 'Assign': {
          const rhs = emitExpr(stmt.value);
          if (stmt.op === '=' && !vars.has(stmt.target)) {
            const jType = inferJavaType(stmt.value, vars);
            vars.set(stmt.target, jType);
            emitter.push(`${jType} ${stmt.target} = ${rhs};`);
          } else {
            emitter.push(`${stmt.target} ${stmt.op} ${rhs};`);
          }
          break;
        }
        case 'If': {
          stmt.branches.forEach((branch, index) => {
            const keyword = index === 0 ? 'if' : 'else if';
            emitter.block(`${keyword} (${emitExpr(branch.test)})`, () => {
              emitStatements(branch.body);
            });
          });
          if (stmt.orelse.length > 0) {
            emitter.block('else', () => {
              emitStatements(stmt.orelse);
            });
          }
          break;
        }
        case 'While': {
          const cond =
            mode === 'autonomous'
              ? `opModeIsActive() && (${emitExpr(stmt.test)})`
              : emitExpr(stmt.test);
          emitter.block(`while (${cond})`, () => {
            emitStatements(stmt.body);
          });
          break;
        }
        case 'ForRange': {
          const start = emitExpr(stmt.start);
          const stop = emitExpr(stmt.stop);
          const step = emitExpr(stmt.step);
          const cmp = isNegativeNumberExpr(stmt.step) ? '>' : '<';
          const alreadyDeclared = vars.has(stmt.variable);
          if (!alreadyDeclared) vars.set(stmt.variable, 'double');
          const decl = alreadyDeclared ? '' : 'int ';
          emitter.block(
            `for (${decl}${stmt.variable} = ${start}; ${stmt.variable} ${cmp} ${stop}; ${stmt.variable} += ${step})`,
            () => {
              emitStatements(stmt.body);
            },
          );
          break;
        }
      }
    }
  };

  // Imports
  emitter.push('package org.firstinspires.ftc.teamcode;');
  emitter.push();
  if (mode === 'autonomous') {
    emitter.push('import com.qualcomm.robotcore.eventloop.opmode.Autonomous;');
    emitter.push('import com.qualcomm.robotcore.eventloop.opmode.LinearOpMode;');
  } else {
    emitter.push('import com.qualcomm.robotcore.eventloop.opmode.OpMode;');
    emitter.push('import com.qualcomm.robotcore.eventloop.opmode.TeleOp;');
    emitter.push('import java.util.HashMap;');
    emitter.push('import java.util.Map;');
  }
  emitter.push('import com.qualcomm.robotcore.hardware.DcMotor;');
  emitter.push('import com.qualcomm.robotcore.hardware.DcMotorSimple;');
  if (hasClaw) emitter.push('import com.qualcomm.robotcore.hardware.Servo;');
  if (hasDistance) {
    emitter.push('import com.qualcomm.robotcore.hardware.DistanceSensor;');
    emitter.push('import org.firstinspires.ftc.robotcore.external.navigation.DistanceUnit;');
  }
  if (hasColor) emitter.push('import com.qualcomm.robotcore.hardware.ColorSensor;');
  emitter.push();

  const annotation =
    mode === 'autonomous'
      ? `@Autonomous(name = "${escapeJavaString(opModeName)}", group = "${escapeJavaString(group)}")`
      : `@TeleOp(name = "${escapeJavaString(opModeName)}", group = "${escapeJavaString(group)}")`;
  const baseClass = mode === 'autonomous' ? 'LinearOpMode' : 'OpMode';

  emitter.push(annotation);
  emitter.block(`public class ${className} extends ${baseClass}`, () => {
    emitter.push(`// Hardware: chassis=${config.chassis}, drivetrain=${config.drivetrain}, manipulator=${config.manipulator ?? 'none'}, sensor=${config.sensor ?? 'none'}`);
    if (hasMecanum) {
      emitter.push('private DcMotor leftFront;');
      emitter.push('private DcMotor rightFront;');
      emitter.push('private DcMotor leftRear;');
      emitter.push('private DcMotor rightRear;');
    } else {
      emitter.push('private DcMotor leftDrive;');
      emitter.push('private DcMotor rightDrive;');
    }
    if (hasClaw) {
      emitter.push('private Servo clawServo;');
      emitter.push('private boolean clawClosed = false;');
    }
    if (hasRoller) {
      emitter.push('private DcMotor intakeMotor;');
      emitter.push('private int collectedCubes = 0;');
    }
    if (hasDozer) {
      emitter.push('// Passive hardware: dozer_plow (no actuator required)');
    }
    if (hasDistance) emitter.push('private DistanceSensor distanceSensor;');
    if (hasColor) emitter.push('private ColorSensor colorSensor;');

    const deferredInitStmts: Stmt[] = [];
    if (mode === 'teleop') {
      emitter.push('private final Map<String, Boolean> prevKeyStates = new HashMap<>();');
      for (const stmt of program.body) {
        if (stmt.type === 'Assign' && stmt.op === '=' && !vars.has(stmt.target)) {
          const jType = inferJavaType(stmt.value, vars);
          vars.set(stmt.target, jType);
          if (isSimpleLiteral(stmt.value)) {
            emitter.push(`private ${jType} ${stmt.target} = ${emitExpr(stmt.value)};`);
          } else {
            emitter.push(`private ${jType} ${stmt.target};`);
            deferredInitStmts.push(stmt);
          }
        } else {
          deferredInitStmts.push(stmt);
        }
      }
    }
    emitter.push();

    const emitHardwareMapInit = () => {
      if (hasMecanum) {
        emitter.push('leftFront = hardwareMap.get(DcMotor.class, "leftFront");');
        emitter.push('rightFront = hardwareMap.get(DcMotor.class, "rightFront");');
        emitter.push('leftRear = hardwareMap.get(DcMotor.class, "leftRear");');
        emitter.push('rightRear = hardwareMap.get(DcMotor.class, "rightRear");');
        emitter.push('rightFront.setDirection(DcMotorSimple.Direction.REVERSE);');
        emitter.push('rightRear.setDirection(DcMotorSimple.Direction.REVERSE);');
      } else {
        emitter.push('leftDrive = hardwareMap.get(DcMotor.class, "leftDrive");');
        emitter.push('rightDrive = hardwareMap.get(DcMotor.class, "rightDrive");');
        emitter.push('rightDrive.setDirection(DcMotorSimple.Direction.REVERSE);');
      }
      if (hasClaw) emitter.push('clawServo = hardwareMap.get(Servo.class, "clawServo");');
      if (hasRoller) emitter.push('intakeMotor = hardwareMap.get(DcMotor.class, "intakeMotor");');
      if (hasDistance) emitter.push('distanceSensor = hardwareMap.get(DistanceSensor.class, "distanceSensor");');
      if (hasColor) emitter.push('colorSensor = hardwareMap.get(ColorSensor.class, "colorSensor");');
    };

    if (mode === 'autonomous') {
      emitter.push('@Override');
      emitter.block('public void runOpMode()', () => {
        emitHardwareMapInit();
        emitter.push('waitForStart();');
        emitter.block('if (opModeIsActive())', () => {
          emitStatements(program.body);
        });
      });
    } else {
      emitter.push('@Override');
      emitter.block('public void init()', () => {
        emitHardwareMapInit();
        emitStatements(deferredInitStmts);
      });
      emitter.push();
      emitter.push('@Override');
      emitter.block('public void loop()', () => {
        emitStatements(program.onLoop?.body ?? []);
      });
    }

    // Hardware helper methods
    emitter.push();
    emitter.block('private void drive(double speed)', () => {
      emitter.push('double power = Math.max(-1.0, Math.min(1.0, speed / 100.0));');
      if (hasMecanum) {
        emitter.push('leftFront.setPower(power);');
        emitter.push('rightFront.setPower(power);');
        emitter.push('leftRear.setPower(power);');
        emitter.push('rightRear.setPower(power);');
      } else {
        emitter.push('leftDrive.setPower(power);');
        emitter.push('rightDrive.setPower(power);');
      }
    });

    emitter.push();
    emitter.block('private void turn(double degrees)', () => {
      emitter.push('double power = degrees >= 0 ? 0.5 : -0.5;');
      if (hasMecanum) {
        emitter.push('leftFront.setPower(-power);');
        emitter.push('rightFront.setPower(power);');
        emitter.push('leftRear.setPower(-power);');
        emitter.push('rightRear.setPower(power);');
      } else {
        emitter.push('leftDrive.setPower(-power);');
        emitter.push('rightDrive.setPower(power);');
      }
      if (mode === 'autonomous') {
        emitter.push('sleep(Math.round(Math.abs(degrees) / 180.0 * 1000.0));');
        emitter.push('drive(0);');
      }
    });

    if (hasMecanum) {
      emitter.push();
      emitter.block('private void strafe(double speed)', () => {
        emitter.push('double power = Math.max(-1.0, Math.min(1.0, speed / 100.0));');
        emitter.push('leftFront.setPower(power);');
        emitter.push('rightFront.setPower(-power);');
        emitter.push('leftRear.setPower(-power);');
        emitter.push('rightRear.setPower(power);');
      });
    }

    if (hasClaw) {
      emitter.push();
      emitter.block('private boolean grabClaw()', () => {
        emitter.push('clawClosed = true;');
        emitter.push('clawServo.setPosition(0.8);');
        emitter.push('return true;');
      });
      emitter.push();
      emitter.block('private void releaseClaw()', () => {
        emitter.push('clawClosed = false;');
        emitter.push('clawServo.setPosition(0.2);');
      });
      emitter.push();
      emitter.block('private boolean toggleClaw()', () => {
        emitter.push('if (clawClosed) { releaseClaw(); return false; }');
        emitter.push('return grabClaw();');
      });
    }

    if (hasRoller) {
      emitter.push();
      emitter.block('private void intakeOn()', () => {
        emitter.push('intakeMotor.setPower(1.0);');
      });
      emitter.push();
      emitter.block('private void intakeOff()', () => {
        emitter.push('intakeMotor.setPower(0.0);');
      });
      emitter.push();
      emitter.block('private int ejectAll()', () => {
        emitter.push('intakeMotor.setPower(-1.0);');
        emitter.push('int ejected = collectedCubes;');
        emitter.push('collectedCubes = 0;');
        emitter.push('return ejected;');
      });
      emitter.push();
      emitter.block('private int intakeCount()', () => {
        emitter.push('return collectedCubes;');
      });
    }

    if (hasColor) {
      emitter.push();
      emitter.block('private String readColorName()', () => {
        emitter.push('int r = colorSensor.red();');
        emitter.push('int g = colorSensor.green();');
        emitter.push('int b = colorSensor.blue();');
        emitter.push('if (r > 180 && g > 150 && b < 80) return "yellow";');
        emitter.push('if (r > g && r > b && r > 100) return "red";');
        emitter.push('if (g > r && g > b && g > 100) return "green";');
        emitter.push('if (b > r && b > g && b > 100) return "blue";');
        emitter.push('if (r < 40 && g < 40 && b < 40) return "black";');
        emitter.push('return "none";');
      });
    }

    if (mode === 'teleop') {
      emitter.push();
      emitter.block('private boolean justPressed(String key, boolean current)', () => {
        emitter.push('boolean prev = Boolean.TRUE.equals(prevKeyStates.get(key));');
        emitter.push('prevKeyStates.put(key, current);');
        emitter.push('return current && !prev;');
      });
    }
  });

  return emitter.toString();
}
