/**
 * Hand-written lexer for the DuduCode Lab Python subset.
 * Produces Python-style INDENT / DEDENT / NEWLINE tokens with 1-based positions.
 */
import { EngineError } from '../errors';

export type TokenType = 'NUMBER' | 'STRING' | 'NAME' | 'KEYWORD' | 'OP' | 'NEWLINE' | 'INDENT' | 'DEDENT' | 'EOF';

export interface Token {
  readonly type: TokenType;
  readonly value: string;
  readonly line: number;
  readonly column: number;
}

const KEYWORDS = new Set([
  'if', 'elif', 'else', 'while', 'for', 'in', 'def', 'and', 'or', 'not',
  'True', 'False', 'None', 'pass', 'break', 'continue', 'return',
]);

const TWO_CHAR_OPS = new Set(['<=', '>=', '==', '!=', '+=', '-=', '*=', '/=']);
const ONE_CHAR_OPS = new Set(['+', '-', '*', '/', '<', '>', '=', '(', ')', ':', ',', '.']);
const ESCAPES: Record<string, string> = { n: '\n', t: '\t', '\\': '\\', "'": "'", '"': '"' };
const TAB_WIDTH = 4;

function splitLines(source: string): string[] {
  return source.replace(/\r\n?/g, '\n').split('\n');
}

function isCodeLine(line: string): boolean {
  const trimmed = line.trim();
  return trimmed.length > 0 && !trimmed.startsWith('#');
}

function measureIndent(line: string): { width: number; offset: number } {
  let width = 0;
  let offset = 0;
  while (offset < line.length && (line[offset] === ' ' || line[offset] === '\t')) {
    width += line[offset] === '\t' ? TAB_WIDTH : 1;
    offset++;
  }
  return { width, offset };
}

const isDigit = (ch: string) => ch >= '0' && ch <= '9';
const isNameStart = (ch: string) => /[A-Za-z_]/.test(ch);
const isNameChar = (ch: string) => /[A-Za-z0-9_]/.test(ch);

export function tokenize(source: string): Token[] {
  const tokens: Token[] = [];
  const indentStack = [0];
  let parenDepth = 0;
  const lines = splitLines(source);

  lines.forEach((text, index) => {
    const line = index + 1;
    if (!isCodeLine(text)) return;

    let i = 0;
    if (parenDepth === 0) {
      const { width, offset } = measureIndent(text);
      i = offset;
      const top = indentStack[indentStack.length - 1];
      if (width > top) {
        indentStack.push(width);
        tokens.push({ type: 'INDENT', value: '', line, column: 1 });
      } else if (width < top) {
        while (width < indentStack[indentStack.length - 1]) {
          indentStack.pop();
          tokens.push({ type: 'DEDENT', value: '', line, column: 1 });
        }
        if (width !== indentStack[indentStack.length - 1]) {
          throw new EngineError('errors.syntax.inconsistentIndent', line, 1);
        }
      }
    }

    while (i < text.length) {
      const ch = text[i];
      const column = i + 1;

      if (ch === ' ' || ch === '\t') {
        i++;
      } else if (ch === '#') {
        break;
      } else if (isDigit(ch)) {
        let end = i;
        while (end < text.length && isDigit(text[end])) end++;
        if (text[end] === '.' && isDigit(text[end + 1] ?? '')) {
          end++;
          while (end < text.length && isDigit(text[end])) end++;
        }
        tokens.push({ type: 'NUMBER', value: text.slice(i, end), line, column });
        i = end;
      } else if (isNameStart(ch)) {
        let end = i;
        while (end < text.length && isNameChar(text[end])) end++;
        const word = text.slice(i, end);
        tokens.push({ type: KEYWORDS.has(word) ? 'KEYWORD' : 'NAME', value: word, line, column });
        i = end;
      } else if (ch === '"' || ch === "'") {
        let value = '';
        let end = i + 1;
        let closed = false;
        while (end < text.length) {
          const c = text[end];
          if (c === ch) {
            closed = true;
            end++;
            break;
          }
          if (c === '\\' && end + 1 < text.length) {
            const next = text[end + 1];
            value += ESCAPES[next] ?? next;
            end += 2;
          } else {
            value += c;
            end++;
          }
        }
        if (!closed) throw new EngineError('errors.syntax.unterminatedString', line, column);
        tokens.push({ type: 'STRING', value, line, column });
        i = end;
      } else if (TWO_CHAR_OPS.has(text.slice(i, i + 2))) {
        tokens.push({ type: 'OP', value: text.slice(i, i + 2), line, column });
        i += 2;
      } else if (ONE_CHAR_OPS.has(ch)) {
        if (ch === '(') parenDepth++;
        if (ch === ')') parenDepth = Math.max(0, parenDepth - 1);
        tokens.push({ type: 'OP', value: ch, line, column });
        i++;
      } else {
        throw new EngineError('errors.syntax.unexpectedCharacter', line, column, { char: ch });
      }
    }

    if (parenDepth === 0) {
      tokens.push({ type: 'NEWLINE', value: '', line, column: text.length + 1 });
    }
  });

  const lastLine = Math.max(1, lines.length);
  while (indentStack.length > 1) {
    indentStack.pop();
    tokens.push({ type: 'DEDENT', value: '', line: lastLine, column: 1 });
  }
  tokens.push({ type: 'EOF', value: '', line: lastLine, column: 1 });
  return tokens;
}

/** Number of lines that contain code (blank and comment-only lines excluded). */
export function countCodeLines(source: string): number {
  return splitLines(source).filter(isCodeLine).length;
}
