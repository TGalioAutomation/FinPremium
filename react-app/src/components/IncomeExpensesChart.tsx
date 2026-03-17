import React from 'react';
import { reportIncomeExpensesData } from '../data/mockData';

interface IncomeExpensesChartProps {
    readonly className?: string;
}

export const IncomeExpensesChart: React.FC<IncomeExpensesChartProps> = ({ className = '' }) => {
    return (
        <div className={`bg-white dark:bg-slate-800 p-6 rounded-xl border border-slate-200 dark:border-slate-700 shadow-sm ${className}`}>
            <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-8 gap-4">
                <h4 className="font-bold text-slate-900 dark:text-white">Income vs Expenses</h4>
                <div className="flex gap-4">
                    <div className="flex items-center gap-2">
                        <span className="w-3 h-3 rounded-full bg-primary"></span>
                        <span className="text-xs text-slate-500 font-medium">Income</span>
                    </div>
                    <div className="flex items-center gap-2">
                        <span className="w-3 h-3 rounded-full bg-blue-300"></span>
                        <span className="text-xs text-slate-500 font-medium">Expenses</span>
                    </div>
                </div>
            </div>

            <div className="h-64 flex items-end justify-between gap-2 sm:gap-4 px-2">
                {reportIncomeExpensesData.map((data) => (
                    <div key={data.month} className="flex-1 flex flex-col items-center gap-2 h-full">
                        <div className="w-full flex justify-center items-end gap-1 h-full">
                            <div
                                className="w-1/2 bg-primary rounded-t-[4px] transition-all duration-500"
                                style={{ height: `${data.income}%` }}
                            ></div>
                            <div
                                className="w-1/2 bg-blue-300 rounded-t-[4px] transition-all duration-500"
                                style={{ height: `${data.expenses}%` }}
                            ></div>
                        </div>
                        <span className="text-[10px] font-bold text-slate-400">{data.month}</span>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default IncomeExpensesChart;
