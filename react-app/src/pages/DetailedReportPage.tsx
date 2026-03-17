import React, { useMemo, useState } from 'react';
import { useMonthlyTrend, useSpendingByCategory, useTransactions } from '../hooks/api/useTransactions';
import { useI18n } from '../contexts/I18nContext';

const toInputDate = (date: Date) => {
    const year = date.getFullYear();
    const month = `${date.getMonth() + 1}`.padStart(2, '0');
    const day = `${date.getDate()}`.padStart(2, '0');
    return `${year}-${month}-${day}`;
};

const addDays = (date: Date, days: number) => {
    const next = new Date(date);
    next.setDate(next.getDate() + days);
    return next;
};

type TimePreset =
    | 'all_time'
    | 'last_7_days'
    | 'last_30_days'
    | 'last_90_days'
    | 'this_month'
    | 'last_month'
    | 'ytd'
    | 'last_6_months'
    | 'last_12_months'
    | 'custom';

const DetailedReportPage: React.FC = () => {
    const { t, formatCurrency, formatDate } = useI18n();
    const [timePreset, setTimePreset] = useState<TimePreset>('last_6_months');
    const [trendMonths, setTrendMonths] = useState<number>(6);
    const [customDateFrom, setCustomDateFrom] = useState(() => {
        const now = new Date();
        return toInputDate(addDays(now, -29));
    });
    const [customDateTo, setCustomDateTo] = useState(() => toInputDate(new Date()));

    const presetOptions = useMemo<Array<{ value: TimePreset; label: string }>>(() => ([
        { value: 'all_time', label: t('reports.range.preset.allTime') },
        { value: 'last_7_days', label: t('reports.range.preset.last7Days') },
        { value: 'last_30_days', label: t('reports.range.preset.last30Days') },
        { value: 'last_90_days', label: t('reports.range.preset.last90Days') },
        { value: 'this_month', label: t('reports.range.preset.thisMonth') },
        { value: 'last_month', label: t('reports.range.preset.lastMonth') },
        { value: 'ytd', label: t('reports.range.preset.ytd') },
        { value: 'last_6_months', label: t('reports.range.preset.last6Months') },
        { value: 'last_12_months', label: t('reports.range.preset.last12Months') },
        { value: 'custom', label: t('reports.range.preset.custom') },
    ]), [t]);

    const isCustomRangeInvalid = useMemo(() => {
        if (timePreset !== 'custom') return false;
        if (!customDateFrom || !customDateTo) return false;
        return customDateFrom > customDateTo;
    }, [timePreset, customDateFrom, customDateTo]);

    const dateRange = useMemo(() => {
        const today = new Date();
        today.setHours(0, 0, 0, 0);

        if (timePreset === 'custom') {
            return {
                from: customDateFrom || undefined,
                to: customDateTo || undefined,
                label: customDateFrom && customDateTo
                    ? `${customDateFrom} → ${customDateTo}`
                    : t('reports.range.preset.custom'),
            };
        }

        if (timePreset === 'all_time') {
            return {
                from: undefined,
                to: undefined,
                label: t('reports.range.preset.allTime'),
            };
        }

        if (timePreset === 'last_7_days') {
            return {
                from: toInputDate(addDays(today, -6)),
                to: toInputDate(today),
                label: t('reports.range.preset.last7Days'),
            };
        }

        if (timePreset === 'last_30_days') {
            return {
                from: toInputDate(addDays(today, -29)),
                to: toInputDate(today),
                label: t('reports.range.preset.last30Days'),
            };
        }

        if (timePreset === 'last_90_days') {
            return {
                from: toInputDate(addDays(today, -89)),
                to: toInputDate(today),
                label: t('reports.range.preset.last90Days'),
            };
        }

        if (timePreset === 'this_month') {
            const start = new Date(today.getFullYear(), today.getMonth(), 1);
            return {
                from: toInputDate(start),
                to: toInputDate(today),
                label: t('reports.range.preset.thisMonth'),
            };
        }

        if (timePreset === 'last_month') {
            const start = new Date(today.getFullYear(), today.getMonth() - 1, 1);
            const end = new Date(today.getFullYear(), today.getMonth(), 0);
            return {
                from: toInputDate(start),
                to: toInputDate(end),
                label: t('reports.range.preset.lastMonth'),
            };
        }

        if (timePreset === 'ytd') {
            const start = new Date(today.getFullYear(), 0, 1);
            return {
                from: toInputDate(start),
                to: toInputDate(today),
                label: t('reports.range.preset.ytd'),
            };
        }

        if (timePreset === 'last_12_months') {
            const start = new Date(today.getFullYear(), today.getMonth() - 11, 1);
            return {
                from: toInputDate(start),
                to: toInputDate(today),
                label: t('reports.range.preset.last12Months'),
            };
        }

        const start = new Date(today.getFullYear(), today.getMonth() - 5, 1);
        return {
            from: toInputDate(start),
            to: toInputDate(today),
            label: t('reports.range.preset.last6Months'),
        };
    }, [timePreset, customDateFrom, customDateTo, t]);

    const trendParams = useMemo(() => ({
        months: trendMonths,
        ...(!isCustomRangeInvalid && dateRange.from ? { date_from: dateRange.from } : {}),
        ...(!isCustomRangeInvalid && dateRange.to ? { date_to: dateRange.to } : {}),
    }), [trendMonths, dateRange.from, dateRange.to, isCustomRangeInvalid]);

    const spendingParams = useMemo(() => ({
        ...(!isCustomRangeInvalid && dateRange.from ? { date_from: dateRange.from } : {}),
        ...(!isCustomRangeInvalid && dateRange.to ? { date_to: dateRange.to } : {}),
    }), [dateRange.from, dateRange.to, isCustomRangeInvalid]);

    const transactionParams = useMemo(() => ({
        limit: 300,
        type: 'debit',
        status: 'completed',
        ...(!isCustomRangeInvalid && dateRange.from ? { date_from: dateRange.from } : {}),
        ...(!isCustomRangeInvalid && dateRange.to ? { date_to: dateRange.to } : {}),
    }), [dateRange.from, dateRange.to, isCustomRangeInvalid]);

    const {
        spendingByCategory,
        isLoading: isLoadingCategories,
        isError: isCategoriesError,
        error: categoriesError,
    } = useSpendingByCategory(spendingParams);
    const {
        monthlyTrend,
        isLoading: isLoadingTrend,
        isError: isTrendError,
        error: trendError,
    } = useMonthlyTrend(trendParams);
    const {
        transactions,
        isLoading: isLoadingTransactions,
        isError: isTransactionsError,
        error: transactionsError,
    } = useTransactions(transactionParams);

    const visibleTransactions = useMemo(
        () => transactions.filter((tx) => tx.entry_kind !== 'debt_principal'),
        [transactions],
    );

    const totalSpent = spendingByCategory.reduce((acc, row) => acc + Number(row.total), 0);
    const previousTrend = monthlyTrend.slice(0, -1);
    const previousMonthAvg = previousTrend.length
        ? previousTrend.reduce((acc, row) => acc + Number(row.expenses), 0) / previousTrend.length
        : 0;

    const topMerchantsMap = new Map<string, { amount: number; transactions: number; category: string }>();
    for (const tx of visibleTransactions) {
        const merchant = tx.merchant || tx.description || t('transactions.table.unknownMerchant');
        const current = topMerchantsMap.get(merchant) || {
            amount: 0,
            transactions: 0,
            category: tx.category?.name || t('transactions.table.uncategorized'),
        };
        current.amount += Number(tx.amount || 0);
        current.transactions += 1;
        topMerchantsMap.set(merchant, current);
    }

    const topMerchants = Array.from(topMerchantsMap.entries())
        .map(([merchant, data]) => ({ merchant, ...data }))
        .sort((a, b) => b.amount - a.amount)
        .slice(0, 5);

    const formatMonth = (value: string) => formatDate(value, { month: 'short', year: 'numeric' });

    return (
        <main className="mx-auto flex max-w-[1600px] flex-1 overflow-y-auto p-4 sm:p-8">
            <div className="w-full space-y-8">
                <div className="flex flex-col gap-2">
                    <nav className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                        <span className="hidden sm:inline">{t('detailedReport.breadcrumb.parent')}</span>
                        <span className="material-symbols-outlined hidden text-sm sm:inline">chevron_right</span>
                        <span className="font-medium text-slate-900 dark:text-slate-200">{t('detailedReport.breadcrumb.current')}</span>
                    </nav>
                    <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">{t('detailedReport.title')}</h1>
                        <div className="flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 shadow-sm dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200">
                            <span className="material-symbols-outlined text-[18px]">calendar_today</span>
                            <span>{dateRange.label}</span>
                        </div>
                    </div>
                </div>

                <section className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900 sm:p-6">
                    <div className="flex flex-col gap-4 lg:flex-row lg:items-end">
                        <label className="flex flex-col gap-1 text-xs font-semibold text-slate-500 dark:text-slate-400">
                            {t('reports.range.timeRange')}
                            <select
                                value={timePreset}
                                onChange={(e) => setTimePreset(e.target.value as TimePreset)}
                                className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                            >
                                {presetOptions.map((option) => (
                                    <option key={option.value} value={option.value}>
                                        {option.label}
                                    </option>
                                ))}
                            </select>
                        </label>

                        {timePreset === 'custom' && (
                            <>
                                <label className="flex flex-col gap-1 text-xs font-semibold text-slate-500 dark:text-slate-400">
                                    {t('reports.range.from')}
                                    <input
                                        type="date"
                                        value={customDateFrom}
                                        onChange={(e) => setCustomDateFrom(e.target.value)}
                                        className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                                    />
                                </label>
                                <label className="flex flex-col gap-1 text-xs font-semibold text-slate-500 dark:text-slate-400">
                                    {t('reports.range.to')}
                                    <input
                                        type="date"
                                        value={customDateTo}
                                        onChange={(e) => setCustomDateTo(e.target.value)}
                                        className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                                    />
                                </label>
                            </>
                        )}

                        <label className="flex flex-col gap-1 text-xs font-semibold text-slate-500 dark:text-slate-400">
                            {t('reports.range.trendWindow')}
                            <select
                                value={trendMonths}
                                onChange={(e) => setTrendMonths(Number(e.target.value))}
                                className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                            >
                                {[3, 6, 12, 24].map((month) => (
                                    <option key={month} value={month}>
                                        {month} {t('accounts.debt.monthUnit')}
                                    </option>
                                ))}
                            </select>
                        </label>
                    </div>
                    {isCustomRangeInvalid && (
                        <p className="mt-4 text-sm text-red-500">{t('reports.range.invalid')}</p>
                    )}
                </section>

                <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
                    <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900 lg:col-span-5">
                        <h2 className="mb-6 text-base font-bold text-slate-900 dark:text-white">
                            {t('detailedReport.summary.categoryDistribution')}
                        </h2>
                        <p className="text-3xl font-bold text-slate-900 dark:text-white">{formatCurrency(totalSpent)}</p>
                        <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                            {t('detailedReport.summary.totalCompletedDebit')}
                        </p>
                        <div className="mt-6 space-y-4">
                            {isLoadingCategories ? (
                                <p className="text-sm text-slate-500 dark:text-slate-400">{t('detailedReport.loading.categoryData')}</p>
                            ) : isCategoriesError ? (
                                <p className="text-sm text-red-500">{(categoriesError as Error)?.message || t('detailedReport.error.categoryData')}</p>
                            ) : spendingByCategory.length === 0 ? (
                                <p className="text-sm text-slate-500 dark:text-slate-400">{t('detailedReport.empty.categories')}</p>
                            ) : (
                                spendingByCategory.slice(0, 8).map((category) => (
                                    <div key={category.category_id} className="space-y-1.5">
                                        <div className="flex items-center justify-between text-xs font-semibold">
                                            <span className="text-slate-700 dark:text-slate-200">{category.category_name}</span>
                                            <span className="text-slate-500 dark:text-slate-400">{category.percentage.toFixed(1)}%</span>
                                        </div>
                                        <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                                            <div
                                                className="h-full rounded-full"
                                                style={{ width: `${Math.min(category.percentage, 100)}%`, backgroundColor: category.category_color }}
                                            ></div>
                                        </div>
                                    </div>
                                ))
                            )}
                        </div>
                    </section>

                    <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900 lg:col-span-7">
                        <h2 className="mb-6 text-base font-bold text-slate-900 dark:text-white">
                            {t('detailedReport.chart.monthlyExpenseTrend')}
                        </h2>
                        {isLoadingTrend ? (
                            <p className="text-sm text-slate-500 dark:text-slate-400">{t('detailedReport.loading.trendData')}</p>
                        ) : isTrendError ? (
                            <p className="text-sm text-red-500">{(trendError as Error)?.message || t('detailedReport.error.trendData')}</p>
                        ) : monthlyTrend.length === 0 ? (
                            <p className="text-sm text-slate-500 dark:text-slate-400">{t('detailedReport.empty.trend')}</p>
                        ) : (
                            <div className="space-y-3">
                                {monthlyTrend.map((row) => {
                                    const expenses = Number(row.expenses);
                                    const trendUp = previousMonthAvg > 0 && expenses > previousMonthAvg;
                                    return (
                                        <div key={row.month} className="rounded-lg border border-slate-100 p-3 dark:border-slate-800">
                                            <div className="flex items-center justify-between text-sm">
                                                <span className="font-semibold text-slate-900 dark:text-white">{formatMonth(row.month)}</span>
                                                <span className="font-semibold text-slate-700 dark:text-slate-200">{formatCurrency(expenses)}</span>
                                            </div>
                                            <div className="mt-1 flex items-center justify-between text-xs">
                                                <span className={trendUp ? 'text-red-500' : 'text-emerald-600'}>
                                                    {trendUp ? t('detailedReport.trend.aboveAverage') : t('detailedReport.trend.atOrBelowAverage')}
                                                </span>
                                                <span className="text-slate-500 dark:text-slate-400">
                                                    {t('detailedReport.trend.net')}: {formatCurrency(Number(row.net))}
                                                </span>
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        )}
                    </section>
                </div>

                <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
                    <div className="border-b border-slate-100 px-6 py-4 dark:border-slate-800">
                        <h2 className="text-base font-bold text-slate-900 dark:text-white">{t('detailedReport.chart.topMerchants')}</h2>
                    </div>
                    <div className="overflow-x-auto">
                        <table className="w-full min-w-[640px] text-left">
                            <thead className="bg-slate-50 dark:bg-slate-800/60">
                                <tr>
                                    <th className="px-6 py-3 text-[10px] font-bold uppercase tracking-wider text-slate-500">{t('detailedReport.table.rank')}</th>
                                    <th className="px-6 py-3 text-[10px] font-bold uppercase tracking-wider text-slate-500">{t('detailedReport.table.merchant')}</th>
                                    <th className="px-6 py-3 text-[10px] font-bold uppercase tracking-wider text-slate-500">{t('detailedReport.table.category')}</th>
                                    <th className="px-6 py-3 text-[10px] font-bold uppercase tracking-wider text-slate-500">{t('detailedReport.table.totalSpent')}</th>
                                    <th className="px-6 py-3 text-[10px] font-bold uppercase tracking-wider text-slate-500">{t('detailedReport.table.transactions')}</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                                {isLoadingTransactions ? (
                                    <tr>
                                        <td colSpan={5} className="px-6 py-8 text-center text-sm text-slate-500 dark:text-slate-400">
                                            {t('detailedReport.loading.merchantData')}
                                        </td>
                                    </tr>
                                ) : isTransactionsError ? (
                                    <tr>
                                        <td colSpan={5} className="px-6 py-8 text-center text-sm text-red-500">
                                            {(transactionsError as Error)?.message || t('detailedReport.error.merchantData')}
                                        </td>
                                    </tr>
                                ) : topMerchants.length === 0 ? (
                                    <tr>
                                        <td colSpan={5} className="px-6 py-8 text-center text-sm text-slate-500 dark:text-slate-400">
                                            {t('detailedReport.empty.merchants')}
                                        </td>
                                    </tr>
                                ) : (
                                    topMerchants.map((merchant, index) => (
                                        <tr key={merchant.merchant} className="hover:bg-slate-50/60 dark:hover:bg-slate-800/40">
                                            <td className="px-6 py-4 text-sm font-bold text-slate-400">#{index + 1}</td>
                                            <td className="px-6 py-4 text-sm font-semibold text-slate-900 dark:text-white">{merchant.merchant}</td>
                                            <td className="px-6 py-4 text-sm text-slate-600 dark:text-slate-300">{merchant.category}</td>
                                            <td className="px-6 py-4 text-sm font-semibold text-slate-900 dark:text-white">{formatCurrency(merchant.amount)}</td>
                                            <td className="px-6 py-4 text-sm text-slate-600 dark:text-slate-300">{merchant.transactions}</td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>
                </section>

                <section className="grid grid-cols-1 gap-4 pb-8 sm:grid-cols-2 sm:gap-6 lg:grid-cols-4">
                    {spendingByCategory.slice(0, 4).map((category) => (
                        <article key={category.category_id} className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
                            <div className="mb-3 flex items-center justify-between">
                                <span className="text-xs font-bold uppercase text-slate-500 dark:text-slate-400">{category.category_name}</span>
                                <span className="rounded-full bg-primary/10 px-2 py-0.5 text-[10px] font-bold text-primary">
                                    {category.percentage.toFixed(1)}%
                                </span>
                            </div>
                            <p className="text-lg font-bold text-slate-900 dark:text-white">{formatCurrency(Number(category.total))}</p>
                            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                                {t('detailedReport.cards.transactionsCount', { count: String(category.count) })}
                            </p>
                        </article>
                    ))}
                </section>
            </div>
        </main>
    );
};

export default DetailedReportPage;
