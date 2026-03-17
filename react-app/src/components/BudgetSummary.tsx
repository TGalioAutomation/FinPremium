import React from 'react';
import type { Budget } from '../services/api/budgetService';
import { useI18n } from '../contexts/I18nContext';

interface BudgetSummaryProps {
    readonly className?: string;
    readonly budgets: Budget[];
    readonly isLoading: boolean;
    readonly errorMessage?: string | null;
}

export const BudgetSummary: React.FC<BudgetSummaryProps> = ({
    className = '',
    budgets,
    isLoading,
    errorMessage,
}) => {
    const { t, formatCurrency } = useI18n();
    // Derived state
    const totalBudget = budgets.reduce((acc, curr) => acc + Number(curr.amount || 0), 0);
    const totalSpent = budgets.reduce((acc, curr) => acc + Number(curr.spent || 0), 0);

    return (
        <div className={`bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg p-6 shadow-sm sticky top-24 ${className}`}>
            <h2 className="text-lg font-bold mb-8 text-slate-900 dark:text-white">{t('budget.summary.title')}</h2>

            {/* Circular Progress (Simplified CSS representation) */}
            <div className="relative flex justify-center items-center mb-8">
                <div className="w-48 h-48 rounded-full border-[14px] border-slate-100 dark:border-slate-800 flex flex-col justify-center items-center">
                    <div
                        className="absolute inset-0 w-48 h-48 rounded-full border-[14px] border-primary border-t-transparent border-l-transparent m-auto"
                        style={{ transform: `rotate(${Math.min((totalSpent / (totalBudget || 1)) * 360 - 45, 315)}deg)` }}
                    ></div>
                    <span className="text-2xl font-bold text-slate-900 dark:text-white">{formatCurrency(totalSpent)}</span>
                    <span className="text-xs text-slate-500">{t('budget.summary.of', { total: formatCurrency(totalBudget) })}</span>
                </div>
            </div>

            <div className="space-y-4">
                {isLoading ? (
                    <div className="text-center text-slate-400 py-4">{t('budget.summary.loading')}</div>
                ) : errorMessage ? (
                    <div className="text-center text-red-500 py-4 text-sm">{errorMessage}</div>
                ) : budgets.length === 0 ? (
                    <div className="text-center text-slate-400 py-4">{t('budget.summary.empty')}</div>
                ) : (
                    budgets.map((category) => (
                        <div key={category.id} className="flex justify-between items-center">
                            <div className="flex items-center gap-2">
                                <div className={`w-2.5 h-2.5 rounded-full bg-slate-400`}></div>
                                <span className="text-sm text-slate-600 dark:text-slate-400">{category.category_name}</span>
                            </div>
                            <span className="text-sm font-bold text-slate-900 dark:text-white">
                                {formatCurrency(Number(category.spent))}
                            </span>
                        </div>
                    ))
                )}

                <div className="pt-4 border-t border-slate-100 dark:border-slate-800 flex justify-between items-center">
                    <span className="text-sm font-semibold text-slate-900 dark:text-white">{t('budget.summary.remaining')}</span>
                    <span className="text-sm font-bold text-green-600">
                        {formatCurrency(Math.max(totalBudget - totalSpent, 0))}
                    </span>
                </div>
            </div>

            {/* Pro Tip */}
            <div className="mt-8 bg-primary/5 rounded-xl p-4 border border-primary/10">
                <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                    <span className="font-bold text-primary">{t('budget.summary.tipLabel')} </span>
                    {t('budget.summary.tipBody')}
                </p>
            </div>
        </div>
    );
};

export default BudgetSummary;
