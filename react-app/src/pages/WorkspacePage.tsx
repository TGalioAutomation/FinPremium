import React, { useMemo, useState } from 'react';
import { useAccounts } from '../hooks/api/useAccounts';
import { useBudgets } from '../hooks/api/useBudgets';
import { useExports } from '../hooks/api/useExports';
import { useRecurringSummary } from '../hooks/api/useRecurring';
import { useTransactions } from '../hooks/api/useTransactions';
import {
    useCreateWorkspace,
    useDeleteWorkspace,
    useInviteWorkspaceMember,
    useLeaveWorkspace,
    useRevokeWorkspaceInvitation,
    useResendWorkspaceInvitation,
    useRemoveWorkspaceMember,
    useSetDefaultWorkspace,
    useTransferWorkspaceOwnership,
    useUpdateWorkspaceMember,
    useWorkspaceInvitations,
    useWorkspaceMembers,
    useWorkspaces,
} from '../hooks/api/useWorkspaces';
import { useI18n } from '../contexts/I18nContext';
import { ACTIVE_WORKSPACE_STORAGE_KEY } from '../services/api/storage';

const roleBadgeClass: Record<string, string> = {
    owner: 'bg-blue-50 text-primary',
    admin: 'bg-indigo-50 text-indigo-600',
    member: 'bg-slate-100 text-slate-600',
};

const invitationStatusBadgeClass: Record<string, string> = {
    pending: 'bg-amber-50 text-amber-600',
    accepted: 'bg-emerald-50 text-emerald-600',
    revoked: 'bg-rose-50 text-rose-600',
};

const getStoredWorkspaceId = (): string => {
    if (typeof window === 'undefined') {
        return '';
    }
    return window.localStorage.getItem(ACTIVE_WORKSPACE_STORAGE_KEY) || '';
};

const getErrorDetail = (error: unknown): string | undefined => {
    if (!error || typeof error !== 'object') return undefined;
    const response = (error as { response?: { data?: { detail?: unknown } } }).response;
    const detail = response?.data?.detail;
    return typeof detail === 'string' ? detail : undefined;
};

const getErrorEmail = (error: unknown): string | undefined => {
    if (!error || typeof error !== 'object') return undefined;
    const response = (error as { response?: { data?: { email?: unknown } } }).response;
    const email = response?.data?.email;

    if (typeof email === 'string') {
        return email;
    }

    if (Array.isArray(email) && email.length > 0) {
        return String(email[0]);
    }

    return undefined;
};

