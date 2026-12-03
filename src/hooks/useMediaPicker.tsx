import * as ImagePicker from 'expo-image-picker';
import React, { useState } from 'react';
import { Alert, Platform } from 'react-native';
import { PhotoCropper } from '@/components/media/PhotoCropper';
import { PhotoMeta, photoMetaFromExif } from '@/lib/capture';
import { LocalMedia, MAX_UPLOAD_BYTES, MAX_VIDEO_SECONDS } from '@/lib/media';
import { createVideoPoster } from '@/lib/videoPoster';

function notify(title: string, message: string) {
  if (Platform.OS === 'web') window.alert(`${title}\n\n${message}`);
  else Alert.alert(title, message);
}

/**
 * Picks photos and videos for a drink log. Photos go through the cropper;
 * videos are checked for length/size and get a poster frame.
 * Render `cropper` somewhere in the screen; `onPicked` fires with each
 * finished item, plus when/where a library item was taken (from EXIF).
 */
export function useMediaPicker(onPicked: (media: LocalMedia, meta: PhotoMeta | null) => void) {
  const [cropUri, setCropUri] = useState<string | null>(null);
  // EXIF of the photo in the cropper, handed on once it's cropped.
  const [cropMeta, setCropMeta] = useState<PhotoMeta | null>(null);
  const [processing, setProcessing] = useState(false);

  type VideoInput = Pick<ImagePicker.ImagePickerAsset, 'uri' | 'width' | 'height' | 'mimeType' | 'fileSize'> & {
    /** Milliseconds, as the picker reports it. */
    duration?: number | null;
  };

  async function handleVideo(asset: VideoInput, meta: PhotoMeta | null) {
    const seconds = asset.duration != null ? asset.duration / 1000 : null;
    if (seconds != null && seconds > MAX_VIDEO_SECONDS + 0.5) {
      notify('Video too long', `Videos can be up to ${MAX_VIDEO_SECONDS} seconds. Trim it in Photos and try again.`);
      return;
    }
    if (asset.fileSize && asset.fileSize > MAX_UPLOAD_BYTES) {
      notify('Video too large', 'Videos must be under 50 MB. Try a shorter clip.');
      return;
    }

    setProcessing(true);
    try {
      let poster: { uri: string; width: number; height: number } | null = null;
      try {
        poster = await createVideoPoster(asset.uri);
      } catch {
        // No poster — fall back to the picker's reported size.
      }
      onPicked({
        uri: asset.uri,
        type: 'video',
        width: poster?.width ?? asset.width,
        height: poster?.height ?? asset.height,
        mimeType: asset.mimeType ?? null,
        posterUri: poster?.uri ?? null,
        duration: seconds,
      }, meta);
    } finally {
      setProcessing(false);
    }
  }

  async function launch(source: 'library' | 'photo' | 'video') {
    if (source !== 'library') {
      const { status } = await ImagePicker.requestCameraPermissionsAsync();
      if (status !== 'granted') return;
    }

    // No native editing — the native iOS editor only crops square, so photo
    // cropping happens in our own cropper.
    const result =
      source === 'library'
        ? await ImagePicker.launchImageLibraryAsync({
            mediaTypes: ['images', 'videos'],
            allowsEditing: false,
            quality: 1,
            exif: true,
          })
        : source === 'photo'
          ? await ImagePicker.launchCameraAsync({ mediaTypes: ['images'], allowsEditing: false, quality: 1 })
          : await ImagePicker.launchCameraAsync({
              mediaTypes: ['videos'],
              videoMaxDuration: MAX_VIDEO_SECONDS,
              videoQuality: ImagePicker.UIImagePickerControllerQualityType.IFrame1280x720,
            });
    if (result.canceled) return;

    const asset = result.assets[0];
    // Only library picks carry meaning here; camera shots are "now" anyway.
    const meta = source === 'library' ? photoMetaFromExif(asset.exif) : null;
    if (asset.type === 'video') await handleVideo(asset, meta);
    else openCropper(asset.uri, meta);
  }

  function openCropper(uri: string, meta: PhotoMeta | null) {
    setCropMeta(meta);
    setCropUri(uri);
  }

  const cropper = (
    <PhotoCropper
      uri={cropUri}
      onCancel={() => setCropUri(null)}
      onDone={(media) => {
        setCropUri(null);
        onPicked(media, cropMeta);
      }}
    />
  );

  return {
    pickFromLibrary: () => launch('library'),
    takePhoto: () => launch('photo'),
    recordVideo: () => launch('video'),
    /** A photo from the in-app camera: goes through the cropper like any other. */
    addCapturedPhoto: (uri: string) => openCropper(uri, null),
    /** A clip from the in-app camera. */
    addCapturedVideo: (uri: string, seconds: number | null) =>
      // Size comes from the poster frame; 9:16 is the fallback for a phone clip.
      handleVideo({ uri, width: 720, height: 1280, mimeType: undefined, duration: seconds != null ? seconds * 1000 : null }, null),
    /** True while the cropper is showing. */
    cropping: cropUri != null,
    /** True while a picked video is being prepared. */
    processing,
    cropper,
  };
}
