import { describe, expect, it } from 'vitest';
import { EngineError } from '../../src/engine/errors';
import { countCodeLines, parse, programMode, tokenize } from '../../src/engine/interpreter';

function syntaxError(source: string): EngineError {
  try {
    parse(source);
  } catch (error) {
    if (error instanceof EngineError) return error;
    throw error;
  }
  throw new Error('expected a syntax error');
}

describe('lexer', () => {
  it('emits INDENT and DEDENT tokens around an indented block', () => {
    const types = tokenize('if True:\n    x = 1\ny = 2\n').map((t) => t.type);
    expect(types).toEqual([
      'KEYWORD', 'KEYWORD', 'OP', 'NEWLINE',
      'INDENT', 'NAME', 'OP', 'NUMBER', 'NEWLINE',
      'DEDENT', 'NAME', 'OP', 'NUMBER', 'NEWLINE',
      'EOF',
    ]);
  });

  it('skips comments and blank lines while keeping 1-based line numbers', () => {
    const tokens = tokenize('# setup\n\nspeed = 50  # half power\n');
    const name = tokens.find((t) => t.type === 'NAME');
    expect(name).toMatchObject({ value: 'speed', line: 3, column: 1 });
    expect(tokens.some((t) => t.value.includes('half'))).toBe(false);
  });

  it('reads two-character operators and string escapes', () => {
    const tokens = tokenize('a <= "hi\\n" != b\n');
    expect(tokens.slice(0, 5).map((t) => t.value)).toEqual(['a', '<=', 'hi\n', '!=', 'b']);
  });

  it('joins lines implicitly inside parentheses', () => {
    const types = tokenize('x = (1 +\n     2)\n').map((t) => t.type);
    expect(types.filter((t) => t === 'NEWLINE')).toHaveLength(1);
    expect(types).not.toContain('INDENT');
  });

  it('rejects an unterminated string with its line number', () => {
    expect(syntaxError('x = 1\ny = "oops\n')).toMatchObject({
      key: 'errors.syntax.unterminatedString',
      line: 2,
    });
  });

  it('rejects unknown characters with line and column', () => {
    expect(syntaxError('x = 5 @ 2\n')).toMatchObject({
      key: 'errors.syntax.unexpectedCharacter',
      line: 1,
      column: 7,
    });
  });

  it('rejects a dedent that matches no outer indentation level', () => {
    expect(syntaxError('while True:\n    x = 1\n  y = 2\n')).toMatchObject({
      key: 'errors.syntax.inconsistentIndent',
      line: 3,
    });
  });
});

describe('parser', () => {
  it('honours arithmetic precedence', () => {
    const program = parse('x = 1 + 2 * 3\n');
    expect(program.body[0]).toMatchObject({
      type: 'Assign',
      target: 'x',
      op: '=',
      value: {
        type: 'Binary',
        op: '+',
        left: { type: 'Number', value: 1 },
        right: { type: 'Binary', op: '*', left: { value: 2 }, right: { value: 3 } },
      },
    });
  });

  it('binds not tighter than and, and and tighter than or', () => {
    const program = parse('r = not a and b or c\n');
    expect(program.body[0]).toMatchObject({
      value: {
        type: 'Logical',
        op: 'or',
        left: { type: 'Logical', op: 'and', left: { type: 'Unary', op: 'not' } },
        right: { type: 'Name', name: 'c' },
      },
    });
  });

  it('collects if / elif / else into a single statement', () => {
    const program = parse('if a:\n    x = 1\nelif b:\n    x = 2\nelse:\n    x = 3\n');
    expect(program.body).toHaveLength(1);
    expect(program.body[0]).toMatchObject({ type: 'If', line: 1 });
    const stmt = program.body[0];
    if (stmt.type !== 'If') throw new Error('expected If');
    expect(stmt.branches).toHaveLength(2);
    expect(stmt.branches[1].test).toMatchObject({ type: 'Name', name: 'b', line: 3 });
    expect(stmt.orelse).toHaveLength(1);
  });

  it('parses for-range with start, stop and step', () => {
    const program = parse('for i in range(1, 10, 2):\n    pass\n');
    expect(program.body[0]).toMatchObject({
      type: 'ForRange',
      variable: 'i',
      start: { value: 1 },
      stop: { value: 10 },
      step: { value: 2 },
    });
  });

  it('parses dotted robot API calls with their source line', () => {
    const program = parse('\n\nwheels.drive(50)\n');
    expect(program.body[0]).toMatchObject({
      type: 'Expr',
      expr: { type: 'Call', callee: 'wheels.drive', line: 3, args: [{ value: 50 }] },
    });
  });

  it('parses augmented assignment and single-line blocks', () => {
    const program = parse('while n < 3: n += 1\n');
    expect(program.body[0]).toMatchObject({
      type: 'While',
      body: [{ type: 'Assign', target: 'n', op: '+=' }],
    });
  });

  it('detects TeleOp mode from def on_loop()', () => {
    expect(programMode(parse('wheels.drive(10)\n'))).toBe('autonomous');
    const teleop = parse('def on_loop():\n    wheels.drive(10)\n');
    expect(programMode(teleop)).toBe('teleop');
    expect(teleop.onLoop?.body).toHaveLength(1);
  });

  it('rejects user functions other than on_loop', () => {
    expect(syntaxError('def spin():\n    pass\n')).toMatchObject({
      key: 'errors.syntax.unsupportedFunction',
      line: 1,
    });
  });

  it('rejects a missing colon with the offending line', () => {
    expect(syntaxError('x = 1\nif x > 0\n    x = 2\n')).toMatchObject({
      key: 'errors.syntax.unexpectedToken',
      line: 2,
    });
  });

  it('rejects break outside of a loop', () => {
    expect(syntaxError('x = 1\nbreak\n')).toMatchObject({ key: 'errors.syntax.breakOutsideLoop', line: 2 });
  });

  it('rejects a robot API reference that is not called', () => {
    expect(syntaxError('x = sensor.distance\n')).toMatchObject({ key: 'errors.syntax.expectedCall', line: 1 });
  });

  it('rejects chained comparisons instead of silently mis-evaluating them', () => {
    expect(syntaxError('ok = 1 < x < 5\n')).toMatchObject({ key: 'errors.syntax.unexpectedToken' });
  });
});

describe('countCodeLines', () => {
  it('counts only lines containing code', () => {
    expect(countCodeLines('# comment\n\nwheels.drive(50)\n   \nwait(1)  # pause\n')).toBe(2);
  });
});
