import React from 'react';
import { NavLink } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { useI18n } from '../contexts/I18nContext';
import { useTheme } from '../contexts/ThemeContext';
import { useUnreadNotificationCount } from '../hooks/api/useNotifications';
import { useUpdateMe } from '../hooks/api/useUser';
import { secondaryNavigationLinks } from '../data/mockData';

interface HeaderProps {
  readonly className?: string;
  readonly onToggleSidebar?: () => void;
}

export const Header: React.FC<HeaderProps> = ({ className = '', onToggleSidebar }) => {
    const { user, logout } = useAuth();
    const { count: unreadCount } = useUnreadNotificationCount();
    const { t, language, setLanguage } = useI18n();
    const { preference, resolvedTheme, toggle } = useTheme();
    const updateMe = useUpdateMe();

    const handleLanguageChange = (nextValue: string) => {
      const nextLanguage = nextValue === 'vi' ? 'vi' : 'en';
      if (nextLanguage === language) return;
      setLanguage(nextLanguage);
      if (user?.id) {
        updateMe.mutate({ language: nextLanguage });
      }
    };

    return (
    <header className={`sticky top-0 z-30 flex items-center justify-between border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-4 py-3 sm:px-6 ${className}`}>
      <div className="flex min-w-0 flex-1 items-center gap-3">
        <button
          type="button"
          onClick={onToggleSidebar}
          className="rounded-lg border border-slate-200 dark:border-slate-700 p-2 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 lg:hidden"
          aria-label={t('header.toggleSidebar')}
        >
          <span className="material-symbols-outlined text-[20px]">menu</span>
        </button>
        <div className="relative hidden w-full max-w-md sm:block">
          <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-slate-400">
            search
          </span>
          <input
            className="w-full rounded-full bg-slate-100 dark:bg-slate-800 py-2 pl-10 pr-4 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-500 dark:placeholder:text-slate-400 focus:ring-2 focus:ring-primary/20"
            placeholder={t('header.searchPlaceholder')}
            type="text"
          />
        </div>
      </div>

      <div className="flex items-center gap-2 sm:gap-3">
        <label className="hidden items-center gap-2 rounded-lg border border-slate-200 dark:border-slate-700 px-2 py-1 sm:flex">
          <span className="text-[11px] font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">{t('language.label')}</span>
          <select
            value={language}
            onChange={(event) => handleLanguageChange(event.target.value)}
            className="bg-transparent text-xs font-semibold text-slate-700 dark:text-slate-200 outline-none"
          >
            <option value="en">{t('language.english')}</option>
            <option value="vi">{t('language.vietnamese')}</option>
          </select>
        </label>

        <button
          type="button"
          onClick={toggle}
          className="rounded-lg border border-slate-200 dark:border-slate-700 px-3 py-2 text-xs font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
          aria-label={t('header.themeToggle')}
          title={t('header.themeToggle')}
        >
          <span className="material-symbols-outlined align-middle text-[18px] mr-1">
            {preference === 'system' ? 'auto_mode' : resolvedTheme === 'dark' ? 'dark_mode' : 'light_mode'}
          </span>
          <span className="hidden sm:inline">
            {preference === 'system'
              ? t('header.theme.system')
              : resolvedTheme === 'dark'
                ? t('header.theme.dark')
                : t('header.theme.light')}
          </span>
        </button>

        <details className="relative">
          <summary className="list-none cursor-pointer rounded-lg border border-slate-200 dark:border-slate-700 px-3 py-2 text-xs font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800">
            {t('header.more')}
          </summary>
          <div className="absolute right-0 mt-2 w-56 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-2 shadow-lg">
            {secondaryNavigationLinks.map((link) => (
              <NavLink
                key={link.path}
                to={link.path}
                className={({ isActive }) => `flex items-center gap-2 rounded-md px-2 py-2 text-sm ${
                  isActive ? 'bg-active-tint dark:bg-slate-800 text-primary' : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                }`}
              >
                <span className="material-symbols-outlined text-[18px]">{link.icon}</span>
                {t(link.labelKey || link.label)}
              </NavLink>
            ))}
          </div>
        </details>

        <NavLink to="/notifications" className="relative rounded-full border border-slate-200 dark:border-slate-700 p-2 text-slate-500 dark:text-slate-300 transition-colors hover:bg-slate-100 dark:hover:bg-slate-800">
          <span className="material-symbols-outlined">notifications</span>
          {unreadCount > 0 && (
            <span className="absolute -right-1 -top-1 flex h-[18px] min-w-[18px] items-center justify-center rounded-full border-2 border-white dark:border-slate-900 bg-coral-red px-1 text-[10px] font-bold text-white">
              {unreadCount > 99 ? '99+' : unreadCount}
            </span>
          )}
        </NavLink>

        <div className="flex items-center gap-2 border-l border-slate-200 dark:border-slate-700 pl-3 sm:pl-4">
          <span className="hidden text-xs font-semibold text-emerald-600 sm:inline">
            {t(`header.plan.${user?.plan === 'premium' ? 'premium' : 'free'}`)}
          </span>

          <NavLink to="/profile" className="flex items-center gap-2 hover:opacity-80 transition-opacity">
            <div className="flex size-9 items-center justify-center rounded-full border border-slate-200 dark:border-slate-700 bg-slate-100 dark:bg-slate-800 font-bold text-slate-600 dark:text-slate-200">
              {user?.full_name?.charAt(0) || t('common.unknownUser').charAt(0)}
            </div>
            <span className="hidden text-sm font-medium text-slate-700 dark:text-slate-200 md:block">{user?.full_name || t('common.unknownUser')}</span>
          </NavLink>

          <button
            onClick={() => {
              void logout();
            }}
            className="rounded-full p-2 text-slate-500 transition-colors hover:bg-red-50 hover:text-red-500"
            title={t('header.logout')}
          >
            <span className="material-symbols-outlined text-[20px]">logout</span>
          </button>
        </div>
      </div>
    </header>
  );
};

export default Header;
