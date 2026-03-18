import React, { useState } from 'react';
import { NavLink } from 'react-router-dom';
import { useSubscriptionOverview } from '../hooks/api/useSettings';
import { useUpgradePlan } from '../hooks/api/useUser';
import { useI18n } from '../contexts/I18nContext';

const UpgradePage: React.FC = () => {
    const { t, formatDate, formatCurrency } = useI18n();
    const { overview, isLoading } = useSubscriptionOverview();
    const upgradeMutation = useUpgradePlan();
    const [feedback, setFeedback] = useState<{ tone: 'success' | 'error'; message: string } | null>(null);
    const planFeatures: Record<'free' | 'premium', string[]> = {
        free: [
            t('upgrade.feature.free.accounts'),
            t('upgrade.feature.free.basicReports'),
            t('upgrade.feature.free.manualExport'),
        ],
        premium: [
            t('upgrade.feature.premium.unlimitedAccounts'),
            t('upgrade.feature.premium.aiInsights'),
            t('upgrade.feature.premium.advancedReporting'),
        ],
    };

    const currentPlan = overview?.current_plan || 'free';
    const billingCurrency = (overview?.upcoming_invoice?.currency || 'USD').toUpperCase();
    const renewalText = !overview?.renews_on
        ? t('upgrade.noRenewalDate')
        : t('upgrade.renewsOn', { date: formatDate(overview.renews_on) });

    const handleChangePlan = (targetPlan: 'free' | 'premium', billingCycle?: 'monthly' | 'annual') => {
        setFeedback(null);
        upgradeMutation.mutate(
            {
                plan: targetPlan,
                ...(billingCycle ? { billing_cycle: billingCycle } : {}),
                payment_ref: targetPlan === 'premium' ? `upgrade_${Date.now()}` : undefined,
            },
            {
                onSuccess: () => {
                    const message = targetPlan === 'premium'
                        ? t('upgrade.feedback.upgraded', { cycle: t(`upgrade.cycle.${billingCycle || 'monthly'}`) })
                        : t('upgrade.feedback.downgraded');
                    setFeedback({ tone: 'success', message });
                },
                onError: (error) => {
                    const message = typeof error === 'object' && error !== null && 'message' in error
                        ? String((error as { message?: string }).message || t('upgrade.feedback.updateFailed'))
                        : t('upgrade.feedback.updateFailed');
                    setFeedback({ tone: 'error', message });
                },
            },
        );
    };

    return (
        <main className="flex-1 overflow-y-auto p-4 sm:p-10">
            <div className="max-w-6xl mx-auto space-y-10 pb-12">
                <div className="flex flex-col gap-5 text-center lg:flex-row lg:items-end lg:justify-between lg:text-left">
                    <div>
                        <h1 className="mb-2 text-[28px] font-bold text-slate-900 dark:text-slate-100">{t('upgrade.title')}</h1>
                        <p className="text-slate-500">{t('upgrade.subtitle')}</p>
                    </div>
                    <NavLink
                        to="/billing"
                        className="inline-flex items-center justify-center gap-2 rounded-lg border border-slate-200 bg-white px-5 py-2.5 text-sm font-bold text-slate-700 transition-colors hover:bg-slate-50"
                    >
                        <span className="material-symbols-outlined text-[18px]">credit_card</span>
                        {t('upgrade.manageBilling')}
                    </NavLink>
                </div>

                <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
                    {isLoading ? (
                        <div className="py-10 flex justify-center">
                            <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary/25 border-t-primary"></div>
                        </div>
                    ) : (
                        <div className="flex flex-col gap-2">
                            <p className="text-sm text-slate-500">{t('upgrade.currentPlan')}</p>
                            <p className="text-xl font-bold text-slate-900">{overview?.plan_label || t('upgrade.freeDefaultLabel')}</p>
                            <p className="text-xs text-slate-500">{renewalText}</p>
                        </div>
                    )}
                </section>

                {feedback && (
                    <div
                        className={`rounded-lg border px-4 py-3 text-sm ${
                            feedback.tone === 'success'
                                ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
                                : 'border-red-200 bg-red-50 text-red-700'
                        }`}
                    >
                        {feedback.message}
                    </div>
                )}

                <section className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <article className={`rounded-xl border p-6 shadow-sm ${currentPlan === 'free' ? 'border-primary bg-blue-50/40' : 'border-slate-200 bg-white'}`}>
                        <h2 className="text-lg font-bold text-slate-900">{t('upgrade.plan.free')}</h2>
                        <p className="mt-2 flex items-end gap-2 text-3xl font-black text-slate-900">
                            <span>{formatCurrency(0, billingCurrency)}</span>
                            <span className="mb-1 rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-bold uppercase tracking-wide text-slate-600">
                                {billingCurrency}
                            </span>
                        </p>
                        <p className="text-sm text-slate-500">{t('upgrade.perMonth')}</p>
                        <ul className="mt-5 space-y-2 text-sm text-slate-600">
                            {planFeatures.free.map((feature) => (
                                <li key={feature} className="flex items-center gap-2">
                                    <span className="material-symbols-outlined text-base text-emerald-500">check_circle</span>
                                    {feature}
                                </li>
                            ))}
                        </ul>
                        <button
                            type="button"
                            className="mt-6 w-full rounded-lg border border-slate-200 px-4 py-2.5 text-sm font-bold text-slate-700 hover:bg-slate-50 disabled:opacity-60"
                            disabled={currentPlan === 'free' || upgradeMutation.isPending}
                            onClick={() => handleChangePlan('free')}
                        >
                            {currentPlan === 'free' ? t('upgrade.currentPlanButton') : t('upgrade.downgradeToFree')}
                        </button>
                    </article>

                    <article className={`rounded-xl border p-6 shadow-sm ${currentPlan === 'premium' && overview?.billing_cycle === 'monthly' ? 'border-primary bg-blue-50/40' : 'border-slate-200 bg-white'}`}>
                        <h2 className="text-lg font-bold text-slate-900">{t('upgrade.plan.premiumMonthly')}</h2>
                        <p className="mt-2 flex items-end gap-2 text-3xl font-black text-slate-900">
                            <span>{formatCurrency(9.99, billingCurrency)}</span>
                            <span className="mb-1 rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-bold uppercase tracking-wide text-slate-600">
                                {billingCurrency}
                            </span>
                        </p>
                        <p className="text-sm text-slate-500">{t('upgrade.perMonth')}</p>
                        <ul className="mt-5 space-y-2 text-sm text-slate-600">
                            {planFeatures.premium.map((feature) => (
                                <li key={`m-${feature}`} className="flex items-center gap-2">
                                    <span className="material-symbols-outlined text-base text-emerald-500">check_circle</span>
                                    {feature}
                                </li>
                            ))}
                        </ul>
                        <button
                            type="button"
                            className="mt-6 w-full rounded-lg bg-primary px-4 py-2.5 text-sm font-bold text-white hover:bg-primary/90 disabled:opacity-60"
                            disabled={(currentPlan === 'premium' && overview?.billing_cycle === 'monthly') || upgradeMutation.isPending}
                            onClick={() => handleChangePlan('premium', 'monthly')}
                        >
                            {currentPlan === 'premium' && overview?.billing_cycle === 'monthly' ? t('upgrade.currentPlanButton') : t('upgrade.chooseMonthly')}
                        </button>
                    </article>

                    <article className={`rounded-xl border p-6 shadow-sm ${currentPlan === 'premium' && overview?.billing_cycle === 'annual' ? 'border-primary bg-blue-50/40' : 'border-slate-200 bg-white'}`}>
                        <h2 className="text-lg font-bold text-slate-900">{t('upgrade.plan.premiumAnnual')}</h2>
                        <p className="mt-2 flex items-end gap-2 text-3xl font-black text-slate-900">
                            <span>{formatCurrency(99.99, billingCurrency)}</span>
                            <span className="mb-1 rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-bold uppercase tracking-wide text-slate-600">
                                {billingCurrency}
                            </span>
                        </p>
                        <p className="text-sm text-slate-500">{t('upgrade.perYear')}</p>
                        <ul className="mt-5 space-y-2 text-sm text-slate-600">
                            <li className="flex items-center gap-2">
                                <span className="material-symbols-outlined text-base text-emerald-500">check_circle</span>
                                {t('upgrade.feature.annual.everythingPremium')}
                            </li>
                            <li className="flex items-center gap-2">
                                <span className="material-symbols-outlined text-base text-emerald-500">check_circle</span>
                                {t('upgrade.feature.annual.savePercent')}
                            </li>
                            <li className="flex items-center gap-2">
                                <span className="material-symbols-outlined text-base text-emerald-500">check_circle</span>
                                {t('upgrade.feature.annual.renewalCadence')}
                            </li>
                        </ul>
                        <button
                            type="button"
                            className="mt-6 w-full rounded-lg bg-primary px-4 py-2.5 text-sm font-bold text-white hover:bg-primary/90 disabled:opacity-60"
                            disabled={(currentPlan === 'premium' && overview?.billing_cycle === 'annual') || upgradeMutation.isPending}
                            onClick={() => handleChangePlan('premium', 'annual')}
                        >
                            {currentPlan === 'premium' && overview?.billing_cycle === 'annual' ? t('upgrade.currentPlanButton') : t('upgrade.chooseAnnual')}
                        </button>
                    </article>
                </section>
            </div>
        </main>
    );
};

export default UpgradePage;
