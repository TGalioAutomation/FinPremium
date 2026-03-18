import React, { createContext, useCallback, useContext, useMemo, useState, useEffect } from 'react';
import type { ReactNode } from 'react';
import { USER_PROFILE_UPDATED_EVENT, USER_STORAGE_KEY } from '../services/api/storage';
import { DEFAULT_CURRENCY, getCurrencyFractionDigits, resolveCurrencyCode } from '../lib/currency';
import {
  APP_LANGUAGE_STORAGE_KEY,
  DEFAULT_LANGUAGE,
  getLocaleForLanguage,
  resolveLanguageFromValue,
  SUPPORTED_LANGUAGES,
  type Language,
} from '../i18n/config';
import { TRANSLATIONS } from '../i18n/translations';

type TranslationParams = Record<string, string | number | boolean | null | undefined>;

interface I18nContextType {
  language: Language;
  locale: string;
  currency: string;
  setLanguage: (language: Language) => void;
  setCurrency: (currency: string) => void;
  availableLanguages: readonly Language[];
  t: (key: string, params?: TranslationParams) => string;
  formatCurrency: (value: number | string | null | undefined, currency?: string) => string;
  formatDate: (value: Date | string | number | null | undefined, options?: Intl.DateTimeFormatOptions) => string;
  formatDateTime: (value: Date | string | number | null | undefined, options?: Intl.DateTimeFormatOptions) => string;
  formatNumber: (value: number | string | null | undefined, options?: Intl.NumberFormatOptions) => string;
}

const I18nContext = createContext<I18nContextType | undefined>(undefined);

const INTERPOLATION_REGEX = /\{\{\s*([\w.-]+)\s*\}\}/g;

const getStoredUserLanguage = (): Language | undefined => {
  if (typeof window === 'undefined') {
    return undefined;
  }

  const rawUser = window.localStorage.getItem(USER_STORAGE_KEY);
  if (!rawUser) {
    return undefined;
  }

  try {
    const parsed = JSON.parse(rawUser) as { language?: string };
    return resolveLanguageFromValue(parsed.language);
  } catch {
    return undefined;
  }
};

const getStoredUserCurrency = (): string | undefined => {
  if (typeof window === 'undefined') {
    return undefined;
  }

  const rawUser = window.localStorage.getItem(USER_STORAGE_KEY);
  if (!rawUser) {
    return undefined;
  }

  try {
    const parsed = JSON.parse(rawUser) as { currency?: string };
    return resolveCurrencyCode(parsed.currency, DEFAULT_CURRENCY);
  } catch {
    return undefined;
  }
};

const getBrowserLanguage = (): Language | undefined => {
  if (typeof window === 'undefined') {
    return undefined;
  }

  const browserLanguage = window.navigator.language?.toLowerCase();
  if (browserLanguage.startsWith('vi')) {
    return 'vi';
  }
  if (browserLanguage.startsWith('en')) {
    return 'en';
  }
  return undefined;
};

const getInitialLanguage = (): Language => {
  if (typeof window === 'undefined') {
    return DEFAULT_LANGUAGE;
  }

  const storedLanguage = resolveLanguageFromValue(window.localStorage.getItem(APP_LANGUAGE_STORAGE_KEY));
  if (storedLanguage) {
    return storedLanguage;
  }

  const userLanguage = getStoredUserLanguage();
  if (userLanguage) {
    return userLanguage;
  }

  return getBrowserLanguage() || DEFAULT_LANGUAGE;
};

const getInitialCurrency = (): string => {
  if (typeof window === 'undefined') {
    return DEFAULT_CURRENCY;
  }
  return getStoredUserCurrency() || DEFAULT_CURRENCY;
};

const interpolate = (template: string, params?: TranslationParams): string => {
  if (!params) {
    return template;
  }

  return template.replace(INTERPOLATION_REGEX, (_, rawKey: string) => {
    const value = params[rawKey];
    if (value === undefined || value === null) {
      return '';
    }
    return String(value);
  });
};

const toNumericValue = (value: number | string | null | undefined): number | null => {
  if (value === null || value === undefined || value === '') {
    return null;
  }

  const parsed = typeof value === 'number' ? value : Number(value);
  if (Number.isNaN(parsed)) {
    return null;
  }

  return parsed;
};

