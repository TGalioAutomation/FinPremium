import React, { useState } from 'react';
import type { AxiosError } from 'axios';
import { useRequestExport } from '../hooks/api/useExports';
import { useI18n } from '../contexts/I18nContext';

interface ExportSettingsProps {
    readonly className?: string;
}

export const ExportSettings: React.FC<ExportSettingsProps> = ({ className = '' }) => {
    const { t } = useI18n();
    const [format, setFormat] = useState<'csv' | 'pdf' | 'xlsx'>('csv');
    const [dateFrom, setDateFrom] = useState('');
    const [dateTo, setDateTo] = useState('');
    const [errorMessage, setErrorMessage] = useState('');
    const { mutate: requestExport, isPending } = useRequestExport();

    const handleGenerate = () => {
        if (dateFrom && dateTo && dateFrom > dateTo) {
            setErrorMessage(t('export.settings.error.invalidDateRange'));
            return;
        }

        setErrorMessage('');
        requestExport(
            {
                format,
                ...(dateFrom ? { date_from: dateFrom } : {}),
                ...(dateTo ? { date_to: dateTo } : {}),
            },
            {
                onError: (error: unknown) => {
                    const apiError = error as AxiosError<{ detail?: string }>;
                    const message = apiError.response?.data?.detail
                        || (error instanceof Error ? error.message : t('export.settings.error.requestFailed'));
                    setErrorMessage(message);
                },
            }
        );
    };

    return (
        <div className={`flex flex-col gap-4 bg-white dark:bg-slate-900 p-4 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm ${className}`}>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <div className="flex flex-col gap-2">
                    <label className="text-[11px] font-bold text-slate-500 uppercase px-1">{t('export.settings.format')}</label>
                    <select
                        value={format}
                        onChange={(e) => setFormat(e.target.value as 'csv' | 'pdf' | 'xlsx')}
                        disabled={isPending}
                        className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border-none rounded-lg text-sm text-slate-900 dark:text-slate-100 focus:ring-2 focus:ring-primary/20"
                    >
                        <option value="csv">CSV</option>
                        <option value="pdf">PDF</option>
                        <option value="xlsx">{t('export.settings.excelLabel')}</option>
                    </select>
                </div>

                <div className="flex flex-col gap-2">
                    <label className="text-[11px] font-bold text-slate-500 uppercase px-1">{t('export.settings.dateFrom')}</label>
                    <input
                        value={dateFrom}
                        onChange={(e) => setDateFrom(e.target.value)}
                        type="date"
                        disabled={isPending}
                        className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border-none rounded-lg text-sm text-slate-900 dark:text-slate-100 focus:ring-2 focus:ring-primary/20"
                    />
                </div>

                <div className="flex flex-col gap-2">
                    <label className="text-[11px] font-bold text-slate-500 uppercase px-1">{t('export.settings.dateTo')}</label>
                    <input
                        value={dateTo}
                        onChange={(e) => setDateTo(e.target.value)}
                        type="date"
                        disabled={isPending}
                        className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border-none rounded-lg text-sm text-slate-900 dark:text-slate-100 focus:ring-2 focus:ring-primary/20"
                    />
                </div>

                <div className="flex items-end">
                    <button
                        type="button"
                        onClick={handleGenerate}
                        disabled={isPending}
                        className="h-10 px-8 w-full bg-primary hover:bg-primary/90 text-white font-bold rounded-lg transition-colors flex items-center justify-center gap-2 cursor-pointer shadow-sm disabled:opacity-70 disabled:cursor-not-allowed"
                    >
                        <span className="material-symbols-outlined text-[18px]">download</span>
                        {isPending ? t('export.settings.generating') : t('export.settings.generate')}
                    </button>
                </div>
            </div>

            {errorMessage && (
                <p className="text-sm font-medium text-red-600 dark:text-red-400">
                    {errorMessage}
                </p>
            )}
        </div>
    );
};

export default ExportSettings;
