import { useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/lib/supabase';
import { normalizeLabel } from '@/lib/drinkSearch';
import type { PlaceResult } from '@/hooks/usePlaceDrinkSearch';
import type { Profile } from '@/types/models';

/**
 * What to stop suggesting: a person (by profile id) or a place (by name).
 * Stored in dismissed_suggestions (supabase/migrations/056), so it sticks
 * across devices. useSuggestedUsers and popular_places skip dismissed ones.
 */
export type DismissTarget = { kind: 'user'; id: string } | { kind: 'place'; name: string };

export function useDismissSuggestion(userId: string | undefined) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (target: DismissTarget) => {
      const { error } = await supabase.from('dismissed_suggestions').insert({
        kind: target.kind,
        target: target.kind === 'user' ? target.id : target.name,
      });
      // 23505: already dismissed (e.g. on another device). Nothing to do.
      if (error && error.code !== '23505') throw error;
    },
    // Hide it right away; the refetch afterwards fills the gap with the next suggestion.
    onMutate: async (target) => {
      if (target.kind === 'user') {
        const key = ['suggestedUsers', userId];
        await queryClient.cancelQueries({ queryKey: key });
        const previous = queryClient.getQueryData<Profile[]>(key);
        queryClient.setQueryData<Profile[]>(key, (old) => old?.filter((p) => p.id !== target.id));
        return { key, previous };
      }
      const key = ['popularPlaces', userId];
      await queryClient.cancelQueries({ queryKey: key });
      const previous = queryClient.getQueryData<PlaceResult[]>(key);
      const normalized = normalizeLabel(target.name);
      queryClient.setQueryData<PlaceResult[]>(key, (old) =>
        old?.filter((p) => normalizeLabel(p.place_name) !== normalized),
      );
      return { key, previous };
    },
    onError: (_error, _target, context) => {
      if (context) queryClient.setQueryData(context.key, context.previous);
    },
    onSettled: (_data, _error, target) => {
      queryClient.invalidateQueries({
        queryKey: [target.kind === 'user' ? 'suggestedUsers' : 'popularPlaces', userId],
      });
    },
  });
}
