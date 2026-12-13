import { Ionicons } from "@expo/vector-icons";
import * as ImagePicker from "expo-image-picker";
import { useRouter } from "expo-router";
import React, { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  TouchableOpacity,
  View,
  useWindowDimensions,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Avatar } from "@/components/common/Avatar";
import { Button } from "@/components/common/Button";
import { uploadAvatarPhoto } from "@/lib/storage";
import { useUpdateProfile } from "@/hooks/useProfile";
import { useAuthStore } from "@/stores/authStore";
import { useColorScheme } from "nativewind";
import { Profile } from "@/types/models";
import { BirthdatePicker } from "@/components/profile/BirthdatePicker";
import { goBack } from "@/lib/navigation";

function formatDisplayDate(dateStr: string | null | undefined): string {
  if (!dateStr) return "";
  const parts = dateStr.split("-");
  if (parts.length !== 3) return dateStr;
  const [y, m, d] = parts;
  return `${m}/${d}/${y}`;
}

export default function EditProfileScreen() {
  const router = useRouter();
  const { user, profile, setProfile } = useAuthStore();
  const { mutateAsync: updateProfile, isPending } = useUpdateProfile();

  const [displayName, setDisplayName] = useState(profile?.display_name ?? "");
  const [username, setUsername] = useState(profile?.username ?? "");
  const [bio, setBio] = useState(profile?.bio ?? "");
  
  // Height State
  const [heightUnit, setHeightUnit] = useState<'in' | 'cm'>(profile?.height_unit || 'in');
  const [heightFt, setHeightFt] = useState('');
  const [heightIn, setHeightIn] = useState('');
  const [heightCm, setHeightCm] = useState('');

  // Weight State
  const [weightValue, setWeightValue] = useState(profile?.weight?.toString() ?? "");
  const [weightUnit, setWeightUnit] = useState<'lb' | 'kg'>(profile?.weight_unit || 'lb');

  // Date of Birth State (store directly as YYYY-MM-DD or null)
  const [birthdate, setBirthdate] = useState<string | null>(profile?.birthdate ?? null);

  const [isDatePickerVisible, setIsDatePickerVisible] = useState(false);

  const [avatarUri, setAvatarUri] = useState<string | null>(null);
  const [avatarMimeType, setAvatarMimeType] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    setDisplayName(profile?.display_name ?? "");
    setUsername(profile?.username ?? "");
    setBio(profile?.bio ?? "");
    setBirthdate(profile?.birthdate ?? null);
    setHeightUnit(profile?.height_unit || 'in');
    setWeightUnit(profile?.weight_unit || 'lb');
    setWeightValue(profile?.weight?.toString() ?? "");

    if (profile?.height) {
      if (profile.height_unit === 'in') {
        setHeightFt(Math.floor(profile.height / 12).toString());
        setHeightIn((profile.height % 12).toString());
      } else {
        setHeightCm(profile.height.toString());
      }
    }
  }, [profile]);

  async function launchAvatarPicker(useCamera: boolean) {
    const options: ImagePicker.ImagePickerOptions = {
      mediaTypes: ["images"],
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.8,
    };
    if (useCamera) {
      const { status } = await ImagePicker.requestCameraPermissionsAsync();
      if (status !== "granted") return;
    }
    const result = useCamera
      ? await ImagePicker.launchCameraAsync(options)
      : await ImagePicker.launchImageLibraryAsync(options);
    if (!result.canceled) {
      setAvatarUri(result.assets[0].uri);
      setAvatarMimeType(result.assets[0].mimeType ?? null);
    }
  }

  function handlePickAvatar() {
    Alert.alert("Change Photo", undefined, [
      { text: "Take Photo", onPress: () => launchAvatarPicker(true) },
      { text: "Choose from Library", onPress: () => launchAvatarPicker(false) },
      { text: "Cancel", style: "cancel" },
    ]);
  }

  const handleSaveBirthdate = (dateStr: string | null) => {
    setBirthdate(dateStr);
  };

  async function handleSave() {
    if (!user) return;
    setError(null);
    setSaved(false);

    const trimmedUsername = username.trim().toLowerCase();
    const trimmedName = displayName.trim();

    if (!trimmedUsername) {
      setError("Username is required.");
      return;
    }

    try {
      let finalHeight: number | null = null;
      if (heightUnit === 'in') {
        if (heightFt || heightIn) {
          finalHeight = (parseInt(heightFt || '0', 10) * 12) + parseInt(heightIn || '0', 10);
        }
      } else if (heightCm) {
        finalHeight = parseFloat(heightCm);
      }

      let newAvatarUrl: string | null = profile?.avatar_url ?? null;
      if (avatarUri) {
        newAvatarUrl = await uploadAvatarPhoto(user.id, avatarUri, avatarMimeType);
      }

      const updated = await updateProfile({
        userId: user.id,
        updates: {
          display_name: trimmedName || null,
          username: trimmedUsername,
          bio: bio.trim() || null,
          avatar_url: newAvatarUrl,
          height: finalHeight,
          height_unit: heightUnit,
          weight: weightValue ? parseFloat(weightValue) : null,
          weight_unit: weightUnit,
          birthdate: birthdate,
        },
      });
      
      if (profile) {
        setProfile({ ...profile, ...(updated as Profile) });
      } else {
        setProfile(updated as Profile);
      }
      setSaved(true);
      setTimeout(() => goBack(router, "/(tabs)/profile"), 800);
    } catch (err: any) {
      setError(err.message ?? "Failed to save profile.");
    }
  }

  const UnitToggle = ({ 
    options, 
    value, 
    onChange 
  }: { 
    options: { label: string, value: string }[], 
    value: string, 
    onChange: (v: any) => void 
  }) => (
    <View className="flex-row bg-muted rounded-lg p-1 mb-2">
      {options.map((opt) => (
        <TouchableOpacity
          key={opt.value}
          onPress={() => onChange(opt.value)}
          className={`flex-1 py-1.5 rounded items-center ${value === opt.value ? 'bg-card shadow-sm' : ''}`}
        >
          <Text className={`text-xs font-medium ${value === opt.value ? 'text-primary' : 'text-muted-foreground'}`}>
            {opt.label}
          </Text>
        </TouchableOpacity>
      ))}
    </View>
  );

  const previewUri = avatarUri ?? profile?.avatar_url ?? null;
  const { colorScheme } = useColorScheme();
  const isDark = colorScheme === "dark";
  const { width } = useWindowDimensions();
  const isDesktop = Platform.OS === "web" && width >= 1024;

  const avatarSection = (
    <View className="items-center" style={{ marginBottom: 4 }}>
      <Pressable onPress={handlePickAvatar} className="relative">
        <Avatar uri={previewUri} name={displayName || username || "U"} size={88} />
        <View
          className="absolute bottom-0 right-0 bg-primary rounded-full p-1.5"
          style={{ borderWidth: 2, borderColor: isDark ? "hsl(var(--background))" : "#f9fafb" }}
        >
          <Ionicons name="camera" size={14} color="#fff" />
        </View>
      </Pressable>
    </View>
  );

  const identitySection = (
    <View style={{ gap: 16 }}>
      <View>
        <Text className="text-foreground font-semibold mb-1.5 text-sm">Display Name</Text>
        <TextInput
          className="bg-card border border-border rounded-xl px-4 py-3 text-base text-foreground"
          placeholder="Your name"
          placeholderTextColor="hsl(var(--muted-foreground))"
          value={displayName}
          onChangeText={setDisplayName}
        />
      </View>

      <View>
        <Text className="text-foreground font-semibold mb-1.5 text-sm">Username</Text>
        <View className="flex-row items-center bg-card border border-border rounded-xl px-4 py-3">
          <Text className="text-muted-foreground text-base mr-0.5">@</Text>
          <TextInput
            className="flex-1 text-base text-foreground"
            placeholder="username"
            placeholderTextColor="hsl(var(--muted-foreground))"
            value={username}
            onChangeText={(t) => setUsername(t.toLowerCase())}
            autoCapitalize="none"
          />
        </View>
      </View>

      <View>
        <Text className="text-foreground font-semibold mb-1.5 text-sm">Bio</Text>
        <TextInput
          className="bg-card border border-border rounded-xl px-4 py-3 text-base text-foreground"
          placeholder="Tell people what you drink…"
          placeholderTextColor="hsl(var(--muted-foreground))"
          value={bio}
          onChangeText={setBio}
          multiline
          numberOfLines={3}
          style={{ minHeight: 80 }}
        />
      </View>

      <View>
        <Text className="text-foreground font-semibold mb-0.5 text-sm">Date of Birth</Text>
        <Text className="text-muted-foreground text-xs mb-1.5">Private — only used for BAC estimates</Text>
        <TouchableOpacity
          onPress={() => setIsDatePickerVisible(true)}
          activeOpacity={0.7}
          className="flex-row items-center justify-between bg-card border border-border rounded-xl px-4 py-3"
        >
          <Text className={birthdate ? "text-foreground text-base" : "text-muted-foreground text-base"}>
            {birthdate ? formatDisplayDate(birthdate) : "Select Date of Birth"}
          </Text>
          <Ionicons name="calendar-outline" size={20} color="orange" />
        </TouchableOpacity>
      </View>
    </View>
  );

  const physicalSection = (
    <View style={{ gap: 16 }}>
      <View>
        <Text className="text-foreground font-semibold mb-1.5 text-sm">Height</Text>
        <UnitToggle
          value={heightUnit}
          onChange={setHeightUnit}
          options={[{ label: 'Imperial (ft/in)', value: 'in' }, { label: 'Metric (cm)', value: 'cm' }]}
        />
        {heightUnit === 'in' ? (
          <View className="flex-row gap-2">
            <TextInput
              className="flex-1 bg-card border border-border rounded-xl px-4 py-3 text-base text-foreground"
              placeholder="ft"
              placeholderTextColor="hsl(var(--muted-foreground))"
              value={heightFt}
              onChangeText={setHeightFt}
              keyboardType="numeric"
            />
            <TextInput
              className="flex-1 bg-card border border-border rounded-xl px-4 py-3 text-base text-foreground"
              placeholder="in"
              placeholderTextColor="hsl(var(--muted-foreground))"
              value={heightIn}
              onChangeText={setHeightIn}
              keyboardType="numeric"
            />
          </View>
        ) : (
          <TextInput
            className="bg-card border border-border rounded-xl px-4 py-3 text-base text-foreground"
            placeholder="cm"
            placeholderTextColor="hsl(var(--muted-foreground))"
            value={heightCm}
            onChangeText={setHeightCm}
            keyboardType="numeric"
          />
        )}
      </View>

      <View>
        <Text className="text-foreground font-semibold mb-1.5 text-sm">Weight</Text>
        <UnitToggle
          value={weightUnit}
          onChange={setWeightUnit}
          options={[{ label: 'lbs', value: 'lb' }, { label: 'kg', value: 'kg' }]}
        />
        <TextInput
          className="bg-card border border-border rounded-xl px-4 py-3 text-base text-foreground"
          placeholder={`Weight in ${weightUnit}`}
          placeholderTextColor="hsl(var(--muted-foreground))"
          value={weightValue}
          onChangeText={setWeightValue}
          keyboardType="numeric"
        />
      </View>
    </View>
  );

  const footerSection = (
    <View style={{ gap: 12 }}>
      {error && (
        <View className="bg-destructive/10 border border-destructive/20 rounded-xl px-4 py-3">
          <Text className="text-destructive text-sm">{error}</Text>
        </View>
      )}
      {saved && (
        <View className="bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-xl px-4 py-3">
          <Text className="text-green-700 dark:text-green-400 text-sm font-medium">Profile saved!</Text>
        </View>
      )}
      <Button label="Save Changes" onPress={handleSave} loading={isPending} size="lg" />
    </View>
  );

  return (
    <SafeAreaView className={`flex-1 bg-background ${isDark ? "dark" : ""}`} style={{ zIndex: 200 }}>
      <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : "height"} className="flex-1">
        <View className="flex-row items-center px-4 py-3 bg-background border-b border-border" style={{ zIndex: 200 }}>
          <TouchableOpacity
            onPress={() => goBack(router, "/(tabs)/profile")}
            style={{ padding: 8, marginRight: 8 }}
            hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
          >
            <Ionicons name="arrow-back" size={22} color="orange" />
          </TouchableOpacity>
          <Text className="font-bold text-foreground text-base flex-1">Edit Profile</Text>
          {isPending && <ActivityIndicator size="small" color="#f59e0b" />}
        </View>

        <ScrollView
          className="flex-1"
          contentContainerStyle={{ padding: 24, paddingBottom: 40 }}
          keyboardShouldPersistTaps="handled"
        >
          {isDesktop ? (
            <View style={{ maxWidth: 900, alignSelf: "center", width: "100%", gap: 24 }}>
              {avatarSection}
              <View style={{ flexDirection: "row", gap: 24, alignItems: "flex-start" }}>
                <View style={{ flex: 1 }}>{identitySection}</View>
                <View style={{ flex: 1 }}>{physicalSection}</View>
              </View>
              {footerSection}
            </View>
          ) : (
            <View style={{ gap: 20 }}>
              {avatarSection}
              {identitySection}
              {physicalSection}
              {footerSection}
            </View>
          )}
        </ScrollView>
      </KeyboardAvoidingView>

      <BirthdatePicker
        isVisible={isDatePickerVisible}
        onClose={() => setIsDatePickerVisible(false)}
        currentDate={birthdate}
        onSave={handleSaveBirthdate}
      />
    </SafeAreaView>
  );
}
