import React from 'react';
import { useI18n } from '../contexts/I18nContext';

interface ScheduledExportsProps {
    readonly className?: string;
}

export const ScheduledExports: React.FC<ScheduledExportsProps> = ({ className = '' }) => {
    const { t } = useI18n();
    return (
        <section className={`bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 shadow-sm ${className}`}>
            <div className="flex items-center gap-2 mb-6">
                <span className="material-symbols-outlined text-primary">schedule</span>
                <h2 className="text-base font-bold text-slate-900 dark:text-white">{t('export.schedule.title')}</h2>
            </div>

            <div className="flex flex-col gap-6">
                <div className="grid grid-cols-2 gap-4">
                    <div className="flex flex-col gap-2">
                        <label className="text-[11px] font-bold text-slate-500 uppercase">{t('export.schedule.frequency')}</label>
                        <select className="bg-slate-50 dark:bg-slate-800 border-none rounded-lg text-sm text-slate-900 dark:text-white py-2 px-3 cursor-pointer focus:ring-2 focus:ring-primary/20">
                            <option>{t('export.schedule.frequency.weekly')}</option>
                            <option defaultValue="Monthly">{t('export.schedule.frequency.monthly')}</option>
                        </select>
                    </div>
                    <div className="flex flex-col gap-2">
                        <label className="text-[11px] font-bold text-slate-500 uppercase">{t('export.settings.format')}</label>
                        <select className="bg-slate-50 dark:bg-slate-800 border-none rounded-lg text-sm text-slate-900 dark:text-white py-2 px-3 cursor-pointer focus:ring-2 focus:ring-primary/20">
                            <option>CSV</option>
                            <option>PDF</option>
                            <option>{t('export.schedule.excel')}</option>
                        </select>
                    </div>
                </div>

                <div className="flex items-center justify-between p-4 bg-slate-50 dark:bg-slate-800 rounded-lg">
                    <div className="flex flex-col">
                        <span className="text-sm font-bold text-slate-900 dark:text-white">{t('export.schedule.emailDelivery')}</span>
                        <span className="text-[11px] text-slate-500">{t('export.schedule.sendToEmail')}</span>
                    </div>
                    <button className="w-12 h-6 bg-primary rounded-full relative flex items-center px-1 cursor-pointer transition-colors">
                        <div className="w-4 h-4 bg-white rounded-full translate-x-6 shadow-sm transition-transform"></div>
                    </button>
                </div>

                <button className="w-full py-2.5 border border-primary text-primary hover:bg-primary/5 font-bold rounded-lg transition-colors cursor-pointer">
                    {t('export.schedule.save')}
                </button>
            </div>
        </section>
    );
};

export default ScheduledExports;
