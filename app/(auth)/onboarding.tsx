import { useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
} from "react-native";
import { useRouter } from "expo-router";
import { supabase } from "@/lib/supabase";
import { useAuthStore } from "@/stores/authStore";
import { BirthdatePicker } from "@/components/profile/BirthdatePicker";
import { checkLegalAge, underageMessage } from "@/lib/ageCheck";
import { rememberAgeCheck } from "@/hooks/useLegalAgeGate";
import { homeRoute } from "@/hooks/useShareLinks";
import { initialDisplayName, stepOneError, stepTwoError } from "@/lib/onboarding";

// ─── Unit Toggle ─────────────────────────────────────────────────────────────

interface UnitToggleProps {
  options: { label: string; value: string }[];
  value: string;
  onChange: (v: any) => void;
}

function UnitToggle({ options, value, onChange }: UnitToggleProps) {
  return (
    <View className="flex-row bg-muted rounded-lg p-1 mb-3" accessibilityRole="radiogroup">
      {options.map((opt) => (
        <TouchableOpacity
          key={opt.value}
          onPress={() => onChange(opt.value)}
          accessibilityRole="radio"
          aria-checked={value === opt.value}
          className={`flex-1 py-2 px-4 rounded-md items-center ${value === opt.value ? "bg-card shadow-sm" : ""}`}
        >
          <Text className={`font-medium ${value === opt.value ? "text-primary" : "text-muted-foreground"}`}>
            {opt.label}
          </Text>
        </TouchableOpacity>
      ))}
    </View>
  );
}

// ─── Main Screen ─────────────────────────────────────────────────────────────

