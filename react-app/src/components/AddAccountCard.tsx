import React from 'react';
import { useI18n } from '../contexts/I18nContext';

interface AddAccountCardProps {
    readonly className?: string;
    readonly onClick?: () => void;
}

export const AddAccountCard: React.FC<AddAccountCardProps> = ({ className = '', onClick }) => {
    const { t } = useI18n();

    return (
        <button
            type="button"
            onClick={onClick}
            className={`w-full border-2 border-dashed border-slate-200 dark:border-slate-800 rounded-xl p-8 flex flex-col items-center justify-center gap-3 hover:border-primary/50 transition-colors cursor-pointer group bg-slate-50/50 dark:bg-slate-900/50 text-left ${className}`}
        >
            <div className="size-14 rounded-full bg-white dark:bg-slate-800 shadow-sm flex items-center justify-center text-slate-400 group-hover:text-primary transition-colors">
                <span className="material-symbols-outlined text-[32px]">add_circle</span>
            </div>
            <div className="text-center">
                <p className="text-sm font-bold text-slate-600 dark:text-slate-300">{t('accounts.addCard.title')}</p>
                <p className="text-xs text-slate-400">{t('accounts.addCard.subtitle')}</p>
            </div>
        </button>
    );
};

export default AddAccountCard;
