import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import React, { useEffect, useState } from "react";
import {
  KeyboardAvoidingView,
  Linking,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  Switch,
  Text,
  TextInput,
  View,
  useWindowDimensions,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useThemeStore } from "@/stores/themeStore";
import { usePrefsStore } from "@/stores/prefsStore";
import { useColorScheme } from "nativewind";
import { useAuth } from "@/hooks/useAuth";
import {
  useNotificationPreferences,
  useUpdateNotificationPreference,
} from "@/hooks/useNotificationPreferences";
import { useProfile, useUpdateProfile } from "@/hooks/useProfile";
import { ShareInviteLinkSection } from "@/components/invite/ShareInviteLinkSection";
import { confirmAction, notify } from "@/lib/dialogs";
import { goBack } from "@/lib/navigation";

export default function SettingsScreen() {
  const router = useRouter();
  const { themePreference, setThemePreference } = useThemeStore();
  const {
    locationEnabled,
    setLocationEnabled,
    hideAddresses,
    setHideAddresses,
    autoplayVideos,
    setAutoplayVideos,
    sex,
    setSex,
  } = usePrefsStore();
  const { colorScheme } = useColorScheme();
  const isDark = colorScheme === "dark";
  const { changePassword, deleteAccount, user } = useAuth();

  const [showChangePassword, setShowChangePassword] = useState(false);
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [passwordLoading, setPasswordLoading] = useState(false);
  const [passwordError, setPasswordError] = useState<string | null>(null);

  const [showDeleteAccount, setShowDeleteAccount] = useState(false);
  const [deleteConfirmText, setDeleteConfirmText] = useState("");
  const [deleteLoading, setDeleteLoading] = useState(false);

  const { data: notifPrefs } = useNotificationPreferences(user?.id);
  const updateNotifPref = useUpdateNotificationPreference(user?.id);
  const { data: profile } = useProfile(user?.id);
  const updateProfile = useUpdateProfile();

  const isPrivate = profile?.is_private ?? false;

  function handleTogglePrivate(value: boolean) {
    if (!user?.id) return;
    const apply = () => updateProfile.mutate({ userId: user.id, updates: { is_private: value } });
    if (!value) {
      // Flipping to public auto-accepts pending requests server-side.
      void confirmAction(
        "Switch to public?",
        "Anyone will be able to see your drinks and stats, and any pending follow requests will be approved automatically.",
        "Switch to Public",
      ).then((ok) => ok && apply());
    } else {
      apply();
    }
  }
  const [notifPermission, setNotifPermission] = useState<string | null>(null);

  useEffect(() => {
    if (Platform.OS === "web") return;
    try {
      const Notifications = require("expo-notifications") as typeof import("expo-notifications");
      Notifications.getPermissionsAsync().then(({ status }) => {
        setNotifPermission(status);
      });
    } catch {
      // expo-notifications native module not available in Expo Go
    }
  }, []);

  const { width } = useWindowDimensions();
  const isDesktop = Platform.OS === "web" && width >= 1024;

  const isOAuthUser = !user?.email || (user?.app_metadata?.provider !== "email" && !user?.app_metadata?.providers?.includes("email"));

  const themeOptions: { label: string; value: "light" | "dark" | "system"; icon: string }[] = [
    { label: "Light", value: "light", icon: "sunny" },
    { label: "Dark", value: "dark", icon: "moon" },
    { label: "System", value: "system", icon: "contrast" },
  ];

  async function handleChangePassword() {
    setPasswordError(null);
    if (newPassword.length < 8) {
      setPasswordError("Password must be at least 8 characters.");
      return;
    }
    if (newPassword !== confirmPassword) {
      setPasswordError("Passwords do not match.");
      return;
    }
    setPasswordLoading(true);
    try {
      await changePassword(newPassword);
      setShowChangePassword(false);
      setNewPassword("");
      setConfirmPassword("");
      notify("Success", "Your password has been updated.");
    } catch (err: any) {
      setPasswordError(err.message ?? "Failed to update password.");
    } finally {
      setPasswordLoading(false);
    }
  }

  function handleCancelChangePassword() {
    setShowChangePassword(false);
    setNewPassword("");
    setConfirmPassword("");
    setPasswordError(null);
  }

  async function handleDeleteAccount() {
    if (deleteConfirmText !== "DELETE") return;
    setDeleteLoading(true);
    try {
      await deleteAccount();
    } catch (err: any) {
      setDeleteLoading(false);
      notify("Error", err.message ?? "Failed to delete account.");
    }
  }

  function handleCancelDeleteAccount() {
    setShowDeleteAccount(false);
    setDeleteConfirmText("");
  }

  const appearanceSection = (
    <View style={{ marginBottom: 28 }}>
      <Text className="text-muted-foreground text-xs font-bold uppercase tracking-wider mb-4 ml-1">
        Appearance
      </Text>
      <View className="bg-card rounded-2xl overflow-hidden border border-border">
        {themeOptions.map((option, index) => (
          <Pressable
            key={option.value}
            onPress={() => setThemePreference(option.value)}
            className={`flex-row items-center justify-between px-4 py-4 ${
              index !== themeOptions.length - 1 ? "border-b border-border" : ""
            }`}
          >
            <View className="flex-row items-center gap-3">
              <View className="w-8 h-8 rounded-lg bg-accent items-center justify-center">
                <Ionicons name={option.icon as any} size={18} color="#f59e0b" />
              </View>
              <Text className="text-foreground font-medium">{option.label}</Text>
            </View>
            {themePreference === option.value && (
              <Ionicons name="checkmark-circle" size={22} color="#f59e0b" />
            )}
          </Pressable>
        ))}
      </View>
    </View>
  );

  const preferencesSection = (
    <View style={{ marginBottom: 28 }}>
      <Text className="text-muted-foreground text-xs font-bold uppercase tracking-wider mb-4 ml-1">
        Preferences
      </Text>
      <View className="bg-card rounded-2xl overflow-hidden border border-border">
        <View className="flex-row items-center justify-between px-4 py-4 border-b border-border">
          <View className="flex-row items-center gap-3 flex-1">
            <View className="w-8 h-8 rounded-lg bg-accent items-center justify-center">
              <Ionicons name="location" size={18} color="#f59e0b" />
            </View>
            <View className="flex-1">
              <Text className="text-foreground font-medium">Location Services</Text>
              <Text className="text-muted-foreground text-xs">Tag your drinks with your location</Text>
            </View>
          </View>
          <Switch
            value={locationEnabled}
            onValueChange={setLocationEnabled}
            trackColor={{ false: "#767577", true: "#f59e0b" }}
            thumbColor={Platform.OS === "ios" ? "#fff" : locationEnabled ? "#fff" : "#f4f3f4"}
          />
        </View>
        <View className="flex-row items-center justify-between px-4 py-4 border-b border-border">
          <View className="flex-row items-center gap-3 flex-1">
            <View className="w-8 h-8 rounded-lg bg-accent items-center justify-center">
              <Ionicons name="shield-checkmark" size={18} color="#f59e0b" />
            </View>
            <View className="flex-1">
              <Text className="text-foreground font-medium">Privacy Mode</Text>
              <Text className="text-muted-foreground text-xs">Auto-hide specific street addresses</Text>
            </View>
          </View>
          <Switch
            value={hideAddresses}
            onValueChange={setHideAddresses}
            trackColor={{ false: "#767577", true: "#f59e0b" }}
            thumbColor={Platform.OS === "ios" ? "#fff" : hideAddresses ? "#fff" : "#f4f3f4"}
          />
        </View>
        <View className="flex-row items-center justify-between px-4 py-4 border-b border-border">
          <View className="flex-row items-center gap-3 flex-1">
            <View className="w-8 h-8 rounded-lg bg-accent items-center justify-center">
              <Ionicons name="play-circle" size={18} color="#f59e0b" />
            </View>
            <View className="flex-1">
              <Text className="text-foreground font-medium">Autoplay Videos</Text>
              <Text className="text-muted-foreground text-xs">Play videos muted as you scroll</Text>
            </View>
          </View>
          <Switch
            value={autoplayVideos}
            onValueChange={setAutoplayVideos}
            trackColor={{ false: "#767577", true: "#f59e0b" }}
            thumbColor={Platform.OS === "ios" ? "#fff" : autoplayVideos ? "#fff" : "#f4f3f4"}
          />
        </View>
        <View className="flex-row items-center justify-between px-4 py-4">
          <View className="flex-row items-center gap-3 flex-1">
            <View className="w-8 h-8 rounded-lg bg-accent items-center justify-center">
              <Ionicons name="lock-closed" size={18} color="#f59e0b" />
            </View>
            <View className="flex-1">
              <Text className="text-foreground font-medium">Private Account</Text>
              <Text className="text-muted-foreground text-xs">
                Only approved followers can see your drinks and stats
              </Text>
            </View>
          </View>
          <Switch
            value={isPrivate}
            onValueChange={handleTogglePrivate}
            disabled={updateProfile.isPending || !profile}
            trackColor={{ false: "#767577", true: "#f59e0b" }}
            thumbColor={Platform.OS === "ios" ? "#fff" : isPrivate ? "#fff" : "#f4f3f4"}
          />
        </View>
      </View>
    </View>
  );

  const notificationsSection = (
    <View style={{ marginBottom: 28 }}>
      <Text className="text-muted-foreground text-xs font-bold uppercase tracking-wider mb-4 ml-1">
        Notifications
      </Text>
      <View className="bg-card rounded-2xl overflow-hidden border border-border">
        <View className="flex-row items-center justify-between px-4 py-4 border-b border-border">
          <View className="flex-row items-center gap-3 flex-1">
            <View className="w-8 h-8 rounded-lg bg-accent items-center justify-center">
              <Ionicons name="heart" size={18} color="#f59e0b" />
            </View>
            <View className="flex-1">
              <Text className="text-foreground font-medium">Likes</Text>
              <Text className="text-muted-foreground text-xs">When someone likes your drink</Text>
            </View>
          </View>
          <Switch
            value={notifPrefs?.notify_likes ?? true}
            onValueChange={(val) => updateNotifPref.mutate({ notify_likes: val })}
            trackColor={{ false: "#767577", true: "#f59e0b" }}
            thumbColor={Platform.OS === "ios" ? "#fff" : (notifPrefs?.notify_likes ?? true) ? "#fff" : "#f4f3f4"}
            disabled={updateNotifPref.isPending}
          />
        </View>
        <View className="flex-row items-center justify-between px-4 py-4 border-b border-border">
          <View className="flex-row items-center gap-3 flex-1">
            <View className="w-8 h-8 rounded-lg bg-accent items-center justify-center">
              <Ionicons name="chatbubble" size={18} color="#f59e0b" />
            </View>
            <View className="flex-1">
              <Text className="text-foreground font-medium">Comments</Text>
              <Text className="text-muted-foreground text-xs">When someone comments on your drink</Text>
            </View>
          </View>
          <Switch
            value={notifPrefs?.notify_comments ?? true}
            onValueChange={(val) => updateNotifPref.mutate({ notify_comments: val })}
            trackColor={{ false: "#767577", true: "#f59e0b" }}
            thumbColor={Platform.OS === "ios" ? "#fff" : (notifPrefs?.notify_comments ?? true) ? "#fff" : "#f4f3f4"}
            disabled={updateNotifPref.isPending}
          />
        </View>
        <View className="flex-row items-center justify-between px-4 py-4 border-b border-border">
          <View className="flex-row items-center gap-3 flex-1">
            <View className="w-8 h-8 rounded-lg bg-accent items-center justify-center">
              <Ionicons name="person-add" size={18} color="#f59e0b" />
            </View>
            <View className="flex-1">
              <Text className="text-foreground font-medium">Follows</Text>
              <Text className="text-muted-foreground text-xs">When someone follows you</Text>
            </View>
          </View>
          <Switch
            value={notifPrefs?.notify_follows ?? true}
            onValueChange={(val) => updateNotifPref.mutate({ notify_follows: val })}
            trackColor={{ false: "#767577", true: "#f59e0b" }}
            thumbColor={Platform.OS === "ios" ? "#fff" : (notifPrefs?.notify_follows ?? true) ? "#fff" : "#f4f3f4"}
            disabled={updateNotifPref.isPending}
          />
        </View>
        <View className="flex-row items-center justify-between px-4 py-4 border-b border-border">
          <View className="flex-row items-center gap-3 flex-1">
            <View className="w-8 h-8 rounded-lg bg-accent items-center justify-center">
              <Ionicons name="at" size={18} color="#f59e0b" />
            </View>
            <View className="flex-1">
              <Text className="text-foreground font-medium">Mentions & Tags</Text>
              <Text className="text-muted-foreground text-xs">When someone @mentions or tags you</Text>
            </View>
          </View>
          <Switch
            value={notifPrefs?.notify_mentions ?? true}
            onValueChange={(val) => updateNotifPref.mutate({ notify_mentions: val })}
            trackColor={{ false: "#767577", true: "#f59e0b" }}
            thumbColor={Platform.OS === "ios" ? "#fff" : (notifPrefs?.notify_mentions ?? true) ? "#fff" : "#f4f3f4"}
            disabled={updateNotifPref.isPending}
          />
        </View>
        <View className="flex-row items-center justify-between px-4 py-4">
          <View className="flex-row items-center gap-3 flex-1">
            <View className="w-8 h-8 rounded-lg bg-accent items-center justify-center">
              <Ionicons name="people" size={18} color="#f59e0b" />
            </View>
            <View className="flex-1">
              <Text className="text-foreground font-medium">Session Invites</Text>
              <Text className="text-muted-foreground text-xs">When someone invites you to their session</Text>
            </View>
          </View>
          <Switch
            value={notifPrefs?.notify_session_invites ?? true}
            onValueChange={(val) => updateNotifPref.mutate({ notify_session_invites: val })}
            trackColor={{ false: "#767577", true: "#f59e0b" }}
            thumbColor={Platform.OS === "ios" ? "#fff" : (notifPrefs?.notify_session_invites ?? true) ? "#fff" : "#f4f3f4"}
            disabled={updateNotifPref.isPending}
          />
        </View>
      </View>
      {notifPermission === "denied" && Platform.OS !== "web" && (
        <Pressable
          onPress={() => Linking.openSettings()}
          className="mt-3 px-4 py-3 bg-primary/10 border border-primary/30 rounded-xl"
        >
          <Text className="text-foreground text-xs">
            Notifications are disabled in iOS Settings. Tap here to enable them.
          </Text>
        </Pressable>
      )}
    </View>
  );

  const inviteSection = (
    <View style={{ marginBottom: 28 }}>
      <Text className="text-muted-foreground text-xs font-bold uppercase tracking-wider mb-4 ml-1">
        Invite Link
      </Text>
      <ShareInviteLinkSection kind="profile" />
    </View>
  );

  const bacSection = (
    <View style={{ marginBottom: 28 }}>
      <Text className="text-muted-foreground text-xs font-bold uppercase tracking-wider mb-4 ml-1">
        BAC Calculator Settings
      </Text>
      <View className="bg-card rounded-2xl overflow-hidden border border-border">
        <View className="flex-row items-center justify-between px-4 py-4">
          <View className="flex-row items-center gap-3 flex-1">
            <View className="w-8 h-8 rounded-lg bg-accent items-center justify-center">
              <Ionicons name="male-female" size={18} color="#f59e0b" />
            </View>
            <View className="flex-1">
              <Text className="text-foreground font-medium">Biological Sex</Text>
              <Text className="text-muted-foreground text-xs">For physiological alcohol absorption rate</Text>
            </View>
          </View>
          <View className="flex-row bg-accent p-1 rounded-xl">
            <Pressable
              onPress={() => setSex("male")}
              className={`px-4 py-1.5 rounded-lg ${sex === "male" ? "bg-amber-500" : ""}`}
            >
              <Text className={`font-semibold text-sm ${sex === "male" ? "text-white" : "text-muted-foreground"}`}>
                Male
              </Text>
            </Pressable>
            <Pressable
              onPress={() => setSex("female")}
              className={`px-4 py-1.5 rounded-lg ${sex === "female" ? "bg-amber-500" : ""}`}
            >
              <Text className={`font-semibold text-sm ${sex === "female" ? "text-white" : "text-muted-foreground"}`}>
                Female
              </Text>
            </Pressable>
          </View>
        </View>
      </View>
    </View>
  );

  const accountSection = (
    <View style={{ marginBottom: 28 }}>
      <Text className="text-muted-foreground text-xs font-bold uppercase tracking-wider mb-4 ml-1">
        Account
      </Text>
      <View className="bg-card rounded-2xl overflow-hidden border border-border">
        <Pressable
          onPress={() => {
            if (isOAuthUser) {
              notify("Not available", "Password changes are not available for accounts signed in with Apple or Google.");
              return;
            }
            setShowChangePassword(true);
          }}
          className="flex-row items-center justify-between px-4 py-4 border-b border-border"
        >
          <View className="flex-row items-center gap-3">
            <View className="w-8 h-8 rounded-lg bg-accent items-center justify-center">
              <Ionicons name="lock-closed" size={18} color="#f59e0b" />
            </View>
            <Text className="text-foreground font-medium">Change Password</Text>
          </View>
          <Ionicons name="chevron-forward" size={18} color="#9ca3af" />
        </Pressable>
        <Pressable
          onPress={() => setShowDeleteAccount(true)}
          accessibilityRole="button"
          className="flex-row items-center justify-between px-4 py-4"
        >
          <View className="flex-row items-center gap-3">
            <View className="w-8 h-8 rounded-lg bg-red-100 items-center justify-center">
              <Ionicons name="trash" size={18} color="#ef4444" />
            </View>
            <Text className="text-red-500 font-medium">Delete Account</Text>
          </View>
          <Ionicons name="chevron-forward" size={18} color="#9ca3af" />
        </Pressable>
      </View>
    </View>
  );

  const legalSection = (
    <View style={{ marginBottom: 28 }}>
      <Text className="text-muted-foreground text-xs font-bold uppercase tracking-wider mb-4 ml-1">
        Legal
      </Text>
      <View className="bg-card rounded-2xl overflow-hidden border border-border">
        <Pressable
          onPress={() => router.push("/terms")}
          className="flex-row items-center justify-between px-4 py-4 border-b border-border"
        >
          <View className="flex-row items-center gap-3">
            <View className="w-8 h-8 rounded-lg bg-accent items-center justify-center">
              <Ionicons name="document-text" size={18} color="#f59e0b" />
            </View>
            <Text className="text-foreground font-medium">Terms of Service</Text>
          </View>
          <Ionicons name="chevron-forward" size={18} color="#9ca3af" />
        </Pressable>
        <Pressable
          onPress={() => router.push("/privacy")}
          className="flex-row items-center justify-between px-4 py-4"
        >
          <View className="flex-row items-center gap-3">
            <View className="w-8 h-8 rounded-lg bg-accent items-center justify-center">
              <Ionicons name="shield-checkmark" size={18} color="#f59e0b" />
            </View>
            <Text className="text-foreground font-medium">Privacy Policy</Text>
          </View>
          <Ionicons name="chevron-forward" size={18} color="#9ca3af" />
        </Pressable>
      </View>
    </View>
  );

  return (
    <SafeAreaView className={`flex-1 bg-background ${isDark ? "dark" : ""}`}>
      <View className="flex-row items-center px-4 py-3 bg-background border-b border-border">
        <Pressable onPress={() => goBack(router, "/(tabs)/profile")} accessibilityRole="button" accessibilityLabel="Back" className="p-2 mr-2">
          <Ionicons name="arrow-back" size={22} color="#f59e0b" />
        </Pressable>
        <Text className="font-bold text-foreground text-base flex-1">Settings</Text>
      </View>

      <ScrollView className="flex-1" contentContainerStyle={{ padding: 20 }}>
        {isDesktop ? (
          <View style={{ maxWidth: 900, alignSelf: "center", width: "100%" }}>
            <View style={{ flexDirection: "row", gap: 24 }}>
              <View style={{ flex: 1 }}>
                {appearanceSection}
                {preferencesSection}
                {notificationsSection}
                {inviteSection}
              </View>
              <View style={{ flex: 1 }}>
                {bacSection}
                {accountSection}
                {legalSection}
              </View>
            </View>
          </View>
        ) : (
          <>
            {appearanceSection}
            {preferencesSection}
            {notificationsSection}
            {inviteSection}
            {bacSection}
            {accountSection}
            {legalSection}
          </>
        )}
      </ScrollView>

      {/* Change Password Modal */}
      <Modal
        visible={showChangePassword}
        animationType="slide"
        presentationStyle="pageSheet"
        onRequestClose={handleCancelChangePassword}
      >
        <KeyboardAvoidingView
          behavior={Platform.OS === "ios" ? "padding" : "height"}
          className={`flex-1 bg-background ${isDark ? "dark" : ""}`}
        >
          <SafeAreaView className="flex-1 bg-background">
            <View className="flex-row items-center px-4 py-3 border-b border-border">
              <Pressable onPress={handleCancelChangePassword} className="p-2 mr-2">
                <Ionicons name="close" size={22} color="#9ca3af" />
              </Pressable>
              <Text className="font-bold text-foreground text-base flex-1">Change Password</Text>
              <Pressable
                onPress={handleChangePassword}
                disabled={passwordLoading}
                className="px-4 py-1.5 bg-amber-500 rounded-lg"
              >
                <Text className="text-white font-semibold text-sm">
                  {passwordLoading ? "Saving..." : "Save"}
                </Text>
              </Pressable>
            </View>

            <ScrollView className="flex-1 px-5 pt-6" keyboardShouldPersistTaps="handled">
              <View className="gap-4">
                <View>
                  <Text className="text-foreground font-medium mb-1.5 text-sm">New Password</Text>
                  <TextInput
                    className="bg-card border border-border rounded-xl px-4 py-3 text-base text-foreground"
                    placeholder="At least 8 characters"
                    placeholderTextColor="#9ca3af"
                    value={newPassword}
                    onChangeText={setNewPassword}
                    secureTextEntry
                    autoComplete="new-password"
                  />
                </View>
                {/* Confirm Password Block */}
                <View>
                  <Text className="text-foreground font-medium mb-1.5 text-sm">Confirm New Password</Text>
                  <TextInput
                    className="bg-card border border-border rounded-xl px-4 py-3 text-base text-foreground"
                    placeholder="Re-enter new password"
                    placeholderTextColor="#9ca3af"
                    value={confirmPassword}
                    onChangeText={setConfirmPassword}
                    secureTextEntry
                    autoComplete="new-password"
                  />
                </View>
                {passwordError && (
                  <View className="bg-destructive/10 border border-destructive/20 rounded-xl px-4 py-3">
                    <Text className="text-destructive text-sm">{passwordError}</Text>
                  </View>
                )}
              </View>
            </ScrollView>
          </SafeAreaView>
        </KeyboardAvoidingView>
      </Modal>

      {/* Delete Account Modal */}
      <Modal
        visible={showDeleteAccount}
        animationType="slide"
        presentationStyle="pageSheet"
        onRequestClose={handleCancelDeleteAccount}
      >
        <KeyboardAvoidingView
          behavior={Platform.OS === "ios" ? "padding" : "height"}
          className={`flex-1 bg-background ${isDark ? "dark" : ""}`}
        >
          <SafeAreaView className="flex-1 bg-background">
            <View className="flex-row items-center px-4 py-3 border-b border-border">
              <Pressable onPress={handleCancelDeleteAccount} className="p-2 mr-2" accessibilityRole="button" accessibilityLabel="Cancel">
                <Ionicons name="close" size={22} color="#9ca3af" />
              </Pressable>
              <Text className="font-bold text-foreground text-base flex-1">Delete Account</Text>
            </View>

            <ScrollView className="flex-1 px-5 pt-6" keyboardShouldPersistTaps="handled">
              <View className="items-center mb-6">
                <View className="w-16 h-16 rounded-full bg-red-100 items-center justify-center mb-4">
                  <Ionicons name="warning" size={32} color="#ef4444" />
                </View>
                <Text className="text-foreground font-bold text-xl mb-2">This cannot be undone</Text>
                <Text className="text-muted-foreground text-sm text-center leading-5">
                  Deleting your account will permanently remove all your data, including your drink logs, badges, and profile. This action is irreversible.
                </Text>
              </View>

              <View className="bg-destructive/10 border border-destructive/20 rounded-xl px-4 py-3 mb-6">
                <Text className="text-destructive text-sm font-medium">
                  Type DELETE to confirm
                </Text>
              </View>

              <TextInput
                className="bg-card border border-border rounded-xl px-4 py-3 text-base text-foreground mb-6"
                placeholder='Type "DELETE" to confirm'
                placeholderTextColor="#9ca3af"
                value={deleteConfirmText}
                onChangeText={setDeleteConfirmText}
                autoCapitalize="characters"
                autoCorrect={false}
              />

              <Pressable
                onPress={handleDeleteAccount}
                disabled={deleteConfirmText !== "DELETE" || deleteLoading}
                accessibilityRole="button"
                aria-disabled={deleteConfirmText !== "DELETE" || deleteLoading}
                className={`rounded-xl py-4 items-center ${
                  deleteConfirmText === "DELETE" && !deleteLoading
                    ? "bg-red-500"
                    : "bg-red-200"
                }`}
              >
                <Text className="text-white font-bold text-base">
                  {deleteLoading ? "Deleting..." : "Permanently Delete Account"}
                </Text>
              </Pressable>
            </ScrollView>
          </SafeAreaView>
        </KeyboardAvoidingView>
      </Modal>
    </SafeAreaView>
  );
}
