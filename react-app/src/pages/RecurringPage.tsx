import React, { useMemo, useRef, useState } from 'react';
import { MonthlySubscriptionSpending } from '../components/MonthlySubscriptionSpending';
import { UpcomingPayments } from '../components/UpcomingPayments';
import { ActiveSubscriptionsTable } from '../components/ActiveSubscriptionsTable';
import { AddRecurringModal } from '../components/AddRecurringModal';
import { RecurringFilters } from '../components/RecurringFilters';
import { useI18n } from '../contexts/I18nContext';
import { useAccounts } from '../hooks/api/useAccounts';
import { useCategories } from '../hooks/api/useTransactions';
import { useDeleteRecurring, useRecurringPayments, useTogglePauseRecurring } from '../hooks/api/useRecurring';
import type { RecurringPayment } from '../services/api/recurringService';
import {
    countRecurringControls,
    createDefaultRecurringFilters,
    downloadRecurringCsv,
    filterRecurringPaymentsByDueBucket,
    type RecurringFiltersState,
} from '../utils/recurringControl';

const RecurringPage: React.FC = () => {
    const { t } = useI18n();
    const { accounts } = useAccounts();
    const { categories } = useCategories();
    const [filters, setFilters] = useState<RecurringFiltersState>(createDefaultRecurringFilters);
    const [activePayment, setActivePayment] = useState<RecurringPayment | null>(null);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const tableRef = useRef<HTMLDivElement | null>(null);

    const expenseCategories = useMemo(() => {
        return categories.filter((category) => !category.type || category.type === 'EXPENSE');
    }, [categories]);

    const queryParams = useMemo(() => ({
        ...(filters.status ? { status: filters.status } : {}),
        ...(filters.frequency ? { frequency: filters.frequency } : {}),
        ...(filters.search.trim() ? { search: filters.search.trim() } : {}),
        ...(filters.category ? { category: filters.category } : {}),
        ...(filters.account ? { account: filters.account } : {}),
        ...(filters.autoPay === 'auto' ? { auto_pay: true } : {}),
        ...(filters.autoPay === 'manual' ? { auto_pay: false } : {}),
    }), [filters.account, filters.autoPay, filters.category, filters.frequency, filters.search, filters.status]);

    const { payments, isLoading, isError, error } = useRecurringPayments(queryParams);
    const { mutate: togglePause, isPending: isToggling } = useTogglePauseRecurring();
    const { mutate: deleteRecurring, isPending: isDeleting } = useDeleteRecurring();

    const filteredPayments = useMemo(() => {
        return filterRecurringPaymentsByDueBucket(payments, filters.dueBucket);
    }, [filters.dueBucket, payments]);

    const controlCounts = useMemo(() => countRecurringControls(payments), [payments]);
    const isBusy = isToggling || isDeleting;

    const patchFilters = (patch: Partial<RecurringFiltersState>) => {
        setFilters((current) => ({ ...current, ...patch }));
    };

    const clearAllFilters = () => {
        setFilters(createDefaultRecurringFilters());
    };

    const scrollToTable = () => {
        tableRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    };

    const openCreateModal = () => {
        setActivePayment(null);
        setIsModalOpen(true);
    };

    const openEditModal = (payment: RecurringPayment) => {
        setActivePayment(payment);
        setIsModalOpen(true);
    };

    const closeModal = () => {
        setIsModalOpen(false);
        setActivePayment(null);
    };

    const handleDelete = (id: string) => {
        if (!window.confirm(t('recurring.table.confirmDelete'))) {
            return;
        }
        deleteRecurring(id);
    };

    const toggleDueBucket = (bucket: RecurringFiltersState['dueBucket']) => {
        patchFilters({ dueBucket: filters.dueBucket === bucket ? 'all' : bucket });
        scrollToTable();
    };

    const toggleAutoPayFilter = (value: RecurringFiltersState['autoPay']) => {
        patchFilters({ autoPay: filters.autoPay === value ? 'all' : value });
        scrollToTable();
    };

    const handleExport = () => {
        downloadRecurringCsv(
            filteredPayments,
            `recurring-subscriptions-${new Date().toISOString().slice(0, 10)}.csv`,
        );
    };

    const quickActions = [
        {
            key: 'overdue',
            label: t('recurring.quick.overdue'),
            count: controlCounts.overdue,
            tone: 'danger' as const,
            active: filters.dueBucket === 'overdue',
            onClick: () => toggleDueBucket('overdue'),
        },
        {
            key: 'today',
            label: t('recurring.quick.today'),
            count: controlCounts.today,
            tone: 'warning' as const,
            active: filters.dueBucket === 'today',
            onClick: () => toggleDueBucket('today'),
        },
        {
            key: 'week',
            label: t('recurring.quick.next7Days'),
            count: controlCounts.week,
            tone: 'info' as const,
            active: filters.dueBucket === 'week',
            onClick: () => toggleDueBucket('week'),
        },
        {
            key: 'manual',
            label: t('recurring.quick.manual'),
            count: controlCounts.manualPay,
            tone: 'warning' as const,
            active: filters.autoPay === 'manual',
            onClick: () => toggleAutoPayFilter('manual'),
        },
        {
            key: 'autopay',
            label: t('recurring.quick.autoPay'),
            count: controlCounts.autoPay,
            tone: 'success' as const,
            active: filters.autoPay === 'auto',
            onClick: () => toggleAutoPayFilter('auto'),
        },
    ];

    return (
        <main className="flex-1 overflow-y-auto p-4 sm:p-8">
            <div className="max-w-7xl mx-auto space-y-8 pb-8">
                <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
                    <div>
                        <h1 className="text-[26px] font-semibold text-slate-900 dark:text-white">{t('recurring.title')}</h1>
                        <p className="text-slate-500 dark:text-slate-400 text-sm mt-1">{t('recurring.subtitle')}</p>
                    </div>
                    <div className="flex flex-wrap gap-3 w-full lg:w-auto">
                        <button
                            type="button"
                            onClick={openCreateModal}
                            className="flex-1 lg:flex-none px-5 py-2.5 bg-primary text-white rounded-lg text-sm font-semibold hover:bg-primary/90 transition-all shadow-sm flex justify-center items-center gap-2 cursor-pointer"
                        >
                            <span className="material-symbols-outlined text-[18px]">add</span>
                            {t('recurring.addSubscription')}
                        </button>
                        <button
                            type="button"
                            onClick={handleExport}
                            disabled={filteredPayments.length === 0}
                            className="flex-1 lg:flex-none px-5 py-2.5 border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 rounded-lg text-sm font-semibold hover:bg-slate-50 dark:hover:bg-slate-800 transition-all flex justify-center items-center gap-2 cursor-pointer disabled:cursor-not-allowed disabled:opacity-50"
                        >
                            <span className="material-symbols-outlined text-[18px]">ios_share</span>
                            {t('recurring.exportList')}
                        </button>
                    </div>
                </div>

                <RecurringFilters
                    filters={filters}
                    categories={expenseCategories.map((category) => ({ id: category.id, name: category.name }))}
                    accounts={accounts.map((account) => ({ id: account.id, name: account.account_name }))}
                    onChange={patchFilters}
                    onClearAll={clearAllFilters}
                />

                <div className="grid grid-cols-12 gap-6">
                    <MonthlySubscriptionSpending quickActions={quickActions} />
                    <UpcomingPayments
                        payments={payments}
                        isLoading={isLoading}
                        isError={isError}
                        error={error}
                        onViewAll={() => {
                            patchFilters({ dueBucket: 'week' });
                            scrollToTable();
                        }}
                        onManagePayment={openEditModal}
                    />
                </div>

                <div ref={tableRef}>
                    <ActiveSubscriptionsTable
                        payments={filteredPayments}
                        isLoading={isLoading}
                        isError={isError}
                        error={error}
                        isBusy={isBusy}
                        onEdit={openEditModal}
                        onTogglePause={togglePause}
                        onDelete={handleDelete}
                    />
                </div>
            </div>

            {isModalOpen && (
                <AddRecurringModal
                    key={activePayment?.id || 'create'}
                    isOpen={isModalOpen}
                    onClose={closeModal}
                    payment={activePayment}
                />
            )}
        </main>
    );
};

export default RecurringPage;
