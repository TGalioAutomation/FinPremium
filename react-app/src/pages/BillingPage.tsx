import React, { useState } from 'react';
import { NavLink } from 'react-router-dom';
import { usePaymentMethods, useCreatePaymentMethod } from '../hooks/api/useAccounts';
import { useSubscriptionHistory, useSubscriptionOverview } from '../hooks/api/useSettings';
import type { CreatePaymentMethodPayload, PaymentMethodType } from '../services/api/accountService';
import { useI18n } from '../contexts/I18nContext';

interface BillingPageProps {
    readonly className?: string;
}

interface PaymentMethodFormState {
    readonly type: PaymentMethodType;
    readonly display_name: string;
    readonly brand: string;
    readonly last4: string;
    readonly is_default: boolean;
}

const initialFormState: PaymentMethodFormState = {
    type: 'credit_card',
    display_name: '',
    brand: 'Visa',
    last4: '',
    is_default: false,
};

const paymentMethodOptions: ReadonlyArray<{ value: PaymentMethodType; labelKey: string }> = [
    { value: 'credit_card', labelKey: 'billing.paymentMethod.type.creditCard' },
    { value: 'debit_card', labelKey: 'billing.paymentMethod.type.debitCard' },
    { value: 'apple_pay', labelKey: 'billing.paymentMethod.type.applePay' },
    { value: 'google_pay', labelKey: 'billing.paymentMethod.type.googlePay' },
    { value: 'bank_transfer', labelKey: 'billing.paymentMethod.type.bankTransfer' },
    { value: 'cash', labelKey: 'billing.paymentMethod.type.cash' },
    { value: 'other', labelKey: 'billing.paymentMethod.type.other' },
];

const quickLinks = [
    { to: '/upgrade', labelKey: 'billing.quickLinks.changePlan', icon: 'workspace_premium' },
    { to: '/profile', labelKey: 'billing.quickLinks.profile', icon: 'person' },
    { to: '/notifications', labelKey: 'billing.quickLinks.notifications', icon: 'notifications' },
];

const humanizePlan = (value: string | null | undefined) => {
    if (!value) return null;
    return value.charAt(0).toUpperCase() + value.slice(1);
};

const humanizePaymentType = (value: string) => {
    return value.replace(/_/g, ' ').replace(/\b\w/g, (char) => char.toUpperCase());
};

const humanizeEvent = (value: string) => {
    return value.replace(/_/g, ' ').replace(/\b\w/g, (char) => char.toUpperCase());
};

const buildDisplayName = (form: PaymentMethodFormState) => {
    const baseLabel = form.brand.trim() || humanizePaymentType(form.type);
    if (form.last4.trim()) {
        return `${baseLabel} ***${form.last4.trim()}`;
    }
    return form.display_name.trim() || baseLabel;
};

