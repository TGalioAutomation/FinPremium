import React from 'react';
import { profileData } from '../data/mockData';

interface ProfileOverviewProps {
    readonly className?: string;
}

export const ProfileOverview: React.FC<ProfileOverviewProps> = ({ className = '' }) => {
    return (
        <div className={`space-y-8 ${className}`}>
            <section className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 overflow-hidden shadow-sm">
                <div className="p-6">
                    <h2 className="text-lg font-bold mb-6 text-slate-900 dark:text-white">Profile Information</h2>
                    <div className="flex items-center gap-8 mb-8">
                        <div className="relative group">
                            <div
                                className="size-[100px] rounded-full border-4 border-slate-50 dark:border-slate-800 shadow-md bg-cover bg-center"
                                style={{ backgroundImage: `url('${profileData.avatarUrl}')` }}
                                aria-label="User profile avatar close up"
                            ></div>
                            <button
                                type="button"
                                className="absolute inset-0 flex items-center justify-center bg-black/40 text-white opacity-0 group-hover:opacity-100 transition-opacity rounded-full cursor-pointer"
                                aria-label="Edit Profile Photo"
                            >
                                <span className="material-symbols-outlined">edit</span>
                            </button>
                        </div>
                        <div className="flex flex-col gap-2">
                            <button type="button" className="text-primary text-sm font-bold hover:underline self-start cursor-pointer">
                                Change Photo
                            </button>
                            <p className="text-xs text-slate-400">JPG, GIF or PNG. Max size of 800K</p>
                        </div>
                    </div>

                    <form className="grid grid-cols-1 md:grid-cols-2 gap-6" onSubmit={(e) => e.preventDefault()}>
                        <div className="flex flex-col gap-2">
                            <label htmlFor="fullName" className="text-xs font-bold uppercase text-slate-500 tracking-wider">Full Name</label>
                            <input
                                id="fullName"
                                className="bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 rounded-lg text-sm text-slate-900 dark:text-white focus:ring-primary focus:border-primary"
                                type="text"
                                defaultValue={profileData.fullName}
                            />
                        </div>
                        <div className="flex flex-col gap-2">
                            <label htmlFor="emailAddress" className="text-xs font-bold uppercase text-slate-500 tracking-wider">Email Address</label>
                            <input
                                id="emailAddress"
                                className="bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 rounded-lg text-sm text-slate-900 dark:text-white focus:ring-primary focus:border-primary"
                                type="email"
                                defaultValue={profileData.email}
                            />
                        </div>
                        <div className="flex flex-col gap-2">
                            <label htmlFor="phoneNumber" className="text-xs font-bold uppercase text-slate-500 tracking-wider">Phone Number</label>
                            <input
                                id="phoneNumber"
                                className="bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 rounded-lg text-sm text-slate-900 dark:text-white focus:ring-primary focus:border-primary"
                                type="text"
                                defaultValue={profileData.phone}
                            />
                        </div>
                        <div className="flex flex-col gap-2 md:col-span-2">
                            <label htmlFor="bio" className="text-xs font-bold uppercase text-slate-500 tracking-wider">Bio</label>
                            <textarea
                                id="bio"
                                className="bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 rounded-lg text-sm text-slate-900 dark:text-white focus:ring-primary focus:border-primary"
                                rows={3}
                                defaultValue={profileData.bio}
                            />
                        </div>
                        <div className="md:col-span-2 pt-2 flex justify-end">
                            <button
                                className="bg-primary hover:bg-primary/90 text-white font-bold px-8 py-2.5 rounded-lg transition-all shadow-md shadow-primary/20 cursor-pointer"
                                type="submit"
                            >
                                Save Changes
                            </button>
                        </div>
                    </form>
                </div>
            </section>

            <section className="bg-red-50/30 dark:bg-red-950/10 rounded-xl border border-red-200 dark:border-red-900/50 p-6">
                <h2 className="text-lg font-bold text-slate-900 dark:text-white mb-2">Danger Zone</h2>
                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
                    <p className="text-sm text-slate-600 dark:text-slate-400">
                        Deleting your account is permanent and cannot be undone. All your financial data will be scrubbed from our servers.
                    </p>
                    <button type="button" className="whitespace-nowrap border-2 border-coral border-solid text-coral hover:bg-coral hover:text-white font-bold px-6 py-2 rounded-lg transition-all cursor-pointer">
                        Delete My Account
                    </button>
                </div>
            </section>
        </div>
    );
};

export default ProfileOverview;
