jest.mock('@react-native-async-storage/async-storage', () => ({}));
jest.mock('expo-store-review', () => ({}));

import {
  drinkingDay,
  markReviewEligible,
  maybeRequestReview,
  REVIEW_ELIGIBLE_KEY,
  REVIEW_PROMPTED_KEY,
  ReviewDeps,
} from './reviewPrompt';

// Local-time dates, so these hold in any test machine's time zone.
const at = (day: number, hour: number) => new Date(2026, 10, day, hour, 0, 0);

function makeDeps(overrides: Partial<ReviewDeps> = {}) {
  const store = new Map<string, string>();
  let clock = at(1, 12);
  const deps = {
    getItem: async (k: string) => store.get(k) ?? null,
    setItem: async (k: string, v: string) => void store.set(k, v),
    isAvailable: async () => true,
    requestReview: jest.fn(async () => {}),
    wait: async () => {},
    now: () => clock,
    ...overrides,
  };
  return { deps: deps as ReviewDeps & { requestReview: jest.Mock }, store, setNow: (d: Date) => (clock = d) };
}

const notOut = { isNightOutInProgress: () => false };

describe('drinkingDay', () => {
  it('rolls over at 6am, not midnight', () => {
    expect(drinkingDay(at(1, 23))).toBe(drinkingDay(at(2, 1)));
    expect(drinkingDay(at(2, 5))).toBe(drinkingDay(at(1, 12)));
    expect(drinkingDay(at(2, 7))).not.toBe(drinkingDay(at(1, 23)));
  });
});

describe('markReviewEligible', () => {
  it('keeps the first time only', async () => {
    const { deps, store, setNow } = makeDeps();
    setNow(at(1, 20));
    await markReviewEligible(deps);
    const first = store.get(REVIEW_ELIGIBLE_KEY);
    setNow(at(3, 20));
    await markReviewEligible(deps);
    expect(store.get(REVIEW_ELIGIBLE_KEY)).toBe(first);
  });
});

describe('maybeRequestReview', () => {
  async function eligibleAt(d: Date) {
    const ctx = makeDeps();
    ctx.setNow(d);
    await markReviewEligible(ctx.deps);
    return ctx;
  }

  it('does nothing before the first drink', async () => {
    const { deps } = makeDeps();
    expect(await maybeRequestReview(notOut, deps)).toBe(false);
  });

  it('waits for the next drinking day', async () => {
    const { deps, setNow } = await eligibleAt(at(1, 22));
    setNow(at(2, 2)); // still that night
    expect(await maybeRequestReview(notOut, deps)).toBe(false);
    setNow(at(2, 10)); // next morning
    expect(await maybeRequestReview(notOut, deps)).toBe(true);
    expect(deps.requestReview).toHaveBeenCalledTimes(1);
  });

  it('asks on any later open, not just the next day', async () => {
    const { deps, setNow } = await eligibleAt(at(1, 22));
    setNow(at(9, 18));
    expect(await maybeRequestReview(notOut, deps)).toBe(true);
  });

  it('holds off during a night out', async () => {
    const { deps, setNow } = await eligibleAt(at(1, 22));
    setNow(at(2, 21));
    expect(await maybeRequestReview({ isNightOutInProgress: () => true }, deps)).toBe(false);
    expect(await maybeRequestReview(notOut, deps)).toBe(true);
  });

  it('re-checks for a night out after the delay (open session loads late at launch)', async () => {
    let out = false;
    const { deps, setNow } = await eligibleAt(at(1, 22));
    deps.wait = async () => { out = true; };
    setNow(at(2, 21));
    expect(await maybeRequestReview({ isNightOutInProgress: () => out }, deps)).toBe(false);
    expect(deps.requestReview).not.toHaveBeenCalled();
  });

  it('never asks a second time', async () => {
    const { deps, setNow } = await eligibleAt(at(1, 22));
    setNow(at(2, 10));
    await maybeRequestReview(notOut, deps);
    setNow(at(5, 10));
    expect(await maybeRequestReview(notOut, deps)).toBe(false);
    expect(deps.requestReview).toHaveBeenCalledTimes(1);
  });

  it('ignores a concurrent trigger', async () => {
    const { deps, setNow } = await eligibleAt(at(1, 22));
    setNow(at(2, 10));
    const results = await Promise.all([maybeRequestReview(notOut, deps), maybeRequestReview(notOut, deps)]);
    expect(results.filter(Boolean)).toHaveLength(1);
  });

  it('does not use up the one ask when reviews are unavailable', async () => {
    const { deps, store, setNow } = await eligibleAt(at(1, 22));
    deps.isAvailable = async () => false;
    setNow(at(2, 10));
    expect(await maybeRequestReview(notOut, deps)).toBe(false);
    expect(store.has(REVIEW_PROMPTED_KEY)).toBe(false);
  });

  it('swallows errors', async () => {
    const { deps, setNow } = await eligibleAt(at(1, 22));
    deps.requestReview.mockRejectedValueOnce(new Error('boom'));
    setNow(at(2, 10));
    expect(await maybeRequestReview(notOut, deps)).toBe(false);
  });
});
