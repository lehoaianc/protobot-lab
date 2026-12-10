/**
 * Recursive-descent parser: tokens -> AST for the DuduCode Lab Python subset.
 *
 * Grammar (simplified):
 *   program    := (NEWLINE | statement)* EOF
 *   statement  := if | while | for | def | simple NEWLINE
 *   block      := ':' (simple NEWLINE | NEWLINE INDENT statement+ DEDENT)
 *   simple     := 'pass' | 'break' | 'continue' | NAME assignOp expr | expr
 *   expr       := or ; or := and ('or' and)* ; and := not ('and' not)*
 *   not        := 'not' not | comparison ; comparison := additive (compOp additive)?
 *   additive   := term (('+'|'-') term)* ; term := unary (('*'|'/') unary)*
 *   unary      := ('-'|'+') unary | primary
 *   primary    := NUMBER | STRING | True | False | None | '(' expr ')'
 *               | NAME [ '.' NAME ] [ '(' args ')' ]   (dotted names must be called)
 */
import { EngineError } from '../errors';
import type {
  AssignOp,
  BinaryOp,
  Expr,
  ForRangeStmt,
  FunctionDef,
  IfBranch,
  IfStmt,
  Program,
  Stmt,
  WhileStmt,
} from './ast';
import { tokenize, type Token } from './lexer';

const ASSIGN_OPS = new Set<string>(['=', '+=', '-=', '*=', '/=']);
const COMPARE_OPS = new Set<string>(['<', '<=', '>', '>=', '==', '!=']);

class Parser {
  private pos = 0;
  private loopDepth = 0;
  private blockDepth = 0;
  private onLoop: FunctionDef | null = null;

  constructor(private readonly tokens: Token[]) {}

  parseProgram(): Program {
    const body: Stmt[] = [];
    while (!this.check('EOF')) {
      if (this.match('NEWLINE')) continue;
      const stmt = this.statement();
      if (stmt.type !== 'FunctionDef') body.push(stmt);
    }
    return { type: 'Program', body, onLoop: this.onLoop };
  }

  // ── statements ──────────────────────────────────────────────

  private statement(): Stmt {
    const token = this.peek();
    if (token.type === 'INDENT') throw new EngineError('errors.syntax.unexpectedIndent', token.line, token.column);
    if (token.type === 'KEYWORD') {
      switch (token.value) {
        case 'if':
          return this.ifStatement();
        case 'while':
          return this.whileStatement();
        case 'for':
          return this.forStatement();
        case 'def':
          return this.functionDef();
      }
    }
    const stmt = this.simpleStatement();
    this.expectLineEnd();
    return stmt;
  }

  private simpleStatement(): Stmt {
    const token = this.peek();
    if (token.type === 'KEYWORD') {
      if (token.value === 'pass') {
        this.advance();
        return { type: 'Pass', line: token.line, column: token.column };
      }
      if (token.value === 'break' || token.value === 'continue') {
        this.advance();
        if (this.loopDepth === 0) {
          const key = token.value === 'break' ? 'errors.syntax.breakOutsideLoop' : 'errors.syntax.continueOutsideLoop';
          throw new EngineError(key, token.line, token.column);
        }
        return { type: token.value === 'break' ? 'Break' : 'Continue', line: token.line, column: token.column };
      }
    }
    const next = this.tokens[this.pos + 1];
    if (token.type === 'NAME' && next?.type === 'OP' && ASSIGN_OPS.has(next.value)) {
      this.advance();
      this.advance();
      const value = this.expression();
      return { type: 'Assign', target: token.value, op: next.value as AssignOp, value, line: token.line, column: token.column };
    }
    const expr = this.expression();
    return { type: 'Expr', expr, line: token.line, column: token.column };
  }

  private ifStatement(): IfStmt {
    const start = this.advance();
    const branches: IfBranch[] = [];
    const test = this.expression();
    branches.push({ test, body: this.block() });
    let orelse: Stmt[] = [];
    while (this.checkKeyword('elif')) {
      this.advance();
      const elifTest = this.expression();
      branches.push({ test: elifTest, body: this.block() });
    }
    if (this.checkKeyword('else')) {
      this.advance();
      orelse = this.block();
    }
    return { type: 'If', branches, orelse, line: start.line, column: start.column };
  }

