import React from 'react';
import { useRequestExport } from '../hooks/api/useExports';
import { useI18n } from '../contexts/I18nContext';

interface QuickExportCardsProps {
    readonly className?: string;
}

export const QuickExportCards: React.FC<QuickExportCardsProps> = ({ className = '' }) => {
    const { t } = useI18n();
    const { mutate: requestExport, isPending } = useRequestExport();

    const handleExport = (format: 'csv' | 'pdf' | 'xlsx') => {
        requestExport({ format });
    };

    return (
        <div className={`grid grid-cols-1 md:grid-cols-3 gap-4 mb-6 ${className}`}>
            {/* CSV Card */}
            <div
                onClick={() => !isPending && handleExport('csv')}
                className={`group relative bg-white dark:bg-slate-900 border-2 border-primary rounded-xl p-6 shadow-sm hover:shadow-md transition-all ${isPending ? 'opacity-70 cursor-wait' : 'cursor-pointer'}`}>
                <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center text-primary mb-4 group-hover:scale-110 transition-transform">
                    <span className="material-symbols-outlined text-[32px]">csv</span>
                </div>
                <h3 className="font-bold text-slate-900 dark:text-white mb-1">{t('export.quick.csv.title')}</h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">{t('export.quick.csv.description')}</p>
                <div className="absolute top-4 right-4 text-primary">
                    <span className="material-symbols-outlined">check_circle</span>
                </div>
            </div>

            {/* PDF Card */}
            <div
                onClick={() => !isPending && handleExport('pdf')}
                className={`group relative bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 hover:border-primary/50 transition-all ${isPending ? 'opacity-70 cursor-wait' : 'cursor-pointer'}`}>
                <div className="w-12 h-12 bg-slate-100 dark:bg-slate-800 rounded-lg flex items-center justify-center text-slate-600 dark:text-slate-400 mb-4 group-hover:bg-primary/10 group-hover:text-primary transition-all">
                    <span className="material-symbols-outlined text-[32px]">picture_as_pdf</span>
                </div>
                <h3 className="font-bold text-slate-900 dark:text-white mb-1">{t('export.quick.pdf.title')}</h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">{t('export.quick.pdf.description')}</p>
            </div>

            {/* Excel Card */}
            <div
                onClick={() => !isPending && handleExport('xlsx')}
                className={`group relative bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 hover:border-primary/50 transition-all ${isPending ? 'opacity-70 cursor-wait' : 'cursor-pointer'}`}>
                <div className="w-12 h-12 bg-slate-100 dark:bg-slate-800 rounded-lg flex items-center justify-center text-slate-600 dark:text-slate-400 mb-4 group-hover:bg-primary/10 group-hover:text-primary transition-all">
                    <span className="material-symbols-outlined text-[32px]">table_chart</span>
                </div>
                <h3 className="font-bold text-slate-900 dark:text-white mb-1">{t('export.quick.excel.title')}</h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">{t('export.quick.excel.description')}</p>
            </div>
        </div>
    );
};

export default QuickExportCards;
