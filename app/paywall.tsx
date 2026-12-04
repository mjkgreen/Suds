import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import React, { useEffect, useState } from "react";
import { ActivityIndicator, Alert, Platform, Pressable, ScrollView, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import type { PurchasesPackage } from "react-native-purchases";
import { useSubscription } from "@/hooks/useSubscription";
import { describePeriod } from "@/lib/subscriptionPeriod";

const PLUS_FEATURES = [
  { icon: "🚫", title: "No ads", description: "A feed that's just your friends" },
  {
    icon: "📈",
    title: "Advanced Analytics",
    description: "Week-over-week trends, monthly charts, day-of-week & time breakdowns",
  },
  { icon: "🩺", title: "BAC Estimator", description: "Real-time blood alcohol estimates based on your night out" },
  { icon: "🏅", title: "Top Drinks", description: "Your most-logged drinks, ranked" },
  { icon: "✨", title: "Plus badge", description: "A Suds Plus badge on your profile" },
];

const FREE_FEATURES = [
  { icon: "🔥", label: "Drink & sober streaks" },
  { icon: "🏆", label: "Milestone badges" },
  { icon: "🗺️", label: "Drink map" },
  { icon: "🎯", label: "Weekly goals" },
  { icon: "📊", label: "Basic stats" },
  { icon: "👥", label: "Social feed & follows" },
];

const STORE_NAME = Platform.OS === "ios" ? "App Store" : "Google Play";

function packageLabel(pkg: PurchasesPackage) {
  const period = describePeriod(pkg.product.subscriptionPeriod);
  return {
    title: period ? (period.per === "year" ? "Yearly" : period.per === "month" ? "Monthly" : `Every ${period.per}`) : pkg.product.title,
    price: period ? `${pkg.product.priceString} / ${period.per}` : pkg.product.priceString,
    length: period?.length ?? null,
    trial: pkg.product.introPrice?.price === 0 ? (describePeriod(pkg.product.introPrice.period)?.length ?? null) : null,
  };
}

export default function PaywallScreen() {
  const router = useRouter();
  const { isPremium, available, offering, isLoading, isError, refetch, purchase, restore } = useSubscription();
  const [selected, setSelected] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const packages = offering?.availablePackages ?? [];
  const chosen = packages.find((p) => p.identifier === selected) ?? packages[0];

  useEffect(() => {
    if (isPremium) router.back();
  }, [isPremium, router]);

  async function handlePurchase() {
    if (!chosen) return;
    setBusy(true);
    try {
      const outcome = await purchase(chosen);
      if (outcome === "purchased") {
        Alert.alert("Welcome to Suds Plus! 🎉", "Ads are gone and every Plus feature is unlocked.");
      } else if (outcome === "pending") {
        Alert.alert("Purchase pending", "Suds Plus will unlock as soon as the purchase is approved.");
      }
    } catch (e) {
      Alert.alert("Purchase failed", e instanceof Error ? e.message : "Something went wrong. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  async function handleRestore() {
    setBusy(true);
    try {
      const ok = await restore();
      if (ok) {
        Alert.alert("Restored", "Your Suds Plus subscription is active again.");
      } else {
        Alert.alert("Nothing to restore", `No active Suds Plus subscription was found for this ${STORE_NAME} account.`);
      }
    } catch (e) {
      Alert.alert("Restore failed", e instanceof Error ? e.message : "Something went wrong. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  let purchaseArea: React.ReactNode;
  if (!available) {
    purchaseArea = (
      <View className="bg-accent rounded-2xl py-4 px-4 items-center">
        <Text className="text-muted-foreground text-sm text-center">Suds Plus isn't available to buy in this build.</Text>
      </View>
    );
  } else if (isLoading) {
    purchaseArea = <ActivityIndicator color="#f59e0b" />;
  } else if (isError || packages.length === 0) {
    purchaseArea = (
      <View className="bg-accent rounded-2xl py-4 px-4 items-center gap-2">
        <Text className="text-muted-foreground text-sm text-center">Couldn't load prices from the {STORE_NAME}.</Text>
        <Pressable onPress={() => refetch()} hitSlop={8}>
          <Text className="text-primary font-semibold text-sm">Try again</Text>
        </Pressable>
      </View>
    );
  } else {
    purchaseArea = (
      <>
        {packages.map((pkg) => {
          const label = packageLabel(pkg);
          const isChosen = pkg.identifier === chosen?.identifier;
          return (
            <Pressable
              key={pkg.identifier}
              onPress={() => setSelected(pkg.identifier)}
              disabled={busy}
              className={`rounded-2xl px-4 py-3 border-2 flex-row items-center justify-between ${isChosen ? "border-primary bg-primary/10" : "border-border bg-card"}`}
            >
              <View>
                <Text className="text-foreground font-bold text-base">{label.title}</Text>
                {label.trial && <Text className="text-primary text-xs font-semibold mt-0.5">{label.trial} free</Text>}
              </View>
              <Text className="text-foreground font-semibold text-sm">{label.price}</Text>
            </Pressable>
          );
        })}
        <Pressable
          className="bg-primary rounded-2xl py-4 items-center mt-1 active:opacity-90"
          onPress={handlePurchase}
          disabled={busy || !chosen}
        >
          {busy ? (
            <ActivityIndicator color="white" />
          ) : (
            <Text className="text-primary-foreground font-bold text-base">
              {chosen && packageLabel(chosen).trial ? "Start free trial" : "Subscribe"}
            </Text>
          )}
        </Pressable>
        {chosen && (
          <Text className="text-muted-foreground text-[11px] text-center leading-4 mt-1">
            {(() => {
              const label = packageLabel(chosen);
              const start = label.trial ? `After the ${label.trial} free trial, ` : "";
              return `${start}${label.price}, billed to your ${STORE_NAME} account${label.length ? ` every ${label.length}` : ""}. Renews automatically unless cancelled at least 24 hours before the end of the period. Manage or cancel in your ${STORE_NAME} account settings.`;
            })()}
          </Text>
        )}
      </>
    );
  }

  return (
    <SafeAreaView className="flex-1 bg-background">
      <ScrollView contentContainerStyle={{ paddingBottom: 40 }}>
        <View className="flex-row items-center justify-between px-5 pt-4 pb-2">
          <Pressable onPress={() => router.back()} hitSlop={12} accessibilityLabel="Close">
            <Ionicons name="close" size={24} color="#9ca3af" />
          </Pressable>
        </View>

        <View className="items-center px-6 pt-2 pb-6">
          <Text className="text-5xl mb-3">🍺</Text>
          <Text className="text-3xl font-bold text-foreground text-center">Suds Plus</Text>
          <Text className="text-muted-foreground text-base text-center mt-2">
            No ads, deeper insights.{"\n"}Still have fun — just know the numbers.
          </Text>
        </View>

        <View className="mx-5 bg-accent/50 rounded-2xl p-5 mb-4 border border-border/50">
          <Text className="text-xs font-bold text-primary uppercase tracking-widest mb-4">Plus features</Text>
          <View className="gap-4">
            {PLUS_FEATURES.map((f) => (
              <View key={f.title} className="flex-row gap-3">
                <Text className="text-2xl">{f.icon}</Text>
                <View className="flex-1">
                  <Text className="font-semibold text-foreground text-sm">{f.title}</Text>
                  <Text className="text-muted-foreground text-xs mt-0.5">{f.description}</Text>
                </View>
              </View>
            ))}
          </View>
        </View>

        <View className="mx-5 mb-6">
          <Text className="text-xs font-bold text-muted-foreground/60 uppercase tracking-widest mb-3">Always free</Text>
          <View className="flex-row flex-wrap gap-2">
            {FREE_FEATURES.map((f) => (
              <View key={f.label} className="flex-row items-center gap-1.5 bg-accent rounded-full px-3 py-1.5">
                <Text className="text-sm">{f.icon}</Text>
                <Text className="text-muted-foreground text-xs font-medium">{f.label}</Text>
              </View>
            ))}
          </View>
        </View>

        <View className="mx-5 gap-3">
          {purchaseArea}

          {available && (
            <Pressable className="py-2 items-center" onPress={handleRestore} disabled={busy}>
              <Text className="text-muted-foreground text-sm">Restore purchases</Text>
            </Pressable>
          )}

          <View className="flex-row justify-center gap-4">
            <Pressable onPress={() => router.push("/terms")} hitSlop={6}>
              <Text className="text-muted-foreground text-xs underline">Terms of Use</Text>
            </Pressable>
            <Pressable onPress={() => router.push("/privacy")} hitSlop={6}>
              <Text className="text-muted-foreground text-xs underline">Privacy Policy</Text>
            </Pressable>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
