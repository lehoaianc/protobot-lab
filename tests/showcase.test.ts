import { describe, expect, it } from 'vitest';
import { CATEGORY_COLORS } from '../src/engine';
import { en, vi } from '../src/i18n';
import {
  APPROVED_DESIGN_ID,
  CATEGORY_BEVELS,
  CATEGORY_PASTELS,
  DESIGN_OPTION_ORDER,
  DESIGN_THEMES,
  SAMPLE_PARTS,
  SAMPLE_PYTHON_BLOCKS,
  SIM_SPEEDS,
} from '../src/showcase/themeConfigs';

describe('Phase 1 Approved Direction (MakeCode Arcade)', () => {
  it('locks in Option B (toybox / MakeCode Arcade) with Vietnamese-safe Quicksand font', () => {
    expect(APPROVED_DESIGN_ID).toBe('toybox');
    expect(DESIGN_THEMES.toybox.fontLabel).toContain('Quicksand');
    expect(DESIGN_THEMES.toybox.paletteSwatches).toEqual([
      '#0F766E',
      '#F4EFE6',
      '#E3F4F0',
      '#F97316',
      '#163038',
    ]);
    expect(DESIGN_THEMES.toybox.useSemanticPartBorder).toBe(true);
  });

  it('provides dynamic category colors, pastels, and bevels for all 5 categories', () => {
    const expectedKeys = Object.keys(CATEGORY_COLORS);
    expect(Object.keys(CATEGORY_PASTELS)).toEqual(expectedKeys);
    expect(Object.keys(CATEGORY_BEVELS)).toEqual(expectedKeys);

    const blockCategories = new Set(SAMPLE_PYTHON_BLOCKS.map((b) => b.category));
    expect(blockCategories).toEqual(new Set(expectedKeys));
  });

  it('uses full untruncated tab labels and kid-friendly badges without technical jargon', () => {
    expect(vi.showcase.parts.mecanum.tabLabel).toBe('Bánh xe');
    expect(vi.showcase.parts.claw.tabLabel).toBe('Tay gắp');
    expect(vi.showcase.parts.lidar.tabLabel).toBe('Cảm biến');

    const jargonPattern = /\b(RPM|N·m|Hz|I2C|mm|Ø)\b/i;
    for (const part of SAMPLE_PARTS) {
      const enPart = en.showcase.parts[part.id];
      const viPart = vi.showcase.parts[part.id];
      expect(enPart.specs.length).toBeGreaterThanOrEqual(1);
      expect(enPart.specs.length).toBeLessThanOrEqual(2);
      expect(viPart.specs.length).toBeGreaterThanOrEqual(1);
      expect(viPart.specs.length).toBeLessThanOrEqual(2);

      for (const badge of [...enPart.specs, ...viPart.specs]) {
        expect(badge).not.toMatch(jargonPattern);
      }
    }
    expect(SIM_SPEEDS).toEqual([0.5, 1, 2]);
  });

  it('uses natural Vietnamese STEM robotics terminology', () => {
    expect(vi.nav.cad).toBe('Xưởng Thiết Kế 3D');
    expect(vi.nav.arena).toBe('Sân Mô Phỏng 2D');
    expect(vi.accessibility.visualFirstOn).toBe('Hỗ trợ thị giác');
    expect(vi.showcase.sectionCode).toBe('Khối Lệnh Python');
    expect(vi.showcase.sectionSim).toBe('Điều Khiển Mô Phỏng');
    expect(vi.showcase.tickLabel).toBe('Nhịp chạy');
    expect(vi.showcase.lineLabel).toBe('Dòng code');

    const viSnapshot = JSON.stringify({ nav: vi.nav, showcase: vi.showcase });
    expect(viSnapshot).not.toContain('từ tính');
    expect(viSnapshot).not.toContain('Sa bàn');
  });

  it('maintains EN/VI key parity across showcase, options, and parts', () => {
    expect(Object.keys(vi.showcase)).toEqual(Object.keys(en.showcase));
    expect(Object.keys(vi.showcase.options)).toEqual(
      Object.keys(en.showcase.options)
    );
    for (const key of DESIGN_OPTION_ORDER) {
      expect(Object.keys(vi.showcase.options[key])).toEqual(
        Object.keys(en.showcase.options[key])
      );
    }
    expect(Object.keys(vi.showcase.parts)).toEqual(
      Object.keys(en.showcase.parts)
    );
    for (const part of SAMPLE_PARTS) {
      expect(Object.keys(vi.showcase.parts[part.id])).toEqual(
        Object.keys(en.showcase.parts[part.id])
      );
    }
  });
});
