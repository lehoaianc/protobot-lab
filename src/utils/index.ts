export interface AudioPreferences {
  readonly soundEnabled: boolean;
  readonly visualFirstMode: boolean;
}

export const DEFAULT_AUDIO_PREFERENCES: AudioPreferences = {
  soundEnabled: true,
  visualFirstMode: false,
} as const;

export const AUTOSAVE_STORAGE_KEY = 'protobot-lab:blueprint:v1';
export const URL_BLUEPRINT_PARAM = 'bot';
