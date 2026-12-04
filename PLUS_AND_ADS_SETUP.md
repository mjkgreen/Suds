# Suds Plus and feed ads: setup

The code is in place. These are the account steps needed before a release build sells Plus or shows real ads.

How it behaves:
- Free users on iOS/Android see a native ad after the 4th feed post, then one every 8 posts (`src/lib/feedAds.ts`).
- Suds Plus members see no ads, and the Plus features on the profile unlock.
- The web app has no ads and no paywall: every feature stays unlocked there, because subscriptions are sold through the App Store and Google Play.
- Without the keys below, a release build shows no ads, and the paywall says Plus isn't available to buy. Development builds use Google's test ads.

## 1. Subscriptions (App Store Connect / Play Console)

1. Create an auto-renewing subscription group "Suds Plus" with a monthly and/or yearly product. Fill in the review screenshot and description.
2. In Google Play Console, create the matching subscriptions.

## 2. RevenueCat

1. Create a project and add the iOS app (App Store Connect API key / in-app purchase key) and the Android app (Play service account).
2. Import the products. Create an entitlement with the identifier **`plus`** and attach the products to it.
3. Create an offering, mark it **Current**, and add the packages (monthly, annual). The paywall lists the current offering's packages in order.
4. Add the public SDK keys to EAS (`preview` and `production`):

   ```
   EXPO_PUBLIC_REVENUECAT_IOS_KEY=appl_...
   EXPO_PUBLIC_REVENUECAT_ANDROID_KEY=goog_...
   ```

RevenueCat's app user id is the Supabase user id, so a subscription follows the account across devices.

## 3. AdMob

1. Create an AdMob account and add the iOS and Android apps.
2. In `app.json`, replace the **test** app ids in the `react-native-google-mobile-ads` plugin (`iosAppId`, `androidAppId`) with your real ones.
3. Create a **Native advanced** ad unit for each platform and add them to EAS:

   ```
   EXPO_PUBLIC_ADMOB_IOS_FEED_UNIT=ca-app-pub-.../...
   EXPO_PUBLIC_ADMOB_ANDROID_FEED_UNIT=ca-app-pub-.../...
   ```

4. **Privacy & messaging**: create a GDPR message (EEA/UK) and an IDFA explainer message (iOS). The app shows these through Google's consent SDK before the first ad. Users in those regions get "Ad Privacy Choices" in Settings.
5. **Blocking controls → Sensitive categories**: block **Alcohol** and **Gambling & Betting**. (Ads are already capped at a "Teen" content rating in code.)
6. Publish `app-ads.txt`: AdMob shows the exact line under **Apps → app-ads.txt**. Put it in `public/app-ads.txt` so it's served at `https://drink-with-suds.com/app-ads.txt`, and make sure that domain is the developer website in both store listings.

## 4. Store listings

- **App Store privacy labels**: add *Identifiers → Device ID* (third-party advertising, used for tracking) and *Usage Data → Advertising Data*, and *Purchases → Purchase History* (app functionality).
- **Google Play Data safety**: declare the advertising ID and that the app contains ads ("Contains ads" in the store listing).
- Terms (section 5) and the Privacy Policy were updated in the app to cover subscriptions, RevenueCat and AdMob. Have someone check them before release.

## 5. Testing

Native code changed, so make a new dev client: `eas build --profile development`. Expo Go can't run either SDK.

- Ads: in a dev build, test ads appear in the feed. To test consent outside the EU, use `AdsConsent.gatherConsent({ debugGeography: AdsConsentDebugGeography.EEA, testDeviceIdentifiers: [...] })` temporarily.
- Purchases: use a Sandbox Apple ID (iOS) or a license tester (Android). After buying, the ads disappear and the Plus badge shows on the profile.
