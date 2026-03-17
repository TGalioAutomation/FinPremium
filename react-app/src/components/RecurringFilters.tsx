import React from 'react';
import { useI18n } from '../contexts/I18nContext';
import type { RecurringFiltersState } from '../utils/recurringControl';

interface FilterOption {
    readonly id: string;
    readonly name: string;
}

interface RecurringFiltersProps {
    readonly filters: RecurringFiltersState;
    readonly categories: FilterOption[];
    readonly accounts: FilterOption[];
    readonly onChange: (patch: Partial<RecurringFiltersState>) => void;
    readonly onClearAll: () => void;
    readonly className?: string;
}

const renderFilterChip = (
    label: string,
    onRemove: () => void,
) => {
    return (
        <button
            key={label}
            type="button"
            onClick={onRemove}
            className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-xs font-semibold text-slate-700 transition-colors hover:border-slate-300 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:border-slate-600 dark:hover:bg-slate-700"
        >
            <span>{label}</span>
            <span className="material-symbols-outlined text-sm">close</span>
        </button>
    );
};

export const RecurringFilters: React.FC<RecurringFiltersProps> = ({
    filters,
    categories,
    accounts,
    onChange,
    onClearAll,
    className = '',
}) => {
    const { t } = useI18n();

    const activeChips: React.ReactNode[] = [];

    if (filters.search.trim()) {
        activeChips.push(renderFilterChip(
            `${t('recurring.filters.searchChip')}: ${filters.search.trim()}`,
            () => onChange({ search: '' }),
        ));
    }

    if (filters.status) {
        activeChips.push(renderFilterChip(
            `${t('recurring.filters.status')}: ${t(`recurring.table.status.${filters.status}`)}`,
            () => onChange({ status: '' }),
        ));
    }

    if (filters.frequency) {
        activeChips.push(renderFilterChip(
            `${t('recurring.filters.frequency')}: ${t(`recurring.table.frequency.${filters.frequency}`)}`,
            () => onChange({ frequency: '' }),
        ));
    }

    if (filters.category) {
        const categoryName = categories.find((category) => category.id === filters.category)?.name || filters.category;
        activeChips.push(renderFilterChip(
            `${t('recurring.filters.category')}: ${categoryName}`,
            () => onChange({ category: '' }),
        ));
    }

    if (filters.account) {
        const accountName = accounts.find((account) => account.id === filters.account)?.name || filters.account;
        activeChips.push(renderFilterChip(
            `${t('recurring.filters.account')}: ${accountName}`,
            () => onChange({ account: '' }),
        ));
    }

    if (filters.autoPay !== 'all') {
        activeChips.push(renderFilterChip(
            `${t('recurring.filters.billing')}: ${filters.autoPay === 'auto' ? t('recurring.billing.autoPay') : t('recurring.billing.manual')}`,
            () => onChange({ autoPay: 'all' }),
        ));
    }

    return (
        <section className={`rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900 ${className}`}>
            <div className="flex flex-col gap-4">
                <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
                    <div className="relative flex-1">
                        <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-slate-400">search</span>
                        <input
                            type="text"
                            value={filters.search}
                            onChange={(event) => onChange({ search: event.target.value })}
                            placeholder={t('recurring.filters.searchPlaceholder')}
                            className="w-full rounded-xl border border-slate-200 bg-slate-50 py-3 pl-10 pr-4 text-sm text-slate-900 transition-all focus:border-primary focus:ring-2 focus:ring-primary/15 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                        />
                    </div>

                    <button
                        type="button"
                        onClick={onClearAll}
                        className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 px-4 py-3 text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
                    >
                        <span className="material-symbols-outlined text-[18px]">filter_alt_off</span>
                        {t('recurring.filters.clearAll')}
                    </button>
                </div>

                <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-5">
                    <label className="flex flex-col gap-2">
                        <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">{t('recurring.filters.status')}</span>
                        <select
                            value={filters.status}
                            onChange={(event) => onChange({ status: event.target.value as RecurringFiltersState['status'] })}
                            className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-3 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                        >
                            <option value="">{t('recurring.filters.allStatuses')}</option>
                            <option value="active">{t('recurring.table.status.active')}</option>
                            <option value="paused">{t('recurring.table.status.paused')}</option>
                            <option value="cancelled">{t('recurring.table.status.cancelled')}</option>
                        </select>
                    </label>

                    <label className="flex flex-col gap-2">
                        <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">{t('recurring.filters.frequency')}</span>
                        <select
                            value={filters.frequency}
                            onChange={(event) => onChange({ frequency: event.target.value as RecurringFiltersState['frequency'] })}
                            className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-3 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                        >
                            <option value="">{t('recurring.filters.allFrequencies')}</option>
                            <option value="daily">{t('recurring.table.frequency.daily')}</option>
                            <option value="weekly">{t('recurring.table.frequency.weekly')}</option>
                            <option value="biweekly">{t('recurring.table.frequency.biweekly')}</option>
                            <option value="monthly">{t('recurring.table.frequency.monthly')}</option>
                            <option value="quarterly">{t('recurring.table.frequency.quarterly')}</option>
                            <option value="yearly">{t('recurring.table.frequency.yearly')}</option>
                        </select>
                    </label>

                    <label className="flex flex-col gap-2">
                        <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">{t('recurring.filters.category')}</span>
                        <select
                            value={filters.category}
                            onChange={(event) => onChange({ category: event.target.value })}
                            className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-3 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                        >
                            <option value="">{t('recurring.filters.allCategories')}</option>
                            {categories.map((category) => (
                                <option key={category.id} value={category.id}>
                                    {category.name}
                                </option>
                            ))}
                        </select>
                    </label>

                    <label className="flex flex-col gap-2">
                        <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">{t('recurring.filters.account')}</span>
                        <select
                            value={filters.account}
                            onChange={(event) => onChange({ account: event.target.value })}
                            className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-3 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                        >
                            <option value="">{t('recurring.filters.allAccounts')}</option>
                            {accounts.map((account) => (
                                <option key={account.id} value={account.id}>
                                    {account.name}
                                </option>
                            ))}
                        </select>
                    </label>

                    <label className="flex flex-col gap-2">
                        <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">{t('recurring.filters.billing')}</span>
                        <select
                            value={filters.autoPay}
                            onChange={(event) => onChange({ autoPay: event.target.value as RecurringFiltersState['autoPay'] })}
                            className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-3 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                        >
                            <option value="all">{t('recurring.filters.allBilling')}</option>
                            <option value="auto">{t('recurring.billing.autoPay')}</option>
                            <option value="manual">{t('recurring.billing.manual')}</option>
                        </select>
                    </label>
                </div>

                {activeChips.length > 0 && (
                    <div className="flex flex-wrap gap-2">
                        {activeChips}
                    </div>
                )}
            </div>
        </section>
    );
};

export default RecurringFilters;
