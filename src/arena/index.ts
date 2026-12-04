export type ArenaMode = 'mission' | 'freeplay' | 'mini-match';

export interface ArenaDimensions {
  readonly widthMeters: number;
  readonly heightMeters: number;
  readonly tileSizeMeters: number;
}

export const DEFAULT_ARENA_DIMENSIONS: ArenaDimensions = {
  widthMeters: 3.66,
  heightMeters: 3.66,
  tileSizeMeters: 0.61,
} as const;
