import React from 'react';
import { useI18n } from '../contexts/I18nContext';
import type { Category } from '../services/api/transactionService';

interface ExpenseFiltersProps {
    readonly dateRange: '30d' | '90d' | 'ytd' | 'all';
    readonly categoryId: string;
    readonly status: '' | 'completed' | 'pending' | 'failed';
    readonly categories: Category[];
    readonly onDateRangeChange: (value: '30d' | '90d' | 'ytd' | 'all') => void;
    readonly onCategoryChange: (value: string) => void;
    readonly onStatusChange: (value: '' | 'completed' | 'pending' | 'failed') => void;
    readonly className?: string;
}

export const ExpenseFilters: React.FC<ExpenseFiltersProps> = ({
    dateRange,
    categoryId,
    status,
    categories,
    onDateRangeChange,
    onCategoryChange,
    onStatusChange,
    className = '',
}) => {
    const { t } = useI18n();

    return (
        <div className={`flex flex-wrap items-center gap-4 p-4 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl flex-col sm:flex-row ${className}`}>
            <div className="flex items-center gap-2 text-sm w-full sm:w-auto">
                <span className="text-slate-400 font-medium uppercase text-[10px] tracking-wider shrink-0">{t('expenseFilters.dateRange')}</span>
                <select
                    value={dateRange}
                    onChange={(event) => onDateRangeChange(event.target.value as '30d' | '90d' | 'ytd' | 'all')}
                    className="bg-slate-50 dark:bg-slate-900 border-none rounded-lg text-sm font-medium focus:ring-0 py-1.5 pl-3 pr-8 w-full sm:w-auto text-slate-900 dark:text-white"
                >
                    <option value="30d">{t('expenseFilters.dateRange.last30Days')}</option>
                    <option value="90d">{t('expenseFilters.dateRange.last90Days')}</option>
                    <option value="ytd">{t('expenseFilters.dateRange.yearToDate')}</option>
                    <option value="all">{t('expenseFilters.dateRange.allTime')}</option>
                </select>
            </div>

            <div className="h-4 w-px bg-slate-200 dark:bg-slate-700 hidden sm:block"></div>

            <div className="flex items-center gap-2 text-sm w-full sm:w-auto">
                <span className="text-slate-400 font-medium uppercase text-[10px] tracking-wider shrink-0">{t('expenseFilters.category')}</span>
                <select
                    value={categoryId}
                    onChange={(event) => onCategoryChange(event.target.value)}
                    className="bg-slate-50 dark:bg-slate-900 border-none rounded-lg text-sm font-medium focus:ring-0 py-1.5 pl-3 pr-8 w-full sm:w-auto text-slate-900 dark:text-white"
                >
                    <option value="">{t('expenseFilters.category.all')}</option>
                    {categories.map((category) => (
                        <option key={category.id} value={category.id}>
                            {category.name}
                        </option>
                    ))}
                </select>
            </div>

            <div className="h-4 w-px bg-slate-200 dark:bg-slate-700 hidden sm:block"></div>

            <div className="flex items-center gap-2 text-sm w-full sm:w-auto">
                <span className="text-slate-400 font-medium uppercase text-[10px] tracking-wider shrink-0">{t('expenseFilters.status')}</span>
                <select
                    value={status}
                    onChange={(event) => onStatusChange(event.target.value as '' | 'completed' | 'pending' | 'failed')}
                    className="bg-slate-50 dark:bg-slate-900 border-none rounded-lg text-sm font-medium focus:ring-0 py-1.5 pl-3 pr-8 w-full sm:w-auto text-slate-900 dark:text-white"
                >
                    <option value="">{t('expenseFilters.status.all')}</option>
                    <option value="completed">{t('status.completed')}</option>
                    <option value="pending">{t('status.pending')}</option>
                    <option value="failed">{t('status.failed')}</option>
                </select>
            </div>
        </div>
    );
};

export default ExpenseFilters;
