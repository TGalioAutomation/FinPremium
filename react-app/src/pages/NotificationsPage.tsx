import React, { useState } from 'react';
import { NotificationFilters } from '../components/NotificationFilters';
import { NotificationItem } from '../components/NotificationItem';
import { useNotifications, useMarkAllNotificationsRead, useMarkNotificationRead } from '../hooks/api/useNotifications';
import { useI18n } from '../contexts/I18nContext';

const NotificationsPage: React.FC = () => {
    const { t } = useI18n();
    const [activeFilter, setActiveFilter] = useState<'all' | 'transactions' | 'alerts' | 'tips'>('all');

    const { notifications, isLoading } = useNotifications();
    const markAllMutation = useMarkAllNotificationsRead();
    const markReadMutation = useMarkNotificationRead();

    const filteredNotifications = notifications.filter(notification => {
        if (activeFilter === 'all') return true;
        // Adjust these rules based on how you want the filter buttons to map to your API types
        // The API provides: 'ALERT', 'UPDATE', 'REMINDER', 'SUCCESS'
        if (activeFilter === 'transactions' && notification.type === 'UPDATE') return true;
        if (activeFilter === 'alerts' && notification.type === 'ALERT') return true;
        if (activeFilter === 'tips' && (notification.type === 'REMINDER' || notification.type === 'SUCCESS')) return true;
        return false;
    });

    const handleMarkAllRead = () => {
        markAllMutation.mutate();
    };

    const handleMarkRead = (id: string) => {
        markReadMutation.mutate(id);
    };

    return (
        <main className="flex-1 overflow-y-auto p-4 sm:p-8">
            <div className="max-w-4xl mx-auto pb-12">
                <div className="flex items-end justify-between mb-8">
                    <div>
                        <h2 className="text-[26px] font-bold text-slate-900 dark:text-white leading-tight">{t('notifications.title')}</h2>
                        <p className="text-slate-500 dark:text-slate-400 mt-1">{t('notifications.subtitle')}</p>
                    </div>
                    <button
                        onClick={handleMarkAllRead}
                        disabled={markAllMutation.isPending || notifications.length === 0}
                        className="text-primary text-sm font-semibold hover:underline cursor-pointer disabled:opacity-50"
                    >
                        {t('notifications.markAllAsRead')}
                    </button>
                </div>

                <NotificationFilters
                    activeFilter={activeFilter}
                    onFilterChange={setActiveFilter}
                />

                <div className="space-y-4">
                    {isLoading ? (
                        <div className="flex justify-center py-12">
                            <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
                        </div>
                    ) : filteredNotifications.length > 0 ? (
                        filteredNotifications.map((notification) => (
                            <NotificationItem
                                key={notification.id}
                                notification={notification}
                                onMarkRead={handleMarkRead}
                            />
                        ))
                    ) : (
                        <div className="text-center py-12 bg-white dark:bg-slate-900 rounded-lg border border-slate-200 dark:border-slate-800">
                            <span className="material-symbols-outlined text-4xl text-slate-300 dark:text-slate-600 mb-2">notifications_off</span>
                            <p className="text-slate-500 dark:text-slate-400 font-medium">{t('notifications.emptyByFilter')}</p>
                        </div>
                    )}
                </div>
            </div>
        </main>
    );
};

export default NotificationsPage;
