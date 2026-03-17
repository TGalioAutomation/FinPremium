import React from 'react';
import { categoryDistributionData } from '../data/mockData';

interface CategoryDistributionProps {
    readonly className?: string;
}

export const CategoryDistribution: React.FC<CategoryDistributionProps> = ({ className = '' }) => {
    return (
        <div className={`bg-white dark:bg-slate-900 p-6 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm ${className}`}>
            <h3 className="text-base font-bold text-slate-900 dark:text-white mb-6">Category Distribution</h3>
            <div className="flex flex-col items-center gap-8">

                {/* Circular Visualization */}
                <div className="relative size-56 flex items-center justify-center">
                    <svg className="size-full transform -rotate-90" aria-hidden="true">
                        <circle className="text-slate-100 dark:text-slate-800" cx="112" cy="112" fill="transparent" r="90" stroke="currentColor" strokeWidth="24"></circle>
                        <circle className="transition-all duration-1000" cx="112" cy="112" fill="transparent" r="90" stroke="#2563eb" strokeDasharray="565" strokeDashoffset="350" strokeWidth="24"></circle>
                        <circle className="transition-all duration-1000" cx="112" cy="112" fill="transparent" r="90" stroke="#22c55e" strokeDasharray="565" strokeDashoffset="480" strokeWidth="24"></circle>
                    </svg>
                    <div className="absolute flex flex-col items-center">
                        <span className="text-2xl font-bold text-slate-900 dark:text-white">{categoryDistributionData.totalSpent}</span>
                        <span className="text-[10px] text-slate-500 font-medium tracking-wider">TOTAL SPENT</span>
                    </div>
                </div>

                {/* Legend */}
                <div className="grid grid-cols-2 gap-x-8 gap-y-3 w-full max-w-sm">
                    {categoryDistributionData.categories.map((category) => (
                        <div key={category.name} className="flex items-center gap-2">
                            <span className={`size-2 rounded-full ${category.colorClass}`}></span>
                            <span className="text-xs text-slate-600 dark:text-slate-400">{category.name} ({category.percentage}%)</span>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
};

export default CategoryDistribution;
