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

const paymentMethodOptions: ReadonlyArray<{ value: PaymentMethodType; label: string }> = [
    { value: 'credit_card', label: 'Credit Card' },
    { value: 'debit_card', label: 'Debit Card' },
    { value: 'apple_pay', label: 'Apple Pay' },
    { value: 'google_pay', label: 'Google Pay' },
    { value: 'bank_transfer', label: 'Bank Transfer' },
    { value: 'cash', label: 'Cash' },
    { value: 'other', label: 'Other' },
];

const quickLinks = [
    { to: '/upgrade', label: 'Change Plan', icon: 'workspace_premium' },
    { to: '/profile', label: 'Profile', icon: 'person' },
    { to: '/notifications', label: 'Notifications', icon: 'notifications' },
];

const humanizePlan = (value: string | null | undefined) => {
    if (!value) return 'Not configured';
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
    const { formatCurrency, formatDate } = useI18n();
    const { overview, isLoading: isLoadingOverview } = useSubscriptionOverview();
    const { history, isLoading: isLoadingHistory } = useSubscriptionHistory();
    const { paymentMethods, isLoading: isLoadingPaymentMethods } = usePaymentMethods();
    const createPaymentMethod = useCreatePaymentMethod();

    const [form, setForm] = useState<PaymentMethodFormState>(initialFormState);
    const [feedbackMessage, setFeedbackMessage] = useState<string | null>(null);

    const defaultPaymentMethod = overview?.default_payment_method || paymentMethods.find((row) => row.is_default) || null;
    const showCardFields = form.type === 'credit_card' || form.type === 'debit_card';
    const formatBillingDate = (value: string | null | undefined) => (value ? formatDate(value) : 'Not scheduled');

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
                setFeedbackMessage('Payment method saved for future billing runs.');
                setForm({
                    ...initialFormState,
                    is_default: false,
                });
            },
            onError: () => {
                setFeedbackMessage('Could not save this payment method. Please check the form and try again.');
            },
        });
    };

    return (
        <main className={`flex-1 overflow-y-auto p-4 sm:p-8 ${className}`}>
            <div className="mx-auto max-w-6xl space-y-8 pb-12">
                <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
                    <div>
                        <h1 className="text-[26px] font-bold leading-tight text-slate-900">Billing</h1>
                        <p className="mt-1 text-sm text-slate-500">
                            Review your plan, payment methods, invoice preview, and billing activity from the real React app.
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
                                {link.label}
                            </NavLink>
                        ))}
                    </div>
                </div>

                <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
                    <div className="space-y-6 xl:col-span-2">
                        <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
                            <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
                                <div>
                                    <h2 className="text-lg font-bold text-slate-900">Payment Methods</h2>
                                    <p className="mt-1 text-sm text-slate-500">
                                        Choose the default method for renewals and keep a fallback ready.
                                    </p>
                                </div>
                                <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-bold uppercase tracking-wide text-slate-600">
                                    {paymentMethods.length} saved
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
                                                    <p className="text-xs font-semibold uppercase tracking-[0.3em] text-slate-400">Default Method</p>
                                                    <p className="mt-3 text-2xl font-bold">{defaultPaymentMethod.display_name}</p>
                                                    <p className="mt-1 text-sm text-slate-300">
                                                        {humanizePaymentType(defaultPaymentMethod.type)}
                                                        {defaultPaymentMethod.brand ? ` • ${defaultPaymentMethod.brand}` : ''}
                                                    </p>
                                                </div>
                                                <span className="rounded-full bg-white/10 px-3 py-1 text-[11px] font-bold uppercase tracking-wide text-emerald-300">
                                                    {overview?.autopay_enabled ? 'Autopay On' : 'Manual'}
                                                </span>
                                            </div>
                                            <div className="mt-6 flex items-center justify-between text-sm text-slate-300">
                                                <span>Added {formatBillingDate(defaultPaymentMethod.created_at)}</span>
                                                <span>{defaultPaymentMethod.last4 ? `•••• ${defaultPaymentMethod.last4}` : 'Stored digitally'}</span>
                                            </div>
                                        </div>
                                    ) : (
                                        <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50 p-5 text-sm text-slate-600">
                                            No default payment method yet. Add one below to enable smoother renewals and invoice collection.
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
                                                            Added {formatBillingDate(row.created_at)}
                                                        </span>
                                                    </div>
                                                ))}
                                        </div>
                                    )}

                                    <form className="grid grid-cols-1 gap-4 rounded-xl border border-slate-200 bg-slate-50 p-5 md:grid-cols-2" onSubmit={handleSubmit}>
                                        <div>
                                            <label className="mb-2 block text-sm font-semibold text-slate-700" htmlFor="payment-type">
                                                Method Type
                                            </label>
                                            <select
                                                id="payment-type"
                                                value={form.type}
                                                onChange={(event) => handleFormChange('type', event.target.value as PaymentMethodType)}
                                                className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-900 focus:border-primary focus:outline-none"
                                            >
                                                {paymentMethodOptions.map((option) => (
                                                    <option key={option.value} value={option.value}>
                                                        {option.label}
                                                    </option>
                                                ))}
                                            </select>
                                        </div>

                                        <div>
                                            <label className="mb-2 block text-sm font-semibold text-slate-700" htmlFor="display-name">
                                                Display Name
                                            </label>
                                            <input
                                                id="display-name"
                                                type="text"
                                                value={form.display_name}
                                                onChange={(event) => handleFormChange('display_name', event.target.value)}
                                                placeholder="Visa ***4242"
                                                className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-primary focus:outline-none"
                                            />
                                        </div>

                                        {showCardFields && (
                                            <>
                                                <div>
                                                    <label className="mb-2 block text-sm font-semibold text-slate-700" htmlFor="brand">
                                                        Brand
                                                    </label>
                                                    <input
                                                        id="brand"
                                                        type="text"
                                                        value={form.brand}
                                                        onChange={(event) => handleFormChange('brand', event.target.value)}
                                                        placeholder="Visa"
                                                        className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-primary focus:outline-none"
                                                    />
                                                </div>

                                                <div>
                                                    <label className="mb-2 block text-sm font-semibold text-slate-700" htmlFor="last4">
                                                        Last 4 Digits
                                                    </label>
                                                    <input
                                                        id="last4"
                                                        type="text"
                                                        inputMode="numeric"
                                                        maxLength={4}
                                                        value={form.last4}
                                                        onChange={(event) => handleFormChange('last4', event.target.value.replace(/\D/g, '').slice(0, 4))}
                                                        placeholder="4242"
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
                                            Use as the default method for renewals and upcoming invoices
                                        </label>

                                        <div className="md:col-span-2 flex flex-col gap-3 border-t border-slate-200 pt-4 sm:flex-row sm:items-center sm:justify-between">
                                            <p className="text-sm text-slate-500">
                                                Demo-safe billing inputs: no card tokenization, just app state and API payload wiring.
                                            </p>
                                            <button
                                                type="submit"
                                                disabled={createPaymentMethod.isPending}
                                                className="inline-flex items-center justify-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-sm font-bold text-white transition-colors hover:bg-primary/90 disabled:cursor-not-allowed disabled:opacity-60"
                                            >
                                                <span className="material-symbols-outlined text-[18px]">add_card</span>
                                                {createPaymentMethod.isPending ? 'Saving...' : 'Add Payment Method'}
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
                                    <h2 className="text-lg font-bold text-slate-900">Billing History</h2>
                                    <p className="mt-1 text-sm text-slate-500">
                                        Subscription activity is shown here until invoice receipts become a dedicated backend model.
                                    </p>
                                </div>
                                <span className="text-xs font-semibold uppercase tracking-wide text-slate-400">
                                    {history.length} events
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
                                                <th className="px-4 py-3 text-xs font-bold uppercase tracking-wide text-slate-500">Date</th>
                                                <th className="px-4 py-3 text-xs font-bold uppercase tracking-wide text-slate-500">Event</th>
                                                <th className="px-4 py-3 text-xs font-bold uppercase tracking-wide text-slate-500">Invoice ID</th>
                                                <th className="px-4 py-3 text-xs font-bold uppercase tracking-wide text-slate-500">Amount</th>
                                                <th className="px-4 py-3 text-xs font-bold uppercase tracking-wide text-slate-500">Status</th>
                                                <th className="px-4 py-3 text-xs font-bold uppercase tracking-wide text-slate-500">Action</th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-slate-100 bg-white">
                                            {history.map((event) => {
                                                const statusLabel = event.amount_paid ? 'Paid' : event.event === 'cancelled' ? 'Cancelled' : 'Tracked';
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
                                                                {event.billing_cycle ? ` • ${humanizePlan(event.billing_cycle)}` : ''}
                                                            </div>
                                                        </td>
                                                        <td className="px-4 py-4 text-sm text-slate-500">{event.payment_ref || 'Manual update'}</td>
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
                                                                Download receipt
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
                                    No billing events yet. Once you upgrade or renew, invoice activity will appear here automatically.
                                </div>
                            )}
                        </section>
                    </div>

                    <div className="space-y-6">
                        <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
                            <div className="flex items-start justify-between gap-4">
                                <div>
                                    <p className="text-xs font-semibold uppercase tracking-[0.3em] text-slate-400">Current Plan</p>
                                    <h2 className="mt-2 text-2xl font-bold text-slate-900">
                                        {isLoadingOverview ? 'Loading plan...' : overview?.plan_label || 'FinPremium Free'}
                                    </h2>
                                </div>
                                <span className={`rounded-full px-3 py-1 text-xs font-bold uppercase tracking-wide ${
                                    overview?.current_plan === 'premium'
                                        ? 'bg-emerald-100 text-emerald-700'
                                        : 'bg-slate-100 text-slate-600'
                                }`}>
                                    {overview?.current_plan || 'free'}
                                </span>
                            </div>

                            <dl className="mt-6 space-y-4">
                                <div className="flex items-center justify-between text-sm">
                                    <dt className="text-slate-500">Billing cycle</dt>
                                    <dd className="font-semibold text-slate-900">{humanizePlan(overview?.billing_cycle)}</dd>
                                </div>
                                <div className="flex items-center justify-between text-sm">
                                    <dt className="text-slate-500">Renewal date</dt>
                                    <dd className="font-semibold text-slate-900">{formatBillingDate(overview?.renews_on)}</dd>
                                </div>
                                <div className="flex items-center justify-between text-sm">
                                    <dt className="text-slate-500">Billing email</dt>
                                    <dd className="font-semibold text-slate-900">{overview?.billing_email || 'Loading...'}</dd>
                                </div>
                                <div className="flex items-center justify-between text-sm">
                                    <dt className="text-slate-500">Autopay</dt>
                                    <dd className={`font-semibold ${overview?.autopay_enabled ? 'text-emerald-600' : 'text-slate-900'}`}>
                                        {overview?.autopay_enabled ? 'Enabled' : 'Not enabled'}
                                    </dd>
                                </div>
                            </dl>

                            <NavLink
                                to="/upgrade"
                                className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-sm font-bold text-white transition-colors hover:bg-primary/90"
                            >
                                <span className="material-symbols-outlined text-[18px]">rocket_launch</span>
                                Change Plan
                            </NavLink>
                        </section>

                        <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
                            <p className="text-xs font-semibold uppercase tracking-[0.3em] text-slate-400">Upcoming Invoice</p>
                            <div className="mt-4 rounded-2xl bg-blue-50 p-4">
                                <div className="flex items-end justify-between gap-4">
                                    <div>
                                        <p className="text-sm font-medium text-slate-500">Next total</p>
                                        <p className="mt-1 text-3xl font-bold text-slate-900">
                                            {formatCurrency(overview?.upcoming_invoice.total, overview?.upcoming_invoice.currency)}
                                        </p>
                                    </div>
                                    <span className="rounded-full bg-white px-3 py-1 text-xs font-bold uppercase tracking-wide text-primary">
                                        Due {formatBillingDate(overview?.upcoming_invoice.due_date)}
                                    </span>
                                </div>
                            </div>

                            <dl className="mt-5 space-y-3 text-sm">
                                <div className="flex items-center justify-between">
                                    <dt className="text-slate-500">Subtotal</dt>
                                    <dd className="font-semibold text-slate-900">
                                        {formatCurrency(overview?.upcoming_invoice.subtotal, overview?.upcoming_invoice.currency)}
                                    </dd>
                                </div>
                                <div className="flex items-center justify-between">
                                    <dt className="text-slate-500">Tax</dt>
                                    <dd className="font-semibold text-slate-900">
                                        {formatCurrency(overview?.upcoming_invoice.tax, overview?.upcoming_invoice.currency)}
                                    </dd>
                                </div>
                                <div className="flex items-center justify-between border-t border-slate-200 pt-3">
                                    <dt className="font-semibold text-slate-700">Estimated total</dt>
                                    <dd className="text-base font-bold text-slate-900">
                                        {formatCurrency(overview?.upcoming_invoice.total, overview?.upcoming_invoice.currency)}
                                    </dd>
                                </div>
                            </dl>
                        </section>

                        <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
                            <p className="text-xs font-semibold uppercase tracking-[0.3em] text-slate-400">Help & Trust</p>
                            <div className="mt-5 space-y-4 text-sm text-slate-600">
                                <div className="rounded-xl bg-emerald-50 p-4">
                                    <p className="font-semibold text-emerald-700">Secure payments</p>
                                    <p className="mt-1">Billing method changes stay inside your account scope and are reused for recurring invoices only.</p>
                                </div>
                                <div className="rounded-xl bg-slate-50 p-4">
                                    <p className="font-semibold text-slate-900">Need help with a charge?</p>
                                    <p className="mt-1">Contact support for receipt questions, refund guidance, or invoice corrections.</p>
                                    <a href="mailto:support@finpremium.app" className="mt-3 inline-flex items-center gap-2 font-semibold text-primary hover:underline">
                                        <span className="material-symbols-outlined text-[18px]">mail</span>
                                        support@finpremium.app
                                    </a>
                                </div>
                                <div className="rounded-xl border border-dashed border-slate-300 p-4">
                                    Refunds and plan changes take effect on the next billing boundary unless the support team approves a manual adjustment.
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
