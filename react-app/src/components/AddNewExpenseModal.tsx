import React, { useState, useCallback, useMemo } from 'react';
import { useCreateTransaction } from '../hooks/api/useTransactions';
import { useAccounts, useRepayDebt } from '../hooks/api/useAccounts';
import { useBudgets } from '../hooks/api/useBudgets';
import type { Budget } from '../services/api/budgetService';
import { useI18n } from '../contexts/I18nContext';
import { isDebtAccountType } from '../lib/accounts';

export interface AddNewExpenseModalProps {
  readonly isOpen: boolean;
  readonly onClose: () => void;
  readonly onSave?: (payload: AddNewExpenseFormPayload) => void;
  readonly title?: string;
  readonly submitLabel?: string;
  readonly allowTypeSelection?: boolean;
  readonly defaultType?: 'debit' | 'credit';
  readonly allowDebtRepayment?: boolean;
}

export interface AddNewExpenseFormPayload {
  date: string;
  merchant: string;
  budget_id?: string;
  category_id?: string; // resolved from budget for expense/debit
  amount: string;
  principal_amount?: string;
  interest_amount?: string;
  fee_amount?: string;
  account_id: string; // the backend uses account uuid
  debt_account_id?: string;
  note: string;
  type?: 'debit' | 'credit' | 'repay';
}

const initialFormState: AddNewExpenseFormPayload = {
  date: '',
  merchant: '',
  budget_id: '',
  category_id: '',
  amount: '',
  principal_amount: '',
  interest_amount: '',
  fee_amount: '',
  account_id: '',
  debt_account_id: '',
  note: '',
};

const parseAmountInput = (value?: string): number => {
  if (!value || value.trim() === '') return 0;
  const parsed = Number.parseFloat(value);
  return Number.isFinite(parsed) ? parsed : Number.NaN;
};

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

