/** Turns a store subscription period (ISO 8601, e.g. "P1M", "P1Y", "P7D") into words. */
export function describePeriod(period: string | null | undefined): { per: string; length: string } | null {
  const m = period?.match(/^P(\d+)([DWMY])$/);
  if (!m) return null;
  const n = Number(m[1]);
  const unit = { D: 'day', W: 'week', M: 'month', Y: 'year' }[m[2] as 'D' | 'W' | 'M' | 'Y'];
  if (n === 1) return { per: unit, length: `1 ${unit}` };
  // Stores sell "P3M", "P6M"; also normalise "P12M" / "P7D".
  if (unit === 'month' && n === 12) return { per: 'year', length: '1 year' };
  if (unit === 'day' && n === 7) return { per: 'week', length: '1 week' };
  return { per: `${n} ${unit}s`, length: `${n} ${unit}s` };
}
