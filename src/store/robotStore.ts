import { create } from 'zustand';
import {
  CATEGORY_COLORS,
  computeRobotStats,
  PART_SLOTS,
  type ChassisId,
  type DrivetrainId,
  type ManipulatorId,
  type PartId,
  type PartSlot,
  type RobotConfig,
  type RobotStats,
  type SensorId,
} from '../engine';
import { playSynthCue } from '../utils/audioCue';
import { useStudioStore } from './studioStore';

/**
 * Minimal default CAD loadout so students start with a clean base robot
 * and explicitly mount manipulators & sensors from the Part Workbench.
 */
export const BASE_CAD_CONFIG: RobotConfig = {
  chassis: 'scout_frame',
  drivetrain: 'grip_wheels',
  manipulator: null,
  sensor: null,
};

export const SLOT_COLORS: Record<PartSlot, string> = {
  chassis: '#0F766E',
  drivetrain: CATEGORY_COLORS.movement,
  manipulator: '#EA580C',
  sensor: CATEGORY_COLORS.sensor,
};

export const SLOT_BEVELS: Record<PartSlot, string> = {
  chassis: '#115E59',
  drivetrain: '#1D4ED8',
  manipulator: '#C2410C',
  sensor: '#5B21B6',
};

export const SLOT_PASTELS: Record<
  PartSlot,
  { readonly bg: string; readonly border: string; readonly text: string }
> = {
  chassis: { bg: '#E6F7F5', border: '#5EEAD4', text: '#0F766E' },
  drivetrain: { bg: '#EFF6FF', border: '#93C5FD', text: '#1D4ED8' },
  manipulator: { bg: '#FFF7ED', border: '#FDBA74', text: '#C2410C' },
  sensor: { bg: '#F5F3FF', border: '#C4B5FD', text: '#6D28D9' },
};

export interface SnapEvent {
  readonly seq: number;
  readonly slot: PartSlot | 'all';
  readonly color: string;
  readonly partId: PartId | null;
}

function triggerHardwareFeedback(kind: 'snap' | 'preset', color: string): void {
  const { soundEnabled, visualFirstMode, emitVisualCue } = useStudioStore.getState();
  // Always emit subtle visual snap cues when sound is muted or Visual-First is active
  const showVisual = visualFirstMode || !soundEnabled;
  playSynthCue(kind, soundEnabled, showVisual);
  emitVisualCue(color);
}

export interface RobotState {
  config: RobotConfig;
  stats: RobotStats;
  slotVersions: Record<PartSlot, number>;
  lastSnapEvent: SnapEvent | null;
  setChassis: (id: ChassisId) => void;
  setDrivetrain: (id: DrivetrainId) => void;
  setManipulator: (id: ManipulatorId | null) => void;
  setSensor: (id: SensorId | null) => void;
  setPart: (slot: PartSlot, partId: PartId | null) => void;
  resetBuild: () => void;
}

export const useRobotStore = create<RobotState>((set, get) => ({
  config: BASE_CAD_CONFIG,
  stats: computeRobotStats(BASE_CAD_CONFIG),
  slotVersions: { chassis: 0, drivetrain: 0, manipulator: 0, sensor: 0 },
  lastSnapEvent: null,

  setChassis: (id) => get().setPart('chassis', id),
  setDrivetrain: (id) => get().setPart('drivetrain', id),
  setManipulator: (id) => get().setPart('manipulator', id),
  setSensor: (id) => get().setPart('sensor', id),

  setPart: (slot, partId) => {
    const state = get();
    if ((slot === 'chassis' || slot === 'drivetrain') && partId === null) {
      return;
    }
    if (state.config[slot] === partId) {
      return;
    }

    const nextConfig: RobotConfig = {
      ...state.config,
      [slot]: partId,
    } as RobotConfig;

    const color = SLOT_COLORS[slot];
    const nextSeq = (state.lastSnapEvent?.seq ?? 0) + 1;

    set({
      config: nextConfig,
      stats: computeRobotStats(nextConfig),
      slotVersions: {
        ...state.slotVersions,
        [slot]: state.slotVersions[slot] + 1,
      },
      lastSnapEvent: {
        seq: nextSeq,
        slot,
        color,
        partId,
      },
    });

    triggerHardwareFeedback('snap', color);
  },

  resetBuild: () => {
    const state = get();
    const nextConfig = { ...BASE_CAD_CONFIG };
    const nextVersions = { ...state.slotVersions };
    let anyChanged = false;

    for (const slot of PART_SLOTS) {
      if (state.config[slot] !== nextConfig[slot]) {
        nextVersions[slot] += 1;
        anyChanged = true;
      }
    }

    if (!anyChanged) {
      for (const slot of PART_SLOTS) {
        nextVersions[slot] += 1;
      }
    }

    const nextSeq = (state.lastSnapEvent?.seq ?? 0) + 1;
    const accentColor = '#0F766E';

    set({
      config: nextConfig,
      stats: computeRobotStats(nextConfig),
      slotVersions: nextVersions,
      lastSnapEvent: {
        seq: nextSeq,
        slot: 'all',
        color: accentColor,
        partId: null,
      },
    });

    triggerHardwareFeedback('preset', accentColor);
  },
}));
