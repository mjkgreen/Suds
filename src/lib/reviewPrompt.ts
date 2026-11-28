import AsyncStorage from '@react-native-async-storage/async-storage';
import * as StoreReview from 'expo-store-review';

/**
 * Asks for an App Store / Play Store rating once, at the first happy moment:
 * the user's first logged drink or the end of their first night out.
 *
 * The OS decides whether the sheet actually shows (Apple caps it at three
 * times a year), so we only ever ask once and never nag.
 */

export const REVIEW_PROMPTED_KEY = 'suds-review-prompted';

/** Long enough for the success screen / navigation to settle first. */
const PROMPT_DELAY_MS = 1500;

export interface ReviewDeps {
  getItem: (key: string) => Promise<string | null>;
  setItem: (key: string, value: string) => Promise<void>;
  isAvailable: () => Promise<boolean>;
  requestReview: () => Promise<void>;
  wait: (ms: number) => Promise<void>;
}

const defaultDeps: ReviewDeps = {
  getItem: (k) => AsyncStorage.getItem(k),
  setItem: (k, v) => AsyncStorage.setItem(k, v),
  isAvailable: () => StoreReview.isAvailableAsync(),
  requestReview: () => StoreReview.requestReview(),
  wait: (ms) => new Promise((resolve) => setTimeout(resolve, ms)),
};

let inFlight = false;

/** Returns true if the review sheet was requested. Never throws. */
export async function maybeRequestReview(deps: ReviewDeps = defaultDeps): Promise<boolean> {
  if (inFlight) return false;
  inFlight = true;
  try {
    if (await deps.getItem(REVIEW_PROMPTED_KEY)) return false;
    // Unavailable (web, old OS, no store): try again on a later trigger.
    if (!(await deps.isAvailable())) return false;
    // Mark first so a crash or double-trigger can't ask twice.
    await deps.setItem(REVIEW_PROMPTED_KEY, new Date().toISOString());
    await deps.wait(PROMPT_DELAY_MS);
    await deps.requestReview();
    return true;
  } catch {
    return false;
  } finally {
    inFlight = false;
  }
}
