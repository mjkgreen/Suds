import { useAuthStore } from './authStore';

describe('authStore', () => {
  beforeEach(() => {
    useAuthStore.setState({
      session: null,
      user: null,
      profile: null,
      isLoading: true,
      isPremium: false,
      premiumChecked: false,
    });
  });

  it('starts as a free user whose subscription is not yet known', () => {
    const state = useAuthStore.getState();
    expect(state.isPremium).toBe(false);
    expect(state.premiumChecked).toBe(false);
  });

  it('records the subscription status it is given', () => {
    useAuthStore.getState().setIsPremium(true);
    expect(useAuthStore.getState()).toMatchObject({ isPremium: true, premiumChecked: true });

    useAuthStore.getState().setIsPremium(false);
    expect(useAuthStore.getState()).toMatchObject({ isPremium: false, premiumChecked: true });
  });

  it('forgets the subscription on sign out', () => {
    useAuthStore.setState({
      session: {} as any,
      user: {} as any,
      profile: {} as any,
      isPremium: true,
      premiumChecked: true,
    });

    useAuthStore.getState().signOut();

    const state = useAuthStore.getState();
    expect(state.session).toBeNull();
    expect(state.user).toBeNull();
    expect(state.profile).toBeNull();
    expect(state.isPremium).toBe(false);
    expect(state.premiumChecked).toBe(false);
  });
});
