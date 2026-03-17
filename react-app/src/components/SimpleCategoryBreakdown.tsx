import React from 'react';
import { NavLink } from 'react-router-dom';
import { reportCategoryBreakdownData } from '../data/mockData';

interface SimpleCategoryBreakdownProps {
    readonly className?: string;
}

export const SimpleCategoryBreakdown: React.FC<SimpleCategoryBreakdownProps> = ({ className = '' }) => {
    return (
        <div className={`bg-white dark:bg-slate-800 p-6 rounded-xl border border-card-border dark:border-slate-700 shadow-sm flex flex-col ${className}`}>
            <h4 className="font-bold text-slate-900 dark:text-white mb-6">Category Breakdown</h4>
            <div className="space-y-5 flex-1">
                {reportCategoryBreakdownData.map((category) => (
                    <div key={category.name} className="space-y-2">
                        <div className="flex justify-between text-xs font-semibold">
                            <span className="text-slate-700 dark:text-slate-300">{category.name}</span>
                            <span className="text-slate-500">{category.amount}</span>
                        </div>
                        <div className="w-full h-2 bg-slate-100 dark:bg-slate-700 rounded-full overflow-hidden">
                            <div
                                className={`h-full ${category.colorClass} rounded-full`}
                                style={{ width: `${category.percentage}%` }}
                            ></div>
                        </div>
                    </div>
                ))}
            </div>
            <div className="pt-4 mt-4 border-t border-card-border dark:border-slate-700 mt-auto">
                <NavLink to="/detailed-report" className="block w-full text-xs font-bold text-primary hover:underline text-center">
                    View Full Breakdown
                </NavLink>
            </div>
        </div>
    );
};

export default SimpleCategoryBreakdown;
