import { useEffect, useState } from 'react';
import {
  familyEventService,
  getFamilyEventStorageKey,
  type CreateFamilyEventPayload,
  type FamilyEvent,
} from '../services/familyEventService';

export const useFamilyEvents = (workspaceId?: string | null) => {
  const [events, setEvents] = useState<FamilyEvent[]>(() => familyEventService.list(workspaceId));

  useEffect(() => {
    setEvents(familyEventService.list(workspaceId));
  }, [workspaceId]);

  useEffect(() => {
    if (typeof window === 'undefined') {
      return undefined;
    }

    const storageKey = getFamilyEventStorageKey(workspaceId);
    const handleStorage = (event: StorageEvent) => {
      if (event.key && event.key !== storageKey) {
        return;
      }
      setEvents(familyEventService.list(workspaceId));
    };

    window.addEventListener('storage', handleStorage);
    return () => {
      window.removeEventListener('storage', handleStorage);
    };
  }, [workspaceId]);

  const createEvent = (payload: CreateFamilyEventPayload) => {
    const nextEvents = familyEventService.create(workspaceId, payload);
    setEvents(nextEvents);
  };

  const advanceStatus = (eventId: string) => {
    const nextEvents = familyEventService.advanceStatus(workspaceId, eventId);
    setEvents(nextEvents);
  };

  const toggleChecklistItem = (eventId: string, itemId: string) => {
    const nextEvents = familyEventService.toggleChecklistItem(workspaceId, eventId, itemId);
    setEvents(nextEvents);
  };

  const deleteEvent = (eventId: string) => {
    const nextEvents = familyEventService.remove(workspaceId, eventId);
    setEvents(nextEvents);
  };

  return {
    events,
    createEvent,
    advanceStatus,
    toggleChecklistItem,
    deleteEvent,
  };
};

export default useFamilyEvents;
