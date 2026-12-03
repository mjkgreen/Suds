import AsyncStorage from '@react-native-async-storage/async-storage';
import * as StoreReview from 'expo-store-review';

/**
 * Asks for an App Store / Play Store rating once, the day *after* the user's
 * first logged drink or night out: they've had the full experience, and
 * they're not mid-night (or tipsy) when the sheet appears.
 *
 * 1. Logging a drink or starting/ending a night out calls markReviewEligible(),
 *    which records when that first happened. Nothing is shown.
 * 2. On launch / return to foreground, maybeRequestReview() shows the native
 *    sheet once a new "drinking day" has begun (days roll over at 6am, so a
 *    1am app open after an 11pm drink is still the same night) and no night
 *    out is in progress.
 *
 * The OS decides whether the sheet actually shows (Apple caps it at three
 * times a year), so we only ever ask once and never nag.
 */

export const REVIEW_ELIGIBLE_KEY = 'suds-review-eligible-at';
export const REVIEW_PROMPTED_KEY = 'suds-review-prompted';

/** Hour (local time) at which one drinking day becomes the next. */
const DAY_ROLLOVER_HOUR = 6;

/** Let the feed load and settle before the sheet slides up. */
const PROMPT_DELAY_MS = 2500;

export interface ReviewDeps {
  getItem: (key: string) => Promise<string | null>;
  setItem: (key: string, value: string) => Promise<void>;
  isAvailable: () => Promise<boolean>;
  requestReview: () => Promise<void>;
  wait: (ms: number) => Promise<void>;
  now: () => Date;
}

const defaultDeps: ReviewDeps = {
  getItem: (k) => AsyncStorage.getItem(k),
  setItem: (k, v) => AsyncStorage.setItem(k, v),
  isAvailable: () => StoreReview.isAvailableAsync(),
  requestReview: () => StoreReview.requestReview(),
  wait: (ms) => new Promise((resolve) => setTimeout(resolve, ms)),
  now: () => new Date(),
};

/** Local calendar date, with the day starting at DAY_ROLLOVER_HOUR, as YYYY-MM-DD. */
export function drinkingDay(date: Date): string {
  const d = new Date(date.getTime() - DAY_ROLLOVER_HOUR * 60 * 60 * 1000);
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

/** Records the user's first drink / night out. Never throws. */
export async function markReviewEligible(deps: ReviewDeps = defaultDeps): Promise<void> {
  try {
    if (await deps.getItem(REVIEW_ELIGIBLE_KEY)) return;
    await deps.setItem(REVIEW_ELIGIBLE_KEY, deps.now().toISOString());
  } catch {
    // Best effort: the next drink will try again.
  }
}

let inFlight = false;

/**
 * Shows the rating sheet if the user became eligible on an earlier drinking
 * day and isn't out right now. Returns true if it was requested. Never throws.
 */
export async function maybeRequestReview(
  { isNightOutInProgress }: { isNightOutInProgress: () => boolean },
  deps: ReviewDeps = defaultDeps,
): Promise<boolean> {
  if (inFlight) return false;
  inFlight = true;
  try {
    if (await deps.getItem(REVIEW_PROMPTED_KEY)) return false;
    const eligibleAt = await deps.getItem(REVIEW_ELIGIBLE_KEY);
    if (!eligibleAt) return false;
    if (drinkingDay(deps.now()) <= drinkingDay(new Date(eligibleAt))) return false;
    // Wait before the night-out check: at launch the open session is still
    // being fetched, so it may not be known yet.
    await deps.wait(PROMPT_DELAY_MS);
    if (isNightOutInProgress()) return false;
    // Unavailable (web, old OS, no store): try again on a later open.
    if (!(await deps.isAvailable())) return false;
    // Mark first so a crash or double-trigger can't ask twice.
    await deps.setItem(REVIEW_PROMPTED_KEY, deps.now().toISOString());
    await deps.requestReview();
    return true;
  } catch {
    return false;
  } finally {
    inFlight = false;
  }
}
