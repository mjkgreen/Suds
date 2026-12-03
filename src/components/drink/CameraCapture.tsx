import { Ionicons } from '@expo/vector-icons';
import { CameraMode, CameraType, CameraView, useCameraPermissions, useMicrophonePermissions } from 'expo-camera';
import * as Haptics from 'expo-haptics';
import { StatusBar } from 'expo-status-bar';
import React, { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Linking, Pressable, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { formatClipLength, MAX_VIDEO_SECONDS } from '@/lib/media';

interface CameraCaptureProps {
  /** False pauses and unmounts the camera (screen unfocused, cropper open). */
  active: boolean;
  /** Top space to leave free; 0 when the night-out banner already covers the notch. */
  topInset: number;
  /** A picked video is being prepared. */
  busy?: boolean;
  onPhoto: (uri: string) => void;
  onVideo: (uri: string, seconds: number | null) => void;
  onPickLibrary: () => void;
  /** Log without a photo: go to the form. */
  onSkip: () => void;
  /** Leave logging altogether. */
  onClose: () => void;
}

/**
 * The first thing the + button shows: a live camera, so a photo is the
 * default and skipping is the deliberate choice. Tap the shutter for a photo,
 * or switch to Video and tap to start/stop.
 */
export function CameraCapture({ active, topInset, busy, onPhoto, onVideo, onPickLibrary, onSkip, onClose }: CameraCaptureProps) {
  const insets = useSafeAreaInsets();
  const cameraRef = useRef<CameraView>(null);
  const [permission, requestPermission] = useCameraPermissions();
  const [micPermission, requestMicPermission] = useMicrophonePermissions();

  const [mode, setMode] = useState<CameraMode>('picture');
  const [facing, setFacing] = useState<CameraType>('back');
  const [flash, setFlash] = useState(false);
  const [ready, setReady] = useState(false);
  const [capturing, setCapturing] = useState(false);
  const [recordingSince, setRecordingSince] = useState<number | null>(null);
  const [elapsed, setElapsed] = useState(0);
  const activeRef = useRef(active);
  activeRef.current = active;

  // Ask once, straight away; the screen explains itself if they say no.
  useEffect(() => {
    if (permission && !permission.granted && permission.canAskAgain) void requestPermission();
  }, [permission?.status]);

  useEffect(() => {
    if (recordingSince == null) return;
    const id = setInterval(() => setElapsed((Date.now() - recordingSince) / 1000), 250);
    return () => clearInterval(id);
  }, [recordingSince]);

  // Leaving the screen mid-recording stops it; the clip is dropped.
  useEffect(() => {
    if (!active && recordingSince != null) cameraRef.current?.stopRecording();
  }, [active]);

  async function selectVideoMode() {
    if (recordingSince != null) return;
    if (micPermission && !micPermission.granted && micPermission.canAskAgain) await requestMicPermission();
    setReady(false);
    setMode('video');
  }

  function selectPhotoMode() {
    if (recordingSince != null) return;
    setReady(false);
    setMode('picture');
  }

  async function shutter() {
    const camera = cameraRef.current;
    if (!camera || !ready || busy) return;
    void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);

    if (mode === 'picture') {
      if (capturing) return;
      setCapturing(true);
      try {
        const photo = await camera.takePictureAsync({ quality: 1 });
        if (photo?.uri) onPhoto(photo.uri);
      } catch {
        // Camera hiccup: they can just tap again.
      } finally {
        setCapturing(false);
      }
      return;
    }

    if (recordingSince != null) {
      camera.stopRecording();
      return;
    }
    const started = Date.now();
    setElapsed(0);
    setRecordingSince(started);
    try {
      const video = await camera.recordAsync({ maxDuration: MAX_VIDEO_SECONDS });
      const seconds = Math.min((Date.now() - started) / 1000, MAX_VIDEO_SECONDS);
      if (video?.uri && activeRef.current) onVideo(video.uri, seconds);
    } catch {
      // Stopped before any frames, or the session was interrupted.
    } finally {
      setRecordingSince(null);
    }
  }

  const recording = recordingSince != null;
  const top = Math.max(topInset, 8);

  const topBar = (
    <View className="absolute left-0 right-0 flex-row items-center justify-between px-4" style={{ top }}>
      <View className="flex-row items-center gap-3">
        <Pressable onPress={onClose} hitSlop={12} className="w-10 h-10 items-center justify-center rounded-full bg-black/40" accessibilityLabel="Close">
          <Ionicons name="close" size={24} color="#fff" />
        </Pressable>
        {permission?.granted && !recording && (
          <Pressable
            onPress={() => setFlash((f) => !f)}
            hitSlop={8}
            className="w-10 h-10 rounded-full bg-black/40 items-center justify-center"
            accessibilityLabel={flash ? 'Turn flash off' : 'Turn flash on'}
          >
            <Ionicons name={flash ? 'flash' : 'flash-off'} size={18} color="#fff" />
          </Pressable>
        )}
      </View>
      {recording ? (
        <View className="flex-row items-center bg-red-600 rounded-full px-3 py-1.5">
          <View className="w-2 h-2 rounded-full bg-white mr-2" />
          <Text className="text-white font-semibold text-sm">
            {formatClipLength(elapsed)} / {formatClipLength(MAX_VIDEO_SECONDS)}
          </Text>
        </View>
      ) : (
        <Pressable onPress={onSkip} hitSlop={8} className="flex-row items-center bg-black/40 rounded-full pl-4 pr-3 py-2" accessibilityLabel="Log without a photo">
          <Text className="text-white font-semibold text-sm mr-1">Skip photo</Text>
          <Ionicons name="chevron-forward" size={16} color="#fff" />
        </Pressable>
      )}
    </View>
  );

  // Permission not known yet.
  if (!permission) {
    return <View className="flex-1 bg-black" />;
  }

  if (!permission.granted) {
    return (
      <View className="flex-1 bg-black">
        <StatusBar style="light" />
        <View className="flex-1 items-center justify-center px-10">
          <View className="w-16 h-16 rounded-full bg-primary/20 items-center justify-center mb-4">
            <Ionicons name="camera" size={30} color="#f59e0b" />
          </View>
          <Text className="text-white text-xl font-bold text-center mb-2">Snap your drink</Text>
          <Text className="text-white/70 text-center mb-6">
            Drinks with a photo look better in the feed. Allow the camera, pick one from your library, or skip it.
          </Text>
          <Pressable
            onPress={() => (permission.canAskAgain ? requestPermission() : Linking.openSettings())}
            className="bg-primary rounded-full px-6 py-3 mb-3 active:opacity-80"
          >
            <Text className="text-white font-bold">{permission.canAskAgain ? 'Allow camera' : 'Turn on camera in Settings'}</Text>
          </Pressable>
          <Pressable onPress={onPickLibrary} className="px-6 py-3 active:opacity-60">
            <Text className="text-white font-semibold">Choose from library</Text>
          </Pressable>
        </View>
        {topBar}
      </View>
    );
  }

  return (
    <View className="flex-1 bg-black">
      <StatusBar style="light" />
      {active && (
        <CameraView
          ref={cameraRef}
          style={{ flex: 1 }}
          facing={facing}
          mode={mode}
          enableTorch={flash && mode === 'video'}
          flash={flash && mode === 'picture' ? 'on' : 'off'}
          mute={mode === 'video' && !micPermission?.granted}
          videoQuality="720p"
          onCameraReady={() => setReady(true)}
        />
      )}

      {topBar}

      {busy && (
        <View className="absolute inset-0 items-center justify-center bg-black/50">
          <ActivityIndicator size="large" color="#fff" />
        </View>
      )}

      {/* Bottom controls */}
      <View className="absolute left-0 right-0 bottom-0 items-center" style={{ paddingBottom: Math.max(insets.bottom, 16) + 8 }}>
        {!recording && (
          <View className="flex-row mb-5 bg-black/40 rounded-full p-1">
            {(['picture', 'video'] as const).map((m) => (
              <Pressable
                key={m}
                onPress={m === 'picture' ? selectPhotoMode : selectVideoMode}
                className={`px-4 py-1.5 rounded-full ${mode === m ? 'bg-white' : ''}`}
              >
                <Text className={`text-xs font-bold tracking-wider ${mode === m ? 'text-black' : 'text-white'}`}>
                  {m === 'picture' ? 'PHOTO' : 'VIDEO'}
                </Text>
              </Pressable>
            ))}
          </View>
        )}

        <View className="flex-row items-center justify-between w-full px-10">
          <Pressable
            onPress={onPickLibrary}
            disabled={recording}
            className="w-12 h-12 rounded-xl bg-black/40 border border-white/30 items-center justify-center"
            style={{ opacity: recording ? 0 : 1 }}
            accessibilityLabel="Choose from library"
          >
            <Ionicons name="images" size={22} color="#fff" />
          </Pressable>

          <Pressable
            onPress={shutter}
            disabled={!ready || capturing || busy}
            className="w-20 h-20 rounded-full border-4 border-white items-center justify-center"
            accessibilityLabel={mode === 'picture' ? 'Take photo' : recording ? 'Stop recording' : 'Start recording'}
          >
            {mode === 'picture' ? (
              <View className="w-16 h-16 rounded-full bg-white" style={{ opacity: capturing ? 0.5 : 1 }} />
            ) : recording ? (
              <View className="w-8 h-8 rounded-md bg-red-600" />
            ) : (
              <View className="w-16 h-16 rounded-full bg-red-600" />
            )}
          </Pressable>

          <Pressable
            onPress={() => setFacing((f) => (f === 'back' ? 'front' : 'back'))}
            disabled={recording}
            className="w-12 h-12 rounded-full bg-black/40 items-center justify-center"
            style={{ opacity: recording ? 0 : 1 }}
            accessibilityLabel="Flip camera"
          >
            <Ionicons name="camera-reverse" size={24} color="#fff" />
          </Pressable>
        </View>

      </View>
    </View>
  );
}
