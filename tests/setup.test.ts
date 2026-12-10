import { beforeEach, describe, expect, it } from 'vitest';
import { DEFAULT_ARENA_DIMENSIONS } from '../src/arena';
import { DEFAULT_CAD_CONFIG } from '../src/cad';
import { DEFAULT_EDITOR_MODE } from '../src/editor';
import { CATEGORY_COLORS, ENGINE_MANIFEST } from '../src/engine';
import { DEFAULT_LOCALE, en, getTranslations, vi } from '../src/i18n';
import { useStudioStore } from '../src/store/studioStore';
import { DEFAULT_AUDIO_PREFERENCES } from '../src/utils';

describe('DuduCode Lab Phase 0 Foundation', () => {
  beforeEach(() => {
    useStudioStore.setState({
      locale: DEFAULT_LOCALE,
      soundEnabled: DEFAULT_AUDIO_PREFERENCES.soundEnabled,
      visualFirstMode: DEFAULT_AUDIO_PREFERENCES.visualFirstMode,
      activeWorkspace: 'cad',
      editorMode: DEFAULT_EDITOR_MODE,
      codeTheme: 'dark',
    });
  });

  it('enforces the Tactile STEM Studio fixed color system', () => {
    expect(DEFAULT_CAD_CONFIG.backgroundColor).toBe('#F6F8FC');
    expect(CATEGORY_COLORS).toEqual({
      movement: '#2563EB',
      manipulator: '#F97316',
      sensor: '#7C3AED',
      logic: '#D97706',
      teleop: '#16A34A',
    });
  });

  it('declares all pure TypeScript engine subsystems', () => {
    expect(ENGINE_MANIFEST.pureTypeScript).toBe(true);
    expect(ENGINE_MANIFEST.subsystems).toEqual([
      'lexer',
      'parser',
      'ast',
      'tick-vm',
      'pre-flight-checker',
      'ftc-java-transpiler',
      'physics-2d-raycast',
    ]);
  });

  it('defaults i18n to English and keeps EN/VI key parity', () => {
    expect(DEFAULT_LOCALE).toBe('en');
    expect(getTranslations().app.name).toBe('DuduCode Lab');
    expect(getTranslations('vi').accessibility.language).toBe('VI');
    expect(Object.keys(vi)).toEqual(Object.keys(en));
    expect(Object.keys(vi.categories)).toEqual(Object.keys(en.categories));
  });

  it('manages studio accessibility and workspace state via Zustand', () => {
    const store = useStudioStore.getState();
    expect(store.locale).toBe('en');
    expect(store.soundEnabled).toBe(true);
    expect(store.visualFirstMode).toBe(false);
    expect(store.codeTheme).toBe('dark');

    store.toggleLocale();
    store.toggleSound();
    store.toggleVisualFirstMode();
    store.setActiveWorkspace('arena');
    store.setEditorMode('python');
    store.toggleCodeTheme();

    const updated = useStudioStore.getState();
    expect(updated.locale).toBe('vi');
    expect(updated.soundEnabled).toBe(false);
    expect(updated.visualFirstMode).toBe(true);
    expect(updated.activeWorkspace).toBe('arena');
    expect(updated.editorMode).toBe('python');
    expect(updated.codeTheme).toBe('light');
  });

  it('exposes valid default Arena and CAD configuration', () => {
    expect(DEFAULT_ARENA_DIMENSIONS.widthMeters).toBeGreaterThan(0);
    expect(DEFAULT_ARENA_DIMENSIONS.heightMeters).toBeGreaterThan(0);
    expect(DEFAULT_CAD_CONFIG.showViewCube).toBe(true);
  });
});
