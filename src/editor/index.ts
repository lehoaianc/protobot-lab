export type EditorMode = 'blocks' | 'python';

export interface EditorTelemetrySnapshot {
  readonly tick: number;
  readonly activeLine: number | null;
  readonly mode: EditorMode;
}

export const DEFAULT_EDITOR_MODE: EditorMode = 'blocks';
