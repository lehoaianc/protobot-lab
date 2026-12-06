import { beforeEach, describe, expect, it } from 'vitest';
import {
  CHASSIS_ANCHORS,
  computeColorSensorHeadOffset,
  PART_PREVIEW_TRANSFORMS,
} from '../../src/cad';
import { PART_CATALOG, type ManipulatorId, type PartId } from '../../src/engine';
import { DEFAULT_LOCALE, en, vi } from '../../src/i18n';
import {
  BASE_CAD_CONFIG,
  SLOT_COLORS,
  useRobotStore,
} from '../../src/store/robotStore';
import { useStudioStore } from '../../src/store/studioStore';

describe('Phase 3 Robot Blueprint Store & CAD Catalog', () => {
  beforeEach(() => {
    useStudioStore.setState({
      locale: DEFAULT_LOCALE,
      soundEnabled: true,
      visualFirstMode: false,
      activeWorkspace: 'cad',
      visualCueSeq: 0,
      visualCueColor: '#7C3AED',
    });
    useRobotStore.setState({
      config: BASE_CAD_CONFIG,
      stats: useRobotStore.getState().stats,
      slotVersions: { chassis: 0, drivetrain: 0, manipulator: 0, sensor: 0 },
      lastSnapEvent: null,
    });
    useRobotStore.getState().resetBuild();
    useRobotStore.setState({
      slotVersions: { chassis: 0, drivetrain: 0, manipulator: 0, sensor: 0 },
      lastSnapEvent: null,
    });
  });

  it('initializes with minimal base robot loadout (no manipulator, no sensor)', () => {
    const state = useRobotStore.getState();
    expect(state.config).toEqual(BASE_CAD_CONFIG);
    expect(state.config.chassis).toBe('scout_frame');
    expect(state.config.drivetrain).toBe('grip_wheels');
    expect(state.config.manipulator).toBeNull();
    expect(state.config.sensor).toBeNull();
    expect(state.stats.holonomic).toBe(false);
    expect(state.stats.unlockedAPIs).toEqual(['wheels.drive', 'wheels.turn']);
  });

  it('unlocks wheels.strafe() immediately when Mecanum Wheels are mounted', () => {
    useRobotStore.getState().setDrivetrain('mecanum_wheels');
    const state = useRobotStore.getState();

    expect(state.config.drivetrain).toBe('mecanum_wheels');
    expect(state.stats.holonomic).toBe(true);
    expect(state.stats.unlockedAPIs).toContain('wheels.strafe');
    expect(state.slotVersions).toEqual({
      chassis: 0,
      drivetrain: 1,
      manipulator: 0,
      sensor: 0,
    });
    expect(state.lastSnapEvent).toMatchObject({
      slot: 'drivetrain',
      color: SLOT_COLORS.drivetrain,
      partId: 'mecanum_wheels',
    });
  });

  it('updates stats and APIs when mounting Titan Frame, Precision Claw, Dozer Plow, and Sensors', () => {
    const store = useRobotStore.getState();
    store.setChassis('titan_frame');
    store.setManipulator('precision_claw');
    store.setSensor('dual_array');

    let updated = useRobotStore.getState();
    expect(updated.stats.pushPower).toBe(2);
    expect(updated.stats.unlockedAPIs).toEqual([
      'wheels.drive',
      'wheels.turn',
      'tool.grab',
      'tool.release',
      'tool.toggle',
      'sensor.distance',
      'sensor.color',
    ]);

    store.setManipulator('dozer_plow');
    store.setSensor(null);
    updated = useRobotStore.getState();
    expect(updated.stats.pushPower).toBe(3);
    expect(updated.stats.unlockedAPIs).toEqual(['wheels.drive', 'wheels.turn']);
    expect(updated.config.sensor).toBeNull();
  });

  it('ignores redundant part selections and prevents nullifying required slots', () => {
    const store = useRobotStore.getState();
    store.setPart('chassis', 'scout_frame');
    store.setPart('chassis', null);
    store.setPart('drivetrain', null);

    const state = useRobotStore.getState();
    expect(state.config.chassis).toBe('scout_frame');
    expect(state.config.drivetrain).toBe('grip_wheels');
    expect(state.slotVersions).toEqual({
      chassis: 0,
      drivetrain: 0,
      manipulator: 0,
      sensor: 0,
    });
    expect(state.lastSnapEvent).toBeNull();
  });

  it('resets customized builds cleanly back to the minimal base robot', () => {
    const store = useRobotStore.getState();
    store.setChassis('titan_frame');
    store.setDrivetrain('tank_treads');
    store.setManipulator('roller_intake');
    store.setSensor('color_optical');

    expect(useRobotStore.getState().stats.traction).toBe(1);
    expect(useRobotStore.getState().stats.unlockedAPIs).toContain('tool.intake_on');
    expect(useRobotStore.getState().stats.unlockedAPIs).toContain('sensor.color');

    store.resetBuild();
    const reset = useRobotStore.getState();
    expect(reset.config).toEqual(BASE_CAD_CONFIG);
    expect(reset.stats.unlockedAPIs).toEqual(['wheels.drive', 'wheels.turn']);
    expect(reset.lastSnapEvent).toMatchObject({ slot: 'all', partId: null });
  });

  it('emits subtle studio visual pulse cues when swapping parts regardless of sound state', () => {
    useStudioStore.setState({ soundEnabled: false, visualFirstMode: false, visualCueSeq: 0 });
    useRobotStore.getState().setSensor('dual_array');

    const studio = useStudioStore.getState();
    expect(studio.visualCueSeq).toBe(1);
    expect(studio.visualCueColor).toBe(SLOT_COLORS.sensor);
  });

  it('maintains EN/VI key parity, covers all 11 parts with pros/cons, omits battery/sparkles, and avoids raw jargon', () => {
    expect(Object.keys(vi.cad)).toEqual(Object.keys(en.cad));
    expect(Object.keys(vi.cad.slots)).toEqual(Object.keys(en.cad.slots));
    expect(Object.keys(vi.cad.camera)).toEqual(Object.keys(en.cad.camera));
    expect(Object.keys(vi.cad.summary)).toEqual(Object.keys(en.cad.summary));
    expect(Object.keys(vi.cad.summary.toolModes)).toEqual(
      Object.keys(en.cad.summary.toolModes)
    );
    expect(Object.keys(vi.cad.summary.sensorModes)).toEqual(
      Object.keys(en.cad.summary.sensorModes)
    );

    expect('battery' in en.cad.summary).toBe(false);
    expect('batteryTiers' in en.cad.summary).toBe(false);
    expect('battery' in vi.cad.summary).toBe(false);
    expect('batteryTiers' in vi.cad.summary).toBe(false);

    const allPartIds = Object.keys(PART_CATALOG) as PartId[];
    expect(allPartIds).toHaveLength(11);
    expect(Object.keys(en.cad.partCards).sort()).toEqual([...allPartIds].sort());
    expect(Object.keys(vi.cad.partCards).sort()).toEqual([...allPartIds].sort());

    const jargonPattern = /\b(RPM|N·m|Hz|I2C|mm|Ø)\b/i;
    for (const partId of allPartIds) {
      const enCard = en.cad.partCards[partId];
      const viCard = vi.cad.partCards[partId];
      expect(enCard.subtitle.trim().length).toBeGreaterThan(0);
      expect(viCard.subtitle.trim().length).toBeGreaterThan(0);
      expect(enCard.pro.trim().length).toBeGreaterThan(0);
      expect(enCard.con.trim().length).toBeGreaterThan(0);
      expect(viCard.pro.trim().length).toBeGreaterThan(0);
      expect(viCard.con.trim().length).toBeGreaterThan(0);
      for (const text of [
        enCard.subtitle,
        enCard.pro,
        enCard.con,
        viCard.subtitle,
        viCard.pro,
        viCard.con,
      ]) {
        expect(text).not.toMatch(jargonPattern);
      }
    }

    const enText = JSON.stringify(en.cad);
    const viText = JSON.stringify(vi.cad);
    expect(enText).not.toContain('✨');
    expect(viText).not.toContain('✨');
    expect(viText).not.toContain('từ tính');
    expect(viText).not.toContain('Sa bàn');
  });

  it('defines non-clipping chassis mount anchors with Titan larger than Scout', () => {
    const scout = CHASSIS_ANCHORS.scout_frame;
    const titan = CHASSIS_ANCHORS.titan_frame;

    expect(titan.bodyW).toBeGreaterThan(scout.bodyW);
    expect(titan.bodyL).toBeGreaterThan(scout.bodyL);
    expect(scout.wheelX).toBeGreaterThan(scout.bodyW / 2);
    expect(titan.wheelX).toBeGreaterThan(titan.bodyW / 2);
  });

  it('uses the vibrant tactile slot palette and defines 3D preview transforms for all 11 parts', () => {
    expect(SLOT_COLORS).toEqual({
      chassis: '#0F766E',
      drivetrain: '#2563EB',
      manipulator: '#EA580C',
      sensor: '#7C3AED',
    });

    const allPartIds = Object.keys(PART_CATALOG) as PartId[];
    expect(Object.keys(PART_PREVIEW_TRANSFORMS).sort()).toEqual([...allPartIds].sort());
    for (const partId of allPartIds) {
      expect(PART_PREVIEW_TRANSFORMS[partId].scale).toBeGreaterThan(0);
    }
  });

  it('uses simplified EN/VI sensor names and adaptive cantilever offsets clearing every manipulator', () => {
    expect(en.engine.parts.ultrasonic).toBe('Distance Sensor');
    expect(en.engine.parts.color_optical).toBe('Color Sensor');
    expect(en.engine.parts.dual_array).toBe('Dual Sensor');
    expect(vi.engine.parts.ultrasonic).toBe('Cảm biến khoảng cách');
    expect(vi.engine.parts.color_optical).toBe('Cảm biến màu');
    expect(vi.engine.parts.dual_array).toBe('Cảm biến kép');

    const manipulators: readonly (ManipulatorId | null)[] = [
      null,
      'precision_claw',
      'roller_intake',
      'dozer_plow',
    ];
    for (const chassisKey of ['scout_frame', 'titan_frame'] as const) {
      const anchors = CHASSIS_ANCHORS[chassisKey];
      // Sensor deck seat sits flush atop top deck without dipping inside chassis
      expect(anchors.sensorY).toBeGreaterThan(anchors.chassisY + anchors.bodyH / 2);

      for (const manip of manipulators) {
        const offset = computeColorSensorHeadOffset(anchors, manip);
        const worldZ = anchors.sensorZ + offset.z;
        // Optical head extends forward cleanly past the chassis front face
        expect(worldZ).toBeGreaterThan(anchors.bodyL / 2 + 0.1);
        if (manip === 'dozer_plow') {
          expect(offset.y).toBeGreaterThan(0);
          expect(worldZ).toBeGreaterThan(anchors.frontZ + 0.35);
        }
      }
    }
  });
});
