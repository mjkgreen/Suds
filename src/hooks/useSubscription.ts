import { useQuery } from '@tanstack/react-query';
import { useEffect } from 'react';
import {
  getOfferings,
  identify,
  manageSubscription,
  onPlusChange,
  purchase,
  purchasesAvailable,
  restore,
  signOutPurchases,
} from '@/lib/revenuecat';
import { useAuthStore } from '@/stores/authStore';

/**
 * Keeps `isPremium` in the auth store matching the signed-in user's Suds Plus
 * subscription. Mount once, near the root.
 */
export function usePlusStatusSync(userId: string | undefined) {
  const setIsPremium = useAuthStore((s) => s.setIsPremium);

  useEffect(() => {
    if (!userId) {
      void signOutPurchases();
      return;
    }
    let cancelled = false;
    let unsubscribe = () => {};
    identify(userId)
      .then((isPlus) => {
        if (cancelled) return;
        setIsPremium(isPlus);
        unsubscribe = onPlusChange(setIsPremium);
      })
      .catch(() => {
        // Offline or store unavailable: treat as free for now. The SDK caches
        // the last known status, so a subscriber normally never gets here.
        if (!cancelled) setIsPremium(false);
      });
    return () => {
      cancelled = true;
      unsubscribe();
    };
  }, [userId, setIsPremium]);
}

/** Offerings and purchase actions for the paywall. */
export function useSubscription() {
  const isPremium = useAuthStore((s) => s.isPremium);
  const setIsPremium = useAuthStore((s) => s.setIsPremium);
  const available = purchasesAvailable();

  const offerings = useQuery({
    queryKey: ['revenuecat-offerings'],
    queryFn: getOfferings,
    enabled: available,
    staleTime: 5 * 60 * 1000,
  });

  return {
    isPremium,
    available,
    offering: offerings.data?.current ?? null,
    isLoading: offerings.isLoading,
    isError: offerings.isError,
    refetch: offerings.refetch,
    purchase: async (...args: Parameters<typeof purchase>) => {
      const outcome = await purchase(...args);
      if (outcome === 'purchased') setIsPremium(true);
      return outcome;
    },
    restore: async () => {
      const isPlus = await restore();
      setIsPremium(isPlus);
      return isPlus;
    },
    manage: manageSubscription,
  };
}
