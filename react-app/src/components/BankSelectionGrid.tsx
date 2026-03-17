import React from 'react';
import { onboardingBanksData } from '../data/mockData';

interface BankSelectionGridProps {
    readonly className?: string;
}

export const BankSelectionGrid: React.FC<BankSelectionGridProps> = ({ className = '' }) => {
    return (
        <div className={`grid grid-cols-2 md:grid-cols-3 gap-4 mb-8 ${className}`}>
            {onboardingBanksData.map((bank) => (
                <button key={bank.id} className="flex flex-col items-center gap-3 p-4 rounded-xl border border-slate-200 dark:border-slate-800 hover:border-primary/50 hover:bg-primary/5 transition-all group cursor-pointer w-full">
                    <div className="size-12 rounded-lg bg-slate-100 dark:bg-slate-800 flex items-center justify-center p-2">
                        <img
                            className="w-full h-full object-contain opacity-60 group-hover:opacity-100 transition-opacity"
                            src={bank.logoUrl}
                            alt={`${bank.name} Logo`}
                        />
                    </div>
                    <span className="text-sm font-semibold text-slate-700 dark:text-slate-300">{bank.name}</span>
                </button>
            ))}
        </div>
    );
};

export default BankSelectionGrid;
