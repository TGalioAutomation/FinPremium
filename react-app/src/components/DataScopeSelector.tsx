import React from 'react';
import { useI18n } from '../contexts/I18nContext';

interface DataScopeSelectorProps {
    readonly className?: string;
}

export const DataScopeSelector: React.FC<DataScopeSelectorProps> = ({ className = '' }) => {
    const { t } = useI18n();
    return (
        <section className={`bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 shadow-sm ${className}`}>
            <div className="flex items-center gap-2 mb-6">
                <span className="material-symbols-outlined text-primary">fact_check</span>
                <h2 className="text-base font-bold text-slate-900 dark:text-white">{t('export.scope.title')}</h2>
            </div>

            <div className="flex flex-col gap-4">
                {[
                    { label: t('export.scope.transactions'), checked: true },
                    { label: t('export.scope.budgetReports'), checked: false },
                    { label: t('export.scope.accountStatements'), checked: false },
                    { label: t('export.scope.taxSummary'), checked: false }
                ].map((item, index) => (
                    <div key={index} className="flex items-center gap-3">
                        <input
                            type="checkbox"
                            defaultChecked={item.checked}
                            className="w-5 h-5 rounded border-slate-300 dark:border-slate-700 text-primary focus:ring-primary dark:bg-slate-800 cursor-pointer"
                        />
                        <span className="text-sm font-medium text-slate-700 dark:text-slate-300">{item.label}</span>
                    </div>
                ))}

                <div className="mt-4 pt-4 border-t border-slate-200 dark:border-slate-800">
                    <label className="text-[11px] font-bold text-slate-500 uppercase mb-2 block">{t('export.scope.includedAccounts')}</label>
                    <div className="relative">
                        <select className="w-full bg-slate-50 dark:bg-slate-800 border-none rounded-lg text-sm text-slate-900 dark:text-white py-2 px-3 appearance-none cursor-pointer focus:ring-2 focus:ring-primary/20">
                            <option>{t('export.scope.option.allAccounts')}</option>
                            <option>{t('export.scope.option.mainChecking')}</option>
                            <option>{t('export.scope.option.savingsAccount')}</option>
                            <option>{t('export.scope.option.investmentPortfolio')}</option>
                        </select>
                        <span className="material-symbols-outlined absolute right-3 top-2 text-slate-400 pointer-events-none">expand_more</span>
                    </div>
                </div>
            </div>
        </section>
    );
};

export default DataScopeSelector;
