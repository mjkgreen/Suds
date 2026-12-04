import { useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/lib/supabase';
import { normalizeLabel } from '@/lib/drinkSearch';
import type { PlaceResult } from '@/hooks/usePlaceDrinkSearch';
import { showToast } from '@/stores/toastStore';
import type { Profile } from '@/types/models';

/**
 * What to stop suggesting: a person (by profile id) or a place (by name).
 * Stored in dismissed_suggestions (supabase/migrations/056), so it sticks
 * across devices. useSuggestedUsers and popular_places skip dismissed ones.
 * `label` is what the undo toast calls it.
 */
export type DismissTarget =
  | { kind: 'user'; id: string; label: string }
  | { kind: 'place'; name: string };

function queryKeyFor(target: DismissTarget, userId: string | undefined) {
  return [target.kind === 'user' ? 'suggestedUsers' : 'popularPlaces', userId];
}

export function useDismissSuggestion(userId: string | undefined) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (target: DismissTarget) => {
      const { data, error } = await supabase
        .from('dismissed_suggestions')
        .insert({ kind: target.kind, target: target.kind === 'user' ? target.id : target.name })
        .select('target')
        .single();
      // 23505: already dismissed (e.g. on another device). Nothing to do.
      if (error && error.code !== '23505') throw error;
      // The stored key (places are normalized by a trigger), for undo.
      return data?.target ?? (target.kind === 'user' ? target.id : normalizeLabel(target.name));
    },
    // Hide it right away; the refetch afterwards fills the gap with the next suggestion.
    onMutate: async (target) => {
      const key = queryKeyFor(target, userId);
      await queryClient.cancelQueries({ queryKey: key });
      const previous = queryClient.getQueryData(key);
      if (target.kind === 'user') {
        queryClient.setQueryData<Profile[]>(key, (old) => old?.filter((p) => p.id !== target.id));
      } else {
        const normalized = normalizeLabel(target.name);
        queryClient.setQueryData<PlaceResult[]>(key, (old) =>
          old?.filter((p) => normalizeLabel(p.place_name) !== normalized),
        );
      }
      return { key, previous };
    },
    onSuccess: (storedTarget, target, context) => {
      const label = target.kind === 'user' ? target.label : target.name;
      showToast(`We won't suggest ${label} again`, {
        action: {
          label: 'Undo',
          onPress: async () => {
            // Put it back where it was straight away, then delete the row.
            if (context) queryClient.setQueryData(context.key, context.previous);
            const { error } = await supabase
              .from('dismissed_suggestions')
              .delete()
              .eq('kind', target.kind)
              .eq('target', storedTarget);
            if (error) showToast(`Couldn't undo. Try again later.`);
            queryClient.invalidateQueries({ queryKey: queryKeyFor(target, userId) });
          },
        },
      });
    },
    onError: (_error, _target, context) => {
      if (context) queryClient.setQueryData(context.key, context.previous);
      showToast(`Couldn't hide that suggestion. Try again.`);
    },
    onSettled: (_data, _error, target) => {
      queryClient.invalidateQueries({ queryKey: queryKeyFor(target, userId) });
    },
  });
}
