import React, { useState } from 'react';
import { useContributeToGoal } from '../hooks/api/useBudgets';
import { useAccounts } from '../hooks/api/useAccounts';
import { useI18n } from '../contexts/I18nContext';

const getErrorMessage = (error: unknown): string | undefined => {
    if (!error || typeof error !== 'object') return undefined;

    const response = (error as { response?: { data?: Record<string, unknown> } }).response;
    const data = response?.data;
    if (!data) return undefined;

    const detail = data.detail;
    if (typeof detail === 'string' && detail.length > 0) {
        return detail;
    }

    const amountError = data.amount;
    if (Array.isArray(amountError) && amountError.length > 0) {
        return String(amountError[0]);
    }

    const sourceError = data.source_account_id;
    if (Array.isArray(sourceError) && sourceError.length > 0) {
        return String(sourceError[0]);
    }

    const message = (error as { message?: unknown }).message;
    return typeof message === 'string' && message.length > 0
        ? message
        : undefined;
};

export interface ContributeGoalModalProps {
    readonly isOpen: boolean;
    readonly goalId: string | null;
    readonly goalName?: string;
    readonly destinationAccountId?: string | null;
    readonly onClose: () => void;
    readonly onContributed?: () => void;
}

export const ContributeGoalModal: React.FC<ContributeGoalModalProps> = ({
    isOpen,
    goalId,
    goalName,
    destinationAccountId,
    onClose,
    onContributed,
}) => {
    const { t } = useI18n();
    const [amount, setAmount] = useState('');
    const [sourceAccountId, setSourceAccountId] = useState('');
    const [errorStr, setErrorStr] = useState('');

    const contributeMutation = useContributeToGoal();
    const { accounts, isLoadingAccounts } = useAccounts();

    const sourceAccounts = accounts.filter((account) => account.id !== destinationAccountId);

    const handleClose = () => {
        setAmount('');
        setSourceAccountId('');
        setErrorStr('');
        onClose();
    };

    const handleContribute = () => {
        setErrorStr('');

        if (!goalId) {
            setErrorStr(t('budget.contributeModal.error.missingGoal'));
            return;
        }

        const parsedAmount = Number.parseFloat(amount);
        if (!Number.isFinite(parsedAmount) || parsedAmount <= 0) {
            setErrorStr(t('budget.contributeModal.error.amountInvalid'));
            return;
        }

        if (!sourceAccountId) {
            setErrorStr(t('budget.contributeModal.error.sourceAccountRequired'));
            return;
        }

        contributeMutation.mutate({
            id: goalId,
            payload: {
                amount: parsedAmount,
                source_account_id: sourceAccountId,
            }
        }, {
            onSuccess: () => {
                onContributed?.();
                handleClose();
            },
            onError: (err: unknown) => {
                setErrorStr(getErrorMessage(err) || t('budget.contributeModal.error.transferFailed'));
            }
        });
    };

    if (!isOpen) return null;

    return (
        <div
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm"
            role="dialog"
            aria-modal="true"
            aria-labelledby="contribute-goal-title"
        >
            <div className="bg-white dark:bg-slate-900 w-full max-w-md rounded-2xl shadow-2xl flex flex-col overflow-hidden">
                <div className="px-6 pt-6 pb-4 flex justify-between items-start border-b border-slate-100 dark:border-slate-800">
                    <div>
                        <h2 id="contribute-goal-title" className="text-xl font-bold text-slate-900 dark:text-white">
                            {t('budget.contributeModal.title')}
                        </h2>
                        <p className="text-sm text-slate-500 dark:text-slate-400">
                            {goalName ? t('budget.contributeModal.subtitleWithGoal', { goal: goalName }) : t('budget.contributeModal.subtitle')}
                        </p>
                    </div>
                    <button
                        type="button"
                        onClick={handleClose}
                        className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors"
                    >
                        <span className="material-symbols-outlined">close</span>
                    </button>
                </div>

                {errorStr && (
                    <div className="mx-6 mt-4 p-3 bg-red-50 text-red-600 rounded-lg text-sm font-medium border border-red-100">
                        {errorStr}
                    </div>
                )}

                <div className="px-6 py-6 overflow-y-auto space-y-5">
                    <div className="space-y-2">
                        <label className="text-sm font-semibold text-slate-700 dark:text-slate-300">{t('budget.contributeModal.amount')}</label>
                        <input
                            type="number"
                            step="0.01"
                            value={amount}
                            onChange={(e) => setAmount(e.target.value)}
                            placeholder={t('budget.contributeModal.amountPlaceholder')}
                            className="w-full px-4 py-3 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-primary/20 focus:border-primary bg-white dark:bg-slate-800 text-slate-900 dark:text-white transition-all"
                        />
                    </div>

                    <div className="space-y-2">
                        <label className="text-sm font-semibold text-slate-700 dark:text-slate-300">{t('budget.contributeModal.sourceAccount')}</label>
                        <select
                            value={sourceAccountId}
                            onChange={(e) => setSourceAccountId(e.target.value)}
                            disabled={isLoadingAccounts || contributeMutation.isPending}
                            className="w-full px-4 py-3 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-primary/20 focus:border-primary bg-white dark:bg-slate-800 text-slate-900 dark:text-white transition-all disabled:opacity-50"
                        >
                            <option value="">
                                {sourceAccounts.length > 0 ? t('budget.contributeModal.selectSourceAccount') : t('budget.contributeModal.noEligibleAccount')}
                            </option>
                            {sourceAccounts.map((account) => (
                                <option key={account.id} value={account.id}>
                                    {account.institution_name} - {account.account_name}
                                </option>
                            ))}
                        </select>
                    </div>
                </div>

                <div className="px-6 py-4 bg-slate-50 dark:bg-slate-800/50 border-t border-slate-100 dark:border-slate-800 flex items-center justify-end gap-3 rounded-b-2xl">
                    <button
                        type="button"
                        onClick={handleClose}
                        disabled={contributeMutation.isPending}
                        className="px-6 py-2.5 text-sm font-bold text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white transition-colors disabled:opacity-50"
                    >
                        {t('budget.contributeModal.cancel')}
                    </button>
                    <button
                        type="button"
                        onClick={handleContribute}
                        disabled={contributeMutation.isPending}
                        className="px-6 py-2.5 text-sm font-bold bg-primary hover:bg-primary/90 text-white rounded-xl shadow-lg shadow-primary/25 transition-all flex items-center gap-2 disabled:opacity-75"
                    >
                        {contributeMutation.isPending ? t('budget.contributeModal.transferring') : t('budget.contributeModal.submit')}
                    </button>
                </div>
            </div>
        </div>
    );
};

export default ContributeGoalModal;
