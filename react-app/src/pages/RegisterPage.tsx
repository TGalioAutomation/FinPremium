import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { useI18n } from '../contexts/I18nContext';
import { Activity, Mail, Lock, User, AlertCircle } from 'lucide-react';

const extractValidationMessage = (error: unknown): string | undefined => {
    if (!error || typeof error !== 'object') return undefined;

    const response = (error as { response?: { data?: unknown } }).response;
    const data = response?.data;
    if (!data || typeof data !== 'object') return undefined;

    const entries = Object.entries(data as Record<string, unknown>);
    if (!entries.length) return undefined;

    return entries
        .map(([key, value]) => {
            if (Array.isArray(value)) {
                return `${key}: ${value.map((item) => String(item)).join(', ')}`;
            }
            return `${key}: ${String(value)}`;
        })
        .join(', ');
};

const RegisterPage = () => {
    const [formData, setFormData] = useState({
        email: '',
        full_name: '',
        password: '',
        password_confirm: ''
    });
    const [error, setError] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);
    const { register } = useAuth();
    const { t, language, setLanguage } = useI18n();
    const navigate = useNavigate();

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');

        if (formData.password !== formData.password_confirm) {
            setError(t('auth.register.errorPasswordMismatch'));
            return;
        }

        setIsSubmitting(true);

        try {
            await register(formData);
            navigate('/');
        } catch (err: unknown) {
            setError(extractValidationMessage(err) || t('auth.register.errorDefault'));
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <div className="relative min-h-screen bg-background-light flex flex-col justify-center py-12 sm:px-6 lg:px-8">
            <label className="absolute right-4 top-4 flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-2 py-1">
                <span className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">{t('language.label')}</span>
                <select
                    value={language}
                    onChange={(event) => setLanguage(event.target.value === 'vi' ? 'vi' : 'en')}
                    className="bg-transparent text-xs font-semibold text-slate-700 outline-none"
                >
                    <option value="en">{t('language.english')}</option>
                    <option value="vi">{t('language.vietnamese')}</option>
                </select>
            </label>
            <div className="sm:mx-auto sm:w-full sm:max-w-md">
                <div className="flex justify-center">
                    <div className="w-12 h-12 bg-primary/10 rounded-xl flex items-center justify-center border border-primary/20">
                        <Activity className="w-6 h-6 text-primary" />
                    </div>
                </div>
                <h2 className="mt-6 text-center text-3xl font-bold tracking-tight text-slate-900">
                    {t('auth.register.title')}
                </h2>
                <p className="mt-2 text-center text-sm text-slate-500">
                    {t('auth.register.subtitlePrefix')}{' '}
                    <Link to="/login" className="font-medium text-primary hover:text-primary/80">
                        {t('auth.register.signInInstead')}
                    </Link>
                </p>
            </div>

            <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
                <div className="bg-white py-8 px-4 shadow-sm sm:rounded-xl sm:px-10 border border-slate-200">
                    <form className="space-y-6" onSubmit={handleSubmit}>
                        {error && (
                            <div className="bg-red-50 border border-red-200 rounded-lg p-3 flex items-center gap-3">
                                <AlertCircle className="w-5 h-5 text-red-500 flex-shrink-0" />
                                <p className="text-sm text-red-600">{error}</p>
                            </div>
                        )}

                        <div>
                            <label htmlFor="full_name" className="block text-sm font-medium text-slate-700">
                                {t('auth.register.fullName')}
                            </label>
                            <div className="mt-1 relative">
                                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                    <User className="h-5 w-5 text-slate-400" />
                                </div>
                                <input
                                    id="full_name"
                                    name="full_name"
                                    type="text"
                                    required
                                    value={formData.full_name}
                                    onChange={handleChange}
                                    className="block w-full pl-10 bg-slate-50 border border-slate-200 rounded-lg py-2.5 text-slate-900 placeholder-slate-400 focus:ring-2 focus:ring-primary/25 focus:border-primary sm:text-sm transition-colors"
                                    placeholder="John Doe"
                                />
                            </div>
                        </div>

                        <div>
                            <label htmlFor="email" className="block text-sm font-medium text-slate-700">
                                {t('auth.register.email')}
                            </label>
                            <div className="mt-1 relative">
                                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                    <Mail className="h-5 w-5 text-slate-400" />
                                </div>
                                <input
                                    id="email"
                                    name="email"
                                    type="email"
                                    autoComplete="email"
                                    required
                                    value={formData.email}
                                    onChange={handleChange}
                                    className="block w-full pl-10 bg-slate-50 border border-slate-200 rounded-lg py-2.5 text-slate-900 placeholder-slate-400 focus:ring-2 focus:ring-primary/25 focus:border-primary sm:text-sm transition-colors"
                                    placeholder="you@example.com"
                                />
                            </div>
                        </div>

                        <div>
                            <label htmlFor="password" className="block text-sm font-medium text-slate-700">
                                {t('auth.register.password')}
                            </label>
                            <div className="mt-1 relative">
                                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                    <Lock className="h-5 w-5 text-slate-400" />
                                </div>
                                <input
                                    id="password"
                                    name="password"
                                    type="password"
                                    required
                                    value={formData.password}
                                    onChange={handleChange}
                                    className="block w-full pl-10 bg-slate-50 border border-slate-200 rounded-lg py-2.5 text-slate-900 placeholder-slate-400 focus:ring-2 focus:ring-primary/25 focus:border-primary sm:text-sm transition-colors"
                                    placeholder="••••••••"
                                />
                            </div>
                        </div>

                        <div>
                            <label htmlFor="password_confirm" className="block text-sm font-medium text-slate-700">
                                {t('auth.register.confirmPassword')}
                            </label>
                            <div className="mt-1 relative">
                                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                    <Lock className="h-5 w-5 text-slate-400" />
                                </div>
                                <input
                                    id="password_confirm"
                                    name="password_confirm"
                                    type="password"
                                    required
                                    value={formData.password_confirm}
                                    onChange={handleChange}
                                    className="block w-full pl-10 bg-slate-50 border border-slate-200 rounded-lg py-2.5 text-slate-900 placeholder-slate-400 focus:ring-2 focus:ring-primary/25 focus:border-primary sm:text-sm transition-colors"
                                    placeholder="••••••••"
                                />
                            </div>
                        </div>

                        <div>
                            <button
                                type="submit"
                                disabled={isSubmitting}
                                className="w-full flex justify-center py-2.5 px-4 border border-transparent rounded-lg shadow-sm text-sm font-medium text-white bg-primary hover:bg-primary/90 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary/30 disabled:opacity-50 transition-colors"
                            >
                                {isSubmitting ? t('auth.register.submitting') : t('auth.register.submit')}
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    );
};

export default RegisterPage;
