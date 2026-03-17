import React from 'react';
import { useI18n } from '../contexts/I18nContext';
import { useUserSettings, useUpdateSettings } from '../hooks/api/useSettings';

interface NotificationSettingsProps {
    readonly className?: string;
}

export const NotificationSettings: React.FC<NotificationSettingsProps> = ({ className = '' }) => {
    const { t } = useI18n();
    const { settings, isLoading } = useUserSettings();
    const { mutate: updateSettings, isPending } = useUpdateSettings();

    const handleToggle = (key: keyof NonNullable<typeof settings>) => {
        if (!settings) return;
        updateSettings({ [key]: !settings[key] });
    };

    if (isLoading) {
        return (
            <section className={`bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 flex justify-center items-center min-h-[250px] ${className}`}>
                <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
            </section>
        );
    }

    // Default values if settings not found
    const emailNotifs = settings?.email_notifications ?? true;
    const pushNotifs = settings?.push_notifications ?? true;
    const weeklyReport = settings?.weekly_report ?? false;

    return (
        <section className={`bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 ${className}`}>
            <h3 className="font-bold text-lg mb-6 flex items-center gap-2 text-slate-900 dark:text-white">
                <span className="material-symbols-outlined text-green-500">notifications_active</span>
                {t('notificationSettings.title')}
            </h3>
            <div className="space-y-4">
                <div className="flex items-center justify-between">
                    <span className="text-sm font-medium text-slate-900 dark:text-slate-300">{t('notificationSettings.emailNotifications')}</span>
                    <button 
                        onClick={() => handleToggle('email_notifications')}
                        disabled={isPending}
                        className={`w-10 h-6 rounded-full relative transition-colors cursor-pointer disabled:opacity-50 ${emailNotifs ? 'bg-green-500' : 'bg-slate-300 dark:bg-slate-700'}`}
                    >
                        <span className={`absolute top-1 bg-white w-4 h-4 rounded-full shadow-sm transition-all duration-300 ${emailNotifs ? 'right-1' : 'left-1'}`}></span>
                    </button>
                </div>
                <div className="flex items-center justify-between">
                    <span className="text-sm font-medium text-slate-900 dark:text-slate-300">{t('notificationSettings.pushNotifications')}</span>
                    <button 
                        onClick={() => handleToggle('push_notifications')}
                        disabled={isPending}
                        className={`w-10 h-6 rounded-full relative transition-colors cursor-pointer disabled:opacity-50 ${pushNotifs ? 'bg-green-500' : 'bg-slate-300 dark:bg-slate-700'}`}
                    >
                        <span className={`absolute top-1 bg-white w-4 h-4 rounded-full shadow-sm transition-all duration-300 ${pushNotifs ? 'right-1' : 'left-1'}`}></span>
                    </button>
                </div>
                <div className="flex items-center justify-between">
                    <span className="text-sm font-medium text-slate-900 dark:text-slate-300">{t('notificationSettings.weeklySummary')}</span>
                    <button 
                        onClick={() => handleToggle('weekly_report')}
                        disabled={isPending}
                        className={`w-10 h-6 rounded-full relative transition-colors cursor-pointer disabled:opacity-50 ${weeklyReport ? 'bg-green-500' : 'bg-slate-300 dark:bg-slate-700'}`}
                    >
                        <span className={`absolute top-1 bg-white w-4 h-4 rounded-full shadow-sm transition-all duration-300 ${weeklyReport ? 'right-1' : 'left-1'}`}></span>
                    </button>
                </div>
            </div>
        </section>
    );
};

export default NotificationSettings;
