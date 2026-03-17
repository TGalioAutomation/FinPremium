import React, { useState } from 'react';
import type { BankAccount, UpdateAccountPayload } from '../services/api/accountService';
import { useI18n } from '../contexts/I18nContext';
import { isDebtAccountType } from '../lib/accounts';

interface EditAccountModalProps {
    readonly account: BankAccount | null;
    readonly isOpen: boolean;
    readonly isSaving?: boolean;
    readonly onClose: () => void;
    readonly onSave: (payload: UpdateAccountPayload) => void;
}

interface AccountDraft {
    accountId: string;
    accountName: string;
    institutionName: string;
    accountType: 'checking' | 'savings' | 'credit' | 'loan' | 'investment' | 'cash';
    debtAmount: string;
    originalBalance: string;
    interestRate: string;
    minimumPayment: string;
    nextDueDate: string;
    termMonths: string;
    remainingTermMonths: string;
    isPrimary: boolean;
    color: string;
}

const buildDraftFromAccount = (account: BankAccount): AccountDraft => ({
    accountId: account.id,
    accountName: account.account_name || account.name || '',
    institutionName: account.institution_name || '',
    accountType: account.account_type,
    debtAmount: `${Math.abs(Number(account.balance) || 0)}`,
    originalBalance: `${Number(account.original_balance || account.balance || 0)}`,
    interestRate: `${Number(account.interest_rate || 0)}`,
    minimumPayment: `${Number(account.minimum_payment || 0)}`,
    nextDueDate: account.next_due_date || '',
    termMonths: `${Number(account.term_months || 0) || ''}`,
    remainingTermMonths: `${Number(account.remaining_term_months || 0) || ''}`,
    isPrimary: Boolean(account.is_primary),
    color: account.color || '',
});

