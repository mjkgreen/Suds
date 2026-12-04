import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import React, { useEffect, useState } from "react";
import { Alert, Platform, Pressable, Text, View } from "react-native";
import { useSubscription } from "@/hooks/useSubscription";
import { adPrivacyOptionsRequired, showAdPrivacyOptions } from "@/lib/ads";

function Row({
  icon,
  label,
  onPress,
  last,
}: {
  icon: React.ComponentProps<typeof Ionicons>["name"];
  label: string;
  onPress: () => void;
  last?: boolean;
}) {
  return (
    <Pressable
      onPress={onPress}
      className={`flex-row items-center justify-between px-4 py-4 ${last ? "" : "border-b border-border"}`}
    >
      <View className="flex-row items-center gap-3">
        <View className="w-8 h-8 rounded-lg bg-accent items-center justify-center">
          <Ionicons name={icon} size={18} color="#f59e0b" />
        </View>
        <Text className="text-foreground font-medium">{label}</Text>
      </View>
      <Ionicons name="chevron-forward" size={18} color="#9ca3af" />
    </Pressable>
  );
}

/** Suds Plus, restore purchases, and (EEA/UK) ad privacy choices. Apps only. */
export function PlusSettingsSection() {
  const router = useRouter();
  const { isPremium, available, restore, manage } = useSubscription();
  const [showAdChoices, setShowAdChoices] = useState(false);

  useEffect(() => {
    if (isPremium) return;
    adPrivacyOptionsRequired().then(setShowAdChoices);
  }, [isPremium]);

  if (Platform.OS === "web") return null;

  const rows: { icon: React.ComponentProps<typeof Ionicons>["name"]; label: string; onPress: () => void }[] = [];
  if (isPremium) {
    rows.push({ icon: "star", label: "Manage Suds Plus", onPress: () => void manage() });
  } else {
    rows.push({ icon: "star-outline", label: "Get Suds Plus", onPress: () => router.push("/paywall") });
    if (available) {
      rows.push({
        icon: "refresh",
        label: "Restore Purchases",
        onPress: async () => {
          try {
            const ok = await restore();
            Alert.alert(
              ok ? "Restored" : "Nothing to restore",
              ok ? "Your Suds Plus subscription is active again." : "No active Suds Plus subscription was found."
            );
          } catch (e) {
            Alert.alert("Restore failed", e instanceof Error ? e.message : "Please try again.");
          }
        },
      });
    }
  }
  if (showAdChoices && !isPremium) {
    rows.push({ icon: "options-outline", label: "Ad Privacy Choices", onPress: () => void showAdPrivacyOptions() });
  }

  return (
    <View style={{ marginBottom: 28 }}>
      <Text className="text-muted-foreground text-xs font-bold uppercase tracking-wider mb-4 ml-1">Suds Plus</Text>
      <View className="bg-card rounded-2xl overflow-hidden border border-border">
        {rows.map((r, i) => (
          <Row key={r.label} {...r} last={i === rows.length - 1} />
        ))}
      </View>
    </View>
  );
}