export default function OnboardingScreen() {
  const router = useRouter();
  const { profile, user, setProfile } = useAuthStore();
  const [step, setStep] = useState(1);
  const [isLoading, setIsLoading] = useState(false);
  // Shown inline: Alert.alert does nothing on web, so problems used to be silent there.
  const [error, setError] = useState<{ title?: string; message: string } | null>(null);

  const [username, setUsername] = useState(profile?.username || "");
  const [name, setName] = useState(() => initialDisplayName(profile?.display_name, user?.email));

  const [heightUnit, setHeightUnit] = useState<"in" | "cm">("in");
  const [heightFt, setHeightFt] = useState("");
  const [heightIn, setHeightIn] = useState("");
  const [heightCm, setHeightCm] = useState("");

  const [weightUnit, setWeightUnit] = useState<"lb" | "kg">("lb");
  const [weightValue, setWeightValue] = useState("");

  const [birthdate, setBirthdate] = useState("");
  const [isDatePickerVisible, setIsDatePickerVisible] = useState(false);

  const handleNextStep = async () => {
    setError(null);
    if (step === 1) {
      const problem = stepOneError(name, username);
      if (problem) {
        setError({ message: problem });
        return;
      }
      setStep(2);
    } else {
      const problem = stepTwoError({ heightUnit, heightFt, heightIn, heightCm, weightValue, birthdate });
      if (problem) {
        setError({ message: problem });
        return;
      }
      // Must be of legal drinking age where they are: checked against the
      // birthdate and, on iOS 26+, the age range Apple has on file.
      setIsLoading(true);
      let ageCheck;
      try {
        ageCheck = await checkLegalAge(birthdate);
      } finally {
        setIsLoading(false);
      }
      if (!ageCheck.allowed) {
        setError({ title: "Suds is for adults", message: underageMessage(ageCheck) });
        return;
      }
      if (profile) rememberAgeCheck(profile.id, true);
      await completeOnboarding();
    }
  };

  const completeOnboarding = async () => {
    if (!profile) return;
    setIsLoading(true);
    try {
      let finalHeight: number;
      if (heightUnit === "in") {
        finalHeight = parseInt(heightFt, 10) * 12 + parseInt(heightIn, 10);
      } else {
        finalHeight = parseFloat(heightCm);
      }
      const finalWeight = parseFloat(weightValue);

      if (isNaN(finalHeight) || isNaN(finalWeight)) {
        throw new Error("Please enter valid numbers for height and weight.");
      }

      // Body metrics live on user_private_metrics (migration 038); write them
      // separately from the public profiles columns.
      const { data, error } = await (supabase as any)
        .from("profiles")
        .update({
          username: username.trim(),
          display_name: name.trim(),
          onboarded: true,
          updated_at: new Date().toISOString(),
        })
        .eq("id", profile.id)
        .select()
        .single();

      if (error) throw error;

      const metrics = {
        height: finalHeight,
        height_unit: heightUnit,
        weight: finalWeight,
        weight_unit: weightUnit,
        birthdate,
      };
      const { error: metricsError } = await (supabase as any)
        .from("user_private_metrics")
        .upsert({ user_id: profile.id, ...metrics, updated_at: new Date().toISOString() }, { onConflict: "user_id" });
      if (metricsError) throw metricsError;

      setProfile({ ...(data as any), ...metrics });
      // The feed, or the invite link they signed up from.
      router.replace(homeRoute() as never);
    } catch (err: any) {
      console.error(err);
      setError({ message: err.message || "Couldn't finish setting up your profile. Please try again." });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      className="flex-1 bg-background"
      behavior={Platform.OS === "ios" ? "padding" : "height"}
    >
      <ScrollView
        className="flex-1"
        contentContainerStyle={{ flexGrow: 1, padding: 24, paddingTop: 60, paddingBottom: 40 }}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
        decelerationRate="normal"
        bounces
      >
        <Text className="text-3xl font-bold text-foreground mb-2">
          {step === 1 ? "Welcome to Suds!" : "Almost there!"}
        </Text>
        <Text className="text-muted-foreground mb-8 text-lg">
          {step === 1
            ? "Let's set up your profile so friends can find you."
            : "We need a few details to estimate your BAC. Your height, weight, and date of birth are private — only you can see them."}
        </Text>

        {step === 1 ? (
          <View className="gap-4">
            <View>
              <Text className="text-foreground mb-2 font-medium">Name</Text>
              <TextInput
                className="bg-card text-foreground p-4 rounded-xl border border-border"
                placeholder="Your full name"
                accessibilityLabel="Name"
                placeholderTextColor="#64748b"
                value={name}
                onChangeText={setName}
                returnKeyType="next"
              />
            </View>
            <View>
              <Text className="text-foreground mb-2 font-medium">Username</Text>
              <TextInput
                className="bg-card text-foreground p-4 rounded-xl border border-border"
                placeholder="Choose a username"
                accessibilityLabel="Username"
                placeholderTextColor="#64748b"
                autoCapitalize="none"
                value={username}
                onChangeText={setUsername}
                returnKeyType="done"
              />
            </View>
          </View>
        ) : (
          <View className="gap-6">
            {/* Height */}
            <View>
              <Text className="text-foreground font-medium text-lg mb-1">Height</Text>
              <Text className="text-muted-foreground text-sm mb-2">Private — never shown to other users</Text>
              <UnitToggle
                value={heightUnit}
                onChange={setHeightUnit}
                options={[
                  { label: "Imperial (ft/in)", value: "in" },
                  { label: "Metric (cm)", value: "cm" },
                ]}
              />
              {heightUnit === "in" ? (
                <View className="flex-row gap-4">
                  <View className="flex-1">
                    <TextInput
                      className="bg-card text-foreground p-4 rounded-xl border border-border"
                      placeholder="ft"
                      accessibilityLabel="Height, feet"
                      placeholderTextColor="#64748b"
                      keyboardType="numeric"
                      value={heightFt}
                      onChangeText={setHeightFt}
                      returnKeyType="next"
                    />
                  </View>
                  <View className="flex-1">
                    <TextInput
                      className="bg-card text-foreground p-4 rounded-xl border border-border"
                      placeholder="in"
                      accessibilityLabel="Height, inches"
                      placeholderTextColor="#64748b"
                      keyboardType="numeric"
                      value={heightIn}
                      onChangeText={setHeightIn}
                      returnKeyType="next"
                    />
                  </View>
                </View>
              ) : (
                <TextInput
                  className="bg-card text-foreground p-4 rounded-xl border border-border"
                  placeholder="Height in cm"
                  accessibilityLabel="Height in centimetres"
                  placeholderTextColor="#64748b"
                  keyboardType="numeric"
                  value={heightCm}
                  onChangeText={setHeightCm}
                  returnKeyType="next"
                />
              )}
            </View>

            {/* Weight */}
            <View>
              <Text className="text-foreground font-medium text-lg mb-1">Weight</Text>
              <Text className="text-muted-foreground text-sm mb-2">Private — never shown to other users</Text>
              <UnitToggle
                value={weightUnit}
                onChange={setWeightUnit}
                options={[
                  { label: "lbs", value: "lb" },
                  { label: "kg", value: "kg" },
                ]}
              />
              <TextInput
                className="bg-card text-foreground p-4 rounded-xl border border-border"
                placeholder={`Weight in ${weightUnit}`}
                accessibilityLabel={`Weight in ${weightUnit === "lb" ? "pounds" : "kilograms"}`}
                placeholderTextColor="#64748b"
                keyboardType="numeric"
                value={weightValue}
                onChangeText={setWeightValue}
                returnKeyType="done"
              />
            </View>

            {/* Date of Birth */}
            <View>
              <Text className="text-foreground font-medium text-lg mb-1">Date of Birth</Text>
              <Text className="text-muted-foreground text-sm mb-2">Private — never shown to other users</Text>
              <TouchableOpacity
                onPress={() => setIsDatePickerVisible(true)}
                activeOpacity={0.7}
                accessibilityRole="button"
                accessibilityLabel={birthdate ? `Date of birth, ${birthdate}. Change` : "Select date of birth"}
                className="bg-card p-4 rounded-xl border border-border flex-row justify-between items-center"
              >
                <Text className={birthdate ? "text-foreground text-base" : "text-muted-foreground text-base"}>
                  {birthdate
                    ? new Date(birthdate + "T12:00:00").toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" })
                    : "Select date of birth"}
                </Text>
                <Text style={{ fontSize: 16 }}>📅</Text>
              </TouchableOpacity>
              <BirthdatePicker
                isVisible={isDatePickerVisible}
                onClose={() => setIsDatePickerVisible(false)}
                currentDate={birthdate || null}
                onSave={(dateStr) => setBirthdate(dateStr ?? "")}
              />
            </View>
          </View>
        )}

        {error && (
          <View
            className="bg-destructive/10 border border-destructive/20 rounded-xl px-4 py-3 mt-8"
            accessibilityRole="alert"
            accessibilityLiveRegion="polite"
          >
            {error.title && <Text className="text-destructive text-sm font-semibold mb-0.5">{error.title}</Text>}
            <Text className="text-destructive text-sm">{error.message}</Text>
          </View>
        )}

        <TouchableOpacity
          className={`bg-primary p-4 rounded-full ${error ? "mt-4" : "mt-10"} items-center ${isLoading ? "opacity-50" : ""}`}
          onPress={handleNextStep}
          disabled={isLoading}
        >
          {isLoading ? (
            <ActivityIndicator color="black" />
          ) : (
            <Text className="text-black font-semibold text-lg">{step === 1 ? "Continue" : "Complete Setup"}</Text>
          )}
        </TouchableOpacity>

        {step === 2 && !isLoading && (
          <TouchableOpacity className="p-4 mt-2 items-center" onPress={() => { setError(null); setStep(1); }}>
            <Text className="text-muted-foreground font-medium">Back</Text>
          </TouchableOpacity>
        )}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
