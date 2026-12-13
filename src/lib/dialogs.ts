import { Alert, Platform } from 'react-native';

/**
 * Cross-platform dialogs. react-native-web's Alert.alert does nothing, so on
 * web any confirmation or message built on it was silently skipped (e.g.
 * switching a private account back to public, or deleting a drink). These use
 * the browser's own dialogs on web and Alert on iOS/Android.
 *
 * Menus with several choices (report reasons, the "…" menus) need real UI on
 * web and aren't covered here.
 */

/** Ask to confirm an action. Resolves true if the user picked `actionLabel`. */
export function confirmAction(
  title: string,
  message: string | undefined,
  actionLabel: string,
  { destructive = false, cancelLabel = 'Cancel' }: { destructive?: boolean; cancelLabel?: string } = {},
): Promise<boolean> {
  if (Platform.OS === 'web') {
    return Promise.resolve(typeof window !== 'undefined' && window.confirm(message ? `${title}\n\n${message}` : title));
  }
  return new Promise((resolve) =>
    Alert.alert(title, message, [
      { text: cancelLabel, style: 'cancel', onPress: () => resolve(false) },
      { text: actionLabel, style: destructive ? 'destructive' : 'default', onPress: () => resolve(true) },
    ], { cancelable: true, onDismiss: () => resolve(false) }),
  );
}

/** Tell the user something (an error, a success). */
export function notify(title: string, message?: string): void {
  if (Platform.OS === 'web') {
    if (typeof window !== 'undefined') window.alert(message ? `${title}\n\n${message}` : title);
    return;
  }
  Alert.alert(title, message);
}
