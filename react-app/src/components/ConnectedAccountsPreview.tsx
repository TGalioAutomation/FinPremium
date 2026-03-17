import React from 'react';
import { onboardingLinkedAccountsData } from '../data/mockData';

interface ConnectedAccountsPreviewProps {
    readonly className?: string;
}

export const ConnectedAccountsPreview: React.FC<ConnectedAccountsPreviewProps> = ({ className = '' }) => {
    return (
        <div className={`mt-10 pt-8 border-t border-slate-100 dark:border-slate-800 ${className}`}>
            <h3 className="text-xs font-bold uppercase tracking-widest text-slate-400 mb-4">Linked Accounts</h3>
            <div className="space-y-3">
                {onboardingLinkedAccountsData.map((account) => (
                    <div key={account.id} className="flex items-center justify-between p-3 rounded-lg bg-slate-50 dark:bg-slate-800/40 border border-slate-100 dark:border-slate-800 flex-wrap gap-2">
                        <div className="flex items-center gap-3 shrink-0">
                            <div className="size-8 rounded bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 flex items-center justify-center p-1">
                                <img className="w-full h-full object-contain" src={account.logoUrl} alt={`${account.name} logo`} />
                            </div>
                            <div className="flex flex-col">
                                <span className="text-sm font-semibold text-slate-700 dark:text-slate-300">{account.name}</span>
                            </div>
                        </div>
                        <span className={`inline-flex items-center gap-1.5 text-[10px] font-bold ${account.colors.text} ${account.colors.bg} px-2 py-0.5 rounded-full uppercase tracking-tight shrink-0`}>
                            {account.colors.dot ? (
                                <span className={`size-1.5 rounded-full ${account.colors.dot}`}></span>
                            ) : (
                                <span className={`material-symbols-outlined text-[12px] ${account.animateIcon ? 'animate-spin' : ''}`}>{account.statusIcon}</span>
                            )}
                            {account.status}
                        </span>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default ConnectedAccountsPreview;
