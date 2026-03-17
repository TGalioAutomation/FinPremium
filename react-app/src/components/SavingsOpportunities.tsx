import React from 'react';
import { savingsOpportunitiesData } from '../data/mockData';

interface SavingsOpportunitiesProps {
    readonly className?: string;
}

export const SavingsOpportunities: React.FC<SavingsOpportunitiesProps> = ({ className = '' }) => {
    return (
        <div className={`col-span-12 lg:col-span-6 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 shadow-sm ${className}`}>
            <h3 className="text-lg font-bold mb-6 flex items-center gap-2 text-slate-900 dark:text-white">
                <span className="material-symbols-outlined text-green-500">lightbulb</span>
                Savings Opportunities
            </h3>

            <div className="space-y-4">
                {savingsOpportunitiesData.map((opp, index) => (
                    <div key={index} className="flex flex-col sm:flex-row items-start sm:items-center justify-between p-4 border border-slate-200 dark:border-slate-800 rounded-xl bg-background-light dark:bg-slate-800 gap-4">
                        <div className="flex gap-4 items-center">
                            <div className={`w-10 h-10 shrink-0 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg flex items-center justify-center ${opp.highlightClass}`}>
                                <span className="material-symbols-outlined">{opp.icon}</span>
                            </div>
                            <div className="flex flex-col">
                                <span className="text-sm font-bold text-slate-900 dark:text-white">{opp.title}</span>
                                <span className="text-xs text-slate-500">{opp.description}</span>
                            </div>
                        </div>
                        <button className="bg-primary text-white w-full sm:w-auto px-4 py-1.5 rounded-lg text-xs font-bold hover:bg-primary/90 transition-colors shadow-sm cursor-pointer shrink-0">
                            Apply
                        </button>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default SavingsOpportunities;
