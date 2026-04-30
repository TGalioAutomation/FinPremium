import React, { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useI18n } from '../contexts/I18nContext';
import useFamilyEvents from '../hooks/useFamilyEvents';
import { useWorkspaceMembers, useWorkspaces } from '../hooks/api/useWorkspaces';
import { getActiveWorkspaceId } from '../services/api/storage';
import type { FamilyEvent, FamilyEventStatus, FamilyEventType } from '../services/familyEventService';
import { Badge } from '../components/ui/badge';
import { Button } from '../components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card';

type FormState = {
  title: string;
  event_type: FamilyEventType;
  date: string;
  location: string;
  budget: string;
  host_name: string;
  attendees: string;
  notes: string;
};

const statusBadgeVariant: Record<FamilyEventStatus, 'secondary' | 'warning' | 'default' | 'success'> = {
  planning: 'secondary',
  booking: 'warning',
  ready: 'default',
  completed: 'success',
};

const eventTypeIcons: Record<FamilyEventType, string> = {
  birthday: 'cake',
  anniversary: 'favorite',
  trip: 'flight_takeoff',
  gathering: 'celebration',
  school: 'school',
  other: 'event',
};

const buildInitialForm = (hostName?: string | null): FormState => ({
  title: '',
  event_type: 'birthday',
  date: '',
  location: '',
  budget: '',
  host_name: hostName || '',
  attendees: '',
  notes: '',
});

const parseAttendees = (raw: string) => {
  return Array.from(
    new Set(
      raw
        .split(',')
        .map((item) => item.trim())
        .filter(Boolean),
    ),
  );
};

const getChecklistProgress = (event: FamilyEvent) => {
  if (!event.checklist.length) {
    return 0;
  }
  const completedCount = event.checklist.filter((item) => item.done).length;
  return Math.round((completedCount / event.checklist.length) * 100);
};

const getNextStatus = (status: FamilyEventStatus): FamilyEventStatus | null => {
  if (status === 'planning') return 'booking';
  if (status === 'booking') return 'ready';
  if (status === 'ready') return 'completed';
  return null;
};

