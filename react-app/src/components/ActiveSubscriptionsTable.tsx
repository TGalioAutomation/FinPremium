import React from 'react';
import type { RecurringPayment } from '../services/api/recurringService';
import { useI18n } from '../contexts/I18nContext';
import { getRecurringDueBucket, type ResolvedRecurringDueBucket } from '../utils/recurringControl';

interface ActiveSubscriptionsTableProps {
    readonly payments: RecurringPayment[];
    readonly isLoading?: boolean;
    readonly isError?: boolean;
    readonly error?: unknown;
    readonly isBusy?: boolean;
    readonly onEdit: (payment: RecurringPayment) => void;
    readonly onTogglePause: (id: string) => void;
    readonly onDelete: (id: string) => void;
    readonly className?: string;
}

const dueToneClasses: Record<ResolvedRecurringDueBucket, string> = {
    overdue: 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-300',
    today: 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-300',
    week: 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300',
    later: 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300',
} as const;

export const ActiveSubscriptionsTable: React.FC<ActiveSubscriptionsTableProps> = ({
    payments,
    isLoading = false,
    isError = false,
    error,
    isBusy = false,
    onEdit,
    onTogglePause,
    onDelete,
    className = '',
}) => {
    const { t, formatCurrency, formatDate } = useI18n();

    const getFrequencyLabel = (frequency?: string) => {
        if (!frequency) return t('recurring.table.frequency.monthly');
        const key = `recurring.table.frequency.${String(frequency).toLowerCase()}`;
        const resolved = t(key);
        return resolved === key ? frequency : resolved;
    };

    const getStatusLabel = (status?: string) => {
        if (!status) return t('status.pending');
        const key = `recurring.table.status.${String(status).toLowerCase()}`;
        const resolved = t(key);
        return resolved === key ? status : resolved;
    };

    const getDueLabel = (payment: RecurringPayment) => {
        const dueBucket = getRecurringDueBucket(payment);
        if (dueBucket === 'overdue') return t('recurring.due.overdue');
        if (dueBucket === 'today') return t('recurring.due.today');
        if (dueBucket === 'week') return t('recurring.due.week');
        return t('recurring.due.later');
    };

    return (
        <div className={`bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg overflow-hidden shadow-sm ${className}`}>
            <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between bg-white dark:bg-slate-900">
                <div>
                    <h2 className="text-slate-900 dark:text-white font-bold">{t('recurring.table.title')}</h2>
                    <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">{t('recurring.table.subtitle')}</p>
                </div>
                <div className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-700 dark:bg-slate-800 dark:text-slate-200">
                    {t('recurring.table.visibleCount', { count: payments.length })}
                </div>
            </div>

            <div className="overflow-x-auto">
                <table className="w-full text-left whitespace-nowrap">
                    <thead className="bg-slate-50 dark:bg-slate-800/80">
                        <tr>
                            <th className="px-6 py-3 text-[10px] font-bold text-slate-500 uppercase tracking-wider">{t('recurring.table.header.service')}</th>
                            <th className="px-6 py-3 text-[10px] font-bold text-slate-500 uppercase tracking-wider">{t('recurring.table.header.category')}</th>
                            <th className="px-6 py-3 text-[10px] font-bold text-slate-500 uppercase tracking-wider">{t('recurring.table.header.billing')}</th>
                            <th className="px-6 py-3 text-[10px] font-bold text-slate-500 uppercase tracking-wider">{t('recurring.table.header.amount')}</th>
                            <th className="px-6 py-3 text-[10px] font-bold text-slate-500 uppercase tracking-wider">{t('recurring.table.header.nextDue')}</th>
                            <th className="px-6 py-3 text-[10px] font-bold text-slate-500 uppercase tracking-wider">{t('recurring.table.header.status')}</th>
                            <th className="px-6 py-3 text-[10px] font-bold text-slate-500 uppercase tracking-wider text-right">{t('recurring.table.header.actions')}</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                        {isLoading ? (
                            <tr>
                                <td colSpan={7} className="px-6 py-8 text-center text-slate-500">{t('recurring.table.loading')}</td>
                            </tr>
                        ) : isError ? (
                            <tr>
                                <td colSpan={7} className="px-6 py-8 text-center text-red-500 text-sm">
                                    {(error as Error)?.message || t('recurring.table.error')}
                                </td>
                            </tr>
                        ) : payments.length === 0 ? (
                            <tr>
                                <td colSpan={7} className="px-6 py-8 text-center text-slate-500">{t('recurring.table.empty')}</td>
                            </tr>
                        ) : (
                            payments.map((payment) => {
                                const isPaused = payment.status === 'paused';
                                const dateFormatted = formatDate(payment.next_due_date);
                                const amount = Number.parseFloat(String(payment.amount ?? 0));
                                const merchantName = payment.merchant || t('recurring.unknownMerchant');
                                const dueBucket = getRecurringDueBucket(payment);

                                return (
                                    <tr key={payment.id} className={`transition-colors ${isPaused ? 'opacity-70' : 'hover:bg-slate-50/50 dark:hover:bg-slate-800/50'}`}>
                                        <td className="px-6 py-4">
                                            <div className="flex items-start gap-3">
                                                <div className="mt-0.5 size-9 rounded-xl flex items-center justify-center text-white font-bold text-xs bg-slate-800">
                                                    {merchantName.charAt(0).toUpperCase()}
                                                </div>
                                                <div className="flex min-w-0 flex-col">
                                                    <span className="text-sm font-bold text-slate-900 dark:text-white">{merchantName}</span>
                                                    <span className="truncate text-xs text-slate-500 dark:text-slate-400">
                                                        {payment.account_name || t('recurring.table.noAccount')}
                                                    </span>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4">
                                            <span className="inline-flex rounded-full bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-700 dark:bg-slate-800 dark:text-slate-200">
                                                {payment.category_name || t('recurring.table.noCategory')}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4">
                                            <span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${
                                                payment.auto_pay
                                                    ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-300'
                                                    : 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-300'
                                            }`}>
                                                {payment.auto_pay ? t('recurring.billing.autoPay') : t('recurring.billing.manual')}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 text-sm text-slate-600 dark:text-slate-400 font-medium">
                                            {formatCurrency(amount)}
                                            <span className="text-[10px] text-slate-400 ml-1">/{getFrequencyLabel(payment.frequency)}</span>
                                        </td>
                                        <td className="px-6 py-4">
                                            <div className="flex flex-col gap-1">
                                                <span className="text-sm text-slate-600 dark:text-slate-400">{dateFormatted}</span>
                                                <span className={`inline-flex w-fit rounded-full px-2 py-0.5 text-[10px] font-bold ${dueToneClasses[dueBucket]}`}>
                                                    {getDueLabel(payment)}
                                                </span>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4">
                                            <span className={`px-2.5 py-1 text-[10px] font-bold rounded-full ${
                                                isPaused
                                                    ? 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400'
                                                    : 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400'
                                            }`}>
                                                {getStatusLabel(payment.status)}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 text-right">
                                            <div className="flex items-center justify-end gap-3 text-xs font-bold">
                                                <button
                                                    type="button"
                                                    onClick={() => onEdit(payment)}
                                                    disabled={isBusy}
                                                    className="text-slate-600 transition-colors hover:text-slate-900 disabled:cursor-wait disabled:opacity-50 dark:text-slate-300 dark:hover:text-white"
                                                >
                                                    {t('recurring.table.edit')}
                                                </button>
                                                <button
                                                    type="button"
                                                    onClick={() => onTogglePause(payment.id)}
                                                    disabled={isBusy}
                                                    className="text-primary transition-colors hover:text-primary/80 disabled:cursor-wait disabled:opacity-50"
                                                >
                                                    {isPaused ? t('recurring.table.resume') : t('recurring.table.pause')}
                                                </button>
                                                <button
                                                    type="button"
                                                    onClick={() => onDelete(payment.id)}
                                                    disabled={isBusy}
                                                    className="text-slate-400 transition-colors hover:text-red-500 disabled:cursor-wait disabled:opacity-50"
                                                >
                                                    {t('recurring.table.delete')}
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                );
                            })
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

export default ActiveSubscriptionsTable;
