export interface CadViewportConfig {
  readonly gridSizeMeters: number;
  readonly showViewCube: boolean;
  readonly backgroundColor: string;
}

export const DEFAULT_CAD_CONFIG: CadViewportConfig = {
  gridSizeMeters: 2.0,
  showViewCube: true,
  backgroundColor: '#F6F8FC',
} as const;
