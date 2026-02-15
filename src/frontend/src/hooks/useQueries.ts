import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useActor } from './useActor';
import type { ScheduleItem, UserProfile } from '../backend';
import { toast } from 'sonner';

// Query Keys
export const queryKeys = {
  scheduleItems: (startRange: bigint, endRange: bigint) => ['scheduleItems', startRange.toString(), endRange.toString()],
  currentUserProfile: ['currentUserProfile'],
};

// User Profile Queries
export function useGetCallerUserProfile() {
  const { actor, isFetching: actorFetching } = useActor();

  const query = useQuery<UserProfile | null>({
    queryKey: queryKeys.currentUserProfile,
    queryFn: async () => {
      if (!actor) throw new Error('Actor not available');
      return actor.getCallerUserProfile();
    },
    enabled: !!actor && !actorFetching,
    retry: false,
  });

  return {
    ...query,
    isLoading: actorFetching || query.isLoading,
    isFetched: !!actor && query.isFetched,
  };
}

export function useSaveCallerUserProfile() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (profile: UserProfile) => {
      if (!actor) throw new Error('Actor not available');
      await actor.saveCallerUserProfile(profile);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.currentUserProfile });
      toast.success('Profile saved successfully');
    },
    onError: (error: any) => {
      toast.error(error.message || 'Failed to save profile');
    },
  });
}

// Schedule Item Queries
export function useGetScheduleItemsByDateRange(startRange: bigint, endRange: bigint) {
  const { actor, isFetching: actorFetching } = useActor();

  return useQuery<ScheduleItem[]>({
    queryKey: queryKeys.scheduleItems(startRange, endRange),
    queryFn: async () => {
      if (!actor) return [];
      return actor.getScheduleItemsByDateRange(startRange, endRange);
    },
    enabled: !!actor && !actorFetching,
  });
}

export function useCreateScheduleItem() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      title,
      description,
      startTime,
      endTime,
    }: {
      title: string;
      description: string;
      startTime: bigint;
      endTime: bigint;
    }) => {
      if (!actor) throw new Error('Actor not available');
      await actor.createScheduleItem(title, description, startTime, endTime);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['scheduleItems'] });
      toast.success('Event created successfully');
    },
    onError: (error: any) => {
      toast.error(error.message || 'Failed to create event');
    },
  });
}

export function useUpdateScheduleItem() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ itemId, updatedItem }: { itemId: bigint; updatedItem: ScheduleItem }) => {
      if (!actor) throw new Error('Actor not available');
      await actor.updateScheduleItem(itemId, updatedItem);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['scheduleItems'] });
      toast.success('Event updated successfully');
    },
    onError: (error: any) => {
      toast.error(error.message || 'Failed to update event');
    },
  });
}

export function useDeleteScheduleItem() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (itemId: bigint) => {
      if (!actor) throw new Error('Actor not available');
      await actor.deleteScheduleItem(itemId);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['scheduleItems'] });
      toast.success('Event deleted successfully');
    },
    onError: (error: any) => {
      toast.error(error.message || 'Failed to delete event');
    },
  });
}
