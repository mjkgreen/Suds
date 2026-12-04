/**
 * Suds Plus subscriptions, through RevenueCat.
 *
 * Keys come from EXPO_PUBLIC_REVENUECAT_IOS_KEY / EXPO_PUBLIC_REVENUECAT_ANDROID_KEY
 * (RevenueCat's public SDK keys, safe to ship in the app). Without a key the
 * SDK isn't set up: everyone is a free user and the paywall says purchases
 * aren't available.
 */
import { Platform } from 'react-native';
import Purchases, {
  type CustomerInfo,
  type PurchasesOfferings,
  type PurchasesPackage,
} from 'react-native-purchases';

/** The entitlement that Suds Plus products unlock, as named in RevenueCat. */
export const ENTITLEMENT_ID = 'plus';

const API_KEY = Platform.select({
  ios: process.env.EXPO_PUBLIC_REVENUECAT_IOS_KEY,
  android: process.env.EXPO_PUBLIC_REVENUECAT_ANDROID_KEY,
});

let configured = false;

export function purchasesAvailable(): boolean {
  return !!API_KEY;
}

export function hasPlus(info: CustomerInfo | null | undefined): boolean {
  return !!info?.entitlements.active[ENTITLEMENT_ID];
}

/**
 * Sets up the SDK for this user (first call) or switches to them (later
 * calls), and returns whether they have Plus. RevenueCat's app user id is the
 * Supabase user id, so a subscription follows the account across devices.
 */
export async function identify(userId: string): Promise<boolean> {
  if (!API_KEY) return false;
  if (!configured) {
    if (__DEV__) void Purchases.setLogLevel(Purchases.LOG_LEVEL.WARN);
    Purchases.configure({ apiKey: API_KEY, appUserID: userId });
    configured = true;
    return hasPlus(await Purchases.getCustomerInfo());
  }
  const { customerInfo } = await Purchases.logIn(userId);
  return hasPlus(customerInfo);
}

export async function signOutPurchases(): Promise<void> {
  if (!configured) return;
  try {
    if (!(await Purchases.isAnonymous())) await Purchases.logOut();
  } catch {
    // Nothing to do: the next sign-in logs in as that user anyway.
  }
}

/** Calls back with the new status whenever the subscription changes (renewal, expiry, purchase). */
export function onPlusChange(listener: (isPlus: boolean) => void): () => void {
  if (!configured) return () => {};
  const cb = (info: CustomerInfo) => listener(hasPlus(info));
  Purchases.addCustomerInfoUpdateListener(cb);
  return () => {
    Purchases.removeCustomerInfoUpdateListener(cb);
  };
}

export async function getOfferings(): Promise<PurchasesOfferings | null> {
  if (!configured) return null;
  return Purchases.getOfferings();
}

export type PurchaseOutcome = 'purchased' | 'cancelled' | 'pending';

/** Buys a package. Throws on real failures; a user cancelling is not one. */
export async function purchase(pkg: PurchasesPackage): Promise<PurchaseOutcome> {
  try {
    const { customerInfo } = await Purchases.purchasePackage(pkg);
    return hasPlus(customerInfo) ? 'purchased' : 'pending';
  } catch (e) {
    const code = (e as { code?: string }).code;
    if (code === Purchases.PURCHASES_ERROR_CODE.PURCHASE_CANCELLED_ERROR) return 'cancelled';
    // Ask to Buy / deferred payments: the purchase finishes later and the listener picks it up.
    if (code === Purchases.PURCHASES_ERROR_CODE.PAYMENT_PENDING_ERROR) return 'pending';
    throw e;
  }
}

export async function restore(): Promise<boolean> {
  if (!configured) return false;
  return hasPlus(await Purchases.restorePurchases());
}

/** Opens the store's subscription management page. */
export async function manageSubscription(): Promise<void> {
  if (!configured) return;
  await Purchases.showManageSubscriptions();
}
