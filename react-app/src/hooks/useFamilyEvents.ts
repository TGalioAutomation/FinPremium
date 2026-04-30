import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useAuth } from './api/useAuth';
import {
  familyEventService,
  type CreateFamilyEventPayload,
  type FamilyEvent,
} from '../services/familyEventService';

export const FAMILY_EVENTS_QUERY_KEY = ['family-events'];

export const useFamilyEvents = (workspaceId?: string | null) => {
  const { isAuthenticated } = useAuth();
  const queryClient = useQueryClient();

  const query = useQuery<FamilyEvent[], Error>({
    queryKey: [...FAMILY_EVENTS_QUERY_KEY, workspaceId || 'personal'],
    queryFn: familyEventService.list,
    enabled: isAuthenticated,
  });

  const invalidateEvents = () => {
    queryClient.invalidateQueries({ queryKey: FAMILY_EVENTS_QUERY_KEY });
  };

  const createMutation = useMutation({
    mutationFn: (payload: CreateFamilyEventPayload) => familyEventService.create(payload),
    onSuccess: invalidateEvents,
  });

  const advanceStatusMutation = useMutation({
    mutationFn: (event: FamilyEvent) => familyEventService.advanceStatus(event),
    onSuccess: invalidateEvents,
  });

  const toggleChecklistMutation = useMutation({
    mutationFn: ({ event, itemId }: { event: FamilyEvent; itemId: string }) =>
      familyEventService.toggleChecklistItem(event, itemId),
    onSuccess: invalidateEvents,
  });

  const deleteMutation = useMutation({
    mutationFn: (eventId: string) => familyEventService.remove(eventId),
    onSuccess: invalidateEvents,
  });

  return {
    events: query.data || [],
    isLoading: query.isLoading,
    isError: query.isError,
    error: query.error,
    isMutating:
      createMutation.isPending
      || advanceStatusMutation.isPending
      || toggleChecklistMutation.isPending
      || deleteMutation.isPending,
    createEvent: createMutation.mutateAsync,
    advanceStatus: advanceStatusMutation.mutateAsync,
    toggleChecklistItem: (event: FamilyEvent, itemId: string) =>
      toggleChecklistMutation.mutateAsync({ event, itemId }),
    deleteEvent: deleteMutation.mutateAsync,
  };
};

export default useFamilyEvents;
