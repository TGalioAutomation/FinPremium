import React from 'react';

export interface CategoryDetailCardProps {
    readonly title: string;
    readonly percentage: number;
    readonly amount: string;
    readonly budgetFill: number;
    readonly colors: {
        readonly fill: string;
        readonly text: string;
        readonly lightBg: string;
    };
    readonly className?: string;
}

export const CategoryDetailCard: React.FC<CategoryDetailCardProps> = ({
    title,
    percentage,
    amount,
    budgetFill,
    colors,
    className = ''
}) => {
    return (
        <div className={`bg-white dark:bg-slate-900 p-5 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm ${className}`}>
            <div className="flex items-center justify-between mb-3">
                <span className="text-xs font-bold text-slate-500 uppercase">{title}</span>
                <span className={`text-[10px] font-bold ${colors.text} ${colors.lightBg} px-2 py-0.5 rounded-full`}>
                    {percentage}%
                </span>
            </div>

            <p className="text-lg font-bold text-slate-900 dark:text-white mb-1">{amount}</p>

            <div className="flex items-center gap-2">
                <div className="flex-1 h-1 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                    <div
                        className={`h-full ${colors.fill}`}
                        style={{ width: `${budgetFill}%` }}
                    ></div>
                </div>
                <span className="text-[10px] font-medium text-slate-400">Budget</span>
            </div>
        </div>
    );
};

export default CategoryDetailCard;
