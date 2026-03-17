import React from 'react';
import { ProfileSettings } from '../components/ProfileSettings';
import { NotificationSettings } from '../components/NotificationSettings';
import { SecuritySettings } from '../components/SecuritySettings';
import { SubscriptionSettings } from '../components/SubscriptionSettings';
import { DangerZoneSettings } from '../components/DangerZoneSettings';
import { useI18n } from '../contexts/I18nContext';

const SettingsPage: React.FC = () => {
    const { t } = useI18n();

    return (
        <main className="flex-1 overflow-y-auto p-4 sm:p-8">
                    <div className="max-w-4xl mx-auto space-y-8 pb-8">
                        {/* Page Title */}
                        <div>
                            <h2 className="text-[26px] font-bold text-slate-900 dark:text-white">{t('settings.title')}</h2>
                            <p className="text-slate-500 dark:text-slate-400 text-sm mt-1">{t('settings.subtitle')}</p>
                        </div>

                        <ProfileSettings />

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                            <NotificationSettings />
                            <SecuritySettings />
                        </div>

                        <SubscriptionSettings />
                        <DangerZoneSettings />

                    </div>
        </main>
    );
};

export default SettingsPage;
