import React from 'react';

export interface BudgetRowProps {
    readonly name: string;
    readonly spent: string;
    readonly total: string;
    readonly fill: number;
    readonly icon: string;
    readonly subtitle?: string;
    readonly secondaryLabel?: string;
    readonly actions?: React.ReactNode;
    readonly colors: {
        readonly bg: string;
        readonly text: string;
        readonly fill: string;
    };
    readonly className?: string;
}

export const BudgetRow: React.FC<BudgetRowProps> = ({
    name,
    spent,
    total,
    fill,
    icon,
    subtitle,
    secondaryLabel,
    actions,
    colors,
    className = ''
}) => {
    return (
        <div className={`space-y-3 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-950/40 p-4 ${className}`}>
            <div className="flex justify-between items-start gap-3 text-sm">
                <div className="min-w-0 flex items-start gap-3">
                    <div className={`p-2 ${colors.bg} ${colors.text} rounded-lg shrink-0`}>
                        <span className="material-symbols-outlined text-lg">{icon}</span>
                    </div>
                    <div className="min-w-0">
                        <span className="font-medium text-slate-900 dark:text-white block truncate">{name}</span>
                        {subtitle ? (
                            <span className="mt-1 block text-xs text-slate-500 dark:text-slate-400">{subtitle}</span>
                        ) : null}
                        {secondaryLabel ? (
                            <span className="mt-1 inline-flex rounded-full bg-slate-100 dark:bg-slate-800 px-2 py-1 text-[11px] font-semibold text-slate-600 dark:text-slate-300">
                                {secondaryLabel}
                            </span>
                        ) : null}
                    </div>
                </div>
                <div className="flex items-start gap-3">
                    <div className="text-right">
                        <span className="font-bold text-slate-900 dark:text-white">{spent}</span> <span className="text-slate-500">/ {total}</span>
                    </div>
                    {actions ? <div className="shrink-0">{actions}</div> : null}
                </div>
            </div>
            <div className="w-full bg-slate-100 dark:bg-slate-800 rounded-full h-1.5">
                <div className={`${colors.fill} h-1.5 rounded-full`} style={{ width: `${fill}%` }}></div>
            </div>
        </div>
    );
};

export default BudgetRow;
