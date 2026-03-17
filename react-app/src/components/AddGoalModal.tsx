import React, { useState } from 'react';
import { useCreateSavingsGoal } from '../hooks/api/useBudgets';
import { useAccounts } from '../hooks/api/useAccounts';
import { useI18n } from '../contexts/I18nContext';

export interface AddGoalModalProps {
    readonly isOpen: boolean;
    readonly onClose: () => void;
    readonly onGoalAdded?: () => void;
}

export const AddGoalModal: React.FC<AddGoalModalProps> = ({
    isOpen,
    onClose,
    onGoalAdded,
}) => {
    const { t } = useI18n();
    const [name, setName] = useState('');
    const [targetAmount, setTargetAmount] = useState('');
    const [targetDate, setTargetDate] = useState(() => {
        const d = new Date();
        d.setFullYear(d.getFullYear() + 1);
        return d.toISOString().split('T')[0];
    });
    const [savingsAccountId, setSavingsAccountId] = useState('');
    const [errorStr, setErrorStr] = useState('');

    const createMutation = useCreateSavingsGoal();
    const { accounts, isLoadingAccounts } = useAccounts();
    const savingsAccounts = accounts.filter((account) => account.account_type === 'savings');

    const resolveErrorMessage = (err: unknown) => {
        const error = err as {
            response?: { data?: { detail?: string; [key: string]: unknown } };
            message?: string;
        };
        const detail = error?.response?.data?.detail;
        if (typeof detail === 'string' && detail.length > 0) return detail;
        return error?.message || t('budget.goalModal.error.createFailed');
    };

    if (!isOpen) return null;

    const handleClose = () => {
        setName('');
        setTargetAmount('');
        setSavingsAccountId('');
        setErrorStr('');
        onClose();
    };

    const handleSave = () => {
        setErrorStr('');

        if (!name.trim()) {
            setErrorStr(t('budget.goalModal.error.nameRequired'));
            return;
        }

        const parsedAmount = parseFloat(targetAmount);
        if (isNaN(parsedAmount) || parsedAmount <= 0) {
            setErrorStr(t('budget.goalModal.error.amountInvalid'));
            return;
        }

        if (!targetDate) {
            setErrorStr(t('budget.goalModal.error.targetDateRequired'));
            return;
        }

        if (!savingsAccountId) {
            setErrorStr(t('budget.goalModal.error.savingsAccountRequired'));
            return;
        }

        createMutation.mutate({
            name: name.trim(),
            target_amount: parsedAmount,
            deadline: targetDate,
            savings_account: savingsAccountId,
        }, {
            onSuccess: () => {
                onGoalAdded?.();
                handleClose();
            },
            onError: (err: unknown) => {
                setErrorStr(resolveErrorMessage(err));
            }
        });
    };

    return (
        <div
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm"
            role="dialog"
            aria-modal="true"
            aria-labelledby="add-goal-title"
        >
            <div className="bg-white dark:bg-slate-900 w-full max-w-md rounded-2xl shadow-2xl flex flex-col overflow-hidden">
                <div className="px-6 pt-6 pb-4 flex justify-between items-start border-b border-slate-100 dark:border-slate-800">
                    <div>
                        <h2 id="add-goal-title" className="text-xl font-bold text-slate-900 dark:text-white">
                            {t('budget.goalModal.title')}
                        </h2>
                        <p className="text-sm text-slate-500 dark:text-slate-400">{t('budget.goalModal.subtitle')}</p>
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
                        <label className="text-sm font-semibold text-slate-700 dark:text-slate-300">{t('budget.goalModal.name')}</label>
                        <input
                            type="text"
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            placeholder={t('budget.goalModal.namePlaceholder')}
                            className="w-full px-4 py-3 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-primary/20 focus:border-primary bg-white dark:bg-slate-800 text-slate-900 dark:text-white transition-all"
                        />
                    </div>

                    <div className="space-y-2">
                        <label className="text-sm font-semibold text-slate-700 dark:text-slate-300">{t('budget.goalModal.targetAmount')}</label>
                        <input
                            type="number"
                            step="0.01"
                            value={targetAmount}
                            onChange={(e) => setTargetAmount(e.target.value)}
                            placeholder={t('budget.goalModal.amountPlaceholder')}
                            className="w-full px-4 py-3 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-primary/20 focus:border-primary bg-white dark:bg-slate-800 text-slate-900 dark:text-white transition-all"
                        />
                    </div>

                    <div className="space-y-2">
                        <label className="text-sm font-semibold text-slate-700 dark:text-slate-300">{t('budget.goalModal.targetDate')}</label>
                        <input
                            type="date"
                            value={targetDate}
                            onChange={(e) => setTargetDate(e.target.value)}
                            className="w-full px-4 py-3 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-primary/20 focus:border-primary bg-white dark:bg-slate-800 text-slate-900 dark:text-white transition-all"
                        />
                    </div>

                    <div className="space-y-2">
                        <label className="text-sm font-semibold text-slate-700 dark:text-slate-300">
                            {t('budget.goalModal.savingsAccount')}
                        </label>
                        <select
                            value={savingsAccountId}
                            onChange={(e) => setSavingsAccountId(e.target.value)}
                            disabled={isLoadingAccounts || createMutation.isPending}
                            className="w-full px-4 py-3 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-primary/20 focus:border-primary bg-white dark:bg-slate-800 text-slate-900 dark:text-white transition-all disabled:opacity-50"
                        >
                            <option value="">
                                {savingsAccounts.length > 0 ? t('budget.goalModal.selectSavingsAccount') : t('budget.goalModal.noSavingsAccount')}
                            </option>
                            {savingsAccounts.map((account) => (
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
                        disabled={createMutation.isPending}
                        className="px-6 py-2.5 text-sm font-bold text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white transition-colors disabled:opacity-50"
                    >
                        {t('budget.goalModal.cancel')}
                    </button>
                    <button
                        type="button"
                        onClick={handleSave}
                        disabled={createMutation.isPending}
                        className="px-6 py-2.5 text-sm font-bold bg-primary hover:bg-primary/90 text-white rounded-xl shadow-lg shadow-primary/25 transition-all flex items-center gap-2 disabled:opacity-75"
                    >
                        {createMutation.isPending ? t('budget.goalModal.saving') : t('budget.goalModal.submit')}
                    </button>
                </div>
            </div>
        </div>
    );
};

export default AddGoalModal;
