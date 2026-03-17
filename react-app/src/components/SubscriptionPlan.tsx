import React from 'react';
import { subscriptionData } from '../data/mockData';

interface SubscriptionPlanProps {
    readonly className?: string;
}

export const SubscriptionPlan: React.FC<SubscriptionPlanProps> = ({ className = '' }) => {
    return (
        <section className={`bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-6 shadow-sm ${className}`}>
            <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-bold text-slate-900 dark:text-white">Subscription</h2>
                <span className="bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400 text-[10px] font-bold px-2.5 py-1 rounded-full uppercase tracking-tighter">
                    {subscriptionData.status}
                </span>
            </div>

            <div className="mb-6">
                <p className="text-2xl font-bold text-slate-900 dark:text-white">{subscriptionData.planName}</p>
                <div className="flex items-baseline gap-1 mt-1">
                    <span className="text-xl font-bold text-slate-900 dark:text-white">{subscriptionData.price}</span>
                    <span className="text-slate-500 text-sm">{subscriptionData.period}</span>
                </div>
            </div>

            <ul className="space-y-3 mb-6">
                {subscriptionData.features.map((feature, index) => (
                    <li key={index} className="flex items-center gap-2 text-sm text-slate-600 dark:text-slate-400">
                        <span className="material-symbols-outlined text-green-500 text-lg">check_circle</span>
                        {feature}
                    </li>
                ))}
            </ul>

            <button type="button" className="w-full border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300 font-bold py-2.5 rounded-lg transition-all text-sm cursor-pointer">
                Manage Subscription
            </button>
        </section>
    );
};

export default SubscriptionPlan;
