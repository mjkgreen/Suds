import Head from 'expo-router/head';
import * as Haptics from "expo-haptics";
import { useFocusEffect, useIsFocused, useLocalSearchParams, useRouter } from "expo-router";
import React, { useCallback, useEffect, useRef, useState } from "react";
import { Alert, Platform, Pressable, Text, View } from "react-native";
import { KeyboardAwareScrollView, KeyboardToolbar } from "react-native-keyboard-controller";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Button } from "@/components/common/Button";
import { CameraCapture } from "@/components/drink/CameraCapture";
import { DrinkFormBody } from "@/components/drink/DrinkFormBody";
import { useForm } from "react-hook-form";
import { useLogDrink } from "@/hooks/useDrinkLog";
import { useLocation } from "@/hooks/useLocation";
import { useMediaPicker } from "@/hooks/useMediaPicker";
import { useActiveSession, useEndSession, useSessionDrinks } from "@/hooks/useSession";
import { useAuthStore } from "@/stores/authStore";
import { usePrefsStore } from "@/stores/prefsStore";
import { resolveLocationName } from "@/utils/locationPrivacy";
import { backfillFromPhoto, PhotoMeta, shouldOpenCamera } from "@/lib/capture";
import { LocalMedia, MAX_MEDIA } from "@/lib/media";
import { LogDrinkFormData, TaggedUser } from "@/types/models";
import { goBack } from "@/lib/navigation";

const DEFAULT_VALUES: LogDrinkFormData = {
  drink_type: "beer",
  drink_name: "",
  brand: "",
  quantity: 1,
  rating: 0,
  location_name: "",
  notes: "",
  logged_at: new Date().toISOString(),
};

