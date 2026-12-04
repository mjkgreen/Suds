/**
 * The web app can't sell subscriptions (they're bought in the App Store or
 * Google Play), so on web every feature stays unlocked and there's no paywall.
 */
import type { PurchasesOfferings, PurchasesPackage } from 'react-native-purchases';

export const ENTITLEMENT_ID = 'plus';
export type PurchaseOutcome = 'purchased' | 'cancelled' | 'pending';

export const purchasesAvailable = () => false;
export const identify = async (_userId: string) => true;
export const signOutPurchases = async () => {};
export const onPlusChange = (_listener: (isPlus: boolean) => void) => () => {};
export const getOfferings = async (): Promise<PurchasesOfferings | null> => null;
export const purchase = async (_pkg: PurchasesPackage): Promise<PurchaseOutcome> => 'cancelled';
export const restore = async () => false;
export const manageSubscription = async () => {};
