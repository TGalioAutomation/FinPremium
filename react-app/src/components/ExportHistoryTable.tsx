import React, { useMemo } from 'react';
import { useExports } from '../hooks/api/useExports';
import type { ExportJob } from '../services/api/exportService';
import { useI18n } from '../contexts/I18nContext';

interface ExportHistoryTableProps {
    readonly className?: string;
}

const formatBytes = (bytes: number | null) => {
    if (bytes === null) return '--';
    if (bytes === 0) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i];
};

export const ExportHistoryTable: React.FC<ExportHistoryTableProps> = ({ className = '' }) => {
    const { t, formatDateTime } = useI18n();
    const { exports, isLoading } = useExports();
    const exportRows = useMemo(() => {
        return Array.isArray(exports) ? exports : [];
    }, [exports]);

    const hasActiveJobs = useMemo(() => {
        return exportRows.some((e: ExportJob) => e.status === 'queued' || e.status === 'processing');
    }, [exportRows]);

    const statusLabel = (status: string) => {
        const key = `status.${status.toLowerCase()}`;
        const resolved = t(key);
        return resolved === key ? status : resolved;
    };

    return (
        <section className={`bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden shadow-sm ${className}`}>
            <div className="p-6 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between bg-white dark:bg-slate-900">
                <div className="flex items-center gap-2">
                    <span className="material-symbols-outlined text-primary">history</span>
                    <h2 className="text-base font-bold text-slate-900 dark:text-white">{t('export.history.title')}</h2>
                </div>
            </div>

            <div className="overflow-x-auto">
                <table className="w-full text-left whitespace-nowrap">
                    <thead className="bg-slate-50 dark:bg-slate-800/80 border-b border-slate-200 dark:border-slate-800">
                        <tr>
                            <th className="px-6 py-3 text-[11px] font-bold text-slate-500 uppercase tracking-wider">{t('export.history.header.format')}</th>
                            <th className="px-6 py-3 text-[11px] font-bold text-slate-500 uppercase tracking-wider">{t('export.history.header.dateRange')}</th>
                            <th className="px-6 py-3 text-[11px] font-bold text-slate-500 uppercase tracking-wider">{t('export.history.header.size')}</th>
                            <th className="px-6 py-3 text-[11px] font-bold text-slate-500 uppercase tracking-wider">{t('export.history.header.created')}</th>
                            <th className="px-6 py-3 text-[11px] font-bold text-slate-500 uppercase tracking-wider">{t('export.history.header.status')}</th>
                            <th className="px-6 py-3 text-[11px] font-bold text-slate-500 uppercase tracking-wider text-right">{t('export.history.header.action')}</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                        {isLoading ? (
                            <tr>
                                <td colSpan={6} className="px-6 py-8 text-center text-slate-500">
                                    {t('export.history.loading')}
                                </td>
                            </tr>
                        ) : exportRows.length === 0 ? (
                            <tr>
                                <td colSpan={6} className="px-6 py-8 text-center text-slate-500">
                                    {t('export.history.empty')}
                                </td>
                            </tr>
                        ) : (
                            exportRows.map((item: ExportJob) => (
                                <tr key={item.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/50 transition-colors">
                                    <td className="px-6 py-4">
                                        <div className="flex items-center gap-2">
                                            <span className="material-symbols-outlined text-slate-400 text-[18px]">
                                                {item.format === 'pdf' ? 'picture_as_pdf' : item.format === 'xlsx' ? 'table_chart' : 'csv'}
                                            </span>
                                            <span className="text-sm font-bold uppercase text-slate-900 dark:text-white">{item.format}</span>
                                        </div>
                                    </td>
                                    <td className="px-6 py-4 text-xs text-slate-500 dark:text-slate-400">
                                        {item.date_from ? t('export.history.dateRangeBetween', { from: item.date_from, to: item.date_to }) : t('export.history.allTime')}
                                    </td>
                                    <td className="px-6 py-4 text-xs text-slate-500 dark:text-slate-400">{formatBytes(item.file_size)}</td>
                                    <td className="px-6 py-4 text-xs text-slate-500 dark:text-slate-400">{formatDateTime(item.requested_at)}</td>
                                    <td className="px-6 py-4">
                                        <span
                                            className={`inline-flex items-center px-2 py-1 rounded text-[10px] font-bold uppercase ${item.status === 'completed' ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400'
                                                : item.status === 'failed' ? 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400'
                                                    : item.status === 'processing' ? 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400 animate-pulse'
                                                        : 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400'
                                                }`}
                                        >
                                            {statusLabel(item.status)}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4 text-right">
                                        {item.status === 'completed' && item.file_url ? (
                                            <a
                                                href={item.file_url}
                                                target="_blank"
                                                rel="noreferrer"
                                                className="text-primary hover:text-primary/80 cursor-pointer"
                                                title={t('export.history.download')}
                                            >
                                                <span className="material-symbols-outlined text-[20px]">download</span>
                                            </a>
                                        ) : item.status === 'failed' ? (
                                            <span className="text-red-500 text-xs" title={item.error_msg || t('export.history.error')}>
                                                {t('status.error')}
                                            </span>
                                        ) : (
                                            <span className="material-symbols-outlined text-slate-300 dark:text-slate-600 text-[20px] cursor-not-allowed">
                                                download
                                            </span>
                                        )}
                                    </td>
                                </tr>
                            ))
                        )}
                    </tbody>
                </table>
            </div>

            {(exportRows.length > 0) && (
                <div className="p-4 bg-slate-50 dark:bg-slate-800 text-center border-t border-slate-200 dark:border-slate-800">
                    <span className="text-xs font-bold text-slate-500">
                        {t('export.history.showingJobs', { count: exportRows.length })}{hasActiveJobs ? ` ${t('export.history.updating')}` : ''}
                    </span>
                </div>
            )}
        </section>
    );
};

export default ExportHistoryTable;
