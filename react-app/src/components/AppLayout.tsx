import React from 'react';
import { Outlet } from 'react-router-dom';
import { Sidebar } from './Sidebar';
import { Header } from './Header';

export interface AppLayoutProps {
  readonly children?: React.ReactNode;
  readonly className?: string;
}

/**
 * Shell: fixed sidebar + main area with sticky header and scrollable content.
 */
export const AppLayout: React.FC<AppLayoutProps> = ({ className = '' }) => {
  return (
    <div className={`min-h-screen bg-slate-50 dark:bg-slate-950 font-sans ${className}`}>
      <Sidebar />
      <main className="ml-[200px] min-h-screen w-[calc(100%-200px)] min-w-0 flex flex-col" role="main">
        <Header />
        <Outlet />
      </main>
    </div>
  );
};

export default AppLayout;
