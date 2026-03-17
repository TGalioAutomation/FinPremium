import React, { useMemo } from 'react';
import { useI18n } from '../contexts/I18nContext';
import { useMonthlyTrend } from '../hooks/api/useTransactions';
import {
    buildDashboardChartPeriods,
    buildDashboardRangePeriods,
    toDashboardIsoDate,
} from '../lib/dashboardRange';
import type { DashboardRange } from '../lib/dashboardRange';

interface SpendingOverviewProps {
    readonly className?: string;
    readonly activeRange: DashboardRange;
    readonly onRangeChange: (range: DashboardRange) => void;
}

export const SpendingOverview: React.FC<SpendingOverviewProps> = ({
    className = '',
    activeRange,
    onRangeChange,
}) => {
    const { t, formatCurrency, formatDate } = useI18n();

    const trendParams = useMemo(() => buildDashboardRangePeriods(activeRange, new Date()).current, [activeRange]);
    const { monthlyTrend, isLoading, isError } = useMonthlyTrend(trendParams);

    const chartData = useMemo(() => {
        const periods = buildDashboardChartPeriods(activeRange, new Date());
        const rowMap = new Map<string, { income: number; expenses: number; net: number }>();

        monthlyTrend.forEach((row) => {
            const key = String(row.month).slice(0, 10);
            const income = Number(row.income) || 0;
            const expenses = Number(row.expenses) || 0;
            const net = Number(row.net);
            rowMap.set(key, {
                income,
                expenses,
                net: Number.isFinite(net) ? net : income - expenses,
            });
        });

        return periods.map((periodDate) => {
            const key = toDashboardIsoDate(periodDate);
            const values = rowMap.get(key) || { income: 0, expenses: 0, net: 0 };
            const shortLabel = activeRange === 'year'
                ? formatDate(periodDate, { month: 'short' })
                : activeRange === 'week'
                    ? formatDate(periodDate, { weekday: 'short' })
                    : formatDate(periodDate, { day: '2-digit' });
            const fullLabel = activeRange === 'year'
                ? formatDate(periodDate, { month: 'long', year: 'numeric' })
                : formatDate(periodDate, { weekday: 'long', day: 'numeric', month: 'short' });

            return {
                key,
                shortLabel,
                fullLabel,
                income: values.income,
                expenses: values.expenses,
                net: values.net,
            };
        });
    }, [activeRange, formatDate, monthlyTrend]);

    const summary = useMemo(() => {
        const totalExpenses = chartData.reduce((sum, row) => sum + row.expenses, 0);
        const totalIncome = chartData.reduce((sum, row) => sum + row.income, 0);
        const net = totalIncome - totalExpenses;
        const averageExpense = chartData.length ? totalExpenses / chartData.length : 0;
        return { totalExpenses, totalIncome, net, averageExpense };
    }, [chartData]);

    const maxValue = useMemo(
        () => Math.max(...chartData.map((row) => Math.max(row.expenses, row.income)), 1),
        [chartData],
    );
    const yAxisTicks = useMemo(() => [maxValue, maxValue / 2, 0], [maxValue]);
    const labelStep = activeRange === 'month' ? Math.max(1, Math.ceil(chartData.length / 10)) : 1;

    const rangeOptions: DashboardRange[] = ['week', 'month', 'year'];

    return (
        <div className={`bg-white dark:bg-slate-900 p-6 rounded-lg border border-slate-200 dark:border-slate-800 shadow-sm ${className}`}>
            <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-6 gap-4">
                <h2 className="text-lg font-bold text-slate-900 dark:text-white">{t('spendingOverview.title')}</h2>
                <div className="flex sm:inline-flex bg-slate-100 dark:bg-slate-800 p-1 rounded-lg self-start">
                    {rangeOptions.map((option) => {
                        const isActive = activeRange === option;
                        return (
                            <button
                                key={option}
                                type="button"
                                onClick={() => onRangeChange(option)}
                                aria-pressed={isActive}
                                className={`flex-1 sm:flex-none px-4 py-1.5 text-xs font-bold transition-colors cursor-pointer rounded-md ${
                                    isActive
                                        ? 'bg-white dark:bg-slate-700 text-primary shadow-sm'
                                        : 'text-slate-500 hover:text-slate-900 dark:hover:text-white'
                                }`}
                            >
                                {t(`spendingOverview.${option}`)}
                            </button>
                        );
                    })}
                </div>
            </div>

            {isLoading ? (
                <div className="h-64 flex justify-center items-center">
                    <div className="w-8 h-8 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin"></div>
                </div>
            ) : isError ? (
                <div className="h-64 flex items-center justify-center px-6 text-center text-sm text-amber-700">
                    {t('spendingOverview.error')}
                </div>
            ) : chartData.length === 0 ? (
                <div className="h-64 flex justify-center items-center text-slate-500 text-sm">
                    {t('spendingOverview.empty')}
                </div>
            ) : (
                <>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-4">
                        <div className="rounded-lg border border-slate-200 dark:border-slate-700 p-3">
                            <p className="text-[11px] text-slate-500 uppercase">{t('spendingOverview.totalExpenses')}</p>
                            <p className="text-sm font-bold text-slate-900 dark:text-white">{formatCurrency(summary.totalExpenses)}</p>
                        </div>
                        <div className="rounded-lg border border-slate-200 dark:border-slate-700 p-3">
                            <p className="text-[11px] text-slate-500 uppercase">{t('spendingOverview.totalIncome')}</p>
                            <p className="text-sm font-bold text-emerald-600">{formatCurrency(summary.totalIncome)}</p>
                        </div>
                        <div className="rounded-lg border border-slate-200 dark:border-slate-700 p-3">
                            <p className="text-[11px] text-slate-500 uppercase">{t('spendingOverview.net')}</p>
                            <p className={`text-sm font-bold ${summary.net >= 0 ? 'text-emerald-600' : 'text-rose-600'}`}>
                                {formatCurrency(summary.net)}
                            </p>
                        </div>
                        <div className="rounded-lg border border-slate-200 dark:border-slate-700 p-3">
                            <p className="text-[11px] text-slate-500 uppercase">{t('spendingOverview.averageExpense')}</p>
                            <p className="text-sm font-bold text-slate-900 dark:text-white">{formatCurrency(summary.averageExpense)}</p>
                        </div>
                    </div>

                    <div className="h-64 relative">
                        <div className="absolute left-0 top-0 bottom-0 w-20 pr-2 flex flex-col justify-between text-[11px] text-slate-400">
                            {yAxisTicks.map((tickValue, index) => (
                                <span key={`${tickValue}-${index}`} className="text-right truncate">
                                    {formatCurrency(tickValue)}
                                </span>
                            ))}
                        </div>

                        <div className="absolute left-20 right-0 top-0 bottom-0 pointer-events-none flex flex-col justify-between">
                            {yAxisTicks.map((tickValue, index) => (
                                <div key={`${tickValue}-${index}`} className="border-t border-dashed border-slate-200 dark:border-slate-700"></div>
                            ))}
                        </div>

                        <div className="h-full pl-20">
                            <div className="w-full h-full flex items-end gap-1 px-1">
                                {chartData.map((row) => {
                                    const expenseHeight = row.expenses > 0 ? Math.max((row.expenses / maxValue) * 100, 4) : 0;
                                    const incomeHeight = row.income > 0 ? Math.max((row.income / maxValue) * 100, 4) : 0;
                                    const tooltip = `${row.fullLabel} | ${t('spendingOverview.legend.expenses')}: ${formatCurrency(row.expenses)} | ${t('spendingOverview.legend.income')}: ${formatCurrency(row.income)} | ${t('spendingOverview.net')}: ${formatCurrency(row.net)}`;

                                    return (
                                        <div key={row.key} className="flex-1 min-w-0 h-full group">
                                            <div className="h-full w-full flex items-end justify-center gap-[3px]" title={tooltip}>
                                                <div
                                                    className="w-[44%] rounded-t-sm bg-primary/70 group-hover:bg-primary transition-colors"
                                                    style={{ height: `${expenseHeight}%` }}
                                                ></div>
                                                <div
                                                    className="w-[44%] rounded-t-sm bg-emerald-500/70 group-hover:bg-emerald-500 transition-colors"
                                                    style={{ height: `${incomeHeight}%` }}
                                                ></div>
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        </div>
                    </div>

                    <div className="flex mt-4 text-[11px] text-slate-500 font-medium pl-20">
                        {chartData.map((row, index) => {
                            const showLabel = index % labelStep === 0 || index === chartData.length - 1;
                            return (
                                <span key={`label-${row.key}`} className="flex-1 text-center truncate px-[1px]">
                                    {showLabel ? row.shortLabel : ''}
                                </span>
                            );
                        })}
                    </div>

                    <div className="mt-4 flex items-center gap-4 text-xs text-slate-500 pl-20">
                        <span className="inline-flex items-center gap-2">
                            <span className="h-2.5 w-2.5 rounded-sm bg-primary/80"></span>
                            {t('spendingOverview.legend.expenses')}
                        </span>
                        <span className="inline-flex items-center gap-2">
                            <span className="h-2.5 w-2.5 rounded-sm bg-emerald-500/80"></span>
                            {t('spendingOverview.legend.income')}
                        </span>
                    </div>
                </>
            )}
        </div>
    );
};

export default SpendingOverview;
