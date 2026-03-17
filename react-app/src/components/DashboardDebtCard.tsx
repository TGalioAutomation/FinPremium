import React, { useMemo } from 'react';
import type { BankAccount, AccountTotals } from '../services/api/accountService';
import { useI18n } from '../contexts/I18nContext';
import { isDebtAccountType } from '../lib/accounts';

interface DashboardDebtCardProps {
  readonly className?: string;
  readonly accounts: BankAccount[];
  readonly totals?: AccountTotals;
}

export const DashboardDebtCard: React.FC<DashboardDebtCardProps> = ({ className = '', accounts, totals }) => {
  const { t, formatCurrency, formatNumber } = useI18n();
  const suggestedPaymentRate = 0.05;

  const debtAccounts = useMemo(() => {
    return accounts
      .filter((account) => isDebtAccountType(account.account_type))
      .map((account) => ({
        ...account,
        debtAmount: Math.abs(Number(account.balance) || 0),
      }))
      .filter((account) => account.debtAmount > 0)
      .sort((left, right) => right.debtAmount - left.debtAmount)
      .slice(0, 2);
  }, [accounts]);

  const totalDebt = totals?.total_debt_used && totals.total_debt_used > 0
    ? totals.total_debt_used
    : totals?.total_credit_used && totals.total_credit_used > 0
    ? totals.total_credit_used
    : debtAccounts.reduce((sum, account) => sum + account.debtAmount, 0);

  const debtRatio = totals?.total_assets && totals.total_assets > 0
    ? (totalDebt / totals.total_assets) * 100
    : null;

  return (
    <div className={`bg-white dark:bg-slate-900 p-6 rounded-lg border border-slate-200 dark:border-slate-800 shadow-sm ${className}`}>
      <div className="mb-4">
        <h3 className="text-lg font-bold text-slate-900 dark:text-white">{t('dashboard.debt.title')}</h3>
        <p className="text-xs text-slate-500 dark:text-slate-400">{t('dashboard.debt.subtitle')}</p>
      </div>

        <div className="grid grid-cols-2 gap-3 mb-4">
        <div className="rounded-lg border border-slate-200 dark:border-slate-700 p-3">
          <p className="text-[11px] uppercase text-slate-500">{t('dashboard.debt.total')}</p>
          <p className="mt-1 text-sm font-bold text-rose-600">{formatCurrency(totalDebt)}</p>
        </div>
        <div className="rounded-lg border border-slate-200 dark:border-slate-700 p-3">
          <p className="text-[11px] uppercase text-slate-500">{t('dashboard.debt.ratio')}</p>
          <p className="mt-1 text-sm font-bold text-slate-900 dark:text-white">
            {debtRatio === null ? t('dashboard.debt.noRatio') : `${formatNumber(debtRatio, { maximumFractionDigits: 1 })}%`}
          </p>
        </div>
      </div>

      {debtAccounts.length === 0 ? (
        <div className="text-sm text-slate-500">{t('dashboard.debt.empty')}</div>
      ) : (
        <div className="space-y-3">
          {debtAccounts.map((account) => (
            <div key={account.id} className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <p className="text-sm font-semibold text-slate-900 dark:text-white truncate">{account.name}</p>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {t('dashboard.debt.interestRate')}: {formatNumber(account.interest_rate || 0, { maximumFractionDigits: 2 })}%
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {account.account_type === 'loan' && account.next_due_date
                    ? `${t('dashboard.debt.nextDueDate')}: ${account.next_due_date}`
                    : t('dashboard.debt.suggestedMin')}
                </p>
              </div>
              <div className="text-right">
                <p className="text-sm font-bold text-rose-600">{formatCurrency(account.debtAmount, account.currency)}</p>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {formatCurrency(
                    account.account_type === 'loan' && account.minimum_payment
                      ? account.minimum_payment
                      : account.debtAmount * suggestedPaymentRate,
                    account.currency,
                  )}
                </p>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default DashboardDebtCard;
