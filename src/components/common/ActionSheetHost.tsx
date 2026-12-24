import React, { ComponentRef, useEffect, useRef } from 'react';
import { Modal, Pressable, Text, View } from 'react-native';
import { useColorScheme } from 'nativewind';
import { useActionSheetStore } from '@/lib/actionSheet';

/**
 * Draws the menus requested with chooseAction() on web (native uses the
 * system Alert). Mount once, near the root. Escape, the backdrop and Cancel
 * all cancel; focus starts on the first choice.
 */
export function ActionSheetHost() {
  const request = useActionSheetStore((s) => s.request);
  const close = useActionSheetStore((s) => s.close);
  const { colorScheme } = useColorScheme();
  const isDark = colorScheme === 'dark';
  const firstRef = useRef<ComponentRef<typeof Pressable>>(null);

  useEffect(() => {
    if (!request) return;
    const id = setTimeout(() => (firstRef.current as unknown as HTMLElement | null)?.focus?.(), 50);
    return () => clearTimeout(id);
  }, [request]);

  return (
    <Modal visible={!!request} transparent animationType="fade" onRequestClose={() => close(null)}>
      <Pressable
        className="flex-1 items-center justify-end sm:justify-center bg-black/50 px-4 pb-6"
        onPress={() => close(null)}
        accessibilityLabel="Close menu"
        accessible={false}
      >
        {request && (
          <Pressable
            // Swallow presses so tapping the sheet itself doesn't close it.
            onPress={() => {}}
            accessible={false}
            role="dialog"
            aria-modal
            aria-label={request.title}
            className={`w-full max-w-sm rounded-2xl overflow-hidden ${isDark ? 'bg-gray-900' : 'bg-white'}`}
          >
            <View className="px-5 pt-5 pb-3 items-center">
              <Text role="heading" className="text-foreground font-bold text-base text-center">
                {request.title}
              </Text>
              {request.message ? (
                <Text className="text-muted-foreground text-sm text-center mt-1">{request.message}</Text>
              ) : null}
            </View>
            {request.options.map((o, i) => (
              <Pressable
                key={o.value}
                ref={i === 0 ? firstRef : undefined}
                onPress={() => close(o.value)}
                accessibilityRole="button"
                accessibilityLabel={o.label}
                className="border-t border-border py-3.5 items-center active:bg-accent focus:bg-accent"
              >
                <Text className={`text-base font-semibold ${o.destructive ? 'text-red-500' : 'text-primary'}`}>
                  {o.label}
                </Text>
              </Pressable>
            ))}
            <Pressable
              onPress={() => close(null)}
              accessibilityRole="button"
              accessibilityLabel={request.cancelLabel}
              className="border-t border-border py-3.5 items-center active:bg-accent focus:bg-accent"
            >
              <Text className="text-base text-muted-foreground">{request.cancelLabel}</Text>
            </Pressable>
          </Pressable>
        )}
      </Pressable>
    </Modal>
  );
}
