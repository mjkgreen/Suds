import { useEffect, useState } from 'react';
import { feedAdUnitId, prepareAds } from '@/lib/ads';
import { useAuthStore } from '@/stores/authStore';

/**
 * The ad unit for feed ads, or null when no ads should show: Suds Plus
 * members, before the subscription check has answered (so subscribers never
 * see a flash of ads), when consent wasn't given, and on web.
 */
export function useFeedAdUnit(): string | null {
  const isPremium = useAuthStore((s) => s.isPremium);
  const premiumChecked = useAuthStore((s) => s.premiumChecked);
  const wantAds = premiumChecked && !isPremium && !!feedAdUnitId;
  const [ready, setReady] = useState(false);

  useEffect(() => {
    if (!wantAds) return;
    let cancelled = false;
    prepareAds().then((ok) => {
      if (!cancelled) setReady(ok);
    });
    return () => {
      cancelled = true;
    };
  }, [wantAds]);

  return wantAds && ready ? feedAdUnitId : null;
}
