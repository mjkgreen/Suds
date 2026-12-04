import { act, fireEvent, render, screen } from '@testing-library/react-native';
import React from 'react';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { ToastHost } from '../ToastHost';
import { showToast, useToastStore } from '@/stores/toastStore';

const metrics = { frame: { x: 0, y: 0, width: 390, height: 844 }, insets: { top: 0, left: 0, right: 0, bottom: 0 } };

async function renderHost() {
  await render(
    <SafeAreaProvider initialMetrics={metrics}>
      <ToastHost />
    </SafeAreaProvider>,
  );
}

describe('ToastHost', () => {
  beforeEach(() => {
    jest.useFakeTimers();
    useToastStore.setState({ toast: null });
  });
  afterEach(() => jest.useRealTimers());

  it('shows a toast and runs its action once, hiding it', async () => {
    const onUndo = jest.fn();
    await renderHost();
    await act(async () => showToast("We won't suggest Sam again", { action: { label: 'Undo', onPress: onUndo } }));

    expect(screen.getByText("We won't suggest Sam again")).toBeTruthy();
    await act(async () => fireEvent.press(screen.getByText('Undo')));

    expect(onUndo).toHaveBeenCalledTimes(1);
    expect(screen.queryByText("We won't suggest Sam again")).toBeNull();
  });

  it('hides itself after its duration', async () => {
    await renderHost();
    await act(async () => showToast('Saved', { duration: 3000 }));
    expect(screen.getByText('Saved')).toBeTruthy();

    await act(async () => jest.advanceTimersByTime(3000));
    expect(screen.queryByText('Saved')).toBeNull();
  });

  it('a new toast replaces the old one and gets its own full duration', async () => {
    await renderHost();
    await act(async () => showToast('First', { duration: 3000 }));
    await act(async () => jest.advanceTimersByTime(2000));
    await act(async () => showToast('Second', { duration: 3000 }));

    expect(screen.queryByText('First')).toBeNull();
    await act(async () => jest.advanceTimersByTime(2000));
    expect(screen.getByText('Second')).toBeTruthy();
    await act(async () => jest.advanceTimersByTime(1000));
    expect(screen.queryByText('Second')).toBeNull();
  });
});
