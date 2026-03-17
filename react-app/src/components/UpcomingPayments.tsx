import React, { useMemo } from 'react';
import type { RecurringPayment } from '../services/api/recurringService';
import { useI18n } from '../contexts/I18nContext';

interface UpcomingPaymentsProps {
    readonly className?: string;
    readonly payments: RecurringPayment[];
    readonly isLoading?: boolean;
    readonly isError?: boolean;
    readonly error?: unknown;
    readonly onViewAll?: () => void;
    readonly onManagePayment?: (payment: RecurringPayment) => void;
}

const colorMap = [
    { bg: 'bg-red-500', text: 'text-white' },
    { bg: 'bg-emerald-500', text: 'text-white' },
    { bg: 'bg-blue-500', text: 'text-white' },
    { bg: 'bg-purple-500', text: 'text-white' },
    { bg: 'bg-amber-500', text: 'text-white' },
    { bg: 'bg-slate-800', text: 'text-white' },
];

export const UpcomingPayments: React.FC<UpcomingPaymentsProps> = ({
    className = '',
    payments,
    isLoading = false,
    isError = false,
    error,
    onViewAll,
    onManagePayment,
}) => {
    const { t, formatCurrency, formatDate } = useI18n();

    const upcoming = useMemo(() => {
        const today = new Date();
        today.setHours(0, 0, 0, 0);

        const safePayments = Array.isArray(payments) ? payments : [];

        return safePayments
            .filter((p: RecurringPayment) => p.status === 'active')
            .map((p: RecurringPayment) => {
                const dueDate = new Date(p.next_due_date);
                const diffTime = dueDate.getTime() - today.getTime();
                const daysLeft = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
                return { ...p, daysLeft };
            })
            .sort((a, b) => a.daysLeft - b.daysLeft)
            // Show up to 4 upcoming
            .slice(0, 4);
    }, [payments]);

    if (isLoading) {
        return (
            <div className={`col-span-12 lg:col-span-7 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg p-6 shadow-sm flex items-center justify-center ${className}`}>
                 <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
            </div>
        );
    }

    if (isError) {
        return (
            <div className={`col-span-12 lg:col-span-7 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg p-6 shadow-sm flex items-center justify-center ${className}`}>
                <div className="text-center text-red-500 text-sm">
                    {(error as Error)?.message || t('recurring.upcoming.error')}
                </div>
            </div>
        );
    }

    return (
        <div className={`col-span-12 lg:col-span-7 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg p-6 shadow-sm flex flex-col ${className}`}>
            <div className="flex justify-between items-center mb-6">
                <h2 className="text-slate-900 dark:text-white font-bold">{t('recurring.upcoming.title')}</h2>
                <button
                    type="button"
                    onClick={onViewAll}
                    className="text-primary text-xs font-bold hover:underline cursor-pointer"
                >
                    {t('recurring.upcoming.viewAll')}
                </button>
            </div>

            <div className="space-y-4 flex-1">
                {upcoming.length === 0 ? (
                    <div className="h-full flex flex-col items-center justify-center text-slate-500 min-h-[160px]">
                        <span className="material-symbols-outlined text-4xl mb-2 opacity-50">event_available</span>
                        <p className="text-sm">{t('recurring.upcoming.empty')}</p>
                    </div>
                ) : (
                    upcoming.map((payment: RecurringPayment & { daysLeft: number }, index: number) => {
                        const style = colorMap[index % colorMap.length];
                        const dateFormatted = formatDate(payment.next_due_date);
                        const amount = Number.parseFloat(String(payment.amount ?? 0));
                        const merchantName = payment.merchant || t('recurring.unknownMerchant');
                        
                        let badgeBg = 'bg-slate-100 text-slate-600';
                        if (payment.daysLeft < 0) badgeBg = 'bg-red-100 text-red-700'; // Overdue
                        else if (payment.daysLeft <= 3) badgeBg = 'bg-amber-100 text-amber-700';
                        else if (payment.daysLeft <= 7) badgeBg = 'bg-blue-100 text-blue-700';

                        return (
                            <div key={payment.id} className="flex flex-wrap items-center justify-between p-3 border border-slate-100 dark:border-slate-800 rounded-lg dark:bg-slate-800/20 gap-2">
                                <div className="flex items-center gap-3">
                                    <div className={`size-10 rounded-lg flex items-center justify-center text-xs font-bold ${style.bg} ${style.text}`}>
                                        {merchantName.charAt(0).toUpperCase()}
                                    </div>
                                    <div className="flex flex-col">
                                        <p className="text-sm font-bold text-slate-900 dark:text-white">{merchantName}</p>
                                        <p className="text-xs text-slate-500">{dateFormatted}</p>
                                    </div>
                                </div>
                                <div className="text-right">
                                    <p className="text-sm font-bold text-slate-900 dark:text-white">{formatCurrency(amount)}</p>
                                    <p className={`text-[10px] font-bold px-2 py-0.5 rounded-full mt-1 ${badgeBg} dark:bg-opacity-20`}>
                                        {payment.daysLeft < 0
                                            ? t('recurring.upcoming.daysOverdue', { days: Math.abs(payment.daysLeft) })
                                            : payment.daysLeft === 0
                                                ? t('recurring.upcoming.dueToday')
                                                : t('recurring.upcoming.daysLeft', { days: payment.daysLeft })}
                                    </p>
                                    {onManagePayment && (
                                        <button
                                            type="button"
                                            onClick={() => onManagePayment(payment)}
                                            className="mt-2 text-[11px] font-semibold text-primary hover:underline"
                                        >
                                            {t('recurring.upcoming.manage')}
                                        </button>
                                    )}
                                </div>
                            </div>
                        );
                    })
                )}
            </div>
        </div>
    );
};

export default UpcomingPayments;
