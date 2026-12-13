import type { Href } from 'expo-router';

type BackRouter = {
  back: () => void;
  canGoBack: () => boolean;
  replace: (href: Href) => void;
};

/**
 * Go back if there's somewhere to go back to; otherwise go to `fallback`.
 * A screen opened from a shared link or a reload has no history, so a plain
 * router.back() did nothing and left people stuck on screens with no nav.
 */
export function goBack(router: BackRouter, fallback: Href = '/(tabs)/feed'): void {
  if (router.canGoBack()) router.back();
  else router.replace(fallback);
}
