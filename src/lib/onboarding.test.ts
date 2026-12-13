import { initialDisplayName, stepOneError, stepTwoError } from './onboarding';

describe('initialDisplayName', () => {
  it('drops the placeholder name taken from the email address', () => {
    expect(initialDisplayName('priya.nair.84', 'Priya.Nair.84@example.com')).toBe('');
    expect(initialDisplayName('PRIYA.NAIR.84', 'priya.nair.84@example.com')).toBe('');
  });

  it('keeps a real name', () => {
    expect(initialDisplayName('Priya Nair', 'priya.nair.84@example.com')).toBe('Priya Nair');
  });

  it('handles missing values', () => {
    expect(initialDisplayName(null, 'a@b.c')).toBe('');
    expect(initialDisplayName('Sam Ortiz', null)).toBe('Sam Ortiz');
  });
});

describe('stepOneError', () => {
  it('names what is missing', () => {
    expect(stepOneError('', '')).toMatch(/name and a username/);
    expect(stepOneError(' ', 'sam')).toMatch(/Enter your name/);
    expect(stepOneError('Sam', '')).toMatch(/username/);
    expect(stepOneError('Sam', 'sam')).toBeNull();
  });
});

describe('stepTwoError', () => {
  const ok = { heightUnit: 'in' as const, heightFt: '5', heightIn: '10', heightCm: '', weightValue: '180', birthdate: '1985-01-08' };

  it('passes a complete form', () => {
    expect(stepTwoError(ok)).toBeNull();
    expect(stepTwoError({ ...ok, heightUnit: 'cm', heightFt: '', heightIn: '', heightCm: '163' })).toBeNull();
  });

  it('lists every missing field at once', () => {
    expect(stepTwoError({ ...ok, heightFt: '', weightValue: '', birthdate: '' })).toBe(
      'Please add your height, weight and date of birth — Suds uses them to estimate your BAC.',
    );
    expect(stepTwoError({ ...ok, birthdate: '' })).toBe(
      'Please add your date of birth — Suds uses it to estimate your BAC.',
    );
  });

  it('checks the field for the chosen unit', () => {
    expect(stepTwoError({ ...ok, heightUnit: 'cm' })).toMatch(/height/);
  });

  it('rejects numbers that are not numbers', () => {
    expect(stepTwoError({ ...ok, weightValue: 'abc' })).toMatch(/as numbers/);
  });
});
