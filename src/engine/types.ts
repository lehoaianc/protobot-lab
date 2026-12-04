export type CommandCategory =
  | 'movement'
  | 'manipulator'
  | 'sensor'
  | 'logic'
  | 'teleop';

export const CATEGORY_COLORS: Record<CommandCategory, string> = {
  movement: '#2563EB',
  manipulator: '#F97316',
  sensor: '#7C3AED',
  logic: '#D97706',
  teleop: '#16A34A',
} as const;

export interface Vector2D {
  x: number;
  y: number;
}

export interface RobotPose2D {
  position: Vector2D;
  headingRad: number;
}

export interface EngineModuleManifest {
  readonly pureTypeScript: true;
  readonly subsystems: readonly string[];
}
