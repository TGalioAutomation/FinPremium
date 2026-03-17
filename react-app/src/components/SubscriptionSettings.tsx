import React from 'react';
import { NavLink } from 'react-router-dom';
import { useI18n } from '../contexts/I18nContext';
import { useSubscriptionOverview } from '../hooks/api/useSettings';

interface SubscriptionSettingsProps {
    readonly className?: string;
}

export const SubscriptionSettings: React.FC<SubscriptionSettingsProps> = ({ className = '' }) => {
    const { t, formatDate } = useI18n();
    const { overview, isLoading } = useSubscriptionOverview();
    const isPremium = overview?.current_plan === 'premium';

    if (isLoading) {
        return (
            <section className={`flex min-h-[140px] items-center justify-center rounded-xl border border-slate-200 bg-white p-6 ${className}`}>
                <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary/25 border-t-primary"></div>
            </section>
        );
    }

    const renewalCopy = overview?.renews_on
        ? t('subscriptionSettings.renewsOn', { date: formatDate(overview.renews_on) })
        : t('subscriptionSettings.noRenewal');

    return (
        <section className={`flex flex-col items-start justify-between gap-6 rounded-xl border border-slate-200 bg-white p-6 sm:flex-row sm:items-center ${className}`}>
            <div className="w-full space-y-1 sm:w-auto">
                <div className="flex items-center gap-2">
                    <h3 className="text-xl font-bold text-slate-900">
                        {t('subscriptionSettings.title')}
                    </h3>
                    <span className={`rounded px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider ${
                        isPremium ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-100 text-slate-700'
                    }`}>
                        {overview?.current_plan || 'free'}
                    </span>
                </div>
                <p className="text-sm text-slate-600">
                    {overview?.plan_label || t('subscriptionSettings.planFallback')}
                </p>
                <p className="mt-2 text-xs text-slate-500">{renewalCopy}</p>
                <p className="text-xs text-slate-500">
                    {overview?.billing_cycle
                        ? t('subscriptionSettings.billingCycle', { cycle: overview.billing_cycle })
                        : t('subscriptionSettings.noBillingCycle')}
                </p>
            </div>
            <div className="flex w-full flex-col gap-3 sm:w-auto sm:items-end">
                <NavLink
                    to="/billing"
                    className="w-full whitespace-nowrap rounded-lg bg-primary px-6 py-2.5 text-center text-sm font-bold text-white transition-colors hover:bg-primary/90 sm:w-auto"
                >
                    {t('subscriptionSettings.manageBilling')}
                </NavLink>
                <NavLink
                    to="/upgrade"
                    className="w-full whitespace-nowrap rounded-lg bg-slate-100 px-6 py-2.5 text-center text-sm font-bold text-slate-700 transition-colors hover:bg-slate-200 sm:w-auto"
                >
                    {isPremium ? t('subscriptionSettings.changePlan') : t('subscriptionSettings.upgradeToPro')}
                </NavLink>
            </div>
        </section>
    );
};

export default SubscriptionSettings;
