import React, { useMemo, useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAccounts } from '../hooks/api/useAccounts';
import { useOnboardingProgress, useUpdateOnboardingProgress } from '../hooks/api/useUser';
import { useI18n } from '../contexts/I18nContext';

const suggestedBanks = ['Chase', 'Bank of America', 'Wells Fargo', 'Citi', 'Capital One', 'US Bank'];

const OnboardingPage: React.FC = () => {
    const { t } = useI18n();
    const navigate = useNavigate();
    const { progress, isLoading } = useOnboardingProgress();
    const updateProgress = useUpdateOnboardingProgress();
    const { accounts, isLoadingAccounts } = useAccounts();
    const [feedback, setFeedback] = useState<string | null>(null);

    const currentStep = progress?.current_step || 1;
    const completed = progress?.is_complete || false;
    const progressPercent = useMemo(() => {
        return Math.min(Math.max(((currentStep - 1) / 3) * 100, 0), 100);
    }, [currentStep]);

    const handleContinue = () => {
        if (completed || currentStep >= 4) {
            navigate('/');
            return;
        }

        const nextStep = Math.min(currentStep + 1, 4);
        updateProgress.mutate(
            { current_step: nextStep },
            {
                onSuccess: () => {
                    setFeedback(t('onboarding.feedback.updatedStep', { step: nextStep }));
                },
            },
        );
    };

    const handleSkip = () => {
        updateProgress.mutate(
            { skipped: true, current_step: 4 },
            {
                onSuccess: () => {
                    setFeedback(t('onboarding.feedback.skipped'));
                    navigate('/');
                },
            },
        );
    };

    return (
        <main className="flex-1 overflow-y-auto p-4 sm:p-8">
            <div className="max-w-4xl mx-auto space-y-8 pb-8">
                <header className="space-y-2">
                    <h1 className="text-[26px] font-semibold text-slate-900">{t('onboarding.title')}</h1>
                    <p className="text-sm text-slate-500">
                        {t('onboarding.subtitle')}
                    </p>
                </header>

                <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
                    {isLoading ? (
                        <div className="py-8 flex justify-center">
                            <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary/25 border-t-primary"></div>
                        </div>
                    ) : (
                        <>
                            <div className="flex items-center justify-between gap-4">
                                <div>
                                    <p className="text-xs font-bold uppercase tracking-widest text-slate-500">{t('onboarding.progressLabel')}</p>
                                    <p className="text-lg font-bold text-slate-900">
                                        {completed ? t('onboarding.completed') : t('onboarding.stepOf', { step: currentStep })}
                                    </p>
                                </div>
                                <button
                                    type="button"
                                    onClick={handleSkip}
                                    disabled={updateProgress.isPending}
                                    className="text-sm font-semibold text-primary hover:underline disabled:opacity-60"
                                >
                                    {t('onboarding.skipSetup')}
                                </button>
                            </div>
                            <div className="mt-4 h-2 w-full rounded-full bg-slate-100 overflow-hidden">
                                <div className="h-full bg-primary transition-all duration-300" style={{ width: `${progressPercent}%` }}></div>
                            </div>
                            <div className="mt-6 flex flex-col sm:flex-row gap-3">
                                <button
                                    type="button"
                                    className="rounded-lg bg-primary px-5 py-2.5 text-sm font-bold text-white hover:bg-primary/90 disabled:opacity-60"
                                    disabled={updateProgress.isPending}
                                    onClick={handleContinue}
                                >
                                    {completed || currentStep >= 4 ? t('onboarding.goToDashboard') : t('onboarding.continue')}
                                </button>
                                <NavLink
                                    to="/accounts"
                                    className="rounded-lg border border-slate-200 px-5 py-2.5 text-sm font-bold text-slate-700 hover:bg-slate-50 text-center"
                                >
                                    {t('onboarding.manageAccounts')}
                                </NavLink>
                            </div>
                        </>
                    )}
                </section>

                {feedback && (
                    <div className="rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700">
                        {feedback}
                    </div>
                )}

                <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
                    <h2 className="text-lg font-bold text-slate-900">{t('onboarding.suggestedInstitutions')}</h2>
                    <p className="mt-1 text-sm text-slate-500">{t('onboarding.suggestedInstitutionsHint')}</p>
                    <div className="mt-4 grid grid-cols-2 md:grid-cols-3 gap-3">
                        {suggestedBanks.map((bank) => (
                            <NavLink
                                key={bank}
                                to="/accounts"
                                className="rounded-lg border border-slate-200 px-3 py-3 text-sm font-semibold text-slate-700 hover:border-primary/50 hover:bg-primary/5"
                            >
                                {bank}
                            </NavLink>
                        ))}
                    </div>
                </section>

                <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
                    <h2 className="text-lg font-bold text-slate-900">{t('onboarding.linkedAccounts')}</h2>
                    <p className="mt-1 text-sm text-slate-500">{t('onboarding.linkedAccountsHint')}</p>
                    <div className="mt-4 space-y-3">
                        {isLoadingAccounts ? (
                            <p className="text-sm text-slate-500">{t('onboarding.loadingLinkedAccounts')}</p>
                        ) : accounts.length === 0 ? (
                            <p className="text-sm text-slate-500">{t('onboarding.noLinkedAccounts')}</p>
                        ) : (
                            accounts.map((account) => (
                                <div key={account.id} className="flex items-center justify-between rounded-lg border border-slate-100 bg-slate-50 px-4 py-3">
                                    <div>
                                        <p className="text-sm font-semibold text-slate-900">{account.account_name}</p>
                                        <p className="text-xs text-slate-500">
                                            {account.institution_name} • {t(`accounts.accountType.${account.account_type || ''}`)}
                                        </p>
                                    </div>
                                    <span className="text-xs font-semibold uppercase tracking-wide text-emerald-600">
                                        {account.status === 'connected' ? t('accounts.status.connected') : account.status}
                                    </span>
                                </div>
                            ))
                        )}
                    </div>
                </section>
            </div>
        </main>
    );
};

export default OnboardingPage;
