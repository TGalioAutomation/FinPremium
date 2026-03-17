import React, { useMemo, useState } from 'react';
import { useMonthlyTrend, useSpendingByCategory } from '../hooks/api/useTransactions';
import { useI18n } from '../contexts/I18nContext';

const toInputDate = (date: Date) => {
    const year = date.getFullYear();
    const month = `${date.getMonth() + 1}`.padStart(2, '0');
    const day = `${date.getDate()}`.padStart(2, '0');
    return `${year}-${month}-${day}`;
};

const monthDiffInclusive = (from: string, to: string) => {
    const fromDate = new Date(`${from}T00:00:00`);
    const toDate = new Date(`${to}T00:00:00`);
    if (Number.isNaN(fromDate.getTime()) || Number.isNaN(toDate.getTime())) return 6;
    const diff = (toDate.getFullYear() - fromDate.getFullYear()) * 12 + (toDate.getMonth() - fromDate.getMonth()) + 1;
    return Math.max(1, Math.min(diff, 120));
};

type ReportsTimePreset =
    | 'last_3_months'
    | 'last_6_months'
    | 'last_12_months'
    | 'ytd'
    | 'all_time'
    | 'custom';

const ReportsPage: React.FC = () => {
    const { t, formatCurrency, formatDate } = useI18n();
    const [timePreset, setTimePreset] = useState<ReportsTimePreset>('last_6_months');
    const [customDateFrom, setCustomDateFrom] = useState(() => {
        const now = new Date();
        return toInputDate(new Date(now.getFullYear(), now.getMonth() - 5, 1));
    });
    const [customDateTo, setCustomDateTo] = useState(() => toInputDate(new Date()));

    const presetOptions = useMemo<Array<{ value: ReportsTimePreset; label: string }>>(() => ([
        { value: 'last_3_months', label: t('reports.range.preset.last3Months') },
        { value: 'last_6_months', label: t('reports.range.preset.last6Months') },
        { value: 'last_12_months', label: t('reports.range.preset.last12Months') },
        { value: 'ytd', label: t('reports.range.preset.ytd') },
        { value: 'all_time', label: t('reports.range.preset.allTime') },
        { value: 'custom', label: t('reports.range.preset.custom') },
    ]), [t]);

    const isCustomRangeInvalid = useMemo(() => {
        if (timePreset !== 'custom') return false;
        if (!customDateFrom || !customDateTo) return false;
        return customDateFrom > customDateTo;
    }, [timePreset, customDateFrom, customDateTo]);

    const rangeConfig = useMemo(() => {
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        const firstDayOfCurrentMonth = new Date(today.getFullYear(), today.getMonth(), 1);

        if (timePreset === 'custom') {
            return {
                label: customDateFrom && customDateTo
                    ? `${customDateFrom} → ${customDateTo}`
                    : t('reports.range.preset.custom'),
                dateFrom: customDateFrom || undefined,
                dateTo: customDateTo || undefined,
                months: monthDiffInclusive(customDateFrom, customDateTo),
            };
        }

        if (timePreset === 'all_time') {
            return {
                label: t('reports.range.preset.allTime'),
                dateFrom: undefined,
                dateTo: undefined,
                months: 120,
            };
        }

        if (timePreset === 'ytd') {
            const yearStart = new Date(today.getFullYear(), 0, 1);
            return {
                label: t('reports.range.preset.ytd'),
                dateFrom: toInputDate(yearStart),
                dateTo: toInputDate(today),
                months: today.getMonth() + 1,
            };
        }

        const months = timePreset === 'last_3_months' ? 3 : timePreset === 'last_12_months' ? 12 : 6;
        const start = new Date(firstDayOfCurrentMonth.getFullYear(), firstDayOfCurrentMonth.getMonth() - (months - 1), 1);
        return {
            label: presetOptions.find((option) => option.value === timePreset)?.label || t('reports.range.preset.last6Months'),
            dateFrom: toInputDate(start),
            dateTo: toInputDate(today),
            months,
        };
    }, [timePreset, customDateFrom, customDateTo, presetOptions, t]);

    const trendParams = useMemo(() => ({
        months: rangeConfig.months,
        ...(!isCustomRangeInvalid && rangeConfig.dateFrom ? { date_from: rangeConfig.dateFrom } : {}),
        ...(!isCustomRangeInvalid && rangeConfig.dateTo ? { date_to: rangeConfig.dateTo } : {}),
    }), [rangeConfig.months, rangeConfig.dateFrom, rangeConfig.dateTo, isCustomRangeInvalid]);

    const categoryParams = useMemo(() => ({
        ...(!isCustomRangeInvalid && rangeConfig.dateFrom ? { date_from: rangeConfig.dateFrom } : {}),
        ...(!isCustomRangeInvalid && rangeConfig.dateTo ? { date_to: rangeConfig.dateTo } : {}),
    }), [rangeConfig.dateFrom, rangeConfig.dateTo, isCustomRangeInvalid]);

    const { monthlyTrend, isLoading: isLoadingTrend } = useMonthlyTrend(trendParams);
    const { spendingByCategory, isLoading: isLoadingCategories } = useSpendingByCategory(categoryParams);

    const totalIncome = monthlyTrend.reduce((sum, row) => sum + Number(row.income), 0);
    const totalExpenses = monthlyTrend.reduce((sum, row) => sum + Number(row.expenses), 0);
    const netSavings = totalIncome - totalExpenses;
    const highestMonthlyIncome = monthlyTrend.reduce((max, row) => Math.max(max, Number(row.income)), 1);
    const highestMonthlyExpense = monthlyTrend.reduce((max, row) => Math.max(max, Number(row.expenses)), 1);
    const formatMonth = (value: string) => formatDate(value, { month: 'short', year: 'numeric' });

    return (
        <main className="flex-1 overflow-y-auto p-4 sm:p-8">
            <div className="mx-auto max-w-6xl space-y-8 pb-8">
                <div className="flex flex-col gap-4">
                    <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                        <h1 className="text-2xl font-bold leading-tight text-slate-900 dark:text-white">
                            {t('reports.page.title')}
                        </h1>
                        <div className="flex w-full items-center justify-between gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 shadow-sm dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 sm:w-auto sm:justify-start">
                            <span className="material-symbols-outlined text-sm">calendar_today</span>
                            <span>{rangeConfig.label}</span>
                        </div>
                    </div>

                    <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900">
                        <div className="flex flex-col gap-4 lg:flex-row lg:items-end">
                            <label className="flex flex-col gap-1 text-xs font-semibold text-slate-500 dark:text-slate-400">
                                {t('reports.range.timeRange')}
                                <select
                                    value={timePreset}
                                    onChange={(event) => setTimePreset(event.target.value as ReportsTimePreset)}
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
                                            onChange={(event) => setCustomDateFrom(event.target.value)}
                                            className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                                        />
                                    </label>
                                    <label className="flex flex-col gap-1 text-xs font-semibold text-slate-500 dark:text-slate-400">
                                        {t('reports.range.to')}
                                        <input
                                            type="date"
                                            value={customDateTo}
                                            onChange={(event) => setCustomDateTo(event.target.value)}
                                            className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                                        />
                                    </label>
                                </>
                            )}
                        </div>
                        {isCustomRangeInvalid && (
                            <p className="mt-3 text-sm text-red-500">{t('reports.range.invalid')}</p>
                        )}
                    </div>
                </div>

                <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
                    <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
                        <p className="mb-1 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                            {t('reports.summary.totalIncome')}
                        </p>
                        <h3 className="text-2xl font-bold text-slate-900 dark:text-white">{formatCurrency(totalIncome)}</h3>
                        <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                            {isLoadingTrend ? t('common.loading') : rangeConfig.label}
                        </p>
                    </div>
                    <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
                        <p className="mb-1 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                            {t('reports.summary.totalExpenses')}
                        </p>
                        <h3 className="text-2xl font-bold text-slate-900 dark:text-white">{formatCurrency(totalExpenses)}</h3>
                        <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                            {isLoadingTrend ? t('common.loading') : rangeConfig.label}
                        </p>
                    </div>
                    <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
                        <p className="mb-1 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                            {t('reports.summary.netSavings')}
                        </p>
                        <h3 className={`text-2xl font-bold ${netSavings >= 0 ? 'text-emerald-600' : 'text-red-600'}`}>
                            {formatCurrency(netSavings)}
                        </h3>
                        <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                            {isLoadingTrend ? t('common.loading') : t('reports.summary.netFormula')}
                        </p>
                    </div>
                </div>

                <div className="grid grid-cols-1 gap-6 lg:grid-cols-5">
                    <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900 lg:col-span-3">
                        <div className="mb-6 flex items-center justify-between">
                            <h2 className="font-bold text-slate-900 dark:text-white">{t('reports.chart.incomeVsExpenses')}</h2>
                            {isLoadingTrend && <span className="text-xs text-slate-500 dark:text-slate-400">{t('common.loading')}</span>}
                        </div>
                        {monthlyTrend.length === 0 ? (
                            <p className="text-sm text-slate-500 dark:text-slate-400">{t('reports.chart.emptyTrend')}</p>
                        ) : (
                            <div className="flex h-64 items-end gap-3">
                                {monthlyTrend.map((row) => {
                                    const income = Number(row.income);
                                    const expenses = Number(row.expenses);
                                    const incomeHeight = Math.max((income / highestMonthlyIncome) * 100, 4);
                                    const expenseHeight = Math.max((expenses / highestMonthlyExpense) * 100, 4);

                                    return (
                                        <div key={row.month} className="flex h-full flex-1 flex-col items-center gap-2">
                                            <div className="flex h-full w-full items-end justify-center gap-1">
                                                <div className="w-1/2 rounded-t-[4px] bg-primary" style={{ height: `${incomeHeight}%` }}></div>
                                                <div className="w-1/2 rounded-t-[4px] bg-blue-300 dark:bg-blue-500/70" style={{ height: `${expenseHeight}%` }}></div>
                                            </div>
                                            <span className="text-[10px] font-bold text-slate-400">{formatMonth(row.month)}</span>
                                        </div>
                                    );
                                })}
                            </div>
                        )}
                    </div>

                    <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900 lg:col-span-2">
                        <div className="mb-6 flex items-center justify-between">
                            <h2 className="font-bold text-slate-900 dark:text-white">{t('reports.chart.categoryBreakdown')}</h2>
                            {isLoadingCategories && <span className="text-xs text-slate-500 dark:text-slate-400">{t('common.loading')}</span>}
                        </div>
                        <div className="space-y-4">
                            {spendingByCategory.length === 0 ? (
                                <p className="text-sm text-slate-500 dark:text-slate-400">{t('reports.chart.emptyCategories')}</p>
                            ) : (
                                spendingByCategory.slice(0, 6).map((row) => (
                                    <div key={row.category_id} className="space-y-1.5">
                                        <div className="flex justify-between text-xs font-semibold">
                                            <span className="text-slate-700 dark:text-slate-200">{row.category_name}</span>
                                            <span className="text-slate-500 dark:text-slate-400">{formatCurrency(Number(row.total))}</span>
                                        </div>
                                        <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                                            <div
                                                className="h-full rounded-full bg-primary"
                                                style={{ width: `${Math.min(row.percentage, 100)}%` }}
                                            ></div>
                                        </div>
                                    </div>
                                ))
                            )}
                        </div>
                    </div>
                </div>

                <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
                    <div className="border-b border-slate-200 px-6 py-4 dark:border-slate-800">
                        <h2 className="font-bold text-slate-900 dark:text-white">{t('reports.table.title')}</h2>
                    </div>
                    <div className="overflow-x-auto">
                        <table className="w-full min-w-[520px] text-left">
                            <thead>
                                <tr className="bg-slate-50 dark:bg-slate-800/60">
                                    <th className="px-6 py-3 text-[10px] font-bold uppercase tracking-widest text-slate-400">{t('reports.table.month')}</th>
                                    <th className="px-6 py-3 text-[10px] font-bold uppercase tracking-widest text-slate-400">{t('reports.table.income')}</th>
                                    <th className="px-6 py-3 text-[10px] font-bold uppercase tracking-widest text-slate-400">{t('reports.table.expenses')}</th>
                                    <th className="px-6 py-3 text-[10px] font-bold uppercase tracking-widest text-slate-400">{t('reports.table.net')}</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                                {monthlyTrend.length === 0 ? (
                                    <tr>
                                        <td colSpan={4} className="px-6 py-8 text-center text-sm text-slate-500 dark:text-slate-400">
                                            {t('reports.table.empty')}
                                        </td>
                                    </tr>
                                ) : (
                                    monthlyTrend.map((row) => {
                                        const net = Number(row.net);
                                        return (
                                            <tr key={row.month} className="transition-colors hover:bg-slate-50/70 dark:hover:bg-slate-800/40">
                                                <td className="px-6 py-4 text-sm font-semibold text-slate-900 dark:text-white">{formatMonth(row.month)}</td>
                                                <td className="px-6 py-4 text-sm text-slate-600 dark:text-slate-300">{formatCurrency(Number(row.income))}</td>
                                                <td className="px-6 py-4 text-sm text-slate-600 dark:text-slate-300">{formatCurrency(Number(row.expenses))}</td>
                                                <td className={`px-6 py-4 text-sm font-semibold ${net >= 0 ? 'text-emerald-600' : 'text-red-600'}`}>
                                                    {formatCurrency(net)}
                                                </td>
                                            </tr>
                                        );
                                    })
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        </main>
    );
};

export default ReportsPage;
