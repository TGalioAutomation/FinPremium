import React, { useMemo, useState } from 'react';
import { CategoriesTable } from '../components/CategoriesTable';
import { useAddCategoryModal } from '../hooks/useAddCategoryModal';
import { AddCategoryModal } from '../components/AddCategoryModal';
import { useCategories, useSpendingByCategory } from '../hooks/api/useTransactions';
import { EditCategoryModal } from '../components/EditCategoryModal';
import type { Category } from '../services/api/transactionService';
import { useI18n } from '../contexts/I18nContext';

export interface CategoriesPageProps {
  readonly className?: string;
}

const CategoriesPage: React.FC<CategoriesPageProps> = () => {
  const { t, formatCurrency } = useI18n();
  const { isOpen, open, close } = useAddCategoryModal();
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);
  const [dateFrom, setDateFrom] = useState(() => {
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), 1).toISOString().slice(0, 10);
  });
  const [dateTo, setDateTo] = useState(() => new Date().toISOString().slice(0, 10));
  const { categories, isLoading: isLoadingCategories } = useCategories();
  const { spendingByCategory, isLoading: isLoadingSpending, isError: isSpendingError, error: spendingError } = useSpendingByCategory({
    ...(dateFrom ? { date_from: dateFrom } : {}),
    ...(dateTo ? { date_to: dateTo } : {}),
  });

  const totalSpent = useMemo(() => {
    return spendingByCategory.reduce((sum, row) => sum + Number(row.total || 0), 0);
  }, [spendingByCategory]);

  const maxSpent = useMemo(() => {
    return Math.max(...spendingByCategory.map((row) => Number(row.total || 0)), 1);
  }, [spendingByCategory]);

  const spentByCategory = useMemo(() => {
    return spendingByCategory.reduce<Record<string, number>>((acc, row) => {
      acc[row.category_id] = Number(row.total || 0);
      return acc;
    }, {});
  }, [spendingByCategory]);

  const handleEdit = (id: string) => {
    const category = categories.find((item) => item.id === id) || null;
    setEditingCategory(category);
  };

  return (
    <main className="flex-1 overflow-y-auto p-4 sm:p-8">
      <div className="max-w-6xl mx-auto space-y-8 pb-8">
        {/* Title and primary action */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <h2 className="text-[28px] font-bold text-slate-900 dark:text-white leading-tight">{t('categories.title')}</h2>
            <p className="text-slate-500 dark:text-slate-400 mt-1">{t('categories.subtitle')}</p>
          </div>
          <button
            type="button"
            onClick={open}
            className="bg-primary text-white px-6 py-2.5 rounded-full font-semibold flex items-center justify-center gap-2 hover:bg-blue-700 transition-colors shadow-lg shadow-blue-500/20 cursor-pointer"
          >
            <span className="material-symbols-outlined text-xl">add</span>
            {t('categories.addCategory')}
          </button>
        </div>

        {/* Stats summary */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-white dark:bg-slate-800 p-6 rounded-xl border border-slate-200 dark:border-slate-700 shadow-sm">
            <p className="text-sm font-medium text-slate-500 dark:text-slate-400">{t('categories.stats.totalCategories')}</p>
            <p className="text-2xl font-bold text-slate-900 dark:text-white mt-1">
              {isLoadingCategories ? '...' : categories.length}
            </p>
          </div>
          <div className="bg-white dark:bg-slate-800 p-6 rounded-xl border border-slate-200 dark:border-slate-700 shadow-sm">
            <p className="text-sm font-medium text-slate-500 dark:text-slate-400">{t('categories.stats.withSpending')}</p>
            <p className="text-2xl font-bold text-slate-900 dark:text-white mt-1">
              {isLoadingSpending ? '...' : spendingByCategory.length}
            </p>
          </div>
          <div className="bg-white dark:bg-slate-800 p-6 rounded-xl border border-slate-200 dark:border-slate-700 shadow-sm">
            <p className="text-sm font-medium text-slate-500 dark:text-slate-400">{t('categories.stats.totalSpentFiltered')}</p>
            <p className="text-2xl font-bold text-slate-900 dark:text-white mt-1">
              {formatCurrency(totalSpent)}
            </p>
          </div>
        </div>

        {/* Category spending chart + date filter */}
        <div className="bg-white dark:bg-slate-800 p-6 rounded-xl border border-slate-200 dark:border-slate-700 shadow-sm">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 mb-6">
            <div>
              <h3 className="text-lg font-bold text-slate-900 dark:text-white">{t('categories.spendingByCategory.title')}</h3>
              <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
                {t('categories.spendingByCategory.subtitle')}
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <label className="flex flex-col text-xs font-semibold text-slate-500 dark:text-slate-400">
                {t('categories.filter.from')}
                <input
                  type="date"
                  value={dateFrom}
                  onChange={(e) => setDateFrom(e.target.value)}
                  className="mt-1 px-3 py-2 border border-slate-200 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-900 text-slate-900 dark:text-white text-sm"
                />
              </label>
              <label className="flex flex-col text-xs font-semibold text-slate-500 dark:text-slate-400">
                {t('categories.filter.to')}
                <input
                  type="date"
                  value={dateTo}
                  onChange={(e) => setDateTo(e.target.value)}
                  className="mt-1 px-3 py-2 border border-slate-200 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-900 text-slate-900 dark:text-white text-sm"
                />
              </label>
              <button
                type="button"
                onClick={() => {
                  setDateFrom('');
                  setDateTo('');
                }}
                className="self-end px-3 py-2 text-sm font-semibold rounded-lg border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-900 transition-colors"
              >
                {t('categories.filter.clear')}
              </button>
            </div>
          </div>

          {isLoadingSpending ? (
            <div className="py-10 text-center text-slate-500">
              <div className="w-8 h-8 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin mx-auto mb-3"></div>
              {t('categories.spendingByCategory.loading')}
            </div>
          ) : isSpendingError ? (
            <div className="py-8 text-center text-red-500 text-sm">
              {(spendingError as Error)?.message || t('categories.spendingByCategory.error')}
            </div>
          ) : spendingByCategory.length === 0 ? (
            <div className="py-8 text-center text-slate-500 text-sm">
              {t('categories.spendingByCategory.empty')}
            </div>
          ) : (
            <div className="space-y-4">
              {spendingByCategory.map((row) => {
                const total = Number(row.total || 0);
                const width = Math.max((total / maxSpent) * 100, 2);
                return (
                  <div key={row.category_id} className="space-y-2">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2 min-w-0">
                        <span
                          className="inline-block size-2.5 rounded-full"
                          style={{ backgroundColor: row.category_color || '#9CA3AF' }}
                        ></span>
                        <span className="text-sm font-semibold text-slate-900 dark:text-white truncate">
                          {row.category_name}
                        </span>
                      </div>
                      <div className="text-sm font-bold text-slate-900 dark:text-white">
                        {formatCurrency(total)}
                        <span className="text-slate-500 font-medium ml-2">({row.percentage.toFixed(1)}%)</span>
                      </div>
                    </div>
                    <div className="h-2 bg-slate-100 dark:bg-slate-700 rounded-full overflow-hidden">
                      <div
                        className="h-full rounded-full transition-all duration-500"
                        style={{
                          width: `${width}%`,
                          backgroundColor: row.category_color || '#64748B',
                        }}
                      ></div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Categories table */}
        <CategoriesTable
          onEdit={handleEdit}
          spentByCategory={spentByCategory}
        />
      </div>

      {/* Add Category Modal */}
      <AddCategoryModal isOpen={isOpen} onClose={close} />
      <EditCategoryModal
        isOpen={Boolean(editingCategory)}
        category={editingCategory}
        onClose={() => setEditingCategory(null)}
      />
    </main>
  );
};

export default CategoriesPage;
