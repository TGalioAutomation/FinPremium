import React from 'react';
import { QuickExportCards } from '../components/QuickExportCards';
import { ExportSettings } from '../components/ExportSettings';
import { DataScopeSelector } from '../components/DataScopeSelector';
import { ScheduledExports } from '../components/ScheduledExports';
import { ExportHistoryTable } from '../components/ExportHistoryTable';
import { useI18n } from '../contexts/I18nContext';

const ExportPage: React.FC = () => {
    const { t } = useI18n();
    return (
        <main className="flex-1 overflow-y-auto p-4 sm:p-8">
                    <div className="max-w-6xl mx-auto space-y-8 pb-8">
                        {/* Page Title */}
                        <div>
                            <h1 className="text-[26px] font-bold text-slate-900 dark:text-white">{t('export.title')}</h1>
                            <p className="text-slate-500 dark:text-slate-400 text-sm mt-1">{t('export.subtitle')}</p>
                        </div>

                        {/* Quick Export Grid */}
                        <section>
                            <h2 className="text-sm font-bold text-slate-900 dark:text-white uppercase tracking-wider mb-4">{t('export.quickExport')}</h2>
                            <QuickExportCards />
                            <ExportSettings />
                        </section>

                        {/* Selectors and Settings Grid */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                            <DataScopeSelector />
                            <ScheduledExports />
                        </div>

                        {/* Export History */}
                        <ExportHistoryTable />

                        {/* Footer Notice */}
                        <div className="pt-4 text-center text-[11px] text-slate-500 dark:text-slate-400">
                            {t('export.footerNotice', { year: new Date().getFullYear() })}
                        </div>
                    </div>
        </main>
    );
};

export default ExportPage;
