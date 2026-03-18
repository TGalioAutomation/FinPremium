import React from 'react';
import { NavLink } from 'react-router-dom';
import { useI18n } from '../contexts/I18nContext';
import { useTransactions } from '../hooks/api/useTransactions';
import type { Transaction } from '../services/api/transactionService';
import { isDebtLabel } from '../lib/accounts';

interface RecentTransactionsProps {
    readonly className?: string;
}

export const RecentTransactions: React.FC<RecentTransactionsProps> = ({ className = '' }) => {
    const { t, formatCurrency, formatDate } = useI18n();
    // Fetch only the latest 5 transactions directly from the paginated endpoint
    const { transactions, isLoading, isError } = useTransactions({ limit: 5 });
    const hasRows = transactions.length > 0;
    const creatorLabel = (transaction: Transaction) => transaction.created_by_name || transaction.created_by_email || null;
    const debtEntryLabel = (entryKind?: Transaction['entry_kind']) => {
        if (entryKind === 'debt_interest') return t('transactions.debt.interest');
        if (entryKind === 'debt_fee') return t('transactions.debt.fee');
        if (entryKind === 'debt_principal') return t('transactions.debt.principal');
        return null;
    };
    const merchantLabel = (transaction: Transaction) => {
        const entryLabel = debtEntryLabel(transaction.entry_kind);
        if (entryLabel) {
            return entryLabel;
        }
        const rawMerchant = transaction.merchant || transaction.merchant_name || t('recentTransactions.unknownMerchant');
        if (isDebtLabel(transaction.category?.name) || isDebtLabel(rawMerchant)) {
            return t('transactions.modal.type.repay');
        }
        return rawMerchant;
    };
    const categoryLabel = (transaction: Transaction) =>
        debtEntryLabel(transaction.entry_kind) || transaction.category?.name || t('recentTransactions.uncategorized');
    const getLocalizedStatus = (status?: string | null) => {
        const normalized = status?.toLowerCase() || '';
        if (normalized === 'completed') return t('status.completed');
        if (normalized === 'pending') return t('status.pending');
        if (normalized === 'failed') return t('status.failed');
        if (normalized === 'posted') return t('status.posted');
        return normalized || t('status.pending');
    };

    return (
        <div className={`bg-white dark:bg-slate-900 rounded-lg border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden ${className}`}>
            <div className="p-6 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
                <h2 className="text-lg font-bold text-slate-900 dark:text-white">{t('recentTransactions.title')}</h2>
                <NavLink to="/transactions" className="text-sm font-bold text-primary hover:underline">
                    {t('recentTransactions.viewAll')}
                </NavLink>
            </div>

            <div className="md:hidden divide-y divide-slate-100 dark:divide-slate-800">
                {isLoading ? (
                    <div className="px-6 py-8 text-center text-slate-500">
                        <div className="w-6 h-6 border-2 border-emerald-500 border-t-transparent rounded-full animate-spin mx-auto mb-2"></div>
                        {t('recentTransactions.loading')}
                    </div>
                ) : isError ? (
                    <div className="px-6 py-8 text-center text-amber-700">{t('recentTransactions.error')}</div>
                ) : !hasRows ? (
                    <div className="px-6 py-8 text-center text-slate-500">{t('recentTransactions.empty')}</div>
                ) : (
                    transactions.map((transaction: Transaction) => {
                        const creator = creatorLabel(transaction);
                        return (
                        <article key={transaction.id} className="p-4">
                            <div className="flex items-center justify-between gap-3">
                                <div className="min-w-0 flex items-center gap-3">
                                    <div className="size-8 rounded-lg bg-slate-100 dark:bg-slate-800 flex items-center justify-center shrink-0">
                                        <span className="material-symbols-outlined text-[18px] text-slate-600 dark:text-slate-400">
                                            {transaction.category?.icon || 'receipt_long'}
                                        </span>
                                    </div>
                                    <div className="min-w-0">
                                        <p className="truncate text-sm font-semibold text-slate-900 dark:text-white">
                                            {merchantLabel(transaction)}
                                        </p>
                                        <p className="text-xs text-slate-500">{formatDate(transaction.date)}</p>
                                        {creator ? <p className="text-xs text-slate-400">{t('recentTransactions.by', { name: creator })}</p> : null}
                                    </div>
                                </div>
                                <p className="shrink-0 text-sm font-bold text-slate-900 dark:text-white">
                                    {formatCurrency(transaction.amount, transaction.currency ?? undefined)}
                                </p>
                            </div>
                            <div className="mt-3 flex items-center justify-between gap-3">
                                <span className="rounded-md bg-slate-100 px-2 py-1 text-[11px] font-semibold text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                                    {categoryLabel(transaction)}
                                </span>
                                <span
                                    className={`px-2.5 py-1 text-[11px] font-bold rounded-full uppercase tracking-tight whitespace-nowrap ${(transaction.status || '').toLowerCase() === 'completed'
                                        ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400'
                                        : 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400'
                                        }`}
                                >
                                    {getLocalizedStatus(transaction.status)}
                                </span>
                            </div>
                        </article>
                    )})
                )}
            </div>

            <div className="hidden md:block overflow-x-auto">
                <table className="w-full text-left min-w-[600px]">
                    <thead>
                        <tr className="bg-slate-50 dark:bg-slate-800/50 text-slate-500 text-xs font-bold uppercase tracking-wider">
                            <th className="px-6 py-4">{t('recentTransactions.table.date')}</th>
                            <th className="px-6 py-4">{t('recentTransactions.table.merchant')}</th>
                            <th className="px-6 py-4">{t('recentTransactions.table.category')}</th>
                            <th className="px-6 py-4">{t('recentTransactions.table.amount')}</th>
                            <th className="px-6 py-4">{t('recentTransactions.table.status')}</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                        {isLoading ? (
                            <tr>
                                <td colSpan={5} className="px-6 py-8 text-center text-slate-500">
                                    <div className="w-6 h-6 border-2 border-emerald-500 border-t-transparent rounded-full animate-spin mx-auto mb-2"></div>
                                    {t('recentTransactions.loading')}
                                </td>
                            </tr>
                        ) : isError ? (
                            <tr>
                                <td colSpan={5} className="px-6 py-8 text-center text-amber-700">
                                    {t('recentTransactions.error')}
                                </td>
                            </tr>
                        ) : !hasRows ? (
                            <tr>
                                <td colSpan={5} className="px-6 py-8 text-center text-slate-500">
                                    {t('recentTransactions.empty')}
                                </td>
                            </tr>
                        ) : (
                            transactions.map((transaction: Transaction) => {
                                const creator = creatorLabel(transaction);
                                return (
                                <tr key={transaction.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/30 transition-colors">
                                    <td className="px-6 py-4 text-sm text-slate-600 dark:text-slate-400 whitespace-nowrap">
                                        {formatDate(transaction.date)}
                                    </td>
                                    <td className="px-6 py-4">
                                        <div className="flex items-center gap-3">
                                            <div className="size-8 bg-slate-100 dark:bg-slate-800 rounded-lg flex items-center justify-center shrink-0">
                                                <span className="material-symbols-outlined text-[18px] text-slate-600 dark:text-slate-400">
                                                    {transaction.category?.icon || 'receipt_long'}
                                                </span>
                                            </div>
                                            <div className="min-w-0">
                                                <span className="text-sm font-semibold text-slate-900 dark:text-white truncate max-w-[150px] sm:max-w-none block">
                                                    {merchantLabel(transaction)}
                                                </span>
                                                {creator ? (
                                                    <span className="text-xs text-slate-400 dark:text-slate-500 truncate block max-w-[180px]">
                                                        {t('recentTransactions.by', { name: creator })}
                                                    </span>
                                                ) : null}
                                            </div>
                                        </div>
                                    </td>
                                    <td className="px-6 py-4 text-sm text-slate-600 dark:text-slate-400">
                                        {categoryLabel(transaction)}
                                    </td>
                                    <td className="px-6 py-4 text-sm font-bold text-slate-900 dark:text-white">
                                        {formatCurrency(transaction.amount, transaction.currency ?? undefined)}
                                    </td>
                                    <td className="px-6 py-4">
                                        <span className={`px-2.5 py-1 text-[11px] font-bold rounded-full uppercase tracking-tight whitespace-nowrap ${(transaction.status || '').toLowerCase() === 'completed'
                                            ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400'
                                            : 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400'
                                            }`}>
                                            {getLocalizedStatus(transaction.status)}
                                        </span>
                                    </td>
                                </tr>
                            )})
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

export default RecentTransactions;
