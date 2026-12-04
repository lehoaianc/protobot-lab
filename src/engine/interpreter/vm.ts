/**
 * Tick-based Python-subset Virtual Machine (default 30 Hz).
 *
 * Uses an explicit continuation frame stack with a strict per-tick
 * instruction budget (Zero-Freeze Guarantee) so infinite loops never lock the
 * browser thread and `wait()` / blocking robot APIs suspend across ticks.
 *
 * Pure TypeScript: no React, DOM or Three.js imports.
 */
import { EngineError } from '../errors';
import { isRobotApi, type RobotApi, type ValueTypeName } from '../robotCatalog';
import {
  programMode,
  type BinaryExpr,
  type CallExpr,
  type Expr,
  type ForRangeStmt,
  type Position,
  type Program,
  type ProgramMode,
  type Stmt,
  type WhileStmt,
} from './ast';

export const DEFAULT_TICK_HZ = 30;
export const DEFAULT_INSTRUCTION_BUDGET = 250;

export interface BuiltinSpec {
  readonly minArgs: number;
  readonly maxArgs: number;
  readonly argTypes: readonly ('number' | 'string' | 'any')[];
  readonly returns: ValueTypeName;
}

export const BUILTIN_FUNCTIONS: Readonly<Record<string, BuiltinSpec>> = {
  wait: { minArgs: 1, maxArgs: 1, argTypes: ['number'], returns: 'none' },
  abs: { minArgs: 1, maxArgs: 1, argTypes: ['number'], returns: 'number' },
  min: { minArgs: 1, maxArgs: Infinity, argTypes: ['number'], returns: 'number' },
  max: { minArgs: 1, maxArgs: Infinity, argTypes: ['number'], returns: 'number' },
  print: { minArgs: 0, maxArgs: Infinity, argTypes: ['any'], returns: 'none' },
};

export type RuntimeValue = number | string | boolean | null;

export interface ActionResult {
  readonly value?: RuntimeValue;
  readonly pending?: boolean;
}

export interface VmHost {
  callApi(api: RobotApi, args: RuntimeValue[]): ActionResult | void;
  isActionComplete?(): boolean;
  onPrint?(text: string): void;
}

export type VmStatus = 'idle' | 'running' | 'completed' | 'error';

export interface TickResult {
  readonly status: VmStatus;
  readonly currentLine: number | null;
  readonly instructionsExecuted: number;
  readonly budgetExhausted: boolean;
  readonly waiting: boolean;
  readonly error: EngineError | null;
}

export interface VmOptions {
  readonly instructionBudget?: number;
}

type Frame =
  | { kind: 'block'; stmts: readonly Stmt[]; index: number }
  | { kind: 'while'; stmt: WhileStmt }
  | { kind: 'for'; stmt: ForRangeStmt; current: number; stop: number; step: number };

function isTruthy(value: RuntimeValue): boolean {
  if (typeof value === 'boolean') return value;
  if (typeof value === 'number') return value !== 0;
  if (typeof value === 'string') return value.length > 0;
  return false;
}

function formatPythonValue(value: RuntimeValue): string {
  if (value === null) return 'None';
  if (value === true) return 'True';
  if (value === false) return 'False';
  return String(value);
}

export class TickVM {
  readonly mode: ProgramMode;
  private readonly instructionBudget: number;
  private readonly vars = new Map<string, RuntimeValue>();
  private frames: Frame[] = [];
  private inOnLoop = false;
  private _status: VmStatus = 'idle';
  private _currentLine: number | null = null;
  private _error: EngineError | null = null;
  private _totalTicks = 0;
  private _totalInstructions = 0;
  private waitRemainingSec = 0;
  private waitingForAction = false;

  constructor(
    private readonly program: Program,
    private readonly host: VmHost,
    options: VmOptions = {},
  ) {
    this.mode = programMode(program);
    this.instructionBudget = Math.max(1, options.instructionBudget ?? DEFAULT_INSTRUCTION_BUDGET);
    this.reset();
  }

  get status(): VmStatus {
    return this._status;
  }

