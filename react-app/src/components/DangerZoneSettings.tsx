import React from 'react';
import { useI18n } from '../contexts/I18nContext';
import { useDeleteMe } from '../hooks/api/useUser';

interface DangerZoneSettingsProps {
    readonly className?: string;
}

export const DangerZoneSettings: React.FC<DangerZoneSettingsProps> = ({ className = '' }) => {
    const { t } = useI18n();
    const deleteMe = useDeleteMe();

    const handleDeleteAccount = () => {
        const confirmed = window.confirm(t('dangerZone.confirmDelete'));
        if (!confirmed) return;
        deleteMe.mutate();
    };

    return (
        <section className={`border-2 border-red-100 dark:border-red-900/30 rounded-xl p-6 bg-red-50/30 dark:bg-red-900/10 ${className}`}>
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                <div>
                    <h3 className="font-bold text-lg text-red-500 flex items-center gap-2">
                        <span className="material-symbols-outlined">warning</span>
                        {t('dangerZone.title')}
                    </h3>
                    <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">{t('dangerZone.description')}</p>
                </div>
                <button
                    type="button"
                    onClick={handleDeleteAccount}
                    disabled={deleteMe.isPending}
                    className="w-full sm:w-auto border border-red-500 text-red-500 hover:bg-red-500 hover:text-white transition-all px-6 py-2 rounded-lg text-sm font-bold cursor-pointer whitespace-nowrap disabled:opacity-70"
                >
                    {deleteMe.isPending ? t('dangerZone.deleting') : t('dangerZone.deleteAccount')}
                </button>
            </div>
            {deleteMe.isError && (
                <p className="mt-3 text-xs text-red-600">
                    {t('dangerZone.deleteFailed')}
                </p>
            )}
        </section>
    );
};

export default DangerZoneSettings;
