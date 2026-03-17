import React from 'react';

export interface ReportKPIProps {
    readonly title: string;
    readonly value: string;
    readonly change: string;
    readonly trendIcon: string;
    readonly isPositive: boolean;
    readonly icon: string;
    readonly colors: {
        readonly bg: string;
        readonly text: string;
    };
    readonly className?: string;
}

export const ReportKPI: React.FC<ReportKPIProps> = ({
    title,
    value,
    change,
    trendIcon,
    isPositive,
    icon,
    colors,
    className = ''
}) => {
    return (
        <div className={`bg-white dark:bg-slate-800 p-6 rounded-xl border border-slate-200 dark:border-slate-700 shadow-sm flex items-center justify-between ${className}`}>
            <div>
                <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1">{title}</p>
                <h3 className="text-2xl font-bold text-slate-900 dark:text-white">{value}</h3>
                <p className={`text-xs font-medium mt-1 flex items-center gap-1 ${isPositive ? 'text-green-500 dark:text-green-400' : 'text-red-500 dark:text-red-400'}`}>
                    <span className={`material-symbols-outlined text-xs ${trendIcon === 'trending_up' && !isPositive ? 'rotate-180' : ''}`}>
                        {trendIcon}
                    </span>
                    {change}
                </p>
            </div>
            <div className={`w-12 h-12 rounded-full flex items-center justify-center ${colors.bg} ${colors.text}`}>
                <span className="material-symbols-outlined">{icon}</span>
            </div>
        </div>
    );
};

export default ReportKPI;
