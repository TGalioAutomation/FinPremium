import React, { useMemo, useState } from 'react';
import { useCreateRecurring, useUpdateRecurring } from '../hooks/api/useRecurring';
import { useAccounts } from '../hooks/api/useAccounts';
import { useCategories } from '../hooks/api/useTransactions';
import { useI18n } from '../contexts/I18nContext';
import type { RecurringPayment } from '../services/api/recurringService';

export interface AddRecurringModalProps {
    readonly isOpen: boolean;
    readonly onClose: () => void;
    readonly payment?: RecurringPayment | null;
}

const frequencyOptions = ['daily', 'weekly', 'biweekly', 'monthly', 'quarterly', 'yearly'] as const;

const defaultDueDate = () => {
    const date = new Date();
    date.setDate(date.getDate() + 7);
    return date.toISOString().split('T')[0];
};

const getInitialState = (payment?: RecurringPayment | null) => ({
    merchant: payment?.merchant || '',
    description: payment?.description || '',
    amount: payment?.amount ? String(payment.amount) : '',
    frequency: (payment?.frequency || 'monthly') as typeof frequencyOptions[number],
    nextDueDate: payment?.next_due_date || defaultDueDate(),
    accountId: payment?.account || '',
    categoryId: payment?.category || '',
    autoPay: payment?.auto_pay ?? true,
});

