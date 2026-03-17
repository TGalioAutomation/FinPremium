import React, { useState } from 'react';
import { BudgetRow } from '../components/BudgetRow';
import { SavingsGoalCard } from '../components/SavingsGoalCard';
import { BudgetSummary } from '../components/BudgetSummary';
import { useBudgets, useDeleteBudget, useSavingsGoals } from '../hooks/api/useBudgets';
import { AddBudgetModal } from '../components/AddBudgetModal';
import { AddGoalModal } from '../components/AddGoalModal';
import { ContributeGoalModal } from '../components/ContributeGoalModal';
import { useI18n } from '../contexts/I18nContext';
import type { Budget } from '../services/api/budgetService';
import { isDebtLabel } from '../lib/accounts';

const BudgetPage: React.FC = () => {
    const { t, formatCurrency, formatDate } = useI18n();
    const [budgetScope, setBudgetScope] = useState<'current' | 'previous'>('current');
    const {
        budgets,
        isLoading: isBudgetsLoading,
        isError: isBudgetsError,
        error: budgetsError,
    } = useBudgets({ scope: budgetScope });
    const {
        savingsGoals,
        isLoading: isGoalsLoading,
        isError: isGoalsError,
        error: goalsError,
    } = useSavingsGoals();
    const [isBudgetModalOpen, setIsBudgetModalOpen] = useState(false);
    const [isGoalModalOpen, setIsGoalModalOpen] = useState(false);
    const [selectedBudget, setSelectedBudget] = useState<Budget | null>(null);
    const [selectedGoalForContribution, setSelectedGoalForContribution] = useState<{
        id: string;
        name: string;
        savingsAccountId?: string | null;
    } | null>(null);
    const deleteBudgetMutation = useDeleteBudget();

    // Default generic array of colors for budgets
    const budgetColors = [
        { bg: 'bg-emerald-100', bgDark: 'dark:bg-emerald-900/30', fill: 'bg-emerald-500', text: 'text-emerald-600' },
        { bg: 'bg-blue-100', bgDark: 'dark:bg-blue-900/30', fill: 'bg-blue-500', text: 'text-blue-600' },
        { bg: 'bg-purple-100', bgDark: 'dark:bg-purple-900/30', fill: 'bg-purple-500', text: 'text-purple-600' },
        { bg: 'bg-orange-100', bgDark: 'dark:bg-orange-900/30', fill: 'bg-orange-500', text: 'text-orange-600' },
    ];

    // Default colors for savings goals
    const goalColors = [
        { fill: 'bg-indigo-500', statusBg: 'bg-indigo-50 dark:bg-indigo-900/30', statusText: 'text-indigo-600 dark:text-indigo-400' },
        { fill: 'bg-rose-500', statusBg: 'bg-rose-50 dark:bg-rose-900/30', statusText: 'text-rose-600 dark:text-rose-400' },
    ];
    const visibleBudgets = budgets.filter((row) => !isDebtLabel(row.category_name || row.name));

    const handleOpenCreateBudget = () => {
        setSelectedBudget(null);
        setIsBudgetModalOpen(true);
    };

    const handleOpenEditBudget = (budget: Budget) => {
        setSelectedBudget(budget);
        setIsBudgetModalOpen(true);
    };

    const handleDeleteBudget = (budget: Budget) => {
        const budgetLabel = budget.category_name || budget.name || t('budget.category.uncategorized');
        if (!window.confirm(t('budget.delete.confirm', { name: budgetLabel }))) {
            return;
        }

        deleteBudgetMutation.mutate(budget.id);
    };

    return (
        <main className="flex-1 overflow-y-auto p-4 sm:p-8">
            <div className="max-w-7xl mx-auto pb-8">
                {/* Title and Actions */}
                <div className="flex flex-col sm:flex-row justify-between sm:items-start gap-4 mb-8">
                    <div>
                        <h1 className="text-[26px] font-bold text-slate-900 dark:text-white leading-tight">{t('budget.title')}</h1>
                        <p className="text-slate-500 text-sm mt-1">{t('budget.subtitle')}</p>
                    </div>
                    <div className="flex flex-col sm:flex-row gap-3">
                        <button
                            onClick={handleOpenCreateBudget}
                            className="px-4 py-2 border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 rounded-lg text-sm font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-50 transition-colors flex items-center justify-center gap-2 cursor-pointer shadow-sm"
                        >
                            <span className="material-symbols-outlined text-lg">add</span> {t('budget.addCategory')}
                        </button>
                        <button
                            onClick={() => setIsGoalModalOpen(true)}
                            className="px-4 py-2 bg-primary text-white rounded-lg text-sm font-semibold hover:bg-blue-700 transition-colors flex items-center justify-center gap-2 cursor-pointer shadow-sm"
                        >
                            <span className="material-symbols-outlined text-lg">stars</span> {t('budget.setNewGoal')}
                        </button>
                    </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                    {/* Main Content Area */}
                    <div className="col-span-1 lg:col-span-8 space-y-6">

                        {/* Monthly Budget Overview */}
                        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg p-6 shadow-sm">
                            <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4 mb-6">
                                <h2 className="text-lg font-bold">{t('budget.monthlyOverview')}</h2>
                                <select
                                    value={budgetScope}
                                    onChange={(e) => setBudgetScope(e.target.value as 'current' | 'previous')}
                                    className="text-sm border-slate-200 dark:border-slate-700 rounded-lg bg-slate-50 dark:bg-slate-800 py-1.5 px-3 focus:ring-primary focus:border-primary text-slate-900 dark:text-white w-full sm:w-auto"
                                >
                                    <option value="current">{t('budget.scope.current')}</option>
                                    <option value="previous">{t('budget.scope.previous')}</option>
                                </select>
                            </div>

                            <div className="space-y-6">
                                {isBudgetsLoading ? (
                                    <div className="flex justify-center py-6">
                                        <div className="w-8 h-8 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin"></div>
                                    </div>
                                ) : isBudgetsError ? (
                                    <div className="text-center text-red-500 py-4 text-sm">
                                        {(budgetsError as Error)?.message || t('budget.error.loadBudgets')}
                                    </div>
                                ) : visibleBudgets.length === 0 ? (
                                    <div className="text-center text-slate-500 py-4">{t('budget.empty.noBudgets')}</div>
                                ) : (
                                    visibleBudgets.map((row, idx) => (
                                        <BudgetRow
                                            key={row.id}
                                            name={row.category_name || t('budget.category.uncategorized')}
                                            subtitle={t('budget.row.dateRange', {
                                                start: formatDate(row.start_date, { month: 'short', day: 'numeric' }),
                                                end: formatDate(row.end_date, { month: 'short', day: 'numeric' }),
                                            })}
                                            secondaryLabel={t('budget.row.remaining', {
                                                amount: formatCurrency(
                                                    Math.max(
                                                        Number(row.remaining ?? (Number(row.amount || 0) - Number(row.spent || 0))),
                                                        0,
                                                    ),
                                                ),
                                            })}
                                            spent={formatCurrency(row.spent || 0)}
                                            total={formatCurrency(row.amount || 0)}
                                            fill={Math.min(row.progress_percent || 0, 100)}
                                            icon="receipt_long" // Fallback icon
                                            actions={
                                                <div className="flex items-center gap-2">
                                                    <button
                                                        type="button"
                                                        onClick={() => handleOpenEditBudget(row)}
                                                        className="inline-flex items-center gap-1 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-1.5 text-xs font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
                                                    >
                                                        <span className="material-symbols-outlined text-[16px]">edit</span>
                                                        {t('budget.actions.edit')}
                                                    </button>
                                                    <button
                                                        type="button"
                                                        onClick={() => handleDeleteBudget(row)}
                                                        disabled={deleteBudgetMutation.isPending}
                                                        className="inline-flex items-center gap-1 rounded-lg border border-rose-200 dark:border-rose-900/60 bg-rose-50 dark:bg-rose-950/30 px-2.5 py-1.5 text-xs font-semibold text-rose-600 dark:text-rose-300 hover:bg-rose-100 dark:hover:bg-rose-950/50 transition-colors disabled:opacity-50"
                                                    >
                                                        <span className="material-symbols-outlined text-[16px]">delete</span>
                                                        {deleteBudgetMutation.isPending ? t('budget.actions.deleting') : t('budget.actions.delete')}
                                                    </button>
                                                </div>
                                            }
                                            colors={budgetColors[idx % budgetColors.length]}
                                        />
                                    ))
                                )}
                            </div>
                        </div>

                        {/* Savings Goals Card */}
                        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg p-6 shadow-sm">
                            <h2 className="text-lg font-bold mb-6">{t('budget.savingsGoals')}</h2>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                {isGoalsLoading ? (
                                    <div className="col-span-1 md:col-span-2 flex justify-center py-6">
                                        <div className="w-8 h-8 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin"></div>
                                    </div>
                                ) : isGoalsError ? (
                                    <div className="col-span-1 md:col-span-2 text-center text-red-500 py-4 text-sm">
                                        {(goalsError as Error)?.message || t('budget.error.loadGoals')}
                                    </div>
                                ) : savingsGoals.length === 0 ? (
                                    <div className="col-span-1 md:col-span-2 text-center text-slate-500 py-4">{t('budget.empty.noGoals')}</div>
                                ) : (
                                    savingsGoals.map((goal, idx) => (
                                        <SavingsGoalCard
                                            id={goal.id}
                                            key={goal.id}
                                            name={goal.name}
                                            saved={formatCurrency(goal.current_amount || 0)}
                                            target={formatCurrency(goal.target_amount || 0)}
                                            fill={Math.min(goal.progress_percent || 0, 100)}
                                            status={goal.status === 'completed' ? t('budget.goalStatus.completed') : t('budget.goalStatus.onTrack')}
                                            savingsAccountName={goal.savings_account_name}
                                            onAddFunds={() => setSelectedGoalForContribution({
                                                id: goal.id,
                                                name: goal.name,
                                                savingsAccountId: goal.savings_account,
                                            })}
                                            colors={goalColors[idx % goalColors.length]}
                                        />
                                    ))
                                )}
                            </div>
                        </div>

                    </div>

                    {/* Right Column: Budget Summary */}
                    <div className="col-span-1 lg:col-span-4 space-y-6">
                        <BudgetSummary
                            budgets={visibleBudgets}
                            isLoading={isBudgetsLoading}
                            errorMessage={isBudgetsError ? (budgetsError as Error)?.message : null}
                        />
                    </div>
                </div>

            </div>

            <AddBudgetModal
                key={`${selectedBudget?.id || 'new'}-${isBudgetModalOpen ? 'open' : 'closed'}`}
                isOpen={isBudgetModalOpen}
                onClose={() => {
                    setIsBudgetModalOpen(false);
                    setSelectedBudget(null);
                }}
                budget={selectedBudget}
            />
            <AddGoalModal
                isOpen={isGoalModalOpen}
                onClose={() => setIsGoalModalOpen(false)}
            />
            <ContributeGoalModal
                isOpen={Boolean(selectedGoalForContribution)}
                goalId={selectedGoalForContribution?.id || null}
                goalName={selectedGoalForContribution?.name}
                destinationAccountId={selectedGoalForContribution?.savingsAccountId || null}
                onClose={() => setSelectedGoalForContribution(null)}
            />
        </main>
    );
};

export default BudgetPage;
