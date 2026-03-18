import React, { useMemo, useState } from 'react';
import { NavLink } from 'react-router-dom';
import { KPICard } from '../components/KPICard';
import { SpendingOverview } from '../components/SpendingOverview';
import { RecentTransactions } from '../components/RecentTransactions';
import { DashboardCategoryChart } from '../components/DashboardCategoryChart';
import { DashboardBudgetCard } from '../components/DashboardBudgetCard';
import { DashboardDebtCard } from '../components/DashboardDebtCard';
import { DashboardPaymentRadar } from '../components/DashboardPaymentRadar';
import { DashboardFamilyEventsCard } from '../components/DashboardFamilyEventsCard';
import { useI18n } from '../contexts/I18nContext';
import { useMonthlyTrend, useTransactions } from '../hooks/api/useTransactions';
import { useAccounts } from '../hooks/api/useAccounts';
import { useRecurringPayments } from '../hooks/api/useRecurring';
import { buildDashboardRangePeriods } from '../lib/dashboardRange';
import type { DashboardRange } from '../lib/dashboardRange';

interface DashboardPageProps {
  readonly className?: string;
}

const DashboardPage: React.FC<DashboardPageProps> = () => {
  const { t, formatCurrency, formatNumber } = useI18n();
  const [activeRange, setActiveRange] = useState<DashboardRange>('month');
  const { accounts, totals, isLoadingTotals: isAccLoading } = useAccounts();
  const workspaceCurrencies = useMemo(() => {
    const codes = accounts.map((account) => account.currency).filter(Boolean);
    return Array.from(new Set(codes)).sort();
  }, [accounts]);
  const hasMixedCurrencies = workspaceCurrencies.length > 1;
  const {
    payments: recurringPayments,
    isLoading: isRecurringLoading,
    isError: isRecurringError,
    error: recurringError,
  } = useRecurringPayments({ status: 'active', ordering: 'next_due_date' });
  const {
    transactions: reminderTransactions,
    isLoading: isReminderTransactionsLoading,
    isError: isReminderTransactionsError,
    error: reminderTransactionsError,
  } = useTransactions({ limit: 16, type: 'debit', status: 'completed' });
  const rangePeriods = useMemo(() => buildDashboardRangePeriods(activeRange, new Date()), [activeRange]);

  const {
    monthlyTrend: currentTrend,
    isLoading: isCurrentTrendLoading,
  } = useMonthlyTrend(rangePeriods.current);
  const {
    monthlyTrend: previousTrend,
    isLoading: isPreviousTrendLoading,
  } = useMonthlyTrend(rangePeriods.previous);

  const trendTotals = useMemo(() => {
    const current = currentTrend.reduce(
      (acc, row) => ({
        income: acc.income + (Number(row.income) || 0),
        expenses: acc.expenses + (Number(row.expenses) || 0),
      }),
      { income: 0, expenses: 0 },
    );
    const previous = previousTrend.reduce(
      (acc, row) => ({
        income: acc.income + (Number(row.income) || 0),
        expenses: acc.expenses + (Number(row.expenses) || 0),
      }),
      { income: 0, expenses: 0 },
    );

    return { current, previous };
  }, [currentTrend, previousTrend]);

  const toChangeLabel = (currentValue: number, previousValue: number): string | undefined => {
    if (previousValue <= 0) {
      return undefined;
    }

    const percent = ((currentValue - previousValue) / previousValue) * 100;
    const sign = percent > 0 ? '+' : percent < 0 ? '-' : '';
    const absValue = formatNumber(Math.abs(percent), {
      minimumFractionDigits: 1,
      maximumFractionDigits: 1,
    });

    return `${sign}${absValue}%`;
  };

  const incomeChange = toChangeLabel(trendTotals.current.income, trendTotals.previous.income);
  const spendingChange = toChangeLabel(trendTotals.current.expenses, trendTotals.previous.expenses);

  if (isAccLoading || isCurrentTrendLoading || isPreviousTrendLoading) {
    return (
      <div className="flex-1 flex justify-center items-center h-full">
        <div className="w-8 h-8 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  return (
    <main className="flex-1 p-4 sm:p-8 space-y-8 overflow-x-hidden">
      {hasMixedCurrencies && (
        <section className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-4 text-amber-900">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
            <div className="flex items-start gap-3">
              <span className="material-symbols-outlined mt-0.5 text-[20px] text-amber-700">warning</span>
              <div className="min-w-0">
                <p className="text-sm font-bold">{t('currencyGuard.title')}</p>
                <p className="mt-1 text-sm text-amber-800">
                  {t('currencyGuard.body', { currencies: workspaceCurrencies.join(', ') })}
                </p>
              </div>
            </div>
            <NavLink
              to="/accounts"
              className="inline-flex items-center justify-center gap-2 rounded-lg bg-amber-900 px-4 py-2 text-sm font-bold text-white hover:bg-amber-800"
            >
              {t('currencyGuard.cta')}
            </NavLink>
          </div>
        </section>
      )}

      {/* KPI Cards Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
        <KPICard
          title={t('dashboard.kpi.totalBalance')}
          value={formatCurrency(totals?.net_balance)}
          icon="account_balance_wallet"
          colors={{ bgLight: 'bg-emerald-50', bgDark: 'dark:bg-emerald-500/10', text: 'text-emerald-500' }}
        />
        <KPICard
          title={t('dashboard.kpi.monthlyIncome')}
          value={formatCurrency(trendTotals.current.income)}
          change={incomeChange}
          icon="trending_up"
          colors={{ bgLight: 'bg-blue-50', bgDark: 'dark:bg-blue-500/10', text: 'text-blue-500' }}
        />
        <KPICard
          title={t('dashboard.kpi.monthlySpend')}
          value={formatCurrency(trendTotals.current.expenses)}
          change={spendingChange}
          icon="pie_chart"
          colors={{ bgLight: 'bg-purple-50', bgDark: 'dark:bg-purple-500/10', text: 'text-purple-500' }}
        />
        <KPICard
          title={t('dashboard.kpi.creditUsed')}
          value={formatCurrency(totals?.total_credit_used)}
          icon="credit_card"
          colors={{ bgLight: 'bg-orange-50', bgDark: 'dark:bg-orange-500/10', text: 'text-orange-500' }}
        />
      </div>

      <DashboardPaymentRadar
        accounts={accounts}
        payments={recurringPayments}
        transactions={reminderTransactions}
        isLoading={isRecurringLoading || isReminderTransactionsLoading}
        isError={isRecurringError || isReminderTransactionsError}
        error={recurringError || reminderTransactionsError}
      />

      {/* Main Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <SpendingOverview
          className="lg:col-span-2"
          activeRange={activeRange}
          onRangeChange={setActiveRange}
        />
        <DashboardCategoryChart className="lg:col-span-1" activeRange={activeRange} />
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        <DashboardDebtCard accounts={accounts} totals={totals} />
        <DashboardBudgetCard />
        <DashboardFamilyEventsCard />
      </div>

      {/* Recent Transactions */}
      <RecentTransactions />
    </main>
  );
};

export default DashboardPage;
