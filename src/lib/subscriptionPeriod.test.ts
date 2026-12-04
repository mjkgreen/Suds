import { describePeriod } from './subscriptionPeriod';

describe('describePeriod', () => {
  it.each([
    ['P1M', 'month', '1 month'],
    ['P1Y', 'year', '1 year'],
    ['P12M', 'year', '1 year'],
    ['P1W', 'week', '1 week'],
    ['P7D', 'week', '1 week'],
    ['P3M', '3 months', '3 months'],
  ])('%s', (iso, per, length) => {
    expect(describePeriod(iso)).toEqual({ per, length });
  });

  it('returns null for anything else', () => {
    expect(describePeriod(null)).toBeNull();
    expect(describePeriod('lifetime')).toBeNull();
  });
});
