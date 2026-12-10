/** AST for the DuduCode Lab Python subset. Every node carries its 1-based source position. */

export interface Position {
  readonly line: number;
  readonly column: number;
}

export type BinaryOp = '+' | '-' | '*' | '/' | '<' | '<=' | '>' | '>=' | '==' | '!=';
export type AssignOp = '=' | '+=' | '-=' | '*=' | '/=';

export interface NumberLiteral extends Position {
  readonly type: 'Number';
  readonly value: number;
}
export interface StringLiteral extends Position {
  readonly type: 'String';
  readonly value: string;
}
export interface BooleanLiteral extends Position {
  readonly type: 'Boolean';
  readonly value: boolean;
}
export interface NoneLiteral extends Position {
  readonly type: 'None';
}
export interface NameExpr extends Position {
  readonly type: 'Name';
  readonly name: string;
}
export interface BinaryExpr extends Position {
  readonly type: 'Binary';
  readonly op: BinaryOp;
  readonly left: Expr;
  readonly right: Expr;
}
export interface LogicalExpr extends Position {
  readonly type: 'Logical';
  readonly op: 'and' | 'or';
  readonly left: Expr;
  readonly right: Expr;
}
export interface UnaryExpr extends Position {
  readonly type: 'Unary';
  readonly op: '-' | 'not';
  readonly operand: Expr;
}
/** `wait(1)` has callee `wait`; `wheels.drive(50)` has callee `wheels.drive`. */
export interface CallExpr extends Position {
  readonly type: 'Call';
  readonly callee: string;
  readonly args: readonly Expr[];
}

export type Expr =
  | NumberLiteral
  | StringLiteral
  | BooleanLiteral
  | NoneLiteral
  | NameExpr
  | BinaryExpr
  | LogicalExpr
  | UnaryExpr
  | CallExpr;

export interface AssignStmt extends Position {
  readonly type: 'Assign';
  readonly target: string;
  readonly op: AssignOp;
  readonly value: Expr;
}
export interface ExprStmt extends Position {
  readonly type: 'Expr';
  readonly expr: Expr;
}
export interface IfBranch {
  readonly test: Expr;
  readonly body: readonly Stmt[];
}
export interface IfStmt extends Position {
  readonly type: 'If';
  readonly branches: readonly IfBranch[];
  readonly orelse: readonly Stmt[];
}
export interface WhileStmt extends Position {
  readonly type: 'While';
  readonly test: Expr;
  readonly body: readonly Stmt[];
}
export interface ForRangeStmt extends Position {
  readonly type: 'ForRange';
  readonly variable: string;
  readonly start: Expr;
  readonly stop: Expr;
  readonly step: Expr;
  readonly body: readonly Stmt[];
}
export interface FunctionDef extends Position {
  readonly type: 'FunctionDef';
  readonly name: 'on_loop';
  readonly body: readonly Stmt[];
}
export interface PassStmt extends Position {
  readonly type: 'Pass';
}
export interface BreakStmt extends Position {
  readonly type: 'Break';
}
export interface ContinueStmt extends Position {
  readonly type: 'Continue';
}

export type Stmt =
  | AssignStmt
  | ExprStmt
  | IfStmt
  | WhileStmt
  | ForRangeStmt
  | FunctionDef
  | PassStmt
  | BreakStmt
  | ContinueStmt;

export interface Program {
  readonly type: 'Program';
  /** Top-level statements, excluding the `on_loop` definition. */
  readonly body: readonly Stmt[];
  readonly onLoop: FunctionDef | null;
}

export type ProgramMode = 'autonomous' | 'teleop';

export function programMode(program: Program): ProgramMode {
  return program.onLoop ? 'teleop' : 'autonomous';
}
