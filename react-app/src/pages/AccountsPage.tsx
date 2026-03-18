import React, { useMemo, useState } from 'react';
import { SummaryStatCard } from '../components/SummaryStatCard';
import { AccountCard } from '../components/AccountCard';
import type { AccountCardProps } from '../components/AccountCard';
import { AddAccountCard } from '../components/AddAccountCard';
import { AddAccountModal } from '../components/AddAccountModal';
import { EditAccountModal } from '../components/EditAccountModal';
import { RepayDebtModal } from '../components/RepayDebtModal';
import { useAddAccountModal } from '../hooks/useAddAccountModal';
import { useAccounts, useUpdateAccount } from '../hooks/api/useAccounts';
import type { BankAccount } from '../services/api/accountService';
import { useI18n } from '../contexts/I18nContext';
import { isDebtAccountType } from '../lib/accounts';

interface AccountsPageProps {
    readonly className?: string;
}

const AccountsPage: React.FC<AccountsPageProps> = () => {
    const { t, formatCurrency, formatNumber } = useI18n();
    const { isOpen, open, close } = useAddAccountModal();
    const { accounts, totals, isLoadingAccounts, isLoadingTotals } = useAccounts();
    const updateAccountMutation = useUpdateAccount();
    const [editingAccount, setEditingAccount] = useState<BankAccount | null>(null);
    const [isRepayModalOpen, setIsRepayModalOpen] = useState(false);
    const suggestedPaymentRate = 0.05;

    const getIconLetter = (name: string) => (name ? name.charAt(0).toUpperCase() : 'B');

    const baseThemeByBank: Record<string, Omit<AccountCardProps['theme'], 'statusBg' | 'statusText' | 'errorText'>> = {
        blue: { bg: 'bg-blue-600', text: 'text-white', ring: 'ring-blue-50' },
        red: { bg: 'bg-red-600', text: 'text-white', ring: 'ring-red-50' },
        navy: { bg: 'bg-slate-800', text: 'text-white', ring: 'ring-slate-100' },
        emerald: { bg: 'bg-emerald-600', text: 'text-white', ring: 'ring-emerald-50' },
    };

    const getThemeKey = (name: string) => {
        if (!name) return 'emerald';
        const normalized = name.toLowerCase();
        if (normalized.includes('chase')) return 'blue';
        if (normalized.includes('boa') || normalized.includes('bank of america')) return 'red';
        if (normalized.includes('capital')) return 'navy';
        return 'emerald';
    };

    const resolveStatusTheme = (status: BankAccount['status'], isActive: boolean): Pick<AccountCardProps['theme'], 'statusBg' | 'statusText' | 'errorText'> => {
        if (status === 'connected' && isActive) {
            return {
                statusBg: 'bg-emerald-100',
                statusText: 'text-emerald-700',
                errorText: 'text-slate-400',
            };
        }
        if (status === 'pending') {
            return {
                statusBg: 'bg-amber-100',
                statusText: 'text-amber-700',
                errorText: 'text-amber-600',
            };
        }
        return {
            statusBg: 'bg-rose-100',
            statusText: 'text-rose-700',
            errorText: 'text-rose-600',
        };
    };

    const accountTypeLabel = (accountType: BankAccount['account_type']) => {
        const labelMap: Record<BankAccount['account_type'], string> = {
            checking: t('accounts.accountType.checking'),
            savings: t('accounts.accountType.savings'),
            credit: t('accounts.accountType.credit'),
            loan: t('accounts.accountType.loan'),
            investment: t('accounts.accountType.investment'),
            cash: t('accounts.accountType.cash'),
        };
        return labelMap[accountType] || accountType;
    };

    const statusLabel = (status: BankAccount['status'], isActive: boolean) => {
        if (status === 'connected' && isActive) return t('accounts.status.connected');
        if (status === 'pending') return t('accounts.status.pending');
        return t('accounts.status.needsAttention');
    };

    const statusMessage = (status: BankAccount['status'], isActive: boolean) => {
        if (status === 'connected' && isActive) return t('accounts.statusMsg.syncedJustNow');
        if (status === 'pending') return t('accounts.statusMsg.syncInProgress');
        return t('accounts.statusMsg.syncFailed');
    };

    const debtAccounts = accounts
        .filter((account) => isDebtAccountType(account.account_type))
        .map((account) => ({
            ...account,
            debtAmount: Math.abs(Number(account.balance) || 0),
        }))
        .filter((account) => account.debtAmount > 0)
        .sort((left, right) => right.debtAmount - left.debtAmount);

    const totalDebt = totals?.total_debt_used && totals.total_debt_used > 0
        ? totals.total_debt_used
        : totals?.total_credit_used && totals.total_credit_used > 0
        ? totals.total_credit_used
        : debtAccounts.reduce((sum, account) => sum + account.debtAmount, 0);

    const debtRatio = totals?.total_assets && totals.total_assets > 0
        ? (totalDebt / totals.total_assets) * 100
        : null;
    const debtRiskLevel = debtRatio === null
        ? t('accounts.debt.risk.na')
        : debtRatio >= 40
            ? t('accounts.debt.risk.high')
            : debtRatio >= 20
                ? t('accounts.debt.risk.medium')
                : t('accounts.debt.risk.low');

    const workspaceCurrencies = useMemo(() => {
        const codes = accounts.map((account) => account.currency).filter(Boolean);
        return Array.from(new Set(codes)).sort();
    }, [accounts]);
    const hasMixedCurrencies = workspaceCurrencies.length > 1;

    return (
        <main className="flex-1 overflow-y-auto p-4 sm:p-8">
            <AddAccountModal isOpen={isOpen} onClose={close} onLinkAccount={() => { /* optional: toast or refetch */ }} />
            <EditAccountModal
                isOpen={Boolean(editingAccount)}
                account={editingAccount}
                isSaving={updateAccountMutation.isPending}
                onClose={() => setEditingAccount(null)}
                onSave={(payload) => {
                    if (!editingAccount) return;
                    updateAccountMutation.mutate(
                        { id: editingAccount.id, payload },
                        {
                            onSuccess: () => {
                                setEditingAccount(null);
                            },
                        },
                    );
                }}
            />
            <RepayDebtModal isOpen={isRepayModalOpen} onClose={() => setIsRepayModalOpen(false)} />
            <div className="max-w-6xl mx-auto space-y-8">
                {/* Title & Action */}
                <div className="flex flex-col sm:flex-row sm:justify-between sm:items-end gap-4">
                    <div>
                        <h1 className="text-[26px] font-bold text-slate-900 dark:text-white leading-tight">{t('accounts.title')}</h1>
                        <p className="text-slate-500 text-sm mt-1">{t('accounts.subtitle')}</p>
                    </div>
                    <button
                        type="button"
                        onClick={open}
                        className="bg-primary hover:bg-primary/90 text-white px-5 py-2.5 rounded-lg text-sm font-bold flex items-center justify-center sm:justify-start gap-2 transition-shadow shadow-lg shadow-primary/20 cursor-pointer"
                    >
                        <span className="material-symbols-outlined text-[20px]">add</span>
                        {t('accounts.addAccount')}
                    </button>
                </div>

                {!isLoadingAccounts && hasMixedCurrencies && (
                    <section className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-4 text-amber-900">
                        <div className="flex items-start gap-3">
                            <span className="material-symbols-outlined mt-0.5 text-[20px] text-amber-700">warning</span>
                            <div className="min-w-0">
                                <p className="text-sm font-bold">{t('currencyGuard.title')}</p>
                                <p className="mt-1 text-sm text-amber-800">
                                    {t('currencyGuard.body', { currencies: workspaceCurrencies.join(', ') })}
                                </p>
                            </div>
                        </div>
                    </section>
                )}

                {/* Summary Stats */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                    <SummaryStatCard
                        title={t('accounts.stats.totalBalance')}
                        value={formatCurrency(totals?.net_balance)}
                        icon="account_balance"
                        colors={{ bg: 'bg-emerald-50', bgDark: 'dark:bg-emerald-900/30', text: 'text-emerald-600 dark:text-emerald-400' }}
                    />
                    <SummaryStatCard
                        title={t('accounts.stats.linkedAccounts')}
                        value={String(totals?.account_count || 0)}
                        icon="sync_alt"
                        colors={{ bg: 'bg-indigo-50', bgDark: 'dark:bg-indigo-900/30', text: 'text-indigo-600 dark:text-indigo-400' }}
                    />
                    <SummaryStatCard
                        title={t('accounts.stats.creditUsed')}
                        value={formatCurrency(totals?.total_debt_used ?? totals?.total_credit_used)}
                        icon="credit_card"
                        colors={{ bg: 'bg-rose-50', bgDark: 'dark:bg-rose-900/30', text: 'text-rose-600 dark:text-rose-400' }}
                    />
                </div>

                <section className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-6 shadow-sm">
                    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-5">
                        <div>
                            <h2 className="text-lg font-bold text-slate-900 dark:text-white">{t('accounts.debt.title')}</h2>
                            <p className="text-sm text-slate-500 dark:text-slate-400">{t('accounts.debt.subtitle')}</p>
                        </div>
                        <div className="flex items-center gap-2">
                            <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300">
                                {t('accounts.debt.riskLabel')}: {debtRiskLevel}
                            </span>
                            <button
                                type="button"
                                onClick={() => setIsRepayModalOpen(true)}
                                className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-primary text-white hover:bg-primary/90"
                            >
                                {t('accounts.debt.repay')}
                            </button>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-5">
                        <div className="rounded-lg border border-slate-200 dark:border-slate-700 p-3">
                            <p className="text-[11px] uppercase text-slate-500">{t('accounts.debt.totalDebt')}</p>
                            <p className="mt-1 text-base font-bold text-rose-600">{formatCurrency(totalDebt)}</p>
                        </div>
                        <div className="rounded-lg border border-slate-200 dark:border-slate-700 p-3">
                            <p className="text-[11px] uppercase text-slate-500">{t('accounts.debt.debtAccounts')}</p>
                            <p className="mt-1 text-base font-bold text-slate-900 dark:text-white">{debtAccounts.length}</p>
                        </div>
                        <div className="rounded-lg border border-slate-200 dark:border-slate-700 p-3">
                            <p className="text-[11px] uppercase text-slate-500">{t('accounts.debt.debtRatio')}</p>
                            <p className="mt-1 text-base font-bold text-slate-900 dark:text-white">
                                {debtRatio === null ? t('accounts.debt.noRatio') : `${formatNumber(debtRatio, { maximumFractionDigits: 1 })}%`}
                            </p>
                        </div>
                    </div>

                    {debtAccounts.length === 0 ? (
                        <div className="text-sm text-slate-500 dark:text-slate-400">{t('accounts.debt.empty')}</div>
                    ) : (
                        <div className="space-y-3">
                            {debtAccounts.map((account) => {
                                const debtShare = totalDebt > 0 ? (account.debtAmount / totalDebt) * 100 : 0;
                                const suggestedPayment = account.debtAmount * suggestedPaymentRate;
                                return (
                                    <div
                                        key={account.id}
                                        className="rounded-lg border border-slate-200 dark:border-slate-700 p-3"
                                    >
                                        <div className="flex items-start justify-between gap-3">
                                            <div>
                                                <p className="font-semibold text-slate-900 dark:text-white">{account.name}</p>
                                                <p className="text-xs text-slate-500 dark:text-slate-400">
                                                    {accountTypeLabel(account.account_type)} • {statusLabel(account.status, account.is_active)}
                                                </p>
                                                <p className="text-xs text-slate-500 dark:text-slate-400">
                                                    {t('accounts.debt.interestRate')}: {formatNumber(account.interest_rate || 0, { maximumFractionDigits: 2 })}%
                                                </p>
                                                {account.account_type === 'loan' ? (
                                                    <div className="mt-1 space-y-0.5 text-xs text-slate-500 dark:text-slate-400">
                                                        {account.minimum_payment ? (
                                                            <p>{t('accounts.debt.minimumPayment')}: {formatCurrency(account.minimum_payment, account.currency)}</p>
                                                        ) : null}
                                                        {account.next_due_date ? (
                                                            <p>{t('accounts.debt.nextDueDate')}: {account.next_due_date}</p>
                                                        ) : null}
                                                        {account.remaining_term_months ? (
                                                            <p>{t('accounts.debt.remainingTerm')}: {account.remaining_term_months} {t('accounts.debt.monthUnit')}</p>
                                                        ) : null}
                                                    </div>
                                                ) : null}
                                            </div>
                                            <div className="text-right">
                                                <p className="text-sm font-bold text-rose-600">{formatCurrency(account.debtAmount, account.currency)}</p>
                                                <p className="text-xs text-slate-500 dark:text-slate-400">
                                                    {(account.account_type === 'loan' && account.minimum_payment)
                                                        ? `${t('accounts.debt.minimumPayment')}: ${formatCurrency(account.minimum_payment, account.currency)}`
                                                        : `${t('accounts.debt.suggestedMinPayment')}: ${formatCurrency(suggestedPayment, account.currency)}`}
                                                </p>
                                                <button
                                                    type="button"
                                                    onClick={() => setEditingAccount(account)}
                                                    className="mt-2 text-xs font-semibold text-primary hover:underline"
                                                >
                                                    {t('accounts.debt.editDebt')}
                                                </button>
                                            </div>
                                        </div>
                                        <div className="mt-3 h-2 w-full bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                                            <div className="h-full bg-rose-500 rounded-full" style={{ width: `${Math.min(debtShare, 100)}%` }}></div>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    )}
                </section>

                {/* Accounts Grid */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    {isLoadingAccounts || isLoadingTotals ? (
                        <div className="col-span-full py-12 flex flex-col items-center justify-center text-slate-500">
                            <div className="w-8 h-8 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin mb-4"></div>
                            {t('accounts.loading')}
                        </div>
                    ) : (
                        accounts.map((account) => {
                            const themeKey = getThemeKey(account.institution_name || account.name);
                            const baseTheme = baseThemeByBank[themeKey];
                            const statusTheme = resolveStatusTheme(account.status, account.is_active);
                            const suffix = account.last4 || account.mask;

                            return (
                                <AccountCard
                                    key={account.id}
                                    name={account.name}
                                    type={`${accountTypeLabel(account.account_type)}${suffix ? ` • ...${suffix}` : ''}`}
                                    balanceLabel={isDebtAccountType(account.account_type) ? t('accounts.balanceLabel.currentBalance') : t('accounts.balanceLabel.availableBalance')}
                                    balance={formatCurrency(account.balance, account.currency)}
                                    status={statusLabel(account.status, account.is_active)}
                                    statusMsg={statusMessage(account.status, account.is_active)}
                                    iconLetter={getIconLetter(account.institution_name || account.name)}
                                    onEdit={() => setEditingAccount(account)}
                                    theme={{
                                        ...baseTheme,
                                        ...statusTheme,
                                    }}
                                />
                            );
                        })
                    )}
                    <AddAccountCard onClick={open} />
                </div>
            </div>
        </main>
    );
};

export default AccountsPage;
