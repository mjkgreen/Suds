import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/lib/supabase';
import { patchFeedEntries } from '@/lib/feedCache';
import { useSessionStore } from '@/stores/sessionStore';
import { Session, SessionWithRole } from '@/types/models';
import { useLiveActivity, resumeActivity } from './useLiveActivity';
import * as LiveActivityBridge from 'suds-live-activity-bridge';
import { markReviewEligible } from '@/lib/reviewPrompt';

export function useActiveSession() {
  return useSessionStore((s) => s.activeSession);
}

export function useStartSession() {
  const setActiveSession = useSessionStore((s) => s.setActiveSession);
  const queryClient = useQueryClient();
  const { startActivity } = useLiveActivity();

  return useMutation({
    mutationFn: async ({ userId, title }: { userId: string; title?: string }) => {
      const { data, error } = await supabase
        .from('sessions')
        .insert({ user_id: userId, title: title ?? null })
        .select()
        .single();
      if (error) throw error;
      return { ...data, my_role: 'host' } as SessionWithRole;
    },
    onSuccess: (session) => {
      setActiveSession(session);
      queryClient.invalidateQueries({ queryKey: ['feed'] });
      startActivity({ sessionTitle: session.title ?? 'Session', drinkCount: 0 });
      // Counts even if the night later ends automatically (server-side).
      void markReviewEligible();
    },
  });
}

export function useEndSession() {
  const { setActiveSession } = useSessionStore();
  const queryClient = useQueryClient();
  const { endActivity } = useLiveActivity();

  return useMutation({
    // End it on screen right away; put it back if the update fails.
    onMutate: (sessionId: string) => {
      const previous = useSessionStore.getState().activeSession;
      const endedAt = new Date().toISOString();
      if (previous?.id === sessionId) setActiveSession(null);
      const rollbackFeeds = patchFeedEntries(queryClient, (entry) =>
        entry.type === 'session' && entry.session_id === sessionId ? { ...entry, ended_at: endedAt } : entry,
      );
      return {
        endedAt,
        rollback: () => {
          if (previous?.id === sessionId) setActiveSession(previous);
          rollbackFeeds();
        },
      };
    },
    mutationFn: async (sessionId: string) => {
      const { error } = await supabase
        .from('sessions')
        .update({ ended_at: new Date().toISOString() })
        .eq('id', sessionId);
      if (error) throw error;
    },
    onSuccess: () => {
      endActivity();
      void markReviewEligible();
    },
    onError: (_err, _sessionId, context) => {
      context?.rollback();
    },
    onSettled: (_data, _err, sessionId) => {
      queryClient.invalidateQueries({ queryKey: ['feed'] });
      queryClient.invalidateQueries({ queryKey: ['my-feed'] });
      queryClient.invalidateQueries({ queryKey: ['sessionMembers'] });
      queryClient.invalidateQueries({ queryKey: ['sessionDetail', sessionId] });
      queryClient.invalidateQueries({ queryKey: ['openSession'] });
    },
  });
}

export function useLeaveSession() {
  const { setActiveSession } = useSessionStore();
  const queryClient = useQueryClient();
  const { endActivity } = useLiveActivity();

  return useMutation({
    onMutate: ({ sessionId }: { sessionId: string; userId: string }) => {
      const previous = useSessionStore.getState().activeSession;
      if (previous?.id === sessionId) setActiveSession(null);
      return { rollback: () => { if (previous?.id === sessionId) setActiveSession(previous); } };
    },
    mutationFn: async ({ sessionId, userId }: { sessionId: string; userId: string }) => {
      const { error } = await supabase
        .from('session_members')
        .delete()
        .eq('session_id', sessionId)
        .eq('user_id', userId);
      if (error) throw error;
    },
    onSuccess: () => {
      endActivity();
    },
    onError: (_err, _vars, context) => {
      context?.rollback();
    },
    onSettled: (_data, _err, { sessionId }) => {
      queryClient.invalidateQueries({ queryKey: ['feed'] });
      queryClient.invalidateQueries({ queryKey: ['my-feed'] });
      queryClient.invalidateQueries({ queryKey: ['sessionMembers', sessionId] });
      queryClient.invalidateQueries({ queryKey: ['openSession'] });
    },
  });
}

export function useDeleteSession() {
  const { activeSession, setActiveSession } = useSessionStore();
  const queryClient = useQueryClient();
  const { endActivity } = useLiveActivity();

  return useMutation({
    /**
     * deleteOwnDrinks: also delete the caller's own drinks from the night out.
     * Otherwise they (and everyone else's) stay in history as separate drinks.
     */
    mutationFn: async ({ sessionId, deleteOwnDrinks }: { sessionId: string; deleteOwnDrinks: boolean }) => {
      const { error } = await supabase.rpc('delete_session_with_drinks', {
        p_session_id: sessionId,
        p_delete_own_drinks: deleteOwnDrinks,
      });
      if (error) throw error;
    },
    onSuccess: (_data, { sessionId }) => {
      if (activeSession?.id === sessionId) {
        setActiveSession(null);
        endActivity();
      }
      queryClient.invalidateQueries({ queryKey: ['feed'] });
      queryClient.invalidateQueries({ queryKey: ['openSession'] });
      queryClient.invalidateQueries({ queryKey: ['sessionDetail', sessionId] });
      queryClient.invalidateQueries({ queryKey: ['drinkLogs'] });
      queryClient.invalidateQueries({ queryKey: ['my-feed'] });
      queryClient.invalidateQueries({ queryKey: ['sessionDrinks', sessionId] });
      queryClient.invalidateQueries({ queryKey: ['userStats'] });
      queryClient.invalidateQueries({ queryKey: ['milestones'] });
      queryClient.invalidateQueries({ queryKey: ['streaks'] });
      queryClient.invalidateQueries({ queryKey: ['advancedStats'] });
      queryClient.invalidateQueries({ queryKey: ['mapLogs'] });
      queryClient.invalidateQueries({ queryKey: ['sessionRoutes'] });
    },
  });
}

export function useMyOpenSession(userId: string | undefined) {
  const setActiveSession = useSessionStore((s) => s.setActiveSession);

  return useQuery({
    queryKey: ['openSession', userId],
    queryFn: async () => {
      const { data, error } = await supabase
        .rpc('get_my_active_session')
        .maybeSingle();
      if (error) throw error;
      const session = data as SessionWithRole | null;
      setActiveSession(session);
      if (session) {
        // Restore the JS timer so elapsed time, BAC, and drink count sync resume
        // after a force-kill or background restart without a new startActivity call.
        resumeActivity(session);
      } else {
        // Clean up any orphaned Live Activities from a previous force-kill
        LiveActivityBridge.endAllActivities().catch(() => {});
      }
      return session;
    },
    enabled: !!userId,
  });
}

export function useSessionDrinks(sessionId: string | undefined) {
  return useQuery({
    queryKey: ['sessionDrinks', sessionId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('drink_logs')
        .select('*')
        .eq('session_id', sessionId!)
        .order('logged_at', { ascending: true });
      if (error) throw error;
      return data;
    },
    enabled: !!sessionId,
    // Drinks logged in the app invalidate this query directly, and drinks
    // logged from the widget invalidate it via the quick-log signal
    // (useLiveActivity). The interval is only a fallback; polling every few
    // seconds was one of the largest sources of database load.
    refetchInterval: 60_000,
  });
}
