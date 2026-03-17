import React from 'react';
import { NavLink } from 'react-router-dom';
import { useI18n } from '../contexts/I18nContext';
import { useSpendingByCategory } from '../hooks/api/useTransactions';
import { buildDashboardRangePeriods } from '../lib/dashboardRange';
import type { DashboardRange } from '../lib/dashboardRange';

interface CategoryBreakdownProps {
    readonly className?: string;
    readonly activeRange: DashboardRange;
}

const COLORS = ['bg-primary', 'bg-emerald-500', 'bg-orange-500', 'bg-purple-500', 'bg-blue-500', 'bg-amber-500'];

export const CategoryBreakdown: React.FC<CategoryBreakdownProps> = ({ className = '', activeRange }) => {
    const { t, formatCurrency } = useI18n();
    const currentRange = buildDashboardRangePeriods(activeRange, new Date()).current;
    const { spendingByCategory, isLoading, isError } = useSpendingByCategory({
        date_from: currentRange.date_from,
        date_to: currentRange.date_to,
    });

    const totalSpend = spendingByCategory.reduce((acc, cat) => acc + cat.total, 0);

    return (
        <div className={`bg-white dark:bg-slate-900 p-6 rounded-lg border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col ${className}`}>
            <h2 className="text-lg font-bold text-slate-900 dark:text-white mb-6">{t('categoryBreakdown.title')}</h2>

            <div className="space-y-6 flex-1">
                {isLoading ? (
                    <div className="flex justify-center items-center h-full">
                        <div className="w-6 h-6 border-2 border-emerald-500 border-t-transparent rounded-full animate-spin"></div>
                    </div>
                ) : isError ? (
                    <div className="py-4 text-center text-sm text-amber-700">
                        {t('categoryBreakdown.error')}
                    </div>
                ) : spendingByCategory.length === 0 ? (
                    <div className="text-center text-slate-500 text-sm py-4">
                        {t('categoryBreakdown.empty')}
                    </div>
                ) : (
                    spendingByCategory.map((category, index) => {
                        const percentage = totalSpend > 0 ? (category.total / totalSpend) * 100 : 0;
                        const colorClass = COLORS[index % COLORS.length];

                        return (
                                <div key={category.category_id} className="space-y-2">
                                    <div className="flex justify-between text-sm">
                                        <span className="text-slate-600 dark:text-slate-400 font-medium overflow-hidden text-ellipsis whitespace-nowrap pr-2">
                                            {category.category_name}
                                        </span>
                                    <span className="text-slate-900 dark:text-white font-bold">
                                        {formatCurrency(category.total)}
                                    </span>
                                </div>
                                <div className="w-full bg-slate-100 dark:bg-slate-800 h-1.5 rounded-full overflow-hidden">
                                    <div
                                        className={`${colorClass} h-full rounded-full transition-all duration-1000 ease-out`}
                                        style={{ width: `${percentage}%` }}
                                    ></div>
                                </div>
                            </div>
                        );
                    })
                )}
            </div>

            <NavLink
                to="/detailed-report"
                className="block w-full mt-8 py-2 text-sm font-semibold text-primary hover:bg-primary/5 rounded-lg border border-primary/20 transition-colors text-center cursor-pointer"
            >
                {t('categoryBreakdown.viewDetailed')}
            </NavLink>
        </div>
    );
};

export default CategoryBreakdown;
