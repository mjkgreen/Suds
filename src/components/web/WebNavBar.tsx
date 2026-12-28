import { Ionicons } from "@expo/vector-icons";
import { Link, usePathname, useRouter, useSegments } from "expo-router";
import { Image } from "expo-image";
import { useEffect, useState } from "react";
import { Pressable, Text, View, useWindowDimensions } from "react-native";
import { useColorScheme } from "nativewind";
import { useAuthStore } from "@/stores/authStore";
import { supabase } from "@/lib/supabase";
import { useUnreadNotificationCount } from "@/hooks/useInAppNotifications";

interface NavItem {
  label: string;
  icon: keyof typeof Ionicons.glyphMap;
  activeIcon: keyof typeof Ionicons.glyphMap;
  href: string;
}

/**
 * Below this width the bar drops the "Suds" wordmark and the link labels
 * (icons only, still labelled for screen readers) so everything fits on a
 * phone. With labels it needs ~520px; at 390px the right-hand buttons used to
 * cover Map and Search, and at 360px the page scrolled sideways.
 */
export const COMPACT_NAV_BREAKPOINT = 600;

const NAV_ITEMS: NavItem[] = [
  { label: "Feed", icon: "beer-outline", activeIcon: "beer", href: "/(tabs)/feed" },
  { label: "Map", icon: "map-outline", activeIcon: "map", href: "/(tabs)/map" },
  { label: "Search", icon: "search-outline", activeIcon: "search", href: "/(tabs)/search" },
];

function UserDropdown({ isDark, onClose, onStackPage }: { isDark: boolean; onClose: () => void; onStackPage: boolean }) {
  const router = useRouter();
  const { signOut } = useAuthStore();

  const handleSignOut = async () => {
    onClose();
    await supabase.auth.signOut();
    signOut();
    router.replace("/");
  };

  return (
    <View
      role="menu"
      aria-label="Account"
      className={`absolute right-0 top-12 rounded-xl shadow-lg border overflow-hidden ${isDark ? "bg-gray-800 border-gray-700" : "bg-white border-gray-100"}`}
      style={{ width: 180, zIndex: 9999 }}
    >
      <Pressable
        onPress={() => {
          onClose();
          if (onStackPage) router.dismissTo("/(tabs)/profile" as never);
          else router.push("/(tabs)/profile" as never);
        }}
        role="menuitem"
        className={`px-4 py-3 ${isDark ? "hover:bg-gray-700" : "hover:bg-gray-50"}`}
      >
        <Text className={`text-sm ${isDark ? "text-gray-200" : "text-gray-700"}`}>Profile</Text>
      </Pressable>
      <Pressable
        onPress={() => {
          onClose();
          router.push("/user/settings" as never);
        }}
        role="menuitem"
        className={`px-4 py-3 ${isDark ? "hover:bg-gray-700" : "hover:bg-gray-50"}`}
      >
        <Text className={`text-sm ${isDark ? "text-gray-200" : "text-gray-700"}`}>Settings</Text>
      </Pressable>
      <View className={`h-px ${isDark ? "bg-gray-700" : "bg-gray-100"}`} />
      <Pressable onPress={handleSignOut} role="menuitem" className={`px-4 py-3 ${isDark ? "hover:bg-gray-700" : "hover:bg-gray-50"}`}>
        <Text className="text-sm text-red-500">Sign Out</Text>
      </Pressable>
    </View>
  );
}

