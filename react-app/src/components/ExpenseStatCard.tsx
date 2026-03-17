import React from 'react';

export interface ExpenseStatCardProps {
    readonly title: string;
    readonly value: string;
    readonly icon: string;
    readonly badge?: string;
    readonly badgeType?: 'success' | 'warning' | 'error' | 'danger' | 'neutral';
    readonly colors: {
        readonly bg: string;
        readonly bgDark: string;
        readonly text: string;
    };
    readonly className?: string;
}

export const ExpenseStatCard: React.FC<ExpenseStatCardProps> = ({
    title,
    value,
    icon,
    badge,
    badgeType = 'success',
    colors,
    className = ''
}) => {
    const badgeClasses = {
        success: 'text-emerald-500 bg-emerald-50 dark:bg-emerald-500/10',
        warning: 'text-amber-500 bg-amber-50 dark:bg-amber-500/10',
        error: 'text-red-500 bg-red-50 dark:bg-red-500/10',
        danger: 'text-red-500 bg-red-50 dark:bg-red-500/10',
        neutral: 'text-slate-500 bg-slate-100 dark:bg-slate-700/40'
    };

    return (
        <div className={`bg-white dark:bg-slate-800 p-5 border border-slate-200 dark:border-slate-700 rounded-xl ${className}`}>
            <div className="flex items-start justify-between">
                <div className={`w-10 h-10 ${colors.bg} ${colors.bgDark} ${colors.text} rounded-xl flex items-center justify-center`}>
                    <span className="material-symbols-outlined">{icon}</span>
                </div>
                {badge && (
                    <span className={`${badgeClasses[badgeType]} text-xs font-bold px-2 py-1 rounded-full`}>
                        {badge}
                    </span>
                )}
            </div>
            <p className="text-slate-500 text-sm mt-4 font-medium">{title}</p>
            <p className="text-2xl font-bold mt-1 text-slate-900 dark:text-white">{value}</p>
        </div>
    );
};

export default ExpenseStatCard;
