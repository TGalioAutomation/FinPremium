import React, { useMemo } from 'react';
import { NavLink } from 'react-router-dom';
import { useI18n } from '../contexts/I18nContext';
import { isDebtAccountType, isDebtLabel } from '../lib/accounts';
import type { BankAccount } from '../services/api/accountService';
import type { RecurringPayment } from '../services/api/recurringService';
import type { Transaction } from '../services/api/transactionService';

interface DashboardPaymentRadarProps {
  readonly className?: string;
  readonly accounts: BankAccount[];
  readonly payments: RecurringPayment[];
  readonly transactions: Transaction[];
  readonly isLoading?: boolean;
  readonly isError?: boolean;
  readonly error?: unknown;
}

type UpcomingItem = {
  id: string;
  merchant: string;
  amount: number;
  dueAt: string;
  daysLeft: number;
  autoPay: boolean | null;
  frequencyLabel: string | null;
  categoryLabel: string | null;
  accountLabel: string | null;
  sourceLabel: string | null;
};

type PaidItem = {
  id: string;
  merchant: string;
  amount: number;
  paidAt: string;
  categoryLabel: string | null;
  sourceLabel: string | null;
  autoPay: boolean | null;
};

const DAY_IN_MS = 1000 * 60 * 60 * 24;
const UPCOMING_WINDOW_DAYS = 14;
const PAID_WINDOW_DAYS = 21;
const MAX_ROWS = 4;
const PAID_CATEGORY_NAMES = new Set(['subscriptions', 'utilities', 'insurance', 'housing']);
const PAID_KEYWORDS = ['bill', 'payment', 'premium', 'subscription', 'membership', 'autopay', 'rent', 'loan'];
const ACCENT_STYLES = [
  'bg-blue-50 text-blue-700 dark:bg-blue-500/10 dark:text-blue-300',
  'bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-300',
  'bg-amber-50 text-amber-700 dark:bg-amber-500/10 dark:text-amber-300',
  'bg-violet-50 text-violet-700 dark:bg-violet-500/10 dark:text-violet-300',
];

const normalizeText = (value?: string | null) => (value || '').trim().toLowerCase();

const startOfDay = (value: Date | string) => {
  const date = value instanceof Date ? new Date(value) : new Date(value);
  date.setHours(0, 0, 0, 0);
  return date;
};

const getDaysFromToday = (value: Date | string) => {
  const target = startOfDay(value);
  const today = startOfDay(new Date());
  return Math.round((target.getTime() - today.getTime()) / DAY_IN_MS);
};

const getInitials = (value?: string | null) => {
  const words = (value || '')
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2);

  if (words.length === 0) {
    return '?';
  }

  return words.map((word) => word.charAt(0).toUpperCase()).join('');
};

const formatDueTone = (daysLeft: number) => {
  if (daysLeft < 0) return 'bg-rose-100 text-rose-700 dark:bg-rose-500/15 dark:text-rose-300';
  if (daysLeft === 0) return 'bg-amber-100 text-amber-700 dark:bg-amber-500/15 dark:text-amber-300';
  if (daysLeft <= 3) return 'bg-orange-100 text-orange-700 dark:bg-orange-500/15 dark:text-orange-300';
  return 'bg-blue-100 text-blue-700 dark:bg-blue-500/15 dark:text-blue-300';
};

const formatPaidTone = (daysAgo: number) => {
  if (daysAgo <= 1) return 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300';
  if (daysAgo <= 7) return 'bg-teal-100 text-teal-700 dark:bg-teal-500/15 dark:text-teal-300';
  return 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300';
};

