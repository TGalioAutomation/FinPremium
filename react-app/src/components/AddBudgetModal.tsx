import React, { useState } from 'react';
import { useCreateBudget, useUpdateBudget } from '../hooks/api/useBudgets';
import { useCategories } from '../hooks/api/useTransactions';
import type { Budget } from '../services/api/budgetService';
import type { Category } from '../services/api/transactionService';
import { useI18n } from '../contexts/I18nContext';
import { isDebtLabel } from '../lib/accounts';

export interface AddBudgetModalProps {
    readonly isOpen: boolean;
    readonly onClose: () => void;
    readonly onBudgetAdded?: () => void;
    readonly budget?: Budget | null;
}

const getDefaultStartDate = () => new Date().toISOString().split('T')[0];

const getDefaultEndDate = () => {
    const d = new Date();
    d.setMonth(d.getMonth() + 1);
    return d.toISOString().split('T')[0];
};

const getInitialCategoryId = (budget?: Budget | null) => {
    if (!budget?.category) return '';
    return typeof budget.category === 'string' ? budget.category : budget.category.id;
};

export const AddBudgetModal: React.FC<AddBudgetModalProps> = ({
    isOpen,
    onClose,
    onBudgetAdded,
    budget = null,
}) => {
    const { t } = useI18n();
    const { categories, isLoading: isLoadingCategories } = useCategories();
    const budgetCategories = categories.filter((category) => !isDebtLabel(category.name));
    const [name, setName] = useState(() => budget?.name || '');
    const [categoryId, setCategoryId] = useState(() => getInitialCategoryId(budget));
    const [amount, setAmount] = useState(() => (budget ? String(budget.amount ?? '') : ''));
    const [startDate, setStartDate] = useState(() => budget?.start_date || getDefaultStartDate());
    const [endDate, setEndDate] = useState(() => budget?.end_date || getDefaultEndDate());
    const [errorStr, setErrorStr] = useState('');

    const createMutation = useCreateBudget();
    const updateMutation = useUpdateBudget();
    const isEditing = Boolean(budget);
    const activeMutation = isEditing ? updateMutation : createMutation;

    const resolveErrorMessage = (err: unknown) => {
        const error = err as {
            response?: { data?: { detail?: string; [key: string]: unknown } };
            message?: string;
        };
        const detail = error?.response?.data?.detail;
        if (typeof detail === 'string' && detail.length > 0) return detail;
        return error?.message || t(isEditing ? 'budget.addModal.error.updateFailed' : 'budget.addModal.error.createFailed');
    };

    if (!isOpen) return null;

    const handleClose = () => {
        setName('');
        setCategoryId('');
        setAmount('');
        setStartDate(getDefaultStartDate());
        setEndDate(getDefaultEndDate());
        setErrorStr('');
        onClose();
    };

    const handleSave = () => {
        setErrorStr('');

        if (!name.trim()) {
            setErrorStr(t('budget.addModal.error.nameRequired'));
            return;
        }

        const parsedAmount = parseFloat(amount);
        if (isNaN(parsedAmount) || parsedAmount <= 0) {
            setErrorStr(t('budget.addModal.error.amountInvalid'));
            return;
        }

        if (!startDate || !endDate) {
            setErrorStr(t('budget.addModal.error.datesInvalid'));
            return;
        }

        const payload = {
            name: name.trim(),
            category: categoryId || null,
            amount: parsedAmount,
            start_date: startDate,
            end_date: endDate,
        };

        if (isEditing && budget) {
            updateMutation.mutate({
                id: budget.id,
                payload,
            }, {
                onSuccess: () => {
                    onBudgetAdded?.();
                    handleClose();
                },
                onError: (err: unknown) => {
                    setErrorStr(resolveErrorMessage(err));
                }
            });
            return;
        }

        createMutation.mutate(payload, {
            onSuccess: () => {
                onBudgetAdded?.();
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
            aria-labelledby="add-budget-title"
        >
            <div className="bg-white dark:bg-slate-900 w-full max-w-md rounded-2xl shadow-2xl flex flex-col overflow-hidden">
                <div className="px-6 pt-6 pb-4 flex justify-between items-start border-b border-slate-100 dark:border-slate-800">
                    <div>
                        <h2 id="add-budget-title" className="text-xl font-bold text-slate-900 dark:text-white">
                            {t(isEditing ? 'budget.addModal.editTitle' : 'budget.addModal.title')}
                        </h2>
                        <p className="text-sm text-slate-500 dark:text-slate-400">
                            {t(isEditing ? 'budget.addModal.editSubtitle' : 'budget.addModal.subtitle')}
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
                        <label className="text-sm font-semibold text-slate-700 dark:text-slate-300">{t('budget.addModal.name')}</label>
                        <input
                            type="text"
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            placeholder={t('budget.addModal.namePlaceholder')}
                            className="w-full px-4 py-3 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-primary/20 focus:border-primary bg-white dark:bg-slate-800 text-slate-900 dark:text-white transition-all"
                        />
                    </div>

                    <div className="space-y-2">
                        <label className="text-sm font-semibold text-slate-700 dark:text-slate-300">{t('budget.addModal.category')}</label>
                        <div className="relative">
                            <select
                                value={categoryId}
                                onChange={(e) => setCategoryId(e.target.value)}
                                disabled={isLoadingCategories}
                                className="w-full px-4 py-3 pb-3 pt-3 appearance-none border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-primary/20 focus:border-primary bg-white dark:bg-slate-800 text-slate-900 dark:text-white transition-all disabled:opacity-50"
                            >
                                <option value="">{t('budget.addModal.categoryOptional')}</option>
                                {budgetCategories.map((c: Category) => (
                                    <option key={c.id} value={c.id}>{c.name}</option>
                                ))}
                            </select>
                            <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-4 text-slate-500">
                                <span className="material-symbols-outlined text-[18px]">expand_more</span>
                            </div>
                        </div>
                    </div>

                    <div className="space-y-2">
                        <label className="text-sm font-semibold text-slate-700 dark:text-slate-300">{t('budget.addModal.monthlyLimit')}</label>
                        <input
                            type="number"
                            step="0.01"
                            value={amount}
                            onChange={(e) => setAmount(e.target.value)}
                            placeholder={t('budget.addModal.amountPlaceholder')}
                            className="w-full px-4 py-3 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-primary/20 focus:border-primary bg-white dark:bg-slate-800 text-slate-900 dark:text-white transition-all"
                        />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <label className="text-sm font-semibold text-slate-700 dark:text-slate-300">{t('budget.addModal.startDate')}</label>
                            <input
                                type="date"
                                value={startDate}
                                onChange={(e) => setStartDate(e.target.value)}
                                className="w-full px-4 py-3 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-primary/20 focus:border-primary bg-white dark:bg-slate-800 text-slate-900 dark:text-white transition-all"
                            />
                        </div>
                        <div className="space-y-2">
                            <label className="text-sm font-semibold text-slate-700 dark:text-slate-300">{t('budget.addModal.endDate')}</label>
                            <input
                                type="date"
                                value={endDate}
                                onChange={(e) => setEndDate(e.target.value)}
                                className="w-full px-4 py-3 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-primary/20 focus:border-primary bg-white dark:bg-slate-800 text-slate-900 dark:text-white transition-all"
                            />
                        </div>
                    </div>
                </div>

                <div className="px-6 py-4 bg-slate-50 dark:bg-slate-800/50 border-t border-slate-100 dark:border-slate-800 flex items-center justify-end gap-3 rounded-b-2xl">
                    <button
                        type="button"
                        onClick={handleClose}
                        disabled={activeMutation.isPending}
                        className="px-6 py-2.5 text-sm font-bold text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white transition-colors disabled:opacity-50"
                    >
                        {t('budget.addModal.cancel')}
                    </button>
                    <button
                        type="button"
                        onClick={handleSave}
                        disabled={activeMutation.isPending}
                        className="px-6 py-2.5 text-sm font-bold bg-primary hover:bg-primary/90 text-white rounded-xl shadow-lg shadow-primary/25 transition-all flex items-center gap-2 disabled:opacity-75"
                    >
                        {activeMutation.isPending
                            ? t('budget.addModal.saving')
                            : t(isEditing ? 'budget.addModal.update' : 'budget.addModal.submit')}
                    </button>
                </div>
            </div>
        </div>
    );
};

export default AddBudgetModal;
