import React from 'react';
import { spendingAnomaliesData } from '../data/mockData';

interface SpendingAnomaliesProps {
    readonly className?: string;
}

export const SpendingAnomalies: React.FC<SpendingAnomaliesProps> = ({ className = '' }) => {
    return (
        <div className={`col-span-12 lg:col-span-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 shadow-sm flex flex-col ${className}`}>
            <h3 className="text-lg font-bold mb-4 flex items-center gap-2 text-slate-900 dark:text-white">
                <span className="material-symbols-outlined text-coral">warning</span>
                Spending Anomalies
            </h3>

            <div className="space-y-4 flex-1">
                {spendingAnomaliesData.map((anomaly, index) => {
                    const bgClass = anomaly.alertType === 'error' ? 'bg-red-50/30 dark:bg-red-900/10' : 'bg-amber-50/30 dark:bg-amber-900/10';
                    const badgeClass = anomaly.alertType === 'error' ? 'bg-coral' : 'bg-amber-500';

                    return (
                        <div key={index} className={`flex items-center justify-between p-3 border border-slate-200 dark:border-slate-800 rounded-lg ${bgClass}`}>
                            <div className="flex flex-col">
                                <span className="text-sm font-bold text-slate-900 dark:text-white">{anomaly.merchant}</span>
                                <span className="text-xs text-slate-500 truncate max-w-[100px]">{anomaly.category}</span>
                            </div>
                            <div className="text-right">
                                <div className="text-sm font-bold text-slate-900 dark:text-white">{anomaly.amount}</div>
                                <span className={`text-[10px] ${badgeClass} text-white px-2 py-0.5 rounded-full font-bold whitespace-nowrap`}>
                                    {anomaly.increase}
                                </span>
                            </div>
                        </div>
                    );
                })}
            </div>

            <button className="w-full mt-6 text-sm font-medium text-primary hover:underline cursor-pointer">
                View All Flags
            </button>
        </div>
    );
};

export default SpendingAnomalies;
