export const DEBT_ACCOUNT_TYPES = ['credit', 'loan'] as const;

const normalizeDebtLabel = (value?: string | null) => {
  return (value || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();
};

export const isDebtAccountType = (value?: string | null) => {
  return Boolean(value && DEBT_ACCOUNT_TYPES.includes(value as (typeof DEBT_ACCOUNT_TYPES)[number]));
};

export const isDebtLabel = (value?: string | null) => {
  const normalized = normalizeDebtLabel(value);
  return normalized.includes('tra no')
    || normalized.includes('tra gop')
    || normalized.includes('debt repayment')
    || normalized.includes('loan repayment');
};
