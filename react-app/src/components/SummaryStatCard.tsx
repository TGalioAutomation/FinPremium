import React from 'react';

export interface SummaryStatCardProps {
    readonly title: string;
    readonly value: string;
    readonly icon: string;
    readonly colors: {
        readonly bg: string;
        readonly bgDark: string;
        readonly text: string;
    };
    readonly className?: string;
}

export const SummaryStatCard: React.FC<SummaryStatCardProps> = ({
    title,
    value,
    icon,
    colors,
    className = ''
}) => {
    return (
        <div className={`bg-white dark:bg-slate-900 p-5 rounded-xl border border-slate-200 dark:border-slate-800 flex items-center gap-4 ${className}`}>
            <div className={`size-12 rounded-xl ${colors.bg} ${colors.bgDark} flex items-center justify-center ${colors.text}`}>
                <span className="material-symbols-outlined">{icon}</span>
            </div>
            <div>
                <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">{title}</p>
                <p className="text-xl font-bold text-slate-900 dark:text-white leading-none mt-1">{value}</p>
            </div>
        </div>
    );
};

export default SummaryStatCard;
