import React, { useState } from 'react';
import { useInsights, useGenerateInsights, useDismissInsight } from '../hooks/api/useInsights';
import type { AIInsight } from '../services/api/insightService';
import { useI18n } from '../contexts/I18nContext';

const getInsightIcon = (type: AIInsight['type']) => {
    switch (type) {
        case 'unusual_activity': return { icon: 'warning', color: 'text-red-500', bg: 'bg-red-50 dark:bg-red-900/20' };
        case 'saving_opportunity': return { icon: 'tips_and_updates', color: 'text-emerald-500', bg: 'bg-emerald-50 dark:bg-emerald-900/20' };
        case 'budget_suggestion': return { icon: 'trending_down', color: 'text-amber-500', bg: 'bg-amber-50 dark:bg-amber-900/20' };
        case 'subscription_review': return { icon: 'celebration', color: 'text-blue-500', bg: 'bg-blue-50 dark:bg-blue-900/20' };
        case 'spending_trend': return { icon: 'summarize', color: 'text-indigo-500', bg: 'bg-indigo-50 dark:bg-indigo-900/20' };
        case 'category_breakdown': return { icon: 'pie_chart', color: 'text-purple-500', bg: 'bg-purple-50 dark:bg-purple-900/20' };
        default: return { icon: 'info', color: 'text-slate-500', bg: 'bg-slate-50 dark:bg-slate-800' };
    }
};

const InsightsPage: React.FC = () => {
    const { t, formatDate } = useI18n();
    const { insights, isLoading, isFetching } = useInsights();
    const generateMutation = useGenerateInsights();
    const dismissMutation = useDismissInsight();
    const [feedback, setFeedback] = useState<{ tone: 'success' | 'error'; message: string } | null>(null);

    const extractErrorMessage = (error: unknown, fallback: string): string => {
        if (typeof error === 'object' && error !== null) {
            const response = (error as { response?: { data?: { detail?: string } } }).response;
            if (response?.data?.detail) {
                return response.data.detail;
            }
            const message = (error as { message?: string }).message;
            if (message) {
                return message;
            }
        }
        return fallback;
    };

    const handleGenerate = () => {
        setFeedback(null);
        generateMutation.mutate(undefined, {
            onSuccess: (data) => {
                setFeedback({ tone: 'success', message: data.detail });
            },
            onError: (error) => {
                setFeedback({
                    tone: 'error',
                    message: extractErrorMessage(error, t('insights.error.generateFailed')),
                });
            },
        });
    };

    const handleDismiss = (insightId: string) => {
        dismissMutation.mutate(insightId, {
            onError: (error) => {
                setFeedback({
                    tone: 'error',
                    message: extractErrorMessage(error, t('insights.error.dismissFailed')),
                });
            },
        });
    };

    return (
        <main className="flex-1 overflow-y-auto p-4 sm:p-8">
            <div className="max-w-4xl mx-auto space-y-8 pb-8">
                <div className="flex flex-col sm:flex-row justify-between sm:items-end gap-4">
                    <div>
                        <h1 className="text-[26px] font-semibold text-slate-900 dark:text-white">{t('insights.title')}</h1>
                        <p className="text-slate-500 dark:text-slate-400 mt-1">{t('insights.subtitle')}</p>
                    </div>
                    <button
                        onClick={handleGenerate}
                        disabled={generateMutation.isPending}
                        className="px-4 py-2 bg-primary text-white rounded-lg text-sm font-semibold hover:bg-blue-700 transition-colors flex items-center justify-center gap-2 cursor-pointer shadow-sm disabled:opacity-50"
                    >
                        {generateMutation.isPending ? (
                            <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                        ) : (
                            <span className="material-symbols-outlined text-[18px]">auto_awesome</span>
                        )}
                        {generateMutation.isPending ? t('insights.generating') : t('insights.generate')}
                    </button>
                </div>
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
                {isFetching && !isLoading && (
                    <p className="text-xs font-medium text-slate-500">{t('insights.refreshing')}</p>
                )}

                {isLoading ? (
                    <div className="flex justify-center items-center py-20">
                        <div className="w-10 h-10 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
                    </div>
                ) : insights.length === 0 ? (
                    <div className="text-center py-20 bg-slate-50 dark:bg-slate-800/50 rounded-2xl border border-slate-100 dark:border-slate-800">
                        <span className="material-symbols-outlined text-4xl text-slate-300 dark:text-slate-600 mb-3 block">insights</span>
                        <h3 className="text-lg font-semibold text-slate-700 dark:text-slate-300">{t('insights.emptyTitle')}</h3>
                        <p className="text-slate-500 dark:text-slate-400 mt-2 max-w-sm mx-auto">{t('insights.emptyBody')}</p>
                    </div>
                ) : (
                    <div className="space-y-4">
                        {insights.map((insight) => {
                            const { icon, color, bg } = getInsightIcon(insight.type);
                            return (
                                <div key={insight.id} className="bg-white dark:bg-slate-900 rounded-xl p-5 shadow-sm border border-slate-200 dark:border-slate-800 flex gap-5 items-start">
                                    <div className={`w-12 h-12 rounded-xl flex items-center justify-center shrink-0 ${bg}`}>
                                        <span className={`material-symbols-outlined text-[24px] ${color}`}>{icon}</span>
                                    </div>
                                    <div className="flex-1 pt-1">
                                        <div className="flex justify-between items-start gap-4">
                                            <h3 className="font-bold text-slate-900 dark:text-white text-lg">{insight.title}</h3>
                                            <button
                                                onClick={() => handleDismiss(insight.id)}
                                                disabled={dismissMutation.isPending}
                                                className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors p-1"
                                                title={t('insights.dismiss')}
                                            >
                                                <span className="material-symbols-outlined text-[20px]">close</span>
                                            </button>
                                        </div>
                                        <p className="text-slate-600 dark:text-slate-400 mt-2 leading-relaxed">
                                            {insight.body}
                                        </p>
                                        {insight.cta_url && (
                                            <a href={insight.cta_url} className="inline-block mt-4 text-sm font-semibold text-primary hover:text-blue-700 transition-colors">
                                                {insight.cta_label || t('insights.takeAction')} &rarr;
                                            </a>
                                        )}
                                        <p className="text-xs text-slate-400 mt-4">
                                            {formatDate(insight.generated_at)}
                                        </p>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                )}
            </div>
        </main>
    );
};

export default InsightsPage;
