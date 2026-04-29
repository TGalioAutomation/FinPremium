import apiClient from './api/apiClient';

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
  budget: number | string;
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

const nextStatusByStatus: Record<FamilyEventStatus, FamilyEventStatus> = {
  planning: 'booking',
  booking: 'ready',
  ready: 'completed',
  completed: 'completed',
};

const sortEvents = (events: FamilyEvent[]) => {
  return [...events].sort((left, right) => {
    const leftTime = new Date(left.date).getTime();
    const rightTime = new Date(right.date).getTime();
    return leftTime - rightTime;
  });
};

export const familyEventService = {
  async list() {
    const response = await apiClient.get<FamilyEvent[]>('/family-events/');
    return sortEvents(response.data);
  },

  async create(payload: CreateFamilyEventPayload) {
    const response = await apiClient.post<FamilyEvent>('/family-events/', payload);
    return response.data;
  },

  async advanceStatus(event: FamilyEvent) {
    const response = await apiClient.patch<FamilyEvent>(`/family-events/${event.id}/status/`, {
      status: nextStatusByStatus[event.status],
    });
    return response.data;
  },

  async toggleChecklistItem(event: FamilyEvent, itemId: string) {
    const item = event.checklist.find((checklistItem) => checklistItem.id === itemId);
    if (!item) {
      throw new Error('Checklist item not found.');
    }

    const response = await apiClient.patch<FamilyEventChecklistItem>(
      `/family-events/${event.id}/checklist/${itemId}/`,
      { done: !item.done },
    );
    return response.data;
  },

  async remove(eventId: string) {
    await apiClient.delete(`/family-events/${eventId}/`);
  },
};
