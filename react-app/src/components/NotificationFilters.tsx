import React from 'react';
import { useI18n } from '../contexts/I18nContext';

interface NotificationFiltersProps {
    readonly activeFilter: 'all' | 'transactions' | 'alerts' | 'tips';
    readonly onFilterChange: (filter: 'all' | 'transactions' | 'alerts' | 'tips') => void;
    readonly className?: string;
}

export const NotificationFilters: React.FC<NotificationFiltersProps> = ({
    activeFilter,
    onFilterChange,
    className = ''
}) => {
    const { t } = useI18n();
    const filters: Array<{ value: 'all' | 'transactions' | 'alerts' | 'tips'; label: string }> = [
        { value: 'all', label: t('notifications.filter.all') },
        { value: 'transactions', label: t('notifications.filter.transactions') },
        { value: 'alerts', label: t('notifications.filter.alerts') },
        { value: 'tips', label: t('notifications.filter.tips') },
    ];

    return (
        <div className={`flex border-b border-slate-200 dark:border-slate-800 mb-6 overflow-x-auto hide-scrollbar ${className}`}>
            {filters.map((filter) => (
                <button
                    key={filter.value}
                    onClick={() => onFilterChange(filter.value)}
                    className={`px-6 py-3 border-b-2 text-sm whitespace-nowrap cursor-pointer transition-colors ${activeFilter === filter.value
                            ? 'border-primary text-primary font-bold'
                            : 'border-transparent text-slate-500 dark:text-slate-400 font-medium hover:text-slate-700 dark:hover:text-slate-300'
                        }`}
                >
                    {filter.label}
                </button>
            ))}
        </div>
    );
};

export default NotificationFilters;
