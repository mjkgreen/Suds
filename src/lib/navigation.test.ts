import { goBack } from './navigation';

function fakeRouter(canGoBack: boolean) {
  return { back: jest.fn(), canGoBack: () => canGoBack, replace: jest.fn() };
}

describe('goBack', () => {
  it('goes back when there is history', () => {
    const r = fakeRouter(true);
    goBack(r);
    expect(r.back).toHaveBeenCalled();
    expect(r.replace).not.toHaveBeenCalled();
  });

  it('falls back to the feed with no history', () => {
    const r = fakeRouter(false);
    goBack(r);
    expect(r.back).not.toHaveBeenCalled();
    expect(r.replace).toHaveBeenCalledWith('/(tabs)/feed');
  });

  it('uses the given fallback', () => {
    const r = fakeRouter(false);
    goBack(r, '/(tabs)/profile');
    expect(r.replace).toHaveBeenCalledWith('/(tabs)/profile');
  });
});