export const AddRecurringModal: React.FC<AddRecurringModalProps> = ({
    isOpen,
    onClose,
    payment = null,
}) => {
    const { t } = useI18n();
    const createMutation = useCreateRecurring();
    const updateMutation = useUpdateRecurring();
    const { accounts, isLoadingAccounts } = useAccounts();
    const { categories, isLoading } = useCategories();
    const isEditMode = Boolean(payment);
    const initialState = getInitialState(payment);

    const [merchant, setMerchant] = useState(initialState.merchant);
    const [description, setDescription] = useState(initialState.description);
    const [amount, setAmount] = useState(initialState.amount);
    const [frequency, setFrequency] = useState<typeof frequencyOptions[number]>(initialState.frequency);
    const [nextDueDate, setNextDueDate] = useState(initialState.nextDueDate);
    const [accountId, setAccountId] = useState(initialState.accountId || '');
    const [categoryId, setCategoryId] = useState(initialState.categoryId || '');
    const [autoPay, setAutoPay] = useState(initialState.autoPay);
    const [errorStr, setErrorStr] = useState('');

    const expenseCategories = useMemo(() => {
        return categories.filter((category) => !category.type || category.type === 'EXPENSE');
    }, [categories]);

    const isSubmitting = createMutation.isPending || updateMutation.isPending;

    const getFrequencyLabel = (value: typeof frequencyOptions[number]) => {
        return t(`recurring.table.frequency.${value}`);
    };

    const handleClose = () => {
        setErrorStr('');
        onClose();
    };

    const resolveErrorMessage = (error: unknown) => {
        const err = error as {
            response?: { data?: { detail?: string } };
            message?: string;
        };
        return err?.response?.data?.detail || err?.message || t('recurring.addModal.error.createFailed');
    };

    const handleSave = () => {
        setErrorStr('');

        if (!merchant.trim()) {
            setErrorStr(t('recurring.addModal.error.nameRequired'));
            return;
        }

        const parsedAmount = Number.parseFloat(amount);
        if (!Number.isFinite(parsedAmount) || parsedAmount <= 0) {
            setErrorStr(t('recurring.addModal.error.amountInvalid'));
            return;
        }

        if (!nextDueDate) {
            setErrorStr(t('recurring.addModal.error.nextDueRequired'));
            return;
        }

        const payload = {
            merchant: merchant.trim(),
            description: description.trim(),
            amount: parsedAmount.toFixed(2),
            frequency,
            next_due_date: nextDueDate,
            auto_pay: autoPay,
            account_id: accountId || null,
            category_id: categoryId || null,
        };

        const mutationOptions = {
            onSuccess: () => {
                handleClose();
            },
            onError: (error: unknown) => {
                setErrorStr(resolveErrorMessage(error));
            },
        };

        if (isEditMode && payment) {
            updateMutation.mutate({ id: payment.id, payload }, mutationOptions);
            return;
        }

        createMutation.mutate(payload, mutationOptions);
    };

    if (!isOpen) return null;

    return (
        <div
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm"
            role="dialog"
            aria-modal="true"
            aria-labelledby="add-recurring-title"
        >
            <div className="bg-white dark:bg-slate-900 w-full max-w-2xl rounded-2xl shadow-2xl flex flex-col overflow-hidden">
                <div className="px-6 pt-6 pb-4 flex justify-between items-start border-b border-slate-100 dark:border-slate-800">
                    <div>
                        <h2 id="add-recurring-title" className="text-xl font-bold text-slate-900 dark:text-white">
                            {isEditMode ? t('recurring.addModal.editTitle') : t('recurring.addModal.title')}
                        </h2>
                        <p className="text-sm text-slate-500 dark:text-slate-400">
                            {isEditMode ? t('recurring.addModal.editSubtitle') : t('recurring.addModal.subtitle')}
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
                    <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
                        <div className="space-y-5">
                            <div className="space-y-2">
                                <label className="text-sm font-semibold text-slate-700 dark:text-slate-300">{t('recurring.addModal.serviceName')}</label>
                                <input
                                    type="text"
                                    value={merchant}
                                    onChange={(event) => setMerchant(event.target.value)}
                                    placeholder={t('recurring.addModal.serviceNamePlaceholder')}
                                    className="w-full px-4 py-3 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-primary/20 focus:border-primary bg-white dark:bg-slate-800 text-slate-900 dark:text-white transition-all"
                                />
                            </div>

                            <div className="space-y-2">
                                <label className="text-sm font-semibold text-slate-700 dark:text-slate-300">{t('recurring.addModal.descriptionOptional')}</label>
                                <textarea
                                    value={description}
                                    onChange={(event) => setDescription(event.target.value)}
                                    placeholder={t('recurring.addModal.descriptionPlaceholder')}
                                    rows={4}
                                    className="w-full resize-none px-4 py-3 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-primary/20 focus:border-primary bg-white dark:bg-slate-800 text-slate-900 dark:text-white transition-all"
                                />
                            </div>

                            <label className="flex items-start gap-3 rounded-2xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-700 dark:bg-slate-800/80">
                                <input
                                    type="checkbox"
                                    checked={autoPay}
                                    onChange={(event) => setAutoPay(event.target.checked)}
                                    className="mt-1 h-4 w-4 rounded border-slate-300 text-primary focus:ring-primary/20"
                                />
                                <div className="space-y-1">
                                    <div className="text-sm font-semibold text-slate-900 dark:text-white">{t('recurring.addModal.autoPayLabel')}</div>
                                    <div className="text-xs leading-relaxed text-slate-500 dark:text-slate-400">{t('recurring.addModal.autoPayHint')}</div>
                                </div>
                            </label>
                        </div>

                        <div className="space-y-5">
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <label className="text-sm font-semibold text-slate-700 dark:text-slate-300">{t('recurring.addModal.amount')}</label>
                                    <input
                                        type="number"
                                        step="0.01"
                                        min="0"
                                        value={amount}
                                        onChange={(event) => setAmount(event.target.value)}
                                        placeholder={t('recurring.addModal.amountPlaceholder')}
                                        className="w-full px-4 py-3 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-primary/20 focus:border-primary bg-white dark:bg-slate-800 text-slate-900 dark:text-white transition-all"
                                    />
                                </div>
                                <div className="space-y-2">
                                    <label className="text-sm font-semibold text-slate-700 dark:text-slate-300">{t('recurring.addModal.frequency')}</label>
                                    <select
                                        value={frequency}
                                        onChange={(event) => setFrequency(event.target.value as typeof frequencyOptions[number])}
                                        className="w-full px-4 py-3 appearance-none border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-primary/20 focus:border-primary bg-white dark:bg-slate-800 text-slate-900 dark:text-white transition-all"
                                    >
                                        {frequencyOptions.map((option) => (
                                            <option key={option} value={option}>
                                                {getFrequencyLabel(option)}
                                            </option>
                                        ))}
                                    </select>
                                </div>
                            </div>

                            <div className="space-y-2">
                                <label className="text-sm font-semibold text-slate-700 dark:text-slate-300">{t('recurring.addModal.nextDueDate')}</label>
                                <input
                                    type="date"
                                    value={nextDueDate}
                                    onChange={(event) => setNextDueDate(event.target.value)}
                                    className="w-full px-4 py-3 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-primary/20 focus:border-primary bg-white dark:bg-slate-800 text-slate-900 dark:text-white transition-all"
                                />
                            </div>

                            <div className="space-y-2">
                                <label className="text-sm font-semibold text-slate-700 dark:text-slate-300">{t('recurring.addModal.accountOptional')}</label>
                                <select
                                    value={accountId}
                                    onChange={(event) => setAccountId(event.target.value)}
                                    disabled={isLoadingAccounts}
                                    className="w-full px-4 py-3 appearance-none border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-primary/20 focus:border-primary bg-white dark:bg-slate-800 text-slate-900 dark:text-white transition-all disabled:opacity-50"
                                >
                                    <option value="">{t('recurring.addModal.noAccount')}</option>
                                    {accounts.map((account) => (
                                        <option key={account.id} value={account.id}>
                                            {account.account_name}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            <div className="space-y-2">
                                <label className="text-sm font-semibold text-slate-700 dark:text-slate-300">{t('recurring.addModal.categoryOptional')}</label>
                                <select
                                    value={categoryId}
                                    onChange={(event) => setCategoryId(event.target.value)}
                                    disabled={isLoading}
                                    className="w-full px-4 py-3 appearance-none border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-primary/20 focus:border-primary bg-white dark:bg-slate-800 text-slate-900 dark:text-white transition-all disabled:opacity-50"
                                >
                                    <option value="">{t('recurring.addModal.noCategory')}</option>
                                    {expenseCategories.map((category) => (
                                        <option key={category.id} value={category.id}>
                                            {category.name}
                                        </option>
                                    ))}
                                </select>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="px-6 py-4 bg-slate-50 dark:bg-slate-800/50 border-t border-slate-100 dark:border-slate-800 flex items-center justify-end gap-3 rounded-b-2xl">
                    <button
                        type="button"
                        onClick={handleClose}
                        disabled={isSubmitting}
                        className="px-6 py-2.5 text-sm font-bold text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white transition-colors disabled:opacity-50"
                    >
                        {t('recurring.addModal.cancel')}
                    </button>
                    <button
                        type="button"
                        onClick={handleSave}
                        disabled={isSubmitting}
                        className="px-6 py-2.5 text-sm font-bold bg-primary hover:bg-primary/90 text-white rounded-xl shadow-lg shadow-primary/25 transition-all disabled:opacity-75"
                    >
                        {isSubmitting
                            ? (isEditMode ? t('recurring.addModal.updating') : t('recurring.addModal.saving'))
                            : (isEditMode ? t('recurring.addModal.update') : t('recurring.addModal.submit'))}
                    </button>
                </div>
            </div>
        </div>
    );
};

export default AddRecurringModal;
