import { Session, User } from '@supabase/supabase-js';
import { create } from 'zustand';
import { Profile } from '@/types/models';

interface AuthState {
  session: Session | null;
  user: User | null;
  profile: Profile | null;
  isLoading: boolean;
  /** Profile couldn't be loaded and there's no cached copy to show. */
  profileError: boolean;
  /** Has an active Suds Plus subscription. */
  isPremium: boolean;
  /** RevenueCat has answered at least once, so `isPremium` can be trusted. */
  premiumChecked: boolean;
  setSession: (session: Session | null) => void;
  setProfile: (profile: Profile | null) => void;
  setLoading: (loading: boolean) => void;
  setProfileError: (profileError: boolean) => void;
  setIsPremium: (isPremium: boolean) => void;
  signOut: () => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  session: null,
  user: null,
  profile: null,
  isLoading: true,
  profileError: false,
  isPremium: false,
  premiumChecked: false,
  setSession: (session) =>
    set({ session, user: session?.user ?? null }),
  setProfile: (profile) => set({ profile }),
  setLoading: (isLoading) => set({ isLoading }),
  setProfileError: (profileError) => set({ profileError }),
  setIsPremium: (isPremium) => set({ isPremium, premiumChecked: true }),
  signOut: () => set({ session: null, user: null, profile: null, profileError: false, isPremium: false, premiumChecked: false }),
}));