const WorkspacePage: React.FC = () => {
    const { t, formatDate } = useI18n();
    const { memberships, isLoading, isError, error } = useWorkspaces();
    const setDefaultWorkspaceMutation = useSetDefaultWorkspace();
    const createWorkspaceMutation = useCreateWorkspace();
    const [selectedWorkspaceId, setSelectedWorkspaceId] = useState(getStoredWorkspaceId);

    const [newWorkspaceName, setNewWorkspaceName] = useState('');
    const [inviteEmail, setInviteEmail] = useState('');
    const [inviteRole, setInviteRole] = useState<'admin' | 'member'>('member');
    const [transferTargetMembershipId, setTransferTargetMembershipId] = useState('');
    const [formError, setFormError] = useState('');
    const [formNotice, setFormNotice] = useState('');

    const resolvedSelectedWorkspaceId = useMemo(() => {
        if (!memberships.length) return selectedWorkspaceId;
        if (selectedWorkspaceId && memberships.some((item) => item.workspace.id === selectedWorkspaceId)) {
            return selectedWorkspaceId;
        }

        const persistedId = getStoredWorkspaceId();
        const persistedMembership = persistedId
            ? memberships.find((item) => item.workspace.id === persistedId)
            : null;
        const fallbackMembership = memberships.find((item) => item.is_default) || memberships[0];

        return (persistedMembership || fallbackMembership)?.workspace.id || '';
    }, [memberships, selectedWorkspaceId]);

    const activeMembership = useMemo(() => {
        if (!memberships.length) return null;
        if (resolvedSelectedWorkspaceId) {
            return memberships.find((item) => item.workspace.id === resolvedSelectedWorkspaceId) || null;
        }
        return memberships.find((item) => item.is_default) || memberships[0];
    }, [memberships, resolvedSelectedWorkspaceId]);

    const activeWorkspaceId = activeMembership?.workspace.id || '';
    const inviteMutation = useInviteWorkspaceMember(activeWorkspaceId);
    const updateMemberMutation = useUpdateWorkspaceMember(activeWorkspaceId);
    const removeMemberMutation = useRemoveWorkspaceMember(activeWorkspaceId);
    const revokeInvitationMutation = useRevokeWorkspaceInvitation(activeWorkspaceId);
    const resendInvitationMutation = useResendWorkspaceInvitation(activeWorkspaceId);
    const leaveWorkspaceMutation = useLeaveWorkspace(activeWorkspaceId);
    const transferOwnershipMutation = useTransferWorkspaceOwnership(activeWorkspaceId);
    const deleteWorkspaceMutation = useDeleteWorkspace(activeWorkspaceId);
    const { members, isLoading: isLoadingMembers } = useWorkspaceMembers(activeWorkspaceId);
    const { invitations: pendingInvitations, isLoading: isLoadingPendingInvitations } = useWorkspaceInvitations(activeWorkspaceId, 'pending');
    const { invitations: allInvitations, isLoading: isLoadingInvitationHistory } = useWorkspaceInvitations(activeWorkspaceId, 'all');
    const canManageMembers = activeMembership?.role === 'owner' || activeMembership?.role === 'admin';
    const isOwner = activeMembership?.role === 'owner';

    const { accountCount } = useAccounts();
    const { count: budgetCount } = useBudgets();
    const { summary: recurringSummary } = useRecurringSummary();
    const { totalCount: transactionCount } = useTransactions({ limit: 1 });
    const { count: exportCount } = useExports();
    const invitationHistory = useMemo(
        () => allInvitations.filter((invitation) => invitation.status !== 'pending'),
        [allInvitations],
    );

    const resolvedTransferTargetMembershipId = (() => {
        if (!members.length || !activeMembership?.user) {
            return '';
        }

        const explicitTarget = members.find(
            (member) =>
                member.id === transferTargetMembershipId &&
                member.user !== activeMembership.user &&
                member.is_active,
        );
        if (explicitTarget) {
            return explicitTarget.id;
        }

        const preferredTarget = members.find(
            (member) => member.user !== activeMembership.user && member.is_active,
        );
        return preferredTarget?.id || '';
    })();

    const roleLabel = (role?: string) => t(`workspace.role.${role || 'member'}`);
    const invitationStatusLabel = (status?: string) => t(`workspace.invitationStatus.${status || 'pending'}`);

    const resetFeedback = () => {
        setFormError('');
        setFormNotice('');
    };

    const handleWorkspaceSwitch = (workspaceId: string) => {
        resetFeedback();
        const previousWorkspaceId = activeWorkspaceId;
        setSelectedWorkspaceId(workspaceId);
        if (!workspaceId || workspaceId === activeWorkspaceId) return;
        setDefaultWorkspaceMutation.mutate(workspaceId, {
            onError: (err: unknown) => {
                setSelectedWorkspaceId(previousWorkspaceId);
                setFormError(getErrorDetail(err) || t('workspace.error.switch'));
            },
        });
    };

    const handleCreateWorkspace = () => {
        resetFeedback();
        const workspaceName = newWorkspaceName.trim();
        if (!workspaceName) {
            setFormError(t('workspace.error.nameRequired'));
            return;
        }

        createWorkspaceMutation.mutate(workspaceName, {
            onSuccess: (membership) => {
                setNewWorkspaceName('');
                setSelectedWorkspaceId(membership.workspace.id);
                setFormNotice(t('workspace.notice.created'));
            },
            onError: (err: unknown) => {
                setFormError(getErrorDetail(err) || t('workspace.error.create'));
            },
        });
    };

    const handleInviteMember = () => {
        resetFeedback();
        if (!activeWorkspaceId) {
            setFormError(t('workspace.error.selectWorkspaceFirst'));
            return;
        }
        const email = inviteEmail.trim();
        if (!email) {
            setFormError(t('workspace.error.memberEmailRequired'));
            return;
        }

        inviteMutation.mutate(
            { email, role: inviteRole },
            {
                onSuccess: (response: unknown) => {
                    setInviteEmail('');
                    setInviteRole('member');
                    const status = (
                        response &&
                        typeof response === 'object' &&
                        'status' in response
                            ? (response as { status?: unknown }).status
                            : undefined
                    );
                    if (status === 'pending') {
                        setFormNotice(t('workspace.notice.invitationSent'));
                        return;
                    }
                    setFormNotice(t('workspace.notice.memberAdded'));
                },
                onError: (err: unknown) => {
                    setFormError(getErrorDetail(err) || getErrorEmail(err) || t('workspace.error.invite'));
                },
            },
        );
    };

    const handleChangeMemberRole = (membershipId: string, role: 'admin' | 'member') => {
        resetFeedback();
        updateMemberMutation.mutate(
            { membershipId, payload: { role } },
            {
                onSuccess: () => {
                    setFormNotice(t('workspace.notice.roleUpdated'));
                },
                onError: (err: unknown) => {
                    setFormError(getErrorDetail(err) || t('workspace.error.updateRole'));
                },
            },
        );
    };

    const handleRemoveMember = (membershipId: string, userEmail: string) => {
        resetFeedback();
        const confirmed = window.confirm(t('workspace.confirm.removeMember', { email: userEmail }));
        if (!confirmed) return;

        removeMemberMutation.mutate(membershipId, {
            onSuccess: () => {
                setFormNotice(t('workspace.notice.memberRemoved', { email: userEmail }));
            },
            onError: (err: unknown) => {
                setFormError(getErrorDetail(err) || t('workspace.error.removeMember'));
            },
        });
    };

    const handleRevokeInvitation = (invitationId: string, email: string) => {
        resetFeedback();
        const confirmed = window.confirm(t('workspace.confirm.revokeInvitation', { email }));
        if (!confirmed) return;

        revokeInvitationMutation.mutate(invitationId, {
            onSuccess: () => {
                setFormNotice(t('workspace.notice.invitationRevoked', { email }));
            },
            onError: (err: unknown) => {
                setFormError(getErrorDetail(err) || t('workspace.error.revokeInvitation'));
            },
        });
    };

    const handleResendInvitation = (invitationId: string, email: string) => {
        resetFeedback();
        resendInvitationMutation.mutate(invitationId, {
            onSuccess: () => {
                setFormNotice(t('workspace.notice.invitationResent', { email }));
            },
            onError: (err: unknown) => {
                setFormError(getErrorDetail(err) || t('workspace.error.resendInvitation'));
            },
        });
    };

    const handleLeaveWorkspace = () => {
        resetFeedback();
        if (!activeWorkspaceId) {
            setFormError(t('workspace.error.selectWorkspaceFirst'));
            return;
        }
        if (isOwner) {
            setFormError(t('workspace.error.ownerCannotLeave'));
            return;
        }

        const confirmed = window.confirm(t('workspace.confirm.leave'));
        if (!confirmed) return;

        leaveWorkspaceMutation.mutate(undefined, {
            onSuccess: () => {
                setSelectedWorkspaceId('');
                setFormNotice(t('workspace.notice.left'));
            },
            onError: (err: unknown) => {
                setFormError(getErrorDetail(err) || t('workspace.error.leave'));
            },
        });
    };

    const handleTransferOwnership = () => {
        resetFeedback();
        if (!activeWorkspaceId) {
            setFormError(t('workspace.error.selectWorkspaceFirst'));
            return;
        }
        if (!isOwner) {
            setFormError(t('workspace.error.ownerOnlyTransfer'));
            return;
        }
        if (!resolvedTransferTargetMembershipId) {
            setFormError(t('workspace.error.transferTargetRequired'));
            return;
        }

        const confirmed = window.confirm(t('workspace.confirm.transferOwnership'));
        if (!confirmed) return;

        transferOwnershipMutation.mutate(resolvedTransferTargetMembershipId, {
            onSuccess: () => {
                setFormNotice(t('workspace.notice.transferred'));
            },
            onError: (err: unknown) => {
                setFormError(getErrorDetail(err) || t('workspace.error.transfer'));
            },
        });
    };

    const handleDeleteWorkspace = () => {
        resetFeedback();
        if (!activeWorkspaceId) {
            setFormError(t('workspace.error.selectWorkspaceFirst'));
            return;
        }
        if (!isOwner) {
            setFormError(t('workspace.error.ownerOnlyDelete'));
            return;
        }

        const confirmed = window.confirm(t('workspace.confirm.deleteWorkspace'));
        if (!confirmed) return;

        deleteWorkspaceMutation.mutate(undefined, {
            onSuccess: () => {
                setSelectedWorkspaceId('');
                setFormNotice(t('workspace.notice.deleted'));
            },
            onError: (err: unknown) => {
                setFormError(getErrorDetail(err) || t('workspace.error.delete'));
            },
        });
    };

    return (
        <main className="flex-1 overflow-y-auto p-4 sm:p-8">
            <div className="max-w-6xl mx-auto space-y-8 pb-8">
                <section className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-4">
                    <div>
                        <h1 className="text-[28px] font-bold text-slate-900 leading-tight">{t('workspace.title')}</h1>
                        <p className="text-slate-500 mt-1">{t('workspace.subtitle')}</p>
                    </div>
                    <div className="flex w-full lg:w-auto gap-3">
                        <input
                            type="text"
                            value={newWorkspaceName}
                            onChange={(event) => setNewWorkspaceName(event.target.value)}
                            placeholder={t('workspace.newWorkspacePlaceholder')}
                            className="w-full lg:w-64 rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm"
                        />
                        <button
                            type="button"
                            onClick={handleCreateWorkspace}
                            disabled={createWorkspaceMutation.isPending}
                            className="shrink-0 rounded-lg bg-primary px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-70"
                        >
                            {createWorkspaceMutation.isPending ? t('workspace.creating') : t('workspace.create')}
                        </button>
                    </div>
                </section>

                {formError && (
                    <div className="rounded-lg border border-red-100 bg-red-50 px-4 py-3 text-sm text-red-600">
                        {formError}
                    </div>
                )}

                {formNotice && (
                    <div className="rounded-lg border border-emerald-100 bg-emerald-50 px-4 py-3 text-sm text-emerald-700">
                        {formNotice}
                    </div>
                )}

                {isError && (
                    <div className="rounded-lg border border-red-100 bg-red-50 px-4 py-3 text-sm text-red-600">
                        {(error as Error)?.message || t('workspace.error.loadWorkspaces')}
                    </div>
                )}

                <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
                    <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
                        <div className="xl:col-span-4">
                            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">{t('workspace.currentWorkspace')}</p>
                            <h2 className="text-xl font-bold text-slate-900 mt-1">
                                {isLoading ? t('common.loading') : (activeMembership?.workspace.name || '--')}
                            </h2>
                            <div className="mt-3 flex items-center gap-2">
                                <span className="px-2 py-1 rounded-full bg-blue-50 text-primary text-[11px] font-semibold uppercase tracking-wider">
                                    {roleLabel(activeMembership?.role)}
                                </span>
                                <span className="text-sm text-slate-500">
                                    {t('workspace.createdOn', { date: formatDate(activeMembership?.workspace.created_at) })}
                                </span>
                            </div>
                        </div>
                        <div className="xl:col-span-5 grid grid-cols-2 sm:grid-cols-3 gap-3">
                            <div className="bg-slate-50 border border-slate-100 rounded-lg p-3">
                                <p className="text-[11px] uppercase tracking-wider text-slate-500 font-semibold">{t('workspace.metrics.members')}</p>
                                <p className="text-2xl font-bold text-slate-900 mt-1">{members.length}</p>
                            </div>
                            <div className="bg-slate-50 border border-slate-100 rounded-lg p-3">
                                <p className="text-[11px] uppercase tracking-wider text-slate-500 font-semibold">{t('workspace.metrics.sharedAccounts')}</p>
                                <p className="text-2xl font-bold text-slate-900 mt-1">{accountCount}</p>
                            </div>
                            <div className="bg-slate-50 border border-slate-100 rounded-lg p-3">
                                <p className="text-[11px] uppercase tracking-wider text-slate-500 font-semibold">{t('workspace.metrics.transactions')}</p>
                                <p className="text-2xl font-bold text-slate-900 mt-1">{transactionCount}</p>
                            </div>
                            <div className="bg-slate-50 border border-slate-100 rounded-lg p-3">
                                <p className="text-[11px] uppercase tracking-wider text-slate-500 font-semibold">{t('workspace.metrics.budgets')}</p>
                                <p className="text-2xl font-bold text-slate-900 mt-1">{budgetCount}</p>
                            </div>
                            <div className="bg-slate-50 border border-slate-100 rounded-lg p-3">
                                <p className="text-[11px] uppercase tracking-wider text-slate-500 font-semibold">{t('workspace.metrics.activeRecurring')}</p>
                                <p className="text-2xl font-bold text-slate-900 mt-1">{recurringSummary?.active_count || 0}</p>
                            </div>
                            <div className="bg-slate-50 border border-slate-100 rounded-lg p-3">
                                <p className="text-[11px] uppercase tracking-wider text-slate-500 font-semibold">{t('workspace.metrics.exports')}</p>
                                <p className="text-2xl font-bold text-slate-900 mt-1">{exportCount}</p>
                            </div>
                        </div>
                        <div className="xl:col-span-3">
                            <label className="text-xs font-semibold uppercase tracking-wider text-slate-500">{t('workspace.switchWorkspace')}</label>
                            <select
                                value={resolvedSelectedWorkspaceId}
                                onChange={(event) => handleWorkspaceSwitch(event.target.value)}
                                className="mt-1.5 w-full rounded-lg border border-blue-100 bg-[#EBF2FF] px-3 py-2.5 text-sm font-medium text-slate-900"
                            >
                                {memberships.map((membership) => (
                                    <option key={membership.workspace.id} value={membership.workspace.id}>
                                        {membership.workspace.name}
                                    </option>
                                ))}
                            </select>
                            {setDefaultWorkspaceMutation.isPending && (
                                <p className="mt-2 text-xs text-slate-500">{t('workspace.switching')}</p>
                            )}
                        </div>
                    </div>
                    <p className="text-xs text-slate-500 mt-5">
                        {t('workspace.scopeNotice')}
                    </p>
                </section>

                <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm space-y-5">
                    <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-3">
                        <h3 className="text-lg font-bold text-slate-900">{t('workspace.members.title')}</h3>
                        <div className="grid grid-cols-1 sm:grid-cols-[1.4fr_auto_auto] gap-3 w-full md:w-auto">
                            <input
                                type="email"
                                value={inviteEmail}
                                onChange={(event) => setInviteEmail(event.target.value)}
                                placeholder="member@email.com"
                                className="rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm"
                            />
                            <select
                                value={inviteRole}
                                onChange={(event) => setInviteRole(event.target.value as 'admin' | 'member')}
                                className="rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm"
                            >
                                <option value="member">{t('workspace.role.member')}</option>
                                <option value="admin">{t('workspace.role.admin')}</option>
                            </select>
                            <button
                                type="button"
                                onClick={handleInviteMember}
                                disabled={inviteMutation.isPending || !activeWorkspaceId || !canManageMembers}
                                className="rounded-lg bg-primary px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-70"
                            >
                                {inviteMutation.isPending ? t('workspace.members.inviting') : t('workspace.members.invite')}
                            </button>
                        </div>
                    </div>
                    <p className="text-sm text-slate-500">
                        {t('workspace.members.helper')}
                    </p>

                    <div className="overflow-x-auto border border-slate-100 rounded-xl">
                        <table className="w-full min-w-[760px]">
                            <thead className="bg-slate-50 border-b border-slate-200">
                                <tr>
                                    <th className="px-4 py-3 text-left text-[11px] font-bold uppercase tracking-widest text-slate-500">{t('workspace.members.name')}</th>
                                    <th className="px-4 py-3 text-left text-[11px] font-bold uppercase tracking-widest text-slate-500">{t('workspace.members.email')}</th>
                                    <th className="px-4 py-3 text-left text-[11px] font-bold uppercase tracking-widest text-slate-500">{t('workspace.members.role')}</th>
                                    <th className="px-4 py-3 text-left text-[11px] font-bold uppercase tracking-widest text-slate-500">{t('workspace.members.status')}</th>
                                    <th className="px-4 py-3 text-left text-[11px] font-bold uppercase tracking-widest text-slate-500">{t('workspace.members.joined')}</th>
                                    <th className="px-4 py-3 text-right text-[11px] font-bold uppercase tracking-widest text-slate-500">{t('workspace.members.actions')}</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100">
                                {isLoadingMembers ? (
                                    <tr>
                                        <td colSpan={6} className="px-4 py-6 text-center text-sm text-slate-500">
                                            {t('workspace.members.loading')}
                                        </td>
                                    </tr>
                                ) : members.length === 0 ? (
                                    <tr>
                                        <td colSpan={6} className="px-4 py-6 text-center text-sm text-slate-500">
                                            {t('workspace.members.empty')}
                                        </td>
                                    </tr>
                                ) : (
                                    members.map((member) => (
                                        <tr key={member.id} className="hover:bg-slate-50 transition-colors">
                                            <td className="px-4 py-3 font-medium text-slate-900">{member.user_name}</td>
                                            <td className="px-4 py-3 text-slate-600">{member.user_email}</td>
                                            <td className="px-4 py-3">
                                                {canManageMembers && member.role !== 'owner' && member.user !== activeMembership?.user ? (
                                                    <select
                                                        value={member.role}
                                                        onChange={(event) => handleChangeMemberRole(member.id, event.target.value as 'admin' | 'member')}
                                                        disabled={updateMemberMutation.isPending}
                                                        className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold uppercase tracking-wider text-slate-700 disabled:opacity-60"
                                                    >
                                                        <option value="member">{t('workspace.role.member')}</option>
                                                        {activeMembership?.role === 'owner' && <option value="admin">{t('workspace.role.admin')}</option>}
                                                    </select>
                                                ) : (
                                                    <span className={`px-2 py-1 rounded-full text-[11px] font-semibold uppercase ${roleBadgeClass[member.role] || roleBadgeClass.member}`}>
                                                        {roleLabel(member.role)}
                                                    </span>
                                                )}
                                            </td>
                                            <td className="px-4 py-3">
                                                <span className={`px-2 py-1 rounded-full text-[11px] font-semibold uppercase ${member.is_active ? 'bg-emerald-50 text-emerald-600' : 'bg-amber-50 text-amber-600'}`}>
                                                    {member.is_active ? t('workspace.members.active') : t('workspace.members.inactive')}
                                                </span>
                                            </td>
                                            <td className="px-4 py-3 text-slate-600">{formatDate(member.joined_at)}</td>
                                            <td className="px-4 py-3 text-right">
                                                {canManageMembers && member.role !== 'owner' && member.user !== activeMembership?.user ? (
                                                    <button
                                                        type="button"
                                                        onClick={() => handleRemoveMember(member.id, member.user_email)}
                                                        disabled={removeMemberMutation.isPending}
                                                        className="rounded-lg border border-red-200 px-3 py-1.5 text-xs font-semibold text-red-600 hover:bg-red-50 disabled:opacity-60"
                                                    >
                                                        {t('workspace.members.remove')}
                                                    </button>
                                                ) : (
                                                    <span className="text-xs text-slate-400">{t('workspace.members.noActions')}</span>
                                                )}
                                            </td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>

                    <div className="rounded-xl border border-slate-100">
                        <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3">
                            <div>
                                <h4 className="text-sm font-semibold text-slate-900">{t('workspace.pendingInvitations.title')}</h4>
                                <p className="text-xs text-slate-500">{t('workspace.pendingInvitations.subtitle')}</p>
                            </div>
                            <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-600">
                                {pendingInvitations.length}
                            </span>
                        </div>
                        <div className="overflow-x-auto">
                            <table className="w-full min-w-[760px]">
                                <thead className="bg-slate-50 border-b border-slate-100">
                                    <tr>
                                        <th className="px-4 py-3 text-left text-[11px] font-bold uppercase tracking-widest text-slate-500">{t('workspace.members.email')}</th>
                                        <th className="px-4 py-3 text-left text-[11px] font-bold uppercase tracking-widest text-slate-500">{t('workspace.members.role')}</th>
                                        <th className="px-4 py-3 text-left text-[11px] font-bold uppercase tracking-widest text-slate-500">{t('workspace.pendingInvitations.invitedBy')}</th>
                                        <th className="px-4 py-3 text-left text-[11px] font-bold uppercase tracking-widest text-slate-500">{t('workspace.pendingInvitations.lastSent')}</th>
                                        <th className="px-4 py-3 text-right text-[11px] font-bold uppercase tracking-widest text-slate-500">{t('workspace.members.actions')}</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-100">
                                    {isLoadingPendingInvitations ? (
                                        <tr>
                                            <td colSpan={5} className="px-4 py-6 text-center text-sm text-slate-500">
                                                {t('workspace.pendingInvitations.loading')}
                                            </td>
                                        </tr>
                                    ) : pendingInvitations.length === 0 ? (
                                        <tr>
                                            <td colSpan={5} className="px-4 py-6 text-center text-sm text-slate-500">
                                                {t('workspace.pendingInvitations.empty')}
                                            </td>
                                        </tr>
                                    ) : (
                                        pendingInvitations.map((invitation) => (
                                            <tr key={invitation.id} className="hover:bg-slate-50 transition-colors">
                                                <td className="px-4 py-3 font-medium text-slate-900">{invitation.email}</td>
                                                <td className="px-4 py-3">
                                                    <span className={`px-2 py-1 rounded-full text-[11px] font-semibold uppercase ${roleBadgeClass[invitation.role] || roleBadgeClass.member}`}>
                                                        {roleLabel(invitation.role)}
                                                    </span>
                                                </td>
                                                <td className="px-4 py-3 text-slate-600">{invitation.invited_by_email}</td>
                                                <td className="px-4 py-3 text-slate-600">{formatDate(invitation.last_sent_at || invitation.created_at)}</td>
                                                <td className="px-4 py-3 text-right">
                                                    {canManageMembers ? (
                                                        <div className="flex justify-end gap-2">
                                                            <button
                                                                type="button"
                                                                onClick={() => handleResendInvitation(invitation.id, invitation.email)}
                                                                disabled={resendInvitationMutation.isPending}
                                                                className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-60"
                                                            >
                                                                {t('workspace.pendingInvitations.resend')}
                                                            </button>
                                                            <button
                                                                type="button"
                                                                onClick={() => handleRevokeInvitation(invitation.id, invitation.email)}
                                                                disabled={revokeInvitationMutation.isPending}
                                                                className="rounded-lg border border-red-200 px-3 py-1.5 text-xs font-semibold text-red-600 hover:bg-red-50 disabled:opacity-60"
                                                            >
                                                                {t('workspace.pendingInvitations.revoke')}
                                                            </button>
                                                        </div>
                                                    ) : (
                                                        <span className="text-xs text-slate-400">{t('workspace.members.noActions')}</span>
                                                    )}
                                                </td>
                                            </tr>
                                        ))
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </div>

                    <div className="rounded-xl border border-slate-100">
                        <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3">
                            <div>
                                <h4 className="text-sm font-semibold text-slate-900">{t('workspace.invitationActivity.title')}</h4>
                                <p className="text-xs text-slate-500">{t('workspace.invitationActivity.subtitle')}</p>
                            </div>
                            <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-600">
                                {invitationHistory.length}
                            </span>
                        </div>
                        <div className="overflow-x-auto">
                            <table className="w-full min-w-[760px]">
                                <thead className="bg-slate-50 border-b border-slate-100">
                                    <tr>
                                        <th className="px-4 py-3 text-left text-[11px] font-bold uppercase tracking-widest text-slate-500">{t('workspace.members.email')}</th>
                                        <th className="px-4 py-3 text-left text-[11px] font-bold uppercase tracking-widest text-slate-500">{t('workspace.members.role')}</th>
                                        <th className="px-4 py-3 text-left text-[11px] font-bold uppercase tracking-widest text-slate-500">{t('workspace.members.status')}</th>
                                        <th className="px-4 py-3 text-left text-[11px] font-bold uppercase tracking-widest text-slate-500">{t('workspace.invitationActivity.resolved')}</th>
                                        <th className="px-4 py-3 text-left text-[11px] font-bold uppercase tracking-widest text-slate-500">{t('workspace.invitationActivity.acceptedBy')}</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-100">
                                    {isLoadingInvitationHistory ? (
                                        <tr>
                                            <td colSpan={5} className="px-4 py-6 text-center text-sm text-slate-500">
                                                {t('workspace.invitationActivity.loading')}
                                            </td>
                                        </tr>
                                    ) : invitationHistory.length === 0 ? (
                                        <tr>
                                            <td colSpan={5} className="px-4 py-6 text-center text-sm text-slate-500">
                                                {t('workspace.invitationActivity.empty')}
                                            </td>
                                        </tr>
                                    ) : (
                                        invitationHistory.map((invitation) => (
                                            <tr key={invitation.id} className="hover:bg-slate-50 transition-colors">
                                                <td className="px-4 py-3 font-medium text-slate-900">{invitation.email}</td>
                                                <td className="px-4 py-3">
                                                    <span className={`px-2 py-1 rounded-full text-[11px] font-semibold uppercase ${roleBadgeClass[invitation.role] || roleBadgeClass.member}`}>
                                                        {roleLabel(invitation.role)}
                                                    </span>
                                                </td>
                                                <td className="px-4 py-3">
                                                    <span className={`px-2 py-1 rounded-full text-[11px] font-semibold uppercase ${invitationStatusBadgeClass[invitation.status] || invitationStatusBadgeClass.pending}`}>
                                                        {invitationStatusLabel(invitation.status)}
                                                    </span>
                                                </td>
                                                <td className="px-4 py-3 text-slate-600">{formatDate(invitation.responded_at || invitation.created_at)}</td>
                                                <td className="px-4 py-3 text-slate-600">{invitation.accepted_by_email || t('workspace.members.noActions')}</td>
                                            </tr>
                                        ))
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </section>

                <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm space-y-4">
                    <h3 className="text-lg font-bold text-slate-900">{t('workspace.ownership.title')}</h3>

                    {isOwner ? (
                        <div className="grid grid-cols-1 xl:grid-cols-[1fr_auto] gap-3">
                            <div className="space-y-2">
                                <label className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                                    {t('workspace.ownership.transferLabel')}
                                </label>
                                <div className="grid grid-cols-1 sm:grid-cols-[1fr_auto] gap-3">
                                    <select
                                        value={resolvedTransferTargetMembershipId}
                                        onChange={(event) => setTransferTargetMembershipId(event.target.value)}
                                        className="rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm"
                                    >
                                        <option value="">{t('workspace.ownership.selectMember')}</option>
                                        {members
                                            .filter((member) => member.user !== activeMembership?.user && member.is_active)
                                            .map((member) => (
                                                <option key={member.id} value={member.id}>
                                                    {member.user_name} ({member.user_email})
                                                </option>
                                            ))}
                                    </select>
                                    <button
                                        type="button"
                                        onClick={handleTransferOwnership}
                                        disabled={transferOwnershipMutation.isPending || !resolvedTransferTargetMembershipId}
                                        className="rounded-lg border border-slate-300 px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-70"
                                    >
                                        {transferOwnershipMutation.isPending ? t('workspace.ownership.transferring') : t('workspace.ownership.transfer')}
                                    </button>
                                </div>
                            </div>
                            <div className="xl:justify-self-end">
                                <button
                                    type="button"
                                    onClick={handleDeleteWorkspace}
                                    disabled={deleteWorkspaceMutation.isPending}
                                    className="rounded-lg border border-red-200 px-4 py-2.5 text-sm font-semibold text-red-600 hover:bg-red-50 disabled:opacity-70"
                                >
                                    {deleteWorkspaceMutation.isPending ? t('workspace.ownership.deleting') : t('workspace.ownership.deleteWorkspace')}
                                </button>
                            </div>
                        </div>
                    ) : (
                        <div className="flex items-center justify-between gap-3">
                            <p className="text-sm text-slate-500">{t('workspace.ownership.leaveHint')}</p>
                            <button
                                type="button"
                                onClick={handleLeaveWorkspace}
                                disabled={leaveWorkspaceMutation.isPending || !activeWorkspaceId}
                                className="rounded-lg border border-red-200 px-4 py-2.5 text-sm font-semibold text-red-600 hover:bg-red-50 disabled:opacity-70"
                            >
                                {leaveWorkspaceMutation.isPending ? t('workspace.ownership.leaving') : t('workspace.ownership.leave')}
                            </button>
                        </div>
                    )}
                </section>
            </div>
        </main>
    );
};

export default WorkspacePage;
