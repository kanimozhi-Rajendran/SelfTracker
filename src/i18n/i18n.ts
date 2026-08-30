// Simple key-based translation system for LifeOS
// Supports English (en) and Tamil (ta)

import en from './en.json';
import ta from './ta.json';

export type Language = 'en' | 'ta';

const dictionaries: Record<Language, typeof en> = { en, ta };

/**
 * Get a nested translation value by dot-separated key path.
 * e.g. t('dashboard.greeting_morning', lang) => "காலை வணக்கம்"
 * Supports simple {placeholder} interpolation via the params argument.
 */
export function t(
  key: string,
  lang: Language = 'en',
  params?: Record<string, string | number>
): string {
  const dict = dictionaries[lang] ?? dictionaries['en'];
  const parts = key.split('.');

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  let value: any = dict;
  for (const part of parts) {
    if (value && typeof value === 'object' && part in value) {
      value = value[part];
    } else {
      // Fall back to English
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      let fallback: any = dictionaries['en'];
      for (const p of parts) {
        if (fallback && typeof fallback === 'object' && p in fallback) {
          fallback = fallback[p];
        } else {
          return key;
        }
      }
      value = fallback;
      break;
    }
  }

  if (typeof value !== 'string') return key;

  if (params) {
    return value.replace(/\{(\w+)\}/g, (_, k) =>
      k in params ? String(params[k]) : `{${k}}`
    );
  }
  return value;
}

/** Get Language from stored string value (e.g. 'Tamil' → 'ta') */
export function getStoredLanguage(onboardingLanguage?: string): Language {
  if (onboardingLanguage === 'Tamil' || onboardingLanguage === 'ta') return 'ta';
  return 'en';
}

/** Convert Language code → stored string value for OnboardingData.personal.language */
export function languageToStoredValue(lang: Language): string {
  return lang === 'ta' ? 'Tamil' : 'English';
}