export const EditAccountModal: React.FC<EditAccountModalProps> = ({
    account,
    isOpen,
    isSaving = false,
    onClose,
    onSave,
}) => {
    const { t } = useI18n();
    const [draft, setDraft] = useState<AccountDraft | null>(null);

    if (!isOpen || !account) return null;

    const resolvedDraft = draft && draft.accountId === account.id
        ? draft
        : buildDraftFromAccount(account);

    const handleClose = () => {
        setDraft(null);
        onClose();
    };

    const handleSubmit: React.FormEventHandler<HTMLFormElement> = (event) => {
        event.preventDefault();
        const parsedDebtAmount = Number.parseFloat(resolvedDraft.debtAmount);
        const parsedOriginalBalance = Number.parseFloat(resolvedDraft.originalBalance);
        const parsedMinimumPayment = Number.parseFloat(resolvedDraft.minimumPayment);
        const parsedTermMonths = Number.parseInt(resolvedDraft.termMonths, 10);
        const parsedRemainingTermMonths = Number.parseInt(resolvedDraft.remainingTermMonths, 10);
        onSave({
            account_name: resolvedDraft.accountName.trim(),
            institution_name: resolvedDraft.institutionName.trim(),
            account_type: resolvedDraft.accountType,
            ...(isDebtAccountType(resolvedDraft.accountType) && Number.isFinite(parsedDebtAmount)
                ? { balance: Math.max(parsedDebtAmount, 0) }
                : {}),
            ...(isDebtAccountType(resolvedDraft.accountType)
                ? { interest_rate: Math.max(Number.parseFloat(resolvedDraft.interestRate) || 0, 0) }
                : {}),
            ...(resolvedDraft.accountType === 'loan' && Number.isFinite(parsedOriginalBalance)
                ? { original_balance: Math.max(parsedOriginalBalance, 0) }
                : {}),
            ...(resolvedDraft.accountType === 'loan' && Number.isFinite(parsedMinimumPayment)
                ? { minimum_payment: Math.max(parsedMinimumPayment, 0) }
                : {}),
            ...(resolvedDraft.accountType === 'loan'
                ? { next_due_date: resolvedDraft.nextDueDate || null }
                : {}),
            ...(resolvedDraft.accountType === 'loan' && Number.isFinite(parsedTermMonths) && parsedTermMonths > 0
                ? { term_months: parsedTermMonths }
                : {}),
            ...(resolvedDraft.accountType === 'loan' && Number.isFinite(parsedRemainingTermMonths) && parsedRemainingTermMonths > 0
                ? { remaining_term_months: parsedRemainingTermMonths }
                : {}),
            is_primary: resolvedDraft.isPrimary,
            color: resolvedDraft.color.trim(),
        });
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
            <div className="w-full max-w-lg rounded-2xl border border-slate-200 bg-white shadow-2xl">
                <div className="flex items-start justify-between px-6 py-5 border-b border-slate-100">
                    <div>
                        <h2 className="text-xl font-bold text-slate-900">{t('accounts.editModal.title')}</h2>
                        <p className="text-sm text-slate-500 mt-1">{t('accounts.editModal.subtitle')}</p>
                    </div>
                    <button
                        type="button"
                        onClick={handleClose}
                        className="text-slate-400 hover:text-slate-600"
                        aria-label={t('accounts.editModal.close')}
                    >
                        <span className="material-symbols-outlined">close</span>
                    </button>
                </div>

                <form className="px-6 py-5 space-y-4" onSubmit={handleSubmit}>
                    <label className="block space-y-1">
                        <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">{t('accounts.editModal.accountNickname')}</span>
                        <input
                            type="text"
                            value={resolvedDraft.accountName}
                            onChange={(event) =>
                                setDraft((prev) => ({
                                    ...(prev && prev.accountId === account.id ? prev : buildDraftFromAccount(account)),
                                    accountName: event.target.value,
                                }))
                            }
                            className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900"
                            required
                        />
                    </label>

                    <label className="block space-y-1">
                        <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">{t('accounts.editModal.institutionName')}</span>
                        <input
                            type="text"
                            value={resolvedDraft.institutionName}
                            onChange={(event) =>
                                setDraft((prev) => ({
                                    ...(prev && prev.accountId === account.id ? prev : buildDraftFromAccount(account)),
                                    institutionName: event.target.value,
                                }))
                            }
                            className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900"
                            required
                        />
                    </label>

                    <label className="block space-y-1">
                        <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">{t('accounts.editModal.accountType')}</span>
                        <select
                            value={resolvedDraft.accountType}
                            onChange={(event) =>
                                setDraft((prev) => ({
                                    ...(prev && prev.accountId === account.id ? prev : buildDraftFromAccount(account)),
                                    accountType: event.target.value as 'checking' | 'savings' | 'credit' | 'loan' | 'investment' | 'cash',
                                }))
                            }
                            className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900"
                        >
                            <option value="checking">{t('accounts.accountType.checking')}</option>
                            <option value="savings">{t('accounts.accountType.savings')}</option>
                            <option value="credit">{t('accounts.accountType.credit')}</option>
                            <option value="loan">{t('accounts.accountType.loan')}</option>
                            <option value="investment">{t('accounts.accountType.investment')}</option>
                            <option value="cash">{t('accounts.accountType.cash')}</option>
                        </select>
                    </label>

                    <label className="block space-y-1">
                        <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">{t('accounts.editModal.cardColor')}</span>
                        <input
                            type="text"
                            value={resolvedDraft.color}
                            onChange={(event) =>
                                setDraft((prev) => ({
                                    ...(prev && prev.accountId === account.id ? prev : buildDraftFromAccount(account)),
                                    color: event.target.value,
                                }))
                            }
                            placeholder={t('accounts.editModal.cardColorPlaceholder')}
                            className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900"
                        />
                    </label>

                    {isDebtAccountType(resolvedDraft.accountType) ? (
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                            <label className="block space-y-1">
                                <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">{t('accounts.editModal.debtAmount')}</span>
                                <input
                                    type="number"
                                    min="0"
                                    step="0.01"
                                    value={resolvedDraft.debtAmount}
                                    onChange={(event) =>
                                        setDraft((prev) => ({
                                            ...(prev && prev.accountId === account.id ? prev : buildDraftFromAccount(account)),
                                            debtAmount: event.target.value,
                                        }))
                                    }
                                    className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900"
                                />
                            </label>
                            <label className="block space-y-1">
                                <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">{t('accounts.editModal.interestRate')}</span>
                                <input
                                    type="number"
                                    min="0"
                                    step="0.01"
                                    value={resolvedDraft.interestRate}
                                    onChange={(event) =>
                                        setDraft((prev) => ({
                                            ...(prev && prev.accountId === account.id ? prev : buildDraftFromAccount(account)),
                                            interestRate: event.target.value,
                                        }))
                                    }
                                    className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900"
                                />
                            </label>
                            {resolvedDraft.accountType === 'loan' ? (
                                <>
                                    <label className="block space-y-1">
                                        <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">{t('accounts.editModal.originalBalance')}</span>
                                        <input
                                            type="number"
                                            min="0"
                                            step="0.01"
                                            value={resolvedDraft.originalBalance}
                                            onChange={(event) =>
                                                setDraft((prev) => ({
                                                    ...(prev && prev.accountId === account.id ? prev : buildDraftFromAccount(account)),
                                                    originalBalance: event.target.value,
                                                }))
                                            }
                                            className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900"
                                        />
                                    </label>
                                    <label className="block space-y-1">
                                        <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">{t('accounts.editModal.minimumPayment')}</span>
                                        <input
                                            type="number"
                                            min="0"
                                            step="0.01"
                                            value={resolvedDraft.minimumPayment}
                                            onChange={(event) =>
                                                setDraft((prev) => ({
                                                    ...(prev && prev.accountId === account.id ? prev : buildDraftFromAccount(account)),
                                                    minimumPayment: event.target.value,
                                                }))
                                            }
                                            className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900"
                                        />
                                    </label>
                                    <label className="block space-y-1">
                                        <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">{t('accounts.editModal.nextDueDate')}</span>
                                        <input
                                            type="date"
                                            value={resolvedDraft.nextDueDate}
                                            onChange={(event) =>
                                                setDraft((prev) => ({
                                                    ...(prev && prev.accountId === account.id ? prev : buildDraftFromAccount(account)),
                                                    nextDueDate: event.target.value,
                                                }))
                                            }
                                            className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900"
                                        />
                                    </label>
                                    <label className="block space-y-1">
                                        <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">{t('accounts.editModal.termMonths')}</span>
                                        <input
                                            type="number"
                                            min="1"
                                            step="1"
                                            value={resolvedDraft.termMonths}
                                            onChange={(event) =>
                                                setDraft((prev) => ({
                                                    ...(prev && prev.accountId === account.id ? prev : buildDraftFromAccount(account)),
                                                    termMonths: event.target.value,
                                                }))
                                            }
                                            className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900"
                                        />
                                    </label>
                                    <label className="block space-y-1 sm:col-span-2">
                                        <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">{t('accounts.editModal.remainingTermMonths')}</span>
                                        <input
                                            type="number"
                                            min="0"
                                            step="1"
                                            value={resolvedDraft.remainingTermMonths}
                                            onChange={(event) =>
                                                setDraft((prev) => ({
                                                    ...(prev && prev.accountId === account.id ? prev : buildDraftFromAccount(account)),
                                                    remainingTermMonths: event.target.value,
                                                }))
                                            }
                                            className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900"
                                        />
                                    </label>
                                </>
                            ) : null}
                        </div>
                    ) : null}

                    <label className="flex items-center gap-2 pt-1">
                        <input
                            type="checkbox"
                            checked={resolvedDraft.isPrimary}
                            onChange={(event) =>
                                setDraft((prev) => ({
                                    ...(prev && prev.accountId === account.id ? prev : buildDraftFromAccount(account)),
                                    isPrimary: event.target.checked,
                                }))
                            }
                            className="size-4 rounded border-slate-300"
                        />
                        <span className="text-sm text-slate-700">{t('accounts.editModal.setPrimary')}</span>
                    </label>

                    <div className="flex items-center justify-end gap-3 pt-4">
                        <button
                            type="button"
                            onClick={handleClose}
                            className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-600 hover:bg-slate-50"
                            disabled={isSaving}
                        >
                            {t('accounts.editModal.cancel')}
                        </button>
                        <button
                            type="submit"
                            className="rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-white hover:bg-primary/90 disabled:opacity-60"
                            disabled={isSaving}
                        >
                            {isSaving ? t('accounts.editModal.saving') : t('accounts.editModal.saveChanges')}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default EditAccountModal;
