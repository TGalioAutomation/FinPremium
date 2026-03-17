import React, { useCallback, useState } from 'react';
import { popularInstitutions } from '../data/mockData';
import { useLinkAccount } from '../hooks/api/useAccounts';
import { useI18n } from '../contexts/I18nContext';

const getErrorMessage = (error: unknown): string | undefined => {
  if (!error || typeof error !== 'object') return undefined;
  const response = (error as { response?: { data?: { detail?: unknown } } }).response;
  const detail = response?.data?.detail;
  if (typeof detail === 'string' && detail.length > 0) {
    return detail;
  }
  const message = (error as { message?: unknown }).message;
  return typeof message === 'string' && message.length > 0 ? message : undefined;
};

export interface AddAccountModalProps {
  readonly isOpen: boolean;
  readonly onClose: () => void;
  readonly onLinkAccount?: (institution: string, nickname: string) => void;
}

export const AddAccountModal: React.FC<AddAccountModalProps> = ({
  isOpen,
  onClose,
  onLinkAccount,
}) => {
  const { t } = useI18n();
  const [bankSearch, setBankSearch] = useState('');
  const [nickname, setNickname] = useState('');
  const [selectedInstitution, setSelectedInstitution] = useState<string | null>(null);
  const [errorStr, setErrorStr] = useState('');

  const linkMutation = useLinkAccount();

  const handleLinkAccount = useCallback(() => {
    setErrorStr('');
    const institution = selectedInstitution || bankSearch;
    const nick = nickname.trim();

    if (!institution) {
      setErrorStr(t('accounts.addModal.error.selectInstitution'));
      return;
    }

    if (!nick) {
      setErrorStr(t('accounts.addModal.error.provideNickname'));
      return;
    }

    linkMutation.mutate({
      institution_name: institution,
      name: nick
    }, {
      onSuccess: () => {
        onLinkAccount?.(institution, nick);
        setBankSearch('');
        setNickname('');
        setSelectedInstitution(null);
        onClose();
      },
      onError: (err: unknown) => {
        setErrorStr(getErrorMessage(err) || t('accounts.addModal.error.linkFailed'));
      }
    });
  }, [selectedInstitution, bankSearch, nickname, onLinkAccount, onClose, linkMutation, t]);

  const handleBack = useCallback(() => {
    onClose();
  }, [onClose]);

  const handleClose = useCallback(() => {
    setBankSearch('');
    setNickname('');
    setSelectedInstitution(null);
    setErrorStr('');
    onClose();
  }, [onClose]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="connect-account-modal-title"
    >
      <div className="bg-white dark:bg-slate-900 w-full max-w-lg rounded-2xl shadow-2xl flex flex-col overflow-hidden">
        {/* Header */}
        <div className="px-8 pt-8 pb-4">
          <div className="flex justify-between items-start mb-2">
            <div>
              <h2
                id="connect-account-modal-title"
                className="text-xl font-bold text-slate-900 dark:text-white"
              >
                {t('accounts.addModal.title')}
              </h2>
              <p className="text-sm text-slate-500 dark:text-slate-400">{t('accounts.addModal.step')}</p>
            </div>
            <button
              type="button"
              onClick={handleClose}
              className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors"
              aria-label={t('accounts.addModal.close')}
            >
              <span className="material-symbols-outlined">close</span>
            </button>
          </div>
          {/* Stepper */}
          <div className="flex items-center gap-4 py-4">
            <div className="flex items-center gap-2">
              <div className="size-6 bg-green-100 dark:bg-green-900/30 text-green-600 dark:text-green-400 rounded-full flex items-center justify-center">
                <span className="material-symbols-outlined text-sm font-bold">check</span>
              </div>
              <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">{t('accounts.addModal.stepChooseType')}</span>
            </div>
            <div className="h-px flex-1 bg-slate-200 dark:bg-slate-700" />
            <div className="flex items-center gap-2">
              <div className="size-6 bg-primary text-white rounded-full flex items-center justify-center">
                <div className="size-2 bg-white rounded-full" />
              </div>
              <span className="text-xs font-semibold text-slate-900 dark:text-white">{t('accounts.addModal.stepAccountDetails')}</span>
            </div>
          </div>
        </div>

        {errorStr && (
          <div className="mx-8 mt-2 mb-2 p-4 bg-red-50 text-red-600 rounded-lg text-sm font-medium border border-red-100">
            {errorStr}
          </div>
        )}

        {/* Content */}
        <div className="px-8 py-4 flex-1 overflow-y-auto space-y-6">
          <div className="space-y-2">
            <label className="text-sm font-semibold text-slate-700 dark:text-slate-300">{t('accounts.addModal.searchBank')}</label>
            <div className="relative">
              <span className="material-symbols-outlined absolute left-3 top-3 text-slate-400">search</span>
              <input
                type="text"
                value={bankSearch}
                onChange={(e) => setBankSearch(e.target.value)}
                placeholder={t('accounts.addModal.searchPlaceholder')}
                className="w-full pl-10 pr-4 py-3 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-primary/20 focus:border-primary bg-white dark:bg-slate-800 text-slate-900 dark:text-white transition-all"
              />
            </div>
            <div className="mt-2 border border-slate-100 dark:border-slate-800 rounded-xl shadow-lg bg-white dark:bg-slate-900 overflow-hidden">
              <p className="px-4 py-2 text-[10px] font-bold text-slate-400 uppercase tracking-wider bg-slate-50 dark:bg-slate-800">{t('accounts.addModal.popularInstitutions')}</p>
              <div className="divide-y divide-slate-50 dark:divide-slate-800">
                {popularInstitutions.map((inst) => (
                  <button
                    key={inst.id}
                    type="button"
                    onClick={() => {
                      setSelectedInstitution(inst.name);
                      setBankSearch(inst.name);
                    }}
                    className={`w-full flex items-center gap-3 px-4 py-3 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors text-left ${selectedInstitution === inst.name ? 'bg-active-tint dark:bg-primary/20' : ''}`}
                  >
                    <div className={`size-8 rounded-lg ${inst.bgClass} flex items-center justify-center text-white font-bold text-xs`}>
                      {inst.letter}
                    </div>
                    <span className="text-sm font-medium text-slate-700 dark:text-slate-300">{inst.name}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-semibold text-slate-700 dark:text-slate-300">{t('accounts.addModal.accountNickname')}</label>
            <input
              type="text"
              value={nickname}
              onChange={(e) => setNickname(e.target.value)}
              placeholder={t('accounts.addModal.nicknamePlaceholder')}
              className="w-full px-4 py-3 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-primary/20 focus:border-primary bg-white dark:bg-slate-800 text-slate-900 dark:text-white transition-all"
            />
          </div>

          <div className="bg-slate-50 dark:bg-slate-800 border border-slate-100 dark:border-slate-700 p-4 rounded-xl flex gap-3">
            <span className="material-symbols-outlined text-slate-400 text-xl shrink-0">lock</span>
            <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
              {t('accounts.addModal.securityPrefix')} <span className="font-bold text-slate-700 dark:text-slate-300">Plaid</span>. {t('accounts.addModal.securitySuffix')}
            </p>
          </div>
        </div>

        {/* Footer */}
        <div className="px-8 py-6 bg-slate-50 dark:bg-slate-800/50 border-t border-slate-100 dark:border-slate-800 flex items-center justify-end gap-3">
          <button
            type="button"
            onClick={handleBack}
            disabled={linkMutation.isPending}
            className="px-6 py-2.5 text-sm font-bold text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white border border-slate-300 dark:border-slate-600 rounded-xl transition-colors disabled:opacity-50"
          >
            {t('accounts.addModal.back')}
          </button>
          <button
            type="button"
            onClick={handleLinkAccount}
            disabled={linkMutation.isPending}
            className="px-6 py-2.5 text-sm font-bold bg-primary hover:bg-primary/90 text-white rounded-xl shadow-lg shadow-primary/25 transition-all flex items-center justify-center gap-2 disabled:opacity-75"
          >
            {linkMutation.isPending ? (
              <>
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                {t('accounts.addModal.linking')}
              </>
            ) : (
              t('accounts.addModal.linkAccount')
            )}
          </button>
        </div>
      </div>
    </div>
  );
};

export default AddAccountModal;
