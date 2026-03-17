import React, { useMemo } from 'react';
import { useI18n } from '../contexts/I18nContext';
import { useSpendingByCategory } from '../hooks/api/useTransactions';
import { buildDashboardRangePeriods } from '../lib/dashboardRange';
import type { DashboardRange } from '../lib/dashboardRange';

interface DashboardCategoryChartProps {
  readonly className?: string;
  readonly activeRange: DashboardRange;
  readonly maxItems?: number;
}

export const DashboardCategoryChart: React.FC<DashboardCategoryChartProps> = ({
  className = '',
  activeRange,
  maxItems = 6,
}) => {
  const { t, formatCurrency } = useI18n();
  const currentRange = buildDashboardRangePeriods(activeRange, new Date()).current;
  const { spendingByCategory, isLoading, isError, error } = useSpendingByCategory({
    date_from: currentRange.date_from,
    date_to: currentRange.date_to,
  });

  const topCategories = useMemo(
    () => spendingByCategory.slice(0, maxItems),
    [spendingByCategory, maxItems],
  );

  const maxSpent = useMemo(() => {
    return Math.max(...topCategories.map((row) => Number(row.total || 0)), 1);
  }, [topCategories]);

  return (
    <div className={`bg-white dark:bg-slate-900 p-6 rounded-lg border border-slate-200 dark:border-slate-800 shadow-sm ${className}`}>
      <div className="mb-4">
        <h3 className="text-lg font-bold text-slate-900 dark:text-white">{t('dashboard.category.title')}</h3>
        <p className="text-xs text-slate-500 dark:text-slate-400">{t('dashboard.category.subtitle')}</p>
      </div>

      {isLoading ? (
        <div className="py-8 text-center text-slate-500">
          <div className="w-7 h-7 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin mx-auto mb-3"></div>
        </div>
      ) : isError ? (
        <div className="py-6 text-center text-sm text-amber-700">
          {(error as Error)?.message || t('dashboard.category.error')}
        </div>
      ) : topCategories.length === 0 ? (
        <div className="py-6 text-center text-sm text-slate-500">
          {t('dashboard.category.empty')}
        </div>
      ) : (
        <div className="space-y-4">
          {topCategories.map((row) => {
            const total = Number(row.total || 0);
            const width = Math.max((total / maxSpent) * 100, 4);
            return (
              <div key={row.category_id} className="space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <span
                      className="inline-block size-2.5 rounded-full"
                      style={{ backgroundColor: row.category_color || '#9CA3AF' }}
                    ></span>
                    <span className="text-sm font-semibold text-slate-900 dark:text-white truncate">
                      {row.category_name}
                    </span>
                  </div>
                  <div className="text-sm font-bold text-slate-900 dark:text-white">
                    {formatCurrency(total)}
                  </div>
                </div>
                <div className="h-2 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all duration-500"
                    style={{
                      width: `${width}%`,
                      backgroundColor: row.category_color || '#64748B',
                    }}
                  ></div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default DashboardCategoryChart;
