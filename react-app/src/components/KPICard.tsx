import React from 'react';

export interface KPICardProps {
    readonly title: string;
    readonly value: string;
    readonly change?: string;
    readonly icon: string;
    readonly colors: {
        readonly bgLight: string;
        readonly bgDark: string;
        readonly text: string;
    };
    readonly className?: string;
}

export const KPICard: React.FC<KPICardProps> = ({
    title,
    value,
    change,
    icon,
    colors,
    className = ''
}) => {
    return (
        <div className={`bg-white dark:bg-slate-900 p-6 rounded-lg border border-slate-200 dark:border-slate-800 shadow-sm ${className}`}>
            <div className="flex items-start justify-between mb-4">
                <div className={`size-12 ${colors.bgLight} ${colors.bgDark} rounded-full flex items-center justify-center ${colors.text}`}>
                    <span className="material-symbols-outlined">{icon}</span>
                </div>
                {change ? <span className={`${colors.text} text-sm font-medium`}>{change}</span> : null}
            </div>
            <p className="text-slate-500 dark:text-slate-400 text-sm font-medium mb-1">{title}</p>
            <h3 className="text-[30px] font-bold text-slate-900 dark:text-white">{value}</h3>
        </div>
    );
};

export default KPICard;
