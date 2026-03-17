import React from 'react';
import { topMerchantsData } from '../data/mockData';

interface TopMerchantsProps {
    readonly className?: string;
}

export const TopMerchants: React.FC<TopMerchantsProps> = ({ className = '' }) => {
    return (
        <div className={`bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden ${className}`}>
            <div className="p-6 border-b border-slate-100 dark:border-slate-800">
                <h3 className="text-base font-bold text-slate-900 dark:text-white">Top Merchants</h3>
            </div>

            <div className="overflow-x-auto">
                <table className="w-full text-left min-w-[600px]">
                    <thead className="bg-slate-50 dark:bg-slate-800/50">
                        <tr>
                            <th className="px-6 py-3 text-[10px] font-bold text-slate-500 uppercase tracking-wider">Rank</th>
                            <th className="px-6 py-3 text-[10px] font-bold text-slate-500 uppercase tracking-wider">Merchant</th>
                            <th className="px-6 py-3 text-[10px] font-bold text-slate-500 uppercase tracking-wider">Category</th>
                            <th className="px-6 py-3 text-[10px] font-bold text-slate-500 uppercase tracking-wider">Total Spent</th>
                            <th className="px-6 py-3 text-[10px] font-bold text-slate-500 uppercase tracking-wider">Transactions</th>
                            <th className="px-6 py-3 text-[10px] font-bold text-slate-500 uppercase tracking-wider">Trend</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                        {topMerchantsData.map((merchant) => (
                            <tr key={merchant.name} className="hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors">
                                <td className="px-6 py-4 text-sm font-bold text-slate-400">{merchant.rank}</td>
                                <td className="px-6 py-4 flex items-center gap-3">
                                    <div className={`size-8 rounded-lg ${merchant.colors.bg} flex items-center justify-center ${merchant.colors.text}`}>
                                        <span className="material-symbols-outlined text-[18px]">{merchant.icon}</span>
                                    </div>
                                    <span className="text-sm font-bold text-slate-900 dark:text-white">{merchant.name}</span>
                                </td>
                                <td className="px-6 py-4">
                                    <span className={`px-2 py-1 ${merchant.colors.bg} dark:${merchant.colors.bg.replace('100', '900/30')} text-[10px] font-bold ${merchant.colors.text} dark:${merchant.colors.text.replace('600', '400')} rounded`}>
                                        {merchant.category}
                                    </span>
                                </td>
                                <td className="px-6 py-4 text-sm font-bold text-slate-900 dark:text-white">{merchant.amount}</td>
                                <td className="px-6 py-4 text-sm text-slate-600 dark:text-slate-400">{merchant.transactions}</td>
                                <td className="px-6 py-4">
                                    {merchant.trend === 'up' && (
                                        <span className="material-symbols-outlined text-coral-red text-[20px]">trending_up</span>
                                    )}
                                    {merchant.trend === 'down' && (
                                        <span className="material-symbols-outlined text-green-500 text-[20px]">trending_down</span>
                                    )}
                                    {merchant.trend === 'flat' && (
                                        <span className="material-symbols-outlined text-slate-400 text-[20px]">trending_flat</span>
                                    )}
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

export default TopMerchants;
