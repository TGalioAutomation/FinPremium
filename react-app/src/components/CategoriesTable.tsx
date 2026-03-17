import React, { useState } from 'react';
import { useCategories, useDeleteCategory } from '../hooks/api/useTransactions';
import { useI18n } from '../contexts/I18nContext';

export interface CategoriesTableProps {
  readonly className?: string;
  readonly onEdit?: (id: string) => void;
  // This can still be passed if a parent needs to know deletion succeeded, but default uses the mutation
  readonly onDelete?: (id: string) => void;
  readonly spentByCategory?: Record<string, number>;
}

/**
 * Table of expense/income categories: icon, name, type pill, transaction count, edit/delete actions.
 */
export const CategoriesTable: React.FC<CategoriesTableProps> = ({
  className = '',
  onEdit,
  onDelete,
  spentByCategory = {},
}) => {
  const { t, formatCurrency } = useI18n();
  const { categories, isLoading } = useCategories();
  const deleteMutation = useDeleteCategory();
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const hasRows = categories.length > 0;
  const getErrorMessage = (error: unknown): string | undefined => {
    if (!error || typeof error !== 'object') return undefined;
    const response = (error as { response?: { data?: { detail?: unknown } } }).response;
    const detail = response?.data?.detail;
    if (typeof detail === 'string' && detail.length > 0) {
      return detail;
    }
    const message = (error as { message?: unknown }).message;
    return typeof message === 'string' && message.length > 0 ? message : undefined;
  };
  const getCategoryTypeBadge = (type?: string) => {
    const normalized = type?.toUpperCase();
    if (normalized === 'INCOME') {
      return (
        <span className="mt-1 inline-block px-2.5 py-1 rounded-full bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-400 text-[11px] font-bold">
          {t('transactions.filters.type.income')}
        </span>
      );
    }
    if (normalized === 'EXPENSE') {
      return (
        <span className="mt-1 inline-block px-2.5 py-1 rounded-full bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-400 text-[11px] font-bold">
          {t('transactions.filters.type.expense')}
        </span>
      );
    }
    return (
      <span className="mt-1 inline-block px-2.5 py-1 rounded-full bg-violet-100 dark:bg-violet-900/30 text-violet-700 dark:text-violet-400 text-[11px] font-bold">
        {t('categories.table.badge.general')}
      </span>
    );
  };

  const handleDelete = (id: string) => {
    if (confirm(t('categories.table.confirmDelete'))) {
      setDeletingId(id);
      deleteMutation.mutate(id, {
        onSuccess: () => {
          setDeletingId(null);
          onDelete?.(id);
        },
        onError: (err: unknown) => {
          setDeletingId(null);
          alert(getErrorMessage(err) || t('categories.table.error.deleteFailed'));
        }
      });
    }
  };

  return (
    <div
      className={`bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 shadow-sm overflow-hidden ${className}`}
    >
      <div className="md:hidden divide-y divide-slate-100 dark:divide-slate-700">
        {isLoading ? (
            <div className="px-6 py-12 text-center text-slate-500">
              <div className="w-8 h-8 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin mx-auto mb-3"></div>
            {t('categories.table.loading')}
          </div>
        ) : !hasRows ? (
          <div className="px-6 py-12 text-center text-slate-500 font-medium">
            {t('categories.table.empty')}
          </div>
        ) : (
          categories.map((row) => (
            <article key={row.id} className="p-4">
              <div className="flex items-center justify-between gap-3">
                <div className="min-w-0 flex items-center gap-3">
                  <div className="size-10 rounded-full flex items-center justify-center bg-slate-100 dark:bg-slate-700 text-slate-500 dark:text-slate-400">
                    <span className="material-symbols-outlined text-xl">{row.icon || 'category'}</span>
                  </div>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-slate-900 dark:text-white">{row.name}</p>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                      {t('categories.table.totalSpent', { amount: formatCurrency(spentByCategory[row.id] || 0) })}
                    </p>
                    {getCategoryTypeBadge(row.type)}
                  </div>
                </div>
                <div className="flex shrink-0 items-center gap-1">
                  <button
                    type="button"
                    onClick={() => onEdit?.(row.id)}
                    className="p-2 hover:bg-blue-50 dark:hover:bg-primary/20 text-primary rounded-lg transition-colors"
                    aria-label={t('categories.table.editAria', { name: row.name })}
                  >
                    <span className="material-symbols-outlined text-xl">edit</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(row.id)}
                    disabled={deletingId === row.id}
                    className="p-2 hover:bg-red-50 dark:hover:bg-red-900/20 text-coral-red rounded-lg transition-colors disabled:opacity-50 flex items-center justify-center"
                    aria-label={t('categories.table.deleteAria', { name: row.name })}
                  >
                    {deletingId === row.id ? (
                      <div className="w-5 h-5 border-2 border-coral-red border-t-transparent rounded-full animate-spin"></div>
                    ) : (
                      <span className="material-symbols-outlined text-xl">delete</span>
                    )}
                  </button>
                </div>
              </div>
            </article>
          ))
        )}
      </div>

      <div className="hidden md:block overflow-x-auto">
        <table className="w-full text-left border-collapse min-w-[600px]">
          <thead>
            <tr className="border-b border-slate-100 dark:border-slate-700 bg-slate-50/50 dark:bg-slate-900/50">
              <th className="px-6 py-4 text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider w-16">{t('categories.table.header.icon')}</th>
              <th className="px-6 py-4 text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">{t('categories.table.header.categoryName')}</th>
              <th className="px-6 py-4 text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">{t('categories.table.header.type')}</th>
              <th className="px-6 py-4 text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">{t('categories.table.header.totalSpent')}</th>
              <th className="px-6 py-4 text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider text-right">{t('categories.table.header.actions')}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-50 dark:divide-slate-700">
            {isLoading ? (
              <tr>
                <td colSpan={5} className="px-6 py-12 text-center text-slate-500">
                  <div className="w-8 h-8 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin mx-auto mb-3"></div>
                  {t('categories.table.loading')}
                </td>
              </tr>
            ) : !hasRows ? (
              <tr>
                <td colSpan={5} className="px-6 py-12 text-center text-slate-500 font-medium">
                  {t('categories.table.empty')}
                </td>
              </tr>
            ) : (
              categories.map((row) => (
                <tr
                  key={row.id}
                  className="hover:bg-slate-50/80 dark:hover:bg-slate-700/30 transition-colors"
                >
                  <td className="px-6 py-4">
                    <div
                      className={`size-10 rounded-full flex items-center justify-center bg-slate-100 dark:bg-slate-700 text-slate-500 dark:text-slate-400`}
                    >
                      <span className="material-symbols-outlined text-xl">{row.icon || 'category'}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4 font-semibold text-slate-900 dark:text-white">{row.name}</td>
                  <td className="px-6 py-4">
                    {getCategoryTypeBadge(row.type)}
                  </td>
                  <td className="px-6 py-4 font-semibold text-slate-700 dark:text-slate-300">
                    {formatCurrency(spentByCategory[row.id] || 0)}
                  </td>
                  <td className="px-6 py-4 text-right">
                    <div className="flex justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => onEdit?.(row.id)}
                        className="p-2 hover:bg-blue-50 dark:hover:bg-primary/20 text-primary rounded-lg transition-colors"
                        aria-label={t('categories.table.editAria', { name: row.name })}
                      >
                        <span className="material-symbols-outlined text-xl">edit</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(row.id)}
                        disabled={deletingId === row.id}
                        className="p-2 hover:bg-red-50 dark:hover:bg-red-900/20 text-coral-red rounded-lg transition-colors disabled:opacity-50 flex items-center justify-center"
                        aria-label={t('categories.table.deleteAria', { name: row.name })}
                      >
                        {deletingId === row.id ? (
                          <div className="w-5 h-5 border-2 border-coral-red border-t-transparent rounded-full animate-spin"></div>
                        ) : (
                          <span className="material-symbols-outlined text-xl">delete</span>
                        )}
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default CategoriesTable;
