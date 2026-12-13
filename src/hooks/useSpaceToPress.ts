import { ComponentRef, useEffect, useRef } from 'react';
import { Platform, Pressable } from 'react-native';

/**
 * On web, make Space press the element the returned ref is attached to.
 * react-native-web only maps Space to presses for buttons, but keyboard users
 * also expect it on checkboxes and radios. Does nothing on native.
 */
export function useSpaceToPress(onPress: () => void) {
  const ref = useRef<ComponentRef<typeof Pressable>>(null);
  const press = useRef(onPress);
  press.current = onPress;

  useEffect(() => {
    if (Platform.OS !== 'web') return;
    const el = ref.current as unknown as HTMLElement | null;
    if (!el?.addEventListener) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.key === ' ' || e.key === 'Spacebar') && e.target === el) {
        e.preventDefault(); // don't scroll the page
        press.current();
      }
    };
    el.addEventListener('keydown', onKeyDown);
    return () => el.removeEventListener('keydown', onKeyDown);
  }, []);

  return ref;
}