export default function LogScreen() {
  const router = useRouter();
  const { user } = useAuthStore();
  const { mutateAsync: logDrink } = useLogDrink();
  const { getCurrentLocation, getLocationAt } = useLocation();
  const activeSession = useActiveSession();
  const { mutateAsync: endSession, isPending: isEnding } = useEndSession();
  const { data: sessionDrinks } = useSessionDrinks(activeSession?.id);
  const myDrinksThisNight = ((sessionDrinks ?? []) as { user_id: string }[]).filter((d) => d.user_id === user?.id).length;
  const isFocused = useIsFocused();

  const { locationEnabled, hideAddresses } = usePrefsStore();

  const [photos, setPhotos] = useState<LocalMedia[]>([]);
  const [taggedUsers, setTaggedUsers] = useState<TaggedUser[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [locationClearedByUser, setLocationClearedByUser] = useState(false);

  // Camera-first: + opens a live camera for the first drink of a night (or
  // outside one); the form comes after a shot or a skip. Later rounds in a
  // night out go straight to the form.
  const latest = useRef({ hasMedia: false, inNightOut: !!activeSession, myDrinksThisNight });
  latest.current = { hasMedia: photos.length > 0, inNightOut: !!activeSession, myDrinksThisNight };
  const decideStage = (): "camera" | "form" =>
    shouldOpenCamera({
      isWeb: Platform.OS === "web",
      hasMedia: latest.current.hasMedia,
      inNightOut: latest.current.inNightOut,
      myDrinksThisNight: latest.current.myDrinksThisNight,
    })
      ? "camera"
      : "form";
  const [stage, setStage] = useState<"camera" | "form">(decideStage);
  // Set once a library photo has decided this drink's time/place, so the
  // live GPS lookup doesn't overwrite it.
  const placeFromPhoto = useRef(false);
  const backfilled = useRef(false);

  const insets = useSafeAreaInsets();
  const {
    pickFromLibrary, takePhoto, recordVideo, addCapturedPhoto, addCapturedVideo, processing, cropping, cropper,
  } = useMediaPicker((media, meta) => {
    setPhotos((prev) => [...prev, media]);
    setStage("form");
    if (meta) void applyPhotoMeta(meta);
  });

  const params = useLocalSearchParams<{ lat?: string; lng?: string; name?: string }>();

  const { control, handleSubmit, watch, setValue, reset } = useForm<LogDrinkFormData>({
    defaultValues: { ...DEFAULT_VALUES, logged_at: new Date().toISOString() },
  });

  const locationName = watch("location_name");

  useEffect(() => {
    if (params.lat && params.lng) {
      setValue("location_lat", parseFloat(params.lat));
      setValue("location_lng", parseFloat(params.lng));
      setValue(
        "location_name",
        params.name
          ? decodeURIComponent(params.name)
          : `${parseFloat(params.lat).toFixed(4)}, ${parseFloat(params.lng).toFixed(4)}`,
      );
    }
  }, [params.lat, params.lng, params.name]);

  // Each visit decides afresh (the tab stays mounted between visits). Only on
  // arrival: counts changing while you're here shouldn't yank the screen.
  useFocusEffect(
    useCallback(() => {
      if (!latest.current.hasMedia) setStage(decideStage());
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []),
  );

  useFocusEffect(
    useCallback(() => {
      if (locationEnabled && !locationClearedByUser && !params.lat && !params.lng && !locationName) {
        getCurrentLocation().then((result) => {
          if (result && !placeFromPhoto.current) {
            const { name, lat, lng } = resolveLocationName(result, hideAddresses);

            setValue("location_name", name);
            setValue("location_lat", lat);
            setValue("location_lng", lng);
          }
        });
      }
    }, [locationEnabled, hideAddresses, locationClearedByUser, params.lat, params.lng, locationName]),
  );

  /**
   * A library photo from earlier (say, last night) means the drink happened
   * then and there: log it at the photo's time and place. Only the first
   * photo decides; anything the user changes afterwards stands.
   */
  async function applyPhotoMeta(meta: PhotoMeta) {
    if (backfilled.current) return;
    const earlier = backfillFromPhoto(meta, new Date());
    if (!earlier?.takenAt) return;
    backfilled.current = true;
    setValue("logged_at", earlier.takenAt.toISOString());
    if (earlier.lat == null || earlier.lng == null) return;
    placeFromPhoto.current = true;
    const { lat, lng } = earlier;
    const result = await getLocationAt(lat, lng);
    const place = result
      ? resolveLocationName(result, hideAddresses)
      : { name: `${lat.toFixed(4)}, ${lng.toFixed(4)}`, lat, lng };
    setValue("location_name", place.name);
    setValue("location_lat", place.lat);
    setValue("location_lng", place.lng);
  }

  async function handleAddPhoto() {
    if (photos.length >= MAX_MEDIA || processing) return;
    // Alert buttons don't render on web, so go straight to the file picker there.
    if (Platform.OS === "web") return pickFromLibrary();
    Alert.alert("Add Photo or Video", undefined, [
      { text: "Take Photo", onPress: takePhoto },
      { text: "Record Video", onPress: recordVideo },
      { text: "Choose from Library", onPress: pickFromLibrary },
      { text: "Cancel", style: "cancel" },
    ]);
  }

  function handleRemovePhoto(index: number) {
    setPhotos((prev) => prev.filter((_, i) => i !== index));
  }

  async function onSubmit(data: LogDrinkFormData) {
    if (!user) return;
    setError(null);
    setSubmitting(true);
    try {
      // A drink backfilled from a photo taken before tonight's night out
      // started isn't part of it.
      const fromBeforeTonight =
        backfilled.current &&
        !!activeSession &&
        !!data.logged_at &&
        new Date(data.logged_at).getTime() < new Date(activeSession.started_at).getTime();
      const inThisNight = !!activeSession && !fromBeforeTonight;
      await logDrink({
        userId: user.id,
        formData: data,
        sessionId: inThisNight ? activeSession!.id : null,
        media: photos,
        taggedUserIds: taggedUsers.map((u) => u.id),
      });
      if (Platform.OS !== "web") {
        await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      }
      reset({ ...DEFAULT_VALUES, logged_at: new Date().toISOString() });
      setPhotos([]);
      setTaggedUsers([]);
      setLocationClearedByUser(false);
      placeFromPhoto.current = false;
      backfilled.current = false;
      router.replace("/(tabs)/feed");
    } catch (err: any) {
      setError(err.message ?? "Something went wrong.");
    } finally {
      setSubmitting(false);
    }
  }

  if (stage === "camera") {
    return (
      <>
        <CameraCapture
          active={isFocused && !cropping}
          topInset={activeSession ? 0 : insets.top}
          busy={processing}
          onPhoto={addCapturedPhoto}
          onVideo={addCapturedVideo}
          onPickLibrary={pickFromLibrary}
          onSkip={() => setStage("form")}
          onClose={() => goBack(router)}
        />
        {cropper}
      </>
    );
  }

  return (
    <>
      <Head><title>Log a Drink | Suds</title></Head>
      <View className="flex-1 bg-background" style={{ paddingTop: activeSession ? 0 : insets.top }}>
        <View className="flex-1 relative">
          {/* Header */}
          <View className="flex-row items-center justify-between px-6 py-2 bg-transparent border-b border-border/50">
            <Pressable onPress={() => goBack(router)} accessibilityRole="button" accessibilityLabel="Cancel" className="py-1 pr-4">
              <Text className="text-primary font-medium text-base">Cancel</Text>
            </Pressable>
            <Text className="text-lg font-bold text-foreground">Log a Drink</Text>
            <View className="w-12" />
          </View>

          <KeyboardAwareScrollView
            className="flex-1"
            contentContainerStyle={{ paddingBottom: 150 }}
            keyboardShouldPersistTaps="handled"
            keyboardDismissMode="interactive"
            bottomOffset={16}
          >
            {/* Session Banner */}
            <View className="px-6 pt-4 pb-0">
              {activeSession ? (
                <View className="flex-row items-center justify-between mt-2 bg-card/60 p-3 rounded-xl border border-border">
                  <View className="flex-row items-center gap-2">
                    <View className="w-2.5 h-2.5 rounded-full bg-primary" />
                    <Text className="text-primary text-sm font-semibold">
                      At {activeSession.title ?? "Night Out"}
                    </Text>
                  </View>
                  <Pressable
                    onPress={() => endSession(activeSession.id)}
                    disabled={isEnding}
                    className="bg-primary/10 rounded-lg px-2.5 py-1.5"
                  >
                    <Text className="text-primary text-[10px] font-bold uppercase tracking-wider">
                      {isEnding ? "Ending…" : "End Session"}
                    </Text>
                  </Pressable>
                </View>
              ) : (
                <Text className="text-muted-foreground text-sm mt-1">Record your latest beverage</Text>
              )}
            </View>

            <DrinkFormBody
              control={control}
              watch={watch}
              setValue={setValue}
              previews={photos}
              onAddPhoto={handleAddPhoto}
              onRemovePhoto={handleRemovePhoto}
              addingMedia={processing}
              taggedUsers={taggedUsers}
              onChangeTaggedUsers={setTaggedUsers}
              onClearLocation={() => setLocationClearedByUser(true)}
              error={error}
              isInSession={!!activeSession}
            />
          </KeyboardAwareScrollView>

          <View
            className="absolute bottom-0 left-0 right-0 px-6 bg-transparent"
            style={{ paddingBottom: Math.max(insets.bottom, 15), paddingTop: 0 }}
          >
            <Button
              label={photos.length > 0 && submitting ? "Uploading media…" : "Log It"}
              onPress={() => handleSubmit(onSubmit)()}
              loading={submitting}
              size="lg"
            />
          </View>
        </View>
        {Platform.OS !== "web" && <KeyboardToolbar />}
        {cropper}
      </View>
    </>
  );
}
