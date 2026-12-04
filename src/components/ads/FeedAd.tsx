import React from "react";
import { Image, Text, View } from "react-native";
import { useColorScheme } from "nativewind";
import {
  NativeAdView,
  NativeAsset,
  NativeAssetType,
  NativeMediaView,
  useNativeAd,
} from "react-native-google-mobile-ads";

/**
 * A native ad styled like a feed post, with a clear "Sponsored" label. Takes
 * no space until an ad has loaded, and none at all if there's no fill.
 */
export const FeedAd = React.memo(function FeedAd({ adUnitId }: { adUnitId: string }) {
  const { status, nativeAd } = useNativeAd({
    adUnitId,
    requestOptions: { startVideoMuted: true },
  });
  const { colorScheme } = useColorScheme();

  if (status !== "loaded") return null;

  return (
    // NativeWind classes don't reach third-party views, so style an inner View.
    <NativeAdView nativeAd={nativeAd}>
      <View className={`bg-card border-t border-b border-border my-2 p-4 ${colorScheme === "dark" ? "dark" : ""}`}>
        <View className="flex-row items-center mb-3">
          {nativeAd.icon ? (
            <NativeAsset assetType={NativeAssetType.ICON}>
              <Image source={{ uri: nativeAd.icon.url }} style={{ width: 40, height: 40, borderRadius: 20 }} />
            </NativeAsset>
          ) : (
            <View className="w-10 h-10 rounded-full bg-accent" />
          )}
          <View className="ml-3 flex-1">
            <NativeAsset assetType={NativeAssetType.HEADLINE}>
              <Text className="font-semibold text-foreground text-base" numberOfLines={1}>
                {nativeAd.headline}
              </Text>
            </NativeAsset>
            <View className="flex-row items-center gap-1.5">
              <View className="bg-accent rounded px-1.5 py-0.5">
                <Text className="text-muted-foreground text-[10px] font-bold uppercase">Sponsored</Text>
              </View>
              {nativeAd.advertiser ? (
                <NativeAsset assetType={NativeAssetType.ADVERTISER}>
                  <Text className="text-muted-foreground text-xs" numberOfLines={1}>
                    {nativeAd.advertiser}
                  </Text>
                </NativeAsset>
              ) : null}
            </View>
          </View>
        </View>

        {nativeAd.body ? (
          <NativeAsset assetType={NativeAssetType.BODY}>
            <Text className="text-foreground text-sm mb-3" numberOfLines={3}>
              {nativeAd.body}
            </Text>
          </NativeAsset>
        ) : null}

        {nativeAd.mediaContent ? (
          <NativeMediaView
            resizeMode="cover"
            style={{
              width: "100%",
              aspectRatio: nativeAd.mediaContent.aspectRatio || 16 / 9,
              maxHeight: 420,
              borderRadius: 12,
              overflow: "hidden",
            }}
          />
        ) : null}

        {nativeAd.callToAction ? (
          <NativeAsset assetType={NativeAssetType.CALL_TO_ACTION}>
            <Text className="bg-primary text-primary-foreground font-bold text-sm text-center rounded-xl py-2.5 mt-3 overflow-hidden">
              {nativeAd.callToAction}
            </Text>
          </NativeAsset>
        ) : null}
      </View>
    </NativeAdView>
  );
});
