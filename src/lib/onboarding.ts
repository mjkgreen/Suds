/**
 * The name to pre-fill on the onboarding "Name" field.
 *
 * New email sign-ups get the part of their email before the @ as a
 * placeholder display name (see the handle_new_user trigger). Pre-filling
 * that made it easy to keep "priya.nair.84" as your public name without
 * noticing, so start the field empty instead. A real name (from Apple or
 * Google sign-in, or typed earlier) is still pre-filled.
 */
export function initialDisplayName(displayName: string | null | undefined, email: string | null | undefined): string {
  const name = (displayName ?? '').trim();
  if (!name) return '';
  const localPart = (email ?? '').split('@')[0]?.trim().toLowerCase();
  if (localPart && name.toLowerCase() === localPart) return '';
  return name;
}

/** The first problem with onboarding step 1, or null if it can go on. */
export function stepOneError(name: string, username: string): string | null {
  if (!name.trim() && !username.trim()) return 'Enter your name and a username.';
  if (!name.trim()) return 'Enter your name — it’s how friends will recognise you.';
  if (!username.trim()) return 'Choose a username.';
  return null;
}

export type BodyMetricsInput = {
  heightUnit: 'in' | 'cm';
  heightFt: string;
  heightIn: string;
  heightCm: string;
  weightValue: string;
  birthdate: string;
};

/**
 * The first problem with onboarding step 2, or null. Every missing field is
 * named at once so people don't fix one, retry, and discover the next.
 */
export function stepTwoError(m: BodyMetricsInput): string | null {
  const missing: string[] = [];
  if (m.heightUnit === 'in' ? !m.heightFt.trim() || !m.heightIn.trim() : !m.heightCm.trim()) missing.push('height');
  if (!m.weightValue.trim()) missing.push('weight');
  if (!m.birthdate) missing.push('date of birth');
  if (missing.length) {
    const list = missing.length === 1 ? missing[0] : `${missing.slice(0, -1).join(', ')} and ${missing[missing.length - 1]}`;
    return `Please add your ${list} — Suds uses ${missing.length === 1 ? 'it' : 'them'} to estimate your BAC.`;
  }
  const height = m.heightUnit === 'in' ? Number(m.heightFt) * 12 + Number(m.heightIn) : Number(m.heightCm);
  if (!Number.isFinite(height) || height <= 0 || !Number.isFinite(Number(m.weightValue)) || Number(m.weightValue) <= 0) {
    return 'Please enter your height and weight as numbers.';
  }
  return null;
}
