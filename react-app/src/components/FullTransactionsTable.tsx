import { useState } from 'react';
import { useTransactions, useDeleteTransaction, useBulkDeleteTransactions } from '../hooks/api/useTransactions';
import type { TransactionFiltersState } from '../pages/TransactionsPage';
import { useI18n } from '../contexts/I18nContext';
import { Button } from './ui/button';
import { Card, CardContent, CardFooter } from './ui/card';
import { Badge } from './ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from './ui/table';
import { isDebtLabel } from '../lib/accounts';

interface FullTransactionsTableProps {
    readonly className?: string;
    readonly filters: TransactionFiltersState;
}

const PAGE_SIZE = 10;

interface TableTransaction {
    id: string;
    date: string;
    merchant?: string;
    merchant_name?: string | null;
    entry_kind?: 'standard' | 'debt_principal' | 'debt_interest' | 'debt_fee';
    created_by_name?: string | null;
    created_by_email?: string | null;
    amount: number | string;
    currency?: string | null;
    type?: string;
    status?: string;
    category?: {
        name?: string;
        icon?: string | null;
    } | null;
}

export const FullTransactionsTable: React.FC<FullTransactionsTableProps> = ({ className = '', filters }) => {
    const { t, formatCurrency, formatDate } = useI18n();
    const [page, setPage] = useState(1);

    // Calculate offset based on page number
    const offset = (page - 1) * PAGE_SIZE;

    const { transactions, totalCount, isLoading } = useTransactions({
        limit: PAGE_SIZE,
        offset,
        ...(filters.type ? { type: filters.type } : {}),
        ...(filters.category ? { category: filters.category } : {}),
        ...(filters.created_by ? { created_by: filters.created_by } : {}),
        ...(filters.date_from ? { date_from: filters.date_from } : {}),
        ...(filters.date_to ? { date_to: filters.date_to } : {}),
        ...(filters.amount_min ? { amount_min: Number(filters.amount_min) } : {}),
        ...(filters.amount_max ? { amount_max: Number(filters.amount_max) } : {}),
        ...(filters.status ? { status: filters.status } : {}),
        ...(filters.search ? { search: filters.search } : {})
    });

    const { mutate: deleteTransaction, isPending: isDeleting } = useDeleteTransaction();
    const { mutateAsync: bulkDeleteTransactions, isPending: isBulkDeleting } = useBulkDeleteTransactions();

    const totalPages = Math.ceil(totalCount / PAGE_SIZE);
    const rows = transactions as TableTransaction[];

    // Selection state
    const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());

    const isAllSelected = rows.length > 0 && disabledCheck() === false && rows.every(tx => selectedIds.has(tx.id));
    const isSomeSelected = selectedIds.size > 0 && !isAllSelected;

    function disabledCheck() {
        return isLoading || rows.length === 0;
    }

    const toggleAll = () => {
        if (isAllSelected) {
            setSelectedIds(new Set());
        } else {
            const newSelected = new Set(selectedIds);
            rows.forEach(tx => newSelected.add(tx.id));
            setSelectedIds(newSelected);
        }
    };

    const toggleRow = (id: string) => {
        const newSelected = new Set(selectedIds);
        if (newSelected.has(id)) {
            newSelected.delete(id);
        } else {
            newSelected.add(id);
        }
        setSelectedIds(newSelected);
    };

    const handleBulkDelete = async () => {
        if (selectedIds.size === 0) return;
        
        if (window.confirm(t('transactions.table.confirmBulkDelete', { count: selectedIds.size }))) {
            try {
                await bulkDeleteTransactions(Array.from(selectedIds));
                setSelectedIds(new Set()); // clear selection on success
            } catch (error) {
                console.error("Failed to bulk delete:", error);
            }
        }
    };

    const debtEntryLabel = (entryKind?: TableTransaction['entry_kind']) => {
        if (entryKind === 'debt_interest') return t('transactions.debt.interest');
        if (entryKind === 'debt_fee') return t('transactions.debt.fee');
        if (entryKind === 'debt_principal') return t('transactions.debt.principal');
        return null;
    };
    const merchantLabel = (tx: TableTransaction) => {
        const entryLabel = debtEntryLabel(tx.entry_kind);
        if (entryLabel) {
            return entryLabel;
        }
        const rawMerchant = tx.merchant || tx.merchant_name || t('transactions.table.unknownMerchant');
        if (isDebtLabel(tx.category?.name) || isDebtLabel(rawMerchant)) {
            return t('transactions.modal.type.repay');
        }
        return rawMerchant;
    };
    const categoryLabel = (tx: TableTransaction) => debtEntryLabel(tx.entry_kind) || tx.category?.name || t('transactions.table.uncategorized');
    const creatorLabel = (tx: TableTransaction) => tx.created_by_name || tx.created_by_email || null;
    const statusLabel = (tx: TableTransaction) => (tx.status || '').toLowerCase();
    const amountValue = (tx: TableTransaction) => Number.parseFloat(String(tx.amount || 0));
    const resolveStatusText = (status: string) => {
        const key = `status.${status}`;
        const resolved = t(key);
        return resolved === key ? status : resolved;
    };

    const handleNext = () => setPage((p) => Math.min(totalPages, p + 1));
    const handlePrev = () => setPage((p) => Math.max(1, p - 1));

    return (
        <Card className={`flex min-h-[500px] flex-col overflow-hidden ${className}`}>
            <CardContent className="flex-1 p-0">
                {isLoading ? (
                    <div className="px-6 py-12 text-center text-slate-500">
                        <div className="mx-auto mb-3 h-8 w-8 animate-spin rounded-full border-4 border-emerald-500 border-t-transparent"></div>
                        {t('transactions.table.loading')}
                    </div>
                ) : rows.length === 0 ? (
                    <div className="px-6 py-12 text-center font-medium text-slate-500">
                        {t('transactions.table.empty')}
                    </div>
                ) : (
                    <>
                        <div className="divide-y divide-slate-100 p-4 md:hidden">
                            {rows.map((tx) => {
                                const status = statusLabel(tx);
                                const amount = amountValue(tx);
                                const merchant = merchantLabel(tx);
                                const creator = creatorLabel(tx);
                                const isCredit = (tx.type || '').toLowerCase() === 'credit';

                                return (
                                    <article key={tx.id} className={`space-y-2 rounded-lg border ${selectedIds.has(tx.id) ? 'border-primary/50 bg-primary/5' : 'border-slate-200'} p-3 transition-colors duration-200`}>
                                        <div className="flex items-center justify-between gap-3">
                                            <div className="flex items-center gap-2">
                                                <input
                                                    type="checkbox"
                                                    checked={selectedIds.has(tx.id)}
                                                    onChange={() => toggleRow(tx.id)}
                                                    className="mx-1 h-4 w-4 rounded border-slate-300 text-primary focus:ring-primary dark:border-slate-700 dark:bg-slate-900 dark:ring-offset-slate-950"
                                                />
                                                <div className="flex h-8 w-8 items-center justify-center rounded-full bg-slate-100">
                                                    <span className="material-symbols-outlined text-[18px] text-slate-500">
                                                        {tx.category?.icon || 'receipt'}
                                                    </span>
                                                </div>
                                                <div className="min-w-0">
                                                    <p className="truncate text-sm font-semibold text-slate-900">{merchant}</p>
                                                    <p className="text-xs text-slate-500">{formatDate(tx.date)}</p>
                                                    {creator ? (
                                                        <p className="text-xs text-slate-400">{t('transactions.table.by', { value: creator })}</p>
                                                    ) : null}
                                                </div>
                                            </div>
                                            <span className={`text-sm font-bold ${isCredit ? 'text-emerald-600' : 'text-slate-900'}`}>
                                                {isCredit ? '+' : ''}{formatCurrency(amount, tx.currency ?? undefined)}
                                            </span>
                                        </div>
                                        <div className="flex items-center justify-between">
                                            <span className="rounded bg-slate-100 px-2 py-1 text-xs font-medium text-slate-600">
                                                {categoryLabel(tx)}
                                            </span>
                                            <Badge
                                                variant={
                                                    status === 'completed'
                                                        ? 'success'
                                                        : status === 'pending'
                                                            ? 'warning'
                                                            : 'secondary'
                                                }
                                            >
                                                {status ? resolveStatusText(status) : t('transactions.table.unknownStatus')}
                                            </Badge>
                                        </div>
                                    </article>
                                );
                            })}
                        </div>

                        {/* Bulk Action Bar over Table */}
                        {selectedIds.size > 0 && (
                            <div className="bg-primary/5 border-b border-primary/10 px-4 py-3 flex items-center justify-between animate-in slide-in-from-top-2 fade-in duration-200">
                                <span className="text-sm font-medium text-primary">
                                    {t('transactions.table.selectedCount', { count: selectedIds.size })}
                                </span>
                                <Button 
                                    variant="destructive" 
                                    size="sm" 
                                    onClick={handleBulkDelete}
                                    disabled={isBulkDeleting}
                                >
                                    {isBulkDeleting ? (
                                        <span className="material-symbols-outlined text-[16px] animate-spin mr-2">progress_activity</span>
                                    ) : (
                                        <span className="material-symbols-outlined text-[16px] mr-2">delete</span>
                                    )}
                                    {t('transactions.table.deleteSelected')}
                                </Button>
                            </div>
                        )}

                        <div className="hidden overflow-x-auto md:block">
                            <Table className="min-w-[760px] whitespace-nowrap">
                                <TableHeader>
                                    <TableRow className="bg-slate-50/60 dark:bg-slate-800/50">
                                        <TableHead className="w-[40px] px-4 py-4">
                                            <input
                                                type="checkbox"
                                                checked={isAllSelected}
                                                ref={input => {
                                                    if (input) {
                                                        input.indeterminate = isSomeSelected;
                                                    }
                                                }}
                                                onChange={toggleAll}
                                                disabled={disabledCheck()}
                                                aria-label="Select all"
                                                className="h-4 w-4 rounded border-slate-300 text-primary focus:ring-primary dark:border-slate-700 dark:bg-slate-900 dark:ring-offset-slate-950"
                                            />
                                        </TableHead>
                                        <TableHead className="px-6 py-4 text-[12px]">{t('transactions.table.header.date')}</TableHead>
                                        <TableHead className="px-6 py-4 text-[12px]">{t('transactions.table.header.merchant')}</TableHead>
                                        <TableHead className="px-6 py-4 text-[12px]">{t('transactions.table.header.category')}</TableHead>
                                        <TableHead className="px-6 py-4 text-[12px]">{t('transactions.table.header.status')}</TableHead>
                                        <TableHead className="px-6 py-4 text-right text-[12px]">{t('transactions.table.header.amount')}</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody className="divide-y divide-slate-100 dark:divide-slate-800/50">
                                    {rows.map((tx) => {
                                        const status = statusLabel(tx);
                                        const amount = amountValue(tx);
                                        const merchant = merchantLabel(tx);
                                        const creator = creatorLabel(tx);
                                        const isCredit = (tx.type || '').toLowerCase() === 'credit';

                                        return (
                                            <TableRow key={tx.id} className={`h-[56px] ${selectedIds.has(tx.id) ? 'bg-primary/5' : ''}`}>
                                                <TableCell className="px-4 py-4">
                                                    <input
                                                        type="checkbox"
                                                        checked={selectedIds.has(tx.id)}
                                                        onChange={() => toggleRow(tx.id)}
                                                        aria-label={`Select transaction ${tx.id}`}
                                                        className="h-4 w-4 rounded border-slate-300 text-primary focus:ring-primary dark:border-slate-700 dark:bg-slate-900 dark:ring-offset-slate-950"
                                                    />
                                                </TableCell>
                                                <TableCell className="px-6 py-4 text-sm text-slate-600 dark:text-slate-400">
                                                    {formatDate(tx.date)}
                                                </TableCell>
                                                <TableCell className="px-6 py-4">
                                                    <div className="flex items-center gap-3">
                                                        <div className="flex h-7 w-7 items-center justify-center rounded-full bg-slate-100 dark:bg-slate-800">
                                                            <span className="material-symbols-outlined text-[18px] text-slate-600 dark:text-slate-400">
                                                                {tx.category?.icon || 'receipt'}
                                                            </span>
                                                        </div>
                                                        <div className="min-w-0">
                                                            <span className="block max-w-[200px] truncate text-sm font-semibold text-slate-900 dark:text-white">
                                                                {merchant}
                                                            </span>
                                                            {creator ? (
                                                                <span className="block max-w-[200px] truncate text-xs text-slate-400 dark:text-slate-500">
                                                                    {t('transactions.table.by', { value: creator })}
                                                                </span>
                                                            ) : null}
                                                        </div>
                                                    </div>
                                                </TableCell>
                                                <TableCell className="px-6 py-4">
                                                    <span className="rounded bg-slate-100 px-2 py-1 text-xs font-medium text-slate-500 dark:bg-slate-800 dark:text-slate-400">
                                                        {categoryLabel(tx)}
                                                    </span>
                                                </TableCell>
                                                <TableCell className="px-6 py-4">
                                                    <Badge
                                                        variant={
                                                            status === 'completed'
                                                                ? 'success'
                                                                : status === 'pending'
                                                                    ? 'warning'
                                                                    : 'secondary'
                                                        }
                                                    >
                                                        {status ? resolveStatusText(status) : t('transactions.table.unknownStatus')}
                                                    </Badge>
                                                </TableCell>
                                                <TableCell className="px-6 py-4 text-right">
                                                    <div className="group/actions relative flex items-center justify-end gap-3">
                                                        <span className={`text-sm font-bold transition-opacity duration-200 group-hover/actions:opacity-0 ${isCredit ? 'text-emerald-600 dark:text-emerald-400' : 'text-slate-900 dark:text-white'}`}>
                                                            {isCredit ? '+' : ''}{formatCurrency(amount, tx.currency ?? undefined)}
                                                        </span>

                                                        <div className="absolute right-0 flex items-center gap-1 bg-slate-50 pl-2 opacity-0 transition-opacity group-hover/actions:opacity-100 dark:bg-slate-800/50">
                                                            <Button
                                                                variant="ghost"
                                                                size="icon"
                                                                className="h-8 w-8 cursor-pointer rounded-full text-slate-400 hover:bg-primary/10 hover:text-primary"
                                                                title={t('transactions.table.edit')}
                                                            >
                                                                <span className="material-symbols-outlined text-[18px]">edit</span>
                                                            </Button>
                                                            <Button
                                                                onClick={() => {
                                                                    if (window.confirm(t('transactions.table.confirmDelete'))) {
                                                                        deleteTransaction(tx.id);
                                                                    }
                                                                }}
                                                                disabled={isDeleting}
                                                                variant="ghost"
                                                                size="icon"
                                                                className="h-8 w-8 cursor-pointer rounded-full text-slate-400 hover:bg-red-50 hover:text-red-500 disabled:opacity-50 dark:hover:bg-red-500/10"
                                                                title={t('transactions.table.delete')}
                                                            >
                                                                <span className="material-symbols-outlined text-[18px]">delete</span>
                                                            </Button>
                                                        </div>
                                                    </div>
                                                </TableCell>
                                            </TableRow>
                                        );
                                    })}
                                </TableBody>
                            </Table>
                        </div>
                    </>
                )}
            </CardContent>

            {/* Pagination Controls */}
            {totalPages > 1 && (
                <CardFooter className="justify-between border-t border-slate-100 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
                    <span className="text-sm text-slate-500 dark:text-slate-400 font-medium">
                        {t('transactions.table.pageInfo', { page, total: totalPages })}
                    </span>
                    <div className="flex gap-2">
                        <Button
                            onClick={handlePrev}
                            disabled={page === 1}
                            variant="outline"
                            size="sm"
                        >
                            {t('transactions.table.previous')}
                        </Button>
                        <Button
                            onClick={handleNext}
                            disabled={page >= totalPages}
                            variant="outline"
                            size="sm"
                        >
                            {t('transactions.table.next')}
                        </Button>
                    </div>
                </CardFooter>
            )}
        </Card>
    );
};

export default FullTransactionsTable;
