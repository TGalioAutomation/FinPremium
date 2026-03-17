import React from 'react';
import { monthlyTrendData } from '../data/mockData';

interface MonthlyTrendProps {
    readonly className?: string;
}

export const MonthlyTrend: React.FC<MonthlyTrendProps> = ({ className = '' }) => {
    return (
        <div className={`bg-white dark:bg-slate-900 p-6 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col ${className}`}>
            <div className="flex items-center justify-between mb-8">
                <h3 className="text-base font-bold text-slate-900 dark:text-white">Monthly Trend</h3>
                <div className="flex items-center gap-4">
                    <div className="flex items-center gap-2">
                        <span className="size-2 rounded-full bg-primary"></span>
                        <span className="text-[11px] font-medium text-slate-500">This Month</span>
                    </div>
                    <div className="flex items-center gap-2">
                        <span className="size-2 rounded-full bg-slate-200 dark:bg-slate-700"></span>
                        <span className="text-[11px] font-medium text-slate-500">Last Month</span>
                    </div>
                </div>
            </div>

            <div className="h-64 flex items-end justify-between gap-4 px-2 flex-1">
                {monthlyTrendData.map((trend) => (
                    <div key={trend.name} className="flex-1 flex flex-col items-center gap-2 group h-full">
                        <div className="w-full flex justify-center gap-1.5 h-full items-end">
                            <div
                                className={`w-4 ${trend.colorClass} rounded-t-md transition-all duration-500`}
                                style={{ height: `${trend.current}%` }}
                            ></div>
                            <div
                                className="w-4 bg-slate-200 dark:bg-slate-800 rounded-t-md transition-all duration-500"
                                style={{ height: `${trend.previous}%` }}
                            ></div>
                        </div>
                        <span className="text-[10px] text-slate-500 font-bold uppercase truncate max-w-full" title={trend.name}>
                            {trend.name}
                        </span>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default MonthlyTrend;
