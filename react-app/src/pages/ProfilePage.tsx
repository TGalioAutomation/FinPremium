import React, { useState } from 'react';
import { NavLink } from 'react-router-dom';
import { useAccounts, usePaymentMethods } from '../hooks/api/useAccounts';
import { useSubscriptionOverview } from '../hooks/api/useSettings';
import { useMe, useUpdateMe } from '../hooks/api/useUser';
import { useI18n } from '../contexts/I18nContext';
import { DEFAULT_CURRENCY, resolveCurrencyCode, SUPPORTED_CURRENCIES } from '../lib/currency';

const ProfilePage: React.FC = () => {
    const { profile, isLoading } = useMe();
    const updateProfile = useUpdateMe();
    const { accountCount } = useAccounts();
    const { paymentMethodCount } = usePaymentMethods();
    const { overview } = useSubscriptionOverview();
    const { t, formatDate } = useI18n();

    const [form, setForm] = useState<Partial<{ full_name: string; phone_number: string; bio: string; currency: string }>>({});
    const [feedback, setFeedback] = useState<{ tone: 'success' | 'error'; message: string } | null>(null);

    const formValue = {
        full_name: form.full_name ?? profile?.full_name ?? '',
        phone_number: form.phone_number ?? profile?.phone_number ?? '',
        bio: form.bio ?? profile?.bio ?? '',
        currency: resolveCurrencyCode(form.currency ?? profile?.currency ?? DEFAULT_CURRENCY),
    };

    const handleSubmit: React.FormEventHandler<HTMLFormElement> = (event) => {
        event.preventDefault();
        setFeedback(null);

        updateProfile.mutate(formValue, {
            onSuccess: () => {
                setFeedback({ tone: 'success', message: t('profilePage.updated') });
            },
            onError: (error) => {
                const message = typeof error === 'object' && error !== null && 'message' in error
                    ? String((error as { message?: string }).message || t('profilePage.saveFailed'))
                    : t('profilePage.saveFailed');
                setFeedback({ tone: 'error', message });
            },
        });
    };

    return (
        <main className="flex-1 overflow-y-auto p-4 sm:p-8">
            <div className="max-w-5xl mx-auto space-y-8 pb-8">
                <div>
                    <h1 className="text-[26px] font-bold text-slate-900 dark:text-white leading-tight">{t('profilePage.title')}</h1>
                    <p className="text-slate-500 dark:text-slate-400 mt-1">{t('profilePage.subtitle')}</p>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    <section className="lg:col-span-2 rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
                        <h2 className="text-lg font-bold text-slate-900 mb-6">{t('profilePage.section.profileInfo')}</h2>
                        {isLoading ? (
                            <div className="py-12 flex justify-center">
                                <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary/25 border-t-primary"></div>
                            </div>
                        ) : (
                            <form className="grid grid-cols-1 md:grid-cols-2 gap-6" onSubmit={handleSubmit}>
                                <div className="md:col-span-2 flex items-center gap-4">
                                    <div className="flex size-16 items-center justify-center rounded-full border border-slate-200 bg-slate-100 text-lg font-bold text-slate-600">
                                        {profile?.full_name?.charAt(0) || t('common.unknownUser').charAt(0)}
                                    </div>
                                    <div>
                                        <p className="text-sm font-semibold text-slate-900">{profile?.email || t('profilePage.noEmail')}</p>
                                        <p className="text-xs text-slate-500">
                                            {t('profilePage.memberSince', {
                                                date: profile?.created_at ? formatDate(profile.created_at) : '--',
                                            })}
                                        </p>
                                    </div>
                                </div>

                                <label className="flex flex-col gap-2">
                                    <span className="text-xs font-bold uppercase text-slate-500 tracking-wider">{t('profilePage.fullName')}</span>
                                    <input
                                        className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900"
                                        type="text"
                                        value={formValue.full_name}
                                        onChange={(e) => setForm((prev) => ({ ...prev, full_name: e.target.value }))}
                                    />
                                </label>

                                <label className="flex flex-col gap-2">
                                    <span className="text-xs font-bold uppercase text-slate-500 tracking-wider">{t('profilePage.phoneNumber')}</span>
                                    <input
                                        className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900"
                                        type="text"
                                        value={formValue.phone_number}
                                        onChange={(e) => setForm((prev) => ({ ...prev, phone_number: e.target.value }))}
                                    />
                                </label>

                                <label className="flex flex-col gap-2 md:col-span-2">
                                    <span className="text-xs font-bold uppercase text-slate-500 tracking-wider">{t('profilePage.bio')}</span>
                                    <textarea
                                        className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900"
                                        rows={4}
                                        value={formValue.bio}
                                        onChange={(e) => setForm((prev) => ({ ...prev, bio: e.target.value }))}
                                    />
                                </label>

                                <label className="flex flex-col gap-2">
                                    <span className="text-xs font-bold uppercase text-slate-500 tracking-wider">{t('profilePage.preferredCurrency')}</span>
                                    <select
                                        className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900"
                                        value={formValue.currency}
                                        onChange={(e) => setForm((prev) => ({ ...prev, currency: e.target.value }))}
                                    >
                                        {SUPPORTED_CURRENCIES.map((option) => (
                                            <option key={option.code} value={option.code}>
                                                {option.code} - {option.label}
                                            </option>
                                        ))}
                                    </select>
                                </label>

                                {feedback && (
                                    <div
                                        className={`md:col-span-2 rounded-lg border px-4 py-3 text-sm ${
                                            feedback.tone === 'success'
                                                ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
                                                : 'border-red-200 bg-red-50 text-red-700'
                                        }`}
                                    >
                                        {feedback.message}
                                    </div>
                                )}

                                <div className="md:col-span-2 flex justify-end">
                                    <button
                                        className="rounded-lg bg-primary px-6 py-2.5 text-sm font-bold text-white hover:bg-primary/90 disabled:opacity-60"
                                        type="submit"
                                        disabled={updateProfile.isPending}
                                    >
                                        {updateProfile.isPending ? t('profilePage.saving') : t('profilePage.saveChanges')}
                                    </button>
                                </div>
                            </form>
                        )}
                    </section>

                    <aside className="space-y-6">
                        <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
                            <h2 className="text-lg font-bold text-slate-900">{t('profilePage.section.subscription')}</h2>
                            <p className="mt-2 text-sm text-slate-600">{overview?.plan_label || t('profilePage.planFallback')}</p>
                            <p className="mt-1 text-xs text-slate-500 uppercase tracking-wider">
                                {overview?.billing_cycle
                                    ? t('profilePage.billingCycle', { cycle: overview.billing_cycle })
                                    : t('profilePage.billingCycleNotSet')}
                            </p>
                            <NavLink
                                to="/upgrade"
                                className="mt-5 inline-flex w-full items-center justify-center rounded-lg bg-slate-100 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-200"
                            >
                                {t('profilePage.changePlan')}
                            </NavLink>
                        </section>

                        <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
                            <h2 className="text-lg font-bold text-slate-900">{t('profilePage.section.connectedData')}</h2>
                            <dl className="mt-4 space-y-3 text-sm">
                                <div className="flex items-center justify-between">
                                    <dt className="text-slate-500">{t('profilePage.linkedAccounts')}</dt>
                                    <dd className="font-semibold text-slate-900">{accountCount}</dd>
                                </div>
                                <div className="flex items-center justify-between">
                                    <dt className="text-slate-500">{t('profilePage.paymentMethods')}</dt>
                                    <dd className="font-semibold text-slate-900">{paymentMethodCount}</dd>
                                </div>
                                <div className="flex items-center justify-between">
                                    <dt className="text-slate-500">{t('profilePage.preferredCurrency')}</dt>
                                    <dd className="font-semibold text-slate-900">{resolveCurrencyCode(profile?.currency ?? DEFAULT_CURRENCY)}</dd>
                                </div>
                            </dl>
                        </section>
                    </aside>
                </div>
            </div>
        </main>
    );
};

export default ProfilePage;
