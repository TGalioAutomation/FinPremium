import React, { useState } from 'react';
import { NavLink } from 'react-router-dom';
import { AddNewExpenseModal } from '../components/AddNewExpenseModal';
import { ExpenseFilters } from '../components/ExpenseFilters';
import { ExpenseStatCard } from '../components/ExpenseStatCard';
import type { ExpenseStatCardProps } from '../components/ExpenseStatCard';
import { ExpensesTable } from '../components/ExpensesTable';
import { useI18n } from '../contexts/I18nContext';
import { useAddExpenseModal } from '../hooks/useAddExpenseModal';
import { useCategories, useDashboardKPIs } from '../hooks/api/useTransactions';

const ExpensesPage: React.FC = () => {
    const { t, formatCurrency } = useI18n();
    const { isOpen, open, close } = useAddExpenseModal();
    const { summary, isLoading } = useDashboardKPIs();
    const { categories } = useCategories();
    const [filters, setFilters] = useState<{
        dateRange: '30d' | '90d' | 'ytd' | 'all';
        categoryId: string;
        status: '' | 'completed' | 'pending' | 'failed';
    }>({
        dateRange: 'all',
        categoryId: '',
        status: '',
    });

    const expenseStatsData: Array<Pick<ExpenseStatCardProps, 'title' | 'value' | 'icon' | 'badge' | 'badgeType' | 'colors'>> = [
        {
            title: t('expenses.stats.totalExpenses'),
            value: formatCurrency(summary?.monthly_spend),
            icon: 'account_balance_wallet',
            badge: '+2.4%',
            badgeType: 'danger', // higher expenses usually mean "danger"
            colors: { bg: 'bg-indigo-50', bgDark: 'dark:bg-indigo-900/30', text: 'text-indigo-600 dark:text-indigo-400' }
        },
        {
            title: t('expenses.stats.dailyAverage'),
            value: formatCurrency((summary?.monthly_spend || 0) / new Date(new Date().getFullYear(), new Date().getMonth() + 1, 0).getDate()),
            icon: 'today',
            badge: '-1.2%',
            badgeType: 'success',
            colors: { bg: 'bg-blue-50', bgDark: 'dark:bg-blue-900/30', text: 'text-blue-600 dark:text-blue-400' }
        },
        {
            title: t('expenses.stats.status'),
            value: t('expenses.stats.onTrack'),
            icon: 'check_circle',
            badge: t('expenses.stats.active'),
            badgeType: 'warning',
            colors: { bg: 'bg-emerald-50', bgDark: 'dark:bg-emerald-900/30', text: 'text-emerald-600 dark:text-emerald-400' }
        },
        {
            title: t('expenses.stats.pending'),
            value: formatCurrency(0), // Mock property unless added to server KPI
            icon: 'schedule',
            badge: t('expenses.stats.pendingBills', { count: 0 }),
            badgeType: 'neutral',
            colors: { bg: 'bg-amber-50', bgDark: 'dark:bg-amber-900/30', text: 'text-amber-600 dark:text-amber-400' }
        }
    ];

    return (
        <main className="flex-1 overflow-y-auto p-4 sm:p-8">
            <AddNewExpenseModal
                isOpen={isOpen}
                onClose={close}
                onSave={() => { }}
            />
            <div className="max-w-6xl mx-auto space-y-8 pb-8">
                {/* Title and Actions */}
                <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
                    <div>
                        <h2 className="text-[26px] font-semibold text-slate-900 dark:text-white leading-tight">{t('expenses.title')}</h2>
                        <p className="text-slate-500 mt-1">{t('expenses.subtitle')}</p>
                    </div>
                    <div className="flex flex-col sm:flex-row items-center gap-3">
                        <NavLink to="/export" className="w-full sm:w-auto px-4 py-2 border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 rounded-lg text-sm font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-50 transition-all flex items-center justify-center gap-2">
                            <span className="material-symbols-outlined text-[18px]">file_download</span>
                            {t('expenses.exportCsv')}
                        </NavLink>
                        <button
                            type="button"
                            onClick={open}
                            className="w-full sm:w-auto px-4 py-2 bg-primary text-white rounded-lg text-sm font-semibold hover:brightness-110 transition-all flex items-center justify-center gap-2 cursor-pointer shadow-sm"
                        >
                            <span className="material-symbols-outlined text-[18px]">add</span>
                            {t('expenses.addExpense')}
                        </button>
                    </div>
                </div>

                {/* Filters */}
                <ExpenseFilters
                    dateRange={filters.dateRange}
                    categoryId={filters.categoryId}
                    status={filters.status}
                    categories={categories}
                    onDateRangeChange={(dateRange) => setFilters((prev) => ({ ...prev, dateRange }))}
                    onCategoryChange={(categoryId) => setFilters((prev) => ({ ...prev, categoryId }))}
                    onStatusChange={(status) => setFilters((prev) => ({ ...prev, status }))}
                />

                {/* Stats Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                    {isLoading ? (
                        <div className="col-span-full py-6 flex justify-center text-slate-500">
                            <div className="w-8 h-8 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin"></div>
                        </div>
                    ) : (
                        expenseStatsData.map((stat) => (
                            <ExpenseStatCard
                                key={stat.title}
                                title={stat.title}
                                value={stat.value}
                                icon={stat.icon}
                                badge={stat.badge}
                                badgeType={stat.badgeType}
                                colors={stat.colors}
                            />
                        ))
                    )}
                </div>

                {/* Expenses Table */}
                <ExpensesTable filters={filters} />
            </div>
        </main>
    );
};

export default ExpensesPage;
