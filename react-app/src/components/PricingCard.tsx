import React from 'react';

interface PricingFeature {
    name: string;
    iconClass: string;
    isAvailable: boolean;
}

export interface PricingPlan {
    name: string;
    price: string;
    period: string;
    features: PricingFeature[];
    buttonText: string;
    isCurrent: boolean;
    isFeatured: boolean;
    className?: string;
}

interface PricingCardProps {
    readonly plan: PricingPlan;
    readonly className?: string;
}

export const PricingCard: React.FC<PricingCardProps> = ({ plan, className = '' }) => {
    return (
        <div className={`rounded-xl p-8 flex flex-col h-full shadow-sm hover:shadow-md transition-shadow relative ${plan.className || ''} ${className}`}>
            {plan.isFeatured && (
                <div className="absolute -top-3 left-1/2 -translate-x-1/2 bg-primary text-white text-[10px] font-black uppercase tracking-widest px-4 py-1 rounded-full">
                    Featured
                </div>
            )}

            <div className="mb-6">
                <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100">{plan.name}</h2>
                <div className="mt-4 flex items-baseline">
                    <span className="text-4xl font-black text-slate-900 dark:text-slate-100">{plan.price}</span>
                    <span className="text-slate-500 ml-1">{plan.period}</span>
                </div>
            </div>

            <ul className="flex-1 space-y-4 mb-8">
                {plan.features.map((feature, idx) => (
                    <li key={idx} className="flex items-center gap-3 text-sm text-slate-600 dark:text-slate-400">
                        <span className={`material-symbols-outlined text-lg ${feature.iconClass}`}>
                            check_circle
                        </span>
                        {feature.name}
                    </li>
                ))}
            </ul>

            {plan.isCurrent ? (
                <button
                    className="w-full py-3 px-4 bg-slate-100 dark:bg-slate-800 text-slate-400 font-bold rounded-xl text-sm cursor-not-allowed"
                    disabled
                >
                    {plan.buttonText}
                </button>
            ) : plan.isFeatured ? (
                <button className="w-full py-3 px-4 bg-primary text-white font-bold rounded-xl text-sm hover:bg-blue-700 transition-colors shadow-lg shadow-primary/20 cursor-pointer">
                    {plan.buttonText}
                </button>
            ) : (
                <button className="w-full py-3 px-4 bg-transparent border-2 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 font-bold rounded-xl text-sm hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors cursor-pointer">
                    {plan.buttonText}
                </button>
            )}
        </div>
    );
};

export default PricingCard;
