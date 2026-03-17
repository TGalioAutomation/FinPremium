import React from 'react';
import { useI18n } from '../contexts/I18nContext';

export interface AccountCardProps {
    readonly name: string;
    readonly type: string;
    readonly balanceLabel: string;
    readonly balance: string;
    readonly status: string;
    readonly statusMsg: string;
    readonly iconLetter: string;
    readonly onEdit?: () => void;
    readonly theme: {
        readonly bg: string;
        readonly text: string;
        readonly ring: string;
        readonly statusBg: string;
        readonly statusText: string;
        readonly errorText?: string;
    };
    readonly className?: string;
}

export const AccountCard: React.FC<AccountCardProps> = ({
    name,
    type,
    balanceLabel,
    balance,
    status,
    statusMsg,
    iconLetter,
    onEdit,
    theme,
    className = ''
}) => {
    const { t } = useI18n();

    return (
        <div className={`bg-white dark:bg-slate-900 p-6 rounded-xl border border-slate-200 dark:border-slate-800 relative group hover:border-primary/30 transition-all ${className}`}>
            <div className="flex justify-between items-start mb-4">
                <div className="flex items-center gap-4">
                    <div className={`size-12 rounded-full ${theme.bg} flex items-center justify-center ${theme.text} text-xs font-bold ring-4 ${theme.ring}`}>
                        {iconLetter}
                    </div>
                    <div>
                        <h3 className="font-bold text-slate-900 dark:text-white">{name}</h3>
                        <p className="text-xs text-slate-500">{type}</p>
                    </div>
                </div>
                <details className="relative">
                    <summary
                        className="list-none text-slate-400 hover:text-slate-600 cursor-pointer"
                        aria-label={t('accounts.card.actions')}
                    >
                        <span className="material-symbols-outlined">more_horiz</span>
                    </summary>
                    <div className="absolute right-0 z-20 mt-1 w-36 rounded-lg border border-slate-200 bg-white shadow-lg">
                        <button
                            type="button"
                            onClick={onEdit}
                            className="w-full px-3 py-2 text-left text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50"
                            disabled={!onEdit}
                        >
                            {t('accounts.card.editAccount')}
                        </button>
                    </div>
                </details>
            </div>

            <div className="flex items-end justify-between">
                <div>
                    <p className="text-[10px] text-slate-400 uppercase font-bold tracking-widest mb-1">{balanceLabel}</p>
                    <p className="text-[22px] font-bold text-slate-900 dark:text-white leading-tight">{balance}</p>
                </div>
                <div className="flex flex-col items-end gap-2">
                    <span className={`px-3 py-1 ${theme.statusBg} ${theme.statusText} text-[10px] font-bold rounded-full uppercase`}>
                        {status}
                    </span>
                    <p className={`text-[10px] ${theme.errorText || 'text-slate-400'}`}>{statusMsg}</p>
                </div>
            </div>
        </div>
    );
};

export default AccountCard;