  get currentLine(): number | null {
    return this._currentLine;
  }

  get error(): EngineError | null {
    return this._error;
  }

  get totalTicks(): number {
    return this._totalTicks;
  }

  get totalInstructions(): number {
    return this._totalInstructions;
  }

  reset(): void {
    this.vars.clear();
    this.frames = this.program.body.length > 0 ? [{ kind: 'block', stmts: this.program.body, index: 0 }] : [];
    this.inOnLoop = false;
    this._status = 'idle';
    this._currentLine = null;
    this._error = null;
    this._totalTicks = 0;
    this._totalInstructions = 0;
    this.waitRemainingSec = 0;
    this.waitingForAction = false;
  }

  getVariables(): Record<string, RuntimeValue> {
    const snapshot: Record<string, RuntimeValue> = {};
    for (const [name, value] of this.vars.entries()) {
      snapshot[name] = value;
    }
    return snapshot;
  }

  tick(dtSec = 1 / DEFAULT_TICK_HZ): TickResult {
    this._totalTicks++;
    return this.run(dtSec, this.instructionBudget);
  }

  step(dtSec = 1 / DEFAULT_TICK_HZ): TickResult {
    return this.run(dtSec, 1);
  }

  private run(dtSec: number, budget: number): TickResult {
    if (this._status === 'completed' || this._status === 'error') {
      return this.snapshot(0, false, false);
    }
    this._status = 'running';

    if (this.waitingForAction) {
      if (!(this.host.isActionComplete?.() ?? true)) {
        return this.snapshot(0, false, true);
      }
      this.waitingForAction = false;
    }

    if (this.waitRemainingSec > 0) {
      this.waitRemainingSec = Math.max(0, this.waitRemainingSec - Math.max(0, dtSec));
      if (this.waitRemainingSec <= 1e-9) {
        this.waitRemainingSec = 0;
      } else {
        return this.snapshot(0, false, true);
      }
    }

    let executed = 0;
    let waiting = false;
    let onLoopDoneThisTick = false;

    try {
      while (executed < budget) {
        if (this.frames.length === 0) {
          if (this.inOnLoop) {
            this.inOnLoop = false;
            onLoopDoneThisTick = true;
            break;
          }
          if (this.program.onLoop && !onLoopDoneThisTick) {
            this.inOnLoop = true;
            this.frames.push({ kind: 'block', stmts: this.program.onLoop.body, index: 0 });
            continue;
          }
          if (!this.program.onLoop) {
            this._status = 'completed';
            this._currentLine = null;
          }
          break;
        }

        const top = this.frames[this.frames.length - 1];

        if (top.kind === 'block') {
          if (top.index >= top.stmts.length) {
            this.frames.pop();
            continue;
          }
          const stmt = top.stmts[top.index++];
          const counted = this.execStatement(stmt);
          if (counted) {
            executed++;
            this._totalInstructions++;
          }
          if (this.waitRemainingSec > 0 || this.waitingForAction) {
            waiting = true;
            break;
          }
          continue;
        }

        if (top.kind === 'while') {
          this._currentLine = top.stmt.line;
          executed++;
          this._totalInstructions++;
          if (isTruthy(this.evalExpr(top.stmt.test))) {
            this.frames.push({ kind: 'block', stmts: top.stmt.body, index: 0 });
          } else {
            this.frames.pop();
          }
          continue;
        }

        // top.kind === 'for'
        this._currentLine = top.stmt.line;
        executed++;
        this._totalInstructions++;
        const active = top.step > 0 ? top.current < top.stop : top.current > top.stop;
        if (active) {
          this.vars.set(top.stmt.variable, top.current);
          top.current += top.step;
          this.frames.push({ kind: 'block', stmts: top.stmt.body, index: 0 });
        } else {
          this.frames.pop();
        }
      }
    } catch (err) {
      if (err instanceof EngineError) {
        this._status = 'error';
        this._error = err;
        this._currentLine = err.line;
        return this.snapshot(executed, false, false);
      }
      throw err;
    }

    while (this.frames.length > 0) {
      const top = this.frames[this.frames.length - 1];
      if (top.kind === 'block' && top.index >= top.stmts.length) {
        this.frames.pop();
      } else {
        break;
      }
    }
    if (!waiting && this.frames.length === 0) {
      if (this.inOnLoop) {
        this.inOnLoop = false;
      } else if (!this.program.onLoop) {
        this._status = 'completed';
      }
    }

    const budgetExhausted = !waiting && executed >= budget && this.frames.length > 0;
    return this.snapshot(executed, budgetExhausted, waiting);
  }

