import { create } from 'zustand';
import { DEFAULT_LOCALE, type Locale } from '../i18n';
import { DEFAULT_EDITOR_MODE, type EditorMode } from '../editor';
import { DEFAULT_AUDIO_PREFERENCES } from '../utils';

export type StudioWorkspace = 'cad' | 'arena';

export interface StudioState {
  locale: Locale;
  soundEnabled: boolean;
  visualFirstMode: boolean;
  activeWorkspace: StudioWorkspace;
  editorMode: EditorMode;
  setLocale: (locale: Locale) => void;
  toggleLocale: () => void;
  toggleSound: () => void;
  toggleVisualFirstMode: () => void;
  setActiveWorkspace: (workspace: StudioWorkspace) => void;
  setEditorMode: (mode: EditorMode) => void;
}

export const useStudioStore = create<StudioState>((set) => ({
  locale: DEFAULT_LOCALE,
  soundEnabled: DEFAULT_AUDIO_PREFERENCES.soundEnabled,
  visualFirstMode: DEFAULT_AUDIO_PREFERENCES.visualFirstMode,
  activeWorkspace: 'cad',
  editorMode: DEFAULT_EDITOR_MODE,
  setLocale: (locale) => set({ locale }),
  toggleLocale: () =>
    set((state) => ({ locale: state.locale === 'en' ? 'vi' : 'en' })),
  toggleSound: () => set((state) => ({ soundEnabled: !state.soundEnabled })),
  toggleVisualFirstMode: () =>
    set((state) => ({ visualFirstMode: !state.visualFirstMode })),
  setActiveWorkspace: (activeWorkspace) => set({ activeWorkspace }),
  setEditorMode: (editorMode) => set({ editorMode }),
}));