export const DashboardPaymentRadar: React.FC<DashboardPaymentRadarProps> = ({
  className = '',
  accounts,
  payments,
  transactions,
  isLoading = false,
  isError = false,
  error,
}) => {
  const { t, formatCurrency, formatDate } = useI18n();

  const recurringByMerchant = useMemo(() => {
    return new Map(
      payments
        .filter((payment) => Boolean(payment.merchant))
        .map((payment) => [normalizeText(payment.merchant), payment]),
    );
  }, [payments]);

  const upcomingItems = useMemo<UpcomingItem[]>(() => {
    const recurringItems = payments
      .filter((payment) => payment.status === 'active')
      .map((payment) => ({
        id: `rec-${payment.id}`,
        merchant: payment.merchant,
        amount: Number(payment.amount) || 0,
        dueAt: payment.next_due_date,
        daysLeft: getDaysFromToday(payment.next_due_date),
        autoPay: payment.auto_pay,
        frequencyLabel: t(`recurring.table.frequency.${payment.frequency}`),
        categoryLabel: payment.category_name || null,
        accountLabel: payment.account_name || null,
        sourceLabel: null,
      }))
      .sort((left, right) => left.daysLeft - right.daysLeft);

    const debtItems = accounts
      .filter((account) => isDebtAccountType(account.account_type) && Boolean(account.next_due_date))
      .map((account) => {
        const debtAmount = Math.abs(Number(account.balance) || 0);
        const dueAmount = Number(account.minimum_payment) > 0 ? Number(account.minimum_payment) : debtAmount * 0.05;

        return {
          id: `debt-${account.id}`,
          merchant: account.account_name,
          amount: dueAmount,
          dueAt: account.next_due_date || new Date().toISOString(),
          daysLeft: getDaysFromToday(account.next_due_date || new Date().toISOString()),
          autoPay: null,
          frequencyLabel: null,
          categoryLabel: null,
          accountLabel: account.institution_name || null,
          sourceLabel: t('dashboard.reminders.debtPayment'),
        };
      });

    const mergedItems = [...recurringItems, ...debtItems].sort((left, right) => left.daysLeft - right.daysLeft);
    const dueSoon = mergedItems.filter((payment) => payment.daysLeft <= UPCOMING_WINDOW_DAYS);
    return (dueSoon.length > 0 ? dueSoon : mergedItems).slice(0, MAX_ROWS);
  }, [accounts, payments, t]);

  const paidItems = useMemo<PaidItem[]>(() => {
    const items: PaidItem[] = [];
    const seen = new Set<string>();

    const pushItem = (item: PaidItem) => {
      const dedupeKey = `${normalizeText(item.merchant)}-${startOfDay(item.paidAt).toISOString()}`;
      if (seen.has(dedupeKey)) {
        return;
      }
      seen.add(dedupeKey);
      items.push(item);
    };

    const reminderTransactions = transactions
      .filter((transaction) => transaction.type === 'debit' && transaction.status === 'completed')
      .filter((transaction) => {
        const merchantKey = normalizeText(transaction.merchant || transaction.merchant_name);
        const categoryName = normalizeText(transaction.category?.name);
        const details = normalizeText(
          `${transaction.merchant || transaction.merchant_name || ''} ${transaction.description || ''} ${transaction.category?.name || ''}`,
        );

        return recurringByMerchant.has(merchantKey)
          || Boolean(transaction.entry_kind && transaction.entry_kind !== 'standard')
          || isDebtLabel(transaction.category?.name)
          || isDebtLabel(transaction.merchant || transaction.merchant_name)
          || PAID_CATEGORY_NAMES.has(categoryName)
          || PAID_KEYWORDS.some((keyword) => details.includes(keyword));
      })
      .sort((left, right) => new Date(right.date).getTime() - new Date(left.date).getTime());

    reminderTransactions.forEach((transaction) => {
      const merchantKey = normalizeText(transaction.merchant || transaction.merchant_name);
      const recurringMatch = recurringByMerchant.get(merchantKey);
      pushItem({
        id: `tx-${transaction.id}`,
        merchant: transaction.merchant || transaction.merchant_name || t('recentTransactions.unknownMerchant'),
        amount: Math.abs(Number(transaction.amount) || 0),
        paidAt: transaction.date,
        categoryLabel: transaction.category?.name || null,
        sourceLabel: recurringMatch
          ? t(`recurring.table.frequency.${recurringMatch.frequency}`)
          : transaction.entry_kind && transaction.entry_kind !== 'standard'
            ? t('dashboard.reminders.debtPayment')
            : t('status.completed'),
        autoPay: recurringMatch?.auto_pay ?? null,
      });
    });

    payments
      .filter((payment) => payment.last_charged_at)
      .sort((left, right) => new Date(right.last_charged_at || 0).getTime() - new Date(left.last_charged_at || 0).getTime())
      .forEach((payment) => {
        if (!payment.last_charged_at) {
          return;
        }

        pushItem({
          id: `rec-${payment.id}`,
          merchant: payment.merchant,
          amount: Math.abs(Number(payment.amount) || 0),
          paidAt: payment.last_charged_at,
          categoryLabel: payment.category_name || null,
          sourceLabel: t(`recurring.table.frequency.${payment.frequency}`),
          autoPay: payment.auto_pay,
        });
      });

    const recentWindowItems = items
      .filter((item) => getDaysFromToday(item.paidAt) >= -PAID_WINDOW_DAYS)
      .sort((left, right) => new Date(right.paidAt).getTime() - new Date(left.paidAt).getTime());

    const fallbackItems = transactions
      .filter((transaction) => transaction.type === 'debit' && transaction.status === 'completed')
      .sort((left, right) => new Date(right.date).getTime() - new Date(left.date).getTime())
      .map((transaction) => ({
        id: `fallback-${transaction.id}`,
        merchant: transaction.merchant || transaction.merchant_name || t('recentTransactions.unknownMerchant'),
        amount: Math.abs(Number(transaction.amount) || 0),
        paidAt: transaction.date,
        categoryLabel: transaction.category?.name || null,
        sourceLabel: t('status.completed'),
        autoPay: null,
      }))
      .filter((item) => !seen.has(`${normalizeText(item.merchant)}-${startOfDay(item.paidAt).toISOString()}`));

    return [...recentWindowItems, ...fallbackItems].slice(0, MAX_ROWS);
  }, [payments, recurringByMerchant, t, transactions]);

  const dueTotal = useMemo(
    () => upcomingItems.reduce((sum, item) => sum + (Number(item.amount) || 0), 0),
    [upcomingItems],
  );

  const paidTotal = useMemo(
    () => paidItems.reduce((sum, item) => sum + item.amount, 0),
    [paidItems],
  );

  return (
    <section className={`bg-white dark:bg-slate-900 rounded-lg border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden ${className}`}>
      <div className="border-b border-slate-200 dark:border-slate-800 bg-[linear-gradient(135deg,rgba(37,99,235,0.10),rgba(14,165,233,0.02)_55%,rgba(255,255,255,0)_100%)] dark:bg-[linear-gradient(135deg,rgba(37,99,235,0.16),rgba(15,23,42,0.2)_55%,rgba(15,23,42,0)_100%)] p-6">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
          <div className="max-w-2xl">
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">{t('dashboard.reminders.title')}</h2>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">{t('dashboard.reminders.subtitle')}</p>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="min-w-[140px] rounded-xl border border-slate-200/80 bg-white/90 px-4 py-3 dark:border-slate-700 dark:bg-slate-900/70">
              <p className="text-[11px] uppercase tracking-[0.16em] text-slate-500">{t('dashboard.reminders.upcomingTitle')}</p>
              <p className="mt-2 text-lg font-bold text-slate-900 dark:text-white">{formatCurrency(dueTotal)}</p>
              <p className="text-xs text-slate-500 dark:text-slate-400">{t('dashboard.reminders.countLabel', { count: upcomingItems.length })}</p>
            </div>
            <div className="min-w-[140px] rounded-xl border border-slate-200/80 bg-white/90 px-4 py-3 dark:border-slate-700 dark:bg-slate-900/70">
              <p className="text-[11px] uppercase tracking-[0.16em] text-slate-500">{t('dashboard.reminders.paidTitle')}</p>
              <p className="mt-2 text-lg font-bold text-slate-900 dark:text-white">{formatCurrency(paidTotal)}</p>
              <p className="text-xs text-slate-500 dark:text-slate-400">{t('dashboard.reminders.countLabel', { count: paidItems.length })}</p>
            </div>
          </div>
        </div>
      </div>

      {isLoading ? (
        <div className="px-6 py-10 text-center text-slate-500">
          <div className="w-8 h-8 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin mx-auto mb-3"></div>
          {t('dashboard.reminders.loading')}
        </div>
      ) : isError ? (
        <div className="px-6 py-10 text-center text-sm text-amber-700">
          {(error as Error)?.message || t('dashboard.reminders.error')}
        </div>
      ) : (
        <div className="grid grid-cols-1 xl:grid-cols-2 divide-y xl:divide-y-0 xl:divide-x divide-slate-200 dark:divide-slate-800">
          <div className="p-6">
            <div className="flex items-start justify-between gap-3 mb-4">
              <div>
                <h3 className="text-base font-bold text-slate-900 dark:text-white">{t('dashboard.reminders.upcomingTitle')}</h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">{t('dashboard.reminders.upcomingHint', { count: upcomingItems.length })}</p>
              </div>
              <NavLink to="/recurring" className="text-sm font-bold text-primary hover:underline">
                {t('dashboard.reminders.upcomingCta')}
              </NavLink>
            </div>

            {upcomingItems.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-slate-200 dark:border-slate-700 px-4 py-8 text-center text-sm text-slate-500">
                {t('dashboard.reminders.upcomingEmpty')}
              </div>
            ) : (
              <div className="space-y-3">
                {upcomingItems.map((payment, index) => (
                  <article key={payment.id} className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-950/40 p-4">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0 flex items-start gap-3">
                        <div className={`size-11 rounded-xl flex items-center justify-center text-sm font-bold ${ACCENT_STYLES[index % ACCENT_STYLES.length]}`}>
                          {getInitials(payment.merchant)}
                        </div>
                        <div className="min-w-0">
                          <p className="truncate text-sm font-semibold text-slate-900 dark:text-white">{payment.merchant}</p>
                          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">{formatDate(payment.dueAt)}</p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="text-sm font-bold text-slate-900 dark:text-white">{formatCurrency(payment.amount)}</p>
                        <p className={`mt-1 inline-flex rounded-full px-2 py-1 text-[11px] font-semibold ${formatDueTone(payment.daysLeft)}`}>
                          {payment.daysLeft < 0
                            ? t('dashboard.reminders.overdue', { days: Math.abs(payment.daysLeft) })
                            : payment.daysLeft === 0
                              ? t('dashboard.reminders.dueToday')
                              : t('dashboard.reminders.daysLeft', { days: payment.daysLeft })}
                        </p>
                      </div>
                    </div>

                    <div className="mt-3 flex flex-wrap gap-2">
                      {payment.autoPay !== null ? (
                        <span className="rounded-full bg-slate-900 px-2.5 py-1 text-[11px] font-semibold text-white dark:bg-slate-100 dark:text-slate-900">
                          {payment.autoPay ? t('dashboard.reminders.autopay') : t('dashboard.reminders.manual')}
                        </span>
                      ) : null}
                      {payment.frequencyLabel ? (
                        <span className="rounded-full bg-slate-100 dark:bg-slate-800 px-2.5 py-1 text-[11px] font-semibold text-slate-600 dark:text-slate-300">
                          {payment.frequencyLabel}
                        </span>
                      ) : null}
                      {payment.sourceLabel ? (
                        <span className="rounded-full bg-slate-100 dark:bg-slate-800 px-2.5 py-1 text-[11px] font-semibold text-slate-600 dark:text-slate-300">
                          {payment.sourceLabel}
                        </span>
                      ) : null}
                      {payment.categoryLabel ? (
                        <span className="rounded-full bg-slate-100 dark:bg-slate-800 px-2.5 py-1 text-[11px] font-semibold text-slate-600 dark:text-slate-300">
                          {payment.categoryLabel}
                        </span>
                      ) : null}
                      {payment.accountLabel ? (
                        <span className="rounded-full bg-slate-100 dark:bg-slate-800 px-2.5 py-1 text-[11px] font-semibold text-slate-600 dark:text-slate-300">
                          {payment.accountLabel}
                        </span>
                      ) : null}
                    </div>
                  </article>
                ))}
              </div>
            )}
          </div>

          <div className="p-6">
            <div className="flex items-start justify-between gap-3 mb-4">
              <div>
                <h3 className="text-base font-bold text-slate-900 dark:text-white">{t('dashboard.reminders.paidTitle')}</h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">{t('dashboard.reminders.paidHint', { count: paidItems.length })}</p>
              </div>
              <NavLink to="/transactions" className="text-sm font-bold text-primary hover:underline">
                {t('dashboard.reminders.paidCta')}
              </NavLink>
            </div>

            {paidItems.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-slate-200 dark:border-slate-700 px-4 py-8 text-center text-sm text-slate-500">
                {t('dashboard.reminders.paidEmpty')}
              </div>
            ) : (
              <div className="space-y-3">
                {paidItems.map((item, index) => {
                  const daysAgo = Math.abs(Math.min(getDaysFromToday(item.paidAt), 0));
                  return (
                    <article key={item.id} className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-950/40 p-4">
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0 flex items-start gap-3">
                          <div className={`size-11 rounded-xl flex items-center justify-center text-sm font-bold ${ACCENT_STYLES[(index + 1) % ACCENT_STYLES.length]}`}>
                            {getInitials(item.merchant)}
                          </div>
                          <div className="min-w-0">
                            <p className="truncate text-sm font-semibold text-slate-900 dark:text-white">{item.merchant}</p>
                            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">{formatDate(item.paidAt)}</p>
                          </div>
                        </div>
                        <div className="text-right">
                          <p className="text-sm font-bold text-slate-900 dark:text-white">{formatCurrency(item.amount)}</p>
                          <p className={`mt-1 inline-flex rounded-full px-2 py-1 text-[11px] font-semibold ${formatPaidTone(daysAgo)}`}>
                            {daysAgo === 0 ? t('dashboard.reminders.paidToday') : t('dashboard.reminders.paidDaysAgo', { days: daysAgo })}
                          </p>
                        </div>
                      </div>

                      <div className="mt-3 flex flex-wrap gap-2">
                        {item.categoryLabel ? (
                          <span className="rounded-full bg-slate-100 dark:bg-slate-800 px-2.5 py-1 text-[11px] font-semibold text-slate-600 dark:text-slate-300">
                            {item.categoryLabel}
                          </span>
                        ) : null}
                        {item.sourceLabel ? (
                          <span className="rounded-full bg-slate-100 dark:bg-slate-800 px-2.5 py-1 text-[11px] font-semibold text-slate-600 dark:text-slate-300">
                            {item.sourceLabel}
                          </span>
                        ) : null}
                        {item.autoPay !== null ? (
                          <span className="rounded-full bg-slate-900 px-2.5 py-1 text-[11px] font-semibold text-white dark:bg-slate-100 dark:text-slate-900">
                            {item.autoPay ? t('dashboard.reminders.autopay') : t('dashboard.reminders.manual')}
                          </span>
                        ) : null}
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}
    </section>
  );
};

export default DashboardPaymentRadar;
