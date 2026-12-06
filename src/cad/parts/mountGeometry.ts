import type { ChassisId, ManipulatorId } from '../../engine';

export interface ChassisAnchors {
  readonly bodyW: number;
  readonly bodyH: number;
  readonly bodyL: number;
  readonly chassisY: number;
  readonly wheelX: number;
  readonly wheelZ: number;
  readonly frontZ: number;
  readonly frontY: number;
  readonly sensorY: number;
  readonly sensorZ: number;
  readonly trackLength: number;
}

export const CHASSIS_ANCHORS: Record<ChassisId, ChassisAnchors> = {
  scout_frame: {
    bodyW: 1.12,
    bodyH: 0.4,
    bodyL: 1.32,
    chassisY: 0.56,
    wheelX: 0.68,
    wheelZ: 0.44,
    frontZ: 0.67,
    frontY: 0.44,
    sensorY: 0.761,
    sensorZ: 0.49,
    trackLength: 1.3,
  },
  titan_frame: {
    bodyW: 1.54,
    bodyH: 0.5,
    bodyL: 1.66,
    chassisY: 0.6,
    wheelX: 0.9,
    wheelZ: 0.56,
    frontZ: 0.84,
    frontY: 0.46,
    sensorY: 0.851,
    sensorZ: 0.6,
    trackLength: 1.62,
  },
};

/**
 * Computes the local offset from `[0, anchors.sensorY, anchors.sensorZ]` for the
 * downward-facing optical color module so it always extends past the chassis
 * edge and clears every front manipulator with a direct view of the floor.
 */
export function computeColorSensorHeadOffset(
  anchors: ChassisAnchors,
  manipulator: ManipulatorId | null
): { readonly x: number; readonly y: number; readonly z: number } {
  if (manipulator === 'precision_claw') {
    return {
      x: anchors.bodyW / 2 - 0.08,
      y: -0.11,
      z: anchors.bodyL / 2 + 0.2 - anchors.sensorZ,
    };
  }
  if (manipulator === 'roller_intake') {
    return {
      x: anchors.wheelX - 0.04,
      y: -0.1,
      z: anchors.wheelZ + 0.46 - anchors.sensorZ,
    };
  }
  if (manipulator === 'dozer_plow') {
    return {
      x: 0,
      y: 0.04,
      z: anchors.frontZ + 0.44 - anchors.sensorZ,
    };
  }
  return {
    x: 0,
    y: -0.11,
    z: anchors.bodyL / 2 + 0.2 - anchors.sensorZ,
  };
}

export const CAD_COLORS = {
  // Chassis & hardware neutrals (satin clearcoat ABS + brushed metal + matte rubber)
  chassisWhite: '#F7F6F2',
  chassisTeal: '#0D9488',
  chassisDeepTeal: '#115E59',
  chassisMint: '#CCFBF1',
  sunnyYellow: '#FACC15',
  warmAmber: '#F59E0B',
  silverMetal: '#CBD5E1',
  steelDark: '#52525B',
  anodizedSlate: '#2F3B4C',
  subframeSlate: '#2B3646',
  seamGroove: '#3E4C5E',
  rubberDark: '#1F242B',
  rubberTread: '#16191F',

  // Semantic category accents
  movementBlue: '#2563EB',
  movementLight: '#60A5FA',
  manipulatorOrange: '#EA580C',
  manipulatorLight: '#FDBA74',
  sensorViolet: '#7C3AED',
  sensorLight: '#C4B5FD',
  sensorCyan: '#22D3EE',
  ledGreen: '#10B981',
} as const;
