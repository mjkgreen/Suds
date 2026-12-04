/**
 * Google AdMob for the free tier. Only ever loaded for signed-in users without
 * Suds Plus (see useFeedAdUnit).
 *
 * Ad unit ids come from EXPO_PUBLIC_ADMOB_IOS_FEED_UNIT /
 * EXPO_PUBLIC_ADMOB_ANDROID_FEED_UNIT. Development builds fall back to
 * Google's test unit; a release build without an id shows no ads.
 */
import { Platform } from 'react-native';
import mobileAds, {
  AdsConsent,
  AdsConsentPrivacyOptionsRequirementStatus,
  MaxAdContentRating,
  TestIds,
} from 'react-native-google-mobile-ads';
import { getTrackingPermissionsAsync, requestTrackingPermissionsAsync } from 'expo-tracking-transparency';

const FEED_UNIT =
  Platform.select({
    ios: process.env.EXPO_PUBLIC_ADMOB_IOS_FEED_UNIT,
    android: process.env.EXPO_PUBLIC_ADMOB_ANDROID_FEED_UNIT,
  }) || (__DEV__ ? TestIds.NATIVE : undefined);

export const feedAdUnitId: string | null = FEED_UNIT ?? null;

let ready: Promise<boolean> | null = null;

async function setUp(): Promise<boolean> {
  // 1. Google's consent form (shown only where the law needs it: EEA, UK, Switzerland).
  const consent = await AdsConsent.gatherConsent();
  if (!consent.canRequestAds) return false;

  // 2. Apple's tracking prompt. Saying no still gets (non-personalized) ads.
  if (Platform.OS === 'ios') {
    const { status, canAskAgain } = await getTrackingPermissionsAsync();
    if (status === 'undetermined' && canAskAgain) await requestTrackingPermissionsAsync();
  }

  // 3. Nothing aimed at kids, nothing above a teen rating.
  await mobileAds().setRequestConfiguration({
    maxAdContentRating: MaxAdContentRating.T,
    tagForChildDirectedTreatment: false,
    tagForUnderAgeOfConsent: false,
  });
  await mobileAds().initialize();
  return true;
}

/**
 * Asks for consent and starts the SDK, once per launch. Resolves to whether
 * ads may be requested. Safe to call repeatedly.
 */
export function prepareAds(): Promise<boolean> {
  if (!feedAdUnitId) return Promise.resolve(false);
  ready ??= setUp().catch(() => {
    ready = null; // Try again next time (e.g. the consent request was offline).
    return false;
  });
  return ready;
}

/** Whether the user must be offered a way to change their ad consent (EEA/UK). */
export async function adPrivacyOptionsRequired(): Promise<boolean> {
  try {
    const info = await AdsConsent.getConsentInfo();
    return info.privacyOptionsRequirementStatus === AdsConsentPrivacyOptionsRequirementStatus.REQUIRED;
  } catch {
    return false;
  }
}

export async function showAdPrivacyOptions(): Promise<void> {
  await AdsConsent.showPrivacyOptionsForm();
}
