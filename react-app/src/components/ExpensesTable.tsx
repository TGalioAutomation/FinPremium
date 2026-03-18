import React, { useMemo, useState } from 'react';
import { useI18n } from '../contexts/I18nContext';
import { useTransactions } from '../hooks/api/useTransactions';
import type { Transaction } from '../services/api/transactionService';

interface ExpensesTableProps {
    readonly filters?: {
        dateRange: '30d' | '90d' | 'ytd' | 'all';
        categoryId: string;
        status: '' | 'completed' | 'pending' | 'failed';
    };
    readonly className?: string;
}

const PAGE_SIZE = 10;

const toIsoLocalDate = (date: Date): string => {
    const year = date.getFullYear();
    const month = `${date.getMonth() + 1}`.padStart(2, '0');
    const day = `${date.getDate()}`.padStart(2, '0');
    return `${year}-${month}-${day}`;
};

const getDateFromForRange = (dateRange: '30d' | '90d' | 'ytd' | 'all'): string | undefined => {
    const now = new Date();
    if (dateRange === 'all') {
        return undefined;
    }
    if (dateRange === 'ytd') {
        return `${now.getFullYear()}-01-01`;
    }

    const days = dateRange === '90d' ? 90 : 30;
    const from = new Date(now);
    from.setDate(from.getDate() - days);
    return toIsoLocalDate(from);
};

