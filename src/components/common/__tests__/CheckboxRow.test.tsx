import { act, fireEvent, render, screen } from '@testing-library/react-native';
import React, { useState } from 'react';
import { Text } from 'react-native';
import { CheckboxRow } from '../CheckboxRow';

function Harness() {
  const [checked, setChecked] = useState(false);
  return (
    <CheckboxRow checked={checked} onToggle={() => setChecked((v) => !v)} accessibilityLabel="I am of legal drinking age">
      <Text>I am of legal drinking age</Text>
    </CheckboxRow>
  );
}

describe('CheckboxRow', () => {
  it('is announced as a checkbox with its state, and toggles when pressed', async () => {
    await render(<Harness />);
    const name = 'I am of legal drinking age';
    expect(screen.getByRole('checkbox', { name, checked: false })).toBeTruthy();

    await act(async () => fireEvent.press(screen.getByRole('checkbox', { name })));
    expect(screen.getByRole('checkbox', { name, checked: true })).toBeTruthy();

    await act(async () => fireEvent.press(screen.getByRole('checkbox', { name })));
    expect(screen.getByRole('checkbox', { name, checked: false })).toBeTruthy();
  });
});
