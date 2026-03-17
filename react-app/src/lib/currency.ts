export interface CurrencyOption {
  code: string;
  label: string;
}

export const DEFAULT_CURRENCY = 'USD';

export const SUPPORTED_CURRENCIES: readonly CurrencyOption[] = [
  { code: 'USD', label: 'US Dollar' },
  { code: 'EUR', label: 'Euro' },
  { code: 'GBP', label: 'British Pound' },
  { code: 'JPY', label: 'Japanese Yen' },
  { code: 'AUD', label: 'Australian Dollar' },
  { code: 'CAD', label: 'Canadian Dollar' },
  { code: 'CHF', label: 'Swiss Franc' },
  { code: 'CNY', label: 'Chinese Yuan' },
  { code: 'HKD', label: 'Hong Kong Dollar' },
  { code: 'SGD', label: 'Singapore Dollar' },
  { code: 'VND', label: 'Vietnamese Dong' },
  { code: 'THB', label: 'Thai Baht' },
  { code: 'IDR', label: 'Indonesian Rupiah' },
  { code: 'MYR', label: 'Malaysian Ringgit' },
  { code: 'PHP', label: 'Philippine Peso' },
  { code: 'KRW', label: 'South Korean Won' },
  { code: 'INR', label: 'Indian Rupee' },
  { code: 'NZD', label: 'New Zealand Dollar' },
  { code: 'SEK', label: 'Swedish Krona' },
  { code: 'NOK', label: 'Norwegian Krone' },
  { code: 'DKK', label: 'Danish Krone' },
  { code: 'PLN', label: 'Polish Zloty' },
  { code: 'CZK', label: 'Czech Koruna' },
  { code: 'HUF', label: 'Hungarian Forint' },
  { code: 'TRY', label: 'Turkish Lira' },
  { code: 'BRL', label: 'Brazilian Real' },
  { code: 'MXN', label: 'Mexican Peso' },
  { code: 'ZAR', label: 'South African Rand' },
  { code: 'AED', label: 'UAE Dirham' },
  { code: 'SAR', label: 'Saudi Riyal' },
];

const SUPPORTED_CURRENCY_CODES = new Set(SUPPORTED_CURRENCIES.map((currency) => currency.code));
const ZERO_DECIMAL_CURRENCIES = new Set(['VND']);

const normalizeCurrencyCode = (value: string | null | undefined): string => {
  return (value || '').trim().toUpperCase();
};

export const resolveCurrencyCode = (
  value: string | null | undefined,
  fallback: string = DEFAULT_CURRENCY,
): string => {
  const normalized = normalizeCurrencyCode(value);
  if (SUPPORTED_CURRENCY_CODES.has(normalized)) {
    return normalized;
  }

  const normalizedFallback = normalizeCurrencyCode(fallback);
  if (SUPPORTED_CURRENCY_CODES.has(normalizedFallback)) {
    return normalizedFallback;
  }

  return DEFAULT_CURRENCY;
};

export const getCurrencyFractionDigits = (value: string | null | undefined): number => {
  const currencyCode = resolveCurrencyCode(value);
  return ZERO_DECIMAL_CURRENCIES.has(currencyCode) ? 0 : 2;
};
