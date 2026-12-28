import { act, fireEvent, render, screen } from '@testing-library/react-native';
import React from 'react';
import { Alert } from 'react-native';
import { ActionSheetHost } from '../ActionSheetHost';
import { chooseAction, useActionSheetStore } from '@/lib/actionSheet';

// What the web build does: chooseAction puts a request in the store and the
// host draws it. (In jest the platform is native, so set the request directly.)
async function open(resolve: (v: string | null) => void) {
  await act(async () => {
    useActionSheetStore.setState({
      request: {
        title: '@jess',
        options: [
          { label: 'Report User', value: 'report' },
          { label: 'Block User', value: 'block', destructive: true },
        ],
        cancelLabel: 'Cancel',
        resolve,
      },
    });
  });
}

describe('ActionSheetHost', () => {
  beforeEach(() => useActionSheetStore.setState({ request: null }));

  it('shows the choices as buttons and resolves with the one picked', async () => {
    const resolve = jest.fn();
    await render(<ActionSheetHost />);
    await open(resolve);
    expect(screen.getByText('@jess')).toBeTruthy();
    await act(async () => fireEvent.press(screen.getByRole('button', { name: 'Block User' })));
    expect(resolve).toHaveBeenCalledWith('block');
    expect(useActionSheetStore.getState().request).toBeNull();
  });

  it('resolves null on Cancel', async () => {
    const resolve = jest.fn();
    await render(<ActionSheetHost />);
    await open(resolve);
    await act(async () => fireEvent.press(screen.getByRole('button', { name: 'Cancel' })));
    expect(resolve).toHaveBeenCalledWith(null);
  });
});

describe('chooseAction on native', () => {
  it('uses the system Alert, with Cancel last', async () => {
    const spy = jest.spyOn(Alert, 'alert').mockImplementation((_t, _m, buttons) => {
      buttons?.find((b) => b.text === 'Report User')?.onPress?.();
    });
    const choice = await chooseAction('@jess', [
      { label: 'Report User', value: 'report' },
      { label: 'Block User', value: 'block', destructive: true },
    ]);
    expect(choice).toBe('report');
    const buttons = spy.mock.calls[0][2]!;
    expect(buttons.map((b) => [b.text, b.style])).toEqual([
      ['Report User', 'default'],
      ['Block User', 'destructive'],
      ['Cancel', 'cancel'],
    ]);
    spy.mockRestore();
  });
});