  private whileStatement(): WhileStmt {
    const start = this.advance();
    const test = this.expression();
    const body = this.loopBody();
    return { type: 'While', test, body, line: start.line, column: start.column };
  }

  private forStatement(): ForRangeStmt {
    const start = this.advance();
    const variable = this.expect('NAME');
    this.expectKeyword('in');
    const rangeToken = this.peek();
    if (rangeToken.type !== 'NAME' || rangeToken.value !== 'range') this.unexpected(rangeToken);
    this.advance();
    this.expectOp('(');
    const args = this.callArguments();
    if (args.length < 1 || args.length > 3) {
      throw new EngineError('errors.syntax.rangeArgs', rangeToken.line, rangeToken.column, { received: args.length });
    }
    const literal = (value: number): Expr => ({ type: 'Number', value, line: rangeToken.line, column: rangeToken.column });
    const [first, second, third] = args;
    const body = this.loopBody();
    return {
      type: 'ForRange',
      variable: variable.value,
      start: args.length === 1 ? literal(0) : first,
      stop: args.length === 1 ? first : second,
      step: third ?? literal(1),
      body,
      line: start.line,
      column: start.column,
    };
  }

  private functionDef(): FunctionDef {
    const start = this.advance();
    const name = this.expect('NAME');
    if (this.blockDepth > 0) throw new EngineError('errors.syntax.nestedFunction', start.line, start.column);
    if (name.value !== 'on_loop') {
      throw new EngineError('errors.syntax.unsupportedFunction', name.line, name.column, { name: name.value });
    }
    if (this.onLoop) throw new EngineError('errors.syntax.duplicateFunction', name.line, name.column, { name: name.value });
    this.expectOp('(');
    this.expectOp(')');
    const outerLoopDepth = this.loopDepth;
    this.loopDepth = 0;
    const body = this.block();
    this.loopDepth = outerLoopDepth;
    this.onLoop = { type: 'FunctionDef', name: 'on_loop', body, line: start.line, column: start.column };
    return this.onLoop;
  }

  private loopBody(): Stmt[] {
    this.loopDepth++;
    const body = this.block();
    this.loopDepth--;
    return body;
  }

  private block(): Stmt[] {
    this.expectOp(':');
    this.blockDepth++;
    try {
      if (!this.check('NEWLINE')) {
        const stmt = this.simpleStatement();
        this.expectLineEnd();
        return [stmt];
      }
      this.advance();
      const indent = this.peek();
      if (indent.type !== 'INDENT') throw new EngineError('errors.syntax.expectedIndent', indent.line, indent.column);
      this.advance();
      const body: Stmt[] = [];
      while (!this.check('DEDENT') && !this.check('EOF')) {
        if (this.match('NEWLINE')) continue;
        body.push(this.statement());
      }
      this.match('DEDENT');
      return body;
    } finally {
      this.blockDepth--;
    }
  }

  // ── expressions ─────────────────────────────────────────────

  private expression(): Expr {
    return this.orExpr();
  }

  private orExpr(): Expr {
    let left = this.andExpr();
    while (this.checkKeyword('or')) {
      this.advance();
      left = { type: 'Logical', op: 'or', left, right: this.andExpr(), line: left.line, column: left.column };
    }
    return left;
  }

  private andExpr(): Expr {
    let left = this.notExpr();
    while (this.checkKeyword('and')) {
      this.advance();
      left = { type: 'Logical', op: 'and', left, right: this.notExpr(), line: left.line, column: left.column };
    }
    return left;
  }

  private notExpr(): Expr {
    if (this.checkKeyword('not')) {
      const token = this.advance();
      return { type: 'Unary', op: 'not', operand: this.notExpr(), line: token.line, column: token.column };
    }
    return this.comparison();
  }

  private comparison(): Expr {
    const left = this.additive();
    if (!this.checkOpIn(COMPARE_OPS)) return left;
    const op = this.advance().value as BinaryOp;
    const right = this.additive();
    if (this.checkOpIn(COMPARE_OPS)) this.unexpected(this.peek());
    return { type: 'Binary', op, left, right, line: left.line, column: left.column };
  }

