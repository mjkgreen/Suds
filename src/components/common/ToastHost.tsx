import React, { useEffect, useRef } from 'react';
import { Animated, Platform, Pressable, Text } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useToastStore } from '@/stores/toastStore';

/** Height of the native tab bar (app/(tabs)/_layout.tsx), so toasts sit above it. */
const TAB_BAR_HEIGHT = 84;

/**
 * Renders the current toast (src/stores/toastStore.ts) at the bottom of the
 * screen. Mounted once, in the root layout.
 */
export function ToastHost() {
  const toast = useToastStore((s) => s.toast);
  const hide = useToastStore((s) => s.hide);
  const insets = useSafeAreaInsets();
  const opacity = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (!toast) return;
    opacity.setValue(0);
    Animated.timing(opacity, { toValue: 1, duration: 150, useNativeDriver: Platform.OS !== 'web' }).start();
    const timer = setTimeout(() => hide(toast.id), toast.duration);
    return () => clearTimeout(timer);
  }, [toast, hide, opacity]);

  if (!toast) return null;

  const bottom = Platform.OS === 'web' ? 24 : Math.max(TAB_BAR_HEIGHT, insets.bottom) + 12;

  return (
    <Animated.View
      pointerEvents="box-none"
      style={{ position: 'absolute', left: 16, right: 16, bottom, alignItems: 'center', opacity }}
    >
      <Animated.View
        accessibilityLiveRegion="polite"
        accessibilityRole="alert"
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          maxWidth: 480,
          width: '100%',
          backgroundColor: '#1f2937',
          borderRadius: 12,
          paddingLeft: 16,
          paddingRight: toast.action ? 4 : 16,
          paddingVertical: toast.action ? 4 : 12,
          shadowColor: '#000',
          shadowOpacity: 0.2,
          shadowRadius: 8,
          shadowOffset: { width: 0, height: 2 },
          elevation: 6,
        }}
      >
        <Text style={{ flex: 1, color: '#f9fafb', fontSize: 14 }} numberOfLines={2}>
          {toast.message}
        </Text>
        {toast.action && (
          <Pressable
            onPress={() => {
              hide(toast.id);
              toast.action!.onPress();
            }}
            accessibilityRole="button"
            hitSlop={6}
            style={{ paddingHorizontal: 12, paddingVertical: 8 }}
          >
            <Text style={{ color: '#f59e0b', fontSize: 14, fontWeight: '700' }}>{toast.action.label}</Text>
          </Pressable>
        )}
      </Animated.View>
    </Animated.View>
  );
}
