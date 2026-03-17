import React, { useMemo, useState } from 'react';
import { useI18n } from '../contexts/I18nContext';
import { useAccounts, useRepayDebt } from '../hooks/api/useAccounts';
import { isDebtAccountType } from '../lib/accounts';

interface RepayDebtModalProps {
    readonly isOpen: boolean;
    readonly onClose: () => void;
}

const initialFormState = {
    sourceAccountId: '',
    debtAccountId: '',
    principalAmount: '',
    interestAmount: '',
    feeAmount: '',
    date: new Date().toISOString().slice(0, 10),
    note: '',
};

const parseAmountInput = (value: string): number => {
    if (value.trim() === '') return 0;
    const parsed = Number.parseFloat(value);
    return Number.isFinite(parsed) ? parsed : Number.NaN;
};

export const RepayDebtModal: React.FC<RepayDebtModalProps> = ({ isOpen, onClose }) => {
    const { t, formatCurrency } = useI18n();
    const { accounts, isLoadingAccounts } = useAccounts();
    const repayMutation = useRepayDebt();
    const [form, setForm] = useState(initialFormState);
    const [error, setError] = useState<string | null>(null);

    const sourceAccounts = useMemo(
        () => accounts.filter((account) => !isDebtAccountType(account.account_type)),
        [accounts],
    );
    const debtAccounts = useMemo(
        () => accounts.filter((account) => isDebtAccountType(account.account_type)),
        [accounts],
    );
    const selectedSourceAccount = useMemo(
        () => sourceAccounts.find((account) => account.id === form.sourceAccountId),
        [form.sourceAccountId, sourceAccounts],
    );
    const selectedDebtAccount = useMemo(
        () => debtAccounts.find((account) => account.id === form.debtAccountId),
        [debtAccounts, form.debtAccountId],
    );
    const totalPayment = useMemo(() => {
        const principalAmount = parseAmountInput(form.principalAmount);
        const interestAmount = parseAmountInput(form.interestAmount);
        const feeAmount = parseAmountInput(form.feeAmount);
        return [principalAmount, interestAmount, feeAmount].reduce(
            (sum, amount) => (Number.isFinite(amount) && amount > 0 ? sum + amount : sum),
            0,
        );
    }, [form.feeAmount, form.interestAmount, form.principalAmount]);

    if (!isOpen) return null;

    const handleClose = () => {
        setError(null);
        setForm(initialFormState);
        onClose();
    };

    const handleSubmit: React.FormEventHandler<HTMLFormElement> = (event) => {
        event.preventDefault();
        setError(null);

        const principalAmount = parseAmountInput(form.principalAmount);
        const interestAmount = parseAmountInput(form.interestAmount);
        const feeAmount = parseAmountInput(form.feeAmount);
        if (!form.sourceAccountId || !form.debtAccountId) {
            setError(t('accounts.repay.error.missingAccounts'));
            return;
        }
        if (
            !Number.isFinite(principalAmount)
            || !Number.isFinite(interestAmount)
            || !Number.isFinite(feeAmount)
            || principalAmount < 0
            || interestAmount < 0
            || feeAmount < 0
        ) {
            setError(t('accounts.repay.error.invalidAmount'));
            return;
        }
        if (principalAmount <= 0 && interestAmount <= 0 && feeAmount <= 0) {
            setError(t('accounts.repay.error.invalidBreakdown'));
            return;
        }

        repayMutation.mutate(
            {
                source_account_id: form.sourceAccountId,
                debt_account_id: form.debtAccountId,
                principal_amount: principalAmount,
                interest_amount: interestAmount,
                fee_amount: feeAmount,
                date: form.date,
                note: form.note.trim() || undefined,
            },
            {
                onSuccess: () => {
                    setForm(initialFormState);
                    handleClose();
                },
                onError: (err) => {
                    setError((err as Error)?.message || t('accounts.repay.error.failed'));
                },
            },
        );
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
            <div className="w-full max-w-lg rounded-2xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900 shadow-2xl">
                <div className="flex items-start justify-between px-6 py-5 border-b border-slate-100 dark:border-slate-800">
                    <div>
                        <h2 className="text-xl font-bold text-slate-900 dark:text-white">{t('accounts.repay.title')}</h2>
                        <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">{t('accounts.repay.subtitle')}</p>
                    </div>
                    <button
                        type="button"
                        onClick={handleClose}
                        className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
                        aria-label={t('accounts.repay.close')}
                    >
                        <span className="material-symbols-outlined">close</span>
                    </button>
                </div>

                <form className="px-6 py-5 space-y-4" onSubmit={handleSubmit}>
                    {error ? (
                        <div className="rounded-lg border border-rose-200 bg-rose-50 text-rose-700 text-sm px-3 py-2">
                            {error}
                        </div>
                    ) : null}

                    <label className="block space-y-1">
                        <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">{t('accounts.repay.source')}</span>
                        <select
                            value={form.sourceAccountId}
                            onChange={(event) => setForm((prev) => ({ ...prev, sourceAccountId: event.target.value }))}
                            className="w-full rounded-lg border border-slate-200 bg-white dark:border-slate-700 dark:bg-slate-800 px-3 py-2 text-sm text-slate-900 dark:text-white"
                            disabled={isLoadingAccounts}
                        >
                            <option value="">{t('accounts.repay.selectSource')}</option>
                            {sourceAccounts.map((account) => (
                                <option key={account.id} value={account.id}>
                                    {account.account_name} • {formatCurrency(account.balance, account.currency)}
                                </option>
                            ))}
                        </select>
                    </label>

                    <label className="block space-y-1">
                        <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">{t('accounts.repay.debt')}</span>
                        <select
                            value={form.debtAccountId}
                            onChange={(event) => setForm((prev) => ({ ...prev, debtAccountId: event.target.value }))}
                            className="w-full rounded-lg border border-slate-200 bg-white dark:border-slate-700 dark:bg-slate-800 px-3 py-2 text-sm text-slate-900 dark:text-white"
                            disabled={isLoadingAccounts}
                        >
                            <option value="">{t('accounts.repay.selectDebt')}</option>
                            {debtAccounts.map((account) => (
                                <option key={account.id} value={account.id}>
                                    {account.account_name} • {formatCurrency(Math.abs(account.balance), account.currency)}
                                </option>
                            ))}
                        </select>
                    </label>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                        <label className="block space-y-1">
                            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">{t('accounts.repay.principal')}</span>
                            <input
                                type="number"
                                min="0"
                                step="0.01"
                                value={form.principalAmount}
                                onChange={(event) => setForm((prev) => ({ ...prev, principalAmount: event.target.value }))}
                                className="w-full rounded-lg border border-slate-200 bg-white dark:border-slate-700 dark:bg-slate-800 px-3 py-2 text-sm text-slate-900 dark:text-white"
                            />
                        </label>
                        <label className="block space-y-1">
                            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">{t('accounts.repay.interest')}</span>
                            <input
                                type="number"
                                min="0"
                                step="0.01"
                                value={form.interestAmount}
                                onChange={(event) => setForm((prev) => ({ ...prev, interestAmount: event.target.value }))}
                                className="w-full rounded-lg border border-slate-200 bg-white dark:border-slate-700 dark:bg-slate-800 px-3 py-2 text-sm text-slate-900 dark:text-white"
                            />
                        </label>
                        <label className="block space-y-1">
                            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">{t('accounts.repay.fee')}</span>
                            <input
                                type="number"
                                min="0"
                                step="0.01"
                                value={form.feeAmount}
                                onChange={(event) => setForm((prev) => ({ ...prev, feeAmount: event.target.value }))}
                                className="w-full rounded-lg border border-slate-200 bg-white dark:border-slate-700 dark:bg-slate-800 px-3 py-2 text-sm text-slate-900 dark:text-white"
                            />
                        </label>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <label className="block space-y-1">
                            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">{t('accounts.repay.date')}</span>
                            <input
                                type="date"
                                value={form.date}
                                onChange={(event) => setForm((prev) => ({ ...prev, date: event.target.value }))}
                                className="w-full rounded-lg border border-slate-200 bg-white dark:border-slate-700 dark:bg-slate-800 px-3 py-2 text-sm text-slate-900 dark:text-white"
                            />
                        </label>
                        <div className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 dark:border-slate-700 dark:bg-slate-800/70">
                            <div className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                                {t('accounts.repay.total')}
                            </div>
                            <div className="mt-2 text-lg font-bold text-slate-900 dark:text-white">
                                {formatCurrency(totalPayment, selectedSourceAccount?.currency || selectedDebtAccount?.currency)}
                            </div>
                        </div>
                    </div>

                    <label className="block space-y-1">
                        <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">{t('accounts.repay.note')}</span>
                        <textarea
                            rows={2}
                            value={form.note}
                            onChange={(event) => setForm((prev) => ({ ...prev, note: event.target.value }))}
                            className="w-full rounded-lg border border-slate-200 bg-white dark:border-slate-700 dark:bg-slate-800 px-3 py-2 text-sm text-slate-900 dark:text-white"
                        />
                    </label>

                    <div className="flex items-center justify-end gap-3 pt-4">
                        <button
                            type="button"
                            onClick={handleClose}
                            className="rounded-lg border border-slate-300 dark:border-slate-700 px-4 py-2 text-sm font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800"
                            disabled={repayMutation.isPending}
                        >
                            {t('accounts.repay.cancel')}
                        </button>
                        <button
                            type="submit"
                            className="rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-white hover:bg-primary/90 disabled:opacity-60"
                            disabled={repayMutation.isPending}
                        >
                            {repayMutation.isPending ? t('accounts.repay.processing') : t('accounts.repay.submit')}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default RepayDebtModal;
