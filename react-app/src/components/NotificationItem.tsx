import React from 'react';
import type { Notification } from '../services/api/notificationService';
import { useI18n } from '../contexts/I18nContext';

interface NotificationItemProps {
    readonly notification: Notification;
    readonly onMarkRead?: (id: string) => void;
    readonly className?: string;
}

const getNotificationStyles = (type: Notification['type'], isRead: boolean) => {
    const baseBorder = isRead ? 'border-l-slate-300 dark:border-l-slate-700' : 'border-l-primary dark:border-l-primary';
    const bg = isRead ? 'bg-slate-50 dark:bg-slate-900/50' : 'bg-white dark:bg-slate-900 shadow-sm';

    switch (type) {
        case 'ALERT': return { bg, border: `border-slate-100 dark:border-slate-800 ${baseBorder}`, iconBg: 'bg-red-50 dark:bg-red-900/20', iconColor: 'text-red-500', icon: 'warning' };
        case 'SUCCESS': return { bg, border: `border-slate-100 dark:border-slate-800 ${baseBorder}`, iconBg: 'bg-emerald-50 dark:bg-emerald-900/20', iconColor: 'text-emerald-500', icon: 'check_circle' };
        case 'REMINDER': return { bg, border: `border-slate-100 dark:border-slate-800 ${baseBorder}`, iconBg: 'bg-amber-50 dark:bg-amber-900/20', iconColor: 'text-amber-500', icon: 'schedule' };
        case 'UPDATE':
        default: return { bg, border: `border-slate-100 dark:border-slate-800 ${baseBorder}`, iconBg: 'bg-blue-50 dark:bg-blue-900/20', iconColor: 'text-blue-500', icon: 'info' };
    }
};

export const NotificationItem: React.FC<NotificationItemProps> = ({ notification, onMarkRead, className = '' }) => {
    const { t, formatDate } = useI18n();
    const styles = getNotificationStyles(notification.type, notification.is_read);

    return (
        <div
            className={`rounded-lg p-4 flex items-center justify-between border-y border-r border-l-4 ${styles.bg} ${styles.border} ${className}`}
            onClick={() => {
                if (!notification.is_read && onMarkRead) onMarkRead(notification.id);
            }}
            style={{ cursor: !notification.is_read ? 'pointer' : 'default' }}
        >
            <div className="flex items-center gap-4">
                <div className={`size-10 rounded-full flex items-center justify-center shrink-0 ${styles.iconBg} ${styles.iconColor}`}>
                    <span className="material-symbols-outlined">{styles.icon}</span>
                </div>
                <div>
                    <div className="flex items-center gap-2">
                        <p className={`text-sm font-bold ${notification.is_read ? 'text-slate-700 dark:text-slate-300' : 'text-slate-900 dark:text-white'}`}>
                            {notification.title}
                        </p>
                        {!notification.is_read && (
                            <span className="size-2 bg-primary rounded-full"></span>
                        )}
                    </div>
                    <p className={`text-sm mt-0.5 ${notification.is_read ? 'text-slate-500 dark:text-slate-500' : 'text-slate-600 dark:text-slate-400'}`}>
                        {notification.message}
                    </p>
                    {notification.action_url && (
                        <a href={notification.action_url} className="inline-block mt-2 text-xs font-semibold text-primary hover:underline">
                            {t('notifications.viewDetails')}
                        </a>
                    )}
                </div>
            </div>
            <span className="text-xs text-slate-400 dark:text-slate-500 font-medium whitespace-nowrap ml-4 shrink-0">
                {formatDate(notification.created_at)}
            </span>
        </div>
    );
};

export default NotificationItem;