  private additive(): Expr {
    let left = this.term();
    while (this.checkOp('+') || this.checkOp('-')) {
      const op = this.advance().value as BinaryOp;
      left = { type: 'Binary', op, left, right: this.term(), line: left.line, column: left.column };
    }
    return left;
  }

  private term(): Expr {
    let left = this.unary();
    while (this.checkOp('*') || this.checkOp('/')) {
      const op = this.advance().value as BinaryOp;
      left = { type: 'Binary', op, left, right: this.unary(), line: left.line, column: left.column };
    }
    return left;
  }

  private unary(): Expr {
    if (this.checkOp('-')) {
      const token = this.advance();
      return { type: 'Unary', op: '-', operand: this.unary(), line: token.line, column: token.column };
    }
    if (this.checkOp('+')) {
      this.advance();
      return this.unary();
    }
    return this.primary();
  }

  private primary(): Expr {
    const token = this.peek();
    const at = { line: token.line, column: token.column };
    switch (token.type) {
      case 'NUMBER':
        this.advance();
        return { type: 'Number', value: Number(token.value), ...at };
      case 'STRING':
        this.advance();
        return { type: 'String', value: token.value, ...at };
      case 'KEYWORD':
        if (token.value === 'True' || token.value === 'False') {
          this.advance();
          return { type: 'Boolean', value: token.value === 'True', ...at };
        }
        if (token.value === 'None') {
          this.advance();
          return { type: 'None', ...at };
        }
        break;
      case 'NAME': {
        this.advance();
        let callee = token.value;
        if (this.checkOp('.')) {
          this.advance();
          callee += `.${this.expect('NAME').value}`;
          if (!this.checkOp('(')) throw new EngineError('errors.syntax.expectedCall', at.line, at.column, { name: callee });
        }
        if (this.checkOp('(')) {
          this.advance();
          return { type: 'Call', callee, args: this.callArguments(), ...at };
        }
        return { type: 'Name', name: callee, ...at };
      }
      case 'OP':
        if (token.value === '(') {
          this.advance();
          const inner = this.expression();
          this.expectOp(')');
          return inner;
        }
        break;
    }
    return this.unexpected(token);
  }

  /** Parses `arg, arg, ...)` — the opening paren is already consumed. */
  private callArguments(): Expr[] {
    const args: Expr[] = [];
    if (this.checkOp(')')) {
      this.advance();
      return args;
    }
    do {
      args.push(this.expression());
    } while (this.checkOp(',') && this.advance());
    this.expectOp(')');
    return args;
  }

  // ── token helpers ───────────────────────────────────────────

  private peek(): Token {
    return this.tokens[this.pos];
  }

  private advance(): Token {
    const token = this.tokens[this.pos];
    if (token.type !== 'EOF') this.pos++;
    return token;
  }

  private check(type: Token['type']): boolean {
    return this.peek().type === type;
  }

  private match(type: Token['type']): boolean {
    if (!this.check(type)) return false;
    this.advance();
    return true;
  }

  private checkOp(value: string): boolean {
    const token = this.peek();
    return token.type === 'OP' && token.value === value;
  }

  private checkOpIn(values: Set<string>): boolean {
    const token = this.peek();
    return token.type === 'OP' && values.has(token.value);
  }

  private checkKeyword(value: string): boolean {
    const token = this.peek();
    return token.type === 'KEYWORD' && token.value === value;
  }

  private expect(type: Token['type']): Token {
    if (!this.check(type)) this.unexpected(this.peek());
    return this.advance();
  }

  private expectOp(value: string): Token {
    if (!this.checkOp(value)) this.unexpected(this.peek());
    return this.advance();
  }

  private expectKeyword(value: string): Token {
    if (!this.checkKeyword(value)) this.unexpected(this.peek());
    return this.advance();
  }

  private expectLineEnd(): void {
    if (this.match('NEWLINE') || this.check('EOF')) return;
    this.unexpected(this.peek());
  }

  private unexpected(token: Token): never {
    const shown = token.type === 'NEWLINE' ? 'end of line' : token.type === 'EOF' ? 'end of file' : token.value;
    throw new EngineError('errors.syntax.unexpectedToken', token.line, token.column, { token: shown });
  }
}

/** Parses DuduCode Lab Python source into an AST. Throws `EngineError` on syntax errors. */
export function parse(source: string): Program {
  return new Parser(tokenize(source)).parseProgram();
}