  private execStatement(stmt: Stmt): boolean {
    this._currentLine = stmt.line;
    switch (stmt.type) {
      case 'Pass':
      case 'FunctionDef':
        return true;

      case 'Assign': {
        const rhs = this.evalExpr(stmt.value);
        if (stmt.op === '=') {
          this.vars.set(stmt.target, rhs);
        } else {
          if (!this.vars.has(stmt.target)) {
            throw new EngineError('errors.runtime.undefinedVariable', stmt.line, stmt.column, {
              name: stmt.target,
            });
          }
          const current = this.vars.get(stmt.target)!;
          const binaryOp = stmt.op[0] as '+' | '-' | '*' | '/';
          this.vars.set(stmt.target, this.applyArithmetic(binaryOp, current, rhs, stmt));
        }
        return true;
      }

      case 'Expr':
        this.evalExpr(stmt.expr);
        return true;

      case 'If': {
        for (const branch of stmt.branches) {
          if (isTruthy(this.evalExpr(branch.test))) {
            if (branch.body.length > 0) {
              this.frames.push({ kind: 'block', stmts: branch.body, index: 0 });
            }
            return true;
          }
        }
        if (stmt.orelse.length > 0) {
          this.frames.push({ kind: 'block', stmts: stmt.orelse, index: 0 });
        }
        return true;
      }

      case 'While':
        this.frames.push({ kind: 'while', stmt });
        return false;

      case 'ForRange': {
        const start = this.expectNumber(this.evalExpr(stmt.start), stmt.start);
        const stop = this.expectNumber(this.evalExpr(stmt.stop), stmt.stop);
        const step = this.expectNumber(this.evalExpr(stmt.step), stmt.step);
        if (step === 0) {
          throw new EngineError('errors.runtime.zeroStep', stmt.line, stmt.column);
        }
        this.frames.push({ kind: 'for', stmt, current: start, stop, step });
        return false;
      }

      case 'Break': {
        while (this.frames.length > 0) {
          const popped = this.frames.pop()!;
          if (popped.kind === 'while' || popped.kind === 'for') break;
        }
        return true;
      }

      case 'Continue': {
        while (this.frames.length > 0) {
          const top = this.frames[this.frames.length - 1];
          if (top.kind === 'while' || top.kind === 'for') break;
          this.frames.pop();
        }
        return true;
      }
    }
  }

  private evalExpr(expr: Expr): RuntimeValue {
    switch (expr.type) {
      case 'Number':
      case 'String':
      case 'Boolean':
        return expr.value;

      case 'None':
        return null;

      case 'Name': {
        if (!this.vars.has(expr.name)) {
          throw new EngineError('errors.runtime.undefinedVariable', expr.line, expr.column, {
            name: expr.name,
          });
        }
        return this.vars.get(expr.name)!;
      }

      case 'Unary': {
        const val = this.evalExpr(expr.operand);
        if (expr.op === 'not') return !isTruthy(val);
        return -this.expectNumber(val, expr);
      }

      case 'Logical': {
        const left = this.evalExpr(expr.left);
        if (expr.op === 'and') return isTruthy(left) ? this.evalExpr(expr.right) : left;
        return isTruthy(left) ? left : this.evalExpr(expr.right);
      }

      case 'Binary':
        return this.evalBinary(expr);

      case 'Call':
        return this.evalCall(expr);
    }
  }

