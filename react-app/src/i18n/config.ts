export type Language = 'en' | 'vi';

export const APP_LANGUAGE_STORAGE_KEY = 'app_language';
export const DEFAULT_LANGUAGE: Language = 'en';
export const SUPPORTED_LANGUAGES: readonly Language[] = ['en', 'vi'];

export const resolveLanguageFromValue = (value?: string | null): Language | undefined => {
  if (value === 'en' || value === 'vi') {
    return value;
  }
  return undefined;
};

export const getLocaleForLanguage = (language: Language): string => {
  if (language === 'vi') {
    return 'vi-VN';
  }
  return 'en-US';
};