export const AddNewExpenseModal: React.FC<AddNewExpenseModalProps> = ({
  isOpen,
  onClose,
  onSave,
  title,
  submitLabel,
  allowTypeSelection = false,
  defaultType = 'debit',
  allowDebtRepayment = false,
}) => {
  const { t, formatCurrency } = useI18n();
  const resolvedTitle = title ?? t('transactions.modal.addTitle');
  const resolvedSubmitLabel = submitLabel ?? t('transactions.modal.save');
  const [form, setForm] = useState<AddNewExpenseFormPayload>(initialFormState);
  const [transactionType, setTransactionType] = useState<'debit' | 'credit' | 'repay'>(defaultType);
  const [errorStr, setErrorStr] = useState('');

  const budgetQueryParams = useMemo(() => ({ scope: 'current' as const }), []);
  const { budgets, isLoading: isLoadingBudgets } = useBudgets(budgetQueryParams);
  const { accounts, isLoadingAccounts } = useAccounts();
  const createMutation = useCreateTransaction();
  const repayMutation = useRepayDebt();
  const requiresBudget = transactionType === 'debit';
  const isDebtRepayment = transactionType === 'repay';

  const debtAccounts = useMemo(() => accounts.filter((a) => isDebtAccountType(a.account_type)), [accounts]);
  const sourceAccounts = useMemo(() => accounts.filter((a) => !isDebtAccountType(a.account_type)), [accounts]);
  const selectedSourceAccount = useMemo(
    () => sourceAccounts.find((account) => account.id === form.account_id),
    [form.account_id, sourceAccounts],
  );
  const selectedDebtAccount = useMemo(
    () => debtAccounts.find((account) => account.id === form.debt_account_id),
    [debtAccounts, form.debt_account_id],
  );
  const totalRepaymentAmount = useMemo(() => {
    const principalAmount = parseAmountInput(form.principal_amount);
    const interestAmount = parseAmountInput(form.interest_amount);
    const feeAmount = parseAmountInput(form.fee_amount);
    return [principalAmount, interestAmount, feeAmount].reduce(
      (sum, amount) => (Number.isFinite(amount) && amount > 0 ? sum + amount : sum),
      0,
    );
  }, [form.fee_amount, form.interest_amount, form.principal_amount]);

  const selectedBudget = useMemo(
    () => budgets.find((item) => item.id === form.budget_id),
    [budgets, form.budget_id]
  );

  const resolveBudgetCategoryId = useCallback((budget?: Budget): string | undefined => {
    if (!budget) return undefined;
    if (typeof budget.category === 'string') {
      return budget.category;
    }
    if (budget.category?.id) {
      return budget.category.id;
    }
    return undefined;
  }, []);

  const handleSubmit = useCallback(
    (e: React.FormEvent) => {
      e.preventDefault();
      setErrorStr('');

      if (!form.account_id) {
        setErrorStr(t('transactions.modal.error.accountRequired'));
        return;
      }

      if (isDebtRepayment) {
        const principalAmount = parseAmountInput(form.principal_amount);
        const interestAmount = parseAmountInput(form.interest_amount);
        const feeAmount = parseAmountInput(form.fee_amount);

        if (!form.debt_account_id) {
          setErrorStr(t('transactions.modal.error.debtAccountRequired'));
          return;
        }
        if (
          !Number.isFinite(principalAmount)
          || !Number.isFinite(interestAmount)
          || !Number.isFinite(feeAmount)
          || principalAmount < 0
          || interestAmount < 0
          || feeAmount < 0
        ) {
          setErrorStr(t('accounts.repay.error.invalidAmount'));
          return;
        }
        if (principalAmount <= 0 && interestAmount <= 0 && feeAmount <= 0) {
          setErrorStr(t('accounts.repay.error.invalidBreakdown'));
          return;
        }

        repayMutation.mutate(
          {
            source_account_id: form.account_id,
            debt_account_id: form.debt_account_id,
            principal_amount: principalAmount,
            interest_amount: interestAmount,
            fee_amount: feeAmount,
            date: form.date,
            note: form.note,
          },
          {
            onSuccess: () => {
              onSave?.({
                ...form,
                amount: totalRepaymentAmount.toString(),
                type: 'repay',
              });
              setForm(initialFormState);
              setTransactionType(defaultType);
              onClose();
            },
            onError: (error: unknown) => {
              setErrorStr(getErrorMessage(error) || t('accounts.repay.error.failed'));
            },
          },
        );
        return;
      }

      const parsedAmount = parseFloat(form.amount);
      if (Number.isNaN(parsedAmount) || parsedAmount <= 0) {
        setErrorStr(t('transactions.modal.error.amountInvalid'));
        return;
      }

      const resolvedCategoryId = resolveBudgetCategoryId(selectedBudget);
      if (requiresBudget && (!form.budget_id || !resolvedCategoryId)) {
        setErrorStr(t('transactions.modal.error.budgetRequired'));
        return;
      }

      createMutation.mutate({
        amount: parsedAmount,
        date: form.date,
        description: form.note || (transactionType === 'credit' ? t('transactions.filters.type.income') : t('transactions.filters.type.expense')),
        merchant_name: form.merchant,
        type: transactionType,
        ...(resolvedCategoryId ? { category_id: resolvedCategoryId } : {}),
        account_id: form.account_id,
      }, {
        onSuccess: () => {
          onSave?.({ ...form, category_id: resolvedCategoryId || '', type: transactionType });
          setForm(initialFormState);
          setTransactionType(defaultType);
          onClose();
        },
        onError: (error: unknown) => {
          setErrorStr(getErrorMessage(error) || t('transactions.modal.error.saveFailed'));
        }
      });
    },
    [
      form,
      onSave,
      onClose,
      createMutation,
      repayMutation,
      t,
      transactionType,
      defaultType,
      requiresBudget,
      selectedBudget,
      totalRepaymentAmount,
      resolveBudgetCategoryId,
      isDebtRepayment,
    ]
  );

  const handleCancel = useCallback(() => {
    setForm(initialFormState);
    setTransactionType(defaultType);
    setErrorStr('');
    onClose();
  }, [onClose, defaultType]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 backdrop-blur-sm bg-black/40"
      role="dialog"
      aria-modal="true"
      aria-labelledby="add-expense-modal-title"
    >
      <div className="bg-white dark:bg-slate-900 w-full max-w-lg rounded-2xl shadow-2xl overflow-hidden flex flex-col">
        <div className="flex items-center justify-between p-6 border-b border-slate-100 dark:border-slate-800">
          <h2
            id="add-expense-modal-title"
            className="text-xl font-bold text-slate-900 dark:text-white"
          >
            {resolvedTitle}
          </h2>
          <button
            type="button"
            onClick={handleCancel}
            disabled={createMutation.isPending}
            className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors disabled:opacity-50"
            aria-label={t('transactions.modal.close')}
          >
            <span className="material-symbols-outlined">close</span>
          </button>
        </div>

        {errorStr && (
          <div className="mx-8 mt-6 p-4 bg-red-50 text-red-600 rounded-lg text-sm font-medium border border-red-100">
            {errorStr}
          </div>
        )}

        <form
          id="add-new-expense-form"
          onSubmit={handleSubmit}
          className="p-8 space-y-5 overflow-y-auto"
        >
          {isDebtRepayment ? (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-sm font-semibold text-slate-700 dark:text-slate-300">
                    {t('transactions.modal.date')} <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="date"
                    required
                    value={form.date}
                    onChange={(e) => setForm((p: AddNewExpenseFormPayload) => ({ ...p, date: e.target.value }))}
                    className="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-sm focus:ring-2 focus:ring-primary focus:border-primary"
                  />
                </div>
                <div className="rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/70 px-4 py-3">
                  <div className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    {t('accounts.repay.total')}
                  </div>
                  <div className="mt-2 text-lg font-bold text-slate-900 dark:text-white">
                    {formatCurrency(totalRepaymentAmount, selectedSourceAccount?.currency || selectedDebtAccount?.currency)}
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="space-y-1.5">
                  <label className="text-sm font-semibold text-slate-700 dark:text-slate-300">
                    {t('accounts.repay.principal')} <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    placeholder={t('transactions.modal.amountPlaceholder')}
                    value={form.principal_amount || ''}
                    onChange={(e) =>
                      setForm((p: AddNewExpenseFormPayload) => ({ ...p, principal_amount: e.target.value }))
                    }
                    className="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-sm focus:ring-2 focus:ring-primary focus:border-primary"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-sm font-semibold text-slate-700 dark:text-slate-300">
                    {t('accounts.repay.interest')}
                  </label>
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    placeholder="0"
                    value={form.interest_amount || ''}
                    onChange={(e) =>
                      setForm((p: AddNewExpenseFormPayload) => ({ ...p, interest_amount: e.target.value }))
                    }
                    className="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-sm focus:ring-2 focus:ring-primary focus:border-primary"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-sm font-semibold text-slate-700 dark:text-slate-300">
                    {t('accounts.repay.fee')}
                  </label>
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    placeholder="0"
                    value={form.fee_amount || ''}
                    onChange={(e) =>
                      setForm((p: AddNewExpenseFormPayload) => ({ ...p, fee_amount: e.target.value }))
                    }
                    className="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-sm focus:ring-2 focus:ring-primary focus:border-primary"
                  />
                </div>
              </div>
            </>
          ) : (
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-sm font-semibold text-slate-700 dark:text-slate-300">
                  {t('transactions.modal.date')} <span className="text-red-500">*</span>
                </label>
                <input
                  type="date"
                  required
                  value={form.date}
                  onChange={(e) => setForm((p: AddNewExpenseFormPayload) => ({ ...p, date: e.target.value }))}
                  className="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-sm focus:ring-2 focus:ring-primary focus:border-primary"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-sm font-semibold text-slate-700 dark:text-slate-300">
                  {t('transactions.modal.amount')} <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <input
                    type="number"
                    required
                    step="0.01"
                    placeholder={t('transactions.modal.amountPlaceholder')}
                    value={form.amount}
                    onChange={(e) =>
                      setForm((p: AddNewExpenseFormPayload) => ({ ...p, amount: e.target.value }))
                    }
                    className="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-sm focus:ring-2 focus:ring-primary focus:border-primary"
                  />
                </div>
              </div>
            </div>
          )}

          {allowTypeSelection && (
            <div className="space-y-1.5">
              <label className="text-sm font-semibold text-slate-700 dark:text-slate-300">
                {t('transactions.modal.type')} <span className="text-red-500">*</span>
              </label>
              <div className={`grid gap-3 ${allowDebtRepayment ? 'grid-cols-3' : 'grid-cols-2'}`}>
                <button
                  type="button"
                  onClick={() => setTransactionType('debit')}
                  className={`flex items-center justify-center gap-2 py-2.5 rounded-lg border text-sm font-semibold transition-all ${
                    transactionType === 'debit'
                      ? 'bg-slate-900 border-slate-900 text-white dark:bg-white dark:border-white dark:text-slate-900'
                      : 'bg-white border-slate-200 text-slate-600 dark:bg-slate-800 dark:border-slate-700 dark:text-slate-300'
                  }`}
                >
                  <span className="material-symbols-outlined text-[18px]">south_east</span>
                  {t('transactions.filters.type.expense')}
                </button>
                <button
                  type="button"
                  onClick={() => setTransactionType('credit')}
                  className={`flex items-center justify-center gap-2 py-2.5 rounded-lg border text-sm font-semibold transition-all ${
                    transactionType === 'credit'
                      ? 'bg-emerald-600 border-emerald-600 text-white dark:bg-emerald-500 dark:border-emerald-500'
                      : 'bg-white border-slate-200 text-slate-600 dark:bg-slate-800 dark:border-slate-700 dark:text-slate-300'
                  }`}
                >
                  <span className="material-symbols-outlined text-[18px]">north_east</span>
                  {t('transactions.filters.type.income')}
                </button>
                {allowDebtRepayment && (
                  <button
                    type="button"
                    onClick={() => setTransactionType('repay')}
                    className={`flex items-center justify-center gap-2 py-2.5 rounded-lg border text-sm font-semibold transition-all ${
                      transactionType === 'repay'
                        ? 'bg-blue-600 border-blue-600 text-white dark:bg-blue-500 dark:border-blue-500'
                        : 'bg-white border-slate-200 text-slate-600 dark:bg-slate-800 dark:border-slate-700 dark:text-slate-300'
                    }`}
                  >
                    <span className="material-symbols-outlined text-[18px]">credit_card</span>
                    {t('transactions.modal.type.repay')}
                  </button>
                )}
              </div>
            </div>
          )}

          <div className="space-y-1.5">
            <label className="text-sm font-semibold text-slate-700 dark:text-slate-300">
              {t('transactions.modal.merchantDescription')} {!isDebtRepayment ? <span className="text-red-500">*</span> : null}
            </label>
            <input
              type="text"
              required={!isDebtRepayment}
              placeholder={t('transactions.modal.merchantPlaceholder')}
              value={isDebtRepayment ? t('transactions.modal.type.repay') : form.merchant}
              onChange={(e) =>
                setForm((p: AddNewExpenseFormPayload) => ({ ...p, merchant: e.target.value }))
              }
              className="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-sm focus:ring-2 focus:ring-primary focus:border-primary"
              disabled={isDebtRepayment}
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="text-sm font-semibold text-slate-700 dark:text-slate-300">
                {t('transactions.modal.budget')} {requiresBudget ? <span className="text-red-500">*</span> : null}
              </label>
              <select
                required={requiresBudget}
                value={form.budget_id || ''}
                onChange={(e) =>
                  setForm((p: AddNewExpenseFormPayload) => ({ ...p, budget_id: e.target.value }))
                }
                className="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-sm focus:ring-2 focus:ring-primary focus:border-primary appearance-none disabled:opacity-50"
                disabled={!requiresBudget || isDebtRepayment || isLoadingBudgets || createMutation.isPending || repayMutation.isPending}
              >
                <option value="">
                  {requiresBudget
                    ? t('transactions.modal.selectBudget')
                    : isDebtRepayment
                      ? t('transactions.modal.notRequiredForRepayment')
                      : t('transactions.modal.notRequiredForIncome')}
                </option>
                {budgets.map((opt) => (
                  <option key={opt.id} value={opt.id}>
                    {opt.name} {opt.category_name ? `• ${opt.category_name}` : ''}
                  </option>
                ))}
              </select>
            </div>
            <div className="space-y-1.5">
              <label className="text-sm font-semibold text-slate-700 dark:text-slate-300">
                {transactionType === 'credit' ? t('transactions.modal.accountReceive') : t('transactions.modal.accountPayFrom')} <span className="text-red-500">*</span>
              </label>
              <select
                required
                value={form.account_id}
                onChange={(e) =>
                  setForm((p: AddNewExpenseFormPayload) => ({ ...p, account_id: e.target.value }))
                }
                className="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-sm focus:ring-2 focus:ring-primary focus:border-primary appearance-none disabled:opacity-50"
                disabled={isLoadingAccounts || createMutation.isPending || repayMutation.isPending}
              >
                <option value="">
                  {transactionType === 'credit' ? t('transactions.modal.selectReceivingAccount') : t('transactions.modal.selectFundingAccount')}
                </option>
                {(isDebtRepayment ? sourceAccounts : accounts).map((opt) => (
                  <option key={opt.id} value={opt.id}>
                    {opt.institution_name} (...{opt.mask || opt.last4 || '----'})
                  </option>
                ))}
              </select>
            </div>
          </div>

          {isDebtRepayment && (
            <div className="space-y-1.5">
              <label className="text-sm font-semibold text-slate-700 dark:text-slate-300">
                {t('transactions.modal.debtAccount')} <span className="text-red-500">*</span>
              </label>
              <select
                required
                value={form.debt_account_id || ''}
                onChange={(e) =>
                  setForm((p: AddNewExpenseFormPayload) => ({ ...p, debt_account_id: e.target.value }))
                }
                className="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-sm focus:ring-2 focus:ring-primary focus:border-primary appearance-none disabled:opacity-50"
                disabled={isLoadingAccounts || repayMutation.isPending}
              >
                <option value="">{t('transactions.modal.selectDebtAccount')}</option>
                {debtAccounts.map((opt) => (
                  <option key={opt.id} value={opt.id}>
                    {opt.institution_name} (...{opt.mask || opt.last4 || '----'})
                  </option>
                ))}
              </select>
            </div>
          )}

          <div className="space-y-1.5">
            <label className="text-sm font-semibold text-slate-700 dark:text-slate-300">
              {t('transactions.modal.noteOptional')}
            </label>
            <textarea
              placeholder={t('transactions.modal.notePlaceholder')}
              rows={2}
              value={form.note}
              onChange={(e) => setForm((p: AddNewExpenseFormPayload) => ({ ...p, note: e.target.value }))}
              className="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-sm focus:ring-2 focus:ring-primary focus:border-primary resize-none"
            />
          </div>
        </form>

        <div className="flex items-center justify-end gap-3 p-6 bg-slate-50 dark:bg-slate-800/50 border-t border-slate-100 dark:border-slate-800">
          <button
            type="button"
            onClick={handleCancel}
            disabled={createMutation.isPending || repayMutation.isPending}
            className="px-6 py-2.5 border border-slate-300 dark:border-slate-600 text-slate-700 dark:text-slate-300 font-semibold rounded-lg hover:bg-white dark:hover:bg-slate-800 transition-colors disabled:opacity-50"
          >
            {t('transactions.modal.cancel')}
          </button>
          <button
            type="submit"
            form="add-new-expense-form"
            disabled={createMutation.isPending || repayMutation.isPending}
            className="px-6 py-2.5 bg-primary text-white font-bold rounded-lg hover:bg-primary/90 shadow-lg shadow-primary/20 transition-all flex items-center justify-center gap-2 disabled:opacity-75"
          >
            {(createMutation.isPending || repayMutation.isPending) ? (
              <>
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                {t('transactions.modal.saving')}
              </>
            ) : (
              resolvedSubmitLabel
            )}
          </button>
        </div>
      </div>
    </div>
  );
};
