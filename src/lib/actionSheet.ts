import { Alert, Platform } from 'react-native';
import { create } from 'zustand';

/**
 * A menu of choices: "Report Post / Block User", report reasons, and so on.
 *
 * On iOS and Android this is the system Alert. react-native-web's Alert does
 * nothing, so menus built on it were silent on web (report and block couldn't
 * be reached at all there). On web the request goes to <ActionSheetHost />,
 * mounted once in the root layout, which draws a real sheet.
 */
export interface ActionSheetOption<T extends string = string> {
  label: string;
  value: T;
  destructive?: boolean;
}

export interface ActionSheetRequest {
  title: string;
  message?: string;
  options: ActionSheetOption[];
  cancelLabel: string;
  resolve: (value: string | null) => void;
}

interface ActionSheetState {
  request: ActionSheetRequest | null;
  close: (value: string | null) => void;
}

export const useActionSheetStore = create<ActionSheetState>((set, get) => ({
  request: null,
  close: (value) => {
    const req = get().request;
    set({ request: null });
    req?.resolve(value);
  },
}));

/** Show a menu; resolves to the chosen option's value, or null if cancelled. */
export function chooseAction<T extends string>(
  title: string,
  options: ActionSheetOption<T>[],
  { message, cancelLabel = 'Cancel' }: { message?: string; cancelLabel?: string } = {},
): Promise<T | null> {
  if (Platform.OS !== 'web') {
    return new Promise((resolve) =>
      Alert.alert(
        title,
        message,
        [
          ...options.map((o) => ({
            text: o.label,
            style: o.destructive ? ('destructive' as const) : ('default' as const),
            onPress: () => resolve(o.value),
          })),
          { text: cancelLabel, style: 'cancel' as const, onPress: () => resolve(null) },
        ],
        { cancelable: true, onDismiss: () => resolve(null) },
      ),
    );
  }
  return new Promise((resolve) => {
    // A newer menu replaces an open one; the old one counts as cancelled.
    useActionSheetStore.getState().request?.resolve(null);
    useActionSheetStore.setState({
      request: { title, message, options, cancelLabel, resolve: resolve as (v: string | null) => void },
    });
  });
}

export const REPORT_REASONS = ['Spam', 'Inappropriate content', 'Harassment'] as const;
export type ReportReason = (typeof REPORT_REASONS)[number];

/** "Why are you reporting it?" with the standard reasons. */
export function chooseReportReason(title: string): Promise<ReportReason | null> {
  return chooseAction(
    title,
    REPORT_REASONS.map((r) => ({ label: r, value: r })),
    { message: 'Why are you reporting it?' },
  );
}
