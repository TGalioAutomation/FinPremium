import React, { useState } from 'react';
import { useCategories } from '../hooks/api/useTransactions';
import { useWorkspaceMembers, useWorkspaces } from '../hooks/api/useWorkspaces';
import type { TransactionFiltersState } from '../pages/TransactionsPage';
import { ACTIVE_WORKSPACE_STORAGE_KEY } from '../services/api/storage';
import { useI18n } from '../contexts/I18nContext';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Card, CardContent } from './ui/card';

interface TransactionsFiltersProps {
    readonly className?: string;
    readonly filters: TransactionFiltersState;
    readonly onChange: React.Dispatch<React.SetStateAction<TransactionFiltersState>>;
    readonly onClearFilters: () => void;
}

export const TransactionsFilters: React.FC<TransactionsFiltersProps> = ({
    className = '',
    filters,
    onChange,
    onClearFilters
}) => {
    const { t, formatCurrency } = useI18n();
    const { categories, isLoading } = useCategories();
    const { memberships } = useWorkspaces();
    const [isExpanded, setIsExpanded] = useState(false);
    const persistedWorkspaceId = typeof window !== 'undefined'
        ? window.localStorage.getItem(ACTIVE_WORKSPACE_STORAGE_KEY)
        : null;
    const activeWorkspaceId = memberships.find((item) => item.workspace.id === persistedWorkspaceId)?.workspace.id
        || memberships.find((item) => item.is_default)?.workspace.id
        || memberships[0]?.workspace.id
        || '';
    const { members, isLoading: isLoadingMembers } = useWorkspaceMembers(activeWorkspaceId);
    const selectedMember = members.find((member) => member.user === filters.created_by);

    // Active chips calculation
    const activeFiltersCount = Object.values(filters).filter(v => v !== '').length;

    const removeFilter = (key: keyof TransactionFiltersState) => {
        onChange(prev => ({ ...prev, [key]: '' }));
    };

    return (
        <div className={`mb-6 ${className}`}>
            {/* Action Bar */}
            <Card>
                <CardContent className="flex flex-wrap items-center justify-between gap-3 p-4">
                    <div className="flex items-center gap-2">
                        <Button
                        onClick={() => setIsExpanded(!isExpanded)}
                        variant={isExpanded || activeFiltersCount > 0 ? 'default' : 'outline'}
                        className={`cursor-pointer ${
                            isExpanded || activeFiltersCount > 0 
                            ? 'bg-primary text-white' 
                            : ''
                        }`}
                    >
                        <span className="material-symbols-outlined text-[18px]">tune</span>
                        {t('transactions.filters.button')} {activeFiltersCount > 0 && `(${activeFiltersCount})`}
                        <span className="material-symbols-outlined text-[18px] transition-transform" style={{ transform: isExpanded ? 'rotate(180deg)' : 'none' }}>
                            expand_more
                        </span>
                        </Button>
                    
                    {/* Search Input (Always visible) */}
                    <div className="relative hidden sm:block">
                        <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-[18px] text-slate-400">search</span>
                        <Input
                            type="text" 
                            placeholder={t('transactions.filters.searchPlaceholder')} 
                            value={filters.search}
                            onChange={(e) => onChange(prev => ({ ...prev, search: e.target.value }))}
                            className="w-64 pl-9"
                        />
                    </div>
                </div>

                {activeFiltersCount > 0 && (
                    <Button
                        onClick={onClearFilters}
                        variant="ghost"
                        className="cursor-pointer"
                    >
                        {t('transactions.filters.clearAll')}
                    </Button>
                )}
                </CardContent>
            </Card>

            {/* Active Chips Row */}
            {activeFiltersCount > 0 && (
                <div className="flex flex-wrap items-center gap-2 mt-4 px-1">
                    {filters.search && (
                        <span className="inline-flex items-center gap-1 bg-primary/10 text-primary px-3 py-1 rounded-full text-xs font-bold">
                            "{filters.search}"
                            <button onClick={() => removeFilter('search')} className="hover:text-primary/70 cursor-pointer ml-1 leading-none">&times;</button>
                        </span>
                    )}
                    {filters.type && (
                        <span className="inline-flex items-center gap-1 bg-primary/10 text-primary px-3 py-1 rounded-full text-xs font-bold capitalize">
                            {t('transactions.filters.chip.type', { value: filters.type === 'income' ? t('transactions.filters.type.income') : t('transactions.filters.type.expense') })}
                            <button onClick={() => removeFilter('type')} className="hover:text-primary/70 cursor-pointer ml-1 leading-none">&times;</button>
                        </span>
                    )}
                    {filters.category && (
                        <span className="inline-flex items-center gap-1 bg-primary/10 text-primary px-3 py-1 rounded-full text-xs font-bold">
                            {t('transactions.filters.chip.category', { value: filters.category })}
                            <button onClick={() => removeFilter('category')} className="hover:text-primary/70 cursor-pointer ml-1 leading-none">&times;</button>
                        </span>
                    )}
                    {filters.created_by && (
                        <span className="inline-flex items-center gap-1 bg-primary/10 text-primary px-3 py-1 rounded-full text-xs font-bold">
                            {t('transactions.filters.chip.by', { value: selectedMember?.user_name || selectedMember?.user_email || filters.created_by })}
                            <button onClick={() => removeFilter('created_by')} className="hover:text-primary/70 cursor-pointer ml-1 leading-none">&times;</button>
                        </span>
                    )}
                    {filters.status && (
                        <span className="inline-flex items-center gap-1 bg-primary/10 text-primary px-3 py-1 rounded-full text-xs font-bold uppercase">
                            {filters.status}
                            <button onClick={() => removeFilter('status')} className="hover:text-primary/70 cursor-pointer ml-1 leading-none">&times;</button>
                        </span>
                    )}
                    {filters.date_from && (
                        <span className="inline-flex items-center gap-1 bg-primary/10 text-primary px-3 py-1 rounded-full text-xs font-bold">
                            {t('transactions.filters.chip.from', { value: filters.date_from })}
                            <button onClick={() => removeFilter('date_from')} className="hover:text-primary/70 cursor-pointer ml-1 leading-none">&times;</button>
                        </span>
                    )}
                    {filters.date_to && (
                        <span className="inline-flex items-center gap-1 bg-primary/10 text-primary px-3 py-1 rounded-full text-xs font-bold">
                            {t('transactions.filters.chip.to', { value: filters.date_to })}
                            <button onClick={() => removeFilter('date_to')} className="hover:text-primary/70 cursor-pointer ml-1 leading-none">&times;</button>
                        </span>
                    )}
                    {filters.amount_min && (
                        <span className="inline-flex items-center gap-1 bg-primary/10 text-primary px-3 py-1 rounded-full text-xs font-bold">
                            {t('transactions.filters.chip.min', { value: formatCurrency(Number(filters.amount_min)) })}
                            <button onClick={() => removeFilter('amount_min')} className="hover:text-primary/70 cursor-pointer ml-1 leading-none">&times;</button>
                        </span>
                    )}
                    {filters.amount_max && (
                        <span className="inline-flex items-center gap-1 bg-primary/10 text-primary px-3 py-1 rounded-full text-xs font-bold">
                            {t('transactions.filters.chip.max', { value: formatCurrency(Number(filters.amount_max)) })}
                            <button onClick={() => removeFilter('amount_max')} className="hover:text-primary/70 cursor-pointer ml-1 leading-none">&times;</button>
                        </span>
                    )}
                </div>
            )}

            {/* Expanded Slide-Down Panel */}
            {isExpanded && (
                <div className="mt-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 rounded-xl shadow-lg slide-down-animation">
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                        {/* Date Range Col */}
                        <div className="space-y-3">
                            <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">{t('transactions.filters.dateRange')}</label>
                            <div className="space-y-2">
                                <div>
                                    <span className="block text-[11px] text-slate-400 mb-1">{t('transactions.filters.from')}</span>
                                    <input 
                                        type="date" 
                                        value={filters.date_from}
                                        onChange={(e) => onChange(prev => ({ ...prev, date_from: e.target.value }))}
                                        className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg px-3 py-2 text-sm text-slate-700 dark:text-slate-300 focus:outline-none focus:border-primary"
                                    />
                                </div>
                                <div>
                                    <span className="block text-[11px] text-slate-400 mb-1">{t('transactions.filters.to')}</span>
                                    <input 
                                        type="date" 
                                        value={filters.date_to}
                                        onChange={(e) => onChange(prev => ({ ...prev, date_to: e.target.value }))}
                                        className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg px-3 py-2 text-sm text-slate-700 dark:text-slate-300 focus:outline-none focus:border-primary"
                                    />
                                </div>
                            </div>
                        </div>

                        {/* Category Col */}
                        <div className="space-y-3">
                            <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">{t('transactions.filters.category')}</label>
                            <select
                                value={filters.category}
                                onChange={(e) => onChange(prev => ({ ...prev, category: e.target.value }))}
                                disabled={isLoading}
                                className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg px-3 py-2 text-sm text-slate-700 dark:text-slate-300 focus:outline-none focus:border-primary"
                            >
                                <option value="">{t('transactions.filters.allCategories')}</option>
                                {categories.map(cat => (
                                    <option key={cat.id} value={cat.id}>{cat.name}</option>
                                ))}
                            </select>
                        </div>

                        <div className="space-y-3">
                            <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">{t('transactions.filters.createdBy')}</label>
                            <select
                                value={filters.created_by}
                                onChange={(e) => onChange(prev => ({ ...prev, created_by: e.target.value }))}
                                disabled={isLoadingMembers}
                                className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg px-3 py-2 text-sm text-slate-700 dark:text-slate-300 focus:outline-none focus:border-primary"
                            >
                                <option value="">{t('transactions.filters.allMembers')}</option>
                                {members.map((member) => (
                                    <option key={member.id} value={member.user}>
                                        {member.user_name || member.user_email}
                                    </option>
                                ))}
                            </select>
                        </div>

                        {/* Amount Range Col */}
                        <div className="space-y-3">
                            <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">{t('transactions.filters.amountRange')}</label>
                            <div className="flex items-center gap-2">
                                <input 
                                    type="number" 
                                    placeholder={t('transactions.filters.min')}
                                    value={filters.amount_min}
                                    onChange={(e) => onChange(prev => ({ ...prev, amount_min: e.target.value }))}
                                    className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg px-3 py-2 text-sm text-slate-700 dark:text-slate-300 focus:outline-none focus:border-primary"
                                />
                                <span className="text-slate-400">-</span>
                                <input 
                                    type="number" 
                                    placeholder={t('transactions.filters.max')}
                                    value={filters.amount_max}
                                    onChange={(e) => onChange(prev => ({ ...prev, amount_max: e.target.value }))}
                                    className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg px-3 py-2 text-sm text-slate-700 dark:text-slate-300 focus:outline-none focus:border-primary"
                                />
                            </div>
                        </div>

                        {/* Type & Status Col */}
                        <div className="space-y-3">
                            <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">{t('transactions.filters.type')}</label>
                            <div className="flex flex-col gap-2 pb-3 border-b border-slate-100 dark:border-slate-800">
                                <label className="flex items-center gap-2 cursor-pointer">
                                    <input
                                        type="radio"
                                        name="tx-type"
                                        value=""
                                        checked={filters.type === ''}
                                        onChange={(e) => onChange(prev => ({ ...prev, type: e.target.value as '' | 'income' | 'expense' }))}
                                        className="accent-primary"
                                    />
                                    <span className="text-sm font-medium text-slate-700 dark:text-slate-300">{t('transactions.filters.all')}</span>
                                </label>
                                <label className="flex items-center gap-2 cursor-pointer">
                                    <input
                                        type="radio"
                                        name="tx-type"
                                        value="income"
                                        checked={filters.type === 'income'}
                                        onChange={(e) => onChange(prev => ({ ...prev, type: e.target.value as '' | 'income' | 'expense' }))}
                                        className="accent-primary"
                                    />
                                    <span className="text-sm font-medium text-emerald-700 dark:text-emerald-400">{t('transactions.filters.type.income')}</span>
                                </label>
                                <label className="flex items-center gap-2 cursor-pointer">
                                    <input
                                        type="radio"
                                        name="tx-type"
                                        value="expense"
                                        checked={filters.type === 'expense'}
                                        onChange={(e) => onChange(prev => ({ ...prev, type: e.target.value as '' | 'income' | 'expense' }))}
                                        className="accent-primary"
                                    />
                                    <span className="text-sm font-medium text-slate-700 dark:text-slate-300">{t('transactions.filters.type.expense')}</span>
                                </label>
                            </div>

                            <label className="text-xs font-bold text-slate-500 uppercase tracking-wider pt-1 block">{t('transactions.filters.status')}</label>
                            <div className="flex flex-col gap-2">
                                <label className="flex items-center gap-2 cursor-pointer">
                                    <input 
                                        type="radio" 
                                        name="status" 
                                        value="" 
                                        checked={filters.status === ''}
                                        onChange={(e) => onChange(prev => ({ ...prev, status: e.target.value }))}
                                        className="accent-primary" 
                                    />
                                    <span className="text-sm font-medium text-slate-700 dark:text-slate-300">{t('transactions.filters.all')}</span>
                                </label>
                                <label className="flex items-center gap-2 cursor-pointer">
                                    <input 
                                        type="radio" 
                                        name="status" 
                                        value="completed" 
                                        checked={filters.status === 'completed'}
                                        onChange={(e) => onChange(prev => ({ ...prev, status: e.target.value }))}
                                        className="accent-primary" 
                                    />
                                    <span className="text-sm font-medium text-slate-700 dark:text-slate-300">{t('status.completed')}</span>
                                </label>
                                <label className="flex items-center gap-2 cursor-pointer">
                                    <input 
                                        type="radio" 
                                        name="status" 
                                        value="pending" 
                                        checked={filters.status === 'pending'}
                                        onChange={(e) => onChange(prev => ({ ...prev, status: e.target.value }))}
                                        className="accent-primary" 
                                    />
                                    <span className="text-sm font-medium text-slate-700 dark:text-slate-300">{t('status.pending')}</span>
                                </label>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default TransactionsFilters;
