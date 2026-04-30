import React, { useMemo } from 'react';
import { NavLink } from 'react-router-dom';
import { useI18n } from '../contexts/I18nContext';
import { useWorkspaces } from '../hooks/api/useWorkspaces';
import useFamilyEvents from '../hooks/useFamilyEvents';
import { getActiveWorkspaceId } from '../services/api/storage';
import type { FamilyEvent } from '../services/familyEventService';
import { Badge } from './ui/badge';

interface DashboardFamilyEventsCardProps {
  readonly className?: string;
}

const statusBadgeVariant = {
  planning: 'secondary',
  booking: 'warning',
  ready: 'default',
  completed: 'success',
} as const;

const eventTypeIcons = {
  birthday: 'cake',
  anniversary: 'favorite',
  trip: 'flight_takeoff',
  gathering: 'celebration',
  school: 'school',
  other: 'event',
} as const;

const getChecklistProgress = (event: FamilyEvent) => {
  if (!event.checklist.length) {
    return 0;
  }

  const completedCount = event.checklist.filter((item) => item.done).length;
  return Math.round((completedCount / event.checklist.length) * 100);
};

export const DashboardFamilyEventsCard: React.FC<DashboardFamilyEventsCardProps> = ({ className = '' }) => {
  const { t, formatCurrency, formatDate, formatNumber } = useI18n();
  const activeWorkspaceId = getActiveWorkspaceId();
  const { memberships } = useWorkspaces();
  const { events, isLoading, isError } = useFamilyEvents(activeWorkspaceId);

  const activeMembership = useMemo(
    () =>
      memberships.find((membership) => membership.workspace.id === activeWorkspaceId)
      || memberships.find((membership) => membership.is_default)
      || null,
    [activeWorkspaceId, memberships],
  );

  const metrics = useMemo(() => {
    const uniqueAttendees = new Set(events.flatMap((event) => event.attendee_names));
    const totalBudget = events.reduce((sum, event) => sum + Number(event.budget || 0), 0);
    return {
      attendeeCount: uniqueAttendees.size,
      totalBudget,
    };
  }, [events]);

  const upcomingEvents = useMemo(() => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const nextThirtyDays = new Date(today);
    nextThirtyDays.setDate(nextThirtyDays.getDate() + 30);
    nextThirtyDays.setHours(23, 59, 59, 999);

    return events
      .filter((event) => event.status !== 'completed')
      .filter((event) => {
        const eventDate = new Date(event.date);
        return eventDate >= today && eventDate <= nextThirtyDays;
      })
      .slice(0, 3);
  }, [events]);

  return (
    <div className={`bg-white dark:bg-slate-900 p-6 rounded-lg border border-slate-200 dark:border-slate-800 shadow-sm ${className}`}>
      <div className="mb-4 flex items-start justify-between gap-3">
        <div>
          <h3 className="text-lg font-bold text-slate-900 dark:text-white">{t('dashboard.family.title')}</h3>
          <p className="text-xs text-slate-500 dark:text-slate-400">{t('dashboard.family.subtitle')}</p>
        </div>
        <NavLink
          to="/family-events"
          className="inline-flex items-center gap-1 rounded-lg border border-slate-200 dark:border-slate-700 px-3 py-2 text-xs font-semibold text-primary hover:bg-active-tint dark:hover:bg-slate-800"
        >
          <span className="material-symbols-outlined text-[16px]">open_in_new</span>
          {t('dashboard.family.manage')}
        </NavLink>
      </div>

      <div className="mb-4 grid grid-cols-2 gap-3">
        <div className="rounded-lg border border-slate-200 dark:border-slate-700 p-3">
          <p className="text-[11px] uppercase text-slate-500">{t('dashboard.family.upcoming')}</p>
          <p className="mt-1 text-sm font-bold text-slate-900 dark:text-white">{formatNumber(upcomingEvents.length)}</p>
        </div>
        <div className="rounded-lg border border-slate-200 dark:border-slate-700 p-3">
          <p className="text-[11px] uppercase text-slate-500">{t('dashboard.family.attendees')}</p>
          <p className="mt-1 text-sm font-bold text-slate-900 dark:text-white">{formatNumber(metrics.attendeeCount)}</p>
        </div>
      </div>

      <div className="mb-4 rounded-lg border border-slate-200 dark:border-slate-700 p-3">
        <p className="text-[11px] uppercase text-slate-500">{t('dashboard.family.budget')}</p>
        <div className="mt-1 flex items-center justify-between gap-3">
          <p className="text-sm font-bold text-slate-900 dark:text-white">{formatCurrency(metrics.totalBudget)}</p>
          <span className="text-xs text-slate-500 dark:text-slate-400">
            {activeWorkspaceId
              ? t('dashboard.family.scopeWorkspace', {
                  name: activeMembership?.workspace.name || t('familyEvents.panel.workspaceFallback'),
                })
              : t('dashboard.family.scopePersonal')}
          </span>
        </div>
      </div>

      {isLoading ? (
        <div className="rounded-lg border border-dashed border-slate-200 dark:border-slate-700 px-4 py-8 text-center">
          <span className="material-symbols-outlined text-[32px] text-slate-400">hourglass_top</span>
          <p className="mt-2 text-sm font-semibold text-slate-900 dark:text-white">
            {t('familyEvents.list.loading')}
          </p>
        </div>
      ) : isError ? (
        <div className="rounded-lg border border-dashed border-red-200 bg-red-50 px-4 py-8 text-center dark:border-red-900/60 dark:bg-red-950/30">
          <span className="material-symbols-outlined text-[32px] text-red-400">error</span>
          <p className="mt-2 text-sm font-semibold text-red-700 dark:text-red-300">
            {t('familyEvents.list.loadFailed')}
          </p>
        </div>
      ) : upcomingEvents.length === 0 ? (
        <div className="rounded-lg border border-dashed border-slate-200 dark:border-slate-700 px-4 py-8 text-center">
          <span className="material-symbols-outlined text-[34px] text-slate-400">event_busy</span>
          <p className="mt-3 text-sm font-semibold text-slate-900 dark:text-white">{t('dashboard.family.empty')}</p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">{t('dashboard.family.emptyHint')}</p>
        </div>
      ) : (
        <div className="space-y-3">
          {upcomingEvents.map((event) => (
            <div key={event.id} className="rounded-lg border border-slate-200 dark:border-slate-700 p-3">
              <div className="flex items-start justify-between gap-3">
                <div className="flex min-w-0 items-start gap-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-active-tint text-primary dark:bg-slate-800">
                    <span className="material-symbols-outlined text-[20px]">{eventTypeIcons[event.event_type]}</span>
                  </div>
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="truncate text-sm font-bold text-slate-900 dark:text-white">{event.title}</p>
                      <Badge variant={statusBadgeVariant[event.status]}>
                        {t(`familyEvents.status.${event.status}`)}
                      </Badge>
                    </div>
                    <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                      {formatDate(event.date)} • {event.attendee_names.length} {t('dashboard.family.people')}
                    </p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-xs font-semibold text-slate-900 dark:text-white">{formatCurrency(event.budget)}</p>
                  <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">
                    {t('dashboard.family.progress', { value: getChecklistProgress(event) })}
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default DashboardFamilyEventsCard;
