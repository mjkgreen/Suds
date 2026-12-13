import { useMutation, useQuery, useQueryClient, UseQueryResult, UseMutationResult } from '@tanstack/react-query';
import { supabase } from '@/lib/supabase';

export interface NotificationPreferences {
  notify_likes: boolean;
  notify_comments: boolean;
  notify_follows: boolean;
  notify_session_invites: boolean;
  notify_mentions: boolean;
}

const DEFAULTS: NotificationPreferences = {
  notify_likes: true,
  notify_comments: true,
  notify_follows: true,
  notify_session_invites: true,
  notify_mentions: true,
};

export function useNotificationPreferences(
  userId: string | undefined
): UseQueryResult<NotificationPreferences> {
  return useQuery({
    queryKey: ['notification-preferences', userId],
    queryFn: async (): Promise<NotificationPreferences> => {
      // Ensure a row exists with defaults. ON CONFLICT DO NOTHING, so an
      // existing row is left alone (a plain insert logged a 409 every fetch).
      await supabase
        .from('notification_preferences')
        .upsert({ user_id: userId! }, { onConflict: 'user_id', ignoreDuplicates: true });

      const { data, error } = await supabase
        .from('notification_preferences')
        .select('notify_likes, notify_comments, notify_follows, notify_session_invites, notify_mentions')
        .eq('user_id', userId!)
        .single();

      if (error) throw error;
      return (data as NotificationPreferences) ?? DEFAULTS;
    },
    enabled: !!userId,
  });
}

export function useUpdateNotificationPreference(
  userId: string | undefined
): UseMutationResult<void, Error, Partial<NotificationPreferences>> {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (updates: Partial<NotificationPreferences>): Promise<void> => {
      const { error } = await supabase
        .from('notification_preferences')
        .update({ ...updates, updated_at: new Date().toISOString() })
        .eq('user_id', userId!);
      if (error) throw new Error(error.message);
    },
    onMutate: async (updates) => {
      await queryClient.cancelQueries({ queryKey: ['notification-preferences', userId] });
      const previous = queryClient.getQueryData<NotificationPreferences>([
        'notification-preferences',
        userId,
      ]);
      queryClient.setQueryData<NotificationPreferences>(
        ['notification-preferences', userId],
        (old) => ({ ...(old ?? DEFAULTS), ...updates })
      );
      return { previous };
    },
    onError: (_err, _updates, context) => {
      const ctx = context as { previous?: NotificationPreferences } | undefined;
      if (ctx?.previous) {
        queryClient.setQueryData(['notification-preferences', userId], ctx.previous);
      }
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ['notification-preferences', userId] });
    },
  });
}
