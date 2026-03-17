import { useState } from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { useI18n } from '../contexts/I18nContext';
import { Sidebar } from './Sidebar';
import { Header } from './Header';
import { RouteErrorBoundary } from './RouteErrorBoundary';

export const PrivateRoute = () => {
    const { isAuthenticated, isLoading } = useAuth();
    const { t } = useI18n();
    const [isSidebarOpen, setIsSidebarOpen] = useState(false);

    if (isLoading) {
        return (
            <div className="flex min-h-screen items-center justify-center bg-slate-50 dark:bg-slate-950">
                <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent"></div>
            </div>
        );
    }

    if (!isAuthenticated) {
        return <Navigate to="/login" replace />;
    }

    return (
        <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100">
            <Sidebar isOpen={isSidebarOpen} onClose={() => setIsSidebarOpen(false)} />

            {isSidebarOpen && (
                <button
                    type="button"
                    aria-label={t('private.closeOverlay')}
                    className="fixed inset-0 z-40 bg-slate-900/40 lg:hidden"
                    onClick={() => setIsSidebarOpen(false)}
                />
            )}

            <div className="min-h-screen lg:ml-[200px]">
                <div className="flex min-h-screen flex-col">
                    <Header onToggleSidebar={() => setIsSidebarOpen((prev) => !prev)} />
                    <div className="flex-1 overflow-x-hidden">
                        <RouteErrorBoundary>
                            <Outlet />
                        </RouteErrorBoundary>
                    </div>
                </div>
            </div>
        </div>
    );
};
