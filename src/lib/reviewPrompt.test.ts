jest.mock('@react-native-async-storage/async-storage', () => ({}));
jest.mock('expo-store-review', () => ({}));

import { maybeRequestReview, REVIEW_PROMPTED_KEY, ReviewDeps } from './reviewPrompt';

function makeDeps(overrides: Partial<ReviewDeps> = {}) {
  const store = new Map<string, string>();
  const deps: ReviewDeps & { requestReview: jest.Mock } = {
    getItem: async (k: string) => store.get(k) ?? null,
    setItem: async (k: string, v: string) => void store.set(k, v),
    isAvailable: async () => true,
    requestReview: jest.fn(async () => {}),
    wait: async () => {},
    ...overrides,
  } as any;
  return { deps, store };
}

describe('maybeRequestReview', () => {
  it('asks the first time and records it', async () => {
    const { deps, store } = makeDeps();
    expect(await maybeRequestReview(deps)).toBe(true);
    expect(deps.requestReview).toHaveBeenCalledTimes(1);
    expect(store.has(REVIEW_PROMPTED_KEY)).toBe(true);
  });

  it('never asks a second time', async () => {
    const { deps } = makeDeps();
    await maybeRequestReview(deps);
    expect(await maybeRequestReview(deps)).toBe(false);
    expect(deps.requestReview).toHaveBeenCalledTimes(1);
  });

  it('ignores a concurrent trigger', async () => {
    const { deps } = makeDeps();
    const results = await Promise.all([maybeRequestReview(deps), maybeRequestReview(deps)]);
    expect(results.filter(Boolean)).toHaveLength(1);
    expect(deps.requestReview).toHaveBeenCalledTimes(1);
  });

  it('does not use up the one ask when reviews are unavailable', async () => {
    const { deps, store } = makeDeps({ isAvailable: async () => false });
    expect(await maybeRequestReview(deps)).toBe(false);
    expect(store.has(REVIEW_PROMPTED_KEY)).toBe(false);
  });

  it('swallows errors', async () => {
    const { deps } = makeDeps({ requestReview: jest.fn(async () => { throw new Error('boom'); }) });
    expect(await maybeRequestReview(deps)).toBe(false);
  });
});
