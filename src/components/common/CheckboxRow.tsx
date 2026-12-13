import { Ionicons } from '@expo/vector-icons';
import React, { ReactNode } from 'react';
import { Pressable, View } from 'react-native';
import { useSpaceToPress } from '@/hooks/useSpaceToPress';

interface CheckboxRowProps {
  checked: boolean;
  onToggle: () => void;
  /** What a screen reader announces; the visible text can hold links. */
  accessibilityLabel: string;
  children: ReactNode;
}

/**
 * A tickable row: box on the left, text on the right. Exposed as a checkbox
 * with its checked state, and on web it also toggles with Space (the key
 * keyboard users expect for a checkbox; react-native-web only maps Space to
 * presses for buttons).
 */
export function CheckboxRow({ checked, onToggle, accessibilityLabel, children }: CheckboxRowProps) {
  const ref = useSpaceToPress(onToggle);

  return (
    <Pressable
      ref={ref}
      onPress={onToggle}
      className="flex-row items-start gap-3 py-1"
      accessibilityRole="checkbox"
      aria-checked={checked}
      accessibilityLabel={accessibilityLabel}
    >
      <View
        className={`w-5 h-5 rounded border-2 mt-0.5 items-center justify-center flex-shrink-0 ${checked ? 'bg-amber-500 border-amber-500' : 'border-border bg-card'}`}
      >
        {checked && <Ionicons name="checkmark" size={13} color="#fff" />}
      </View>
      {children}
    </Pressable>
  );
}