export const I18nProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [language, setLanguageState] = useState<Language>(getInitialLanguage);
  const [currency, setCurrencyState] = useState<string>(getInitialCurrency);

  useEffect(() => {
    if (typeof window === 'undefined') {
      return;
    }

    window.localStorage.setItem(APP_LANGUAGE_STORAGE_KEY, language);
    document.documentElement.lang = language;
  }, [language]);

  const setLanguage = useCallback((nextLanguage: Language) => {
    setLanguageState(nextLanguage);
  }, []);

  const setCurrency = useCallback((nextCurrency: string) => {
    setCurrencyState(resolveCurrencyCode(nextCurrency, DEFAULT_CURRENCY));
  }, []);

  const locale = useMemo(() => getLocaleForLanguage(language), [language]);

  useEffect(() => {
    if (typeof window === 'undefined') {
      return;
    }

    const handler = (event: Event) => {
      const detail = (event as CustomEvent<{ language?: string; currency?: string }>).detail;

      const nextCurrency = resolveCurrencyCode(detail?.currency, getStoredUserCurrency() || currency || DEFAULT_CURRENCY);
      setCurrencyState((current) => (current === nextCurrency ? current : nextCurrency));

      const resolvedLanguage = resolveLanguageFromValue(detail?.language) || getStoredUserLanguage();
      if (resolvedLanguage && resolvedLanguage !== language) {
        setLanguageState(resolvedLanguage);
      }
    };

    window.addEventListener(USER_PROFILE_UPDATED_EVENT, handler as EventListener);
    return () => window.removeEventListener(USER_PROFILE_UPDATED_EVENT, handler as EventListener);
  }, [currency, language]);

  const t = useCallback((key: string, params?: TranslationParams) => {
    const localized = TRANSLATIONS[language][key] ?? TRANSLATIONS.en[key] ?? key;
    return interpolate(localized, params);
  }, [language]);

  const formatCurrency = useCallback((value: number | string | null | undefined, explicitCurrency?: string) => {
    const amount = toNumericValue(value);
    const resolvedCurrency = resolveCurrencyCode(explicitCurrency, currency || DEFAULT_CURRENCY);
    const fractionDigits = getCurrencyFractionDigits(resolvedCurrency);

    const options: Intl.NumberFormatOptions = {
      style: 'currency',
      currency: resolvedCurrency,
      minimumFractionDigits: fractionDigits,
      maximumFractionDigits: fractionDigits,
    };

    const numericAmount = amount === null ? 0 : amount;

    try {
      return new Intl.NumberFormat(locale, options).format(numericAmount);
    } catch {
      return new Intl.NumberFormat(locale, {
        ...options,
        currency: DEFAULT_CURRENCY,
      }).format(numericAmount);
    }
  }, [currency, locale]);

  const formatDate = useCallback((value: Date | string | number | null | undefined, options?: Intl.DateTimeFormatOptions) => {
    if (value === null || value === undefined || value === '') {
      return '--';
    }

    const date = value instanceof Date ? value : new Date(value);
    if (Number.isNaN(date.getTime())) {
      return '--';
    }

    return new Intl.DateTimeFormat(locale, options || { year: 'numeric', month: 'short', day: 'numeric' }).format(date);
  }, [locale]);

  const formatDateTime = useCallback((value: Date | string | number | null | undefined, options?: Intl.DateTimeFormatOptions) => {
    if (value === null || value === undefined || value === '') {
      return '--';
    }

    const date = value instanceof Date ? value : new Date(value);
    if (Number.isNaN(date.getTime())) {
      return '--';
    }

    return new Intl.DateTimeFormat(
      locale,
      options || {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      },
    ).format(date);
  }, [locale]);

  const formatNumber = useCallback((value: number | string | null | undefined, options?: Intl.NumberFormatOptions) => {
    const numberValue = toNumericValue(value);
    if (numberValue === null) {
      return '0';
    }

    return new Intl.NumberFormat(locale, options).format(numberValue);
  }, [locale]);

  const contextValue = useMemo<I18nContextType>(() => ({
    language,
    locale,
    currency,
    setLanguage,
    setCurrency,
    availableLanguages: SUPPORTED_LANGUAGES,
    t,
    formatCurrency,
    formatDate,
    formatDateTime,
    formatNumber,
  }), [language, locale, currency, setLanguage, setCurrency, t, formatCurrency, formatDate, formatDateTime, formatNumber]);

  return <I18nContext.Provider value={contextValue}>{children}</I18nContext.Provider>;
};

// eslint-disable-next-line react-refresh/only-export-components
export const useI18n = (): I18nContextType => {
  const context = useContext(I18nContext);
  if (!context) {
    throw new Error('useI18n must be used within I18nProvider');
  }
  return context;
};
