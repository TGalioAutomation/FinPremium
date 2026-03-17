import React, { useState } from 'react';
import { useI18n } from '../contexts/I18nContext';
import { useMe, useUpdateMe } from '../hooks/api/useUser';
import { DEFAULT_CURRENCY, resolveCurrencyCode, SUPPORTED_CURRENCIES } from '../lib/currency';

interface ProfileSettingsProps {
    readonly className?: string;
}

export const ProfileSettings: React.FC<ProfileSettingsProps> = ({ className = '' }) => {
    const { t } = useI18n();
    const { profile, isLoading } = useMe();
    const updateProfile = useUpdateMe();

    const [form, setForm] = useState<Partial<{
        fullName: string;
        phoneNumber: string;
        bio: string;
        currency: string;
    }>>({});
    const [message, setMessage] = useState('');
    const [errorMessage, setErrorMessage] = useState('');

    const fullName = form.fullName ?? profile?.full_name ?? '';
    const phoneNumber = form.phoneNumber ?? profile?.phone_number ?? '';
    const bio = form.bio ?? profile?.bio ?? '';
    const currency = resolveCurrencyCode(form.currency ?? profile?.currency ?? DEFAULT_CURRENCY);

    const handleSave = () => {
        setMessage('');
        setErrorMessage('');

        updateProfile.mutate(
            {
                full_name: fullName.trim(),
                phone_number: phoneNumber.trim(),
                bio: bio.trim(),
                currency,
            },
            {
                onSuccess: () => {
                    setMessage(t('profileSettings.profileUpdated'));
                },
                onError: (error: unknown) => {
                    const err = error as {
                        response?: { data?: { detail?: string } };
                        message?: string;
                    };
                    setErrorMessage(err?.response?.data?.detail || err?.message || t('profileSettings.profileUpdateFailed'));
                },
            },
        );
    };

    const avatarSrc = profile?.avatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(profile?.full_name || t('common.unknownUser'))}&background=E5E7EB&color=111827`;

    return (
        <section className={`bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 ${className}`}>
            <h3 className="font-bold text-lg mb-6 flex items-center gap-2 text-slate-900 dark:text-white">
                <span className="material-symbols-outlined text-primary">person</span>
                {t('profileSettings.title')}
            </h3>

            {isLoading ? (
                <div className="min-h-[180px] flex items-center justify-center">
                    <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary/25 border-t-primary"></div>
                </div>
            ) : (
                <div className="flex flex-col sm:flex-row items-start gap-8">
                    <div className="flex flex-col items-center gap-3 shrink-0">
                        <img
                            className="w-20 h-20 rounded-full object-cover"
                            alt={t('profileSettings.avatarAlt', { name: profile?.full_name || t('common.unknownUser') })}
                            src={avatarSrc}
                        />
                    </div>

                    <div className="flex-1 grid grid-cols-1 md:grid-cols-2 gap-4 w-full">
                        <div className="space-y-1">
                            <label className="text-xs font-medium text-slate-500 uppercase tracking-tight">{t('profileSettings.fullName')}</label>
                            <input
                                className="w-full bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 rounded-lg text-sm text-slate-900 dark:text-slate-100 focus:ring-2 focus:ring-primary/20"
                                type="text"
                                value={fullName}
                                onChange={(event) => setForm((prev) => ({ ...prev, fullName: event.target.value }))}
                            />
                        </div>
                        <div className="space-y-1">
                            <label className="text-xs font-medium text-slate-500 uppercase tracking-tight">{t('profileSettings.emailAddress')}</label>
                            <input
                                className="w-full bg-slate-100 dark:bg-slate-800/70 border-slate-200 dark:border-slate-700 rounded-lg text-sm text-slate-500 dark:text-slate-300"
                                type="email"
                                value={profile?.email || ''}
                                disabled
                            />
                        </div>
                        <div className="space-y-1">
                            <label className="text-xs font-medium text-slate-500 uppercase tracking-tight">{t('profileSettings.phoneNumber')}</label>
                            <input
                                className="w-full bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 rounded-lg text-sm text-slate-900 dark:text-slate-100 focus:ring-2 focus:ring-primary/20"
                                type="tel"
                                value={phoneNumber}
                                onChange={(event) => setForm((prev) => ({ ...prev, phoneNumber: event.target.value }))}
                            />
                        </div>
                        <div className="space-y-1">
                            <label className="text-xs font-medium text-slate-500 uppercase tracking-tight">{t('profileSettings.bio')}</label>
                            <input
                                className="w-full bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 rounded-lg text-sm text-slate-900 dark:text-slate-100 focus:ring-2 focus:ring-primary/20"
                                type="text"
                                value={bio}
                                onChange={(event) => setForm((prev) => ({ ...prev, bio: event.target.value }))}
                            />
                        </div>
                        <div className="space-y-1">
                            <label className="text-xs font-medium text-slate-500 uppercase tracking-tight">{t('profileSettings.currency')}</label>
                            <select
                                className="w-full bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 rounded-lg text-sm text-slate-900 dark:text-slate-100 focus:ring-2 focus:ring-primary/20"
                                value={currency}
                                onChange={(event) => setForm((prev) => ({ ...prev, currency: event.target.value }))}
                            >
                                {SUPPORTED_CURRENCIES.map((option) => (
                                    <option key={option.code} value={option.code}>
                                        {option.code} - {option.label}
                                    </option>
                                ))}
                            </select>
                        </div>
                        <div className="md:col-span-2 flex items-center justify-between gap-3">
                            <div className="min-h-5 text-xs">
                                {errorMessage && <span className="text-red-600">{errorMessage}</span>}
                                {!errorMessage && message && <span className="text-emerald-600">{message}</span>}
                            </div>
                            <button
                                type="button"
                                onClick={handleSave}
                                disabled={updateProfile.isPending}
                                className="bg-primary hover:bg-blue-700 text-white font-bold py-2 px-4 rounded-lg text-sm transition-colors cursor-pointer shadow-sm disabled:opacity-70"
                            >
                                {updateProfile.isPending ? t('profileSettings.saving') : t('profileSettings.saveChanges')}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </section>
    );
};

export default ProfileSettings;