const BillingPage: React.FC<BillingPageProps> = ({ className = '' }) => {
    const { t, formatCurrency, formatDate } = useI18n();
    const { overview, isLoading: isLoadingOverview } = useSubscriptionOverview();
    const { history, isLoading: isLoadingHistory } = useSubscriptionHistory();
    const { paymentMethods, isLoading: isLoadingPaymentMethods } = usePaymentMethods();
    const createPaymentMethod = useCreatePaymentMethod();

    const [form, setForm] = useState<PaymentMethodFormState>(initialFormState);
    const [feedbackMessage, setFeedbackMessage] = useState<string | null>(null);

    const defaultPaymentMethod = overview?.default_payment_method || paymentMethods.find((row) => row.is_default) || null;
    const showCardFields = form.type === 'credit_card' || form.type === 'debit_card';
    const formatBillingDate = (value: string | null | undefined) => (value ? formatDate(value) : t('billing.date.notScheduled'));

    const handleFormChange = <K extends keyof PaymentMethodFormState>(key: K, value: PaymentMethodFormState[K]) => {
        setForm((current) => ({
            ...current,
            [key]: value,
        }));
    };

    const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        setFeedbackMessage(null);

        const payload: CreatePaymentMethodPayload = {
            type: form.type,
            display_name: form.display_name.trim() || buildDisplayName(form),
            brand: showCardFields ? form.brand.trim() : '',
            last4: showCardFields ? form.last4.trim() : '',
            is_default: form.is_default || paymentMethods.length === 0,
        };

        createPaymentMethod.mutate(payload, {
            onSuccess: () => {
                setFeedbackMessage(t('billing.paymentMethod.feedback.saved'));
                setForm({
                    ...initialFormState,
                    is_default: false,
                });
            },
            onError: () => {
                setFeedbackMessage(t('billing.paymentMethod.feedback.saveFailed'));
            },
        });
    };

    return (
        <main className={`flex-1 overflow-y-auto p-4 sm:p-8 ${className}`}>
            <div className="mx-auto max-w-6xl space-y-8 pb-12">
                <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
                    <div>
                        <h1 className="text-[26px] font-bold leading-tight text-slate-900">{t('billing.title')}</h1>
                        <p className="mt-1 text-sm text-slate-500">
                            {t('billing.subtitle')}
                        </p>
                    </div>
                    <div className="flex flex-wrap gap-3">
                        {quickLinks.map((link) => (
                            <NavLink
                                key={link.to}
                                to={link.to}
                                className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-50"
                            >
                                <span className="material-symbols-outlined text-[18px]">{link.icon}</span>
                                {t(link.labelKey)}
                            </NavLink>
                        ))}
                    </div>
                </div>

                <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
                    <div className="space-y-6 xl:col-span-2">
                        <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
                            <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
                                <div>
                                    <h2 className="text-lg font-bold text-slate-900">{t('billing.paymentMethods.title')}</h2>
                                    <p className="mt-1 text-sm text-slate-500">
                                        {t('billing.paymentMethods.subtitle')}
                                    </p>
                                </div>
                                <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-bold uppercase tracking-wide text-slate-600">
                                    {t('billing.paymentMethods.savedCount', { count: paymentMethods.length })}
                                </span>
                            </div>

                            {isLoadingPaymentMethods ? (
                                <div className="flex justify-center py-10">
                                    <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary/25 border-t-primary"></div>
                                </div>
                            ) : (
                                <div className="mt-6 space-y-4">
                                    {defaultPaymentMethod ? (
                                        <div className="rounded-2xl bg-slate-900 p-5 text-white">
                                            <div className="flex items-start justify-between gap-4">
                                                <div>
                                                    <p className="text-xs font-semibold uppercase tracking-[0.3em] text-slate-400">{t('billing.paymentMethods.defaultMethod')}</p>
                                                    <p className="mt-3 text-2xl font-bold">{defaultPaymentMethod.display_name}</p>
                                                    <p className="mt-1 text-sm text-slate-300">
                                                        {humanizePaymentType(defaultPaymentMethod.type)}
                                                        {defaultPaymentMethod.brand ? ` • ${defaultPaymentMethod.brand}` : ''}
                                                    </p>
                                                </div>
                                                <span className="rounded-full bg-white/10 px-3 py-1 text-[11px] font-bold uppercase tracking-wide text-emerald-300">
                                                    {overview?.autopay_enabled ? t('billing.paymentMethods.autopayOn') : t('billing.paymentMethods.manual')}
                                                </span>
                                            </div>
                                            <div className="mt-6 flex items-center justify-between text-sm text-slate-300">
                                                <span>{t('billing.paymentMethods.added', { date: formatBillingDate(defaultPaymentMethod.created_at) })}</span>
                                                <span>
                                                    {defaultPaymentMethod.last4 ? `•••• ${defaultPaymentMethod.last4}` : t('billing.paymentMethods.storedDigitally')}
                                                </span>
                                            </div>
                                        </div>
                                    ) : (
                                        <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50 p-5 text-sm text-slate-600">
                                            {t('billing.paymentMethods.empty')}
                                        </div>
                                    )}

                                    {paymentMethods.length > 1 && (
                                        <div className="space-y-3">
                                            {paymentMethods
                                                .filter((row) => row.id !== defaultPaymentMethod?.id)
                                                .map((row) => (
                                                    <div key={row.id} className="flex items-center justify-between rounded-xl border border-slate-200 px-4 py-3">
                                                        <div>
                                                            <p className="font-semibold text-slate-900">{row.display_name}</p>
                                                            <p className="text-sm text-slate-500">
                                                                {humanizePaymentType(row.type)}
                                                                {row.brand ? ` • ${row.brand}` : ''}
                                                            </p>
                                                        </div>
                                                        <span className="text-xs font-semibold uppercase tracking-wide text-slate-400">
                                                            {t('billing.paymentMethods.added', { date: formatBillingDate(row.created_at) })}
                                                        </span>
                                                    </div>
                                                ))}
                                        </div>
                                    )}

                                    <form className="grid grid-cols-1 gap-4 rounded-xl border border-slate-200 bg-slate-50 p-5 md:grid-cols-2" onSubmit={handleSubmit}>
                                        <div>
                                            <label className="mb-2 block text-sm font-semibold text-slate-700" htmlFor="payment-type">
                                                {t('billing.paymentMethod.form.methodType')}
                                            </label>
                                            <select
                                                id="payment-type"
                                                value={form.type}
                                                onChange={(event) => handleFormChange('type', event.target.value as PaymentMethodType)}
                                                className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-900 focus:border-primary focus:outline-none"
                                            >
                                                {paymentMethodOptions.map((option) => (
                                                    <option key={option.value} value={option.value}>
                                                        {t(option.labelKey)}
                                                    </option>
                                                ))}
                                            </select>
                                        </div>

                                        <div>
                                            <label className="mb-2 block text-sm font-semibold text-slate-700" htmlFor="display-name">
                                                {t('billing.paymentMethod.form.displayName')}
                                            </label>
                                            <input
                                                id="display-name"
                                                type="text"
                                                value={form.display_name}
                                                onChange={(event) => handleFormChange('display_name', event.target.value)}
                                                placeholder={t('billing.paymentMethod.form.displayNamePlaceholder')}
                                                className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-primary focus:outline-none"
                                            />
                                        </div>

                                        {showCardFields && (
                                            <>
                                                <div>
                                                    <label className="mb-2 block text-sm font-semibold text-slate-700" htmlFor="brand">
                                                        {t('billing.paymentMethod.form.brand')}
                                                    </label>
                                                    <input
                                                        id="brand"
                                                        type="text"
                                                        value={form.brand}
                                                        onChange={(event) => handleFormChange('brand', event.target.value)}
                                                        placeholder={t('billing.paymentMethod.form.brandPlaceholder')}
                                                        className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-primary focus:outline-none"
                                                    />
                                                </div>

                                                <div>
                                                    <label className="mb-2 block text-sm font-semibold text-slate-700" htmlFor="last4">
                                                        {t('billing.paymentMethod.form.last4')}
                                                    </label>
                                                    <input
                                                        id="last4"
                                                        type="text"
                                                        inputMode="numeric"
                                                        maxLength={4}
                                                        value={form.last4}
                                                        onChange={(event) => handleFormChange('last4', event.target.value.replace(/\D/g, '').slice(0, 4))}
                                                        placeholder={t('billing.paymentMethod.form.last4Placeholder')}
                                                        className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-primary focus:outline-none"
                                                    />
                                                </div>
                                            </>
                                        )}

                                        <label className="flex items-center gap-3 text-sm text-slate-600 md:col-span-2">
                                            <input
                                                type="checkbox"
                                                checked={form.is_default}
                                            onChange={(event) => handleFormChange('is_default', event.target.checked)}
                                            className="h-4 w-4 rounded border-slate-300 text-primary focus:ring-primary"
                                        />
                                            {t('billing.paymentMethod.form.useAsDefault')}
                                        </label>

                                        <div className="md:col-span-2 flex flex-col gap-3 border-t border-slate-200 pt-4 sm:flex-row sm:items-center sm:justify-between">
                                            <p className="text-sm text-slate-500">
                                                {t('billing.paymentMethod.form.disclaimer')}
                                            </p>
                                            <button
                                                type="submit"
                                                disabled={createPaymentMethod.isPending}
                                                className="inline-flex items-center justify-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-sm font-bold text-white transition-colors hover:bg-primary/90 disabled:cursor-not-allowed disabled:opacity-60"
                                            >
                                                <span className="material-symbols-outlined text-[18px]">add_card</span>
                                                {createPaymentMethod.isPending ? t('billing.paymentMethod.form.saving') : t('billing.paymentMethod.form.addPaymentMethod')}
                                            </button>
                                        </div>

                                        {feedbackMessage && (
                                            <p className={`md:col-span-2 text-sm ${createPaymentMethod.isError ? 'text-rose-600' : 'text-emerald-600'}`}>
                                                {feedbackMessage}
                                            </p>
                                        )}
                                    </form>
                                </div>
                            )}
                        </section>

                        <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
                            <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
                                <div>
                                    <h2 className="text-lg font-bold text-slate-900">{t('billing.history.title')}</h2>
                                    <p className="mt-1 text-sm text-slate-500">
                                        {t('billing.history.subtitle')}
                                    </p>
                                </div>
                                <span className="text-xs font-semibold uppercase tracking-wide text-slate-400">
                                    {t('billing.history.eventCount', { count: history.length })}
                                </span>
                            </div>

                            {isLoadingHistory ? (
                                <div className="flex justify-center py-10">
                                    <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary/25 border-t-primary"></div>
                                </div>
                            ) : history.length > 0 ? (
                                <div className="mt-6 overflow-x-auto">
                                    <table className="min-w-full divide-y divide-slate-200 text-left">
                                        <thead className="bg-slate-50">
                                            <tr>
                                                <th className="px-4 py-3 text-xs font-bold uppercase tracking-wide text-slate-500">{t('billing.history.table.date')}</th>
                                                <th className="px-4 py-3 text-xs font-bold uppercase tracking-wide text-slate-500">{t('billing.history.table.event')}</th>
                                                <th className="px-4 py-3 text-xs font-bold uppercase tracking-wide text-slate-500">{t('billing.history.table.invoiceId')}</th>
                                                <th className="px-4 py-3 text-xs font-bold uppercase tracking-wide text-slate-500">{t('billing.history.table.amount')}</th>
                                                <th className="px-4 py-3 text-xs font-bold uppercase tracking-wide text-slate-500">{t('billing.history.table.status')}</th>
                                                <th className="px-4 py-3 text-xs font-bold uppercase tracking-wide text-slate-500">{t('billing.history.table.action')}</th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-slate-100 bg-white">
                                            {history.map((event) => {
                                                const statusLabel = event.amount_paid
                                                    ? t('billing.history.status.paid')
                                                    : event.event === 'cancelled'
                                                        ? t('billing.history.status.cancelled')
                                                        : t('billing.history.status.tracked');
                                                const statusClass = event.amount_paid
                                                    ? 'bg-emerald-100 text-emerald-700'
                                                    : event.event === 'cancelled'
                                                        ? 'bg-rose-100 text-rose-700'
                                                        : 'bg-slate-100 text-slate-600';

                                                return (
                                                    <tr key={event.id}>
                                                        <td className="px-4 py-4 text-sm text-slate-600">{formatBillingDate(event.created_at)}</td>
                                                        <td className="px-4 py-4">
                                                            <div className="font-semibold text-slate-900">{humanizeEvent(event.event)}</div>
                                                            <div className="text-sm text-slate-500">
                                                                {event.to_plan}
                                                                {event.billing_cycle ? ` • ${humanizePlan(event.billing_cycle) || event.billing_cycle}` : ''}
                                                            </div>
                                                        </td>
                                                        <td className="px-4 py-4 text-sm text-slate-500">{event.payment_ref || t('billing.history.manualUpdate')}</td>
                                                        <td className="px-4 py-4 text-sm font-semibold text-slate-900">
                                                            {formatCurrency(event.amount_paid, event.currency)}
                                                        </td>
                                                        <td className="px-4 py-4">
                                                            <span className={`rounded-full px-2.5 py-1 text-xs font-bold uppercase tracking-wide ${statusClass}`}>
                                                                {statusLabel}
                                                            </span>
                                                        </td>
                                                        <td className="px-4 py-4">
                                                            <button
                                                                type="button"
                                                                disabled={!event.amount_paid}
                                                                className="rounded-lg border border-slate-200 px-3 py-2 text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
                                                            >
                                                                {t('billing.history.downloadReceipt')}
                                                            </button>
                                                        </td>
                                                    </tr>
                                                );
                                            })}
                                        </tbody>
                                    </table>
                                </div>
                            ) : (
                                <div className="mt-6 rounded-xl border border-dashed border-slate-300 bg-slate-50 p-5 text-sm text-slate-600">
                                    {t('billing.history.empty')}
                                </div>
                            )}
                        </section>
                    </div>

                    <div className="space-y-6">
                        <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
                            <div className="flex items-start justify-between gap-4">
                                <div>
                                    <p className="text-xs font-semibold uppercase tracking-[0.3em] text-slate-400">{t('billing.currentPlan.title')}</p>
                                    <h2 className="mt-2 text-2xl font-bold text-slate-900">
                                        {isLoadingOverview ? t('billing.currentPlan.loadingPlan') : overview?.plan_label || t('billing.currentPlan.freeFallback')}
                                    </h2>
                                </div>
                                <span className={`rounded-full px-3 py-1 text-xs font-bold uppercase tracking-wide ${
                                    overview?.current_plan === 'premium'
                                        ? 'bg-emerald-100 text-emerald-700'
                                        : 'bg-slate-100 text-slate-600'
                                }`}>
                                    {overview?.current_plan || t('billing.currentPlan.freeBadge')}
                                </span>
                            </div>

                            <dl className="mt-6 space-y-4">
                                <div className="flex items-center justify-between text-sm">
                                    <dt className="text-slate-500">{t('billing.currentPlan.billingCycle')}</dt>
                                    <dd className="font-semibold text-slate-900">{humanizePlan(overview?.billing_cycle) || t('billing.notConfigured')}</dd>
                                </div>
                                <div className="flex items-center justify-between text-sm">
                                    <dt className="text-slate-500">{t('billing.currentPlan.renewalDate')}</dt>
                                    <dd className="font-semibold text-slate-900">{formatBillingDate(overview?.renews_on)}</dd>
                                </div>
                                <div className="flex items-center justify-between text-sm">
                                    <dt className="text-slate-500">{t('billing.currentPlan.billingEmail')}</dt>
                                    <dd className="font-semibold text-slate-900">{overview?.billing_email || t('common.loading')}</dd>
                                </div>
                                <div className="flex items-center justify-between text-sm">
                                    <dt className="text-slate-500">{t('billing.currentPlan.autopay')}</dt>
                                    <dd className={`font-semibold ${overview?.autopay_enabled ? 'text-emerald-600' : 'text-slate-900'}`}>
                                        {overview?.autopay_enabled ? t('billing.currentPlan.autopayEnabled') : t('billing.currentPlan.autopayNotEnabled')}
                                    </dd>
                                </div>
                            </dl>

                            <NavLink
                                to="/upgrade"
                                className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-sm font-bold text-white transition-colors hover:bg-primary/90"
                            >
                                <span className="material-symbols-outlined text-[18px]">rocket_launch</span>
                                {t('billing.currentPlan.changePlan')}
                            </NavLink>
                        </section>

                        <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
                            <p className="text-xs font-semibold uppercase tracking-[0.3em] text-slate-400">{t('billing.upcomingInvoice.title')}</p>
                            <div className="mt-4 rounded-2xl bg-blue-50 p-4">
                                <div className="flex items-end justify-between gap-4">
                                    <div>
                                        <p className="text-sm font-medium text-slate-500">{t('billing.upcomingInvoice.nextTotal')}</p>
                                        <p className="mt-1 text-3xl font-bold text-slate-900">
                                            {formatCurrency(overview?.upcoming_invoice.total, overview?.upcoming_invoice.currency)}
                                        </p>
                                    </div>
                                    <span className="rounded-full bg-white px-3 py-1 text-xs font-bold uppercase tracking-wide text-primary">
                                        {t('billing.upcomingInvoice.due', { date: formatBillingDate(overview?.upcoming_invoice.due_date) })}
                                    </span>
                                </div>
                            </div>

                            <dl className="mt-5 space-y-3 text-sm">
                                <div className="flex items-center justify-between">
                                    <dt className="text-slate-500">{t('billing.upcomingInvoice.subtotal')}</dt>
                                    <dd className="font-semibold text-slate-900">
                                        {formatCurrency(overview?.upcoming_invoice.subtotal, overview?.upcoming_invoice.currency)}
                                    </dd>
                                </div>
                                <div className="flex items-center justify-between">
                                    <dt className="text-slate-500">{t('billing.upcomingInvoice.tax')}</dt>
                                    <dd className="font-semibold text-slate-900">
                                        {formatCurrency(overview?.upcoming_invoice.tax, overview?.upcoming_invoice.currency)}
                                    </dd>
                                </div>
                                <div className="flex items-center justify-between border-t border-slate-200 pt-3">
                                    <dt className="font-semibold text-slate-700">{t('billing.upcomingInvoice.estimatedTotal')}</dt>
                                    <dd className="text-base font-bold text-slate-900">
                                        {formatCurrency(overview?.upcoming_invoice.total, overview?.upcoming_invoice.currency)}
                                    </dd>
                                </div>
                            </dl>
                        </section>

                        <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
                            <p className="text-xs font-semibold uppercase tracking-[0.3em] text-slate-400">{t('billing.help.title')}</p>
                            <div className="mt-5 space-y-4 text-sm text-slate-600">
                                <div className="rounded-xl bg-emerald-50 p-4">
                                    <p className="font-semibold text-emerald-700">{t('billing.help.securePaymentsTitle')}</p>
                                    <p className="mt-1">{t('billing.help.securePaymentsBody')}</p>
                                </div>
                                <div className="rounded-xl bg-slate-50 p-4">
                                    <p className="font-semibold text-slate-900">{t('billing.help.needHelpTitle')}</p>
                                    <p className="mt-1">{t('billing.help.needHelpBody')}</p>
                                    <a href="mailto:support@finpremium.app" className="mt-3 inline-flex items-center gap-2 font-semibold text-primary hover:underline">
                                        <span className="material-symbols-outlined text-[18px]">mail</span>
                                        support@finpremium.app
                                    </a>
                                </div>
                                <div className="rounded-xl border border-dashed border-slate-300 p-4">
                                    {t('billing.help.refundsBody')}
                                </div>
                            </div>
                        </section>
                    </div>
                </div>
            </div>
        </main>
    );
};

export default BillingPage;
