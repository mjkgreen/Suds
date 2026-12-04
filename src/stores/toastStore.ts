import { create } from 'zustand';

export interface ToastAction {
  label: string;
  onPress: () => void;
}

export interface Toast {
  id: number;
  message: string;
  action?: ToastAction;
  /** How long it stays up, in ms. */
  duration: number;
}

interface ToastState {
  toast: Toast | null;
  /** Shows a toast, replacing any already showing. */
  show: (message: string, options?: { action?: ToastAction; duration?: number }) => void;
  /** Hides the toast with this id (or whichever is showing). */
  hide: (id?: number) => void;
}

let nextId = 1;

export const useToastStore = create<ToastState>()((set, get) => ({
  toast: null,
  show: (message, options) =>
    set({ toast: { id: nextId++, message, action: options?.action, duration: options?.duration ?? 5000 } }),
  hide: (id) => {
    if (id === undefined || get().toast?.id === id) set({ toast: null });
  },
}));

/** Shows a toast from outside React (e.g. a mutation callback). */
export const showToast: ToastState['show'] = (message, options) =>
  useToastStore.getState().show(message, options);
