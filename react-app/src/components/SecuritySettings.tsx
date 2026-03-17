import React, { useState } from 'react';
import { useI18n } from '../contexts/I18nContext';
import { useUserSessions, useRevokeSession } from '../hooks/api/useSettings';
import { useChangePassword } from '../hooks/api/useSettings';
import { useMe } from '../hooks/api/useUser';

interface SecuritySettingsProps {
    readonly className?: string;
}

export const SecuritySettings: React.FC<SecuritySettingsProps> = ({ className = '' }) => {
    const { t, formatDateTime } = useI18n();
    const { sessions, isLoading: isLoadingSessions } = useUserSessions();
    const { mutate: revokeSession, isPending: isRevoking } = useRevokeSession();
    const { profile } = useMe();
    const changePassword = useChangePassword();
    
    const [showSessions, setShowSessions] = useState(false);
    const [showPasswordForm, setShowPasswordForm] = useState(false);
    const [currentPassword, setCurrentPassword] = useState('');
    const [newPassword, setNewPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [passwordError, setPasswordError] = useState('');
    const [passwordMessage, setPasswordMessage] = useState('');

    const handleChangePassword = () => {
        setPasswordError('');
        setPasswordMessage('');

        if (!currentPassword || !newPassword || !confirmPassword) {
            setPasswordError(t('securitySettings.fillAllPasswordFields'));
            return;
        }
        if (newPassword !== confirmPassword) {
            setPasswordError(t('securitySettings.passwordsDoNotMatch'));
            return;
        }

        changePassword.mutate(
            {
                current_password: currentPassword,
                new_password: newPassword,
                new_password2: confirmPassword,
            },
            {
                onSuccess: () => {
                    setCurrentPassword('');
                    setNewPassword('');
                    setConfirmPassword('');
                    setShowPasswordForm(false);
                    setPasswordMessage(t('securitySettings.passwordUpdated'));
                },
                onError: (error: unknown) => {
                    const err = error as {
                        response?: { data?: { detail?: string; current_password?: string[]; new_password?: string[] } };
                        message?: string;
                    };
                    const currentPasswordError = err?.response?.data?.current_password?.[0];
                    const newPasswordError = err?.response?.data?.new_password?.[0];
                    setPasswordError(currentPasswordError || newPasswordError || err?.response?.data?.detail || err?.message || t('securitySettings.passwordUpdateFailed'));
                },
            },
        );
    };

    return (
        <section className={`bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 ${className}`}>
            <h3 className="font-bold text-lg mb-6 flex items-center gap-2 text-slate-900 dark:text-white">
                <span className="material-symbols-outlined text-amber-500">security</span>
                {t('securitySettings.title')}
            </h3>
            <div className="space-y-5">
                <div className="flex items-center justify-between">
                    <div>
                        <p className="text-sm font-medium text-slate-900 dark:text-slate-300">{t('securitySettings.password')}</p>
                        <p className="text-[10px] text-slate-500">{t('securitySettings.passwordHint')}</p>
                    </div>
                    <button
                        type="button"
                        onClick={() => setShowPasswordForm((value) => !value)}
                        className="text-xs font-bold text-primary px-3 py-1 border border-primary rounded-lg hover:bg-primary/5 cursor-pointer transition-colors"
                    >
                        {showPasswordForm ? t('securitySettings.cancel') : t('securitySettings.change')}
                    </button>
                </div>
                {showPasswordForm && (
                    <div className="space-y-3 rounded-lg border border-slate-200 p-3">
                        <input
                            type="password"
                            value={currentPassword}
                            onChange={(event) => setCurrentPassword(event.target.value)}
                            placeholder={t('securitySettings.currentPassword')}
                            className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900"
                        />
                        <input
                            type="password"
                            value={newPassword}
                            onChange={(event) => setNewPassword(event.target.value)}
                            placeholder={t('securitySettings.newPassword')}
                            className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900"
                        />
                        <input
                            type="password"
                            value={confirmPassword}
                            onChange={(event) => setConfirmPassword(event.target.value)}
                            placeholder={t('securitySettings.confirmNewPassword')}
                            className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900"
                        />
                        {passwordError && <p className="text-xs text-red-600">{passwordError}</p>}
                        {!passwordError && passwordMessage && <p className="text-xs text-emerald-600">{passwordMessage}</p>}
                        <button
                            type="button"
                            onClick={handleChangePassword}
                            disabled={changePassword.isPending}
                            className="rounded-lg bg-primary px-3 py-2 text-xs font-bold text-white hover:bg-primary/90 disabled:opacity-70"
                        >
                            {changePassword.isPending ? t('securitySettings.updating') : t('securitySettings.updatePassword')}
                        </button>
                    </div>
                )}
                <div className="flex items-center justify-between">
                    <p className="text-sm font-medium text-slate-900 dark:text-slate-300">{t('securitySettings.twoFactorAuth')}</p>
                    <span className={`px-2 py-0.5 text-[10px] font-bold rounded uppercase ${profile?.two_factor_enabled ? 'bg-green-100 dark:bg-green-900/30 text-green-600 dark:text-green-400' : 'bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300'}`}>
                        {profile?.two_factor_enabled ? t('securitySettings.enabled') : t('securitySettings.disabled')}
                    </span>
                </div>
                
                <div className="border-t border-slate-100 dark:border-slate-800 pt-5">
                    <div className="flex items-center justify-between mb-4">
                        <p className="text-sm font-medium text-slate-900 dark:text-slate-300">{t('securitySettings.activeSessions')}</p>
                        <button 
                            onClick={() => setShowSessions(!showSessions)} 
                            className="text-xs font-bold text-slate-500 hover:text-slate-700 dark:hover:text-slate-300 cursor-pointer"
                        >
                            {showSessions ? t('securitySettings.hide') : t('securitySettings.viewAll')}
                        </button>
                    </div>

                    {showSessions && (
                        <div className="space-y-3 mt-4">
                            {isLoadingSessions ? (
                                <p className="text-xs text-slate-500">{t('securitySettings.loadingSessions')}</p>
                            ) : sessions.length === 0 ? (
                                <p className="text-xs text-slate-500">{t('securitySettings.noActiveSessions')}</p>
                            ) : (
                                sessions.map((session) => (
                                    <div key={session.id} className="flex items-center justify-between p-3 rounded-lg bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-800">
                                        <div>
                                            <p className="text-xs font-bold text-slate-900 dark:text-white flex items-center gap-2">
                                                {session.device_name}
                                                {session.is_active && (
                                                    <span className="px-1.5 py-0.5 bg-blue-100 text-blue-600 dark:bg-blue-900/30 dark:text-blue-400 rounded text-[9px] uppercase tracking-wider">{t('securitySettings.current')}</span>
                                                )}
                                            </p>
                                            <p className="text-[10px] text-slate-500 mt-0.5">
                                                {session.ip_address || t('securitySettings.unknownIp')} • {t('securitySettings.lastActive', { time: formatDateTime(session.last_active) })}
                                            </p>
                                        </div>
                                        <button
                                            onClick={() => revokeSession(session.id)}
                                            disabled={isRevoking}
                                            className="text-xs text-red-500 hover:text-red-700 font-medium cursor-pointer disabled:opacity-50"
                                        >
                                            {t('securitySettings.revoke')}
                                        </button>
                                    </div>
                                ))
                            )}
                        </div>
                    )}
                </div>
            </div>
        </section>
    );
};

export default SecuritySettings;
