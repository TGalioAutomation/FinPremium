import React from 'react';
import { NavLink } from 'react-router-dom';
import { navigationLinks } from '../data/mockData';
import { useI18n } from '../contexts/I18nContext';

interface SidebarProps {
  readonly className?: string;
  readonly isOpen?: boolean;
  readonly onClose?: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ className = '', isOpen = false, onClose }) => {
  const { t } = useI18n();

  return (
    <aside
      className={`fixed inset-y-0 left-0 z-50 flex h-screen w-[200px] min-w-[200px] flex-col border-r border-slate-200 dark:border-slate-800 bg-sidebar-light dark:bg-slate-900 transition-transform duration-200 ease-out lg:translate-x-0 ${
        isOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
      } ${className}`}
    >
      <div className="flex items-center gap-3 p-5">
        <div className="size-10 bg-primary rounded-lg flex items-center justify-center shrink-0">
          <span className="text-white font-bold text-xl">F</span>
        </div>
        <div className="flex flex-col">
          <span className="text-slate-900 dark:text-slate-100 font-bold leading-tight">FinPremium</span>
          <span className="text-slate-500 dark:text-slate-400 text-[12px] font-medium">{t('common.personalFinance')}</span>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="ml-auto rounded-md p-1 text-slate-500 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-800 lg:hidden"
          aria-label={t('sidebar.closeMenu')}
        >
          <span className="material-symbols-outlined text-[18px]">close</span>
        </button>
      </div>

      <nav className="flex-1 px-3 space-y-1 mt-6">
        {navigationLinks.map((link) => (
          <NavLink
            key={link.path}
            to={link.path}
            onClick={onClose}
            className={({ isActive }) =>
              `flex items-center gap-3 px-3 py-2 rounded-lg transition-colors ${isActive
                ? 'bg-active-tint dark:bg-slate-800 text-primary font-medium'
                : 'text-slate-500 dark:text-slate-400 hover:text-primary hover:bg-active-tint dark:hover:bg-slate-800'
              }`
            }
          >
            <span className="material-symbols-outlined text-[20px]">{link.icon}</span>
            <span className="text-sm font-medium">{t(link.labelKey || link.label)}</span>
          </NavLink>
        ))}
      </nav>

      {/* Upsell Card — design: navy bg, coral CTA */}
      <div className="p-4">
        <div className="bg-navy-slate dark:bg-slate-800 rounded-xl p-4 text-center">
          <p className="text-white text-xs font-semibold mb-3">{t('sidebar.upgradePrompt')}</p>
          <NavLink
            to="/upgrade"
            onClick={onClose}
            className="block w-full bg-coral-red hover:bg-red-600 text-white text-xs font-bold py-2 px-4 rounded-full transition-all text-center"
          >
            {t('sidebar.upgradeNow')}
          </NavLink>
        </div>
      </div>
    </aside>
  );
};

export default Sidebar;
