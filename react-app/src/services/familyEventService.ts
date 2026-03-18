export type FamilyEventStatus = 'planning' | 'booking' | 'ready' | 'completed';

export type FamilyEventType =
  | 'birthday'
  | 'anniversary'
  | 'trip'
  | 'gathering'
  | 'school'
  | 'other';

export type FamilyEventChecklistKey =
  | 'guest_list'
  | 'budget'
  | 'venue'
  | 'food'
  | 'reminders';

export interface FamilyEventChecklistItem {
  id: string;
  key: FamilyEventChecklistKey;
  done: boolean;
}

export interface FamilyEvent {
  id: string;
  title: string;
  event_type: FamilyEventType;
  status: FamilyEventStatus;
  date: string;
  location: string;
  budget: number;
  host_name: string;
  attendee_names: string[];
  notes: string;
  checklist: FamilyEventChecklistItem[];
  created_at: string;
  updated_at: string;
}

export interface CreateFamilyEventPayload {
  title: string;
  event_type: FamilyEventType;
  date: string;
  location?: string;
  budget?: number | string;
  host_name: string;
  attendee_names?: string[];
  notes?: string;
}

const STORAGE_KEY_PREFIX = 'family_events';
const FALLBACK_SCOPE = 'personal';

const resolveWorkspaceScope = (workspaceId?: string | null) => {
  return workspaceId || FALLBACK_SCOPE;
};

export const getFamilyEventStorageKey = (workspaceId?: string | null) => {
  return `${STORAGE_KEY_PREFIX}:${resolveWorkspaceScope(workspaceId)}`;
};

const buildId = () => {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `family-event-${Date.now()}-${Math.random().toString(16).slice(2)}`;
};

const buildDefaultChecklist = (): FamilyEventChecklistItem[] => {
  return [
    { id: buildId(), key: 'guest_list', done: false },
    { id: buildId(), key: 'budget', done: false },
    { id: buildId(), key: 'venue', done: false },
    { id: buildId(), key: 'food', done: false },
    { id: buildId(), key: 'reminders', done: false },
  ];
};

const normalizeMoney = (value?: number | string) => {
  if (typeof value === 'number') {
    return Number.isFinite(value) ? value : 0;
  }

  const parsed = Number(value || 0);
  return Number.isFinite(parsed) ? parsed : 0;
};

const normalizeAttendees = (value?: string[]) => {
  return Array.from(
    new Set(
      (value || [])
        .map((item) => item.trim())
        .filter(Boolean),
    ),
  );
};

const sortEvents = (events: FamilyEvent[]) => {
  return [...events].sort((left, right) => {
    const leftTime = new Date(left.date).getTime();
    const rightTime = new Date(right.date).getTime();
    return leftTime - rightTime;
  });
};

const readEvents = (workspaceId?: string | null): FamilyEvent[] => {
  if (typeof window === 'undefined') {
    return [];
  }

  const raw = window.localStorage.getItem(getFamilyEventStorageKey(workspaceId));
  if (!raw) {
    return [];
  }

  try {
    const parsed = JSON.parse(raw) as FamilyEvent[];
    if (!Array.isArray(parsed)) {
      return [];
    }
    return sortEvents(parsed);
  } catch {
    return [];
  }
};

const writeEvents = (workspaceId: string | null | undefined, events: FamilyEvent[]) => {
  if (typeof window === 'undefined') {
    return [];
  }

  const nextEvents = sortEvents(events);
  window.localStorage.setItem(getFamilyEventStorageKey(workspaceId), JSON.stringify(nextEvents));
  return nextEvents;
};

const getNextStatus = (status: FamilyEventStatus): FamilyEventStatus => {
  if (status === 'planning') return 'booking';
  if (status === 'booking') return 'ready';
  return 'completed';
};

export const familyEventService = {
  list(workspaceId?: string | null) {
    return readEvents(workspaceId);
  },

  create(workspaceId: string | null | undefined, payload: CreateFamilyEventPayload) {
    const now = new Date().toISOString();
    const nextEvent: FamilyEvent = {
      id: buildId(),
      title: payload.title.trim(),
      event_type: payload.event_type,
      status: 'planning',
      date: payload.date,
      location: (payload.location || '').trim(),
      budget: normalizeMoney(payload.budget),
      host_name: payload.host_name.trim(),
      attendee_names: normalizeAttendees(payload.attendee_names),
      notes: (payload.notes || '').trim(),
      checklist: buildDefaultChecklist(),
      created_at: now,
      updated_at: now,
    };

    const current = readEvents(workspaceId);
    return writeEvents(workspaceId, [...current, nextEvent]);
  },

  advanceStatus(workspaceId: string | null | undefined, eventId: string) {
    const current = readEvents(workspaceId);
    return writeEvents(
      workspaceId,
      current.map((event) =>
        event.id === eventId
          ? {
              ...event,
              status: getNextStatus(event.status),
              updated_at: new Date().toISOString(),
            }
          : event,
      ),
    );
  },

  toggleChecklistItem(workspaceId: string | null | undefined, eventId: string, itemId: string) {
    const current = readEvents(workspaceId);
    return writeEvents(
      workspaceId,
      current.map((event) =>
        event.id === eventId
          ? {
              ...event,
              checklist: event.checklist.map((item) =>
                item.id === itemId
                  ? {
                      ...item,
                      done: !item.done,
                    }
                  : item,
              ),
              updated_at: new Date().toISOString(),
            }
          : event,
      ),
    );
  },

  remove(workspaceId: string | null | undefined, eventId: string) {
    const current = readEvents(workspaceId);
    return writeEvents(
      workspaceId,
      current.filter((event) => event.id !== eventId),
    );
  },
};