const FamilyEventsPage: React.FC = () => {
  const { user } = useAuth();
  const { t, formatCurrency, formatDate, formatNumber } = useI18n();
  const activeWorkspaceId = getActiveWorkspaceId();
  const { memberships } = useWorkspaces();
  const { members } = useWorkspaceMembers(activeWorkspaceId || undefined);
  const { events, isLoading, isError, isMutating, createEvent, advanceStatus, toggleChecklistItem, deleteEvent } = useFamilyEvents(activeWorkspaceId);
  const [form, setForm] = useState<FormState>(() => buildInitialForm(user?.full_name));
  const [formError, setFormError] = useState('');
  const resolvedHostName = form.host_name.trim() || user?.full_name?.trim() || '';

  const activeMembership =
    memberships.find((membership) => membership.workspace.id === activeWorkspaceId)
    || memberships.find((membership) => membership.is_default)
    || null;

  const scopeLabel = activeWorkspaceId
    ? t('familyEvents.scope.workspace', { name: activeMembership?.workspace.name || t('familyEvents.panel.workspaceFallback') })
    : t('familyEvents.scope.personal');

  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const next30Days = new Date(today);
  next30Days.setDate(next30Days.getDate() + 30);
  next30Days.setHours(23, 59, 59, 999);

  const upcomingEvents = events.filter((event) => {
    const eventDate = new Date(event.date);
    return eventDate >= today && eventDate <= next30Days && event.status !== 'completed';
  });

  const uniqueAttendees = Array.from(new Set(events.flatMap((event) => event.attendee_names)));
  const totalBudget = events.reduce((sum, event) => sum + Number(event.budget || 0), 0);
  const completedChecklistItems = events.reduce(
    (sum, event) => sum + event.checklist.filter((item) => item.done).length,
    0,
  );
  const totalChecklistItems = events.reduce((sum, event) => sum + event.checklist.length, 0);
  const checklistCompletion = totalChecklistItems ? Math.round((completedChecklistItems / totalChecklistItems) * 100) : 0;

  const suggestedMembers = Array.from(
    new Set(
      members
        .map((member) => member.user_name || member.user_email)
        .filter(Boolean),
    ),
  );

  const handleFieldChange = (field: keyof FormState, value: string) => {
    setForm((current) => ({
      ...current,
      [field]: value,
    }));
  };

  const handleAddSuggestedAttendee = (name: string) => {
    const attendees = parseAttendees(form.attendees);
    if (attendees.includes(name)) {
      return;
    }

    handleFieldChange('attendees', [...attendees, name].join(', '));
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setFormError('');

    if (!form.title.trim()) {
      setFormError(t('familyEvents.form.errors.titleRequired'));
      return;
    }

    if (!form.date) {
      setFormError(t('familyEvents.form.errors.dateRequired'));
      return;
    }

    if (!resolvedHostName) {
      setFormError(t('familyEvents.form.errors.hostRequired'));
      return;
    }

    createEvent({
      title: form.title,
      event_type: form.event_type,
      date: form.date,
      location: form.location,
      budget: form.budget,
      host_name: resolvedHostName,
      attendee_names: parseAttendees(form.attendees),
      notes: form.notes,
    });

    setForm(buildInitialForm(resolvedHostName));
    try {
      await createEvent({
        title: form.title,
        event_type: form.event_type,
        date: form.date,
        location: form.location,
        budget: form.budget,
        host_name: resolvedHostName,
        attendee_names: parseAttendees(form.attendees),
        notes: form.notes,
      });

      setForm(buildInitialForm(resolvedHostName));
    } catch {
      setFormError(t('familyEvents.form.errors.createFailed'));
    }
  };

  const handleDelete = async (eventId: string) => {
    if (!window.confirm(t('familyEvents.deleteConfirm'))) {
      return;
    }

    try {
      await deleteEvent(eventId);
    } catch {
      setFormError(t('familyEvents.form.errors.deleteFailed'));
    }
  };

  const handleAdvanceStatus = async (familyEvent: FamilyEvent) => {
    try {
      await advanceStatus(familyEvent);
    } catch {
      setFormError(t('familyEvents.form.errors.updateFailed'));
    }
  };

  const handleToggleChecklistItem = async (familyEvent: FamilyEvent, itemId: string) => {
    try {
      await toggleChecklistItem(familyEvent, itemId);
    } catch {
      setFormError(t('familyEvents.form.errors.updateFailed'));
    }
  };

  return (
    <main className="flex-1 overflow-y-auto p-4 sm:p-8">
      <div className="mx-auto flex max-w-7xl flex-col gap-6 pb-8">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
          <div>
            <h1 className="text-[26px] font-bold leading-tight text-slate-900 dark:text-white">
              {t('familyEvents.title')}
            </h1>
            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
              {t('familyEvents.subtitle')}
            </p>
          </div>
          <Badge variant="default" className="w-fit px-3 py-1 text-[12px] normal-case tracking-normal">
            {scopeLabel}
          </Badge>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <Card>
            <CardContent className="flex items-center gap-4 p-5">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-50 text-primary dark:bg-blue-500/10">
                <span className="material-symbols-outlined text-[24px]">event</span>
              </div>
              <div>
                <p className="text-sm text-slate-500 dark:text-slate-400">{t('familyEvents.summary.totalEvents')}</p>
                <p className="text-2xl font-bold text-slate-900 dark:text-white">{formatNumber(events.length)}</p>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="flex items-center gap-4 p-5">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-amber-50 text-amber-600 dark:bg-amber-500/10">
                <span className="material-symbols-outlined text-[24px]">schedule</span>
              </div>
              <div>
                <p className="text-sm text-slate-500 dark:text-slate-400">{t('familyEvents.summary.upcoming')}</p>
                <p className="text-2xl font-bold text-slate-900 dark:text-white">{formatNumber(upcomingEvents.length)}</p>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="flex items-center gap-4 p-5">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600 dark:bg-emerald-500/10">
                <span className="material-symbols-outlined text-[24px]">groups</span>
              </div>
              <div>
                <p className="text-sm text-slate-500 dark:text-slate-400">{t('familyEvents.summary.attendees')}</p>
                <p className="text-2xl font-bold text-slate-900 dark:text-white">{formatNumber(uniqueAttendees.length)}</p>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="flex items-center gap-4 p-5">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-purple-50 text-purple-600 dark:bg-purple-500/10">
                <span className="material-symbols-outlined text-[24px]">account_balance_wallet</span>
              </div>
              <div>
                <p className="text-sm text-slate-500 dark:text-slate-400">{t('familyEvents.summary.budget')}</p>
                <p className="text-2xl font-bold text-slate-900 dark:text-white">{formatCurrency(totalBudget)}</p>
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
          <div className="space-y-6 xl:col-span-5">
            <Card>
              <CardHeader>
                <CardTitle>{t('familyEvents.create.title')}</CardTitle>
                <CardDescription>{t('familyEvents.create.subtitle')}</CardDescription>
              </CardHeader>
              <CardContent>
                <form className="space-y-4" onSubmit={handleSubmit}>
                  <div className="space-y-2">
                    <label className="text-sm font-semibold text-slate-700 dark:text-slate-200">
                      {t('familyEvents.form.title')}
                    </label>
                    <input
                      type="text"
                      value={form.title}
                      onChange={(event) => handleFieldChange('title', event.target.value)}
                      className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 outline-none transition-colors focus:border-primary dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                    />
                  </div>

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div className="space-y-2">
                      <label className="text-sm font-semibold text-slate-700 dark:text-slate-200">
                        {t('familyEvents.form.type')}
                      </label>
                      <select
                        value={form.event_type}
                        onChange={(event) => handleFieldChange('event_type', event.target.value as FamilyEventType)}
                        className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 outline-none transition-colors focus:border-primary dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                      >
                        {(['birthday', 'anniversary', 'trip', 'gathering', 'school', 'other'] as FamilyEventType[]).map((type) => (
                          <option key={type} value={type}>
                            {t(`familyEvents.type.${type}`)}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="space-y-2">
                      <label className="text-sm font-semibold text-slate-700 dark:text-slate-200">
                        {t('familyEvents.form.date')}
                      </label>
                      <input
                        type="date"
                        value={form.date}
                        onChange={(event) => handleFieldChange('date', event.target.value)}
                        className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 outline-none transition-colors focus:border-primary dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div className="space-y-2">
                      <label className="text-sm font-semibold text-slate-700 dark:text-slate-200">
                        {t('familyEvents.form.location')}
                      </label>
                      <input
                        type="text"
                        value={form.location}
                        onChange={(event) => handleFieldChange('location', event.target.value)}
                        className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 outline-none transition-colors focus:border-primary dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                      />
                    </div>

                    <div className="space-y-2">
                      <label className="text-sm font-semibold text-slate-700 dark:text-slate-200">
                        {t('familyEvents.form.budget')}
                      </label>
                      <input
                        type="number"
                        min="0"
                        value={form.budget}
                        onChange={(event) => handleFieldChange('budget', event.target.value)}
                        className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 outline-none transition-colors focus:border-primary dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <label className="text-sm font-semibold text-slate-700 dark:text-slate-200">
                      {t('familyEvents.form.host')}
                    </label>
                    <input
                      type="text"
                      value={form.host_name}
                      onChange={(event) => handleFieldChange('host_name', event.target.value)}
                      placeholder={user?.full_name || ''}
                      className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 outline-none transition-colors focus:border-primary dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                    />
                  </div>

                  <div className="space-y-2">
                    <label className="text-sm font-semibold text-slate-700 dark:text-slate-200">
                      {t('familyEvents.form.attendees')}
                    </label>
                    <input
                      type="text"
                      value={form.attendees}
                      onChange={(event) => handleFieldChange('attendees', event.target.value)}
                      placeholder={t('familyEvents.form.attendeesPlaceholder')}
                      className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 outline-none transition-colors focus:border-primary dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                    />
                  </div>

                  {!!suggestedMembers.length && (
                    <div className="space-y-2">
                      <p className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                        {t('familyEvents.form.memberSuggestions')}
                      </p>
                      <div className="flex flex-wrap gap-2">
                        {suggestedMembers.map((name) => (
                          <button
                            key={name}
                            type="button"
                            onClick={() => handleAddSuggestedAttendee(name)}
                            className="rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-xs font-medium text-slate-700 transition-colors hover:border-primary hover:text-primary dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                          >
                            {name}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  <div className="space-y-2">
                    <label className="text-sm font-semibold text-slate-700 dark:text-slate-200">
                      {t('familyEvents.form.notes')}
                    </label>
                    <textarea
                      value={form.notes}
                      onChange={(event) => handleFieldChange('notes', event.target.value)}
                      placeholder={t('familyEvents.form.notesPlaceholder')}
                      rows={4}
                      className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 outline-none transition-colors focus:border-primary dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                    />
                  </div>

                  {formError && (
                    <div className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-600 dark:border-red-900/60 dark:bg-red-950/30 dark:text-red-300">
                      {formError}
                    </div>
                  )}

                  <Button type="submit" className="w-full" disabled={isMutating}>
                    <span className="material-symbols-outlined text-[18px]">add</span>
                    {t('familyEvents.form.addEvent')}
                  </Button>
                </form>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>{t('familyEvents.panel.workspaceTitle')}</CardTitle>
                <CardDescription>{t('familyEvents.panel.workspaceSubtitle')}</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-700 dark:bg-slate-800/80">
                  <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                    {activeMembership?.workspace.name || t('familyEvents.panel.workspaceFallback')}
                  </p>
                  <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                    {activeWorkspaceId ? t('familyEvents.panel.workspaceScoped') : t('familyEvents.panel.personalScoped')}
                  </p>
                </div>

                <div className="rounded-xl border border-dashed border-slate-200 p-4 dark:border-slate-700">
                  <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                    {t('familyEvents.panel.progressTitle')}
                  </p>
                  <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                    {t('familyEvents.panel.progressSubtitle')}
                  </p>
                  <div className="mt-4 h-2 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                    <div
                      className="h-full rounded-full bg-primary transition-[width]"
                      style={{ width: `${checklistCompletion}%` }}
                    />
                  </div>
                  <p className="mt-2 text-sm font-semibold text-slate-700 dark:text-slate-200">
                    {t('familyEvents.panel.progressValue', { value: checklistCompletion })}
                  </p>
                </div>
              </CardContent>
            </Card>
          </div>

          <div className="xl:col-span-7">
            <Card className="h-full">
              <CardHeader>
                <CardTitle>{t('familyEvents.list.title')}</CardTitle>
                <CardDescription>{t('familyEvents.list.subtitle')}</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {isLoading ? (
                  <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-200 bg-slate-50 px-6 py-14 text-center dark:border-slate-700 dark:bg-slate-800/50">
                    <span className="material-symbols-outlined text-[42px] text-slate-400">hourglass_top</span>
                    <p className="mt-4 text-lg font-semibold text-slate-900 dark:text-slate-100">
                      {t('familyEvents.list.loading')}
                    </p>
                  </div>
                ) : isError ? (
                  <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-red-200 bg-red-50 px-6 py-14 text-center dark:border-red-900/60 dark:bg-red-950/30">
                    <span className="material-symbols-outlined text-[42px] text-red-400">error</span>
                    <p className="mt-4 text-lg font-semibold text-red-700 dark:text-red-300">
                      {t('familyEvents.list.loadFailed')}
                    </p>
                  </div>
                ) : !events.length ? (
                  <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-200 bg-slate-50 px-6 py-14 text-center dark:border-slate-700 dark:bg-slate-800/50">
                    <span className="material-symbols-outlined text-[42px] text-slate-400">event_busy</span>
                    <p className="mt-4 text-lg font-semibold text-slate-900 dark:text-slate-100">
                      {t('familyEvents.list.empty')}
                    </p>
                    <p className="mt-2 max-w-md text-sm text-slate-500 dark:text-slate-400">
                      {t('familyEvents.list.emptyHint')}
                    </p>
                  </div>
                ) : (
                  events.map((familyEvent) => {
                    const progress = getChecklistProgress(familyEvent);
                    const nextStatus = getNextStatus(familyEvent.status);

                    return (
                      <div
                        key={familyEvent.id}
                        className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900"
                      >
                        <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                          <div className="flex min-w-0 items-start gap-4">
                            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-active-tint text-primary dark:bg-slate-800">
                              <span className="material-symbols-outlined text-[24px]">
                                {eventTypeIcons[familyEvent.event_type]}
                              </span>
                            </div>
                            <div className="min-w-0">
                              <div className="flex flex-wrap items-center gap-2">
                                <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                                  {familyEvent.title}
                                </h2>
                                <Badge variant={statusBadgeVariant[familyEvent.status]}>
                                  {t(`familyEvents.status.${familyEvent.status}`)}
                                </Badge>
                              </div>
                              <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                                {t(`familyEvents.type.${familyEvent.event_type}`)} • {formatDate(familyEvent.date)}
                              </p>
                            </div>
                          </div>

                          <div className="flex flex-wrap items-center gap-2">
                            {nextStatus && (
                              <Button size="sm" variant="outline" disabled={isMutating} onClick={() => handleAdvanceStatus(familyEvent)}>
                                <span className="material-symbols-outlined text-[16px]">arrow_forward</span>
                                {t(`familyEvents.nextStatus.${nextStatus}`)}
                              </Button>
                            )}
                            <Button size="sm" variant="destructive" disabled={isMutating} onClick={() => handleDelete(familyEvent.id)}>
                              <span className="material-symbols-outlined text-[16px]">delete</span>
                              {t('familyEvents.actions.delete')}
                            </Button>
                          </div>
                        </div>

                        <div className="mt-5 grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-4">
                          <div className="rounded-xl bg-slate-50 px-4 py-3 dark:bg-slate-800/80">
                            <p className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                              {t('familyEvents.meta.host')}
                            </p>
                            <p className="mt-1 text-sm font-semibold text-slate-900 dark:text-slate-100">
                              {familyEvent.host_name}
                            </p>
                          </div>
                          <div className="rounded-xl bg-slate-50 px-4 py-3 dark:bg-slate-800/80">
                            <p className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                              {t('familyEvents.meta.location')}
                            </p>
                            <p className="mt-1 text-sm font-semibold text-slate-900 dark:text-slate-100">
                              {familyEvent.location || t('familyEvents.meta.locationFallback')}
                            </p>
                          </div>
                          <div className="rounded-xl bg-slate-50 px-4 py-3 dark:bg-slate-800/80">
                            <p className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                              {t('familyEvents.meta.attendees')}
                            </p>
                            <p className="mt-1 text-sm font-semibold text-slate-900 dark:text-slate-100">
                              {formatNumber(familyEvent.attendee_names.length)}
                            </p>
                          </div>
                          <div className="rounded-xl bg-slate-50 px-4 py-3 dark:bg-slate-800/80">
                            <p className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                              {t('familyEvents.meta.budget')}
                            </p>
                            <p className="mt-1 text-sm font-semibold text-slate-900 dark:text-slate-100">
                              {formatCurrency(familyEvent.budget)}
                            </p>
                          </div>
                        </div>

                        {!!familyEvent.attendee_names.length && (
                          <div className="mt-4 flex flex-wrap gap-2">
                            {familyEvent.attendee_names.map((name) => (
                              <span
                                key={`${familyEvent.id}-${name}`}
                                className="rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-700 dark:bg-slate-800 dark:text-slate-200"
                              >
                                {name}
                              </span>
                            ))}
                          </div>
                        )}

                        <div className="mt-5">
                          <div className="flex items-center justify-between gap-3">
                            <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                              {t('familyEvents.meta.checklist')}
                            </p>
                            <p className="text-sm font-semibold text-slate-500 dark:text-slate-400">
                              {t('familyEvents.meta.progress', { value: progress })}
                            </p>
                          </div>
                          <div className="mt-3 h-2 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                            <div
                              className="h-full rounded-full bg-primary transition-[width]"
                              style={{ width: `${progress}%` }}
                            />
                          </div>
                          <div className="mt-4 flex flex-wrap gap-2">
                            {familyEvent.checklist.map((item) => (
                              <button
                                key={item.id}
                                type="button"
                                disabled={isMutating}
                                onClick={() => handleToggleChecklistItem(familyEvent, item.id)}
                                className={`inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-xs font-semibold transition-colors ${
                                  item.done
                                    ? 'border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-900/50 dark:bg-emerald-950/30 dark:text-emerald-300'
                                    : 'border-slate-200 bg-white text-slate-600 hover:border-primary hover:text-primary dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300'
                                }`}
                              >
                                <span className="material-symbols-outlined text-[16px]">
                                  {item.done ? 'check_circle' : 'radio_button_unchecked'}
                                </span>
                                {t(`familyEvents.checklist.${item.key}`)}
                              </button>
                            ))}
                          </div>
                        </div>

                        <div className="mt-5 rounded-xl border border-dashed border-slate-200 px-4 py-3 dark:border-slate-700">
                          <p className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                            {t('familyEvents.form.notes')}
                          </p>
                          <p className="mt-1 text-sm text-slate-700 dark:text-slate-300">
                            {familyEvent.notes || t('familyEvents.meta.notesFallback')}
                          </p>
                        </div>
                      </div>
                    );
                  })
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </main>
  );
};

export default FamilyEventsPage;
