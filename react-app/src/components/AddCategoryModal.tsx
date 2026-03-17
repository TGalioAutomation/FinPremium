import React, { useState } from 'react';
import { useCreateCategory } from '../hooks/api/useTransactions';
import { useI18n } from '../contexts/I18nContext';

export interface AddCategoryModalProps {
    readonly isOpen: boolean;
    readonly onClose: () => void;
    readonly onCategoryAdded?: () => void;
}

const ICONS = ['category', 'shopping_cart', 'restaurant', 'commute', 'home', 'local_gas_station', 'flight', 'checkroom', 'payments', 'savings', 'account_balance'];

export const AddCategoryModal: React.FC<AddCategoryModalProps> = ({
    isOpen,
    onClose,
    onCategoryAdded,
}) => {
    const { t } = useI18n();
    const [name, setName] = useState('');
    const [icon, setIcon] = useState('category');
    const [errorStr, setErrorStr] = useState('');

    const createMutation = useCreateCategory();

    const resolveErrorMessage = (error: unknown) => {
        const err = error as {
            response?: { data?: Record<string, unknown> };
            message?: string;
        };
        const payload = err?.response?.data;
        if (payload && typeof payload === 'object') {
            const detail = payload.detail;
            if (typeof detail === 'string' && detail) return detail;
            const firstEntry = Object.values(payload).find((value) => {
                return (Array.isArray(value) && value.length > 0) || typeof value === 'string';
            });
            if (Array.isArray(firstEntry)) return String(firstEntry[0]);
            if (typeof firstEntry === 'string') return firstEntry;
        }
        return err?.message || t('categories.addModal.error.createFailed');
    };

    if (!isOpen) return null;

    const handleClose = () => {
        setName('');
        setIcon('category');
        setErrorStr('');
        onClose();
    };

    const handleSave = () => {
        setErrorStr('');
        const tName = name.trim();
        if (!tName) {
            setErrorStr(t('categories.addModal.error.nameRequired'));
            return;
        }

        createMutation.mutate({
            name: tName,
            icon,
            color: '#0ea5e9', // Default styling color
        }, {
            onSuccess: () => {
                onCategoryAdded?.();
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
            aria-labelledby="add-category-title"
        >
            <div className="bg-white dark:bg-slate-900 w-full max-w-md rounded-2xl shadow-2xl flex flex-col overflow-hidden">
                {/* Header */}
                <div className="px-6 pt-6 pb-4 flex justify-between items-start border-b border-slate-100 dark:border-slate-800">
                    <div>
                        <h2 id="add-category-title" className="text-xl font-bold text-slate-900 dark:text-white">
                            {t('categories.addModal.title')}
                        </h2>
                        <p className="text-sm text-slate-500 dark:text-slate-400">{t('categories.addModal.subtitle')}</p>
                    </div>
                    <button
                        type="button"
                        onClick={handleClose}
                        className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors"
                        aria-label={t('categories.addModal.close')}
                    >
                        <span className="material-symbols-outlined">close</span>
                    </button>
                </div>

                {errorStr && (
                    <div className="mx-6 mt-4 p-3 bg-red-50 text-red-600 rounded-lg text-sm font-medium border border-red-100">
                        {errorStr}
                    </div>
                )}

                {/* Content */}
                <div className="px-6 py-6 overflow-y-auto space-y-6">
                    <div className="space-y-2">
                        <label className="text-sm font-semibold text-slate-700 dark:text-slate-300">{t('categories.addModal.name')}</label>
                        <input
                            type="text"
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            placeholder={t('categories.addModal.namePlaceholder')}
                            className="w-full px-4 py-3 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-primary/20 focus:border-primary bg-white dark:bg-slate-800 text-slate-900 dark:text-white transition-all"
                        />
                    </div>

                    <div className="space-y-2">
                        <label className="text-sm font-semibold text-slate-700 dark:text-slate-300">{t('categories.addModal.chooseIcon')}</label>
                        <div className="grid grid-cols-5 gap-3">
                            {ICONS.map((ic) => (
                                <button
                                    key={ic}
                                    type="button"
                                    onClick={() => setIcon(ic)}
                                    className={`size-12 rounded-xl flex items-center justify-center border transition-all ${icon === ic
                                            ? 'bg-primary/10 border-primary text-primary dark:bg-primary/20'
                                            : 'bg-white border-slate-200 text-slate-400 dark:bg-slate-800 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-700 hover:text-slate-600 dark:hover:text-slate-300'
                                        }`}
                                >
                                    <span className="material-symbols-outlined">{ic}</span>
                                </button>
                            ))}
                        </div>
                    </div>
                </div>

                {/* Footer */}
                <div className="px-6 py-4 bg-slate-50 dark:bg-slate-800/50 border-t border-slate-100 dark:border-slate-800 flex items-center justify-end gap-3 rounded-b-2xl">
                    <button
                        type="button"
                        onClick={handleClose}
                        disabled={createMutation.isPending}
                        className="px-6 py-2.5 text-sm font-bold text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white transition-colors disabled:opacity-50"
                    >
                        {t('categories.addModal.cancel')}
                    </button>
                    <button
                        type="button"
                        onClick={handleSave}
                        disabled={createMutation.isPending}
                        className="px-6 py-2.5 text-sm font-bold bg-primary hover:bg-primary/90 text-white rounded-xl shadow-lg shadow-primary/25 transition-all flex items-center gap-2 disabled:opacity-75"
                    >
                        {createMutation.isPending ? (
                            <>
                                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                                {t('categories.addModal.saving')}
                            </>
                        ) : (
                            t('categories.addModal.submit')
                        )}
                    </button>
                </div>
            </div>
        </div>
    );
};

export default AddCategoryModal;
