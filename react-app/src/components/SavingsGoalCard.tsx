import React from 'react';
import { useI18n } from '../contexts/I18nContext';

export interface SavingsGoalCardProps {
    readonly id?: string;
    readonly name: string;
    readonly saved: string;
    readonly target: string;
    readonly fill: number;
    readonly status: string;
    readonly savingsAccountName?: string;
    readonly onAddFunds?: () => void;
    readonly colors: {
        readonly fill: string;
        readonly statusBg: string;
        readonly statusText: string;
    };
    readonly className?: string;
}

export const SavingsGoalCard: React.FC<SavingsGoalCardProps> = ({
    name,
    saved,
    target,
    fill,
    status,
    savingsAccountName,
    onAddFunds,
    colors,
    className = ''
}) => {
    const { t } = useI18n();
    return (
        <div className={`p-4 border border-slate-100 dark:border-slate-800 rounded-xl space-y-4 ${className}`}>
            <div className="flex justify-between items-start">
                <div>
                    <h3 className="font-bold text-sm text-slate-900 dark:text-white">{name}</h3>
                    <p className="text-xs text-slate-500 mt-0.5">{saved} / {target}</p>
                    {savingsAccountName ? (
                        <p className="text-xs text-slate-500 mt-0.5">{t('budget.goal.savingsAccount', { name: savingsAccountName })}</p>
                    ) : null}
                </div>
                <span className={`${colors.statusBg} ${colors.statusText} text-[10px] font-bold px-2 py-1 rounded-full uppercase tracking-tight`}>
                    {status}
                </span>
            </div>
            <div className="w-full bg-slate-100 dark:bg-slate-800 rounded-full h-1.5">
                <div className={`${colors.fill} h-1.5 rounded-full`} style={{ width: `${fill}%` }}></div>
            </div>
            <button
                type="button"
                onClick={onAddFunds}
                className="w-full px-3 py-2 border border-slate-200 dark:border-slate-700 rounded-lg text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
            >
                {t('budget.goal.addFunds')}
            </button>
        </div>
    );
};

export default SavingsGoalCard;
