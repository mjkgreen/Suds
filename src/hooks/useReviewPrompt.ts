import { useEffect } from 'react';
import { AppState, Platform } from 'react-native';
import { maybeRequestReview } from '@/lib/reviewPrompt';
import { useSessionStore } from '@/stores/sessionStore';

/**
 * Checks for a due rating prompt when a signed-in screen first shows and
 * whenever the app returns to the foreground. See src/lib/reviewPrompt.ts.
 */
export function useReviewPrompt(ready: boolean) {
  useEffect(() => {
    if (!ready || Platform.OS === 'web') return;
    const check = () =>
      void maybeRequestReview({ isNightOutInProgress: () => !!useSessionStore.getState().activeSession });
    check();
    const sub = AppState.addEventListener('change', (state) => {
      if (state === 'active') check();
    });
    return () => sub.remove();
  }, [ready]);
}