  private evalBinary(expr: BinaryExpr): RuntimeValue {
    const left = this.evalExpr(expr.left);
    const right = this.evalExpr(expr.right);
    switch (expr.op) {
      case '+':
      case '-':
      case '*':
      case '/':
        return this.applyArithmetic(expr.op, left, right, expr);
      case '==':
        return left === right;
      case '!=':
        return left !== right;
      case '<':
      case '<=':
      case '>':
      case '>=': {
        if (typeof left === 'number' && typeof right === 'number') {
          if (expr.op === '<') return left < right;
          if (expr.op === '<=') return left <= right;
          if (expr.op === '>') return left > right;
          return left >= right;
        }
        if (typeof left === 'string' && typeof right === 'string') {
          if (expr.op === '<') return left < right;
          if (expr.op === '<=') return left <= right;
          if (expr.op === '>') return left > right;
          return left >= right;
        }
        throw new EngineError('errors.runtime.typeMismatch', expr.line, expr.column, { op: expr.op });
      }
    }
  }

  private applyArithmetic(
    op: '+' | '-' | '*' | '/',
    left: RuntimeValue,
    right: RuntimeValue,
    pos: Position,
  ): RuntimeValue {
    if (op === '+' && typeof left === 'string' && typeof right === 'string') {
      return left + right;
    }
    if (typeof left === 'number' && typeof right === 'number') {
      if (op === '+') return left + right;
      if (op === '-') return left - right;
      if (op === '*') return left * right;
      if (right === 0) {
        throw new EngineError('errors.runtime.divisionByZero', pos.line, pos.column);
      }
      return left / right;
    }
    throw new EngineError('errors.runtime.typeMismatch', pos.line, pos.column, { op });
  }

  private evalCall(expr: CallExpr): RuntimeValue {
    const args = expr.args.map((arg) => this.evalExpr(arg));

    if (expr.callee in BUILTIN_FUNCTIONS) {
      return this.evalBuiltin(expr, args);
    }

    if (isRobotApi(expr.callee)) {
      const result = this.host.callApi(expr.callee, args);
      if (result?.pending) {
        this.waitingForAction = true;
      }
      return result?.value ?? null;
    }

    throw new EngineError('errors.runtime.unknownFunction', expr.line, expr.column, {
      name: expr.callee,
    });
  }

  private evalBuiltin(expr: CallExpr, args: RuntimeValue[]): RuntimeValue {
    const spec = BUILTIN_FUNCTIONS[expr.callee];
    if (args.length < spec.minArgs || args.length > spec.maxArgs) {
      throw new EngineError('errors.runtime.badArgument', expr.line, expr.column, {
        name: expr.callee,
      });
    }

    switch (expr.callee) {
      case 'wait': {
        const sec = this.expectNumber(args[0], expr.args[0] ?? expr);
        if (!Number.isFinite(sec) || sec < 0) {
          throw new EngineError('errors.runtime.badArgument', expr.line, expr.column, {
            name: 'wait',
          });
        }
        if (sec > 0) this.waitRemainingSec = sec;
        return null;
      }
      case 'abs':
        return Math.abs(this.expectNumber(args[0], expr.args[0] ?? expr));
      case 'min': {
        const nums = args.map((v, idx) => this.expectNumber(v, expr.args[idx] ?? expr));
        return Math.min(...nums);
      }
      case 'max': {
        const nums = args.map((v, idx) => this.expectNumber(v, expr.args[idx] ?? expr));
        return Math.max(...nums);
      }
      case 'print': {
        this.host.onPrint?.(args.map(formatPythonValue).join(' '));
        return null;
      }
      default:
        throw new EngineError('errors.runtime.unknownFunction', expr.line, expr.column, {
          name: expr.callee,
        });
    }
  }

  private expectNumber(value: RuntimeValue, pos: Position): number {
    if (typeof value !== 'number') {
      throw new EngineError('errors.runtime.typeMismatch', pos.line, pos.column, {
        expected: 'number',
      });
    }
    return value;
  }

  private snapshot(instructionsExecuted: number, budgetExhausted: boolean, waiting: boolean): TickResult {
    return {
      status: this._status,
      currentLine: this._currentLine,
      instructionsExecuted,
      budgetExhausted,
      waiting,
      error: this._error,
    };
  }
}
