import { render, screen } from '@testing-library/react-native';
import React from 'react';
import { BadgePicker } from '../BadgePicker';
import type { BadgeCategory, UserBadge } from '@/utils/badgeHelpers';

const ALL_CATEGORIES: BadgeCategory[] = [
  'milestone', 'sober_streak', 'drink_streak', 'session_count', 'under_limit_streak', 'drink_type',
  'global_entry', 'happy_hour', 'last_call', 'early_bird', 'weekend_warrior', 'school_night',
  'keeping_pace', 'hydrated', 'consistency_king',
];

function badge(category: BadgeCategory): UserBadge {
  return { id: `${category}-1`, category, value: 1, threshold: 1, label: `${category} badge`, tier: 'bronze' } as unknown as UserBadge;
}

describe('BadgePicker', () => {
  it('gives every badge category a section heading', async () => {
    await render(
      <BadgePicker isVisible onClose={() => {}} earnedBadges={ALL_CATEGORIES.map(badge)} selectedBadgeIds={[]} onSelect={() => {}} />,
    );
    // The three newest categories once rendered with a blank heading.
    for (const heading of ['Keeping Pace', 'Hydrated', 'Consistency King', 'Drink Count']) {
      expect(await screen.findByText(heading)).toBeTruthy();
    }
  });
});
