import React from 'react';
import { reportMonthlyTrendTableData } from '../data/mockData';

interface MonthlyTrendTableProps {
    readonly className?: string;
}

export const MonthlyTrendTable: React.FC<MonthlyTrendTableProps> = ({ className = '' }) => {
    return (
        <div className={`bg-white dark:bg-slate-800 rounded-xl border border-card-border dark:border-slate-700 shadow-sm overflow-hidden ${className}`}>
            <div className="p-6 border-b border-card-border dark:border-slate-700 flex justify-between items-center">
                <h4 className="font-bold text-slate-900 dark:text-white">Monthly Trend Detail</h4>
                <button className="material-symbols-outlined text-slate-400 hover:text-slate-600 cursor-pointer">download</button>
            </div>
            <div className="overflow-x-auto">
                <table className="w-full text-left min-w-[600px]">
                    <thead>
                        <tr className="bg-slate-50 dark:bg-slate-900/50">
                            <th className="px-6 py-3 text-[10px] font-bold text-slate-400 uppercase tracking-widest">Month</th>
                            <th className="px-6 py-3 text-[10px] font-bold text-slate-400 uppercase tracking-widest">Income</th>
                            <th className="px-6 py-3 text-[10px] font-bold text-slate-400 uppercase tracking-widest">Expenses</th>
                            <th className="px-6 py-3 text-[10px] font-bold text-slate-400 uppercase tracking-widest">Net</th>
                            <th className="px-6 py-3 text-[10px] font-bold text-slate-400 uppercase tracking-widest">Change%</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-card-border dark:divide-slate-700">
                        {reportMonthlyTrendTableData.map((row) => (
                            <tr
                                key={row.month}
                                className={`${row.isLight ? 'bg-slate-50/30 dark:bg-slate-800/50 hover:bg-slate-50/50' : 'hover:bg-slate-50/50 dark:hover:bg-slate-700/30'} transition-colors`}
                            >
                                <td className="px-6 py-4 text-sm font-semibold text-slate-900 dark:text-white whitespace-nowrap">{row.month}</td>
                                <td className="px-6 py-4 text-sm text-slate-600 dark:text-slate-400">{row.income}</td>
                                <td className="px-6 py-4 text-sm text-slate-600 dark:text-slate-400">{row.expenses}</td>
                                <td className="px-6 py-4 text-sm font-bold text-accent-emerald">{row.net}</td>
                                <td className={`px-6 py-4 text-sm font-medium ${row.isPositive ? 'text-accent-emerald dark:text-emerald-400' : 'text-accent-red dark:text-red-400'}`}>
                                    {row.change}
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

export default MonthlyTrendTable;
