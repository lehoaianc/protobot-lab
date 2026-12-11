/**
 * Structured engine errors. Every error carries an i18n key (resolved by the
 * UI against `src/i18n`), a 1-based source position, and interpolation params.
 */

export const ENGINE_ERROR_KEYS = [
  'errors.syntax.unexpectedCharacter',
  'errors.syntax.unterminatedString',
  'errors.syntax.inconsistentIndent',
  'errors.syntax.unexpectedIndent',
  'errors.syntax.expectedIndent',
  'errors.syntax.unexpectedToken',
  'errors.syntax.expectedCall',
  'errors.syntax.unsupportedFunction',
  'errors.syntax.nestedFunction',
  'errors.syntax.duplicateFunction',
  'errors.syntax.breakOutsideLoop',
  'errors.syntax.continueOutsideLoop',
  'errors.syntax.rangeArgs',
  'errors.runtime.undefinedVariable',
  'errors.runtime.typeMismatch',
  'errors.runtime.divisionByZero',
  'errors.runtime.badArgument',
  'errors.runtime.unknownFunction',
  'errors.runtime.missingHardware',
  'errors.runtime.zeroStep',
  'errors.preflight.missingPart',
  'errors.preflight.unknownApi',
  'errors.preflight.unknownFunction',
  'errors.preflight.wrongArgCount',
  'errors.preflight.wrongArgType',
  'errors.preflight.undefinedVariable',
  'errors.preflight.incompatiblePairing',
] as const;

export type EngineErrorKey = (typeof ENGINE_ERROR_KEYS)[number];

export type ErrorParams = Readonly<Record<string, string | number>>;

export class EngineError extends Error {
  readonly key: EngineErrorKey;
  readonly line: number;
  readonly column: number;
  readonly params: ErrorParams;

  constructor(key: EngineErrorKey, line: number, column: number, params: ErrorParams = {}) {
    super(`${key} (line ${line}, column ${column})`);
    this.name = 'EngineError';
    this.key = key;
    this.line = line;
    this.column = column;
    this.params = params;
  }
}