export function WebNavBar() {
  const router = useRouter();
  const pathname = usePathname();
  // Over a stack page (a profile, a drink) the tabs are already underneath:
  // go back down to them instead of pushing another copy of the tabs.
  const onStackPage = useSegments()[0] !== "(tabs)";
  const { colorScheme } = useColorScheme();
  const isDark = colorScheme === "dark";
  const { profile } = useAuthStore();
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const unreadCount = useUnreadNotificationCount();
  const { width } = useWindowDimensions();
  const compact = width < COMPACT_NAV_BREAKPOINT;
  // Close dropdown on any click outside (web only)
  useEffect(() => {
    if (!dropdownOpen || typeof document === "undefined") return;
    const close = () => setDropdownOpen(false);
    const id = window.setTimeout(() => document.addEventListener("click", close, { once: true }), 0);
    return () => {
      window.clearTimeout(id);
      document.removeEventListener("click", close);
    };
  }, [dropdownOpen]);

  const isActive = (href: string) => {
    const segment = href.replace("/(tabs)/", "");
    return pathname.includes(segment);
  };

  return (
    <View
      className={`w-full border-b ${isDark ? "bg-gray-900 border-gray-800" : "bg-white border-gray-100"}`}
      style={{ paddingHorizontal: compact ? 12 : 24, paddingVertical: 0, zIndex: 100 }}
    >
      <View
        style={{
          maxWidth: 1100,
          width: "100%",
          alignSelf: "center",
          flexDirection: "row",
          alignItems: "center",
          height: 60,
          gap: 8,
        }}
      >
        {/* Logo */}
        {/* Real links (<a href>), not Pressables with role="link": react-native-web
            leaves Enter on a link to the browser, which does nothing without an href. */}
        <Link href={"/(tabs)/feed" as never} dismissTo={onStackPage} asChild>
        <Pressable
          accessibilityLabel="Suds home"
          style={{ marginRight: compact ? 8 : 24, flexDirection: "row", alignItems: "center", gap: 8 }}
        >
          <Image
            source={require("../../../assets/icon.png")}
            style={{ width: 32, height: 32, borderRadius: 4 }}
            contentFit="cover"
          />
          {!compact && (
            <Text className="text-lg font-bold text-primary" style={{ letterSpacing: -0.5 }}>
              Suds
            </Text>
          )}
        </Pressable>
        </Link>

        {/* Nav links */}
        <View style={{ flexDirection: "row", alignItems: "center", flex: 1, gap: compact ? 0 : 4 }}>
          {NAV_ITEMS.map((item) => {
            const active = isActive(item.href);
            return (
              <Link key={item.label} href={item.href as never} dismissTo={onStackPage} asChild>
              <Pressable
                accessibilityLabel={item.label}
                style={{
                  flexDirection: "row",
                  alignItems: "center",
                  gap: 6,
                  paddingHorizontal: compact ? 10 : 12,
                  paddingVertical: 8,
                  borderRadius: 8,
                }}
                className={
                  active ? (isDark ? "bg-gray-800" : "bg-amber-50") : isDark ? "hover:bg-gray-800" : "hover:bg-gray-50"
                }
              >
                <Ionicons
                  name={active ? item.activeIcon : item.icon}
                  size={compact ? 22 : 18}
                  color={active ? "#f59e0b" : isDark ? "#6b7280" : "#9ca3af"}
                />
                {!compact && (
                  <Text
                    className={`text-sm font-medium ${active ? "text-primary" : isDark ? "text-gray-400" : "text-gray-500"}`}
                  >
                    {item.label}
                  </Text>
                )}
              </Pressable>
              </Link>
            );
          })}
        </View>

        {/* Right: Notifications + Log drink + avatar */}
        <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
          <Pressable
            onPress={() => router.push("/notifications" as never)}
            accessibilityRole="button"
            accessibilityLabel={unreadCount > 0 ? `Notifications, ${unreadCount} unread` : "Notifications"}
            className={`rounded-full items-center justify-center ${isDark ? "bg-gray-800" : "bg-gray-100"}`}
            style={{ width: 36, height: 36, position: "relative" }}
          >
            <Ionicons name="notifications-outline" size={20} color={isDark ? "#9ca3af" : "#6b7280"} />
            {unreadCount > 0 && (
              <View
                className="absolute bg-primary rounded-full items-center justify-center"
                style={{ top: 0, right: 0, width: 16, height: 16 }}
              >
                <Text className="text-white font-bold" style={{ fontSize: 9 }}>
                  {unreadCount > 9 ? "9+" : unreadCount}
                </Text>
              </View>
            )}
          </Pressable>
          <Pressable
            onPress={() => (onStackPage ? router.dismissTo("/(tabs)/log" as never) : router.push("/(tabs)/log" as never))}
            accessibilityRole="button"
            accessibilityLabel="Log a drink"
            className="bg-primary rounded-full items-center justify-center"
            style={{ width: 36, height: 36 }}
          >
            <Ionicons name="add" size={22} color="#fff" />
          </Pressable>

          {/* Avatar with dropdown */}
          <View style={{ position: "relative", zIndex: 200 }}>
            <Pressable
              onPress={() => setDropdownOpen((v) => !v)}
              accessibilityRole="button"
              accessibilityLabel="Account menu"
              aria-expanded={dropdownOpen}
              className={`rounded-full items-center justify-center overflow-hidden border-2 ${dropdownOpen ? "border-primary" : isDark ? "border-gray-700" : "border-gray-200"}`}
              style={{ width: 36, height: 36 }}
            >
              {profile?.avatar_url ? (
                <Image
                  source={{ uri: profile.avatar_url }}
                  style={{ width: 36, height: 36 }}
                  contentFit="cover"
                />
              ) : (
                <View className={`w-full h-full items-center justify-center ${isDark ? "bg-gray-700" : "bg-gray-100"}`}>
                  <Text className={`text-sm font-bold ${isDark ? "text-white" : "text-gray-700"}`}>
                    {(profile?.display_name ?? profile?.username ?? "?")[0].toUpperCase()}
                  </Text>
                </View>
              )}
            </Pressable>

            {dropdownOpen && <UserDropdown isDark={isDark} onStackPage={onStackPage} onClose={() => setDropdownOpen(false)} />}
          </View>
        </View>
      </View>

    </View>
  );
}
