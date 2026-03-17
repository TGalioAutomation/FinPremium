import React from 'react';
import { useRecurringSummary } from '../hooks/api/useRecurring';
import { useI18n } from '../contexts/I18nContext';

interface RecurringQuickAction {
    readonly key: string;
    readonly label: string;
    readonly count: number;
    readonly tone: 'danger' | 'warning' | 'info' | 'success' | 'neutral';
    readonly active?: boolean;
    readonly onClick?: () => void;
}

interface MonthlySubscriptionSpendingProps {
    readonly className?: string;
    readonly quickActions?: RecurringQuickAction[];
}

const toneClasses: Record<RecurringQuickAction['tone'], string> = {
    danger: 'border-red-200 bg-red-50 text-red-700 dark:border-red-900/40 dark:bg-red-950/30 dark:text-red-300',
    warning: 'border-amber-200 bg-amber-50 text-amber-700 dark:border-amber-900/40 dark:bg-amber-950/30 dark:text-amber-300',
    info: 'border-blue-200 bg-blue-50 text-blue-700 dark:border-blue-900/40 dark:bg-blue-950/30 dark:text-blue-300',
    success: 'border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-900/40 dark:bg-emerald-950/30 dark:text-emerald-300',
    neutral: 'border-slate-200 bg-slate-50 text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200',
};

export const MonthlySubscriptionSpending: React.FC<MonthlySubscriptionSpendingProps> = ({
    className = '',
    quickActions = [],
}) => {
    const { t, formatCurrency } = useI18n();
    const { summary, isLoading, isError } = useRecurringSummary();
    const totalMonthly = Number.parseFloat(String(summary?.total_monthly ?? 0));

    if (isLoading) {
        return (
            <div className={`col-span-12 lg:col-span-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg p-6 shadow-sm flex items-center justify-center ${className}`}>
                <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
            </div>
        );
    }

    if (isError || !summary) {
        return (
            <div className={`col-span-12 lg:col-span-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg p-6 shadow-sm ${className}`}>
                <h2 className="text-slate-900 dark:text-white font-bold mb-4">{t('recurring.monthlySpending.title')}</h2>
                <div className="rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-700">
                    {t('recurring.monthlySpending.error')}
                </div>
            </div>
        );
    }

    return (
        <div className={`col-span-12 lg:col-span-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg p-6 shadow-sm ${className}`}>
            <h2 className="text-slate-900 dark:text-white font-bold mb-6">{t('recurring.monthlySpending.title')}</h2>

            <div className="flex flex-col sm:flex-row items-center justify-between gap-6">
                <div className="relative size-40 shrink-0 flex items-center justify-center">
                    {/* Simulated Donut Chart using Gradients and Masks */}
                    <div className="absolute inset-0 rounded-full border-[16px] border-slate-100 dark:border-slate-800"></div>
                    <div
                        className="absolute inset-0 rounded-full border-[16px] border-transparent border-t-primary border-r-emerald-500 border-b-amber-400 border-l-purple-500"
                        style={{ transform: 'rotate(45deg)' }}
                    ></div>
                    <div className="flex flex-col items-center z-10">
                        <span className="text-2xl font-bold text-slate-900 dark:text-white">{formatCurrency(totalMonthly)}</span>
                        <span className="text-[10px] text-slate-500 uppercase font-medium">{t('recurring.monthlySpending.perMonth')}</span>
                    </div>
                </div>

                <div className="flex flex-col gap-3 w-full sm:w-auto">
                    <div className="flex flex-col gap-1 items-start sm:items-end text-sm text-slate-600 dark:text-slate-400">
                        <p><strong className="text-slate-900 dark:text-white">{summary.active_count}</strong> {t('recurring.monthlySpending.activeSubscriptions')}</p>
                        <p><strong className="text-slate-900 dark:text-white">{summary.due_this_week}</strong> {t('recurring.monthlySpending.dueThisWeek')}</p>
                    </div>
                </div>
            </div>

            {quickActions.length > 0 && (
                <div className="mt-6 grid grid-cols-2 gap-3 xl:grid-cols-5">
                    {quickActions.map((action) => (
                        <button
                            key={action.key}
                            type="button"
                            onClick={action.onClick}
                            className={`rounded-2xl border px-3 py-3 text-left transition-all hover:-translate-y-0.5 hover:shadow-sm ${toneClasses[action.tone]} ${action.active ? 'ring-2 ring-primary/20' : ''}`}
                        >
                            <div className="text-lg font-bold">{action.count}</div>
                            <div className="text-xs font-semibold uppercase tracking-wider opacity-80">{action.label}</div>
                        </button>
                    ))}
                </div>
            )}
        </div>
    );
};

export default MonthlySubscriptionSpending;
