import React from 'react';
import { trendPredictionsData } from '../data/mockData';

interface TrendPredictionsProps {
    readonly className?: string;
}

export const TrendPredictions: React.FC<TrendPredictionsProps> = ({ className = '' }) => {
    return (
        <div className={`col-span-12 lg:col-span-6 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 shadow-sm ${className}`}>
            <div className="flex justify-between items-center mb-6">
                <h3 className="text-lg font-bold flex items-center gap-2 text-slate-900 dark:text-white">
                    <span className="material-symbols-outlined text-purple-500">trending_up</span>
                    Trend Predictions
                </h3>
                <div className="text-right">
                    <p className="text-[10px] uppercase text-slate-500 font-bold">Next Month Projection</p>
                    <p className="text-lg font-bold text-slate-900 dark:text-white">{trendPredictionsData.nextMonthProjection}</p>
                </div>
            </div>

            <div className="h-48 relative mt-4">
                {/* Visual placeholder for a line chart with AI projections */}
                <div className="absolute inset-0 flex items-end justify-between px-2">
                    <div className="h-1/2 w-1.5 bg-slate-200 dark:bg-slate-700 rounded-t"></div>
                    <div className="h-2/3 w-1.5 bg-slate-200 dark:bg-slate-700 rounded-t"></div>
                    <div className="h-1/3 w-1.5 bg-slate-200 dark:bg-slate-700 rounded-t"></div>
                    <div className="h-3/4 w-1.5 bg-slate-200 dark:bg-slate-700 rounded-t"></div>
                    <div className="h-2/5 w-1.5 bg-slate-200 dark:bg-slate-700 rounded-t"></div>
                    <div className="h-1/2 w-1.5 bg-primary rounded-t"></div>
                    <div className="h-3/5 w-1.5 bg-primary rounded-t"></div>
                    <div className="h-4/5 w-1.5 bg-primary rounded-t"></div>
                </div>

                <svg className="absolute inset-0 w-full h-full" preserveAspectRatio="none">
                    {/* Historical Line */}
                    <path d="M0 160 Q 100 120, 200 140 T 400 80" fill="none" stroke="#2563eb" strokeWidth="3"></path>
                    {/* Projection Line (Dashed) */}
                    <path d="M400 80 Q 500 60, 600 90" fill="none" stroke="#2563eb" strokeDasharray="8,4" strokeWidth="3"></path>
                    {/* Confidence Zone */}
                    <path d="M400 80 Q 500 40, 600 70 L 600 110 Q 500 80, 400 80" fill="#2563eb" fillOpacity="0.1"></path>
                </svg>
            </div>

            <div className="flex justify-between mt-4 px-2">
                <span className="text-[10px] font-bold text-slate-500">JAN</span>
                <span className="text-[10px] font-bold text-slate-500">FEB</span>
                <span className="text-[10px] font-bold text-slate-500">MAR</span>
                <span className="text-[10px] font-bold text-slate-500">APR</span>
                <span className="text-[10px] font-bold uppercase text-primary">May (Pred)</span>
            </div>
        </div>
    );
};

export default TrendPredictions;
