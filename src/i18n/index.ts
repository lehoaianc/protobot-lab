import { en, type TranslationDictionary } from './en';
import { vi } from './vi';

export type Locale = 'en' | 'vi';

export const DEFAULT_LOCALE: Locale = 'en';

export const translations: Record<Locale, TranslationDictionary> = {
  en,
  vi,
};

export function getTranslations(locale: Locale = DEFAULT_LOCALE): TranslationDictionary {
  return translations[locale] ?? en;
}

export { en, vi };
export type { TranslationDictionary };
