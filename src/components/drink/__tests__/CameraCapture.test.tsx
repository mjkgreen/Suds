import { fireEvent, render, screen } from '@testing-library/react-native';
import React from 'react';
import { CameraCapture } from '../CameraCapture';

// The camera itself is native; stand in a plain view and control permissions.
const mockPermission = { current: { granted: true, canAskAgain: true, status: 'granted' } as any };
const mockRequest = jest.fn();
jest.mock('expo-camera', () => {
  const React = require('react');
  const { View } = require('react-native');
  return {
    CameraView: React.forwardRef((props: any, _ref: any) => <View testID="camera-view" {...props} />),
    useCameraPermissions: () => [mockPermission.current, mockRequest],
    useMicrophonePermissions: () => [{ granted: true, canAskAgain: true }, jest.fn()],
  };
});
jest.mock('expo-haptics', () => ({ impactAsync: jest.fn(), ImpactFeedbackStyle: { Light: 'light' } }));

async function setup(overrides: Partial<React.ComponentProps<typeof CameraCapture>> = {}) {
  const props = {
    active: true,
    topInset: 0,
    onPhoto: jest.fn(),
    onVideo: jest.fn(),
    onPickLibrary: jest.fn(),
    onSkip: jest.fn(),
    onClose: jest.fn(),
    ...overrides,
  };
  await render(<CameraCapture {...props} />);
  return { props };
}

beforeEach(() => {
  mockPermission.current = { granted: true, canAskAgain: true, status: 'granted' };
  mockRequest.mockClear();
});

describe('CameraCapture', () => {
  it('shows the live camera with skip, close, library and mode controls', async () => {
    const { props } = await setup();
    expect(screen.getByTestId('camera-view')).toBeTruthy();
    await fireEvent.press(screen.getByLabelText('Log without a photo'));
    expect(props.onSkip).toHaveBeenCalledTimes(1);
    await fireEvent.press(screen.getByLabelText('Close'));
    expect(props.onClose).toHaveBeenCalledTimes(1);
    await fireEvent.press(screen.getByLabelText('Choose from library'));
    expect(props.onPickLibrary).toHaveBeenCalledTimes(1);
    expect(screen.getByText('PHOTO')).toBeTruthy();
    expect(screen.getByText('VIDEO')).toBeTruthy();
  });

  it('does not run the camera while inactive (screen unfocused or cropping)', async () => {
    await setup({ active: false });
    expect(screen.queryByTestId('camera-view')).toBeNull();
  });

  it('explains and offers alternatives when the camera is not allowed', async () => {
    mockPermission.current = { granted: false, canAskAgain: false, status: 'denied' };
    const { props } = await setup();
    expect(screen.getByText('Snap your drink')).toBeTruthy();
    expect(screen.getByText('Turn on camera in Settings')).toBeTruthy();
    expect(screen.queryByTestId('camera-view')).toBeNull();
    await fireEvent.press(screen.getByText('Choose from library'));
    expect(props.onPickLibrary).toHaveBeenCalled();
    await fireEvent.press(screen.getByLabelText('Log without a photo'));
    expect(props.onSkip).toHaveBeenCalled();
  });

  it('asks for the camera straight away when it can', async () => {
    mockPermission.current = { granted: false, canAskAgain: true, status: 'undetermined' };
    await setup();
    expect(mockRequest).toHaveBeenCalled();
    expect(screen.getByText('Allow camera')).toBeTruthy();
  });
});