export const ExpensesTable: React.FC<ExpensesTableProps> = ({ filters, className = '' }) => {
    const { t, formatDate, formatCurrency } = useI18n();
    const [pagination, setPagination] = useState<{ key: string; page: number }>({
        key: '',
        page: 1,
    });
    const filterKey = `${filters?.dateRange || 'all'}|${filters?.categoryId || ''}|${filters?.status || ''}`;
    const page = pagination.key === filterKey ? pagination.page : 1;
    const offset = (page - 1) * PAGE_SIZE;

    const queryFilters = useMemo(() => {
        const dateRange = filters?.dateRange || 'all';
        return {
            type: 'debit',
            limit: PAGE_SIZE,
            offset,
            category: filters?.categoryId || undefined,
            status: filters?.status || undefined,
            date_from: getDateFromForRange(dateRange),
        } as const;
    }, [filters?.categoryId, filters?.status, filters?.dateRange, offset]);

    const { transactions, totalCount, isLoading } = useTransactions(queryFilters);
    const totalPages = Math.ceil(totalCount / PAGE_SIZE) || 1;
    const creatorLabel = (createdByName?: string | null, createdByEmail?: string | null) =>
        createdByName || createdByEmail || null;

    const updatePage = (updater: (current: number) => number) => {
        setPagination((prev) => {
            const current = prev.key === filterKey ? prev.page : 1;
            return {
                key: filterKey,
                page: updater(current),
            };
        });
    };

    const handleNext = () => updatePage((current) => Math.min(totalPages, current + 1));
    const handlePrev = () => updatePage((current) => Math.max(1, current - 1));

    const getStatusBadge = (status: string) => {
        const lower = status?.toLowerCase() || '';
        const labelMap: Record<string, string> = {
            completed: t('status.completed'),
            posted: t('status.posted'),
            pending: t('status.pending'),
            failed: t('status.failed'),
            error: t('status.error'),
        };
        const localizedStatus = labelMap[lower] || status;
        switch (lower) {
            case 'completed':
            case 'posted':
                return <span className="px-2 py-1 rounded-md bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-400 text-xs font-bold uppercase tracking-wider">{localizedStatus}</span>;
            case 'pending':
                return <span className="px-2 py-1 rounded-md bg-amber-100 text-amber-700 dark:bg-amber-500/20 dark:text-amber-400 text-xs font-bold uppercase tracking-wider">{localizedStatus}</span>;
            case 'failed':
            case 'error':
                return <span className="px-2 py-1 rounded-md bg-red-100 text-red-700 dark:bg-red-500/20 dark:text-red-400 text-xs font-bold uppercase tracking-wider">{localizedStatus}</span>;
            default:
                return <span className="px-2 py-1 rounded-md bg-slate-100 text-slate-700 dark:bg-slate-700/50 dark:text-slate-400 text-xs font-bold uppercase tracking-wider">{localizedStatus}</span>;
        }
    };

    const getCategoryBadge = (category?: string) => {
        const lower = category?.toLowerCase() || '';
        if (lower.includes('shopping')) return <span className="px-2 py-1 rounded-md bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-400 text-xs font-medium">{category}</span>;
        if (lower.includes('food') || lower.includes('dining')) return <span className="px-2 py-1 rounded-md bg-emerald-50 dark:bg-emerald-900/30 text-emerald-600 dark:text-emerald-400 text-xs font-medium">{category}</span>;
        if (lower.includes('transport')) return <span className="px-2 py-1 rounded-md bg-orange-50 dark:bg-orange-900/30 text-orange-600 dark:text-orange-400 text-xs font-medium">{category}</span>;
        if (lower.includes('entertainment')) return <span className="px-2 py-1 rounded-md bg-purple-50 dark:bg-purple-900/30 text-purple-600 dark:text-purple-400 text-xs font-medium">{category}</span>;
        return <span className="px-2 py-1 rounded-md bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-400 text-xs font-medium">{category || t('expensesTable.uncategorized')}</span>;
    };

    return (
        <div className={`bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl overflow-hidden shadow-sm flex flex-col ${className}`}>
            <div className="overflow-x-auto flex-1">
                <table className="w-full text-left border-collapse min-w-[800px]">
                    <thead>
                        <tr className="bg-slate-50 dark:bg-slate-900/50 border-b border-slate-200 dark:border-slate-700">
                            <th className="px-6 py-4 text-[11px] font-bold text-slate-400 uppercase tracking-widest whitespace-nowrap">{t('expensesTable.date')}</th>
                            <th className="px-6 py-4 text-[11px] font-bold text-slate-400 uppercase tracking-widest">{t('expensesTable.merchant')}</th>
                            <th className="px-6 py-4 text-[11px] font-bold text-slate-400 uppercase tracking-widest">{t('expensesTable.category')}</th>
                            <th className="px-6 py-4 text-[11px] font-bold text-slate-400 uppercase tracking-widest">{t('expensesTable.status')}</th>
                            <th className="px-6 py-4 text-[11px] font-bold text-slate-400 uppercase tracking-widest text-right">{t('expensesTable.amount')}</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200 dark:divide-slate-700">
                        {isLoading ? (
                            <tr>
                                <td colSpan={5} className="px-6 py-12 text-center text-slate-500">
                                    <div className="w-8 h-8 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin mx-auto mb-3"></div>
                                    {t('expensesTable.loading')}
                                </td>
                            </tr>
                        ) : transactions.length === 0 ? (
                            <tr>
                                <td colSpan={5} className="px-6 py-12 text-center text-slate-500 font-medium">
                                    {t('expensesTable.empty')}
                                </td>
                            </tr>
                        ) : (
                            transactions.map((item: Transaction) => (
                                <tr key={item.id} className="hover:bg-slate-50 dark:hover:bg-slate-700/30 transition-colors">
                                    <td className="px-6 py-4 text-sm text-slate-600 dark:text-slate-300 whitespace-nowrap">{formatDate(item.date)}</td>
                                    <td className="px-6 py-4">
                                        <div className="flex items-center gap-3">
                                            <div className="w-8 h-8 rounded bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-slate-500 shrink-0">
                                                <span className="material-symbols-outlined">{item.category?.icon || 'receipt'}</span>
                                            </div>
                                            <div className="min-w-0">
                                                <span className="text-sm font-semibold whitespace-nowrap text-slate-900 dark:text-white max-w-[200px] truncate block">
                                                    {item.merchant_name || item.description || t('expensesTable.unknownMerchant')}
                                                </span>
                                                {creatorLabel(item.created_by_name, item.created_by_email) ? (
                                                    <span className="text-xs text-slate-400 dark:text-slate-500 block max-w-[200px] truncate">
                                                        {t('expensesTable.by', { name: creatorLabel(item.created_by_name, item.created_by_email) })}
                                                    </span>
                                                ) : null}
                                            </div>
                                        </div>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap">
                                        {getCategoryBadge(item.category?.name)}
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap">
                                        {getStatusBadge(item.status)}
                                    </td>
                                    <td className="px-6 py-4 text-right text-sm font-bold text-slate-900 dark:text-white whitespace-nowrap">
                                        {formatCurrency(item.amount, item.currency ?? undefined)}
                                    </td>
                                </tr>
                            ))
                        )}
                    </tbody>
                </table>
            </div>

            {/* Pagination Controls */}
            {totalPages > 1 && (
                <div className="p-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between bg-white dark:bg-slate-900">
                    <span className="text-sm text-slate-500 dark:text-slate-400 font-medium">
                        {t('expensesTable.pageInfo', { page, totalPages })}
                    </span>
                    <div className="flex gap-2">
                        <button
                            onClick={handlePrev}
                            disabled={page === 1}
                            className="px-4 py-2 text-sm font-medium text-slate-600 dark:text-slate-300 bg-slate-100 dark:bg-slate-800 rounded-lg hover:bg-slate-200 dark:hover:bg-slate-700 disabled:opacity-50 transition-colors cursor-pointer"
                        >
                            {t('expensesTable.previous')}
                        </button>
                        <button
                            onClick={handleNext}
                            disabled={page >= totalPages}
                            className="px-4 py-2 text-sm font-medium text-slate-600 dark:text-slate-300 bg-slate-100 dark:bg-slate-800 rounded-lg hover:bg-slate-200 dark:hover:bg-slate-700 disabled:opacity-50 transition-colors cursor-pointer"
                        >
                            {t('expensesTable.next')}
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
};

export default ExpensesTable;
