import React, { useState } from 'react';
import type { Category } from '../services/api/transactionService';
import { useUpdateCategory } from '../hooks/api/useTransactions';
import { useI18n } from '../contexts/I18nContext';

const ICONS = ['category', 'shopping_cart', 'restaurant', 'commute', 'home', 'local_gas_station', 'flight', 'checkroom', 'payments', 'savings', 'account_balance'];

interface EditCategoryModalProps {
    readonly isOpen: boolean;
    readonly category: Category | null;
    readonly onClose: () => void;
    readonly onSaved?: () => void;
}

interface CategoryDraft {
    categoryId: string;
    name: string;
    icon: string;
    color: string;
}

const buildDraftFromCategory = (category: Category): CategoryDraft => ({
    categoryId: category.id,
    name: category.name || '',
    icon: category.icon || 'category',
    color: category.color || '#0ea5e9',
});

const getCategoryErrorMessage = (error: unknown): string | undefined => {
    if (!error || typeof error !== 'object') return undefined;
    const response = (error as { response?: { data?: Record<string, unknown> } }).response;
    const data = response?.data;
    if (!data) return undefined;

    const detail = data.detail;
    if (typeof detail === 'string' && detail.length > 0) {
        return detail;
    }

    const firstErrorValue = Object.values(data)[0];
    if (Array.isArray(firstErrorValue) && firstErrorValue.length > 0) {
        return String(firstErrorValue[0]);
    }

    const message = (error as { message?: unknown }).message;
    return typeof message === 'string' && message.length > 0
        ? message
        : undefined;
};

export const EditCategoryModal: React.FC<EditCategoryModalProps> = ({
    isOpen,
    category,
    onClose,
    onSaved,
}) => {
    const { t } = useI18n();
    const updateMutation = useUpdateCategory();
    const [draft, setDraft] = useState<CategoryDraft | null>(null);
    const [errorStr, setErrorStr] = useState('');

    if (!isOpen || !category) return null;

    const resolvedDraft = draft && draft.categoryId === category.id
        ? draft
        : buildDraftFromCategory(category);

    const handleClose = () => {
        setDraft(null);
        setErrorStr('');
        onClose();
    };

    const handleSave = () => {
        setErrorStr('');
        const trimmedName = resolvedDraft.name.trim();
        if (!trimmedName) {
            setErrorStr(t('categories.editModal.error.nameRequired'));
            return;
        }

        updateMutation.mutate(
            {
                id: category.id,
                data: {
                    name: trimmedName,
                    icon: resolvedDraft.icon,
                    color: resolvedDraft.color,
                },
            },
            {
                onSuccess: () => {
                    onSaved?.();
                    handleClose();
                },
                onError: (err: unknown) => {
                    setErrorStr(getCategoryErrorMessage(err) || t('categories.editModal.error.updateFailed'));
                },
            },
        );
    };

    return (
        <div
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm"
            role="dialog"
            aria-modal="true"
            aria-labelledby="edit-category-title"
        >
            <div className="bg-white dark:bg-slate-900 w-full max-w-md rounded-2xl shadow-2xl flex flex-col overflow-hidden">
                <div className="px-6 pt-6 pb-4 flex justify-between items-start border-b border-slate-100 dark:border-slate-800">
                    <div>
                        <h2 id="edit-category-title" className="text-xl font-bold text-slate-900 dark:text-white">
                            {t('categories.editModal.title')}
                        </h2>
                        <p className="text-sm text-slate-500 dark:text-slate-400">{t('categories.editModal.subtitle')}</p>
                    </div>
                    <button
                        type="button"
                        onClick={handleClose}
                        className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors"
                        aria-label={t('categories.editModal.close')}
                    >
                        <span className="material-symbols-outlined">close</span>
                    </button>
                </div>

                {errorStr && (
                    <div className="mx-6 mt-4 p-3 bg-red-50 text-red-600 rounded-lg text-sm font-medium border border-red-100">
                        {errorStr}
                    </div>
                )}

                <div className="px-6 py-6 overflow-y-auto space-y-6">
                    <div className="space-y-2">
                        <label className="text-sm font-semibold text-slate-700 dark:text-slate-300">{t('categories.editModal.name')}</label>
                        <input
                            type="text"
                            value={resolvedDraft.name}
                            onChange={(event) =>
                                setDraft((prev) => ({
                                    ...(prev && prev.categoryId === category.id ? prev : buildDraftFromCategory(category)),
                                    name: event.target.value,
                                }))
                            }
                            className="w-full px-4 py-3 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-primary/20 focus:border-primary bg-white dark:bg-slate-800 text-slate-900 dark:text-white transition-all"
                        />
                    </div>

                    <div className="space-y-2">
                        <label className="text-sm font-semibold text-slate-700 dark:text-slate-300">{t('categories.editModal.color')}</label>
                        <input
                            type="color"
                            value={resolvedDraft.color}
                            onChange={(event) =>
                                setDraft((prev) => ({
                                    ...(prev && prev.categoryId === category.id ? prev : buildDraftFromCategory(category)),
                                    color: event.target.value,
                                }))
                            }
                            className="h-10 w-16 cursor-pointer rounded-lg border border-slate-200 bg-white p-1"
                        />
                    </div>

                    <div className="space-y-2">
                        <label className="text-sm font-semibold text-slate-700 dark:text-slate-300">{t('categories.editModal.chooseIcon')}</label>
                        <div className="grid grid-cols-5 gap-3">
                            {ICONS.map((value) => (
                                <button
                                    key={value}
                                    type="button"
                                    onClick={() =>
                                        setDraft((prev) => ({
                                            ...(prev && prev.categoryId === category.id ? prev : buildDraftFromCategory(category)),
                                            icon: value,
                                        }))
                                    }
                                    className={`size-12 rounded-xl flex items-center justify-center border transition-all ${
                                        resolvedDraft.icon === value
                                            ? 'bg-primary/10 border-primary text-primary dark:bg-primary/20'
                                            : 'bg-white border-slate-200 text-slate-400 dark:bg-slate-800 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-700 hover:text-slate-600 dark:hover:text-slate-300'
                                    }`}
                                >
                                    <span className="material-symbols-outlined">{value}</span>
                                </button>
                            ))}
                        </div>
                    </div>
                </div>

                <div className="px-6 py-4 bg-slate-50 dark:bg-slate-800/50 border-t border-slate-100 dark:border-slate-800 flex items-center justify-end gap-3 rounded-b-2xl">
                    <button
                        type="button"
                        onClick={handleClose}
                        disabled={updateMutation.isPending}
                        className="px-6 py-2.5 text-sm font-bold text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white transition-colors disabled:opacity-50"
                    >
                        {t('categories.editModal.cancel')}
                    </button>
                    <button
                        type="button"
                        onClick={handleSave}
                        disabled={updateMutation.isPending}
                        className="px-6 py-2.5 text-sm font-bold bg-primary hover:bg-primary/90 text-white rounded-xl shadow-lg shadow-primary/25 transition-all flex items-center gap-2 disabled:opacity-75"
                    >
                        {updateMutation.isPending ? (
                            <>
                                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                                {t('categories.editModal.saving')}
                            </>
                        ) : (
                            t('categories.editModal.submit')
                        )}
                    </button>
                </div>
            </div>
        </div>
    );
};

export default EditCategoryModal;
