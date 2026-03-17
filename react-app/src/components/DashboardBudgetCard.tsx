import React, { useMemo } from 'react';
import { useI18n } from '../contexts/I18nContext';
import { useBudgets } from '../hooks/api/useBudgets';
import { isDebtLabel } from '../lib/accounts';

interface DashboardBudgetCardProps {
  readonly className?: string;
}

export const DashboardBudgetCard: React.FC<DashboardBudgetCardProps> = ({ className = '' }) => {
  const { t, formatCurrency } = useI18n();
  const { budgets, isLoading, isError, error } = useBudgets({ scope: 'current' });
  const visibleBudgets = useMemo(
    () => budgets.filter((row) => !isDebtLabel(row.category_name || row.name)),
    [budgets],
  );

  const totals = useMemo(() => {
    const totalBudget = visibleBudgets.reduce((acc, row) => acc + Number(row.amount || 0), 0);
    const totalSpent = visibleBudgets.reduce((acc, row) => acc + Number(row.spent || 0), 0);
    const remaining = Math.max(totalBudget - totalSpent, 0);
    const percentUsed = totalBudget > 0 ? Math.min((totalSpent / totalBudget) * 100, 100) : 0;
    return { totalBudget, totalSpent, remaining, percentUsed };
  }, [visibleBudgets]);

  return (
    <div className={`bg-white dark:bg-slate-900 p-6 rounded-lg border border-slate-200 dark:border-slate-800 shadow-sm ${className}`}>
      <div className="mb-4">
        <h3 className="text-lg font-bold text-slate-900 dark:text-white">{t('dashboard.budget.title')}</h3>
        <p className="text-xs text-slate-500 dark:text-slate-400">{t('dashboard.budget.subtitle')}</p>
      </div>

      {isLoading ? (
        <div className="py-6 text-center text-slate-500">
          <div className="w-7 h-7 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin mx-auto mb-3"></div>
        </div>
      ) : isError ? (
        <div className="py-6 text-center text-sm text-amber-700">
          {(error as Error)?.message || t('dashboard.budget.error')}
        </div>
      ) : visibleBudgets.length === 0 ? (
        <div className="py-6 text-center text-sm text-slate-500">
          {t('dashboard.budget.empty')}
        </div>
      ) : (
        <>
          <div className="grid grid-cols-2 gap-3 mb-4">
            <div className="rounded-lg border border-slate-200 dark:border-slate-700 p-3">
              <p className="text-[11px] uppercase text-slate-500">{t('dashboard.budget.total')}</p>
              <p className="mt-1 text-sm font-bold text-slate-900 dark:text-white">{formatCurrency(totals.totalBudget)}</p>
            </div>
            <div className="rounded-lg border border-slate-200 dark:border-slate-700 p-3">
              <p className="text-[11px] uppercase text-slate-500">{t('dashboard.budget.spent')}</p>
              <p className="mt-1 text-sm font-bold text-slate-900 dark:text-white">{formatCurrency(totals.totalSpent)}</p>
            </div>
          </div>

          <div className="mb-3">
            <div className="flex items-center justify-between text-sm font-semibold text-slate-900 dark:text-white">
              <span>{t('dashboard.budget.remaining')}</span>
              <span className="text-emerald-600">{formatCurrency(totals.remaining)}</span>
            </div>
          </div>

          <div className="h-2 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
            <div
              className="h-full bg-emerald-500 rounded-full transition-all duration-500"
              style={{ width: `${totals.percentUsed}%` }}
            ></div>
          </div>
        </>
      )}
    </div>
  );
};

export default DashboardBudgetCard;
