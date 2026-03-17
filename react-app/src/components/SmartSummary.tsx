import React from 'react';
import { smartSummaryData } from '../data/mockData';

interface SmartSummaryProps {
    readonly className?: string;
}

export const SmartSummary: React.FC<SmartSummaryProps> = ({ className = '' }) => {
    return (
        <div className={`col-span-12 lg:col-span-8 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 shadow-sm ${className}`}>
            <div className="flex flex-col md:flex-row justify-between items-start mb-6 gap-6">
                <div className="space-y-4 flex-1 md:pr-8">
                    <h3 className="text-lg font-bold flex items-center gap-2 text-slate-900 dark:text-white">
                        <span className="material-symbols-outlined text-primary">auto_awesome</span>
                        Smart Summary
                    </h3>
                    <p className="text-slate-700 dark:text-slate-300 leading-relaxed">
                        Your financial health is <span className="text-green-600 dark:text-green-500 font-semibold bg-green-50 dark:bg-green-500/10 px-1 rounded">trending upwards</span> this month. Total expenses are down 12% compared to last period, primarily due to reduced dining out. We've identified a <span className="text-primary font-semibold">{smartSummaryData.savingsPotential} savings potential</span> if you optimize your recurring subscriptions.
                    </p>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-4">
                        <div className="bg-background-light dark:bg-slate-800 p-3 rounded-lg border border-slate-200 dark:border-slate-700">
                            <p className="text-[10px] uppercase text-slate-500 font-bold mb-1">Avg Daily Spend</p>
                            <p className="text-lg font-bold text-slate-900 dark:text-white">{smartSummaryData.avgDailySpend}</p>
                        </div>
                        <div className="bg-background-light dark:bg-slate-800 p-3 rounded-lg border border-slate-200 dark:border-slate-700">
                            <p className="text-[10px] uppercase text-slate-500 font-bold mb-1">Highest Category</p>
                            <p className="text-lg font-bold text-slate-900 dark:text-white">{smartSummaryData.highestCategory}</p>
                        </div>
                        <div className="bg-background-light dark:bg-slate-800 p-3 rounded-lg border border-slate-200 dark:border-slate-700">
                            <p className="text-[10px] uppercase text-slate-500 font-bold mb-1">Savings Potential</p>
                            <p className="text-lg font-bold text-primary">{smartSummaryData.savingsPotential}</p>
                        </div>
                    </div>
                </div>

                <div className="w-full md:w-32 flex flex-col items-center">
                    <div className="relative size-32">
                        <svg className="w-full h-full" viewBox="0 0 100 100">
                            <circle className="text-slate-100 dark:text-slate-800 stroke-current" cx="50" cy="50" fill="transparent" r="40" strokeWidth="8"></circle>
                            <circle className="text-green-500 stroke-current" cx="50" cy="50" fill="transparent" r="40" strokeDasharray="251.2" strokeDashoffset="55.26" strokeLinecap="round" strokeWidth="8"></circle>
                        </svg>
                        <div className="absolute inset-0 flex flex-col items-center justify-center">
                            <span className="text-2xl font-bold text-slate-900 dark:text-white">{smartSummaryData.healthScore}</span>
                            <span className="text-[10px] text-slate-500 uppercase font-bold">Health Score</span>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default SmartSummary;
