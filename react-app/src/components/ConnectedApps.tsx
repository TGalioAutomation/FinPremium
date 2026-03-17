import React from 'react';
import { connectedAppsData } from '../data/mockData';

interface ConnectedAppsProps {
    readonly className?: string;
}

export const ConnectedApps: React.FC<ConnectedAppsProps> = ({ className = '' }) => {
    return (
        <section className={`bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-6 shadow-sm ${className}`}>
            <h2 className="text-lg font-bold mb-6 text-slate-900 dark:text-white">Connected Apps</h2>
            <div className="space-y-6">
                {connectedAppsData.map((app) => (
                    <div key={app.id} className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                            <div className="size-8 rounded-lg bg-slate-100 dark:bg-slate-800 flex items-center justify-center p-1.5">
                                {app.type === 'image' ? (
                                    <img src={app.iconSource} alt={`${app.name} logo`} className="w-full h-full object-contain" />
                                ) : (
                                    <span className="material-symbols-outlined text-primary text-xl leading-none">{app.iconSource}</span>
                                )}
                            </div>
                            <span className="text-sm font-medium text-slate-900 dark:text-white">{app.name}</span>
                        </div>

                        <label className="relative inline-flex items-center cursor-pointer">
                            <input
                                type="checkbox"
                                className="sr-only peer"
                                defaultChecked={app.isConnected}
                            />
                            <div className="w-11 h-6 bg-slate-200 peer-focus:outline-none rounded-full peer dark:bg-slate-700 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-primary"></div>
                        </label>
                    </div>
                ))}
            </div>
        </section>
    );
};

export default ConnectedApps;
